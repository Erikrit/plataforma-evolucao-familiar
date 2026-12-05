"use client";

import type { ComponentPropsWithoutRef, KeyboardEvent, ReactNode } from "react";
import {
  Badge,
  Card,
  Group,
  Stack,
  Text,
  ThemeIcon,
  Title,
  type CardProps,
} from "@mantine/core";
import type { TomSelo } from "@/lib/relato-dose";
import { coresPef } from "@/tema/mantine";

/**
 * Vocabulário visual Família Viva em todas as telas (V2, ticket 12):
 * spec `v2-experiencia/spec.md` § "Família Viva em todas as telas" e Guia §2.
 * Cores só do tema (`coresPef`); a cor nunca é o único sinal.
 */

export type AreaVisual = "cuidados" | "desenvolvimento";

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
};

function SvgIcone({ tamanho, children }: { tamanho: number; children: ReactNode }) {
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
}: {
  area: AreaVisual;
  titulo: ReactNode;
  subtitulo?: ReactNode;
  lateral?: ReactNode;
}) {
  const cabecalho = (
    <Group gap="md" wrap="nowrap" align="center" style={{ flex: "1 1 14rem", minWidth: 0 }}>
      <IconeArea area={area} tamanho={52} />
      <Stack gap={2} style={{ minWidth: 0 }}>
        <Text size="sm" fw={700} c={VISUAL_AREA[area].corTexto}>
          {VISUAL_AREA[area].rotulo}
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
  ...props
}: CardProps &
  Omit<ComponentPropsWithoutRef<"div">, keyof CardProps> & {
    children: ReactNode;
    component?: "section" | "div";
  }) {
  return (
    <Card padding="md" {...props} withBorder={false}>
      {children}
    </Card>
  );
}

const TOM_SELO: Record<TomSelo, { fundo: string; texto: string }> = {
  sucesso: { fundo: coresPef.cuidadosFundo, texto: coresPef.cuidadosIcone },
  atencao: { fundo: coresPef.atencaoFundo, texto: coresPef.atencaoTexto },
  neutro: { fundo: coresPef.primariaSuave, texto: coresPef.textoSecundario },
};

/** Status em selo com texto; o tom só reforça (contraste ≥ 4,5:1). */
export function SeloStatus({ tom, children }: { tom: TomSelo; children: ReactNode }) {
  const cores = TOM_SELO[tom];
  return (
    <Badge
      size="md"
      radius="xl"
      tt="none"
      fw={700}
      style={{ background: cores.fundo, color: cores.texto, height: "auto", paddingBlock: 4 }}
    >
      {children}
    </Badge>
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

/** Horário em destaque na cor da área (doses do dia em Cuidados). */
export function BlocoHorario({
  area,
  horario,
  destaque = false,
}: {
  area: AreaVisual;
  horario: string;
  destaque?: boolean;
}) {
  const visual = VISUAL_AREA[area];
  return (
    <Stack
      gap={0}
      align="center"
      justify="center"
      miw={destaque ? 84 : 72}
      py="xs"
      px="sm"
      style={{
        borderRadius: "var(--mantine-radius-lg)",
        background: visual.fundo,
        color: visual.corIcone,
      }}
    >
      <Text ff="heading" fw={800} fz={destaque ? 28 : 22} lh={1.1} c="inherit">
        {horario}
      </Text>
    </Stack>
  );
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
}: {
  icone: ReactNode;
  titulo: ReactNode;
  detalhe?: ReactNode;
  selo?: ReactNode;
  acao?: string;
  onAbrir?: () => void;
}) {
  const interativo = onAbrir ? propsCartaoBotao(onAbrir) : {};
  return (
    <CartaoSecao {...interativo}>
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
    </CartaoSecao>
  );
}

/** Estado vazio: ícone grande, uma frase convidativa e a ação principal. */
export function EstadoVazio({
  titulo,
  descricao,
  area,
  icone,
  acao,
}: {
  titulo: string;
  descricao?: string;
  area?: AreaVisual;
  icone?: ReactNode;
  acao?: ReactNode;
}) {
  const cores = area
    ? { fundo: VISUAL_AREA[area].fundo, icone: VISUAL_AREA[area].corIcone }
    : { fundo: coresPef.primariaSuave, icone: coresPef.primaria };
  return (
    <CartaoSecao padding="lg">
      <Stack align="center" gap="sm" ta="center">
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
        <Text fw={700} ff="heading" fz="xl" lh={1.25}>
          {titulo}
        </Text>
        {descricao ? <Text c="dimmed">{descricao}</Text> : null}
        {acao ?? null}
      </Stack>
    </CartaoSecao>
  );
}
