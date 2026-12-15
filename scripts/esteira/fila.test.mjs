// Fila gerada (EST-V3, etapa 7): FILA.md sai dos tickets com a regra do dry-run, a reserva fica
// fora da fila manual e aparece com a decisão do dry-run, e o validador acusa FILA.md desatualizado.
import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdirSync, mkdtempSync, rmSync, writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {ARQUIVO_FILA, filaAtualizada, gerarFila, lerReservas} from './fila.mjs';

const FAIXA = '**Faixa delegada:**\n- Desenvolvimento decide: grafia de texto\n- Especialistas: tom do texto → ux-ui\n- Presidente: dados de saúde\n';
const ticket = (n, {status = 'PENDING', deps = '—', faixa = true, extra = ''} = {}) => `# ${n}\n\n**Bloqueado por:** ${deps}\n\n**Status:** ${status}\n\n${faixa ? FAIXA : ''}${extra}\n`;

function raizCom(t, tickets, {reservas} = {}) {
  const raiz = mkdtempSync(join(tmpdir(), 'est-v3-fila-'));
  t.after(() => rmSync(raiz, {recursive: true, force: true}));
  const w = (p, s) => { mkdirSync(join(raiz, p, '..'), {recursive: true}); writeFileSync(join(raiz, p), s); };
  w('esteira.config.json', JSON.stringify({versao: 1, estado: 'estado.json', evidencias: 'ev', ...(reservas ? {fila: {reservas}} : {})}));
  w('estado.json', JSON.stringify({demanda: {id: 'DEMO', estado: 'IN_PROGRESS', aprovacao: {status: 'APROVADA'}, referenciaBase: 'a'.repeat(40), tickets: 'docs/esteira/tickets/demo'}}));
  for (const [n, doc] of Object.entries(tickets)) w(`docs/esteira/tickets/demo/${n}.md`, doc);
  return {raiz, w};
}

const RESERVA = [{demanda: 'DEMO', tickets: ['02', '03'], para: 'o piloto', decisao: 'Presidente, 14/12'}];
const TICKETS = {
  '01-base': ticket('01', {status: 'COMPLETED'}),
  '02-a': ticket('02', {deps: '01'}),
  '03-b': ticket('03', {deps: '01'}),
  '04-c': ticket('04', {deps: 'nenhum', faixa: false}),
  '05-d': ticket('05', {deps: '04'}),
  '06-e': ticket('06', {status: 'IN_PROGRESS', deps: '01'}),
  '07-f': ticket('07', {deps: '06 (depois do aceite)'}),
  '08-fecha': ticket('08', {deps: '01–07', extra: '\n**Fecha entrega:** sim\n'}),
};

test('fila manual: PENDING/READY com dependências COMPLETED, sem exigir Faixa delegada; reserva fora da fila manual', (t) => {
  const {raiz} = raizCom(t, TICKETS, {reservas: RESERVA});
  const {ok, texto} = gerarFila(raiz);
  assert.ok(ok);
  const manual = texto.split('## Próximos elegíveis')[1].split('\n## ')[0];
  assert.match(manual, /04-c\.md` \| PENDING \| nenhum/);
  assert.doesNotMatch(manual, /02-a|03-b/, 'reservados não entram na fila manual');
  assert.doesNotMatch(manual, /05-d/, 'dependência não concluída');
  assert.doesNotMatch(manual, /06-e|07-f|01-base/);
  assert.match(texto, /## Em andamento[\s\S]*06-e\.md` — IN_PROGRESS/);
  assert.match(texto, /Fechamento da entrega[^\n]*08-fecha\.md/);
  assert.match(texto, /Dependência não reconhecida[\s\S]*: 07 e 08\./);
});

test('reserva: tickets reservados com a decisão do mesmo dry-run do orquestrador', (t) => {
  const {raiz} = raizCom(t, TICKETS, {reservas: RESERVA});
  const {texto} = gerarFila(raiz);
  assert.match(texto, /Os tickets 02 e 03 ficam reservados para o piloto\. Decisão: Presidente, 14\/12\./);
  assert.match(texto, /Plano do dry-run \(`npm run esteira:executar -- DEMO --dry-run`\): `02-a`, `03-b`\./);
  assert.match(texto, /02-a\.md` \| PENDING \| ENTRA \| ELEGIVEL/);
  // Sem Faixa delegada, o dry-run deixa o reservado fora e a fila diz por quê.
  const sem = raizCom(t, {...TICKETS, '02-a': ticket('02', {deps: '01', faixa: false})}, {reservas: RESERVA});
  const g = gerarFila(sem.raiz).texto;
  assert.match(g, /02-a\.md` \| PENDING \| FORA \| SEM_FAIXA_DELEGADA/);
  assert.match(g, /Plano do dry-run[^\n]*: vazio\./);
});

test('sem reserva configurada, todos os elegíveis entram na fila manual; reserva malformada é recusada', (t) => {
  const {raiz} = raizCom(t, TICKETS);
  const manual = gerarFila(raiz).texto.split('## Próximos elegíveis')[1].split('\n## ')[0];
  assert.deepEqual([...manual.matchAll(/\/(\d+)-[a-z]+\.md/g)].map((m) => m[1]), ['02', '03', '04']);
  assert.equal(lerReservas({}).length, 0);
  assert.equal(lerReservas({fila: {reservas: [{demanda: 'DEMO', tickets: ['x'], para: 'p', decisao: 'd'}]}}), null);
  assert.equal(lerReservas({fila: {reservas: [{demanda: 'DEMO', tickets: ['02'], para: 'p'}]}}), null);
  const ruim = raizCom(t, TICKETS, {reservas: [{demanda: 'DEMO', tickets: []}]});
  assert.deepEqual(gerarFila(ruim.raiz), {ok: false, motivo: 'RESERVAS_INVALIDAS'});
});

test('FILA.md desatualizado: ticket mudou de status depois da geração', (t) => {
  const {raiz, w} = raizCom(t, TICKETS, {reservas: RESERVA});
  assert.deepEqual(filaAtualizada(raiz), {ok: false, motivo: 'FILA_AUSENTE'});
  w(ARQUIVO_FILA, gerarFila(raiz).texto.replace(/\n/g, '\r\n'));
  assert.deepEqual(filaAtualizada(raiz), {ok: true}, 'fim de linha não conta');
  w('docs/esteira/tickets/demo/04-c.md', ticket('04', {status: 'COMPLETED', deps: 'nenhum'}));
  assert.deepEqual(filaAtualizada(raiz), {ok: false, motivo: 'FILA_DESATUALIZADA'});
});
