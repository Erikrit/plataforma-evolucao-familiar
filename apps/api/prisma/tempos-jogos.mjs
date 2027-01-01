/**
 * Tempo-base por fase (V2-PALCO 05, fatia 1; DIF-01 a 10 em E5-F04 do Módulo 03).
 * Valores INICIAIS, por fórmula sobre o tamanho do conteúdo da fase (a maior variante conta).
 * DIF-10: os tempos e a dificuldade de cada jogo são homologados pelo responsável antes de liberar;
 * a calibração muda só as constantes abaixo e a carga oficial regrava o catálogo.
 * Jogos fora da tabela ficam sem tempo (null) até o lote visual deles no PALCO 05.
 */
const maior = (valores) => Math.max(...valores);
/** Casas livres (tudo que não é sebe) do maior mapa: cresce com o labirinto, mesmo com entregas. */
const casasLivres = (config) => maior(config.mapas.map((mapa) => mapa.join("").replaceAll("#", "").length));
/** 20 s + 1 s por casa livre (lote visual do Labirinto: Caminhos e labirintos e Entrega no jardim). */
const labirinto = (config) => 20 + casasLivres(config);
/** 20 s + 10 s por peça do maior conjunto, inclusive as excedentes (lote Ordenação). */
const ordenacao = (config) => 20 + 10 * maior(config.conjuntos.map((conjunto) => conjunto.cenas.length));
/** Casas vazias ("." no catálogo) da maior grade: cresce com o tamanho e com as casas a completar. */
const casasVazias = (config) => maior(config.grades.map((grade) => grade.inicial.join("").replaceAll(/[^.]/g, "").length));

const FORMULAS = {
  /** 20 s + 12 s por par. */
  memoria: (config) => 20 + 12 * maior(config.conjuntos.map((cartas) => cartas.length)),
  /** 20 s + 4 s por ponto; contar de 2 em 2 pede 5 s por ponto. */
  "ligue-pontos": (config) =>
    20 + maior(config.conjuntos.map((figura) => figura.pontos.length * (figura.passo > 1 ? 5 : 4))),
  /** 25 s + 5 s por figura (lote visual de Letra inicial). */
  "letra-inicial": (config) => 25 + 5 * maior(config.conjuntos.map((conjunto) => conjunto.opcoes.length)),
  labirinto,
  "entrega-jardim": labirinto,
  /** Lote Ordenação (PALCO 05): Histórias em cenas e Forme a palavra. */
  "historias-cenas": ordenacao,
  "forme-palavra": ordenacao,
  /** Dupla Do menor ao maior + Sudoku de figuras (PALCO 05). */
  "menor-maior": ordenacao,
  /** 20 s + 8 s por casa vazia da maior grade. */
  "sudoku-figuras": (config) => 20 + 8 * casasVazias(config),
  /** 40 s + 3 s por número da fase + 5 s por pedra (cinco estrelas em todas). */
  "trilha-estrelas": (config, numero) =>
    40 + 3 * numero + 5 * maior(config.cenarios.map((cena) => cena.pedras.length)),
  /** 30 s + 4 s por cristal da meta (provisório até a homologação DIF-10). */
  "jardim-cristais": (config) => 30 + 4 * config.meta,
  // Planejamento de rotas por fase e por cobra. Calibração humana no DIF-10.
  "cobrinha-no-saida": (config, numero) => {
    const cenarios = config.cenarios ?? config.niveis?.facil?.cenarios;
    return 25 + 5 * cenarios[0].length + 2 * numero;
  },
  // Três rodadas de memória. Calibração humana no DIF-10.
  "orquestra-bosque": (config, numero) =>
    30 + 4 * maior(config.cenarios.map((sequencias) => sequencias.join("").length)) + numero,
  // Três pedidos de cesta. Um tempo por fase, pelo nível mais exigente (Presidente, PILOTO-01 05, 17/12/2026):
  // o Expert não fica mais difícil só pelo limite. Calibração humana no DIF-10.
  "feira-quintal": (config, numero) => {
    const configs = [config, ...Object.values(config.niveis ?? {})];
    const itens = configs.flatMap((nivel) => nivel.cenarios.map((pedidos) => pedidos.flat().reduce((a, b) => a + b, 0)));
    return 30 + 3 * maior(itens) + numero;
  },
  // Canais do Jardim (PILOTO-01 13): 30 s + 4 s por gota do maior reservatório da fase entre os quatro níveis
  // (o reservatório acompanha os trechos que a água percorre na solução) + número da fase. Um tempo por fase,
  // pelo nível mais exigente, como na Feira. Calibração humana no DIF-10.
  "canais-jardim": (config, numero) => {
    const configs = [config, ...Object.values(config.niveis ?? {})];
    return 30 + 4 * maior(configs.flatMap((nivel) => nivel.cenarios.map((c) => c.reservatorio))) + numero;
  },
  // Quebra-cabeça da Clareira (PILOTO-01 14): 30 s + 5 s por peça da fase com mais peças entre os quatro
  // níveis + número da fase. Um tempo por fase, pelo nível mais exigente, como na Feira e em Canais.
  // Calibração humana no DIF-10.
  "quebra-cabeca-clareira": (config, numero) => {
    const configs = [config, ...Object.values(config.niveis ?? {})];
    return 30 + 5 * maior(configs.flatMap((nivel) => nivel.cenarios.map((c) => 2 * c.figuras.length))) + numero;
  },
};

/** Segundos do tempo-base da fase, ou `null` para jogo ainda sem tempo. */
export function tempoBaseDaFase(jogo, fase) {
  const formula = FORMULAS[jogo.id];
  return formula ? formula(fase.configuracao, fase.numero) : null;
}
