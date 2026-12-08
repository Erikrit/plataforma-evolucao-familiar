"use client";

import { useParams, useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { useDesenvolvimento } from "@/componentes/contexto-desenvolvimento";
import { CatalogoJogosAutorizado } from "@/componentes/desenvolvimento/jogos/catalogo-jogos";
import { PartidaJogo } from "@/componentes/desenvolvimento/jogos/partida-jogo";
import { corDoJogo } from "@/componentes/desenvolvimento/icone-jogo-catalogo";
import estilos from "@/componentes/desenvolvimento/jogos/jogos.module.css";
import { EstadoCarregando, EstadoVazio } from "@/componentes/feedback";
import { consultaCatalogoJogos, nivelDosJogos } from "@/lib/filtros-jogos";

function FaseDoJogo() {
  const params = useParams<{ jogoId: string; fase: string }>();
  const { caminho } = useDesenvolvimento();
  const busca = useSearchParams();
  const nivel = nivelDosJogos(busca.get("nivel"));
  const catalogo =
    caminho +
    "/biblioteca/jogos" +
    consultaCatalogoJogos({
      categoria: busca.get("categoria"),
      fases: busca.get("fases"),
    });

  return (
    <div
      className={estilos.partida}
      style={{ ["--base-jogo" as string]: corDoJogo(params.jogoId).traço }}
    >
      <CatalogoJogosAutorizado>
        {({ jogos }) => {
          const jogo = jogos.find((item) => item.id === params.jogoId);
          const fasesDoNivel =
            jogo?.fasesPorNivel?.[nivel] ?? (nivel === (jogo?.nivelContinuar ?? "facil") ? jogo?.fases : undefined);
          const fase = fasesDoNivel?.find((item) => String(item.numero) === params.fase);
          if (!jogo || !fase) {
            return <EstadoVazio area="desenvolvimento" titulo="Fase indisponível" />;
          }
          return (
            <PartidaJogo
              key={`${jogo.id}/${nivel}/${fase.numero}`}
              jogo={jogo}
              fase={fase}
              nivel={nivel}
              retorno={catalogo}
            />
          );
        }}
      </CatalogoJogosAutorizado>
    </div>
  );
}

export default function PaginaPartida() {
  return (
    <Suspense fallback={<EstadoCarregando rotulo="Abrindo fase…" />}>
      <FaseDoJogo />
    </Suspense>
  );
}
