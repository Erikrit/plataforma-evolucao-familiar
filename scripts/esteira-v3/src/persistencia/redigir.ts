const SENSIVEL = /(LANGSMITH_|LANGCHAIN_|LANGGRAPH_|TOKEN|SECRET|PASSWORD|API[_-]?KEY|AUTHORIZATION)/i;

export function redigirTexto(valor: string): string {
  return valor.replace(
    /(LANGSMITH_[A-Z0-9_]+|LANGCHAIN_[A-Z0-9_]+|LANGGRAPH_[A-Z0-9_]+|TOKEN|SECRET|PASSWORD|API[_-]?KEY)\s*[:=]\s*\S+/gi,
    "$1=[redigido]",
  );
}

export function contemSegredoAparente(valor: string): boolean {
  return SENSIVEL.test(valor) && /[:=]\s*\S+/.test(valor);
}

export function metadadosRedigidos(meta: {
  execucaoId: string;
  threadId: string;
  ticket: string;
  status: string;
  terminoEm: number | null;
  versaoEstado: number;
  referenciaAceite: boolean;
  referenciaIncidente: boolean;
}): Record<string, unknown> {
  return {
    execucaoId: meta.execucaoId,
    threadId: meta.threadId,
    ticket: meta.ticket,
    status: meta.status,
    terminoEm: meta.terminoEm,
    versaoEstado: meta.versaoEstado,
    referenciaAceite: meta.referenciaAceite,
    referenciaIncidente: meta.referenciaIncidente,
  };
}
