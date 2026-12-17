"use client";

import { FormEvent, useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { rotaFamilia } from "@/lib/rotas-familia";
import {
  Box,
  Button,
  Drawer,
  Grid,
  Group,
  Stack,
  Text,
  Textarea,
  Title,
  UnstyledButton,
} from "@mantine/core";
import { useMediaQuery } from "@mantine/hooks";
import { useSessao } from "@/componentes/contexto-sessao";
import {
  EstadoCarregando,
  EstadoVazio,
  MensagemFeedback,
} from "@/componentes/feedback";
import {
  CabecalhoArea,
  CartaoSecao,
  ICONES_SITUACAO_DOSE,
  LinhaItem,
  SeloDose,
  Seta,
  SvgIcone,
  TelaCuidados,
  propsCartaoBotao,
} from "@/componentes/familia-viva";
import { IconeConsulta } from "@/componentes/icones-experiencia";
import {
  corrigirDose,
  obterCuidadosHoje,
  obterMe,
  obterPessoa,
  registrarAtividadeApoio,
  registrarDose,
} from "@/lib/api";
import { tituloConsulta } from "@/lib/categorias-compromissos";
import {
  horarioChegou,
  opcoesRelatoDose,
  rotuloOpcaoRelato,
  seloSituacaoDose,
  type SituacaoRelatada,
} from "@/lib/relato-dose";
import { podeRegistrarRelatoCuidados } from "@/lib/rotulos-experiencia";
import { coresPef, varsLeituraCuidados } from "@/tema/tokens";

/**
 * Rotina de Cuidados (PILOTO-01 ticket 11a, protótipo 09 v1 aceito, MOD-01/02/06):
 * título com o nome da pessoa, um único "Próximo cuidado" em destaque, demais doses
 * em duas linhas com selo de texto e ícone, observação do dia sob demanda e painel
 * de relato com o nome do remédio. Mesmos dados, permissões e chamadas da V2.
 */

type CartaoDose = {
  medicamentoId: string;
  nome: string;
  horario: string;
  situacao: string;
  registroId: string | null;
  confirmaAoTocar: false;
};

type CompromissoDia = {
  id: string;
  categoria?: string | null;
  especialidadeOuDescricao: string;
  dataHora: string;
};

type Rotina = {
  data: string;
  proximoCuidado: CartaoDose | null;
  secoes: {
    medicamentos: CartaoDose[];
    consultas: CompromissoDia[];
    atividadesApoio: { id: string; descricao: string }[];
  };
  regra: string;
};

export default function PaginaRotinaCuidados() {
  const params = useParams<{ slug: string; pessoaId: string }>();
  const router = useRouter();
  const { autorizacoes, usuario } = useSessao();
  const [autenticado, setAutenticado] = useState(false);
  const [nomePessoa, setNomePessoa] = useState("");
  const [rotina, setRotina] = useState<Rotina | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [sucesso, setSucesso] = useState<string | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [selecionado, setSelecionado] = useState<CartaoDose | null>(null);
  const [enviando, setEnviando] = useState<SituacaoRelatada | null>(null);
  const registrando = enviando !== null;
  const [observacao, setObservacao] = useState("");
  const [obsAberta, setObsAberta] = useState(false);
  const [salvandoObs, setSalvandoObs] = useState(false);
  const botaoAbrirObs = useRef<HTMLButtonElement>(null);
  const devolverFocoObs = useRef(false);
  const ehCelular = useMediaQuery("(max-width: 47.99em)", true);
  // H4: o selo "A confirmar" vira "Sem confirmação" quando o horário chega, sem recarregar.
  const [agora, setAgora] = useState(() => new Date());
  useEffect(() => {
    const relogio = window.setInterval(() => setAgora(new Date()), 60_000);
    return () => window.clearInterval(relogio);
  }, []);

  // Ao fechar a observação, o foco volta ao botão que a abriu.
  useEffect(() => {
    if (!obsAberta && devolverFocoObs.current) {
      devolverFocoObs.current = false;
      botaoAbrirObs.current?.focus();
    }
  }, [obsAberta]);

  const podeRelatar = podeRegistrarRelatoCuidados(
    params.pessoaId,
    usuario?.pessoa.id,
    autorizacoes,
  );

  const carregar = useCallback(async (pessoaId: string) => {
    setRotina((await obterCuidadosHoje(pessoaId)) as Rotina);
  }, []);

  useEffect(() => {
    void (async () => {
      setCarregando(true);
      setErro(null);
      try {
        const me = await obterMe();
        if (!me) {
          setAutenticado(false);
          setErro("Entre na página inicial para ver a rotina.");
          return;
        }
        setAutenticado(true);
        // Confere o acesso à pessoa e traz o nome do título (MOD-02).
        const perfil = (await obterPessoa(me.pessoa.familiaId, params.pessoaId)) as {
          nome: string;
        };
        setNomePessoa(perfil.nome);
        await carregar(params.pessoaId);
      } catch (e) {
        setErro(
          e instanceof Error ? e.message : "Não foi possível carregar a rotina.",
        );
      } finally {
        setCarregando(false);
      }
    })();
  }, [params.pessoaId, carregar]);

  async function confirmarRelato(situacao: SituacaoRelatada) {
    if (!selecionado || registrando) return;
    const opcoes = opcoesRelatoDose(selecionado);
    const corrigindo = opcoes.acao === "corrigir";
    setEnviando(situacao);
    setErro(null);
    setSucesso(null);
    try {
      if (corrigindo) {
        await corrigirDose(opcoes.registroId, { situacao });
      } else {
        await registrarDose(selecionado.medicamentoId, {
          horario: selecionado.horario,
          situacao,
        });
      }
      await carregar(params.pessoaId);
      setSucesso(corrigindo ? "Relato corrigido." : "Relato registrado.");
      setSelecionado(null);
    } catch {
      setErro(
        corrigindo
          ? "Não foi possível corrigir o relato. Tente de novo."
          : "Não foi possível registrar o relato. Tente de novo.",
      );
    } finally {
      setEnviando(null);
    }
  }

  function fecharObservacao() {
    devolverFocoObs.current = true;
    setObsAberta(false);
  }

  async function aoSalvarObservacao(evento: FormEvent) {
    evento.preventDefault();
    const texto = observacao.trim();
    if (!texto || !podeRelatar || salvandoObs) return;
    setSalvandoObs(true);
    setErro(null);
    setSucesso(null);
    try {
      await registrarAtividadeApoio(params.pessoaId, texto);
      setObservacao("");
      setSucesso("Observação registrada.");
      fecharObservacao();
    } catch {
      setErro("Não foi possível salvar a observação. Tente de novo.");
    } finally {
      setSalvandoObs(false);
    }
  }

  const podeVer = autenticado && !carregando && !erro?.startsWith("Acesso");
  const proximo = rotina?.proximoCuidado ?? null;
  const medicamentos = (rotina?.secoes.medicamentos ?? []).filter(
    (c) =>
      !proximo ||
      c.medicamentoId !== proximo.medicamentoId ||
      c.horario !== proximo.horario,
  );
  const consultas = rotina?.secoes.consultas ?? [];
  const vazio = medicamentos.length === 0 && consultas.length === 0 && !proximo;
  const obsPronta = observacao.trim().length > 0;
  const opcoesSelecionado = selecionado ? opcoesRelatoDose(selecionado) : null;

  const observacaoDoDia = podeRelatar ? (
    obsAberta ? (
      <CartaoSecao component="section">
        <form onSubmit={aoSalvarObservacao}>
          <Stack gap="sm">
            <Textarea
              label="Observação do dia"
              description="Opcional. Sem obrigação de preencher."
              value={observacao}
              onChange={(e) => setObservacao(e.currentTarget.value)}
              minRows={2}
              maxRows={5}
              autosize
              autoFocus
              disabled={salvandoObs}
            />
            <Group gap="sm">
              <Button type="submit" loading={salvandoObs} disabled={!obsPronta || salvandoObs}>
                Salvar observação
              </Button>
              <Button variant="subtle" onClick={fecharObservacao} disabled={salvandoObs}>
                Agora não
              </Button>
            </Group>
          </Stack>
        </form>
      </CartaoSecao>
    ) : (
      // Guia §5.1: campo opcional sob demanda, não um formulário sempre aberto.
      <UnstyledButton
        ref={botaoAbrirObs}
        onClick={() => setObsAberta(true)}
        mih={56}
        px="md"
        py="xs"
        fw={700}
        c="azul"
        style={{
          display: "flex",
          alignItems: "center",
          gap: 10,
          border: `2px dashed ${coresPef.borda}`,
          borderRadius: "var(--mantine-radius-lg)",
        }}
      >
        <SvgIcone tamanho={22}>
          <path d="M4 20h4L19 9l-4-4L4 16Z" />
          <path d="m13 7 4 4" />
        </SvgIcone>
        Adicionar observação do dia
      </UnstyledButton>
    )
  ) : null;

  return (
    <TelaCuidados larga>
      <Stack gap="lg">
        <CabecalhoArea
          area="cuidados"
          sobretitulo="Rotina"
          // MOD-02: só o nome da pessoa, sem parentesco; "de" não infere gênero.
          titulo={nomePessoa ? `Os cuidados de ${nomePessoa}` : "Os cuidados de hoje"}
        />

        {carregando ? <EstadoCarregando rotulo="Carregando rotina…" /> : null}
        {/* Com o painel de relato aberto, o erro aparece dentro dele. */}
        <MensagemFeedback erro={selecionado ? null : erro} sucesso={sucesso} />

        {!autenticado && !carregando ? (
          <Button variant="light" onClick={() => router.push(rotaFamilia(String(params.slug ?? ""), "/entrar"))}>
            Ir para entrar
          </Button>
        ) : null}

        {podeVer && vazio ? (
          <Stack gap="lg" maw={560}>
            <EstadoVazio
              area="cuidados"
              titulo="Nada previsto para hoje"
              descricao="Quando houver medicamentos ou compromissos, eles aparecem aqui."
              acao={
                <Button
                  component={Link}
                  href={rotaFamilia(
                    String(params.slug ?? ""),
                    `/pessoas/${params.pessoaId}/cuidados/medicamentos`,
                  )}
                  variant="light"
                >
                  Ver medicamentos
                </Button>
              }
            />
            {observacaoDoDia}
          </Stack>
        ) : null}

        {podeVer && !vazio ? (
          // Duas colunas quando o conteúdo passa de 700 px (protótipo: `.duas`).
          <Grid
            type="container"
            breakpoints={{ xs: "700px", sm: "800px", md: "900px", lg: "1000px", xl: "1100px" }}
            gutter="lg"
          >
            <Grid.Col span={{ base: 12, xs: 7 }}>
              <Stack gap="lg">
                {proximo ? (
                  <DestaqueProximoCuidado
                    cartao={proximo}
                    agora={agora}
                    onAbrir={() => setSelecionado(proximo)}
                  />
                ) : null}
                {medicamentos.length > 0 ? (
                  <Stack gap="sm" component="section" aria-labelledby="secao-outros-horarios">
                    <Title order={2} size="h3" id="secao-outros-horarios">
                      {proximo ? "Outros horários" : "Horários de hoje"}
                    </Title>
                    <Stack gap="sm" component="ul" style={{ listStyle: "none", margin: 0, padding: 0 }}>
                      {medicamentos.map((c) => (
                        <Box component="li" key={`${c.medicamentoId}-${c.horario}`}>
                          <LinhaDose cartao={c} agora={agora} onAbrir={() => setSelecionado(c)} />
                        </Box>
                      ))}
                    </Stack>
                  </Stack>
                ) : null}
              </Stack>
            </Grid.Col>
            <Grid.Col span={{ base: 12, xs: 5 }}>
              <Stack gap="lg">
                {consultas.length > 0 ? (
                  <Stack gap="sm" component="section" aria-labelledby="secao-consultas">
                    <Title order={2} size="h3" id="secao-consultas">
                      Consultas
                    </Title>
                    {consultas.map((c) => (
                      <LinhaItem
                        key={c.id}
                        icone={<IconeConsulta />}
                        titulo={tituloConsulta(c)}
                        detalhe={`Consulta · ${formatarQuando(c.dataHora)}`}
                      />
                    ))}
                  </Stack>
                ) : null}
                {observacaoDoDia}
              </Stack>
            </Grid.Col>
          </Grid>
        ) : null}

        <Drawer
          opened={Boolean(selecionado)}
          onClose={() => {
            if (!registrando) setSelecionado(null);
          }}
          position={ehCelular ? "bottom" : "right"}
          // Protótipo: o nome do remédio é o título do painel, com o horário acima.
          title={
            selecionado ? (
              <>
                <Text component="span" display="block" size="sm" c="dimmed" fw={400}>
                  Relato de medicamento · {selecionado.horario}
                </Text>
                <Text
                  component="span"
                  display="block"
                  ff="heading"
                  fw={800}
                  fz={24}
                  lh={1.15}
                  style={{ overflowWrap: "anywhere" }}
                >
                  {selecionado.nome}
                </Text>
              </>
            ) : (
              "Relato de medicamento"
            )
          }
          padding="md"
          size={ehCelular ? "auto" : "md"}
          overlayProps={{ backgroundOpacity: 0.35 }}
          closeOnEscape={!registrando}
          closeOnClickOutside={!registrando}
          // O painel fica fora do <main> no DOM: repete a leitura ampliada de Cuidados.
          style={varsLeituraCuidados}
        >
          {selecionado ? (
            <Stack gap="sm">
              <Group gap="xs">
                <Text>Situação atual:</Text>
                <SeloDose selo={seloSituacaoDose(selecionado.situacao, selecionado.horario, agora)} />
              </Group>
              <MensagemFeedback erro={erro} />
              {opcoesSelecionado?.acao === "corrigir" ? (
                <Text fw={700}>Corrigir o relato para:</Text>
              ) : null}
              {opcoesSelecionado?.situacoes.map((situacao) => {
                const tomou = situacao === "tomou_conforme_informacao";
                return (
                  <Button
                    key={situacao}
                    // `cuidados` (6,48:1 com texto branco), nunca `teal` (2,55:1).
                    color={tomou ? "cuidados" : undefined}
                    variant={tomou ? "filled" : "default"}
                    leftSection={
                      tomou ? <SvgIcone tamanho={20}>{ICONES_SITUACAO_DOSE.check}</SvgIcone> : undefined
                    }
                    onClick={() => void confirmarRelato(situacao)}
                    loading={enviando === situacao}
                    disabled={registrando}
                  >
                    {rotuloOpcaoRelato(situacao)}
                  </Button>
                );
              })}
              <Button
                variant="subtle"
                onClick={() => setSelecionado(null)}
                disabled={registrando}
              >
                Cancelar
              </Button>
            </Stack>
          ) : null}
        </Drawer>
      </Stack>
    </TelaCuidados>
  );
}

/**
 * "Próximo cuidado" (protótipo 09 v1): o único destaque da tela, com horário de 40 px,
 * nome de 21 px e a chamada "Registrar relato". O cartão inteiro abre o painel.
 */
function DestaqueProximoCuidado({
  cartao,
  agora,
  onAbrir,
}: {
  cartao: CartaoDose;
  agora: Date;
  onAbrir: () => void;
}) {
  const selo = seloSituacaoDose(cartao.situacao, cartao.horario, agora);
  return (
    <CartaoSecao
      {...propsCartaoBotao(onAbrir)}
      aria-label={`Próximo cuidado: ${cartao.nome} às ${cartao.horario}, ${selo.rotulo}. Registrar relato`}
      padding="lg"
      style={{ cursor: "pointer", borderTop: `6px solid ${coresPef.cuidadosIcone}` }}
    >
      <Stack gap="sm">
        <Group gap={6} c={coresPef.cuidadosIcone} fw={700} fz="sm">
          <SvgIcone tamanho={18}>{ICONES_SITUACAO_DOSE.relogio}</SvgIcone>
          Próximo cuidado
        </Group>
        <Group gap="md" align="center">
          <Text ff="heading" fw={800} fz={40} lh={1} c={coresPef.texto}>
            {cartao.horario}
          </Text>
          {/* Sem 9rem ao lado do horário (320 px, texto ampliado), o nome desce. */}
          <Stack gap={4} style={{ minWidth: 0, flex: "1 1 9rem" }}>
            <Text fw={700} fz={21} lh={1.25} style={{ overflowWrap: "anywhere" }}>
              {cartao.nome}
            </Text>
            <div>
              <SeloDose selo={selo} />
            </div>
          </Stack>
        </Group>
        <Box
          aria-hidden
          mih={52}
          fw={700}
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            borderRadius: "var(--mantine-radius-lg)",
            background: coresPef.cuidadosIcone,
            color: coresPef.superficie,
          }}
        >
          Registrar relato
        </Box>
      </Stack>
    </CartaoSecao>
  );
}

/** Dose da lista em duas linhas: horário, nome e selo; doses já passadas ficam discretas. */
function LinhaDose({
  cartao,
  agora,
  onAbrir,
}: {
  cartao: CartaoDose;
  agora: Date;
  onAbrir: () => void;
}) {
  const selo = seloSituacaoDose(cartao.situacao, cartao.horario, agora);
  const passou = horarioChegou(cartao.horario, agora);
  return (
    <CartaoSecao
      {...propsCartaoBotao(onAbrir)}
      aria-label={`${cartao.nome} às ${cartao.horario}, ${selo.rotulo}. Abrir opções de relato`}
      py="sm"
      style={{
        cursor: "pointer",
        minHeight: 76,
        ...(passou
          ? { background: coresPef.fundo, boxShadow: "none", border: `1px solid ${coresPef.borda}` }
          : {}),
      }}
    >
      <Group gap="md" wrap="nowrap" align="center">
        <Text ff="heading" fw={800} fz={24} lh={1} miw={68} c={coresPef.texto}>
          {cartao.horario}
        </Text>
        <Stack gap={4} style={{ minWidth: 0, flex: 1 }}>
          <Text fw={700} lh={1.3} style={{ overflowWrap: "anywhere" }}>
            {cartao.nome}
          </Text>
          <div>
            <SeloDose selo={selo} />
          </div>
        </Stack>
        <Seta />
      </Group>
    </CartaoSecao>
  );
}

function formatarQuando(iso: string) {
  const data = new Date(iso);
  if (Number.isNaN(data.getTime())) return iso;
  return data.toLocaleString("pt-BR", {
    dateStyle: "short",
    timeStyle: "short",
  });
}
