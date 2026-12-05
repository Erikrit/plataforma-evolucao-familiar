/** Mapa fechado de rótulos (espelha a API; LAN-SUG-03). */
export const TELAS_ORIGEM = [
  "Início",
  "Cuidados · Rotina",
  "Cuidados · Medicamentos",
  "Cuidados · Consultas e exames",
  "Desenvolvimento · Biblioteca",
  "Desenvolvimento · Jogos",
  "Desenvolvimento · Recompensas",
  "Desenvolvimento · Cadastros",
  "Histórico",
  "Resumo",
  "Gestão da família",
  "Como funciona",
  "Enviar sugestão",
  "Configurações",
  "Outra tela",
] as const;

export type TelaOrigem = (typeof TELAS_ORIGEM)[number];

const CONJUNTO = new Set<string>(TELAS_ORIGEM);

export function ehTelaOrigemValida(valor: string): valor is TelaOrigem {
  return CONJUNTO.has(valor);
}

/** Resolve o rótulo a partir do pathname atual (sem slug nem ids). */
export function rotuloTelaDePathname(pathname: string): TelaOrigem {
  const caminho = pathname.replace(/^\/f\/[^/]+/, "") || "/";

  if (caminho === "/" || caminho === "") return "Início";
  if (caminho.includes("/enviar-sugestao")) return "Enviar sugestão";
  if (caminho.includes("/como-funciona")) return "Como funciona";
  if (caminho.includes("/gerenciar-familia")) return "Gestão da família";
  if (caminho.includes("/cuidados/medicamentos")) return "Cuidados · Medicamentos";
  if (caminho.includes("/cuidados/consultas")) {
    return "Cuidados · Consultas e exames";
  }
  if (/\/cuidados\/?$/.test(caminho) || caminho.endsWith("/cuidados")) {
    return "Cuidados · Rotina";
  }
  if (caminho.includes("/desenvolvimento/biblioteca/jogos")) {
    return "Desenvolvimento · Jogos";
  }
  if (caminho.includes("/desenvolvimento/biblioteca")) {
    return "Desenvolvimento · Biblioteca";
  }
  if (caminho.includes("/desenvolvimento/recompensas")) {
    return "Desenvolvimento · Recompensas";
  }
  if (caminho.includes("/desenvolvimento/cadastros")) {
    return "Desenvolvimento · Cadastros";
  }
  if (caminho.includes("/historico")) return "Histórico";
  if (caminho.includes("/resumo")) return "Resumo";

  return "Outra tela";
}

export function versaoDoAplicativo(): string {
  return process.env.NEXT_PUBLIC_APP_VERSION?.trim() || "0.1.0";
}
