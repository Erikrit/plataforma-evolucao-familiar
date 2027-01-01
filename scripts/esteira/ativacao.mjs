#!/usr/bin/env node
// Ativação controlada do piloto da EST-V3 (etapa 7). Só um humano, num terminal interativo e
// digitando a frase exata, autoriza o controlador a publicar no origin real; sem ativação, o
// `--publicar` só aceita remoto de ensaio. A ativação vale para uma demanda, um teto de tickets,
// a branch develop e o SHA de origin/develop do momento, por tempo limitado (padrão 6 h), e é
// consumida ao fim do bloco ou numa parada. Sessões orquestradas não a gravam nem apagam: regra
// de negação em .claude/settings.json, recusa com a marca de sessão e conferência do hash pelo
// controlador a cada publicação.
//
//   npm run esteira:ativar -- <DEMANDA> --max-tickets N [--horas H]
import {spawnSync} from 'node:child_process';
import {createHash, randomBytes} from 'node:crypto';
import {mkdirSync, readFileSync, realpathSync, renameSync, rmSync, writeFileSync} from 'node:fs';
import {join, resolve} from 'node:path';
import {createInterface} from 'node:readline/promises';
import {fileURLToPath} from 'node:url';
import {LIMITES} from './roteamento.mjs';
import {dirOrquestrador} from './executar-bloco.mjs';
import {MARCA_SESSAO} from './publicar-ticket.mjs';

export const ARQUIVO_ATIVACAO = 'ativacao.json';
export const HORAS_PADRAO = 6;
/** Frase que o humano digita para ativar o piloto da demanda. */
export const frase = (demanda) => `ATIVO O PILOTO ${demanda}`;

const slug = /^[a-zA-Z0-9][a-zA-Z0-9_-]{0,100}$/;
const sha = /^[a-f0-9]{40}$/;
const H = 3_600_000;
const par = (motivo, extra = {}) => ({acao: 'PARAR', motivo, destino: 'OPERADOR', ...extra});
const hashTexto = (t) => createHash('sha256').update(t).digest('hex');

function git(raiz, args) {
  const r = spawnSync('git', args, {cwd: raiz, encoding: 'utf8', timeout: 60_000, windowsHide: true});
  return r.status === 0 ? r.stdout.trim() : null;
}
/** Branch atual, ou null. */
export const branchAtual = (raiz) => git(raiz, ['branch', '--show-current']);
/** SHA de develop no origin, lido do remoto (não da referência local), ou null. */
export const origemDevelop = (raiz) => git(raiz, ['ls-remote', 'origin', 'refs/heads/develop'])?.split(/\s+/)[0] || null;

const instante = (s) => (typeof s === 'string' && !Number.isNaN(Date.parse(s)) ? Date.parse(s) : null);

function bemFormada(a) {
  const criada = instante(a?.criadaEm), expira = instante(a?.expiraEm);
  return a?.versao === 1 && slug.test(a.demanda ?? '') && Number.isSafeInteger(a.maxTickets) && a.maxTickets >= 1 && a.maxTickets <= LIMITES.tickets &&
    a.branch === 'develop' && sha.test(a.origemSha ?? '') && criada !== null && expira !== null && expira > criada &&
    expira - criada <= HORAS_PADRAO * H && /^[a-f0-9]{32}$/.test(a.nonce ?? '');
}

/** Ativação gravada: {ok:true, ativacao, hash} ou {ok:false, motivo: ATIVACAO_AUSENTE | ATIVACAO_ILEGIVEL}. */
export function lerAtivacao(dir) {
  let texto;
  try { texto = readFileSync(join(dir, ARQUIVO_ATIVACAO), 'utf8'); } catch (e) { return {ok: false, motivo: e.code === 'ENOENT' ? 'ATIVACAO_AUSENTE' : 'ATIVACAO_ILEGIVEL'}; }
  let a;
  try { a = JSON.parse(texto); } catch { return {ok: false, motivo: 'ATIVACAO_ILEGIVEL'}; }
  return bemFormada(a) ? {ok: true, ativacao: a, hash: hashTexto(texto)} : {ok: false, motivo: 'ATIVACAO_ILEGIVEL'};
}

/**
 * Confere a ativação para um bloco: mesma demanda, dentro do prazo, teto ≥ o pedido, branch
 * develop e origin/develop no SHA registrado. Devolve {acao:'SEGUIR', ativacao, hash} ou PARAR.
 * Só lê; não consome.
 */
export function conferirAtivacao({raiz, dir, demanda, maxTickets, agora = Date.now, branch = branchAtual, origem = origemDevelop}) {
  const l = lerAtivacao(dir);
  if (!l.ok) return par(l.motivo);
  const a = l.ativacao, t = agora();
  if (a.demanda !== demanda) return par('ATIVACAO_OUTRA_DEMANDA', {ativacaoDe: a.demanda});
  if (t < instante(a.criadaEm) || t >= instante(a.expiraEm)) return par('ATIVACAO_VENCIDA', {expiraEm: a.expiraEm});
  if (a.maxTickets < maxTickets) return par('ATIVACAO_MAX_TICKETS', {ativados: a.maxTickets, pedidos: maxTickets});
  if (branch(raiz) !== 'develop') return par('ATIVACAO_FORA_DE_DEVELOP');
  const remoto = origem(raiz);
  if (!remoto) return par('REMOTO_ILEGIVEL');
  if (remoto !== a.origemSha) return par('ATIVACAO_REMOTO_MOVIDO', {registrado: a.origemSha, remoto});
  return {acao: 'SEGUIR', ativacao: a, hash: l.hash};
}

/** Consome a ativação aceita (mesmo nonce). Arquivo trocado por outro não é apagado. */
export function consumirAtivacao(dir, nonce) {
  const l = lerAtivacao(dir);
  if (!l.ok || l.ativacao.nonce !== nonce) return false;
  rmSync(join(dir, ARQUIVO_ATIVACAO), {force: true});
  return true;
}

function gravar(dir, ativacao) {
  mkdirSync(dir, {recursive: true});
  const tmp = join(dir, `${ARQUIVO_ATIVACAO}.${process.pid}.tmp`);
  writeFileSync(tmp, JSON.stringify(ativacao, null, 2) + '\n');
  renameSync(tmp, join(dir, ARQUIVO_ATIVACAO));
}

/**
 * Ativação interativa. Recusa em sessão orquestrada (marca no ambiente) e fora de terminal
 * interativo; confere demanda ativa, branch develop e lê o SHA de origin/develop; grava só se a
 * resposta for exatamente a frase. `perguntar` recebe o texto e devolve a linha digitada.
 */
export async function ativar({raiz, demanda, maxTickets, horas = HORAS_PADRAO, dir, env = process.env, tty = {entrada: process.stdin.isTTY, saida: process.stdout.isTTY},
  perguntar, escrever = (s) => process.stderr.write(s + '\n'), agora = Date.now, branch = branchAtual, origem = origemDevelop}) {
  if (env[MARCA_SESSAO]) return par('SESSAO_ORQUESTRADA_NAO_ATIVA', {destino: 'PRESIDENTE'});
  if (!tty?.entrada || !tty?.saida || typeof perguntar !== 'function') return par('TERMINAL_NAO_INTERATIVO');
  if (!slug.test(demanda ?? '')) return par('DEMANDA_INVALIDA');
  if (!Number.isSafeInteger(maxTickets) || maxTickets < 1 || maxTickets > LIMITES.tickets) return par('MAX_TICKETS_INVALIDO');
  if (!Number.isSafeInteger(horas) || horas < 1 || horas > HORAS_PADRAO) return par('HORAS_INVALIDAS');
  let ativa;
  try {
    const config = JSON.parse(readFileSync(join(raiz, 'esteira.config.json'), 'utf8'));
    ativa = JSON.parse(readFileSync(join(raiz, config.estado), 'utf8'))?.demanda?.id;
  } catch { return par('CONFIG_INDISPONIVEL'); }
  if (ativa !== demanda) return par('DEMANDA_NAO_ATIVA');
  if (branch(raiz) !== 'develop') return par('ATIVACAO_FORA_DE_DEVELOP');
  const origemSha = origem(raiz);
  if (!sha.test(origemSha ?? '')) return par('REMOTO_ILEGIVEL');
  const destino = dir ?? dirOrquestrador(raiz);
  const criada = agora();
  const ativacao = {versao: 1, demanda, maxTickets, branch: 'develop', origemSha,
    criadaEm: new Date(criada).toISOString(), expiraEm: new Date(criada + horas * H).toISOString(), nonce: randomBytes(16).toString('hex')};
  escrever([`Ativação do piloto: demanda ${demanda}, até ${maxTickets} ticket(s), branch develop,`,
    `origin/develop em ${origemSha}, válida até ${ativacao.expiraEm}.`,
    'O controlador poderá publicar no origin real só neste bloco.'].join('\n'));
  const resposta = await perguntar(`Digite exatamente "${frase(demanda)}" para ativar: `);
  if (String(resposta ?? '').trim() !== frase(demanda)) return par('FRASE_DIVERGENTE');
  gravar(destino, ativacao);
  return {acao: 'ATIVADO', arquivo: join(destino, ARQUIVO_ATIVACAO), demanda, maxTickets, origemSha, expiraEm: ativacao.expiraEm};
}

export function lerArgs(argv) {
  const o = {horas: HORAS_PADRAO};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--max-tickets') o.maxTickets = Number(argv[++i]);
    else if (a === '--horas') o.horas = Number(argv[++i]);
    else if (!a.startsWith('--') && !o.demanda) o.demanda = a;
    else throw new Error(`argumento desconhecido: ${a}`);
  }
  if (!slug.test(o.demanda ?? '')) throw new Error('informe a demanda');
  if (o.maxTickets === undefined) throw new Error('informe --max-tickets N');
  return o;
}

if (process.argv[1] && realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url))) {
  let o;
  try { o = lerArgs(process.argv.slice(2)); } catch (e) { console.error(`esteira:ativar: ${e.message}`); process.exit(1); }
  const leitor = process.stdin.isTTY ? createInterface({input: process.stdin, output: process.stdout}) : null;
  const r = await ativar({raiz: resolve(process.cwd()), ...o, perguntar: leitor ? (t) => leitor.question(t) : undefined})
    .catch((e) => par('ERRO_INTERNO', {erro: String(e?.message ?? e).slice(0, 200)}));
  leitor?.close();
  console.log(JSON.stringify(r, null, 2));
  process.exit(r.acao === 'ATIVADO' ? 0 : 2);
}
