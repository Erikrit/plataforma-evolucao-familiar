// Execução de bloco da EST-V3 (T02): lock exclusivo, journal atômico e contagem antes de invocar.
// O executor é injetado: o executor falso dos testes ou o adaptador de sessão (sessoes.mjs, T04).
// Sem publicação. Nada aqui libera lock alheio, mata processo ou reinicia sozinho.
import {execFileSync} from 'node:child_process';
import {randomUUID, createHash} from 'node:crypto';
import {closeSync, fsyncSync, mkdirSync, openSync, readFileSync, readdirSync, renameSync, rmSync, writeSync} from 'node:fs';
import {hostname} from 'node:os';
import {dirname, join, resolve} from 'node:path';
import {congelarConfig, hashConfig, iniciarSessao, novoBloco, registrarSessao, resumoBloco} from './anti-loop.mjs';
import {rotearEvento} from './roteamento.mjs';

const slug = /^[a-zA-Z0-9][a-zA-Z0-9_-]{0,100}$/;
const par = (motivo, extra = {}) => ({acao: 'PARAR', motivo, destino: 'OPERADOR', ...extra});
const sha256 = (s) => createHash('sha256').update(s).digest('hex');
const LOCK = 'lock', JOURNAL = 'journal.json';

/**
 * Pasta do controlador, comum a todos os worktrees do repositório: `.esteira-local/orquestrador/`
 * ao lado do diretório Git comum (o checkout principal).
 */
export function dirOrquestrador(cwd = process.cwd()) {
  const comum = execFileSync('git', ['rev-parse', '--path-format=absolute', '--git-common-dir'], {cwd, encoding: 'utf8', timeout: 10_000, windowsHide: true}).trim();
  return resolve(dirname(comum), '.esteira-local', 'orquestrador');
}

// ---------------------------------------------------------------- lock

export function lerLock(dir) {
  try { return JSON.parse(readFileSync(join(dir, LOCK), 'utf8')); } catch (e) { return e.code === 'ENOENT' ? null : {ilegivel: true}; }
}

/**
 * Lock exclusivo por criação atômica (O_EXCL). Lock existente nunca é removido aqui, nem com PID
 * morto ou reutilizado: quem libera é a própria execução ou o humano, por `recuperar`.
 */
export function adquirirLock(dir, {execucaoId, agora = Date.now}) {
  mkdirSync(dir, {recursive: true});
  let fd;
  try { fd = openSync(join(dir, LOCK), 'wx'); } catch (e) {
    if (e.code === 'EEXIST') return par('LOCK_OCUPADO', {dono: lerLock(dir)});
    throw e;
  }
  try {
    writeSync(fd, JSON.stringify({execucaoId, pid: process.pid, host: hostname(), inicio: new Date(agora()).toISOString()}));
    fsyncSync(fd);
  } finally { closeSync(fd); }
  return {acao: 'SEGUIR'};
}

/** Libera só o lock da própria execução (conferido pelo execucaoId gravado). */
export function liberarLock(dir, {execucaoId}) {
  const dono = lerLock(dir);
  if (!dono) return par('SEM_LOCK');
  if (dono.execucaoId !== execucaoId) return par('LOCK_DE_OUTRA_EXECUCAO', {dono});
  rmSync(join(dir, LOCK));
  return {acao: 'SEGUIR'};
}

// ---------------------------------------------------------------- journal

const integridade = (j) => 'sha256:' + sha256(JSON.stringify(j));

/** null se não há journal; {ok:false} se ilegível ou adulterado; {ok:true, journal}. */
export function lerJournal(dir) {
  let bruto;
  try { bruto = readFileSync(join(dir, JOURNAL), 'utf8'); } catch (e) { if (e.code === 'ENOENT') return null; throw e; }
  try {
    const {integridade: hash, ...journal} = JSON.parse(bruto);
    return hash === integridade(journal) ? {ok: true, journal} : {ok: false};
  } catch { return {ok: false}; }
}

/** Escrita atômica: arquivo temporário com fsync e rename sobre o journal. */
export function gravarJournal(dir, journal) {
  const tmp = join(dir, `${JOURNAL}.${process.pid}.${randomUUID()}.tmp`);
  const fd = openSync(tmp, 'wx');
  try {
    writeSync(fd, JSON.stringify({...journal, integridade: integridade(journal)}, null, 1));
    fsyncSync(fd);
  } finally { closeSync(fd); }
  for (let tentativa = 0; ; tentativa++) {
    try { renameSync(tmp, join(dir, JOURNAL)); return; } catch (e) {
      // Windows: antivírus/indexador pode segurar o destino por instantes.
      if (tentativa >= 4 || !['EPERM', 'EBUSY', 'EACCES'].includes(e.code)) { rmSync(tmp, {force: true}); throw e; }
      Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 25 * (tentativa + 1));
    }
  }
}

export const temporariosDoJournal = (dir) => readdirSync(dir).filter((f) => f.startsWith(JOURNAL + '.') && f.endsWith('.tmp'));

// ---------------------------------------------------------------- invocação

const vivo = (pid) => { try { process.kill(pid, 0); return true; } catch (e) { return e.code === 'EPERM'; } };

/**
 * Invoca o executor com prazo e cancelamento cooperativo. Em timeout, Ctrl+C ou falha, sinaliza o
 * executor e espera `msGraca`; filhos registrados ainda vivos são relatados, nunca mortos aqui.
 */
async function invocar(executor, ctx, {msSessao, sinal, msGraca}) {
  const filhos = [];
  const cancelar = new AbortController();
  const execucao = Promise.resolve()
    .then(() => executor({...ctx, sinal: cancelar.signal, registrarFilho: (pid) => { if (Number.isSafeInteger(pid) && pid > 0) filhos.push(pid); }}))
    .then((valor) => ({tipo: 'RESULTADO', valor}), () => ({tipo: 'FALHA_EXECUTOR'}));
  let prazo, aoInterromper;
  const corrida = [execucao, new Promise((r) => { prazo = setTimeout(() => r({tipo: 'TIMEOUT'}), msSessao); })];
  if (sinal) corrida.push(new Promise((r) => { aoInterromper = () => r({tipo: 'INTERROMPIDO_EM_SESSAO'}); sinal.addEventListener('abort', aoInterromper, {once: true}); }));
  const saida = await Promise.race(corrida);
  clearTimeout(prazo);
  if (aoInterromper) sinal.removeEventListener('abort', aoInterromper);
  if (saida.tipo !== 'RESULTADO') {
    cancelar.abort();
    let graca;
    await Promise.race([execucao, new Promise((r) => { graca = setTimeout(r, msGraca); })]);
    clearTimeout(graca);
  }
  return {...saida, vivos: filhos.filter(vivo)};
}

const STATUS = ['SUCESSO', 'FAIL', 'BLOCKED', 'COTA', 'NEEDS_DECISION', 'INCONCLUSIVO'];
const MOTIVO = /^[A-Z][A-Z0-9_]{2,40}$/;
/** Resultado do executor é dado: só status fechado e lista de falhas; nada vira comando. */
function resultadoValido(v) {
  if (!v || typeof v !== 'object' || Array.isArray(v) || !STATUS.includes(v.status)) return false;
  if (v.status === 'COTA') return true;
  // Parada lida do estado pelo adaptador: motivo de lista fechada em maiúsculas, nunca texto livre.
  if (v.status === 'NEEDS_DECISION' || v.status === 'INCONCLUSIVO') return MOTIVO.test(v.motivo ?? '');
  if (v.herdada !== undefined && (v.status !== 'SUCESSO' || !Array.isArray(v.herdada?.checagens) || typeof v.herdada.proposta !== 'string')) return false;
  const falhas = v.evidencia?.falhas;
  if (!Array.isArray(falhas)) return false;
  if (v.status === 'SUCESSO') return falhas.length === 0;
  if (v.status === 'FAIL') return falhas.length > 0;
  return falhas.some((f) => f?.status === 'BLOCKED');
}

// ---------------------------------------------------------------- bloco

const iguais = (a, b) => Array.isArray(a) && Array.isArray(b) && a.length === b.length && a.every((x, i) => x === b[i]);

/**
 * Executa um bloco de tickets em sequência, uma sessão por vez, retomando do journal se existir.
 * Ordem por sessão: confere tetos → contabiliza → grava journal (INICIADA) → invoca → grava resultado.
 * `aoMarcar` é ponto de injeção de falhas para testes (ANTES_DE_INVOCAR, DEPOIS_DE_INVOCAR).
 */
export async function executarBloco(opcoes = {}) {
  const {dir, tickets, executor, limites = {}, sinal, agora = Date.now, msGraca = 2_000, confirmarAmbiente = () => false, aoMarcar = () => {}} = opcoes;
  const execucaoId = opcoes.execucaoId ?? randomUUID();
  if (typeof dir !== 'string' || typeof executor !== 'function') return par('ENTRADA_INVALIDA');
  const lock = adquirirLock(dir, {execucaoId, agora});
  if (lock.acao === 'PARAR') return lock;

  let j = null;
  const gravar = () => { j.atualizadoEm = new Date(agora()).toISOString(); gravarJournal(dir, j); };
  const sair = (r, {manterLock = false} = {}) => {
    if (!manterLock) liberarLock(dir, {execucaoId});
    return j ? {...resumoBloco(j.estado, r), execucaoId, blocoId: j.blocoId, sessoesIds: (j.sessoes ?? []).map((s) => s.sessaoId), herdadas: j.herdadas ?? []} : {...r, execucaoId};
  };
  const parar = (r, extra = {}) => { j.parada = {...r, ...extra}; j.fase = 'PARADA'; gravar(); return sair(j.parada, {manterLock: extra.recuperacao === true}); };

  const lido = lerJournal(dir);
  if (lido && !lido.ok) return sair(par('JOURNAL_CORROMPIDO'));
  const config = congelarConfig(limites);
  if (!config) return sair(par('CONFIG_INVALIDA'));
  if (lido) {
    j = lido.journal;
    // Configuração congelada no início do bloco: retomar exige a mesma, e a gravada não pode exceder os tetos.
    if (!congelarConfig(j.estado.config) || hashConfig(j.estado.config) !== j.configHash || j.configHash !== hashConfig(config)) {
      const r = par('CONFIG_DIVERGENTE'); j = null; return sair(r);
    }
    if (!iguais(j.plano, tickets)) { const r = par('PLANO_DIVERGENTE'); j = null; return sair(r); }
    if (['INICIADA', 'DESCONHECIDA'].includes(j.ultimaAcao?.status) || j.parada?.recuperacao) {
      // Efeito da última invocação é desconhecido: reconciliar antes de qualquer repetição.
      if (!j.parada?.recuperacao) { j.parada = par('RECUPERACAO_OBRIGATORIA', {recuperacao: true}); j.fase = 'PARADA'; gravar(); }
      return sair(par('RECUPERACAO_OBRIGATORIA', {anterior: j.parada.motivo}));
    }
    if (j.fase === 'FIM' || j.estado.parada || (j.parada && !j.parada.retomavel)) {
      return sair(par('BLOCO_ENCERRADO', {anterior: j.estado.parada ?? j.parada ?? {acao: 'FIM_BLOCO'}}));
    }
    j.parada = null;
  } else {
    if (!Array.isArray(tickets) || !tickets.length || tickets.length > 20 || !tickets.every((t) => slug.test(t ?? '')) || new Set(tickets).size !== tickets.length) {
      return sair(par('PLANO_INVALIDO'));
    }
    j = {versao: 1, blocoId: randomUUID(), configHash: hashConfig(config), estado: novoBloco(config), plano: [...tickets], posicao: 0,
      proximoPapel: 'DEV', fase: 'PREFLIGHT', ultimaAcao: null, filhos: [], parada: null, recuperacoes: [], sessoes: [], herdadas: []};
    gravar();
  }

  const estado = j.estado;
  for (;;) {
    if (sinal?.aborted) return parar(par('INTERROMPIDO'), {retomavel: true});
    const ticket = j.plano[j.posicao];
    if (!ticket) { j.fase = 'FIM'; gravar(); return sair({acao: 'FIM_BLOCO'}); }
    const papel = j.proximoPapel;
    const inicio = iniciarSessao(estado, {ticket, papel});
    if (inicio.acao === 'PARAR') { j.fase = 'PARADA'; gravar(); return sair(inicio); }
    const sessaoId = randomUUID();
    j.ultimaAcao = {tipo: 'INVOCAR', execucaoId, sessaoId, ticket, papel, status: 'INICIADA', em: new Date(agora()).toISOString()};
    // Histórico de sessões: id gerado pelo controlador e passado ao motor, um por invocação.
    (j.sessoes ??= []).push({sessaoId, ticket, papel, em: j.ultimaAcao.em});
    j.fase = papel;
    gravar(); // contador persistido antes de invocar
    aoMarcar('ANTES_DE_INVOCAR');
    const t0 = agora();
    const saida = await invocar(executor, {ticket, papel, sessaoId}, {msSessao: estado.config.msSessao, sinal, msGraca});
    aoMarcar('DEPOIS_DE_INVOCAR');
    const ms = Math.max(0, agora() - t0);

    if (saida.tipo !== 'RESULTADO' || saida.vivos.length) {
      j.ultimaAcao.status = 'DESCONHECIDA';
      j.filhos = saida.vivos;
      const motivo = saida.vivos.length ? 'FILHO_SOBREVIVENTE' : saida.tipo;
      return parar(par(motivo), {recuperacao: true, ...(saida.vivos.length ? {pids: saida.vivos} : {})});
    }
    const v = saida.valor;
    if (!resultadoValido(v)) { j.ultimaAcao.status = 'REJEITADA'; return parar(par('RESULTADO_INVALIDO')); }
    j.ultimaAcao.status = 'CONFIRMADA';
    if (v.status === 'COTA') return parar(par('COTA'));
    if (v.status === 'NEEDS_DECISION') return parar({...par(v.motivo), destino: 'PRESIDENTE'});
    if (v.status === 'INCONCLUSIVO') return parar(par(v.motivo));
    const reg = registrarSessao(estado, {ticket, papel, ms, evidencia: v.evidencia});
    if (reg.acao === 'PARAR') { j.fase = 'PARADA'; gravar(); return sair(reg); }

    if (papel === 'DIAGNOSTICO') {
      // Diagnóstico só devolve ao desenvolvimento com o ambiente restabelecido; senão, parada operacional.
      if (v.status !== 'SUCESSO') return parar(par('AMBIENTE_INDISPONIVEL'));
      j.proximoPapel = 'DEV';
    } else if (v.status === 'BLOCKED') {
      // Só a checagem confiável do controlador confirma ambiente; a palavra do agente não basta.
      const rota = rotearEvento({tipo: 'GATE', status: 'BLOCKED', ambienteConfirmado: confirmarAmbiente(v.evidencia) === true});
      if (rota.acao === 'PARAR') return parar(par(rota.motivo));
      j.proximoPapel = 'DIAGNOSTICO';
    } else if (v.status === 'SUCESSO') {
      // FALHA_HERDADA: o ticket segue; a proposta de correção fica registrada para a triagem.
      if (v.herdada) (j.herdadas ??= []).push({ticket, sessaoId, checagens: v.herdada.checagens, proposta: v.herdada.proposta});
      j.posicao++;
      j.proximoPapel = 'DEV';
    }
    gravar();
  }
}

/**
 * Ação humana explícita depois de crash, timeout, Ctrl+C ou filho sobrevivente: nomeia a execução,
 * declara o efeito da última invocação e justifica. O contador não é devolvido; com efeito
 * EXECUTADO, a evidência informada é registrada como resultado daquela sessão (sem repeti-la).
 */
export function recuperar(dir, {execucaoId, efeito, evidencia, justificativa, agora = Date.now} = {}) {
  if (typeof justificativa !== 'string' || justificativa.trim().length < 10) return par('JUSTIFICATIVA_AUSENTE');
  if (!['NAO_EXECUTADO', 'EXECUTADO'].includes(efeito)) return par('ENTRADA_INVALIDA');
  const dono = lerLock(dir);
  if (dono && dono.execucaoId !== execucaoId) return par('LOCK_DE_OUTRA_EXECUCAO', {dono});
  const lido = lerJournal(dir);
  if (!lido) return par('SEM_JOURNAL');
  if (!lido.ok) return par('JOURNAL_CORROMPIDO');
  const j = lido.journal, u = j.ultimaAcao;
  if (!u || !['INICIADA', 'DESCONHECIDA'].includes(u.status)) return par('NADA_A_RECUPERAR');
  if (u.execucaoId !== execucaoId) return par('EXECUCAO_DIVERGENTE');
  const vivos = (j.filhos ?? []).filter(vivo);
  if (vivos.length) return par('FILHO_SOBREVIVENTE', {pids: vivos});
  if (!dono) {
    const lock = adquirirLock(dir, {execucaoId, agora});
    if (lock.acao === 'PARAR') return lock;
  }
  if (efeito === 'EXECUTADO') {
    const v = {status: evidencia?.falhas?.length ? 'FAIL' : 'SUCESSO', evidencia};
    if (!resultadoValido(v)) { liberarLock(dir, {execucaoId}); return par('EVIDENCIA_INVALIDA'); }
    // Duração real desconhecida: conta a sessão inteira.
    const reg = registrarSessao(j.estado, {ticket: u.ticket, papel: u.papel, ms: j.estado.config.msSessao, evidencia});
    if (reg.acao !== 'PARAR' && v.status === 'SUCESSO') { if (u.papel === 'DEV') j.posicao++; j.proximoPapel = 'DEV'; }
  }
  u.status = 'RECONCILIADA_' + efeito;
  j.filhos = [];
  j.parada = null;
  j.fase = j.estado.parada ? 'PARADA' : 'RECUPERADA';
  j.recuperacoes.push({em: new Date(agora()).toISOString(), execucaoId, efeito, justificativa: justificativa.trim().slice(0, 500)});
  j.atualizadoEm = new Date(agora()).toISOString();
  gravarJournal(dir, j);
  liberarLock(dir, {execucaoId});
  return {acao: 'RECUPERADO', parada: j.estado.parada};
}
