"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { useReducedMotion } from "@mantine/hooks";
import type { ContratoTabuleiro } from "../contrato-tabuleiro";
import { NoHud, useSaidaDoPalco } from "../palco-partida";
import { BotaoHud } from "../hud-palco";
import { ModalPausaPalco } from "../modal-pausa-palco";
import { ARTE_FIGURAS } from "./figuras";
import {
  ALTURA,
  COMO_JOGAR,
  FIGURAS,
  LARGURA,
  TOLERANCIA,
  bandeja,
  centroDaMetade,
  costura as costuraDoCorte,
  criarPartida,
  figuraDaPeca,
  ladoDaPeca,
  nomeDaMetade,
  objetivoDaFase,
  recorte,
  type FaseQuebraCabeca,
  type FiguraDaFase,
} from "./motor";
import estilos from "./tabuleiro.module.css";

/** O dedo não cobre a peça: ela fica um pouco acima do ponto de toque (protótipo). */
const ACIMA_DO_DEDO = 12;
/** Movimento mínimo para virar arraste; abaixo disso é toque (protótipo). */
const LIMIAR_ARRASTE = 6;
const VAGALUMES = [[38, 72], [92, 300], [262, 36], [410, 210], [468, 96], [180, 318], [330, 312]] as const;

type Arraste = { peca: number; ponteiro: number; x0: number; y0: number; moveu: boolean };

/** Metade de uma figura (recorte próprio dela, `#qc-r<índice>-<lado>`): corpo colorido com detalhes ou contorno tracejado da silhueta. */
function Metade({ f, indice, lado, contorno, costura }: { f: FiguraDaFase; indice: number; lado: number; contorno?: boolean; costura: boolean }) {
  const arte = ARTE_FIGURAS[f.figura];
  return (
    <>
      <g clipPath={`url(#qc-r${indice}-${lado})`}>
        {contorno ? <use href={`#qc-f-${f.figura}`} className={estilos.halo} /> : null}
        <use href={`#qc-f-${f.figura}`} className={contorno ? estilos.contorno : estilos.corpo} fill={contorno ? undefined : arte.cor} />
        {contorno ? null : <g pointerEvents="none">{arte.detalhe}</g>}
      </g>
      {costura ? (
        <g clipPath={`url(#qc-forma-${f.figura})`} pointerEvents="none">
          <path
            d={costuraDoCorte(f)}
            fill="none"
            stroke={contorno ? "#fcdda2" : "#584c3c"}
            strokeWidth={1.5}
            strokeDasharray={contorno ? "4 4" : undefined}
          />
        </g>
      ) : null}
    </>
  );
}

export function TabuleiroQuebraCabeca({
  fase,
  aoAgir,
  aoConcluir,
  aoMudarPausa,
  aoReiniciar,
  aoEscolherFase,
  registrarObterDica,
}: ContratoTabuleiro & { fase: FaseQuebraCabeca }) {
  const partida = useMemo(() => criarPartida(fase), [fase]);
  const [, forcar] = useState(0);
  const [status, setStatus] = useState("");
  const [pausa, pausar] = useState(false);
  const [comoJogar, setComoJogar] = useState(false);
  /** Peça sendo arrastada e onde está o ponto de toque (unidades do SVG). */
  const [arrasto, setArrasto] = useState<{ peca: number; x: number; y: number } | null>(null);
  const arraste = useRef<Arraste | null>(null);
  const concluiu = useRef(false);
  const svg = useRef<SVGSVGElement>(null);
  const reduzido = useReducedMotion(false, { getInitialValueInEffect: false });
  const saida = useSaidaDoPalco();
  const sincronizar = useCallback(() => forcar((n) => n + 1), []);
  const b = useMemo(() => bandeja(partida.total), [partida]);
  const nomeDaPeca = (peca: number) => {
    const f = fase.figuras[figuraDaPeca(peca)];
    return `${FIGURAS[f.figura].nome}, ${nomeDaMetade(f.corte, ladoDaPeca(peca))}`;
  };

  const zerar = useCallback(() => {
    partida.reiniciar();
    arraste.current = null;
    concluiu.current = false;
    setArrasto(null);
    setStatus("");
    sincronizar();
  }, [partida, sincronizar]);

  useEffect(() => {
    zerar();
  }, [zerar]);

  useEffect(() => {
    registrarObterDica(() => {
      const { texto } = partida.dica();
      sincronizar();
      return texto || null;
    });
    return () => registrarObterDica(null);
  }, [partida, registrarObterDica, sincronizar]);

  function escolher(peca: number) {
    if (pausa || !partida.selecionar(peca)) return;
    aoAgir?.();
    setStatus(`${nomeDaPeca(peca)}: procure a silhueta com o mesmo contorno.`);
    sincronizar();
  }

  function encaixar(peca: number, figura: number) {
    const resultado = partida.encaixar(peca, figura);
    if (resultado === "ignorada") return;
    aoAgir?.();
    if (resultado === "diferente") setStatus("Esse contorno é diferente. Experimente outro encaixe.");
    else if (partida.concluida()) setStatus("Clareira completa! Você encontrou todos os encaixes.");
    else if (partida.completa(figura)) setStatus(`Figura completa: ${FIGURAS[fase.figuras[figura].figura].nome}!`);
    else setStatus(`Peça encaixada: ${nomeDaPeca(peca)}.`);
    sincronizar();
    if (partida.concluida() && !concluiu.current) {
      concluiu.current = true;
      aoConcluir();
    }
  }

  function tocarSilhueta(figura: number) {
    if (pausa || partida.completa(figura)) return;
    const peca = partida.selecionada();
    if (peca === null) {
      setStatus("Escolha uma peça primeiro.");
      return;
    }
    encaixar(peca, figura);
  }

  /** Ponto do evento em unidades do SVG (o palco amplia o desenho sem mudar as medidas do jogo). */
  function ponto(evento: PointerEvent<SVGGElement>) {
    const matriz = svg.current?.getScreenCTM();
    if (!matriz) return null;
    const p = new DOMPoint(evento.clientX, evento.clientY).matrixTransform(matriz.inverse());
    return { x: p.x, y: p.y };
  }

  function iniciarArraste(peca: number, evento: PointerEvent<SVGGElement>) {
    if (pausa || partida.colocada(peca) || arraste.current || evento.button !== 0) return;
    const p = ponto(evento);
    if (!p) return;
    arraste.current = { peca, ponteiro: evento.pointerId, x0: p.x, y0: p.y, moveu: false };
    evento.currentTarget.setPointerCapture(evento.pointerId);
    escolher(peca);
  }

  function moverArraste(evento: PointerEvent<SVGGElement>) {
    const a = arraste.current;
    if (!a || evento.pointerId !== a.ponteiro) return;
    const p = ponto(evento);
    if (!p) return;
    if (!a.moveu && Math.hypot(p.x - a.x0, p.y - a.y0) < LIMIAR_ARRASTE) return;
    a.moveu = true;
    setArrasto({ peca: a.peca, x: p.x, y: p.y - ACIMA_DO_DEDO });
  }

  function soltarArraste(evento: PointerEvent<SVGGElement>) {
    const a = arraste.current;
    if (!a || evento.pointerId !== a.ponteiro) return;
    arraste.current = null;
    setArrasto(null);
    if (!a.moveu || pausa) return;
    const p = ponto(evento);
    if (!p) return;
    const [x, y] = [p.x, p.y - ACIMA_DO_DEDO];
    const propria = figuraDaPeca(a.peca);
    const { alvo } = fase.figuras[propria];
    const [dx, dy] = centroDaMetade(fase.figuras[propria], ladoDaPeca(a.peca));
    if (Math.hypot(alvo[0] + dx - x, alvo[1] + dy - y) < TOLERANCIA) {
      encaixar(a.peca, propria);
      return;
    }
    // Solta sobre outra silhueta: contorno diferente; fora de todas, volta à bandeja com orientação.
    const outra = fase.figuras.findIndex((f, i) => i !== propria && !partida.completa(i)
      && Math.abs(f.alvo[0] - x) <= 50 && Math.abs(f.alvo[1] - y) <= 50);
    if (outra >= 0) encaixar(a.peca, outra);
    else setStatus("Solte a peça em cima da silhueta com o mesmo contorno.");
  }

  function cancelarArraste() {
    arraste.current = null;
    setArrasto(null);
  }

  function teclas(evento: KeyboardEvent<SVGGElement>, agir: () => void) {
    if (evento.key === "Enter" || evento.key === " ") {
      evento.preventDefault();
      agir();
    }
  }

  function mudarPausa(aberta: boolean) {
    if (aberta) cancelarArraste();
    if (!aberta) setComoJogar(false);
    pausar(aberta);
    aoMudarPausa?.(aberta);
  }

  function reiniciar() {
    mudarPausa(false);
    zerar();
    aoReiniciar?.();
  }

  const selecionada = partida.selecionada();
  const destaque = partida.destaque();
  const concluida = partida.concluida();
  const usadas = [...new Set(fase.figuras.map((f) => f.figura))];

  /** Posição da peça: no encaixe, arrastada (metade sob o dedo) ou na vaga da bandeja. */
  function pose(peca: number) {
    const f = fase.figuras[figuraDaPeca(peca)];
    const [cx, cy] = centroDaMetade(f, ladoDaPeca(peca));
    if (partida.colocada(peca)) return { x: f.alvo[0], y: f.alvo[1], escala: 1 };
    if (arrasto?.peca === peca) return { x: arrasto.x - cx, y: arrasto.y - cy, escala: 1 };
    const [vx, vy] = b.vagas[fase.ordem.indexOf(peca)];
    return { x: vx - cx * b.escala, y: vy - cy * b.escala, escala: b.escala };
  }

  const pecas = fase.ordem.map((peca) => {
    const indiceFigura = figuraDaPeca(peca);
    const f = fase.figuras[indiceFigura];
    const lado = ladoDaPeca(peca);
    const { x, y, escala } = pose(peca);
    const colocada = partida.colocada(peca);
    const arrastada = arrasto?.peca === peca;
    const estilo = { transform: `translate(${x}px, ${y}px) scale(${escala})` };
    const corpo = <Metade f={f} indice={indiceFigura} lado={lado} costura={!partida.completa(indiceFigura)} />;
    if (colocada) {
      return (
        <g key={peca} className={`${estilos.peca} ${estilos.encaixada}`} style={estilo} aria-hidden="true" data-encaixada={peca}>
          {corpo}
        </g>
      );
    }
    const [cx, cy] = centroDaMetade(f, lado);
    const [lw, lh] = [b.largura / b.escala, b.altura / b.escala];
    const classes = [estilos.peca, estilos.pegavel, arrastada ? estilos.arrastada : "", selecionada === peca ? estilos.escolhida : "", destaque?.peca === peca ? estilos.destaque : ""];
    return (
      <g
        key={peca}
        className={classes.filter(Boolean).join(" ")}
        style={estilo}
        role="button"
        tabIndex={0}
        aria-pressed={selecionada === peca}
        aria-disabled={pausa || concluida}
        aria-label={`Peça: ${nomeDaPeca(peca)}`}
        data-peca={peca}
        filter="url(#qc-sombra)"
        onPointerDown={(e) => iniciarArraste(peca, e)}
        onPointerMove={moverArraste}
        onPointerUp={soltarArraste}
        onPointerCancel={cancelarArraste}
        onKeyDown={(e) => teclas(e, () => escolher(peca))}
      >
        {/* Área de toque do tamanho da vaga da bandeja, centrada na metade. */}
        <rect x={cx - lw / 2} y={cy - lh / 2} width={lw} height={lh} fill="transparent" />
        <rect x={cx - lw / 2 + 4} y={cy - lh / 2 + 4} width={lw - 8} height={lh - 8} rx={14} className={estilos.anel} filter="url(#qc-anel)" />
        {corpo}
      </g>
    );
  });
  // A peça arrastada passa por cima das outras.
  if (arrasto) pecas.push(...pecas.splice(fase.ordem.indexOf(arrasto.peca), 1));

  return (
    <div className={estilos.raiz}>
      <NoHud lugar="titulo">
        <span>{objetivoDaFase(fase)}</span>
      </NoHud>
      <NoHud lugar="contador">
        <BotaoHud icone="pausar" somenteIcone onClick={() => mudarPausa(true)}>
          Pausar
        </BotaoHud>
      </NoHud>

      <div className={estilos.painel}>
        <div className={estilos.cena}>
          <svg
            ref={svg}
            viewBox={`0 0 ${LARGURA} ${ALTURA}`}
            role="group"
            aria-label={`Clareira com ${fase.figuras.length} silhuetas e a bandeja de peças`}
          >
            <defs>
              <linearGradient id="qc-ceu" x2="0" y2="1"><stop stopColor="#33507a" /><stop offset=".55" stopColor="#8a6f8f" /><stop offset="1" stopColor="#e4a27a" /></linearGradient>
              <linearGradient id="qc-chao" x2="0" y2="1"><stop stopColor="#4f7a4c" /><stop offset="1" stopColor="#2f5238" /></linearGradient>
              <linearGradient id="qc-madeira" x2="0" y2="1"><stop stopColor="#6e4a2c" /><stop offset="1" stopColor="#4a2f1b" /></linearGradient>
              <filter id="qc-sombra" x="-30%" y="-30%" width="160%" height="175%"><feDropShadow dx="0" dy="4" stdDeviation="3" floodColor="#162a20" floodOpacity=".55" /></filter>
              {/* Borda escura do anel de foco e de dica (14o): legível também sobre a lua e o céu claro. */}
              <filter id="qc-anel" x="-10%" y="-10%" width="120%" height="120%">
                <feMorphology in="SourceAlpha" operator="dilate" radius="1.5" result="borda" />
                <feFlood floodColor="#1d2b22" />
                <feComposite in2="borda" operator="in" />
                <feMerge><feMergeNode /><feMergeNode in="SourceGraphic" /></feMerge>
              </filter>
              {usadas.map((id) => <path key={id} id={`qc-f-${id}`} d={ARTE_FIGURAS[id].d} />)}
              {usadas.map((id) => <clipPath key={id} id={`qc-forma-${id}`}><use href={`#qc-f-${id}`} /></clipPath>)}
              {fase.figuras.flatMap((f, i) => [0, 1].map((lado) => (
                <clipPath key={`${i}-${lado}`} id={`qc-r${i}-${lado}`}><path d={recorte(f, lado)} /></clipPath>
              )))}
            </defs>

            {/* Clareira ao entardecer: céu, morros e chão discretos, sem figura que pareça peça. */}
            <g aria-hidden="true">
              <rect width={LARGURA} height={ALTURA} fill="url(#qc-ceu)" />
              <circle cx={410} cy={58} r={30} fill="#ffe3a8" opacity=".75" />
              <path d="M0 120Q80 78 160 118T320 104T500 92V340H0Z" fill="#3f6a58" />
              <path d="M0 170Q120 120 232 160T500 150V340H0Z" fill="url(#qc-chao)" />
              <path d="M0 236Q110 206 240 232T500 226V340H0Z" fill="#3c6a3f" opacity=".7" />
              <g className={reduzido ? undefined : estilos.vagalumes} fill="#fff1a8">
                {VAGALUMES.map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r={2.6} />)}
              </g>
              {/* Bandeja de madeira das peças. */}
              <rect x={4} y={338} width={LARGURA - 8} height={ALTURA - 342} rx={18} fill="url(#qc-madeira)" stroke="#e1b36a" strokeWidth={3} />
              <rect x={14} y={348} width={LARGURA - 28} height={ALTURA - 362} rx={12} fill="#2a1c11" opacity=".35" />
            </g>

            <g>
              {fase.figuras.map((f, i) => {
                const completa = partida.completa(i);
                return (
                  <g
                    key={f.figura}
                    transform={`translate(${f.alvo[0]} ${f.alvo[1]})`}
                    className={`${estilos.silhueta} ${destaque?.figura === i ? estilos.destaque : ""}`}
                    role={completa ? undefined : "button"}
                    tabIndex={completa ? undefined : 0}
                    aria-hidden={completa ? true : undefined}
                    aria-disabled={completa ? undefined : pausa}
                    aria-label={completa ? undefined : `Silhueta: ${FIGURAS[f.figura].nome}`}
                    data-silhueta={i}
                    onClick={() => tocarSilhueta(i)}
                    onKeyDown={(e) => teclas(e, () => tocarSilhueta(i))}
                  >
                    <rect x={-50} y={-50} width={100} height={100} fill="transparent" />
                    <rect x={-52} y={-52} width={104} height={104} rx={16} className={estilos.anel} filter="url(#qc-anel)" />
                    {[0, 1].map((lado) => <Metade key={lado} f={f} indice={i} lado={lado} contorno costura />)}
                  </g>
                );
              })}
            </g>
            <g>{pecas}</g>
          </svg>
        </div>

        <div className={estilos.placar}>
          <strong className={estilos.contagem}>{partida.quantas()} de {partida.total} peças</strong>
          <p className={estilos.status} role="status" aria-live="polite">{status}</p>
        </div>
      </div>

      <ModalPausaPalco
        aberta={pausa}
        aoContinuar={() => mudarPausa(false)}
        aoRecomecar={reiniciar}
        aoVerTrilha={aoEscolherFase}
        aoComoJogar={() => setComoJogar((aberto) => !aberto)}
        comoJogarAberto={comoJogar}
        textoComoJogar={<ul>{COMO_JOGAR.map((linha) => <li key={linha}>{linha}</li>)}</ul>}
        saida={saida}
      />
    </div>
  );
}
