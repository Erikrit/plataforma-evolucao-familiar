/**
 * Árvore de articulações de um rig (V2-PALCO, ticket 04; PAL-06), sem PixiJS.
 * Cada peça vira uma articulação no seu pivô, dentro da articulação do pai: girar o pai leva as
 * filhas junto. Dentro de cada articulação, o desenho da própria peça e as articulações filhas
 * ficam na ordem do rig (de trás para frente), para a pata do fundo continuar atrás do corpo.
 */

export type PecaDoRig<P extends string = string> = Readonly<{ peca: P; pai: P | null }>;

export type DesenhoNaArvore<P extends string> = Readonly<{ desenho: true; peca: P }>;
export type NoDoRig<P extends string> = Readonly<{
  desenho?: false;
  peca: P;
  filhos: readonly (DesenhoNaArvore<P> | NoDoRig<P>)[];
}>;

export function arvoreDoRig<P extends string>(rig: readonly PecaDoRig<P>[]): NoDoRig<P> {
  const indice = new Map(rig.map((p, k) => [p.peca, k]));
  const filhosDe = new Map<P | null, P[]>();
  for (const { peca, pai } of rig) filhosDe.set(pai, [...(filhosDe.get(pai) ?? []), peca]);
  const raizes = filhosDe.get(null) ?? [];
  if (raizes.length !== 1) throw new Error(`o rig precisa de uma raiz; tem ${raizes.length}`);

  const montar = (peca: P): { no: NoDoRig<P>; primeiro: number } => {
    const proprio = { item: { desenho: true, peca } as const, primeiro: indice.get(peca) as number };
    const filhos = (filhosDe.get(peca) ?? []).map(montar).map(({ no, primeiro }) => ({ item: no, primeiro }));
    const ordenados = [proprio, ...filhos].sort((a, b) => a.primeiro - b.primeiro);
    return { no: { peca, filhos: ordenados.map((f) => f.item) }, primeiro: ordenados[0].primeiro };
  };
  const { no } = montar(raizes[0]);

  const desenho = (n: NoDoRig<P>): P[] => n.filhos.flatMap((f) => (f.desenho ? [f.peca] : desenho(f)));
  if (desenho(no).some((peca, k) => peca !== rig[k].peca)) {
    throw new Error("a ordem de desenho do rig não cabe em articulações aninhadas");
  }
  return no;
}
