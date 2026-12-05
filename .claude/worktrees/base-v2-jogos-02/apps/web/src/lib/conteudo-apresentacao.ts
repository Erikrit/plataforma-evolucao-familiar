/** Textos da apresentação no primeiro acesso (M01 §17.1). */

export type PerfilExperienciaUi =
  | "Administrador"
  | "Responsável"
  | "Integrante";

/** Ícone grande de cada tela (V2, ticket 15, VIV-13); o desenho fica no componente. */
export const ICONES_APRESENTACAO = [
  "familia",
  "pessoas",
  "convite",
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
    titulo: "Lembrar, cuidar e acompanhar",
    icone: "familia",
    texto:
      "A plataforma ajuda a família a lembrar o que importa, cuidar de cada pessoa, organizar o dia a dia e acompanhar a evolução de quem você ama.",
  },
  {
    titulo: "Comece pelas pessoas",
    icone: "pessoas",
    texto:
      "Em Gestão da família você cadastra quem faz parte do núcleo e mantém os dados básicos em um só lugar.",
  },
  {
    titulo: "Convide quem ajuda",
    icone: "convite",
    texto:
      "Defina o que cada pessoa acompanha. Quem administra organiza os acessos, mas não vê automaticamente dados de saúde nem das crianças.",
  },
  {
    titulo: "Cada pessoa tem seu espaço",
    icone: "areas",
    texto:
      "Cuidados, Desenvolvimento, Histórico e Resumo aparecem conforme a autorização de quem usa a conta.",
  },
];

const RESPONSAVEL: TelaApresentacao[] = [
  {
    titulo: "Lembrar, cuidar e acompanhar",
    icone: "familia",
    texto:
      "A plataforma ajuda a família a lembrar o que importa, cuidar de cada pessoa e acompanhar a evolução no dia a dia.",
  },
  {
    titulo: "Você acompanha quem lhe foi confiado",
    icone: "cuidar",
    texto:
      "Nas áreas autorizadas, você vê e registra o que precisa para cuidar das pessoas que acompanham.",
  },
  {
    titulo: "Histórico e Resumo sem digitar de novo",
    icone: "historico",
    texto:
      "Os registros do cotidiano alimentam o Histórico e o Resumo, sem repetir o mesmo trabalho.",
  },
];

const INTEGRANTE: TelaApresentacao[] = [
  {
    titulo: "Lembrar, cuidar e acompanhar",
    icone: "familia",
    texto:
      "A plataforma ajuda a família a lembrar o que importa e a cuidar de cada pessoa no dia a dia.",
  },
  {
    titulo: "Só o que foi combinado",
    icone: "combinado",
    texto:
      "Você vê e registra apenas o que a família combinou com você. Não há obrigação de preencher tudo.",
  },
];

export function telasDaApresentacao(
  perfil: PerfilExperienciaUi | string | null | undefined,
): TelaApresentacao[] {
  if (perfil === "Administrador") return ADMINISTRADOR;
  if (perfil === "Responsável") return RESPONSAVEL;
  return INTEGRANTE;
}
