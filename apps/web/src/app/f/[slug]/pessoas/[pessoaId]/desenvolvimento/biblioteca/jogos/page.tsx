"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense } from "react";
import {
  Container,
  Select,
  SimpleGrid,
  Stack,
  Text,
  Title,
  UnstyledButton,
  VisuallyHidden,
} from "@mantine/core";
import { useDesenvolvimento } from "@/componentes/contexto-desenvolvimento";
import { CabecalhoBiblioteca } from "@/componentes/desenvolvimento/cabecalho-biblioteca";
import { corDoJogo, IconeJogoCatalogo } from "@/componentes/desenvolvimento/icone-jogo-catalogo";
import { NavegacaoBiblioteca } from "@/componentes/desenvolvimento/navegacao-biblioteca";
import { CapaJogo } from "@/componentes/desenvolvimento/jogos/capa-jogo";
import { CatalogoJogosAutorizado } from "@/componentes/desenvolvimento/jogos/catalogo-jogos";
import estilosJogos from "@/componentes/desenvolvimento/jogos/jogos.module.css";
import { EstadoCarregando, EstadoVazio } from "@/componentes/feedback";
import { coresPef } from "@/tema/mantine";
import type { JogoResumo } from "@/lib/api";
import { CREDITO_TWEMOJI } from "@/lib/figuras-twemoji";
import {
  jogoComTodasFasesConcluidas,
  jogoCorrespondeASituacao,
  nomeCurtoJogo,
} from "@/lib/catalogo-visual-jogos";
import { destinoAberturaDoJogo } from "@/lib/mapa-fases";
import { ROTULOS_CATEGORIA_DESENVOLVIMENTO } from "@/lib/rotulos-experiencia";
import {
  categoriaDosJogos,
  consultaCatalogoJogos,
  filtroFasesDosJogos,
  TODAS_CATEGORIAS_JOGOS,
} from "@/lib/filtros-jogos";
import { jogoParaContinuar } from "@/lib/comemoracao-jogo";

const CATEGORIAS = [
  { value: TODAS_CATEGORIAS_JOGOS, label: "Todas" },
  ...Object.entries(ROTULOS_CATEGORIA_DESENVOLVIMENTO).map(([value, label]) => ({
    value,
    label,
  })),
];

/** PALCO 08D: Situação por jogo (parâmetro `fases` mantido na URL para links já salvos). */
const SITUACOES = [
  { value: "todas", label: "Todos" },
  { value: "concluidas", label: "Concluídos" },
  { value: "pendentes", label: "Não concluídos" },
];

function consultaComMapa(consulta: string) {
  if (!consulta) return "?mapa=1";
  return `${consulta}&mapa=1`;
}

/** Filtros atuais do catálogo + nível em que o jogo continua, para o link de entrada. */
function consultaDoJogo(consulta: string, jogo: JogoResumo) {
  const busca = new URLSearchParams(consulta.startsWith("?") ? consulta.slice(1) : consulta);
  return consultaCatalogoJogos({
    categoria: busca.get("categoria"),
    fases: busca.get("fases"),
    nivel: jogo.nivelContinuar ?? "facil",
  });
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
  const consultaNivel = consultaDoJogo(consulta, jogo);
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

/** Destino do toque no cartão: primeira fase pendente, ou o mapa se tudo estiver concluído. */
function destinoDoCartao(jogo: JogoResumo, consulta: string, biblioteca: string, abrirMapa: boolean) {
  const destino = destinoAberturaDoJogo(jogo.fases);
  const consultaNivel = consultaDoJogo(consulta, jogo);
  if (destino.tipo === "mapa") {
    const faseBase = jogo.fases[0]?.numero ?? 1;
    return `${biblioteca}/${jogo.id}/fases/${faseBase}/jogar${consultaComMapa(consultaNivel)}`;
  }
  return `${biblioteca}/${jogo.id}/fases/${destino.numero}/jogar${
    abrirMapa ? consultaComMapa(consultaNivel) : consultaNivel
  }`;
}

/** PALCO 08D: cartão inteiro acionável, com capa ilustrada, nome completo e ✓ discreto. */
function CartaoJogo({
  jogo,
  indice,
  consulta,
  biblioteca,
  abrirMapa,
}: {
  jogo: JogoResumo;
  indice: number;
  consulta: string;
  biblioteca: string;
  abrirMapa: boolean;
}) {
  const concluido = jogoComTodasFasesConcluidas(jogo.fases);
  return (
    <li className={estilosJogos.itemCatalogo}>
      <Link
        href={destinoDoCartao(jogo, consulta, biblioteca, abrirMapa)}
        className={estilosJogos.cartaoJogo}
      >
        <CapaJogo jogoId={jogo.id} indice={indice} concluido={concluido} />
        <span className={estilosJogos.legendaJogo}>
          <span className={estilosJogos.nomeJogo}>
            {jogo.nome}
            {concluido ? <VisuallyHidden>, concluído</VisuallyHidden> : null}
          </span>
          <span className={estilosJogos.jogarJogo} aria-hidden>
            ▶
          </span>
        </span>
      </Link>
    </li>
  );
}

function ListaJogos() {
  const { caminho } = useDesenvolvimento();
  const router = useRouter();
  const busca = useSearchParams();
  const filtroCategoria = categoriaDosJogos(busca.get("categoria"));
  const situacao = filtroFasesDosJogos(busca.get("fases"));
  const escolher = busca.get("escolher");
  const biblioteca = caminho + "/biblioteca/jogos";
  const consulta = consultaCatalogoJogos({
    categoria: filtroCategoria,
    fases: situacao,
  });

  function atualizarConsulta(parcial: {
    categoria?: string;
    fases?: string;
  }) {
    router.replace(
      biblioteca +
        consultaCatalogoJogos({
          categoria: parcial.categoria ?? filtroCategoria,
          fases: parcial.fases ?? situacao,
        }),
      { scroll: false },
    );
  }

  return (
    <Container size="md" px={0}>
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
            const filtrados = porCategoria.filter((jogo) =>
              jogoCorrespondeASituacao(jogo.fases, situacao),
            );

            return (
              <Stack gap="md" className={estilosJogos.areaCatalogo}>
                <CartaoContinuar
                  jogos={jogos}
                  consulta={consulta}
                  biblioteca={biblioteca}
                />
                <Title order={2} className={estilosJogos.tituloCatalogo}>
                  Jogos digitais
                </Title>
                <SimpleGrid cols={2} spacing={9} className={estilosJogos.filtrosCatalogo}>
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
                  <Select
                    label="Situação"
                    allowDeselect={false}
                    value={situacao}
                    data={SITUACOES}
                    onChange={(valor) => atualizarConsulta({ fases: valor ?? "todas" })}
                  />
                </SimpleGrid>
                {filtrados.length === 0 ? (
                  <EstadoVazio
                    area="desenvolvimento"
                    titulo="Nenhum jogo neste filtro"
                    descricao="Ajuste a categoria ou a situação."
                  />
                ) : (
                  <ul className={estilosJogos.gradeCatalogo} aria-label="Jogos">
                    {filtrados.map((jogo, indice) => (
                      <CartaoJogo
                        key={jogo.id}
                        jogo={jogo}
                        indice={indice}
                        consulta={consulta}
                        biblioteca={biblioteca}
                        abrirMapa={escolher === jogo.id}
                      />
                    ))}
                  </ul>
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
