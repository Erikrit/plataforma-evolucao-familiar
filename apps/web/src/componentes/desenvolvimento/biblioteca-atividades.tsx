"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Alert,
  Button,
  Card,
  Drawer,
  Group,
  SegmentedControl,
  Select,
  Stack,
  Text,
  Textarea,
  Title,
  UnstyledButton,
} from "@mantine/core";
import { useMediaQuery } from "@mantine/hooks";
import {
  InformarNascimentoParaFaixa,
  useDesenvolvimento,
} from "@/componentes/contexto-desenvolvimento";
import {
  EsqueletoLista,
  EstadoVazio,
  MensagemFeedback,
  mensagemErroAmigavel,
} from "@/componentes/feedback";
import { BotaoSobDemanda, CartaoSecao, Seta } from "@/componentes/familia-viva";
import {
  IconeCategoriaDesenvolvimento,
  IconeConcluiu,
  IconeEstrela,
  IconeParticipou,
} from "@/componentes/icones-experiencia";
import { coresPef } from "@/tema/mantine";
import { FichaAtividade } from "@/componentes/desenvolvimento/ficha-atividade";
import {
  ErroLimiteAtivas,
  escolherSugestaoDesafio,
  disponibilizarDesafio,
  listarDesafios,
  registrarParticipacaoDesafio,
  renovarSugestoesDesafio,
  retirarAtividadeAtiva,
  type DesafioResumo,
  type SugestaoDesafio,
} from "@/lib/api";
import { novaChaveOperacao } from "@/lib/chave-operacao";
import { ROTULOS_CATEGORIA_DESENVOLVIMENTO } from "@/lib/rotulos-experiencia";
import { plural } from "@/lib/plural";

const ROTULOS_DIFICULDADE: Record<string, string> = {
  simples: "Simples",
  media: "Média",
  desafiadora: "Desafiadora",
};

const TODAS_CATEGORIAS = "todas";

const OPCOES_CATEGORIA = [
  { value: TODAS_CATEGORIAS, label: "Todas" },
  ...Object.entries(ROTULOS_CATEGORIA_DESENVOLVIMENTO).map(
    ([value, label]) => ({ value, label }),
  ),
];

type FiltroBrincadeira = "explorar" | "executadas";

function faixaEtariaTexto(desafio: {
  faixaEtariaMin?: number | null;
  faixaEtariaMax?: number | null;
}) {
  const { faixaEtariaMin: min, faixaEtariaMax: max } = desafio;
  if (min != null && max != null) {
    return min === max ? plural(min, "ano", "anos") : `${min}–${max} anos`;
  }
  if (min != null) return `a partir de ${plural(min, "ano", "anos")}`;
  if (max != null) return `até ${plural(max, "ano", "anos")}`;
  return null;
}

function duracaoTexto(minutos: number | null | undefined) {
  if (minutos == null || minutos <= 0) return null;
  return `${minutos} min`;
}

export function BibliotecaAtividades({
  aoSaldoAlterado,
}: {
  aoSaldoAlterado?: () => void;
} = {}) {
  const {
    pessoaId,
    caminho,
    podeOrganizar,
    nomePessoa,
    possuiDataNascimento,
    registrarDataNascimento,
  } = useDesenvolvimento();
  const router = useRouter();
  const parametros = useSearchParams();
  const filtro: FiltroBrincadeira =
    parametros.get("lista") === "executadas" ? "executadas" : "explorar";
  const categoriaUrl = parametros.get("categoria");
  const categoria =
    OPCOES_CATEGORIA.find((opcao) => opcao.value === categoriaUrl)?.value ??
    TODAS_CATEGORIAS;
  const chaveLista = filtro + "/" + categoria;
  const [lista, setLista] = useState<{ chave: string; dados: DesafioResumo[] } | null>(null);
  const [erroLista, setErroLista] = useState<{ chave: string; mensagem: string } | null>(null);
  const desafios = lista?.chave === chaveLista ? lista.dados : null;
  const erroDesafios = erroLista?.chave === chaveLista ? erroLista.mensagem : null;
  const [sugestoesAbertas, setSugestoesAbertas] = useState(false);
  /** M01 §16: pede data só quando a faixa importa (sugerir). */
  const [aguardandoNascimento, setAguardandoNascimento] = useState(false);
  const [sugestoes, setSugestoes] = useState<SugestaoDesafio[] | null>(null);
  const [mensagemSugestoes, setMensagemSugestoes] = useState<string | null>(null);
  const [erroSugestoes, setErroSugestoes] = useState<string | null>(null);
  const [statusRenovacao, setStatusRenovacao] = useState<string | null>(null);
  const [carregandoSugestoes, setCarregandoSugestoes] = useState(false);
  const [renovando, setRenovando] = useState(false);
  const [escolhendoId, setEscolhendoId] = useState<string | null>(null);
  const [retirando, setRetirando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [sucesso, setSucesso] = useState<string | null>(null);
  const [avisoLimite, setAvisoLimite] = useState<{
    mensagem: string;
    categoria: string | null;
  } | null>(null);
  const [selecionado, setSelecionado] = useState<DesafioResumo | null>(null);
  const [observacao, setObservacao] = useState("");
  const [chaveExecucao, setChaveExecucao] = useState("");
  const [registrando, setRegistrando] = useState(false);
  const [disponibilizando, setDisponibilizando] = useState(false);
  const requisicaoDesafios = useRef(0);
  const requisicaoSugestoes = useRef(0);
  const sugerindoTrava = useRef(false);
  const feedbackRef = useRef<HTMLDivElement>(null);
  const tituloCatalogo = useRef<HTMLHeadingElement>(null);
  const focarCatalogoAoFechar = useRef(false);
  const pessoaAnterior = useRef(pessoaId);
  const ehCelular = useMediaQuery("(max-width: 47.99em)", true);

  function anunciarFeedback() {
    window.requestAnimationFrame(() => {
      feedbackRef.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
      feedbackRef.current?.focus();
    });
  }

  function sugestaoParaDesafio(item: SugestaoDesafio): DesafioResumo {
    return {
      id: item.id,
      nome: item.nome,
      instrucao: item.instrucao,
      categoria: item.categoria,
      dificuldade: item.dificuldade,
      materiais: item.materiais,
      duracaoMinutos: item.duracaoMinutos,
      faixaEtariaMin: item.faixaEtariaMin,
      faixaEtariaMax: item.faixaEtariaMax,
      origemConteudo: item.origemConteudo,
      versaoConteudo: item.versaoConteudo,
      passos: item.passos,
      variacaoFacil: item.variacaoFacil,
      variacaoDificil: item.variacaoDificil,
      adaptacaoSentado: item.adaptacaoSentado,
      seguranca: item.seguranca,
      lugar: item.lugar,
      pessoasMin: item.pessoasMin,
      pessoasMax: item.pessoasMax,
      origem: item.origem,
      familiaId: null,
      guardado: false,
      escolhida: false,
      disponivelParaNovaParticipacao: true,
      estadoDisponibilidade: "explorar",
    };
  }

  const carregarDesafios = useCallback(async () => {
    const requisicao = ++requisicaoDesafios.current;
    setErroLista(null);
    try {
      const lista = await listarDesafios(pessoaId, {
        disponibilidade: filtro,
        categoria: categoria === TODAS_CATEGORIAS ? undefined : categoria,
      });
      if (requisicao === requisicaoDesafios.current) {
        setLista({ chave: chaveLista, dados: lista.desafios });
      }
    } catch (erro) {
      if (requisicao === requisicaoDesafios.current) {
        setErroLista({
          chave: chaveLista,
          mensagem: mensagemErroAmigavel(erro, "Não foi possível carregar atividades."),
        });
      }
    }
  }, [pessoaId, filtro, categoria, chaveLista]);

  useEffect(() => {
    void carregarDesafios();
    return () => {
      requisicaoDesafios.current += 1;
    };
  }, [carregarDesafios]);

  useEffect(() => {
    if (pessoaAnterior.current !== pessoaId) {
      pessoaAnterior.current = pessoaId;
      setSugestoesAbertas(false);
      setAguardandoNascimento(false);
      setSugestoes(null);
      setMensagemSugestoes(null);
      setStatusRenovacao(null);
      setErroSugestoes(null);
      setAvisoLimite(null);
      setSucesso(null);
      setErro(null);
    }
  }, [pessoaId]);

  function atualizarFiltros(
    proximoFiltro: FiltroBrincadeira,
    proximaCategoria: string,
    fecharSugestoes = true,
  ) {
    const consulta = new URLSearchParams(parametros.toString());
    if (proximoFiltro === "explorar") consulta.delete("lista");
    else consulta.set("lista", proximoFiltro);
    if (proximaCategoria === TODAS_CATEGORIAS) consulta.delete("categoria");
    else consulta.set("categoria", proximaCategoria);
    const query = consulta.toString();
    router.replace(caminho + "/biblioteca" + (query ? "?" + query : ""), {
      scroll: false,
    });
    if (fecharSugestoes) {
      setSugestoesAbertas(false);
      setAguardandoNascimento(false);
      setSugestoes(null);
      setMensagemSugestoes(null);
      setStatusRenovacao(null);
      setAvisoLimite(null);
    }
  }

  const filtrandoCategoria = categoria !== TODAS_CATEGORIAS;
  const tituloLista =
    filtro === "executadas" ? "Executadas" : "Atividades ativas";

  async function pedirSugestoes(renovar: boolean, jaTemData = false) {
    if (!podeOrganizar) {
      setErro(
        "É necessário ser responsável de desenvolvimento para sugerir brincadeiras.",
      );
      anunciarFeedback();
      return;
    }
    if (!possuiDataNascimento && !jaTemData) {
      setAguardandoNascimento(true);
      setSugestoesAbertas(true);
      setErro(null);
      setErroSugestoes(null);
      return;
    }
    if (sugerindoTrava.current || escolhendoId) return;
    sugerindoTrava.current = true;
    const requisicao = ++requisicaoSugestoes.current;
    setRenovando(true);
    setCarregandoSugestoes(true);
    setErro(null);
    setSucesso(null);
    setErroSugestoes(null);
    setStatusRenovacao(null);
    setAvisoLimite(null);
    // Abre a área de sugestões já na tentativa, para o erro/sucesso ficar visível.
    setSugestoesAbertas(true);
    try {
      const resp = await renovarSugestoesDesafio(pessoaId, {
        categoria: categoria === TODAS_CATEGORIAS ? undefined : categoria,
      });
      if (requisicao !== requisicaoSugestoes.current) return;
      setSugestoes(resp.sugestoes);
      setMensagemSugestoes(resp.mensagem);
      if (resp.trocadas === 0) {
        setStatusRenovacao(
          resp.mensagem ?? "Não há novas sugestões disponíveis por agora",
        );
      } else if (renovar) {
        setStatusRenovacao(
          resp.mensagem ??
            `Renovamos ${plural(resp.trocadas, "sugestão", "sugestões")}.`,
        );
      }
      anunciarFeedback();
    } catch (e) {
      if (requisicao === requisicaoSugestoes.current) {
        const mensagem = mensagemErroAmigavel(e, "Não foi possível sugerir");
        setErroSugestoes(mensagem);
        setErro(mensagem);
        setStatusRenovacao(null);
        setSugestoes([]);
        anunciarFeedback();
      }
    } finally {
      sugerindoTrava.current = false;
      setRenovando(false);
      setCarregandoSugestoes(false);
    }
  }

  async function aoDisponibilizarDesafio() {
    if (!selecionado || !podeOrganizar || disponibilizando) return;
    setDisponibilizando(true);
    setErro(null);
    setSucesso(null);
    try {
      await disponibilizarDesafio(pessoaId, selecionado.id);
      setSucesso(
        `“${selecionado.nome}” voltou a ficar disponível. Adicione às ativas se quiser experimentar de novo.`,
      );
      focarCatalogoAoFechar.current = true;
      setSelecionado(null);
      await carregarDesafios();
    } catch (e) {
      setErro(mensagemErroAmigavel(e, "Não foi possível disponibilizar"));
    } finally {
      setDisponibilizando(false);
    }
  }

  async function aoRegistrar(resultado: "concluiu" | "participou") {
    if (!selecionado || registrando) return;
    const nomeBrincadeira = selecionado.nome;
    setRegistrando(true);
    setErro(null);
    setSucesso(null);
    try {
      const registro = await registrarParticipacaoDesafio(pessoaId, {
        desafioId: selecionado.id,
        resultado,
        observacao: observacao.trim() || null,
        execucaoChave: chaveExecucao,
      });
      const verbo = resultado === "concluiu" ? "Concluiu" : "Participou";
      const estrelasTxt = plural(registro.estrelasConcedidas, "estrela", "estrelas");
      setSucesso(
        registro.idempotente
          ? `${verbo} “${nomeBrincadeira}”: já estava registrado (+${estrelasTxt}).`
          : `${verbo} “${nomeBrincadeira}”: +${estrelasTxt}. Saldo: ${registro.saldoAtual}.`,
      );
      setObservacao("");
      setChaveExecucao(novaChaveOperacao());
      focarCatalogoAoFechar.current = true;
      setSelecionado(null);
      await carregarDesafios();
      aoSaldoAlterado?.();
    } catch (e) {
      setErro(
        mensagemErroAmigavel(e, "Não foi possível registrar. Tente de novo."),
      );
    } finally {
      setRegistrando(false);
    }
  }

  async function aoRetirarDasAtivas() {
    if (!selecionado || !podeOrganizar || retirando || registrando) return;
    setRetirando(true);
    setErro(null);
    setSucesso(null);
    try {
      await retirarAtividadeAtiva(pessoaId, selecionado.id);
      setSucesso("Atividade retirada. A vaga foi liberada.");
      focarCatalogoAoFechar.current = true;
      setSelecionado(null);
      await carregarDesafios();
    } catch (e) {
      setErro(mensagemErroAmigavel(e, "Não foi possível retirar"));
    } finally {
      setRetirando(false);
    }
  }

  function abrirDesafio(desafio: DesafioResumo) {
    setSelecionado(desafio);
    setObservacao("");
    setChaveExecucao(novaChaveOperacao());
    setErro(null);
    setSucesso(null);
  }

  function abrirSugestao(item: SugestaoDesafio) {
    abrirDesafio(sugestaoParaDesafio(item));
  }

  async function aoEscolherSugestao(item: SugestaoDesafio) {
    if (!podeOrganizar) {
      setErro("É necessário ser responsável de desenvolvimento para escolher.");
      anunciarFeedback();
      return;
    }
    if (escolhendoId || renovando || sugerindoTrava.current) return;
    setEscolhendoId(item.id);
    setErro(null);
    setSucesso(null);
    setStatusRenovacao(null);
    setAvisoLimite(null);
    try {
      const resp = await escolherSugestaoDesafio(pessoaId, item.id);
      setErroSugestoes(null);
      setSugestoes(resp.sugestoes ?? []);
      const mensagem = resp.jaEstavaEscolhida
        ? `“${item.nome}” já estava nas atividades ativas.`
        : `“${item.nome}” está nas atividades ativas.`;
      setSucesso(mensagem);
      // Atualização imediata da lista Ativas (não depende só do refetch).
      if (filtro === "explorar") {
        const ativo = {
          ...sugestaoParaDesafio(item),
          escolhida: true,
        };
        const entraNoFiltro =
          categoria === TODAS_CATEGORIAS || ativo.categoria === categoria;
        if (entraNoFiltro) {
          setLista((atual) => {
            const base = atual?.chave === chaveLista ? atual.dados : [];
            if (base.some((d) => d.id === ativo.id)) {
              return { chave: chaveLista, dados: base };
            }
            return { chave: chaveLista, dados: [ativo, ...base] };
          });
        }
      }
      anunciarFeedback();
      await carregarDesafios();
    } catch (e) {
      if (e instanceof ErroLimiteAtivas) {
        setAvisoLimite({
          mensagem: e.message,
          categoria: e.categoria,
        });
      } else {
        setErro(mensagemErroAmigavel(e, "Não foi possível escolher"));
      }
      anunciarFeedback();
    } finally {
      setEscolhendoId(null);
    }
  }

  function verAtividadesAtivasDaCategoria() {
    const cat = avisoLimite?.categoria;
    setAvisoLimite(null);
    setSugestoesAbertas(false);
    setSugestoes(null);
    setMensagemSugestoes(null);
    setStatusRenovacao(null);
    if (cat && OPCOES_CATEGORIA.some((o) => o.value === cat)) {
      atualizarFiltros("explorar", cat, true);
    } else {
      atualizarFiltros("explorar", categoria, true);
    }
  }

  const metaSelecionado = selecionado
    ? [
        ROTULOS_DIFICULDADE[selecionado.dificuldade] ?? selecionado.dificuldade,
        selecionado.categoria
          ? ROTULOS_CATEGORIA_DESENVOLVIMENTO[selecionado.categoria] ??
            selecionado.categoria
          : null,
        faixaEtariaTexto(selecionado),
        duracaoTexto(selecionado.duracaoMinutos),
      ]
        .filter(Boolean)
        .join(" · ")
    : "";

  const sugestaoSelecionada =
    selecionado &&
    sugestoesAbertas &&
    (sugestoes ?? []).some((item) => item.id === selecionado.id)
      ? selecionado
      : null;

  return (
    <Stack gap="lg">
      <div ref={feedbackRef} tabIndex={-1} style={{ outline: "none" }}>
        <MensagemFeedback
          erro={selecionado ? null : erro}
          sucesso={sucesso}
          duracaoSucessoMs={8000}
        />
      </div>
      {avisoLimite && !selecionado ? (
        <Alert
          color="yellow"
          variant="light"
          role="status"
          aria-live="polite"
          title="Limite de ativas"
        >
          <Stack gap="sm">
            <Text size="sm">{avisoLimite.mensagem}</Text>
            <Button variant="light" size="sm" onClick={verAtividadesAtivasDaCategoria}>
              Ver atividades ativas
            </Button>
          </Stack>
        </Alert>
      ) : null}
      <SegmentedControl
        fullWidth
        aria-label="Lista de atividades"
        value={filtro}
        onChange={(valor) =>
          atualizarFiltros(valor as FiltroBrincadeira, categoria)
        }
        data={[
          { label: "Ativas", value: "explorar" },
          { label: "Executadas", value: "executadas" },
        ]}
      />
      <Stack gap="sm" id="catalogo-atividades" style={{ scrollMarginTop: "5rem" }}>
        <Title order={2} ref={tituloCatalogo} tabIndex={-1}>
          {tituloLista}
        </Title>
        <Select
          label="Categoria"
          allowDeselect={false}
          value={categoria}
          data={OPCOES_CATEGORIA}
          onChange={(valor) =>
            atualizarFiltros(filtro, valor || TODAS_CATEGORIAS)
          }
        />
        {erroDesafios ? (
          <Stack align="flex-start">
            <EstadoVazio area="desenvolvimento" titulo="Atividades indisponíveis" descricao={erroDesafios} />
            <Button variant="light" onClick={() => void carregarDesafios()}>
              Tentar novamente
            </Button>
          </Stack>
        ) : desafios === null ? (
          <EsqueletoLista rotulo="Carregando brincadeiras…" linhas={4} />
        ) : desafios.length === 0 ? (
          <EstadoVazio
            area="desenvolvimento"
            titulo={
              filtrandoCategoria
                ? "Nenhuma atividade ativa nesta categoria"
                : filtro === "executadas"
                  ? "Nenhuma executada ainda"
                  : "Vocês ainda não escolheram uma brincadeira."
            }
            descricao={
              filtrandoCategoria
                ? "Escolha outra categoria ou Todas."
                : filtro === "executadas"
                  ? "Depois de registrar uma participação, ela aparece aqui."
                  : podeOrganizar
                    ? "Toque em Sugerir brincadeiras para ver opções."
                    : "Quando houver brincadeiras escolhidas, elas aparecem aqui."
            }
          />
        ) : (
          desafios.map((desafio) => (
            <Card
              key={desafio.id}
              component="button"
              type="button"
              padding="md"
              onClick={() => abrirDesafio(desafio)}
              style={{
                cursor: "pointer",
                textAlign: "left",
                width: "100%",
                font: "inherit",
                color: "inherit",
                border: 0,
                background: "var(--mantine-color-body)",
              }}
            >
              <Group gap="sm" wrap="nowrap" align="center">
                <IconeCategoriaDesenvolvimento categoria={desafio.categoria} />
                <Stack gap={4} style={{ minWidth: 0, flex: 1 }}>
                  <Text fw={700} style={{ overflowWrap: "anywhere" }}>{desafio.nome}</Text>
                  <Text size="sm" c="dimmed">
                    {ROTULOS_DIFICULDADE[desafio.dificuldade] ?? desafio.dificuldade}
                    {desafio.categoria
                      ? ` · ${ROTULOS_CATEGORIA_DESENVOLVIMENTO[desafio.categoria] ?? desafio.categoria}`
                      : " · Sem categoria"}
                    {desafio.origem === "personalizada" ? " · Sua família" : ""}
                    {filtro === "executadas" && desafio.ultimaParticipacao
                      ? ` · Última: ${desafio.ultimaParticipacao.resultado}`
                      : ""}
                  </Text>
                  {filtro === "executadas" && desafio.ultimaParticipacao ? (
                    <Group gap={4} wrap="nowrap">
                      <IconeEstrela tamanho={18} />
                      <Text size="sm" fw={700} c={coresPef.desenvolvimentoTexto}>
                        +{plural(desafio.ultimaParticipacao.estrelasConcedidas, "estrela", "estrelas")}
                      </Text>
                    </Group>
                  ) : null}
                </Stack>
                <Seta />
              </Group>
            </Card>
          ))
        )}
        {filtro === "explorar" && podeOrganizar && !sugestoesAbertas ? (
          // Protótipo 09 v1: sugestões continuam sob demanda, no botão tracejado.
          <BotaoSobDemanda
            cor={coresPef.desenvolvimentoTexto}
            disabled={renovando || Boolean(escolhendoId)}
            onClick={() => void pedirSugestoes(false)}
            icone={<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9Z" />}
          >
            Sugerir brincadeiras
          </BotaoSobDemanda>
        ) : null}
      </Stack>

      {filtro === "explorar" && sugestoesAbertas ? (
        <Stack gap="sm" id="sugestoes-pessoa">
          {aguardandoNascimento ? (
            <InformarNascimentoParaFaixa
              nome={nomePessoa}
              aoSalvar={async (data) => {
                await registrarDataNascimento(data);
                setAguardandoNascimento(false);
                await pedirSugestoes(false, true);
              }}
            />
          ) : (
            <>
          <Group justify="space-between" align="center" gap="xs">
            <Title order={2}>Sugestões</Title>
            {podeOrganizar ? (
              <Button
                variant="light"
                size="sm"
                loading={renovando}
                disabled={Boolean(escolhendoId) || carregandoSugestoes}
                onClick={() => void pedirSugestoes(true)}
              >
                Renovar sugestões
              </Button>
            ) : null}
          </Group>
          {mensagemSugestoes ? (
            <Text size="sm" c="dimmed">
              {mensagemSugestoes}
            </Text>
          ) : null}
          {statusRenovacao ? (
            <Alert
              color="azul"
              variant="light"
              role="status"
              aria-live="polite"
              title="Sugestões"
            >
              <Text size="sm">{statusRenovacao}</Text>
            </Alert>
          ) : null}
          {erroSugestoes ? (
            <Stack align="flex-start">
              <EstadoVazio area="desenvolvimento" titulo="Sugestões indisponíveis" descricao={erroSugestoes} />
              <Button variant="light" onClick={() => void pedirSugestoes(true)}>
                Tentar novamente
              </Button>
            </Stack>
          ) : carregandoSugestoes && sugestoes === null ? (
            <EsqueletoLista rotulo="Carregando sugestões…" linhas={2} />
          ) : !sugestoes || sugestoes.length === 0 ? (
            <EstadoVazio
              area="desenvolvimento"
              titulo="Nenhuma sugestão nesta lista"
              descricao="Toque em Renovar sugestões para procurar outra."
            />
          ) : (
            sugestoes.map((item) => (
              <CartaoSecao key={item.id}>
                <Stack gap="sm">
                  <UnstyledButton onClick={() => abrirSugestao(item)}>
                    <Group gap="md" wrap="nowrap" align="flex-start">
                      {/* MOD-05: miniatura como pista do tipo de brincadeira. */}
                      <IconeCategoriaDesenvolvimento categoria={item.categoria} tamanho={56} />
                      <Stack gap={4} style={{ minWidth: 0 }}>
                        <Text fw={700} style={{ overflowWrap: "anywhere" }}>{item.nome}</Text>
                        <Text size="sm" c="dimmed">
                          {ROTULOS_DIFICULDADE[item.dificuldade] ?? item.dificuldade}
                          {item.categoria
                            ? " · " +
                              (ROTULOS_CATEGORIA_DESENVOLVIMENTO[item.categoria] ??
                                item.categoria)
                            : ""}
                          {duracaoTexto(item.duracaoMinutos)
                            ? " · " + duracaoTexto(item.duracaoMinutos)
                            : ""}
                        </Text>
                        {item.instrucao ? (
                          <Text size="sm" lineClamp={ehCelular ? 2 : 3}>
                            {item.instrucao}
                          </Text>
                        ) : null}
                      </Stack>
                    </Group>
                  </UnstyledButton>
                  {podeOrganizar ? (
                    <Button
                      type="button"
                      size="sm"
                      loading={escolhendoId === item.id}
                      disabled={
                        renovando ||
                        (escolhendoId !== null && escolhendoId !== item.id)
                      }
                      onClick={(evento) => {
                        evento.preventDefault();
                        evento.stopPropagation();
                        void aoEscolherSugestao(item);
                      }}
                    >
                      Quero experimentar
                    </Button>
                  ) : null}
                </Stack>
              </CartaoSecao>
            ))
          )}
            </>
          )}
        </Stack>
      ) : null}

      <Drawer
        opened={Boolean(selecionado)}
        onClose={() => {
          if (!registrando && !disponibilizando && !retirando) setSelecionado(null);
        }}
        position={ehCelular ? "bottom" : "right"}
        size={ehCelular ? "auto" : "md"}
        title={selecionado?.nome ?? "Brincadeira"}
        padding="md"
        closeOnEscape={!registrando && !disponibilizando && !retirando}
        closeOnClickOutside={!registrando && !disponibilizando && !retirando}
        returnFocus={!focarCatalogoAoFechar.current}
        onExitTransitionEnd={() => {
          if (focarCatalogoAoFechar.current) {
            tituloCatalogo.current?.focus();
            focarCatalogoAoFechar.current = false;
          }
        }}
      >
        {selecionado ? (
          <Stack gap="md" pb="md">
            <MensagemFeedback erro={erro} />
            {avisoLimite ? (
              <Alert color="yellow" variant="light" role="status">
                <Stack gap="sm">
                  <Text size="sm">{avisoLimite.mensagem}</Text>
                  <Button
                    variant="light"
                    size="sm"
                    onClick={verAtividadesAtivasDaCategoria}
                  >
                    Ver atividades ativas
                  </Button>
                </Stack>
              </Alert>
            ) : null}
            <Text size="sm" c="dimmed">
              {metaSelecionado}
            </Text>
            <FichaAtividade atividade={selecionado} />

            {filtro === "executadas" ||
            selecionado.disponivelParaNovaParticipacao === false ? (
              <>
                {selecionado.ultimaParticipacao ? (
                  <Text size="sm" c="dimmed">
                    Última: {selecionado.ultimaParticipacao.resultado} ·{" "}
                    {plural(selecionado.ultimaParticipacao.estrelasConcedidas, "estrela", "estrelas")}
                  </Text>
                ) : null}
                {podeOrganizar ? (
                  <Button
                    loading={disponibilizando}
                    disabled={registrando || retirando}
                    onClick={() => void aoDisponibilizarDesafio()}
                  >
                    Disponibilizar novamente
                  </Button>
                ) : (
                  <Text size="sm" c="dimmed">
                    Já registrada. Um responsável pode disponibilizar de novo.
                  </Text>
                )}
              </>
            ) : sugestaoSelecionada && podeOrganizar ? (
              <>
                <Text size="sm" c="dimmed">
                  Ainda não está nas ativas. Escolha para experimentar ou feche a ficha.
                </Text>
                <Button
                  type="button"
                  loading={escolhendoId === selecionado.id}
                  disabled={renovando || (escolhendoId !== null && escolhendoId !== selecionado.id)}
                  onClick={() => {
                    const item = (sugestoes ?? []).find((s) => s.id === selecionado.id);
                    if (!item) return;
                    void aoEscolherSugestao(item).then(() => {
                      focarCatalogoAoFechar.current = true;
                      setSelecionado(null);
                    });
                  }}
                >
                  Quero experimentar
                </Button>
              </>
            ) : (
              <>
                <Textarea
                  label="Observação"
                  description="Opcional"
                  value={observacao}
                  onChange={(e) => setObservacao(e.currentTarget.value)}
                  minRows={2}
                  autosize
                  disabled={registrando || retirando}
                />

                <Button
                  loading={registrando}
                  disabled={retirando}
                  leftSection={<IconeConcluiu compacto />}
                  onClick={() => void aoRegistrar("concluiu")}
                >
                  Concluiu
                </Button>
                <Button
                  variant="light"
                  loading={registrando}
                  disabled={retirando}
                  leftSection={<IconeParticipou compacto />}
                  onClick={() => void aoRegistrar("participou")}
                >
                  Participou
                </Button>
                {podeOrganizar && selecionado.escolhida ? (
                  <Button
                    variant="subtle"
                    loading={retirando}
                    disabled={registrando}
                    onClick={() => void aoRetirarDasAtivas()}
                  >
                    Retirar das ativas
                  </Button>
                ) : null}
              </>
            )}
            <Button
              variant="subtle"
              disabled={registrando || disponibilizando || retirando}
              onClick={() => setSelecionado(null)}
            >
              Fechar
            </Button>
          </Stack>
        ) : null}
      </Drawer>
    </Stack>
  );
}
