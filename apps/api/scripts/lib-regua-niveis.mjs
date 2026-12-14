/**
 * Régua de progressão por nível (M03 §18, PIL-P03-01; PILOTO-01 ticket 01).
 *
 * A régua de `lib-regua-jogos.mjs` mede só a raiz (Fácil). Aqui cada jogo é avaliado na configuração
 * real de cada nível (`configDoNivel`), nas 15 fases e em todas as variantes:
 * - fase a fase no mesmo nível e na mesma fase entre níveis, pela variante mais fácil;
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
export const CRITERIOS = ["conteudo", "solucao", "verificacao", "variedade", "progressaoFase", "progressaoNivel", "repeticao"];
const CRITERIO_DO_ACHADO = {
  conteudo: "conteudo",
  solucao: "solucao",
  verificacao: "verificacao",
  variedade: "variedade",
  "progressao-fase": "progressaoFase",
  "progressao-nivel": "progressaoNivel",
  repeticao: "repeticao",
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

/** `regra` só existe no achado quando difere do critério. */
const idAchado = ({ jogo, nivel, fase, variante, criterio, regra }) =>
  [jogo, nivel, `f${fase}`, `v${variante ?? 0}`, criterio, ...(regra ? [regra] : [])].join("|");

/**
 * Diagnóstico de progressão por nível. `catalogo` deve conter só os títulos a avaliar (os ativos).
 * `aprovado` só é verdadeiro sem achado e sem lacuna.
 */
export function avaliarNiveisCatalogo(catalogo) {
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
        const nivelAnterior = NIVEIS_JOGO[indiceNivel - 1];
        const antesNoNivel = nivelAnterior ? niveis[nivelAnterior][indiceFase]?.metricas : undefined;
        if (!nivelAnterior) criterios.progressaoNivel = "NAO_APLICAVEL";
        else if (!antesNoNivel) criterios.progressaoNivel = "LACUNA";
        else {
          compararProgressao(jogo.tipoMecanica, antesNoNivel, metricas).forEach((motivo) =>
            registrar(nivel, numero, undefined, "progressao-nivel", `${nivelAnterior} → ${nivel}: ${motivo}`),
          );
        }
        lista.push(item);
      });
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
 */
export function aplicarPoliticaNiveis(relatorio, { baseline, migrados }) {
  const naBase = new Set(baseline.jogos.map((j) => j.id));
  const idsBase = new Set(baseline.achados);
  const avaliados = new Set(relatorio.jogos.map((j) => j.id));
  const estrito = (jogo) => migrados.includes(jogo) || !naBase.has(jogo);
  const atuais = new Set(relatorio.achados.map((a) => a.id));
  const migradosDesconhecidos = migrados.filter((id) => !avaliados.has(id));
  const estritos = relatorio.achados.filter((a) => estrito(a.jogo));
  const novos = relatorio.achados.filter((a) => !estrito(a.jogo) && !idsBase.has(a.id));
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
  const pendentes = relatorio.achados.filter((a) => !estrito(a.jogo) && idsBase.has(a.id));
  const resolvidos = [...idsBase].filter((id) => !atuais.has(id) && avaliados.has(id.split("|")[0]));
  return {
    aprovado: estritos.length === 0 && novos.length === 0 && migradosDesconhecidos.length === 0,
    diagnosticoAprovado: relatorio.aprovado,
    catalogoMudou: baseline.hashCatalogo !== relatorio.hashCatalogo,
    fiscalizados: relatorio.jogos.filter((j) => estrito(j.id)).map((j) => j.id),
    migradosDesconhecidos,
    estritos,
    novos,
    pendentes,
    resolvidos,
  };
}
