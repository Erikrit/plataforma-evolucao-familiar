"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useReducedMotion } from "@mantine/hooks";
import type { ContratoTabuleiro } from "../contrato-tabuleiro";
import { NoHud, useSaidaDoPalco } from "../palco-partida";
import { BotaoHud, PainelPalco } from "../hud-palco";
import { ModalPausaPalco } from "../modal-pausa-palco";
import {
  criarPartida,
  elencoDaPartida,
  INSTRUMENTOS,
  NOTAS,
  ICONES_INSTRUMENTOS,
  type CodigoMusico,
  type EstadoOrquestra,
} from "./partida";
import { montarCena, type PinturaOrquestra } from "./cena";
import {
  deveTocarTomOrquestra,
  pararTonsOrquestra,
  prepararSomOrquestra,
  tocarTomMusico,
} from "@/lib/som-orquestra";
import estilos from "./tabuleiro.module.css";

const COMO_JOGAR =
  "Observe os instrumentos e as notas. Depois toque neles na mesma ordem. Cada cartão mostra o nome, o instrumento e a nota; o mesmo tom e destaque valem na apresentação e na resposta. No modo de movimento reduzido, uma marca estática indica cada sinal. Se o som estiver desligado, a partida segue só com o destaque visual.";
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
  const elenco = useMemo(() => elencoDaPartida(sequencias), [sequencias]);
  const [estado, setEstado] = useState(partida.estado);
  const [rodada, setRodada] = useState(0);
  const [cursor, setCursor] = useState(0);
  const [pausa, pausar] = useState(false);
  const [comoJogar, setComoJogar] = useState(false);
  const [erroCena, falhar] = useState(false);
  const [tentativa, retentar] = useState(0);
  const [pronta, preparar] = useState(false);
  const [somLigado, setSomLigado] = useState(true);
  const [audioIndisponivel, setAudioIndisponivel] = useState(false);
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
  const saida = useSaidaDoPalco();

  const sincronizarSom = useCallback(() => {
    setSomLigado(deveTocarTomOrquestra());
  }, []);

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
    pararTonsOrquestra();
    partida.interromperApresentacao();
    pintar({ aceso: null, resposta: null, marcaEstatica: null });
    sincronizar();
  }, [limparTimers, partida, pintar, sincronizar]);

  useEffect(() => {
    let cancelada = false;
    falhar(false);
    preparar(false);
    dicas.current = 0;
    partida.reiniciar();
    sincronizar();
    sincronizarSom();
    pintar({ aceso: null, resposta: null, marcaEstatica: null });
    if (!alvo.current) return;
    void montarCena(alvo.current, elenco).then((cena) => {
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
      else sincronizarSom();
    }
    function aoFocar() {
      sincronizarSom();
    }
    document.addEventListener("visibilitychange", visibilidade);
    window.addEventListener("focus", aoFocar);
    return () => {
      cancelada = true;
      document.removeEventListener("visibilitychange", visibilidade);
      window.removeEventListener("focus", aoFocar);
      limparTimers();
      pararTonsOrquestra();
      try {
        desenho.current?.destruir();
      } catch {
        // Destroy do Pixi não pode derrubar a comemoração.
      }
      desenho.current = null;
    };
  }, [sequencias, elenco, partida, pintar, sincronizar, sincronizarSom, interromper, limparTimers, tentativa]);

  useEffect(() => {
    registrarObterDica(() => {
      if (!desenho.current) return null;
      interromper();
      if (++dicas.current === 1) {
        return "Observe o instrumento, o nome e a nota. Use Mostrar sequência ou Repetir sequência para rever a ordem.";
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
    // Solicita a retomada no gesto e deixa a primeira nota para depois do desbloqueio.
    const audioPronto = prepararSomOrquestra();
    sincronizarSom();
    aoAgir?.();
    sincronizar();
    pintar({ aceso: null, resposta: null, marcaEstatica: null });
    const audioLiberado = await audioPronto;
    setAudioIndisponivel(!audioLiberado && deveTocarTomOrquestra());
    if (partida.revisao() !== token) return;
    const sequencia = partida.sequenciaAtual();
    for (const codigo of sequencia) {
      const musico = codigo as CodigoMusico;
      if (reduzido) {
        pintar({ aceso: null, resposta: null, marcaEstatica: musico });
        tocarTomMusico(musico);
        if (!(await esperar(SINAL_REDUZIDO_MS, token))) return;
        pintar({ aceso: null, resposta: null, marcaEstatica: null });
        if (!(await esperar(PAUSA_MS, token))) return;
      } else {
        pintar({ aceso: musico, resposta: null, marcaEstatica: null });
        tocarTomMusico(musico);
        if (!(await esperar(SINAL_MS, token))) return;
        pintar({ aceso: null, resposta: null, marcaEstatica: null });
        if (!(await esperar(PAUSA_MS, token))) return;
      }
    }
    if (!partida.finalizarApresentacao(token)) return;
    sincronizar();
  }

  function tocar(codigo: CodigoMusico) {
    if (!pronta || pausa) return;
    const resultado = partida.tocar(codigo);
    if (!resultado) return;
    prepararSomOrquestra();
    sincronizarSom();
    aoAgir?.();
    pintar({
      aceso: null,
      resposta: { codigo, certo: resultado.certo },
      marcaEstatica: null,
    });
    sincronizar();
    tocarTomMusico(codigo);
    if (!resultado.certo) return;
    if (partida.estado() === "concluida") {
      aoConcluir();
    }
  }

  function mudarPausa(aberta: boolean) {
    if (aberta) interromper();
    if (!aberta) setComoJogar(false);
    pausar(aberta);
    aoMudarPausa?.(aberta);
  }

  function reiniciar() {
    setComoJogar(false);
    mudarPausa(false);
    limparTimers();
    pararTonsOrquestra();
    partida.reiniciar();
    dicas.current = 0;
    pintar({ aceso: null, resposta: null, marcaEstatica: null });
    sincronizar();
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
      {!somLigado && !erroCena ? (
        <p className={estilos.avisoSom} role="status" data-som="off">
          Som desligado — os instrumentos só acendem
        </p>
      ) : null}
      {somLigado && audioIndisponivel && !erroCena ? (
        <p className={estilos.avisoSom} role="status">Som indisponível neste navegador. Acompanhe o destaque dos instrumentos.</p>
      ) : null}
      <div className={estilos.palco} hidden={erroCena} data-elenco={elenco.length}>
        <div ref={alvo} className={estilos.arte} aria-hidden="true" data-palco-pixi="" />
        <div
          className={estilos.musicos}
          data-colunas={elenco.length > 4 ? "3" : "2"}
          role="group"
          aria-label={`Músicos do bosque (${elenco.length})`}
        >
          {elenco.map((codigo) => (
            <button
              key={codigo}
              type="button"
              disabled={!pronta || erroCena || estado !== "resposta" || pausa}
              aria-label={`${INSTRUMENTOS[codigo]}, nota ${NOTAS[codigo]}`}
              data-musico={codigo}
              data-nota={NOTAS[codigo]}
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
              <span className={estilos.rotulo} aria-hidden="true">
                <span style={{ fontSize: "1.8em", lineHeight: 1 }}>{ICONES_INSTRUMENTOS[codigo]}</span>
                <strong>{NOTAS[codigo]}</strong>
                <small>{INSTRUMENTOS[codigo]}</small>
              </span>
            </button>
          ))}
        </div>
      </div>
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
      <ModalPausaPalco
        aberta={pausa}
        aoContinuar={() => mudarPausa(false)}
        aoRecomecar={reiniciar}
        aoVerTrilha={aoEscolherFase}
        aoComoJogar={() => setComoJogar((aberto) => !aberto)}
        comoJogarAberto={comoJogar}
        textoComoJogar={<p>{COMO_JOGAR}</p>}
        saida={saida}
      />
    </div>
  );
}
