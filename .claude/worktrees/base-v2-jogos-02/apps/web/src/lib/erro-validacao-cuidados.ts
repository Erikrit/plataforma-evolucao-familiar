/**
 * Mensagens de validação de Cuidados (CUI-V2-01..03).
 * Título curto + correção; a regra clínica permanece a mesma.
 */

export const MSG_HORARIOS_REPETIDOS = "Dois remédios na mesma hora";

export const DICA_HORARIOS_DISTRIBUIDOS =
  "Distribua as doses ao longo do dia com os horários da orientação. O app não sugere dose.";

export type ErroValidacaoCuidados = {
  titulo: string;
  texto: string;
  dica?: string;
  /** id do campo que recebe o foco ao fechar */
  campo?: string;
};

type EntradaCatalogo = {
  titulo: string;
  texto: string;
  dica?: string;
  campo?: string;
};

/** Catálogo: mensagem da API/cliente → apresentação no pop-up. */
const CATALOGO: Record<string, EntradaCatalogo> = {
  "Digite o nome do remédio.": {
    titulo: "Falta o nome",
    texto: "Digite o nome do remédio.",
    campo: "cuidado-med-nome",
  },
  "Nome do medicamento é obrigatório.": {
    titulo: "Falta o nome",
    texto: "Digite o nome do remédio.",
    campo: "cuidado-med-nome",
  },
  "Informe pelo menos um horário.": {
    titulo: "Falta o horário",
    texto: "Informe pelo menos um horário.",
    campo: "cuidado-med-horario-0",
  },
  "Informe ao menos um horário.": {
    titulo: "Falta o horário",
    texto: "Informe pelo menos um horário.",
    campo: "cuidado-med-horario-0",
  },
  "Informe o primeiro horário da programação.": {
    titulo: "Primeiro horário",
    texto: "Informe o primeiro horário da programação.",
    campo: "cuidado-med-horario-0",
  },
  "Informe o primeiro horário.": {
    titulo: "Primeiro horário",
    texto: "Informe o primeiro horário da programação.",
    campo: "cuidado-med-horario-0",
  },
  "Informe quantas doses ao dia, entre 1 e 24.": {
    titulo: "Doses ao dia",
    texto: "Informe quantas doses ao dia, entre 1 e 24.",
    campo: "cuidado-med-doses",
  },
  "Quantidade de doses ao dia inválida.": {
    titulo: "Doses ao dia",
    texto: "Informe quantas doses ao dia, entre 1 e 24.",
    campo: "cuidado-med-doses",
  },
  "A quantidade de horários precisa ser a mesma das doses ao dia.": {
    titulo: "Horários e doses",
    texto: "A quantidade de horários precisa ser a mesma das doses ao dia.",
    campo: "cuidado-med-doses",
  },
  "Confira os horários: a quantidade deve coincidir com as doses ao dia.": {
    titulo: "Horários e doses",
    texto: "A quantidade de horários precisa ser a mesma das doses ao dia.",
    campo: "cuidado-med-doses",
  },
  "O primeiro horário precisa ser o mesmo do cadastro.": {
    titulo: "Primeiro horário",
    texto: "O primeiro horário precisa ser o mesmo do cadastro.",
    campo: "cuidado-med-horario-0",
  },
  "O primeiro horário conferido deve ser o mesmo informado no cadastro.": {
    titulo: "Primeiro horário",
    texto: "O primeiro horário precisa ser o mesmo do cadastro.",
    campo: "cuidado-med-horario-0",
  },
  "Informe por quantos dias dura a programação.": {
    titulo: "Duração em dias",
    texto: "Informe por quantos dias dura a programação.",
    campo: "cuidado-med-dias",
  },
  "Informe a quantidade de dias da programação.": {
    titulo: "Duração em dias",
    texto: "Informe por quantos dias dura a programação.",
    campo: "cuidado-med-dias",
  },
  "Informe o intervalo em horas, entre 1 e 24.": {
    titulo: "Intervalo em horas",
    texto: "Informe o intervalo em horas, entre 1 e 24.",
    campo: "cuidado-med-intervalo",
  },
  "Intervalo em horas inválido.": {
    titulo: "Intervalo em horas",
    texto: "Informe o intervalo em horas, entre 1 e 24.",
    campo: "cuidado-med-intervalo",
  },
  "Marque que conferiu os horários com a orientação vigente.": {
    titulo: "Confirme os horários",
    texto: "Marque que conferiu os horários com a orientação vigente.",
    campo: "cuidado-med-conferidos",
  },
  "Confira os horários com a orientação vigente antes de ativar.": {
    titulo: "Confirme os horários",
    texto: "Marque que conferiu os horários com a orientação vigente.",
    campo: "cuidado-med-conferidos",
  },
  [MSG_HORARIOS_REPETIDOS]: {
    titulo: MSG_HORARIOS_REPETIDOS,
    texto: "Há doses com o mesmo horário.",
    dica: DICA_HORARIOS_DISTRIBUIDOS,
    campo: "cuidado-med-horario-0",
  },
  "Selecione a categoria da consulta.": {
    titulo: "Categoria da consulta",
    texto: "Selecione a categoria da consulta.",
    campo: "cuidado-consulta-categoria",
  },
  "Informe a data da consulta.": {
    titulo: "Data da consulta",
    texto: "Informe a data da consulta.",
    campo: "cuidado-consulta-data",
  },
  "Informe um horário válido.": {
    titulo: "Horário da consulta",
    texto: "Informe um horário válido.",
    campo: "cuidado-consulta-hora",
  },
  "Informe data e horário válidos.": {
    titulo: "Data e horário",
    texto: "Informe data e horário válidos.",
    campo: "cuidado-consulta-data",
  },
  "dataHora é obrigatória.": {
    titulo: "Data e horário",
    texto: "Informe a data e o horário da consulta.",
    campo: "cuidado-consulta-data",
  },
  "Informe a data e o horário da consulta.": {
    titulo: "Data e horário",
    texto: "Informe a data e o horário da consulta.",
    campo: "cuidado-consulta-data",
  },
  "categoria de consulta inválida.": {
    titulo: "Categoria da consulta",
    texto: "Escolha uma categoria válida para a consulta.",
    campo: "cuidado-consulta-categoria",
  },
  "Escolha uma categoria válida para a consulta.": {
    titulo: "Categoria da consulta",
    texto: "Escolha uma categoria válida para a consulta.",
    campo: "cuidado-consulta-categoria",
  },
  "Selecione a categoria do exame.": {
    titulo: "Categoria do exame",
    texto: "Selecione a categoria do exame.",
    campo: "cuidado-exame-categoria",
  },
  "categoria de exame inválida.": {
    titulo: "Categoria do exame",
    texto: "Escolha uma categoria válida para o exame.",
    campo: "cuidado-exame-categoria",
  },
  "Escolha uma categoria válida para o exame.": {
    titulo: "Categoria do exame",
    texto: "Escolha uma categoria válida para o exame.",
    campo: "cuidado-exame-categoria",
  },
};

export type HorarioRepetido = {
  horario: string;
  doses: number[];
};

export function normalizarUmHorario(valor?: string | null): string | null {
  if (!valor) return null;
  const limpo = String(valor).trim();
  return /^\d{2}:\d{2}$/.test(limpo) ? limpo : null;
}

export function detectarHorariosRepetidos(
  horarios?: string[],
): HorarioRepetido[] {
  if (!Array.isArray(horarios)) return [];
  const porHorario = new Map<string, number[]>();
  horarios.forEach((bruto, indice) => {
    const limpo = normalizarUmHorario(bruto);
    if (!limpo) return;
    const doses = porHorario.get(limpo) ?? [];
    doses.push(indice + 1);
    porHorario.set(limpo, doses);
  });
  const repetidos: HorarioRepetido[] = [];
  for (const [horario, doses] of porHorario) {
    if (doses.length > 1) repetidos.push({ horario, doses });
  }
  return repetidos;
}

export function textoDosesRepetidas(repetidos: HorarioRepetido[]): string {
  return repetidos
    .map(({ horario, doses }) => {
      const lista =
        doses.length === 2
          ? `${doses[0]} e ${doses[1]}`
          : `${doses.slice(0, -1).join(", ")} e ${doses[doses.length - 1]}`;
      return `${horario} nas doses ${lista}`;
    })
    .join("; ");
}

/** Aviso local antes do envio quando há horários iguais. */
export function erroHorariosRepetidos(
  horarios: string[],
): ErroValidacaoCuidados | null {
  const repetidos = detectarHorariosRepetidos(horarios);
  if (repetidos.length === 0) return null;
  const primeiro = repetidos[0];
  return {
    titulo: MSG_HORARIOS_REPETIDOS,
    texto: textoDosesRepetidas(repetidos) + ".",
    dica: DICA_HORARIOS_DISTRIBUIDOS,
    campo: `cuidado-med-horario-${Math.max(0, (primeiro?.doses[0] ?? 1) - 1)}`,
  };
}

export function resolverErroValidacaoCuidados(
  mensagem: string,
): ErroValidacaoCuidados {
  const limpa = mensagem.trim();
  if (limpa.startsWith(MSG_HORARIOS_REPETIDOS)) {
    const detalhe = limpa.slice(MSG_HORARIOS_REPETIDOS.length).replace(/^[:.\s]+/, "");
    return {
      titulo: MSG_HORARIOS_REPETIDOS,
      texto: detalhe || "Há doses com o mesmo horário.",
      dica: DICA_HORARIOS_DISTRIBUIDOS,
      campo: "cuidado-med-horario-0",
    };
  }
  const conhecida = CATALOGO[limpa];
  if (conhecida) {
    return { ...conhecida };
  }
  return {
    titulo: "Não foi possível salvar",
    texto: limpa || "Revise os dados e tente de novo.",
  };
}

export function ehErroRedeOuServidor(erro: unknown): boolean {
  if (!(erro instanceof Error)) return false;
  const texto = erro.message.trim();
  if (
    /failed to fetch|networkerror|load failed|fetch failed|network request failed/i.test(
      texto,
    )
  ) {
    return true;
  }
  const status = (erro as Error & { status?: number }).status;
  if (typeof status === "number" && status >= 500) return true;
  return false;
}
