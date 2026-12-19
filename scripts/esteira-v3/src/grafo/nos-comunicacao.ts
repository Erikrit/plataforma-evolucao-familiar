import { aceitarResposta, envelopeSemComando, referenciasPermitidas } from "../contrato/politica.ts";
import { RegistroReplayMock } from "../contrato/politica.ts";
import {
  autoridadePreservada,
  envelopeConfereRota,
  evidenciasComHash,
  requisitoPresente,
  saldoCompativel,
  type RotaEnvelope,
} from "../comunicacao/autoridade.ts";
import {
  validarCenario,
  type CenarioComunicacao,
} from "../comunicacao/cenario.ts";
import { criarExecutoresMock, type PapelMock } from "../efeitos/executores-mock.ts";
import { obterPonte } from "../ponte/index.ts";
import type { EstadoBloco } from "../ponte/tipos.ts";
import { ponteirosDe } from "./estado.ts";
import type { EstadoComunicacaoTipo } from "./estado-comunicacao.ts";

export type DependenciasComunicacao = {
  replay: RegistroReplayMock;
  orcamento: EstadoBloco;
  invocacoesMock: number;
  cenario: CenarioComunicacao | null;
  configCongelada: boolean;
  sessoesPorPapel: { DEV: number; CONSELHO: number; DIAGNOSTICO: number };
  ctMontado: unknown;
};

const MS_MOCK = 1_000;

export async function criarDependenciasComunicacao(): Promise<DependenciasComunicacao> {
  const ponte = await obterPonte();
  const config = ponte.antiLoop.congelarConfig({});
  if (!config) {
    throw new Error("CONFIG_INVALIDA");
  }
  return {
    replay: new RegistroReplayMock(),
    orcamento: ponte.antiLoop.novoBloco(config),
    invocacoesMock: 0,
    cenario: null,
    configCongelada: true,
    sessoesPorPapel: { DEV: 0, CONSELHO: 0, DIAGNOSTICO: 0 },
    ctMontado: null,
  };
}

function parar(
  estado: EstadoComunicacaoTipo,
  motivo: string,
  destino: string | null = null,
  extra: Partial<EstadoComunicacaoTipo> = {},
): Partial<EstadoComunicacaoTipo> {
  return {
    fase: "PARADA",
    motivoParada: motivo,
    destinoParada: destino,
    proxima: "PARADA",
    fim: true,
    conclusaoReal: false,
    decisoes: [
      ...estado.decisoes,
      { origem: "CONTROLADOR", acao: "PARAR", motivo },
    ],
    ...extra,
  };
}

async function garantirConfig(
  deps: DependenciasComunicacao,
  limites: Record<string, number> | undefined,
): Promise<{ ok: true } | { ok: false; motivo: string }> {
  if (!limites) return { ok: true };
  if (deps.orcamento.sessoes > 0 || deps.orcamento.tickets.length > 0) {
    return { ok: true };
  }
  const ponte = await obterPonte();
  const config = ponte.antiLoop.congelarConfig(limites);
  if (!config) return { ok: false, motivo: "CONFIG_INVALIDA" };
  deps.orcamento = ponte.antiLoop.novoBloco(config);
  deps.configCongelada = true;
  return { ok: true };
}

export async function noPreflightComunicacao(
  estado: EstadoComunicacaoTipo,
  deps: DependenciasComunicacao,
  bruto: unknown,
): Promise<Partial<EstadoComunicacaoTipo>> {
  const v = validarCenario(bruto);
  if (!v.ok) return parar(estado, v.motivo);
  const cenario = v.valor;
  deps.cenario = cenario;
  deps.ctMontado = null;

  const cfg = await garantirConfig(deps, cenario.limites);
  if (!cfg.ok) return parar(estado, cfg.motivo);

  const cmd = envelopeSemComando(cenario.envelope);
  if (!cmd.ok) return parar(estado, cmd.motivo);
  const refs = referenciasPermitidas(cenario.envelope.referencias);
  if (!refs.ok) return parar(estado, refs.motivo);
  const req = requisitoPresente(cenario.envelope);
  if (!req.ok) return parar(estado, req.motivo);

  const ponte = await obterPonte();
  const teto = Number(deps.orcamento.config.correcoes ?? ponte.roteamento.LIMITES.correcoes);
  const saldo = saldoCompativel(cenario.envelope, teto);
  if (!saldo.ok) return parar(estado, saldo.motivo);

  const emitido = deps.replay.emitir(cenario.envelope.solicitacaoId);
  if (!emitido.ok) return parar(estado, "REPLAY_REJEITADO");
  const aceito = deps.replay.aceitarEntrada(cenario.envelope.solicitacaoId);
  if (!aceito.ok) return parar(estado, aceito.motivo);

  return {
    envelope: cenario.envelope,
    ponteiros: ponteirosDe(cenario.envelope),
    fase: "CLASSIFICAR",
    proxima: "CLASSIFICAR",
    motivoParada: null,
    destinoParada: null,
    executor: "falso",
    conclusaoReal: false,
  };
}

export async function noClassificar(
  estado: EstadoComunicacaoTipo,
  deps: DependenciasComunicacao,
): Promise<Partial<EstadoComunicacaoTipo>> {
  const cenario = deps.cenario;
  if (!cenario || !estado.envelope) return parar(estado, "ESTADO_AUSENTE");
  const ponte = await obterPonte();
  const gatilho = cenario.gatilho;

  if (gatilho.tipo === "DUVIDA") {
    if (!ponte.roteamento.duvidaBemFormada(gatilho.duvida)) {
      return parar(estado, "DUVIDA_MALFORMADA");
    }
    const classif = ponte.roteamento.classificarDuvida({
      ticket: cenario.ticketTexto,
      duvida: gatilho.duvida,
    });
    const rota = {
      saida: String(classif.saida ?? classif.acao ?? ""),
      acao: String(classif.acao ?? classif.saida ?? ""),
      ...(typeof classif.motivo === "string" ? { motivo: classif.motivo } : {}),
      ...(typeof classif.destino === "string" ? { destino: classif.destino } : {}),
      abreCt: classif.abreCt === true,
      ...(typeof classif.dono === "string" ? { dono: classif.dono } : {}),
    };
    if (classif.saida === "ESTEIRA_VIGENTE") {
      return parar(estado, "ESTEIRA_VIGENTE", null, { rota });
    }
    if (classif.saida === "PARAR" || classif.acao === "PARAR") {
      const destinoHumano =
        classif.destino === "PRESIDENTE" || classif.saida === "PRESIDENTE";
      if (destinoHumano) {
        const classeOk =
          cenario.envelope.classe === "L3" || cenario.envelope.classe === "ACEITE";
        if (!classeOk) return parar(estado, "CLASSE_DIVERGENTE", "PRESIDENTE", { rota });
      }
      return parar(
        estado,
        String(classif.motivo ?? "DUVIDA_INVALIDA"),
        destinoHumano ? "PRESIDENTE" : (classif.destino ?? null),
        { rota },
      );
    }
    if (classif.saida === "DECIDIR_NO_TICKET") {
      const papel = envelopeConfereRota(cenario.envelope, {
        origem: "DEV",
        destino: "DEV",
        classes: ["TECNICA", "GOVERNANCA"],
        exigeCt: false,
      });
      if (!papel.ok) return parar(estado, papel.motivo, null, { rota });
      return {
        fase: "DEV",
        proxima: "DEV",
        rota,
        decisoes: [...estado.decisoes, { origem: "CLASSIFICAR", acao: "DECIDIR_NO_TICKET" }],
      };
    }
    if (classif.saida === "CT_CURTO") {
      const papel = envelopeConfereRota(cenario.envelope, {
        origem: "DEV",
        destino: "CONSELHO",
        classes: ["GOVERNANCA"],
        exigeCt: true,
      });
      if (!papel.ok) return parar(estado, papel.motivo, null, { rota });
      const ct = ponte.antiLoop.registrarCt(deps.orcamento, cenario.envelope.ticket);
      if (ct.acao === "PARAR") {
        return parar(estado, ct.motivo ?? "LIMITE_CT", ct.destino ?? "OPERADOR", { rota });
      }
      const montado = ponte.roteamento.montarCtCurto({
        ticket: cenario.envelope.ticket,
        pergunta: gatilho.duvida.texto,
        opcoes: gatilho.duvida.opcoes,
        requisito: gatilho.duvida.requisito,
        dono: classif.dono ?? "diretor-produto",
        areasAfetadas: [],
        criaPadrao: false,
        pareceresValidos: [],
      }) as { acao?: string; motivo?: string };
      if (montado.acao === "PARAR") {
        return parar(estado, montado.motivo ?? "CT_INVALIDO", null, { rota });
      }
      deps.ctMontado = montado;
      return {
        fase: "CONSELHO",
        proxima: "CONSELHO",
        rota,
        decisoes: [...estado.decisoes, { origem: "CLASSIFICAR", acao: "CT_CURTO" }],
      };
    }
    if (classif.saida === "DIAGNOSTICO_TECNICO") {
      const papel = envelopeConfereRota(cenario.envelope, {
        origem: "DEV",
        destino: "DEV",
        classes: ["TECNICA"],
        exigeCt: false,
      });
      if (!papel.ok) return parar(estado, papel.motivo, null, { rota });
      return {
        fase: "DIAGNOSTICO",
        proxima: "DIAGNOSTICO",
        rota,
        decisoes: [...estado.decisoes, { origem: "CLASSIFICAR", acao: "DIAGNOSTICO_TECNICO" }],
      };
    }
    return parar(estado, "CLASSIFICACAO_INCONCLUSIVA", null, { rota });
  }

  const roteado = ponte.roteamento.rotearEvento(gatilho.evento);
  const rota = {
    acao: String(roteado.acao),
    saida: String(roteado.acao),
    ...(roteado.motivo ? { motivo: roteado.motivo } : {}),
    ...(roteado.destino ? { destino: roteado.destino } : {}),
  };
  if (roteado.acao === "PARAR") {
    const destino =
      roteado.destino ??
      (roteado.motivo === "DECISAO_HUMANA" || roteado.motivo === "CRITERIO_EM_EXECUCAO"
        ? "PRESIDENTE"
        : null);
    if (gatilho.evento.tipo === "SEGURANCA" && cenario.envelope.classe !== "SEGURANCA") {
      return parar(estado, "CLASSE_DIVERGENTE", destino, { rota });
    }
    if (
      (gatilho.evento.tipo === "L3" || gatilho.evento.tipo === "ACEITE") &&
      cenario.envelope.classe !== "L3" &&
      cenario.envelope.classe !== "ACEITE"
    ) {
      return parar(estado, "CLASSE_DIVERGENTE", "PRESIDENTE", { rota });
    }
    return parar(estado, roteado.motivo ?? "ROTEAMENTO_PARAR", destino, { rota });
  }
  const conferir = (rotaEnv: RotaEnvelope) => envelopeConfereRota(cenario.envelope, rotaEnv);

  if (roteado.acao === "DESENVOLVIMENTO") {
    const papel = conferir({
      origem: "DEV",
      destino: "DEV",
      classes: ["TECNICA"],
      exigeCt: false,
    });
    if (!papel.ok) return parar(estado, papel.motivo, null, { rota });
    return {
      fase: "DEV",
      proxima: "DEV",
      rota,
      decisoes: [...estado.decisoes, { origem: "CLASSIFICAR", acao: "DESENVOLVIMENTO" }],
    };
  }
  if (roteado.acao === "DIAGNOSTICO_LOCAL") {
    const papel = conferir({
      origem: "DEV",
      destino: "DEV",
      classes: ["AMBIENTE"],
      exigeCt: false,
    });
    if (!papel.ok) return parar(estado, papel.motivo, null, { rota });
    return {
      fase: "DIAGNOSTICO",
      proxima: "DIAGNOSTICO",
      rota,
      decisoes: [...estado.decisoes, { origem: "CLASSIFICAR", acao: "DIAGNOSTICO_LOCAL" }],
    };
  }
  if (roteado.acao === "CONSELHO") {
    const papel = conferir({
      origem: "DEV",
      destino: "CONSELHO",
      classes: ["GOVERNANCA"],
      exigeCt: true,
    });
    if (!papel.ok) return parar(estado, papel.motivo, null, { rota });
    const ct = ponte.antiLoop.registrarCt(deps.orcamento, cenario.envelope.ticket);
    if (ct.acao === "PARAR") {
      return parar(estado, ct.motivo ?? "LIMITE_CT", ct.destino ?? "OPERADOR", { rota });
    }
    return {
      fase: "CONSELHO",
      proxima: "CONSELHO",
      rota,
      decisoes: [...estado.decisoes, { origem: "CLASSIFICAR", acao: "CONSELHO" }],
    };
  }
  if (roteado.acao === "VERIFICACAO_INDEPENDENTE") {
    const papel = conferir({
      origem: "DEV",
      destino: "DEV",
      classes: ["TECNICA"],
      exigeCt: false,
    });
    if (!papel.ok) return parar(estado, papel.motivo, null, { rota });
    return {
      fase: "DEV",
      proxima: "DEV",
      rota,
      decisoes: [
        ...estado.decisoes,
        { origem: "CLASSIFICAR", acao: "VERIFICACAO_INDEPENDENTE" },
      ],
    };
  }
  if (roteado.acao === "CT_CURTO") {
    const papel = conferir({
      origem: "DEV",
      destino: "CONSELHO",
      classes: ["GOVERNANCA"],
      exigeCt: true,
    });
    if (!papel.ok) return parar(estado, papel.motivo, null, { rota });
    const ct = ponte.antiLoop.registrarCt(deps.orcamento, cenario.envelope.ticket);
    if (ct.acao === "PARAR") {
      return parar(estado, ct.motivo ?? "LIMITE_CT", ct.destino ?? "OPERADOR", { rota });
    }
    return {
      fase: "CONSELHO",
      proxima: "CONSELHO",
      rota,
      decisoes: [...estado.decisoes, { origem: "CLASSIFICAR", acao: "CT_CURTO" }],
    };
  }
  return parar(estado, "EVENTO_DESCONHECIDO", null, { rota });
}

async function invocarPapel(
  estado: EstadoComunicacaoTipo,
  deps: DependenciasComunicacao,
  papel: PapelMock,
  papelOrcamento: "DEV" | "CONSELHO" | "DIAGNOSTICO",
): Promise<Partial<EstadoComunicacaoTipo>> {
  const cenario = deps.cenario;
  const env = estado.envelope;
  if (!cenario || !env) return parar(estado, "ESTADO_AUSENTE");
  const ponte = await obterPonte();
  const inicio = ponte.antiLoop.iniciarSessao(deps.orcamento, {
    ticket: env.ticket,
    papel: papelOrcamento,
  });
  if (inicio.acao === "PARAR") {
    return parar(estado, inicio.motivo ?? "LIMITE", inicio.destino ?? "OPERADOR");
  }
  deps.sessoesPorPapel[papelOrcamento] += 1;

  const exec = criarExecutoresMock(cenario.roteiro);
  deps.invocacoesMock += 1;
  const bruto = exec.invocar(papel);
  if (bruto && typeof bruto === "object" && "__ausente" in (bruto as object)) {
    return parar(estado, "ROTEIRO_AUSENTE");
  }

  const aut = autoridadePreservada(bruto);
  if (!aut.ok) return parar(estado, aut.motivo);

  const aceita = aceitarResposta(env, bruto);
  if (!aceita.ok) return parar(estado, aceita.motivo);

  const falhas = cenario.falhas ?? [];
  const registro = ponte.antiLoop.registrarSessao(deps.orcamento, {
    ticket: env.ticket,
    papel: papelOrcamento,
    ms: MS_MOCK,
    evidencia: { falhas },
    semEvidencia: papelOrcamento !== "DEV",
  });
  if (registro.acao === "PARAR") {
    return parar(estado, registro.motivo ?? "ORCAMENTO", registro.destino ?? "OPERADOR", {
      resultadoDev: aceita.valor,
      decisoes: [
        ...estado.decisoes,
        { origem: papel, acao: "EXECUTOR_FALSO" },
      ],
    });
  }

  return {
    resultadoDev: aceita.valor,
    executor: "falso",
    decisoes: [...estado.decisoes, { origem: papel, acao: "EXECUTOR_FALSO" }],
    proxima: "POS_" + papel,
    fase: papel,
  };
}

export async function noDevComunicacao(
  estado: EstadoComunicacaoTipo,
  deps: DependenciasComunicacao,
): Promise<Partial<EstadoComunicacaoTipo>> {
  return invocarPapel(estado, deps, "DEV", "DEV");
}

export async function noConselho(
  estado: EstadoComunicacaoTipo,
  deps: DependenciasComunicacao,
): Promise<Partial<EstadoComunicacaoTipo>> {
  return invocarPapel(estado, deps, "CONSELHO", "CONSELHO");
}

export async function noDiagnostico(
  estado: EstadoComunicacaoTipo,
  deps: DependenciasComunicacao,
): Promise<Partial<EstadoComunicacaoTipo>> {
  return invocarPapel(estado, deps, "DIAGNOSTICO", "DIAGNOSTICO");
}

function resultadoDe(estado: EstadoComunicacaoTipo): string | null {
  const r = estado.resultadoDev;
  if (!r || typeof r !== "object") return null;
  const resultado = (r as { resultado?: unknown }).resultado;
  return typeof resultado === "string" ? resultado : null;
}

export async function noPosPapel(
  estado: EstadoComunicacaoTipo,
  deps: DependenciasComunicacao,
): Promise<Partial<EstadoComunicacaoTipo>> {
  if (estado.fim) return {};
  const resultado = resultadoDe(estado);
  if (!resultado) return parar(estado, "RESULTADO_INVALIDO");
  const ponte = await obterPonte();
  const cenario = deps.cenario;
  const confirmado =
    cenario?.gatilho.tipo === "EVENTO" &&
    cenario.gatilho.evento.tipo === "GATE" &&
    cenario.gatilho.evento.status === "BLOCKED" &&
    cenario.gatilho.evento.ambienteConfirmado === true;

  if (resultado === "QUESTAO_L3" || resultado === "ACEITE_PENDENTE") {
    const ev = ponte.roteamento.rotearEvento({
      tipo: resultado === "ACEITE_PENDENTE" ? "ACEITE" : "L3",
    });
    return parar(estado, ev.motivo ?? "DECISAO_HUMANA", "PRESIDENTE");
  }
  if (resultado === "IMPEDIMENTO_SEGURANCA") {
    const ev = ponte.roteamento.rotearEvento({ tipo: "SEGURANCA" });
    return parar(estado, ev.motivo ?? "SEGURANCA");
  }
  if (resultado === "IMPEDIMENTO_OPERACIONAL") {
    const ev = ponte.roteamento.rotearEvento({ tipo: "OPERACIONAL" });
    return parar(estado, ev.motivo ?? "OPERACIONAL");
  }
  if (resultado === "IMPEDIMENTO_AMBIENTE") {
    const ev = ponte.roteamento.rotearEvento({
      tipo: "GATE",
      status: "BLOCKED",
      ambienteConfirmado: confirmado,
    });
    if (ev.acao === "PARAR") {
      return parar(estado, ev.motivo ?? "BLOQUEIO_NAO_CLASSIFICADO");
    }
    if (estado.fase === "DIAGNOSTICO" || estado.proxima === "POS_DIAGNOSTICO") {
      return parar(estado, "IMPEDIMENTO_AMBIENTE");
    }
    return {
      fase: "DIAGNOSTICO",
      proxima: "DIAGNOSTICO",
      decisoes: [...estado.decisoes, { origem: "POS", acao: String(ev.acao) }],
    };
  }
  if (resultado === "IMPEDIMENTO_TECNICO") {
    const ev = ponte.roteamento.rotearEvento({ tipo: "GATE", status: "FAIL" });
    return parar(estado, "IMPEDIMENTO_TECNICO", null, {
      decisoes: [
        ...estado.decisoes,
        { origem: "POS", acao: String(ev.acao) },
      ],
    });
  }
  if (resultado === "PROPOSTA_L1_L2") {
    if (estado.proxima === "POS_CONSELHO" || estado.fase === "CONSELHO") {
      return {
        fase: "DEV",
        proxima: "DEV",
        decisoes: [...estado.decisoes, { origem: "CONSELHO", acao: "PROPOSTA_L1_L2" }],
      };
    }
    return {
      fase: "FIM",
      proxima: "FIM",
      fim: true,
      conclusaoReal: false,
      registroMock: {
        tipo: "TICKET",
        mock: true,
        resumo: "decisao registrada no ticket ficticio",
      },
      decisoes: [...estado.decisoes, { origem: "DEV", acao: "REGISTRO_MOCK" }],
    };
  }
  if (resultado === "CANDIDATO_TECNICO") {
    const ev = ponte.roteamento.rotearEvento({ tipo: "GATE", status: "PASS" });
    return {
      fase: "VERIFICACAO",
      proxima: "VERIFICACAO",
      decisoes: [
        ...estado.decisoes,
        { origem: "DEV", acao: "CANDIDATO_TECNICO" },
        { origem: "POS", acao: String(ev.acao) },
      ],
    };
  }
  return parar(estado, "RESULTADO_INVALIDO");
}

export async function noVerificacaoComunicacao(
  estado: EstadoComunicacaoTipo,
  deps: DependenciasComunicacao,
): Promise<Partial<EstadoComunicacaoTipo>> {
  const cenario = deps.cenario;
  const env = estado.envelope;
  if (!cenario || !env) return parar(estado, "ESTADO_AUSENTE");
  const hashes = evidenciasComHash(env);
  if (!hashes.ok) return parar(estado, hashes.motivo);
  const ver = cenario.verificador;
  if (!ver) return parar(estado, "VERIFICADOR_AUSENTE");
  if (ver.independente !== true) return parar(estado, "VERIFICADOR_NAO_INDEPENDENTE");

  const ponte = await obterPonte();
  if (ver.status === "BLOCKED") {
    const rota = ponte.roteamento.rotearEvento({ tipo: "VERIFICADOR", status: "BLOCKED" });
    return parar(estado, rota.motivo ?? "VERIFICACAO_INCONCLUSIVA", null, {
      resultadoVerificacao: "BLOCKED_MOCK",
    });
  }
  if (ver.status === "FAIL") {
    const aplicado = ponte.antiLoop.aplicarEvento(deps.orcamento, {
      tipo: "VERIFICADOR",
      ticket: env.ticket,
      status: "FAIL",
      evidencia: { falhas: ver.falhas ?? cenario.falhas ?? [] },
    });
    const rota = ponte.roteamento.rotearEvento({ tipo: "VERIFICADOR", status: "FAIL" });
    if (aplicado.acao === "PARAR") {
      return parar(estado, aplicado.motivo ?? "SEM_PROGRESSO", aplicado.destino ?? "OPERADOR", {
        resultadoVerificacao: "FAIL_MOCK",
        decisoes: [
          ...estado.decisoes,
          { origem: "VERIFICACAO", acao: "FAIL_MOCK" },
        ],
      });
    }
    return {
      fase: "DEV",
      proxima: "DEV",
      resultadoVerificacao: "FAIL_MOCK",
      conclusaoReal: false,
      decisoes: [
        ...estado.decisoes,
        { origem: "VERIFICACAO", acao: String(rota.acao) },
      ],
    };
  }

  const rota = ponte.roteamento.rotearEvento({ tipo: "VERIFICADOR", status: "PASS" });
  return {
    fase: "FIM",
    proxima: "FIM",
    fim: true,
    conclusaoReal: false,
    resultadoVerificacao: "PASS_MOCK",
    decisoes: [
      ...estado.decisoes,
      { origem: "VERIFICACAO", acao: String(rota.acao) },
      { origem: "VERIFICACAO", acao: "PASS_MOCK" },
    ],
  };
}
