/**
 * Medidor de desafio do Jardim dos Cristais (PILOTO-01, ticket 14h; GOV-JOG-19-07). Só a régua, o gerador e os testes
 * o usam; as regras são as da simulação. Joga a fase inteira como quem planeja com o que está à vista: em cada jogada
 * compara as trocas válidas pelo que elas juntam, com as quedas das peças visíveis, sem conhecer as peças novas.
 */
import {
  celulasEmCombinacao,
  criarPartidaCristais,
  jogarTroca,
  resolverCascata,
  trocarCelulas,
  trocasValidas,
  type Celula,
  type EstadoCristais,
  type FaseCristais,
  type Grade,
} from "./simulacao-cristais";

/** Limites determinísticos: jogadas de uma partida e estados abertos pelos empates entre trocas igualmente boas. */
export const LIMITE_JOGADAS_MEDIDOR = 30;
export const LIMITE_ESTADOS_MEDIDOR = 3000;

export type RendimentoTroca = Readonly<{ par: readonly [Celula, Celula]; imediato: number; visivel: number }>;

/** O que cada troca válida junta: na hora (`imediato`) e com as quedas das peças à vista (`visivel`). */
export function rendimentosVisiveis(grade: Grade): RendimentoTroca[] {
  return trocasValidas(grade).map((par) => {
    const trocada = trocarCelulas(grade, par[0], par[1]);
    // Peça nova é desconhecida: cada uma recebe um tipo só dela, que nunca combina.
    let nova = 0;
    const { removidos } = resolverCascata(trocada, 0, 0, () => ({ tipo: (nova -= 1), semente: 0 }));
    return { par, imediato: celulasEmCombinacao(trocada).length, visivel: removidos };
  });
}

export type ComparacaoTrocas = Readonly<{
  /** Trocas que mais rendem à vista, sem contar além do que falta da meta. */
  melhores: readonly (readonly [Celula, Celula])[];
  rendimento: number;
  /** Alguma troca válida rende menos: escolher importa. */
  decide: boolean;
  /** Trocas que parecem as melhores pela combinação imediata e não são: só a queda mostra a diferença. */
  iscas: number;
}>;

export function compararTrocas(grade: Grade, falta: number): ComparacaoTrocas {
  const trocas = rendimentosVisiveis(grade).map(({ par, imediato, visivel }) => ({
    par,
    imediato: Math.min(imediato, falta),
    visivel: Math.min(visivel, falta),
  }));
  const rendimento = Math.max(0, ...trocas.map((t) => t.visivel));
  const maiorImediato = Math.max(0, ...trocas.map((t) => t.imediato));
  return {
    melhores: trocas.filter((t) => t.visivel === rendimento).map((t) => t.par),
    rendimento,
    decide: trocas.some((t) => t.visivel < rendimento),
    iscas: trocas.filter((t) => t.imediato === maiorImediato && t.visivel < rendimento).length,
  };
}

/**
 * - `antecipacoes`: jogadas com isca, em que olhar só a combinação imediata não basta; é preciso prever a queda.
 * - `decisoes`: jogadas em que escolher importa, porque as trocas válidas não rendem o mesmo para o que falta da meta.
 * - `iscas`: soma das iscas da partida.
 * - `jogadas`: trocas até a meta (carga, não desafio).
 * Troca única, trocas equivalentes e jogada que qualquer troca encerra não somam nada além de `jogadas`.
 */
export type MedidaCristais = Readonly<{ antecipacoes: number; decisoes: number; iscas: number; jogadas: number }>;

/** Mede a partida pela melhor troca à vista; com empate, vale o menor valor entre os percursos. `null` sem percurso nos limites. */
export function medirCristais(fase: FaseCristais, limiteEstados = LIMITE_ESTADOS_MEDIDOR): MedidaCristais | null {
  let estados = 0;
  const medidos = new Map<string, MedidaCristais>();

  const medir = (estado: EstadoCristais, jogada: number): MedidaCristais | null => {
    if (estado.situacao === "concluida") return { antecipacoes: 0, decisoes: 0, iscas: 0, jogadas: 0 };
    const chave = `${estado.coletados}|${estado.semente}|${estado.celulas.join("/")}`;
    const conhecida = medidos.get(chave);
    if (conhecida) return conhecida;
    estados += 1;
    if (jogada >= LIMITE_JOGADAS_MEDIDOR || estados > limiteEstados) return null;

    const { melhores, decide, iscas } = compararTrocas(estado.celulas, fase.meta - estado.coletados);
    if (!melhores.length) return null;
    let menor: MedidaCristais = { antecipacoes: Infinity, decisoes: Infinity, iscas: Infinity, jogadas: Infinity };
    for (const [a, b] of melhores) {
      const resto = medir(jogarTroca(estado, fase, a, b), jogada + 1);
      if (!resto) return null;
      menor = {
        antecipacoes: Math.min(menor.antecipacoes, resto.antecipacoes + (iscas ? 1 : 0)),
        decisoes: Math.min(menor.decisoes, resto.decisoes + (decide ? 1 : 0)),
        iscas: Math.min(menor.iscas, resto.iscas + iscas),
        jogadas: Math.min(menor.jogadas, resto.jogadas + 1),
      };
    }
    medidos.set(chave, menor);
    return menor;
  };

  return medir(criarPartidaCristais(fase), 0);
}
