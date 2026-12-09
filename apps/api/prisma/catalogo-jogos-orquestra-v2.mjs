/**
 * Orquestra do Bosque (V2-JOGOS-2D 05 / HOM-08E-05).
 * Fácil: 4 músicos SOCR. Médio+: 6 (SOCRTE = dó–ré–mi–fá–sol–lá) em melodias escalares.
 */
const COMPRIMENTOS = [
  [2, 2, 3], [2, 3, 3], [2, 3, 4], [3, 3, 4], [3, 4, 4],
  [3, 4, 4], [3, 4, 5], [3, 4, 5], [3, 4, 5], [4, 4, 5],
  [4, 5, 5], [4, 5, 6], [4, 5, 6], [5, 6, 6], [5, 6, 7],
];

/** Escala dó–lá nos códigos S O C R T E. */
const ESCALA = "SOCRTE";

function melodia(inicio, comprimento, passo = 1) {
  let s = "";
  for (let i = 0; i < comprimento; i += 1) {
    s += ESCALA[((inicio + i * passo) % 6 + 6) % 6];
  }
  return s;
}

/** Duas variantes × três sequências distintas, sempre com T ou E (elenco Médio). */
function cenariosMelodicos(indiceComprimento, semente) {
  const comprimentos = COMPRIMENTOS[indiceComprimento];
  const variantes = [];
  for (let v = 0; v < 2; v += 1) {
    const base = (semente + v * 2) % 6;
    const a = melodia(base, comprimentos[0], 1);
    const b = melodia((base + 2) % 6, comprimentos[1], 1);
    let c = melodia((base + 5) % 6, comprimentos[2], -1);
    if (c === a || c === b) c = melodia((base + 1) % 6, comprimentos[2], 1);
    // Garante presença de sol/lá (T/E) no conjunto das três.
    if (![a, b, c].some((seq) => /[TE]/.test(seq))) {
      c = `${c.slice(0, -1)}T`;
      if (c === a || c === b || c.length < 2) c = melodia(4, comprimentos[2], 1);
    }
    variantes.push([a, b, c]);
  }
  return variantes;
}

const CENARIOS = [
  [ // 1 — 2 músicos
    ["SO", "OS", "SOS"],
    ["OS", "SO", "OSO"],
  ],
  [ // 2 — 3 músicos
    ["SC", "SCO", "OSC"],
    ["CS", "CSO", "SCO"],
  ],
  [ // 3 — referência
    ["SO", "CSR", "OCSR"],
    ["OS", "RCS", "SRCS"],
  ],
  [ // 4
    ["SOC", "OSC", "SOCR"],
    ["COS", "SCO", "COSR"],
  ],
  [ // 5 — 3 músicos
    ["SOR", "SROS", "ORSO"],
    ["ROS", "ROSR", "SROS"],
  ],
  [ // 6 — 4 músicos
    ["SRS", "SCOR", "RSOC"],
    ["CRC", "CRSO", "SCRC"],
  ],
  [ // 7 — 3 músicos
    ["COS", "COSC", "COSCO"],
    ["OSC", "OSCO", "OSCOS"],
  ],
  [ // 8 — referência
    ["COR", "SCOR", "OSRCO"],
    ["ROC", "CROS", "SCORO"],
  ],
  [ // 9 — consecutivo
    ["CSS", "CSSO", "CSSOR"],
    ["SRR", "SRRO", "SRROC"],
  ],
  [ // 10
    ["SCOR", "ORCS", "SCORS"],
    ["ROCS", "CSOR", "ROCSO"],
  ],
  [ // 11
    ["SCOR", "SCORO", "OSCOR"],
    ["ROCS", "ROCSO", "CROSO"],
  ],
  [ // 12 — ecos baixos (consecutivo local)
    ["ROCS", "ROCSS", "ORCSSO"],
    ["SCOR", "SCORR", "RSCORR"],
  ],
  [ // 13 — referência
    ["ROCS", "CRSRO", "SCOSRC"],
    ["SCOR", "ORCSR", "RSCORS"],
  ],
  [ // 14 — consecutivo S
    ["SSOCR", "SSOCRO", "RSSOCO"],
    ["OOSCR", "OOSCRO", "SOOSCR"],
  ],
  [ // 15
    ["SSROC", "SSROCS", "SSROCSO"],
    ["OORSC", "OORSCR", "OORSCRO"],
  ],
];

export const CATALOGO_JOGO_ORQUESTRA_V2 = [{
  id: "orquestra-bosque",
  nome: "Orquestra do Bosque",
  descricao: "Observe os bichos e toque neles na mesma ordem.",
  instrucoes: "Observe os bichos. Depois toque neles na mesma ordem.",
  categoria: "memoria_atencao",
  tipoMecanica: "orquestra",
  versao: 1,
  faixaEtariaMin: 5,
  faixaEtariaMax: 12,
  ordemEditorial: 29,
  fases: CENARIOS.map((cenarios, i) => {
    const comprimentos = COMPRIMENTOS[i];
    const medioIdx = Math.min(i + 5, COMPRIMENTOS.length - 1);
    const dificilIdx = Math.min(i + 8, COMPRIMENTOS.length - 1);
    const expertIdx = Math.min(i + 10, COMPRIMENTOS.length - 1);
    return {
      numero: i + 1,
      trilha: i < 5 ? "pequenos" : i < 10 ? "medios" : "grandes",
      titulo: i === 12 ? "Concerto do bosque" : `Melodia ${i + 1}`,
      objetivo: `Repita as três rodadas (${comprimentos.join("/")}).`,
      dificuldade: i < 5 ? "simples" : i < 10 ? "media" : "avancada",
      configuracao: {
        cenarios,
        // HOM-08E-05: Médio+ com 6 imagens e melodias dó–lá (não aleatório).
        niveis: {
          medio: { cenarios: cenariosMelodicos(medioIdx, i) },
          dificil: { cenarios: cenariosMelodicos(dificilIdx, i + 3) },
          expert: { cenarios: cenariosMelodicos(expertIdx, i + 7) },
        },
      },
    };
  }),
}];
