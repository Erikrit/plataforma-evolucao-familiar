#!/usr/bin/env node
/**
 * Lint da esteira: núcleo (skills, subagentes, hooks), adaptador e estado.
 *
 *   node scripts/esteira/validar-esteira.mjs [--raiz <dir>]
 */
import { existsSync, readFileSync, readdirSync, realpathSync } from "node:fs";
import { basename, dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { lerFaixa } from "./faixa-delegada.mjs";
import { ARQUIVOS_ORQUESTRADOS, comandoPermitido, comandosCitados, lerPermissoesSessao } from "./permissoes-sessao.mjs";
import { ARQUIVO_FILA, filaAtualizada, lerReservas } from "./fila.mjs";
import { comandoExiste } from "./qg.mjs";
import { diferencasEspelhos, lerFrontmatter } from "./sincronizar-agentes.mjs";

const RAIZ_PADRAO = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const PERFIS = ["qg1", "qg2", "qg3"];
const ESTADOS = ["PENDING", "READY", "IN_PROGRESS", "IN_VALIDATION", "COMPLETED", "BLOCKED", "NEEDS_DECISION"];
const NUCLEO = [".claude/skills", ".claude/agents", ".claude/hooks", "scripts/esteira"];
const SKILLS_USUARIO = [
  "esteira", "sabatina", "planejar", "implementar", "homologar",
  "melhorar-arquitetura", "retro", "passagem", "configurar-esteira",
];
const AGENTES = ["verificador", "revisor-padroes", "revisor-especificacao"];
const HOOKS = {
  PreToolUse: "bloquear-ferramenta.mjs",
  SessionStart: "contexto-sessao.mjs",
  UserPromptSubmit: "um-ticket-por-sessao.mjs",
};
export const SEM_ADAPTADOR = "adaptador ausente — rode /configurar-esteira";
const LIMITAR_LEITURA = "limitar-leitura.mjs";
/** Nome de arquivo sem pasta: o agente não o acha sem busca. */
const NOME_ARQUIVO = /^[\w.-]+\.(?:md|mdc|json|mjs|cjs|js|ts|tsx|ya?ml)$/i;
const FECHA_ENTREGA = /^\*\*Fecha entrega:\*\*\s*sim\b/im;
const ABERTOS = ["PENDING", "READY", "IN_PROGRESS", "IN_VALIDATION", "NEEDS_DECISION"];
const ENCERRADO = /cancel|movid|supersed|encerr|não execut|transferid|descart/i;

/**
 * Status aberto: estado aberto que não seja proposta, ou texto livre ("aguarda ...") que não
 * indique encerramento. COMPLETED e BLOCKED (descartado, adiado) ficam fora da entrega.
 */
export function ticketAberto(texto) {
  const m = texto.match(/\*\*Status:\*\*\s*\**\s*([^\n·]*)/);
  if (!m) return false;
  const status = m[1].trim();
  const palavra = status.match(/^[A-Z_]+/)?.[0];
  if (palavra === "COMPLETED" || palavra === "BLOCKED") return false;
  if (ABERTOS.includes(palavra)) return !/propost/i.test(status);
  return !ENCERRADO.test(status);
}

/** A seção "Execução no Claude Code" manda rodar QG-2 sem condicioná-lo ao gatilho? */
export function qg2PorTicket(texto) {
  const secao = texto.match(/^## Execução no Claude Code[^\n]*\n([\s\S]*?)(?=^## |(?![\s\S]))/m)?.[1] ?? "";
  return /QG-2/.test(secao) && !/qg2NoTicket/.test(secao);
}

const ler = (c) => readFileSync(c, "utf8").replace(/\r\n/g, "\n");

function listar(dir) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? listar(join(dir, e.name)) : [join(dir, e.name)],
  );
}

export function validar(raiz = RAIZ_PADRAO) {
  const erros = [];
  const erro = (m) => erros.push(m);
  const rel = (c) => relative(raiz, c).replaceAll("\\", "/");
  const lerJson = (relativo) => {
    try {
      return JSON.parse(ler(join(raiz, relativo)));
    } catch (e) {
      erro(`${relativo}: ${e.code === "ENOENT" ? "ausente" : "JSON inválido"}`);
      return null;
    }
  };
  const links = (arquivo) => {
    const texto = ler(arquivo).replace(/```[\s\S]*?```/g, "");
    for (const [, alvo] of texto.matchAll(/\]\(([^)\s#]+)(?:#[^)]*)?\)/g)) {
      if (/^[a-z]+:/i.test(alvo)) continue;
      if (!existsSync(join(dirname(arquivo), decodeURIComponent(alvo)))) erro(`${rel(arquivo)}: link quebrado ${alvo}`);
    }
  };

  /**
   * Documento de entrada de agente: links resolvem, `@import` existe e todo caminho de arquivo
   * citado entre crases parte da raiz e existe. Nome solto (sem pasta) só vale para arquivo da raiz.
   */
  const referencias = (arquivo) => {
    links(arquivo);
    const texto = ler(arquivo).replace(/```[\s\S]*?```/g, "");
    const onde = rel(arquivo);
    for (const [, alvo] of texto.matchAll(/^@(\S+)\s*$/gm)) {
      if (!existsSync(join(dirname(arquivo), alvo))) erro(`${onde}: import quebrado @${alvo}`);
    }
    const nomes = [
      ...[...texto.matchAll(/`([^`\n]+)`/g)].flatMap(([, c]) => c.split(/\s+/)),
      ...[...texto.matchAll(/\[([^\]\n]+)\]\(/g)].map(([, t]) => t),
    ];
    for (const bruto of nomes) {
      const nome = bruto.replace(/[,;:.)]+$/, "");
      if (!nome || /[<>*{}$]|^[-@/]|^[a-z]+:/i.test(nome)) continue;
      if (nome.includes("/")) {
        if (/\.[a-z]+$/i.test(nome) && !existsSync(join(raiz, nome))) erro(`${onde}: caminho inexistente a partir da raiz ${nome}`);
      } else if (NOME_ARQUIVO.test(nome) && !existsSync(join(raiz, nome))) {
        erro(`${onde}: nome solto ${nome}; use o caminho completo a partir da raiz`);
      }
    }
  };

  const nSkills = validarNucleo();
  const temAdaptador = existsSync(join(raiz, "esteira.config.json"));
  if (temAdaptador) validarAdaptador();
  else erro(SEM_ADAPTADOR);
  return { ok: erros.length === 0, erros, skills: nSkills };

  function validarNucleo() {
    const dirSkills = join(raiz, ".claude/skills");
    if (!existsSync(dirSkills)) {
      erro(".claude/skills ausente");
      return 0;
    }
    const skills = new Map();
    for (const d of readdirSync(dirSkills, { withFileTypes: true }).filter((x) => x.isDirectory())) {
      const arquivo = join(dirSkills, d.name, "SKILL.md");
      if (!existsSync(arquivo)) {
        erro(`${d.name}: SKILL.md ausente`);
        continue;
      }
      const fm = lerFrontmatter(ler(arquivo));
      if (!fm) {
        erro(`${d.name}: frontmatter inválido`);
        continue;
      }
      const { name, description = "" } = fm.campos;
      if (name !== d.name) erro(`${d.name}: name "${name}" difere da pasta`);
      if (skills.has(name)) erro(`${d.name}: name repetido`);
      if (!description) erro(`${d.name}: descrição ausente`);
      if (description.length > 1024) erro(`${d.name}: descrição com ${description.length} caracteres`);
      if (!/Conclu[ií]d[ao]/.test(fm.corpo)) erro(`${d.name}: sem critério de conclusão`);
      const marca = fm.campos["disable-model-invocation"];
      if (marca !== undefined && marca !== "true") erro(`${d.name}: disable-model-invocation deve ser true ou ausente`);
      const usuario = marca === "true";
      if (SKILLS_USUARIO.includes(d.name) && !usuario) erro(`${d.name}: skill de usuário sem disable-model-invocation: true`);
      // Descrição de modelo precisa de gatilho; sem ele, a skill só serve ao humano.
      if (!usuario && !/\bUse\b/.test(description)) {
        erro(`${d.name}: sem gatilho "Use ..." na descrição; se é de usuário, falta disable-model-invocation: true`);
      }
      skills.set(d.name, { usuario, corpo: fm.corpo });
    }
    for (const nome of SKILLS_USUARIO) if (!skills.has(nome)) erro(`skill de usuário ausente: ${nome}`);
    for (const [nome, s] of skills) {
      for (const [, citada] of s.corpo.matchAll(/`\/([a-z][a-z-]*)`/g)) {
        if (!skills.get(citada)?.usuario) erro(`${nome}: /${citada} não é skill de usuário existente`);
      }
      for (const [, frase] of s.corpo.matchAll(/\b[Cc]ham(?:ar|e)\b([^.;:\n]*)/g)) {
        for (const [, alvo] of frase.matchAll(/`\/?([a-z][a-z-]*)`/g)) {
          if (!skills.has(alvo)) erro(`${nome}: chama skill inexistente ${alvo}`);
          else if (skills.get(alvo).usuario) erro(`${nome}: chama a skill de usuário ${alvo}`);
        }
      }
    }
    for (const arquivo of listar(dirSkills).filter((a) => a.endsWith(".md"))) links(arquivo);

    for (const nome of AGENTES) {
      const arquivo = join(raiz, ".claude/agents", `${nome}.md`);
      const fm = existsSync(arquivo) ? lerFrontmatter(ler(arquivo)) : null;
      if (!fm) {
        erro(`subagente ${nome}: ausente ou frontmatter inválido`);
        continue;
      }
      if (fm.campos.name !== nome) erro(`subagente ${nome}: name difere do arquivo`);
      if (!fm.campos.description) erro(`subagente ${nome}: descrição ausente`);
      const ferramentas = (fm.campos.tools ?? "").split(",").map((t) => t.trim()).filter(Boolean);
      if (!ferramentas.length || ferramentas.some((t) => !["Read", "Grep", "Glob", "Bash"].includes(t))) {
        erro(`subagente ${nome}: tools deve se limitar a Read, Grep, Glob, Bash`);
      }
    }
    for (const c of [
      ...Object.values(HOOKS).map((h) => `.claude/hooks/${h}`),
      "scripts/esteira/politica/politica-proibida.mjs",
      "scripts/esteira/qg.mjs",
      ".claude/skills/CREDITOS.md",
    ]) {
      if (!existsSync(join(raiz, c))) erro(`${c} ausente`);
    }
    return skills.size;
  }

  /**
   * Modo orquestrado: `permissoesSessao` válida, scripts npm dela existentes no manifesto, e todo
   * comando de checagem citado nas skills e agentes orquestrados único (sem cd, &&, ;) e coberto pela lista.
   */
  function validarPermissoesSessao(config) {
    const permissoes = lerPermissoesSessao(config);
    if (!permissoes) {
      erro("esteira.config.json: permissoesSessao ausente ou inválida (lista não vazia de Read, Grep, Glob e Bash(<prefixo>:*), sem repetição nem comando composto)");
      return;
    }
    // Só a lista fixa: as permissões das checagens qg1 seguem a conferência das próprias checagens (seExistir).
    for (const p of config.permissoesSessao) {
      const npm = /^Bash\((npm run \S+):\*\)$/.exec(p)?.[1];
      if (npm && !comandoExiste(raiz, npm)) erro(`esteira.config.json: permissoesSessao cita script inexistente no package.json: ${npm}`);
    }
    for (const arquivo of ARQUIVOS_ORQUESTRADOS) {
      if (!existsSync(join(raiz, arquivo))) continue;
      for (const cmd of comandosCitados(ler(join(raiz, arquivo)))) {
        if (!comandoPermitido(cmd, permissoes)) erro(`${arquivo}: comando fora de permissoesSessao ou composto (cd, &&, ;): ${cmd}`);
      }
    }
  }

  function validarAdaptador() {
    const config = lerJson("esteira.config.json");
    if (!config) return;

    const obj = (v) => v !== null && typeof v === "object" && !Array.isArray(v);
    for (const campo of ["estado", "evidencias", "referenciaBase"]) {
      if (typeof config[campo] !== "string" || !config[campo]) erro(`esteira.config.json: ${campo} deve ser texto`);
    }
    if (!obj(config.ambiente)) erro("esteira.config.json: ambiente deve ser objeto");
    const regex = (p, onde) => {
      try {
        new RegExp(p);
      } catch {
        erro(`esteira.config.json: regex inválida em ${onde}: ${p}`);
      }
    };
    const lista = (v, onde) => {
      if (Array.isArray(v)) return v;
      erro(`esteira.config.json: ${onde} deve ser lista`);
      return [];
    };
    for (const p of lista(config.fingerprint?.ignorar ?? [], "fingerprint.ignorar")) regex(p, "fingerprint.ignorar");
    for (const p of lista(config.qg2NoTicket ?? [], "qg2NoTicket")) regex(p, "qg2NoTicket");
    validarPermissoesSessao(config);

    const itens = PERFIS.flatMap((p) => lista(config.perfis?.[p], `perfis.${p}`).map((i) => ({ ...i, onde: `perfis.${p}` })));
    for (const grupo of ["criticos", "smokesPorArea"]) {
      for (const i of lista(config[grupo], grupo)) itens.push({ ...i, onde: grupo });
    }
    const temManifesto = existsSync(join(raiz, "package.json"));
    for (const i of itens) {
      const onde = `${i.onde}/${i.nome ?? "?"}`;
      if (!i.nome || !i.cmd) {
        erro(`esteira.config.json: ${onde} precisa de nome e cmd`);
        continue;
      }
      if (["criticos", "smokesPorArea"].includes(i.onde)) {
        if (!i.padroes?.length) erro(`esteira.config.json: ${onde} sem padroes`);
        for (const p of i.perfis ?? []) if (!PERFIS.includes(p)) erro(`esteira.config.json: ${onde} perfil ${p}`);
      }
      if (i.onde === "criticos" && i.seExistir) erro(`esteira.config.json: ${onde} crítico não aceita seExistir`);
      if (i.reaproveitavel !== undefined) {
        if (typeof i.reaproveitavel !== "boolean") erro(`esteira.config.json: ${onde} reaproveitavel deve ser true ou false`);
        // Crítico e smoke sempre executam: só checagem de perfil (o build) pode ser reaproveitada.
        else if (i.reaproveitavel && !i.onde.startsWith("perfis.")) erro(`esteira.config.json: ${onde} só perfis aceitam reaproveitavel`);
      }
      for (const p of i.padroes ?? []) regex(p, onde);
      for (const r of i.requer ?? []) if (!config.ambiente?.[r]) erro(`esteira.config.json: ${onde} requer "${r}" sem ambiente`);
      if (!i.seExistir && /^npm run /.test(i.cmd) && (!temManifesto || !comandoExiste(raiz, i.cmd))) {
        erro(`esteira.config.json: ${onde} comando inexistente: ${i.cmd}`);
      }
    }

    if (config.recargaLocal !== undefined) {
      const rc = config.recargaLocal;
      if (!obj(rc) || !rc.requisito) erro("esteira.config.json: recargaLocal precisa de requisito");
      else {
        if (!config.ambiente?.[rc.requisito]?.urlEnv) erro(`esteira.config.json: recargaLocal requer "${rc.requisito}" com urlEnv em ambiente`);
        if (!(rc.cmds ?? config.ambienteTela?.prepararBanco ?? []).length) erro("esteira.config.json: recargaLocal sem cmds nem ambienteTela.prepararBanco");
        for (const n of lista(rc.exceto ?? [], "recargaLocal.exceto")) {
          if (!itens.some((i) => i.nome === n)) erro(`esteira.config.json: recargaLocal.exceto cita checagem inexistente ${n}`);
        }
      }
    }

    for (const [n, area] of lista(config.telasPorArea ?? [], "telasPorArea").entries()) {
      const onde = `telasPorArea/${n}`;
      if (!area.padroes?.length) erro(`esteira.config.json: ${onde} sem padroes`);
      for (const p of area.padroes ?? []) regex(p, onde);
      if (!area.rotas?.length || area.rotas.some((r) => typeof r !== "string" || !r.startsWith("/"))) {
        erro(`esteira.config.json: ${onde} precisa de rotas começando por /`);
      }
      if (area.perfil && !config.perfisTela?.[area.perfil]) erro(`esteira.config.json: ${onde} perfil "${area.perfil}" sem perfisTela`);
    }
    const limite = config.limiteCapturasVistas;
    if (limite !== undefined && !(Number.isInteger(limite) && limite > 0)) erro("esteira.config.json: limiteCapturasVistas deve ser inteiro positivo");

    const termos = lista(config.termosDoProjeto ?? [], "termosDoProjeto");
    for (const arquivo of NUCLEO.flatMap((d) => listar(join(raiz, d)))) {
      const texto = ler(arquivo);
      for (const t of termos) if (texto.includes(t)) erro(`${rel(arquivo)}: termo do projeto no núcleo: ${t}`);
    }

    for (const nome of ["projeto", "rastreador", "dominio"]) {
      if (!existsSync(join(raiz, "docs/agents", `${nome}.md`))) erro(`docs/agents/${nome}.md ausente`);
    }
    for (const arquivo of [
      ...["AGENTS.md", "CLAUDE.md"].map((n) => join(raiz, n)).filter((c) => existsSync(c)),
      ...listar(join(raiz, "docs/agents")).filter((c) => c.endsWith(".md")),
    ]) {
      referencias(arquivo);
    }
    if (config.glossario && !existsSync(join(raiz, config.glossario))) erro(`${config.glossario} ausente`);

    const claude = join(raiz, "CLAUDE.md");
    if (!existsSync(claude)) erro("CLAUDE.md ausente");
    else if (ler(claude).trimEnd().split("\n").length >= 40) erro("CLAUDE.md deve ter menos de 40 linhas");
    if (!existsSync(join(raiz, "AGENTS.md"))) erro("AGENTS.md ausente");

    const maxLeitura = config.leituraMaxBytes;
    if (maxLeitura !== undefined && !(Number.isInteger(maxLeitura) && maxLeitura > 0)) {
      erro("esteira.config.json: leituraMaxBytes deve ser inteiro positivo");
    }
    const settings = lerJson(".claude/settings.json");
    if (settings && maxLeitura !== undefined) {
      if (!existsSync(join(raiz, ".claude/hooks", LIMITAR_LEITURA))) erro(`.claude/hooks/${LIMITAR_LEITURA} ausente`);
      const cobreRead = (settings.hooks?.PreToolUse ?? []).some(
        (g) =>
          new RegExp(`^(?:${g.matcher ?? ".*"})$`).test("Read") &&
          g.hooks?.some((h) => [h.command, ...(h.args ?? [])].some((a) => String(a).includes(LIMITAR_LEITURA))),
      );
      if (!cobreRead) erro(`.claude/settings.json: leituraMaxBytes sem hook PreToolUse em Read (${LIMITAR_LEITURA})`);
    }
    if (settings) {
      for (const [evento, script] of Object.entries(HOOKS)) {
        const grupos = settings.hooks?.[evento] ?? [];
        const grupo = grupos.find((g) =>
          g.hooks?.some((h) => [h.command, ...(h.args ?? [])].some((a) => String(a).includes(basename(script)))),
        );
        if (!grupo) erro(`.claude/settings.json: hook ${evento} (${script}) não registrado`);
        else if (evento === "PreToolUse") {
          const re = new RegExp(`^(?:${grupo.matcher ?? ".*"})$`);
          for (const f of ["Bash", "PowerShell", "mcp__x__y"]) if (!re.test(f)) erro(`.claude/settings.json: PreToolUse não cobre ${f}`);
        }
      }
    }

    try {
      for (const p of diferencasEspelhos(raiz, config)) erro(`espelho: ${p}`);
    } catch (e) {
      erro(`espelho: ${e.message}`);
    }

    if (typeof config.estado === "string") validarEstado(config);
    if (config.tickets !== undefined) {
      if (typeof config.tickets !== "string" || !config.tickets) erro("esteira.config.json: tickets deve ser texto");
      else validarTickets(config.tickets);
    }
    if (lerReservas(config) === null) erro("esteira.config.json: fila.reservas fora do formato (demanda, tickets por número, para, decisao)");
    // Fila gerada: FILA.md existente precisa conferir com o gerado dos tickets e do estado.
    if (existsSync(join(raiz, ARQUIVO_FILA))) {
      const f = filaAtualizada(raiz);
      if (!f.ok) erro(`${ARQUIVO_FILA}: ${f.motivo === "FILA_DESATUALIZADA" ? "desatualizado" : f.motivo} — rode npm run esteira:fila`);
    }
  }

  /**
   * Tickets abertos: a execução não manda rodar QG-2 por ticket (só pelo gatilho `qg2NoTicket`)
   * e cada pasta com ticket aberto tem um ticket aberto marcado `**Fecha entrega:** sim`.
   * Ticket com `**Faixa delegada:**` traz as três listas no formato; ticket sem a seção é isento.
   */
  function validarTickets(dirTickets) {
    const raizTickets = join(raiz, dirTickets);
    if (!existsSync(raizTickets)) return;
    for (const pasta of readdirSync(raizTickets, { withFileTypes: true }).filter((d) => d.isDirectory())) {
      const todos = readdirSync(join(raizTickets, pasta.name))
        .filter((f) => /^\d+[a-z]?-.+\.md$/i.test(f))
        .map((f) => ({ f, texto: ler(join(raizTickets, pasta.name, f)) }));
      for (const { f, texto } of todos) {
        const faixa = lerFaixa(texto);
        if (faixa && !faixa.ok) erro(`${dirTickets}/${pasta.name}/${f}: Faixa delegada inválida — ${faixa.erros.join("; ")}`);
      }
      const abertos = todos.filter(({ texto }) => ticketAberto(texto));
      for (const { f, texto } of abertos) {
        if (qg2PorTicket(texto)) erro(`${dirTickets}/${pasta.name}/${f}: execução manda rodar QG-2 por ticket; use o gatilho qg2NoTicket`);
      }
      if (abertos.length && !abertos.some(({ texto }) => FECHA_ENTREGA.test(texto))) {
        erro(`${dirTickets}/${pasta.name}: tickets abertos sem nenhum "**Fecha entrega:** sim"`);
      }
    }
  }

  function validarEstado(config) {
    const estado = lerJson(config.estado);
    if (!estado) return;
    if (!("demanda" in estado)) erro(`${config.estado}: campo demanda ausente`);
    if (!Array.isArray(estado.demandasConcluidas)) erro(`${config.estado}: demandasConcluidas deve ser lista`);
    else if (estado.demandasConcluidas.length > (config.limiteDemandasConcluidas ?? 10)) {
      erro(`${config.estado}: demandasConcluidas acima do limite`);
    }
    if (estado.estado && !ESTADOS.includes(estado.estado)) erro(`${config.estado}: estado inválido ${estado.estado}`);
    if (estado.demanda) {
      for (const c of ["id", "tipo", "estado", "fluxo", "proximaAcao"]) {
        if (!(c in estado.demanda)) erro(`${config.estado}: demanda sem ${c}`);
      }
      if (!ESTADOS.includes(estado.demanda.estado)) erro(`${config.estado}: demanda com estado inválido`);
    }
  }
}

if (process.argv[1] && realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url))) {
  const i = process.argv.indexOf("--raiz");
  const r = validar(i >= 0 ? process.argv[i + 1] : RAIZ_PADRAO);
  console.log(JSON.stringify(r, null, 2));
  process.exit(r.ok ? 0 : 1);
}
