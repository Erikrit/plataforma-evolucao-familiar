/**
 * Tetos experimentais do palco dos jogos (DEC-07, revisão de Produto de 06/12/2026; PAL-10 e
 * ADR-020 item 6). Medidas em bytes: transferidos na abertura fria, arquivos de cenário e de
 * personagem, e memória decodificada das texturas (largura × altura × 4). Usado pelo
 * `check:peso-2d` e pelo `e2e:partida-2d`.
 */
const KB = 1024;
const MB = 1024 * KB;

export const ORCAMENTO_PALCO = Object.freeze({
  aberturaFria: 2.5 * MB,
  cenario: 800 * KB,
  personagem: 600 * KB,
  texturas: 64 * MB,
});

const kb = (bytes) => `${(bytes / KB).toFixed(1)} kB`;

/** Medidas acima do teto (ou inválidas), uma linha por medida; ausentes não contam. */
export function foraDoOrcamento(medidas) {
  const falhas = [];
  for (const [medida, teto] of Object.entries(ORCAMENTO_PALCO)) {
    if (!(medida in medidas)) continue;
    const valor = medidas[medida];
    if (!Number.isFinite(valor) || valor < 0) falhas.push(`${medida} inválida: ${valor}`);
    else if (valor > teto) falhas.push(`${medida} acima do teto: ${kb(valor)} (teto ${kb(teto)})`);
  }
  return falhas;
}
