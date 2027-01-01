// Painel do Presidente: mostra só o que espera por ele, inclusive pergunta em ticket COMPLETED.
import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {gerarPainel, lerData, lerRiscos} from './painel.mjs';

const STATUS = '# S\n\n**Atualização:** 2026-12-05  \n\n## 4. Pendências que realmente permanecem abertas\n\n1. **Segurança antes do uso real:** revisar.\n2. **Operação antes do uso real:** backup.\n\n## 5. Outra\n\n1. **Não é risco:** x\n';
const git = (...a) => (a[0] === 'rev-list' ? '94' : a[0] === 'log' ? '2026-12-14' : 'develop 2026-12-28\nexperimento/x 2026-12-27\ndocs/velha 2026-11-24');

function raizCom(t, tickets, {status = STATUS, fim = '\n'} = {}) {
  const raiz = mkdtempSync(join(tmpdir(), 'painel-'));
  t.after(() => rmSync(raiz, {recursive: true, force: true}));
  const w = (p, s) => { mkdirSync(join(raiz, p, '..'), {recursive: true}); writeFileSync(join(raiz, p), s.replaceAll('\n', fim)); };
  w('esteira.config.json', JSON.stringify({versao: 1, estado: 'estado.json', evidencias: 'ev', tickets: 'docs/esteira/tickets', painel: {status: 'docs/status.md'}}));
  w('estado.json', JSON.stringify({demanda: {id: 'DEMO', estado: 'IN_PROGRESS', aprovacao: {status: 'APROVADA'}, referenciaBase: 'a'.repeat(40), tickets: 'docs/esteira/tickets/demo'}}));
  if (status) w('docs/status.md', status);
  for (const [n, s] of Object.entries(tickets)) w(`docs/esteira/tickets/${n}.md`, s);
  return raiz;
}
const gerar = (raiz) => gerarPainel(raiz, {hoje: '2026-12-28', git});

test('pergunta marcada aparece mesmo em ticket COMPLETED, com a idade; a mais antiga vem primeiro', (t) => {
  const r = gerar(raizCom(t, {
    'demo/01-a': '# 01 — A\n\n**Status:** COMPLETED\n\n**Bloqueado por:** nenhum\n\n**Decisão do Presidente:** PENDENTE desde 28/12/2026 — Pode usar A | B?\n',
    'demo/02-b': '# 02 — B\n\n**Status:** PENDING_HUMAN — 19/12/2026, técnico concluído. Pendente: testar no celular. Fim.\n\n**Bloqueado por:** 01\n',
  }));
  assert.equal(r.pendencias, 2);
  const linhas = r.texto.split('\n').filter((x) => /\]\(tickets\/demo\/0[12]/.test(x) && x.startsWith('|'));
  assert.match(linhas[0], /^\| 9 dias \| testar e aceitar \| testar no celular \|/);
  assert.match(linhas[1], /^\| hoje \| decidir \| Pode usar A \\\| B\? \|/);
});

test('decisão respondida e espera de demanda encerrada não aparecem', (t) => {
  const r = gerar(raizCom(t, {
    'demo/01-a': '# 01\n\n**Status:** COMPLETED\n\n**Decisão do Presidente:** RESPONDIDA em 28/12/2026 — sim\n',
    'velha/09-x': '# 09\n\n**Status:** NEEDS_DECISION\n',
  }));
  assert.equal(r.pendencias, 0);
  assert.match(r.texto, /Nada\. A esteira pode seguir sem você/);
});

test('demanda, riscos só da seção de pendências, idade do STATUS e distância das branches', (t) => {
  const {texto} = gerar(raizCom(t, {
    'demo/01-a': '# 01\n\n**Status:** COMPLETED\n',
    'demo/02-b': '# 02\n\n**Status:** PENDING\n\n**Bloqueado por:** 01\n',
    'demo/03-c': '# 03\n\n**Status:** PENDING\n\n**Bloqueado por:** 02\n\n**Fecha entrega:** sim\n\n- [ ] um\n- [x] dois\n- [ ] três\n',
  }));
  assert.match(texto, /DEMO:\*\* 1 de 3 tickets/);
  assert.match(texto, /Próximo:\*\* \[02-b\]/);
  assert.match(texto, /2 itens em \[03-c\]/);
  assert.match(texto, /- Segurança antes do uso real\n- Operação antes do uso real\n/);
  assert.doesNotMatch(texto, /Não é risco/);
  assert.match(texto, /23 dias ⚠️ desatualizado/);
  assert.match(texto, /94 commits à frente; master parada há 14 dias/);
  assert.match(texto, /`experimento\/x` \(1 dia\)/);
  assert.doesNotMatch(texto, /docs\/velha/);
});

test('CRLF, STATUS ausente e Git indisponível não derrubam o painel nem fingem que está tudo bem', (t) => {
  const raiz = raizCom(t, {'demo/01-a': '# 01\n\n**Status:** NEEDS_DECISION\n'}, {status: null, fim: '\r\n'});
  const r = gerarPainel(raiz, {hoje: '2026-12-28', git: () => null});
  assert.equal(r.pendencias, 1);
  assert.match(r.texto, /sem data \| decidir/);
  assert.match(r.texto, /Não encontrei a seção de pendências/);
  assert.match(r.texto, /não foi possível comparar/);
});

test('datas nos dois formatos; seção ausente é diferente de seção vazia', () => {
  assert.equal(lerData('em 28/12/2026, x'), '2026-12-28');
  assert.equal(lerData('2026-12-05'), '2026-12-05');
  assert.equal(lerData('sem data'), null);
  assert.equal(lerRiscos('# x'), null);
  assert.deepEqual(lerRiscos('## 4. Pendências\n\nnada\n'), []);
});

test('gerar não grava arquivo', (t) => {
  const raiz = raizCom(t, {'demo/01-a': '# 01\n\n**Status:** COMPLETED\n'});
  gerar(raiz);
  assert.throws(() => readFileSync(join(raiz, 'docs/esteira/PAINEL.md')));
});
