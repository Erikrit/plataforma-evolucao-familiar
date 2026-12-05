"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { rotaFamilia } from "@/lib/rotas-familia";
import {
  Button,
  Container,
  Drawer,
  Group,
  Stack,
  Text,
  Textarea,
} from "@mantine/core";
import { useMediaQuery } from "@mantine/hooks";
import { useSessao } from "@/componentes/contexto-sessao";
import {
  EstadoCarregando,
  EstadoVazio,
  MensagemFeedback,
} from "@/componentes/feedback";
import {
  BlocoHorario,
  CabecalhoArea,
  CartaoSecao,
  LinhaItem,
  SeloStatus,
  propsCartaoBotao,
} from "@/componentes/familia-viva";
import {
  IconeConsulta,
  MarcadorSituacaoDose,
} from "@/componentes/icones-experiencia";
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
  opcoesRelatoDose,
  rotuloOpcaoRelato,
  seloSituacaoDose,
  type SituacaoRelatada,
} from "@/lib/relato-dose";
import { podeRegistrarRelatoCuidados } from "@/lib/rotulos-experiencia";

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
  const [rotina, setRotina] = useState<Rotina | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [sucesso, setSucesso] = useState<string | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [selecionado, setSelecionado] = useState<CartaoDose | null>(null);
  const [enviando, setEnviando] = useState<SituacaoRelatada | null>(null);
  const registrando = enviando !== null;
  const [observacao, setObservacao] = useState("");
  const [salvandoObs, setSalvandoObs] = useState(false);
  const ehCelular = useMediaQuery("(max-width: 47.99em)", true);
  // H4: o selo "A confirmar" vira "Sem confirmação" quando o horário chega, sem recarregar.
  const [agora, setAgora] = useState(() => new Date());
  useEffect(() => {
    const relogio = window.setInterval(() => setAgora(new Date()), 60_000);
    return () => window.clearInterval(relogio);
  }, []);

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
        // Confere o acesso à pessoa; o nome já aparece no topo (H2).
        await obterPessoa(me.pessoa.familiaId, params.pessoaId);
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
  const obsPronta = observacao.trim().length > 0;
  const opcoesSelecionado = selecionado ? opcoesRelatoDose(selecionado) : null;
  const seloSelecionado = selecionado
    ? seloSituacaoDose(selecionado.situacao, selecionado.horario, agora)
    : null;

  return (
    <Container component="main" size="sm" px={0} className="cuidados-mobile">
      <Stack gap="lg">
        <CabecalhoArea
          area="cuidados"
          sobretitulo="Rotina"
          titulo="Olha o que temos para hoje!"
        />

        {carregando ? <EstadoCarregando rotulo="Carregando rotina…" /> : null}
        <MensagemFeedback erro={erro} sucesso={sucesso} />

        {!autenticado && !carregando ? (
          <Button variant="light" onClick={() => router.push(rotaFamilia(String(params.slug ?? ""), "/entrar"))}>
            Ir para entrar
          </Button>
        ) : null}

        {podeVer ? (
          <Stack gap="md">
            {proximo ? (
              <CartaoMedicamento
                cartao={proximo}
                agora={agora}
                destaque
                onAbrir={() => setSelecionado(proximo)}
              />
            ) : null}

            {medicamentos.length === 0 && consultas.length === 0 && !proximo ? (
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
            ) : (
              <Stack gap="sm">
                {medicamentos.map((c) => (
                  <CartaoMedicamento
                    key={`${c.medicamentoId}-${c.horario}`}
                    cartao={c}
                    agora={agora}
                    onAbrir={() => setSelecionado(c)}
                  />
                ))}
                {consultas.map((c) => (
                  <LinhaItem
                    key={c.id}
                    icone={<IconeConsulta />}
                    titulo={tituloConsulta(c)}
                    detalhe={`Consulta · ${formatarQuando(c.dataHora)}`}
                  />
                ))}
              </Stack>
            )}

            {podeRelatar ? (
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
                      disabled={salvandoObs}
                    />
                    <Button
                      type="submit"
                      variant="light"
                      loading={salvandoObs}
                      disabled={!obsPronta || salvandoObs}
                    >
                      Salvar observação
                    </Button>
                  </Stack>
                </form>
              </CartaoSecao>
            ) : null}
          </Stack>
        ) : null}

        <Drawer
          opened={Boolean(selecionado)}
          onClose={() => {
            if (!registrando) setSelecionado(null);
          }}
          position={ehCelular ? "bottom" : "right"}
          title="Relato de medicamento"
          padding="md"
          size={ehCelular ? "auto" : "md"}
          overlayProps={{ backgroundOpacity: 0.35 }}
          closeOnEscape={!registrando}
          closeOnClickOutside={!registrando}
        >
          {selecionado ? (
            <Stack gap="sm">
              <Group gap="sm" wrap="nowrap">
                <MarcadorSituacaoDose situacao={selecionado.situacao} />
                <Text>
                  <Text span fw={600}>
                    {selecionado.nome}
                  </Text>
                  {` às ${selecionado.horario}`}
                </Text>
              </Group>
              <Group gap="xs">
                <Text size="sm" c="dimmed">
                  Situação atual:
                </Text>
                <SeloStatus tom={seloSelecionado?.tom ?? "neutro"}>
                  {seloSelecionado?.rotulo}
                </SeloStatus>
              </Group>
              {opcoesSelecionado?.acao === "corrigir" ? (
                <Text size="sm">Corrigir o relato para:</Text>
              ) : null}
              {opcoesSelecionado?.situacoes.map((situacao) => {
                const tomou = situacao === "tomou_conforme_informacao";
                return (
                  <Button
                    key={situacao}
                    color={tomou ? "teal" : undefined}
                    variant={tomou ? "filled" : "default"}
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
    </Container>
  );
}

/** Dose do dia: horário em destaque na cor menta e status em selo com texto (ticket 12). */
function CartaoMedicamento({
  cartao,
  agora,
  destaque = false,
  onAbrir,
}: {
  cartao: CartaoDose;
  agora: Date;
  destaque?: boolean;
  onAbrir: () => void;
}) {
  const selo = seloSituacaoDose(cartao.situacao, cartao.horario, agora);
  return (
    <CartaoSecao {...propsCartaoBotao(onAbrir)}>
      <Group gap="md" wrap="nowrap" align="center">
        <BlocoHorario area="cuidados" horario={cartao.horario} destaque={destaque} />
        <Stack gap={4} style={{ minWidth: 0, flex: 1 }}>
          <Text size="sm" c="dimmed">
            {destaque ? "Próximo cuidado" : "Medicamento"}
          </Text>
          <Text fw={700} size={destaque ? "lg" : "md"} style={{ overflowWrap: "anywhere" }}>
            {cartao.nome}
          </Text>
          <div>
            <SeloStatus tom={selo.tom}>{selo.rotulo}</SeloStatus>
          </div>
          <Text size="sm" c="azul" fw={700}>
            Registrar dose
          </Text>
        </Stack>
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
