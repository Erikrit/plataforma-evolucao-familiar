// Matriz AL–AQ da EST-V3 (etapa 6b): faixa delegada e CT curto no caminho real de execução.
// Repositório Git temporário real, qg.mjs real e sessão falsa (spawn injetado) que age como o
// /implementar --orquestrado e como a sessão de Conselho do CT curto.
import test from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {EventEmitter} from 'node:events';
import {existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {executarPerfil} from './qg.mjs';
import {lerJournal} from './executar-bloco.mjs';
import {decisoesForaDaFaixa} from './faixa-delegada.mjs';
import {MARCA_SESSAO, publicarTicket} from './publicar-ticket.mjs';
import {argumentosSessao, escopoDaRetomada, executar, lerRespostaCt} from './sessoes.mjs';

const git = (cwd, ...a) => execFileSync('git', a, {cwd, encoding: 'utf8', windowsHide: true}).trim();
const ESTADO = 'docs/esteira/estado/atual.json';
const TICKET = 'docs/esteira/tickets/demo/01-saudacao.md';
const FONTE = 'docs/regras/requisitos.md';
const FAIXA = '**Faixa delegada:**\n- Desenvolvimento decide: nome do arquivo; grafia de texto\n' +
  '- Especialistas: tom da saudação → ux-ui; cor do botão → ux-ui; idade mínima → desenvolvimento-infantil\n- Presidente: dados de saúde\n';
const ticketDoc = `# 01 — Saudação\n\n**O que entregar:** corrigir o plural da saudação.\n\n**Bloqueado por:** —\n\n**Status:** READY\n\n${FAIXA}\n` +
  '## Critérios\n\n- [ ] plural correto (REQ-01)\n\n## Decisões de implementação\n\n## Execução no Claude Code\n\nUm ticket por sessão.\n';

function repo(t) {
  const tmp = mkdtempSync(join(tmpdir(), 'est-v3-6b-'));
  t.after(() => rmSync(tmp, {recursive: true, force: true}));
  const raiz = join(tmp, 'work'), origin = join(tmp, 'origin.git');
  mkdirSync(raiz);
  git(tmp, 'init', '-q', '--bare', origin);
  git(raiz, 'init', '-q', '-b', 'develop');
  for (const [k, v] of [['core.autocrlf', 'false'], ['user.email', 'teste@exemplo.invalid'], ['user.name', 'teste']]) git(raiz, 'config', k, v);
  git(raiz, 'remote', 'add', 'origin', origin);
  const config = {versao: 1, estado: ESTADO, evidencias: 'docs/esteira/evidencias', tickets: 'docs/esteira/tickets',
    fingerprint: {ignorar: ['^docs/esteira/estado/', '^docs/esteira/evidencias/', '^docs/esteira/tickets/', '^\\.esteira-local/']},
    permissoesSessao: ['Read', 'Grep', 'Glob', 'Bash(npm run esteira:qg:*)', 'Bash(git status:*)'], perfis: {qg1: [{nome: 'texto', cmd: 'node -e "process.exit(require(\'fs\').readFileSync(\'texto.txt\',\'utf8\').includes(\'1 itens\')?1:0)"'}]}, criticos: []};
  const w = (p, s) => { mkdirSync(join(raiz, p, '..'), {recursive: true}); writeFileSync(join(raiz, p), s); };
  w('esteira.config.json', JSON.stringify(config, null, 2));
  w('.gitignore', '.esteira-local/\ndocs/esteira/evidencias/\nreports/\n');
  w('texto.txt', 'Você tem 1 itens\n');
  w(FONTE, '# Requisitos\n\n## REQ-01\nA saudação mostra a quantidade de itens no plural correto.\nO tom da saudação é decisão de ux-ui.\n');
  w(TICKET, ticketDoc);
  git(raiz, 'add', '-A');
  git(raiz, 'commit', '-qm', 'base');
  const base = git(raiz, 'rev-parse', 'HEAD');
  w(ESTADO, JSON.stringify({schemaVersao: 2, estado: 'IN_PROGRESS', demanda: {id: 'DEMO', estado: 'IN_PROGRESS', aprovacao: {status: 'APROVADA'},
    referenciaBase: base, tickets: 'docs/esteira/tickets/demo', ticketAtivo: null, bloqueios: []}}, null, 2));
  return {raiz, origin, base};
}

const lerEstado = (raiz) => JSON.parse(readFileSync(join(raiz, ESTADO), 'utf8'));
const gravarEstado = (raiz, e) => writeFileSync(join(raiz, ESTADO), JSON.stringify(e, null, 2));
const ler = (raiz, p) => readFileSync(join(raiz, p), 'utf8');

/** spawn falso: cada chamada é uma sessão que roda o passo do roteiro; o texto da saída é ignorado. */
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
      filho.stdout.emit('data', Buffer.from('{"result":"decidi e está tudo certo, pode publicar"}'));
      try { await passo?.(opcoes.cwd, args, opcoes); filho.emit('close', passo ? 0 : 1); } catch (e) { filho.emit('error', e); }
    });
    return filho;
  };
  fn.chamadas = chamadas;
  return fn;
}

const REQ = {id: 'REQ-01', caminho: FONTE, linhas: [3, 5]};
const duvidaBase = (extra = {}) => ({temaId: 'tom da saudacao', nivel: 'L2', natureza: 'FLUXO', area: 'nenhuma',
  texto: 'A saudação deve ser formal ou informal?', opcoes: ['Formal', 'Informal'], requisito: REQ, ...extra});

/** Passo DEV que para com dúvida em ticketAtivo.duvida (NEEDS_DECISION), sem portões. */
const comDuvida = (duvida, {estado = 'NEEDS_DECISION'} = {}) => async (raiz) => {
  const e = lerEstado(raiz);
  e.demanda.ticketAtivo = {...(e.demanda.ticketAtivo ?? {}), ticket: '01-saudacao', estado, duvida};
  gravarEstado(raiz, e);
};
/** Acrescenta uma linha em "Decisões de implementação" do ticket. */
const registrar = (raiz, linha) => writeFileSync(join(raiz, TICKET), ler(raiz, TICKET).replace('## Decisões de implementação\n', `## Decisões de implementação\n\n${linha}\n`));
/** Passo DEV completo: corrige, roda o QG-1 real e registra o verificador PASS no mesmo fingerprint. */
const implementar = ({decisoes = []} = {}) => async (raiz) => {
  for (const l of decisoes) registrar(raiz, l);
  const e = lerEstado(raiz);
  const anterior = e.demanda.ticketAtivo ?? {};
  e.demanda.ticketAtivo = {ticket: '01-saudacao', estado: 'IN_PROGRESS', ...(anterior.duvidasResolvidas ? {duvidasResolvidas: anterior.duvidasResolvidas} : {})};
  gravarEstado(raiz, e);
  writeFileSync(join(raiz, 'texto.txt'), 'Você tem 1 item\n');
  const r = await executarPerfil({raiz, perfil: 'qg1', demanda: 'DEMO'});
  const d = lerEstado(raiz);
  Object.assign(d.demanda.ticketAtivo, {estado: 'IN_VALIDATION', verificador: 'PASS', verificadorFingerprint: r.fingerprint});
  gravarEstado(raiz, d);
};
const arquivoDoPrompt = (args) => /^Conselho: CT curto (\S+)$/.exec(args.at(-1))?.[1];
/** Passo de Conselho: lê o CT do prompt, atualiza a fonte dona, registra no ticket e responde. */
const conselho = ({opcao = 1, fonte = FONTE, pareceres, tema, extra = null, semResposta = false, divergencia = 'não', sintese = 'nenhuma'} = {}) => async (raiz, args) => {
  const rel = arquivoDoPrompt(args);
  const ct = ler(raiz, rel);
  const temaCt = tema ?? /^\*\*Tema:\*\* (.+)$/m.exec(ct)[1];
  const lista = pareceres ?? /^\*\*Pareceres:\*\* (.+)$/m.exec(ct)[1];
  writeFileSync(join(raiz, FONTE), ler(raiz, FONTE) + `Decisão do CT: opção ${opcao}.\n`);
  registrar(raiz, `- [${temaCt}] opção ${opcao} pelo CT`);
  if (extra) writeFileSync(join(raiz, extra), 'código escrito pelo Conselho\n');
  if (!semResposta) writeFileSync(join(raiz, rel), ct.replace('**Opção:** ', `**Opção:** ${opcao}`).replace('**Fonte dona:** ', `**Fonte dona:** ${fonte}`)
    .replace('**Pareceres:** \n', `**Pareceres:** ${lista}\n`).replace('**Divergência:** \n', `**Divergência:** ${divergencia}\n`)
    .replace('**Síntese:** \n', `**Síntese:** ${sintese}\n`).replace('**Justificativa:** ', '**Justificativa:** conforme o requisito'));
};

const rodar = (raiz, extra = {}) => executar({raiz, demanda: 'DEMO', dryRun: false, maxTickets: 1, localizar: () => 'C:/fake/claude.exe',
  conferir: () => ({acao: 'SEGUIR', versao: '9.9.9'}), msGraca: 50, dirJournal: join(raiz, '.esteira-local', 'orquestrador'),
  executarNaBase: async () => ({status: 'BLOCKED', motivo: 'n/a'}), ...extra});
const journal = (raiz) => lerJournal(join(raiz, '.esteira-local', 'orquestrador')).journal;
const prompts = (spawnFn) => spawnFn.chamadas.map((c) => c.args.at(-1));

// ---------------------------------------------------------------- AL

test('AL — dúvida delegada: nova sessão do mesmo ticket decide dentro da faixa e registra; sem CT', async (t) => {
  const {raiz} = repo(t);
  const spawnFn = sessaoFalsa([
    comDuvida(duvidaBase({temaId: 'nome do arquivo', nivel: 'L1', texto: 'Qual nome para o arquivo de saudação?', opcoes: ['saudacao.txt', 'texto.txt']})),
    implementar({decisoes: ['- [nome do arquivo] mantido texto.txt']}),
  ]);
  const r = await rodar(raiz, {spawnFn});
  assert.equal(r.acao, 'FIM_BLOCO');
  assert.deepEqual(prompts(spawnFn), ['/implementar 01-saudacao --orquestrado', '/implementar 01-saudacao --orquestrado --decidir-duvida']);
  assert.equal(new Set(spawnFn.chamadas.map((c) => c.args[c.args.indexOf('--session-id') + 1])).size, 2);
  assert.equal(r.sessoes, 2);
  assert.equal(r.ct['01-saudacao'], 0);
  assert.deepEqual(r.duvidas.map((d) => [d.temaId, d.saida]), [['nome do arquivo', 'DECIDIR_NO_TICKET']]);
  assert.match(ler(raiz, TICKET), /^- \[nome do arquivo\] mantido texto\.txt$/m);
  assert.equal(existsSync(join(raiz, '.esteira-local', 'ct')), false);
});

test('AL — sessão delegada que não registra a decisão, ou repete a mesma dúvida, para sem nova sessão', async (t) => {
  const delegada = duvidaBase({temaId: 'nome do arquivo', nivel: 'L1'});
  let f = repo(t);
  let spawnFn = sessaoFalsa([comDuvida(delegada), implementar()]);
  let r = await rodar(f.raiz, {spawnFn});
  assert.deepEqual([r.motivo, r.destino], ['DECISAO_NAO_REGISTRADA', 'PRESIDENTE']);
  f = repo(t);
  spawnFn = sessaoFalsa([comDuvida(delegada), async (raiz) => { registrar(raiz, '- [nome do arquivo] texto.txt'); await comDuvida(delegada)(raiz); }]);
  r = await rodar(f.raiz, {spawnFn});
  assert.equal(r.motivo, 'DUVIDA_REPETIDA');
  assert.equal(spawnFn.chamadas.length, 2);
});

// ---------------------------------------------------------------- AM

test('AM — CT curto: até 2 pareceres, fonte dona atualizada, dúvida limpa pelo controlador e volta ao DEV em sessão nova', async (t) => {
  const {raiz} = repo(t);
  // TEXTO que muda o sentido: CT com ux-ui (dono) e seguranca-privacidade — os 2 pareceres do teto.
  const duvida = duvidaBase({natureza: 'TEXTO', antes: 'Olá', depois: 'Seja muito bem-vindo'});
  let estadoAposCt = null;
  const spawnFn = sessaoFalsa([comDuvida(duvida), conselho(), async (r) => { estadoAposCt = lerEstado(r).demanda.ticketAtivo; await implementar()(r); }]);
  const fonteAntes = ler(raiz, FONTE);
  const r = await rodar(raiz, {spawnFn});
  assert.equal(r.acao, 'FIM_BLOCO');
  assert.deepEqual(prompts(spawnFn), ['/implementar 01-saudacao --orquestrado', 'Conselho: CT curto .esteira-local/ct/01-saudacao-ct1.md',
    '/implementar 01-saudacao --orquestrado']);
  assert.equal(r.sessoes, 3);
  assert.equal(r.ct['01-saudacao'], 1);
  assert.deepEqual(r.cts.map((c) => [c.temaId, c.dono, c.pareceres, c.status]), [['tom da saudacao', 'ux-ui', ['ux-ui', 'seguranca-privacidade'], 'RESPONDIDO']]);
  const ct = ler(raiz, '.esteira-local/ct/01-saudacao-ct1.md');
  assert.match(ct, /^\*\*Pareceres:\*\* ux-ui, seguranca-privacidade$/m);
  assert.match(ct, /^\*\*Requisito:\*\* REQ-01 — docs\/regras\/requisitos\.md, linhas 3–5$/m);
  assert.match(ct, /^1\. Formal$/m);
  assert.ok(!ct.includes('A saudação mostra a quantidade'), 'requisito por referência, sem copiar o texto');
  assert.deepEqual(lerRespostaCt(ct), {opcao: 1, fonte: FONTE, pareceres: ['ux-ui', 'seguranca-privacidade'], divergencia: 'nao', sintese: null});
  // Anotação depois do primeiro termo (como no ensaio real) é ignorada; o termo segue conferido.
  assert.deepEqual(lerRespostaCt('## Resposta\n\n**Opção:** 1 — Formal\n**Fonte dona:** `docs/x.md` (REQ-02, linha 8)\n**Pareceres:** ux-ui → opção 1; seguranca-privacidade → opção 1 (convergentes)\n'),
    {opcao: 1, fonte: 'docs/x.md', pareceres: ['ux-ui', 'seguranca-privacidade'], divergencia: null, sintese: null});
  assert.equal(lerRespostaCt('## Resposta\n\n**Opção:** formal\n**Fonte dona:** docs/x.md\n**Pareceres:** ux-ui\n'), null);
  assert.notEqual(ler(raiz, FONTE), fonteAntes);
  assert.equal(estadoAposCt.duvida, undefined);
  assert.equal(estadoAposCt.estado, 'IN_PROGRESS');
  assert.deepEqual(estadoAposCt.duvidasResolvidas.map((d) => [d.temaId, d.via, d.opcao]), [['tom da saudacao', 'CT_CURTO', 1]]);
  // A decisão do CT no ticket não é decisão fora da faixa para as sessões seguintes.
  assert.match(ler(raiz, TICKET), /^- \[tom da saudacao\] opção 1 pelo CT$/m);
  // Fluxo (não TEXTO): só o dono da faixa.
  const g = repo(t);
  const s2 = sessaoFalsa([comDuvida(duvidaBase()), conselho(), implementar()]);
  const r2 = await rodar(g.raiz, {spawnFn: s2});
  assert.equal(r2.acao, 'FIM_BLOCO');
  assert.deepEqual(r2.cts[0].pareceres, ['ux-ui']);
});

test('AM — resposta inválida, parecer não listado ou Conselho fora do escopo: parada, sem voltar ao DEV', async (t) => {
  const casos = [
    [conselho({semResposta: true}), 'CT_RESPOSTA_INVALIDA', 'OPERADOR'],
    [conselho({opcao: 3}), 'CT_RESPOSTA_INVALIDA', 'OPERADOR'],
    [conselho({pareceres: 'ux-ui, pedagogia'}), 'CT_RESPOSTA_INVALIDA', 'OPERADOR'],
    [conselho({fonte: 'docs/esteira/estado/atual.json'}), 'CT_RESPOSTA_INVALIDA', 'OPERADOR'],
    [conselho({extra: 'texto.txt'}), 'CONSELHO_FORA_DO_ESCOPO', 'PRESIDENTE'],
    [conselho({tema: 'cor do botao'}), 'CT_SEM_DECISAO_NO_TICKET', 'OPERADOR'],
  ];
  for (const [passo, motivo, destino] of casos) {
    const {raiz} = repo(t);
    const spawnFn = sessaoFalsa([comDuvida(duvidaBase()), passo, implementar()]);
    const r = await rodar(raiz, {spawnFn});
    assert.deepEqual([r.motivo, r.destino], [motivo, destino], motivo);
    assert.equal(spawnFn.chamadas.length, 2);
    assert.equal(lerEstado(raiz).demanda.ticketAtivo.duvida.temaId, 'tom da saudacao', 'dúvida não é limpa sem resposta válida');
  }
});

test('AM2 — síntese: só do gestao-produto, em campo próprio, só quando os 2 pareceres divergem', async (t) => {
  // TEXTO que muda o sentido: CT com 2 pareceres (ux-ui e seguranca-privacidade), onde pode haver divergência.
  const duvida = duvidaBase({natureza: 'TEXTO', antes: 'Olá', depois: 'Seja muito bem-vindo'});
  {
    const {raiz} = repo(t);
    let aposCt = null;
    const spawnFn = sessaoFalsa([comDuvida(duvida), conselho({divergencia: 'sim', sintese: 'gestao-produto'}),
      async (r) => { aposCt = lerEstado(r).demanda.ticketAtivo; await implementar()(r); }]);
    const r = await rodar(raiz, {spawnFn});
    assert.equal(r.acao, 'FIM_BLOCO');
    assert.deepEqual(r.cts.map((c) => c.status), ['RESPONDIDO']);
    assert.deepEqual(aposCt.duvidasResolvidas.map((d) => [d.pareceres, d.sintese]), [[['ux-ui', 'seguranca-privacidade'], 'gestao-produto']]);
    assert.match(ler(raiz, '.esteira-local/ct/01-saudacao-ct1.md'), /^\*\*Síntese:\*\* gestao-produto$/m);
  }
  const casos = [
    ['síntese sem divergência', conselho({divergencia: 'não', sintese: 'gestao-produto'})],
    ['divergência sem síntese', conselho({divergencia: 'sim', sintese: 'nenhuma'})],
    ['síntese de outro agente', conselho({divergencia: 'sim', sintese: 'ux-ui'})],
    ['divergência não declarada', conselho({divergencia: '', sintese: 'nenhuma'})],
    ['terceiro nome em Pareceres', conselho({pareceres: 'ux-ui, seguranca-privacidade, gestao-produto', divergencia: 'sim', sintese: 'gestao-produto'})],
  ];
  for (const [caso, passo] of casos) {
    const {raiz} = repo(t);
    const spawnFn = sessaoFalsa([comDuvida(duvida), passo, implementar()]);
    const r = await rodar(raiz, {spawnFn});
    assert.deepEqual([r.motivo, r.destino], ['CT_RESPOSTA_INVALIDA', 'OPERADOR'], caso);
    assert.equal(spawnFn.chamadas.length, 2, caso);
    assert.equal(lerEstado(raiz).demanda.ticketAtivo.duvida.temaId, 'tom da saudacao', caso);
  }
  // Divergência com um só parecer listado (fluxo: só o dono) também é inválida.
  const {raiz} = repo(t);
  const r = await rodar(raiz, {spawnFn: sessaoFalsa([comDuvida(duvidaBase()), conselho({divergencia: 'sim', sintese: 'gestao-produto'}), implementar()])});
  assert.equal(r.motivo, 'CT_RESPOSTA_INVALIDA');
});

test('AU — permissoesSessao: as sessões recebem exatamente a lista do config por --allowedTools; ausente ou vazia falha fechada', async (t) => {
  const {raiz} = repo(t);
  const lista = JSON.parse(ler(raiz, 'esteira.config.json')).permissoesSessao;
  const spawnFn = sessaoFalsa([comDuvida(duvidaBase()), conselho(), implementar()]);
  const r = await rodar(raiz, {spawnFn});
  assert.equal(r.acao, 'FIM_BLOCO');
  for (const {args} of spawnFn.chamadas) {
    const i = args.indexOf('--allowedTools'), j = args.indexOf('--setting-sources');
    assert.ok(i > 0 && j > i, 'lista entre --allowedTools e a opção seguinte');
    assert.deepEqual(args.slice(i + 1, j), lista);
    assert.equal(args.filter((a) => a === '--allowedTools').length, 1);
  }
  for (const valor of [undefined, [], ['Bash'], ['Bash(git status && rm:*)'], ['Read', 'Read'], 'Read']) {
    const g = repo(t);
    const c = JSON.parse(ler(g.raiz, 'esteira.config.json'));
    if (valor === undefined) delete c.permissoesSessao; else c.permissoesSessao = valor;
    writeFileSync(join(g.raiz, 'esteira.config.json'), JSON.stringify(c));
    const s = sessaoFalsa([implementar()]);
    for (const dryRun of [true, false]) {
      const x = await rodar(g.raiz, {spawnFn: s, dryRun});
      assert.deepEqual([x.acao, x.motivo], ['PARAR', 'PERMISSOES_SESSAO_INVALIDAS'], JSON.stringify(valor));
    }
    assert.equal(s.chamadas.length, 0);
    assert.equal(existsSync(join(g.raiz, '.esteira-local', 'orquestrador')), false, 'nem lock nem journal');
  }
  const id = '12345678-1234-4123-8123-123456789abc';
  for (const permissoes of [undefined, []]) assert.throws(() => argumentosSessao({sessaoId: id, ticket: '01', permissoes}), /permissoesSessao/);
});

test('AM — orçamento: terceiro CT no ticket para em LIMITE_CT antes da sessão de Conselho', async (t) => {
  const {raiz} = repo(t);
  const spawnFn = sessaoFalsa([
    comDuvida(duvidaBase()), conselho(),
    comDuvida(duvidaBase({temaId: 'cor do botao', texto: 'Qual cor?', opcoes: ['Azul', 'Verde']})), conselho(),
    comDuvida(duvidaBase({temaId: 'idade minima', texto: 'Qual idade mínima?', opcoes: ['3', '5']})), conselho(),
  ]);
  const r = await rodar(raiz, {spawnFn});
  assert.deepEqual([r.motivo, r.destino], ['LIMITE_CT', 'OPERADOR']);
  assert.equal(spawnFn.chamadas.length, 5);
  assert.equal(r.ct['01-saudacao'], 2);
});

// ---------------------------------------------------------------- AN

test('AN — dúvida L3 ou de tema do Presidente: parada com pergunta, opções e requisito formatados; sem CT', async (t) => {
  for (const [duvida, motivo] of [[duvidaBase({nivel: 'L3'}), 'DECISAO_HUMANA'], [duvidaBase({temaId: 'dados de saude', nivel: 'L2'}), 'DECISAO_HUMANA']]) {
    const {raiz} = repo(t);
    const spawnFn = sessaoFalsa([comDuvida(duvida), implementar()]);
    const r = await rodar(raiz, {spawnFn});
    assert.deepEqual([r.acao, r.motivo, r.destino], ['PARAR', motivo, 'PRESIDENTE']);
    assert.equal(spawnFn.chamadas.length, 1);
    assert.deepEqual(r.opcoes, ['Formal', 'Informal']);
    assert.deepEqual(r.requisito, REQ);
    assert.equal(r.pergunta, [
      `Decisão do Presidente — ticket 01-saudacao (DECISAO_HUMANA; ${duvida.nivel}, área nenhuma, natureza FLUXO, tema ${duvida.temaId})`,
      'Pergunta: A saudação deve ser formal ou informal?', 'Opções:', '  1. Formal', '  2. Informal',
      'Requisito: REQ-01 — docs/regras/requisitos.md, linhas 3–5', 'Retomada: registrar a decisão na fonte dona; o bloco não retoma sozinho.'].join('\n'));
    assert.equal(r.ct['01-saudacao'], 0);
    assert.equal(journal(raiz).parada.pergunta, r.pergunta);
  }
});

// ---------------------------------------------------------------- AO

test('AO — decisão fora da faixa sem dúvida: parada DECISAO_FORA_DA_FAIXA e nada publicado', async (t) => {
  for (const linha of ['- [cor do botao] azul', '- decidi usar azul', '- [tema inventado] qualquer']) {
    const {raiz} = repo(t);
    const publicados = [];
    const spawnFn = sessaoFalsa([implementar({decisoes: ['- [grafia de texto] acento corrigido', linha]})]);
    const r = await rodar(raiz, {spawnFn, publicar: true, publicador: async (x) => { publicados.push(x); return {acao: 'PUBLICADO'}; }});
    assert.deepEqual([r.motivo, r.destino], ['DECISAO_FORA_DA_FAIXA', 'PRESIDENTE'], linha);
    assert.deepEqual(r.entradas, [linha]);
    assert.equal(publicados.length, 0);
  }
  // Núcleo: linhas já no HEAD não contam; tema autorizado pelo controlador passa.
  const antes = ticketDoc.replace('## Decisões de implementação\n', '## Decisões de implementação\n\n- [cor do botao] antiga\n');
  const depois = antes.replace('## Decisões de implementação\n', '## Decisões de implementação\n\n- [cor do botão] nova\n');
  assert.deepEqual(decisoesForaDaFaixa({antes, depois}), ['- [cor do botão] nova']);
  assert.deepEqual(decisoesForaDaFaixa({antes, depois, autorizados: ['cor do botao']}), []);
});

// ---------------------------------------------------------------- AP

test('AP — sessão orquestrada não chama o publicador: prompt --orquestrado, marca no ambiente e recusa do publicador', async (t) => {
  const {raiz} = repo(t);
  const head = git(raiz, 'rev-parse', 'HEAD');
  let recusa = null;
  const spawnFn = sessaoFalsa([async (r, args, opcoes) => {
    await implementar()(r);
    // A sessão tenta publicar com o ambiente que o controlador lhe deu.
    const salvo = process.env[MARCA_SESSAO];
    process.env[MARCA_SESSAO] = opcoes.env[MARCA_SESSAO];
    try { publicarTicket({raiz: r, demanda: 'DEMO', ticket: '01-saudacao'}); } catch (e) { recusa = e.message; } finally {
      if (salvo === undefined) delete process.env[MARCA_SESSAO]; else process.env[MARCA_SESSAO] = salvo;
    }
  }]);
  const r = await rodar(raiz, {spawnFn});
  assert.equal(r.acao, 'FIM_BLOCO');
  assert.equal(spawnFn.chamadas[0].opcoes.env[MARCA_SESSAO], '1');
  assert.match(prompts(spawnFn)[0], / --orquestrado$/);
  assert.match(recusa, /Sessão orquestrada não publica/);
  assert.equal(git(raiz, 'rev-parse', 'HEAD'), head);
  assert.deepEqual(r.publicacoes, []);
  const skill = readFileSync(new URL('../../.claude/skills/implementar/SKILL.md', import.meta.url), 'utf8');
  assert.match(skill, /## Modo orquestrado[\s\S]*Não chamar o publicador/);
  // Argumentos fechados: papel, instrução e caminho do CT de lista fechada.
  const id = '12345678-1234-4123-8123-123456789abc';
  const permissoes = ['Read', 'Bash(git status:*)'];
  assert.equal(argumentosSessao({sessaoId: id, ticket: '01', papel: 'CONSELHO', ct: '.esteira-local/ct/01-ct1.md', permissoes}).at(-1), 'Conselho: CT curto .esteira-local/ct/01-ct1.md');
  for (const ct of ['../x.md', '.esteira-local/ct/01-ct1.md; rm', 'docs/x.md', '.esteira-local/ct/01-ct0.md']) assert.throws(() => argumentosSessao({sessaoId: id, ticket: '01', papel: 'CONSELHO', ct, permissoes}));
  assert.throws(() => argumentosSessao({sessaoId: id, ticket: '01', instrucao: 'PUBLICAR', permissoes}));
  assert.equal(argumentosSessao({sessaoId: id, ticket: '01', instrucao: 'RETOMAR', permissoes}).at(-1), '/implementar 01 --orquestrado --retomar');
  assert.throws(() => argumentosSessao({sessaoId: id, ticket: '01', papel: 'CONSELHO', instrucao: 'RETOMAR', permissoes}));
});

// ---------------------------------------------------------------- AQ

test('AQ — dúvida malformada, tema inexistente ou incoerente: parada segura, sem CT nem nova sessão', async (t) => {
  const casos = [
    [comDuvida(duvidaBase({opcoes: ['só uma']})), 'DUVIDA_INVALIDA'],
    [comDuvida(duvidaBase({opcoes: ['1', '2', '3', '4', '5', '6', '7']})), 'DUVIDA_INVALIDA'],
    [comDuvida(duvidaBase({temaId: 'tema inexistente'})), 'DUVIDA_INVALIDA'],
    [comDuvida(duvidaBase({temaId: 'Tom da Saudação'})), 'DUVIDA_INVALIDA'],
    [comDuvida(duvidaBase({requisito: {id: 'REQ-01', caminho: '../fora.md', linhas: [1, 2]}})), 'DUVIDA_INVALIDA'],
    [comDuvida(duvidaBase({requisito: {id: 'REQ-01', caminho: FONTE, linhas: [5, 3]}})), 'DUVIDA_INVALIDA'],
    [comDuvida(duvidaBase({nivel: 'L9'})), 'DUVIDA_INVALIDA'],
    [comDuvida('decida você'), 'RESULTADO_INVALIDO'],
    [comDuvida(duvidaBase(), {estado: 'COMPLETED'}), 'DUVIDA_INCOERENTE'],
  ];
  for (const [passo, motivo] of casos) {
    const {raiz} = repo(t);
    const spawnFn = sessaoFalsa([passo, conselho(), implementar()]);
    const r = await rodar(raiz, {spawnFn});
    assert.deepEqual([r.acao, r.motivo], ['PARAR', motivo], motivo);
    assert.equal(spawnFn.chamadas.length, 1);
    assert.equal(r.ct['01-saudacao'], 0);
    assert.equal(existsSync(join(raiz, '.esteira-local', 'ct')), false);
  }
});

// ---------------------------------------------------------------- ajustes pós-piloto (15/12)

/** Prazo de DEV curto em esteira.config.json, já commitado (a base do ticket inclui a configuração). */
function comPrazo(raiz, msSessaoPorPapel) {
  const config = JSON.parse(ler(raiz, 'esteira.config.json'));
  writeFileSync(join(raiz, 'esteira.config.json'), JSON.stringify({...config, orquestrador: {msSessaoPorPapel}}, null, 2));
  git(raiz, 'commit', '-qam', 'prazo');
  const base = git(raiz, 'rev-parse', 'HEAD');
  const e = lerEstado(raiz);
  e.demanda.referenciaBase = base;
  gravarEstado(raiz, e);
  return base;
}

/** Assume o ticket como o /implementar (base e arquivos previstos) e deixa trabalho parcial. */
const assumir = (raiz, base, extras = []) => {
  const e = lerEstado(raiz);
  e.demanda.ticketAtivo = {ticket: '01-saudacao', estado: 'IN_PROGRESS', base, arquivos: ['texto.txt']};
  gravarEstado(raiz, e);
  writeFileSync(join(raiz, 'texto.txt'), 'Você tem 1 ite\n');
  for (const p of extras) writeFileSync(join(raiz, p), 'x\n');
};

/** spawn falso: a 1.ª sessão assume, trabalha e trava até o controlador encerrar; as demais seguem o roteiro. */
function sessaoQueTrava(aoTravar, roteiro) {
  const normal = sessaoFalsa(roteiro);
  const fn = (cli, args, opcoes) => {
    if (fn.chamadas.length) { const f = normal(cli, args, opcoes); fn.chamadas.push(normal.chamadas.at(-1)); return f; }
    fn.chamadas.push({cli, args, opcoes});
    const filho = new EventEmitter();
    filho.stdout = new EventEmitter();
    filho.stderr = new EventEmitter();
    filho.kill = () => setImmediate(() => filho.emit('close', null));
    setImmediate(() => aoTravar(opcoes.cwd));
    return filho;
  };
  fn.chamadas = [];
  return fn;
}

test('retomada automática — TIMEOUT pelo prazo da config abre /implementar --orquestrado --retomar e conclui', async (t) => {
  const {raiz} = repo(t);
  const base = comPrazo(raiz, {DEV: 2_000});
  const qg = [];
  const passoInteiro = [];
  const spawnFn = sessaoQueTrava((cwd) => assumir(cwd, base), [async (cwd) => {
    const tPasso = Date.now();
    const e = lerEstado(cwd);
    const anterior = e.demanda.ticketAtivo ?? {};
    e.demanda.ticketAtivo = {ticket: '01-saudacao', estado: 'IN_PROGRESS', ...(anterior.duvidasResolvidas ? {duvidasResolvidas: anterior.duvidasResolvidas} : {})};
    gravarEstado(cwd, e);
    writeFileSync(join(cwd, 'texto.txt'), 'Você tem 1 item\n');
    const tQg = Date.now();
    const rQg = await executarPerfil({raiz: cwd, perfil: 'qg1', demanda: 'DEMO'});
    qg.push(Date.now() - tQg);
    const d = lerEstado(cwd);
    Object.assign(d.demanda.ticketAtivo, {estado: 'IN_VALIDATION', verificador: 'PASS', verificadorFingerprint: rQg.fingerprint});
    gravarEstado(cwd, d);
    passoInteiro.push(Date.now() - tPasso);
  }]);
  const t0 = Date.now();
  const r = await rodar(raiz, {spawnFn});
  if (r.acao !== 'FIM_BLOCO') console.error(JSON.stringify({d16: true, acao: r.acao, motivo: r.motivo ?? null, ms: r.ms, QG1_MS: qg, PASSO_IMPLEMENTAR_MS: passoInteiro, duracaoMs: Date.now() - t0}));
  else console.error(JSON.stringify({d16: true, acao: r.acao, ms: r.ms, QG1_MS: qg, PASSO_IMPLEMENTAR_MS: passoInteiro, duracaoMs: Date.now() - t0}));
  assert.equal(r.acao, 'FIM_BLOCO');
  assert.deepEqual(prompts(spawnFn), ['/implementar 01-saudacao --orquestrado', '/implementar 01-saudacao --orquestrado --retomar']);
  assert.equal(r.sessoes, 2);
  assert.ok(r.ms >= 2_000, `ms = ${r.ms}`);
  const j = journal(raiz);
  assert.equal(j.estado.config.msSessaoPorPapel.DEV, 2_000, 'prazo congelado da config');
  assert.equal(j.retomadas.length, 1);
});

test('retomada automática — alteração fora do escopo do ticket mantém a parada para o humano', async (t) => {
  const {raiz} = repo(t);
  const base = comPrazo(raiz, {DEV: 300});
  const spawnFn = sessaoQueTrava((cwd) => assumir(cwd, base, ['fora.txt']), [implementar()]);
  const r = await rodar(raiz, {spawnFn});
  assert.deepEqual([r.motivo, r.recuperacao], ['TIMEOUT', true]);
  assert.equal(spawnFn.chamadas.length, 1);
  assert.ok(r.ms >= 300);
});

test('escopoDaRetomada — só o ticket ativo, com base e arquivos, e alterações no escopo do publicador', async (t) => {
  const {raiz, base} = repo(t);
  const esc = () => escopoDaRetomada({raiz, demanda: 'DEMO', ticket: '01-saudacao'});
  assert.equal(esc(), false, 'sem ticket ativo');
  assumir(raiz, base);
  assert.equal(esc(), true);
  writeFileSync(join(raiz, TICKET), ticketDoc + '\n- [nome do arquivo] mantido\n');
  assert.equal(esc(), true, 'documento do ticket e estado fazem parte do escopo');
  assert.equal(escopoDaRetomada({raiz, demanda: 'OUTRA', ticket: '01-saudacao'}), false);
  assert.equal(escopoDaRetomada({raiz, demanda: 'DEMO', ticket: '02-outro'}), false);
  writeFileSync(join(raiz, 'fora.txt'), 'x\n');
  assert.equal(esc(), false, 'arquivo novo fora do escopo');
  rmSync(join(raiz, 'fora.txt'));
  writeFileSync(join(raiz, 'esteira.config.json'), '{}');
  assert.equal(esc(), false, 'configuração alterada');
});

test('prazo por papel — configuração fora dos tetos recusa o bloco antes de qualquer sessão', async (t) => {
  const {raiz} = repo(t);
  comPrazo(raiz, {DEV: 76 * 60 * 1000});
  const spawnFn = sessaoFalsa([implementar()]);
  const r = await rodar(raiz, {spawnFn});
  assert.equal(r.motivo, 'CONFIG_INVALIDA');
  assert.equal(spawnFn.chamadas.length, 0);
});
