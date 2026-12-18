"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { rotaFamilia } from "@/lib/rotas-familia";
import {
  Anchor,
  Button,
  Card,
  Container,
  Group,
  SegmentedControl,
  Stack,
  Text,
  TextInput,
  Title,
} from "@mantine/core";
import {
  baixarBytesBase64,
  obterMe,
  obterPessoa,
  obterRelatorioPdf,
  obterResumoCuidados,
  obterResumoDesenvolvimento,
  type ResumoCuidados,
  type ResumoDesenvolvimento,
} from "@/lib/api";
import {
  EstadoCarregando,
  EstadoVazio,
  MensagemFeedback,
} from "@/componentes/feedback";
import {
  CabecalhoArea,
  CartaoSecao,
  IconeArea,
  LinhaItem,
  PeriodoEmDestaque,
  VISUAL_AREA,
  type AreaVisual,
} from "@/componentes/familia-viva";
import {
  IconeCategoriaDesenvolvimento,
  IconeConsulta,
  IconeEstrela,
  IconeExame,
  IconeMedicamento,
} from "@/componentes/icones-experiencia";
import { tituloConsulta, tituloExame } from "@/lib/categorias-compromissos";
import { ROTULOS_CATEGORIA_DESENVOLVIMENTO, tituloDaPessoa } from "@/lib/rotulos-experiencia";
import { coresPef } from "@/tema/mantine";
import { plural } from "@/lib/plural";

function CartaoMetrica({
  area,
  rotulo,
  valor,
}: {
  area: AreaVisual;
  rotulo: string;
  valor: number;
}) {
  return (
    <Card
      padding="sm"
      style={{ flex: "1 1 9rem", minWidth: "8.5rem", background: VISUAL_AREA[area].fundo }}
    >
      <Stack gap={2}>
        <Text size="xs" c={coresPef.textoSecundario}>
          {rotulo}
        </Text>
        <Text ff="heading" fw={800} fz={24} lh={1.2} c={VISUAL_AREA[area].corTexto}>
          {valor}
        </Text>
      </Stack>
    </Card>
  );
}

/** Link de origem no Resumo, com alvo de toque de 44 px. */
function LinkOrigem({ href, children }: { href: string; children: string }) {
  return (
    <Anchor
      component={Link}
      href={href}
      size="sm"
      mih={44}
      style={{ display: "inline-flex", alignItems: "center" }}
    >
      {children}
    </Anchor>
  );
}

/** Cabeçalho do bloco de área no Resumo: ícone e nome da área, link para a origem. */
function CabecalhoSecao({
  area,
  href,
  rotuloLink,
}: {
  area: AreaVisual;
  href: string;
  rotuloLink: string;
}) {
  return (
    <Group justify="space-between" align="center" wrap="wrap" gap="sm">
      <Group gap="sm" wrap="nowrap">
        <IconeArea area={area} />
        <Title order={2}>{VISUAL_AREA[area].rotulo}</Title>
      </Group>
      <LinkOrigem href={href}>{rotuloLink}</LinkOrigem>
    </Group>
  );
}

type PresetPeriodo = "7" | "30" | "personalizado";

function isoHoje() {
  const hoje = new Date();
  const y = hoje.getFullYear();
  const m = String(hoje.getMonth() + 1).padStart(2, "0");
  const d = String(hoje.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function isoDiasAtras(dias: number) {
  const data = new Date();
  data.setDate(data.getDate() - dias);
  const y = data.getFullYear();
  const m = String(data.getMonth() + 1).padStart(2, "0");
  const d = String(data.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function formatarQuando(iso: string) {
  const data = new Date(iso);
  if (Number.isNaN(data.getTime())) return iso;
  return data.toLocaleString("pt-BR", {
    dateStyle: "short",
    timeStyle: "short",
  });
}

function rotuloCategoria(categoria: string) {
  if (categoria === "nao_classificada") return "Não classificada";
  return ROTULOS_CATEGORIA_DESENVOLVIMENTO[categoria] ?? categoria.replaceAll("_", " ");
}

function rotuloResultado(resultado: string) {
  if (resultado === "concluiu") return "Concluiu";
  if (resultado === "participou") return "Participou";
  return resultado;
}

function formatarDataCurta(iso: string | null | undefined) {
  if (!iso) return null;
  const data = new Date(iso);
  if (Number.isNaN(data.getTime())) return null;
  return data.toLocaleDateString("pt-BR");
}

export default function PaginaResumo() {
  const params = useParams<{ slug: string; pessoaId: string }>();
  const router = useRouter();
  const [nomePessoa, setNomePessoa] = useState("");
  const [preset, setPreset] = useState<PresetPeriodo>("7");
  const [de, setDe] = useState(isoDiasAtras(7));
  const [ate, setAte] = useState(isoHoje());
  const [podeCuidados, setPodeCuidados] = useState(false);
  const [podeDesenvolvimento, setPodeDesenvolvimento] = useState(false);
  const [podeExportar, setPodeExportar] = useState(false);
  const [resumoCuidados, setResumoCuidados] = useState<ResumoCuidados | null>(
    null,
  );
  const [resumoDev, setResumoDev] = useState<ResumoDesenvolvimento | null>(
    null,
  );
  const [erro, setErro] = useState<string | null>(null);
  const [erroExport, setErroExport] = useState<string | null>(null);
  const [acessoNegado, setAcessoNegado] = useState(false);
  const [carregando, setCarregando] = useState(true);
  const [autenticado, setAutenticado] = useState(false);
  const [preparandoPdf, setPreparandoPdf] = useState(false);
  const [pdfPronto, setPdfPronto] = useState<{
    base64: string;
    mimeTipo: string;
    aviso: string;
    paginas?: number;
  } | null>(null);
  const pedidoRef = useRef(0);

  const aplicarPreset = useCallback((valor: PresetPeriodo) => {
    setPreset(valor);
    setPdfPronto(null);
    if (valor === "7") {
      setDe(isoDiasAtras(7));
      setAte(isoHoje());
    } else if (valor === "30") {
      setDe(isoDiasAtras(30));
      setAte(isoHoje());
    }
  }, []);

  const carregar = useCallback(async () => {
    const pedido = ++pedidoRef.current;
    setCarregando(true);
    setErro(null);
    setErroExport(null);
    setAcessoNegado(false);
    setPdfPronto(null);
    setResumoCuidados(null);
    setResumoDev(null);
    try {
      const me = await obterMe();
      if (pedido !== pedidoRef.current) return;
      if (!me) {
        setAutenticado(false);
        setErro("Entre na página inicial para ver o resumo.");
        return;
      }
      setAutenticado(true);
      const perfil = (await obterPessoa(
        me.pessoa.familiaId,
        params.pessoaId,
      )) as {
        nome: string;
        podeExportar?: boolean;
        areas?: { id: string; disponivel: boolean }[];
      };
      if (pedido !== pedidoRef.current) return;
      setNomePessoa(perfil.nome);
      setPodeExportar(perfil.podeExportar === true);
      const areaCuidados = perfil.areas?.find((a) => a.id === "cuidados");
      const areaDev = perfil.areas?.find((a) => a.id === "desenvolvimento");
      const temCuidados = areaCuidados?.disponivel === true;
      const temDev = areaDev?.disponivel === true;
      setPodeCuidados(temCuidados);
      setPodeDesenvolvimento(temDev);

      if (!temCuidados && !temDev) {
        setAcessoNegado(true);
        setErro("Acesso negado ao resumo desta pessoa.");
        return;
      }

      const [cuidados, desenvolvimento] = await Promise.all([
        temCuidados
          ? obterResumoCuidados(params.pessoaId, { de, ate })
          : Promise.resolve(null),
        temDev
          ? obterResumoDesenvolvimento(params.pessoaId, { de, ate })
          : Promise.resolve(null),
      ]);
      if (pedido !== pedidoRef.current) return;
      setResumoCuidados(cuidados);
      setResumoDev(desenvolvimento);
    } catch (e) {
      if (pedido !== pedidoRef.current) return;
      const mensagem =
        e instanceof Error ? e.message : "Não foi possível carregar";
      setAcessoNegado(
        mensagem === "Acesso negado ao resumo." ||
          mensagem === "Acesso negado ao resumo desta pessoa." ||
          mensagem === "Acesso negado a esta pessoa.",
      );
      setErro(mensagem);
      setResumoCuidados(null);
      setResumoDev(null);
    } finally {
      if (pedido === pedidoRef.current) setCarregando(false);
    }
  }, [params.pessoaId, de, ate]);

  useEffect(() => {
    void carregar();
  }, [carregar]);

  const prepararPdf = useCallback(async () => {
    setPreparandoPdf(true);
    setErroExport(null);
    setPdfPronto(null);
    try {
      const relatorio = await obterRelatorioPdf(params.pessoaId, { de, ate });
      setPdfPronto({
        base64: relatorio.pdfBase64,
        mimeTipo: relatorio.mimeTipo,
        aviso: relatorio.previa.avisoPrivacidade,
        paginas: relatorio.paginas,
      });
      if (relatorio.previa.podeExportar === false) {
        setPodeExportar(false);
      }
    } catch (e) {
      const mensagem =
        e instanceof Error ? e.message : "Não foi possível preparar o PDF";
      setErroExport(mensagem);
      if (mensagem.toLowerCase().includes("permissão")) {
        setPodeExportar(false);
      }
    } finally {
      setPreparandoPdf(false);
    }
  }, [params.pessoaId, de, ate]);

  const baixarPdf = useCallback(() => {
    if (!pdfPronto) return;
    baixarBytesBase64(
      pdfPronto.base64,
      pdfPronto.mimeTipo,
      `resumo-${nomePessoa || params.pessoaId}-${de}-${ate}.pdf`,
    );
  }, [pdfPronto, nomePessoa, params.pessoaId, de, ate]);

  const slug = String(params.slug ?? "");
  const hrefConsultas = rotaFamilia(
    slug,
    `/pessoas/${params.pessoaId}/cuidados/consultas`,
  );
  const hrefCuidados = rotaFamilia(
    slug,
    `/pessoas/${params.pessoaId}/cuidados`,
  );
  const hrefDesenvolvimento = rotaFamilia(
    slug,
    `/pessoas/${params.pessoaId}/desenvolvimento`,
  );

  const cuidadosVazio =
    resumoCuidados != null &&
    resumoCuidados.doses.previstos === 0 &&
    resumoCuidados.consultas.length === 0 &&
    resumoCuidados.exames.length === 0 &&
    (resumoCuidados.observacoes?.length ?? 0) === 0 &&
    (resumoCuidados.mudancasProgramacao?.length ?? 0) === 0;
  const desenvolvimentoVazio =
    resumoDev != null &&
    resumoDev.experiencias.length === 0 &&
    (resumoDev.jogos?.length ?? 0) === 0;
  const tudoVazio =
    (podeCuidados ? cuidadosVazio || resumoCuidados == null : true) &&
    (podeDesenvolvimento ? desenvolvimentoVazio || resumoDev == null : true) &&
    (podeCuidados || podeDesenvolvimento);

  const podeVer =
    autenticado && !carregando && !acessoNegado && erro == null;

  return (
    <Container component="main" size="sm" px={0}>
      <Stack gap="lg">
        <CabecalhoArea
          area="resumo"
          titulo={tituloDaPessoa("Resumo", nomePessoa)}
          subtitulo="Visão do período — relatos da família, sem diagnóstico."
        />

        {carregando && !autenticado ? <EstadoCarregando rotulo="Carregando resumo…" /> : null}
        <MensagemFeedback erro={erro ?? erroExport} />

        {!autenticado && !carregando ? (
          <Button variant="light" onClick={() => router.push(rotaFamilia(String(params.slug ?? ""), "/entrar"))}>
            Ir para entrar
          </Button>
        ) : null}

        {autenticado && !acessoNegado ? (
          <Stack gap="md">
            <CartaoSecao>
              <Stack gap="sm">
                <Stack gap={0}>
                  <Text size="sm" fw={600} c={coresPef.textoSecundario}>
                    Período
                  </Text>
                  <PeriodoEmDestaque de={de} ate={ate} />
                </Stack>
                <SegmentedControl
                  fullWidth
                  size="xs"
                  value={preset}
                  onChange={(v) => aplicarPreset(v as PresetPeriodo)}
                  data={[
                    { label: "Últimos 7 dias", value: "7" },
                    { label: "Últimos 30 dias", value: "30" },
                    { label: "Personalizado", value: "personalizado" },
                  ]}
                />

                {preset === "personalizado" ? (
                  <Group grow align="flex-end">
                    <TextInput
                      type="date"
                      label="De"
                      value={de}
                      onChange={(e) => {
                        setPreset("personalizado");
                        setPdfPronto(null);
                        setDe(e.currentTarget.value);
                      }}
                    />
                    <TextInput
                      type="date"
                      label="Até"
                      value={ate}
                      onChange={(e) => {
                        setPreset("personalizado");
                        setPdfPronto(null);
                        setAte(e.currentTarget.value);
                      }}
                    />
                  </Group>
                ) : null}
              </Stack>
            </CartaoSecao>

            {/* 11c: o carregamento fica abaixo do período, onde entram os dados; acima, o cartão pulava (CLS 0,14). */}
            {carregando ? <EstadoCarregando rotulo="Carregando resumo…" /> : null}

            {podeVer ? (
              <Stack gap="xl">
                {tudoVazio ? (
                  <EstadoVazio
                    area="resumo"
                    titulo="Sem dados neste período"
                    descricao="Quando houver relatos autorizados, o resumo aparece aqui. Isso não indica falta de cuidado ou desenvolvimento."
                  />
                ) : null}

                {podeCuidados && resumoCuidados ? (
                  <Stack gap="md" component="section" aria-label="Cuidados">
                    <CabecalhoSecao
                      area="cuidados"
                      href={hrefCuidados}
                      rotuloLink="Ver origem em Cuidados"
                    />
                    {cuidadosVazio ? (
                      <Text size="sm" c="dimmed">
                        Nenhum registro de Cuidados neste período.
                      </Text>
                    ) : null}
                    <Group gap="sm" align="stretch">
                      <CartaoMetrica
                        area="cuidados"
                        rotulo="Previstas"
                        valor={resumoCuidados.doses.previstos}
                      />
                      <CartaoMetrica
                        area="cuidados"
                        rotulo="Tomadas"
                        valor={resumoCuidados.doses.tomadasInformadas}
                      />
                      <CartaoMetrica
                        area="cuidados"
                        rotulo="Não tomadas"
                        valor={resumoCuidados.doses.naoTomadasInformadas}
                      />
                      <CartaoMetrica
                        area="cuidados"
                        rotulo="Sem confirmação"
                        valor={resumoCuidados.doses.semConfirmacao}
                      />
                    </Group>
                    <Text size="xs" c="dimmed">
                      {resumoCuidados.esclarecimento}
                    </Text>

                    <Stack gap="sm">
                      <Group justify="space-between" align="center" wrap="wrap">
                        <Text fw={700}>Consultas e exames</Text>
                        <LinkOrigem href={hrefConsultas}>Abrir Consultas e exames</LinkOrigem>
                      </Group>
                      {resumoCuidados.consultas.length === 0 ? (
                        <Text size="sm" c="dimmed">
                          Nenhuma consulta neste período.
                        </Text>
                      ) : (
                        resumoCuidados.consultas.map((c) => (
                          <LinhaItem
                            key={c.id}
                            icone={<IconeConsulta />}
                            titulo={c.titulo ?? tituloConsulta(c)}
                            detalhe={`${formatarQuando(c.dataHora)} · ${c.status}`}
                          />
                        ))
                      )}
                      {resumoCuidados.exames.length === 0 ? (
                        <Text size="sm" c="dimmed">
                          Nenhum exame neste período.
                        </Text>
                      ) : (
                        resumoCuidados.exames.map((e) => {
                          const dataConhecida = formatarDataCurta(e.data);
                          return (
                            <LinhaItem
                              key={e.id}
                              icone={<IconeExame />}
                              titulo={e.titulo ?? tituloExame(e)}
                              detalhe={`${
                                dataConhecida
                                  ? dataConhecida
                                  : `Registrado em ${formatarQuando(e.criadoEm)}`
                              }${e.temDocumento ? " · documento disponível no app" : ""}`}
                            />
                          );
                        })
                      )}
                    </Stack>

                    <Stack gap="sm">
                      <Text fw={700}>Observações de apoio</Text>
                      {(resumoCuidados.observacoes?.length ?? 0) === 0 ? (
                        <Text size="sm" c="dimmed">
                          Nenhuma neste período.
                        </Text>
                      ) : (
                        resumoCuidados.observacoes?.map((o) => (
                          <LinhaItem
                            key={o.id}
                            icone={<IconeArea area="cuidados" tamanho={36} />}
                            titulo={`${o.descricao}${o.observacao ? ` — ${o.observacao}` : ""}`}
                            detalhe={formatarQuando(o.concluidaEm)}
                          />
                        ))
                      )}
                    </Stack>

                    <Stack gap="sm">
                      <Text fw={700}>Mudanças de programação</Text>
                      {(resumoCuidados.mudancasProgramacao?.length ?? 0) === 0 ? (
                        <Text size="sm" c="dimmed">
                          Nenhuma neste período.
                        </Text>
                      ) : (
                        resumoCuidados.mudancasProgramacao?.map((p) => (
                          <LinhaItem
                            key={p.id}
                            icone={<IconeMedicamento />}
                            titulo={p.medicamento}
                            detalhe={`Horários ${p.horarios} · ${formatarQuando(p.criadoEm)}`}
                          />
                        ))
                      )}
                    </Stack>
                  </Stack>
                ) : null}

                {podeDesenvolvimento && resumoDev ? (
                  <Stack gap="md" component="section" aria-label="Desenvolvimento">
                    <CabecalhoSecao
                      area="desenvolvimento"
                      href={hrefDesenvolvimento}
                      rotuloLink="Ver origem em Desenvolvimento"
                    />
                    {desenvolvimentoVazio ? (
                      <Text size="sm" c="dimmed">
                        Nenhum registro de Desenvolvimento neste período.
                      </Text>
                    ) : null}

                    {resumoDev.jogos?.length ? (
                      <Stack gap="sm" component="section" aria-label="Jogos digitais">
                        <Stack gap={0}>
                          <Text fw={700}>Jogos digitais</Text>
                          <Text size="xs" c="dimmed">
                            Progresso até o fim do período
                          </Text>
                        </Stack>
                        {resumoDev.jogos.map((jogo) => (
                          <LinhaItem
                            key={jogo.id}
                            icone={<IconeArea area="desenvolvimento" tamanho={36} />}
                            titulo={jogo.nome}
                            detalhe={
                              <>
                                {jogo.concluidasAte}
                                {jogo.totalFases === null ? "" : ` de ${jogo.totalFases}`}{" "}
                                {jogo.totalFases === null && jogo.concluidasAte === 1
                                  ? "fase concluída"
                                  : "fases concluídas"}
                                {jogo.concluidasNoPeriodo ? (
                                  <>
                                    <br />
                                    {jogo.concluidasNoPeriodo}{" "}
                                    {jogo.concluidasNoPeriodo === 1
                                      ? "conclusão"
                                      : "conclusões"}{" "}
                                    no período
                                  </>
                                ) : jogo.experimentadoNoPeriodo ? (
                                  <>
                                    <br />
                                    Fase nova experimentada no período
                                  </>
                                ) : null}
                              </>
                            }
                          />
                        ))}
                      </Stack>
                    ) : null}

                    <Stack gap="sm">
                      <Text fw={700}>Experiências</Text>
                      {resumoDev.experiencias.length === 0 ? (
                        <Text size="sm" c="dimmed">
                          Nenhuma brincadeira registrada neste período.
                        </Text>
                      ) : (
                        resumoDev.experiencias.map((e) => (
                          <LinhaItem
                            key={e.id}
                            icone={<IconeCategoriaDesenvolvimento categoria={e.categoria} />}
                            titulo={`${rotuloResultado(e.resultado)}: ${e.nome}`}
                            detalhe={`${rotuloCategoria(e.categoria)} (+${plural(
                              e.estrelasConcedidas,
                              "estrela",
                              "estrelas",
                            )}) · ${formatarQuando(e.registradoEm)}`}
                          />
                        ))
                      )}
                    </Stack>

                    <Stack gap="sm">
                      <Text fw={700}>Categorias</Text>
                      {resumoDev.categoriasExploradas.length === 0 ? (
                        <Text size="sm" c="dimmed">
                          Ainda sem categorias neste período.
                        </Text>
                      ) : (
                        <Group gap="sm">
                          {resumoDev.categoriasExploradas.map((c) => (
                            <Card
                              key={c.categoria}
                              padding="sm"
                              style={{ background: VISUAL_AREA.desenvolvimento.fundo }}
                            >
                              <Group gap="xs" wrap="nowrap">
                                <IconeCategoriaDesenvolvimento categoria={c.categoria} />
                                <Stack gap={0}>
                                  <Text size="sm" fw={700}>
                                    {rotuloCategoria(c.categoria)}
                                  </Text>
                                  <Text size="xs" c={coresPef.textoSecundario}>
                                    {c.quantidade}
                                  </Text>
                                </Stack>
                              </Group>
                            </Card>
                          ))}
                        </Group>
                      )}
                    </Stack>

                    <Card
                      padding="md"
                      style={{ background: VISUAL_AREA.desenvolvimento.fundo }}
                    >
                      <Group gap="sm" wrap="nowrap" align="flex-start">
                        <IconeEstrela tamanho={32} />
                        <Stack gap={2}>
                          <Text fw={700}>Estrelas no período</Text>
                          <Text
                            ff="heading"
                            fw={800}
                            fz={28}
                            lh={1.1}
                            c={VISUAL_AREA.desenvolvimento.corTexto}
                          >
                            {resumoDev.estrelas.concedidasNoPeriodo}
                          </Text>
                          <Text size="xs" c={coresPef.textoSecundario}>
                            {resumoDev.estrelas.esclarecimento}
                          </Text>
                        </Stack>
                      </Group>
                    </Card>

                    <Stack gap="sm">
                      <Text fw={700}>Observações da família</Text>
                      {resumoDev.observacoes.length === 0 ? (
                        <Text size="sm" c="dimmed">
                          Nenhuma observação neste período.
                        </Text>
                      ) : (
                        resumoDev.observacoes.map((o) => (
                          <LinhaItem
                            key={o.experienciaId}
                            icone={<IconeArea area="desenvolvimento" tamanho={36} />}
                            titulo={o.nome}
                            detalhe={o.texto}
                          />
                        ))
                      )}
                    </Stack>
                  </Stack>
                ) : null}

                {podeExportar ? (
                  <CartaoSecao>
                    <Stack gap="sm">
                      <Title order={2}>Exportar</Title>
                      <Text size="xs" c="dimmed">
                        A tela acima é a mesma seleção do PDF. Anexos sensíveis não
                        entram na exportação.
                      </Text>
                      {!pdfPronto ? (
                        <Button
                          variant="light"
                          loading={preparandoPdf}
                          onClick={() => void prepararPdf()}
                        >
                          Preparar PDF
                        </Button>
                      ) : (
                        <Stack gap={6}>
                          <Text size="sm">
                            Prévia pronta
                            {pdfPronto.paginas
                              ? ` · ${plural(pdfPronto.paginas, "página", "páginas")}`
                              : ""}
                            . Confira o conteúdo acima e baixe o arquivo.
                          </Text>
                          <Text size="xs" c="dimmed">
                            {pdfPronto.aviso}
                          </Text>
                          <Group grow>
                            <Button variant="filled" onClick={baixarPdf}>
                              Baixar PDF
                            </Button>
                            <Button
                              variant="subtle"
                              loading={preparandoPdf}
                              onClick={() => void prepararPdf()}
                            >
                              Preparar de novo
                            </Button>
                          </Group>
                        </Stack>
                      )}
                    </Stack>
                  </CartaoSecao>
                ) : (
                  <Text size="xs" c="dimmed">
                    Sua conta pode consultar o resumo, mas não exportar o PDF
                    completo desta pessoa.
                  </Text>
                )}
              </Stack>
            ) : null}
          </Stack>
        ) : null}
      </Stack>
    </Container>
  );
}
