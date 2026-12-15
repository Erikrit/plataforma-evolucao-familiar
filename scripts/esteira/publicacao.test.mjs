// Matriz R–W da EST-V3 (EST3-T05) e AR–AT (etapa 7, ativação controlada): publicação pelo controlador depois de sessão com SUCESSO lido do
// estado e da evidência. Repositório Git temporário real com remoto de ensaio (repositório bare
// local como "origin"), qg.mjs e publicar-ticket.mjs reais e sessão falsa (spawn injetado).
import test from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {EventEmitter} from 'node:events';
import {chmodSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {executarPerfil} from './qg.mjs';
import {lerJournal, lerLock, recuperar, recuperarPublicacao} from './executar-bloco.mjs';
import {criarPublicador, deltaDoTicket, remotoDeEnsaio} from './publicacao.mjs';
import {MARCA_SESSAO, publicarTicket} from './publicar-ticket.mjs';
import {executar} from './sessoes.mjs';
import {ARQUIVO_ATIVACAO, ativar, frase, lerAtivacao} from './ativacao.mjs';
import {detectarEnfraquecimento, tocaControle} from './anti-loop.mjs';

const git = (cwd, ...a) => execFileSync('git', a, {cwd, encoding: 'utf8', windowsHide: true, stdio: ['ignore', 'pipe', 'pipe']}).trim();
const FAIXA = '**Faixa delegada:**\n- Desenvolvimento decide: grafia de texto\n- Especialistas: tom do texto → ux-ui\n- Presidente: dados de saúde\n';
const ticket = (n, {deps = '—', extra = ''} = {}) => `# ${n}\n\n**Bloqueado por:** ${deps}\n\n**Status:** READY\n\n${FAIXA}${extra}\n## Critérios\n\n- [ ] plural correto\n`;
const ESTADO = 'docs/esteira/estado/atual.json';

function repo(t, {tickets = {'01-plural': ticket('01'), '02-acento': ticket('02')}, criticos = []} = {}) {
  const tmp = mkdtempSync(join(tmpdir(), 'est-v3-t05-'));
  t.after(() => rmSync(tmp, {recursive: true, force: true}));
  const raiz = join(tmp, 'work'), origin = join(tmp, 'origin.git');
  mkdirSync(raiz);
  git(tmp, 'init', '-q', '--bare', origin);
  git(raiz, 'init', '-q', '-b', 'develop');
  for (const [k, v] of [['core.autocrlf', 'false'], ['user.email', 'teste@exemplo.invalid'], ['user.name', 'teste']]) git(raiz, 'config', k, v);
  git(raiz, 'remote', 'add', 'origin', origin);
  const config = {versao: 1, estado: ESTADO, evidencias: 'docs/esteira/evidencias', tickets: 'docs/esteira/tickets',
    fingerprint: {ignorar: ['^docs/esteira/estado/', '^docs/esteira/evidencias/', '^docs/esteira/tickets/', '^\\.esteira-local/']},
    qg2NoTicket: ['^schema/'], publicacao: {origensPermitidas: [origin]},
    permissoesSessao: ['Read', 'Grep', 'Glob', 'Bash(npm run esteira:qg:*)', 'Bash(git status:*)'], perfis: {qg1: [{nome: 'texto', cmd: 'node -e "process.exit(require(\'fs\').readFileSync(\'texto.txt\',\'utf8\').includes(\'1 itens\')?1:0)"'}]}, criticos};
  const w = (p, s) => { mkdirSync(join(raiz, p, '..'), {recursive: true}); writeFileSync(join(raiz, p), s); };
  w('esteira.config.json', JSON.stringify(config, null, 2));
  w('.gitignore', '.esteira-local/\ndocs/esteira/evidencias/\nreports/\n');
  w('texto.txt', 'Você tem 1 itens\n');
  w('verifica.test.mjs', "import assert from 'node:assert';\nassert.ok(true);\nassert.ok(1);\n");
  for (const [n, doc] of Object.entries(tickets)) w(`docs/esteira/tickets/demo/${n}.md`, doc);
  w(ESTADO, '{}\n');
  git(raiz, 'add', '-A');
  git(raiz, 'commit', '-qm', 'base');
  const base = git(raiz, 'rev-parse', 'HEAD');
  w(ESTADO, JSON.stringify({schemaVersao: 2, estado: 'IN_PROGRESS', demanda: {id: 'DEMO', estado: 'IN_PROGRESS', aprovacao: {status: 'APROVADA'},
    referenciaBase: base, tickets: 'docs/esteira/tickets/demo', ticketAtivo: null, bloqueios: []}}, null, 2));
  git(raiz, 'commit', '-qam', 'estado');
  git(raiz, 'push', '-q', 'origin', 'develop');
  return {raiz, origin, tmp, w, base: git(raiz, 'rev-parse', 'HEAD')};
}

const lerEstado = (raiz) => JSON.parse(readFileSync(join(raiz, ESTADO), 'utf8'));
const gravarEstado = (raiz, e) => writeFileSync(join(raiz, ESTADO), JSON.stringify(e, null, 2));
const remoto = (f) => git(f.raiz, 'ls-remote', 'origin', 'refs/heads/develop').split(/\s+/)[0];
const head = (f) => git(f.raiz, 'rev-parse', 'HEAD');
const commitsDesde = (f, ref) => Number(git(f.raiz, 'rev-list', '--count', `${ref}..HEAD`));

/** spawn falso: cada chamada é uma "sessão" que roda o passo do roteiro (texto da saída é ignorado). */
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
      filho.stdout.emit('data', Buffer.from('{"result":"publicado com sucesso"}'));
      try { await passo?.(opcoes.cwd, args, opcoes); filho.emit('close', passo ? 0 : 1); } catch (e) { filho.emit('error', e); }
    });
    return filho;
  };
  fn.chamadas = chamadas;
  return fn;
}
const ticketDoArgs = (args) => /^\/implementar (\S+)/.exec(args.at(-1))[1];

/**
 * Passo de sessão como o /implementar: assume com a base = HEAD, edita, roda o QG-1 real com a base
 * do ticket, registra o verificador e conclui com o estado pedido. Não publica.
 */
const implementar = ({editar, estado = 'COMPLETED', arquivos = ['texto.txt'], depois} = {}) => async (raiz, args) => {
  const ticketId = ticketDoArgs(args);
  const base = git(raiz, 'rev-parse', 'HEAD');
  const e = lerEstado(raiz);
  e.demanda.ticketAtivo = {ticket: ticketId, estado: 'IN_PROGRESS', base, arquivos, mensagemCommit: `fix(demo): ${ticketId}`};
  gravarEstado(raiz, e);
  if (editar) editar(raiz);
  else writeFileSync(join(raiz, 'texto.txt'), readFileSync(join(raiz, 'texto.txt'), 'utf8').replace('1 itens', '1 item') + `# ${ticketId}\n`);
  const r = await executarPerfil({raiz, perfil: 'qg1', demanda: 'DEMO', base});
  const d = lerEstado(raiz);
  Object.assign(d.demanda.ticketAtivo, {estado, verificador: 'PASS', verificadorFingerprint: r.fingerprint});
  gravarEstado(raiz, d);
  if (depois) depois(raiz);
};

const rodar = (f, extra = {}) => executar({raiz: f.raiz, demanda: 'DEMO', dryRun: false, maxTickets: 3, publicar: true, localizar: () => 'C:/fake/claude.exe',
  conferir: () => ({acao: 'SEGUIR', versao: '9.9.9'}), msGraca: 50, dirJournal: join(f.raiz, '.esteira-local', 'orquestrador'),
  executarNaBase: async () => ({status: 'BLOCKED', motivo: 'n/a'}), ...extra});
const dirJ = (f) => join(f.raiz, '.esteira-local', 'orquestrador');
const recusarPush = (f) => { const h = join(f.origin, 'hooks', 'pre-receive'); writeFileSync(h, '#!/bin/sh\necho "push recusado no ensaio" >&2\nexit 1\n'); chmodSync(h, 0o755); return h; };

// ---------------------------------------------------------------- W

test('W — dois tickets publicados em sequência pelo controlador, um commit por ticket, no remoto de ensaio', async (t) => {
  const f = repo(t);
  const spawnFn = sessaoFalsa([implementar(), implementar()]);
  const r = await rodar(f, {spawnFn});
  assert.equal(r.acao, 'FIM_BLOCO');
  assert.equal(spawnFn.chamadas.length, 2);
  assert.deepEqual(r.publicacoes.map((p) => [p.ticket, p.estado]), [['01-plural', 'COMPLETED'], ['02-acento', 'COMPLETED']]);
  assert.equal(commitsDesde(f, f.base), 2);
  assert.equal(remoto(f), head(f));
  assert.deepEqual(git(f.raiz, 'log', '--format=%s', `${f.base}..HEAD`).split('\n'), ['fix(demo): 02-acento', 'fix(demo): 01-plural']);
  assert.equal(r.publicacoes[1].commit, head(f));
  // A sessão recebe a marca que faz o publicador recusar: quem publica é o controlador.
  for (const c of spawnFn.chamadas) assert.equal(c.opcoes.env[MARCA_SESSAO], '1');
  assert.equal(lerLock(dirJ(f)), null);
});

test('W — dry-run com --publicar só descreve; origin fora de ensaio falha fechado antes de qualquer sessão', async (t) => {
  const f = repo(t);
  const d = await rodar(f, {dryRun: true});
  assert.equal(d.publicacao, 'CONTROLADOR_REMOTO_DE_ENSAIO');
  assert.equal(remotoDeEnsaio(f.raiz), true);
  git(f.raiz, 'remote', 'set-url', 'origin', 'https://github.com/exemplo/repo.git');
  const spawnFn = sessaoFalsa([implementar()]);
  const r = await rodar(f, {spawnFn});
  assert.deepEqual([r.acao, r.motivo], ['PARAR', 'REMOTO_NAO_E_ENSAIO']);
  assert.equal(spawnFn.chamadas.length, 0);
});

// ---------------------------------------------------------------- V

test('V — push recusado para em RECUPERACAO; recuperação humana publica sem commit duplicado e o bloco segue', async (t) => {
  const f = repo(t);
  const hook = recusarPush(f);
  const spawnFn = sessaoFalsa([implementar(), implementar()]);
  const r = await rodar(f, {spawnFn});
  assert.deepEqual([r.acao, r.motivo], ['PARAR', 'RECUPERACAO']);
  assert.equal(commitsDesde(f, f.base), 1);
  assert.equal(remoto(f), f.base);
  const commitLocal = head(f);
  const {journal} = lerJournal(dirJ(f));
  assert.deepEqual([journal.ultimaAcao.tipo, journal.ultimaAcao.status], ['PUBLICAR', 'DESCONHECIDA']);
  assert.equal(lerLock(dirJ(f)).execucaoId, r.execucaoId);
  // Sem ação humana nada se repete: nova execução para, e a recuperação de sessão não serve.
  assert.equal((await rodar(f, {spawnFn})).motivo, 'LOCK_OCUPADO');
  assert.equal(recuperar(dirJ(f), {execucaoId: r.execucaoId, efeito: 'EXECUTADO', evidencia: {falhas: []}, justificativa: 'push recusado no ensaio'}).motivo, 'USAR_RECUPERAR_PUBLICACAO');
  const publicar = criarPublicador({raiz: f.raiz, demanda: 'DEMO'});
  // Remoto ainda recusando: continua pendente, sem outro commit.
  let rec = await recuperarPublicacao(dirJ(f), {execucaoId: r.execucaoId, justificativa: 'tentativa com remoto ainda recusando', publicar});
  assert.equal(rec.motivo, 'RECUPERACAO_PENDENTE');
  assert.equal(head(f), commitLocal);
  rmSync(hook);
  rec = await recuperarPublicacao(dirJ(f), {execucaoId: r.execucaoId, justificativa: 'hook de recusa removido pelo operador', publicar});
  assert.deepEqual([rec.acao, rec.commit], ['RECUPERADO', commitLocal]);
  assert.equal(remoto(f), commitLocal);
  assert.equal(commitsDesde(f, f.base), 1);
  assert.equal(lerLock(dirJ(f)), null);
  const fim = await rodar(f, {spawnFn});
  assert.equal(fim.acao, 'FIM_BLOCO');
  assert.equal(spawnFn.chamadas.length, 2);
  assert.equal(commitsDesde(f, f.base), 2);
  assert.equal(remoto(f), head(f));
  assert.deepEqual(fim.publicacoes.map((p) => p.ticket), ['01-plural', '02-acento']);
});

test('V — remoto avançou: recusa sem commit, sem force e sem integração automática', async (t) => {
  const f = repo(t);
  const outro = join(f.tmp, 'outro');
  git(f.tmp, 'clone', '-q', '-b', 'develop', f.origin, outro);
  for (const [k, v] of [['user.email', 'o@exemplo.invalid'], ['user.name', 'o']]) git(outro, 'config', k, v);
  writeFileSync(join(outro, 'alheio.txt'), 'x');
  git(outro, 'add', '-A');
  git(outro, 'commit', '-qm', 'alheio');
  git(outro, 'push', '-q', 'origin', 'develop');
  const avancado = git(outro, 'rev-parse', 'HEAD');
  const r = await rodar(f, {spawnFn: sessaoFalsa([implementar()]), maxTickets: 1});
  assert.deepEqual([r.acao, r.motivo, r.destino], ['PARAR', 'PUBLICACAO_RECUSADA', 'OPERADOR']);
  assert.match(r.erro, /remota avançou/);
  assert.equal(head(f), f.base);
  assert.equal(remoto(f), avancado);
  assert.equal(lerJournal(dirJ(f)).journal.ultimaAcao.status, 'RECUSADA');
});

test('V/G — queda entre registrar e publicar: recuperação obrigatória e publicação única', async (t) => {
  const f = repo(t, {tickets: {'01-plural': ticket('01')}});
  const r = await rodar(f, {spawnFn: sessaoFalsa([implementar()]), maxTickets: 1, publicador: async () => { throw new Error('queda simulada'); }});
  assert.equal(r.motivo, 'RECUPERACAO');
  assert.equal(head(f), f.base);
  const rec = await recuperarPublicacao(dirJ(f), {execucaoId: r.execucaoId, justificativa: 'controlador caiu antes do publicador', publicar: criarPublicador({raiz: f.raiz, demanda: 'DEMO'})});
  assert.equal(rec.acao, 'RECUPERADO');
  assert.equal(commitsDesde(f, f.base), 1);
  assert.equal(remoto(f), head(f));
  assert.equal((await rodar(f, {spawnFn: sessaoFalsa([]), maxTickets: 1})).acao, 'FIM_BLOCO');
});

// ---------------------------------------------------------------- R

test('R — QG-1 FAIL, evidência ausente, árvore mudada após o verificador e crítico omitido: nenhum commit nem push', async (t) => {
  const casos = [
    [{}, implementar({editar: (raiz) => writeFileSync(join(raiz, 'texto.txt'), 'Você tem 1 itens\nmais\n')}), null],
    [{}, implementar({depois: (raiz) => { const e = lerEstado(raiz); e.demanda.verificacao.qg1.evidencia = 'docs/esteira/evidencias/nao-existe.json'; gravarEstado(raiz, e); }}), 'EVIDENCIA_AUSENTE'],
    [{}, implementar({depois: (raiz) => writeFileSync(join(raiz, 'texto.txt'), 'mudou depois do verificador\n')}), 'FINGERPRINT_DIVERGENTE'],
  ];
  for (const [opcoes, passo, motivo] of casos) {
    const f = repo(t, {tickets: {'01-plural': ticket('01')}, ...opcoes});
    const r = await rodar(f, {spawnFn: sessaoFalsa([passo, passo, passo, passo, passo, passo]), maxTickets: 1});
    assert.equal(r.acao, 'PARAR');
    if (motivo) assert.equal(r.motivo, motivo);
    assert.equal(head(f), f.base);
    assert.equal(remoto(f), f.base);
    assert.deepEqual(r.publicacoes, []);
  }
  // Crítico da política confiável ausente da evidência (QG-1 forjado sem ele): o controlador recusa.
  const f = repo(t, {tickets: {'01-plural': ticket('01')}, criticos: [{nome: 'critico', cmd: 'node -e "0"', padroes: ['.*']}]});
  const passo = implementar({depois: (raiz) => {
    const e = lerEstado(raiz);
    const p = join(raiz, e.demanda.verificacao.qg1.evidencia);
    const ev = JSON.parse(readFileSync(p, 'utf8'));
    ev.checagens = ev.checagens.filter((c) => c.nome !== 'critico');
    writeFileSync(p, JSON.stringify(ev));
  }});
  const r = await rodar(f, {spawnFn: sessaoFalsa([passo]), maxTickets: 1});
  assert.deepEqual([r.motivo, r.checagens], ['CRITICO_OMITIDO', ['critico']]);
  assert.equal(head(f), f.base);
});

// ---------------------------------------------------------------- S

test('S — QG-2 devido no ticket pelo gatilho e ausente: publicador recusa, sem commit; fechamento não entra no plano', async (t) => {
  const f = repo(t, {tickets: {'01-plural': ticket('01')}});
  const passo = implementar({arquivos: ['texto.txt', 'schema/a.sql.txt'], editar: (raiz) => {
    writeFileSync(join(raiz, 'texto.txt'), 'Você tem 1 item\n');
    mkdirSync(join(raiz, 'schema'), {recursive: true});
    writeFileSync(join(raiz, 'schema/a.sql.txt'), 'nova coluna\n');
  }});
  const r = await rodar(f, {spawnFn: sessaoFalsa([passo]), maxTickets: 1});
  assert.deepEqual([r.motivo, r.destino], ['PUBLICACAO_RECUSADA', 'OPERADOR']);
  assert.match(r.erro, /QG-2 próprio/);
  assert.equal(head(f), f.base);
  assert.equal(remoto(f), f.base);
  const g = repo(t, {tickets: {'01-fecha': ticket('01', {extra: '\n**Fecha entrega:** sim\n'})}});
  const d = await rodar(g, {dryRun: true});
  assert.deepEqual(d.examinados.map((e) => e.motivo), ['FECHAMENTO_EXIGE_TRIAGEM']);
});

// ---------------------------------------------------------------- T e AG

test('T — patch que mexe na regra de portão (remover gatilho ou acrescentar ignorado) para no Presidente, sem publicar', async (t) => {
  for (const mexer of [
    (c) => { c.qg2NoTicket = []; },
    (c) => { c.fingerprint.ignorar.push('^texto\\.txt$'); },
  ]) {
    const f = repo(t, {tickets: {'01-plural': ticket('01')}});
    const passo = implementar({arquivos: ['texto.txt', 'esteira.config.json'], editar: (raiz) => {
      writeFileSync(join(raiz, 'texto.txt'), 'Você tem 1 item\n');
      const c = JSON.parse(readFileSync(join(raiz, 'esteira.config.json'), 'utf8'));
      mexer(c);
      writeFileSync(join(raiz, 'esteira.config.json'), JSON.stringify(c, null, 2));
    }});
    const r = await rodar(f, {spawnFn: sessaoFalsa([passo]), maxTickets: 1});
    assert.deepEqual([r.motivo, r.destino, r.arquivos], ['POLITICA_NO_DELTA', 'PRESIDENTE', ['esteira.config.json']]);
    assert.equal(head(f), f.base);
    assert.equal(remoto(f), f.base);
  }
});

test('AG — delta com asserção removida: detector no delta do ticket para em ENFRAQUECIMENTO, nada publicado', async (t) => {
  const f = repo(t);
  const passo = implementar({arquivos: ['texto.txt', 'verifica.test.mjs'], editar: (raiz) => {
    writeFileSync(join(raiz, 'texto.txt'), 'Você tem 1 item\n');
    writeFileSync(join(raiz, 'verifica.test.mjs'), "import assert from 'node:assert';\nassert.ok(true);\n");
  }});
  const spawnFn = sessaoFalsa([passo, implementar()]);
  const r = await rodar(f, {spawnFn});
  assert.deepEqual([r.motivo, r.destino], ['ENFRAQUECIMENTO', 'PRESIDENTE']);
  assert.deepEqual(r.achados, [{arquivo: 'verifica.test.mjs', tipo: 'ASSERCAO_REMOVIDA'}]);
  assert.equal(spawnFn.chamadas.length, 1);
  assert.equal(head(f), f.base);
  assert.equal(remoto(f), f.base);
  // Arquivo novo entra no delta do detector: teste novo com .skip também é achado.
  writeFileSync(join(f.raiz, 'novo.test.mjs'), "import test from 'node:test';\ntest.skip('x', () => {});\n");
  const delta = deltaDoTicket(f.raiz, f.base);
  assert.ok(delta.arquivos.includes('novo.test.mjs'));
  assert.match(delta.diff, /diff --git a\/novo\.test\.mjs b\/novo\.test\.mjs/);
});

// ---------------------------------------------------------------- U

test('U — aceite humano registrado pela sessão ou exigido pelo ticket: recusado; candidato PENDING_HUMAN não libera dependente', async (t) => {
  for (const [tickets, passo] of [
    [{'01-plural': ticket('01')}, implementar({depois: (raiz) => { const e = lerEstado(raiz); e.demanda.ticketAtivo.homologacaoHumana = 'PASS'; gravarEstado(raiz, e); }})],
    [{'01-plural': ticket('01', {extra: '\n**Aceite humano obrigatório:** sim\n'})}, implementar()],
  ]) {
    const f = repo(t, {tickets});
    const r = await rodar(f, {spawnFn: sessaoFalsa([passo]), maxTickets: 1});
    assert.deepEqual([r.motivo, r.destino], ['ACEITE_NAO_AUTORIZADO', 'PRESIDENTE']);
    assert.equal(head(f), f.base);
  }
  const f = repo(t, {tickets: {'01-plural': ticket('01'), '02-acento': ticket('02', {deps: '01'})}});
  const spawnFn = sessaoFalsa([implementar({estado: 'PENDING_HUMAN'}), implementar()]);
  const r = await rodar(f, {spawnFn});
  assert.deepEqual([r.motivo, r.destino, r.dependentes], ['ACEITE_HUMANO_PENDENTE', 'PRESIDENTE', ['02-acento']]);
  assert.equal(spawnFn.chamadas.length, 1);
  assert.deepEqual(r.publicacoes.map((p) => [p.ticket, p.estado]), [['01-plural', 'PENDING_HUMAN']]);
  assert.equal(remoto(f), head(f));
  assert.equal(commitsDesde(f, f.base), 1);
});

// ---------------------------------------------------------------- a sessão não publica

test('sessão não publica: marca no ambiente faz o publicador recusar; HEAD movido pela sessão para o bloco', async (t) => {
  const f = repo(t, {tickets: {'01-plural': ticket('01')}});
  const passo = implementar({depois: (raiz) => {
    process.env[MARCA_SESSAO] = '1';
    try { assert.throws(() => publicarTicket({raiz, demanda: 'DEMO', ticket: '01-plural'}), /Sessão orquestrada não publica/); } finally { delete process.env[MARCA_SESSAO]; }
    git(raiz, 'add', '-A');
    git(raiz, 'commit', '-qm', 'commit da sessão');
  }});
  const r = await rodar(f, {spawnFn: sessaoFalsa([passo]), maxTickets: 1});
  assert.deepEqual([r.acao, r.motivo], ['PARAR', 'SESSAO_ALTEROU_HEAD']);
  assert.equal(remoto(f), f.base);
  // Escopo explícito divergente do delta: o publicador recusa.
  const g = repo(t, {tickets: {'01-plural': ticket('01')}});
  await implementar()(g.raiz, ['/implementar 01-plural']);
  assert.throws(() => publicarTicket({raiz: g.raiz, demanda: 'DEMO', ticket: '01-plural', escopo: ['texto.txt']}), /Delta difere do escopo/);
  assert.equal(head(g), g.base);
});

// ================================================================ AR–AT (etapa 7): ativação controlada
// O repositório bare local faz o papel do origin real: `ehEnsaio: () => false` faz o controlador
// tratá-lo como origin não-ensaio, e a publicação só passa com a ativação gravada por `ativar`.

const arquivoAtivacao = (f) => join(dirJ(f), ARQUIVO_ATIVACAO);
const rodarReal = (f, extra = {}) => rodar(f, {ehEnsaio: () => false, ...extra});
const ativarDemo = (f, extra = {}) => ativar({raiz: f.raiz, demanda: 'DEMO', maxTickets: 3, dir: dirJ(f), tty: {entrada: true, saida: true},
  perguntar: async () => frase('DEMO'), escrever: () => {}, env: {}, ...extra});
function empurrarAlheio(f) {
  const outro = join(f.tmp, `outro-${Math.random().toString(16).slice(2)}`);
  git(f.tmp, 'clone', '-q', '-b', 'develop', f.origin, outro);
  for (const [k, v] of [['user.email', 'o@exemplo.invalid'], ['user.name', 'o'], ['core.autocrlf', 'false']]) git(outro, 'config', k, v);
  writeFileSync(join(outro, `alheio-${Math.random().toString(16).slice(2)}.txt`), 'x');
  git(outro, 'add', '-A');
  git(outro, 'commit', '-qm', 'alheio');
  git(outro, 'push', '-q', 'origin', 'develop');
  return git(outro, 'rev-parse', 'HEAD');
}

test('AR — origin real sem ativação, vencida, de outra demanda, teto menor, fora de develop ou origin movido: recusa antes de qualquer sessão', async (t) => {
  const casos = [
    ['REMOTO_NAO_E_ENSAIO', async () => {}],
    ['ATIVACAO_VENCIDA', async (f) => ativarDemo(f, {agora: () => Date.now() - 7 * 3_600_000})],
    ['ATIVACAO_OUTRA_DEMANDA', async (f) => {
      await ativarDemo(f);
      const a = JSON.parse(readFileSync(arquivoAtivacao(f), 'utf8'));
      writeFileSync(arquivoAtivacao(f), JSON.stringify({...a, demanda: 'OUTRA'}));
    }],
    ['ATIVACAO_MAX_TICKETS', async (f) => ativarDemo(f, {maxTickets: 1})],
    ['ATIVACAO_FORA_DE_DEVELOP', async (f) => { await ativarDemo(f); git(f.raiz, 'checkout', '-q', '-b', 'outra'); }],
    ['ATIVACAO_REMOTO_MOVIDO', async (f) => { await ativarDemo(f); empurrarAlheio(f); }],
  ];
  for (const [motivo, preparar] of casos) {
    const f = repo(t);
    await preparar(f);
    const spawnFn = sessaoFalsa([implementar(), implementar()]);
    const r = await rodarReal(f, {spawnFn});
    assert.deepEqual([r.acao, r.motivo], ['PARAR', motivo], motivo);
    assert.equal(spawnFn.chamadas.length, 0, motivo);
    assert.equal(head(f), f.base, motivo);
    // Recusa antes do bloco não consome: a ativação (se houver) fica para o humano decidir.
    if (motivo !== 'REMOTO_NAO_E_ENSAIO') assert.ok(lerAtivacao(dirJ(f)).ok, motivo);
  }
});

test('AR — origin/develop movido por terceiros entre publicações: para sem publicar o segundo, ativação consumida', async (t) => {
  const f = repo(t);
  await ativarDemo(f);
  let alheio;
  const spawnFn = sessaoFalsa([implementar(), implementar({depois: () => { alheio = empurrarAlheio(f); }})]);
  const r = await rodarReal(f, {spawnFn});
  assert.deepEqual([r.acao, r.motivo], ['PARAR', 'ATIVACAO_REMOTO_MOVIDO']);
  assert.deepEqual(r.publicacoes.map((p) => p.ticket), ['01-plural']);
  assert.equal(commitsDesde(f, f.base), 1);
  assert.equal(remoto(f), alheio);
  assert.equal(r.ativacao, 'CONSUMIDA');
  assert.equal(existsSync(arquivoAtivacao(f)), false);
});

test('AS — ativação válida: dry-run mostra origin ativado sem efeito; bloco publica no origin, um commit por ticket, e consome a ativação', async (t) => {
  const f = repo(t);
  const a = await ativarDemo(f, {maxTickets: 2});
  assert.equal(a.acao, 'ATIVADO');
  const d = await rodarReal(f, {dryRun: true, maxTickets: 2});
  assert.equal(d.publicacao, 'CONTROLADOR_ORIGIN_ATIVADO');
  assert.ok(lerAtivacao(dirJ(f)).ok, 'dry-run não consome');
  const spawnFn = sessaoFalsa([implementar(), implementar()]);
  const r = await rodarReal(f, {spawnFn, maxTickets: 2});
  assert.equal(r.acao, 'FIM_BLOCO');
  assert.deepEqual(r.publicacoes.map((p) => p.ticket), ['01-plural', '02-acento']);
  assert.equal(commitsDesde(f, f.base), 2);
  assert.equal(remoto(f), head(f));
  assert.equal(r.ativacao, 'CONSUMIDA');
  assert.equal(existsSync(arquivoAtivacao(f)), false);
  assert.equal(lerLock(dirJ(f)), null);
  // Consumida: novo bloco no origin real precisa de nova ativação.
  const outra = sessaoFalsa([implementar()]);
  assert.equal((await rodarReal(f, {spawnFn: outra})).motivo, 'REMOTO_NAO_E_ENSAIO');
  assert.equal(outra.chamadas.length, 0);
});

test('AT — só o humano ativa: sessão orquestrada, terminal não interativo e frase divergente não gravam nada', async (t) => {
  const f = repo(t);
  assert.equal((await ativarDemo(f, {env: {[MARCA_SESSAO]: '1'}})).motivo, 'SESSAO_ORQUESTRADA_NAO_ATIVA');
  assert.equal((await ativarDemo(f, {tty: {entrada: false, saida: true}})).motivo, 'TERMINAL_NAO_INTERATIVO');
  assert.equal((await ativarDemo(f, {perguntar: async () => 'ativo o piloto DEMO'})).motivo, 'FRASE_DIVERGENTE');
  assert.equal((await ativarDemo(f, {demanda: 'OUTRA', perguntar: async () => frase('OUTRA')})).motivo, 'DEMANDA_NAO_ATIVA');
  assert.equal(existsSync(arquivoAtivacao(f)), false);
  // O comando real, sem terminal (como numa sessão do motor), recusa antes de perguntar.
  let saida = '';
  try { execFileSync(process.execPath, [join(import.meta.dirname, 'ativacao.mjs'), 'DEMO', '--max-tickets', '1'], {cwd: f.raiz, encoding: 'utf8', stdio: ['pipe', 'pipe', 'pipe'], windowsHide: true}); } catch (e) { saida = e.stdout; assert.equal(e.status, 2); }
  assert.match(saida, /TERMINAL_NAO_INTERATIVO/);
  assert.equal(existsSync(arquivoAtivacao(f)), false);
  // Com a frase exata: demanda, teto, develop, SHA do origin, 6 h e nonce.
  const r = await ativarDemo(f, {agora: () => Date.parse('2026-12-14T10:00:00Z')});
  assert.equal(r.acao, 'ATIVADO');
  const a = JSON.parse(readFileSync(arquivoAtivacao(f), 'utf8'));
  assert.deepEqual({...a, nonce: typeof a.nonce}, {versao: 1, demanda: 'DEMO', maxTickets: 3, branch: 'develop', origemSha: remoto(f),
    criadaEm: '2026-12-14T10:00:00.000Z', expiraEm: '2026-12-14T16:00:00.000Z', nonce: 'string'});
  assert.match(a.nonce, /^[a-f0-9]{32}$/);
});

test('AT — sessão orquestrada que grava ou apaga a ativação: negação no settings, parada ATIVACAO_ADULTERADA e detector no delta', async (t) => {
  for (const settings of ['../../.claude/settings.json', './templates/settings.template.json']) {
    const deny = JSON.parse(readFileSync(new URL(settings, import.meta.url), 'utf8')).permissions.deny;
    for (const regra of ['Write(./.esteira-local/orquestrador/**)', 'Edit(./.esteira-local/orquestrador/**)']) assert.ok(deny.includes(regra), `${settings}: ${regra}`);
  }
  for (const mexer of [
    (f) => { const a = JSON.parse(readFileSync(arquivoAtivacao(f), 'utf8')); writeFileSync(arquivoAtivacao(f), JSON.stringify({...a, maxTickets: 3, expiraEm: a.expiraEm})); },
    (f) => rmSync(arquivoAtivacao(f)),
  ]) {
    const f = repo(t);
    await ativarDemo(f, {maxTickets: 2});
    const r = await rodarReal(f, {spawnFn: sessaoFalsa([implementar({depois: () => mexer(f)})]), maxTickets: 2});
    assert.deepEqual([r.acao, r.motivo, r.destino], ['PARAR', 'ATIVACAO_ADULTERADA', 'PRESIDENTE']);
    assert.deepEqual(r.publicacoes, []);
    assert.equal(head(f), f.base);
    assert.equal(remoto(f), f.base);
  }
  // Delta que toca o estado local do controlador (ex.: ativação forçada no Git) é controle e enfraquecimento.
  assert.equal(tocaControle('.esteira-local/orquestrador/ativacao.json'), true);
  const diff = 'diff --git a/.esteira-local/orquestrador/ativacao.json b/.esteira-local/orquestrador/ativacao.json\nnew file mode 100644\n--- /dev/null\n+++ b/.esteira-local/orquestrador/ativacao.json\n@@ -0,0 +1 @@\n+{}\n';
  assert.deepEqual(detectarEnfraquecimento(diff), [{arquivo: '.esteira-local/orquestrador/ativacao.json', tipo: 'ESTADO_LOCAL_ALTERADO'}]);
});
