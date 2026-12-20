/**
 * Piloto E5 — Memória de figuras e Caminhos e labirintos (IDs estáveis).
 * DEV-CAT-M1, ticket 09: 15 fases em três trilhas (pequenos 1–5, médios 6–10, grandes 11–15),
 * duas variantes por fase, aprovadas pela régua (npm run regua:jogos -w @pef/api -- --estrito).
 * Conteúdo gerado e congelado; revisão humana na homologação.
 */
/* PILOTO-01, ticket 14p (GOV-JOG-19-14): Complete a sequência, arquivada desde o ticket 12, saiu do catálogo. */
import { MAPAS_LABIRINTOS_NIVEIS } from "./catalogo-jogos-labirintos-niveis-dados.mjs";
import { CONJUNTOS_MEMORIA_NIVEIS } from "./catalogo-jogos-memoria-niveis-dados.mjs";
import { comNiveisProprios } from "./niveis-catalogo.mjs";

/**
 * PILOTO-01, ticket 14c (PIL-P03-09..11; GOV-JOG-19-13, opção 1): Médio, Difícil e Expert da Memória com conjuntos
 * próprios, sem deslocamento de fase; a sombra (figura ↔ silhueta do mesmo objeto) é a dimensão de desafio além dos
 * pares parecidos. Matriz e gerador em `scripts/gerar-memoria-niveis.mjs`; saída congelada em
 * `catalogo-jogos-memoria-niveis-dados.mjs`. O Fácil aceito fica na raiz, intacto.
 *
 * Ticket 14d (PIL-P03-09..11): Caminhos e labirintos também com mapas próprios, em que as decisões do percurso sobem
 * uma por fase; matriz e gerador em `scripts/gerar-labirintos-niveis.mjs`.
 * Régua: npm run regua:niveis -w @pef/api -- --jogo <id>
 */
const NIVEIS_PROPRIOS = {
  memoria: ["conjuntos", CONJUNTOS_MEMORIA_NIVEIS],
  labirinto: ["mapas", MAPAS_LABIRINTOS_NIVEIS.labirinto],
};

export const CATALOGO_JOGOS_PILOTO_E5 = [
  {
    id: "memoria",
    nome: "Memória de figuras",
    descricao: "Vire as cartas e encontre os pares de figuras.",
    categoria: "memoria_atencao",
    instrucoes: "Vire duas cartas de cada vez. O par é a mesma figura duas vezes ou, em algumas fases, a figura e a sombra dela. Se as cartas não formarem par, escolha outra carta para começar um novo par.",
    tipoMecanica: "memoria",
    versao: 2,
    faixaEtariaMin: 5,
    faixaEtariaMax: 8,
    ordemEditorial: 1,
    fases: [
      {
        numero: 1,
        trilha: "pequenos",
        titulo: "Primeiros pares",
        objetivo: "Encontre todos os pares.",
        dificuldade: "simples",
        configuracao: {
          conjuntos: [
            [
              {
                id: "chave",
                nome: "Chave",
                simbolo: "🔑"
              },
              {
                id: "trem",
                nome: "Trem",
                simbolo: "🚂"
              }
            ],
            [
              {
                id: "bicicleta",
                nome: "Bicicleta",
                simbolo: "🚲"
              },
              {
                id: "folha",
                nome: "Folha",
                simbolo: "🍃"
              }
            ]
          ]
        }
      },
      {
        numero: 2,
        trilha: "pequenos",
        titulo: "Mesa maior",
        objetivo: "Encontre todos os pares.",
        dificuldade: "simples",
        configuracao: {
          conjuntos: [
            [
              {
                id: "melancia",
                nome: "Melancia",
                simbolo: "🍉"
              },
              {
                id: "papel",
                nome: "Papel",
                simbolo: "📄"
              },
              {
                id: "cacto",
                nome: "Cacto",
                simbolo: "🌵"
              }
            ],
            [
              {
                id: "banana",
                nome: "Banana",
                simbolo: "🍌"
              },
              {
                id: "queijo",
                nome: "Queijo",
                simbolo: "🧀"
              },
              {
                id: "dado",
                nome: "Dado",
                simbolo: "🎲"
              }
            ]
          ]
        }
      },
      {
        numero: 3,
        trilha: "pequenos",
        titulo: "Figuras parecidas",
        objetivo: "Encontre todos os pares. Algumas figuras se parecem.",
        dificuldade: "media",
        configuracao: {
          conjuntos: [
            [
              {
                id: "camiseta",
                nome: "Camiseta",
                simbolo: "👕"
              },
              {
                id: "bone",
                nome: "Boné",
                simbolo: "🧢"
              },
              {
                id: "dado",
                nome: "Dado",
                simbolo: "🎲"
              }
            ],
            [
              {
                id: "balao",
                nome: "Balão",
                simbolo: "🎈"
              },
              {
                id: "tenis",
                nome: "Tênis",
                simbolo: "👟"
              },
              {
                id: "bone",
                nome: "Boné",
                simbolo: "🧢"
              }
            ]
          ]
        }
      },
      {
        numero: 4,
        trilha: "pequenos",
        titulo: "Olhar com calma",
        objetivo: "Encontre todos os pares. Algumas figuras se parecem.",
        dificuldade: "media",
        configuracao: {
          conjuntos: [
            [
              {
                id: "batata",
                nome: "Batata",
                simbolo: "🥔"
              },
              {
                id: "milho",
                nome: "Milho",
                simbolo: "🌽"
              },
              {
                id: "flor",
                nome: "Flor",
                simbolo: "🌸"
              },
              {
                id: "limao",
                nome: "Limão",
                simbolo: "🍋"
              }
            ],
            [
              {
                id: "queijo",
                nome: "Queijo",
                simbolo: "🧀"
              },
              {
                id: "sanduiche",
                nome: "Sanduíche",
                simbolo: "🥪"
              },
              {
                id: "coelho",
                nome: "Coelho",
                simbolo: "🐇"
              },
              {
                id: "escova",
                nome: "Escova de dentes",
                simbolo: "🪥"
              }
            ]
          ]
        }
      },
      {
        numero: 5,
        trilha: "pequenos",
        titulo: "Grupos na mesa",
        objetivo: "Encontre todos os pares. Algumas figuras se parecem.",
        dificuldade: "avancada",
        configuracao: {
          conjuntos: [
            [
              {
                id: "floco",
                nome: "Floco de neve",
                simbolo: "❄️"
              },
              {
                id: "lapis",
                nome: "Lápis",
                simbolo: "✏️"
              },
              {
                id: "chuva",
                nome: "Chuva",
                simbolo: "🌧️"
              },
              {
                id: "giz",
                nome: "Giz de cera",
                simbolo: "🖍️"
              }
            ],
            [
              {
                id: "arco-iris",
                nome: "Arco-íris",
                simbolo: "🌈"
              },
              {
                id: "milho",
                nome: "Milho",
                simbolo: "🌽"
              },
              {
                id: "queijo",
                nome: "Queijo",
                simbolo: "🧀"
              },
              {
                id: "cenoura",
                nome: "Cenoura",
                simbolo: "🥕"
              }
            ]
          ]
        }
      },
      {
        numero: 6,
        trilha: "medios",
        titulo: "Mais pares",
        objetivo: "Encontre todos os pares. Algumas figuras se parecem.",
        dificuldade: "simples",
        configuracao: {
          conjuntos: [
            [
              {
                id: "estrela",
                nome: "Estrela",
                simbolo: "⭐"
              },
              {
                id: "girassol",
                nome: "Girassol",
                simbolo: "🌻"
              },
              {
                id: "cadeira",
                nome: "Cadeira",
                simbolo: "🪑"
              },
              {
                id: "xicara",
                nome: "Xícara",
                simbolo: "☕"
              },
              {
                id: "lua",
                nome: "Lua",
                simbolo: "🌙"
              }
            ],
            [
              {
                id: "estrela",
                nome: "Estrela",
                simbolo: "⭐"
              },
              {
                id: "brocolis",
                nome: "Brócolis",
                simbolo: "🥦"
              },
              {
                id: "pera",
                nome: "Pera",
                simbolo: "🍐"
              },
              {
                id: "manga",
                nome: "Manga",
                simbolo: "🥭"
              },
              {
                id: "morango",
                nome: "Morango",
                simbolo: "🍓"
              }
            ]
          ]
        }
      },
      {
        numero: 7,
        trilha: "medios",
        titulo: "Primos de figura",
        objetivo: "Encontre todos os pares. Algumas figuras se parecem.",
        dificuldade: "simples",
        configuracao: {
          conjuntos: [
            [
              {
                id: "foguete",
                nome: "Foguete",
                simbolo: "🚀"
              },
              {
                id: "patinete",
                nome: "Patinete",
                simbolo: "🛴"
              },
              {
                id: "macaco",
                nome: "Macaco",
                simbolo: "🐒"
              },
              {
                id: "aviao",
                nome: "Avião",
                simbolo: "✈️"
              },
              {
                id: "onibus",
                nome: "Ônibus",
                simbolo: "🚌"
              }
            ],
            [
              {
                id: "aviao",
                nome: "Avião",
                simbolo: "✈️"
              },
              {
                id: "tesoura",
                nome: "Tesoura",
                simbolo: "✂️"
              },
              {
                id: "foguete",
                nome: "Foguete",
                simbolo: "🚀"
              },
              {
                id: "patinete",
                nome: "Patinete",
                simbolo: "🛴"
              },
              {
                id: "barco",
                nome: "Barco",
                simbolo: "⛵"
              }
            ]
          ]
        }
      },
      {
        numero: 8,
        trilha: "medios",
        titulo: "Mesa cheia",
        objetivo: "Encontre todos os pares. Algumas figuras se parecem.",
        dificuldade: "media",
        configuracao: {
          conjuntos: [
            [
              {
                id: "bone",
                nome: "Boné",
                simbolo: "🧢"
              },
              {
                id: "meia",
                nome: "Meia",
                simbolo: "🧦"
              },
              {
                id: "abacaxi",
                nome: "Abacaxi",
                simbolo: "🍍"
              },
              {
                id: "balao",
                nome: "Balão",
                simbolo: "🎈"
              },
              {
                id: "mochila",
                nome: "Mochila",
                simbolo: "🎒"
              },
              {
                id: "dado",
                nome: "Dado",
                simbolo: "🎲"
              }
            ],
            [
              {
                id: "pao",
                nome: "Pão",
                simbolo: "🍞"
              },
              {
                id: "biscoito",
                nome: "Biscoito",
                simbolo: "🍪"
              },
              {
                id: "kiwi",
                nome: "Kiwi",
                simbolo: "🥝"
              },
              {
                id: "banana",
                nome: "Banana",
                simbolo: "🍌"
              },
              {
                id: "coco",
                nome: "Coco",
                simbolo: "🥥"
              },
              {
                id: "regua",
                nome: "Régua",
                simbolo: "📏"
              }
            ]
          ]
        }
      },
      {
        numero: 9,
        trilha: "medios",
        titulo: "Lembrar o lugar",
        objetivo: "Encontre todos os pares. Algumas figuras se parecem.",
        dificuldade: "media",
        configuracao: {
          conjuntos: [
            [
              {
                id: "estrela",
                nome: "Estrela",
                simbolo: "⭐"
              },
              {
                id: "chuva",
                nome: "Chuva",
                simbolo: "🌧️"
              },
              {
                id: "regua",
                nome: "Régua",
                simbolo: "📏"
              },
              {
                id: "tesoura",
                nome: "Tesoura",
                simbolo: "✂️"
              },
              {
                id: "lapis",
                nome: "Lápis",
                simbolo: "✏️"
              },
              {
                id: "papel",
                nome: "Papel",
                simbolo: "📄"
              }
            ],
            [
              {
                id: "casa",
                nome: "Casa",
                simbolo: "🏠"
              },
              {
                id: "trator",
                nome: "Trator",
                simbolo: "🚜"
              },
              {
                id: "cama",
                nome: "Cama",
                simbolo: "🛏️"
              },
              {
                id: "trem",
                nome: "Trem",
                simbolo: "🚂"
              },
              {
                id: "aviao",
                nome: "Avião",
                simbolo: "✈️"
              },
              {
                id: "helicoptero",
                nome: "Helicóptero",
                simbolo: "🚁"
              }
            ]
          ]
        }
      },
      {
        numero: 10,
        trilha: "medios",
        titulo: "Muitas cartas",
        objetivo: "Encontre todos os pares. Algumas figuras se parecem.",
        dificuldade: "avancada",
        configuracao: {
          conjuntos: [
            [
              {
                id: "giz",
                nome: "Giz de cera",
                simbolo: "🖍️"
              },
              {
                id: "bola-basquete",
                nome: "Bola de basquete",
                simbolo: "🏀"
              },
              {
                id: "banana",
                nome: "Banana",
                simbolo: "🍌"
              },
              {
                id: "pipa",
                nome: "Pipa",
                simbolo: "🪁"
              },
              {
                id: "papel",
                nome: "Papel",
                simbolo: "📄"
              },
              {
                id: "manga",
                nome: "Manga",
                simbolo: "🥭"
              },
              {
                id: "pera",
                nome: "Pera",
                simbolo: "🍐"
              }
            ],
            [
              {
                id: "ursinho",
                nome: "Ursinho",
                simbolo: "🧸"
              },
              {
                id: "bolo",
                nome: "Bolo",
                simbolo: "🎂"
              },
              {
                id: "sanduiche",
                nome: "Sanduíche",
                simbolo: "🥪"
              },
              {
                id: "bone",
                nome: "Boné",
                simbolo: "🧢"
              },
              {
                id: "biscoito",
                nome: "Biscoito",
                simbolo: "🍪"
              },
              {
                id: "tenis",
                nome: "Tênis",
                simbolo: "👟"
              },
              {
                id: "milho",
                nome: "Milho",
                simbolo: "🌽"
              }
            ]
          ]
        }
      },
      {
        numero: 11,
        trilha: "grandes",
        titulo: "Figuras da mesma família",
        objetivo: "Encontre todos os pares. Algumas figuras se parecem.",
        dificuldade: "simples",
        configuracao: {
          conjuntos: [
            [
              {
                id: "cereja",
                nome: "Cereja",
                simbolo: "🍒"
              },
              {
                id: "manga",
                nome: "Manga",
                simbolo: "🥭"
              },
              {
                id: "pera",
                nome: "Pera",
                simbolo: "🍐"
              },
              {
                id: "banana",
                nome: "Banana",
                simbolo: "🍌"
              },
              {
                id: "cogumelo",
                nome: "Cogumelo",
                simbolo: "🍄"
              },
              {
                id: "girassol",
                nome: "Girassol",
                simbolo: "🌻"
              },
              {
                id: "broto",
                nome: "Broto",
                simbolo: "🌱"
              }
            ],
            [
              {
                id: "porco",
                nome: "Porco",
                simbolo: "🐖"
              },
              {
                id: "pinguim",
                nome: "Pinguim",
                simbolo: "🐧"
              },
              {
                id: "gato",
                nome: "Gato",
                simbolo: "🐈"
              },
              {
                id: "bolo",
                nome: "Bolo",
                simbolo: "🎂"
              },
              {
                id: "ovo",
                nome: "Ovo",
                simbolo: "🥚"
              },
              {
                id: "queijo",
                nome: "Queijo",
                simbolo: "🧀"
              },
              {
                id: "elefante",
                nome: "Elefante",
                simbolo: "🐘"
              }
            ]
          ]
        }
      },
      {
        numero: 12,
        trilha: "grandes",
        titulo: "Memória atenta",
        objetivo: "Encontre todos os pares. Algumas figuras se parecem.",
        dificuldade: "simples",
        configuracao: {
          conjuntos: [
            [
              {
                id: "bicicleta",
                nome: "Bicicleta",
                simbolo: "🚲"
              },
              {
                id: "cereja",
                nome: "Cereja",
                simbolo: "🍒"
              },
              {
                id: "tenis",
                nome: "Tênis",
                simbolo: "👟"
              },
              {
                id: "laranja",
                nome: "Laranja",
                simbolo: "🍊"
              },
              {
                id: "aviao",
                nome: "Avião",
                simbolo: "✈️"
              },
              {
                id: "patinete",
                nome: "Patinete",
                simbolo: "🛴"
              },
              {
                id: "mochila",
                nome: "Mochila",
                simbolo: "🎒"
              },
              {
                id: "bone",
                nome: "Boné",
                simbolo: "🧢"
              }
            ],
            [
              {
                id: "bola",
                nome: "Bola",
                simbolo: "⚽"
              },
              {
                id: "flor",
                nome: "Flor",
                simbolo: "🌸"
              },
              {
                id: "lapis",
                nome: "Lápis",
                simbolo: "✏️"
              },
              {
                id: "balao",
                nome: "Balão",
                simbolo: "🎈"
              },
              {
                id: "tesoura",
                nome: "Tesoura",
                simbolo: "✂️"
              },
              {
                id: "tulipa",
                nome: "Tulipa",
                simbolo: "🌷"
              },
              {
                id: "papel",
                nome: "Papel",
                simbolo: "📄"
              },
              {
                id: "bola-basquete",
                nome: "Bola de basquete",
                simbolo: "🏀"
              }
            ]
          ]
        }
      },
      {
        numero: 13,
        trilha: "grandes",
        titulo: "Quase iguais",
        objetivo: "Encontre todos os pares. Algumas figuras se parecem.",
        dificuldade: "media",
        configuracao: {
          conjuntos: [
            [
              {
                id: "mochila",
                nome: "Mochila",
                simbolo: "🎒"
              },
              {
                id: "escova",
                nome: "Escova de dentes",
                simbolo: "🪥"
              },
              {
                id: "cadeira",
                nome: "Cadeira",
                simbolo: "🪑"
              },
              {
                id: "despertador",
                nome: "Despertador",
                simbolo: "⏰"
              },
              {
                id: "casa",
                nome: "Casa",
                simbolo: "🏠"
              },
              {
                id: "tenis",
                nome: "Tênis",
                simbolo: "👟"
              },
              {
                id: "bone",
                nome: "Boné",
                simbolo: "🧢"
              },
              {
                id: "chave",
                nome: "Chave",
                simbolo: "🔑"
              }
            ],
            [
              {
                id: "sabonete",
                nome: "Sabonete",
                simbolo: "🧼"
              },
              {
                id: "chave",
                nome: "Chave",
                simbolo: "🔑"
              },
              {
                id: "cama",
                nome: "Cama",
                simbolo: "🛏️"
              },
              {
                id: "escova",
                nome: "Escova de dentes",
                simbolo: "🪥"
              },
              {
                id: "despertador",
                nome: "Despertador",
                simbolo: "⏰"
              },
              {
                id: "abacaxi",
                nome: "Abacaxi",
                simbolo: "🍍"
              },
              {
                id: "manga",
                nome: "Manga",
                simbolo: "🥭"
              },
              {
                id: "kiwi",
                nome: "Kiwi",
                simbolo: "🥝"
              }
            ]
          ]
        }
      },
      {
        numero: 14,
        trilha: "grandes",
        titulo: "Mesa grande",
        objetivo: "Encontre todos os pares. Algumas figuras se parecem.",
        dificuldade: "media",
        configuracao: {
          conjuntos: [
            [
              {
                id: "casa",
                nome: "Casa",
                simbolo: "🏠"
              },
              {
                id: "sanduiche",
                nome: "Sanduíche",
                simbolo: "🥪"
              },
              {
                id: "batata",
                nome: "Batata",
                simbolo: "🥔"
              },
              {
                id: "despertador",
                nome: "Despertador",
                simbolo: "⏰"
              },
              {
                id: "xicara",
                nome: "Xícara",
                simbolo: "☕"
              },
              {
                id: "milho",
                nome: "Milho",
                simbolo: "🌽"
              },
              {
                id: "biscoito",
                nome: "Biscoito",
                simbolo: "🍪"
              },
              {
                id: "camiseta",
                nome: "Camiseta",
                simbolo: "👕"
              },
              {
                id: "meia",
                nome: "Meia",
                simbolo: "🧦"
              }
            ],
            [
              {
                id: "cenoura",
                nome: "Cenoura",
                simbolo: "🥕"
              },
              {
                id: "brocolis",
                nome: "Brócolis",
                simbolo: "🥦"
              },
              {
                id: "cereja",
                nome: "Cereja",
                simbolo: "🍒"
              },
              {
                id: "melancia",
                nome: "Melancia",
                simbolo: "🍉"
              },
              {
                id: "girassol",
                nome: "Girassol",
                simbolo: "🌻"
              },
              {
                id: "flor",
                nome: "Flor",
                simbolo: "🌸"
              },
              {
                id: "cogumelo",
                nome: "Cogumelo",
                simbolo: "🍄"
              },
              {
                id: "maca",
                nome: "Maçã",
                simbolo: "🍎"
              },
              {
                id: "vaso",
                nome: "Vaso de planta",
                simbolo: "🪴"
              }
            ]
          ]
        }
      },
      {
        numero: 15,
        trilha: "grandes",
        titulo: "Grande memória",
        objetivo: "Encontre todos os pares. Algumas figuras se parecem.",
        dificuldade: "avancada",
        configuracao: {
          conjuntos: [
            [
              {
                id: "cadeira",
                nome: "Cadeira",
                simbolo: "🪑"
              },
              {
                id: "cogumelo",
                nome: "Cogumelo",
                simbolo: "🍄"
              },
              {
                id: "xicara",
                nome: "Xícara",
                simbolo: "☕"
              },
              {
                id: "tulipa",
                nome: "Tulipa",
                simbolo: "🌷"
              },
              {
                id: "coco",
                nome: "Coco",
                simbolo: "🥥"
              },
              {
                id: "vela",
                nome: "Vela",
                simbolo: "🕯️"
              },
              {
                id: "flor",
                nome: "Flor",
                simbolo: "🌸"
              },
              {
                id: "escova",
                nome: "Escova de dentes",
                simbolo: "🪥"
              },
              {
                id: "manga",
                nome: "Manga",
                simbolo: "🥭"
              },
              {
                id: "folha",
                nome: "Folha",
                simbolo: "🍃"
              }
            ],
            [
              {
                id: "cenoura",
                nome: "Cenoura",
                simbolo: "🥕"
              },
              {
                id: "regua",
                nome: "Régua",
                simbolo: "📏"
              },
              {
                id: "tesoura",
                nome: "Tesoura",
                simbolo: "✂️"
              },
              {
                id: "morango",
                nome: "Morango",
                simbolo: "🍓"
              },
              {
                id: "lapis",
                nome: "Lápis",
                simbolo: "✏️"
              },
              {
                id: "pera",
                nome: "Pera",
                simbolo: "🍐"
              },
              {
                id: "laranja",
                nome: "Laranja",
                simbolo: "🍊"
              },
              {
                id: "banana",
                nome: "Banana",
                simbolo: "🍌"
              },
              {
                id: "papel",
                nome: "Papel",
                simbolo: "📄"
              },
              {
                id: "giz",
                nome: "Giz de cera",
                simbolo: "🖍️"
              }
            ]
          ]
        }
      }
    ]
  },
  {
    id: "labirinto",
    nome: "Caminhos e labirintos",
    descricao: "Pense no percurso e leve a peça até a chegada.",
    categoria: "raciocinio",
    instrucoes: "Use os botões de direção ou as setas do teclado com foco no jogo. Você pode mudar de caminho a qualquer momento.",
    tipoMecanica: "labirinto",
    versao: 3,
    faixaEtariaMin: 5,
    faixaEtariaMax: 8,
    ordemEditorial: 3,
    fases: [
      {
        numero: 1,
        trilha: "pequenos",
        titulo: "Primeiro caminho",
        objetivo: "Leve a peça até a chegada.",
        dificuldade: "simples",
        configuracao: {
          mapas: [
            [
              "#######",
              "#I#F..#",
              "#.#.###",
              "#.....#",
              "#######"
            ],
            [
              "#######",
              "#I..#.#",
              "#.###.#",
              "#....F#",
              "#######"
            ]
          ]
        }
      },
      {
        numero: 2,
        trilha: "pequenos",
        titulo: "Para que lado?",
        objetivo: "Escolha o caminho que leva à chegada.",
        dificuldade: "simples",
        configuracao: {
          mapas: [
            [
              "#########",
              "#I......#",
              "#.###.###",
              "#...#..F#",
              "#########"
            ],
            [
              "#########",
              "#I......#",
              "#.#.###.#",
              "#.#.#..F#",
              "#########"
            ]
          ]
        }
      },
      {
        numero: 3,
        trilha: "pequenos",
        titulo: "Escolhas no caminho",
        objetivo: "Explore as passagens para encontrar a chegada.",
        dificuldade: "media",
        configuracao: {
          mapas: [
            [
              "#########",
              "#I....#.#",
              "#.#.###.#",
              "#.#....F#",
              "###.###.#",
              "#.....#.#",
              "#########"
            ],
            [
              "#########",
              "#I....#.#",
              "#.#.#.#.#",
              "#.#.#...#",
              "#.###.###",
              "#...#..F#",
              "#########"
            ]
          ]
        }
      },
      {
        numero: 4,
        trilha: "pequenos",
        titulo: "Trajeto mais longo",
        objetivo: "Encontre a chegada passando pelas curvas.",
        dificuldade: "media",
        configuracao: {
          mapas: [
            [
              "#########",
              "#I....#.#",
              "###.###.#",
              "#.......#",
              "###.###.#",
              "#.....#.#",
              "#.###.###",
              "#.#....F#",
              "#########"
            ],
            [
              "#########",
              "#I..#...#",
              "#.#####.#",
              "#.......#",
              "#.#####.#",
              "#...#...#",
              "#.#.###.#",
              "#.#...#F#",
              "#########"
            ]
          ]
        }
      },
      {
        numero: 5,
        trilha: "pequenos",
        titulo: "O grande labirinto",
        objetivo: "Planeje as curvas para encontrar a chegada.",
        dificuldade: "avancada",
        configuracao: {
          mapas: [
            [
              "###########",
              "#I..#...#.#",
              "#.#####.#.#",
              "#.........#",
              "#.#######.#",
              "#.#...#...#",
              "#.#.###.#.#",
              "#.....#F#.#",
              "###########"
            ],
            [
              "###########",
              "#I........#",
              "#.#.#######",
              "#.#.#.....#",
              "#.###.#.###",
              "#.....#..F#",
              "#.#.#.#####",
              "#.#.#.....#",
              "###########"
            ]
          ]
        }
      },
      {
        numero: 6,
        trilha: "medios",
        titulo: "Corredores cruzados",
        objetivo: "Encontre a chegada entre corredores que se cruzam.",
        dificuldade: "simples",
        configuracao: {
          mapas: [
            [
              "###########",
              "#I........#",
              "#.#.#######",
              "#.#.#.#...#",
              "#.#.#.###.#",
              "#.#.......#",
              "#.#####.#.#",
              "#...#...#.#",
              "#######.###",
              "#F........#",
              "###########"
            ],
            [
              "###########",
              "#I#.......#",
              "#.#.#######",
              "#.....#...#",
              "###.###.###",
              "#.........#",
              "#.#####.###",
              "#.#.......#",
              "#####.#####",
              "#........F#",
              "###########"
            ]
          ]
        }
      },
      {
        numero: 7,
        trilha: "medios",
        titulo: "Muitas voltas",
        objetivo: "Siga as voltas sem perder a direção da chegada.",
        dificuldade: "simples",
        configuracao: {
          mapas: [
            [
              "###########",
              "#I........#",
              "#.#.###.###",
              "#.#...#...#",
              "###.###.#.#",
              "#.....#.#.#",
              "#.#.#.#.###",
              "#.#.#.#...#",
              "###.###.#.#",
              "#F#.#...#.#",
              "#.#####.###",
              "#.........#",
              "###########"
            ],
            [
              "###########",
              "#I........#",
              "#.###.#####",
              "#.#.......#",
              "#.#####.#.#",
              "#.#.....#.#",
              "#.###.#.#.#",
              "#.#...#.#.#",
              "#.#.#.#####",
              "#.#.#.....#",
              "###.#####.#",
              "#.....#F..#",
              "###########"
            ]
          ]
        }
      },
      {
        numero: 8,
        trilha: "medios",
        titulo: "Becos pelo caminho",
        objetivo: "Evite os becos e encontre a passagem certa.",
        dificuldade: "media",
        configuracao: {
          mapas: [
            [
              "#############",
              "#I........#.#",
              "#.#########.#",
              "#.....#.#.#.#",
              "#.#.###.#.#.#",
              "#.#.........#",
              "#.###.#####.#",
              "#...#.#.....#",
              "#.#.#.###.###",
              "#.#.#.#.#...#",
              "#.#####.###.#",
              "#.#....F....#",
              "#############"
            ],
            [
              "#############",
              "#I#.......#.#",
              "#.#.#######.#",
              "#...#.#.....#",
              "#.#.#.#.#.#.#",
              "#.#.#...#.#.#",
              "#.#.#.###.#.#",
              "#.#.#...#.#.#",
              "#.###.#####.#",
              "#.......#..F#",
              "#.#.#.#####.#",
              "#.#.#.....#.#",
              "#############"
            ]
          ]
        }
      },
      {
        numero: 9,
        trilha: "medios",
        titulo: "Labirinto quadrado",
        objetivo: "Atravesse o labirinto até a chegada.",
        dificuldade: "media",
        configuracao: {
          mapas: [
            [
              "#############",
              "#I..........#",
              "#.#.#.###.#.#",
              "#.#.#...#.#.#",
              "#.#.#####.#.#",
              "#.#...#...#.#",
              "#.#.#.#####.#",
              "#.#.#...#...#",
              "#.#.#.#####.#",
              "#.#.#.#.....#",
              "#######.#.#.#",
              "#F..#...#.#.#",
              "###.#.#.###.#",
              "#.....#.#...#",
              "#############"
            ],
            [
              "#############",
              "#I..........#",
              "#.#.#.###.#.#",
              "#.#.#.#...#.#",
              "#.#.###.#.#.#",
              "#.#.#...#.#.#",
              "#.#####.#####",
              "#.#.......#.#",
              "#.#.#####.#.#",
              "#.#...#.....#",
              "#######.#####",
              "#...........#",
              "#.#####.###.#",
              "#F#.......#.#",
              "#############"
            ]
          ]
        }
      },
      {
        numero: 10,
        trilha: "medios",
        titulo: "Caminho comprido",
        objetivo: "Planeje o percurso longo até a chegada.",
        dificuldade: "avancada",
        configuracao: {
          mapas: [
            [
              "###############",
              "#I....#...#...#",
              "#.#.#####.#.###",
              "#.#...........#",
              "#.###.#####.###",
              "#.#.#...#...#.#",
              "#.#.#.#.#.###.#",
              "#.#...#.#.....#",
              "#.#.#####.#.###",
              "#.#.....#.#.#.#",
              "###.#.#####.#.#",
              "#...#.#.#.#.#.#",
              "#######.#.#.#.#",
              "#F............#",
              "###############"
            ],
            [
              "###############",
              "#I....#...#..F#",
              "#.#####.#.#.###",
              "#.#.....#.#.#.#",
              "#.#.#######.#.#",
              "#.....#.#.....#",
              "#.#.#.#.#.###.#",
              "#.#.#...#...#.#",
              "###.#####.#####",
              "#.....#.#.....#",
              "###.###.#.#####",
              "#...#...#...#.#",
              "#.#.###.#.#.#.#",
              "#.#.......#...#",
              "###############"
            ]
          ]
        }
      },
      {
        numero: 11,
        trilha: "grandes",
        titulo: "Mapa largo",
        objetivo: "Observe o mapa inteiro antes de começar.",
        dificuldade: "simples",
        configuracao: {
          mapas: [
            [
              "###############",
              "#I............#",
              "#.#######.###.#",
              "#.......#...#.#",
              "#.#.#######.#.#",
              "#.#.......#.#.#",
              "###.#######.#.#",
              "#.#.....#.#.#.#",
              "#.#.#####.#####",
              "#.....#.......#",
              "#.###.#.###.###",
              "#...#...#...#F#",
              "#.###.#.#.###.#",
              "#.#...#.#...#.#",
              "#.###.#.###.#.#",
              "#...#.#.#.....#",
              "###############"
            ],
            [
              "###############",
              "#I#...........#",
              "#.#.#.#######.#",
              "#...#.......#.#",
              "###.#.#.#######",
              "#...#.#.......#",
              "#.#.###.###.###",
              "#.#...#.#...#.#",
              "#.#.#######.#.#",
              "#.#.#.........#",
              "#######.###.###",
              "#F....#.#.....#",
              "#####.#.#.#.#.#",
              "#.......#.#.#.#",
              "###.#.#.#.#.#.#",
              "#...#.#.#.#.#.#",
              "###############"
            ]
          ]
        }
      },
      {
        numero: 12,
        trilha: "grandes",
        titulo: "Planejar antes de andar",
        objetivo: "Olhe onde está a chegada e planeje o caminho.",
        dificuldade: "simples",
        configuracao: {
          mapas: [
            [
              "###############",
              "#I........#...#",
              "#.#.#.#.###.###",
              "#.#.#.#.......#",
              "#.#.#.###.###.#",
              "#.#.#.#...#...#",
              "#.###.###.#.#.#",
              "#...#.#...#.#.#",
              "###.#####.###.#",
              "#...#.#...#...#",
              "###.#.#.#.#.#.#",
              "#.#.#...#.#.#.#",
              "#.#####.###.###",
              "#...#.#.#.....#",
              "###.#.###.#.#.#",
              "#..F#.....#.#.#",
              "###.#.#.#####.#",
              "#.....#.#.....#",
              "###############"
            ],
            [
              "###############",
              "#I....#.......#",
              "#.#######.#.#.#",
              "#.........#.#.#",
              "#.###.#.###.#.#",
              "#...#.#.#...#.#",
              "#.#######.#####",
              "#.#...........#",
              "#.#.###.#.#####",
              "#.#...#.#.....#",
              "#.#.###.#.#####",
              "#.#...#.#.....#",
              "###.#.#.#.###.#",
              "#...#.#.#.#...#",
              "###.#.###.###.#",
              "#...#.#...#...#",
              "#.#.###.###.#.#",
              "#F#.#...#...#.#",
              "###############"
            ]
          ]
        }
      },
      {
        numero: 13,
        trilha: "grandes",
        titulo: "Voltas e mais voltas",
        objetivo: "Encontre a chegada no meio de muitas voltas.",
        dificuldade: "media",
        configuracao: {
          mapas: [
            [
              "###############",
              "#I..#.....#.#.#",
              "#.###.###.#.#.#",
              "#.......#.....#",
              "#.###.#.#####.#",
              "#.#...#.....#.#",
              "#.#.#######.###",
              "#.#.......#.#.#",
              "###.#########.#",
              "#.............#",
              "#.#.#.#.###.###",
              "#.#.#.#...#.#.#",
              "#.#.###.#####.#",
              "#.#...#.#.....#",
              "#.#######.#.#.#",
              "#.....#.#.#.#F#",
              "#.#####.#.#####",
              "#.............#",
              "#.#.#.#.#.#####",
              "#.#.#.#.#.....#",
              "###############"
            ],
            [
              "###############",
              "#I......#.#...#",
              "#.#.#####.#.###",
              "#.#.........#.#",
              "#.#.###.#.#.#.#",
              "#.#...#.#.#...#",
              "#.#.#######.#.#",
              "#.#...#.....#.#",
              "###.#####.###.#",
              "#...#.....#...#",
              "#####.###.###.#",
              "#.....#.....#.#",
              "###.###.###.###",
              "#...#.#...#...#",
              "###.#.###.#.###",
              "#.......#.#...#",
              "###.#######.###",
              "#.......#.....#",
              "#.#####.###.#.#",
              "#.....#..F#.#.#",
              "###############"
            ]
          ]
        }
      },
      {
        numero: 14,
        trilha: "grandes",
        titulo: "Labirinto alto",
        objetivo: "Suba e desça pelos corredores até a chegada.",
        dificuldade: "media",
        configuracao: {
          mapas: [
            [
              "###############",
              "#I............#",
              "#.#.###.#.#####",
              "#.#...#.#.....#",
              "#.#.#####.###.#",
              "#.#...#...#.#.#",
              "#.#.#####.#.#.#",
              "#.#...#...#...#",
              "#.#.#.#####.#.#",
              "#.#.#.#.....#.#",
              "#.#####.#.#.#.#",
              "#.#.....#.#.#.#",
              "#######.#.###.#",
              "#.......#.#...#",
              "###.#####.###.#",
              "#...#.....#.#.#",
              "#.#.###.###.#.#",
              "#.#.#.......#.#",
              "#.#.#####.#.#.#",
              "#.#.#.....#.#.#",
              "#.###.#.#.###.#",
              "#.#F..#.#...#.#",
              "###############"
            ],
            [
              "###############",
              "#I............#",
              "#.#.###.#.#.###",
              "#.#.#.#.#.#...#",
              "#.###.#.#.#####",
              "#...#...#.....#",
              "#.#.###.#.#.###",
              "#.#.#...#.#...#",
              "#.#.#.#.#.#.###",
              "#.#.#.#.#.#...#",
              "#.#.###.###.#.#",
              "#.#.#.....#.#.#",
              "#.#.#######.###",
              "#.#...#.......#",
              "#.#.#.###.###.#",
              "#.#.#...#.#...#",
              "###.#.###.###.#",
              "#...#.#...#...#",
              "#.#.#######.#.#",
              "#.#.#...#...#.#",
              "#######.###.###",
              "#F............#",
              "###############"
            ]
          ]
        }
      },
      {
        numero: 15,
        trilha: "grandes",
        titulo: "O maior labirinto",
        objetivo: "Atravesse o maior labirinto até a chegada.",
        dificuldade: "avancada",
        configuracao: {
          mapas: [
            [
              "###############",
              "#I....#.......#",
              "#.#.###.#######",
              "#.#...........#",
              "###.#.#.#.#.###",
              "#...#.#.#.#...#",
              "#.#.#.#.#.###.#",
              "#.#.#.#.#...#.#",
              "#.#######.#####",
              "#.#...........#",
              "#.###.#.#.#.#.#",
              "#.#...#.#.#.#.#",
              "###.###.#.#####",
              "#...#...#...#.#",
              "#.#.#.#####.#.#",
              "#.#.#.....#...#",
              "###.#.#.#######",
              "#...#.#...#...#",
              "###.#######.#.#",
              "#...........#.#",
              "#.#.#####.#.#.#",
              "#.#.#.....#.#F#",
              "###############"
            ],
            [
              "###############",
              "#I....#...#.#.#",
              "#.#####.###.#.#",
              "#.#.#...#...#.#",
              "#.#.#.#.###.#.#",
              "#.....#.......#",
              "#.#.#.#.#.#####",
              "#.#.#.#.#.#...#",
              "###.#####.#.###",
              "#.....#.......#",
              "#.#.#######.###",
              "#.#.....#.....#",
              "#.###.###.#####",
              "#.#...#.......#",
              "###.###.#.#####",
              "#.#.#...#.....#",
              "#.#####.#.#####",
              "#.......#.#...#",
              "#####.#.###.###",
              "#F#...#.......#",
              "#.###.#.#.###.#",
              "#.....#.#.#...#",
              "###############"
            ]
          ]
        }
      }
    ]
  }
].map((jogo) => comNiveisProprios(jogo, ...NIVEIS_PROPRIOS[jogo.id]));
