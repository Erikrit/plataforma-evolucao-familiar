"use client";

import Link from "next/link";
import { useMemo, type ReactNode } from "react";
import {
  Anchor,
  Button,
  Card,
  Group,
  SimpleGrid,
  Stack,
  Text,
  Title,
  ThemeIcon,
} from "@mantine/core";
import { useSessao } from "@/componentes/contexto-sessao";
import {
  EstadoCarregando,
  EstadoVazio,
  MensagemFeedback,
} from "@/componentes/feedback";
import {
  type AcessoResumo,
  type CartaoInicio,
  type ContextoOperacional,
} from "@/lib/api";
import { rotaFamilia } from "@/lib/rotas-familia";
import { rotuloPapelExperiencia } from "@/lib/rotulos-experiencia";
import { AvatarPessoa } from "@/componentes/avatar-pessoa";
import { corDaPessoa } from "@/tema/cor-pessoa";
import { coresPef } from "@/tema/mantine";

function textoAcesso(a: AcessoResumo): string {
  const papel = rotuloPapelExperiencia(a.papel);
  if (a.papel === "Administrador" || !a.pessoaAcompanhadaNome) {
    return `${a.participanteNome} · ${papel} · família (administração)${a.ativo ? "" : " · inativo"}`;
  }
  const area = a.area ? `${a.area} · ` : "";
  return `${a.participanteNome} · ${area}${papel}${a.ativo ? "" : " · inativo"}`;
}

function rotuloArea(area: ContextoOperacional["area"]): string {
  return area === "cuidados" ? "Cuidados" : "Desenvolvimento";
}

export function PainelFundacao() {
  const {
    pronto,
    usuario,
    cartoes,
    destaques,
    acessos,
    contextos,
    destinoEntrada,
    podeGerenciarFamilia,
    erroSessao,
  } = useSessao();

  const contextosPorPessoa = useMemo(() => {
    const mapa = new Map<
      string,
      { nome: string; areas: ContextoOperacional[] }
    >();
    for (const ctx of contextos) {
      const atual = mapa.get(ctx.pessoaId);
      if (atual) {
        atual.areas.push(ctx);
      } else {
        mapa.set(ctx.pessoaId, { nome: ctx.nome, areas: [ctx] });
      }
    }
    return [...mapa.entries()].map(([pessoaId, valor]) => ({
      pessoaId,
      nome: valor.nome,
      areas: valor.areas,
    }));
  }, [contextos]);

  if (!pronto) {
    return <EstadoCarregando rotulo="Verificando sessão…" />;
  }

  if (!usuario) {
    return (
      <Card withBorder padding="lg" radius="md">
        <Stack gap="md">
          <Title order={2}>Sessão necessária</Title>
          <Text c="dimmed" size="sm">
            Entre pelo endereço da sua família para continuar.
          </Text>
          <Text size="sm">
            <Anchor component={Link} href="/f">
              Ir às boas-vindas
            </Anchor>
            {" · "}
            <Anchor component={Link} href="/f/criar">
              Criar minha família
            </Anchor>
          </Text>
          <MensagemFeedback erro={erroSessao} />
        </Stack>
      </Card>
    );
  }

  const slug = usuario.familia?.slug;
  if (!slug) {
    return (
      <Card withBorder padding="lg" radius="md">
        <Stack gap="md">
          <Title order={2}>Contexto incompleto</Title>
          <Text c="dimmed" size="sm">
            Não foi possível identificar o endereço da família nesta sessão.
            Entre novamente na sua família.
          </Text>
          <MensagemFeedback erro={erroSessao} />
        </Stack>
      </Card>
    );
  }

  const escolhaMultipla = contextos.length > 1;
  const contextoUnico = contextos.length === 1 ? contextos[0] : null;
  const hrefGestao = rotaFamilia(slug, "/gerenciar-familia");

  return (
    <Stack gap="lg">
      <Text>
        Olá, <Text span fw={600}>{usuario.pessoa.nome}</Text>
      </Text>

      {acessos &&
      acessos.modo === "proprios_dados" &&
      acessos.itens.length > 0 ? (
        <Stack gap="sm">
          <Title order={2}>Quem acompanha você</Title>
          <Text c="dimmed" size="sm">
            Somente leitura: nomes e papéis com acesso ativo aos seus dados.
          </Text>
          <Stack gap={6} component="ul" style={{ listStyle: "none", margin: 0, padding: 0 }}>
            {acessos.itens.map((a) => (
              <Text key={a.id} component="li" size="sm">
                {textoAcesso(a)}
              </Text>
            ))}
          </Stack>
        </Stack>
      ) : null}

      {destaques.length > 0 ? (
        <Stack gap="sm">
          <Title order={2}>Para acompanhar</Title>
          <Stack gap="xs">
            {destaques.map((d) => (
              <Card
                key={`${d.tipo}-${d.pessoaId}-${d.quando}`}
                component={Link}
                href={rotaFamilia(slug, `/pessoas/${d.pessoaId}/${d.tipo === "consulta_proxima" ? "cuidados/consultas" : "historico"}`)}
                withBorder
                padding="sm"
                radius="md"
                style={{ textDecoration: "none", color: "inherit" }}
              >
                <Stack gap={2}>
                  <Text size="sm" fw={600}>
                    {d.titulo}
                  </Text>
                  <Text size="xs" c="dimmed">
                    {d.pessoaNome}
                  </Text>
                </Stack>
              </Card>
            ))}
          </Stack>
        </Stack>
      ) : null}

      {escolhaMultipla ? (
        <Stack gap="sm">
          <Title order={2}>Escolha o acompanhamento</Title>
          <Text c="dimmed" size="sm">
            Você tem mais de um contexto autorizado. Abra a área desejada.
          </Text>
          <Stack gap="sm">
            {contextosPorPessoa.map((grupo) => (
              <CartaoContextosPessoa
                key={grupo.pessoaId}
                pessoaId={grupo.pessoaId}
                nome={grupo.nome}
                resumo={cartoes.find((c) => c.pessoaId === grupo.pessoaId)?.resumo}
                areas={grupo.areas}
              />
            ))}
          </Stack>
        </Stack>
      ) : null}

      {contextoUnico ? (
        <Card
          component={Link}
          href={destinoOperacional(contextoUnico)}
          withBorder
          padding="md"
          radius="md"
          style={{ textDecoration: "none", color: "inherit" }}
        >
          <Text fw={600}>
            Continuar em {rotuloArea(contextoUnico.area)} de {contextoUnico.nome}
          </Text>
          <Text size="sm" c="dimmed">
            Único contexto operacional autorizado nesta sessão.
          </Text>
        </Card>
      ) : null}

      {!escolhaMultipla && !contextoUnico ? (
        <Stack gap="sm">
          <Title order={2}>Pessoas</Title>
          {cartoes.length === 0 ? (
            <EstadoVazio
              titulo="Nenhuma pessoa por aqui ainda"
              descricao={
                podeGerenciarFamilia
                  ? "Abra Gerenciar família no menu para adicionar a primeira pessoa."
                  : "Quando alguém te autorizar, a pessoa aparecerá nesta lista."
              }
            />
          ) : (
            <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="sm">
              {cartoes.map((cartao) => (
                <CartaoPessoaInicio key={cartao.pessoaId} slug={slug} cartao={cartao} />
              ))}
            </SimpleGrid>
          )}
        </Stack>
      ) : null}

      {podeGerenciarFamilia ? (
        <Card
          component={Link}
          href={hrefGestao}
          withBorder
          padding="md"
          radius="md"
          style={{ textDecoration: "none", color: "inherit" }}
        >
          <Text fw={600}>Gerenciar família</Text>
          <Text size="sm" c="dimmed">
            {destinoEntrada === hrefGestao && contextos.length === 0
              ? "Nenhum contexto operacional — abra a gestão da família."
              : "Pessoas, acessos e convites — área administrativa separada do acompanhamento."}
          </Text>
        </Card>
      ) : null}

      <MensagemFeedback erro={erroSessao} />
    </Stack>
  );
}

type AreaVisual = "cuidados" | "desenvolvimento";

/** Cor por área (Guia §2): sempre com ícone e rótulo, nunca só a cor. */
const VISUAL_AREA: Record<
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

function IconeArea({ area, tamanho = 40 }: { area: AreaVisual; tamanho?: number }) {
  const visual = VISUAL_AREA[area];
  return (
    <ThemeIcon
      size={tamanho}
      radius="md"
      style={{ background: visual.fundo, color: visual.corIcone }}
    >
      <svg
        width="22"
        height="22"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden
      >
        {visual.icone}
      </svg>
    </ThemeIcon>
  );
}

/** Faixa na cor da pessoa, com avatar e nome (protótipo aprovado, Guia §2). */
function FaixaPessoa({
  pessoaId,
  nome,
  resumo,
}: {
  pessoaId: string;
  nome: string;
  resumo?: string | null;
}) {
  const cor = corDaPessoa(pessoaId);
  return (
    <Group gap="sm" wrap="nowrap" p="md" bg={cor.faixa}>
      <AvatarPessoa pessoaId={pessoaId} nome={nome} />
      <Stack gap={0} style={{ minWidth: 0 }}>
        <Text
          fw={700}
          fz={22}
          lh={1.15}
          ff="heading"
          c={cor.textoFaixa}
          style={{ overflowWrap: "anywhere" }}
        >
          {nome}
        </Text>
        {resumo ? (
          <Text size="sm" c={cor.textoFaixa}>
            {resumo}
          </Text>
        ) : null}
      </Stack>
    </Group>
  );
}

/** Cartão de pessoa do Início: faixa na cor da pessoa e áreas autorizadas. */
function CartaoPessoaInicio({ slug, cartao }: { slug: string; cartao: CartaoInicio }) {
  const areas = cartao.areasAutorizadas;
  const destino = areas?.cuidados
    ? { caminho: "/cuidados", rotulo: "Abrir rotina" }
    : areas?.desenvolvimento
      ? { caminho: "/desenvolvimento/biblioteca", rotulo: "Abrir biblioteca" }
      : areas?.historico
        ? { caminho: "/historico", rotulo: "Abrir histórico" }
        : { caminho: "", rotulo: "Abrir ficha" };
  const visiveis = (["cuidados", "desenvolvimento"] as const).filter((a) => areas?.[a]);
  return (
    <Card
      component={Link}
      href={rotaFamilia(slug, `/pessoas/${cartao.pessoaId}${destino.caminho}`)}
      padding={0}
      style={{ textDecoration: "none", color: "inherit", overflow: "hidden" }}
    >
      <FaixaPessoa pessoaId={cartao.pessoaId} nome={cartao.nome} resumo={cartao.resumo} />
      <Stack gap="sm" p="md">
        {visiveis.map((area) => (
          <Group key={area} gap="sm" wrap="nowrap">
            <IconeArea area={area} />
            <Text size="sm" fw={700} c={VISUAL_AREA[area].corTexto}>
              {VISUAL_AREA[area].rotulo}
            </Text>
          </Group>
        ))}
        <Text size="sm" c="azul" fw={700}>
          {destino.rotulo}
        </Text>
      </Stack>
    </Card>
  );
}

/** Pessoa com mais de um contexto: faixa da pessoa e um botão por área autorizada. */
function CartaoContextosPessoa({
  pessoaId,
  nome,
  resumo,
  areas,
}: {
  pessoaId: string;
  nome: string;
  resumo?: string | null;
  areas: ContextoOperacional[];
}) {
  return (
    <Card padding={0} style={{ overflow: "hidden" }}>
      <FaixaPessoa pessoaId={pessoaId} nome={nome} resumo={resumo} />
      <Stack gap="sm" p="md">
        {areas.map((area) => {
          const visual = VISUAL_AREA[area.area];
          return (
            <Button
              key={`${area.pessoaId}-${area.area}`}
              component={Link}
              href={destinoOperacional(area)}
              variant="light"
              fullWidth
              justify="flex-start"
              leftSection={<IconeArea area={area.area} tamanho={32} />}
              styles={{
                root: { background: visual.fundo, color: visual.corTexto },
              }}
            >
              {rotuloArea(area.area)}
            </Button>
          );
        })}
      </Stack>
    </Card>
  );
}

function destinoOperacional(contexto: ContextoOperacional) {
  return contexto.href.replace(/\/desenvolvimento$/, "/desenvolvimento/biblioteca");
}
