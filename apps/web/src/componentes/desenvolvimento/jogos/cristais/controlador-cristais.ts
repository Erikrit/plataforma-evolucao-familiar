/**
 * Controlador do Jardim dos Cristais (V2-JOGOS-2D, ticket 03): estado fora do React
 * para o renderizador Pixi animar a resolução sem re-renderizar a página.
 */
import {
  aplicarGesto,
  ativarFoco,
  criarPartidaCristais,
  dicaCristais,
  estabilizarCristais,
  moverFoco,
  reiniciarCristais,
  selecionarCristal,
  type Celula,
  type EstadoCristais,
  type FaseCristais,
  type ResultadoGesto,
} from "./simulacao-cristais";

/** Tempo do realce da combinação antes de estabilizar (ms). */
const REALCE_MS = 280;

export type ControladorCristais = {
  readonly fase: FaseCristais;
  readonly movimentoReduzido: boolean;
  readonly estado: EstadoCristais;
  /** Avança o realce; com movimento reduzido estabiliza na hora. */
  passo(ms: number): void;
  selecionar(celula: Celula): void;
  /** Toque ou arraste classificado (ticket 03A). */
  gesticular(gesto: ResultadoGesto): void;
  moverFoco(deltaLinha: number, deltaColuna: number): void;
  ativarFoco(): void;
  reiniciar(): void;
  pedirDica(nivel: number): string | null;
  aoConcluir: (() => void) | null;
  aoMudar: ((estado: EstadoCristais) => void) | null;
  /** Primeira ação válida da criança (largada do tempo). */
  aoAgir: (() => void) | null;
};

export function criarControladorCristais(
  fase: FaseCristais,
  opcoes: { movimentoReduzido: boolean },
): ControladorCristais {
  const reduzido = opcoes.movimentoReduzido;
  let estado = criarPartidaCristais(fase);
  let esperaRealce = 0;
  let avisado = false;
  let agiu = false;

  const publicar = (novo: EstadoCristais) => {
    const mudou =
      novo.situacao !== estado.situacao ||
      novo.celulas !== estado.celulas ||
      novo.selecionada !== estado.selecionada ||
      novo.foco[0] !== estado.foco[0] ||
      novo.foco[1] !== estado.foco[1] ||
      novo.coletados !== estado.coletados ||
      novo.aviso !== estado.aviso ||
      novo.dica !== estado.dica ||
      novo.combinacao !== estado.combinacao;
    estado = novo;
    if (mudou) controlador.aoMudar?.(estado);
    if (estado.situacao === "concluida" && !avisado) {
      avisado = true;
      controlador.aoConcluir?.();
    }
  };

  const marcarAcao = () => {
    if (agiu) return;
    agiu = true;
    controlador.aoAgir?.();
  };

  const publicarJogada = (novo: EstadoCristais, antes: EstadoCristais) => {
    if (novo === antes) return;
    if (novo.selecionada !== antes.selecionada || novo.situacao === "resolvendo" || novo.aviso !== antes.aviso) {
      if (novo.selecionada !== antes.selecionada || novo.situacao === "resolvendo") marcarAcao();
    }
    if (novo.situacao === "resolvendo" && reduzido) {
      publicar(estabilizarCristais(novo, fase));
      return;
    }
    esperaRealce = 0;
    publicar(novo);
  };

  const controlador: ControladorCristais = {
    fase,
    movimentoReduzido: reduzido,
    get estado() {
      return estado;
    },
    aoConcluir: null,
    aoMudar: null,
    aoAgir: null,
    passo(ms) {
      if (estado.situacao !== "resolvendo" || reduzido) return;
      esperaRealce += Math.max(0, ms);
      if (esperaRealce >= REALCE_MS) {
        esperaRealce = 0;
        publicar(estabilizarCristais(estado, fase));
      }
    },
    selecionar(celula) {
      if (estado.situacao !== "jogando") return;
      publicarJogada(selecionarCristal(estado, fase, celula), estado);
    },
    gesticular(gesto) {
      if (estado.situacao !== "jogando") return;
      publicarJogada(aplicarGesto(estado, fase, gesto), estado);
    },
    moverFoco(deltaLinha, deltaColuna) {
      publicar(moverFoco(estado, fase, deltaLinha, deltaColuna));
    },
    ativarFoco() {
      if (estado.situacao !== "jogando") return;
      marcarAcao();
      const novo = ativarFoco(estado, fase);
      if (novo.situacao === "resolvendo" && reduzido) {
        publicar(estabilizarCristais(novo, fase));
        return;
      }
      esperaRealce = 0;
      publicar(novo);
    },
    reiniciar() {
      if (estado.situacao === "concluida") return;
      avisado = false;
      esperaRealce = 0;
      agiu = false;
      publicar(reiniciarCristais(fase));
    },
    pedirDica(nivel) {
      const dica = dicaCristais(estado, nivel);
      if (!dica) return null;
      if (dica.par) publicar({ ...estado, dica: dica.par });
      return dica.texto;
    },
  };

  return controlador;
};
