"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
} from "react";
import Link from "next/link";
import { Modal, Text, VisuallyHidden } from "@mantine/core";
import { useReducedMotion } from "@mantine/hooks";
import type { ContratoTabuleiro } from "../contrato-tabuleiro";
import { NoHud, useCamadaDoPalco, useSaidaDoPalco } from "../palco-partida";
import { BotaoHud, PainelPalco } from "../hud-palco";
import { criarControladorCristais, type ControladorCristais } from "./controlador-cristais";
import { nomeDoTipo, type RenderizadorCristais } from "./cena-cristais";
import { classificarGesto, type EstadoCristais, type FaseCristais } from "./simulacao-cristais";
import estilos from "./cristais.module.css";
import estilosPalco from "../palco.module.css";

const INSTRUCAO = "Toque em dois cristais vizinhos. Junte três ou mais iguais.";
const COMO_JOGAR =
  "Toque em dois cristais vizinhos ou arraste de um para o outro. Junte três ou mais iguais em linha ou coluna. Setas ou W, A, S e D movem o foco; Enter ou Espaço seleciona.";

const carregarCena = () => import("./renderizador-pixi").then((m) => m.montarCenaPixi);

type GestoPonteiro = {
  id: number;
  inicio: readonly [number, number];
  x: number;
  y: number;
};

export function TabuleiroCristais({
  fase,
  aoConcluir,
  registrarObterDica,
  aoEscolherFase,
  aoAgir,
  aoMudarPausa,
  aoReiniciar,
}: { fase: FaseCristais } & ContratoTabuleiro) {
  const movimentoReduzido = useReducedMotion(false, { getInitialValueInEffect: false });
  const cena = useRef<HTMLDivElement>(null);
  const grupo = useRef<HTMLDivElement>(null);
  const controladorRef = useRef<ControladorCristais | null>(null);
  const renderizadorRef = useRef<RenderizadorCristais | null>(null);
  const gestoRef = useRef<GestoPonteiro | null>(null);
  const pausadaRef = useRef(false);
  const pedidosDica = useRef(0);
  const concluir = useRef(aoConcluir);
  concluir.current = aoConcluir;
  const agir = useRef(aoAgir);
  agir.current = aoAgir;
  const mudarPausa = useRef(aoMudarPausa);
  mudarPausa.current = aoMudarPausa;
  const [estado, setEstado] = useState<EstadoCristais | null>(null);
  const [falha, setFalha] = useState(false);
  const [tentativa, setTentativa] = useState(0);
  const [instrucao, setInstrucao] = useState(true);
  const [pausada, setPausada] = useState(false);
  const [comoJogar, setComoJogar] = useState(false);
  const camada = useCamadaDoPalco();
  const saida = useSaidaDoPalco();

  useEffect(() => {
    pausadaRef.current = pausada;
  }, [pausada]);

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
    gestoRef.current = null;
    setEstado(controlador.estado);
    setFalha(false);
    setInstrucao(true);
    setPausada(false);
    setComoJogar(false);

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
    grupo.current?.focus();
  }, []);

  useEffect(() => {
    registrarObterDica(() => {
      const controlador = controladorRef.current;
      if (!controlador) return null;
      pedidosDica.current += 1;
      return controlador.pedirDica(pedidosDica.current);
    });
    return () => registrarObterDica(null);
  }, [registrarObterDica, fase, tentativa]);

  useEffect(() => {
    mudarPausa.current?.(pausada);
  }, [pausada]);

  const continuar = useCallback(() => {
    setComoJogar(false);
    setPausada(false);
  }, []);

  const pausar = useCallback(() => {
    if (controladorRef.current?.estado.situacao === "concluida") return;
    gestoRef.current = null;
    setPausada(true);
  }, []);

  const reiniciar = useCallback(() => {
    setComoJogar(false);
    setPausada(false);
    setInstrucao(true);
    pedidosDica.current = 0;
    controladorRef.current?.reiniciar();
    aoReiniciar?.();
  }, [aoReiniciar]);

  const aoTecla = (evento: KeyboardEvent<HTMLDivElement>) => {
    if (evento.altKey || evento.ctrlKey || evento.metaKey) return;
    if (!evento.currentTarget.contains(evento.target as Node)) return;
    if (pausadaRef.current) return;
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
      if (tecla === " " && evento.target === evento.currentTarget) {
        pausar();
        return;
      }
      controlador.ativarFoco();
    }
  };

  const aoPonteiroBaixo = (evento: PointerEvent<HTMLDivElement>) => {
    if (evento.button !== 0 || !evento.isPrimary || pausadaRef.current) return;
    const renderizador = renderizadorRef.current;
    const controlador = controladorRef.current;
    if (!renderizador || !controlador) return;
    const celula = renderizador.celulaNoPonto(evento.clientX, evento.clientY);
    if (!celula) return;
    evento.preventDefault();
    grupo.current?.focus();
    gestoRef.current = { id: evento.pointerId, inicio: celula, x: evento.clientX, y: evento.clientY };
    evento.currentTarget.setPointerCapture(evento.pointerId);
  };

  const aoPonteiroFim = (evento: PointerEvent<HTMLDivElement>) => {
    const gesto = gestoRef.current;
    if (!gesto || gesto.id !== evento.pointerId) return;
    gestoRef.current = null;
    if (pausadaRef.current) return;
    const renderizador = renderizadorRef.current;
    const controlador = controladorRef.current;
    if (!renderizador || !controlador) return;
    const fim = renderizador.celulaNoPonto(evento.clientX, evento.clientY);
    controlador.gesticular(
      classificarGesto({
        inicio: gesto.inicio,
        fim,
        dx: evento.clientX - gesto.x,
        dy: evento.clientY - gesto.y,
      }),
    );
  };

  const aoPonteiroCancelar = (evento: PointerEvent<HTMLDivElement>) => {
    if (gestoRef.current?.id === evento.pointerId) gestoRef.current = null;
  };

  const coletados = estado?.coletados ?? 0;
  const progressoVisivel = `✦ ${coletados} / ${fase.meta}`;
  const progressoFalado = `Cristais coletados: ${coletados} de ${fase.meta}.`;
  const concluida = estado?.situacao === "concluida";

  const descricaoFoco = (() => {
    if (!estado) return "";
    const [linha, coluna] = estado.foco;
    const tipo = estado.celulas[linha][coluna];
    return `Foco na linha ${linha + 1}, coluna ${coluna + 1}, ${nomeDoTipo(tipo)}.`;
  })();

  if (falha) {
    return (
      <PainelPalco alerta>
        <p>Não foi possível carregar o jardim.</p>
        <BotaoHud principal icone="recomecar" onClick={() => setTentativa((n) => n + 1)}>
          Tentar novamente
        </BotaoHud>
      </PainelPalco>
    );
  }

  return (
    <div
      ref={grupo}
      className={estilos.raiz}
      tabIndex={0}
      role="application"
      aria-label="Jardim dos Cristais. Toque ou arraste cristais vizinhos. Setas ou W, A, S e D movem o foco; Enter ou Espaço seleciona; espaço no tabuleiro pausa."
      onKeyDown={aoTecla}
    >
      <NoHud lugar="titulo">
        <span className={estilos.selo} aria-hidden="true">
          {progressoVisivel}
        </span>
        <VisuallyHidden aria-live="polite">{progressoFalado}</VisuallyHidden>
      </NoHud>
      <NoHud lugar="contador">
        <BotaoHud icone="pausar" somenteIcone onClick={pausar} disabled={concluida || pausada}>
          Pausar
        </BotaoHud>
      </NoHud>
      <VisuallyHidden aria-live="polite">{descricaoFoco}</VisuallyHidden>
      <div className={estilos.moldura}>
        <div
          ref={cena}
          className={estilos.cena}
          data-tabuleiro-cristais
          data-palco-pixi=""
          aria-hidden="true"
          onPointerDown={aoPonteiroBaixo}
          onPointerUp={aoPonteiroFim}
          onPointerCancel={aoPonteiroCancelar}
        />
        {instrucao ? <p className={estilos.instrucao}>{INSTRUCAO}</p> : null}
        <Text
          size="sm"
          role="status"
          className={estilos.aviso}
          data-vazio={estado?.aviso && !instrucao ? undefined : ""}
        >
          {instrucao ? "" : (estado?.aviso ?? "")}
        </Text>
      </div>
      <Modal.Root
        opened={pausada}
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
    </div>
  );
}
