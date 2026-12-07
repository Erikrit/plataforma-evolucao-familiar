"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { Modal } from "@mantine/core";
import { useReducedMotion } from "@mantine/hooks";
import type { ContratoTabuleiro } from "../contrato-tabuleiro";
import { NoHud, useCamadaDoPalco, useSaidaDoPalco } from "../palco-partida";
import { BotaoHud, PainelPalco } from "../hud-palco";
import {
  criarPartida,
  INSTRUMENTOS,
  MUSICOS,
  NOMES,
  SIMBOLOS,
  type CodigoMusico,
  type EstadoOrquestra,
} from "./partida";
import { montarCena, type PinturaOrquestra } from "./cena";
import estilos from "./tabuleiro.module.css";

const INSTRUCAO = "Observe os bichos. Depois toque neles na mesma ordem.";
const SINAL_MS = 410;
const PAUSA_MS = 230;
const SINAL_REDUZIDO_MS = 700;

function rotuloAcao(estado: EstadoOrquestra) {
  if (estado === "erro") return "Tentar de novo";
  if (estado === "rodada_ok") return "Próxima rodada";
  if (estado === "resposta") return "Repetir sequência";
  return "Mostrar sequência";
}

export function TabuleiroOrquestra({
  sequencias,
  aoAgir,
  aoConcluir,
  aoMudarPausa,
  aoReiniciar,
  aoEscolherFase,
  registrarObterDica,
}: ContratoTabuleiro & { sequencias: string[] }) {
  const partida = useMemo(() => criarPartida(sequencias), [sequencias]);
  const [estado, setEstado] = useState(partida.estado);
  const [rodada, setRodada] = useState(0);
  const [cursor, setCursor] = useState(0);
  const [aviso, informar] = useState(INSTRUCAO);
  const [pausa, pausar] = useState(false);
  const [erroCena, falhar] = useState(false);
  const [tentativa, retentar] = useState(0);
  const [pronta, preparar] = useState(false);
  const [pintura, setPintura] = useState<PinturaOrquestra>({
    aceso: null,
    resposta: null,
    marcaEstatica: null,
  });
  const alvo = useRef<HTMLDivElement>(null);
  const acao = useRef<HTMLButtonElement>(null);
  const desenho = useRef<Awaited<ReturnType<typeof montarCena>> | null>(null);
  const dicas = useRef(0);
  const timers = useRef<number[]>([]);
  const reduzido = useReducedMotion(false, { getInitialValueInEffect: false });
  const camada = useCamadaDoPalco();
  const saida = useSaidaDoPalco();

  const sincronizar = useCallback(() => {
    setEstado(partida.estado());
    setRodada(partida.rodada());
    setCursor(partida.cursor());
  }, [partida]);

  const limparTimers = useCallback(() => {
    for (const id of timers.current) window.clearTimeout(id);
    timers.current = [];
  }, []);

  const pintar = useCallback((proxima: PinturaOrquestra) => {
    setPintura(proxima);
    desenho.current?.pintar(proxima);
  }, []);

  const interromper = useCallback(() => {
    limparTimers();
    partida.interromperApresentacao();
    pintar({ aceso: null, resposta: null, marcaEstatica: null });
    sincronizar();
    if (partida.estado() === "pronta") {
      informar("Mostre a sequência novamente para continuar.");
    }
  }, [limparTimers, partida, pintar, sincronizar]);

  useEffect(() => {
    let cancelada = false;
    falhar(false);
    preparar(false);
    dicas.current = 0;
    partida.reiniciar();
    sincronizar();
    informar(INSTRUCAO);
    pintar({ aceso: null, resposta: null, marcaEstatica: null });
    if (!alvo.current) return;
    void montarCena(alvo.current).then((cena) => {
      if (cancelada) {
        cena.destruir();
        return;
      }
      desenho.current = cena;
      preparar(true);
    }).catch(() => {
      if (!cancelada) falhar(true);
    });
    function visibilidade() {
      if (document.hidden) interromper();
    }
    document.addEventListener("visibilitychange", visibilidade);
    return () => {
      cancelada = true;
      document.removeEventListener("visibilitychange", visibilidade);
      limparTimers();
      desenho.current?.destruir();
      desenho.current = null;
    };
  }, [sequencias, partida, pintar, sincronizar, interromper, limparTimers, tentativa]);

  useEffect(() => {
    registrarObterDica(() => {
      if (!desenho.current) return null;
      interromper();
      if (++dicas.current === 1) {
        return "Observe o animal e o símbolo. Use Mostrar sequência ou Repetir sequência para rever a ordem.";
      }
      acao.current?.focus();
      return "Este botão mostra de novo a sequência desta rodada.";
    });
    return () => registrarObterDica(null);
  }, [interromper, registrarObterDica]);

  function esperar(ms: number, token: number) {
    return new Promise<boolean>((resolve) => {
      const id = window.setTimeout(() => {
        timers.current = timers.current.filter((t) => t !== id);
        resolve(partida.revisao() === token);
      }, ms);
      timers.current.push(id);
    });
  }

  async function apresentar() {
    if (!pronta || pausa) return;
    const token = partida.iniciarApresentacao();
    if (token == null) return;
    aoAgir?.();
    informar("Observe a sequência.");
    sincronizar();
    pintar({ aceso: null, resposta: null, marcaEstatica: null });
    const sequencia = partida.sequenciaAtual();
    for (const codigo of sequencia) {
      const musico = codigo as CodigoMusico;
      if (reduzido) {
        pintar({ aceso: null, resposta: null, marcaEstatica: musico });
        if (!(await esperar(SINAL_REDUZIDO_MS, token))) return;
        pintar({ aceso: null, resposta: null, marcaEstatica: null });
        if (!(await esperar(PAUSA_MS, token))) return;
      } else {
        pintar({ aceso: musico, resposta: null, marcaEstatica: null });
        if (!(await esperar(SINAL_MS, token))) return;
        pintar({ aceso: null, resposta: null, marcaEstatica: null });
        if (!(await esperar(PAUSA_MS, token))) return;
      }
    }
    if (!partida.finalizarApresentacao(token)) return;
    sincronizar();
    informar("Sua vez. Toque na mesma ordem.");
  }

  function tocar(codigo: CodigoMusico) {
    if (!pronta || pausa) return;
    const resultado = partida.tocar(codigo);
    if (!resultado) return;
    aoAgir?.();
    pintar({
      aceso: null,
      resposta: { codigo, certo: resultado.certo },
      marcaEstatica: null,
    });
    sincronizar();
    if (!resultado.certo) {
      informar("Quase! Tente de novo com a mesma sequência.");
      return;
    }
    if (partida.estado() === "concluida") {
      informar("As três rodadas foram concluídas!");
      aoConcluir();
      return;
    }
    if (partida.estado() === "rodada_ok") {
      informar("Rodada concluída!");
      return;
    }
    informar(`Acertos: ${resultado.cursor} / ${partida.sequenciaAtual().length}`);
  }

  function mudarPausa(aberta: boolean) {
    if (aberta) interromper();
    pausar(aberta);
    aoMudarPausa?.(aberta);
  }

  function reiniciar() {
    mudarPausa(false);
    limparTimers();
    partida.reiniciar();
    dicas.current = 0;
    pintar({ aceso: null, resposta: null, marcaEstatica: null });
    sincronizar();
    informar(INSTRUCAO);
    aoReiniciar?.();
  }

  const sequencia = sequencias[rodada] ?? sequencias[0];
  const acaoDesabilitada = !pronta || erroCena || estado === "apresentacao" || estado === "concluida" || pausa;

  return (
    <div className={estilos.raiz}>
      {erroCena ? (
        <PainelPalco alerta>
          <p>Não foi possível carregar o bosque.</p>
          <BotaoHud principal icone="recomecar" onClick={() => retentar((n) => n + 1)}>
            Tentar novamente
          </BotaoHud>
        </PainelPalco>
      ) : null}
      <NoHud lugar="titulo">
        <span aria-live="polite">
          Rodada {rodada + 1} / 3 · {cursor} / {sequencia.length} acertos
        </span>
      </NoHud>
      <NoHud lugar="contador">
        <BotaoHud icone="pausar" somenteIcone onClick={() => mudarPausa(true)}>
          Pausar
        </BotaoHud>
      </NoHud>
      <div className={estilos.palco} hidden={erroCena}>
        <div ref={alvo} className={estilos.arte} aria-hidden="true" data-palco-pixi="" />
        <div className={estilos.musicos} role="group" aria-label="Músicos do bosque">
          {MUSICOS.map((codigo) => (
            <button
              key={codigo}
              type="button"
              disabled={!pronta || erroCena || estado !== "resposta" || pausa}
              aria-label={`${NOMES[codigo]}, ${INSTRUMENTOS[codigo]}, símbolo ${SIMBOLOS[codigo]}`}
              data-musico={codigo}
              data-aceso={pintura.aceso === codigo || pintura.marcaEstatica === codigo ? "1" : undefined}
              data-resposta={
                pintura.resposta?.codigo === codigo
                  ? pintura.resposta.certo
                    ? "certo"
                    : "errado"
                  : undefined
              }
              onClick={() => tocar(codigo)}
            >
              {NOMES[codigo]}
            </button>
          ))}
        </div>
      </div>
      {!erroCena && <p className={estilos.aviso} role="status">{aviso}</p>}
      {!erroCena && (
        <div className={estilos.acoes}>
          <button
            ref={acao}
            type="button"
            disabled={acaoDesabilitada}
            onClick={() => void apresentar()}
          >
            {rotuloAcao(estado)}
          </button>
        </div>
      )}
      <Modal opened={pausa} onClose={() => mudarPausa(false)} title="Pausa" centered portalProps={camada}>
        <details>
          <summary>Como jogar</summary>
          <p>
            {INSTRUCAO} Os bichos acendem na apresentação. No modo de movimento reduzido, uma marca
            estática indica cada sinal. Sem som durante a partida.
          </p>
        </details>
        <BotaoHud icone="continuar" onClick={() => mudarPausa(false)}>
          Continuar
        </BotaoHud>
        <BotaoHud icone="recomecar" onClick={reiniciar}>
          Recomeçar
        </BotaoHud>
        {saida && <Link href={saida}>Sair</Link>}
        {aoEscolherFase && (
          <BotaoHud icone="fases" onClick={aoEscolherFase}>
            Escolher fase
          </BotaoHud>
        )}
      </Modal>
    </div>
  );
}
