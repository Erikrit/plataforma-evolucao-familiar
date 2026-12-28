"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type FocusEvent,
  type KeyboardEvent,
  type PointerEvent,
} from "react";
import { Stack, Text, VisuallyHidden } from "@mantine/core";
import { useReducedMotion } from "@mantine/hooks";
import type { ContratoTabuleiro } from "../contrato-tabuleiro";
import { NoHud, useSaidaDoPalco } from "../palco-partida";
import { BotaoHud, PainelPalco } from "../hud-palco";
import { ModalPausaPalco } from "../modal-pausa-palco";
import { janelaNoAlvo } from "../janela-jogo";
import { criarControladorEstrelas, type ControladorEstrelas } from "./controlador-estrelas";
import { campoNoPalco, direcaoNaArea, naArea, type RenderizadorEstrelas } from "./cena-estrelas";
import {
  descreverCena,
  dicaEstrelas,
  regraDasPassagens,
  type EstadoEstrelas,
  type FaseEstrelas,
  type FormatoCampo,
  type Ponto,
} from "./simulacao-estrelas";
import estilos from "./estrelas.module.css";

const COMO_JOGAR = "Toque no chão ou nas estrelas para a raposa andar até lá. Setas ou W, A, S e D também guiam. Contorne as pedras e recolha as cinco estrelas.";
const COMO_ANDAR = "Toque no chão ou use as setas.";

/** Figura do Como jogar (14v): a mesma forma da cena, fechada com X e aberta com o vão livre. */
function FiguraPassagens() {
  return (
    <svg viewBox="0 0 200 58" width="200" height="58" role="img" aria-label="Passagem fechada tem barras e um X. Passagem aberta tem o vão livre.">
      <g stroke="currentColor" strokeWidth="4" strokeLinecap="round" fill="none">
        <path d="M14 16H76M14 26H76M35 11L55 31M55 11L35 31" />
        <path d="M124 21V38M186 21V38" />
      </g>
      <g fill="currentColor">
        <circle cx="14" cy="21" r="7" /><circle cx="76" cy="21" r="7" />
        <circle cx="124" cy="21" r="7" /><circle cx="186" cy="21" r="7" />
        <text x="45" y="54" fontSize="14" textAnchor="middle">fechada</text>
        <text x="155" y="54" fontSize="14" textAnchor="middle">aberta</text>
      </g>
    </svg>
  );
}

// ADR-018: o PixiJS vira um pedaço separado, baixado só quando o jogo abre.
const carregarCena = () => import("./renderizador-pixi").then((m) => m.montarCenaPixi);

/** Setas ou WASD (RAP-02): cada tecla segurada soma uma direção. */
const DIRECOES: Record<string, Ponto> = {
  arrowup: [0, -1],
  w: [0, -1],
  arrowdown: [0, 1],
  s: [0, 1],
  arrowleft: [-1, 0],
  a: [-1, 0],
  arrowright: [1, 0],
  d: [1, 0],
};

/** Setas valem na direção da tela; em pé, o campo troca os eixos (PAL-11). */
function somarDirecoes(teclas: ReadonlySet<string>, formato: FormatoCampo): Ponto | null {
  let x = 0;
  let y = 0;
  for (const tecla of teclas) {
    x += DIRECOES[tecla][0];
    y += DIRECOES[tecla][1];
  }
  return x === 0 && y === 0 ? null : direcaoNaArea(formato, [x, y]);
}

export function TabuleiroEstrelas({
  fase,
  aoConcluir,
  registrarObterDica,
  aoEscolherFase,
  aoAgir,
  aoMudarPausa,
  aoReiniciar,
}: { fase: FaseEstrelas } & ContratoTabuleiro) {
  const movimentoReduzido = useReducedMotion(false, { getInitialValueInEffect: false });
  const cena = useRef<HTMLDivElement>(null);
  const grupo = useRef<HTMLDivElement>(null);
  const controladorRef = useRef<ControladorEstrelas | null>(null);
  const teclas = useRef(new Set<string>());
  const pedidosDica = useRef({ coletadas: -1, nivel: 0 });
  const concluir = useRef(aoConcluir);
  concluir.current = aoConcluir;
  const mudarPausa = useRef(aoMudarPausa);
  mudarPausa.current = aoMudarPausa;
  const [estado, setEstado] = useState<EstadoEstrelas | null>(null);
  const [falha, setFalha] = useState(false);
  const [tentativa, setTentativa] = useState(0);
  const [formato, setFormato] = useState<FormatoCampo>("paisagem");
  const formatoRef = useRef<FormatoCampo>("paisagem");
  const [comoJogar, setComoJogar] = useState(false);
  const saida = useSaidaDoPalco();

  useEffect(() => {
    const alvo = cena.current;
    if (!alvo) return;
    let cancelado = false;
    let renderizador: RenderizadorEstrelas | null = null;
    const controlador = criarControladorEstrelas(fase, { movimentoReduzido });
    controladorRef.current = controlador;
    controlador.aoMudar = (novo) => setEstado(novo);
    controlador.aoConcluir = () => concluir.current();
    teclas.current.clear();
    setEstado(controlador.estado);
    setFalha(false);
    const aoRedimensionar = ({ formato: novo }: { formato: FormatoCampo }) => {
      if (novo === formatoRef.current) return;
      // Girar com uma seta segurada: solta as teclas, para a direção não ficar no eixo antigo.
      formatoRef.current = novo;
      teclas.current.clear();
      controlador.direcionar(null);
      setFormato(novo);
    };

    void (async () => {
      try {
        const montar = await carregarCena();
        if (cancelado) return;
        renderizador = await montar({ alvo, controlador, aoRedimensionar });
        if (cancelado) renderizador.destruir();
      } catch {
        if (!cancelado) setFalha(true);
      }
    })();

    return () => {
      cancelado = true;
      renderizador?.destruir();
      controlador.aoMudar = null;
      controlador.aoConcluir = null;
      controladorRef.current = null;
    };
  }, [fase, movimentoReduzido, tentativa]);

  useEffect(() => {
    grupo.current?.focus();
  }, []);

  // J2D-04: aba escondida pausa a partida e solta as teclas; retomar é ação da criança.
  useEffect(() => {
    const aoMudarVisibilidade = () => {
      if (!document.hidden) return;
      teclas.current.clear();
      controladorRef.current?.direcionar(null);
      controladorRef.current?.pausar();
    };
    document.addEventListener("visibilitychange", aoMudarVisibilidade);
    return () => document.removeEventListener("visibilitychange", aoMudarVisibilidade);
  }, []);

  useEffect(() => {
    registrarObterDica(() => {
      const controlador = controladorRef.current;
      if (!controlador) return null;
      // Dois níveis (J2D-04): o segundo pedido com a mesma contagem de estrelas indica uma estrela.
      const pedidos = pedidosDica.current;
      const coletadas = controlador.estado.coletadas.length;
      pedidos.nivel = pedidos.coletadas === coletadas ? pedidos.nivel + 1 : 1;
      pedidos.coletadas = coletadas;
      const dica = dicaEstrelas(controlador.estado, fase, pedidos.nivel, formatoRef.current);
      controlador.dicaEstrela = dica?.estrela ?? null;
      return dica?.texto ?? null;
    });
    return () => registrarObterDica(null);
  }, [fase, registrarObterDica]);

  const alternarPausa = useCallback(() => controladorRef.current?.alternarPausa(), []);
  /** Ⅱ abre a pausa a qualquer momento antes da vitória, também antes do primeiro gesto. */
  const pausar = useCallback(() => {
    const controlador = controladorRef.current;
    if (!controlador) return;
    if (controlador.estado.situacao === "pronta") controlador.alternarPausa();
    controlador.pausar();
  }, []);
  const continuar = useCallback(() => {
    setComoJogar(false);
    if (controladorRef.current?.estado.situacao === "pausada") controladorRef.current.alternarPausa();
  }, []);
  const reiniciar = useCallback(() => {
    setComoJogar(false);
    teclas.current.clear();
    pedidosDica.current = { coletadas: -1, nivel: 0 };
    controladorRef.current?.reiniciar();
    // DIF: Recomeçar abre outra tentativa, com o tempo do início e sem contar como expiração.
    aoReiniciar?.();
  }, [aoReiniciar]);

  function peloTeclado(evento: KeyboardEvent<HTMLDivElement>) {
    if (evento.altKey || evento.ctrlKey || evento.metaKey) return;
    // Pausar e Recomeçar ficam no HUD (portal): a tecla neles não move a raposa.
    if (!evento.currentTarget.contains(evento.target as Node)) return;
    const tecla = evento.key.toLowerCase();
    if (tecla in DIRECOES) {
      aoAgir?.();
      teclas.current.add(tecla);
      controladorRef.current?.direcionar(somarDirecoes(teclas.current, formatoRef.current));
    } else if (evento.key === " " && evento.target === evento.currentTarget) {
      alternarPausa();
    } else {
      return;
    }
    evento.preventDefault();
  }

  function aoSoltarTecla(evento: KeyboardEvent<HTMLDivElement>) {
    const tecla = evento.key.toLowerCase();
    if (!(tecla in DIRECOES) || !teclas.current.delete(tecla)) return;
    controladorRef.current?.direcionar(somarDirecoes(teclas.current, formatoRef.current));
  }

  function aoPerderFoco(evento: FocusEvent<HTMLDivElement>) {
    // RAP-02: o teclado só vale com foco no jogo; ao sair, as teclas seguradas são soltas.
    if (evento.currentTarget.contains(evento.relatedTarget as Node | null)) return;
    teclas.current.clear();
    controladorRef.current?.direcionar(null);
  }

  function peloToque(evento: PointerEvent<HTMLDivElement>) {
    const caixa = evento.currentTarget.getBoundingClientRect();
    if (caixa.width === 0 || caixa.height === 0) return;
    // O mesmo encaixe que a cena desenha (PAL-05, PAL-11 e 01B): px do palco → ponto da fase.
    const campo = campoNoPalco(caixa.width, caixa.height, janelaNoAlvo(evento.currentTarget));
    aoAgir?.();
    controladorRef.current?.tocar(naArea(campo, evento.clientX - caixa.left, evento.clientY - caixa.top));
  }

  const situacao = estado?.situacao ?? "pronta";
  const total = fase.estrelas.length;
  const regra = regraDasPassagens(fase);

  // DIF: com a pausa aberta, o tempo da tentativa fica parado.
  const pausada = situacao === "pausada";
  useEffect(() => {
    mudarPausa.current?.(pausada);
  }, [pausada]);

  return (
    <Stack
      gap="sm"
      ref={grupo}
      tabIndex={0}
      role="group"
      className={estilos.grupo}
      aria-label={`Trilha das Estrelas. ${regra ? `${regra} ` : ""}Toque no chão para a raposa andar até lá. Setas ou W, A, S e D movem a raposa; espaço pausa.`}
      onKeyDown={peloTeclado}
      onKeyUp={aoSoltarTecla}
      onBlur={aoPerderFoco}
    >
      {falha ? (
        <PainelPalco alerta>
          <p>Não foi possível carregar a floresta.</p>
          <BotaoHud principal icone="recomecar" onClick={() => setTentativa((n) => n + 1)}>
            Tentar novamente
          </BotaoHud>
        </PainelPalco>
      ) : null}
      {/* Progresso local na placa do título, como no protótipo; a contagem falada vem da descrição. */}
      <NoHud lugar="titulo">
        <span className={estilos.selo} aria-hidden="true">
          ★ {estado?.coletadas.length ?? 0} / {total}
        </span>
      </NoHud>
      <NoHud lugar="contador">
        <BotaoHud icone="pausar" somenteIcone onClick={pausar} disabled={situacao === "concluida" || situacao === "pausada"}>
          Pausar
        </BotaoHud>
      </NoHud>
      <div className={estilos.moldura}>
        <div ref={cena} className={estilos.cena} data-palco-pixi="" aria-hidden="true" onPointerDown={peloToque} />
        {/* Sem explicação na tela: dúvidas ficam em Dica / Como jogar. */}
        <Text size="sm" role="status" className={estilos.aviso} data-vazio="">
          {""}
        </Text>
      </div>
      <ModalPausaPalco
        aberta={situacao === "pausada"}
        aoContinuar={continuar}
        aoRecomecar={reiniciar}
        aoVerTrilha={aoEscolherFase}
        aoComoJogar={() => setComoJogar((aberto) => !aberto)}
        comoJogarAberto={comoJogar}
        textoComoJogar={regra ? <><p>{regra}</p><FiguraPassagens /><p>{COMO_ANDAR}</p></> : <p>{COMO_JOGAR}</p>}
        saida={saida}
      />
      {estado ? (
        // A contagem já está no HUD; a direção da estrela mais perto é para o leitor de tela.
        <VisuallyHidden>
          <Text size="sm">{descreverCena(estado, fase, formato)}</Text>
          {regra ? <Text size="sm" role="status" data-aviso-passagens="">{estado.aviso ?? ""}</Text> : null}
        </VisuallyHidden>
      ) : null}
    </Stack>
  );
}
