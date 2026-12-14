// Replay da EST-V3 (Fase 3): extração do histórico do estado e controlador em sombra, só com dados
// em memória. Nenhuma leitura de Git aqui, exceto a recusa de ref inválida.
import test from 'node:test';
import assert from 'node:assert/strict';
import {chaveTicket, decidirAvancos, eventosDaSequencia, extrairSequencias, lerHistorico, rodarControlador} from './replay-est-v3.mjs';

const sha = (n) => String(n).padStart(40, 'a');
const fp = 'sha256:' + 'b'.repeat(64);
const versao = (n, demanda, ticket, extra = {}, dem = {}) => ({sha: sha(n), data: '2026-12-01', estado: {demanda: {id: demanda, ...dem, ticketAtivo: {ticket, ...extra}}}});

test('extrai por ticket só as mudanças registradas, com chave estável', () => {
  assert.equal(chaveTicket('05-jogos-dom (fatia 1: Trilha)'), '05-jogos-dom');
  assert.equal(chaveTicket('sem número'), null);
  const h = [
    versao(1, 'D1', '01-a', {estado: 'IN_PROGRESS', qg1: 'FAIL — lint'}),
    versao(2, 'D1', '01-a', {estado: 'IN_PROGRESS', qg1: 'FAIL — lint'}),
    versao(3, 'D1', '01-a', {estado: 'COMPLETED', qg1: 'PASS — sha256:x', verificador: 'PASS (2ª passada; a 1ª deu FAIL: alvo de toque)'}),
    {sha: sha(4), data: '2026-12-01', estado: null},
    versao(5, 'D1', '02-b (lote 1)', {estado: 'PENDING_HUMAN', qg1: {status: 'PASS'}, verificador: 'PASS'}),
    versao(6, 'D1', '02-b (lote 2)', {estado: 'COMPLETED', qg1: {status: 'PASS'}, verificador: 'PASS'}),
  ];
  const s = extrairSequencias(h);
  assert.deepEqual(s.map((x) => [x.ticket, x.obs.length]), [['01-a', 2], ['02-b', 2]]);
  const a = eventosDaSequencia(s[0]);
  assert.deepEqual(a.eventos.map((e) => e.tipo === 'SESSAO' ? `DEV${e.evidencia.falhas.length}` : `${e.tipo} ${e.status ?? ''}`.trim()),
    ['DEV1', 'DEV0', 'VERIFICADOR FAIL', 'DEV0', 'VERIFICADOR PASS']);
  const b = eventosDaSequencia(s[1]);
  assert.deepEqual(b.eventos.map((e) => e.tipo).slice(-2), ['ACEITE_TRANSFERIDO', 'ACEITE_RESOLVIDO']);
  assert.equal(b.humanos.length, 1);
});

test('controlador em sombra: verificado, decisão humana e aceites acumulados', () => {
  const seq = (ticket, obs) => eventosDaSequencia({demanda: 'D1', ticket, obs: obs.map((o) => ({qg1Texto: '', verificadorTexto: '', ...o}))});
  const ok = seq('01-a', [{estado: 'COMPLETED', qg1: 'PASS', verificador: 'PASS'}]);
  const nd = seq('02-b', [{estado: 'COMPLETED', qg1: 'PASS', verificador: 'NEEDS_DECISION'}]);
  const ph = ['03-c', '04-d', '05-e'].map((t) => seq(t, [{estado: 'PENDING_HUMAN', qg1: 'PASS', verificador: 'PASS'}]));
  const r = rodarControlador([...ok.eventos, ...nd.eventos]);
  assert.equal(r.ultimo['01-a'], 'VERIFICADO');
  assert.equal(r.ultimo['02-b'], 'PARAR');
  assert.deepEqual(r.paradas.map((p) => [p.destino, p.motivo.split(':')[0]]), [['PRESIDENTE', 'DECISAO_HUMANA']]);
  const acumulados = rodarControlador(ph.flatMap((x) => x.eventos));
  assert.ok(acumulados.paradas.some((p) => p.motivo === 'ACEITES_ACUMULADOS' && p.destino === 'PRESIDENTE'));
  assert.deepEqual(acumulados.ct, {'03-c': 0, '04-d': 0, '05-e': 0});
});

test('avanço só com checkpoint completo; evidência divergente nunca avança', () => {
  const checkpoint = (verificadorFingerprint) => ({sha: sha(7), data: '2026-12-14', estado: {demanda: {
    id: 'D1', estado: 'IN_PROGRESS', aprovacao: {status: 'APROVADA'}, referenciaBase: sha(1), bloqueios: [], tickets: 'docs/esteira/tickets/d1/',
    ticketAtivo: {ticket: '01-a', estado: 'COMPLETED', base: sha(2), verificador: 'PASS', verificadorFingerprint},
    verificacao: {qg1: {status: 'PASS', base: sha(2), fingerprint: fp, checagens: [{nome: 'lint', status: 'PASS', exit: 0}]}},
  }}});
  const tickets = () => ({'01-a': '**Status:** COMPLETED\n', '02-b': '**Status:** PENDING\n\n**Bloqueado por:** 01\n'});
  const [ok] = decidirAvancos([checkpoint(fp)], tickets);
  assert.equal(ok.avancaria, true);
  assert.deepEqual(ok.falta, []);
  assert.equal(ok.insuficiente, false);
  const [div] = decidirAvancos([checkpoint('sha256:' + 'c'.repeat(64))], tickets);
  assert.equal(div.avancaria, false);
  assert.equal(div.decisao, 'PORTOES_REGISTRADOS_INSUFICIENTES');
  assert.ok(div.falta.includes('fingerprint do verificador diverge'));
});

test('ref fora do formato é recusada antes de chamar o Git', () => {
  for (const ref of ['--output=x', 'develop..master', '']) assert.throws(() => lerHistorico(process.cwd(), ref), /ref inválida/);
});
