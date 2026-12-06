"use client";

import type { ReactNode, Ref } from "react";
import { NoHud } from "./palco-partida";
import estilos from "./palco.module.css";

/*
 * Peças do HUD e dos estados da partida com a aparência do tema (V2-PALCO, ticket 01B; PAL-IM-02 a
 * 05). Fora de palco-partida.tsx de propósito: o palco entra no layout de todas as telas (pela
 * navegação), e estas peças só baixam com a partida (ADR-018, folga de 2 kB nas telas comuns).
 */

/** Título e fase numa placa do tema, legível sobre qualquer parte do cenário (PAL-IM-02). */
export function TituloHud({ children }: { children: ReactNode }) {
  return (
    <NoHud lugar="titulo">
      <div className={estilos.placaTitulo}>{children}</div>
    </NoHud>
  );
}

const ICONES_HUD = {
  dica: <><path d="M9 18h6M10 21h4" /><path d="M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z" /></>,
  pausar: <><path d="M9 5v14M15 5v14" /></>,
  continuar: <path d="M8 5v14l11-7z" />,
  recomecar: <><path d="M3 12a9 9 0 1 0 3-6.7" /><path d="M3 4v5h5" /></>,
  fases: <><path d="M8 6h12M8 12h12M8 18h12" /><circle cx="4" cy="6" r="1" /><circle cx="4" cy="12" r="1" /><circle cx="4" cy="18" r="1" /></>,
} as const;

export type IconeHud = keyof typeof ICONES_HUD;

function Icone({ nome }: { nome: IconeHud }) {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      {ICONES_HUD[nome]}
    </svg>
  );
}

type PropsBotaoHud = {
  children: ReactNode;
  icone?: IconeHud;
  onClick?: () => void;
  disabled?: boolean;
  /** Ação principal do momento (Começar, Tentar de novo): cor de destaque do tema. */
  principal?: boolean;
  grande?: boolean;
  /** Só o ícone à vista; o texto fica para o leitor de tela (Pausa da Trilha, V2-PALCO 04B). */
  somenteIcone?: boolean;
  className?: string;
};

/**
 * Controle do jogo com a aparência do tema (PAL-IM-02): alvo de 44 px, nome acessível pelo texto
 * visível, contorno de foco só para teclado (o palco cuida disso).
 */
export function BotaoHud({ children, icone, onClick, disabled, principal, grande, somenteIcone, className }: PropsBotaoHud) {
  return (
    <button
      type="button"
      className={[estilos.botaoHud, className].filter(Boolean).join(" ")}
      data-principal={principal ? "" : undefined}
      data-grande={grande ? "" : undefined}
      data-icone={icone}
      onClick={onClick}
      disabled={disabled}
    >
      {icone ? <Icone nome={icone} /> : null}
      <span className={somenteIcone ? estilos.somenteLeitor : undefined}>{children}</span>
    </button>
  );
}

const RAIO_TEMPO = 18;
const VOLTA_TEMPO = 2 * Math.PI * RAIO_TEMPO;

/**
 * Tempo da tentativa (V2-PALCO 05, DIF): anel discreto com os segundos legíveis no centro.
 * O nome acessível traz os segundos; o anel só muda a cada segundo, sem animação contínua, e a
 * transição curta some com movimento reduzido. `parado` indica pausa, dica ou espera da largada.
 */
export function IndicadorTempo({ segundos, fracao, parado }: { segundos: number; fracao: number; parado: boolean }) {
  const resto = Math.min(1, Math.max(0, fracao));
  return (
    <div
      className={estilos.tempo}
      role="timer"
      aria-label={`Tempo restante: ${segundos} ${segundos === 1 ? "segundo" : "segundos"}${parado ? ", parado" : ""}`}
      data-pouco={segundos <= 10 || undefined}
      data-parado={parado || undefined}
    >
      <svg viewBox="0 0 44 44" width="44" height="44" aria-hidden="true" focusable="false">
        <circle cx="22" cy="22" r={RAIO_TEMPO} className={estilos.trilhoTempo} />
        <circle
          cx="22"
          cy="22"
          r={RAIO_TEMPO}
          className={estilos.anelTempo}
          strokeDasharray={VOLTA_TEMPO}
          strokeDashoffset={VOLTA_TEMPO * (1 - resto)}
          transform="rotate(-90 22 22)"
        />
      </svg>
      <span aria-hidden="true">{segundos}</span>
    </div>
  );
}

/**
 * Estado da partida (erro, salvamento pendente, acesso) num painel do mundo do jogo, não num
 * alerta da plataforma (PAL-IM-05 e PAL-IM-10). O título recebe o foco para o leitor de tela.
 */
export function PainelPalco({
  titulo,
  refTitulo,
  alerta,
  children,
}: {
  titulo?: string;
  refTitulo?: Ref<HTMLHeadingElement>;
  /** Anuncia na hora (role="alert"): falha e salvamento pendente. */
  alerta?: boolean;
  children?: ReactNode;
}) {
  return (
    <div className={estilos.painel} role={alerta ? "alert" : undefined}>
      {titulo ? (
        <h2 ref={refTitulo} tabIndex={-1} className={estilos.tituloPainel}>
          {titulo}
        </h2>
      ) : null}
      {children}
    </div>
  );
}

/** Abertura e confirmação no tema do jogo (PAL-IM-05), anunciadas sem roubar o foco. */
export function CarregandoPalco({ rotulo }: { rotulo: string }) {
  return (
    <div className={estilos.carregando} role="status" aria-live="polite">
      <span className={estilos.pontinhos} aria-hidden="true">
        <span />
        <span />
        <span />
      </span>
      <span>{rotulo}</span>
    </div>
  );
}

