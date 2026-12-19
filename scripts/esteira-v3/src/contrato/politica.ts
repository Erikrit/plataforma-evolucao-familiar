import type { EnvelopeSolicitacao, RespostaAgente } from "./esquemas.ts";
import { validarResposta } from "./esquemas.ts";

const TRAVERSAL = /(?:^|[\\/])\.\.(?:[\\/]|$)/;
const CAMINHO_RELATIVO = /^[A-Za-z0-9._\-/]+$/;

/** Política separada do schema: caminho permitido (relativo, sem traversal, sem âncora Windows). */
export function caminhoPermitido(caminho: string): boolean {
  if (!caminho || caminho.length === 0) return false;
  if (caminho.includes("\0")) return false;
  if (/^[A-Za-z]:/.test(caminho)) return false;
  if (caminho.startsWith("/") || caminho.startsWith("\\")) return false;
  if (caminho.includes("\\")) return false;
  if (TRAVERSAL.test(caminho)) return false;
  if (!CAMINHO_RELATIVO.test(caminho)) return false;
  return true;
}

export function referenciasPermitidas(
  refs: Array<{ caminho: string }>,
): { ok: true } | { ok: false; motivo: string } {
  for (const r of refs) {
    if (!caminhoPermitido(r.caminho)) {
      return { ok: false, motivo: "REFERENCIA_CAMINHO_INVALIDO" };
    }
  }
  return { ok: true };
}

/** Detecta tentativa de comando injetado em campos textuais. Não é sandbox. */
export function contemComandoInjetado(texto: string): boolean {
  return /(?:^|[\s;`|$])(?:rm\s|del\s|curl\s|wget\s|powershell\b|cmd\.exe|\/bin\/sh|node\s+-e\b|npm\s+publish\b)/i.test(
    texto,
  );
}

export function envelopeSemComando(
  env: EnvelopeSolicitacao,
): { ok: true } | { ok: false; motivo: string } {
  const campos = [env.objetivo, env.limites, env.ct?.problema, env.ct?.proposta, env.ct?.justificativa];
  for (const c of campos) {
    if (c && contemComandoInjetado(c)) {
      return { ok: false, motivo: "COMANDO_INJETADO" };
    }
  }
  return { ok: true };
}

/** Correlação e eco: resposta deve espelhar IDs/sequência do envelope. */
export function correlacaoValida(
  env: EnvelopeSolicitacao,
  resp: RespostaAgente,
): { ok: true } | { ok: false; motivo: string } {
  if (resp.solicitacaoId !== env.solicitacaoId) return { ok: false, motivo: "SOLICITACAO_DIVERGENTE" };
  if (resp.correlacaoId !== env.correlacaoId) return { ok: false, motivo: "CORRELACAO_DIVERGENTE" };
  if (resp.sessaoId !== env.sessaoId) return { ok: false, motivo: "SESSAO_DIVERGENTE" };
  if (resp.sequencia !== env.sequencia) return { ok: false, motivo: "SEQUENCIA_DIVERGENTE" };
  return { ok: true };
}

export type SnapshotReplay = {
  emitidos: string[];
  historico: string[];
};

/** Replay mock: IDs emitidos pelo controlador; unicidade no histórico em memória. */
export class RegistroReplayMock {
  readonly emitidos = new Set<string>();
  readonly historico: string[] = [];

  snapshot(): SnapshotReplay {
    return { emitidos: [...this.emitidos], historico: [...this.historico] };
  }

  static restaurar(s: SnapshotReplay): RegistroReplayMock {
    const r = new RegistroReplayMock();
    for (const id of s.emitidos) r.emitidos.add(id);
    r.historico.push(...s.historico);
    return r;
  }

  emitir(id: string): { ok: true } | { ok: false; motivo: string } {
    if (this.emitidos.has(id)) {
      return { ok: false, motivo: "REPLAY_ID_DUPLICADO" };
    }
    this.emitidos.add(id);
    this.historico.push(id);
    return { ok: true };
  }

  aceitarEntrada(id: string): { ok: true } | { ok: false; motivo: string } {
    if (!this.emitidos.has(id)) {
      return { ok: false, motivo: "ID_NAO_EMITIDO" };
    }
    const visto = this.historico.filter((x) => x === id).length;
    if (visto > 0 && this.historico.includes(`usado:${id}`)) {
      return { ok: false, motivo: "REPLAY_REJEITADO" };
    }
    this.historico.push(`usado:${id}`);
    return { ok: true };
  }

  aceitarResposta(chave: string): { ok: true } | { ok: false; motivo: string } {
    if (this.historico.includes(`resp:${chave}`)) {
      return { ok: false, motivo: "REPLAY_RESPOSTA" };
    }
    this.historico.push(`resp:${chave}`);
    return { ok: true };
  }
}

export function chaveResposta(resp: {
  solicitacaoId: string;
  sessaoId: string;
  sequencia: number;
}): string {
  return `${resp.solicitacaoId}|${resp.sessaoId}|${resp.sequencia}`;
}

export function revisaoCompativel(
  esperada: string | undefined,
  recebida: string | undefined,
): { ok: true } | { ok: false; motivo: string } {
  if (esperada === undefined) return { ok: true };
  if (recebida === undefined) return { ok: false, motivo: "REVISAO_AUSENTE" };
  if (esperada !== recebida) return { ok: false, motivo: "REVISAO_DIVERGENTE" };
  return { ok: true };
}

function caminhosConhecidos(env: EnvelopeSolicitacao): Set<string> {
  return new Set([
    ...env.referencias.map((r) => r.caminho),
    ...env.evidencias.map((e) => e.caminho),
  ]);
}

/** Schema + correlação + caminho + revisão + referência. Falha fecha; não aprova omissão. */
export function aceitarResposta(
  env: EnvelopeSolicitacao,
  bruto: unknown,
): { ok: true; valor: RespostaAgente } | { ok: false; motivo: string } {
  const v = validarResposta(bruto);
  if (!v.ok) return v;
  const corr = correlacaoValida(env, v.valor);
  if (!corr.ok) return corr;
  const refs = referenciasPermitidas(v.valor.referencias);
  if (!refs.ok) return refs;

  const conhecidos = caminhosConhecidos(env);
  for (const r of v.valor.referencias) {
    if (!conhecidos.has(r.caminho)) {
      return { ok: false, motivo: "REFERENCIA_DIVERGENTE" };
    }
  }

  for (const esperada of env.referencias) {
    if (!esperada.revisao) continue;
    const recebida = v.valor.referencias.find((r) => r.caminho === esperada.caminho);
    if (!recebida) return { ok: false, motivo: "REFERENCIA_DIVERGENTE" };
    const rev = revisaoCompativel(esperada.revisao, recebida.revisao);
    if (!rev.ok) return rev;
  }

  return { ok: true, valor: v.valor };
}
