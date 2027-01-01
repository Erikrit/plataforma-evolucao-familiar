// Uso diário da EST-V3 supervisionada: a sessão trabalha numa cópia local sem remoto, e o resultado
// volta como uma branch local, para revisão. Nada é publicado e nenhuma aprovação é criada aqui.
// A partir da pasta do projeto:
//   node scripts/esteira-v3/src/uso/copia.ts preparar <ticket> <pasta-nova> [--sem-instalar]
//   node scripts/esteira-v3/src/uso/copia.ts trazer <pasta-da-copia>
import { execFileSync, execSync } from "node:child_process";
import { randomUUID } from "node:crypto";
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { dirname, isAbsolute, join, relative, resolve } from "node:path";
import { carregarNucleo } from "../enxuto/nucleo.ts";
import { montarPacote } from "../enxuto/pacote.ts";
import { carregarCanônico } from "../ponte/carregar-mjs.ts";

class Recusa extends Error {}
const recusar = (motivo: string): never => { throw new Recusa(motivo); };
const git = (cwd: string, args: string[], env: Record<string, string> = {}) =>
  execFileSync("git", args, { cwd, encoding: "utf8", windowsHide: true, maxBuffer: 64 * 1024 * 1024, env: { ...process.env, ...env } }).trim();
const linhas = (s: string) => s.split("\0").filter(Boolean);
const json = <T>(arquivo: string) => JSON.parse(readFileSync(arquivo, "utf8")) as T;

type Checagem = { nome: string; padroes?: string[]; requer?: string[]; perfis?: string[] };
type Config = { estado: string; evidencias: string; qg2NoTicket?: string[]; criticos?: Checagem[]; smokesPorArea?: Checagem[] };
type Marca = { ticket: string; demanda: string; base: string };
const MARCA = ".esteira-local/copia.json", RESULTADO = "refs/est-v3/resultado";
// Limites do começo (ADOCAO-PROPOSTA): saúde, permissão, banco, publicação e controles ficam no fluxo atual.
const SENSIVEL = /^apps\/.*(cuidados|anexos|convite|\/auth\/|cookie|sessao|permiss|autoriza)|^(infra|deploy)\/|(^|\/)(docker-compose|Dockerfile)/i;

async function foraDosLimites(config: Config, caminhos: string[]) {
  const { tocaControle } = await carregarCanônico<{ tocaControle: (c: string) => boolean }>("anti-loop.mjs");
  const banco = (config.qg2NoTicket ?? []).map((p) => new RegExp(p));
  // Uma pasta pode vir citada sem a barra final.
  return caminhos.filter((c) => [c, `${c}/`].some((x) => SENSIVEL.test(x) || tocaControle(x) || banco.some((r) => r.test(x))));
}

async function preparar(origem: string, ticket: string, destino: string, instalar: boolean) {
  const raiz = resolve(origem, destino), dentro = relative(origem, raiz);
  if (!dentro.startsWith("..") && !isAbsolute(dentro)) recusar("DESTINO_DENTRO_DO_PROJETO");
  if (existsSync(raiz) && readdirSync(raiz).length) recusar("DESTINO_NAO_VAZIO");
  if (git(origem, ["status", "--porcelain", "--untracked-files=no"])) recusar("MUDANCAS_SEM_COMMIT: elas não iriam para a cópia");
  const base = git(origem, ["rev-parse", "HEAD"]), n = await carregarNucleo();
  try {
    mkdirSync(dirname(raiz), { recursive: true });
    git(dirname(raiz), ["-c", "advice.detachedHead=false", "clone", "-q", "--no-local", origem, raiz]);
    git(raiz, ["remote", "remove", "origin"]);
    // O portão compara com origin/develop: na cópia, esse nome aponta para o ponto de partida.
    git(raiz, ["update-ref", "refs/remotes/origin/develop", base]);

    const lido = n.lerConfiguracao(raiz), demanda = lido?.estado.demanda;
    if (!lido || !demanda) return recusar("CONFIG_INDISPONIVEL");
    // Demanda aprovada, ticket pronto, dependências e fechamento: regra canônica.
    const p = n.planejar(raiz, lido, demanda.id, n.LIMITES.tickets) as ReturnType<typeof n.planejar> & { examinados?: { ticket: string; motivo: string; status: string }[] };
    const exame = p.examinados?.find((e) => e.ticket === ticket);
    if (!p.plano?.includes(ticket)) recusar(`TICKET_NAO_ELEGIVEL: ${p.motivo ?? (exame ? `${exame.motivo} (${exame.status})` : "não está na demanda ativa")}`);
    const doc = n.versoesDoTicket(raiz, demanda.tickets, ticket)!.depois.replace(/\r\n/g, "\n");
    if (!/^\*\*Risco:\*\*\s*(baixo|m[eé]dio)\b/im.test(doc)) recusar("RISCO_FORA_DO_LIMITE: só baixo ou médio");
    const muda = [...(/^\*\*Muda:\*\*(.*(?:\n(?!\n|\*\*).+)*)/m.exec(doc)?.[1] ?? "").matchAll(/`([^`\s]+\/[^`\s]*|[^`\s]+\.\w+)`/g)].map((m) => m[1]!);
    if (!muda.length) recusar("TICKET_SEM_MUDA: listar em **Muda:** os arquivos ou pastas, entre crases");
    const config = lido.config as unknown as Config, fora = await foraDosLimites(config, muda);
    if (fora.length) recusar(`FORA_DOS_LIMITES: ${fora.join(", ")}`);
    const pacote = montarPacote(n, { raiz, ticket, papel: "DEV" });
    if (!pacote.ok) return recusar(pacote.motivo);

    const marca: Marca = { ticket, demanda: demanda.id, base };
    writeFileSync(join(raiz, MARCA), JSON.stringify(marca, null, 2) + "\n");
    const ambiente = [...(config.criticos ?? []), ...(config.smokesPorArea ?? [])].filter((c) => c.requer?.length && c.perfis?.includes("qg1")
      && c.padroes?.some((x) => muda.some((m) => new RegExp(x).test(m) || new RegExp(x).test(`${m}/`)))).map((c) => c.nome);
    if (instalar) for (const cmd of ["npm ci", "npm run db:generate"]) {
      console.error(`> ${cmd}`);
      execSync(cmd, { cwd: raiz, stdio: ["ignore", 2, 2], windowsHide: true });
    }
    return { acao: "PRONTA", copia: raiz, ...marca, pacoteBytes: pacote.bytes,
      ...(ambiente.length ? { aviso: `O portão deste ticket usa banco e servidor locais (${ambiente.join(", ")}). A cópia não recebe arquivos .env.` } : {}) };
  } catch (erro) {
    // A pasta estava vazia ou não existia: tudo nela é desta preparação.
    rmSync(raiz, { recursive: true, force: true, maxRetries: 5 });
    throw erro;
  }
}

async function trazer(origem: string, destino: string) {
  const raiz = resolve(origem, destino), arquivoMarca = join(raiz, MARCA);
  if (!existsSync(arquivoMarca)) return recusar("COPIA_DESCONHECIDA");
  const { ticket, demanda, base } = json<Marca>(arquivoMarca), branch = `est-v3/${ticket}`;
  try { git(origem, ["cat-file", "-e", `${base}^{commit}`]); } catch { recusar("COPIA_DE_OUTRO_PROJETO"); }
  if (git(origem, ["branch", "--list", branch])) recusar(`BRANCH_JA_EXISTE: ${branch}`);
  const n = await carregarNucleo(), dir = n.dirOrquestrador(raiz), execucaoId = randomUUID();
  if (n.adquirirLock(dir, { execucaoId }).acao !== "SEGUIR") recusar("SESSAO_EM_ANDAMENTO");
  try {
    const enxuto = join(raiz, ".esteira-local/enxuto");
    const relatorios = (existsSync(enxuto) ? readdirSync(enxuto) : []).map((d) => join(enxuto, d, "relatorio.json")).filter((f) => existsSync(f));
    const ultimo = relatorios.sort((a, b) => statSync(a).mtimeMs - statSync(b).mtimeMs).at(-1);
    const rel = ultimo ? json<{ motivo: string; execucao: string }>(ultimo) : null;
    if (rel?.motivo !== "SUCESSO") return recusar(`EXECUCAO_SEM_SUCESSO: ${rel?.motivo ?? "nenhuma execução"}`);
    if (git(raiz, ["rev-parse", "HEAD"]) !== base) recusar("COPIA_COM_COMMIT");
    const { verificarFingerprint } = await carregarCanônico<{ verificarFingerprint: (a: object) => { ok: boolean } }>("qg.mjs");
    if (!verificarFingerprint({ raiz, demanda, perfil: "qg1" }).ok) recusar("MUDOU_DEPOIS_DO_PORTAO: o código não é o que o QG-1 aprovou");
    // ADO-01, condição 5: teste ou régua enfraquecidos param aqui, pela mesma regra do publicador.
    const { deltaDoTicket } = await carregarCanônico<{ deltaDoTicket: (r: string, b: string) => { diff: string } }>("publicacao.mjs");
    const { detectarEnfraquecimento } = await carregarCanônico<{ detectarEnfraquecimento: (d: string) => { arquivo: string | null; tipo: string }[] }>("anti-loop.mjs");
    const achados = detectarEnfraquecimento(deltaDoTicket(raiz, base).diff);

    // Índice próprio: nem a pasta da cópia nem a do projeto mudam.
    const indice = { GIT_INDEX_FILE: join(raiz, ".esteira-local", "indice-resultado") };
    git(raiz, ["read-tree", "HEAD"], indice);
    git(raiz, ["add", "-A"], indice);
    const arquivos = linhas(git(raiz, ["diff", "--cached", "--name-only", "--no-renames", "-z", "HEAD"], indice));
    const config = json<Config>(join(raiz, "esteira.config.json")), fora = await foraDosLimites(config, arquivos);
    if (fora.length) recusar(`FORA_DOS_LIMITES: ${fora.join(", ")}`);
    if (achados.length) recusar(`ENFRAQUECIMENTO: ${achados.map((a) => `${a.arquivo ?? "diff"} (${a.tipo})`).join(", ")}. Decisão do Presidente.`);
    const nome = git(origem, ["config", "user.name"]), email = git(origem, ["config", "user.email"]);
    const commit = git(raiz, ["commit-tree", git(raiz, ["write-tree"], indice), "-p", base, "-m", `chore(est-v3): resultado do ticket ${ticket}`, "-m", `Execução ${rel.execucao}. QG-1 e verificador PASS. Aguarda revisão.`],
      { GIT_AUTHOR_NAME: nome, GIT_AUTHOR_EMAIL: email, GIT_COMMITTER_NAME: nome, GIT_COMMITTER_EMAIL: email });
    git(raiz, ["update-ref", RESULTADO, commit]);
    git(origem, ["fetch", "-q", "--no-tags", "--no-write-fetch-head", raiz, `${RESULTADO}:refs/heads/${branch}`]);
    // Evidência é local e ignorada pelo Git; o fechamento da entrega precisa dela. Nunca sobrescreve.
    const evidencias = join(config.evidencias, demanda);
    if (existsSync(join(raiz, evidencias))) cpSync(join(raiz, evidencias), join(origem, evidencias), { recursive: true, force: false });
    return { acao: "TRAZIDO", branch, commit: commit.slice(0, 8), base: base.slice(0, 8), execucao: rel.execucao, arquivos };
  } finally { n.liberarLock(dir, { execucaoId }); }
}

const [comando, ...resto] = process.argv.slice(2), instalar = !resto.includes("--sem-instalar"), args = resto.filter((a) => a !== "--sem-instalar");
try {
  const origem = resolve(git(process.cwd(), ["rev-parse", "--show-toplevel"]));
  const saida = comando === "preparar" && args.length === 2 ? await preparar(origem, args[0]!, args[1]!, instalar)
    : comando === "trazer" && args.length === 1 ? await trazer(origem, args[0]!)
      : recusar("USO: preparar <ticket> <pasta-nova> | trazer <pasta-da-copia>");
  console.log(JSON.stringify(saida, null, 2));
} catch (erro) {
  console.log(JSON.stringify({ acao: "PARAR", motivo: erro instanceof Recusa ? erro.message : `ERRO: ${String(erro).slice(0, 400)}` }, null, 2));
  process.exitCode = 2;
}
