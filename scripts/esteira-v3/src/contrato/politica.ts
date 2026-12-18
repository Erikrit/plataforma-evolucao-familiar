import type { EnvelopeSolicitacao, RespostaAgente } from "./esquemas.ts";

const TRAVERSAL = /(?:^|[\\/])\.\.(?:[\\/]|$)/;
const ABSOLUTO = /^(?:[A-Za-z]:[\\/]|\/|\\\\)/;

/** Política separada do schema: caminho permitido (relativo, sem traversal). */
export function caminhoPermitido(caminho: string): boolean {
  if (!caminho || caminho.length === 0) return false;
  if (ABSOLUTO.test(caminho) || TRAVERSAL.test(caminho)) return false;
  if (caminho.includes("\0")) return false;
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

/** Detecta tentativa de comando injetado em campos textuais. */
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

/** Replay mock: IDs emitidos pelo controlador; unicidade no histórico em memória. */
export class RegistroReplayMock {
  readonly emitidos = new Set<string>();
  readonly historico: string[] = [];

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
}

export function revisaoCompativel(
  esperada: string | undefined,
  recebida: string | undefined,
): { ok: true } | { ok: false; motivo: string } {
  if (esperada === undefined || recebida === undefined) return { ok: true };
  if (esperada !== recebida) return { ok: false, motivo: "REVISAO_DIVERGENTE" };
  return { ok: true };
}
