/**
 * Biblioteca `vida` (V2-PALCO, ticket 04; PAL-06, PAL-ACE-04 e PAL-ACE-05): pose da raposa
 * (ociosa, marcha, pulo da coleta, alegria), partículas, cintilar, paralaxe e vaga-lumes.
 * Conferida sem o PixiJS: são só números no tempo.
 * Rodar: npm run test -w @pef/web
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import ts from "typescript";

const comoUrl = (js) => `data:text/javascript;base64,${Buffer.from(js).toString("base64")}`;
function transpilar(caminho) {
  const fonte = readFileSync(new URL(caminho, import.meta.url), "utf8");
  return ts.transpileModule(fonte, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } }).outputText;
}
const urlPincel = comoUrl(transpilar("../src/componentes/desenvolvimento/jogos/arte/pincel.ts"));
const { RIG_RAPOSA } = await import(
  comoUrl(transpilar("../src/componentes/desenvolvimento/jogos/arte/raposa.ts").replaceAll('from "./pincel"', `from "${urlPincel}"`)),
);
const vida = await import(comoUrl(transpilar("../src/componentes/desenvolvimento/jogos/vida/vida.ts")));
const { poseRaposa, explosaoDeColeta, poeiraDePasso, avancarParticulas, alfaDaParticula, cintilar, deslocamentoParalaxe, vagalume, suavizar } = vida;

const parada = (relogio, extra = {}) => ({ relogio, andando: false, desdeColeta: null, alegre: false, reduzido: false, ...extra });
const amostras = (de, ate, passo) => Array.from({ length: Math.round((ate - de) / passo) }, (_, k) => de + k * passo);

test("suavizar vai de 0 a 1 sem sair do intervalo", () => {
  assert.equal(suavizar(0), 0);
  assert.equal(suavizar(1), 1);
  assert.ok(Math.abs(suavizar(0.5) - 0.5) < 1e-12);
  for (const t of amostras(0, 1, 0.05)) assert.ok(suavizar(t) >= 0 && suavizar(t) <= 1);
});

test("ociosa: respira, balança a cauda e as patas ficam paradas", () => {
  const poses = amostras(0, 6, 0.1).map((t) => poseRaposa(parada(t)));
  const escalas = poses.map((p) => p.corpo.escalaY);
  assert.ok(Math.max(...escalas) - Math.min(...escalas) >= 0.02, "respiração visível");
  const cauda = poses.map((p) => p.giros.caudaBase);
  assert.ok(Math.max(...cauda) - Math.min(...cauda) >= 10, "cauda balança");
  const orelha = poses.map((p) => p.giros.orelhaDireita);
  assert.ok(Math.max(...orelha) - Math.min(...orelha) > 0, "orelha mexe");
  for (const p of poses) assert.equal(p.giros.pataDianteiraFrente, 0);
});

test("pisca de vez em quando: pelo menos duas vezes em 10 s, de olhos fechados menos de 10% do tempo", () => {
  const fechados = amostras(0, 10, 0.01).map((t) => poseRaposa(parada(t)).olhosFechados);
  const piscadas = fechados.filter((f, k) => f && !fechados[k - 1]).length;
  assert.ok(piscadas >= 2, `piscadas: ${piscadas}`);
  assert.ok(fechados.filter(Boolean).length / fechados.length < 0.1);
});

test("marcha em diagonal: dianteira da frente com traseira do fundo, oposta às outras duas", () => {
  const poses = amostras(0, 2, 0.02).map((t) => poseRaposa(parada(t, { andando: true })));
  const amplitude = Math.max(...poses.map((p) => Math.abs(p.giros.pataDianteiraFrente)));
  assert.ok(amplitude >= 20, `amplitude da passada: ${amplitude}`);
  for (const { giros } of poses) {
    assert.ok(Math.abs(giros.pataDianteiraFrente - giros.pataTraseiraFundo) < 1e-9);
    assert.ok(Math.abs(giros.pataDianteiraFundo - giros.pataTraseiraFrente) < 1e-9);
    assert.ok(Math.abs(giros.pataDianteiraFrente + giros.pataDianteiraFundo) < 1e-9);
  }
});

test("nenhum giro passa do limite da peça no rig, em qualquer estado", () => {
  const limites = Object.fromEntries(RIG_RAPOSA.map((p) => [p.peca, p.giroMax]));
  const estados = [{}, { andando: true }, { alegre: true }, { desdeColeta: 0.1 }, { desdeColeta: 0.3 }, { andando: true, alegre: true }];
  for (const extra of estados) {
    for (const t of amostras(0, 8, 0.05)) {
      for (const [peca, giro] of Object.entries(poseRaposa(parada(t, extra)).giros)) {
        assert.ok(peca in limites, `peça desconhecida: ${peca}`);
        assert.ok(Math.abs(giro) <= limites[peca] + 1e-9, `${peca} girou ${giro}° (limite ${limites[peca]}°)`);
      }
    }
  }
});

test("pulo da coleta: antecipação encolhe, no alto estica e sobe, depois volta ao chão", () => {
  const antes = poseRaposa(parada(1, { desdeColeta: 0.04 }));
  assert.ok(antes.corpo.escalaY < 0.97 && antes.corpo.dy === 0, "agacha antes de pular");
  const alto = poseRaposa(parada(1, { desdeColeta: 0.25 }));
  assert.ok(alto.corpo.dy < -4, `sobe: ${alto.corpo.dy}`);
  assert.ok(alto.corpo.escalaY > 1.03, "estica no ar");
  assert.ok(alto.sombra.escala < 0.9, "a sombra encolhe com a altura");
  const depois = poseRaposa(parada(1, { desdeColeta: 0.8 }));
  assert.equal(depois.corpo.dy, 0);
  assert.equal(depois.sombra.escala, 1);
});

test("alegria mostra a boca; sem alegria, boca fechada", () => {
  assert.equal(poseRaposa(parada(2, { alegre: true })).boca, true);
  assert.equal(poseRaposa(parada(2)).boca, false);
});

test("movimento reduzido (PAL-ACE-05): pose neutra e parada em qualquer instante, olhos abertos, alegria legível", () => {
  for (const t of amostras(0, 5, 0.07)) {
    for (const extra of [{}, { andando: true }, { desdeColeta: 0.25 }]) {
      const pose = poseRaposa(parada(t, { reduzido: true, ...extra }));
      assert.ok(Object.values(pose.giros).every((g) => g === 0));
      assert.deepEqual(pose.corpo, { dy: 0, escalaX: 1, escalaY: 1 });
      assert.equal(pose.olhosFechados, false);
    }
  }
  assert.equal(poseRaposa(parada(1, { reduzido: true, alegre: true })).boca, true);
});

test("explosão da coleta: faíscas saem do ponto para todos os lados e somem", () => {
  const faiscas = explosaoDeColeta(50, 80);
  assert.ok(faiscas.length >= 8);
  assert.ok(faiscas.every((p) => p.x === 50 && p.y === 80));
  const quadrantes = new Set(faiscas.map((p) => `${Math.sign(p.vx)}${Math.sign(p.vy)}`));
  assert.ok(quadrantes.size >= 4, "espalha em pelo menos quatro direções");
  let vivas = avancarParticulas(faiscas, 0.1);
  assert.equal(vivas.length, faiscas.length);
  assert.ok(vivas.some((p) => p.x !== 50 || p.y !== 80), "andaram");
  assert.ok(vivas.every((p) => alfaDaParticula(p) < 1 && alfaDaParticula(p) > 0));
  for (let k = 0; k < 30; k += 1) vivas = avancarParticulas(vivas, 0.1);
  assert.equal(vivas.length, 0, "todas somem em 3 s");
});

test("poeira de passo: nuvem pequena que sobe e some", () => {
  const poeira = poeiraDePasso(10, 20);
  assert.ok(poeira.length >= 2 && poeira.length <= 5);
  const depois = avancarParticulas(poeira, 0.1);
  assert.ok(depois.every((p) => p.y < 20));
});

test("cintilar: brilho entre 0,35 e 1, cada estrela num ritmo", () => {
  const a = amostras(0, 4, 0.05).map((t) => cintilar(t, 0));
  assert.ok(Math.min(...a) >= 0.35 && Math.max(...a) <= 1);
  assert.ok(Math.max(...a) - Math.min(...a) > 0.3);
  assert.notEqual(cintilar(1, 0), cintilar(1, 3));
});

test("paralaxe lenta: a camada da frente anda mais que o céu, dentro da amplitude", () => {
  const frente = amostras(0, 20, 0.1).map((t) => deslocamentoParalaxe(t, 1, 6));
  const ceu = amostras(0, 20, 0.1).map((t) => deslocamentoParalaxe(t, 0.05, 6));
  assert.ok(Math.max(...frente.map(Math.abs)) <= 6 + 1e-9);
  assert.ok(Math.max(...frente) > 3 * Math.max(...ceu));
});

test("vaga-lume vagueia dentro da área e acende e apaga", () => {
  const area = { x: 10, y: 20, largura: 100, altura: 50 };
  const pontos = amostras(0, 30, 0.1).map((t) => vagalume(t, 2, area));
  for (const p of pontos) {
    assert.ok(p.x >= 10 && p.x <= 110 && p.y >= 20 && p.y <= 70, `fora: ${p.x},${p.y}`);
    assert.ok(p.alfa >= 0 && p.alfa <= 1);
  }
  assert.ok(new Set(pontos.map((p) => Math.round(p.x))).size > 10, "anda");
});
