"use client";

import { forwardRef, type ComponentPropsWithoutRef, type KeyboardEvent, type ReactNode } from "react";
import {
  Box,
  Card,
  Checkbox,
  Container,
  Group,
  Stack,
  Text,
  ThemeIcon,
  Title,
  UnstyledButton,
  type CardProps,
} from "@mantine/core";
import Link from "next/link";
import type { IconeSituacaoDose, TomSelo, seloSituacaoDose } from "@/lib/relato-dose";
import { TIPOGRAFIA, TONS_SELO, coresPef, varsLeituraCuidados } from "@/tema/tokens";

/**
 * Vocabulário visual Família Viva em todas as telas (V2, ticket 12):
 * spec `v2-experiencia/spec.md` § "Família Viva em todas as telas" e Guia §2.
 * Cores só do tema (`coresPef`); a cor nunca é o único sinal.
 */

/** Histórico e Resumo usam a tinta (spec: "Histórico e Resumo na tinta"). */
export type AreaVisual = "cuidados" | "desenvolvimento" | "historico" | "resumo";

/** Cor por área (Guia §2): sempre com ícone e rótulo, nunca só a cor. */
export const VISUAL_AREA: Record<
  AreaVisual,
  { rotulo: string; fundo: string; corIcone: string; corTexto: string; icone: ReactNode }
> = {
  cuidados: {
    rotulo: "Cuidados",
    fundo: coresPef.cuidadosFundo,
    corIcone: coresPef.cuidadosIcone,
    corTexto: coresPef.cuidadosIcone,
    icone: <path d="M12 21s-7-4.5-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 11c0 5.5-7 10-7 10Z" />,
  },
  desenvolvimento: {
    rotulo: "Desenvolvimento",
    fundo: coresPef.desenvolvimentoFundo,
    corIcone: coresPef.desenvolvimentoIcone,
    corTexto: coresPef.desenvolvimentoTexto,
    icone: <path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9Z" />,
  },
  historico: {
    rotulo: "Histórico",
    fundo: coresPef.primariaSuave,
    corIcone: coresPef.texto,
    corTexto: coresPef.texto,
    icone: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v5l3 2" />
      </>
    ),
  },
  resumo: {
    rotulo: "Resumo",
    fundo: coresPef.primariaSuave,
    corIcone: coresPef.texto,
    corTexto: coresPef.texto,
    icone: (
      <>
        <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8Z" />
        <path d="M14 3v5h5" />
        <path d="M9 13h6M9 17h4" />
      </>
    ),
  },
};

export function SvgIcone({ tamanho, children }: { tamanho: number; children: ReactNode }) {
  return (
    <svg
      width={tamanho}
      height={tamanho}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      {children}
    </svg>
  );
}

/** Ícone da área num quadrado na cor da área. Decorativo: o rótulo vem ao lado. */
export function IconeArea({ area, tamanho = 40 }: { area: AreaVisual; tamanho?: number }) {
  const visual = VISUAL_AREA[area];
  return (
    <ThemeIcon
      size={tamanho}
      radius="md"
      style={{ background: visual.fundo, color: visual.corIcone }}
    >
      <SvgIcone tamanho={Math.round(tamanho * 0.55)}>{visual.icone}</SvgIcone>
    </ThemeIcon>
  );
}

/**
 * Cabeçalho de área: ícone colorido, título em Baloo 2 (h1) e subtítulo curto.
 * `lateral` (ex.: saldo de estrelas) fica à direita e desce em tela estreita.
 */
export function CabecalhoArea({
  area,
  titulo,
  subtitulo,
  lateral,
  sobretitulo,
}: {
  area: AreaVisual;
  titulo: ReactNode;
  /** Troca o rótulo da área acima do título (ex.: "Rotina", quando o topo já diz "Cuidados"). */
  sobretitulo?: ReactNode;
  subtitulo?: ReactNode;
  lateral?: ReactNode;
}) {
  const cabecalho = (
    <Group
      gap="md"
      wrap="nowrap"
      align="center"
      // a base de 14rem só vale ao lado do `lateral`; numa coluna viraria altura
      style={lateral ? { flex: "1 1 14rem", minWidth: 0 } : { minWidth: 0 }}
    >
      <IconeArea area={area} tamanho={52} />
      <Stack gap={2} style={{ minWidth: 0 }}>
        <Text size="sm" fw={700} c={VISUAL_AREA[area].corTexto}>
          {sobretitulo ?? VISUAL_AREA[area].rotulo}
        </Text>
        <Title order={1} style={{ overflowWrap: "anywhere" }}>
          {titulo}
        </Title>
        {subtitulo ? (
          <Text size="sm" c="dimmed">
            {subtitulo}
          </Text>
        ) : null}
      </Stack>
    </Group>
  );
  if (!lateral) return cabecalho;
  return (
    <Group justify="space-between" align="center" gap="sm">
      {cabecalho}
      {lateral}
    </Group>
  );
}

/** Cartão de seção: 24 px e sombra do tema (Card no `temaPef`), sem borda. */
export function CartaoSecao({
  children,
  component = "div",
  ...props
}: CardProps &
  Omit<ComponentPropsWithoutRef<"div">, keyof CardProps> & {
    children: ReactNode;
    /** Elemento da raiz: `li` em listas (gestão), `article` na Operação. */
    component?: "section" | "div" | "article" | "li";
  }) {
  return (
    // O Card polimórfico não aceita união de elementos no tipo; os atributos
    // passados aqui são os comuns a todos eles (HTMLAttributes).
    <Card padding="md" {...props} component={component as "div"} withBorder={false}>
      {children}
    </Card>
  );
}

/**
 * Status em selo com texto; o tom só reforça (contraste ≥ 4,5:1, `TONS_SELO`).
 * `icone` (traços SVG 24×24, como em `VISUAL_AREA`) acompanha o texto, nunca o substitui.
 */
export function SeloStatus({
  tom,
  icone,
  children,
}: {
  tom: TomSelo;
  icone?: ReactNode;
  children: ReactNode;
}) {
  const cores = TONS_SELO[tom];
  return (
    // Não é Badge: o Badge corta com reticências, e o status precisa aparecer inteiro
    // a 320 px e com texto ampliado (PILOTO-01 11a). Quebra a linha em vez de cortar.
    <Box
      component="span"
      fw={700}
      fz="sm"
      lh={1.3}
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 6,
        maxWidth: "100%",
        padding: icone ? "4px 12px 4px 8px" : "4px 12px",
        borderRadius: "var(--mantine-radius-xl)",
        background: cores.fundo,
        color: cores.texto,
      }}
    >
      {icone ? <SvgIcone tamanho={16}>{icone}</SvgIcone> : null}
      <span style={{ minWidth: 0, overflowWrap: "anywhere" }}>{children}</span>
    </Box>
  );
}

/** Ícone de cada situação da dose (protótipo 09 v1): acompanha o texto do selo. */
export const ICONES_SITUACAO_DOSE: Record<IconeSituacaoDose, ReactNode> = {
  check: <path d="m5 12.5 4.5 4.5L19 7.5" />,
  traco: <path d="M6 12h12" />,
  vazio: <circle cx="12" cy="12" r="8" strokeDasharray="3 3" />,
  relogio: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </>
  ),
};

/** Selo da situação da dose: texto, tom e ícone de `seloSituacaoDose`. */
export function SeloDose({ selo }: { selo: ReturnType<typeof seloSituacaoDose> }) {
  return (
    <SeloStatus tom={selo.tom} icone={ICONES_SITUACAO_DOSE[selo.icone]}>
      {selo.rotulo}
    </SeloStatus>
  );
}

/** Seta de "abre outra tela" no fim de linhas tocáveis. Decorativa. */
export function Seta({ cor = coresPef.textoSecundario }: { cor?: string }) {
  return (
    <Box c={cor} style={{ marginLeft: "auto", flexShrink: 0, display: "flex" }}>
      <SvgIcone tamanho={22}>
        <path d="m9 6 6 6-6 6" />
      </SvgIcone>
    </Box>
  );
}

/**
 * Ação sob demanda (Guia §5.1, protótipo 09 v1): botão tracejado de 56 px que abre
 * um campo ou uma seção opcional. Observação do dia (Cuidados) e sugestões (Biblioteca).
 */
export const BotaoSobDemanda = forwardRef<
  HTMLButtonElement,
  { icone: ReactNode; cor?: string; disabled?: boolean; onClick: () => void; children: ReactNode }
>(function BotaoSobDemanda({ icone, cor = "azul", disabled, onClick, children }, ref) {
  return (
    <UnstyledButton
      ref={ref}
      onClick={onClick}
      disabled={disabled}
      mih={56}
      px="md"
      py="xs"
      fw={700}
      c={cor}
      style={{
        display: "flex",
        alignItems: "center",
        gap: 10,
        border: `2px dashed ${coresPef.borda}`,
        borderRadius: "var(--mantine-radius-lg)",
        opacity: disabled ? 0.6 : undefined,
      }}
    >
      <SvgIcone tamanho={22}>{icone}</SvgIcone>
      {children}
    </UnstyledButton>
  );
});

/**
 * Pontos de quebra da grade de contêiner em duas colunas (protótipo: `.duas`, a partir de
 * 700 px de conteúdo). Em rem (11c): com texto a 200% o ponto dobra e a tela fica em uma
 * coluna; em px, a coluna lateral espremia os botões.
 */
export const QUEBRAS_DUAS_COLUNAS = {
  xs: "43.75rem",
  sm: "50rem",
  md: "56.25rem",
  lg: "62.5rem",
  xl: "68.75rem",
};

/**
 * Tela de Cuidados (MOD-01): corpo e campos `md` a 18 px, para leitura por pessoas
 * idosas. `larga` libera as duas colunas da Rotina acima de 700 px de conteúdo.
 */
export function TelaCuidados({ larga = false, children }: { larga?: boolean; children: ReactNode }) {
  return (
    <Container
      component="main"
      size={larga ? 1040 : "sm"}
      px={0}
      w="100%"
      className={larga ? undefined : "cuidados-mobile"}
      style={{ ...varsLeituraCuidados, fontSize: "var(--mantine-font-size-md)" }}
    >
      {children}
    </Container>
  );
}

/** Cartão inteiro como botão: Enter e Espaço abrem, como o clique. */
export function propsCartaoBotao(onAbrir: () => void) {
  return {
    role: "button" as const,
    tabIndex: 0,
    onClick: onAbrir,
    onKeyDown: (e: KeyboardEvent<HTMLDivElement>) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        onAbrir();
      }
    },
    style: { cursor: "pointer" },
  };
}

/**
 * Linha de item: ícone da área à esquerda, título, detalhe e selo.
 * Com `onAbrir`, o cartão inteiro é um botão (Enter e Espaço abrem).
 */
export function LinhaItem({
  icone,
  titulo,
  detalhe,
  selo,
  acao,
  onAbrir,
  rodape,
}: {
  icone: ReactNode;
  titulo: ReactNode;
  detalhe?: ReactNode;
  selo?: ReactNode;
  acao?: string;
  onAbrir?: () => void;
  /** Ações próprias do item (ex.: Baixar); ficam fora da área que abre o item. */
  rodape?: ReactNode;
}) {
  const interativo = onAbrir ? propsCartaoBotao(onAbrir) : {};
  const conteudo = (
    <Group gap="sm" wrap="nowrap" align="flex-start">
      {icone}
      <Stack gap={4} style={{ minWidth: 0, flex: 1 }}>
        <Text fw={700} style={{ overflowWrap: "anywhere" }}>
          {titulo}
        </Text>
        {detalhe ? (
          <Text size="sm" c="dimmed">
            {detalhe}
          </Text>
        ) : null}
        {selo ? <div>{selo}</div> : null}
        {acao ? (
          <Text size="sm" c="azul" fw={700}>
            {acao}
          </Text>
        ) : null}
      </Stack>
    </Group>
  );
  if (!rodape) return <CartaoSecao {...interativo}>{conteudo}</CartaoSecao>;
  // Com rodapé, só o corpo abre o item: um botão não fica dentro de outro.
  return (
    <CartaoSecao>
      <Stack gap="sm">
        <Box {...interativo}>{conteudo}</Box>
        {rodape}
      </Stack>
    </CartaoSecao>
  );
}

/**
 * Estado vazio: ícone grande (ou ilustração), uma frase convidativa e a ação principal.
 * `ilustracao`: SVG local e decorativo (PIL-P02-01: ilustração só em vazios,
 * boas-vindas e conquistas); substitui o ícone.
 */
export function EstadoVazio({
  titulo,
  descricao,
  area,
  icone,
  ilustracao,
  acao,
}: {
  titulo: string;
  descricao?: string;
  area?: AreaVisual;
  icone?: ReactNode;
  ilustracao?: ReactNode;
  acao?: ReactNode;
}) {
  const cores = area
    ? { fundo: VISUAL_AREA[area].fundo, icone: VISUAL_AREA[area].corIcone }
    : { fundo: coresPef.primariaSuave, icone: coresPef.primaria };
  return (
    <CartaoSecao padding="lg">
      <Stack align="center" gap="sm" ta="center">
        {ilustracao ? (
          <Box aria-hidden w={148} maw="100%">
            {ilustracao}
          </Box>
        ) : (
          <ThemeIcon
            size={72}
            radius="xl"
            style={{ background: cores.fundo, color: cores.icone }}
          >
            <SvgIcone tamanho={36}>
              {icone ?? (
                <>
                  <path d="M4 7h16v12a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1Z" />
                  <path d="M4 7l2-3h12l2 3" />
                  <path d="M9 12h6" />
                </>
              )}
            </SvgIcone>
          </ThemeIcon>
        )}
        <Text fw={700} ff="heading" fz={TIPOGRAFIA.vazio} lh={1.2}>
          {titulo}
        </Text>
        {descricao ? <Text c="dimmed">{descricao}</Text> : null}
        {acao ?? null}
      </Stack>
    </CartaoSecao>
  );
}

/**
 * Cartão grande de área (página da pessoa, ticket 14): ícone na cor da área e
 * rótulo; o cartão inteiro é o link.
 */
export function CartaoArea({ area, href }: { area: AreaVisual; href: string }) {
  const visual = VISUAL_AREA[area];
  return (
    <Card
      component={Link}
      href={href}
      padding="lg"
      style={{ textDecoration: "none", color: "inherit", background: visual.fundo }}
    >
      <Group gap="md" wrap="nowrap" align="center" mih={56}>
        <ThemeIcon
          size={56}
          radius="md"
          style={{ background: coresPef.superficie, color: visual.corIcone }}
        >
          <SvgIcone tamanho={30}>{visual.icone}</SvgIcone>
        </ThemeIcon>
        <Text
          ff="heading"
          fw={800}
          fz={{ base: 20, xs: 24 }}
          lh={1.2}
          c={visual.corTexto}
          style={{ minWidth: 0, overflowWrap: "anywhere" }}
        >
          {visual.rotulo}
        </Text>
      </Group>
    </Card>
  );
}

/**
 * Item da linha do tempo (Histórico, ticket 14): marcador na cor e com o ícone
 * da área, rótulo da área em texto e o conteúdo num cartão de seção.
 * `ultimo` encerra o traço vertical.
 */
export function ItemLinhaTempo({
  area,
  ultimo = false,
  children,
}: {
  area: AreaVisual;
  ultimo?: boolean;
  children: ReactNode;
}) {
  return (
    <Group gap="sm" wrap="nowrap" align="stretch">
      <Stack gap={0} align="center" w={40} style={{ flexShrink: 0 }}>
        <IconeArea area={area} tamanho={40} />
        {ultimo ? null : (
          <div
            aria-hidden
            style={{ flex: 1, width: 2, minHeight: 12, background: coresPef.borda }}
          />
        )}
      </Stack>
      <Stack gap={0} style={{ flex: 1, minWidth: 0, paddingBottom: ultimo ? 0 : 12 }}>
        <CartaoSecao>
          <Stack gap={4}>
            <Text size="xs" fw={700} c={VISUAL_AREA[area].corTexto}>
              {VISUAL_AREA[area].rotulo}
            </Text>
            {children}
          </Stack>
        </CartaoSecao>
      </Stack>
    </Group>
  );
}

function dataCurta(iso: string) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  return m ? `${m[3]}/${m[2]}/${m[1]}` : iso;
}

/** Período escolhido em destaque (Histórico e Resumo, ticket 14). */
export function PeriodoEmDestaque({ de, ate }: { de: string; ate: string }) {
  return (
    <Text ff="heading" fw={700} fz="lg" lh={1.3} c={coresPef.texto}>
      {dataCurta(de)} a {dataCurta(ate)}
    </Text>
  );
}

/** Ícone grande num quadrado suave (apresentação, ticket 15). Decorativo: o título vem abaixo. */
export function IconeGrande({ children }: { children: ReactNode }) {
  return (
    <ThemeIcon
      size={96}
      radius="xl"
      style={{ background: coresPef.primariaSuave, color: coresPef.primaria }}
    >
      <SvgIcone tamanho={52}>{children}</SvgIcone>
    </ThemeIcon>
  );
}

/** Formas suaves do fundo das telas públicas: só decoração, atrás do conteúdo. */
const FORMAS_PUBLICAS = [
  { cor: coresPef.primariaSuave, tamanho: 280, posicao: { top: -90, left: -110 } },
  { cor: coresPef.cuidadosFundo, tamanho: 220, posicao: { bottom: -70, right: -80 } },
  { cor: coresPef.desenvolvimentoFundo, tamanho: 140, posicao: { top: "38%", right: -50 } },
] as const;

/**
 * Tela pública (boas-vindas, Criar família, Entrar, Ativar convite; ticket 15,
 * VIV-11): fundo com formas suaves nas cores da paleta e uma coluna central
 * para o cartão de 24 px. As formas ficam atrás do conteúdo e não animam.
 */
export function TelaPublica({ children }: { children: ReactNode }) {
  return (
    <Box
      component="main"
      pos="relative"
      px="md"
      py="xl"
      style={{ overflow: "hidden", isolation: "isolate", borderRadius: "var(--mantine-radius-xl)" }}
    >
      {FORMAS_PUBLICAS.map((forma) => (
        <div
          key={forma.cor}
          aria-hidden
          style={{
            position: "absolute",
            zIndex: -1,
            width: forma.tamanho,
            height: forma.tamanho,
            borderRadius: "50%",
            background: forma.cor,
            ...forma.posicao,
          }}
        />
      ))}
      <Stack gap="lg" maw={480} mx="auto">
        {children}
      </Stack>
    </Box>
  );
}

/**
 * Marcação em cartão (ticket 15, VIV-04): o cartão inteiro é o alvo de toque
 * (≥ 44 px), com `role="checkbox"`; o texto do cartão é o nome acessível.
 */
export function CartaoMarcacao({
  rotulo,
  descricao,
  marcado,
  aoMudar,
}: {
  rotulo: string;
  descricao?: string;
  marcado: boolean;
  aoMudar: (marcado: boolean) => void;
}) {
  return (
    <Checkbox.Card
      checked={marcado}
      onChange={aoMudar}
      radius="lg"
      p="sm"
      style={{ minHeight: 44, borderColor: coresPef.borda }}
    >
      <Group gap="sm" wrap="nowrap" align="flex-start">
        <Checkbox.Indicator mt={2} aria-hidden />
        <Stack gap={2} style={{ minWidth: 0 }}>
          <Text fw={600}>{rotulo}</Text>
          {descricao ? (
            <Text size="sm" c="dimmed">
              {descricao}
            </Text>
          ) : null}
        </Stack>
      </Group>
    </Checkbox.Card>
  );
}
