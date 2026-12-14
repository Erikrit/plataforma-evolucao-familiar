#!/usr/bin/env node
// Adaptador de sessão da EST-V3 (EST3-T04): uma sessão NOVA do Claude Code por ação, em modo não
// interativo, com argumentos fixos e sem shell. O resultado de cada sessão é lido SÓ do estado
// canônico e da evidência do qg.mjs, nunca do texto da sessão. A sessão não publica: com
// --publicar, o controlador publica (publicacao.mjs, T05), só para remoto de ensaio.
//
//   npm run esteira:executar -- <DEMANDA> --dry-run
//   npm run esteira:executar -- <DEMANDA> --max-tickets N [--publicar]   (N só reduz o teto do piloto)
//   npm run esteira:executar -- <DEMANDA> --recuperar-publicacao <execucaoId> --justificativa "<texto>"
import {execFileSync, spawn} from 'node:child_process';
import {readdirSync, readFileSync, realpathSync, statSync} from 'node:fs';
import {delimiter, isAbsolute, join, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {LIMITES} from './roteamento.mjs';
import {lerFaixa} from './faixa-delegada.mjs';
import {dirOrquestrador, executarBloco, lerJournal, recuperarPublicacao} from './executar-bloco.mjs';
import {criarPublicador, headDe, remotoDeEnsaio} from './publicacao.mjs';
import {MARCA_SESSAO} from './publicar-ticket.mjs';
import {avaliarFalhaHerdada} from './falha-herdada.mjs';
import {executarChecagem, verificarFingerprint} from './qg.mjs';

const slug = /^[a-zA-Z0-9][a-zA-Z0-9_-]{0,100}$/;
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const par = (motivo, extra = {}) => ({acao: 'PARAR', motivo, destino: 'OPERADOR', ...extra});
const inconclusivo = (motivo) => ({status: 'INCONCLUSIVO', motivo});

// ---------------------------------------------------------------- CLI do motor

/**
 * Argumentos fixos da sessão. O prompt é só o comando da skill com o id do ticket (validado como
 * slug): nenhum texto do ticket passa pela linha de comando. Sem bypass de permissões: edições
 * aceitas, qualquer outra coisa que pediria permissão é negada (`--permission-prompts none`), e só
 * as configurações do projeto valem (hooks e regras de negação do repositório).
 */
export function argumentosSessao({sessaoId, ticket}) {
  if (!uuid.test(sessaoId ?? '') || !slug.test(ticket ?? '')) throw new Error('sessão ou ticket inválido');
  return ['-p', '--session-id', sessaoId, '--output-format', 'json', '--permission-mode', 'acceptEdits',
    '--permission-prompts', 'none', '--setting-sources', 'project,local', `/implementar ${ticket}`];
}

/** Executável do Claude Code pelo PATH (arquivo existente); null se ausente. Não executa nada. */
export function localizarCli({env = process.env, plataforma = process.platform} = {}) {
  const nomes = plataforma === 'win32' ? ['claude.exe'] : ['claude'];
  for (const dir of (env.PATH ?? env.Path ?? '').split(delimiter)) {
    if (!dir || !isAbsolute(dir)) continue;
    for (const n of nomes) {
      const c = join(dir, n);
      try { if (statSync(c).isFile()) return c; } catch { /* próximo */ }
    }
  }
  return null;
}

/** Confere o executável com `--version`; falha fechada se não responder uma versão. */
export function conferirCli(cli, {executar = execFileSync} = {}) {
  if (!cli) return par('CLI_AUSENTE');
  try {
    const v = String(executar(cli, ['--version'], {encoding: 'utf8', timeout: 30_000, windowsHide: true, stdio: ['ignore', 'pipe', 'ignore']})).trim();
    const m = /^(\d+\.\d+\.\d+)/.exec(v);
    return m ? {acao: 'SEGUIR', versao: m[1]} : par('CLI_INDISPONIVEL');
  } catch { return par('CLI_INDISPONIVEL'); }
}

// Credenciais de Git/publicação, banco e VPS não chegam à sessão; autenticação do motor sim.
const ENV_SENSIVEL = /TOKEN|SECRET|PASSWORD|SENHA|PASSWD|CREDENTIAL|PRIVATE|^GH_|^GITHUB_|^GIT_|DATABASE_URL|^PG|SSH_AUTH_SOCK|^VPS|^AWS_|^AZURE_|^NPM_/i;
const ENV_MOTOR = /^(ANTHROPIC_API_KEY|CLAUDE_CODE_OAUTH_TOKEN)$/;
export function ambienteSessao(env = process.env) {
  const limpo = {};
  for (const [k, v] of Object.entries(env)) {
    if (k === 'CLAUDECODE' || (ENV_SENSIVEL.test(k) && !ENV_MOTOR.test(k))) continue;
    limpo[k] = v;
  }
  return limpo;
}

// ---------------------------------------------------------------- configuração e plano

/** esteira.config.json e estado; null em qualquer falta (falha fechada). */
export function lerConfiguracao(raiz) {
  try {
    const config = JSON.parse(readFileSync(join(raiz, 'esteira.config.json'), 'utf8'));
    if (typeof config?.estado !== 'string' || typeof config?.evidencias !== 'string') return null;
    const estado = JSON.parse(readFileSync(join(raiz, config.estado), 'utf8'));
    return {config, estado};
  } catch { return null; }
}

const statusDoc = (t) => /^\*\*Status:\*\*\s*([A-Z_]+)\b/m.exec(t)?.[1];
const numero = (n) => /^([0-9]+[a-z]?)-/.exec(n)?.[1];
/** Status que podem entrar no plano; qualquer outro (PENDING_HUMAN, BLOCKED, NEEDS_DECISION, IN_VALIDATION, COMPLETED…) fica fora. */
export const STATUS_CANDIDATOS = Object.freeze(['PENDING', 'READY']);
const SEM_DEPENDENCIA = /^(?:—|-|nenhum|nenhuma|nada)\.?$/i;

/** Números de que o ticket depende (`**Bloqueado por:**`): [] sem dependência; null se não reconhecido (falha fechada). */
export function lerDependencias(doc) {
  const s = /^\*\*Bloqueado por:\*\*[ \t]*([^\n]*)$/m.exec(doc ?? '')?.[1]?.trim();
  if (!s) return null;
  if (SEM_DEPENDENCIA.test(s)) return [];
  return /^\d+[a-z]?(?:\s*,\s*\d+[a-z]?)*\.?$/.test(s) ? s.replace(/\.$/, '').split(',').map((x) => x.trim()) : null;
}

/** Por que o plano saiu vazio, a partir dos tickets examinados. */
function explicarPlanoVazio(examinados) {
  const porStatus = {};
  for (const e of examinados.filter((x) => !STATUS_CANDIDATOS.includes(x.status))) porStatus[e.status ?? 'SEM_STATUS'] = (porStatus[e.status ?? 'SEM_STATUS'] ?? 0) + 1;
  const status = Object.entries(porStatus).map(([k, n]) => `${k}: ${n}`).join(', ') || 'nenhum';
  const candidatos = examinados.filter((e) => STATUS_CANDIDATOS.includes(e.status));
  if (!candidatos.length) return `Plano vazio: nenhum ticket PENDING ou READY na pasta (fora por status — ${status}).`;
  return `Plano vazio: nenhum ticket PENDING ou READY elegível. Candidatos fora: ${candidatos.map((e) => `${e.ticket} (${e.motivo})`).join('; ')}. Fora por status — ${status}.`;
}

/**
 * Plano da demanda: tickets PENDING ou READY, na ordem da pasta, com dependências COMPLETED (ou
 * anteriores no próprio plano) e Faixa delegada válida. Todo ticket examinado sai em `examinados`
 * com decisão e motivo. Não pula a fila: depois do primeiro candidato fora, os seguintes que seriam
 * elegíveis ficam fora por FILA_INTERROMPIDA.
 */
export function planejar(raiz, {config, estado}, demanda, maxTickets) {
  const d = estado?.demanda;
  if (d?.id !== demanda) return par('DEMANDA_NAO_ATIVA');
  if (!['READY', 'IN_PROGRESS'].includes(d.estado) || !['APROVADA', 'DOCUMENTADA'].includes(d.aprovacao?.status)) return par('DEMANDA_NAO_ELEGIVEL');
  if (!/^[a-f0-9]{40}$/.test(d.referenciaBase ?? '')) return par('BASE_INVALIDA');
  if (typeof d.tickets !== 'string' || d.tickets.includes('..')) return par('TICKETS_INVALIDOS');
  let nomes;
  try { nomes = readdirSync(join(raiz, d.tickets)).filter((n) => n.endsWith('.md') && numero(n)); } catch { return par('TICKETS_INVALIDOS'); }
  nomes.sort((a, b) => a.localeCompare(b, 'en', {numeric: true}));
  const docs = new Map(nomes.map((n) => [n.slice(0, -3), readFileSync(join(raiz, d.tickets, n), 'utf8').replace(/\r\n/g, '\n')]));
  const porNumero = new Map([...docs].map(([n, doc]) => [numero(n), statusDoc(doc)]));
  const plano = [], ignorados = [], examinados = [], dependencias = {};
  let interrompidaEm = null;
  for (const [nome, doc] of docs) {
    const status = statusDoc(doc) ?? null;
    const fora = (motivo, extra = {}) => {
      examinados.push({ticket: nome, status, decisao: 'FORA', motivo, ...extra});
      if (!STATUS_CANDIDATOS.includes(status)) return;
      ignorados.push({ticket: nome, motivo});
      if (!['FILA_INTERROMPIDA', 'TETO_DE_TICKETS'].includes(motivo)) interrompidaEm ??= nome;
    };
    if (!STATUS_CANDIDATOS.includes(status)) { fora(status ? 'STATUS_NAO_ELEGIVEL' : 'SEM_STATUS'); continue; }
    if (!slug.test(nome)) { fora('NOME_INVALIDO'); continue; }
    const lista = lerDependencias(doc);
    if (!lista) { fora('DEPENDENCIA_NAO_RECONHECIDA'); continue; }
    const noPlano = (n) => plano.find((p) => numero(p) === n);
    const pendentes = lista.filter((n) => porNumero.get(n) !== 'COMPLETED' && !noPlano(n));
    if (pendentes.length) { fora('DEPENDENCIA_NAO_CONCLUIDA', {pendentes: pendentes.map((n) => `${n}:${porNumero.get(n) ?? 'AUSENTE'}`)}); continue; }
    const faixa = lerFaixa(doc);
    if (!faixa) { fora('SEM_FAIXA_DELEGADA'); continue; }
    if (!faixa.ok) { fora('FAIXA_INVALIDA'); continue; }
    if (/^\*\*Fecha entrega:\*\*\s*sim\b/im.test(doc)) { fora('FECHAMENTO_EXIGE_TRIAGEM'); continue; }
    if (interrompidaEm) { fora('FILA_INTERROMPIDA', {apos: interrompidaEm}); continue; }
    if (plano.length >= maxTickets) { fora('TETO_DE_TICKETS'); continue; }
    plano.push(nome);
    dependencias[nome] = lista.map(noPlano).filter(Boolean);
    examinados.push({ticket: nome, status, decisao: 'ENTRA', motivo: 'ELEGIVEL'});
  }
  return {acao: 'SEGUIR', plano, ignorados, examinados, dependencias, ...(plano.length ? {} : {explicacao: explicarPlanoVazio(examinados)})};
}

// ---------------------------------------------------------------- resultado: estado + evidência

const PERFIS_TICKET = ['qg1', 'qg2'];

/** Falhas comparáveis da evidência do qg.mjs: checagem, status e motivo (ou exit e fim da saída). */
export function falhasDaEvidencia(evidencia) {
  return (evidencia?.checagens ?? []).filter((c) => c?.status === 'FAIL' || c?.status === 'BLOCKED').map((c) => ({
    checagem: c.nome, status: c.status, origem: c.origem,
    motivo: (c.motivo ?? `exit ${c.exit}: ${(c.saida ?? []).slice(-3).join(' | ')}`).slice(0, 500) || 'sem motivo',
  }));
}

/**
 * Lê o resultado da sessão do estado e da evidência (nunca da saída da sessão). Sucesso só com
 * QG-1 PASS, evidência existente e coerente, fingerprint da árvore igual e verificador PASS no
 * mesmo fingerprint. NEEDS_DECISION passa pela regra FALHA_HERDADA.
 */
export async function lerResultado({raiz, demanda, ticket, executarNaBase, agora}) {
  const lido = lerConfiguracao(raiz);
  if (!lido) return inconclusivo('CONFIG_INDISPONIVEL');
  const {config, estado} = lido, d = estado.demanda, t = d?.ticketAtivo;
  if (d?.id !== demanda) return inconclusivo('DEMANDA_DIVERGENTE');
  if (t?.ticket !== ticket) return inconclusivo('TICKET_NAO_REGISTRADO');
  const v = d.verificacao ?? {};
  if (!v.qg1) return inconclusivo('SEM_QG1');
  const falhas = [];
  for (const p of PERFIS_TICKET.filter((x) => v[x])) {
    let ev;
    try { ev = JSON.parse(readFileSync(join(raiz, v[p].evidencia ?? '\0'), 'utf8')); } catch { return inconclusivo('EVIDENCIA_AUSENTE'); }
    if (ev.status !== v[p].status || ev.fingerprint !== v[p].fingerprint || ev.perfil !== p) return inconclusivo('EVIDENCIA_DIVERGENTE');
    falhas.push(...falhasDaEvidencia(ev));
  }
  let fp;
  try { fp = verificarFingerprint({raiz, demanda}); } catch { return inconclusivo('FINGERPRINT_ILEGIVEL'); }
  if (!fp.perfis.length || fp.perfis.some((x) => !x.confere)) return inconclusivo('FINGERPRINT_DIVERGENTE');

  if (t.verificador === 'NEEDS_DECISION') {
    const r = await avaliarFalhaHerdada({
      raiz, demanda, ticket, falhas, referenciaBase: d.referenciaBase, executarNaBase, agora,
      verificador: {status: 'NEEDS_DECISION', motivos: t.verificadorMotivos},
      criticos: (config.criticos ?? []).map((c) => c.nome),
    });
    if (r.acao !== 'FALHA_HERDADA') return {status: 'NEEDS_DECISION', motivo: r.motivo};
    return {status: 'SUCESSO', evidencia: {falhas: []}, herdada: {checagens: r.checagens, proposta: r.proposta, assinatura: r.assinatura}};
  }
  if (falhas.some((f) => f.status === 'FAIL')) return {status: 'FAIL', evidencia: {falhas}};
  if (falhas.length) return {status: 'BLOCKED', evidencia: {falhas}};
  if (v.qg1.status !== 'PASS') return inconclusivo('QG1_SEM_PASS');
  // Nenhum sucesso presumido: verificador ausente, de outro fingerprint ou autoavaliação não contam.
  if (t.verificador === 'FAIL') return {status: 'FAIL', evidencia: {falhas: [{checagem: 'verificador', status: 'FAIL', motivo: 'verificador FAIL'}]}};
  if (t.verificador !== 'PASS' || t.verificadorFingerprint !== v.qg1.fingerprint) return inconclusivo('VERIFICADOR_AUSENTE');
  return {status: 'SUCESSO', evidencia: {falhas: []}};
}

/** Checagem na base pelo comando da configuração confiável (a atual, não a da base). */
export function executorNaBasePadrao(config) {
  return async ({cwd, checagem}) => {
    const item = [...Object.values(config.perfis ?? {}).flat(), ...(config.smokesPorArea ?? [])].find((x) => x.nome === checagem);
    if (!item) return {status: 'BLOCKED', motivo: 'checagem desconhecida'};
    const c = await executarChecagem(cwd, item, config.ambiente ?? {}, {});
    return {status: c.status === 'NOT_APPLICABLE' ? 'BLOCKED' : c.status, motivo: falhasDaEvidencia({checagens: [c]})[0]?.motivo};
  };
}

// ---------------------------------------------------------------- executor de sessão

/**
 * Executor para `executarBloco`: uma sessão nova por chamada, com o id gerado pelo controlador
 * (`--session-id`). Saída da sessão é descartada (só tamanhos); exit diferente de 0 é inconclusivo.
 */
export function criarExecutorClaude({raiz, cli, demanda, spawnFn = spawn, ler = lerResultado, executarNaBase, aoIniciar = () => {}}) {
  return async ({ticket, papel, sessaoId, sinal, registrarFilho}) => {
    if (papel !== 'DEV') return inconclusivo('PAPEL_SEM_ADAPTADOR');
    const args = argumentosSessao({sessaoId, ticket});
    const head = headDe(raiz);
    if (!head) return inconclusivo('HEAD_ILEGIVEL');
    // A sessão não publica: o publicador recusa com a marca, e HEAD movido pela sessão para o bloco.
    const env = {...ambienteSessao(), [MARCA_SESSAO]: '1'};
    const filho = spawnFn(cli, args, {cwd: raiz, shell: false, windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'], env});
    if (filho.pid) registrarFilho(filho.pid);
    aoIniciar({sessaoId, ticket, pid: filho.pid});
    const bytes = {stdout: 0, stderr: 0};
    filho.stdout?.on('data', (b) => { bytes.stdout += b.length; });
    filho.stderr?.on('data', (b) => { bytes.stderr += b.length; });
    const fim = await new Promise((r) => {
      const parar = () => { try { filho.kill(); } catch { /* já saiu */ } };
      sinal?.addEventListener('abort', parar, {once: true});
      filho.on('error', () => r({erro: true}));
      filho.on('close', (code) => { sinal?.removeEventListener('abort', parar); r({code}); });
    });
    if (fim.erro) return inconclusivo('CLI_INDISPONIVEL');
    if (fim.code !== 0) return inconclusivo('SESSAO_SAIDA_NAO_ZERO');
    if (headDe(raiz) !== head) return inconclusivo('SESSAO_ALTEROU_HEAD');
    return ler({raiz, demanda, ticket, executarNaBase});
  };
}

// ---------------------------------------------------------------- comando

export function lerArgs(argv) {
  const o = {dryRun: false, maxTickets: LIMITES.tickets};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--dry-run') o.dryRun = true;
    else if (a === '--publicar') o.publicar = true;
    else if (a === '--recuperar-publicacao') o.recuperarPublicacao = String(argv[++i] ?? '');
    else if (a === '--justificativa') o.justificativa = String(argv[++i] ?? '');
    else if (a === '--max-tickets') {
      const n = Number(argv[++i]);
      if (!Number.isSafeInteger(n) || n < 1 || n > LIMITES.tickets) throw new Error(`--max-tickets deve ser inteiro de 1 a ${LIMITES.tickets} (só reduz o teto)`);
      o.maxTickets = n;
    } else if (!a.startsWith('--') && !o.demanda) o.demanda = a;
    else throw new Error(`argumento desconhecido: ${a}`);
  }
  if (!slug.test(o.demanda ?? '')) throw new Error('informe a demanda');
  if (o.recuperarPublicacao !== undefined && (o.dryRun || o.publicar)) throw new Error('--recuperar-publicacao não combina com --dry-run nem --publicar');
  return o;
}

/**
 * Dry-run: só lê configuração, estado e tickets e procura o executável no PATH; não cria lock,
 * journal, sessão, processo nem arquivo. Execução real: falha fechada sem CLI ou configuração.
 * Com `publicar`, o controlador publica cada ticket com SUCESSO (publicacao.mjs), só para remoto
 * de ensaio; um bloco já começado retoma o plano congelado no journal.
 */
export async function executar({raiz, demanda, dryRun, maxTickets, sinal, publicar = false, publicador, localizar = localizarCli, conferir = conferirCli, spawnFn, executarNaBase, dirJournal, msGraca, aoIniciar}) {
  const lido = lerConfiguracao(raiz);
  if (!lido) return par('CONFIG_INDISPONIVEL');
  const p = planejar(raiz, lido, demanda, maxTickets);
  if (p.acao === 'PARAR') return p;
  const cli = localizar();
  if (dryRun) {
    return {acao: 'DRY_RUN', demanda, plano: p.plano, examinados: p.examinados, ignorados: p.ignorados, ...(p.explicacao ? {explicacao: p.explicacao} : {}),
      maxTickets, publicacao: publicar ? 'CONTROLADOR_REMOTO_DE_ENSAIO' : 'DESLIGADA', cli: cli ?? null,
      argumentos: argumentosSessao({sessaoId: '00000000-0000-4000-8000-000000000000', ticket: p.plano[0] ?? 'TICKET'}), efeitos: 'nenhum'};
  }
  const dir = dirJournal ?? dirOrquestrador(raiz);
  const anterior = lerJournal(dir);
  // Bloco em andamento: o plano congelado no journal vale, não o recalculado dos tickets.
  const plano = anterior?.ok ? anterior.journal.plano : p.plano;
  const dependencias = anterior?.ok ? anterior.journal.dependencias : p.dependencias;
  if (!plano.length) return par('SEM_TICKET_ELEGIVEL', {ignorados: p.ignorados, explicacao: p.explicacao});
  if (publicar && !remotoDeEnsaio(raiz)) return par('REMOTO_NAO_E_ENSAIO');
  const ok = conferir(cli);
  if (ok.acao === 'PARAR') return ok;
  const executor = criarExecutorClaude({raiz, cli, demanda, spawnFn, executarNaBase: executarNaBase ?? executorNaBasePadrao(lido.config), aoIniciar});
  return executarBloco({dir, tickets: plano, dependencias, executor, limites: {tickets: maxTickets}, sinal, ...(msGraca ? {msGraca} : {}),
    ...(publicar ? {publicar: publicador ?? criarPublicador({raiz, demanda})} : {})});
}

if (process.argv[1] && realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url))) {
  let o;
  try { o = lerArgs(process.argv.slice(2)); } catch (e) { console.error(`esteira:executar: ${e.message}`); process.exit(1); }
  const raiz = resolve(process.cwd());
  const sinal = new AbortController();
  process.once('SIGINT', () => sinal.abort());
  // Recuperação de publicação: ação humana nomeada (execução + justificativa); o publicador é idempotente.
  const r = await (o.recuperarPublicacao !== undefined
    ? recuperarPublicacao(dirOrquestrador(raiz), {execucaoId: o.recuperarPublicacao, justificativa: o.justificativa, publicar: criarPublicador({raiz, demanda: o.demanda})})
    : executar({raiz, ...o, sinal: sinal.signal, aoIniciar: ({sessaoId, ticket, pid}) => console.error(`sessão ${sessaoId} · ticket ${ticket} · pid ${pid}`)}))
    .catch((e) => par('ERRO_INTERNO', {erro: String(e?.message ?? e).slice(0, 200)}));
  console.log(JSON.stringify(r, null, 2));
  process.exit(['DRY_RUN', 'FIM_BLOCO', 'RECUPERADO'].includes(r.acao) ? 0 : 2);
}
