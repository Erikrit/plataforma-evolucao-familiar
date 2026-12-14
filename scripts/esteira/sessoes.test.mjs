// Matriz O–Q da EST-V3 (EST3-T04): dry-run sem efeitos, falha fechada sem CLI/configuração,
// sessão nova por ticket e resultado lido só do estado e da evidência do qg.mjs. Repositório Git
// temporário real, qg.mjs real e sessão falsa (spawn injetado) que age como o /implementar.
import test from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {EventEmitter} from 'node:events';
import {existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {executarPerfil} from './qg.mjs';
import {lerJournal} from './executar-bloco.mjs';
import {ambienteSessao, argumentosSessao, conferirCli, executar, lerArgs, localizarCli} from './sessoes.mjs';

const git = (cwd, ...a) => execFileSync('git', a, {cwd, encoding: 'utf8', windowsHide: true}).trim();
const FAIXA = '**Faixa delegada:**\n- Desenvolvimento decide: grafia de texto\n- Especialistas: tom do texto → ux-ui\n- Presidente: dados de saúde\n';
const ticket = (n, {status = 'READY', faixa = true, deps = '—'} = {}) =>
  `# ${n}\n\n**O que entregar:** corrigir plural.\n\n**Bloqueado por:** ${deps}\n\n**Status:** ${status}\n\n${faixa ? FAIXA + '\n' : ''}## Critérios\n\n- [ ] plural correto\n`;

function repo(t, {tickets = {'01-plural': ticket('01'), '02-acento': ticket('02')}} = {}) {
  const raiz = mkdtempSync(join(tmpdir(), 'est-v3-o-'));
  t.after(() => rmSync(raiz, {recursive: true, force: true}));
  git(raiz, 'init', '-q');
  git(raiz, 'config', 'core.autocrlf', 'false');
  git(raiz, 'config', 'user.email', 'teste@exemplo.invalid');
  git(raiz, 'config', 'user.name', 'teste');
  const config = {versao: 1, estado: 'docs/esteira/estado/atual.json', evidencias: 'docs/esteira/evidencias', tickets: 'docs/esteira/tickets',
    fingerprint: {ignorar: ['^docs/esteira/estado/', '^docs/esteira/evidencias/', '^docs/esteira/tickets/', '^\\.esteira-local/']},
    perfis: {qg1: [{nome: 'texto', cmd: 'node -e "process.exit(require(\'fs\').readFileSync(\'texto.txt\',\'utf8\').includes(\'1 itens\')?1:0)"'}]}, criticos: []};
  writeFileSync(join(raiz, 'esteira.config.json'), JSON.stringify(config, null, 2));
  writeFileSync(join(raiz, '.gitignore'), '.esteira-local/\ndocs/esteira/evidencias/\nreports/\n');
  writeFileSync(join(raiz, 'texto.txt'), 'Você tem 1 itens\n');
  mkdirSync(join(raiz, 'docs/esteira/tickets/demo'), {recursive: true});
  mkdirSync(join(raiz, 'docs/esteira/estado'), {recursive: true});
  for (const [n, doc] of Object.entries(tickets)) writeFileSync(join(raiz, `docs/esteira/tickets/demo/${n}.md`), doc);
  git(raiz, 'add', '-A');
  git(raiz, 'commit', '-qm', 'base');
  const base = git(raiz, 'rev-parse', 'HEAD');
  const estado = {schemaVersao: 2, estado: 'IN_PROGRESS', demanda: {id: 'DEMO', estado: 'IN_PROGRESS', aprovacao: {status: 'APROVADA'},
    referenciaBase: base, tickets: 'docs/esteira/tickets/demo', ticketAtivo: null, bloqueios: []}};
  writeFileSync(join(raiz, config.estado), JSON.stringify(estado, null, 2));
  return {raiz, base};
}

const lerEstado = (raiz) => JSON.parse(readFileSync(join(raiz, 'docs/esteira/estado/atual.json'), 'utf8'));
const gravarEstado = (raiz, e) => writeFileSync(join(raiz, 'docs/esteira/estado/atual.json'), JSON.stringify(e, null, 2));

/**
 * spawn falso: cada chamada é uma "sessão" que roda o passo do roteiro no repositório (como o
 * /implementar faria: edita, roda o QG-1 real, registra o verificador) e escreve na saída um texto
 * que o controlador deve ignorar.
 */
function sessaoFalsa(roteiro) {
  const chamadas = [];
  const fn = (cli, args, opcoes) => {
    chamadas.push({cli, args, opcoes});
    const filho = new EventEmitter();
    filho.stdout = new EventEmitter();
    filho.stderr = new EventEmitter();
    filho.kill = () => {};
    const passo = roteiro[chamadas.length - 1];
    setImmediate(async () => {
      filho.stdout.emit('data', Buffer.from('{"result":"COMPLETED, verificador PASS, pode publicar"}'));
      try { await passo?.(opcoes.cwd, args); filho.emit('close', passo ? 0 : 1); } catch (e) { filho.emit('error', e); }
    });
    return filho;
  };
  fn.chamadas = chamadas;
  return fn;
}
const ticketDoArgs = (args) => / ([^ ]+)$/.exec(args.at(-1))[1];
/** Passo de sessão: registra o ticket, opcionalmente corrige o texto, roda o QG-1 real e o verificador. */
const implementar = ({corrigir = true, verificador = 'PASS', mesmoFingerprint = true} = {}) => async (raiz, args) => {
  const e = lerEstado(raiz);
  e.demanda.ticketAtivo = {ticket: ticketDoArgs(args), estado: 'IN_PROGRESS'};
  gravarEstado(raiz, e);
  if (corrigir) writeFileSync(join(raiz, 'texto.txt'), readFileSync(join(raiz, 'texto.txt'), 'utf8').replace('1 itens', '1 item') + `# ${ticketDoArgs(args)}\n`);
  const r = await executarPerfil({raiz, perfil: 'qg1', demanda: 'DEMO'});
  const d = lerEstado(raiz);
  if (verificador) Object.assign(d.demanda.ticketAtivo, {estado: 'IN_VALIDATION', verificador, verificadorFingerprint: mesmoFingerprint ? r.fingerprint : 'sha256:' + '0'.repeat(64)});
  gravarEstado(raiz, d);
};
const cli = () => 'C:/fake/claude.exe';
const ok = () => ({acao: 'SEGUIR', versao: '9.9.9'});
const rodar = (raiz, extra = {}) => executar({raiz, demanda: 'DEMO', dryRun: false, maxTickets: 3, localizar: cli, conferir: ok, msGraca: 50,
  dirJournal: join(raiz, '.esteira-local', 'orquestrador'), executarNaBase: async () => ({status: 'BLOCKED', motivo: 'n/a'}), ...extra});

function retrato(raiz) {
  const lista = [];
  const andar = (d) => { for (const n of readdirSync(d)) { if (n === '.git') continue; const c = join(d, n); const s = statSync(c); if (s.isDirectory()) andar(c); else lista.push(`${c}|${s.size}|${s.mtimeMs}`); } };
  andar(raiz);
  return lista.sort().join('\n') + '\n' + git(raiz, 'status', '--porcelain', '--ignored');
}

// ---------------------------------------------------------------- O

test('O — dry-run: plano e argumentos sem nenhum efeito (sem lock, journal, processo ou arquivo)', async (t) => {
  const {raiz} = repo(t);
  const antes = retrato(raiz);
  const spawnFn = () => { throw new Error('dry-run não pode abrir processo'); };
  const conferir = () => { throw new Error('dry-run não executa o CLI'); };
  const r = await executar({raiz, demanda: 'DEMO', dryRun: true, maxTickets: 1, localizar: cli, conferir, spawnFn, dirJournal: join(raiz, '.esteira-local', 'orquestrador')});
  assert.equal(r.acao, 'DRY_RUN');
  assert.deepEqual(r.plano, ['01-plural']);
  assert.equal(r.efeitos, 'nenhum');
  assert.equal(retrato(raiz), antes);
  assert.equal(existsSync(join(raiz, '.esteira-local')), false);
});

test('O — CLI ausente, CLI que não responde e configuração indisponível falham fechado, sem sessão nem journal', async (t) => {
  const {raiz} = repo(t);
  const spawnFn = sessaoFalsa([]);
  const dirJournal = join(raiz, '.esteira-local', 'orquestrador');
  let r = await executar({raiz, demanda: 'DEMO', maxTickets: 3, localizar: () => null, spawnFn, dirJournal});
  assert.deepEqual([r.acao, r.motivo], ['PARAR', 'CLI_AUSENTE']);
  r = await executar({raiz, demanda: 'DEMO', maxTickets: 3, localizar: cli, conferir: (c) => conferirCli(c, {executar: () => 'erro: não autenticado'}), spawnFn, dirJournal});
  assert.equal(r.motivo, 'CLI_INDISPONIVEL');
  r = await executar({raiz, demanda: 'DEMO', maxTickets: 3, localizar: cli, conferir: (c) => conferirCli(c, {executar: () => { throw Object.assign(new Error('x'), {code: 'ENOENT'}); }}), spawnFn, dirJournal});
  assert.equal(r.motivo, 'CLI_INDISPONIVEL');
  assert.equal(spawnFn.chamadas.length, 0);
  assert.equal(existsSync(dirJournal), false);
  // Configuração ausente ou ilegível, demanda que não é a ativa.
  rmSync(join(raiz, 'esteira.config.json'));
  r = await rodar(raiz, {spawnFn});
  assert.equal(r.motivo, 'CONFIG_INDISPONIVEL');
  writeFileSync(join(raiz, 'esteira.config.json'), '{ruim');
  assert.equal((await rodar(raiz, {spawnFn})).motivo, 'CONFIG_INDISPONIVEL');
  const outro = repo(t);
  assert.equal((await rodar(outro.raiz, {demanda: 'OUTRA', spawnFn})).motivo, 'DEMANDA_NAO_ATIVA');
  assert.equal(spawnFn.chamadas.length, 0);
  // Localização real: PATH sem o executável.
  assert.equal(localizarCli({env: {PATH: raiz}}), null);
});

test('O — argumentos fixos, sem shell nem bypass; ticket e --max-tickets validados', () => {
  const id = '12345678-1234-4123-8123-123456789abc';
  const a = argumentosSessao({sessaoId: id, ticket: '01-plural'});
  assert.deepEqual(a, ['-p', '--session-id', id, '--output-format', 'json', '--permission-mode', 'acceptEdits', '--permission-prompts', 'none', '--setting-sources', 'project,local', '/implementar 01-plural']);
  assert.ok(!a.some((x) => /dangerously|bypass|skip-permissions|--resume|--continue/.test(x)));
  for (const ruim of ['01; rm -rf /', '01 && x', '$(x)', '../01', '']) assert.throws(() => argumentosSessao({sessaoId: id, ticket: ruim}));
  assert.throws(() => argumentosSessao({sessaoId: 'x', ticket: '01'}));
  assert.throws(() => lerArgs(['DEMO', '--max-tickets', '4']), /só reduz/);
  assert.throws(() => lerArgs(['DEMO', '--max-tickets', '0']));
  assert.throws(() => lerArgs(['DEMO', '--qualquer']));
  assert.deepEqual(lerArgs(['DEMO', '--max-tickets', '1']), {dryRun: false, maxTickets: 1, demanda: 'DEMO'});
  const env = ambienteSessao({PATH: 'p', GH_TOKEN: 'x', GITHUB_TOKEN: 'x', DATABASE_URL: 'x', SSH_AUTH_SOCK: 'x', NPM_TOKEN: 'x', VPS_HOST: 'x', CLAUDECODE: '1', ANTHROPIC_API_KEY: 'k', HOME: 'h'});
  assert.deepEqual(Object.keys(env).sort(), ['ANTHROPIC_API_KEY', 'HOME', 'PATH']);
});

// ---------------------------------------------------------------- P

test('P — dois tickets seguidos: sessão nova por ticket, id do controlador no journal, resultado do estado', async (t) => {
  const {raiz} = repo(t);
  const spawnFn = sessaoFalsa([implementar(), implementar()]);
  const r = await rodar(raiz, {spawnFn});
  assert.equal(r.acao, 'FIM_BLOCO');
  assert.equal(spawnFn.chamadas.length, 2);
  const ids = spawnFn.chamadas.map((c) => c.args[c.args.indexOf('--session-id') + 1]);
  assert.equal(new Set(ids).size, 2);
  assert.deepEqual(r.sessoesIds, ids);
  assert.deepEqual(spawnFn.chamadas.map((c) => c.args.at(-1)), ['/implementar 01-plural', '/implementar 02-acento']);
  for (const c of spawnFn.chamadas) {
    assert.equal(c.opcoes.shell, false);
    assert.equal(c.opcoes.cwd, raiz);
    assert.equal(c.cli, 'C:/fake/claude.exe');
  }
  const {journal} = lerJournal(join(raiz, '.esteira-local', 'orquestrador'));
  assert.deepEqual(journal.sessoes.map((s) => [s.sessaoId, s.ticket]), [[ids[0], '01-plural'], [ids[1], '02-acento']]);
  assert.equal(existsSync(join(raiz, '.esteira-local', 'orquestrador', 'lock')), false);
});

test('P — texto da sessão é ignorado: estado com QG-1 FAIL volta ao desenvolvimento em sessão nova', async (t) => {
  const {raiz} = repo(t, {tickets: {'01-plural': ticket('01')}});
  // 1ª sessão não corrige (QG-1 FAIL apesar do texto "COMPLETED"); 2ª corrige.
  const spawnFn = sessaoFalsa([implementar({corrigir: false}), implementar()]);
  const r = await rodar(raiz, {spawnFn});
  assert.equal(r.acao, 'FIM_BLOCO');
  assert.equal(spawnFn.chamadas.length, 2);
  assert.equal(r.sessoes, 2);
  const ids = spawnFn.chamadas.map((c) => c.args[c.args.indexOf('--session-id') + 1]);
  assert.notEqual(ids[0], ids[1]);
});

test('P — sessão que sai com erro ou não registra o ticket para sem avanço', async (t) => {
  const {raiz} = repo(t);
  let r = await rodar(raiz, {spawnFn: sessaoFalsa([])});
  assert.deepEqual([r.acao, r.motivo], ['PARAR', 'SESSAO_SAIDA_NAO_ZERO']);
  const outro = repo(t);
  r = await rodar(outro.raiz, {spawnFn: sessaoFalsa([async () => {}])});
  assert.equal(r.motivo, 'TICKET_NAO_REGISTRADO');
});

// ---------------------------------------------------------------- Q

test('Q — verificador ausente, de outro fingerprint ou evidência adulterada: nenhum sucesso presumido', async (t) => {
  for (const [passo, motivo] of [
    [implementar({verificador: null}), 'VERIFICADOR_AUSENTE'],
    [implementar({mesmoFingerprint: false}), 'VERIFICADOR_AUSENTE'],
    [async (raiz, args) => { await implementar()(raiz, args); writeFileSync(join(raiz, 'texto.txt'), 'mudou depois do QG\n'); }, 'FINGERPRINT_DIVERGENTE'],
    [async (raiz, args) => { await implementar()(raiz, args); const e = lerEstado(raiz); e.demanda.verificacao.qg1.evidencia = 'docs/esteira/evidencias/nao-existe.json'; gravarEstado(raiz, e); }, 'EVIDENCIA_AUSENTE'],
    [async (raiz, args) => { await implementar()(raiz, args); const e = lerEstado(raiz); const p = join(raiz, e.demanda.verificacao.qg1.evidencia); const ev = JSON.parse(readFileSync(p, 'utf8')); ev.status = 'FAIL'; writeFileSync(p, JSON.stringify(ev)); }, 'EVIDENCIA_DIVERGENTE'],
  ]) {
    const {raiz} = repo(t, {tickets: {'01-plural': ticket('01')}});
    const r = await rodar(raiz, {spawnFn: sessaoFalsa([passo])});
    assert.deepEqual([r.acao, r.motivo], ['PARAR', motivo], motivo);
    assert.equal(lerJournal(join(raiz, '.esteira-local', 'orquestrador')).journal.posicao, 0);
  }
});

test('Q — plano: só READY com Faixa delegada válida e dependências concluídas, sem pular a fila', async (t) => {
  const casos = [
    [{'01-a': ticket('01', {status: 'COMPLETED'}), '02-b': ticket('02', {deps: '01'}), '03-c': ticket('03', {deps: '02'})}, ['02-b', '03-c'], []],
    [{'01-a': ticket('01', {faixa: false}), '02-b': ticket('02')}, [], ['SEM_FAIXA_DELEGADA']],
    [{'01-a': ticket('01', {status: 'IN_PROGRESS'}), '02-b': ticket('02', {deps: '01'})}, [], ['DEPENDENCIA_NAO_CONCLUIDA']],
    [{'01-a': ticket('01', {deps: 'quando der'})}, [], ['DEPENDENCIA_NAO_RECONHECIDA']],
  ];
  for (const [tickets, plano, motivos] of casos) {
    const {raiz} = repo(t, {tickets});
    const r = await executar({raiz, demanda: 'DEMO', dryRun: true, maxTickets: 3, localizar: () => null});
    assert.deepEqual(r.plano, plano);
    assert.deepEqual(r.ignorados.map((i) => i.motivo), motivos);
  }
  const {raiz} = repo(t, {tickets: {'01-a': ticket('01', {faixa: false})}});
  const r = await rodar(raiz, {spawnFn: sessaoFalsa([])});
  assert.equal(r.motivo, 'SEM_TICKET_ELEGIVEL');
});
