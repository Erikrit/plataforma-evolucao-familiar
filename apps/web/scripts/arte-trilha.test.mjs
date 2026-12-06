/**
 * Arte da Trilha das Estrelas em código (V2-PALCO, ticket 03; PAL-09, PAL-10 e PAL-ACE-09).
 * As funções de desenho recebem um pincel falso que grava as formas: o cenário e a raposa são
 * conferidos por geometria, sem o palco nem o PixiJS.
 * Rodar: npm run test -w @pef/web
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { gzipSync } from "node:zlib";
import ts from "typescript";

function transpilar(caminho) {
  const fonte = readFileSync(new URL(caminho, import.meta.url), "utf8");
  return ts.transpileModule(fonte, {
    compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
  }).outputText;
}

const comoUrl = (js) => `data:text/javascript;base64,${Buffer.from(js).toString("base64")}`;
const PINCEL = "../src/componentes/desenvolvimento/jogos/arte/pincel.ts";
const urlPincel = comoUrl(transpilar(PINCEL));

/** Módulo de arte com o `./pincel` (única dependência em tempo de execução) resolvido. */
async function carregar(caminho) {
  return import(comoUrl(transpilar(caminho).replaceAll('from "./pincel"', `from "${urlPincel}"`)));
}

const CENARIO = "../src/componentes/desenvolvimento/jogos/arte/cenario-trilha.ts";
const RAPOSA = "../src/componentes/desenvolvimento/jogos/arte/raposa.ts";
const { CAMADAS_TRILHA, CORTE_LATERAL, clareiraDe, luaDe, PALETA_TRILHA } = await carregar(CENARIO);
const { RIG_RAPOSA, CORES_RAPOSA } = await carregar(RAPOSA);

/** Pincel falso: grava cada forma com o preenchimento que a fecha (semântica do Graphics do Pixi). */
function pincelFalso() {
  const formas = [];
  let abertas = [];
  const forma = (tipo) => (...args) => {
    abertas.push({ tipo, args });
    return pincel;
  };
  const pincel = {
    formas,
    rect: forma("rect"),
    roundRect: forma("roundRect"),
    circle: forma("circle"),
    ellipse: forma("ellipse"),
    poly: forma("poly"),
    fill(estilo) {
      for (const f of abertas) formas.push({ ...f, fill: estilo });
      abertas = [];
      return pincel;
    },
    stroke() {
      return pincel;
    },
  };
  return pincel;
}

const corDe = (fill) => (typeof fill === "number" ? fill : fill.color);
const alfaDe = (fill) => (typeof fill === "number" ? 1 : (fill.alpha ?? 1));

function contem(forma, [x, y]) {
  const a = forma.args;
  switch (forma.tipo) {
    case "circle":
      return (x - a[0]) ** 2 + (y - a[1]) ** 2 <= a[2] ** 2;
    case "ellipse":
      return ((x - a[0]) / a[2]) ** 2 + ((y - a[1]) / a[3]) ** 2 <= 1;
    case "rect":
    case "roundRect": {
      const [rx, ry, w, h, raio = 0] = a;
      if (x < rx || x > rx + w || y < ry || y > ry + h) return false;
      const cx = Math.min(Math.max(x, rx + raio), rx + w - raio);
      const cy = Math.min(Math.max(y, ry + raio), ry + h - raio);
      return (x - cx) ** 2 + (y - cy) ** 2 <= raio ** 2;
    }
    case "poly": {
      const p = a[0];
      let dentro = false;
      for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) {
        const [xi, yi, xj, yj] = [p[i], p[i + 1], p[j], p[j + 1]];
        if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) dentro = !dentro;
      }
      return dentro;
    }
    default:
      throw new Error(`forma desconhecida: ${forma.tipo}`);
  }
}

function caixa(forma) {
  const a = forma.args;
  switch (forma.tipo) {
    case "circle":
      return [a[0] - a[2], a[1] - a[2], a[0] + a[2], a[1] + a[2]];
    case "ellipse":
      return [a[0] - a[2], a[1] - a[3], a[0] + a[2], a[1] + a[3]];
    case "rect":
    case "roundRect":
      return [a[0], a[1], a[0] + a[2], a[1] + a[3]];
    case "poly": {
      const xs = a[0].filter((_, k) => k % 2 === 0);
      const ys = a[0].filter((_, k) => k % 2 === 1);
      return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
    }
  }
}

const cruza = ([a0, a1, a2, a3], [b0, b1, b2, b3]) => a0 < b2 && b0 < a2 && a1 < b3 && b1 < a3;

function desenharPeca(peca) {
  const pincel = pincelFalso();
  peca.desenhar(pincel);
  // Só formas opacas contam como cobertura: sombra e brilho translúcidos não fecham vão.
  return pincel.formas.filter((f) => alfaDe(f.fill) >= 1);
}

const cobre = (formas, ponto) => formas.some((f) => contem(f, ponto));
const girar = ([x, y], graus) => {
  const r = (graus * Math.PI) / 180;
  return [x * Math.cos(r) - y * Math.sin(r), x * Math.sin(r) + y * Math.cos(r)];
};

function luminancia(cor) {
  const canal = (c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * canal((cor >> 16) & 255) + 0.7152 * canal((cor >> 8) & 255) + 0.0722 * canal(cor & 255);
}
const contraste = (a, b) => {
  const [l1, l2] = [luminancia(a), luminancia(b)].sort((x, y) => y - x);
  return (l1 + 0.05) / (l2 + 0.05);
};

// ---------- Raposa ----------

const PECAS_DO_DOSSIE = {
  corpo: 0,
  cabeca: 15,
  orelhaEsquerda: 25,
  orelhaDireita: 25,
  olhosAbertos: 0,
  olhosFechados: 0,
  boca: 0,
  caudaBase: 25,
  caudaMeio: 25,
  caudaPonta: 25,
  pataDianteiraFundo: 35,
  pataDianteiraFrente: 35,
  pataTraseiraFundo: 35,
  pataTraseiraFrente: 35,
};
const peca = (id) => RIG_RAPOSA.find((p) => p.peca === id);

test("o rig da raposa tem as 14 peças do dossiê, com os limites de giro do contrato", () => {
  assert.deepEqual(Object.fromEntries(RIG_RAPOSA.map((p) => [p.peca, p.giroMax])), PECAS_DO_DOSSIE);
  assert.equal(peca("corpo").pai, null);
  assert.deepEqual(
    ["caudaBase", "caudaMeio", "caudaPonta"].map((id) => peca(id).pai),
    ["corpo", "caudaBase", "caudaMeio"],
  );
});

test("olhos fechados usam o mesmo encaixe dos abertos", () => {
  assert.equal(peca("olhosFechados").pai, peca("olhosAbertos").pai);
  assert.deepEqual(peca("olhosFechados").pivo, peca("olhosAbertos").pivo);
});

test("cada peça desenha ao menos uma forma opaca a partir do próprio pivô", () => {
  for (const p of RIG_RAPOSA) assert.ok(desenharPeca(p).length > 0, p.peca);
});

test("girar cada peça até o limite do dossiê não abre vão na emenda", () => {
  for (const filha of RIG_RAPOSA.filter((p) => p.pai && p.giroMax > 0)) {
    const pai = desenharPeca(peca(filha.pai));
    const formasFilha = desenharPeca(filha);
    const [px, py] = filha.pivo;
    const r = filha.raioEmenda;
    assert.ok(r >= 3, `${filha.peca}: emenda de pelo menos 3 unidades (3 px a 90 px de altura)`);
    // Anel da emenda e o centro, em coordenadas da filha.
    const anel = [[0, 0], ...Array.from({ length: 24 }, (_, k) => girar([r, 0], k * 15))];
    for (const giro of [-filha.giroMax, 0, filha.giroMax]) {
      for (const ponto of anel) {
        const noPai = girar(ponto, giro);
        assert.ok(cobre(pai, [noPai[0] + px, noPai[1] + py]), `${filha.peca} a ${giro}°: pai não cobre ${ponto}`);
        const meio = [ponto[0] / 2, ponto[1] / 2];
        assert.ok(cobre(formasFilha, meio), `${filha.peca}: a peça não se ancora na emenda em ${meio}`);
      }
    }
  }
});

function silhueta() {
  // Pose neutra: posição absoluta de cada peça somando os pivôs da cadeia.
  const origem = (p) => (p.pai ? origem(peca(p.pai)).map((v, k) => v + p.pivo[k]) : [0, 0]);
  const caixas = RIG_RAPOSA.filter((p) => p.peca !== "olhosFechados").flatMap((p) => {
    const [ox, oy] = origem(p);
    return desenharPeca(p).map((f) => {
      const [x0, y0, x1, y1] = caixa(f);
      return [x0 + ox, y0 + oy, x1 + ox, y1 + oy];
    });
  });
  return [0, 1, 2, 3].map((k) => (k < 2 ? Math.min : Math.max)(...caixas.map((c) => c[k])));
}

test("em pose neutra a raposa mede cerca de 90 unidades de altura, voltada para a direita", () => {
  const [x0, y0, x1, y1] = silhueta();
  const altura = y1 - y0;
  assert.ok(altura >= 80 && altura <= 100, `altura ${altura}`);
  assert.ok(x1 - x0 > altura, "vista lateral: mais comprida que alta");
  const cabeca = peca("cabeca").pivo[0];
  assert.ok(cabeca > 0 && peca("caudaBase").pivo[0] < 0, "cabeça à direita, cauda à esquerda");
});

test("o contorno destaca a silhueta sobre a clareira lilás e sobre o céu azul-noite", () => {
  assert.ok(contraste(CORES_RAPOSA.contorno, PALETA_TRILHA.chao) >= 3);
  assert.ok(contraste(CORES_RAPOSA.pelagem, PALETA_TRILHA.ceuAlto) >= 3);
});

test("as patas ao fundo são um tom mais escuras que as da frente", () => {
  for (const par of [["pataDianteiraFundo", "pataDianteiraFrente"], ["pataTraseiraFundo", "pataTraseiraFrente"]]) {
    const [fundo, frente] = par.map((id) => luminancia(corDe(desenharPeca(peca(id))[0].fill)));
    assert.ok(fundo < frente, par.join(" < "));
  }
});

// ---------- Cenário ----------

const MUNDOS = [
  { largura: 400, altura: 800 },
  { largura: 390, altura: 844 },
  { largura: 400, altura: 600 },
];

function desenharCamada(camada, mundo) {
  const pincel = pincelFalso();
  camada.desenhar(pincel, mundo);
  return pincel.formas;
}

test("o cenário tem as cinco camadas do dossiê, de trás para frente, com paralaxe crescente", () => {
  assert.deepEqual(
    CAMADAS_TRILHA.map((c) => c.id),
    ["ceu", "montanhas", "pinheiros", "chao", "primeiroPlano"],
  );
  const fatores = CAMADAS_TRILHA.map((c) => c.paralaxe);
  for (let k = 1; k < fatores.length; k += 1) assert.ok(fatores[k] >= fatores[k - 1], "paralaxe cresce para frente");
  assert.ok(fatores[0] >= 0 && fatores.at(-1) <= 1);
});

test("toda camada desenha formas dentro do mundo, em retrato de qualquer proporção", () => {
  for (const mundo of MUNDOS) {
    for (const camada of CAMADAS_TRILHA) {
      const formas = desenharCamada(camada, mundo);
      assert.ok(formas.length > 0, `${camada.id} vazia`);
      for (const f of formas) assert.ok(cruza(caixa(f), [0, 0, mundo.largura, mundo.altura]), `${camada.id} fora do mundo`);
    }
  }
});

test("a clareira central fica livre: nenhuma camada além do chão desenha nela", () => {
  for (const mundo of MUNDOS) {
    const zona = clareiraDe(mundo);
    assert.ok(zona.x0 >= mundo.largura * 0.15 && zona.x1 <= mundo.largura * 0.85);
    assert.ok(zona.y1 - zona.y0 >= mundo.altura * 0.4, "clareira ocupa boa parte da tela");
    const area = [zona.x0, zona.y0, zona.x1, zona.y1];
    for (const camada of CAMADAS_TRILHA.filter((c) => c.id !== "ceu" && c.id !== "chao")) {
      for (const f of desenharCamada(camada, mundo)) {
        assert.ok(!cruza(caixa(f), area), `${camada.id} invade a clareira com ${f.tipo} ${JSON.stringify(f.args)}`);
      }
    }
  }
});

test("o chão da clareira é lilás e uniforme, sem manchas", () => {
  for (const mundo of MUNDOS) {
    const cores = new Set(desenharCamada(CAMADAS_TRILHA.find((c) => c.id === "chao"), mundo).map((f) => corDe(f.fill)));
    assert.deepEqual([...cores], [PALETA_TRILHA.chao]);
  }
});

test("uma silhueta laranja e uma estrela amarela leem bem sobre a clareira", () => {
  assert.ok(contraste(0xffd23f, PALETA_TRILHA.chao) >= 1.8, "estrela sobre o chão");
  assert.ok(contraste(CORES_RAPOSA.contorno, PALETA_TRILHA.chao) >= 3, "contorno da raposa sobre o chão");
});

test("lua e montanhas continuam visíveis depois de cortar 16% de cada lateral", () => {
  for (const mundo of MUNDOS) {
    assert.equal(CORTE_LATERAL, 0.16, "corte do dossiê §3");
    const [x0, x1] = [mundo.largura * 0.16, mundo.largura * 0.84];
    const lua = luaDe(mundo);
    assert.ok(lua.x - lua.raio >= x0 && lua.x + lua.raio <= x1, "lua inteira no recorte");
    assert.ok(lua.x > mundo.largura / 2, "lua no alto à direita");
    assert.ok(lua.y < clareiraDe(mundo).y0, "lua acima da clareira");
    const picos = desenharCamada(CAMADAS_TRILHA.find((c) => c.id === "montanhas"), mundo)
      .filter((f) => f.tipo === "poly")
      .map((f) => caixa(f))
      .filter(([cx0, , cx1]) => cx0 < x1 && cx1 > x0);
    assert.ok(picos.length >= 2, "ao menos duas montanhas no recorte");
  }
});

test("com horizonte dado (borda do campo no palco, V2-PALCO 04), lua, montanhas e pinheiros ficam no céu", () => {
  for (const mundo of [
    { largura: 300, altura: 650, horizonte: 120 },
    { largura: 300, altura: 520, horizonte: 60 },
    { largura: 700, altura: 400, horizonte: 70 },
  ]) {
    const h = mundo.horizonte;
    const lua = luaDe(mundo);
    assert.ok(lua.y + lua.raio < h, `lua abaixo do horizonte em ${JSON.stringify(mundo)}`);
    for (const id of ["montanhas", "pinheiros"]) {
      for (const f of desenharCamada(CAMADAS_TRILHA.find((c) => c.id === id), mundo).filter((f) => f.tipo === "poly")) {
        const [, y0, , y1] = caixa(f);
        assert.ok(y0 >= -1 && y1 <= h + 1.5, `${id} fora do céu: ${y0}..${y1} (horizonte ${h})`);
      }
    }
    const chao = desenharCamada(CAMADAS_TRILHA.find((c) => c.id === "chao"), mundo)[0];
    assert.deepEqual(chao.args, [0, h, mundo.largura, mundo.altura - h], "o chão começa no horizonte e vai até o pé do mundo");
  }
});

// ---------- Peso e créditos ----------

test("peso do módulo: cenário até 250 kB e raposa até 80 kB (PAL-10), comprimidos", () => {
  // Medida pelo alto: código transpilado sem minificar, com o pincel somado a cada parte.
  const peso = (caminho) => gzipSync(transpilar(caminho) + transpilar(PINCEL)).length;
  const cenario = peso(CENARIO);
  const raposa = peso(RAPOSA);
  console.log(`peso gzip: cenário ${cenario} B, raposa ${raposa} B`);
  assert.ok(cenario <= 250 * 1024, `cenário ${cenario} B`);
  assert.ok(raposa <= 80 * 1024, `raposa ${raposa} B`);
});

test("CREDITOS.md registra cenário e raposa como autoria própria, em código (PAL-ACE-09)", () => {
  const creditos = readFileSync(new URL("../../../CREDITOS.md", import.meta.url), "utf8");
  const secao = creditos.slice(creditos.indexOf("## Imagens dos jogos"));
  const elementos = [
    "Céu e estrelas da Trilha",
    "Lua cheia da Trilha",
    "Montanhas, brilho do horizonte e névoa da Trilha",
    "Pinheiros da Trilha",
    "Clareira da Trilha",
    "Cristais da Trilha",
    "Cogumelos da Trilha",
    "Folhagem da Trilha",
    "Raposa do Bosque",
  ];
  for (const nome of elementos) {
    const linha = secao.split("\n").find((l) => l.startsWith(`| ${nome}`));
    assert.ok(linha, `linha de ${nome}`);
    assert.match(linha, /autoria própria, em código/i);
    assert.match(linha, /arte\/(cenario-trilha|raposa)\.ts/);
  }
});
