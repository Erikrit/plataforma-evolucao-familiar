"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense } from "react";
import {
  Container,
  SegmentedControl,
  Select,
  SimpleGrid,
  Stack,
  Text,
  UnstyledButton,
} from "@mantine/core";
import { useDesenvolvimento } from "@/componentes/contexto-desenvolvimento";
import { CabecalhoBiblioteca } from "@/componentes/desenvolvimento/cabecalho-biblioteca";
import { corDoJogo, IconeJogoCatalogo } from "@/componentes/desenvolvimento/icone-jogo-catalogo";
import { NavegacaoBiblioteca } from "@/componentes/desenvolvimento/navegacao-biblioteca";
import { CatalogoJogosAutorizado } from "@/componentes/desenvolvimento/jogos/catalogo-jogos";
import estilosJogos from "@/componentes/desenvolvimento/jogos/jogos.module.css";
import { EstadoCarregando, EstadoVazio } from "@/componentes/feedback";
import { coresPef } from "@/tema/mantine";
import type { JogoResumo } from "@/lib/api";
import { CREDITO_TWEMOJI } from "@/lib/figuras-twemoji";
import { nomeCurtoJogo } from "@/lib/catalogo-visual-jogos";
import { destinoAberturaDoJogo } from "@/lib/mapa-fases";
import { ROTULOS_CATEGORIA_DESENVOLVIMENTO } from "@/lib/rotulos-experiencia";
import {
  categoriaDosJogos,
  consultaCatalogoJogos,
  faseCorrespondeAoFiltro,
  filtroFasesDosJogos,
  TODAS_CATEGORIAS_JOGOS,
  type FiltroFasesJogos,
} from "@/lib/filtros-jogos";
import { jogoParaContinuar } from "@/lib/comemoracao-jogo";

const CATEGORIAS = [
  { value: TODAS_CATEGORIAS_JOGOS, label: "Todas" },
  ...Object.entries(ROTULOS_CATEGORIA_DESENVOLVIMENTO).map(([value, label]) => ({
    value,
    label,
  })),
];

function fasesVisiveis(jogo: JogoResumo, filtro: FiltroFasesJogos) {
  return jogo.fases.filter((fase) => faseCorrespondeAoFiltro(fase, filtro));
}

function consultaComMapa(consulta: string) {
  if (!consulta) return "?mapa=1";
  return `${consulta}&mapa=1`;
}

/** JOG-V2-01: jogo em andamento; abre a fase pendente. */
function CartaoContinuar({
  jogos,
  consulta,
  biblioteca,
}: {
  jogos: JogoResumo[];
  consulta: string;
  biblioteca: string;
}) {
  const continuar = jogoParaContinuar(jogos);
  if (!continuar) return null;
  const { jogo, faseNumero } = continuar;
  const cores = corDoJogo(jogo.id);
  const nomeCurto = nomeCurtoJogo(jogo.id, jogo.nome);
  const consultaNivel = consultaCatalogoJogos({
    categoria: new URLSearchParams(consulta.startsWith("?") ? consulta.slice(1) : consulta).get("categoria"),
    fases: new URLSearchParams(consulta.startsWith("?") ? consulta.slice(1) : consulta).get("fases"),
    nivel: jogo.nivelContinuar ?? "facil",
  });
  // PALCO 08: sem números/marcadores de fase na tela do catálogo; só nome e ícone.
  return (
    <UnstyledButton
      component={Link}
      href={`${biblioteca}/${jogo.id}/fases/${faseNumero}/jogar${consultaNivel}`}
      className={estilosJogos.cartaoContinuar}
      style={{
        ["--fundo-jogo" as string]: cores.fundo,
        ["--base-jogo" as string]: cores.traço,
      }}
      aria-label={`Continuar ${jogo.nome}`}
    >
      <span className={estilosJogos.cartaoContinuarIcone}>
        <IconeJogoCatalogo jogoId={jogo.id} />
      </span>
      <Stack gap={0} style={{ minWidth: 0 }}>
        <Text size="sm" fw={700} c={coresPef.desenvolvimentoTexto}>
          Continuar
        </Text>
        <Text fw={800} size="lg" lineClamp={1} ff="heading">
          {nomeCurto}
        </Text>
      </Stack>
    </UnstyledButton>
  );
}

function ItemCatalogoJogo({
  jogo,
  consulta,
  biblioteca,
  abrirMapa,
}: {
  jogo: JogoResumo;
  consulta: string;
  biblioteca: string;
  abrirMapa: boolean;
}) {
  const router = useRouter();
  const nomeCurto = nomeCurtoJogo(jogo.id, jogo.nome);

  function aoTocarIcone() {
    const destino = destinoAberturaDoJogo(jogo.fases);
    const consultaNivel = consultaCatalogoJogos({
      categoria: new URLSearchParams(consulta.startsWith("?") ? consulta.slice(1) : consulta).get("categoria"),
      fases: new URLSearchParams(consulta.startsWith("?") ? consulta.slice(1) : consulta).get("fases"),
      nivel: jogo.nivelContinuar ?? "facil",
    });
    if (destino.tipo === "mapa") {
      const faseBase = jogo.fases[0]?.numero ?? 1;
      router.push(
        `${biblioteca}/${jogo.id}/fases/${faseBase}/jogar${consultaComMapa(consultaNivel)}`,
      );
      return;
    }
    router.push(
      `${biblioteca}/${jogo.id}/fases/${destino.numero}/jogar${
        abrirMapa ? consultaComMapa(consultaNivel) : consultaNivel
      }`,
    );
  }

  return (
    <Stack gap={6} className={estilosJogos.itemCatalogo}>
      <UnstyledButton
        type="button"
        className={estilosJogos.miniaturaJogo}
        aria-label={jogo.nome}
        onClick={aoTocarIcone}
      >
        <span className={estilosJogos.miniaturaIcone}>
          <IconeJogoCatalogo jogoId={jogo.id} />
        </span>
        <Text
          component="span"
          size="xs"
          fw={600}
          ta="center"
          lineClamp={2}
          className={estilosJogos.miniaturaNome}
        >
          {nomeCurto}
        </Text>
      </UnstyledButton>
    </Stack>
  );
}

function ListaJogos() {
  const { caminho } = useDesenvolvimento();
  const router = useRouter();
  const busca = useSearchParams();
  const filtroCategoria = categoriaDosJogos(busca.get("categoria"));
  const filtroFases = filtroFasesDosJogos(busca.get("fases"));
  const escolher = busca.get("escolher");
  const biblioteca = caminho + "/biblioteca/jogos";
  const consulta = consultaCatalogoJogos({
    categoria: filtroCategoria,
    fases: filtroFases,
  });

  function atualizarConsulta(parcial: {
    categoria?: string;
    fases?: string;
  }) {
    router.replace(
      biblioteca +
        consultaCatalogoJogos({
          categoria: parcial.categoria ?? filtroCategoria,
          fases: parcial.fases ?? filtroFases,
        }),
      { scroll: false },
    );
  }

  return (
    <Container size="sm" px={0}>
      <Stack gap="lg">
        <CabecalhoBiblioteca />
        <NavegacaoBiblioteca atual="jogos" />
        <CatalogoJogosAutorizado>
          {({ jogos }) => {
            if (jogos.length === 0) {
              return <EstadoVazio area="desenvolvimento" titulo="Nenhum jogo disponível" />;
            }

            const porCategoria =
              filtroCategoria === TODAS_CATEGORIAS_JOGOS
                ? jogos
                : jogos.filter((jogo) => jogo.categoria === filtroCategoria);
            const filtrados = porCategoria.filter(
              (jogo) => fasesVisiveis(jogo, filtroFases).length > 0,
            );

            return (
              <Stack gap="md">
                <CartaoContinuar
                  jogos={jogos}
                  consulta={consulta}
                  biblioteca={biblioteca}
                />
                <Select
                  label="Categoria"
                  allowDeselect={false}
                  value={filtroCategoria}
                  data={CATEGORIAS}
                  onChange={(valor) =>
                    atualizarConsulta({
                      categoria: valor ?? TODAS_CATEGORIAS_JOGOS,
                    })
                  }
                />
                <SegmentedControl
                  fullWidth
                  value={filtroFases}
                  onChange={(valor) =>
                    atualizarConsulta({ fases: valor })
                  }
                  data={[
                    { label: "Todas", value: "todas" },
                    { label: "Concluídas", value: "concluidas" },
                    { label: "Não concluídas", value: "pendentes" },
                  ]}
                  aria-label="Filtro de fases"
                />
                {filtrados.length === 0 ? (
                  <EstadoVazio
                    area="desenvolvimento"
                    titulo="Nenhum jogo neste filtro"
                    descricao="Ajuste a categoria ou o filtro de fases."
                  />
                ) : (
                  <SimpleGrid
                    cols={4}
                    spacing={{ base: 8, sm: "md" }}
                    verticalSpacing="md"
                    className={estilosJogos.gradeCatalogo}
                  >
                    {filtrados.map((jogo) => (
                      <ItemCatalogoJogo
                        key={jogo.id}
                        jogo={jogo}
                        consulta={consulta}
                        biblioteca={biblioteca}
                        abrirMapa={escolher === jogo.id}
                      />
                    ))}
                  </SimpleGrid>
                )}
              </Stack>
            );
          }}
        </CatalogoJogosAutorizado>
        {/* D3 (2026-11-26): atribuição exigida pela licença CC-BY 4.0. */}
        <Text c="dimmed" ta="center" className={estilosJogos.creditoLicenca}>
          {CREDITO_TWEMOJI}{" "}
          <a href="/figuras/twemoji/LICENSE-GRAPHICS.txt" target="_blank" rel="noopener">
            Ver licença
          </a>
        </Text>
      </Stack>
    </Container>
  );
}

export default function PaginaJogos() {
  return (
    <Suspense fallback={<EstadoCarregando rotulo="Abrindo biblioteca…" />}>
      <ListaJogos />
    </Suspense>
  );
}
