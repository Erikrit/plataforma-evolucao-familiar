"use client";

import Link from "next/link";
import { useMemo, type ReactNode } from "react";
import {
  Anchor,
  Box,
  Button,
  Card,
  Grid,
  Group,
  Stack,
  Text,
  ThemeIcon,
  Title,
  VisuallyHidden,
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
  type DestaqueInicio,
} from "@/lib/api";
import { acoesCartaoInicio, dataDeHoje, estadoInicio, quandoDestaque, type AcaoCartaoInicio } from "@/lib/inicio";
import { rotaFamilia } from "@/lib/rotas-familia";
import { rotuloPapelExperiencia } from "@/lib/rotulos-experiencia";
import { AvatarPessoa } from "@/componentes/avatar-pessoa";
import { IconeArea, QUEBRAS_DUAS_COLUNAS, Seta, SvgIcone, VISUAL_AREA } from "@/componentes/familia-viva";
import { PALETA_PESSOAS, corDaPessoa } from "@/tema/cor-pessoa";
import { coresPef } from "@/tema/tokens";

/**
 * Início (PILOTO-01 ticket 11, protótipo 09 v1 aceito, MOD-01/MOD-06): saudação
 * como título com a data, um botão por área autorizada no cartão da pessoa,
 * "Para acompanhar" com área, pessoa e quando, e Gerenciar família secundária.
 * Mesmos dados, autorizações e destinos da V2.
 */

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

const TRACO_CALENDARIO = (
  <>
    <rect x="4" y="5" width="16" height="15" rx="3" />
    <path d="M8 3v4M16 3v4M4 10h16" />
  </>
);
const TRACO_ENGRENAGEM = (
  <>
    <circle cx="12" cy="12" r="3" />
    <path d="M12 2v3M12 19v3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M2 12h3M19 12h3M4.9 19.1 7 17M17 7l2.1-2.1" />
  </>
);

/** Ícone num quadrado de 44 px, decorativo: o texto ao lado dá o sentido. */
function Bolha({ fundo, cor, children }: { fundo: string; cor: string; children: ReactNode }) {
  return (
    <ThemeIcon size={44} radius={14} style={{ background: fundo, color: cor, flexShrink: 0 }}>
      <SvgIcone tamanho={24}>{children}</SvgIcone>
    </ThemeIcon>
  );
}

/** Linha tocável em cartão (Para acompanhar, Continuar em, Gerenciar família). */
const ESTILO_LINHA = { textDecoration: "none", color: "inherit" } as const;

function Saudacao({ nome }: { nome?: string }) {
  if (!nome) {
    return <Title order={1}>Nossa família</Title>;
  }
  return (
    <Stack gap={4}>
      <Text c="dimmed" fz="sm">
        {dataDeHoje(new Date())}
      </Text>
      <Title order={1}>
        Olá, {nome}
      </Title>
    </Stack>
  );
}

export function PainelFundacao() {
  const {
    pronto,
    usuario,
    cartoes,
    inicioCarregado,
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
    return (
      <Stack gap="lg">
        <Saudacao />
        <EstadoCarregando rotulo="Verificando sessão…" />
      </Stack>
    );
  }

  if (!usuario) {
    return (
      <Stack gap="lg">
        <Saudacao />
        <Card padding="lg">
          <Stack gap="md">
            <Title order={2}>Sessão necessária</Title>
            <Text c="dimmed">
              Entre pelo endereço da sua família para continuar.
            </Text>
            <Text>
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
      </Stack>
    );
  }

  const slug = usuario.familia?.slug;
  if (!slug) {
    return (
      <Stack gap="lg">
        <Saudacao />
        <Card padding="lg">
          <Stack gap="md">
            <Title order={2}>Contexto incompleto</Title>
            <Text c="dimmed">
              Não foi possível identificar o endereço da família nesta sessão.
              Entre novamente na sua família.
            </Text>
            <MensagemFeedback erro={erroSessao} />
          </Stack>
        </Card>
      </Stack>
    );
  }

  const escolhaMultipla = contextos.length > 1;
  const contextoUnico = contextos.length === 1 ? contextos[0] : null;
  const hrefGestao = rotaFamilia(slug, "/gerenciar-familia");
  const estado = estadoInicio({
    inicioCarregado,
    erro: erroSessao,
    pessoas: cartoes.length,
    contextos: contextos.length,
  });
  if (estado === "carregando") {
    // Sem a grade: as duas colunas entram juntas com a resposta do Início, sem empurrar nada.
    return (
      <Stack gap="lg">
        <Saudacao nome={usuario.pessoa.nome} />
        <EstadoCarregando />
      </Stack>
    );
  }
  // Falha ao carregar o Início: o aviso explica; o vazio diria, sem ser verdade, que não há pessoas.
  const semDadosPorFalha = estado === "erro";

  const principal = (
    <Stack gap="lg">
      {escolhaMultipla ? (
        <Stack gap="sm" component="section">
          <Title order={2}>Escolha o acompanhamento</Title>
          <Text c="dimmed">
            Você tem mais de um contexto autorizado. Abra a área desejada.
          </Text>
          <GradePessoas>
            {contextosPorPessoa.map((grupo) => (
              <CartaoPessoa
                key={grupo.pessoaId}
                pessoaId={grupo.pessoaId}
                nome={grupo.nome}
                resumo={cartoes.find((c) => c.pessoaId === grupo.pessoaId)?.resumo}
                acoes={grupo.areas.map((area) => ({
                  area: area.area,
                  href: destinoOperacional(area),
                  rotulo: rotuloArea(area.area),
                }))}
              />
            ))}
          </GradePessoas>
        </Stack>
      ) : null}

      {contextoUnico ? (
        <Card
          component={Link}
          href={destinoOperacional(contextoUnico)}
          padding="md"
          style={{ ...ESTILO_LINHA, background: VISUAL_AREA[contextoUnico.area].fundo }}
        >
          <Group gap="md" wrap="nowrap" mih={56}>
            <IconeArea area={contextoUnico.area} tamanho={44} />
            <Stack gap={2} style={{ minWidth: 0 }}>
              <Text fw={700} c={VISUAL_AREA[contextoUnico.area].corTexto}>
                Continuar em {rotuloArea(contextoUnico.area)} de {contextoUnico.nome}
              </Text>
              <Text size="sm" c={coresPef.texto}>
                Único contexto operacional autorizado nesta sessão.
              </Text>
            </Stack>
            <Seta cor={VISUAL_AREA[contextoUnico.area].corTexto} />
          </Group>
        </Card>
      ) : null}

      {!escolhaMultipla && !contextoUnico && !semDadosPorFalha ? (
        <Stack gap="sm" component="section">
          <Group gap="xs" align="center">
            <Title order={2}>Pessoas</Title>
            {cartoes.length > 0 ? (
              <Text
                component="span"
                fz="sm"
                fw={700}
                c="dimmed"
                bg={coresPef.superficie}
                px={10}
                style={{ borderRadius: 999 }}
              >
                {cartoes.length}
              </Text>
            ) : null}
          </Group>
          {cartoes.length === 0 ? (
            <EstadoVazio
              titulo="Nenhuma pessoa por aqui ainda"
              ilustracao={<IlustracaoInicioVazio />}
              descricao={
                podeGerenciarFamilia
                  ? "Abra Gerenciar família no menu para adicionar a primeira pessoa."
                  : "Quando alguém te autorizar, a pessoa aparecerá nesta lista."
              }
            />
          ) : (
            <GradePessoas>
              {cartoes.map((cartao) => (
                <CartaoPessoa
                  key={cartao.pessoaId}
                  pessoaId={cartao.pessoaId}
                  nome={cartao.nome}
                  resumo={cartao.resumo}
                  acoes={acoesDoCartao(slug, cartao)}
                />
              ))}
            </GradePessoas>
          )}
        </Stack>
      ) : null}
    </Stack>
  );

  const lateral = (
    <Stack gap="lg">
      {destaques.length > 0 ? (
        <Stack gap="sm" component="section">
          <Title order={2}>Para acompanhar</Title>
          <Stack gap="sm">
            {destaques.map((d) => (
              <ItemParaAcompanhar
                key={`${d.tipo}-${d.pessoaId}-${d.quando}`}
                destaque={d}
                href={rotaFamilia(slug, `/pessoas/${d.pessoaId}/${d.tipo === "consulta_proxima" ? "cuidados/consultas" : "historico"}`)}
              />
            ))}
          </Stack>
        </Stack>
      ) : null}

      {acessos &&
      acessos.modo === "proprios_dados" &&
      acessos.itens.length > 0 ? (
        <Stack gap="sm" component="section">
          <Title order={2}>Quem acompanha você</Title>
          <Text c="dimmed">
            Somente leitura: nomes e papéis com acesso ativo aos seus dados.
          </Text>
          <Card padding="md">
            <Stack gap={6} component="ul" style={{ listStyle: "none", margin: 0, padding: 0 }}>
              {acessos.itens.map((a) => (
                <Text key={a.id} component="li">
                  {textoAcesso(a)}
                </Text>
              ))}
            </Stack>
          </Card>
        </Stack>
      ) : null}

      {podeGerenciarFamilia ? (
        <Box
          component={Link}
          href={hrefGestao}
          className="pef-gerir-familia"
          mih={56}
          px={14}
          py={8}
          style={{
            ...ESTILO_LINHA,
            display: "flex",
            alignItems: "center",
            gap: "var(--mantine-spacing-sm)",
            border: `2px dashed ${coresPef.borda}`,
            borderRadius: "var(--mantine-radius-lg)",
          }}
        >
          <Bolha fundo={coresPef.primariaSuave} cor={coresPef.primaria}>
            {TRACO_ENGRENAGEM}
          </Bolha>
          <Stack gap={0} style={{ minWidth: 0 }}>
            <Text fw={700}>Gerenciar família</Text>
            <Text size="sm" c="dimmed">
              {destinoEntrada === hrefGestao && contextos.length === 0
                ? "Nenhum contexto operacional — abra a gestão da família."
                : "Pessoas, acessos e convites"}
            </Text>
          </Stack>
          <Seta />
        </Box>
      ) : null}
    </Stack>
  );

  return (
    <Stack gap="lg">
      <Saudacao nome={usuario.pessoa.nome} />
      {semDadosPorFalha ? <MensagemFeedback erro={erroSessao} /> : null}
      {/* Duas colunas quando o conteúdo passa de 700 px (protótipo: `.duas`). */}
      <Grid
        type="container"
        breakpoints={QUEBRAS_DUAS_COLUNAS}
        gutter="lg"
      >
        <Grid.Col span={{ base: 12, xs: 7 }}>{principal}</Grid.Col>
        <Grid.Col span={{ base: 12, xs: 5 }}>{lateral}</Grid.Col>
      </Grid>
      {semDadosPorFalha ? null : <MensagemFeedback erro={erroSessao} />}
    </Stack>
  );
}

/** Cartões de pessoa lado a lado quando cabem dois de 250 px. */
function GradePessoas({ children }: { children: ReactNode }) {
  return (
    <Box
      style={{
        display: "grid",
        gap: "var(--mantine-spacing-md)",
        // 11c: mínimo em rem (250 px com texto a 100%); em px, com texto a 200% as duas
        // colunas quebravam o nome no meio da palavra e cortavam "Desenvolvimento".
        gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 15.625rem), 1fr))",
      }}
    >
      {children}
    </Box>
  );
}

type AcaoPessoa = { area: AcaoCartaoInicio["area"]; href: string; rotulo: string };

function acoesDoCartao(slug: string, cartao: CartaoInicio): AcaoPessoa[] {
  return acoesCartaoInicio(cartao.areasAutorizadas).map((acao) => ({
    area: acao.area,
    rotulo: acao.rotulo,
    href: rotaFamilia(slug, `/pessoas/${cartao.pessoaId}${acao.caminho}`),
  }));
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
    <Group gap="sm" wrap="nowrap" px={18} py="md" bg={cor.faixa}>
      <AvatarPessoa pessoaId={pessoaId} nome={nome} />
      <Stack gap={0} style={{ minWidth: 0 }}>
        <Text
          component="h3"
          m={0}
          fw={800}
          fz={24}
          lh={1.1}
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

/** Cartão da pessoa: a faixa identifica; cada área autorizada é um botão próprio. */
function CartaoPessoa({
  pessoaId,
  nome,
  resumo,
  acoes,
}: {
  pessoaId: string;
  nome: string;
  resumo?: string | null;
  acoes: AcaoPessoa[];
}) {
  return (
    <Card component="article" padding={0} style={{ overflow: "hidden" }}>
      <FaixaPessoa pessoaId={pessoaId} nome={nome} resumo={resumo} />
      <Stack gap="xs" p="sm">
        {acoes.map((acao) => (
          <BotaoAreaPessoa key={acao.href} acao={acao} nome={nome} />
        ))}
      </Stack>
    </Card>
  );
}

function BotaoAreaPessoa({ acao, nome }: { acao: AcaoPessoa; nome: string }) {
  const visual = acao.area ? VISUAL_AREA[acao.area] : null;
  const fundo = visual?.fundo ?? coresPef.primariaSuave;
  const cor = visual?.corTexto ?? coresPef.primariaEscura;
  return (
    <Button
      component={Link}
      href={acao.href}
      fullWidth
      justify="flex-start"
      h={56}
      radius="lg"
      pl={6}
      pr={12}
      leftSection={
        visual ? (
          <Bolha fundo={coresPef.superficie} cor={visual.corIcone}>
            {visual.icone}
          </Bolha>
        ) : null
      }
      rightSection={<Seta cor={cor} />}
      styles={{
        root: { background: fundo, color: cor, fontSize: `var(--mantine-font-size-md)` },
        inner: { width: "100%" },
        label: { flex: 1 },
      }}
    >
      {acao.rotulo}
      <VisuallyHidden> de {nome}</VisuallyHidden>
    </Button>
  );
}

/** Item de "Para acompanhar": ícone da área, ponto na cor da pessoa e quando. */
function ItemParaAcompanhar({ destaque, href }: { destaque: DestaqueInicio; href: string }) {
  const consulta = destaque.tipo === "consulta_proxima";
  const area = VISUAL_AREA[consulta ? "cuidados" : "desenvolvimento"];
  const quando = quandoDestaque(destaque.tipo, destaque.quando, new Date());
  return (
    <Card component={Link} href={href} padding="sm" px="md" style={ESTILO_LINHA}>
      <Group gap={14} wrap="nowrap" mih={44}>
        <Bolha fundo={area.fundo} cor={area.corIcone}>
          {consulta ? TRACO_CALENDARIO : area.icone}
        </Bolha>
        <Stack gap={2} style={{ minWidth: 0 }}>
          <Text fw={700} lh={1.3}>
            {destaque.titulo}
          </Text>
          <Group gap={6} wrap="nowrap" align="center">
            <Box
              aria-hidden
              w={10}
              h={10}
              bg={corDaPessoa(destaque.pessoaId).faixa}
              style={{ borderRadius: "50%", flexShrink: 0 }}
            />
            <Text size="sm" c="dimmed">
              {destaque.pessoaNome}
              {quando ? ` · ${quando}` : ""}
            </Text>
          </Group>
        </Stack>
        <Seta />
      </Group>
    </Card>
  );
}

/** Casa da família para o Início vazio (SVG local do protótipo 09; só decoração). */
function IlustracaoInicioVazio() {
  const rosa = PALETA_PESSOAS[0].faixa;
  const menta = PALETA_PESSOAS[3].faixa;
  return (
    <svg viewBox="0 0 148 120" width="100%" aria-hidden>
      <ellipse cx="74" cy="108" rx="60" ry="8" fill={coresPef.primariaSuave} />
      <path
        d="M30 60 74 24l44 36v42H30Z"
        fill={coresPef.superficie}
        stroke={coresPef.primaria}
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <rect x="64" y="74" width="20" height="28" rx="4" fill={coresPef.apoio} />
      <circle cx="52" cy="66" r="7" fill={rosa} />
      <circle cx="96" cy="66" r="7" fill={menta} />
      <path d="M118 30c6-8 18-2 12 8l-12 10-12-10c-6-10 6-16 12-8Z" fill={rosa} />
    </svg>
  );
}

function destinoOperacional(contexto: ContextoOperacional) {
  return contexto.href.replace(/\/desenvolvimento$/, "/desenvolvimento/biblioteca");
}
