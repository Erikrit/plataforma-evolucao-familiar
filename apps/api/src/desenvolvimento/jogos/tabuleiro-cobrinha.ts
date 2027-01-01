/**
 * Teto de cobras do 8×8 (PILOTO-01/14x, consulta de Arquitetura). O catálogo publicado segue com 4 a 6;
 * acima de 6 só o laboratório usa, e levar isso ao catálogo é decisão do 14w.
 */
export const MAX_COBRAS = 20;

/**
 * 14y (consulta de Arquitetura, 22/12): o lado da grade é parâmetro da fase, de 8 a 10 (padrão 8), e o teto de
 * cobras depende dele. Os tetos de 9 e 10 seguem a régua de Jogos do laboratório; o catálogo publicado é 8×8.
 */
export const MAX_COBRAS_POR_LADO: Readonly<Record<number, number>> = Object.freeze({ 8: MAX_COBRAS, 9: 26, 10: 32 });
export const LADO_PADRAO = 8;
export const ladoValido = (lado: unknown): lado is number => typeof lado === "number" && lado in MAX_COBRAS_POR_LADO;

/** Retorna as métricas editoriais apenas para tabuleiros ortogonais e solucionáveis numa grade lado×lado. */
export function analisarCobras(valor: unknown, lado = LADO_PADRAO) {
  if (!ladoValido(lado)) return null;
  if (!Array.isArray(valor) || valor.length < 4 || valor.length > MAX_COBRAS_POR_LADO[lado]) return null;
  const coluna = (casa: number) => casa % lado;
  const linha = (casa: number) => Math.floor(casa / lado);
  const ocupacao = new Map<number, number>();
  const cobras: number[][] = [];
  for (const corpo of valor) {
    if (!Array.isArray(corpo) || corpo.length < 2) return null;
    for (const [i, casa] of corpo.entries()) {
      if (!Number.isInteger(casa) || casa < 0 || casa >= lado * lado || ocupacao.has(casa)) return null;
      const anterior = corpo[i - 1];
      if (i && Math.abs(coluna(casa) - coluna(anterior)) + Math.abs(linha(casa) - linha(anterior)) !== 1) return null;
      ocupacao.set(casa, cobras.length);
    }
    cobras.push(corpo);
  }
  const lados = new Set<number>();
  const dependencias = cobras.map(([cabeca, pescoco]) => {
    const dx = coluna(cabeca) - coluna(pescoco);
    const dy = linha(cabeca) - linha(pescoco);
    lados.add(cabeca - pescoco);
    const bloqueios = new Set<number>();
    for (let x = coluna(cabeca) + dx, y = linha(cabeca) + dy; x >= 0 && x < lado && y >= 0 && y < lado; x += dx, y += dy) {
      const ocupante = ocupacao.get(y * lado + x);
      if (ocupante !== undefined) bloqueios.add(ocupante);
    }
    return bloqueios;
  });
  const bloqueios = dependencias.reduce((n, deps) => n + deps.size, 0);
  const livres = dependencias.filter(deps => !deps.size).length;
  const maxBloqueios = Math.max(...dependencias.map(deps => deps.size));
  const removidas = new Set<number>();
  let profundidade = 0;
  while (removidas.size < cobras.length) {
    const camada = cobras.map((_, i) => i).filter(i => !removidas.has(i) && [...dependencias[i]].every(j => removidas.has(j)));
    if (!camada.length) return null;
    camada.forEach(i => removidas.add(i));
    profundidade++;
  }
  return { cobras, metricas: { quantidade: cobras.length, lados: lados.size, bloqueios, profundidade, livres, maxBloqueios, segmentos: ocupacao.size } };
}
