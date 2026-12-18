/**
 * Quebra-cabeça da Clareira — arte das figuras (PILOTO-01, ticket 14). Desenho vetorial próprio do
 * projeto: coelho, pássaro, morango e pera vêm do protótipo aprovado; as demais seguem o mesmo traço.
 * Cada contorno é um caminho único que cabe em ±50 do centro (silhueta, recorte e costura usam o mesmo).
 * Figuras da mesma família têm contorno parecido de propósito (ver `motor.ts`).
 */
import type { ReactNode } from "react";
import type { IdFigura } from "./motor";

type Arte = Readonly<{ d: string; cor: string; detalhe: ReactNode }>;

const traco = { fill: "none", strokeLinecap: "round" as const };

export const ARTE_FIGURAS: Readonly<Record<IdFigura, Arte>> = {
  coelho: {
    d: "M-32 35Q-49 27 -40 13Q-35 7 -27 11Q-25-3 -13-12Q-24-41 -14-47Q-5-50 6-23Q5-50 16-47Q24-44 21-17Q39-13 41 4Q41 15 26 21Q36 29 28 36Q5 44-32 35Z",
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
    d: "M-40-44L-14-26Q0-30 14-26L40-44L37-8Q34 14 16 30L0 44L-16 30Q-34 14-37-8Z",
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
    d: "M-36-42L-20-26Q0-32 20-26L36-42Q42-12 38 6Q34 34 0 40Q-34 34-38 6Q-42-12-36-42Z",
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
    d: "M-41 21L-27 1Q-19-19 2-21Q6-38 25-35Q39-32 41-19L49-13L40-7Q38 13 20 23Q-2 35-22 25L-36 32L-34 22Z",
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
    d: "M-30-42L-18-27Q0-33 18-27L30-42Q37-22 34-6Q41 20 26 36Q10 46 0 44Q-10 46-26 36Q-41 20-34-6Q-37-22-30-42Z",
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
    d: "M-14-44Q4-48 9-33Q12-22 3-13Q24-17 41-7L47-13Q49 4 38 18Q24 38-8 38Q-36 36-42 16Q-46 0-30-8Q-17-12-22-20L-40-22Q-36-31-27-31Q-28-42-14-44Z",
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
    d: "M-27-14L-35-26L-18-24L-7-38L2-27L15-34L20-22L36-22L28-12Q40 8 22 27Q7 45-3 41Q-15 39-30 17Q-44-3-27-14Z",
    cor: "#ea7582",
    detalhe: (
      <>
        <path d="M-27-14L-35-26L-18-24L-7-38L2-27L15-34L20-22L36-22L28-12Q12-7 1-18Q-13-6-27-14Z" fill="#4f8a50" />
        <path d="M-19-4v4m12 8v4m13-14v4m13 9v4m-19 9v4" stroke="#ffe1a1" strokeWidth={3} strokeLinecap="round" />
      </>
    ),
  },
  pera: {
    d: "M-9-29Q-9-43 4-44L8-39Q2-34 2-29Q12-37 25-32Q25-22 12-19Q15-8 24 2Q36 17 26 32Q15 46-11 42Q-35 40-37 21Q-38 7-25-5Q-16-13-16-23Q-16-28-9-29Z",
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
    d: "M0-28Q-14-38-30-29Q-46-15-40 10Q-34 36-14 42Q-5 45 0 41Q5 45 14 42Q34 36 40 10Q46-15 30-29Q14-38 0-28Z",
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
    d: "M0-38Q28-38 38-12Q44 14 26 32Q12 44 0 43Q-12 44-26 32Q-44 14-38-12Q-28-38 0-38Z",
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
    d: "M-46 10Q-40-34 0-34Q34-34 42-2L48-8Q56 0 50 10L40 14Q36 22 28 24L30 34L18 34L16 26Q0 28-16 26L-18 34L-30 34L-28 24Q-44 20-46 10Z",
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
    d: "M-46 30Q-48 20-36 20Q-42-10-16-30Q10-44 28-24Q44-4 30 18L38 12L38-8L43-8L44 10Q50 12 50 22Q48 34 36 34L-40 34Q-46 34-46 30Z",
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
