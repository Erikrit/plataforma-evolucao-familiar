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
import Link from "next/link";
import { Modal, Stack, Text, VisuallyHidden } from "@mantine/core";
import { useReducedMotion } from "@mantine/hooks";
import type { ContratoTabuleiro } from "../contrato-tabuleiro";
import { NoHud, useCamadaDoPalco, useSaidaDoPalco } from "../palco-partida";
import { BotaoHud, PainelPalco } from "../hud-palco";
import { janelaNoAlvo } from "../janela-jogo";
import { criarControladorEstrelas, type ControladorEstrelas } from "./controlador-estrelas";
import { campoNoPalco, direcaoNaArea, naArea, type RenderizadorEstrelas } from "./cena-estrelas";
import {
  descreverCena,
  dicaEstrelas,
  type EstadoEstrelas,
  type FaseEstrelas,
  type FormatoCampo,
  type Ponto,
} from "./simulacao-estrelas";
import estilos from "./estrelas.module.css";
import estilosPalco from "../palco.module.css";

/** Instrução do protótipo aprovado (V2-PALCO 04B): some no primeiro gesto (DEC-06). */
const INSTRUCAO = "Toque na clareira para guiar a raposa.";
const COMO_JOGAR = "Toque no chão ou nas estrelas para a raposa andar até lá. Setas ou W, A, S e D também guiam. Contorne as pedras e recolha as cinco estrelas.";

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
  const camada = useCamadaDoPalco();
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
      aria-label="Trilha das Estrelas. Toque no chão para a raposa andar até lá. Setas ou W, A, S e D movem a raposa; espaço pausa."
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
        {/* Instrução do protótipo, sem tomar altura do campo; some no primeiro gesto (DEC-06). */}
        {situacao === "pronta" ? <p className={estilos.instrucao}>{INSTRUCAO}</p> : null}
        <Text size="sm" role="status" className={estilos.aviso} data-vazio={estado?.aviso && situacao !== "pronta" ? undefined : ""}>
          {situacao === "pronta" ? "" : (estado?.aviso ?? "")}
        </Text>
      </div>
      {/* Pausa (DEC-06): continuar, recomeçar, como jogar e sair, num painel do mundo da Trilha. */}
      <Modal.Root
        opened={situacao === "pausada"}
        onClose={continuar}
        centered
        size="sm"
        portalProps={camada}
        transitionProps={{ transition: "pop", duration: 150 }}
      >
        <Modal.Overlay backgroundOpacity={0.45} />
        <Modal.Content className={estilos.painelPausa}>
          <Modal.Body p={0}>
            <Modal.Title className={estilos.tituloPausa}>Pausa</Modal.Title>
            {comoJogar ? <p className={estilos.textoPausa}>{COMO_JOGAR}</p> : null}
            <div className={estilos.acoesPausa}>
              <BotaoHud principal icone="continuar" onClick={continuar}>
                Continuar
              </BotaoHud>
              <BotaoHud icone="recomecar" onClick={reiniciar}>
                Recomeçar
              </BotaoHud>
              <BotaoHud icone="dica" onClick={() => setComoJogar((aberto) => !aberto)}>
                Como jogar
              </BotaoHud>
              {aoEscolherFase ? (
                <BotaoHud icone="fases" onClick={aoEscolherFase}>
                  Escolher fase
                </BotaoHud>
              ) : null}
              {saida ? (
                <Link href={saida} className={estilosPalco.botaoHud}>
                  Sair
                </Link>
              ) : null}
            </div>
          </Modal.Body>
        </Modal.Content>
      </Modal.Root>
      {estado ? (
        // A contagem já está no HUD; a direção da estrela mais perto é para o leitor de tela.
        <VisuallyHidden>
          <Text size="sm">{descreverCena(estado, fase, formato)}</Text>
        </VisuallyHidden>
      ) : null}
    </Stack>
  );
}
