/**
 * Régua de progressão por nível (M03 §18, PIL-P03-01; PILOTO-01 ticket 01).
 *
 * A régua de `lib-regua-jogos.mjs` mede só a raiz (Fácil). Aqui cada jogo é avaliado na configuração
 * real de cada nível (`configDoNivel`), nas 15 fases e em todas as variantes:
 * - fase a fase no mesmo nível, pela variante mais fácil;
 * - desafio por mecânica (ticket 14b, PIL-P03-10): piso da fase 1 e marcos 1/3/5/8/15 de cada nível, desafio
 *   que não cai na trilha, cresce cedo e não estagna depois da fase 5 (14n); os níveis se distinguem pelo piso, sem
 *   comparar a mesma fase entre níveis;
 * - integridade (14n, GOV-JOG-19-06): toda métrica da régua é finita em cada variante antes do mínimo agregado;
 * - repetição da solução de uma variante em outra fase ou nível (o deslocamento com teto, por exemplo);
 * - conteúdo ausente, falhas do verificador do motor e variedade dentro da fase.
 * Mecânica sem verificador fica como LACUNA: nunca aprovada por ausência de verificação.
 *
 * `aplicarPoliticaNiveis` é o portão incremental: títulos migrados ou novos são fiscalizados de forma
 * estrita; nos demais, só achado fora da linha de base reprova.
 */
import { createHash } from "node:crypto";
import { fonteApi } from "./lib-fonte-api.mjs";
import { avaliarConfiguracao, compararPiora, compararProgressao, temVerificador } from "./lib-regua-jogos.mjs";

const { NIVEIS_JOGO, configDoNivel } = fonteApi("desenvolvimento/jogos/regras-niveis");

export const FASES_POR_NIVEL = 15;
export const CRITERIOS = ["conteudo", "solucao", "verificacao", "variedade", "progressaoFase", "repeticao", "piso", "marco", "desafio", "cresceCedo", "integridade"];
const CRITERIO_DO_ACHADO = {
  conteudo: "conteudo",
  solucao: "solucao",
  verificacao: "verificacao",
  variedade: "variedade",
  "progressao-fase": "progressaoFase",
  repeticao: "repeticao",
  piso: "piso",
  marco: "marco",
  desafio: "desafio",
  "cresce-cedo": "cresceCedo",
  integridade: "integridade",
};
/** Critérios do desafio por mecânica (14b): os únicos que uma pendência registrada pode deixar fora da reprovação. Integridade não. */
export const CRITERIOS_DESAFIO = ["piso", "marco", "desafio", "cresce-cedo"];
/** Fases dos marcos; a primeira é o piso do nível. */
export const FASES_MARCO = [1, 3, 5, 8, 15];
/**
 * Depois da fase 5, até 4 fases seguidas sem avanço material são consolidação breve; a quinta é estagnação. No teto de
 * referência do motor (`teto`), até 5, com situações distintas garantidas pelos critérios de repetição e variedade.
 * Conselho 14n (Jogos, Pedagogia, Desenvolvimento Infantil, 19/12/2026), por maioria; provisório até a revisão profissional.
 */
export const PLATO_MAX_FASES = 4;
export const PLATO_MAX_FASES_TETO = 5;

/**
 * Régua de desafio por mecânica (ticket 14b; pareceres de Especialista em Jogos, Pedagogia e Desenvolvimento
 * Infantil, 19/12/2026, registrados no ticket). `metrica` é o que conta como decisão, discriminação ou
 * planejamento no motor; quantidade, tempo, aparência e exigência motora ficam de fora. `secundarias` são
 * cognitivas da mesma habilidade e só desempatam o "cresce cedo" e o platô; `secundariasNoTeto` (14l) só contam no
 * platô, com a métrica no `teto`. `marcos` dá, por nível, o mínimo nas fases
 * 1/3/5/8/15 da variante mais fácil; os pisos (fase 1) crescem de nível a nível. Até a fase 5 todo nível cresce,
 * mesmo o que começa alto (verificador, 19/12/2026); depois dela, só consolidação breve (`PLATO_MAX_FASES`, 14n,
 * GOV-JOG-19-04). `condicoes` são mínimos em toda fase (opcionalmente só em alguns níveis); `dimensoes` são métricas
 * complementares com marcos próprios e o piso valendo em toda fase (14n). Tudo na variante mais fácil, depois de
 * conferir cada variante (métrica ausente ou não finita é achado de integridade, sem pendência possível). Motor
 * ativo fora desta tabela não é medido e vira achado.
 */
export const REGUA_DESAFIO = {
  // Pares do mesmo grupo visual (candidato confundível); pares sozinhos são carga. Acolhimento 0 no Fácil f1–2.
  // 14c (GOV-JOG-19-13): pares figura↔sombra válidos (recordar a figura pela silhueta) desempatam e avançam o platô.
  memoria: { metrica: "semelhanca", secundarias: ["sombras"], marcos: { facil: [0, 1, 2, 3, 6], medio: [2, 3, 4, 5, 6], dificil: [4, 4, 5, 6, 7], expert: [5, 5, 6, 7, 7] }, teto: 7 },
  // Bifurcações no caminho mais curto; passos não contam. Caminhos falsos desempatam.
  labirinto: { metrica: "decisoes", secundarias: ["becos"], marcos: { facil: [1, 2, 3, 5, 9], medio: [4, 6, 8, 10, 12], dificil: [7, 9, 11, 12, 13], expert: [9, 11, 12, 13, 14] } },
  // Posições com mais de uma peça possível mais intrusas plausíveis; ordem sem nome e sem pista desempata.
  ordenacao: { metrica: "candidatos", secundarias: ["semNomes", "semPista"], marcos: { facil: [1, 2, 3, 4, 5], medio: [2, 3, 4, 5, 8], dificil: [3, 3, 4, 6, 9], expert: [4, 5, 6, 7, 10] }, teto: 10 },
  // Rodadas de dedução encadeada; casas vazias não contam.
  sudoku: { metrica: "deducoes", secundarias: [], marcos: { facil: [1, 1, 2, 2, 4], medio: [2, 2, 3, 4, 5], dificil: [3, 3, 4, 5, 6], expert: [4, 4, 5, 6, 6] }, teto: 6 },
  // Distratores fonológicos ou visuais plausíveis. Acolhimento 0 no Fácil f1–2.
  escolha: { metrica: "parecidas", secundarias: ["semelhanca"], marcos: { facil: [0, 1, 2, 3, 5], medio: [2, 3, 5, 6, 6], dificil: [4, 5, 6, 6, 6], expert: [6, 6, 6, 6, 6] }, teto: 6 },
  // Unidades a memorizar na maior sequência; toques não contam.
  orquestra: { metrica: "span", secundarias: ["ecos"], marcos: { facil: [3, 4, 4, 5, 6], medio: [4, 5, 5, 6, 7], dificil: [5, 5, 6, 6, 7], expert: [6, 6, 6, 7, 7] }, teto: 7 },
  // Busca do próximo número entre os pontos; contar de 2 em 2 desempata. Curvas medem a aparência da figura.
  // 14n (GOV-JOG-19-05): contagem e passo não bastam; a dimensão escolhas exige caminho não previsível em toda fase.
  tracado: {
    metrica: "pontos",
    secundarias: ["passo"],
    marcos: { facil: [5, 6, 8, 12, 20], medio: [6, 8, 10, 16, 24], dificil: [8, 10, 14, 20, 28], expert: [10, 12, 16, 22, 30] },
    dimensoes: [{ metrica: "escolhas", motivo: "caminho previsível", marcos: { facil: [1, 1, 2, 3, 4], medio: [2, 2, 3, 5, 6], dificil: [4, 4, 5, 7, 9], expert: [6, 6, 7, 9, 12] } }],
  },
  // Tipos a escolher e conferir por pedido (o nível sobe); a maior quantidade a contar desempata (a fase sobe).
  feira: { metrica: "composicao", secundarias: ["pico"], marcos: { facil: [3, 4, 5, 5, 7], medio: [6, 6, 6, 7, 8], dificil: [7, 7, 7, 8, 9], expert: [8, 8, 8, 9, 9] } },
  // Peças que a água encontra na solução; mudanças, comportas e armadilhas desempatam.
  canais: { metrica: "decisoes", secundarias: ["mudancas", "comportas", "armadilhas"], marcos: { facil: [5, 8, 9, 10, 14], medio: [8, 9, 10, 12, 15], dificil: [9, 10, 11, 13, 16], expert: [10, 11, 12, 14, 17] } },
  // Desvios obrigatórios; pedras e contorno desempatam. Fácil f1–2 acolhimento (GOV-JOG-19-02); f3 em diante ≥ 1.
  estrelas: { metrica: "desvios", secundarias: ["pedras", "contorno"], marcos: { facil: [0, 1, 1, 1, 1], medio: [1, 1, 1, 2, 2], dificil: [2, 2, 2, 2, 3], expert: [3, 3, 3, 3, 3] } },
  // Encaixes errados plausíveis: peça que cobre ≥ 80% da parte de outra silhueta (contorno e corte, ticket 14); pares confundíveis desempatam.
  "quebra-cabeca": { metrica: "discriminacao", secundarias: ["parecidas"], marcos: { facil: [2, 2, 2, 4, 4], medio: [4, 4, 4, 6, 8], dificil: [6, 6, 6, 8, 8], expert: [8, 8, 8, 8, 8] } },
  // Profundidade real da cadeia de saídas; precedências essenciais desempatam. Bloqueios transitivos e segmentos não contam.
  // GOV-JOG-19-03: solução não única em todo nível e ao menos duas livres no Expert.
  // 14l: com seis cobras, profundidade 5 e duas livres só cabem 4 ou 5 essenciais; no teto, e só nele, o platô
  // avança pelas esperas (quem precisa sair antes de quem), outra dimensão da mesma habilidade. Provisório até a
  // revisão profissional.
  cobrinha: {
    metrica: "profundidade",
    secundarias: ["essenciais"],
    secundariasNoTeto: ["esperas"],
    marcos: { facil: [1, 1, 2, 2, 3], medio: [3, 3, 3, 3, 3], dificil: [4, 4, 4, 4, 4], expert: [5, 5, 5, 5, 5] },
    teto: 5,
    condicoes: [{ metrica: "ordens", minimo: 2, motivo: "solução única" }, { metrica: "livres", minimo: 2, niveis: ["expert"], motivo: "menos de duas livres no Expert" }],
  },
  // Jogadas em que a combinação imediata engana e é preciso prever a queda, na simulação do jogo; decisões e iscas
  // desempatam. Meta e número de trocas não contam. 14h (GOV-JOG-19-07). Teto: a meta de 24 não comporta a quinta.
  // Fácil f1–4: zero antecipação, mas sempre ao menos uma decisão (condição).
  cristais: {
    metrica: "antecipacoes",
    secundarias: ["decisoes", "iscas"],
    marcos: { facil: [0, 0, 1, 1, 2], medio: [1, 1, 2, 2, 3], dificil: [2, 2, 3, 3, 4], expert: [3, 3, 3, 3, 4] },
    teto: 4,
    condicoes: [{ metrica: "decisoes", minimo: 1, motivo: "todas as trocas rendem o mesmo" }, { metrica: "jogadas", minimo: 2, motivo: "uma jogada só fecha a meta" }],
  },
};
/** Regra do verificador do motor → critério; as demais (nome-figura, resposta-unica…) são verificação. */
const CRITERIO_DA_REGRA = { solucao: "solucao", variedade: "variedade" };

/** Hash do conteúdo jogável avaliado: identifica a versão do catálogo na linha de base. */
export function hashCatalogo(catalogo) {
  const conteudo = catalogo.map((jogo) => ({
    id: jogo.id,
    tipoMecanica: jogo.tipoMecanica,
    fases: jogo.fases.map((fase) => ({ numero: fase.numero, configuracao: fase.configuracao })),
  }));
  return `sha256:${createHash("sha256").update(JSON.stringify(conteudo)).digest("hex")}`;
}

/**
 * Desafio de um nível (14b): piso na fase 1, marcos, não cai de uma fase para a seguinte e cresce até a fase 5
 * (a métrica ou, empatada, uma secundária), também no nível que já começa alto. Marca os critérios que não se aplicam.
 */
function avaliarDesafio(definicao, nivel, lista, registrar) {
  if (!definicao) return;
  const { metrica, secundarias, secundariasNoTeto = [], marcos, condicoes = [], dimensoes = [] } = definicao;
  const aplicaveis = condicoes.filter((c) => !c.niveis || c.niveis.includes(nivel));
  // 14n (GOV-JOG-19-06): toda métrica usada pela régua é conferida variante a variante antes do mínimo agregado.
  const usadas = [...new Set([metrica, ...secundarias, ...secundariasNoTeto, ...dimensoes.map((d) => d.metrica), ...aplicaveis.map((c) => c.metrica)])];
  const invalidos = new Set();
  for (const item of lista) {
    item.variantes.forEach((v, k) => {
      for (const nome of usadas.filter((n) => !Number.isFinite(v.metricas?.[n]))) {
        registrar(nivel, item.fase, k + 1, "integridade", `${nome} ${v.metricas?.[nome]} na variante ${k + 1}: métrica ausente ou não finita, desafio não medido`, nome);
        invalidos.add(item);
      }
    });
  }
  // Fase sem conteúdo já tem achado de conteúdo; fase inválida já tem de integridade: nenhuma das duas é comparada.
  const medido = (item) => (item?.metricas && !invalidos.has(item) ? item.metricas : null);
  const valor = (item) => medido(item)?.[metrica];
  lista.forEach((item, i) => {
    const indiceMarco = FASES_MARCO.indexOf(item.fase);
    if (indiceMarco < 0) item.criterios.marco = "NAO_APLICAVEL";
    if (item.fase !== 1) item.criterios.piso = "NAO_APLICAVEL";
    if (item.fase !== 5) item.criterios.cresceCedo = "NAO_APLICAVEL";
    if (i === 0) item.criterios.desafio = "NAO_APLICAVEL";
    if (!medido(item)) return;
    for (const c of aplicaveis.filter((c) => item.metricas[c.metrica] < c.minimo)) {
      registrar(nivel, item.fase, undefined, "desafio", `${c.motivo}: ${c.metrica} ${item.metricas[c.metrica]}; mínimo ${c.minimo}`, c.metrica);
    }
    // Dimensão complementar (14n): marcos próprios e, em toda fase, ao menos o piso do nível.
    for (const d of dimensoes) {
      const [piso, minimo] = [d.marcos[nivel][0], indiceMarco >= 0 ? d.marcos[nivel][indiceMarco] : d.marcos[nivel][0]];
      if (item.metricas[d.metrica] < minimo) {
        const criterio = indiceMarco > 0 ? "marco" : "piso";
        const qual = indiceMarco >= 0 ? `${criterio} do ${nivel}` : `piso do ${nivel} (vale em toda fase)`;
        registrar(nivel, item.fase, undefined, criterio, `${d.metrica} ${item.metricas[d.metrica]} na fase ${item.fase}; ${qual}: ${indiceMarco >= 0 ? minimo : piso} (${d.motivo})`, d.metrica);
      }
    }
    const minimo = marcos[nivel][indiceMarco];
    if (indiceMarco >= 0 && valor(item) < minimo) {
      const criterio = indiceMarco === 0 ? "piso" : "marco";
      registrar(nivel, item.fase, undefined, criterio, `${metrica} ${valor(item)} na fase ${item.fase}; ${criterio} do ${nivel}: ${minimo}`);
    }
    const anterior = lista[i - 1];
    if (valor(anterior) != null && valor(item) < valor(anterior)) {
      registrar(nivel, item.fase, undefined, "desafio", `fase ${anterior.fase} → ${item.fase}: ${metrica} ${valor(anterior)} → ${valor(item)}, o desafio cai`);
    }
  });
  const [inicio, quinta] = [lista.find((f) => f.fase === 1), lista.find((f) => f.fase === 5)];
  if (valor(inicio) != null && valor(quinta) != null) {
    const cresce = valor(quinta) > valor(inicio)
      || (valor(quinta) === valor(inicio) && secundarias.some((s) => quinta.metricas[s] > inicio.metricas[s]));
    if (!cresce) {
      registrar(nivel, 5, undefined, "cresce-cedo", `${metrica} ${valor(inicio)} → ${valor(quinta)} da fase 1 à 5 sem secundária que cresça: o desafio não cresce cedo`);
    }
  }
  avaliarPlato(definicao, nivel, lista, medido, registrar);
}

/**
 * Consolidação breve depois da fase 5 (14n, GOV-JOG-19-04): avanço material é a métrica ou uma secundária acima do
 * valor da última fase que avançou (oscilar não conta). Mais de `PLATO_MAX_FASES` fases seguidas sem avanço é
 * estagnação; com a métrica no `teto` de referência do motor (14b), mais de `PLATO_MAX_FASES_TETO`. Depois disso o
 * avanço vem de outra dimensão da mesma habilidade (secundária), nunca de baixar o critério. Contagem,
 * passos e outros esforços fora da régua não contam. Fase não medida interrompe a conta (já tem achado próprio).
 */
function avaliarPlato({ metrica, secundarias, secundariasNoTeto = [], teto = Infinity }, nivel, lista, medido, registrar) {
  let ref = lista.find((f) => f.fase === 5);
  for (const item of lista.filter((f) => f.fase > 5)) {
    const [agora, antes] = [medido(item), medido(ref)];
    if (!agora || !antes) {
      ref = agora ? item : null;
      continue;
    }
    const noTeto = antes[metrica] >= teto;
    const avancam = [metrica, ...secundarias, ...(noTeto ? secundariasNoTeto : [])];
    if (avancam.some((nome) => agora[nome] > antes[nome])) {
      ref = item;
    } else if (item.fase - ref.fase > (noTeto ? PLATO_MAX_FASES_TETO : PLATO_MAX_FASES)) {
      const limite = noTeto ? `${PLATO_MAX_FASES_TETO} fases no teto ${teto}` : `${PLATO_MAX_FASES} fases`;
      registrar(nivel, item.fase, undefined, "desafio", `fases ${ref.fase} → ${item.fase} sem avanço de ${avancam.join(", ")}: platô além de ${limite}, estagnação`, "plato");
      ref = item;
    }
  }
}

/** `regra` só existe no achado quando difere do critério. */
const idAchado = ({ jogo, nivel, fase, variante, criterio, regra }) =>
  [jogo, nivel, `f${fase}`, `v${variante ?? 0}`, criterio, ...(regra ? [regra] : [])].join("|");
/** Critério de um id de `idAchado` (quinto campo). */
const criterioDoId = (id) => id.split("|")[4];

/**
 * Diagnóstico de progressão por nível. `catalogo` deve conter só os títulos a avaliar (os ativos); `regua` troca a
 * régua de desafio (testes com mecânica sintética).
 * `aprovado` só é verdadeiro sem achado e sem lacuna.
 */
export function avaliarNiveisCatalogo(catalogo, { regua = REGUA_DESAFIO } = {}) {
  const achados = [];
  const jogos = [];

  for (const jogo of catalogo) {
    const registrar = (nivel, fase, variante, criterio, detalhe, regra) => {
      const achado = { jogo: jogo.id, nivel, fase, ...(variante ? { variante } : {}), criterio, ...(regra && regra !== criterio ? { regra } : {}), detalhe };
      achados.push({ id: idAchado(achado), ...achado });
    };
    if (!temVerificador(jogo.tipoMecanica)) {
      registrar("*", 0, undefined, "lacuna", `mecânica “${jogo.tipoMecanica}” sem verificador: progressão não medida`);
      jogos.push({ id: jogo.id, motor: jogo.tipoMecanica, status: "LACUNA", niveis: {} });
      continue;
    }
    if (jogo.fases.length !== FASES_POR_NIVEL) {
      registrar("*", 0, undefined, "conteudo", `${jogo.fases.length} fases; esperadas ${FASES_POR_NIVEL}`);
    }

    const niveis = {};
    const vistas = new Map();
    for (const [indiceNivel, nivel] of NIVEIS_JOGO.entries()) {
      const lista = [];
      niveis[nivel] = lista;
      jogo.fases.forEach((fase, indiceFase) => {
        const numero = fase.numero;
        const config = configDoNivel(fase.configuracao, nivel);
        const avaliacao = config == null ? null : avaliarConfiguracao(jogo.tipoMecanica, config);
        const criterios = Object.fromEntries(CRITERIOS.map((c) => [c, "PASS"]));
        const item = { fase: numero, variantes: [], metricas: null, criterios };
        if (!avaliacao || avaliacao.avaliacoes.length === 0) {
          registrar(nivel, numero, undefined, "conteudo", `${nivel} fase ${numero} sem conteúdo jogável`);
          lista.push(item);
          return;
        }
        const { avaliacoes, variedade, metricas } = avaliacao;
        item.metricas = metricas;
        item.variantes = avaliacoes.map((a) => ({ metricas: a.metricas }));
        if (avaliacoes.length < 2) registrar(nivel, numero, undefined, "variedade", "fase com menos de duas variantes");
        avaliacoes.forEach((a, i) => {
          for (const [regra, detalhe] of a.falhas) {
            registrar(nivel, numero, i + 1, CRITERIO_DA_REGRA[regra] ?? "verificacao", detalhe, regra);
          }
          const onde = `${nivel} fase ${numero} variante ${i + 1}`;
          const anterior = vistas.get(a.chave);
          if (anterior) registrar(nivel, numero, i + 1, "repeticao", `repete a solução de ${anterior}`);
          else vistas.set(a.chave, onde);
        });
        variedade.forEach(([regra, detalhe, variante]) => registrar(nivel, numero, variante, "variedade", detalhe, regra));

        const antesNaFase = indiceFase > 0 ? lista[indiceFase - 1]?.metricas : undefined;
        if (indiceFase === 0) criterios.progressaoFase = "NAO_APLICAVEL";
        else if (!antesNaFase) criterios.progressaoFase = "LACUNA";
        else {
          compararProgressao(jogo.tipoMecanica, antesNaFase, metricas).forEach((motivo) =>
            registrar(nivel, numero, undefined, "progressao-fase", `fase ${numero - 1} → ${numero}: ${motivo}`),
          );
        }
        lista.push(item);
      });
      avaliarDesafio(regua[jogo.tipoMecanica], nivel, lista, registrar);
    }
    if (!regua[jogo.tipoMecanica]) {
      registrar("*", 0, undefined, "desafio", `mecânica “${jogo.tipoMecanica}” sem métrica de desafio aprovada: desafio não medido`);
    }

    for (const achado of achados.filter((a) => a.jogo === jogo.id && a.fase > 0)) {
      const item = niveis[achado.nivel]?.find((f) => f.fase === achado.fase);
      if (item) item.criterios[CRITERIO_DO_ACHADO[achado.criterio]] = "FAIL";
    }
    const status = achados.some((a) => a.jogo === jogo.id) ? "FAIL" : "PASS";
    jogos.push({ id: jogo.id, motor: jogo.tipoMecanica, status, niveis });
  }

  return {
    hashCatalogo: hashCatalogo(catalogo),
    aprovado: achados.length === 0,
    cobertura: {
      jogos: jogos.length,
      niveis: NIVEIS_JOGO.length,
      configuracoes: jogos.reduce((t, j) => t + Object.values(j.niveis).reduce((s, fases) => s + fases.length, 0), 0),
      variantes: jogos.reduce(
        (t, j) => t + Object.values(j.niveis).reduce((s, fases) => s + fases.reduce((v, f) => v + f.variantes.length, 0), 0),
        0,
      ),
    },
    jogos,
    achados,
  };
}

/** Métricas fracionárias (proporções) com duas casas, para a linha de base ficar legível. */
const valorLegivel = (valor) => Math.round(valor * 100) / 100;

/**
 * `f15 itens=18 mistos=0 | v=2 [18/0; 19/1] | repeticao=FAIL`: métricas da variante mais fácil, as de cada
 * variante na mesma ordem e os critérios fora de PASS (os ausentes passaram ou não se aplicam).
 */
const linhaDaFase = ({ fase, metricas, variantes, criterios }) => {
  const medidas = metricas
    ? Object.entries(metricas).map(([nome, valor]) => `${nome}=${valorLegivel(valor)}`).join(" ")
    : "sem-conteudo";
  const nomes = metricas ? Object.keys(metricas) : [];
  const porVariante = variantes.map((v) => nomes.map((nome) => valorLegivel(v.metricas[nome])).join("/")).join("; ");
  const naoPassam = Object.entries(criterios).filter(([, estado]) => estado !== "PASS" && estado !== "NAO_APLICAVEL");
  const estados = naoPassam.length ? naoPassam.map(([c, estado]) => `${c}=${estado}`).join(" ") : "PASS";
  return `f${fase} ${medidas} | v=${variantes.length} [${porVariante}] | ${estados}`;
};

/** Lê de volta as métricas da variante mais fácil gravadas em uma linha da linha de base. */
const metricasDaLinha = (linha) => {
  const [cabeca] = linha.split(" | ");
  const pares = cabeca.split(" ").slice(1).filter((p) => p.includes("="));
  return pares.length ? Object.fromEntries(pares.map((p) => [p.split("=")[0], Number(p.split("=")[1])])) : null;
};

/**
 * Linha de base versionável: por jogo, uma linha por nível/fase com as métricas da variante mais fácil,
 * o número de variantes e os critérios fora de PASS; mais os ids estáveis dos achados.
 */
export function gerarBaseline(relatorio, { geradoEm }) {
  return {
    versao: 1,
    geradoEm,
    comando: "npm run regua:niveis -w @pef/api -- --gerar-baseline",
    hashCatalogo: relatorio.hashCatalogo,
    cobertura: relatorio.cobertura,
    jogos: relatorio.jogos.map((jogo) => ({
      id: jogo.id,
      motor: jogo.motor,
      status: jogo.status,
      niveis: Object.fromEntries(Object.entries(jogo.niveis).map(([nivel, fases]) => [nivel, fases.map(linhaDaFase)])),
    })),
    // Só os ids: o detalhe se regenera com `--jogo <id>` sem versionar um dump extenso.
    achados: relatorio.achados.map(({ id }) => id),
  };
}

/**
 * Portão incremental. Estritos: títulos em `migrados` e títulos ausentes da linha de base (novos);
 * qualquer achado neles reprova. Nos demais, achado cujo id não está na linha de base é regressão nova
 * e reprova; os da linha de base seguem como `pendentes` (diagnóstico, nunca PASS geral). Também reprova,
 * como achado novo `piora`, a configuração de nível/fase que ficou mais fácil que na linha de base
 * (`compararPiora`), mesmo que os ids dos achados sejam os mesmos.
 * Achado de desafio (`CRITERIOS_DESAFIO`, 14b) cujo id consta de uma pendência registrada sai da reprovação e fica
 * em `registrados` com o ticket dono: diagnóstico, nunca PASS geral; achado novo no mesmo jogo reprova. Conteúdo,
 * solução, variedade, repetição e progressão de fase não têm essa saída. Ids da linha de base de critério que
 * deixou de existir (`progressao-nivel`, 14b) vão para `retirados`, não para `resolvidos`.
 */
/** Pendência que cobre o achado: só critério de desafio (14b), pelo id exato. Integridade e demais critérios não têm dono. */
export const pendenciaDoAchado = (achado, pendencias) =>
  CRITERIOS_DESAFIO.includes(achado.criterio) ? pendencias.find((p) => p.ids.includes(achado.id)) : undefined;

export function aplicarPoliticaNiveis(relatorio, { baseline, migrados, pendencias = [] }) {
  const naBase = new Set(baseline.jogos.map((j) => j.id));
  const idsBase = new Set(baseline.achados);
  const avaliados = new Set(relatorio.jogos.map((j) => j.id));
  const estrito = (jogo) => migrados.includes(jogo) || !naBase.has(jogo);
  const atuais = new Set(relatorio.achados.map((a) => a.id));
  const migradosDesconhecidos = migrados.filter((id) => !avaliados.has(id));
  const donos = new Map(relatorio.achados.map((a) => [a.id, pendenciaDoAchado(a, pendencias)]));
  const registrados = relatorio.achados.filter((a) => donos.get(a.id)).map((a) => ({ ...a, ticket: donos.get(a.id).ticket }));
  const semDono = relatorio.achados.filter((a) => !donos.get(a.id));
  const estritos = semDono.filter((a) => estrito(a.jogo));
  const novos = semDono.filter((a) => !estrito(a.jogo) && !idsBase.has(a.id));
  for (const jogo of relatorio.jogos.filter((j) => !estrito(j.id) && j.status !== "LACUNA")) {
    const daBase = baseline.jogos.find((j) => j.id === jogo.id);
    for (const [nivel, fases] of Object.entries(jogo.niveis)) {
      fases.forEach((item, i) => {
        const antes = daBase.niveis[nivel]?.[i] && metricasDaLinha(daBase.niveis[nivel][i]);
        if (!antes || !item.metricas) return;
        // Mesmo arredondamento da linha gravada, para proporção fracionária não acusar piora falsa.
        const agora = Object.fromEntries(Object.entries(item.metricas).map(([nome, valor]) => [nome, valorLegivel(valor)]));
        const motivos = compararPiora(jogo.motor, antes, agora);
        if (motivos.length === 0) return;
        const achado = { jogo: jogo.id, nivel, fase: item.fase, criterio: "piora", detalhe: `mais fácil que na linha de base: ${motivos.join("; ")}` };
        novos.push({ id: idAchado(achado), ...achado });
      });
    }
  }
  const pendentes = semDono.filter((a) => !estrito(a.jogo) && idsBase.has(a.id));
  const vigente = (id) => Object.hasOwn(CRITERIO_DO_ACHADO, criterioDoId(id)) || criterioDoId(id) === "lacuna";
  const fora = [...idsBase].filter((id) => !atuais.has(id) && avaliados.has(id.split("|")[0]));
  const resolvidos = fora.filter(vigente);
  const retirados = fora.filter((id) => !vigente(id));
  // Id registrado que não aparece mais (corrigido ou fora do critério de desafio) deixa o registro obsoleto à vista.
  const pendenciasSemAchado = pendencias.flatMap((p) =>
    p.ids.filter((id) => !registrados.some((a) => a.id === id)).map((id) => ({ ticket: p.ticket, id })));
  return {
    aprovado: estritos.length === 0 && novos.length === 0 && migradosDesconhecidos.length === 0,
    diagnosticoAprovado: relatorio.aprovado,
    catalogoMudou: baseline.hashCatalogo !== relatorio.hashCatalogo,
    fiscalizados: relatorio.jogos.filter((j) => estrito(j.id)).map((j) => j.id),
    migradosDesconhecidos,
    estritos,
    novos,
    pendentes,
    registrados,
    pendenciasSemAchado,
    resolvidos,
    retirados,
  };
}
