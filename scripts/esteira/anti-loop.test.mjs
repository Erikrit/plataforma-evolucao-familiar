// Matriz AA–AJ (com AH2, AH3 e AI2) da EST-V3 (PLANO-DE-IMPLEMENTACAO.md; ESPECIFICACAO.md §2A e §5).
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

// Dúvida: temaId vem da lista fechada da faixa (ou "outro"), area é obrigatória e o texto passa
// pela checagem de palavras sensíveis. Texto livre nunca casa tema.
const duvida = (temaId, nivel, extra = {}) => ({temaId, nivel, area: 'nenhuma', texto: 'Qual opção seguir neste ponto?', ...extra});

test('AH — dúvida dentro da faixa delegada: decisão registrada no ticket, sem CT nem sessão extra', async () => {
  const {classificarDuvida} = await roteamento();
  const r = classificarDuvida({ticket: comFaixa, duvida: duvida('ordem dos testes', 'L1')});
  assert.equal(r.saida, 'DECIDIR_NO_TICKET');
  assert.equal(r.abreCt, false);
  assert.equal(r.sessaoExtra, false);
  for (const invalida of [duvida('Ordem dos  testes', 'L1'), duvida('ordem dos testes do jogo', 'L1'), {temaId: 'ordem dos testes', nivel: 'L1', texto: 'x'}, duvida('ordem dos testes', 'L1', {area: 'outra'}), duvida('ordem dos testes', 'L1', {texto: ''})]) {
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

test('AH3 — palavra sensível no texto força o Presidente mesmo com tema delegado e area "nenhuma"', async () => {
  const {classificarDuvida} = await roteamento();
  const r = classificarDuvida({ticket: comFaixa, duvida: duvida('texto de log', 'L1', {texto: 'gravar a dose do remédio no log'})});
  assert.equal(r.acao, 'PARAR');
  assert.equal(r.destino, 'PRESIDENTE');
  assert.equal(r.motivo, 'TEXTO_SENSIVEL');
  assert.equal(r.abreCt, false);
  const textos = ['registrar a Saúde da família', 'nome do medicamento', 'resultado do exame', 'guardar dados de criança no log', 'pedir permissão ao responsável',
    'controle de acesso da tela', 'política de privacidade', 'excluir registros antigos', 'apagar o histórico', 'mostrar as permissões', 'exames do mês'];
  for (const texto of textos) {
    const x = classificarDuvida({ticket: comFaixa, duvida: duvida('nomes internos', 'L1', {texto, impactoMaterial: false})});
    assert.equal(x.destino, 'PRESIDENTE', texto);
  }
  // Sem palavra sensível, a faixa vale; "acessível" não é "acesso".
  assert.equal(classificarDuvida({ticket: comFaixa, duvida: duvida('nomes internos', 'L1', {texto: 'nome interno do botão acessível'})}).saida, 'DECIDIR_NO_TICKET');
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

test('AI2 — tema "outro" L1/L2 vai a CT curto com diretor-produto só para designar o especialista; L3 segue ao Presidente', async () => {
  const {classificarDuvida, temasDaFaixa} = await roteamento();
  assert.deepEqual(temasDaFaixa(comFaixa), ['nomes internos', 'ordem dos testes', 'texto de log', 'dificuldade do nivel', 'adequacao a idade', 'aceite no aparelho', 'novo conceito', 'outro']);
  for (const nivel of ['L1', 'L2']) {
    const r = classificarDuvida({ticket: comFaixa, duvida: duvida('outro', nivel, {texto: 'cor do botão de pausa'})});
    assert.equal(r.saida, 'CT_CURTO', nivel);
    assert.equal(r.dono, 'diretor-produto', nivel);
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
  assert.deepEqual({...LIMITES}, {correcoes: 3, ctTicket: 2, sessoesTicket: 6, sessoesBloco: 16, tickets: 3, msBloco: 4 * 60 * 60 * 1000, msSessao: 30 * 60 * 1000, aceitesAbertos: 2});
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
