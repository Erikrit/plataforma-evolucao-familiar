/**
 * Raposa articulada no PixiJS (V2-PALCO, ticket 04; PAL-06): monta o rig do ticket 03 em
 * articulações aninhadas e aplica a pose da `vida` a cada quadro.
 * Importado só pelo renderizador da Trilha, que já chega por `import()` (ADR-018).
 */
import { Container, Graphics } from "pixi.js";
import { RIG_RAPOSA, type PecaRaposa } from "../arte/raposa";
import { arvoreDoRig, type NoDoRig } from "./arvore-rig";
import type { PoseRaposa } from "./vida";

/** Do centro do corpo ao chão sob as patas, em unidades do rig (pivô da pata + perna + pé). */
const DO_CORPO_AO_CHAO = 34;

export type RaposaPixi = Readonly<{
  /** Origem no chão sob as patas; o renderizador posiciona, escala e espelha. */
  raiz: Container;
  aplicar: (pose: PoseRaposa) => void;
}>;

/**
 * `resolucao`: pixels de tela por unidade do rig. Cada peça só gira e escala: guardada como
 * textura nessa resolução, não refaz as formas (com contorno duplo) a cada quadro.
 */
export function montarRaposaPixi(resolucao: number): RaposaPixi {
  const definicao = new Map(RIG_RAPOSA.map((p) => [p.peca, p]));
  const articulacoes = new Map<PecaRaposa, Container>();
  const desenhos = new Map<PecaRaposa, Graphics>();

  const montar = (no: NoDoRig<PecaRaposa>): Container => {
    const articulacao = new Container();
    const peca = definicao.get(no.peca);
    if (peca?.pai) articulacao.position.set(...peca.pivo);
    for (const filho of no.filhos) {
      if (filho.desenho) {
        const desenho = new Graphics();
        definicao.get(filho.peca)?.desenhar(desenho);
        desenho.cacheAsTexture({ resolution: resolucao, antialias: true });
        desenhos.set(filho.peca, desenho);
        articulacao.addChild(desenho);
      } else {
        articulacao.addChild(montar(filho));
      }
    }
    articulacoes.set(no.peca, articulacao);
    return articulacao;
  };

  const sombra = new Graphics().ellipse(0, 0, 30, 6).fill({ color: 0x1b1530 });
  // Squash e stretch com pivô no chão: a raposa encolhe e estica sem afundar nem flutuar.
  const molde = new Container();
  const corpo = montar(arvoreDoRig(RIG_RAPOSA));
  corpo.y = -DO_CORPO_AO_CHAO;
  molde.addChild(corpo);
  const raiz = new Container();
  raiz.addChild(sombra, molde);

  return {
    raiz,
    aplicar(pose) {
      for (const [peca, articulacao] of articulacoes) articulacao.angle = pose.giros[peca] ?? 0;
      molde.y = pose.corpo.dy;
      molde.scale.set(pose.corpo.escalaX, pose.corpo.escalaY);
      sombra.scale.set(pose.sombra.escala);
      sombra.alpha = pose.sombra.alfa;
      const abertos = desenhos.get("olhosAbertos");
      const fechados = desenhos.get("olhosFechados");
      const boca = desenhos.get("boca");
      if (abertos) abertos.visible = !pose.olhosFechados;
      if (fechados) fechados.visible = pose.olhosFechados;
      if (boca) boca.visible = pose.boca;
    },
  };
}
