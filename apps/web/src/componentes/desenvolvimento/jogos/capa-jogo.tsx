"use client";

import type { StaticImageData } from "next/image";
import { Figura } from "@/componentes/desenvolvimento/jogos/figura";
import estilos from "@/componentes/desenvolvimento/jogos/jogos.module.css";
import { carregamentoDaCapa, MOTIVOS_CAPA_JOGOS } from "@/lib/catalogo-visual-jogos";
// PALCO 08D: recortes 600×400 do cenário de cada jogo (origem em CREDITOS.md).
import capaCanais from "./arte/capas/canais-jardim.webp";
import capaCobrinha from "./arte/capas/cobrinha-no-saida.webp";
import capaEntrega from "./arte/capas/entrega-jardim.webp";
import capaFeira from "./arte/capas/feira-quintal.webp";
import capaFormePalavra from "./arte/capas/forme-palavra.webp";
import capaHistorias from "./arte/capas/historias-cenas.webp";
import capaCristais from "./arte/capas/jardim-cristais.webp";
import capaLabirinto from "./arte/capas/labirinto.webp";
import capaLetra from "./arte/capas/letra-inicial.webp";
import capaPontos from "./arte/capas/ligue-pontos.webp";
import capaMemoria from "./arte/capas/memoria.webp";
import capaMenorMaior from "./arte/capas/menor-maior.webp";
import capaOrquestra from "./arte/capas/orquestra-bosque.webp";
import capaQuebraCabeca from "./arte/capas/quebra-cabeca-clareira.webp";
import capaSudoku from "./arte/capas/sudoku-figuras.webp";
import capaTrilha from "./arte/capas/trilha-estrelas.webp";

const CAPAS: Record<string, StaticImageData | string> = {
  "canais-jardim": capaCanais,
  "cobrinha-no-saida": capaCobrinha,
  "entrega-jardim": capaEntrega,
  "feira-quintal": capaFeira,
  "forme-palavra": capaFormePalavra,
  "historias-cenas": capaHistorias,
  "jardim-cristais": capaCristais,
  labirinto: capaLabirinto,
  "letra-inicial": capaLetra,
  "ligue-pontos": capaPontos,
  memoria: capaMemoria,
  "menor-maior": capaMenorMaior,
  "orquestra-bosque": capaOrquestra,
  "quebra-cabeca-clareira": capaQuebraCabeca,
  "sudoku-figuras": capaSudoku,
  "trilha-estrelas": capaTrilha,
};

function enderecoDe(arquivo: StaticImageData | string) {
  return typeof arquivo === "string" ? arquivo : arquivo.src;
}

/** Capa decorativa do cartão: o nome do jogo fica no texto do cartão. */
export function CapaJogo({
  jogoId,
  indice,
  concluido,
}: {
  jogoId: string;
  indice: number;
  concluido: boolean;
}) {
  const capa = CAPAS[jogoId];
  const motivo = MOTIVOS_CAPA_JOGOS[jogoId];
  const carregamento = carregamentoDaCapa(indice);
  return (
    <span className={estilos.capaJogo}>
      {capa ? (
        <img
          className={estilos.capaImagem}
          src={enderecoDe(capa)}
          alt=""
          width={600}
          height={400}
          loading={carregamento}
          fetchPriority={carregamento === "eager" ? "high" : "low"}
          decoding="async"
          draggable={false}
        />
      ) : null}
      {motivo ? (
        <span className={estilos.capaMotivo} aria-hidden>
          <Figura simbolo={motivo} rotulo="" />
        </span>
      ) : null}
      {concluido ? (
        <span className={estilos.capaConcluido} aria-hidden>
          ✓
        </span>
      ) : null}
    </span>
  );
}
