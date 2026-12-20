/**
 * Marco 1, conteúdo — Letra inicial (DEV-CAT-M1-CONTEUDO, ticket 04). Adivinha pela pista,
 * arquivada no V2-PALCO 05A, saiu do catálogo no PILOTO-01, ticket 14p (GOV-JOG-19-14).
 * Reaproveita o motor de escolha, sem rótulo que entregue a resposta (nomes ocultos, letra ou
 * sílaba declarada, pista sem o nome). Mãe e filhote e Metades saíram do ticket por decisão do
 * responsável (2026-11-27), por se parecerem com a Memória; serão substituídos depois do Marco 1.
 * Refeitos após a homologação de 2026-11-27: as distrações ficam cada vez mais parecidas com a
 * resposta (sons vizinhos e mesma letra; figuras do mesmo tipo), medidas pela régua.
 * 15 fases em três trilhas, duas variantes por fase, aprovadas pela régua
 * (npm run regua:jogos -w @pef/api -- --estrito). Revisão humana na homologação.
 */
export const CATALOGO_JOGOS_MEMORIA_ESCOLHA_E5 = [
  {
    id: "letra-inicial",
    nome: "Letra inicial",
    descricao: "Escolha a figura cujo nome começa com a letra ou a sílaba pedida.",
    categoria: "linguagem",
    instrucoes: "Leia a letra com a criança e falem juntos o nome de cada figura. Toque na que começa assim; o nome aparece depois do acerto.",
    tipoMecanica: "escolha",
    versao: 1,
    faixaEtariaMin: 5,
    faixaEtariaMax: 12,
    ordemEditorial: 15,
    fases: [
      {
        numero: 1,
        trilha: "pequenos",
        dificuldade: "simples",
        titulo: "Letra inicial · 2 figuras",
        objetivo: "Escolha, entre 2 figuras, a que começa com a letra pedida.",
        configuracao: {
          conjuntos: [
            {
              enunciado: "Qual figura começa com B?",
              inicio: "B",
              ocultarNomes: true,
              opcoes: [
                {
                  id: "bola",
                  nome: "Bola",
                  simbolo: "⚽"
                },
                {
                  id: "uva",
                  nome: "Uva",
                  simbolo: "🍇"
                }
              ],
              resposta: "bola",
              dica: "Fale devagar o nome de cada figura. Qual começa com o mesmo som de “bebê”?"
            },
            {
              enunciado: "Qual figura começa com S?",
              inicio: "S",
              ocultarNomes: true,
              opcoes: [
                {
                  id: "sol",
                  nome: "Sol",
                  simbolo: "☀️"
                },
                {
                  id: "ovo",
                  nome: "Ovo",
                  simbolo: "🥚"
                }
              ],
              resposta: "sol",
              dica: "Fale devagar o nome de cada figura. Qual começa com o mesmo som de “sopa”?"
            }
          ]
        }
      },
      {
        numero: 2,
        trilha: "pequenos",
        dificuldade: "simples",
        titulo: "Letra inicial · 3 figuras",
        objetivo: "Escolha, entre 3 figuras, a que começa com a letra pedida.",
        configuracao: {
          conjuntos: [
            {
              enunciado: "Qual figura começa com U?",
              inicio: "U",
              ocultarNomes: true,
              opcoes: [
                {
                  id: "uva",
                  nome: "Uva",
                  simbolo: "🍇"
                },
                {
                  id: "gato",
                  nome: "Gato",
                  simbolo: "🐈"
                },
                {
                  id: "mel",
                  nome: "Mel",
                  simbolo: "🍯"
                }
              ],
              resposta: "uva",
              dica: "Fale devagar o nome de cada figura. Qual começa com o mesmo som de “um”?"
            },
            {
              enunciado: "Qual figura começa com L?",
              inicio: "L",
              ocultarNomes: true,
              opcoes: [
                {
                  id: "lua",
                  nome: "Lua",
                  simbolo: "🌙"
                },
                {
                  id: "ovo",
                  nome: "Ovo",
                  simbolo: "🥚"
                },
                {
                  id: "casa",
                  nome: "Casa",
                  simbolo: "🏠"
                }
              ],
              resposta: "lua",
              dica: "Fale devagar o nome de cada figura. Qual começa com o mesmo som de “lata”?"
            }
          ]
        }
      },
      {
        numero: 3,
        trilha: "pequenos",
        dificuldade: "media",
        titulo: "Letra inicial · 3 figuras",
        objetivo: "Escolha, entre 3 figuras, a que começa com a letra pedida.",
        configuracao: {
          conjuntos: [
            {
              enunciado: "Qual figura começa com B?",
              inicio: "B",
              ocultarNomes: true,
              opcoes: [
                {
                  id: "barco",
                  nome: "Barco",
                  simbolo: "⛵"
                },
                {
                  id: "pato",
                  nome: "Pato",
                  simbolo: "🦆"
                },
                {
                  id: "uva",
                  nome: "Uva",
                  simbolo: "🍇"
                }
              ],
              resposta: "barco",
              dica: "Fale devagar o nome de cada figura. Qual começa com o mesmo som de “bebê”?"
            },
            {
              enunciado: "Qual figura começa com T?",
              inicio: "T",
              ocultarNomes: true,
              opcoes: [
                {
                  id: "trem",
                  nome: "Trem",
                  simbolo: "🚂"
                },
                {
                  id: "dado",
                  nome: "Dado",
                  simbolo: "🎲"
                },
                {
                  id: "ovo",
                  nome: "Ovo",
                  simbolo: "🥚"
                }
              ],
              resposta: "trem",
              dica: "Fale devagar o nome de cada figura. Qual começa com o mesmo som de “tatu”?"
            }
          ]
        }
      },
      {
        numero: 4,
        trilha: "pequenos",
        dificuldade: "media",
        titulo: "Letra inicial · 4 figuras",
        objetivo: "Escolha, entre 4 figuras, a que começa com a letra pedida.",
        configuracao: {
          conjuntos: [
            {
              enunciado: "Qual figura começa com M?",
              inicio: "M",
              ocultarNomes: true,
              opcoes: [
                {
                  id: "macaco",
                  nome: "Macaco",
                  simbolo: "🐒"
                },
                {
                  id: "nuvem",
                  nome: "Nuvem",
                  simbolo: "☁️"
                },
                {
                  id: "ovo",
                  nome: "Ovo",
                  simbolo: "🥚"
                },
                {
                  id: "sol",
                  nome: "Sol",
                  simbolo: "☀️"
                }
              ],
              resposta: "macaco",
              dica: "Fale devagar o nome de cada figura. Qual começa com o mesmo som de “mamãe”?"
            },
            {
              enunciado: "Qual figura começa com F?",
              inicio: "F",
              ocultarNomes: true,
              opcoes: [
                {
                  id: "foguete",
                  nome: "Foguete",
                  simbolo: "🚀"
                },
                {
                  id: "vela",
                  nome: "Vela",
                  simbolo: "🕯️"
                },
                {
                  id: "uva",
                  nome: "Uva",
                  simbolo: "🍇"
                },
                {
                  id: "gato",
                  nome: "Gato",
                  simbolo: "🐈"
                }
              ],
              resposta: "foguete",
              dica: "Fale devagar o nome de cada figura. Qual começa com o mesmo som de “fada”?"
            }
          ]
        }
      },
      {
        numero: 5,
        trilha: "pequenos",
        dificuldade: "avancada",
        titulo: "Letra inicial · 4 figuras",
        objetivo: "Escolha, entre 4 figuras, a que começa com a letra pedida.",
        configuracao: {
          conjuntos: [
            {
              enunciado: "Qual figura começa com P?",
              inicio: "P",
              ocultarNomes: true,
              opcoes: [
                {
                  id: "pato",
                  nome: "Pato",
                  simbolo: "🦆"
                },
                {
                  id: "bola",
                  nome: "Bola",
                  simbolo: "⚽"
                },
                {
                  id: "banana",
                  nome: "Banana",
                  simbolo: "🍌"
                },
                {
                  id: "uva",
                  nome: "Uva",
                  simbolo: "🍇"
                }
              ],
              resposta: "pato",
              dica: "Fale devagar o nome de cada figura. Qual começa com o mesmo som de “papai”?"
            },
            {
              enunciado: "Qual figura começa com G?",
              inicio: "G",
              ocultarNomes: true,
              opcoes: [
                {
                  id: "gato",
                  nome: "Gato",
                  simbolo: "🐈"
                },
                {
                  id: "casa",
                  nome: "Casa",
                  simbolo: "🏠"
                },
                {
                  id: "cama",
                  nome: "Cama",
                  simbolo: "🛏️"
                },
                {
                  id: "ovo",
                  nome: "Ovo",
                  simbolo: "🥚"
                }
              ],
              resposta: "gato",
              dica: "Fale devagar o nome de cada figura. Qual começa com o mesmo som de “gol”?"
            }
          ]
        }
      },
      {
        numero: 6,
        trilha: "medios",
        dificuldade: "simples",
        titulo: "Sons parecidos · 5 figuras",
        objetivo: "Escolha, entre 5 figuras, a que começa com a letra pedida. Cuidado com os sons parecidos.",
        configuracao: {
          conjuntos: [
            {
              enunciado: "Qual figura começa com B?",
              inicio: "B",
              ocultarNomes: true,
              opcoes: [
                {
                  id: "banana",
                  nome: "Banana",
                  simbolo: "🍌"
                },
                {
                  id: "pato",
                  nome: "Pato",
                  simbolo: "🦆"
                },
                {
                  id: "pera",
                  nome: "Pera",
                  simbolo: "🍐"
                },
                {
                  id: "uva",
                  nome: "Uva",
                  simbolo: "🍇"
                },
                {
                  id: "sol",
                  nome: "Sol",
                  simbolo: "☀️"
                }
              ],
              resposta: "banana",
              dica: "B e P soam parecidos. Fale devagar: qual figura começa com o som de “bebê”?"
            },
            {
              enunciado: "Qual figura começa com D?",
              inicio: "D",
              ocultarNomes: true,
              opcoes: [
                {
                  id: "dado",
                  nome: "Dado",
                  simbolo: "🎲"
                },
                {
                  id: "trem",
                  nome: "Trem",
                  simbolo: "🚂"
                },
                {
                  id: "tigela",
                  nome: "Tigela",
                  simbolo: "🥣"
                },
                {
                  id: "ovo",
                  nome: "Ovo",
                  simbolo: "🥚"
                },
                {
                  id: "lua",
                  nome: "Lua",
                  simbolo: "🌙"
                }
              ],
              resposta: "dado",
              dica: "D e T soam parecidos. Fale devagar: qual figura começa com o som de “dedo”?"
            }
          ]
        }
      },
      {
        numero: 7,
        trilha: "medios",
        dificuldade: "simples",
        titulo: "Sons parecidos · 5 figuras",
        objetivo: "Escolha, entre 5 figuras, a que começa com a letra pedida. Cuidado com os sons parecidos.",
        configuracao: {
          conjuntos: [
            {
              enunciado: "Qual figura começa com C?",
              inicio: "C",
              ocultarNomes: true,
              opcoes: [
                {
                  id: "casa",
                  nome: "Casa",
                  simbolo: "🏠"
                },
                {
                  id: "gato",
                  nome: "Gato",
                  simbolo: "🐈"
                },
                {
                  id: "galinha",
                  nome: "Galinha",
                  simbolo: "🐔"
                },
                {
                  id: "gota",
                  nome: "Gota",
                  simbolo: "💧"
                },
                {
                  id: "uva",
                  nome: "Uva",
                  simbolo: "🍇"
                }
              ],
              resposta: "casa",
              dica: "C e G soam parecidos. Fale devagar: qual figura começa com o som de “copo”?"
            },
            {
              enunciado: "Qual figura começa com F?",
              inicio: "F",
              ocultarNomes: true,
              opcoes: [
                {
                  id: "folha",
                  nome: "Folha",
                  simbolo: "🍃"
                },
                {
                  id: "vela",
                  nome: "Vela",
                  simbolo: "🕯️"
                },
                {
                  id: "vaso",
                  nome: "Vaso",
                  simbolo: "🪴"
                },
                {
                  id: "vento",
                  nome: "Vento",
                  simbolo: "🌬️"
                },
                {
                  id: "ovo",
                  nome: "Ovo",
                  simbolo: "🥚"
                }
              ],
              resposta: "folha",
              dica: "F e V soam parecidos. Fale devagar: qual figura começa com o som de “fada”?"
            }
          ]
        }
      },
      {
        numero: 8,
        trilha: "medios",
        dificuldade: "media",
        titulo: "Sons parecidos · 6 figuras",
        objetivo: "Escolha, entre 6 figuras, a que começa com a letra pedida. Cuidado com os sons parecidos.",
        configuracao: {
          conjuntos: [
            {
              enunciado: "Qual figura começa com P?",
              inicio: "P",
              ocultarNomes: true,
              opcoes: [
                {
                  id: "pera",
                  nome: "Pera",
                  simbolo: "🍐"
                },
                {
                  id: "bola",
                  nome: "Bola",
                  simbolo: "⚽"
                },
                {
                  id: "barco",
                  nome: "Barco",
                  simbolo: "⛵"
                },
                {
                  id: "bolo",
                  nome: "Bolo",
                  simbolo: "🎂"
                },
                {
                  id: "uva",
                  nome: "Uva",
                  simbolo: "🍇"
                },
                {
                  id: "sol",
                  nome: "Sol",
                  simbolo: "☀️"
                }
              ],
              resposta: "pera",
              dica: "P e B soam parecidos. Fale devagar: qual figura começa com o som de “papai”?"
            },
            {
              enunciado: "Qual figura começa com C?",
              inicio: "C",
              ocultarNomes: true,
              opcoes: [
                {
                  id: "cama",
                  nome: "Cama",
                  simbolo: "🛏️"
                },
                {
                  id: "gato",
                  nome: "Gato",
                  simbolo: "🐈"
                },
                {
                  id: "galinha",
                  nome: "Galinha",
                  simbolo: "🐔"
                },
                {
                  id: "guarda-chuva",
                  nome: "Guarda-chuva",
                  simbolo: "☂️"
                },
                {
                  id: "ovo",
                  nome: "Ovo",
                  simbolo: "🥚"
                },
                {
                  id: "sol",
                  nome: "Sol",
                  simbolo: "☀️"
                }
              ],
              resposta: "cama",
              dica: "C e G soam parecidos. Fale devagar: qual figura começa com o som de “copo”?"
            }
          ]
        }
      },
      {
        numero: 9,
        trilha: "medios",
        dificuldade: "media",
        titulo: "Sons parecidos · 6 figuras",
        objetivo: "Escolha, entre 6 figuras, a que começa com a letra pedida. Cuidado com os sons parecidos.",
        configuracao: {
          conjuntos: [
            {
              enunciado: "Qual figura começa com G?",
              inicio: "G",
              ocultarNomes: true,
              opcoes: [
                {
                  id: "galinha",
                  nome: "Galinha",
                  simbolo: "🐔"
                },
                {
                  id: "casa",
                  nome: "Casa",
                  simbolo: "🏠"
                },
                {
                  id: "carro",
                  nome: "Carro",
                  simbolo: "🚗"
                },
                {
                  id: "coco",
                  nome: "Coco",
                  simbolo: "🥥"
                },
                {
                  id: "cadeira",
                  nome: "Cadeira",
                  simbolo: "🪑"
                },
                {
                  id: "uva",
                  nome: "Uva",
                  simbolo: "🍇"
                }
              ],
              resposta: "galinha",
              dica: "G e C soam parecidos. Fale devagar: qual figura começa com o som de “gol”?"
            },
            {
              enunciado: "Qual figura começa com V?",
              inicio: "V",
              ocultarNomes: true,
              opcoes: [
                {
                  id: "vaso",
                  nome: "Vaso",
                  simbolo: "🪴"
                },
                {
                  id: "foguete",
                  nome: "Foguete",
                  simbolo: "🚀"
                },
                {
                  id: "flor",
                  nome: "Flor",
                  simbolo: "🌸"
                },
                {
                  id: "folha",
                  nome: "Folha",
                  simbolo: "🍃"
                },
                {
                  id: "fogo",
                  nome: "Fogo",
                  simbolo: "🔥"
                },
                {
                  id: "uva",
                  nome: "Uva",
                  simbolo: "🍇"
                }
              ],
              resposta: "vaso",
              dica: "V e F soam parecidos. Fale devagar: qual figura começa com o som de “vovó”?"
            }
          ]
        }
      },
      {
        numero: 10,
        trilha: "medios",
        dificuldade: "avancada",
        titulo: "Sons parecidos · 6 figuras",
        objetivo: "Escolha, entre 6 figuras, a que começa com a letra pedida. Cuidado com os sons parecidos.",
        configuracao: {
          conjuntos: [
            {
              enunciado: "Qual figura começa com B?",
              inicio: "B",
              ocultarNomes: true,
              opcoes: [
                {
                  id: "biscoito",
                  nome: "Biscoito",
                  simbolo: "🍪"
                },
                {
                  id: "pato",
                  nome: "Pato",
                  simbolo: "🦆"
                },
                {
                  id: "peixe",
                  nome: "Peixe",
                  simbolo: "🐟"
                },
                {
                  id: "pipa",
                  nome: "Pipa",
                  simbolo: "🪁"
                },
                {
                  id: "polvo",
                  nome: "Polvo",
                  simbolo: "🐙"
                },
                {
                  id: "porco",
                  nome: "Porco",
                  simbolo: "🐖"
                }
              ],
              resposta: "biscoito",
              dica: "B e P soam parecidos. Fale devagar: qual figura começa com o som de “bebê”?"
            },
            {
              enunciado: "Qual figura começa com P?",
              inicio: "P",
              ocultarNomes: true,
              opcoes: [
                {
                  id: "pipa",
                  nome: "Pipa",
                  simbolo: "🪁"
                },
                {
                  id: "bola",
                  nome: "Bola",
                  simbolo: "⚽"
                },
                {
                  id: "barco",
                  nome: "Barco",
                  simbolo: "⛵"
                },
                {
                  id: "bolo",
                  nome: "Bolo",
                  simbolo: "🎂"
                },
                {
                  id: "banana",
                  nome: "Banana",
                  simbolo: "🍌"
                },
                {
                  id: "balao",
                  nome: "Balão",
                  simbolo: "🎈"
                }
              ],
              resposta: "pipa",
              dica: "P e B soam parecidos. Fale devagar: qual figura começa com o som de “papai”?"
            }
          ]
        }
      },
      {
        numero: 11,
        trilha: "grandes",
        dificuldade: "simples",
        titulo: "Sílaba inicial · 7 figuras",
        objetivo: "Escolha, entre 7 figuras que começam com a mesma letra, a que começa com a sílaba pedida.",
        configuracao: {
          conjuntos: [
            {
              enunciado: "Qual figura começa com PO?",
              inicio: "PO",
              ocultarNomes: true,
              opcoes: [
                {
                  id: "polvo",
                  nome: "Polvo",
                  simbolo: "🐙"
                },
                {
                  id: "pera",
                  nome: "Pera",
                  simbolo: "🍐"
                },
                {
                  id: "pipa",
                  nome: "Pipa",
                  simbolo: "🪁"
                },
                {
                  id: "pao",
                  nome: "Pão",
                  simbolo: "🍞"
                },
                {
                  id: "prato",
                  nome: "Prato",
                  simbolo: "🍽️"
                },
                {
                  id: "patinete",
                  nome: "Patinete",
                  simbolo: "🛴"
                },
                {
                  id: "pessego",
                  nome: "Pêssego",
                  simbolo: "🍑"
                }
              ],
              resposta: "polvo",
              dica: "Fale o nome de cada figura bem devagar, em pedaços. Qual começa com “po”, como em “pote”?"
            },
            {
              enunciado: "Qual figura começa com CO?",
              inicio: "CO",
              ocultarNomes: true,
              opcoes: [
                {
                  id: "coco",
                  nome: "Coco",
                  simbolo: "🥥"
                },
                {
                  id: "casa",
                  nome: "Casa",
                  simbolo: "🏠"
                },
                {
                  id: "cama",
                  nome: "Cama",
                  simbolo: "🛏️"
                },
                {
                  id: "carro",
                  nome: "Carro",
                  simbolo: "🚗"
                },
                {
                  id: "cadeira",
                  nome: "Cadeira",
                  simbolo: "🪑"
                },
                {
                  id: "cacto",
                  nome: "Cacto",
                  simbolo: "🌵"
                },
                {
                  id: "cesto",
                  nome: "Cesto",
                  simbolo: "🧺"
                }
              ],
              resposta: "coco",
              dica: "Fale o nome de cada figura bem devagar, em pedaços. Qual começa com “co”, como em “copo”?"
            }
          ]
        }
      },
      {
        numero: 12,
        trilha: "grandes",
        dificuldade: "simples",
        titulo: "Sílaba inicial · 7 figuras",
        objetivo: "Escolha, entre 7 figuras que começam com a mesma letra, a que começa com a sílaba pedida.",
        configuracao: {
          conjuntos: [
            {
              enunciado: "Qual figura começa com BI?",
              inicio: "BI",
              ocultarNomes: true,
              opcoes: [
                {
                  id: "bicicleta",
                  nome: "Bicicleta",
                  simbolo: "🚲"
                },
                {
                  id: "banana",
                  nome: "Banana",
                  simbolo: "🍌"
                },
                {
                  id: "barco",
                  nome: "Barco",
                  simbolo: "⛵"
                },
                {
                  id: "bola",
                  nome: "Bola",
                  simbolo: "⚽"
                },
                {
                  id: "bolo",
                  nome: "Bolo",
                  simbolo: "🎂"
                },
                {
                  id: "balao",
                  nome: "Balão",
                  simbolo: "🎈"
                },
                {
                  id: "bone",
                  nome: "Boné",
                  simbolo: "🧢"
                }
              ],
              resposta: "bicicleta",
              dica: "Fale o nome de cada figura bem devagar, em pedaços. Qual começa com “bi”, como em “bico”?"
            },
            {
              enunciado: "Qual figura começa com ME?",
              inicio: "ME",
              ocultarNomes: true,
              opcoes: [
                {
                  id: "melancia",
                  nome: "Melancia",
                  simbolo: "🍉"
                },
                {
                  id: "maca",
                  nome: "Maçã",
                  simbolo: "🍎"
                },
                {
                  id: "macaco",
                  nome: "Macaco",
                  simbolo: "🐒"
                },
                {
                  id: "manga",
                  nome: "Manga",
                  simbolo: "🥭"
                },
                {
                  id: "milho",
                  nome: "Milho",
                  simbolo: "🌽"
                },
                {
                  id: "mochila",
                  nome: "Mochila",
                  simbolo: "🎒"
                },
                {
                  id: "moto",
                  nome: "Moto",
                  simbolo: "🛵"
                }
              ],
              resposta: "melancia",
              dica: "Fale o nome de cada figura bem devagar, em pedaços. Qual começa com “me”, como em “menino”?"
            }
          ]
        }
      },
      {
        numero: 13,
        trilha: "grandes",
        dificuldade: "media",
        titulo: "Sílaba inicial · 8 figuras",
        objetivo: "Escolha, entre 8 figuras que começam com a mesma letra, a que começa com a sílaba pedida.",
        configuracao: {
          conjuntos: [
            {
              enunciado: "Qual figura começa com PE?",
              inicio: "PE",
              ocultarNomes: true,
              opcoes: [
                {
                  id: "peixe",
                  nome: "Peixe",
                  simbolo: "🐟"
                },
                {
                  id: "pato",
                  nome: "Pato",
                  simbolo: "🦆"
                },
                {
                  id: "pao",
                  nome: "Pão",
                  simbolo: "🍞"
                },
                {
                  id: "pipa",
                  nome: "Pipa",
                  simbolo: "🪁"
                },
                {
                  id: "pinguim",
                  nome: "Pinguim",
                  simbolo: "🐧"
                },
                {
                  id: "polvo",
                  nome: "Polvo",
                  simbolo: "🐙"
                },
                {
                  id: "porco",
                  nome: "Porco",
                  simbolo: "🐖"
                },
                {
                  id: "prato",
                  nome: "Prato",
                  simbolo: "🍽️"
                }
              ],
              resposta: "peixe",
              dica: "Fale o nome de cada figura bem devagar, em pedaços. Qual começa com “pe”, como em “pena”?"
            },
            {
              enunciado: "Qual figura começa com CA?",
              inicio: "CA",
              ocultarNomes: true,
              opcoes: [
                {
                  id: "caracol",
                  nome: "Caracol",
                  simbolo: "🐌"
                },
                {
                  id: "coco",
                  nome: "Coco",
                  simbolo: "🥥"
                },
                {
                  id: "coelho",
                  nome: "Coelho",
                  simbolo: "🐇"
                },
                {
                  id: "cogumelo",
                  nome: "Cogumelo",
                  simbolo: "🍄"
                },
                {
                  id: "cometa",
                  nome: "Cometa",
                  simbolo: "☄️"
                },
                {
                  id: "correio",
                  nome: "Correio",
                  simbolo: "📮"
                },
                {
                  id: "cereja",
                  nome: "Cereja",
                  simbolo: "🍒"
                },
                {
                  id: "cenoura",
                  nome: "Cenoura",
                  simbolo: "🥕"
                }
              ],
              resposta: "caracol",
              dica: "Fale o nome de cada figura bem devagar, em pedaços. Qual começa com “ca”, como em “caneca”?"
            }
          ]
        }
      },
      {
        numero: 14,
        trilha: "grandes",
        dificuldade: "media",
        titulo: "Sílaba inicial · 8 figuras",
        objetivo: "Escolha, entre 8 figuras que começam com a mesma letra, a que começa com a sílaba pedida.",
        configuracao: {
          conjuntos: [
            {
              enunciado: "Qual figura começa com MO?",
              inicio: "MO",
              ocultarNomes: true,
              opcoes: [
                {
                  id: "morango",
                  nome: "Morango",
                  simbolo: "🍓"
                },
                {
                  id: "maca",
                  nome: "Maçã",
                  simbolo: "🍎"
                },
                {
                  id: "macaco",
                  nome: "Macaco",
                  simbolo: "🐒"
                },
                {
                  id: "manga",
                  nome: "Manga",
                  simbolo: "🥭"
                },
                {
                  id: "milho",
                  nome: "Milho",
                  simbolo: "🌽"
                },
                {
                  id: "mel",
                  nome: "Mel",
                  simbolo: "🍯"
                },
                {
                  id: "melancia",
                  nome: "Melancia",
                  simbolo: "🍉"
                },
                {
                  id: "meia",
                  nome: "Meia",
                  simbolo: "🧦"
                }
              ],
              resposta: "morango",
              dica: "Fale o nome de cada figura bem devagar, em pedaços. Qual começa com “mo”, como em “mola”?"
            },
            {
              enunciado: "Qual figura começa com PI?",
              inicio: "PI",
              ocultarNomes: true,
              opcoes: [
                {
                  id: "pinguim",
                  nome: "Pinguim",
                  simbolo: "🐧"
                },
                {
                  id: "pato",
                  nome: "Pato",
                  simbolo: "🦆"
                },
                {
                  id: "passaro",
                  nome: "Pássaro",
                  simbolo: "🐦"
                },
                {
                  id: "peixe",
                  nome: "Peixe",
                  simbolo: "🐟"
                },
                {
                  id: "polvo",
                  nome: "Polvo",
                  simbolo: "🐙"
                },
                {
                  id: "porco",
                  nome: "Porco",
                  simbolo: "🐖"
                },
                {
                  id: "pera",
                  nome: "Pera",
                  simbolo: "🍐"
                },
                {
                  id: "porta",
                  nome: "Porta",
                  simbolo: "🚪"
                }
              ],
              resposta: "pinguim",
              dica: "Fale o nome de cada figura bem devagar, em pedaços. Qual começa com “pi”, como em “pilha”?"
            }
          ]
        }
      },
      {
        numero: 15,
        trilha: "grandes",
        dificuldade: "avancada",
        titulo: "Sílaba inicial · 8 figuras",
        objetivo: "Escolha, entre 8 figuras que começam com a mesma letra, a que começa com a sílaba pedida.",
        configuracao: {
          conjuntos: [
            {
              enunciado: "Qual figura começa com PO?",
              inicio: "PO",
              ocultarNomes: true,
              opcoes: [
                {
                  id: "porco",
                  nome: "Porco",
                  simbolo: "🐖"
                },
                {
                  id: "pato",
                  nome: "Pato",
                  simbolo: "🦆"
                },
                {
                  id: "passaro",
                  nome: "Pássaro",
                  simbolo: "🐦"
                },
                {
                  id: "peixe",
                  nome: "Peixe",
                  simbolo: "🐟"
                },
                {
                  id: "pinguim",
                  nome: "Pinguim",
                  simbolo: "🐧"
                },
                {
                  id: "pintinho",
                  nome: "Pintinho",
                  simbolo: "🐣"
                },
                {
                  id: "pera",
                  nome: "Pera",
                  simbolo: "🍐"
                },
                {
                  id: "pipa",
                  nome: "Pipa",
                  simbolo: "🪁"
                }
              ],
              resposta: "porco",
              dica: "Fale o nome de cada figura bem devagar, em pedaços. Qual começa com “po”, como em “pote”?"
            },
            {
              enunciado: "Qual figura começa com PA?",
              inicio: "PA",
              ocultarNomes: true,
              opcoes: [
                {
                  id: "pato",
                  nome: "Pato",
                  simbolo: "🦆"
                },
                {
                  id: "pera",
                  nome: "Pera",
                  simbolo: "🍐"
                },
                {
                  id: "peixe",
                  nome: "Peixe",
                  simbolo: "🐟"
                },
                {
                  id: "pinguim",
                  nome: "Pinguim",
                  simbolo: "🐧"
                },
                {
                  id: "pintinho",
                  nome: "Pintinho",
                  simbolo: "🐣"
                },
                {
                  id: "polvo",
                  nome: "Polvo",
                  simbolo: "🐙"
                },
                {
                  id: "porco",
                  nome: "Porco",
                  simbolo: "🐖"
                },
                {
                  id: "pessego",
                  nome: "Pêssego",
                  simbolo: "🍑"
                }
              ],
              resposta: "pato",
              dica: "Fale o nome de cada figura bem devagar, em pedaços. Qual começa com “pa”, como em “panela”?"
            }
          ]
        }
      }
    ]
  }
];
