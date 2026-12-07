/**
 * Orquestra do Bosque (V2-JOGOS-2D 05). Duas variantes × três sequências; comprimentos ORQ-03.
 * Códigos: S Sapo, O Coruja, C Coelho, R Raposa. Referências: fases 3, 8 e 13 (primeira variante).
 */
const COMPRIMENTOS = [
  [2, 2, 3], [2, 3, 3], [2, 3, 4], [3, 3, 4], [3, 4, 4],
  [3, 4, 4], [3, 4, 5], [3, 4, 5], [3, 4, 5], [4, 4, 5],
  [4, 5, 5], [4, 5, 6], [4, 5, 6], [5, 6, 6], [5, 6, 7],
];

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
  ativo: false,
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
    return {
      numero: i + 1,
      trilha: i < 5 ? "pequenos" : i < 10 ? "medios" : "grandes",
      titulo: i === 12 ? "Concerto do bosque" : `Melodia ${i + 1}`,
      objetivo: `Repita as três rodadas (${comprimentos.join("/")}).`,
      dificuldade: i < 5 ? "simples" : i < 10 ? "media" : "avancada",
      configuracao: { cenarios },
    };
  }),
}];
