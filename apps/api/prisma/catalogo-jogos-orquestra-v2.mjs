import { ORQUESTRA_NIVEIS } from "./catalogo-jogos-orquestra-niveis-dados.mjs";
import { comNiveisProprios } from "./niveis-catalogo.mjs";

/**
 * Orquestra do Bosque (V2-JOGOS-2D 05 / HOM-08E-05).
 * Fácil: 4 músicos SOCR. Médio em diante: 6 músicos (SOCRTE = dó–ré–mi–fá–sol–lá), em
 * melodias próprias por nível (PILOTO-01 14i, `npm run orquestra:gerar -w @pef/api`).
 */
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
    ["CSS", "CSSO", "CSOCR"],
    ["SRR", "SRRO", "SROCR"],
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
    ["ROCS", "ROCSS", "ORCSRO"],
    ["SCOR", "SCORR", "OSCORS"],
  ],
  [ // 13 — referência
    ["ROCS", "CRSRO", "SCOSRC"],
    ["SCOR", "ORCSR", "RSCORS"],
  ],
  [ // 14 — consecutivo S
    ["SSOCR", "SSOCRO", "RSOCSO"],
    ["OOSCR", "OOSCRO", "SOCSRO"],
  ],
  [ // 15
    ["SSROC", "SSROCS", "SSROCSO"],
    ["OORSC", "OORSCR", "OORSCRO"],
  ],
];

const ORQUESTRA_BOSQUE = {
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
  fases: CENARIOS.map((cenarios, i) => ({
    numero: i + 1,
    trilha: i < 5 ? "pequenos" : i < 10 ? "medios" : "grandes",
    titulo: i === 12 ? "Concerto do bosque" : `Melodia ${i + 1}`,
    objetivo: "Repita as três rodadas na mesma ordem.",
    dificuldade: i < 5 ? "simples" : i < 10 ? "media" : "avancada",
    configuracao: { cenarios },
  })),
};

export const CATALOGO_JOGO_ORQUESTRA_V2 = [comNiveisProprios(ORQUESTRA_BOSQUE, "cenarios", ORQUESTRA_NIVEIS)];
