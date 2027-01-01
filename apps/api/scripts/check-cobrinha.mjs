import assert from "node:assert/strict";
import { fonteApi, fonteWeb } from "./lib-fonte-api.mjs";
import {
  CATALOGO_JOGO_COBRINHA_V2,
  COBRINHA_REFERENCIA_SEIS,
} from "../prisma/catalogo-jogos-cobrinha-v2.mjs";
import { enriquecerFasesComNiveis } from "../prisma/niveis-catalogo.mjs";
import { avaliarCatalogo } from "./lib-regua-jogos.mjs";

/** O conteúdo da Cobrinha sempre traz o lado da grade; o catálogo publicado é 8×8. */
const LADO_8 = 8;

const [bruto] = CATALOGO_JOGO_COBRINHA_V2;
const jogo = { ...bruto, fases: enriquecerFasesComNiveis(bruto.fases) };
const { montarConteudoMotor } = fonteApi("desenvolvimento/jogos/motores-jogos");
const { NIVEIS_JOGO, configDoNivel, niveisComConteudo } = fonteApi("desenvolvimento/jogos/regras-niveis");
assert.deepEqual(avaliarCatalogo([jogo]).falhas, []);

const { CELULA, LADO_GRADE, avisoEspera, criarPartida } = fonteWeb(
  "componentes/desenvolvimento/jogos/cobrinha/partida",
);
assert.equal(CELULA, 64, "HOM-08F-01: grade alinhada aos botões de toque");
assert.equal(LADO_GRADE, 512);

for (const fase of jogo.fases) {
  assert.deepEqual(niveisComConteudo(fase.configuracao), [...NIVEIS_JOGO]);
  const facil = configDoNivel(fase.configuracao, "facil");
  const comprimentoMinimo = 3 + Math.floor((fase.numero - 1) / 5);
  for (const [i, cenario] of facil.cenarios.entries()) {
    // Curva vigente: 4 → 5 → 6 a cada 5 fases. Teto Fácil=5 = NEEDS_DECISION (régua).
    assert.equal(cenario.length, 4 + Math.floor((fase.numero - 1) / 5));
    const maxCorpo = Math.max(...cenario.map((cobra) => cobra.length));
    assert.ok(
      maxCorpo >= Math.min(comprimentoMinimo, fase.numero <= 10 ? comprimentoMinimo : 4),
      `fase ${fase.numero} v${i}: comprimento máximo ${maxCorpo} < curva`,
    );
    assert.deepEqual(montarConteudoMotor("cobrinha", facil, () => i), { tipo: "cobrinha", cobras: cenario, lado: LADO_8 });
  }
  const medio = configDoNivel(fase.configuracao, "medio");
  for (const [i, cenario] of medio.cenarios.entries()) {
    // HOM-08F-03: Médio inicia e permanece com 6 cobras.
    assert.equal(cenario.length, 6, `Médio fase ${fase.numero} v${i}: 6 cobras`);
    assert.deepEqual(montarConteudoMotor("cobrinha", medio, () => i), { tipo: "cobrinha", cobras: cenario, lado: LADO_8 });
  }
  for (const nivel of NIVEIS_JOGO) {
    if (nivel === "facil" || nivel === "medio") continue;
    const config = configDoNivel(fase.configuracao, nivel);
    assert.ok(config.cenarios.length >= 2, `${nivel} fase ${fase.numero} precisa de variantes`);
    for (const [i, cenario] of config.cenarios.entries()) {
      assert.ok(
        Math.max(...cenario.map((cobra) => cobra.length)) >= 3,
        `${nivel} fase ${fase.numero} v${i}: corpo com segmentos`,
      );
      assert.deepEqual(montarConteudoMotor("cobrinha", config, () => i), { tipo: "cobrinha", cobras: cenario, lado: LADO_8 });
    }
  }
}

// Presidente, 15/12/2026: Fácil f4 v1 e f9 v1 repetiam a fase anterior; tabuleiros novos com a mesma
// quantidade de cobras e métricas iguais ou maiores que as das repetidas.
const { analisarCobras } = fonteApi("desenvolvimento/jogos/tabuleiro-cobrinha");
for (const [numero, repetida] of [
  [4, [[27,26,18], [41,49,50], [56,57,58,59], [19,11,3]]],
  [9, [[38,30,22,14], [15,23,31,39], [47,46,54], [7,6,5], [21,20,12,13]]],
]) {
  const nova = configDoNivel(jogo.fases[numero - 1].configuracao, "facil").cenarios[0];
  assert.notDeepEqual(nova, repetida);
  const antes = analisarCobras(repetida).metricas;
  const agora = analisarCobras(nova).metricas;
  assert.equal(agora.quantidade, antes.quantidade, `Fácil f${numero} v1: mesma quantidade`);
  for (const nome of ["bloqueios", "profundidade", "segmentos", "lados", "maxBloqueios"]) {
    assert.ok(agora[nome] >= antes[nome], `Fácil f${numero} v1: ${nome} ${antes[nome]} → ${agora[nome]}`);
  }
}

// PIL-P03-01/05, curva do Conselho aprovada pelo Presidente (15/12/2026, opção 2 com salvaguardas): tabuleiros
// próprios de Médio, Difícil e Expert. Métricas da fase = mínimo entre as variantes, como na régua.
const FAIXAS = { medio: [3, 4], dificil: [4, 5], expert: [5, 5] };
const metricasDaFase = (nivel, fase) => {
  const todas = configDoNivel(fase.configuracao, nivel).cenarios.map((c) => {
    const analise = analisarCobras(c);
    assert.ok(analise, `${nivel} fase ${fase.numero}: tabuleiro solucionável`);
    return analise.metricas;
  });
  return Object.fromEntries(Object.keys(todas[0]).map((m) => [m, Math.min(...todas.map((v) => v[m]))]));
};
const curva = Object.fromEntries(Object.keys(FAIXAS).map((nivel) => [nivel, jogo.fases.map((f) => metricasDaFase(nivel, f))]));
const facil15 = metricasDaFase("facil", jogo.fases[14]);
let fimAnterior = facil15.profundidade;
for (const [nivel, [minimo, maximo]] of Object.entries(FAIXAS)) {
  const fases = curva[nivel];
  assert.ok([0, 1].includes(fases[0].profundidade - fimAnterior), `${nivel} f1: começa igual ou +1 ao fim do anterior`);
  fases.forEach((m, i) => {
    const onde = `${nivel} f${i + 1}`;
    assert.ok(m.profundidade >= minimo && m.profundidade <= maximo, `${onde}: profundidade ${m.profundidade} fora de ${minimo}–${maximo}`);
    assert.ok(m.segmentos >= 26 && m.segmentos <= 48, `${onde}: segmentos ${m.segmentos} fora de 26–48`);
    assert.equal(m.lados, 4, `${onde}: 4 lados`);
    assert.ok(m.maxBloqueios >= 2, `${onde}: maxBloqueios ≥ 2`);
    if (nivel === "expert") assert.ok(m.livres >= 2, `${onde}: Expert com livres ≥ 2`);
    if (i === 0) return;
    const antes = fases[i - 1];
    assert.ok(m.profundidade >= antes.profundidade && m.profundidade - antes.profundidade <= 1, `${onde}: profundidade ${antes.profundidade} → ${m.profundidade}`);
    assert.ok(m.bloqueios >= antes.bloqueios, `${onde}: bloqueios não caem (${antes.bloqueios} → ${m.bloqueios})`);
  });
  fimAnterior = fases[14].profundidade;
}
assert.ok(curva.medio[0].bloqueios >= facil15.bloqueios && curva.medio[0].profundidade >= facil15.profundidade, "Médio f1 ≥ Fácil f15");
for (let i = 0; i < 15; i++) {
  for (const [baixo, cima] of [["medio", "dificil"], ["dificil", "expert"]]) {
    for (const m of ["profundidade", "bloqueios"]) {
      assert.ok(curva[cima][i][m] > curva[baixo][i][m], `f${i + 1}: ${m} ${baixo} ${curva[baixo][i][m]} → ${cima} ${curva[cima][i][m]} cresce`);
    }
  }
}

// HOM-08F-02/03: a referência "Nó de saída" segue no Fácil f13; o Médio começa com seis, em tabuleiro próprio.
const referencia = COBRINHA_REFERENCIA_SEIS;
assert.deepEqual(configDoNivel(jogo.fases[12].configuracao, "facil").cenarios[0], referencia);
assert.deepEqual(referencia, [
  [43,44,45,53,61,62,54,55,47,46], [0,8,16,17,25,33,32,40,41],
  [56,48,49,57,58,59,51,50,42], [9,10,18,26,27,35,34],
  [19,20,12,13,21,29,28,36], [15,14,22,23,31,30,38,39],
]);
for (const invalido of [
  [[7,8], [10,11], [20,21], [30,31]], // Quebra entre linhas.
  [[1,0], [0,8], [20,21], [30,31]], // Segmento compartilhado.
  [[1,0], [6,7], [20,21], [30,31]], // Duas rotas se bloqueiam.
  [[1,0,8,9,10,2], [16,17], [25,26], [32,33]], // Próprio corpo na rota.
]) assert.throws(() => montarConteudoMotor("cobrinha", { cenarios: [invalido] }));
const distante = criarPartida([[1,0], [7,15], [20,21], [30,31]]);
assert.equal(distante.tentar(0).bloqueador, 1);
assert.equal(distante.restantes().length, 4);
const partida = criarPartida(referencia);
assert.equal(partida.tentar(34).bloqueador, 1);
assert.equal(partida.tentar(18).bloqueador, 1);
const roxa = partida.tentar(41);
assert.equal(roxa.cobra, 1);
assert.equal(partida.tentar(0), null);
partida.reiniciar();
assert.equal(partida.finalizar(roxa), false);
assert.equal(partida.restantes().length, 6);
for (const casa of [17, 34, 19, 56, 43, 15]) {
  const saida = partida.tentar(casa);
  assert.equal(saida.bloqueador, null);
  assert.equal(partida.finalizar(saida), true);
  assert.equal(partida.finalizar(saida), false);
}
assert.equal(partida.restantes().length, 0);

// PIL-P03-08: saídas simultâneas na referência. Livres: roxa (1, sai para cima), dourada (2, baixo) e
// rosa (5, direita). A laranja (3) só tem a roxa no caminho; a azul (0) tem a dourada parada no caminho.
const simultanea = criarPartida(referencia);
const roxaSaindo = simultanea.tentar(41);
assert.deepEqual(roxaSaindo, { cobra: 1, bloqueador: null, aguarda: [] });
assert.equal(simultanea.tentar(0), null, "toque repetido na cobra que já sai não vira nova saída");
const rosa = simultanea.tentar(15);
assert.deepEqual(rosa, { cobra: 5, bloqueador: null, aguarda: [] }, "rota livre e distinta: aceita sem esperar a roxa");
assert.equal(simultanea.liberada(rosa), true);
assert.deepEqual(simultanea.emSaida(), [1, 5]);
const azul = simultanea.tentar(43);
assert.equal(azul.bloqueador, 2, "bloqueio real continua: a dourada parada fica no caminho");
assert.deepEqual(simultanea.emSaida(), [1, 5], "cobra bloqueada não entra em saída");
const laranja = simultanea.tentar(9);
assert.deepEqual(laranja, { cobra: 3, bloqueador: null, aguarda: [1] }, "caminho cruza a roxa que sai: espera, sem atravessar");
assert.equal(simultanea.liberada(laranja), false);
// PIL-P03-08 (Presidente, 16/12/2026): espera com aviso específico, na faixa de status do bloqueio.
assert.equal(avisoEspera(laranja), "A laranja espera a roxa sair.");
assert.equal(avisoEspera(rosa), null, "saída livre e distinta não tem aviso");
assert.equal(avisoEspera({ cobra: 0, bloqueador: null, aguarda: [1, 2] }), "A azul espera a roxa e a dourada saírem.");
assert.equal(simultanea.finalizar(laranja), false, "não sai antes de a roxa deixar o tabuleiro");
assert.equal(simultanea.finalizar(rosa), true, "a rosa termina antes da roxa");
assert.equal(simultanea.finalizar(rosa), false, "sem remoção dupla");
assert.equal(simultanea.finalizar(roxaSaindo), true);
assert.equal(simultanea.liberada(laranja), true);
assert.equal(simultanea.finalizar(laranja), true);
assert.deepEqual(simultanea.restantes(), [0, 2, 4]);
const dourada = simultanea.tentar(56);
const azulEspera = simultanea.tentar(43);
assert.deepEqual(azulEspera, { cobra: 0, bloqueador: null, aguarda: [2] }, "a dourada já saindo não bloqueia; a azul espera");
simultanea.interromper();
assert.deepEqual(simultanea.emSaida(), [], "pausa desfaz todas as saídas em andamento");
assert.equal(simultanea.finalizar(dourada), false);
assert.equal(simultanea.finalizar(azulEspera), false);
assert.deepEqual(simultanea.restantes(), [0, 2, 4]);
simultanea.reiniciar();
assert.equal(simultanea.restantes().length, 6);
let concluidas = 0;
const lote = [17, 15, 56, 34].map((casa) => simultanea.tentar(casa));
assert.ok(lote.every((t) => t && t.bloqueador === null));
for (const t of lote) if (simultanea.finalizar(t)) concluidas += 1;
for (const casa of [19, 43]) {
  const t = simultanea.tentar(casa);
  if (simultanea.finalizar(t)) concluidas += 1;
  if (simultanea.finalizar(t)) concluidas += 1;
}
assert.equal(concluidas, 6, "cada cobra sai uma única vez");
assert.deepEqual(simultanea.restantes(), []);
assert.equal(simultanea.tentar(43), null, "partida concluída não aceita toque");

// PILOTO-01 14l: teste de solução na regra da partida. Tocando só na cauda, cada rodada libera ao menos uma cobra
// até esvaziar a grade, nos 120 tabuleiros; toque em cobra bloqueada não tira ninguém.
let jogados = 0;
for (const fase of jogo.fases) {
  for (const nivel of NIVEIS_JOGO) {
    for (const [i, cobras] of configDoNivel(fase.configuracao, nivel).cenarios.entries()) {
      const jogada = criarPartida(cobras);
      while (jogada.restantes().length) {
        const antes = jogada.restantes();
        for (const cobra of antes) {
          const saida = jogada.tentar(cobras[cobra].at(-1));
          if (saida.bloqueador === null) assert.equal(jogada.finalizar(saida), true);
        }
        assert.ok(jogada.restantes().length < antes.length, `${nivel} fase ${fase.numero} v${i + 1}: sem saída possível`);
      }
      jogados += 1;
    }
  }
}
assert.equal(jogados, 120);
console.log("COB-ACE: 15 fases, Médio=6, referência, bloqueio, saídas simultâneas, espera, pausa, reinício e solução dos 120 tabuleiros.");
