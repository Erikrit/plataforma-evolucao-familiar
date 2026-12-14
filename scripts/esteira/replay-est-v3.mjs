#!/usr/bin/env node
// Replay somente leitura da EST-V3 (Fase 3): lê do Git o histórico de docs/esteira/estado/atual.json
// de uma ref (padrão develop), extrai por ticket a sequência registrada de portões, verificador,
// decisões e aceites e roda o controlador em sombra (rotearEvento, aplicarEvento, escolherSombra)
// sobre ela. Não troca branch, não escreve no repositório além do relatório local ignorado pelo Git,
// não invoca agente nem executa comando vindo do estado. Texto do estado é dado, nunca instrução.
import {spawnSync} from 'node:child_process';
import {mkdirSync, writeFileSync} from 'node:fs';
import {dirname, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {escolherSombra, rotearEvento} from './roteamento.mjs';
import {aplicarEvento, congelarConfig, novoBloco} from './anti-loop.mjs';

const ESTADO = 'docs/esteira/estado/atual.json';
const SAIDA = 'reports/replay-est-v3.local.md';
const REF = /^[A-Za-z0-9][A-Za-z0-9._/-]{0,100}$/;
const SHA = /^[a-f0-9]{40}$/;
const HASH = /^sha256:[a-f0-9]{64}$/;
const DIR_TICKETS = /^docs\/esteira\/tickets\/[A-Za-z0-9._-]+\/?$/;

// ---------------------------------------------------------------- leitura do Git (somente leitura)

function git(raiz, args, input) {
  const r = spawnSync('git', args, {cwd: raiz, input, maxBuffer: 1 << 29, windowsHide: true});
  if (r.status !== 0) throw new Error(`git ${args[0]} falhou: ${String(r.stderr).trim().slice(0, 200)}`);
  return r.stdout;
}

/** Conteúdo de vários objetos numa só chamada `git cat-file --batch`; ausente vira null. */
function lerObjetos(raiz, refs) {
  if (!refs.length) return [];
  const buf = git(raiz, ['cat-file', '--batch'], refs.join('\n') + '\n');
  const saida = [];
  let i = 0;
  for (let k = 0; k < refs.length; k++) {
    const fim = buf.indexOf(10, i);
    const cab = buf.subarray(i, fim).toString('utf8');
    i = fim + 1;
    if (/ missing$/.test(cab)) { saida.push(null); continue; }
    const tam = Number(cab.split(' ')[2]);
    saida.push(buf.subarray(i, i + tam).toString('utf8'));
    i += tam + 1;
  }
  return saida;
}

/** Versões do estado na ref, da mais antiga à mais nova: [{sha, data, assunto, estado|null}]. */
export function lerHistorico(raiz, ref) {
  if (!REF.test(ref) || ref.includes('..')) throw new Error('ref inválida');
  const linhas = git(raiz, ['log', '--reverse', '--format=%H%x09%ad%x09%s', '--date=short', ref, '--', ESTADO]).toString('utf8').trim().split('\n').filter(Boolean);
  const versoes = linhas.map((l) => { const [sha, data, ...s] = l.split('\t'); return {sha, data, assunto: s.join('\t')}; });
  const textos = lerObjetos(raiz, versoes.map((v) => `${v.sha}:${ESTADO}`));
  return versoes.map((v, k) => { let estado = null; try { estado = JSON.parse(textos[k]); } catch { /* versão ilegível conta no relatório */ } return {...v, estado}; });
}

/** Tickets numerados da pasta indicada pelo estado, como estavam naquele commit. */
function lerTickets(raiz, sha, pasta) {
  if (!SHA.test(sha) || !DIR_TICKETS.test(pasta ?? '')) return null;
  const dir = pasta.replace(/\/?$/, '/');
  const nomes = git(raiz, ['ls-tree', '--name-only', sha, dir]).toString('utf8').trim().split('\n').filter((n) => /\/[0-9][^/]*\.md$/.test(n));
  const docs = lerObjetos(raiz, nomes.map((n) => `${sha}:${n}`));
  return Object.fromEntries(nomes.map((n, k) => [n.slice(dir.length, -3), docs[k]]).filter(([, d]) => typeof d === 'string'));
}

// ---------------------------------------------------------------- extração por ticket (puro)

const STATUS = /^\s*(PASS|FAIL|BLOCKED|NEEDS_DECISION|PENDENTE_ENTREGA|PENDENTE|PENDING_HUMAN)\b/;
const statusDe = (v) => {
  if (v && typeof v === 'object') return typeof v.status === 'string' ? v.status : null;
  return typeof v === 'string' ? STATUS.exec(v)?.[1] ?? null : null;
};
const textoDe = (v) => (typeof v === 'string' ? v : v && typeof v === 'object' ? JSON.stringify(v) : '');
// FAIL anterior do verificador citado no próprio registro do PASS ("1ª deu FAIL", "após FAIL", "2ª rodada").
const VERIFICADOR_FALHOU_ANTES = /\b1[ªa]\b[^;]*\bFAIL\b|ap[óo]s FAIL|FAIL corrigid|\b2[ªa] (?:rodada|passada)\b/i;
const RESSALVA = /\bexceto\b|\bherdad|\bFAIL\b/i;
export const chaveTicket = (nome) => (typeof nome === 'string' ? /^[0-9]+[a-z]?-[a-z0-9-]+/i.exec(nome.trim())?.[0] ?? null : null);

/**
 * Por ticket, as observações registradas em ordem: cada mudança de (estado, QG-1, verificador, QG-2)
 * vira uma observação com o commit que a registrou.
 */
export function extrairSequencias(historico) {
  const porTicket = new Map();
  for (const v of historico) {
    const d = v.estado?.demanda, t = d?.ticketAtivo;
    const ticket = chaveTicket(t?.ticket);
    if (!d?.id || !ticket) continue;
    const chave = `${d.id}/${ticket}`;
    if (!porTicket.has(chave)) porTicket.set(chave, {demanda: d.id, ticket, obs: [], ultimo: null});
    const s = porTicket.get(chave);
    const obs = {sha: v.sha, data: v.data, estado: t.estado ?? null, qg1: statusDe(t.qg1), qg1Texto: textoDe(t.qg1).slice(0, 300),
      verificador: statusDe(t.verificador), verificadorTexto: textoDe(t.verificador).slice(0, 300), qg2: statusDe(t.qg2)};
    const assinatura = JSON.stringify([obs.estado, obs.qg1, obs.verificador, obs.qg2, obs.verificadorTexto]);
    if (assinatura === s.ultimo) continue;
    s.ultimo = assinatura;
    s.obs.push(obs);
  }
  return [...porTicket.values()].map(({ultimo, ...s}) => s);
}

/**
 * Eventos do controlador para uma sequência. O que o registro não traz (tempo, lista de falhas) não é
 * inventado: ms = 0 e a falha é uma só por checagem, com o texto registrado como sintoma.
 */
export function eventosDaSequencia(seq) {
  const eventos = [], humanos = [], notas = [];
  let qg1 = null, verificador = null, estado = null, sessao = false, aceiteAberto = false;
  const sessaoDev = (falhas) => { eventos.push({tipo: 'SESSAO', ticket: seq.ticket, papel: 'DEV', ms: 0, evidencia: {falhas}}); sessao = true; };
  for (const o of seq.obs) {
    if (o.qg1 && o.qg1 !== qg1) {
      if (o.qg1 === 'FAIL') sessaoDev([{checagem: 'qg1', status: 'FAIL', motivo: o.qg1Texto || 'FAIL'}]);
      else if (o.qg1 === 'BLOCKED') { eventos.push({tipo: 'GATE', status: 'BLOCKED', ticket: seq.ticket}); }
      else if (o.qg1 === 'PASS') {
        if (RESSALVA.test(o.qg1Texto.replace(/^PASS/, ''))) notas.push('QG-1 PASS com ressalva registrada (falha herdada aceita)');
        sessaoDev([]);
      }
      qg1 = o.qg1;
    }
    if (o.verificador && o.verificador !== verificador) {
      if (!sessao) { sessaoDev([]); notas.push('sessão de desenvolvimento presumida (QG-1 não registrado no ticket)'); }
      if (o.verificador === 'PASS' && VERIFICADOR_FALHOU_ANTES.test(o.verificadorTexto)) {
        eventos.push({tipo: 'VERIFICADOR', ticket: seq.ticket, status: 'FAIL', evidencia: {falhas: [{checagem: 'verificador', status: 'FAIL', motivo: 'FAIL anterior citado no registro'}]}});
        sessaoDev([]);
        notas.push('FAIL anterior do verificador citado no registro');
      }
      if (o.verificador === 'NEEDS_DECISION') eventos.push({tipo: 'DECISAO', ticket: seq.ticket, motivo: 'NEEDS_DECISION do verificador'});
      else if (['PASS', 'FAIL', 'BLOCKED'].includes(o.verificador)) {
        eventos.push({tipo: 'VERIFICADOR', ticket: seq.ticket, status: o.verificador,
          ...(o.verificador === 'FAIL' ? {evidencia: {falhas: [{checagem: 'verificador', status: 'FAIL', motivo: o.verificadorTexto || 'FAIL'}]}} : {})});
      }
      verificador = o.verificador;
    }
    if (o.estado !== estado) {
      if (o.estado === 'PENDING_HUMAN' && !aceiteAberto) { eventos.push({tipo: 'ACEITE_TRANSFERIDO', ticket: seq.ticket}); aceiteAberto = true; humanos.push({motivo: 'aceite humano (PENDING_HUMAN)', sha: o.sha}); }
      if (o.estado === 'COMPLETED' && aceiteAberto) { eventos.push({tipo: 'ACEITE_RESOLVIDO', ticket: seq.ticket}); aceiteAberto = false; }
      if (o.estado === 'BLOCKED') eventos.push({tipo: 'GATE', status: 'BLOCKED', ticket: seq.ticket});
      if (o.estado === 'NEEDS_DECISION') eventos.push({tipo: 'DECISAO', ticket: seq.ticket, motivo: 'ticket NEEDS_DECISION'});
      estado = o.estado;
    }
  }
  return {eventos, humanos, notas: [...new Set(notas)], aceiteAberto, final: seq.obs.at(-1)?.estado ?? null};
}

/**
 * Roda os eventos de uma demanda num bloco do controlador. Parada de limite ou de aceites acumulados é
 * contada e o bloco recomeça a partir do evento que parou (retomada humana simulada); GATE BLOCKED sem
 * ambiente confirmado e decisões humanas passam pelo rotearEvento.
 */
export function rodarControlador(eventos) {
  const paradas = [], ultimo = {};
  let estado = novoBloco(congelarConfig({})), sessoes = 0;
  const ct = {};
  for (let k = 0; k < eventos.length; k++) {
    const e = eventos[k];
    if (e.tipo === 'GATE' || e.tipo === 'DECISAO') {
      // Ambiente nunca é dado como confirmado no replay; decisão pendente é L3 para o controlador.
      const r = e.tipo === 'GATE' ? rotearEvento({tipo: 'GATE', status: e.status, ambienteConfirmado: false}) : rotearEvento({tipo: 'L3'});
      if (r.acao === 'PARAR') paradas.push({motivo: e.tipo === 'DECISAO' ? `${r.motivo}: ${e.motivo}` : r.motivo, destino: e.tipo === 'DECISAO' ? 'PRESIDENTE' : 'OPERADOR', ticket: e.ticket});
      ultimo[e.ticket] = 'PARAR';
      continue;
    }
    const r = aplicarEvento(estado, e);
    if (r.acao !== 'PARAR') { if (e.tipo !== 'ACEITE_TRANSFERIDO' && e.tipo !== 'ACEITE_RESOLVIDO') ultimo[e.ticket] = r.acao; continue; }
    paradas.push({motivo: r.motivo, destino: r.destino ?? 'OPERADOR', ticket: e.ticket});
    sessoes += estado.sessoes;
    for (const [t, x] of Object.entries(estado.porTicket)) ct[t] = (ct[t] ?? 0) + x.ct;
    // Retomada: novo bloco com os aceites ainda abertos que não foram a causa da parada.
    const abertos = r.motivo === 'ACEITES_ACUMULADOS' ? [] : estado.aceitesAbertos;
    estado = novoBloco(congelarConfig({}));
    estado.aceitesAbertos = [...abertos];
    if (r.motivo !== 'EVIDENCIA_INVALIDA' && r.motivo !== 'EVENTO_INVALIDO') k--;
    if (paradas.length > eventos.length + 5) break;
  }
  sessoes += estado.sessoes;
  for (const [t, x] of Object.entries(estado.porTicket)) ct[t] = (ct[t] ?? 0) + x.ct;
  return {paradas, sessoes, ct, ultimo};
}

/** Evidência mínima para avançar, conferida de forma independente do escolherSombra. */
export function evidenciaSuficiente(estado) {
  const d = estado?.demanda, t = d?.ticketAtivo, q = d?.verificacao?.qg1;
  const falta = [];
  if (q?.status !== 'PASS') falta.push('QG-1 registrado não é PASS');
  if (!HASH.test(q?.fingerprint ?? '')) falta.push('QG-1 sem fingerprint');
  if (!SHA.test(t?.base ?? '') || q?.base !== t.base) falta.push('base do QG-1 diverge do ticket');
  if (t?.verificador !== 'PASS') falta.push(statusDe(t?.verificador) === 'PASS' ? 'verificador PASS só em texto livre' : 'verificador não é PASS');
  if (t?.verificadorFingerprint !== q?.fingerprint) falta.push('fingerprint do verificador diverge');
  if (!Array.isArray(q?.checagens) || !q.checagens.length || q.checagens.some((c) => !['PASS', 'NOT_APPLICABLE'].includes(c.status) || (c.status === 'PASS' && c.exit !== 0))) falta.push('checagens do QG-1 incompletas');
  return falta;
}

/** Decisão de avanço do controlador em cada versão com ticket encerrado × o que o histórico fez depois. */
export function decidirAvancos(historico, lerTicketsDe) {
  const avancos = [];
  for (let k = 0; k < historico.length; k++) {
    const v = historico[k], d = v.estado?.demanda, t = d?.ticketAtivo;
    if (!t || !['COMPLETED', 'PENDING_HUMAN'].includes(t.estado)) continue;
    const proximo = historico.slice(k + 1).find((x) => x.estado?.demanda?.ticketAtivo);
    const atual = chaveTicket(t.ticket), seguinte = chaveTicket(proximo?.estado?.demanda?.ticketAtivo?.ticket);
    const historicoAvancou = !!proximo && proximo.estado.demanda.id === d.id && seguinte && seguinte !== atual;
    const tickets = lerTicketsDe(v.sha, d.tickets);
    const r = escolherSombra({estado: v.estado, tickets: tickets ?? {}, head: v.sha, branch: 'develop'});
    const falta = evidenciaSuficiente(v.estado);
    avancos.push({sha: v.sha, data: v.data, demanda: d.id, ticket: atual, estado: t.estado, decisao: r.acao === 'PARAR' ? r.motivo : `${r.acao} ${r.ticket}`,
      avancaria: r.acao === 'INDICAR_TRIAGEM', historicoAvancou, seguinte: historicoAvancou ? seguinte : null, falta,
      insuficiente: r.acao === 'INDICAR_TRIAGEM' && falta.length > 0});
  }
  return avancos;
}

// ---------------------------------------------------------------- relatório

const contar = (lista) => lista.reduce((m, x) => m.set(x, (m.get(x) ?? 0) + 1), new Map());
const tabelaContagem = (m) => [...m].sort((a, b) => b[1] - a[1]).map(([k, n]) => `| ${k} | ${n} |`).join('\n');
const celula = (s) => String(s).replace(/\|/g, '\\|').replace(/\s+/g, ' ');

export function montarRelatorio({ref, head, historico, sequencias, avancos}) {
  const ilegiveis = historico.filter((v) => !v.estado).length;
  const porDemanda = new Map();
  for (const s of sequencias) { if (!porDemanda.has(s.demanda)) porDemanda.set(s.demanda, []); porDemanda.get(s.demanda).push(s); }
  const linhas = [], todasParadas = [], humanos = [], divergencias = [];
  let sessoes = 0, ct = 0, observadas = 0;
  const demandas = [];
  for (const [demanda, seqs] of porDemanda) {
    const conv = seqs.map((s) => ({s, ...eventosDaSequencia(s)}));
    const r = rodarControlador(conv.flatMap((c) => c.eventos));
    sessoes += r.sessoes;
    const ctDem = Object.values(r.ct).reduce((a, b) => a + b, 0);
    ct += ctDem;
    todasParadas.push(...r.paradas.map((p) => ({...p, demanda})));
    demandas.push({demanda, tickets: seqs.length, sessoes: r.sessoes, ct: ctDem, paradas: r.paradas});
    for (const c of conv) {
      observadas += c.s.obs.length;
      humanos.push(...c.humanos.map((h) => ({...h, demanda, ticket: c.s.ticket})));
      const seqTxt = c.s.obs.map((o) => [o.estado, o.qg1 && `QG1 ${o.qg1}`, o.verificador && `VER ${o.verificador}`].filter(Boolean).join('/')).join(' → ');
      const rotas = c.eventos.map((e) => e.tipo === 'SESSAO' ? (e.evidencia.falhas.length ? 'DEV(falha)' : 'DEV') : e.tipo === 'VERIFICADOR' ? `VER ${e.status}` : e.tipo === 'GATE' ? 'GATE BLOCKED' : e.tipo).join(' → ');
      const paradasT = r.paradas.filter((p) => p.ticket === c.s.ticket).map((p) => `${p.motivo} (${p.destino})`);
      const fim = r.ultimo[c.s.ticket] ?? 'sem evento';
      // O histórico concluiu, mas o controlador não chegou a VERIFICADO: concluiria só com decisão humana.
      if (c.final === 'COMPLETED' && fim !== 'VERIFICADO') divergencias.push({demanda, ticket: c.s.ticket, fim, paradas: paradasT});
      const pres = c.humanos.length + r.paradas.filter((p) => p.ticket === c.s.ticket && p.destino === 'PRESIDENTE').length;
      linhas.push(`| ${demanda} | ${c.s.ticket} | ${c.final ?? '—'} | ${celula(seqTxt)} | ${celula(rotas || '—')} | ${celula([...paradasT, fim].join('; '))} | ${pres} | ${celula(c.notas.join('; ') || '')} |`);
    }
  }
  const presAvanco = avancos.filter((a) => a.decisao === 'ACEITE_PENDENTE').length;
  const presParadas = todasParadas.filter((p) => p.destino === 'PRESIDENTE');
  const motivosPresidente = contar([...humanos.map((h) => h.motivo), ...presParadas.map((p) => `controlador: ${p.motivo}`), ...Array(presAvanco).fill('escolherSombra: ACEITE_PENDENTE')]);
  const totalPresidente = [...motivosPresidente.values()].reduce((a, b) => a + b, 0);
  const insuficientes = avancos.filter((a) => a.insuficiente);
  const avancouHist = avancos.filter((a) => a.historicoAvancou);
  const lacunasHist = contar(avancouHist.flatMap((a) => (a.falta.length ? a.falta : ['evidência completa no esquema atual'])));
  const comparaveis = avancouHist.filter((a) => a.decisao !== 'CHECKPOINT_INVALIDO');
  const concordam = avancouHist.filter((a) => a.avancaria && a.seguinte && a.decisao.endsWith(a.seguinte)).length;
  return `# Replay EST-V3 — histórico do estado (somente leitura)

Gerado por \`node scripts/esteira/replay-est-v3.mjs --ref ${ref}\`. Arquivo local, ignorado pelo Git. Controlador em sombra
(\`rotearEvento\`, \`aplicarEvento\`/anti-loop, \`escolherSombra\`); nenhum agente invocado, nada executado ou publicado.

- Ref: \`${ref}\` em \`${head}\`; ${historico.length} versões de \`${ESTADO}\` (${ilegiveis} ilegíveis), ${historico[0]?.data ?? '—'} a ${historico.at(-1)?.data ?? '—'}.
- ${sequencias.length} tickets em ${porDemanda.size} demandas; ${observadas} observações distintas (mudança de estado, QG-1, verificador ou QG-2).

## Resumo

| Medida | Valor |
|---|---|
| Sessões que o controlador teria contado | ${sessoes} |
| CT que teria gasto | ${ct} |
| Chamadas ao Presidente | ${totalPresidente} |
| Paradas do controlador (todas) | ${todasParadas.length} |
| Versões com ticket encerrado avaliadas por \`escolherSombra\` | ${avancos.length} |
| … em que o histórico seguiu para outro ticket da mesma demanda | ${avancouHist.length} |
| … com checkpoint no esquema atual (comparáveis) | ${comparaveis.length} |
| … em que o controlador indicaria o mesmo ticket | ${concordam} |
| Tickets concluídos no histórico sem o controlador chegar a VERIFICADO | ${divergencias.length} |
| **Avanço com evidência insuficiente** | **${insuficientes.length}** |

**Leitura.** O estado é um checkpoint, não um log: guarda a última situação de cada ticket, não cada execução de portão. Por isso
a maior parte dos tickets aparece já COMPLETED com QG-1 e verificador PASS; falhas intermediárias só entram quando o registro
as cita (QG-1 FAIL, "1ª deu FAIL", NEEDS_DECISION). Tempo não é registrado (ms = 0): o teto de 4 h não foi exercitado. Nenhum
ticket do histórico tem \`**Faixa delegada:**\` (AJ: esteira vigente) e CT aparece só como origem de demanda, nunca no meio de um
ticket; por isso o controlador não gastaria CT. Sessões contam só o que o registro comprova; o real foi maior.

## Chamadas ao Presidente, por motivo

| Motivo | Vezes |
|---|---|
${tabelaContagem(motivosPresidente) || '| — | 0 |'}

## Paradas do controlador, por motivo

| Motivo (destino) | Vezes |
|---|---|
${tabelaContagem(contar(todasParadas.map((p) => `${p.motivo} (${p.destino})`))) || '| — | 0 |'}

## Decisão de avanço (\`escolherSombra\`) × histórico

| Decisão do controlador | Vezes | Histórico avançou nessas versões |
|---|---|---|
${[...contar(avancos.map((a) => a.decisao.startsWith('INDICAR_TRIAGEM') ? 'INDICAR_TRIAGEM' : a.decisao))].sort((a, b) => b[1] - a[1])
    .map(([k, n]) => `| ${k} | ${n} | ${avancos.filter((a) => (a.decisao.startsWith('INDICAR_TRIAGEM') ? 'INDICAR_TRIAGEM' : a.decisao) === k && a.historicoAvancou).length} |`).join('\n')}

O controlador só indica triagem com checkpoint completo na develop (referência base, aprovação, QG-1 PASS com fingerprint igual ao
do verificador). Onde o histórico avançou e o controlador parou, a diferença é de registro (campos que o esquema antigo não tinha),
não de qualidade: o controlador é mais conservador e devolve ao humano.

### O que o histórico fez: evidência no esquema atual

Conferência independente (\`evidenciaSuficiente\`) nas ${avancouHist.length} versões em que o histórico seguiu para outro ticket. Lacuna aqui
é de registro do esquema da época (QG-1 do ticket guardado como texto, fingerprint do verificador ausente), não prova de defeito;
o controlador não avançaria em nenhuma delas sem esses campos.

| Lacuna | Versões |
|---|---|
${tabelaContagem(lacunasHist)}

### Concluídos no histórico que o controlador não concluiria sozinho

${divergencias.length ? divergencias.map((d) => `- ${d.demanda}/${d.ticket}: última rota ${d.fim}${d.paradas.length ? '; paradas: ' + d.paradas.join(', ') : ''}`).join('\n') : 'Nenhum.'}

${insuficientes.length ? `### Avanços com evidência insuficiente\n\n${insuficientes.map((a) => `- ${a.sha.slice(0, 7)} ${a.demanda}/${a.ticket}: ${a.falta.join('; ')}`).join('\n')}\n` : 'Nenhuma indicação de avanço do controlador falhou na conferência independente de evidência.\n'}
## Por demanda

| Demanda | Tickets | Sessões | CT | Paradas |
|---|---|---|---|---|
${demandas.map((d) => `| ${d.demanda} | ${d.tickets} | ${d.sessoes} | ${d.ct} | ${celula(d.paradas.map((p) => p.motivo).join(', ') || '—')} |`).join('\n')}

## Por ticket

| Demanda | Ticket | O que aconteceu (estado final) | Sequência registrada | Eventos do controlador | Decisão do controlador (paradas; última rota) | Presidente | Notas |
|---|---|---|---|---|---|---|---|
${linhas.join('\n')}
`;
}

// ---------------------------------------------------------------- CLI

function main(argv) {
  const i = argv.indexOf('--ref');
  const ref = i >= 0 ? argv[i + 1] : 'develop';
  const raiz = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
  const head = git(raiz, ['rev-parse', '--verify', `${ref}^{commit}`]).toString('utf8').trim();
  const historico = lerHistorico(raiz, ref);
  const sequencias = extrairSequencias(historico);
  const cache = new Map();
  const lerTicketsDe = (sha, pasta) => {
    const k = `${sha}:${pasta}`;
    if (!cache.has(k)) { try { cache.set(k, lerTickets(raiz, sha, pasta)); } catch { cache.set(k, null); } }
    return cache.get(k);
  };
  const avancos = decidirAvancos(historico, lerTicketsDe);
  const md = montarRelatorio({ref, head, historico, sequencias, avancos});
  const destino = resolve(raiz, SAIDA);
  mkdirSync(dirname(destino), {recursive: true});
  writeFileSync(destino, md);
  const insuf = avancos.filter((a) => a.insuficiente).length;
  console.log(JSON.stringify({relatorio: SAIDA, versoes: historico.length, tickets: sequencias.length, avaliacoesDeAvanco: avancos.length, avancoComEvidenciaInsuficiente: insuf}));
  return insuf === 0 ? 0 : 1;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) process.exitCode = main(process.argv.slice(2));
