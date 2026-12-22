/**
 * Teto de cobras por tabuleiro (PILOTO-01/14x, consulta de Arquitetura). O catálogo publicado segue com 4 a 6;
 * acima de 6 só o laboratório usa, e levar isso ao catálogo é decisão do 14w.
 */
export const MAX_COBRAS = 20;

/** Retorna as métricas editoriais apenas para tabuleiros ortogonais e solucionáveis. */
export function analisarCobras(valor: unknown) {
  if (!Array.isArray(valor) || valor.length < 4 || valor.length > MAX_COBRAS) return null;
  const ocupacao = new Map<number, number>();
  const cobras: number[][] = [];
  for (const corpo of valor) {
    if (!Array.isArray(corpo) || corpo.length < 2) return null;
    for (const [i, casa] of corpo.entries()) {
      if (!Number.isInteger(casa) || casa < 0 || casa >= 64 || ocupacao.has(casa)) return null;
      const anterior = corpo[i - 1];
      if (i && Math.abs(casa % 8 - anterior % 8) + Math.abs((casa >> 3) - (anterior >> 3)) !== 1) return null;
      ocupacao.set(casa, cobras.length);
    }
    cobras.push(corpo);
  }
  const lados = new Set<number>();
  const dependencias = cobras.map(([cabeca, pescoco]) => {
    const dx = cabeca % 8 - pescoco % 8;
    const dy = (cabeca >> 3) - (pescoco >> 3);
    lados.add(cabeca - pescoco);
    const bloqueios = new Set<number>();
    for (let x = cabeca % 8 + dx, y = (cabeca >> 3) + dy; x >= 0 && x < 8 && y >= 0 && y < 8; x += dx, y += dy) {
      const ocupante = ocupacao.get(y * 8 + x);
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
