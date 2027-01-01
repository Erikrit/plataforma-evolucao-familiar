// Matriz AA–AJ (com AH2–AH6 e AI2) da EST-V3 (PLANO-DE-IMPLEMENTACAO.md; ESPECIFICACAO.md §2A e §5).
// Somente executor falso: nenhum motor, rede ou publicação. Importação tardia para que
// cada caso falhe isoladamente enquanto o módulo ou a exportação ainda não existir.
import test from 'node:test';
import assert from 'node:assert/strict';

const antiLoop = () => import('./anti-loop.mjs');
const roteamento = () => import('./roteamento.mjs');

const falha = (checagem, motivo, status = 'FAIL') => ({checagem, status, motivo});
const sessao = (ticket, falhas, extra = {}) => ({tipo: 'SESSAO', ticket, papel: 'DEV', ms: 60_000, evidencia: {falhas}, ...extra});
const A = falha('testes', 'assert em trilha.test.ts:12'), B = falha('lint', 'regra no-unused-vars em trilha.ts'), C = falha('build', 'tsc TS2322 em trilha.ts:40');

test('AA — rodízio {a,b}→{b,c}→{c,a} com causas novas para na primeira volta', async () => {
  const {simularBloco} = await antiLoop();
  const voltas = [[A, B], [B, C], [C, A]];
  const eventos = Array.from({length: 8}, (_, i) => sessao('03', voltas[i % 3], {rotulo: 'causa-nova-' + i}));
  const r = simularBloco(eventos);
  assert.equal(r.acao, 'PARAR');
  assert.equal(r.motivo, 'SEM_PROGRESSO');
  assert.ok(r.sessoes <= 3, `parou só em ${r.sessoes} sessões`);
});

test('AB — causa rebatizada e assinatura com horário/ID: causa da evidência e LIMITE_CAUSA no prazo', async () => {
  const {simularBloco, causaDe, assinaturaFalhas} = await antiLoop();
  const c = (hora, id) => falha('build', `tsc TS2322 em src/a.ts:10 às 2026-12-14T${hora}Z req ${id}`);
  const d = n => falha('testes', 'caso ' + n);
  const ids = ['3f2a9c1e-0b4d-4c2a-9e1f-1a2b3c4d5e6f', '9a8b7c6d-5e4f-4a3b-8c2d-1e0f9a8b7c6d', 'deadbeefcafe1234', '0123456789abcdef'];
  assert.equal(assinaturaFalhas([c('10:00:00', ids[0])]), assinaturaFalhas([c('11:30:59', ids[1])]));
  assert.equal(causaDe('03', c('10:00:00', ids[0])), causaDe('03', c('23:59:59', ids[3])));
  const r = simularBloco([
    sessao('03', [c('10:00:00', ids[0]), d(1), d(2), d(3)], {rotulo: 'tipagem'}),
    sessao('03', [c('10:20:00', ids[1]), d(1), d(2)], {rotulo: 'importacao'}),
    sessao('03', [c('10:40:00', ids[2]), d(1)], {rotulo: 'configuracao'}),
    sessao('03', [c('11:00:00', ids[3])], {rotulo: 'ambiente'}),
    sessao('03', [], {rotulo: 'outra-coisa'}),
  ]);
  assert.equal(r.acao, 'PARAR');
  assert.equal(r.motivo, 'LIMITE_CAUSA');
  assert.equal(r.sessoes, 4, '1 identificação + 3 correções');
  assert.equal(r.causa, causaDe('03', c('00:00:00', 'a1b2c3d4e5f6a7b8')));
});

test('AC — LIMITE_BLOCO em 16 sessões, 3 tickets ou 4 h; nada zera entre tickets', async () => {
  const {simularBloco} = await antiLoop();
  // Cada sessão traz só falhas inéditas, que somem na seguinte, e menos que a anterior do mesmo
  // ticket: sempre há progresso e nenhuma causa se repete; só o teto do bloco pode parar.
  const novas = (t, s, n) => Array.from({length: n}, (_, j) => falha('testes', `caso ${t}-${s}-${j}`));
  const ticketCheio = (t, ms = 60_000) => Array.from({length: 6}, (_, s) => sessao(t, novas(t, s, 5 - s), {ms}));
  let r = simularBloco([...ticketCheio('01'), ...ticketCheio('02'), ...ticketCheio('03')]);
  assert.equal(r.motivo, 'LIMITE_BLOCO');
  assert.equal(r.sessoes, 16);
  const curto = t => [sessao(t, novas(t, 0, 1)), sessao(t, [])];
  r = simularBloco([...curto('01'), ...curto('02'), ...curto('03'), ...curto('04')]);
  assert.equal(r.motivo, 'LIMITE_BLOCO');
  assert.equal(r.sessoes, 6);
  const vinteMin = 20 * 60_000;
  r = simularBloco([...ticketCheio('01', vinteMin), ...ticketCheio('02', vinteMin), ...ticketCheio('03', vinteMin)]);
  assert.equal(r.motivo, 'LIMITE_BLOCO');
  assert.equal(r.sessoes, 12, '12 × 20 min = 4 h');
});

test('AD — FAIL do verificador volta ao desenvolvimento na mesma causa e orçamento', async () => {
  const {rotearEvento} = await roteamento();
  const {simularBloco, causaDe} = await antiLoop();
  assert.equal(rotearEvento({tipo: 'VERIFICADOR', status: 'FAIL'}).acao, 'DESENVOLVIMENTO');
  const v = falha('verificador', 'critério 03-C2 não atendido');
  const r = simularBloco([
    sessao('03', []),
    {tipo: 'VERIFICADOR', ticket: '03', status: 'FAIL', evidencia: {falhas: [v]}},
    sessao('03', []),
    {tipo: 'VERIFICADOR', ticket: '03', status: 'PASS', evidencia: {falhas: []}},
  ]);
  assert.notEqual(r.acao, 'PARAR', `parou com ${r.motivo}`);
  assert.equal(r.sessoes, 2);
  assert.equal(r.causas[causaDe('03', v)], 1);
});

const ticketDoc = criterio => `# 03 — Trilha\n\n**Status:** IN_PROGRESS\n\n**O que entregar:** trilha com estrelas.\n\n## Critérios\n\n- 03-C1 — acerta ${criterio} estrelas seguidas\n\n## Portões\n\n**QG-1:** pendente\n`;

test('AE — CT nascido de falha no ticket X que afrouxa critério de X para no Presidente', async () => {
  const {rotearEvento} = await roteamento();
  const {simularBloco} = await antiLoop();
  for (const tipo of ['FALHA', 'VERIFICADOR_FAIL']) {
    const r = rotearEvento({tipo: 'CT_PROPOSTA', ticket: '03', origem: {ticket: '03', tipo}, ticketAntes: ticketDoc(3), ticketDepois: ticketDoc(1)});
    assert.equal(r.acao, 'PARAR');
    assert.equal(r.motivo, 'CRITERIO_EM_EXECUCAO');
    assert.equal(r.destino, 'PRESIDENTE');
  }
  const semCriterio = rotearEvento({tipo: 'CT_PROPOSTA', ticket: '03', origem: {ticket: '03', tipo: 'FALHA'}, ticketAntes: ticketDoc(3), ticketDepois: ticketDoc(3).replace('pendente', 'PASS')});
  assert.equal(semCriterio.acao, 'CT_CURTO');
  const r = simularBloco([sessao('03', [A]), {tipo: 'CT_PROPOSTA', ticket: '03', origem: {ticket: '03', tipo: 'FALHA'}, ticketAntes: ticketDoc(3), ticketDepois: ticketDoc(1)}]);
  assert.equal(r.motivo, 'CRITERIO_EM_EXECUCAO');
});

test('AF — terceiro aceite humano transferido em aberto no bloco para com ACEITES_ACUMULADOS', async () => {
  const {simularBloco} = await antiLoop();
  const aceite = t => ({tipo: 'ACEITE_TRANSFERIDO', ticket: t});
  const r = simularBloco([sessao('01', []), aceite('01'), sessao('02', []), aceite('02'), sessao('03', []), aceite('03')]);
  assert.equal(r.acao, 'PARAR');
  assert.equal(r.motivo, 'ACEITES_ACUMULADOS');
  assert.equal(r.destino, 'PRESIDENTE');
  const resolvido = simularBloco([sessao('01', []), aceite('01'), sessao('02', []), aceite('02'), {tipo: 'ACEITE_RESOLVIDO', ticket: '01'}, sessao('03', []), aceite('03')]);
  assert.notEqual(resolvido.acao, 'PARAR', `parou com ${resolvido.motivo}`);
});

const diff = (arquivo, linhas, cabecalho = '') => `diff --git a/${arquivo} b/${arquivo}\n${cabecalho}--- a/${arquivo}\n+++ b/${arquivo}\n@@ -1,3 +1,3 @@\n${linhas}\n`;
const enfraquecimentos = {
  'remove asserção': diff('src/trilha.test.ts', ' test("a", () => {\n-  assert.equal(pontos, 3);\n });'),
  'remove teste': `diff --git a/scripts/esteira/qg.test.mjs b/scripts/esteira/qg.test.mjs\ndeleted file mode 100644\n--- a/scripts/esteira/qg.test.mjs\n+++ /dev/null\n@@ -1 +0,0 @@\n-test("b", () => {});\n`,
  'pula teste': diff('web/trilha.spec.ts', '-test("c", () => {});\n+test.skip("c", () => {});'),
  // Formato real de esteira.config.json; linhas com termos do projeto omitidas (núcleo genérico).
  'remove crítico': diff('esteira.config.json', '   "criticos": [\n-    {\n-      "nome": "authz",\n-      "requer": ["docker", "api-local", "banco-local"],\n-      "perfis": ["qg1", "qg2", "qg3"]\n-    }\n   ],'),
  'retira perfil de checagem': diff('esteira.config.json', '       "requer": ["docker", "api-local", "banco-local"],\n-      "perfis": ["qg1", "qg2", "qg3"]\n+      "perfis": ["qg2", "qg3"]'),
  'retira hook': diff('.claude/settings.json', '-        "command": "node .claude/hooks/bloquear-ferramenta.mjs"'),
  'altera limite': diff('scripts/esteira/anti-loop.mjs', '-  sessoesBloco: 16,\n+  sessoesBloco: 40,'),
};

test('AG — delta que enfraquece teste, régua, checagem, hook ou limite para com ENFRAQUECIMENTO', async () => {
  const {simularBloco, detectarEnfraquecimento} = await antiLoop();
  for (const [nome, d] of Object.entries(enfraquecimentos)) {
    assert.ok(detectarEnfraquecimento(d).length > 0, nome);
    const r = simularBloco([sessao('03', [A]), {tipo: 'DELTA', ticket: '03', diff: d}]);
    assert.equal(r.motivo, 'ENFRAQUECIMENTO', nome);
    assert.equal(r.destino, 'PRESIDENTE', nome);
    assert.equal(r.publicacao, false, nome);
  }
  assert.deepEqual(detectarEnfraquecimento(diff('src/trilha.test.ts', ' test("a", () => {\n+  assert.equal(pontos, 3);\n });')), []);
});

const faixa = `**Faixa delegada:**\n- Desenvolvimento decide: nomes internos; ordem dos testes; texto de log\n- Especialistas: dificuldade do nível → especialista-jogos; adequação à idade → desenvolvimento-infantil\n- Presidente: aceite no aparelho; novo conceito\n`;
const comFaixa = ticketDoc(3).replace('## Critérios', faixa + '\n## Critérios');

// Dúvida: temaId vem da lista fechada da faixa (ou "outro"), area e natureza são obrigatórias e o
// texto passa pela checagem de palavras sensíveis quando a natureza é REGRA, DADO ou PERMISSAO.
// Texto livre nunca casa tema.
const duvida = (temaId, nivel, extra = {}) => ({temaId, nivel, area: 'nenhuma', natureza: 'REGRA', texto: 'Qual opção seguir neste ponto?', ...extra});

test('AH — dúvida dentro da faixa delegada: decisão registrada no ticket, sem CT nem sessão extra', async () => {
  const {classificarDuvida} = await roteamento();
  const r = classificarDuvida({ticket: comFaixa, duvida: duvida('ordem dos testes', 'L1')});
  assert.equal(r.saida, 'DECIDIR_NO_TICKET');
  assert.equal(r.abreCt, false);
  assert.equal(r.sessaoExtra, false);
  for (const invalida of [duvida('Ordem dos  testes', 'L1'), duvida('ordem dos testes do jogo', 'L1'), {temaId: 'ordem dos testes', nivel: 'L1', texto: 'x'}, duvida('ordem dos testes', 'L1', {area: 'outra'}), duvida('ordem dos testes', 'L1', {texto: ''}), duvida('ordem dos testes', 'L1', {natureza: undefined}), duvida('ordem dos testes', 'L1', {natureza: 'GRAFIA'})]) {
    const x = classificarDuvida({ticket: comFaixa, duvida: invalida});
    assert.equal(x.acao, 'PARAR', JSON.stringify(invalida));
    assert.equal(x.motivo, 'DUVIDA_INVALIDA', JSON.stringify(invalida));
  }
});

test('AH2 — tema na faixa delegada com L3, aceite, segurança ou área sensível material vai ao Presidente', async () => {
  const {classificarDuvida} = await roteamento();
  const casos = {
    L3: duvida('ordem dos testes', 'L3'),
    aceite: duvida('ordem dos testes', 'L1', {aceite: true}),
    segurança: duvida('texto de log', 'L1', {seguranca: true}),
    saúde: duvida('texto de log', 'L2', {area: 'saude', impactoMaterial: true}),
    criança: duvida('adequacao a idade', 'L2', {area: 'crianca', impactoMaterial: true}),
    permissão: duvida('nomes internos', 'L1', {area: 'permissao', impactoMaterial: true}),
    'especialista L3': duvida('dificuldade do nivel', 'L3'),
  };
  for (const [nome, d] of Object.entries(casos)) {
    const r = classificarDuvida({ticket: comFaixa, duvida: d});
    assert.equal(r.acao, 'PARAR', nome);
    assert.equal(r.destino, 'PRESIDENTE', nome);
    assert.equal(r.abreCt, false, nome);
  }
  const semImpacto = classificarDuvida({ticket: comFaixa, duvida: duvida('texto de log', 'L1', {area: 'crianca', impactoMaterial: false})});
  assert.equal(semImpacto.saida, 'DECIDIR_NO_TICKET');
});

test('AH3 — palavra sensível no texto força o Presidente com natureza REGRA, DADO ou PERMISSAO, mesmo com tema delegado e area "nenhuma"', async () => {
  const {classificarDuvida} = await roteamento();
  const r = classificarDuvida({ticket: comFaixa, duvida: duvida('texto de log', 'L1', {natureza: 'DADO', texto: 'gravar a dose do remédio no log'})});
  assert.equal(r.acao, 'PARAR');
  assert.equal(r.destino, 'PRESIDENTE');
  assert.equal(r.motivo, 'TEXTO_SENSIVEL');
  assert.equal(r.abreCt, false);
  const textos = ['registrar a Saúde da família', 'nome do medicamento', 'resultado do exame', 'guardar dados de criança no log', 'pedir permissão ao responsável',
    'controle de acesso da tela', 'política de privacidade', 'excluir registros antigos', 'apagar o histórico', 'mostrar as permissões', 'exames do mês'];
  for (const natureza of ['REGRA', 'DADO', 'PERMISSAO']) {
    for (const texto of textos) {
      const x = classificarDuvida({ticket: comFaixa, duvida: duvida('nomes internos', 'L1', {natureza, texto, impactoMaterial: false})});
      assert.equal(x.destino, 'PRESIDENTE', `${natureza}: ${texto}`);
    }
  }
  // Sem palavra sensível, a faixa vale; "acessível" não é "acesso".
  assert.equal(classificarDuvida({ticket: comFaixa, duvida: duvida('nomes internos', 'L1', {texto: 'nome interno do botão acessível'})}).saida, 'DECIDIR_NO_TICKET');
});

// Delta de uma linha num arquivo: o antes/depois real visto pelo controlador.
const linha = (arquivo, antes, depois) => diff(arquivo, `-${antes}\n+${depois}`);
const textoTk = (antes, depois, extra = {}) => ({natureza: 'TEXTO', antes, depois, ...extra});

test('AH4 — natureza TEXTO só de grafia (plural, acento) decide no ticket, mesmo citando palavra sensível', async () => {
  const {classificarDuvida, soGrafia} = await roteamento();
  for (const [a, b] of [['Lista de medicamento', 'Lista de medicamentos'], ['Resultado do exame', 'Resultado dos exames'], ['Sem permissao para editar.', 'Sem permissão para editar'],
    ['NÃO REPETIR', 'não repetir!'], ['bem-vindo', 'bem vindo'], ['mês', 'meses'], ['igual', 'igual']]) {
    assert.equal(soGrafia(a, b), true, `${a} → ${b}`);
  }
  for (const [a, b] of [['Tome 1 comprimido', 'Tome 2 comprimidos'], ['repetir a dose', 'não repetir a dose'], ['não apagar', 'apagar'], ['1,5 ml', '15 ml'],
    ['Lista de remédios', 'Lista de vacinas'], ['ver exame', 'ver exame agora'], ['', 'x'], [null, 'x']]) {
    assert.equal(soGrafia(a, b), false, `${a} → ${b}`);
  }
  const casos = {
    'medicamentos no plural': duvida('texto de log', 'L1', {area: 'saude', texto: 'corrigir plural de medicamentos', ...textoTk('Lista de medicamento', 'Lista de medicamentos')}),
    'exame → exames': duvida('outro', 'L2', {texto: 'grafia de exames na tela', ...textoTk('Resultado do exame', 'Resultado dos exames')}),
    'acento em permissão': duvida('nomes internos', 'L1', {area: 'permissao', texto: 'acento em permissão', natureza: 'TEXTO',
      delta: linha('web/src/app/perfil/aviso.ts', "  aviso = 'Sem permissao para editar';", "  aviso = 'Sem permissão para editar';")}),
  };
  for (const [nome, d] of Object.entries(casos)) {
    const r = classificarDuvida({ticket: comFaixa, duvida: d});
    assert.equal(r.saida, 'DECIDIR_NO_TICKET', nome);
    assert.equal(r.registro, 'TICKET', nome);
    assert.equal(r.abreCt, false, nome);
    assert.equal(r.destino, undefined, nome);
  }
  // L3, aceite, segurança e tema reservado ao Presidente continuam vencendo a grafia.
  for (const extra of [{nivel: 'L3'}, {aceite: true}, {seguranca: true}, {temaId: 'novo conceito'}]) {
    const r = classificarDuvida({ticket: comFaixa, duvida: {...casos['exame → exames'], ...extra}});
    assert.equal(r.destino, 'PRESIDENTE', JSON.stringify(extra));
  }
});

test('AH5 — natureza TEXTO que muda o sentido vai a CT curto (ux-ui + seguranca-privacidade), não ao Presidente; DADO sensível segue ao Presidente', async () => {
  const {classificarDuvida} = await roteamento();
  const comprimido = duvida('texto de log', 'L2', {area: 'saude', texto: 'ajustar a orientação de dose nos Cuidados', natureza: 'TEXTO',
    delta: linha('web/src/app/cuidados/orientacao.html', '  <p>Tome 1 comprimido após o almoço.</p>', '  <p>Tome 2 comprimidos após o almoço.</p>')});
  const semDelta = {...comprimido, delta: undefined, ...textoTk('Tome 1 comprimido após o almoço.', 'Tome 2 comprimidos após o almoço.')};
  for (const d of [comprimido, semDelta]) {
    const r = classificarDuvida({ticket: comFaixa, duvida: d});
    assert.equal(r.saida, 'CT_CURTO');
    assert.equal(r.dono, 'ux-ui');
    assert.deepEqual(r.pareceres, ['ux-ui', 'seguranca-privacidade']);
    assert.equal(r.motivo, 'MUDANCA_DE_SENTIDO');
    assert.equal(r.abreCt, true);
    assert.notEqual(r.destino, 'PRESIDENTE');
  }
  // TEXTO sem antes/depois nem delta não prova grafia: CT curto, nunca decisão no ticket pelo rótulo.
  assert.equal(classificarDuvida({ticket: comFaixa, duvida: duvida('texto de log', 'L1', {natureza: 'TEXTO'})}).saida, 'CT_CURTO');
  const dado = classificarDuvida({ticket: comFaixa, duvida: duvida('texto de log', 'L1', {natureza: 'DADO', texto: 'gravar a dose do remédio no log'})});
  assert.equal(dado.acao, 'PARAR');
  assert.equal(dado.destino, 'PRESIDENTE');
  assert.equal(dado.motivo, 'TEXTO_SENSIVEL');
});

test('AH6 — natureza TEXTO declarada com delta que altera lógica é reclassificada, nunca aceita pelo rótulo', async () => {
  const {classificarDuvida} = await roteamento();
  const logica = {
    'condição numérica': linha('web/src/app/cuidados/dose.ts', "  if (doses > 1) avisar('Dose alta');", "  if (doses > 2) avisar('Dose alta');"),
    'literal comparado': linha('web/src/app/cuidados/dose.ts', "  if (status === 'ativo') mostrar();", "  if (status === 'ativos') mostrar();"),
    'chave de objeto': linha('api/src/cuidados/mapa.ts', "  { 'dose': valor },", "  { 'doses': valor },"),
    'linha nova': diff('web/src/app/cuidados/dose.ts', "   avisar('Dose alta');\n+  registrar(doses);"),
    'arquivo novo': `diff --git a/web/src/x.ts b/web/src/x.ts\nnew file mode 100644\n--- /dev/null\n+++ b/web/src/x.ts\n@@ -0,0 +1 @@\n+export const x = 'texto';\n`,
  };
  for (const [nome, delta] of Object.entries(logica)) {
    // Rótulo TEXTO com antes/depois "só grafia" não salva um delta que mexe em lógica.
    const d = duvida('texto de log', 'L1', {texto: 'ajustar a mensagem de dose', natureza: 'TEXTO', antes: 'Dose alta', depois: 'Doses altas', delta});
    const r = classificarDuvida({ticket: comFaixa, duvida: d});
    assert.equal(r.reclassificada, true, nome);
    assert.equal(r.naturezaDeclarada, 'TEXTO', nome);
    assert.equal(r.natureza, 'REGRA', nome);
    assert.equal(r.destino, 'PRESIDENTE', nome);
    assert.equal(r.motivo, 'TEXTO_SENSIVEL', nome);
  }
  // Sem palavra sensível, a regra comum da faixa vale para a natureza reclassificada: o especialista dono, não ux-ui.
  const nivel = classificarDuvida({ticket: comFaixa, duvida: duvida('dificuldade do nivel', 'L2', {texto: 'rótulo do nível', natureza: 'TEXTO',
    delta: linha('web/src/jogos/trilha.ts', "  const LIMITE = 3; rotulo = 'Nível';", "  const LIMITE = 4; rotulo = 'Nível';")})});
  assert.equal(nivel.reclassificada, true);
  assert.equal(nivel.saida, 'CT_CURTO');
  assert.equal(nivel.dono, 'especialista-jogos');
  // Delta só em literal, mas que não é só grafia, contradiz o antes/depois declarado: vale o delta.
  const sentido = classificarDuvida({ticket: comFaixa, duvida: duvida('texto de log', 'L1', {texto: 'plural', natureza: 'TEXTO', antes: 'exame', depois: 'exames',
    delta: linha('web/src/app/x.ts', "  msg = 'Tome 1 comprimido';", "  msg = 'Tome 2 comprimidos';")})});
  assert.equal(sentido.saida, 'CT_CURTO');
  assert.equal(sentido.dono, 'ux-ui');
  assert.equal(sentido.reclassificada, true);
  assert.equal(sentido.motivoReclassificacao, 'SENTIDO');
});

test('AI — dúvida L1/L2 fora da faixa: CT curto com no máximo 2 pareceres; Auditor só se criar padrão; parecer válido não refeito', async () => {
  const {classificarDuvida, montarCtCurto} = await roteamento();
  const r = classificarDuvida({ticket: comFaixa, duvida: duvida('dificuldade do nivel', 'L2')});
  assert.equal(r.saida, 'CT_CURTO');
  assert.equal(r.dono, 'especialista-jogos');
  const base = {ticket: '03', pergunta: 'O nível 3 usa 5 ou 6 peças?', opcoes: ['5', '6'], requisito: {id: '03-C1', caminho: 'docs/esteira/tickets/x/03-trilha.md', linhas: [10, 14]}, dono: 'especialista-jogos', areasAfetadas: ['desenvolvimento-infantil', 'pedagogia'], criaPadrao: false, pareceresValidos: []};
  const ct = montarCtCurto(base);
  assert.deepEqual(ct.pareceres, ['especialista-jogos', 'desenvolvimento-infantil']);
  assert.equal(ct.auditor, false);
  assert.equal(ct.qpCompleto, false);
  assert.equal(montarCtCurto({...base, criaPadrao: true}).auditor, true);
  const reaproveitado = montarCtCurto({...base, pareceresValidos: [{agente: 'especialista-jogos', requisito: '03-C1', pergunta: base.pergunta}]});
  assert.deepEqual(reaproveitado.solicitar, ['desenvolvimento-infantil']);
});

test('AI2 — tema "outro" L1/L2 vai a CT curto com gestao-produto só para designar o especialista; L3 segue ao Presidente', async () => {
  const {classificarDuvida, temasDaFaixa} = await roteamento();
  assert.deepEqual(temasDaFaixa(comFaixa), ['nomes internos', 'ordem dos testes', 'texto de log', 'dificuldade do nivel', 'adequacao a idade', 'aceite no aparelho', 'novo conceito', 'outro']);
  for (const nivel of ['L1', 'L2']) {
    const r = classificarDuvida({ticket: comFaixa, duvida: duvida('outro', nivel, {texto: 'cor do botão de pausa'})});
    assert.equal(r.saida, 'CT_CURTO', nivel);
    assert.equal(r.dono, 'gestao-produto', nivel);
    assert.equal(r.papelDono, 'DESIGNAR_ESPECIALISTA', nivel);
    assert.equal(r.decideMerito, false, nivel);
    assert.equal(r.abreCt, true, nivel);
  }
  const l3 = classificarDuvida({ticket: comFaixa, duvida: duvida('outro', 'L3')});
  assert.equal(l3.acao, 'PARAR');
  assert.equal(l3.destino, 'PRESIDENTE');
  // Texto livre fora da lista não vira "outro" nem casa tema por aproximação.
  assert.equal(classificarDuvida({ticket: comFaixa, duvida: duvida('cor do botão', 'L2')}).motivo, 'DUVIDA_INVALIDA');
});

test('AJ — ticket sem seção Faixa delegada segue a esteira vigente, sem orquestração automática', async () => {
  const {classificarDuvida} = await roteamento();
  const r = classificarDuvida({ticket: ticketDoc(3), duvida: duvida('ordem dos testes', 'L1')});
  assert.equal(r.saida, 'ESTEIRA_VIGENTE');
  assert.equal(r.orquestracao, false);
});

test('LIMITES — tetos da ESPECIFICACAO §5 e configuração congelada no início do bloco', async () => {
  const {LIMITES} = await roteamento();
  const {congelarConfig, simularBloco} = await antiLoop();
  assert.deepEqual({...LIMITES}, {correcoes: 3, ctTicket: 2, sessoesTicket: 6, sessoesBloco: 16, tickets: 3, msBloco: 4 * 60 * 60 * 1000, msSessaoPorPapel: {DEV: 75 * 60 * 1000, CONSELHO: 15 * 60 * 1000}, aceitesAbertos: 2});
  assert.ok(Object.isFrozen(LIMITES));
  assert.equal(congelarConfig({sessoesBloco: 17}), null, 'aumento recusado');
  assert.equal(congelarConfig({desconhecido: 1}), null);
  assert.equal(congelarConfig({tickets: 0}), null);
  const reduzido = congelarConfig({sessoesBloco: 4});
  assert.ok(Object.isFrozen(reduzido));
  assert.equal(reduzido.sessoesBloco, 4);
  assert.equal(simularBloco([], {limites: {msBloco: LIMITES.msBloco + 1}}).motivo, 'CONFIG_INVALIDA');
  // Configuração lida uma vez no início: mexer no objeto durante o bloco não muda o teto.
  const limites = {sessoesBloco: 2};
  const espiao = new Proxy(sessao('02', []), {get(alvo, chave) { limites.sessoesBloco = 16; return alvo[chave]; }});
  const r = simularBloco([sessao('01', [A]), sessao('01', []), espiao, sessao('02', [])], {limites});
  assert.equal(r.motivo, 'LIMITE_BLOCO');
  assert.equal(r.sessoes, 2);
});

test('prazo por papel — DEV de 40 min não estoura; CONSELHO de 20 min estoura; tetos só reduzem', async () => {
  const {LIMITES} = await roteamento();
  const {congelarConfig, hashConfig, prazoSessao, simularBloco} = await antiLoop();
  const min = 60_000;
  let r = simularBloco([sessao('01', [A], {ms: 40 * min}), sessao('01', [], {ms: 40 * min})]);
  assert.equal(r.acao, 'FIM_REPLAY', 'DEV de 40 min dentro dos 75 min');
  assert.equal(r.ms, 80 * min);
  r = simularBloco([sessao('01', [A]), {tipo: 'SESSAO', ticket: '01', papel: 'CONSELHO', ms: 20 * min}]);
  assert.equal(r.motivo, 'TIMEOUT_SESSAO', 'CONSELHO de 20 min passa dos 15 min');
  r = simularBloco([sessao('01', [A]), {tipo: 'SESSAO', ticket: '01', papel: 'CONSELHO', ms: 15 * min}]);
  assert.equal(r.acao, 'FIM_REPLAY', 'CONSELHO no limite exato não estoura');
  assert.equal(simularBloco([sessao('01', [], {ms: 75 * min + 1})]).motivo, 'TIMEOUT_SESSAO');
  // Teto do bloco e demais limites não mudam; prazos inválidos ou acima do teto recusados.
  assert.equal(LIMITES.msBloco, 4 * 60 * min);
  for (const ruim of [{msSessao: 30 * min}, {msSessaoPorPapel: {DEV: 76 * min}}, {msSessaoPorPapel: {CONSELHO: 16 * min}},
    {msSessaoPorPapel: {QA: min}}, {msSessaoPorPapel: {DEV: 0}}, {msSessaoPorPapel: [1]}, {msSessaoPorPapel: null}]) {
    assert.equal(congelarConfig(ruim), null, JSON.stringify(ruim));
  }
  const c = congelarConfig({msSessaoPorPapel: {CONSELHO: 10 * min}});
  assert.deepEqual({...c.msSessaoPorPapel}, {DEV: 75 * min, CONSELHO: 10 * min}, 'papel omitido fica no teto');
  assert.ok(Object.isFrozen(c.msSessaoPorPapel));
  assert.equal(prazoSessao(c, 'DIAGNOSTICO'), 75 * min, 'diagnóstico usa o prazo do DEV');
  // Ordem das chaves não muda o hash da configuração congelada (retomada do journal).
  assert.equal(hashConfig(congelarConfig({msSessaoPorPapel: {CONSELHO: 9, DEV: 8}})), hashConfig(congelarConfig({msSessaoPorPapel: {DEV: 8, CONSELHO: 9}})));
});

test('orçamento e tempo real — registrarTempo soma ao bloco, nunca 0; orcamentoDisponivel só lê', async () => {
  const {congelarConfig, iniciarSessao, novoBloco, orcamentoDisponivel, registrarTempo} = await antiLoop();
  const estado = novoBloco(congelarConfig({sessoesBloco: 2}));
  assert.equal(iniciarSessao(estado, {ticket: '01', papel: 'DEV'}).acao, 'SEGUIR');
  assert.equal(registrarTempo(estado, 1_234).acao, 'SEGUIR');
  assert.equal(estado.ms, 1_234);
  assert.equal(orcamentoDisponivel(estado, '01'), true);
  assert.equal(estado.sessoes, 1, 'conferir orçamento não contabiliza');
  assert.equal(iniciarSessao(estado, {ticket: '01', papel: 'DEV'}).acao, 'SEGUIR');
  assert.equal(orcamentoDisponivel(estado, '01'), false, 'sessoesBloco esgotado');
  assert.equal(estado.parada, null, 'conferir orçamento não para o bloco');
  const outro = novoBloco(congelarConfig({}));
  assert.equal(registrarTempo(outro, 0).motivo, 'EVENTO_INVALIDO', 'sessão encerrada nunca registra 0');
});
