"use client";

import {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
} from "react";
import { Alert, Button, Text, VisuallyHidden } from "@mantine/core";
import { useReducedMotion } from "@mantine/hooks";
import type { ContratoTabuleiro } from "../contrato-tabuleiro";
import { NoHud } from "../palco-partida";
import { criarControladorCristais, type ControladorCristais } from "./controlador-cristais";
import { nomeDoTipo, type RenderizadorCristais } from "./cena-cristais";
import type { EstadoCristais, FaseCristais } from "./simulacao-cristais";
import estilos from "./cristais.module.css";

const INSTRUCAO = "Toque em dois cristais vizinhos. Junte três ou mais iguais.";

const carregarCena = () => import("./renderizador-pixi").then((m) => m.montarCenaPixi);

export function TabuleiroCristais({
  fase,
  aoConcluir,
  registrarObterDica,
  aoAgir,
}: { fase: FaseCristais } & ContratoTabuleiro) {
  const movimentoReduzido = useReducedMotion(false, { getInitialValueInEffect: false });
  const cena = useRef<HTMLDivElement>(null);
  const grupo = useRef<HTMLDivElement>(null);
  const controladorRef = useRef<ControladorCristais | null>(null);
  const renderizadorRef = useRef<RenderizadorCristais | null>(null);
  const pedidosDica = useRef(0);
  const concluir = useRef(aoConcluir);
  concluir.current = aoConcluir;
  const agir = useRef(aoAgir);
  agir.current = aoAgir;
  const [estado, setEstado] = useState<EstadoCristais | null>(null);
  const [falha, setFalha] = useState(false);
  const [tentativa, setTentativa] = useState(0);
  const [instrucao, setInstrucao] = useState(true);

  useEffect(() => {
    const alvo = cena.current;
    if (!alvo) return;
    let cancelado = false;
    let renderizador: RenderizadorCristais | null = null;
    const controlador = criarControladorCristais(fase, { movimentoReduzido });
    controladorRef.current = controlador;
    controlador.aoMudar = (novo) => setEstado(novo);
    controlador.aoConcluir = () => concluir.current();
    controlador.aoAgir = () => {
      setInstrucao(false);
      agir.current?.();
    };
    pedidosDica.current = 0;
    setEstado(controlador.estado);
    setFalha(false);
    setInstrucao(true);

    void (async () => {
      try {
        const montar = await carregarCena();
        if (cancelado) return;
        renderizador = await montar({ alvo, controlador });
        renderizadorRef.current = renderizador;
        if (cancelado) renderizador.destruir();
      } catch {
        if (!cancelado) setFalha(true);
      }
    })();

    return () => {
      cancelado = true;
      controlador.aoMudar = null;
      controlador.aoConcluir = null;
      controlador.aoAgir = null;
      renderizador?.destruir();
      renderizadorRef.current = null;
      controladorRef.current = null;
    };
  }, [fase, movimentoReduzido, tentativa]);

  useEffect(() => {
    registrarObterDica(() => {
      const controlador = controladorRef.current;
      if (!controlador) return null;
      pedidosDica.current += 1;
      return controlador.pedirDica(pedidosDica.current);
    });
    return () => registrarObterDica(null);
  }, [registrarObterDica, fase, tentativa]);

  const aoTecla = (evento: KeyboardEvent<HTMLDivElement>) => {
    const controlador = controladorRef.current;
    if (!controlador) return;
    const tecla = evento.key.toLowerCase();
    if (tecla === "arrowup" || tecla === "w") {
      evento.preventDefault();
      controlador.moverFoco(-1, 0);
    } else if (tecla === "arrowdown" || tecla === "s") {
      evento.preventDefault();
      controlador.moverFoco(1, 0);
    } else if (tecla === "arrowleft" || tecla === "a") {
      evento.preventDefault();
      controlador.moverFoco(0, -1);
    } else if (tecla === "arrowright" || tecla === "d") {
      evento.preventDefault();
      controlador.moverFoco(0, 1);
    } else if (tecla === "enter" || tecla === " ") {
      evento.preventDefault();
      controlador.ativarFoco();
    }
  };

  const aoPonteiro = (evento: PointerEvent<HTMLDivElement>) => {
    if (evento.button !== 0) return;
    const renderizador = renderizadorRef.current;
    const controlador = controladorRef.current;
    if (!renderizador || !controlador) return;
    const celula = renderizador.celulaNoPonto(evento.clientX, evento.clientY);
    if (!celula) return;
    evento.preventDefault();
    grupo.current?.focus();
    controlador.selecionar(celula);
  };

  const coletados = estado?.coletados ?? 0;
  const progressoVisivel = `${coletados}/${fase.meta}`;
  const progressoFalado = `Cristais coletados: ${coletados} de ${fase.meta}.`;

  const descricaoFoco = (() => {
    if (!estado) return "";
    const [linha, coluna] = estado.foco;
    const tipo = estado.celulas[linha][coluna];
    return `Foco na linha ${linha + 1}, coluna ${coluna + 1}, ${nomeDoTipo(tipo)}.`;
  })();

  if (falha) {
    return (
      <Alert className={estilos.falha} color="red" title="Não foi possível carregar o jogo.">
        <Button onClick={() => setTentativa((n) => n + 1)}>Tentar novamente</Button>
      </Alert>
    );
  }

  return (
    <div
      ref={grupo}
      className={estilos.raiz}
      tabIndex={0}
      role="application"
      aria-label="Jardim dos Cristais"
      onKeyDown={aoTecla}
    >
      <NoHud lugar="titulo">
        <span className={estilos.selo} aria-hidden="true">
          {progressoVisivel}
        </span>
        <VisuallyHidden aria-live="polite">{progressoFalado}</VisuallyHidden>
      </NoHud>
      <VisuallyHidden aria-live="polite">{descricaoFoco}</VisuallyHidden>
      <div className={estilos.moldura}>
        <div
          ref={cena}
          className={estilos.cena}
          data-tabuleiro-cristais
          aria-hidden="true"
          onPointerDown={aoPonteiro}
        />
        {instrucao ? <p className={estilos.instrucao}>{INSTRUCAO}</p> : null}
        <Text
          size="sm"
          role="status"
          className={estilos.aviso}
          data-vazio={estado?.aviso ? undefined : ""}
        >
          {estado?.aviso ?? ""}
        </Text>
      </div>
    </div>
  );
}
