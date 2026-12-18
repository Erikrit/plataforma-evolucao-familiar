#!/usr/bin/env node
/**
 * Canais do Jardim — gerador dos cenários dos quatro níveis (PILOTO-01, ticket 13; PIL-P04-02).
 *
 * Determinístico: a mesma semente dá sempre o mesmo cenário. Cada cenário nasce da rede de canos que
 * a solução usa (nascente → canteiros), recebe comportas, armadilhas e caminhos alternativos conforme
 * o perfil da fase, e só é aceito se o motor (`canais/motor.ts`, o mesmo do tabuleiro) confirma:
 * resolúvel dentro do reservatório, não começa resolvido, no máximo duas soluções, e as medidas pedidas
 * pela matriz de progressão. A fase também precisa crescer, pela régua, sobre a fase anterior do mesmo
 * nível e sobre a mesma fase do nível de baixo.
 *
 * A busca leva alguns segundos; o catálogo lê a saída congelada em
 * `prisma/catalogo-jogos-canais-dados.mjs`. `--conferir` não grava: sai com 1 se os dados divergem.
 *
 *   npm run canais:gerar -w @pef/api [-- --conferir]
 */
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { fonteWeb } from "./lib-fonte-api.mjs";
import { compararProgressao } from "./lib-regua-jogos.mjs";
import { REFERENCIAS_CANAIS } from "../prisma/catalogo-jogos-canais-referencias.mjs";

const M = fonteWeb("componentes/desenvolvimento/jogos/canais/motor");
const { N, E, S, W } = M;
const destino = fileURLToPath(new URL("../prisma/catalogo-jogos-canais-dados.mjs", import.meta.url));

export const NIVEIS = ["facil", "medio", "dificil", "expert"];

/**
 * Matriz de progressão (decisão 5 do aceite da revisão v1: giro → bifurcação → comportas →
 * reservatório → trechos compartilhados → escolha entre caminhos). Por nível, as 15 fases dizem quantas
 * peças a água encontra na solução mais fácil (`decisoes`, métrica principal da régua) e o que entra:
 * canteiros, comportas no caminho (abrir), armadilhas (comporta aberta que leva ao vazamento: fechar),
 * caminho alternativo que o reservatório elimina e a fração dos canos que começam girados.
 */
const D = {
  facil: [5, 6, 8, 8, 9, 9, 10, 10, 11, 11, 12, 12, 13, 13, 14],
  medio: [8, 9, 9, 10, 10, 11, 11, 12, 12, 13, 13, 14, 14, 15, 15],
  dificil: [9, 10, 10, 11, 11, 12, 12, 13, 13, 14, 14, 15, 15, 16, 16],
  expert: [10, 11, 11, 12, 12, 13, 13, 14, 14, 15, 15, 16, 16, 17, 17],
};

/** Conceitos por trecho de fases (índice 0–14). */
function conceitos(nivel, i) {
  if (nivel === "facil") {
    if (i < 2) return { canteiros: [1, 1], caminho: 0, armadilhas: 0, alternativo: false, girados: 0.7 };
    if (i < 4) return { canteiros: [2, 2], caminho: 0, armadilhas: 0, alternativo: false, girados: 0.7 };
    if (i < 7) return { canteiros: [1, 2], caminho: [1, 1], armadilhas: [0, 1], comporta: true, alternativo: false, girados: 0.7 };
    if (i < 10) return { canteiros: [1, 2], caminho: [0, 1], armadilhas: [0, 1], comporta: true, alternativo: true, girados: 0.75 };
    if (i < 13) return { canteiros: [3, 3], caminho: [0, 1], armadilhas: [0, 1], comporta: true, alternativo: false, girados: 0.75 };
    return { canteiros: [2, 3], caminho: [0, 1], armadilhas: [0, 1], comporta: true, alternativo: true, escolha: true, girados: 0.8 };
  }
  const base = { medio: 0.8, dificil: 0.85, expert: 0.9 }[nivel];
  if (i < 5) {
    return nivel === "medio"
      ? { canteiros: [2, 2], caminho: [1, 1], armadilhas: [0, 1], comporta: true, alternativo: false, girados: base }
      : { canteiros: [2, 2], caminho: [0, 1], armadilhas: [1, 1], comporta: true, alternativo: true, girados: base };
  }
  if (i < 10) return { canteiros: [2, 3], caminho: [0, 1], armadilhas: [1, 1], comporta: true, alternativo: true, girados: base };
  return { canteiros: [3, 3], caminho: [0, 1], armadilhas: [1, 2], comporta: true, alternativo: true, escolha: nivel !== "medio", girados: base };
}

/* ---------- PRNG determinístico ---------- */
function mulberry32(semente) {
  let a = semente >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const entre = (rnd, [a, b]) => a + Math.floor(rnd() * (b - a + 1));
const qualquer = (rnd, lista) => lista[Math.floor(rnd() * lista.length)];
function embaralhar(rnd, lista) {
  const l = [...lista];
  for (let i = l.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [l[i], l[j]] = [l[j], l[i]];
  }
  return l;
}

/* ---------- Rede ---------- */
const k = (x, y) => `${x},${y}`;
const dirDe = (a, b) => M.DIRS.find((d) => a[0] + d.dx === b[0] && a[1] + d.dy === b[1]);
const vizinhos = ([x, y]) => M.DIRS.map((d) => [x + d.dx, y + d.dy]);
const naArea = ([x, y]) => x >= 1 && x <= 4 && y >= 0 && y < M.ALTURA;

/** Caminho simples de `de` até `ate` dentro da área livre, com comprimento-alvo aproximado. */
function caminho(rnd, de, ate, livre, alvo) {
  let melhor = null;
  let passos = 0;
  const visto = new Set([k(...de)]);
  const atual = [de];
  function dfs() {
    if (++passos > 4000) return;
    const ultimo = atual.at(-1);
    if (ultimo[0] === ate[0] && ultimo[1] === ate[1]) {
      if (!melhor || Math.abs(atual.length - alvo) < Math.abs(melhor.length - alvo)) melhor = [...atual];
      return;
    }
    if (melhor && melhor.length === alvo) return;
    const resta = Math.abs(ultimo[0] - ate[0]) + Math.abs(ultimo[1] - ate[1]);
    if (atual.length + resta > alvo + 2) return;
    for (const v of embaralhar(rnd, vizinhos(ultimo))) {
      const kv = k(...v);
      if (visto.has(kv) || !livre(v)) continue;
      visto.add(kv);
      atual.push(v);
      dfs();
      atual.pop();
      visto.delete(kv);
      if (melhor && melhor.length === alvo) return;
    }
  }
  dfs();
  return melhor;
}

/** Monta um cenário candidato com o perfil dado; `null` se a rede não coube. */
function montar(rnd, perfil) {
  const fy = entre(rnd, [1, 3]);
  const fonte = [0, fy];
  const linhas = embaralhar(rnd, [0, 1, 2, 3, 4]).slice(0, perfil.canteiros).sort((a, b) => a - b);
  const ligacoes = new Map(); // casa → máscara
  const tipo = new Map(); // casa → "cano" | "fixo" | "comporta"
  const ligar = (a, b) => {
    const d = dirDe(a, b);
    ligacoes.set(k(...a), (ligacoes.get(k(...a)) ?? 0) | d.bit);
    ligacoes.set(k(...b), (ligacoes.get(k(...b)) ?? 0) | d.op);
  };
  /** Casas vazias por onde uma armadilha vaza: nenhuma peça entra nelas depois. */
  const reservadas = new Set();
  const ocupada = (c) => ligacoes.has(k(...c)) || reservadas.has(k(...c));
  const canteiros = linhas.map((y) => [5, y]);
  const rede = []; // casas da rede, sem nascente e canteiros

  // Tronco: nascente → primeiro canteiro.
  const alvos = embaralhar(rnd, canteiros);
  const primeiro = alvos[0];
  const tronco = caminho(rnd, [1, fy], [4, primeiro[1]], (c) => naArea(c), perfil.comprimento);
  if (!tronco) return null;
  ligar(fonte, tronco[0]);
  for (let i = 1; i < tronco.length; i++) ligar(tronco[i - 1], tronco[i]);
  ligar(tronco.at(-1), primeiro);
  rede.push(...tronco);

  // Ramais: de uma casa reta da rede até cada outro canteiro (bifurcação girável).
  for (const alvo of alvos.slice(1)) {
    const fim = [4, alvo[1]];
    let feito = false;
    for (const origem of embaralhar(rnd, rede)) {
      if (M.lados(ligacoes.get(k(...origem))) !== 2) continue;
      for (const v of embaralhar(rnd, vizinhos(origem))) {
        if (!naArea(v) || ocupada(v)) continue;
        if (ocupada(fim) && !(v[0] === fim[0] && v[1] === fim[1])) continue;
        const ramal = caminho(rnd, v, fim, (c) => naArea(c) && !ocupada(c), Math.abs(v[0] - 4) + Math.abs(v[1] - alvo[1]) + 1 + entre(rnd, [0, 2]));
        if (!ramal) continue;
        ligar(origem, ramal[0]);
        for (let i = 1; i < ramal.length; i++) ligar(ramal[i - 1], ramal[i]);
        ligar(ramal.at(-1), alvo);
        rede.push(...ramal);
        feito = true;
        break;
      }
      if (feito) break;
    }
    if (!feito) return null;
  }
  for (const c of rede) tipo.set(k(...c), M.lados(ligacoes.get(k(...c))) === 4 ? "fixo" : "cano");

  const retas = () => embaralhar(rnd, rede.filter((c) => {
    const m = ligacoes.get(k(...c));
    return tipo.get(k(...c)) === "cano" && (m === (N | S) || m === (E | W));
  }));
  const comportasCaminho = [];
  for (const c of retas().slice(0, perfil.caminho)) {
    tipo.set(k(...c), "comporta");
    comportasCaminho.push(k(...c));
  }

  // Caminho alternativo até uma segunda entrada de um canteiro (por cima ou por baixo, pela coluna 5).
  const alternativas = [];
  if (perfil.alternativo) {
    let feito = false;
    for (const alvo of embaralhar(rnd, canteiros)) {
      for (const lado of embaralhar(rnd, [-1, 1])) {
        const porta = [5, alvo[1] + lado];
        if (porta[1] < 0 || porta[1] >= M.ALTURA || ocupada(porta)) continue;
        for (const origem of embaralhar(rnd, rede)) {
          if (tipo.get(k(...origem)) !== "cano" || M.lados(ligacoes.get(k(...origem))) !== 2) continue;
          for (const v of embaralhar(rnd, vizinhos(origem))) {
            if (!naArea(v) || ocupada(v)) continue;
            const livre = (c) => (naArea(c) || (c[0] === 5 && c[1] === porta[1])) && !ocupada(c);
            const extra = perfil.escolha ? entre(rnd, [0, 1]) : entre(rnd, [2, 5]);
            const desvio = caminho(rnd, v, porta, livre, Math.abs(v[0] - 5) + Math.abs(v[1] - porta[1]) + 1 + extra);
            if (!desvio || desvio.length < 2) continue;
            ligar(origem, desvio[0]);
            for (let i = 1; i < desvio.length; i++) ligar(desvio[i - 1], desvio[i]);
            ligar(desvio.at(-1), alvo);
            tipo.set(k(...origem), "fixo");
            const entrada = desvio[0];
            for (const c of desvio) tipo.set(k(...c), "cano");
            // Comporta na saída do desvio e na continuação do caminho original, quando reta.
            const mEntrada = ligacoes.get(k(...entrada));
            if (mEntrada === (N | S) || mEntrada === (E | W)) tipo.set(k(...entrada), "comporta");
            else if (desvio.length > 1) {
              const seg = desvio[1];
              const mSeg = ligacoes.get(k(...seg));
              if (mSeg === (N | S) || mSeg === (E | W)) tipo.set(k(...seg), "comporta");
            }
            rede.push(...desvio);
            alternativas.push(...desvio.map((c) => k(...c)));
            feito = true;
            break;
          }
          if (feito) break;
        }
        if (feito) break;
      }
      if (feito) break;
    }
    if (!feito) return null;
  }

  // Armadilhas: fixo em T na rede + comporta aberta que leva a um vazamento.
  const armadilhas = [];
  for (let n = 0; n < perfil.armadilhas; n++) {
    let feito = false;
    for (const origem of embaralhar(rnd, rede)) {
      const ko = k(...origem);
      if (tipo.get(ko) !== "cano" || M.lados(ligacoes.get(ko)) !== 2) continue;
      for (const v of embaralhar(rnd, vizinhos(origem))) {
        if (v[0] < 1 || v[0] > 5 || v[1] < 0 || v[1] >= M.ALTURA || ocupada(v)) continue;
        if (canteiros.some(([x, y]) => x === v[0] && y === v[1])) continue;
        const d = dirDe(origem, v);
        ligar(origem, v);
        ligacoes.set(k(...v), d.op | d.bit); // reta: segue para a próxima casa, vazia ou fora da grade
        const alem = [v[0] + d.dx, v[1] + d.dy];
        if (ocupada(alem)) {
          // A reta encostaria em outra peça: desfaz.
          ligacoes.set(ko, ligacoes.get(ko) & ~d.bit);
          ligacoes.delete(k(...v));
          continue;
        }
        reservadas.add(k(...alem));
        tipo.set(ko, "fixo");
        tipo.set(k(...v), "comporta");
        armadilhas.push(k(...v));
        feito = true;
        break;
      }
      if (feito) break;
    }
    if (!feito) return null;
  }

  // Peças e montagem inicial.
  const pecas = [];
  for (const [kc, m] of ligacoes) {
    const [x, y] = kc.split(",").map(Number);
    if (x === 0 && y === fy) continue;
    if (canteiros.some(([cx, cy]) => cx === x && cy === y)) continue;
    const t = tipo.get(kc);
    if (t === "comporta") {
      const aberta = armadilhas.includes(kc) ? true : comportasCaminho.includes(kc) ? false : rnd() < 0.5;
      pecas.push({ tipo: "comporta", x, y, m, aberta });
    } else if (t === "fixo") {
      pecas.push({ tipo: "fixo", x, y, m });
    } else {
      // Peça canônica (giro 0 = máscara base); o giro inicial desalinha uma parte dos canos.
      const giro = rnd() < perfil.girados ? entre(rnd, [1, 3]) : 0;
      const base = M.girar(m, -entre(rnd, [0, 3]));
      const g0 = [0, 1, 2, 3].find((g) => M.girar(base, g) === m);
      pecas.push({ tipo: "cano", x, y, m: base, giro: (g0 + giro) % 4 });
    }
  }
  pecas.sort((a, b) => a.y - b.y || a.x - b.x);
  const mascaraCanteiro = (c) => ligacoes.get(k(...c));
  return {
    fonte: [0, fy, E],
    reservatorio: 0,
    canteiros: canteiros.map((c) => [c[0], c[1], mascaraCanteiro(c)]),
    pecas,
  };
}

/** Ajusta o reservatório à solução mais barata (+ folga) e confere o perfil. */
function fechar(candidato, perfil) {
  const todas = M.resolver({ ...candidato, reservatorio: 60 });
  if (!todas || !todas.length) return null;
  const minimo = Math.min(...todas.map((s) => s.custo));
  const fase = { ...candidato, reservatorio: minimo + perfil.folga };
  if (M.problemasDeForma(fase).length) return null;
  const med = M.medir(fase);
  if (!med || med.resolvidaNoInicio || med.solucoes < 1 || med.solucoes > 2) return null;
  if (med.decisoes !== perfil.decisoes) return null;
  if (perfil.comporta && med.comportas < 1) return null;
  if (perfil.alternativo && med.armadilhas < 1) return null;
  if (med.mudancas < Math.ceil(med.decisoes * 0.5)) return null;
  return { fase, med };
}

const chaveFase = (f) => JSON.stringify(f);
/** Medidas que a régua compara (variante mais fácil = menor de cada medida). */
const METRICAS = ["decisoes", "mudancas", "comportas", "armadilhas", "canteiros"];
const menorDe = (meds) => Object.fromEntries(METRICAS.map((m) => [m, Math.min(...meds.map((x) => x[m]))]));

/** Gera, por nível, 15 fases × 2 cenários. As referências da revisão v1 entram como variante 1. */
export function gerarCenariosCanais() {
  const saida = {};
  const vistas = new Set(Object.values(REFERENCIAS_CANAIS).map(chaveFase));
  const anteriores = {};
  for (const [n, nivel] of NIVEIS.entries()) {
    saida[nivel] = [];
    anteriores[nivel] = [];
    for (let i = 0; i < 15; i++) {
      const ref = nivel === "facil" ? REFERENCIAS_CANAIS[i + 1] : undefined;
      const conc = conceitos(nivel, i);
      const variantes = [];
      const medidas = [];
      if (ref) medidas.push(M.medir(ref));
      const alvoDecisoes = ref ? M.medir(ref).decisoes : D[nivel][i];
      let semente = (n + 1) * 1_000_003 + (i + 1) * 7919;
      let tentativas = 0;
      while (variantes.length + (ref ? 1 : 0) < 2) {
        if (++tentativas > 60_000) throw new Error(`canais:gerar — ${nivel} fase ${i + 1} sem cenário (semente ${semente})`);
        const rnd = mulberry32(semente++);
        const perfil = {
          canteiros: entre(rnd, conc.canteiros),
          caminho: Array.isArray(conc.caminho) ? entre(rnd, conc.caminho) : conc.caminho,
          armadilhas: Array.isArray(conc.armadilhas) ? entre(rnd, conc.armadilhas) : conc.armadilhas,
          alternativo: conc.alternativo,
          escolha: Boolean(conc.escolha),
          comporta: Boolean(conc.comporta),
          girados: conc.girados,
          comprimento: entre(rnd, [4, 9]),
          folga: conc.alternativo ? entre(rnd, [0, 1]) : entre(rnd, [0, 2]),
          decisoes: alvoDecisoes,
        };
        const bruto = montar(rnd, perfil);
        if (!bruto) continue;
        const pronto = fechar(bruto, perfil);
        if (!pronto || vistas.has(chaveFase(pronto.fase))) continue;
        // A fase precisa crescer sobre a anterior e sobre a mesma fase do nível de baixo (variante mais fácil).
        const juntas = menorDe([...medidas, pronto.med]);
        const antes = anteriores[nivel][i - 1];
        const abaixo = n > 0 ? anteriores[NIVEIS[n - 1]][i] : undefined;
        if (antes && compararProgressao("canais", antes, juntas).length) continue;
        if (abaixo && compararProgressao("canais", abaixo, juntas).length) continue;
        vistas.add(chaveFase(pronto.fase));
        variantes.push(pronto.fase);
        medidas.push(pronto.med);
      }
      anteriores[nivel][i] = menorDe(medidas);
      saida[nivel].push(ref ? [null, ...variantes] : variantes);
    }
  }
  return saida;
}

/** Módulo com um cenário por linha, para o diff mostrar o cenário que mudou. */
export function serializarDados(porNivel) {
  const niveis = Object.entries(porNivel).map(([nivel, fases]) => {
    const linhas = fases.map((cenarios, i) =>
      `    [ // fase ${i + 1}\n${cenarios.map((c) => `      ${c === null ? "null, // referência da revisão v1, no catálogo" : `${JSON.stringify(c)},`}`).join("\n")}\n    ],`);
    return `  ${nivel}: [\n${linhas.join("\n")}\n  ],`;
  });
  return [
    "/**",
    " * GERADO por `npm run canais:gerar -w @pef/api` (scripts/gerar-canais.mjs).",
    " * Não editar à mão: check-canais.mjs confere que estes dados são a saída do gerador.",
    " * Por nível, 15 fases × 2 cenários `{ fonte, reservatorio, canteiros, pecas }`.",
    " */",
    "export const CENARIOS_CANAIS_NIVEIS = {",
    ...niveis,
    "};",
    "",
  ].join("\n");
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const texto = serializarDados(gerarCenariosCanais());
  if (process.argv.includes("--conferir")) {
    const atual = readFileSync(destino, "utf8").replace(/\r\n/g, "\n");
    if (atual !== texto) {
      console.error("canais:gerar — dados congelados divergem do gerador; rode npm run canais:gerar -w @pef/api");
      process.exit(1);
    }
    console.log("canais:gerar — dados congelados conferem com o gerador");
  } else {
    writeFileSync(destino, texto);
    console.log(`canais:gerar — gravado ${destino}`);
  }
}
