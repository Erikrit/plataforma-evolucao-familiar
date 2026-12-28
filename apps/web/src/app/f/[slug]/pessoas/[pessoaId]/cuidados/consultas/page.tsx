"use client";

import { FormEvent, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { rotaFamilia } from "@/lib/rotas-familia";
import {
  Box,
  Button,
  Checkbox,
  Drawer,
  FileButton,
  Group,
  Loader,
  Select,
  Stack,
  Text,
  TextInput,
  Title,
} from "@mantine/core";
import { useMediaQuery } from "@mantine/hooks";
import { useSessao } from "@/componentes/contexto-sessao";
import {
  EstadoCarregando,
  EstadoVazio,
  MensagemFeedback,
  mensagemErroAmigavel,
} from "@/componentes/feedback";
import { ErroValidacaoPopup } from "@/componentes/erro-validacao-popup";
import {
  IconeArquivo,
  IconeConsulta,
  IconeExame,
} from "@/componentes/icones-experiencia";
import {
  MENSAGEM_DOWNLOAD_CONCLUIDO,
  descreverArquivo,
  tipoArquivo,
} from "@/lib/arquivo-exame";
import {
  CabecalhoArea,
  CartaoSecao,
  LinhaItem,
  SeloStatus,
  TelaCuidados,
} from "@/componentes/familia-viva";
import {
  atualizarConsulta,
  baixarBytesBase64,
  criarAnexo,
  criarConsulta,
  criarExame,
  listarConsultas,
  listarExames,
  obterAnexoPrivado,
  obterMe,
  obterPessoa,
  type ConsultaLista,
  type ExameLista,
} from "@/lib/api";
import {
  OPCOES_CATEGORIA_CONSULTA,
  OPCOES_CATEGORIA_EXAME,
  tituloConsulta,
  tituloExame,
} from "@/lib/categorias-compromissos";
import {
  type ErroValidacaoCuidados,
  ehErroRedeOuServidor,
  resolverErroValidacaoCuidados,
} from "@/lib/erro-validacao-cuidados";
import {
  dividirCompromissos,
  passouDaData,
  seloExame,
  seloStatusConsulta,
  type ItemCompromisso,
} from "@/lib/compromissos-cuidados";
import {
  type DadosDaPessoa,
  dadosDaPessoa,
  receberDadosDaPessoa,
} from "@/lib/dados-por-pessoa";
import { levarAoCampo } from "@/lib/levar-ao-campo";
import { varsLeituraCuidados } from "@/tema/tokens";
import {
  podeOrganizarConsultasExames,
  podeVerAnexosCuidados,
} from "@/lib/rotulos-experiencia";

const HORAS_CHEIAS = Array.from({ length: 24 }, (_, i) => {
  const h = `${String(i).padStart(2, "0")}:00`;
  return { value: h, label: h };
});

/** Alinhado a apps/api/src/anexos/limites-anexo.ts */
const LIMITE_BYTES_ANEXO = 8 * 1024 * 1024;

type ItemLista = ItemCompromisso<ConsultaLista, ExameLista>;

export default function PaginaConsultasExames() {
  const params = useParams<{ slug: string; pessoaId: string }>();
  const router = useRouter();
  const { autorizacoes, usuario } = useSessao();
  const ehCelular = useMediaQuery("(max-width: 47.99em)", true);

  const [autenticado, setAutenticado] = useState(false);
  const [familiaId, setFamiliaId] = useState<string | null>(null);
  const [nomePessoa, setNomePessoa] = useState("");
  // 11e: as listas ficam presas à pessoa de quem vieram; ao trocar de pessoa
  // somem na hora, mesmo que a carga da nova falhe (sem listas = não carregadas).
  const [listasDaPessoa, setListasDaPessoa] = useState<
    DadosDaPessoa<{ consultas: ConsultaLista[]; exames: ExameLista[] }>
  >(null);
  const pessoaNaTela = useRef(params.pessoaId);
  const [erro, setErro] = useState<string | null>(null);
  const [erroValidacao, setErroValidacao] =
    useState<ErroValidacaoCuidados | null>(null);
  const [sucesso, setSucesso] = useState<string | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [enviandoForm, setEnviandoForm] = useState(false);
  const [acaoGestao, setAcaoGestao] = useState(false);

  const [selecionado, setSelecionado] = useState<ItemLista | null>(null);
  const [confirmacaoStatus, setConfirmacaoStatus] = useState<
    "realizada" | "cancelada" | null
  >(null);
  // CUI-V2-ACE-07: um download por vez; o retorno fica junto do botão do exame.
  const [download, setDownload] = useState<{
    exameId: string;
    fase: "baixando" | "ok" | "erro";
    texto?: string;
  } | null>(null);
  const baixandoAnexo = download?.fase === "baixando";

  const [mostrarAgenda, setMostrarAgenda] = useState(false);
  const [consultaCategoria, setConsultaCategoria] = useState<string | null>(
    null,
  );
  const [consultaDesc, setConsultaDesc] = useState("");
  const [consultaData, setConsultaData] = useState("");
  const [modoHorario, setModoHorario] = useState<"cheia" | "exato">("cheia");
  const [horaCheia, setHoraCheia] = useState("09:00");
  const [horaExata, setHoraExata] = useState("09:00");

  const [mostrarExame, setMostrarExame] = useState(false);
  const [exameCategoria, setExameCategoria] = useState<string | null>(null);
  const [exameDesc, setExameDesc] = useState("");
  const [exameData, setExameData] = useState("");
  const [exameArquivo, setExameArquivo] = useState<File | null>(null);
  const [anexoPendenteId, setAnexoPendenteId] = useState<string | null>(null);
  const [erroCampoAnexo, setErroCampoAnexo] = useState<string | null>(null);
  const [etapaEnvio, setEtapaEnvio] = useState<
    null | "anexo" | "exame"
  >(null);

  const podeOrganizar = podeOrganizarConsultasExames(
    params.pessoaId,
    autorizacoes,
  );
  const podeAnexos = podeVerAnexosCuidados(
    params.pessoaId,
    usuario?.pessoa.id,
    autorizacoes,
  );

  const carregar = useCallback(async (pessoaId: string) => {
    const [c, e] = await Promise.all([
      listarConsultas(pessoaId),
      listarExames(pessoaId),
    ]);
    setListasDaPessoa((atual) =>
      receberDadosDaPessoa(atual, pessoaNaTela.current, pessoaId, {
        consultas: c,
        exames: e,
      }),
    );
  }, []);

  // 11e: ao trocar de pessoa, o estado da anterior (detalhe aberto, download,
  // anexo pendente, aviso, nome) volta ao inicial ainda na renderização, antes
  // de qualquer quadro na tela.
  const [pessoaDoEstado, setPessoaDoEstado] = useState(params.pessoaId);
  if (pessoaDoEstado !== params.pessoaId) {
    setPessoaDoEstado(params.pessoaId);
    setSelecionado(null);
    setConfirmacaoStatus(null);
    setDownload(null);
    setAnexoPendenteId(null);
    setErroCampoAnexo(null);
    setSucesso(null);
    setErro(null);
    setNomePessoa("");
    setCarregando(true);
  }

  useEffect(() => {
    pessoaNaTela.current = params.pessoaId;
    // 11e: resposta atrasada da pessoa anterior não chega à tela.
    let ativa = true;
    void (async () => {
      setCarregando(true);
      setErro(null);
      try {
        const me = await obterMe();
        if (!ativa) return;
        if (!me) {
          setAutenticado(false);
          setErro("Entre na página inicial para ver consultas e exames.");
          return;
        }
        setAutenticado(true);
        setFamiliaId(me.pessoa.familiaId);
        const perfil = (await obterPessoa(
          me.pessoa.familiaId,
          params.pessoaId,
        )) as { nome: string };
        if (!ativa) return;
        setNomePessoa(perfil.nome);
        await carregar(params.pessoaId);
      } catch (e) {
        if (!ativa) return;
        setErro(
          e instanceof Error
            ? e.message
            : "Não foi possível carregar consultas e exames.",
        );
      } finally {
        if (ativa) setCarregando(false);
      }
    })();
    return () => {
      ativa = false;
    };
  }, [params.pessoaId, carregar]);

  // C1/C2: o relógio de um minuto move a consulta para "Anteriores" e acende o
  // "Passou da data" sem recarregar, como na Rotina.
  const [agora, setAgora] = useState(() => new Date());
  useEffect(() => {
    const relogio = window.setInterval(() => setAgora(new Date()), 60_000);
    return () => window.clearInterval(relogio);
  }, []);
  const listasAtuais = dadosDaPessoa(listasDaPessoa, params.pessoaId);
  // 11c: sem listas carregadas (falha), não mostrar "Nenhum compromisso listado".
  const listaCarregada = listasAtuais !== null;
  const consultas = useMemo(() => listasAtuais?.consultas ?? [], [listasAtuais]);
  const exames = useMemo(() => listasAtuais?.exames ?? [], [listasAtuais]);
  // C2: Próximas (crescente) e Anteriores e exames (decrescente).
  const { proximas, anteriores } = useMemo(
    () => dividirCompromissos(consultas, exames, agora),
    [consultas, exames, agora],
  );

  // R3/C3: o formulário aberto recebe rolagem e foco no primeiro campo.
  useEffect(() => {
    if (mostrarAgenda) levarAoCampo("cuidado-consulta-categoria");
  }, [mostrarAgenda]);
  useEffect(() => {
    if (mostrarExame) levarAoCampo("cuidado-exame-categoria");
  }, [mostrarExame]);

  function montarDataHoraConsulta(): Date {
    if (!consultaData) throw new Error("Informe a data da consulta.");
    const hora = modoHorario === "cheia" ? horaCheia : normalizarHora(horaExata);
    if (!/^\d{2}:\d{2}$/.test(hora)) {
      throw new Error("Informe um horário válido.");
    }
    const [hh, mm] = hora.split(":").map(Number);
    const [ano, mes, dia] = consultaData.split("-").map(Number);
    const dataHora = new Date(ano, mes - 1, dia, hh, mm, 0, 0);
    if (Number.isNaN(dataHora.getTime())) {
      throw new Error("Informe data e horário válidos.");
    }
    return dataHora;
  }

  async function aoCriarConsulta(evento: FormEvent) {
    evento.preventDefault();
    if (!podeOrganizar || enviandoForm) return;
    setErro(null);
    setErroValidacao(null);
    setSucesso(null);
    if (!consultaCategoria) {
      setErroValidacao(
        resolverErroValidacaoCuidados("Selecione a categoria da consulta."),
      );
      return;
    }
    setEnviandoForm(true);
    try {
      const dataHora = montarDataHoraConsulta();
      await criarConsulta(params.pessoaId, {
        categoria: consultaCategoria,
        especialidadeOuDescricao: consultaDesc.trim(),
        dataHora: dataHora.toISOString(),
      });
      setConsultaCategoria(null);
      setConsultaDesc("");
      setConsultaData("");
      setModoHorario("cheia");
      setHoraCheia("09:00");
      setHoraExata("09:00");
      setMostrarAgenda(false);
      await carregar(params.pessoaId);
      setSucesso("Consulta agendada.");
    } catch (e) {
      if (ehErroRedeOuServidor(e)) {
        setErro(mensagemErroAmigavel(e, "Não foi possível agendar a consulta."));
      } else {
        setErroValidacao(
          resolverErroValidacaoCuidados(
            e instanceof Error
              ? e.message
              : "Não foi possível agendar a consulta.",
          ),
        );
      }
    } finally {
      setEnviandoForm(false);
    }
  }

  function selecionarArquivoExame(arquivo: File | null) {
    setErroCampoAnexo(null);
    setAnexoPendenteId(null);
    if (!arquivo) {
      setExameArquivo(null);
      return;
    }
    if (arquivo.size > LIMITE_BYTES_ANEXO) {
      setExameArquivo(null);
      setErroCampoAnexo(
        `Escolha um arquivo de até ${Math.floor(LIMITE_BYTES_ANEXO / (1024 * 1024))} MB.`,
      );
      return;
    }
    if (arquivo.size <= 0) {
      setExameArquivo(null);
      setErroCampoAnexo("Arquivo vazio não pode ser anexado.");
      return;
    }
    setExameArquivo(arquivo);
  }

  async function aoCriarExame(evento: FormEvent) {
    evento.preventDefault();
    if (!podeOrganizar || enviandoForm) return;
    setErro(null);
    setErroValidacao(null);
    setSucesso(null);
    setErroCampoAnexo(null);
    setEtapaEnvio(null);
    if (!exameCategoria) {
      setErroValidacao(
        resolverErroValidacaoCuidados("Selecione a categoria do exame."),
      );
      return;
    }
    setEnviandoForm(true);
    try {
      let anexoId = anexoPendenteId;
      if (exameArquivo && !anexoId) {
        if (!podeAnexos || !familiaId) {
          throw new Error("Sem autorização para anexar documento.");
        }
        setEtapaEnvio("anexo");
        const base64 = await lerArquivoBase64(exameArquivo);
        const anexo = await criarAnexo(familiaId, {
          pessoaId: params.pessoaId,
          nomeArquivo: exameArquivo.name,
          mimeTipo: exameArquivo.type || "application/octet-stream",
          conteudoBase64: base64,
        });
        anexoId = anexo.id;
        setAnexoPendenteId(anexo.id);
      }
      setEtapaEnvio("exame");
      await criarExame(params.pessoaId, {
        categoria: exameCategoria,
        descricao: exameDesc.trim(),
        data: exameData ? new Date(`${exameData}T12:00:00`).toISOString() : null,
        anexoId,
      });
      setExameCategoria(null);
      setExameDesc("");
      setExameData("");
      setExameArquivo(null);
      setAnexoPendenteId(null);
      setErroCampoAnexo(null);
      setMostrarExame(false);
      await carregar(params.pessoaId);
      setSucesso("Exame registrado.");
    } catch (e) {
      const mensagem =
        e instanceof Error ? e.message : "Não foi possível registrar o exame.";
      if (exameArquivo || anexoPendenteId) {
        if (ehErroRedeOuServidor(e)) {
          setErro(mensagemErroAmigavel(e, mensagem));
        } else {
          setErroCampoAnexo(mensagem);
        }
      } else if (ehErroRedeOuServidor(e)) {
        setErro(mensagemErroAmigavel(e, mensagem));
      } else {
        setErroValidacao(resolverErroValidacaoCuidados(mensagem));
      }
    } finally {
      setEtapaEnvio(null);
      setEnviandoForm(false);
    }
  }

  async function confirmarStatus() {
    if (
      !selecionado ||
      selecionado.kind !== "consulta" ||
      !confirmacaoStatus ||
      !podeOrganizar ||
      acaoGestao
    ) {
      return;
    }
    setAcaoGestao(true);
    setErro(null);
    setSucesso(null);
    const status = confirmacaoStatus;
    try {
      await atualizarConsulta(selecionado.consulta.id, { status });
      setConfirmacaoStatus(null);
      setSelecionado(null);
      await carregar(params.pessoaId);
      setSucesso(
        status === "realizada"
          ? "Consulta marcada como realizada."
          : "Consulta cancelada.",
      );
    } catch (e) {
      setErro(
        e instanceof Error
          ? e.message
          : "Não foi possível atualizar a consulta.",
      );
    } finally {
      setAcaoGestao(false);
    }
  }

  const podeVer = autenticado && !carregando && listaCarregada && !erro?.startsWith("Acesso");
  const vazio = proximas.length === 0 && anteriores.length === 0;
  function abrirItem(item: ItemLista, confirmar: "realizada" | null = null) {
    setConfirmacaoStatus(confirmar);
    setSelecionado(item);
  }

  // E3-EX-01/04: conteúdo só pela rota privada; sucesso só depois do arquivo pronto.
  async function baixarArquivoExame(exame: ExameLista) {
    const anexoId = exame.anexoId;
    if (!anexoId || baixandoAnexo) return;
    setDownload({ exameId: exame.id, fase: "baixando" });
    try {
      const anexo = await obterAnexoPrivado(anexoId);
      const conteudo = (anexo.conteudoBase64 ?? "").trim();
      if (!conteudo) throw new Error("Arquivo indisponível.");
      baixarBytesBase64(conteudo, anexo.mimeTipo, anexo.nomeArquivo);
      setDownload({ exameId: exame.id, fase: "ok", texto: MENSAGEM_DOWNLOAD_CONCLUIDO });
    } catch (e) {
      setDownload({
        exameId: exame.id,
        fase: "erro",
        texto: mensagemErroAmigavel(e, "Não foi possível baixar o arquivo."),
      });
    }
  }

  // CUI-V2-ACE-06: indicador (nome, tipo, tamanho) e Baixar, na lista e no detalhe.
  function arquivoDoExame(exame: ExameLista, onde: "lista" | "detalhe") {
    if (!exame.anexoId || !podeAnexos) return null;
    const meta = exame.anexo;
    // Com permissão e sem metadados, o anexo foi revogado: nada a baixar (E3-EX-04).
    if (!meta) {
      return (
        <Text size="sm" c="dimmed">
          Arquivo indisponível
        </Text>
      );
    }
    const deste = download?.exameId === exame.id ? download : null;
    const idDescricao = `arquivo-${onde}-${exame.id}`;
    return (
      <Stack gap={6}>
        <Group gap="xs" wrap="nowrap" align="center">
          <IconeArquivo tipo={tipoArquivo(meta.mimeTipo)} />
          <Text
            id={idDescricao}
            size="sm"
            style={{ minWidth: 0, overflowWrap: "anywhere" }}
          >
            {descreverArquivo(meta)}
          </Text>
        </Group>
        <Button
          variant="light"
          style={{ minHeight: 44 }}
          disabled={baixandoAnexo}
          aria-describedby={idDescricao}
          onClick={(e) => {
            e.stopPropagation();
            void baixarArquivoExame(exame);
          }}
        >
          {deste?.fase === "baixando"
            ? "Baixando…"
            : deste?.fase === "erro"
              ? "Tentar novamente"
              : "Baixar"}
        </Button>
        <Text size="sm" role="status" aria-live="polite">
          {deste?.fase === "ok" ? deste.texto : null}
        </Text>
        {deste?.fase === "erro" ? (
          <Text size="sm" c="red.9" role="alert">
            {deste.texto}
          </Text>
        ) : null}
      </Stack>
    );
  }
  const acoesNovoItem = (
    <Group grow preventGrowOverflow={false}>
      <Button
        variant="light"
        onClick={() => {
          setMostrarExame(false);
          setMostrarAgenda(true);
        }}
      >
        Agendar consulta
      </Button>
      <Button
        variant="default"
        onClick={() => {
          setMostrarAgenda(false);
          setMostrarExame(true);
        }}
      >
        Registrar exame
      </Button>
    </Group>
  );
  const formularioAberto = mostrarAgenda || mostrarExame;

  function cartaoItem(item: ItemLista) {
    if (item.kind === "consulta") {
      const selo = seloStatusConsulta(item.consulta, agora);
      // C1: a ação abre a confirmação que já existe (CUI-F05); nada muda sozinho.
      const confirmar = podeOrganizar && passouDaData(item.consulta, agora);
      return (
        <Box component="li" key={`c-${item.consulta.id}`}>
          <LinhaItem
            icone={<IconeConsulta />}
            titulo={tituloConsulta(item.consulta)}
            detalhe={`Consulta · ${formatarQuando(item.consulta.dataHora)}`}
            selo={<SeloStatus tom={selo.tom}>{selo.rotulo}</SeloStatus>}
            acao={confirmar ? "Marcar como realizada" : "Ver detalhes"}
            onAbrir={() => abrirItem(item, confirmar ? "realizada" : null)}
          />
        </Box>
      );
    }
    const selo = seloExame(item.exame, podeAnexos);
    return (
      <Box component="li" key={`e-${item.exame.id}`}>
        <LinhaItem
          icone={<IconeExame />}
          titulo={tituloExame(item.exame)}
          detalhe={`Exame · ${item.exame.data ? formatarData(item.exame.data) : "sem data"}`}
          selo={<SeloStatus tom={selo.tom}>{selo.rotulo}</SeloStatus>}
          acao="Ver detalhes"
          onAbrir={() => abrirItem(item)}
          rodape={arquivoDoExame(item.exame, "lista")}
        />
      </Box>
    );
  }

  const estiloLista = { listStyle: "none", margin: 0, padding: 0 } as const;

  return (
    <TelaCuidados>
      <Stack gap="lg">
        <CabecalhoArea
          area="cuidados"
          titulo="Consultas e exames"
          subtitulo={nomePessoa || undefined}
        />

        {carregando ? (
          <EstadoCarregando rotulo="Carregando consultas e exames…" />
        ) : null}
        <MensagemFeedback erro={erro} sucesso={sucesso} />
        <ErroValidacaoPopup
          erro={erroValidacao}
          onFechar={() => setErroValidacao(null)}
        />

        {!autenticado && !carregando ? (
          <Button variant="light" onClick={() => router.push(rotaFamilia(String(params.slug ?? ""), "/entrar"))}>
            Ir para entrar
          </Button>
        ) : null}

        {podeVer ? (
          <>
            {podeOrganizar ? (
              <Stack gap="sm">
                {!formularioAberto ? acoesNovoItem : null}

                {mostrarAgenda ? (
                  <CartaoSecao component="section">
                    <form onSubmit={aoCriarConsulta}>
                      <Stack gap="sm">
                        <Title order={2}>Agendar consulta</Title>
                        <Select
                          id="cuidado-consulta-categoria"
                          label="Categoria"
                          placeholder="Selecione"
                          data={OPCOES_CATEGORIA_CONSULTA}
                          value={consultaCategoria}
                          onChange={setConsultaCategoria}
                          clearable
                          required
                          error={
                            erroValidacao?.campo === "cuidado-consulta-categoria"
                              ? erroValidacao.texto
                              : undefined
                          }
                        />
                        <TextInput
                          label="Descrição complementar (opcional)"
                          value={consultaDesc}
                          onChange={(e) => setConsultaDesc(e.currentTarget.value)}
                        />
                        <TextInput
                          id="cuidado-consulta-data"
                          label="Data"
                          type="date"
                          value={consultaData}
                          onChange={(e) => setConsultaData(e.currentTarget.value)}
                          required
                          error={
                            erroValidacao?.campo === "cuidado-consulta-data"
                              ? erroValidacao.texto
                              : undefined
                          }
                        />
                        {modoHorario === "cheia" ? (
                          <Select
                            id="cuidado-consulta-hora"
                            label="Horário"
                            data={HORAS_CHEIAS}
                            value={horaCheia}
                            onChange={(v) => setHoraCheia(v ?? "09:00")}
                            allowDeselect={false}
                            required
                            error={
                              erroValidacao?.campo === "cuidado-consulta-hora"
                                ? erroValidacao.texto
                                : undefined
                            }
                          />
                        ) : (
                          <TextInput
                            id="cuidado-consulta-hora"
                            label="Horário exato"
                            type="time"
                            value={horaExata}
                            onChange={(e) =>
                              setHoraExata(e.currentTarget.value)
                            }
                            required
                            error={
                              erroValidacao?.campo === "cuidado-consulta-hora"
                                ? erroValidacao.texto
                                : undefined
                            }
                          />
                        )}
                        <Checkbox
                          checked={modoHorario === "exato"}
                          onChange={(e) => {
                            const exato = e.currentTarget.checked;
                            setModoHorario(exato ? "exato" : "cheia");
                            if (exato) setHoraExata(horaCheia);
                            else {
                              const [h] = horaExata.split(":");
                              setHoraCheia(`${h.padStart(2, "0")}:00`);
                            }
                          }}
                          label="Horário com minutos (ex.: 14:35)"
                        />
                        <Button type="submit" loading={enviandoForm}>
                          Agendar
                        </Button>
                        <Button
                          type="button"
                          variant="subtle"
                          onClick={() => setMostrarAgenda(false)}
                          disabled={enviandoForm}
                        >
                          Cancelar
                        </Button>
                      </Stack>
                    </form>
                  </CartaoSecao>
                ) : null}

                {mostrarExame ? (
                  <CartaoSecao component="section">
                    <form onSubmit={aoCriarExame}>
                      <Stack gap="sm">
                        <Title order={2}>Registrar exame</Title>
                        <Select
                          id="cuidado-exame-categoria"
                          label="Categoria"
                          placeholder="Selecione"
                          data={OPCOES_CATEGORIA_EXAME}
                          value={exameCategoria}
                          onChange={setExameCategoria}
                          clearable
                          required
                          error={
                            erroValidacao?.campo === "cuidado-exame-categoria"
                              ? erroValidacao.texto
                              : undefined
                          }
                        />
                        <TextInput
                          label="Descrição complementar (opcional)"
                          value={exameDesc}
                          onChange={(e) => setExameDesc(e.currentTarget.value)}
                        />
                        <TextInput
                          label="Data (opcional)"
                          type="date"
                          value={exameData}
                          onChange={(e) => setExameData(e.currentTarget.value)}
                        />
                        {podeAnexos ? (
                          <Stack gap="xs">
                            <Text size="sm" fw={500}>
                              Documento (opcional)
                            </Text>
                            {!exameArquivo && !anexoPendenteId ? (
                              <FileButton
                                onChange={selecionarArquivoExame}
                                accept="image/*,.pdf,application/pdf"
                              >
                                {(props) => (
                                  <Button
                                    {...props}
                                    variant="default"
                                    size="md"
                                    style={{ minHeight: 44 }}
                                  >
                                    Anexar arquivo
                                  </Button>
                                )}
                              </FileButton>
                            ) : (
                              <Stack gap={6}>
                                <Text size="sm">
                                  {exameArquivo
                                    ? descreverArquivo({
                                        nomeArquivo: exameArquivo.name,
                                        mimeTipo: exameArquivo.type,
                                        tamanhoBytes: exameArquivo.size,
                                      })
                                    : "Documento já enviado — será reutilizado nesta tentativa."}
                                </Text>
                                <Group gap="sm" wrap="wrap">
                                  <FileButton
                                    onChange={selecionarArquivoExame}
                                    accept="image/*,.pdf,application/pdf"
                                  >
                                    {(props) => (
                                      <Button
                                        {...props}
                                        variant="default"
                                        size="sm"
                                        style={{ minHeight: 44 }}
                                        disabled={enviandoForm}
                                      >
                                        Trocar arquivo
                                      </Button>
                                    )}
                                  </FileButton>
                                  <Button
                                    type="button"
                                    variant="subtle"
                                    color="red.9"
                                    size="sm"
                                    style={{ minHeight: 44 }}
                                    disabled={enviandoForm}
                                    onClick={() => {
                                      setExameArquivo(null);
                                      setAnexoPendenteId(null);
                                      setErroCampoAnexo(null);
                                    }}
                                  >
                                    Remover
                                  </Button>
                                </Group>
                              </Stack>
                            )}
                            <Text size="xs" c="dimmed">
                              PDF ou imagem, até{" "}
                              {Math.floor(LIMITE_BYTES_ANEXO / (1024 * 1024))} MB.
                            </Text>
                            {etapaEnvio ? (
                              <Group gap="xs" aria-live="polite">
                                <Loader size="sm" type="oval" />
                                <Text size="sm">
                                  {etapaEnvio === "anexo"
                                    ? "Enviando arquivo…"
                                    : "Registrando exame…"}
                                </Text>
                              </Group>
                            ) : null}
                            {erroCampoAnexo ? (
                              <Text size="sm" c="red.9" role="alert">
                                {erroCampoAnexo}
                              </Text>
                            ) : null}
                          </Stack>
                        ) : null}
                        <Button type="submit" loading={enviandoForm}>
                          Registrar
                        </Button>
                        <Button
                          type="button"
                          variant="subtle"
                          onClick={() => {
                            setMostrarExame(false);
                            setExameCategoria(null);
                            setExameArquivo(null);
                            setAnexoPendenteId(null);
                            setErroCampoAnexo(null);
                            setEtapaEnvio(null);
                          }}
                          disabled={enviandoForm}
                        >
                          Cancelar
                        </Button>
                      </Stack>
                    </form>
                  </CartaoSecao>
                ) : null}
              </Stack>
            ) : null}

            {vazio ? (
              <EstadoVazio
                area="cuidados"
                titulo="Nenhum compromisso listado"
                descricao={
                  podeOrganizar
                    ? "Agende uma consulta ou registre um exame quando houver necessidade."
                    : "Compromissos autorizados aparecem aqui."
                }
              />
            ) : (
              <>
                <Stack gap="sm" component="section" aria-labelledby="secao-proximas">
                  <Title order={2} size="h3" id="secao-proximas">
                    Próximas
                  </Title>
                  {proximas.length > 0 ? (
                    <Stack gap="sm" component="ul" style={estiloLista}>
                      {proximas.map(cartaoItem)}
                    </Stack>
                  ) : (
                    <Text size="sm" c="dimmed">
                      Nenhuma consulta marcada daqui para a frente.
                    </Text>
                  )}
                </Stack>
                <Stack gap="sm" component="section" aria-labelledby="secao-anteriores">
                  <Title order={2} size="h3" id="secao-anteriores">
                    Anteriores e exames
                  </Title>
                  {anteriores.length > 0 ? (
                    <Stack gap="sm" component="ul" style={estiloLista}>
                      {anteriores.map(cartaoItem)}
                    </Stack>
                  ) : (
                    <Text size="sm" c="dimmed">
                      Nenhuma consulta anterior nem exame registrado.
                    </Text>
                  )}
                </Stack>
              </>
            )}
          </>
        ) : null}

        <Drawer
          opened={Boolean(selecionado)}
          onClose={() => {
            if (!acaoGestao && !baixandoAnexo) {
              setSelecionado(null);
              setConfirmacaoStatus(null);
            }
          }}
          position={ehCelular ? "bottom" : "right"}
          title={
            selecionado?.kind === "consulta"
              ? "Detalhes da consulta"
              : "Detalhes do exame"
          }
          padding="md"
          size={ehCelular ? "auto" : "md"}
          // O painel fica fora do <main> no DOM: repete a leitura ampliada de Cuidados.
          style={varsLeituraCuidados}
          closeOnEscape={!acaoGestao && !baixandoAnexo}
          closeOnClickOutside={!acaoGestao && !baixandoAnexo}
        >
          {selecionado?.kind === "consulta" ? (
            <Stack gap="sm">
              <Text fw={600} size="lg">
                {tituloConsulta(selecionado.consulta)}
              </Text>
              <div>
                <SeloStatus tom={seloStatusConsulta(selecionado.consulta, agora).tom}>
                  {seloStatusConsulta(selecionado.consulta, agora).rotulo}
                </SeloStatus>
              </div>
              <Text size="sm">{formatarQuando(selecionado.consulta.dataHora)}</Text>
              {selecionado.consulta.profissional ? (
                <Text size="sm">
                  Profissional: {selecionado.consulta.profissional}
                </Text>
              ) : null}
              {selecionado.consulta.local ? (
                <Text size="sm">Local: {selecionado.consulta.local}</Text>
              ) : null}

              {podeOrganizar && selecionado.consulta.status === "agendada" ? (
                confirmacaoStatus ? (
                  <Stack gap="sm">
                    <Text size="sm">
                      {confirmacaoStatus === "realizada"
                        ? "Marcar esta consulta como realizada?"
                        : "Cancelar esta consulta? O registro permanece no histórico."}
                    </Text>
                    <Button
                      // `cuidados` (6,48:1) no lugar do `teal` (2,55:1); `red.9` no lugar do `red` (3,28:1).
                      color={confirmacaoStatus === "cancelada" ? "red.9" : "cuidados"}
                      loading={acaoGestao}
                      onClick={() => void confirmarStatus()}
                    >
                      Confirmar{" "}
                      {confirmacaoStatus === "realizada"
                        ? "realização"
                        : "cancelamento"}
                    </Button>
                    <Button
                      variant="subtle"
                      disabled={acaoGestao}
                      onClick={() => setConfirmacaoStatus(null)}
                    >
                      Voltar
                    </Button>
                  </Stack>
                ) : (
                  <Stack gap="xs">
                    <Button
                      variant="light"
                      onClick={() => setConfirmacaoStatus("realizada")}
                    >
                      Marcar como realizada
                    </Button>
                    <Button
                      variant="default"
                      color="red.9"
                      onClick={() => setConfirmacaoStatus("cancelada")}
                    >
                      Cancelar consulta
                    </Button>
                  </Stack>
                )
              ) : null}
            </Stack>
          ) : null}

          {selecionado?.kind === "exame" ? (
            <Stack gap="sm">
              {nomePessoa ? (
                <Text size="sm" c="dimmed">
                  {nomePessoa}
                </Text>
              ) : null}
              <Text fw={600} size="lg">
                {tituloExame(selecionado.exame)}
              </Text>
              <Text size="sm" c="dimmed">
                Exame
              </Text>
              {selecionado.exame.data ? (
                <Text size="sm">{formatarData(selecionado.exame.data)}</Text>
              ) : (
                <Text size="sm" c="dimmed">
                  Sem data informada
                </Text>
              )}
              {selecionado.exame.anexoId ? (
                podeAnexos ? (
                  <Stack gap="xs">
                    {arquivoDoExame(selecionado.exame, "detalhe")}
                    <Text size="xs" c="dimmed">
                      Depois de baixar, abra o arquivo no aplicativo do aparelho.
                    </Text>
                  </Stack>
                ) : (
                  <Text size="sm" c="dimmed">
                    Documento presente — sem permissão para baixar.
                  </Text>
                )
              ) : (
                <Text size="sm" c="dimmed">
                  Sem documento anexado
                </Text>
              )}
            </Stack>
          ) : null}
        </Drawer>
      </Stack>
    </TelaCuidados>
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

function formatarData(iso: string) {
  const data = new Date(iso);
  if (Number.isNaN(data.getTime())) return iso;
  return data.toLocaleDateString("pt-BR");
}

function normalizarHora(valor: string) {
  const m = valor.trim().match(/^(\d{1,2}):(\d{2})$/);
  if (!m) return valor;
  return `${m[1].padStart(2, "0")}:${m[2]}`;
}

function lerArquivoBase64(arquivo: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const leitor = new FileReader();
    leitor.onload = () => {
      const resultado = String(leitor.result ?? "");
      const base64 = resultado.includes(",")
        ? resultado.split(",")[1] ?? ""
        : resultado;
      if (!base64) {
        reject(new Error("Não foi possível ler o arquivo."));
        return;
      }
      resolve(base64);
    };
    leitor.onerror = () => reject(new Error("Falha ao ler o arquivo."));
    leitor.readAsDataURL(arquivo);
  });
}
