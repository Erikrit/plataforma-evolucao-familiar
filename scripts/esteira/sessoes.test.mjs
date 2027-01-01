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
import {lerPermissoesSessao} from './permissoes-sessao.mjs';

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
    permissoesSessao: ['Read', 'Grep', 'Glob', 'Bash(npm run esteira:qg:*)', 'Bash(git status:*)'], perfis: {qg1: [{nome: 'texto', cmd: 'node -e "process.exit(require(\'fs\').readFileSync(\'texto.txt\',\'utf8\').includes(\'1 itens\')?1:0)"'}]}, criticos: []};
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
const ticketDoArgs = (args) => /^\/implementar (\S+)/.exec(args.at(-1))[1];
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

test('O — permissões da sessão: lista fixa mais os comandos das checagens qg1 do config, sem repetição nem comando composto', () => {
  const id = '12345678-1234-4123-8123-123456789abc';
  const real = JSON.parse(readFileSync(new URL('../../esteira.config.json', import.meta.url), 'utf8'));
  const a = argumentosSessao({sessaoId: id, ticket: '01', permissoes: lerPermissoesSessao(real)});
  const lista = a.slice(a.indexOf('--allowedTools') + 1, a.indexOf('--setting-sources'));
  // Comandos do adaptador real (checagens qg1 e lista fixa), citados sem o nome do workspace.
  for (const trecho of ['npm run test:regua-niveis -w ', 'npm run test:regua -w ', 'npm run regua:niveis -w ']) assert.ok(lista.some((p) => p.startsWith(`Bash(${trecho}`)), trecho);
  for (const p of ['Bash(npm run lint:*)', 'Bash(npm run test:afetados:*)']) assert.ok(lista.includes(p), p);
  for (const c of real.criticos.filter((i) => i.perfis.includes('qg1'))) assert.ok(lista.includes(`Bash(${c.cmd}:*)`), c.nome);
  assert.equal(new Set(lista).size, lista.length, 'sem duplicatas (lint, typecheck e test:afetados vêm da lista fixa e do qg1)');
  // Checagem só de qg2/qg3 não entra.
  for (const c of real.smokesPorArea.filter((i) => !i.perfis.includes('qg1'))) assert.ok(!lista.includes(`Bash(${c.cmd}:*)`), c.nome);
  const config = {permissoesSessao: ['Read', 'Bash(git status:*)'],
    perfis: {qg1: [{nome: 'composto', cmd: 'npm run lint && rm -rf x'}, {nome: 'pasta', cmd: 'cd apps && npm test'}, {nome: 'generico', cmd: 'npm'}, {nome: 'ok', cmd: 'npm run lint'}]},
    criticos: [{nome: 'pipe', cmd: 'npm run x | tee y', perfis: ['qg1']}], smokesPorArea: [{nome: 'so-qg2', cmd: 'npm run outro:z', perfis: ['qg2']}]};
  assert.deepEqual(lerPermissoesSessao(config), ['Read', 'Bash(git status:*)', 'Bash(npm run lint:*)']);
  // Recusas da lista fixa continuam: genérico e composto falham fechado.
  for (const fixa of [['Bash'], ['Bash(npm:*)'], ['Bash(npm run lint && rm:*)']]) assert.equal(lerPermissoesSessao({...config, permissoesSessao: fixa}), null, JSON.stringify(fixa));
});

test('O — argumentos fixos, sem shell nem bypass; ticket e --max-tickets validados', () => {
  const id = '12345678-1234-4123-8123-123456789abc';
  const permissoes = ['Read', 'Bash(npm run esteira:qg:*)', 'Bash(git status:*)'];
  const a = argumentosSessao({sessaoId: id, ticket: '01-plural', permissoes});
  assert.deepEqual(a, ['-p', '--session-id', id, '--output-format', 'json', '--permission-mode', 'acceptEdits', '--permission-prompts', 'none',
    '--allowedTools', 'Read', 'Bash(npm run esteira:qg:*)', 'Bash(git status:*)', '--setting-sources', 'project,local', '/implementar 01-plural --orquestrado']);
  assert.ok(!a.some((x) => /dangerously|bypass|skip-permissions|--resume|--continue/.test(x)));
  for (const ruim of ['01; rm -rf /', '01 && x', '$(x)', '../01', '']) assert.throws(() => argumentosSessao({sessaoId: id, ticket: ruim, permissoes}));
  assert.throws(() => argumentosSessao({sessaoId: 'x', ticket: '01', permissoes}));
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
  assert.deepEqual(spawnFn.chamadas.map((c) => c.args.at(-1)), ['/implementar 01-plural --orquestrado', '/implementar 02-acento --orquestrado']);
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
    [{'01-a': ticket('01', {faixa: false}), '02-b': ticket('02')}, [], ['SEM_FAIXA_DELEGADA', 'FILA_INTERROMPIDA']],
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

// ---------------------------------------------------------------- elegibilidade na forma real da develop

const FAIXA_REAL = '**Faixa delegada:**\n- Desenvolvimento decide: nomes e estrutura internos do código; organização dos testes\n- Especialistas: progressão entre fases e níveis → especialista-jogos\n- Presidente: aceite no aparelho\n';
/** Ticket com o cabeçalho como está na develop (status com complemento, "nenhum." com ponto, ordem variável). */
const real = (titulo, {status, deps, faixa = true, statusAntes = false}) => statusAntes
  ? `# ${titulo}\n\n**Demanda:** PILOTO-01\n**Status:** ${status}\n**Bloqueado por:** ${deps}\n**Risco:** medio\n\n${faixa ? FAIXA_REAL : ''}`
  : `# ${titulo}\n\n**O que entregar:** algo.\n\n**Bloqueado por:** ${deps}\n\n**Status:** ${status}\n\n${faixa ? FAIXA_REAL + '\n' : ''}**Costura:** x.\n`;
const DEVELOP = {
  '01-regua-progressao': real('01', {status: 'COMPLETED — base b54603e; QG-1 PASS sha256:37; verificador PASS.', deps: 'nenhum.', faixa: false}),
  '02-historias-e-pontos': real('02', {status: 'PENDING_HUMAN — base a486514; verificador PASS. Aceite no aparelho pendente.', deps: '01'}),
  '03-trilha-estrelas': real('03', {status: 'PENDING — aguardando dependências internas do PILOTO-01.', deps: '01'}),
  '04-cobrinha': real('04', {status: 'PENDING — aguardando dependências internas do PILOTO-01.', deps: '01'}),
  '05-feira': real('05', {status: 'PENDING — aguardando dependências internas do PILOTO-01.', deps: '01'}),
  '06-ajuda-e-controles': real('06', {status: 'PENDING — aguardando dependências internas do PILOTO-01.', deps: '02, 03, 04, 05'}),
  '07-boas-vindas-publicas': real('07', {status: 'PENDING', deps: 'nenhum.', faixa: false, statusAntes: true}),
};

test('elegibilidade — forma real da develop: 02 PENDING_HUMAN fora; 03, 04 e 05 entram nessa ordem; 06 por dependência; 07 sem faixa', async (t) => {
  const {raiz} = repo(t, {tickets: DEVELOP});
  const r = await executar({raiz, demanda: 'DEMO', dryRun: true, maxTickets: 3, localizar: () => null});
  assert.equal(r.acao, 'DRY_RUN');
  assert.deepEqual(r.plano, ['03-trilha-estrelas', '04-cobrinha', '05-feira']);
  assert.deepEqual(r.examinados.map((e) => [e.ticket, e.decisao, e.motivo]), [
    ['01-regua-progressao', 'FORA', 'STATUS_NAO_ELEGIVEL'],
    ['02-historias-e-pontos', 'FORA', 'STATUS_NAO_ELEGIVEL'],
    ['03-trilha-estrelas', 'ENTRA', 'ELEGIVEL'],
    ['04-cobrinha', 'ENTRA', 'ELEGIVEL'],
    ['05-feira', 'ENTRA', 'ELEGIVEL'],
    ['06-ajuda-e-controles', 'FORA', 'DEPENDENCIA_NAO_CONCLUIDA'],
    ['07-boas-vindas-publicas', 'FORA', 'SEM_FAIXA_DELEGADA'],
  ]);
  assert.deepEqual(r.examinados.map((e) => e.status), ['COMPLETED', 'PENDING_HUMAN', 'PENDING', 'PENDING', 'PENDING', 'PENDING', 'PENDING']);
  assert.deepEqual(r.examinados[5].pendentes, ['02:PENDING_HUMAN']);
  assert.equal(r.explicacao, undefined);
  assert.equal(r.efeitos, 'nenhum');
});

test('elegibilidade — status fora do plano, "nenhum" com e sem ponto, READY e PENDING candidatos', async (t) => {
  const tickets = {
    '01-a': real('01', {status: 'BLOCKED — ambiente', deps: 'nenhum'}),
    '02-b': real('02', {status: 'NEEDS_DECISION', deps: 'nenhum.'}),
    '03-c': real('03', {status: 'IN_VALIDATION', deps: 'nenhum'}),
    '04-d': real('04', {status: 'COMPLETED', deps: 'nenhum.'}),
    '05-e': real('05', {status: 'PENDING_HUMAN', deps: 'nenhum.'}),
    '06-f': real('06', {status: 'READY', deps: 'nenhum'}),
    '07-g': real('07', {status: 'PENDING', deps: 'nenhum.', statusAntes: true}),
    '08-h': real('08', {status: 'PENDING', deps: '04, 06.'}),
  };
  const {raiz} = repo(t, {tickets});
  const r = await executar({raiz, demanda: 'DEMO', dryRun: true, maxTickets: 3, localizar: () => null});
  assert.deepEqual(r.plano, ['06-f', '07-g', '08-h']);
  assert.deepEqual(r.examinados.slice(0, 5).map((e) => e.motivo), Array(5).fill('STATUS_NAO_ELEGIVEL'));
  assert.deepEqual(r.ignorados, []);
  // Teto: o candidato elegível além do teto sai com o motivo, sem entrar.
  const r1 = await executar({raiz, demanda: 'DEMO', dryRun: true, maxTickets: 1, localizar: () => null});
  assert.deepEqual(r1.plano, ['06-f']);
  assert.deepEqual(r1.examinados.slice(6).map((e) => e.motivo), ['TETO_DE_TICKETS', 'TETO_DE_TICKETS']);
});

test('elegibilidade — plano vazio explicado no dry-run e na execução real', async (t) => {
  const {raiz} = repo(t, {tickets: {'01-a': DEVELOP['01-regua-progressao'], '02-b': DEVELOP['02-historias-e-pontos'], '06-c': DEVELOP['06-ajuda-e-controles'], '07-d': DEVELOP['07-boas-vindas-publicas']}});
  const r = await executar({raiz, demanda: 'DEMO', dryRun: true, maxTickets: 3, localizar: () => null});
  assert.deepEqual(r.plano, []);
  assert.match(r.explicacao, /^Plano vazio: nenhum ticket PENDING ou READY elegível\. Candidatos fora: 06-c \(DEPENDENCIA_NAO_CONCLUIDA\); 07-d \(SEM_FAIXA_DELEGADA\)\. Fora por status — COMPLETED: 1, PENDING_HUMAN: 1\.$/);
  const real2 = await rodar(raiz, {spawnFn: sessaoFalsa([])});
  assert.equal(real2.motivo, 'SEM_TICKET_ELEGIVEL');
  assert.equal(real2.explicacao, r.explicacao);
  const vazio = repo(t, {tickets: {'01-a': DEVELOP['01-regua-progressao']}});
  const r2 = await executar({raiz: vazio.raiz, demanda: 'DEMO', dryRun: true, maxTickets: 3, localizar: () => null});
  assert.equal(r2.explicacao, 'Plano vazio: nenhum ticket PENDING ou READY na pasta (fora por status — COMPLETED: 1).');
});

test('lerArgs: --recuperar-sessao só sozinho (sessão interrompida, NAO_EXECUTADO)', () => {
  assert.deepEqual(lerArgs(['DEMO', '--recuperar-sessao', 'id-1', '--justificativa', 'Ctrl+C no piloto']),
    {dryRun: false, maxTickets: 3, demanda: 'DEMO', recuperarSessao: 'id-1', justificativa: 'Ctrl+C no piloto'});
  assert.throws(() => lerArgs(['DEMO', '--recuperar-sessao', 'id-1', '--publicar']), /não combina/);
  assert.throws(() => lerArgs(['DEMO', '--recuperar-sessao', 'id-1', '--recuperar-publicacao', 'id-1']), /não combina/);
});
