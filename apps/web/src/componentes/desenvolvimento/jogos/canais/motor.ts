/**
 * Canais do Jardim — motor puro (PILOTO-01, ticket 13; PIL-P04-01/02).
 *
 * Porta do motor da revisão v1 aceita em 18/12/2026 (prototipo-12, sha256 060e40901ac5…), sem a
 * bancada de avaliação: girar canos, abrir e fechar comportas, soltar a água da nascente com
 * reservatório limitado, resolver e dar dica em dois níveis. Fonte única: a régua, o gerador dos
 * cenários e o tabuleiro usam este arquivo.
 *
 * Regras (decisões 1–4 do aceite): vale *quais* comportas ficam abertas ao soltar a água; cada trecho
 * molhado gasta 1 gota e um vazamento desperdiça até 2; a água sai pela nascente (ou Soltar água);
 * peças fixas não giram.
 */

export const LARGURA = 6;
export const ALTURA = 5;

export const N = 1;
export const E = 2;
export const S = 4;
export const W = 8;

export type Direcao = Readonly<{ bit: number; dx: number; dy: number; op: number }>;
export const DIRS: readonly Direcao[] = [
  { bit: N, dx: 0, dy: -1, op: S },
  { bit: E, dx: 1, dy: 0, op: W },
  { bit: S, dx: 0, dy: 1, op: N },
  { bit: W, dx: -1, dy: 0, op: E },
];

export type TipoPeca = "cano" | "fixo" | "comporta";
export type Peca = Readonly<{ tipo: TipoPeca; x: number; y: number; m: number; giro?: number; aberta?: boolean }>;
/** `[x, y, máscara]`: a nascente solta a água pelos lados da máscara; o canteiro recebe por eles. */
export type Ponto = readonly [number, number, number];
export type FaseCanais = Readonly<{
  fonte: Ponto;
  reservatorio: number;
  canteiros: readonly Ponto[];
  pecas: readonly Peca[];
}>;
export type EstadoCanais = { giros: number[]; abertas: boolean[] };

export const chave = (x: number, y: number) => `${x},${y}`;

/** Gira a máscara `n` quartos de volta no sentido horário. */
export function girar(m: number, n: number) {
  const q = ((n % 4) + 4) % 4;
  return q === 0 ? m : ((m << q) | (m >> (4 - q))) & 15;
}

export const lados = (m: number) => DIRS.filter((d) => d.bit & m).length;

export function estadoInicial(f: FaseCanais): EstadoCanais {
  return { giros: f.pecas.map((p) => p.giro ?? 0), abertas: f.pecas.map((p) => Boolean(p.aberta)) };
}

export function mascara(f: FaseCanais, est: EstadoCanais, i: number) {
  const p = f.pecas[i];
  return p.tipo === "cano" ? girar(p.m, est.giros[i]) : p.m;
}

type Celula =
  | { tipo: "fonte"; x: number; y: number; m: number }
  | { tipo: "canteiro"; i: number; x: number; y: number; m: number }
  | { tipo: "peca"; i: number; x: number; y: number };

const celulasPorFase = new WeakMap<FaseCanais, Map<string, Celula>>();
function celulas(f: FaseCanais) {
  const guardadas = celulasPorFase.get(f);
  if (guardadas) return guardadas;
  const c = new Map<string, Celula>();
  c.set(chave(f.fonte[0], f.fonte[1]), { tipo: "fonte", x: f.fonte[0], y: f.fonte[1], m: f.fonte[2] });
  f.canteiros.forEach(([x, y, m], i) => c.set(chave(x, y), { tipo: "canteiro", i, x, y, m }));
  f.pecas.forEach((p, i) => c.set(chave(p.x, p.y), { tipo: "peca", i, x: p.x, y: p.y }));
  celulasPorFase.set(f, c);
  return c;
}

export type Vazamento = Readonly<{ x: number; y: number; dx: number; dy: number; passo: number }>;
export type ResultadoTeste = Readonly<{
  /** Casa → passo em que a água chegou. */
  molhadas: ReadonlyMap<string, number>;
  vazamentos: readonly Vazamento[];
  /** Comportas fechadas que seguraram a água. */
  bloqueadas: readonly number[];
  /** Onde a água acabou (gota vazia). */
  secas: readonly Readonly<{ x: number; y: number; passo: number }>[];
  gastos: readonly Readonly<{ passo: number; gotas: number }>[];
  faltou: boolean;
  ultimoPasso: number;
  sobra: number;
  gasto: number;
  regados: number;
  total: number;
  vitoria: boolean;
}>;

/**
 * Solta a água da nascente, trecho a trecho. Cada trecho molhado gasta 1 gota; um vazamento
 * desperdiça até 2. Comporta fechada segura a água sem vazar. Canteiro absorve a água.
 */
export function simular(f: FaseCanais, est: EstadoCanais): ResultadoTeste {
  const cel = celulas(f);
  const masc = (c: Celula) => (c.tipo === "peca" ? mascara(f, est, c.i) : c.m);
  const k0 = chave(f.fonte[0], f.fonte[1]);
  let agua = f.reservatorio;
  let faltou = false;
  const molhadas = new Map<string, number>([[k0, 0]]);
  const fila = [k0];
  const vazamentos: Vazamento[] = [];
  const bloqueadas = new Set<number>();
  const secas: { x: number; y: number; passo: number }[] = [];
  const gastos: { passo: number; gotas: number }[] = [];
  for (let q = 0; q < fila.length; q++) {
    const c = cel.get(fila[q])!;
    const passo = molhadas.get(fila[q])!;
    if (c.tipo === "canteiro") continue;
    const m = masc(c);
    for (const d of DIRS) {
      if (!(m & d.bit)) continue;
      const nk = chave(c.x + d.dx, c.y + d.dy);
      const o = cel.get(nk);
      if (!o || !(masc(o) & d.op)) {
        const g = Math.min(2, agua);
        agua -= g;
        vazamentos.push({ x: c.x, y: c.y, dx: d.dx, dy: d.dy, passo: passo + 1 });
        gastos.push({ passo: passo + 1, gotas: g });
        continue;
      }
      if (o.tipo === "peca" && f.pecas[o.i].tipo === "comporta" && !est.abertas[o.i]) {
        bloqueadas.add(o.i);
        continue;
      }
      if (molhadas.has(nk)) continue;
      if (agua < 1) {
        faltou = true;
        secas.push({ x: o.x, y: o.y, passo: passo + 1 });
        continue;
      }
      agua -= 1;
      molhadas.set(nk, passo + 1);
      fila.push(nk);
      gastos.push({ passo: passo + 1, gotas: 1 });
    }
  }
  const regados = f.canteiros.filter(([x, y]) => molhadas.has(chave(x, y))).length;
  const ultimoPasso = Math.max(0, ...molhadas.values(), ...vazamentos.map((v) => v.passo), ...secas.map((s) => s.passo));
  return {
    molhadas,
    vazamentos,
    bloqueadas: [...bloqueadas],
    secas,
    gastos,
    faltou,
    ultimoPasso,
    sobra: agua,
    gasto: f.reservatorio - agua,
    regados,
    total: f.canteiros.length,
    vitoria: regados === f.canteiros.length && vazamentos.length === 0 && !faltou,
  };
}

/** Escolha da solução para cada peça que a água alcança: máscara do cano ou comporta aberta. */
export type Escolha = Readonly<{ m?: number; aberta?: boolean }>;
export type Solucao = Readonly<{ fix: ReadonlyMap<number, Escolha>; custo: number; ordem: readonly number[] }>;

/** Teto de montagens exploradas por busca: protege o navegador de uma fase mal formada. */
const TETO_BUSCA = 200_000;

/**
 * Todas as montagens que regam os canteiros sem vazar e dentro do limite (o reservatório, por padrão).
 * A busca só decide as peças que a água alcança; as demais ficam livres. Devolve `null` se o teto
 * de exploração estourar.
 */
export function resolver(f: FaseCanais, limite = f.reservatorio): Solucao[] | null {
  const cel = celulas(f);
  const sols: Solucao[] = [];
  let exploradas = 0;
  const k0 = chave(f.fonte[0], f.fonte[1]);
  function explorar(fix: Map<number, Escolha>): boolean {
    if (++exploradas > TETO_BUSCA) return false;
    const molhadas = new Set([k0]);
    const fila = [k0];
    const ordem: number[] = [];
    let custo = 0;
    for (let q = 0; q < fila.length; q++) {
      const c = cel.get(fila[q])!;
      if (c.tipo === "canteiro") continue;
      const m = c.tipo === "peca" ? (f.pecas[c.i].tipo === "cano" ? fix.get(c.i)!.m! : f.pecas[c.i].m) : c.m;
      for (const d of DIRS) {
        if (!(m & d.bit)) continue;
        const nk = chave(c.x + d.dx, c.y + d.dy);
        const o = cel.get(nk);
        if (!o) return true;
        let om = o.tipo === "peca" ? 0 : o.m;
        if (o.tipo === "peca") {
          const p = f.pecas[o.i];
          if (p.tipo === "cano" && !fix.has(o.i)) {
            const vistas = new Set<number>();
            for (let g = 0; g < 4; g++) {
              const mm = girar(p.m, g);
              if (!(mm & d.op) || vistas.has(mm)) continue;
              vistas.add(mm);
              if (!explorar(new Map(fix).set(o.i, { m: mm }))) return false;
            }
            return true;
          }
          if (p.tipo === "comporta" && !fix.has(o.i)) {
            if (!(p.m & d.op)) return true;
            if (!explorar(new Map(fix).set(o.i, { aberta: true }))) return false;
            return explorar(new Map(fix).set(o.i, { aberta: false }));
          }
          om = p.tipo === "cano" ? fix.get(o.i)!.m! : p.m;
          if (!(om & d.op)) return true;
          if (!ordem.includes(o.i)) ordem.push(o.i);
          if (p.tipo === "comporta" && !fix.get(o.i)!.aberta) continue;
        }
        if (!(om & d.op)) return true;
        if (molhadas.has(nk)) continue;
        if (++custo > limite) return true;
        molhadas.add(nk);
        fila.push(nk);
      }
    }
    if (f.canteiros.every(([x, y]) => molhadas.has(chave(x, y)))) sols.push({ fix, custo, ordem });
    return true;
  }
  return explorar(new Map()) ? sols : null;
}

const memoria = new WeakMap<FaseCanais, Solucao[]>();
/** Soluções dentro do reservatório, guardadas por fase. */
export function solucoes(f: FaseCanais): Solucao[] {
  let lista = memoria.get(f);
  if (!lista) {
    lista = resolver(f) ?? [];
    memoria.set(f, lista);
  }
  return lista;
}

/** Peças do caminho da solução que estão diferentes na montagem atual. */
export function diferencas(f: FaseCanais, est: EstadoCanais, sol: Solucao) {
  return sol.ordem.filter((i) => {
    const v = sol.fix.get(i)!;
    const p = f.pecas[i];
    if (p.tipo === "cano") return mascara(f, est, i) !== v.m;
    if (p.tipo === "comporta") return est.abertas[i] !== v.aberta;
    return false;
  });
}

export function maisProxima(f: FaseCanais, est: EstadoCanais) {
  let melhor: { sol: Solucao; dif: number[] } | null = null;
  for (const sol of solucoes(f)) {
    const dif = diferencas(f, est, sol);
    if (!melhor || dif.length < melhor.dif.length) melhor = { sol, dif };
  }
  return melhor;
}

/** Toques que levam a montagem atual até a solução dada; comportas abertas fora do caminho são fechadas. */
export function toques(f: FaseCanais, est: EstadoCanais, sol: Solucao) {
  const lista: number[] = [];
  for (const i of sol.ordem) {
    const p = f.pecas[i];
    const v = sol.fix.get(i)!;
    if (p.tipo === "comporta") {
      if (est.abertas[i] !== v.aberta) lista.push(i);
    } else if (p.tipo === "cano") {
      let g = est.giros[i];
      while (girar(p.m, g) !== v.m) {
        g = (g + 1) % 4;
        lista.push(i);
      }
    }
  }
  f.pecas.forEach((p, i) => {
    if (p.tipo === "comporta" && !sol.fix.has(i) && est.abertas[i]) lista.push(i);
  });
  return lista;
}

export function toquesParaResolver(f: FaseCanais, est: EstadoCanais) {
  const alvo = maisProxima(f, est);
  return alvo ? toques(f, est, alvo.sol) : [];
}

export type Dica = Readonly<{ texto: string; destaque: number | null }>;

/** Dica em dois níveis (J2D-04): o 1º pedido orienta pelo que aconteceu; o 2º destaca uma peça a mudar. */
export function dica(f: FaseCanais, est: EstadoCanais, nivel: number, testou: boolean): Dica {
  const r = simular(f, est);
  if (r.vitoria) return { texto: "A montagem já rega todos os canteiros. Solte a água!", destaque: null };
  const alvo = maisProxima(f, est);
  const peca = alvo && alvo.dif.length ? alvo.dif[0] : null;
  if (nivel >= 2 && peca !== null) {
    const p = f.pecas[peca];
    const texto = p.tipo === "comporta"
      ? est.abertas[peca] ? "Experimente fechar a comporta destacada." : "Experimente abrir a comporta destacada."
      : "Experimente girar o cano destacado.";
    return { texto, destaque: peca };
  }
  if (!testou) return { texto: "Toque na nascente para soltar a água e veja até onde ela chega.", destaque: null };
  if (r.vazamentos.length) return { texto: "A água escapou para fora dos canos. Siga o azul até onde ela espirra.", destaque: null };
  if (r.faltou) {
    return { texto: "A água acabou antes de chegar a todos os canteiros. Existe um caminho que gasta menos água?", destaque: null };
  }
  if (peca !== null && f.pecas[peca].tipo === "comporta") {
    return { texto: "Uma comporta está mudando o caminho da água. Ela deve ficar aberta ou fechada?", destaque: null };
  }
  return { texto: "Siga o cano desde a nascente: onde a água para?", destaque: null };
}

/**
 * Medidas de desafio de uma fase (régua PIL-P03-01 e gerador dos níveis), pela solução mais fácil:
 * - decisoes: peças que a criança gira ou abre e que a água encontra no caminho;
 * - mudancas: peças que precisam mudar a partir da montagem inicial;
 * - comportas: comportas que a água encontra (abrir uma, fechar outra);
 * - armadilhas: montagens que regariam tudo com água sobrando, mas que o reservatório elimina;
 * - canteiros, custo (gotas da solução mais barata) e soluções dentro do reservatório.
 * `null` quando a busca estoura o teto.
 */
export function medir(f: FaseCanais, folgaSemLimite = 12) {
  const dentro = resolver(f);
  const semLimite = resolver(f, f.reservatorio + folgaSemLimite);
  if (dentro === null || semLimite === null) return null;
  const inicial = estadoInicial(f);
  const interativas = (sol: Solucao) => sol.ordem.filter((i) => f.pecas[i].tipo !== "fixo");
  const menor = (valores: number[]) => (valores.length ? Math.min(...valores) : 0);
  return {
    solucoes: dentro.length,
    decisoes: menor(dentro.map((s) => interativas(s).length)),
    mudancas: menor(dentro.map((s) => diferencas(f, inicial, s).length)),
    comportas: menor(dentro.map((s) => s.ordem.filter((i) => f.pecas[i].tipo === "comporta").length)),
    armadilhas: semLimite.length - dentro.length,
    canteiros: f.canteiros.length,
    custo: menor(dentro.map((s) => s.custo)),
    resolvidaNoInicio: simular(f, inicial).vitoria,
  };
}

/** Problemas de forma da fase (grade, sobreposição, máscaras); lista vazia quando está bem formada. */
export function problemasDeForma(f: FaseCanais): string[] {
  const problemas: string[] = [];
  const dentro = (x: number, y: number) => Number.isInteger(x) && Number.isInteger(y) && x >= 0 && y >= 0 && x < LARGURA && y < ALTURA;
  const mascaraValida = (m: number) => Number.isInteger(m) && m >= 1 && m <= 15;
  const ocupadas = new Set<string>();
  const ocupar = (x: number, y: number, oque: string) => {
    if (!dentro(x, y)) problemas.push(`${oque} fora da grade`);
    const k = chave(x, y);
    if (ocupadas.has(k)) problemas.push(`${oque} sobre outra casa ocupada`);
    ocupadas.add(k);
  };
  if (!Number.isInteger(f.reservatorio) || f.reservatorio < 1) problemas.push("reservatório inválido");
  ocupar(f.fonte[0], f.fonte[1], "nascente");
  if (!mascaraValida(f.fonte[2])) problemas.push("nascente sem saída");
  if (f.canteiros.length < 1) problemas.push("sem canteiro");
  for (const [x, y, m] of f.canteiros) {
    ocupar(x, y, "canteiro");
    if (!mascaraValida(m)) problemas.push("canteiro sem entrada");
  }
  for (const p of f.pecas) {
    ocupar(p.x, p.y, p.tipo);
    if (!mascaraValida(p.m) || lados(p.m) < 2) problemas.push(`${p.tipo} com máscara inválida`);
    if (p.tipo === "comporta" && p.m !== (N | S) && p.m !== (E | W)) problemas.push("comporta precisa ser reta");
  }
  return problemas;
}
