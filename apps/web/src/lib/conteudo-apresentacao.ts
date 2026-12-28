/** Minitutorial por perfil no primeiro acesso e em Como funciona (M01 §17.1, roteiro do §19). */

export type PerfilExperienciaUi =
  | "Administrador"
  | "Responsável"
  | "Integrante";

/** Ícone grande de cada tela (V2, ticket 15, VIV-13); o desenho fica no componente. */
export const ICONES_APRESENTACAO = [
  "familia",
  "pessoas",
  "areas",
  "cuidar",
  "historico",
  "combinado",
] as const;

export type IconeApresentacao = (typeof ICONES_APRESENTACAO)[number];

export type TelaApresentacao = {
  titulo: string;
  texto: string;
  icone: IconeApresentacao;
};

const ADMINISTRADOR: TelaApresentacao[] = [
  {
    titulo: "Cuidar, brincar e lembrar juntos",
    icone: "familia",
    texto:
      "Um espaço gratuito para organizar os cuidados, estimular o desenvolvimento e guardar a evolução de cada pessoa da família, sem transformar o dia a dia em obrigação.",
  },
  {
    titulo: "Comece pelas pessoas",
    icone: "pessoas",
    texto:
      "Em Configurações → Gestão da família, use Adicionar pessoa para cadastrar quem faz parte da família e Convidar participante para chamar quem ajuda, definindo o que cada um acompanha.",
  },
  {
    titulo: "Cada pessoa tem seu espaço",
    icone: "areas",
    texto:
      "Você acompanha as áreas habilitadas das pessoas da sua própria família. Escolha uma pessoa e abra Cuidados (Rotina, Medicamentos, Consultas e exames) ou Desenvolvimento (Biblioteca, atividades reais, jogos e Recompensas).",
  },
  {
    titulo: "Acompanhe a evolução",
    icone: "historico",
    texto:
      "No Histórico e no Resumo de cada pessoa, os registros do dia a dia aparecem reunidos, sem digitar de novo. Para rever esta explicação, abra Configurações → Como funciona.",
  },
];

const RESPONSAVEL: TelaApresentacao[] = [
  {
    titulo: "Cuidar e brincar no dia a dia",
    icone: "familia",
    texto:
      "Registre só o necessário e valorize as experiências vividas juntos. Jogos e recompensas celebram a prática, não medem a capacidade de ninguém.",
  },
  {
    titulo: "Os cuidados de quem você acompanha",
    icone: "cuidar",
    texto:
      "Escolha a pessoa e abra Cuidados para encontrar a Rotina e organizar os cuidados que lhe foram autorizados, quando essa área estiver disponível.",
  },
  {
    titulo: "Desenvolvimento e evolução",
    icone: "historico",
    texto:
      "Em Desenvolvimento ficam a Biblioteca, as atividades reais, os jogos e as Recompensas; Histórico e Resumo reúnem os registros sem digitar de novo. Cada área aparece só se estiver autorizada para você.",
  },
];

const INTEGRANTE: TelaApresentacao[] = [
  {
    titulo: "Cuidar em conjunto",
    icone: "familia",
    texto:
      "A plataforma ajuda a família a cuidar junto, com simplicidade e respeito à autonomia de cada pessoa.",
  },
  {
    titulo: "Só o que foi combinado",
    icone: "combinado",
    texto:
      "Escolha a pessoa e abra a Rotina autorizada para consultar o combinado e, quando permitido, registrar uma observação. Não há obrigação de preencher tudo.",
  },
];

export function telasDaApresentacao(
  perfil: PerfilExperienciaUi | string | null | undefined,
): TelaApresentacao[] {
  if (perfil === "Administrador") return ADMINISTRADOR;
  if (perfil === "Responsável") return RESPONSAVEL;
  return INTEGRANTE;
}
