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
import { Alert, Button, Stack, Text } from "@mantine/core";
import { useReducedMotion } from "@mantine/hooks";
import type { ContratoTabuleiro } from "../contrato-tabuleiro";
import { NoHud } from "../palco-partida";
import { criarControladorEstrelas, type ControladorEstrelas } from "./controlador-estrelas";
import { naArea, type RenderizadorEstrelas } from "./cena-estrelas";
import {
  descreverCena,
  dicaEstrelas,
  type EstadoEstrelas,
  type FaseEstrelas,
  type Ponto,
} from "./simulacao-estrelas";
import estilos from "./estrelas.module.css";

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

function somarDirecoes(teclas: ReadonlySet<string>): Ponto | null {
  let x = 0;
  let y = 0;
  for (const tecla of teclas) {
    x += DIRECOES[tecla][0];
    y += DIRECOES[tecla][1];
  }
  return x === 0 && y === 0 ? null : [x, y];
}

export function TabuleiroEstrelas({
  fase,
  aoConcluir,
  registrarObterDica,
}: { fase: FaseEstrelas } & ContratoTabuleiro) {
  const movimentoReduzido = useReducedMotion(false, { getInitialValueInEffect: false });
  const cena = useRef<HTMLDivElement>(null);
  const grupo = useRef<HTMLDivElement>(null);
  const controladorRef = useRef<ControladorEstrelas | null>(null);
  const teclas = useRef(new Set<string>());
  const pedidosDica = useRef({ coletadas: -1, nivel: 0 });
  const concluir = useRef(aoConcluir);
  concluir.current = aoConcluir;
  const [estado, setEstado] = useState<EstadoEstrelas | null>(null);
  const [falha, setFalha] = useState(false);
  const [tentativa, setTentativa] = useState(0);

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
    const observador = new ResizeObserver(() => renderizador?.redimensionar(alvo.clientWidth));

    void (async () => {
      try {
        const montar = await carregarCena();
        if (cancelado) return;
        renderizador = await montar({ alvo, controlador, largura: alvo.clientWidth });
        if (cancelado) renderizador.destruir();
        else observador.observe(alvo);
      } catch {
        if (!cancelado) setFalha(true);
      }
    })();

    return () => {
      cancelado = true;
      observador.disconnect();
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
      const dica = dicaEstrelas(controlador.estado, fase, pedidos.nivel);
      controlador.dicaEstrela = dica?.estrela ?? null;
      return dica?.texto ?? null;
    });
    return () => registrarObterDica(null);
  }, [fase, registrarObterDica]);

  const alternarPausa = useCallback(() => controladorRef.current?.alternarPausa(), []);
  const reiniciar = useCallback(() => {
    teclas.current.clear();
    pedidosDica.current = { coletadas: -1, nivel: 0 };
    controladorRef.current?.reiniciar();
  }, []);

  function peloTeclado(evento: KeyboardEvent<HTMLDivElement>) {
    if (evento.altKey || evento.ctrlKey || evento.metaKey) return;
    // Pausar e Recomeçar ficam no HUD (portal): a tecla neles não move a raposa.
    if (!evento.currentTarget.contains(evento.target as Node)) return;
    const tecla = evento.key.toLowerCase();
    if (tecla in DIRECOES) {
      teclas.current.add(tecla);
      controladorRef.current?.direcionar(somarDirecoes(teclas.current));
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
    controladorRef.current?.direcionar(somarDirecoes(teclas.current));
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
    controladorRef.current?.tocar(
      naArea((evento.clientX - caixa.left) / caixa.width, (evento.clientY - caixa.top) / caixa.height),
    );
  }

  const situacao = estado?.situacao ?? "pronta";
  const total = fase.estrelas.length;

  return (
    <Stack
      gap="sm"
      ref={grupo}
      tabIndex={0}
      role="group"
      className={estilos.grupo}
      aria-label="Trilha das Estrelas. Toque no chão para a raposa andar até lá. Setas ou W, A, S e D movem a raposa; espaço pausa ou continua."
      onKeyDown={peloTeclado}
      onKeyUp={aoSoltarTecla}
      onBlur={aoPerderFoco}
    >
      <Text fw={600}>Guie a raposa e recolha as cinco estrelas.</Text>
      {falha ? (
        <Alert color="red" role="alert">
          <Stack align="flex-start">
            <Text size="sm">Não foi possível carregar a floresta.</Text>
            <Button onClick={() => setTentativa((n) => n + 1)}>Tentar novamente</Button>
          </Stack>
        </Alert>
      ) : null}
      <NoHud lugar="contador">
        <span className={estilos.selo} aria-hidden="true">
          ★ {estado?.coletadas.length ?? 0} / {total}
        </span>
      </NoHud>
      <div className={estilos.moldura}>
        <div ref={cena} className={estilos.cena} aria-hidden="true" onPointerDown={peloToque} />
        {situacao === "pronta" ? (
          <Button className={estilos.comecar} size="lg" onClick={alternarPausa}>
            Começar
          </Button>
        ) : null}
        {situacao === "pausada" ? (
          <span className={estilos.pausado} aria-hidden="true">
            Pausado
          </span>
        ) : null}
      </div>
      <NoHud lugar="jogo">
        <Button
          variant="light"
          px="sm"
          className={estilos.botao}
          onClick={alternarPausa}
          disabled={situacao === "pronta" || situacao === "concluida"}
        >
          {situacao === "pausada" ? "Continuar" : "Pausar"}
        </Button>
        <Button
          variant="default"
          px="sm"
          className={estilos.botao}
          onClick={reiniciar}
          disabled={situacao === "pronta" || situacao === "concluida"}
        >
          Recomeçar
        </Button>
      </NoHud>
      {estado ? (
        <>
          <Text size="sm">{descreverCena(estado, fase)}</Text>
          <Text size="sm" role="status">
            {estado.aviso ?? ""}
          </Text>
        </>
      ) : null}
    </Stack>
  );
}
