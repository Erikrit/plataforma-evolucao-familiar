/**
 * Quebra-cabeça da Clareira — arte das figuras (PILOTO-01, ticket 14). Desenho vetorial próprio do
 * projeto: coelho, pássaro, morango e pera vêm do protótipo aprovado; as demais seguem o mesmo traço.
 * O contorno de cada figura vem do motor (`CONTORNOS`), o mesmo que a régua mede; aqui ficam cor e detalhes.
 * Quais figuras se confundem é medido pela geometria (`semelhanca` em `motor.ts`), não por grupo declarado.
 */
import type { ReactNode } from "react";
import { CONTORNOS, type IdFigura } from "./motor";

type Arte = Readonly<{ d: string; cor: string; detalhe: ReactNode }>;

const traco = { fill: "none", strokeLinecap: "round" as const };

export const ARTE_FIGURAS: Readonly<Record<IdFigura, Arte>> = {
  coelho: {
    d: CONTORNOS.coelho,
    cor: "#e9ad83",
    detalhe: (
      <>
        <path d="M-12-40Q-6-42 1-21M15-41L13-22" {...traco} stroke="#bd7478" strokeWidth={4} />
        <circle cx={26} cy={0} r={3} fill="#493832" />
        <circle cx={36} cy={7} r={3} fill="#b96573" />
        <path d="M9 29Q1 15-12 17" fill="none" stroke="#a76f55" strokeWidth={2} />
      </>
    ),
  },
  raposa: {
    d: CONTORNOS.raposa,
    cor: "#e07b3c",
    detalhe: (
      <>
        <path d="M-33-34L-18-25L-30-14ZM33-34L18-25L30-14Z" fill="#5b2c17" />
        <path d="M-30 2Q-14 8 0 30Q14 8 30 2Q20 24 0 42Q-20 24-30 2Z" fill="#fbe8d0" />
        <circle cx={-12} cy={-6} r={3.2} fill="#2c1b12" />
        <circle cx={12} cy={-6} r={3.2} fill="#2c1b12" />
        <path d="M-5 31L5 31L0 37Z" fill="#2c1b12" />
      </>
    ),
  },
  gato: {
    d: CONTORNOS.gato,
    cor: "#a9a9bd",
    detalhe: (
      <>
        <path d="M-30-30L-21-24L-29-16ZM30-30L21-24L29-16Z" fill="#e8a0b0" />
        <path d="M-16-8L-8-8M8-8L16-8" stroke="#2f2f3c" strokeWidth={4} strokeLinecap="round" />
        <path d="M-4 6L4 6L0 11Z" fill="#c76b84" />
        <path d="M-8 18Q0 22 8 18M-36 8L-14 12M-36 18L-14 16M36 8L14 12M36 18L14 16" {...traco} stroke="#4a4a5c" strokeWidth={1.6} />
      </>
    ),
  },
  passaro: {
    d: CONTORNOS.passaro,
    cor: "#79c8d8",
    detalhe: (
      <>
        <path d="M-21 12Q-12-4 11-8Q7 15-21 12" fill="#4689ae" />
        <path d="M40-19L49-13L40-7" fill="#f6c76f" />
        <circle cx={31} cy={-22} r={3} fill="#283d43" />
      </>
    ),
  },
  coruja: {
    d: CONTORNOS.coruja,
    cor: "#b58a5e",
    detalhe: (
      <>
        <circle cx={-13} cy={-10} r={10} fill="#f6e7c4" />
        <circle cx={13} cy={-10} r={10} fill="#f6e7c4" />
        <circle cx={-13} cy={-10} r={4.5} fill="#2d2216" />
        <circle cx={13} cy={-10} r={4.5} fill="#2d2216" />
        <path d="M-4 0L4 0L0 8Z" fill="#f0b44c" />
        <path d="M-14 20Q-9 24-4 20M4 20Q9 24 14 20M-9 29Q-4 33 1 29" {...traco} stroke="#7a5534" strokeWidth={2} />
      </>
    ),
  },
  pato: {
    d: CONTORNOS.pato,
    cor: "#f4d35e",
    detalhe: (
      <>
        <path d="M-27-31Q-36-31-40-22L-22-20Q-24-27-27-31Z" fill="#ef8c34" />
        <circle cx={-10} cy={-32} r={3} fill="#2b2614" />
        <path d="M-12 14Q6 2 26 8Q16 26-12 14Z" fill="#d9b23f" />
      </>
    ),
  },
  morango: {
    d: CONTORNOS.morango,
    cor: "#ea7582",
    detalhe: (
      <>
        <path d="M-27-14L-35-26L-18-24L-7-38L2-27L15-34L20-22L36-22L28-12Q12-7 1-18Q-13-6-27-14Z" fill="#4f8a50" />
        <path d="M-19-4v4m12 8v4m13-14v4m13 9v4m-19 9v4" stroke="#ffe1a1" strokeWidth={3} strokeLinecap="round" />
      </>
    ),
  },
  pera: {
    d: CONTORNOS.pera,
    cor: "#d8df82",
    detalhe: (
      <>
        <path d="M-4-26L3-40" stroke="#77553a" strokeWidth={4} strokeLinecap="round" />
        <path d="M2-27Q12-39 24-32Q21-22 7-23Z" fill="#619c58" />
        <path d="M-17 9Q-23 18-18 25" stroke="#f8f2b0" strokeWidth={4} fill="none" strokeLinecap="round" />
      </>
    ),
  },
  maca: {
    d: CONTORNOS.maca,
    cor: "#df5b52",
    detalhe: (
      <>
        <path d="M0-28Q1-38 5-44" stroke="#77553a" strokeWidth={4} strokeLinecap="round" fill="none" />
        <path d="M4-36Q14-48 26-41Q18-32 4-36Z" fill="#619c58" />
        <path d="M-24-8Q-28 6-22 18" stroke="#ffd2c4" strokeWidth={4} fill="none" strokeLinecap="round" />
      </>
    ),
  },
  laranja: {
    d: CONTORNOS.laranja,
    cor: "#f2a541",
    detalhe: (
      <>
        <path d="M0-38Q8-48 20-44Q14-34 0-38Z" fill="#619c58" />
        <g fill="#d9862a">
          <circle cx={-14} cy={-6} r={1.8} /><circle cx={10} cy={-14} r={1.8} /><circle cx={18} cy={10} r={1.8} />
          <circle cx={-6} cy={18} r={1.8} /><circle cx={-22} cy={12} r={1.8} /><circle cx={4} cy={2} r={1.8} />
        </g>
        <path d="M-24-12Q-28 0-24 10" stroke="#ffe0a8" strokeWidth={4} fill="none" strokeLinecap="round" />
      </>
    ),
  },
  tartaruga: {
    d: CONTORNOS.tartaruga,
    cor: "#7fb069",
    detalhe: (
      <>
        <path d="M-46 10Q-40-34 0-34Q34-34 42-2Q36 16 0 18Q-36 16-46 10Z" fill="#5c8a3f" />
        <path d="M-12-26L-20-6L-4 10L14 8L22-10L10-28Z" fill="none" stroke="#c8de9c" strokeWidth={2} />
        <path d="M-20-6L-40 2M22-10L38-4M-4 10L-2 18M14 8L16 18" stroke="#c8de9c" strokeWidth={2} />
        <circle cx={47} cy={-1} r={2.2} fill="#24321b" />
      </>
    ),
  },
  caracol: {
    d: CONTORNOS.caracol,
    cor: "#d9a35f",
    detalhe: (
      <>
        <path d="M30 18Q44 18 44 26L36 34L-40 34Q-46 34-46 30Q-48 20-36 20Z" fill="#c9b49a" />
        <path d="M-2 4Q-14 4-14-8Q-14-22 2-22Q18-22 18-6Q18 12-2 14Q-26 14-26-8" {...traco} stroke="#8a5a2b" strokeWidth={3.5} />
        <circle cx={41} cy={-9} r={2.4} fill="#3a2b1f" />
      </>
    ),
  },
};
