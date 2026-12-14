/**
 * Controlador da Trilha das Estrelas (V2-JOGOS-2D, ticket 02): guarda o estado da simulação
 * fora do React, para o laço de quadros do renderizador avançar sem re-renderizar a página.
 */
import {
  avancarEstrelas,
  criarPartidaEstrelas,
  direcionarEstrelas,
  iniciarEstrelas,
  pausarEstrelas,
  tocarEstrelas,
  type EstadoEstrelas,
  type FaseEstrelas,
  type Ponto,
} from "./simulacao-estrelas";

/** Quadro mais longo considerado: aba escondida ou travada não faz a raposa pular o cenário. */
const QUADRO_MAXIMO_MS = 250;

export type ControladorEstrelas = {
  readonly fase: FaseEstrelas;
  readonly movimentoReduzido: boolean;
  readonly estado: EstadoEstrelas;
  /** Estrela marcada pela dica 2, até ser recolhida ou a criança agir. */
  dicaEstrela: number | null;
  /** Avança a simulação; chamado pelo laço de quadros do renderizador. */
  passo(ms: number): void;
  tocar(ponto: Ponto): void;
  direcionar(direcao: Ponto | null): void;
  /** Começa, pausa ou retoma. */
  alternarPausa(): void;
  pausar(): void;
  /** Reinício local (J2D-03): ponto inicial e cinco estrelas disponíveis. */
  reiniciar(): void;
  /** Chamado uma vez quando a quinta estrela é recolhida. */
  aoConcluir: (() => void) | null;
  /** Chamado quando o estado muda de forma relevante para a tela. */
  aoMudar: ((estado: EstadoEstrelas) => void) | null;
};

export function criarControladorEstrelas(
  fase: FaseEstrelas,
  opcoes: { movimentoReduzido: boolean },
): ControladorEstrelas {
  const reduzido = opcoes.movimentoReduzido;
  let estado = criarPartidaEstrelas(fase);
  let avisado = false;

  const controlador: ControladorEstrelas = {
    fase,
    movimentoReduzido: reduzido,
    get estado() {
      return estado;
    },
    dicaEstrela: null,
    aoConcluir: null,
    aoMudar: null,
    passo(ms) {
      const quadro = Math.min(Math.max(ms, 0), QUADRO_MAXIMO_MS);
      atualizar(avancarEstrelas(estado, fase, quadro / 1000, reduzido));
    },
    tocar(ponto) {
      controlador.dicaEstrela = null;
      atualizar(tocarEstrelas(estado, fase, ponto, reduzido));
    },
    direcionar(direcao) {
      if (direcao) controlador.dicaEstrela = null;
      atualizar(direcionarEstrelas(estado, direcao));
    },
    alternarPausa() {
      atualizar(estado.situacao === "jogando" ? pausarEstrelas(estado) : iniciarEstrelas(estado));
    },
    pausar() {
      atualizar(pausarEstrelas(estado));
    },
    reiniciar() {
      if (estado.situacao === "concluida") return;
      controlador.dicaEstrela = null;
      atualizar({ ...criarPartidaEstrelas(fase), aviso: "Partida reiniciada." });
    },
  };

  function atualizar(novo: EstadoEstrelas) {
    const anterior = estado;
    estado = novo;
    if (novo === anterior) return;
    if (controlador.dicaEstrela !== null && novo.coletadas.includes(controlador.dicaEstrela)) {
      controlador.dicaEstrela = null;
    }
    const relevante =
      novo.situacao !== anterior.situacao ||
      novo.aviso !== anterior.aviso ||
      novo.andando !== anterior.andando ||
      novo.coletadas.length !== anterior.coletadas.length;
    if (relevante) controlador.aoMudar?.(novo);
    if (novo.situacao === "concluida" && !avisado) {
      avisado = true;
      controlador.aoConcluir?.();
    }
  }

  return controlador;
}
