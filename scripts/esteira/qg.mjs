#!/usr/bin/env node
/**
 * Portão de qualidade determinístico. Os status vêm de execução real.
 *
 *   node scripts/esteira/qg.mjs --perfil qg1|qg2|qg3 --demanda <id> [--base <ref>] [--integral] [--entrega]
 *   node scripts/esteira/qg.mjs --verificar-fingerprint --demanda <id> [--perfil <perfil>]
 *   node scripts/esteira/qg.mjs --verificar-entrega --demanda <id>
 *   node scripts/esteira/qg.mjs --gatilho-qg2 [--base-ticket <ref>]
 *   node scripts/esteira/qg.mjs --construir [--base <ref>]
 *   node scripts/esteira/qg.mjs --checagem <nome> --demanda <id> [--base <ref>]
 *
 * --integral seleciona todos os críticos e áreas do perfil, mesmo sem diff (homologação).
 * --entrega (qg2/qg3) registra o portão de fechamento de entrega: diff inteiro desde `referenciaBase`.
 * --verificar-entrega confere se o QG-2 de entrega está em PASS e vale para a árvore atual.
 * --gatilho-qg2 diz se o diff do ticket (desde --base-ticket, padrão HEAD) casa com `qg2NoTicket`.
 * --construir executa as checagens `reaproveitavel` dos perfis (o build) e registra o PASS em
 *   .esteira-local/; um perfil seguinte com a mesma base e o mesmo fingerprint não as repete.
 * --checagem roda uma única checagem do adaptador (perfil, crítico ou área), pelo nome, sem
 *   olhar os padrões; grava evidência própria e o resultado em verificacao.avulsas.<nome>.
 * Recarga local (`recargaLocal`): smoke que depende do banco e falha dispara, uma vez por
 *   execução, a carga do banco local (só destino desta máquina) e é repetido; a evidência
 *   registra a recarga e a primeira tentativa.
 * Servidores locais (`servidores-locais.mjs`): antes de checagem que requer `api-local` ou
 *   `web-local`, servidor desta máquina iniciado antes do seu build é reiniciado pelo
 *   `ambienteTela`; a API para antes da recarga; no fim, só o que o portão subiu é encerrado.
 * Exit: 0 ok; 1 FAIL/BLOCKED ou evidência inválida; 2 uso ou configuração inválida.
 */
import { createHash } from "node:crypto";
import { spawnSync } from "node:child_process";
import {
  existsSync,
  lstatSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  readlinkSync,
  realpathSync,
  renameSync,
  writeFileSync,
} from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { criarServidoresLocais, urlLocal } from "./servidores-locais.mjs";

export { urlLocal };

const RAIZ_PADRAO = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const PERFIS = ["qg1", "qg2", "qg3"];
const LINHAS_SAIDA = 40;
const TEMPO_LIMITE_MS = 20 * 60 * 1000;
const DIR_LOCAL = ".esteira-local";
const REGISTRO_REAPROVEITAVEL = "reaproveitar.json";

export class ErroUso extends Error {}

const lerJson = (caminho) => JSON.parse(readFileSync(caminho, "utf8").replace(/^﻿/, ""));

// --- Git e fingerprint ------------------------------------------------------

function git(raiz, args) {
  const r = spawnSync("git", args, { cwd: raiz, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
  return { ok: r.status === 0, saida: r.stdout ?? "", erro: (r.stderr ?? "").trim() };
}

function resolverBase(raiz, ref) {
  const objeto = git(raiz, ["rev-parse", "--verify", "--quiet", `${ref}^{tree}`]);
  if (!objeto.ok) throw new ErroUso(`base não encontrada: ${ref}`);
  const comum = git(raiz, ["merge-base", ref, "HEAD"]);
  return comum.ok ? comum.saida.trim() : git(raiz, ["rev-parse", ref]).saida.trim();
}

/** A base da demanda é um SHA, não uma referência móvel ou um merge-base recalculado.
 * Estados antigos podem recuperar a base de uma entrega já registrada; na ausência de
 * ambas, resolver a referência do adaptador e fixá-la quando a execução a utilizar.
 */
function referenciaDaDemanda(raiz, config, demanda) {
  const v = demanda?.verificacao;
  const fixa = demanda?.referenciaBase ?? (v?.qg2?.entrega ? v.qg2.base : undefined) ?? (v?.qg3?.entrega ? v.qg3.base : undefined);
  if (fixa !== undefined) {
    if (typeof fixa !== "string" || !/^(?:[0-9a-f]{40}|[0-9a-f]{64})$/.test(fixa) ||
        !git(raiz, ["rev-parse", "--verify", "--quiet", `${fixa}^{tree}`]).ok) {
      throw new ErroUso(`referenciaBase da demanda deve ser SHA imutável existente: ${fixa}`);
    }
    // Nunca substituir silenciosamente a base fixada por outro ancestral. Se o
    // commit ficou fora da história visível (rebase ou clone raso), reconciliar.
    const tipo = git(raiz, ["cat-file", "-t", fixa]);
    if (tipo.ok && tipo.saida.trim() === "commit" && !git(raiz, ["merge-base", "--is-ancestor", fixa, "HEAD"]).ok) {
      throw new ErroUso(`referenciaBase ${fixa} não é ancestral de HEAD; reconciliar branch/histórico antes da entrega`);
    }
    return { ref: fixa, sha: fixa };
  }
  const ref = config.referenciaBase ?? "HEAD";
  return { ref, sha: resolverBase(raiz, ref) };
}

/** Apenas a execução que usa a base global a fixa. Base explícita de ticket não a redefine. */
function fixarReferenciaDaDemanda(demanda, sha) {
  if (!sha) return;
  if (demanda.referenciaBase !== undefined && demanda.referenciaBase !== sha) {
    throw new ErroUso("referenciaBase da demanda mudou durante a execução");
  }
  demanda.referenciaBase = sha;
}

export function arquivosAlterados(raiz, base) {
  const diff = git(raiz, ["diff", "--name-only", "--no-renames", "-z", base, "--"]);
  const novos = git(raiz, ["ls-files", "--others", "--exclude-standard", "-z"]);
  if (!diff.ok || !novos.ok) throw new ErroUso(`git falhou: ${diff.erro || novos.erro}`);
  return [...new Set([...diff.saida.split("\0"), ...novos.saida.split("\0")].filter(Boolean))].sort();
}

function hashArquivo(caminho) {
  let info;
  try {
    info = lstatSync(caminho);
  } catch {
    return "AUSENTE";
  }
  const h = createHash("sha256");
  if (info.isSymbolicLink()) return h.update(`link:${readlinkSync(caminho)}`).digest("hex");
  if (!info.isFile()) return "NAO-ARQUIVO";
  const bytes = readFileSync(caminho);
  // Texto com finais de linha normalizados: mesmo valor em Windows e Linux.
  const texto = !bytes.includes(0);
  return h.update(texto ? Buffer.from(bytes.toString("latin1").replace(/\r\n/g, "\n"), "latin1") : bytes).digest("hex");
}

export function calcularFingerprint(raiz, arquivos, ignorar = []) {
  const regras = ignorar.map((p) => new RegExp(p));
  const porArquivo = {};
  const agregado = createHash("sha256");
  for (const arquivo of arquivos.filter((a) => !regras.some((r) => r.test(a))).sort()) {
    porArquivo[arquivo] = hashArquivo(join(raiz, arquivo));
    agregado.update(`${arquivo}\0${porArquivo[arquivo]}\n`);
  }
  return { valor: `sha256:${agregado.digest("hex")}`, porArquivo };
}

// --- Seleção ------------------------------------------------------------------

/** Arquivos do diff do ticket que obrigam o QG-2 no próprio ticket (`qg2NoTicket`). */
export function qg2NoTicket(config, arquivos) {
  const regras = (config.qg2NoTicket ?? []).map((p) => new RegExp(p));
  return arquivos.filter((a) => regras.some((r) => r.test(a)));
}

const casa = (padroes, arquivos) => {
  const regras = padroes.map((p) => new RegExp(p, "i"));
  return arquivos.some((a) => regras.some((r) => r.test(a)));
};

/** Perfil + críticos + áreas. Crítico vence duplicata e nunca é opcional. */
export function selecionarChecagens(config, perfil, arquivos, integral = false) {
  const toca = (padroes) => integral || casa(padroes, arquivos);
  const doPerfil = (item) => (item.perfis ?? PERFIS).includes(perfil);
  const criticos = (config.criticos ?? [])
    .filter((i) => doPerfil(i) && toca(i.padroes))
    .map((i) => ({ ...i, origem: "critico", seExistir: false }));
  const perfilBase = (config.perfis?.[perfil] ?? [])
    .filter((i) => !i.padroes || toca(i.padroes))
    .map((i) => ({ ...i, origem: "perfil" }));
  const areas = (config.smokesPorArea ?? [])
    .filter((i) => doPerfil(i) && toca(i.padroes))
    .map((i) => ({ ...i, origem: "area" }));

  const porComando = new Map();
  for (const item of [...criticos, ...perfilBase, ...areas]) {
    if (!porComando.has(item.cmd)) porComando.set(item.cmd, item);
    else {
      const atual = porComando.get(item.cmd);
      atual.requer = [...new Set([...(atual.requer ?? []), ...(item.requer ?? [])])];
      atual.seExistir = Boolean(atual.seExistir && item.seExistir);
    }
  }
  const ordem = { perfil: 0, critico: 1, area: 2 };
  return [...porComando.values()].sort((a, b) => ordem[a.origem] - ordem[b.origem]);
}

function diretoriosWorkspace(raiz) {
  const pkg = lerJson(join(raiz, "package.json"));
  const padroes = Array.isArray(pkg.workspaces) ? pkg.workspaces : (pkg.workspaces?.packages ?? []);
  return padroes.flatMap((p) => {
    if (!p.endsWith("/*")) return [p];
    const pai = p.slice(0, -2);
    if (!existsSync(join(raiz, pai))) return [];
    return readdirSync(join(raiz, pai), { withFileTypes: true })
      .filter((d) => d.isDirectory())
      .map((d) => `${pai}/${d.name}`);
  });
}

/** `npm run x [-w pacote]` existe no manifesto? Outros comandos são dados como existentes. */
export function comandoExiste(raiz, cmd) {
  const m = cmd.match(/^npm run (?:-s |--silent )?(\S+)(?:.*?\s(?:-w|--workspace)[= ](\S+))?/);
  if (!m) return true;
  const manifestos = m[2]
    ? diretoriosWorkspace(raiz).map((d) => join(raiz, d, "package.json")).filter(existsSync)
    : [join(raiz, "package.json")].filter(existsSync);
  return manifestos.some((arq) => {
    const pkg = lerJson(arq);
    return (!m[2] || pkg.name === m[2]) && Boolean(pkg.scripts?.[m[1]]);
  });
}

// --- Requisitos de ambiente ------------------------------------------------------

function valoresEnv(raiz, nome, arquivos = []) {
  const valores = process.env[nome] ? [process.env[nome]] : [];
  for (const arq of arquivos) {
    const caminho = join(raiz, arq);
    if (!existsSync(caminho)) continue;
    for (const linha of readFileSync(caminho, "utf8").split(/\r?\n/)) {
      const m = linha.match(/^\s*(?:export\s+)?([A-Za-z_]\w*)\s*=\s*(.*?)\s*$/);
      if (m?.[1] === nome) valores.push(m[2].replace(/^(["'])(.*)\1$/, "$2"));
    }
  }
  return valores;
}

/**
 * Consulta a saúde sem reaproveitar conexão e com até 3 tentativas. Enquanto um
 * smoke roda em `spawnSync`, o processo não percebe a conexão que o servidor
 * fechou; a consulta seguinte falhava com ECONNRESET com a API saudável.
 */
export async function sondarSaude(nome, url, { tentativas = 3, intervaloMs = 500 } = {}) {
  let motivo = "sem resposta";
  for (let i = 0; i < tentativas; i += 1) {
    if (i) await new Promise((ok) => setTimeout(ok, intervaloMs));
    try {
      const resposta = await fetch(url, {
        signal: AbortSignal.timeout(5000),
        redirect: "error",
        headers: { connection: "close" },
      });
      await resposta.arrayBuffer();
      if (resposta.ok) return null;
      motivo = `respondeu ${resposta.status}`;
    } catch (erro) {
      motivo = `sem resposta (${erro.cause?.code ?? erro.name})`;
    }
  }
  return `${nome}: ${motivo}`;
}

/** Devolve null se disponível, ou o motivo do bloqueio. */
export async function verificarRequisito(raiz, nome, ambiente = {}) {
  const r = ambiente[nome];
  if (!r) return `requisito "${nome}" sem definição em ambiente`;

  if (r.cmd) {
    const exec = spawnSync(r.cmd, { cwd: raiz, shell: true, encoding: "utf8", timeout: 30_000 });
    if (exec.status !== 0) return `${nome} indisponível (exit ${exec.status ?? "sem resposta"})`;
    if (r.contem && !exec.stdout.includes(r.contem)) return `${nome}: serviço "${r.contem}" parado`;
    return null;
  }
  if (r.urlEnv) {
    const valores = valoresEnv(raiz, r.urlEnv, r.arquivos);
    if (valores.length === 0 && r.padrao) valores.push(r.padrao);
    if (valores.length === 0) return `${nome}: ${r.urlEnv} não definida`;
    // Não sabemos qual fonte o comando usará: todas precisam ser locais.
    if (!valores.every(urlLocal)) return `${nome}: ${r.urlEnv} aponta para destino não local`;
    if (r.caminho) return sondarSaude(nome, new URL(r.caminho, valores[0]));
    return null;
  }
  return `requisito "${nome}" mal definido`;
}

// --- Execução -----------------------------------------------------------------

export function ocultar(texto) {
  return texto
    .replace(/(\b[a-z][a-z0-9+.-]*:\/\/)[^\s/@]+@/gi, "$1<OCULTO>@")
    .replace(/\b(authorization|cookie|set-cookie)(["']?\s*[:=]\s*).+/gi, "$1$2<OCULTO>")
    .replace(/\b([\w-]*(?:senha|password|token|secret|api[_-]?key))(["']?\s*[:=]\s*["']?)[^\s"',;}]+/gi, "$1$2<OCULTO>");
}

const ultimasLinhas = (t) =>
  ocultar(t.replace(/\x1b\[[0-9;]*m/g, "")).trimEnd().split(/\r?\n/).slice(-LINHAS_SAIDA);

/** `contexto` (demanda, base) chega à checagem como ESTEIRA_DEMANDA e ESTEIRA_BASE. */
export async function executarChecagem(raiz, item, ambiente, contexto = {}) {
  const base = { nome: item.nome, origem: item.origem, comando: item.cmd, exit: null, duracaoMs: 0 };
  if (!comandoExiste(raiz, item.cmd)) {
    return item.seExistir
      ? { ...base, status: "NOT_APPLICABLE", motivo: "script ainda não existe" }
      : { ...base, status: "BLOCKED", motivo: "script ausente no package.json" };
  }
  const motivos = [];
  for (const req of item.requer ?? []) {
    const motivo = await verificarRequisito(raiz, req, ambiente);
    if (motivo) motivos.push(motivo);
  }
  if (motivos.length) return { ...base, status: "BLOCKED", motivo: motivos.join("; ") };

  const inicio = Date.now();
  const r = spawnSync(item.cmd, {
    cwd: raiz,
    shell: true,
    encoding: "utf8",
    env: {
      ...process.env,
      ...(contexto.demanda ? { ESTEIRA_DEMANDA: contexto.demanda } : {}),
      ...(contexto.base ? { ESTEIRA_BASE: contexto.base } : {}),
    },
    timeout: item.tempoLimiteMs ?? TEMPO_LIMITE_MS,
    maxBuffer: 256 * 1024 * 1024,
  });
  return {
    ...base,
    status: r.status === 0 && !r.error ? "PASS" : "FAIL",
    exit: r.status,
    duracaoMs: Date.now() - inicio,
    ...(r.error ? { motivo: r.error.code === "ETIMEDOUT" ? "tempo esgotado" : r.error.code } : {}),
    saida: ultimasLinhas(`${r.stdout ?? ""}${r.stderr ?? ""}`),
  };
}

// --- Recarga do banco local -------------------------------------------------------

/**
 * Reaplica a carga do banco local (`recargaLocal.cmds`, padrão `ambienteTela.prepararBanco`).
 * Recusa se o requisito do banco não for desta máquina ou não estiver disponível.
 */
export async function recarregarBancoLocal(raiz, config, servidores = null) {
  const rc = config.recargaLocal;
  const cmds = rc?.cmds ?? config.ambienteTela?.prepararBanco ?? [];
  if (!rc?.requisito || !cmds.length) return { ok: false, motivo: "recargaLocal sem requisito ou comandos" };
  const req = config.ambiente?.[rc.requisito];
  if (!req?.urlEnv) return { ok: false, motivo: `recarga recusada: ${rc.requisito} sem urlEnv` };
  const valores = valoresEnv(raiz, req.urlEnv, req.arquivos);
  if (!valores.length && req.padrao) valores.push(req.padrao);
  if (!valores.length || !valores.every(urlLocal)) return { ok: false, motivo: `recarga recusada: ${rc.requisito} não é local` };
  const motivo = await verificarRequisito(raiz, rc.requisito, config.ambiente);
  if (motivo) return { ok: false, motivo: `recarga recusada: ${motivo}` };
  // A API local prende o motor Prisma: sem pará-la, o `prisma generate` falha com EPERM.
  const parada = await servidores?.parar("api-local");
  if (parada) return { ok: false, motivo: `recarga recusada: ${parada}` };

  const comandos = [];
  for (const cmd of cmds) {
    const inicio = Date.now();
    const r = spawnSync(cmd, {
      cwd: raiz,
      shell: true,
      encoding: "utf8",
      env: { ...process.env, ESTEIRA_PREPARAR_BANCO: "1" },
      timeout: TEMPO_LIMITE_MS,
      maxBuffer: 64 * 1024 * 1024,
    });
    const ok = r.status === 0 && !r.error;
    comandos.push({ comando: cmd, exit: r.status, duracaoMs: Date.now() - inicio, ...(ok ? {} : { saida: ultimasLinhas(`${r.stdout ?? ""}${r.stderr ?? ""}`) }) });
    if (!ok) return { ok: false, motivo: `recarga falhou em: ${cmd}`, comandos };
  }
  return { ok: true, comandos };
}

/** Smoke de crítico ou área que depende do banco da recarga e não está em `exceto`. */
const recarregavel = (config, item) =>
  Boolean(config.recargaLocal?.requisito) &&
  item.origem !== "perfil" &&
  (item.requer ?? []).includes(config.recargaLocal.requisito) &&
  !(config.recargaLocal.exceto ?? []).includes(item.nome);

/**
 * Executa a checagem; se um smoke recarregável falha, reaplica a carga local uma vez por
 * execução (`controle.recarregado`) e repete só ele. FAIL depois da recarga é FAIL real.
 */
export async function executarComRecarga(raiz, item, config, contexto, controle) {
  const acoes = [];
  const rodar = async () => {
    const preparo = (await controle.servidores?.garantir(item.requer ?? [])) ?? { motivo: null, acoes: [] };
    acoes.push(...preparo.acoes);
    if (preparo.motivo) {
      return { nome: item.nome, origem: item.origem, comando: item.cmd, exit: null, duracaoMs: 0, status: "BLOCKED", motivo: preparo.motivo };
    }
    return executarChecagem(raiz, item, config.ambiente, contexto);
  };
  const comServidores = (c) => (acoes.length ? { ...c, servidores: acoes } : c);
  const primeira = await rodar();
  if (primeira.status !== "FAIL" || controle.recarregado || !recarregavel(config, item)) return comServidores(primeira);
  controle.recarregado = true;
  const recarga = await recarregarBancoLocal(raiz, config, controle.servidores);
  const tentativa = { status: primeira.status, exit: primeira.exit, duracaoMs: primeira.duracaoMs, saida: primeira.saida };
  if (!recarga.ok) return comServidores({ ...primeira, recarga: { reaplicada: false, ...recarga } });
  const repetida = await rodar();
  return comServidores({ ...repetida, recarga: { reaplicada: true, comandos: recarga.comandos, primeiraTentativa: tentativa } });
}

/** Servidores locais do portão; a API que ele sobe usa o banco local do adaptador. */
function servidoresDoPortao(raiz, config) {
  const req = config.ambiente?.[config.recargaLocal?.requisito ?? "banco-local"];
  const banco = (req?.urlEnv ? valoresEnv(raiz, req.urlEnv, req.arquivos)[0] : null) ?? req?.padrao ?? config.ambienteTela?.bancoPadrao;
  return criarServidoresLocais(raiz, config, { banco });
}

// --- Reaproveitamento -----------------------------------------------------------

function lerReaproveitados(raiz) {
  const caminho = join(raiz, DIR_LOCAL, REGISTRO_REAPROVEITAVEL);
  try {
    return existsSync(caminho) ? lerJson(caminho) : {};
  } catch {
    return {};
  }
}

function registrarReaproveitavel(raiz, cmd, dados) {
  const dir = join(raiz, DIR_LOCAL);
  mkdirSync(dir, { recursive: true });
  // A pasta se ignora sozinha: o registro nunca entra no diff nem no fingerprint.
  if (!existsSync(join(dir, ".gitignore"))) writeFileSync(join(dir, ".gitignore"), "*\n", "utf8");
  const todos = lerReaproveitados(raiz);
  todos[cmd] = dados;
  writeFileSync(join(dir, REGISTRO_REAPROVEITAVEL), `${JSON.stringify(todos, null, 2)}\n`, "utf8");
}

/** Checagem `reaproveitavel` já em PASS com a mesma base e o mesmo fingerprint: não repete. */
function reaproveitar(raiz, item, base, fingerprint) {
  if (!item.reaproveitavel) return null;
  const r = lerReaproveitados(raiz)[item.cmd];
  if (!r || r.base !== base || r.fingerprint !== fingerprint) return null;
  return {
    nome: item.nome,
    origem: item.origem,
    comando: item.cmd,
    exit: 0,
    duracaoMs: 0,
    status: "PASS",
    reaproveitado: true,
    motivo: `reaproveitado: PASS em ${r.em} com o mesmo fingerprint`,
  };
}

/** Executa as checagens `reaproveitavel` dos perfis e registra o PASS; não toca o estado. */
export async function construir({ raiz = RAIZ_PADRAO, base }) {
  const config = carregarConfig(raiz);
  const estado = base === undefined && config.estado && existsSync(join(raiz, config.estado))
    ? lerJson(join(raiz, config.estado)) : undefined;
  const baseSha = base === undefined ? referenciaDaDemanda(raiz, config, estado?.demanda).sha : resolverBase(raiz, base);
  const ignorar = config.fingerprint?.ignorar ?? [];
  const itens = new Map();
  for (const p of PERFIS) {
    for (const i of config.perfis?.[p] ?? []) if (i.reaproveitavel && !itens.has(i.cmd)) itens.set(i.cmd, { ...i, origem: "perfil" });
  }
  if (!itens.size) throw new ErroUso("nenhuma checagem com reaproveitavel: true em perfis");

  const antes = calcularFingerprint(raiz, arquivosAlterados(raiz, baseSha), ignorar);
  const checagens = [];
  for (const item of itens.values()) checagens.push(await executarChecagem(raiz, item, config.ambiente, { base: baseSha }));
  const estavel = calcularFingerprint(raiz, arquivosAlterados(raiz, baseSha), ignorar).valor === antes.valor;
  const em = new Date().toISOString();
  for (const c of checagens) {
    if (c.status === "PASS" && estavel) registrarReaproveitavel(raiz, c.comando, { base: baseSha, fingerprint: antes.valor, em });
  }
  const status = estavel && checagens.every((c) => c.status === "PASS") ? "PASS" : "FAIL";
  return {
    status,
    base: baseSha,
    fingerprint: antes.valor,
    ...(estavel ? {} : { motivo: "arquivos mudaram durante a execução; nada registrado" }),
    checagens: checagens.map(({ nome, status: s, exit, duracaoMs, motivo, saida }) => ({
      nome, status: s, exit, duracaoMs, ...(motivo ? { motivo } : {}), ...(s === "PASS" ? {} : { saida }),
    })),
  };
}

// --- Estado ---------------------------------------------------------------------

function carregarConfig(raiz) {
  const caminhoConfig = join(raiz, "esteira.config.json");
  if (!existsSync(caminhoConfig)) throw new ErroUso("adaptador ausente — rode /configurar-esteira");
  return lerJson(caminhoConfig);
}

function carregar(raiz, demandaId) {
  if (!/^[A-Za-z0-9][A-Za-z0-9._-]*$/.test(demandaId ?? "")) {
    throw new ErroUso("--demanda obrigatória (letras, números, ponto, hífen e sublinhado)");
  }
  const config = carregarConfig(raiz);
  const caminhoEstado = join(raiz, config.estado);
  const estado = lerJson(caminhoEstado);
  if (estado.demanda?.id !== demandaId) {
    throw new ErroUso(`demanda ativa é "${estado.demanda?.id ?? "nenhuma"}", não "${demandaId}"`);
  }
  return { config, caminhoEstado, estado };
}

function gravarEstado(caminho, estado) {
  const temporario = `${caminho}.tmp`;
  writeFileSync(temporario, `${JSON.stringify(estado, null, 2)}\n`, "utf8");
  renameSync(temporario, caminho);
}

export async function executarPerfil({ raiz = RAIZ_PADRAO, perfil, demanda, base, integral = false, entrega = false }) {
  if (!PERFIS.includes(perfil)) throw new ErroUso(`--perfil deve ser ${PERFIS.join(" | ")}`);
  if (entrega && !["qg2", "qg3"].includes(perfil)) throw new ErroUso("--entrega vale só para qg2 ou qg3");
  const { config, caminhoEstado, estado: estadoInicial } = carregar(raiz, demanda);
  const referencia = entrega || base === undefined ? referenciaDaDemanda(raiz, config, estadoInicial.demanda) : null;
  const refBase = base ?? referencia.ref;
  const baseSha = base === undefined ? referencia.sha : resolverBase(raiz, refBase);
  // Entrega cobre o diff inteiro da demanda: outra base não fecha entrega.
  if (entrega && baseSha !== referencia.sha) {
    throw new ErroUso(`--entrega exige a base de referenciaBase (${referencia.sha}), não ${refBase}`);
  }
  const head = git(raiz, ["rev-parse", "--verify", "--quiet", "HEAD"]).saida.trim() || null;
  const ignorar = config.fingerprint?.ignorar ?? [];

  const arquivos = arquivosAlterados(raiz, baseSha);
  const fingerprint = calcularFingerprint(raiz, arquivos, ignorar);
  const checagens = [];
  const aRegistrar = [];
  const controle = { recarregado: false, servidores: servidoresDoPortao(raiz, config) };
  try {
    for (const item of selecionarChecagens(config, perfil, arquivos, integral)) {
      const pronta = reaproveitar(raiz, item, baseSha, fingerprint.valor);
      if (pronta) {
        checagens.push(pronta);
        continue;
      }
      const c = await executarComRecarga(raiz, item, config, { demanda, base: baseSha }, controle);
      checagens.push(c);
      if (item.reaproveitavel && c.status === "PASS") aRegistrar.push(item.cmd);
    }
  } finally {
    controle.servidores.encerrar();
  }

  const depois = calcularFingerprint(raiz, arquivosAlterados(raiz, baseSha), ignorar);
  if (depois.valor !== fingerprint.valor) {
    checagens.push({
      nome: "arvore-estavel",
      origem: "perfil",
      comando: "(interno)",
      exit: null,
      duracaoMs: 0,
      status: "FAIL",
      motivo: `arquivos mudaram durante a execução: ${diferencas(fingerprint.porArquivo, depois.porArquivo).join(", ")}`,
    });
  } else {
    const em = new Date().toISOString();
    for (const cmd of aRegistrar) registrarReaproveitavel(raiz, cmd, { base: baseSha, fingerprint: fingerprint.valor, em });
  }

  const ruins = checagens.filter((c) => c.status === "FAIL" || c.status === "BLOCKED");
  const status = ruins.some((c) => c.status === "FAIL") ? "FAIL" : ruins.length ? "BLOCKED" : "PASS";
  const agora = new Date().toISOString();
  const relEvidencia = `${config.evidencias}/${demanda}/${perfil}-${agora.replace(/[:.]/g, "-")}.json`;
  const evidencia = {
    demanda,
    perfil,
    integral,
    entrega,
    status,
    em: agora,
    base: { ref: refBase, sha: baseSha },
    head,
    fingerprint: fingerprint.valor,
    arquivos: fingerprint.porArquivo,
    arquivosConsiderados: arquivos,
    checagens,
  };
  mkdirSync(dirname(join(raiz, relEvidencia)), { recursive: true });
  writeFileSync(join(raiz, relEvidencia), `${JSON.stringify(evidencia, null, 2)}\n`, "utf8");

  // Relê o estado: só a verificação da demanda muda.
  const estado = lerJson(caminhoEstado);
  if (estado.demanda?.id !== demanda) throw new ErroUso("a demanda ativa mudou durante a execução");
  fixarReferenciaDaDemanda(estado.demanda, referencia?.sha);
  estado.demanda.verificacao = {
    ...(estado.demanda.verificacao ?? {}),
    [perfil]: {
      status,
      integral,
      entrega,
      em: agora,
      base: baseSha,
      head,
      fingerprint: fingerprint.valor,
      checagens: checagens.map(resumoChecagem),
      evidencia: relEvidencia,
    },
  };
  estado.demanda.fingerprint = fingerprint.valor;
  gravarEstado(caminhoEstado, estado);

  const limite = config.limiteDemandasConcluidas ?? 10;
  const avisos =
    (estado.demandasConcluidas?.length ?? 0) > limite
      ? [`demandasConcluidas passa do limite de ${limite}; resumir no estado (histórico no Git)`]
      : [];
  return { ...evidencia, evidencia: relEvidencia, avisos };
}

const resumoChecagem = (c) => ({
  nome: c.nome,
  status: c.status,
  comando: c.comando,
  exit: c.exit,
  ...(c.motivo ? { motivo: c.motivo } : {}),
  ...(c.recarga ? { recarga: c.recarga.reaplicada ? "reaplicada" : c.recarga.motivo } : {}),
  ...(c.servidores ? { servidores: c.servidores } : {}),
});

/** A checagem pelo nome, em perfis, críticos ou áreas (nesta ordem de busca). */
function acharChecagem(config, nome) {
  for (const p of PERFIS) {
    const i = (config.perfis?.[p] ?? []).find((x) => x.nome === nome);
    if (i) return { ...i, origem: "perfil" };
  }
  const critico = (config.criticos ?? []).find((x) => x.nome === nome);
  if (critico) return { ...critico, origem: "critico", seExistir: false };
  const area = (config.smokesPorArea ?? []).find((x) => x.nome === nome);
  if (area) return { ...area, origem: "area" };
  return null;
}

/**
 * Uma checagem só, com evidência e fingerprint (critério de aceite que cita um smoke ou e2e).
 * Não substitui perfil: grava em `verificacao.avulsas.<nome>` e não mexe em `demanda.fingerprint`.
 */
export async function executarChecagemAvulsa({ raiz = RAIZ_PADRAO, checagem: nome, demanda, base }) {
  const { config, caminhoEstado, estado: estadoInicial } = carregar(raiz, demanda);
  const item = acharChecagem(config, nome);
  if (!item) throw new ErroUso(`checagem "${nome}" não existe em perfis, criticos nem smokesPorArea`);
  const referencia = base === undefined ? referenciaDaDemanda(raiz, config, estadoInicial.demanda) : null;
  const refBase = base ?? referencia.ref;
  const baseSha = base === undefined ? referencia.sha : resolverBase(raiz, refBase);
  const head = git(raiz, ["rev-parse", "--verify", "--quiet", "HEAD"]).saida.trim() || null;
  const ignorar = config.fingerprint?.ignorar ?? [];
  const arquivos = arquivosAlterados(raiz, baseSha);
  const fingerprint = calcularFingerprint(raiz, arquivos, ignorar);
  const controle = { recarregado: false, servidores: servidoresDoPortao(raiz, config) };
  const checagens = [];
  try {
    checagens.push(await executarComRecarga(raiz, item, config, { demanda, base: baseSha }, controle));
  } finally {
    controle.servidores.encerrar();
  }
  const depois = calcularFingerprint(raiz, arquivosAlterados(raiz, baseSha), ignorar);
  if (depois.valor !== fingerprint.valor) {
    checagens.push({
      nome: "arvore-estavel",
      origem: "perfil",
      comando: "(interno)",
      exit: null,
      duracaoMs: 0,
      status: "FAIL",
      motivo: `arquivos mudaram durante a execução: ${diferencas(fingerprint.porArquivo, depois.porArquivo).join(", ")}`,
    });
  }
  const ruins = checagens.filter((c) => c.status === "FAIL" || c.status === "BLOCKED");
  const status = ruins.some((c) => c.status === "FAIL") ? "FAIL" : ruins.length ? "BLOCKED" : checagens[0].status;
  const agora = new Date().toISOString();
  const relEvidencia = `${config.evidencias}/${demanda}/checagem-${nome}-${agora.replace(/[:.]/g, "-")}.json`;
  const evidencia = {
    demanda,
    checagem: nome,
    status,
    em: agora,
    base: { ref: refBase, sha: baseSha },
    head,
    fingerprint: fingerprint.valor,
    arquivos: fingerprint.porArquivo,
    arquivosConsiderados: arquivos,
    checagens,
  };
  mkdirSync(dirname(join(raiz, relEvidencia)), { recursive: true });
  writeFileSync(join(raiz, relEvidencia), `${JSON.stringify(evidencia, null, 2)}\n`, "utf8");

  const estado = lerJson(caminhoEstado);
  if (estado.demanda?.id !== demanda) throw new ErroUso("a demanda ativa mudou durante a execução");
  fixarReferenciaDaDemanda(estado.demanda, referencia?.sha);
  const verificacao = estado.demanda.verificacao ?? {};
  verificacao.avulsas = {
    ...(verificacao.avulsas ?? {}),
    [nome]: { status, em: agora, base: baseSha, head, fingerprint: fingerprint.valor, checagens: checagens.map(resumoChecagem), evidencia: relEvidencia },
  };
  estado.demanda.verificacao = verificacao;
  gravarEstado(caminhoEstado, estado);
  return { ...evidencia, evidencia: relEvidencia };
}

function diferencas(antes, agora) {
  return [...new Set([...Object.keys(antes), ...Object.keys(agora)])]
    .filter((a) => antes[a] !== agora[a])
    .sort();
}

/**
 * Cada perfil registrado precisa corresponder à árvore atual e estar em PASS.
 * Com `perfil`, confere só ele: no meio do ciclo, os perfis seguintes ainda serão refeitos.
 */
export function verificarFingerprint({ raiz = RAIZ_PADRAO, demanda, perfil: unico }) {
  if (unico && !PERFIS.includes(unico)) throw new ErroUso(`--perfil deve ser ${PERFIS.join(" | ")}`);
  const { config, estado } = carregar(raiz, demanda);
  const registrados = Object.entries(estado.demanda.verificacao ?? {}).filter(
    ([nome, v]) => (unico ? nome === unico : PERFIS.includes(nome)) && v?.fingerprint && v?.base,
  );
  if (!registrados.length) return { ok: false, demanda, motivo: "sem fingerprint registrado pelo qg.mjs", perfis: [] };

  const perfis = registrados.map(([perfil, v]) => {
    const arquivos = arquivosAlterados(raiz, v.base);
    const atual = calcularFingerprint(raiz, arquivos, config.fingerprint?.ignorar ?? []);
    const baseConfere = !v.entrega || v.base === referenciaDaDemanda(raiz, config, estado.demanda).sha;
    const confere = atual.valor === v.fingerprint && baseConfere;
    const caminho = v.evidencia ? join(raiz, v.evidencia) : "";
    let divergentes = null;
    if (!confere && caminho && existsSync(caminho)) {
      divergentes = diferencas(lerJson(caminho).arquivos, atual.porArquivo);
    }
    return {
      perfil,
      confere,
      status: v.status,
      base: v.base,
      head: v.head,
      integral: v.integral === true,
      entrega: v.entrega === true,
      ...(baseConfere ? {} : { motivo: "base da entrega diverge da referenciaBase da demanda" }),
      registrado: v.fingerprint,
      atual: atual.valor,
      ...(confere ? {} : { divergentes: divergentes ?? "detalhe local ausente; reexecutar o perfil" }),
    };
  });
  return { ok: perfis.every((p) => p.confere && p.status === "PASS"), demanda, perfis };
}

/**
 * O QG-2 de entrega libera homologação e corpo de PR: PASS, base de `referenciaBase`
 * e fingerprint igual ao da árvore. Demanda sem código fora dos ignorados o dispensa.
 */
export function verificarEntrega({ raiz = RAIZ_PADRAO, demanda }) {
  const { config, estado } = carregar(raiz, demanda);
  const base = referenciaDaDemanda(raiz, config, estado.demanda).sha;
  const atual = calcularFingerprint(raiz, arquivosAlterados(raiz, base), config.fingerprint?.ignorar ?? []);
  const v = estado.demanda.verificacao?.qg2;
  // O diff vazio não apaga registro de entrega reprovado, de outra base ou
  // divergente. Dispensa só quando não há evidência QG-2 para verificar.
  if (!v && Object.keys(atual.porArquivo).length === 0) {
    return { ok: true, demanda, motivo: "sem código fora dos ignorados; QG-2 de entrega dispensado" };
  }
  const falha = (motivo, extra = {}) => ({ ok: false, demanda, motivo, atual: atual.valor, ...extra });
  if (!v?.entrega) return falha("sem QG-2 de entrega registrado; rodar o fechamento de entrega");
  if (v.base !== base) return falha(`QG-2 de entrega com base ${v.base}, esperada ${base}`);
  if (v.status !== "PASS") return falha(`QG-2 de entrega em ${v.status}`, { evidencia: v.evidencia });
  if (v.fingerprint !== atual.valor) {
    const caminho = v.evidencia ? join(raiz, v.evidencia) : "";
    const divergentes =
      caminho && existsSync(caminho) ? diferencas(lerJson(caminho).arquivos, atual.porArquivo) : "detalhe local ausente";
    return falha("fingerprint divergente; refazer o fechamento de entrega", { registrado: v.fingerprint, divergentes });
  }
  return { ok: true, demanda, fingerprint: v.fingerprint, evidencia: v.evidencia };
}

/** O diff do ticket (desde `baseTicket`) obriga o QG-2 no próprio ticket? */
export function gatilhoQg2({ raiz = RAIZ_PADRAO, baseTicket = "HEAD" }) {
  const config = carregarConfig(raiz);
  const sha = git(raiz, ["rev-parse", "--verify", "--quiet", `${baseTicket}^{tree}`]);
  if (!sha.ok) throw new ErroUso(`base do ticket não encontrada: ${baseTicket}`);
  const arquivos = qg2NoTicket(config, arquivosAlterados(raiz, git(raiz, ["rev-parse", baseTicket]).saida.trim()));
  return { qg2NoTicket: arquivos.length > 0, arquivos };
}

// --- CLI --------------------------------------------------------------------------

function lerArgs(argv) {
  const opcoes = {};
  const comValor = {
    "--perfil": "perfil",
    "--demanda": "demanda",
    "--base": "base",
    "--raiz": "raiz",
    "--base-ticket": "baseTicket",
    "--checagem": "checagem",
  };
  const marcas = {
    "--verificar-fingerprint": "verificar",
    "--verificar-entrega": "verificarEntrega",
    "--gatilho-qg2": "gatilho",
    "--integral": "integral",
    "--entrega": "entrega",
    "--construir": "construirPedido",
  };
  for (let i = 0; i < argv.length; i += 1) {
    if (marcas[argv[i]]) opcoes[marcas[argv[i]]] = true;
    else if (comValor[argv[i]]) {
      if (argv[i + 1] === undefined || argv[i + 1].startsWith("--")) throw new ErroUso(`${argv[i]} sem valor`);
      opcoes[comValor[argv[i]]] = argv[++i];
    } else throw new ErroUso(`opção desconhecida: ${argv[i]}`);
  }
  return opcoes;
}

async function principal() {
  try {
    const { verificar, verificarEntrega: pedeEntrega, gatilho, construirPedido, ...opcoes } = lerArgs(process.argv.slice(2));
    if (construirPedido) {
      const r = await construir(opcoes);
      console.log(JSON.stringify(r, null, 2));
      return r.status === "PASS" ? 0 : 1;
    }
    if (gatilho) {
      console.log(JSON.stringify(gatilhoQg2(opcoes), null, 2));
      return 0;
    }
    if (opcoes.checagem !== undefined) {
      if (opcoes.perfil) throw new ErroUso("--checagem não combina com --perfil");
      const r = await executarChecagemAvulsa(opcoes);
      const { checagem, status, base, fingerprint, evidencia } = r;
      const checagens = r.checagens.map(({ nome, status: s, exit, duracaoMs, motivo, recarga, servidores }) => ({ nome, status: s, exit, duracaoMs, motivo, recarga, servidores }));
      console.log(JSON.stringify({ checagem, status, base, fingerprint, checagens, evidencia }, null, 2));
      return status === "PASS" ? 0 : 1;
    }
    if (pedeEntrega) {
      const r = verificarEntrega(opcoes);
      console.log(JSON.stringify(r, null, 2));
      return r.ok ? 0 : 1;
    }
    if (verificar) {
      const r = verificarFingerprint(opcoes);
      console.log(JSON.stringify(r, null, 2));
      return r.ok ? 0 : 1;
    }
    const r = await executarPerfil(opcoes);
    const { perfil, entrega, status, base, fingerprint, evidencia, avisos } = r;
    const checagens = r.checagens.map(({ nome, status: s, exit, duracaoMs, motivo, recarga, servidores }) => ({ nome, status: s, exit, duracaoMs, motivo, recarga, servidores }));
    console.log(JSON.stringify({ perfil, entrega, status, base, fingerprint, checagens, evidencia, avisos }, null, 2));
    return status === "PASS" ? 0 : 1;
  } catch (erro) {
    console.error(`qg: ${erro.message}`);
    return 2;
  }
}

if (process.argv[1] && realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url))) {
  process.exitCode = await principal();
}
