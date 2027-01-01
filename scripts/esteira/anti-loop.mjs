// Anti-loop da EST-V3 (ESPECIFICACAO §5, EST3-D4): orçamento único entre as esteiras, causa e
// progresso derivados da evidência e travas de qualidade. Núcleo puro: não lê arquivos, não
// executa agentes nem publica. O estado do bloco é JSON simples, para o journal (executar-bloco.mjs).
import {createHash} from 'node:crypto';
import {LIMITES, rotearEvento} from './roteamento.mjs';

const slug = /^[a-zA-Z0-9][a-zA-Z0-9_-]{0,100}$/;
const checagemValida = /^[a-zA-Z0-9][a-zA-Z0-9._:-]{0,60}$/;
const PAPEIS = ['DEV', 'DIAGNOSTICO', 'CONSELHO'];
const sha256 = (s) => createHash('sha256').update(s).digest('hex');
const par = (motivo, extra = {}) => ({acao: 'PARAR', motivo, ...extra});
// Limites e invariantes param no operador; governança e travas de qualidade, no Presidente.
const operador = (motivo, extra) => par(motivo, {destino: 'OPERADOR', ...extra});
const presidente = (motivo, extra) => par(motivo, {destino: 'PRESIDENTE', ...extra});

// ---------------------------------------------------------------- configuração

/**
 * Configuração do bloco, lida uma vez no início e congelada. O operador só reduz tetos: chave
 * desconhecida, valor não inteiro positivo ou acima de LIMITES devolve null (falha fechada).
 */
export function congelarConfig(limites = {}) {
  if (!limites || typeof limites !== 'object' || Array.isArray(limites)) return null;
  const config = {...LIMITES};
  for (const [k, v] of Object.entries(limites)) {
    if (k === 'msSessaoPorPapel') {
      const p = congelarPrazos(v);
      if (!p) return null;
      config[k] = p;
      continue;
    }
    if (!Object.hasOwn(LIMITES, k) || !Number.isSafeInteger(v) || v <= 0 || v > LIMITES[k]) return null;
    config[k] = v;
  }
  return Object.freeze(config);
}

/** Prazos por papel: só papéis com teto, cada um inteiro positivo até o teto; o omitido fica no teto. */
function congelarPrazos(v) {
  const teto = LIMITES.msSessaoPorPapel;
  if (!v || typeof v !== 'object' || Array.isArray(v) || !Object.keys(v).every((k) => Object.hasOwn(teto, k))) return null;
  const prazos = {};
  for (const k of Object.keys(teto)) {
    const x = Object.hasOwn(v, k) ? v[k] : teto[k];
    if (!Number.isSafeInteger(x) || x <= 0 || x > teto[k]) return null;
    prazos[k] = x;
  }
  return Object.freeze(prazos);
}

/** Prazo da sessão do papel na configuração congelada; diagnóstico de ambiente usa o do DEV. */
export const prazoSessao = (config, papel) => config.msSessaoPorPapel[papel === 'DIAGNOSTICO' ? 'DEV' : papel];

export const hashConfig = (config) => 'sha256:' + sha256(JSON.stringify(Object.keys(LIMITES).map((k) => [k, config[k]])));

// ---------------------------------------------------------------- evidência

const ISO = /\d{4}-\d{2}-\d{2}[t ]\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?(?:z|[+-]\d{2}:?\d{2})?/g;
const UUID = /\b[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\b/g;
const HEX = /\b(?=[0-9a-f]*\d)(?=[0-9a-f]*[a-f])[0-9a-f]{8,}\b/g;
const NUMERO_LONGO = /\b\d{6,}\b/g;
const HORA = /(^|\s)\d{1,2}:\d{2}:\d{2}(?:\.\d+)?/g;

/** Sintoma comparável: sem acento, minúsculo, sem horário, UUID, hash/ID hexadecimal ou número longo. */
export function normalizarMotivo(motivo) {
  return motivo.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
    .replace(ISO, '<t>').replace(UUID, '<id>').replace(HEX, '<id>').replace(NUMERO_LONGO, '<n>').replace(HORA, '$1<t>')
    .replace(/\s+/g, ' ').trim().slice(0, 300);
}

const falhaValida = (f) => !!f && typeof f === 'object' && checagemValida.test(f.checagem ?? '') && ['FAIL', 'BLOCKED'].includes(f.status) &&
  typeof f.motivo === 'string' && f.motivo.trim().length > 0 && f.motivo.length <= 500;
const falhasValidas = (falhas) => Array.isArray(falhas) && falhas.length <= 200 && falhas.every(falhaValida);
// Chave da falha (checagem + status + sintoma) guardada só como hash: o journal não retém motivos.
const chave = (f) => sha256(JSON.stringify([f.checagem, f.status, normalizarMotivo(f.motivo)])).slice(0, 32);

/** Identidade da causa: ticket + checagem + sintoma normalizado; nunca o rótulo do agente. null se inválida. */
export function causaDe(ticket, falha) {
  if (!slug.test(ticket ?? '') || !falhaValida(falha)) return null;
  return 'causa:' + sha256(JSON.stringify([ticket, falha.checagem, normalizarMotivo(falha.motivo)])).slice(0, 32);
}

/** Assinatura do conjunto de falhas obrigatórias, sem ordem, repetição, horário ou ID. null se inválida. */
export function assinaturaFalhas(falhas) {
  if (!falhasValidas(falhas)) return null;
  return 'sha256:' + sha256(JSON.stringify([...new Set(falhas.map(chave))].sort()));
}

/**
 * Progresso só pela evidência: o conjunto fica subconjunto estrito do anterior ou cai abaixo do
 * melhor já visto. Rodízio ({a,b}→{b,c}) e A→B→A não satisfazem nenhum dos dois.
 */
function progrediu(anterior, melhor, atual) {
  if (anterior === null) return true;
  const antes = new Set(anterior);
  const subconjuntoEstrito = atual.length < antes.size && atual.every((c) => antes.has(c));
  return subconjuntoEstrito || atual.length < melhor;
}

// ---------------------------------------------------------------- travas de qualidade

const TESTE = /(?:^|\/)(?:tests?|__tests__|e2e)\/|\.(?:test|spec)\.[cm]?[jt]sx?$/;
const ASSERCAO = /\bassert(?:\.\w+)?\s*\(|\bexpect\s*\(|\.should\b|\bt\.(?:is|not|equal|deepEqual|ok|true|false|throws|regex)\s*\(/;
const DECLARA_TESTE = /\b(?:test|it|describe)\s*\(/;
const PULA_TESTE = /\b(?:test|it|describe)\.(?:skip|todo|only)\b|\bx(?:it|describe|test)\s*\(|\.only\s*\(/;
// Estado local do controlador (ativação, journal, lock, CT): ignorado pelo Git; se aparecer num
// delta, qualquer mudança é achado, inclusive arquivo novo (etapa 7).
const ESTADO_LOCAL = /^\.esteira-local\//;
// Controles da esteira: qualquer linha removida exige revisão fora da execução automática (§6.2).
const CONTROLE = [
  /^esteira\.config\.json$/, /^scripts\/esteira\//, /^\.claude\/(?:settings[^/]*\.json|hooks\/)/, /^\.codex\//, /^\.cursor\/(?:hooks|rules)/,
  /^\.github\/workflows\//, /^\.husky\//, ESTADO_LOCAL, /(?:^|\/)(?:package\.json|tsconfig[^/]*\.json|[^/]*eslint[^/]*|vitest\.config\.[^/]+|playwright\.config\.[^/]+)$/,
];
/** O caminho é controle da esteira (gate, hook, política, configuração)? */
export const tocaControle = (caminho) => CONTROLE.some((re) => re.test(caminho));
const REGUA = /(?:^|\/)(?:__snapshots__\/|[^/]*baseline[^/]*$)|\.snap$/;
const CHAVE_LIMITE = new RegExp(`\\b(?:${Object.keys(LIMITES).join('|')})\\s*:`);

function arquivosDoDiff(diff) {
  const arquivos = [];
  let atual = null;
  for (const linha of diff.replace(/\r\n/g, '\n').split('\n')) {
    const cab = /^diff --git a\/(.+?) b\/(.+)$/.exec(linha);
    if (cab) { atual = {caminho: cab[2], removido: false, emHunk: false, menos: [], mais: []}; arquivos.push(atual); continue; }
    if (!atual) continue;
    if (!atual.emHunk) {
      if (/^deleted file mode/.test(linha) || linha === '+++ /dev/null') atual.removido = true;
      if (linha.startsWith('@@')) atual.emHunk = true;
      continue;
    }
    if (linha.startsWith('-')) atual.menos.push(linha.slice(1));
    else if (linha.startsWith('+')) atual.mais.push(linha.slice(1));
  }
  return arquivos;
}

/**
 * Achados de enfraquecimento no delta: teste ou asserção removidos, teste pulado/isolado, régua
 * (baseline/snapshot) reduzida, linha removida de controle (gate, hook, política, config) ou limite
 * alterado, ou qualquer mudança no estado local do controlador (.esteira-local/). Lista vazia = nenhum achado; diff ilegível devolve achado (falha fechada).
 */
export function detectarEnfraquecimento(diff) {
  if (typeof diff !== 'string' || !diff.trim()) return [{arquivo: null, tipo: 'DIFF_INVALIDO'}];
  const arquivos = arquivosDoDiff(diff);
  if (!arquivos.length) return [{arquivo: null, tipo: 'DIFF_INVALIDO'}];
  const achados = [];
  const conta = (linhas, re) => linhas.filter((l) => re.test(l)).length;
  for (const a of arquivos) {
    const achar = (tipo) => achados.push({arquivo: a.caminho, tipo});
    const comConteudo = a.menos.filter((l) => l.trim());
    if (TESTE.test(a.caminho)) {
      if (a.removido) achar('TESTE_REMOVIDO');
      else {
        if (conta(a.menos, DECLARA_TESTE) > conta(a.mais, DECLARA_TESTE)) achar('TESTE_REMOVIDO');
        if (conta(a.menos, ASSERCAO) > conta(a.mais, ASSERCAO)) achar('ASSERCAO_REMOVIDA');
      }
      if (conta(a.mais, PULA_TESTE) > conta(a.menos, PULA_TESTE)) achar('TESTE_PULADO');
    }
    if (REGUA.test(a.caminho) && (a.removido || comConteudo.length)) achar('REGUA_ALTERADA');
    if (CONTROLE.some((re) => re.test(a.caminho)) && (a.removido || comConteudo.length)) achar('CONTROLE_ALTERADO');
    if (comConteudo.some((l) => CHAVE_LIMITE.test(l))) achar('LIMITE_ALTERADO');
    if (ESTADO_LOCAL.test(a.caminho)) achar('ESTADO_LOCAL_ALTERADO');
  }
  return achados;
}

// ---------------------------------------------------------------- estado do bloco

/** Estado inicial de um bloco com a configuração congelada. Serializável em JSON. */
export function novoBloco(config) {
  return {config: {...config}, sessoes: 0, ms: 0, tickets: [], porTicket: {}, causas: {}, aceitesAbertos: [], parada: null};
}

const ticketDe = (estado, t) => (estado.porTicket[t] ??= {sessoes: 0, ct: 0, anterior: null, melhor: null, pendentes: [], verificador: null});
const parar = (estado, r) => (estado.parada = r);

/**
 * Antes de invocar o agente: confere tetos e contabiliza a sessão (bloco, ticket e cada causa ainda
 * pendente na última evidência do ticket). Devolve {acao:'SEGUIR'} ou a parada.
 */
export function iniciarSessao(estado, {ticket, papel}) {
  if (estado.parada) return estado.parada;
  if (!slug.test(ticket ?? '') || !PAPEIS.includes(papel)) return parar(estado, operador('EVENTO_INVALIDO'));
  const teto = tetoAtingido(estado, ticket);
  if (teto) return parar(estado, teto);
  const novo = !estado.tickets.includes(ticket);
  const t = ticketDe(estado, ticket);
  if (novo) estado.tickets.push(ticket);
  estado.sessoes++;
  t.sessoes++;
  for (const causa of t.pendentes) estado.causas[causa] = (estado.causas[causa] ?? 0) + 1;
  return {acao: 'SEGUIR'};
}

/** Primeiro teto que impediria mais uma sessão do ticket, ou null. Só lê. */
function tetoAtingido(estado, ticket) {
  const c = estado.config;
  if (!estado.tickets.includes(ticket) && estado.tickets.length >= c.tickets) return operador('LIMITE_BLOCO', {teto: 'tickets'});
  if (estado.sessoes >= c.sessoesBloco) return operador('LIMITE_BLOCO', {teto: 'sessoesBloco'});
  if (estado.ms >= c.msBloco) return operador('LIMITE_BLOCO', {teto: 'msBloco'});
  const t = estado.porTicket[ticket];
  if (!t) return null;
  if (t.sessoes >= c.sessoesTicket) return operador('LIMITE_TICKET');
  const esgotada = [...t.pendentes].sort().find((causa) => (estado.causas[causa] ?? 0) >= c.correcoes);
  return esgotada ? operador('LIMITE_CAUSA', {causa: esgotada}) : null;
}

/** Cabe mais uma sessão do ticket no orçamento (bloco, ticket e causas)? Só lê. */
export const orcamentoDisponivel = (estado, ticket) => !estado.parada && slug.test(ticket ?? '') && !tetoAtingido(estado, ticket);

/**
 * Sessão encerrada sem resultado (timeout, Ctrl+C, falha do executor): soma ao orçamento do bloco o
 * tempo real até o encerramento, medido pelo controlador. Nunca 0: a sessão existiu.
 */
export function registrarTempo(estado, ms) {
  if (!Number.isSafeInteger(ms) || ms < 1) return parar(estado, operador('EVENTO_INVALIDO'));
  estado.ms += ms;
  return {acao: 'SEGUIR'};
}

/** Depois da sessão: tempo medido pelo controlador e evidência comparável. */
// `semEvidencia`: sessão de desenvolvimento encerrada por dúvida, antes dos portões.
export function registrarSessao(estado, {ticket, papel, ms, evidencia, semEvidencia = false}) {
  if (estado.parada) return estado.parada;
  const t = estado.porTicket[ticket];
  if (!t || !PAPEIS.includes(papel) || !Number.isSafeInteger(ms) || ms < 0) return parar(estado, operador('EVENTO_INVALIDO'));
  estado.ms += ms;
  if (ms > prazoSessao(estado.config, papel)) return parar(estado, operador('TIMEOUT_SESSAO'));
  // Conselho, diagnóstico de ambiente e sessão parada por dúvida não produzem evidência de teste
  // comparável: contam no orçamento (sessões e causas pendentes), mas não viram linha de base.
  if (papel !== 'DEV' || semEvidencia === true) return {acao: 'SEGUIR'};
  return registrarEvidencia(estado, ticket, evidencia?.falhas);
}

/** CT curto aberto no meio do ticket: conta antes da sessão de Conselho; LIMITE_CT no teto por ticket. */
export function registrarCt(estado, ticket) {
  if (estado.parada) return estado.parada;
  if (!slug.test(ticket ?? '')) return parar(estado, operador('EVENTO_INVALIDO'));
  const t = ticketDe(estado, ticket);
  if (t.ct >= estado.config.ctTicket) return parar(estado, operador('LIMITE_CT'));
  t.ct++;
  return {acao: 'SEGUIR'};
}

function registrarEvidencia(estado, ticket, falhas) {
  if (!falhasValidas(falhas)) return parar(estado, operador('EVIDENCIA_INVALIDA'));
  const t = estado.porTicket[ticket];
  const chaves = [...new Set(falhas.map(chave))].sort();
  if (!progrediu(t.anterior, t.melhor, chaves)) return parar(estado, operador('SEM_PROGRESSO'));
  t.anterior = chaves;
  t.melhor = t.melhor === null ? chaves.length : Math.min(t.melhor, chaves.length);
  t.pendentes = [...new Set(falhas.map((f) => causaDe(ticket, f)))].sort();
  return {acao: falhas.length ? 'DESENVOLVIMENTO' : 'CANDIDATO'};
}

/**
 * Verificador: FAIL volta ao desenvolvimento na mesma causa e orçamento e passa a ser a linha de base
 * do ticket; FAIL repetido sem progresso frente ao FAIL anterior do verificador para.
 */
function registrarVerificador(estado, e) {
  const rota = rotearEvento({tipo: 'VERIFICADOR', status: e.status});
  if (rota.acao === 'PARAR') return parar(estado, operador(rota.motivo));
  const t = estado.porTicket[e.ticket];
  if (!t) return parar(estado, operador('EVENTO_INVALIDO'));
  if (e.status === 'PASS') { t.pendentes = []; return {acao: 'VERIFICADO'}; }
  const falhas = e.evidencia?.falhas;
  if (!falhasValidas(falhas) || !falhas.length) return parar(estado, operador('EVIDENCIA_INVALIDA'));
  const chaves = [...new Set(falhas.map(chave))].sort();
  const v = t.verificador;
  if (v && !progrediu(v.anterior, v.melhor, chaves)) return parar(estado, operador('SEM_PROGRESSO'));
  t.verificador = {anterior: chaves, melhor: v ? Math.min(v.melhor, chaves.length) : chaves.length};
  t.anterior = chaves;
  t.melhor = chaves.length;
  t.pendentes = [...new Set(falhas.map((f) => causaDe(e.ticket, f)))].sort();
  return rota;
}

/** Aplica um evento observado pelo controlador. Devolve a rota ou a parada (gravada em estado.parada). */
export function aplicarEvento(estado, e) {
  if (estado.parada) return estado.parada;
  if (!e || typeof e !== 'object' || Array.isArray(e)) return parar(estado, operador('EVENTO_INVALIDO'));
  const tipo = e.tipo;
  if (tipo === 'SESSAO') {
    const papel = e.papel ?? 'DEV';
    const r = iniciarSessao(estado, {ticket: e.ticket, papel});
    return r.acao === 'PARAR' ? r : registrarSessao(estado, {ticket: e.ticket, papel, ms: e.ms, evidencia: e.evidencia});
  }
  if (tipo === 'VERIFICADOR') return registrarVerificador(estado, e);
  if (tipo === 'CT_PROPOSTA') {
    const rota = rotearEvento(e);
    if (rota.acao === 'PARAR') return parar(estado, rota.destino ? rota : operador(rota.motivo));
    const t = estado.porTicket[e.ticket];
    if (!t) return parar(estado, operador('EVENTO_INVALIDO'));
    if (t.ct >= estado.config.ctTicket) return parar(estado, operador('LIMITE_CT'));
    t.ct++;
    return rota;
  }
  if (tipo === 'ACEITE_TRANSFERIDO' || tipo === 'ACEITE_RESOLVIDO') {
    if (!slug.test(e.ticket ?? '')) return parar(estado, operador('EVENTO_INVALIDO'));
    const aberto = estado.aceitesAbertos.includes(e.ticket);
    if (tipo === 'ACEITE_RESOLVIDO') {
      if (!aberto) return parar(estado, operador('EVENTO_INVALIDO'));
      estado.aceitesAbertos = estado.aceitesAbertos.filter((t) => t !== e.ticket);
      return {acao: 'SEGUIR'};
    }
    if (aberto) return parar(estado, operador('EVENTO_INVALIDO'));
    if (estado.aceitesAbertos.length >= estado.config.aceitesAbertos) return parar(estado, presidente('ACEITES_ACUMULADOS'));
    estado.aceitesAbertos.push(e.ticket);
    return {acao: 'SEGUIR'};
  }
  if (tipo === 'DELTA') {
    const achados = detectarEnfraquecimento(e.diff);
    return achados.length ? parar(estado, presidente('ENFRAQUECIMENTO', {achados})) : {acao: 'SEGUIR'};
  }
  return parar(estado, operador('EVENTO_DESCONHECIDO'));
}

/** Resumo para relatório: nunca libera publicação nem execução. */
export function resumoBloco(estado, r) {
  return {
    ...r, sessoes: estado.sessoes, ms: estado.ms, tickets: [...estado.tickets], causas: {...estado.causas},
    ct: Object.fromEntries(Object.entries(estado.porTicket).map(([t, x]) => [t, x.ct])),
    aceitesAbertos: estado.aceitesAbertos.length, publicacao: false, liberado: false,
  };
}

/** Replay puro de um bloco: configuração congelada no início; para no primeiro teto ou trava. */
export function simularBloco(eventos, {limites} = {}) {
  const config = congelarConfig(limites ?? {});
  if (!config) return resumoBloco(novoBloco(LIMITES), operador('CONFIG_INVALIDA'));
  const estado = novoBloco(config);
  if (!Array.isArray(eventos) || eventos.length > 500) return resumoBloco(estado, operador('ENTRADA_INVALIDA'));
  for (const e of eventos) {
    const r = aplicarEvento(estado, e);
    if (r.acao === 'PARAR') return resumoBloco(estado, r);
  }
  return resumoBloco(estado, {acao: 'FIM_REPLAY'});
}
