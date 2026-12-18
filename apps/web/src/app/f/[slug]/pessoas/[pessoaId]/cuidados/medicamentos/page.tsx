"use client";

import { FormEvent, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { rotaFamilia } from "@/lib/rotas-familia";
import {
  Accordion,
  Box,
  Button,
  Checkbox,
  Drawer,
  NumberInput,
  SegmentedControl,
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
import { IconeMedicamento } from "@/componentes/icones-experiencia";
import {
  CabecalhoArea,
  CartaoSecao,
  LinhaItem,
  SeloStatus,
  TelaCuidados,
} from "@/componentes/familia-viva";
import type { TomSelo } from "@/lib/relato-dose";
import {
  cadastrarMedicamento,
  encerrarOuSuspenderMedicamento,
  listarMedicamentos,
  obterMe,
  obterPessoa,
  type MedicamentoLista,
} from "@/lib/api";
import {
  type ErroValidacaoCuidados,
  ehErroRedeOuServidor,
  erroHorariosRepetidos,
  resolverErroValidacaoCuidados,
} from "@/lib/erro-validacao-cuidados";
import {
  type DadosDaPessoa,
  dadosDaPessoa,
  receberDadosDaPessoa,
} from "@/lib/dados-por-pessoa";
import { levarAoCampo } from "@/lib/levar-ao-campo";
import { podeGerenciarProgramacaoCuidados } from "@/lib/rotulos-experiencia";
import { plural } from "@/lib/plural";
import { varsLeituraCuidados } from "@/tema/tokens";

const HORAS_CHEIAS = Array.from({ length: 24 }, (_, i) => {
  const h = `${String(i).padStart(2, "0")}:00`;
  return { value: h, label: h };
});

const OPCAO_OUTRO = "__outro__";

export default function PaginaMedicamentos() {
  const params = useParams<{ slug: string; pessoaId: string }>();
  const router = useRouter();
  const { autorizacoes } = useSessao();
  const ehCelular = useMediaQuery("(max-width: 47.99em)", true);

  const [autenticado, setAutenticado] = useState(false);
  const [nomePessoa, setNomePessoa] = useState("");
  // 11e: a lista fica presa à pessoa de quem veio; ao trocar de pessoa ela some
  // na hora, mesmo que a carga da nova falhe (sem lista = não carregada).
  const [listaDaPessoa, setListaDaPessoa] =
    useState<DadosDaPessoa<MedicamentoLista[]>>(null);
  const pessoaNaTela = useRef(params.pessoaId);
  const [erro, setErro] = useState<string | null>(null);
  const [erroValidacao, setErroValidacao] =
    useState<ErroValidacaoCuidados | null>(null);
  const [sucesso, setSucesso] = useState<string | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [enviandoForm, setEnviandoForm] = useState(false);
  const [mostrarCadastro, setMostrarCadastro] = useState(false);
  const [selecionado, setSelecionado] = useState<MedicamentoLista | null>(null);
  const [confirmacao, setConfirmacao] = useState<"suspender" | "encerrar" | null>(
    null,
  );
  const [acaoGestao, setAcaoGestao] = useState(false);

  const [nomeMed, setNomeMed] = useState("");
  const [primeiroHorario, setPrimeiroHorario] = useState("08:00");
  const [dosesPorDia, setDosesPorDia] = useState<number | string>(1);
  const [duracaoTipo, setDuracaoTipo] = useState<"continua" | "dias">("continua");
  const [duracaoDias, setDuracaoDias] = useState<number | string>(7);
  const [modosHorario, setModosHorario] = useState<("cheia" | "exato")[]>(["cheia"]);
  const [horariosLista, setHorariosLista] = useState<string[]>(["08:00"]);
  const [horariosConferidos, setHorariosConferidos] = useState(false);
  const [intervaloHoras, setIntervaloHoras] = useState<number | string>("");

  const podeGerenciar = podeGerenciarProgramacaoCuidados(
    params.pessoaId,
    autorizacoes,
  );

  const dosesNumericas = useMemo(() => {
    const n = Number(dosesPorDia);
    return Number.isInteger(n) && n >= 1 ? Math.min(n, 24) : 1;
  }, [dosesPorDia]);

  useEffect(() => {
    setHorariosLista((atual) =>
      Array.from({ length: dosesNumericas }, (_, i) => {
        if (i === 0) return primeiroHorario;
        return atual[i] ?? "12:00";
      }),
    );
    setModosHorario((atual) =>
      Array.from({ length: dosesNumericas }, (_, i) => {
        if (i === 0) {
          return primeiroHorario.endsWith(":00") ? "cheia" : "exato";
        }
        return atual[i] ?? "cheia";
      }),
    );
    setHorariosConferidos(false);
  }, [dosesNumericas, primeiroHorario]);

  const carregar = useCallback(async (pessoaId: string) => {
    const medicamentos = await listarMedicamentos(pessoaId);
    setListaDaPessoa((atual) =>
      receberDadosDaPessoa(atual, pessoaNaTela.current, pessoaId, medicamentos),
    );
  }, []);

  useEffect(() => {
    if (mostrarCadastro) levarAoCampo("cuidado-med-nome");
  }, [mostrarCadastro]);

  // 11e: ao trocar de pessoa, o estado da anterior (detalhe aberto, aviso, nome)
  // volta ao inicial ainda na renderização, antes de qualquer quadro na tela.
  const [pessoaDoEstado, setPessoaDoEstado] = useState(params.pessoaId);
  if (pessoaDoEstado !== params.pessoaId) {
    setPessoaDoEstado(params.pessoaId);
    setSelecionado(null);
    setConfirmacao(null);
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
          setErro("Entre na página inicial para ver os medicamentos.");
          return;
        }
        setAutenticado(true);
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
            : "Não foi possível carregar os medicamentos.",
        );
      } finally {
        if (ativa) setCarregando(false);
      }
    })();
    return () => {
      ativa = false;
    };
  }, [params.pessoaId, carregar]);

  function atualizarHorario(indice: number, valor: string, modo: "cheia" | "exato") {
    const normalizado = normalizarHoraInput(valor);
    setHorariosLista((atual) =>
      atual.map((h, i) => (i === indice ? normalizado : h)),
    );
    setModosHorario((atual) =>
      atual.map((m, i) => (i === indice ? modo : m)),
    );
    if (indice === 0) setPrimeiroHorario(normalizado);
    setHorariosConferidos(false);
  }

  function aplicarSugestaoIntervalo() {
    const intervalo = Number(intervaloHoras);
    if (!Number.isInteger(intervalo) || intervalo < 1) return;
    const sugeridos = sugerirHorariosPorIntervalo(
      primeiroHorario,
      dosesNumericas,
      intervalo,
    );
    setHorariosLista(sugeridos);
    setModosHorario(
      sugeridos.map((h) => (h.endsWith(":00") ? "cheia" : "exato")),
    );
    setHorariosConferidos(false);
  }

  async function aoCadastrarMedicamento(evento: FormEvent) {
    evento.preventDefault();
    if (!podeGerenciar || enviandoForm) return;
    setErro(null);
    setErroValidacao(null);
    setSucesso(null);

    if (!nomeMed.trim()) {
      setErroValidacao(resolverErroValidacaoCuidados("Digite o nome do remédio."));
      return;
    }
    if (!horariosConferidos) {
      setErroValidacao(
        resolverErroValidacaoCuidados(
          "Marque que conferiu os horários com a orientação vigente.",
        ),
      );
      return;
    }
    const repetidos = erroHorariosRepetidos(horariosLista);
    if (repetidos) {
      setErroValidacao(repetidos);
      return;
    }

    setEnviandoForm(true);
    try {
      await cadastrarMedicamento(params.pessoaId, {
        nome: nomeMed.trim(),
        horarios: horariosLista,
        primeiroHorario,
        dosesPorDia: dosesNumericas,
        duracaoTipo,
        duracaoDias: duracaoTipo === "dias" ? Number(duracaoDias) : null,
        horariosConferidos,
        intervaloHoras:
          intervaloHoras === "" || intervaloHoras == null
            ? null
            : Number(intervaloHoras),
        ativar: true,
      });
      setNomeMed("");
      setHorariosConferidos(false);
      setMostrarCadastro(false);
      await carregar(params.pessoaId);
      setSucesso("Medicamento cadastrado.");
    } catch (e) {
      if (ehErroRedeOuServidor(e)) {
        setErro(mensagemErroAmigavel(e, "Não foi possível cadastrar o medicamento."));
      } else {
        setErroValidacao(
          resolverErroValidacaoCuidados(
            e instanceof Error
              ? e.message
              : "Não foi possível cadastrar o medicamento.",
          ),
        );
      }
    } finally {
      setEnviandoForm(false);
    }
  }

  async function confirmarGestao() {
    if (!selecionado || !confirmacao || !podeGerenciar || acaoGestao) return;
    setAcaoGestao(true);
    setErro(null);
    setSucesso(null);
    const acao = confirmacao;
    try {
      await encerrarOuSuspenderMedicamento(selecionado.id, acao);
      setConfirmacao(null);
      setSelecionado(null);
      await carregar(params.pessoaId);
      setSucesso(
        acao === "suspender" ? "Medicamento suspenso." : "Medicamento encerrado.",
      );
    } catch (e) {
      setErro(
        e instanceof Error
          ? e.message
          : "Não foi possível atualizar o medicamento.",
      );
    } finally {
      setAcaoGestao(false);
    }
  }

  const listaAtual = dadosDaPessoa(listaDaPessoa, params.pessoaId);
  // 11c: sem lista carregada (falha), não mostrar "Nenhum medicamento cadastrado".
  const listaCarregada = listaAtual !== null;
  const lista = listaAtual ?? [];
  const podeVer = autenticado && !carregando && listaCarregada && !erro?.startsWith("Acesso");
  const vigentes = lista.filter(
    (m) => m.status === "ativo" || m.status === "rascunho",
  );
  const outros = lista.filter(
    (m) => m.status === "suspenso" || m.status === "encerrado",
  );

  return (
    <TelaCuidados>
      <Stack gap="lg">
        <CabecalhoArea
          area="cuidados"
          titulo="Medicamentos"
          subtitulo={nomePessoa || undefined}
        />
        {podeVer && !podeGerenciar ? (
          <Text size="sm" c="dimmed">
            Quem cadastra e altera é o responsável pelos cuidados.
          </Text>
        ) : null}

        {carregando ? (
          <EstadoCarregando rotulo="Carregando medicamentos…" />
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
            {vigentes.length === 0 ? (
              <EstadoVazio
                area="cuidados"
                titulo="Nenhum medicamento cadastrado"
                descricao={
                  podeGerenciar
                    ? "Adicione a programação quando houver orientação vigente."
                    : "Quando houver programação autorizada, ela aparece aqui."
                }
                acao={
                  podeGerenciar && !mostrarCadastro ? (
                    <Button onClick={() => setMostrarCadastro(true)}>
                      Adicionar medicamento
                    </Button>
                  ) : undefined
                }
              />
            ) : (
              <Stack
                gap="sm"
                component="ul"
                style={{ listStyle: "none", margin: 0, padding: 0 }}
              >
                {vigentes.map((m) => (
                  <Box component="li" key={m.id}>
                    <LinhaItem
                      icone={<IconeMedicamento />}
                      titulo={m.nome}
                      detalhe={resumoProgramacao(m)}
                      selo={
                        <SeloStatus tom={tomStatus(m.status)}>
                          {rotuloStatus(m.status)}
                        </SeloStatus>
                      }
                      acao="Ver detalhes"
                      onAbrir={() => {
                        setConfirmacao(null);
                        setSelecionado(m);
                      }}
                    />
                  </Box>
                ))}
              </Stack>
            )}

            {podeGerenciar && outros.length > 0 ? (
              <Accordion variant="contained" radius="md">
                <Accordion.Item value="outros">
                  <Accordion.Control>
                    Suspensos ou encerrados ({outros.length})
                  </Accordion.Control>
                  <Accordion.Panel>
                    <Stack gap="sm">
                      {outros.map((m) => (
                        <LinhaItem
                          key={m.id}
                          icone={<IconeMedicamento />}
                          titulo={m.nome}
                          detalhe={resumoProgramacao(m)}
                          selo={
                            <SeloStatus tom={tomStatus(m.status)}>
                              {rotuloStatus(m.status)}
                            </SeloStatus>
                          }
                          onAbrir={() => {
                            setConfirmacao(null);
                            setSelecionado(m);
                          }}
                        />
                      ))}
                    </Stack>
                  </Accordion.Panel>
                </Accordion.Item>
              </Accordion>
            ) : null}

            {podeGerenciar ? (
              <Stack gap="sm">
                {!mostrarCadastro ? (
                  vigentes.length > 0 ? (
                    <Button variant="light" onClick={() => setMostrarCadastro(true)}>
                      Adicionar medicamento
                    </Button>
                  ) : null
                ) : (
                  <CartaoSecao component="section">
                    <form onSubmit={aoCadastrarMedicamento}>
                      <Stack gap="sm">
                        <Title order={2}>Novo medicamento</Title>
                        <TextInput
                          id="cuidado-med-nome"
                          label="Nome"
                          value={nomeMed}
                          onChange={(e) => setNomeMed(e.currentTarget.value)}
                          required
                          error={
                            erroValidacao?.campo === "cuidado-med-nome"
                              ? erroValidacao.texto
                              : undefined
                          }
                        />
                        <NumberInput
                          id="cuidado-med-doses"
                          label="Doses ao dia"
                          value={dosesPorDia}
                          onChange={setDosesPorDia}
                          min={1}
                          max={24}
                          required
                          error={
                            erroValidacao?.campo === "cuidado-med-doses"
                              ? erroValidacao.texto
                              : undefined
                          }
                        />
                        <SegmentedControl
                          fullWidth
                          value={duracaoTipo}
                          onChange={(v) => setDuracaoTipo(v as "continua" | "dias")}
                          data={[
                            { label: "Uso contínuo", value: "continua" },
                            { label: "Por dias", value: "dias" },
                          ]}
                        />
                        {duracaoTipo === "dias" ? (
                          <NumberInput
                            id="cuidado-med-dias"
                            label="Quantidade de dias"
                            value={duracaoDias}
                            onChange={setDuracaoDias}
                            min={1}
                            required
                            error={
                              erroValidacao?.campo === "cuidado-med-dias"
                                ? erroValidacao.texto
                                : undefined
                            }
                          />
                        ) : null}

                        <Text size="sm" fw={500}>
                          Horários prescritos
                        </Text>
                        {horariosLista.map((horario, indice) => (
                          <SeletorHorarioDose
                            key={`horario-${indice}`}
                            indice={indice}
                            valor={horario}
                            modo={modosHorario[indice] ?? "cheia"}
                            onChange={atualizarHorario}
                            mensagemErro={
                              erroValidacao?.campo ===
                              `cuidado-med-horario-${indice}`
                                ? erroValidacao.texto
                                : undefined
                            }
                          />
                        ))}

                        <Accordion variant="separated" radius="md">
                          <Accordion.Item value="avancado">
                            <Accordion.Control>Opções avançadas</Accordion.Control>
                            <Accordion.Panel>
                              <Stack gap="sm">
                                <NumberInput
                                  id="cuidado-med-intervalo"
                                  label="Intervalo em horas (opcional)"
                                  description="Use só se a orientação disser algo como “a cada 8 horas”."
                                  value={intervaloHoras}
                                  onChange={setIntervaloHoras}
                                  min={1}
                                  max={24}
                                  allowDecimal={false}
                                  error={
                                    erroValidacao?.campo === "cuidado-med-intervalo"
                                      ? erroValidacao.texto
                                      : undefined
                                  }
                                />
                                <Button
                                  type="button"
                                  variant="light"
                                  onClick={aplicarSugestaoIntervalo}
                                >
                                  Sugerir horários para conferência
                                </Button>
                              </Stack>
                            </Accordion.Panel>
                          </Accordion.Item>
                        </Accordion>

                        <Checkbox
                          id="cuidado-med-conferidos"
                          checked={horariosConferidos}
                          onChange={(e) =>
                            setHorariosConferidos(e.currentTarget.checked)
                          }
                          label="Confirmei estes horários com a orientação vigente"
                          error={
                            erroValidacao?.campo === "cuidado-med-conferidos"
                              ? erroValidacao.texto
                              : undefined
                          }
                        />
                        {/* R2: sem a confirmação, o envio abre o pop-up de validação (CUI-V2-01). */}
                        <Button type="submit" loading={enviandoForm}>
                          Cadastrar e ativar
                        </Button>
                        <Button
                          type="button"
                          variant="subtle"
                          onClick={() => setMostrarCadastro(false)}
                          disabled={enviandoForm}
                        >
                          Cancelar
                        </Button>
                      </Stack>
                    </form>
                  </CartaoSecao>
                )}
              </Stack>
            ) : null}
          </>
        ) : null}

        <Drawer
          opened={Boolean(selecionado)}
          onClose={() => {
            if (!acaoGestao) {
              setSelecionado(null);
              setConfirmacao(null);
            }
          }}
          position={ehCelular ? "bottom" : "right"}
          title="Detalhes do medicamento"
          padding="md"
          size={ehCelular ? "auto" : "md"}
          // O painel fica fora do <main> no DOM: repete a leitura ampliada de Cuidados.
          style={varsLeituraCuidados}
          closeOnEscape={!acaoGestao}
          closeOnClickOutside={!acaoGestao}
        >
          {selecionado ? (
            <Stack gap="sm">
              <Text fw={600} size="lg">
                {selecionado.nome}
              </Text>
              <div>
                <SeloStatus tom={tomStatus(selecionado.status)}>
                  {rotuloStatus(selecionado.status)}
                </SeloStatus>
              </div>
              <Text size="sm">{resumoProgramacao(selecionado)}</Text>

              {podeGerenciar &&
              (selecionado.status === "ativo" ||
                selecionado.status === "rascunho") ? (
                confirmacao ? (
                  <Stack gap="sm">
                    <Text size="sm">
                      {confirmacao === "suspender"
                        ? "Suspender interrompe a programação vigente, sem apagar o histórico."
                        : "Encerrar finaliza a programação. O histórico é preservado."}
                    </Text>
                    <Button
                      // Tons com texto legível (≥ 4,5:1): `red`/`yellow` do Mantine ficavam abaixo.
                      color={confirmacao === "encerrar" ? "red.9" : "apoio"}
                      autoContrast
                      loading={acaoGestao}
                      onClick={() => void confirmarGestao()}
                    >
                      Confirmar{" "}
                      {confirmacao === "suspender" ? "suspensão" : "encerramento"}
                    </Button>
                    <Button
                      variant="subtle"
                      disabled={acaoGestao}
                      onClick={() => setConfirmacao(null)}
                    >
                      Voltar
                    </Button>
                  </Stack>
                ) : (
                  <Stack gap="xs">
                    <Button
                      variant="default"
                      onClick={() => setConfirmacao("suspender")}
                    >
                      Suspender
                    </Button>
                    <Button
                      variant="outline"
                      color="red.9"
                      onClick={() => setConfirmacao("encerrar")}
                    >
                      Encerrar
                    </Button>
                  </Stack>
                )
              ) : null}

              <Button
                variant="subtle"
                disabled={acaoGestao}
                onClick={() => {
                  setSelecionado(null);
                  setConfirmacao(null);
                }}
              >
                Fechar
              </Button>
            </Stack>
          ) : null}
        </Drawer>
      </Stack>
    </TelaCuidados>
  );
}

function SeletorHorarioDose({
  indice,
  valor,
  modo,
  onChange,
  mensagemErro,
}: {
  indice: number;
  valor: string;
  modo: "cheia" | "exato";
  onChange: (indice: number, valor: string, modo: "cheia" | "exato") => void;
  mensagemErro?: string;
}) {
  const valorSelect = modo === "exato" ? OPCAO_OUTRO : valor;
  const idCampo = `cuidado-med-horario-${indice}`;
  return (
    <Stack gap={6}>
      <Select
        id={idCampo}
        label={indice === 0 ? "Horário 1 (primeiro)" : `Horário ${indice + 1}`}
        data={[...HORAS_CHEIAS, { value: OPCAO_OUTRO, label: "Outro horário da prescrição" }]}
        value={valorSelect}
        onChange={(v) => {
          if (!v) return;
          if (v === OPCAO_OUTRO) {
            onChange(indice, valor.endsWith(":00") ? `${valor.slice(0, 2)}:30` : valor, "exato");
          } else {
            onChange(indice, v, "cheia");
          }
        }}
        searchable
        required
        error={mensagemErro}
      />
      {modo === "exato" ? (
        <TextInput
          id={`${idCampo}-exato`}
          label="Horário exato da prescrição"
          type="time"
          value={valor}
          onChange={(e) =>
            onChange(indice, normalizarHoraInput(e.currentTarget.value), "exato")
          }
          required
          error={Boolean(mensagemErro)}
        />
      ) : null}
    </Stack>
  );
}

function resumoProgramacao(m: MedicamentoLista) {
  const prog = m.programacoes?.[0];
  const horarios = Array.isArray(prog?.horarios)
    ? (prog.horarios as string[])
    : [];
  const duracao =
    prog?.duracaoTipo === "dias" && prog.duracaoDias
      ? plural(prog.duracaoDias, "dia", "dias")
      : "uso contínuo";
  const parteHorarios =
    horarios.length > 0 ? horarios.join(" · ") : "Horários não informados";
  return `${parteHorarios} · ${duracao}`;
}

function tomStatus(status: string): TomSelo {
  if (status === "ativo") return "sucesso";
  if (status === "suspenso") return "atencao";
  return "neutro";
}

function rotuloStatus(status: string) {
  if (status === "ativo") return "Ativo";
  if (status === "rascunho") return "Rascunho";
  if (status === "suspenso") return "Suspenso";
  if (status === "encerrado") return "Encerrado";
  return status;
}

function normalizarHoraInput(valor: string): string {
  const m = valor.trim().match(/^(\d{2}):(\d{2})/);
  return m ? `${m[1]}:${m[2]}` : valor.trim();
}

function sugerirHorariosPorIntervalo(
  primeiro: string,
  doses: number,
  intervaloHoras: number,
): string[] {
  const [hStr, mStr] = primeiro.split(":");
  const baseMin = Number(hStr) * 60 + Number(mStr);
  if (!Number.isFinite(baseMin)) return Array.from({ length: doses }, () => "");
  return Array.from({ length: doses }, (_, i) => {
    const total = (baseMin + i * intervaloHoras * 60) % (24 * 60);
    const hh = String(Math.floor(total / 60)).padStart(2, "0");
    const mm = String(total % 60).padStart(2, "0");
    return `${hh}:${mm}`;
  });
}
