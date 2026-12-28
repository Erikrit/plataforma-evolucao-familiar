/**
 * PILOTO-01 / 14t — monta amostras determinísticas do laboratório a partir do catálogo
 * oficial e dos mesmos motores do servidor (configDoNivel + montarConteudoMotor).
 * Sem DB, login, API ou rede.
 */
import { CATALOGO_JOGOS_E5, ativos } from "../prisma/catalogos-oficiais.mjs";
import { tempoBaseDaFase } from "../prisma/tempos-jogos.mjs";
import { fonteApi } from "./lib-fonte-api.mjs";
import { PROTOTIPO_COBRINHA_14U } from "./lab-jogos-cobrinha-14u.mjs";
import { PROTOTIPO_COBRINHA_14X } from "./lab-jogos-cobrinha-14x.mjs";
import { PROTOTIPO_COBRINHA_14Y } from "./lab-jogos-cobrinha-14y.mjs";
import { PROTOTIPO_TRILHA_14V } from "./lab-jogos-trilha-14v.mjs";

const { NIVEIS_JOGO, configDoNivel } = fonteApi("desenvolvimento/jogos/regras-niveis");
const { montarConteudoMotor, obterMotor } = fonteApi("desenvolvimento/jogos/motores-jogos");
const { limiteDaTentativaMs } = fonteApi("desenvolvimento/jogos/regras-tempo");

/** Selo único para provar ausência no build normal. */
export const MARCA_LAB_JOGOS = "PEF_LAB_JOGOS_14T";

/** Amostras JQ1: F1/F8/F15 em cada nível. */
export const FASES_AMOSTRAS_JQ1 = Object.freeze([1, 8, 15]);

export const NIVEIS_LAB = Object.freeze([...NIVEIS_JOGO]);

/** Pilotos + referência positiva (Memória) para smoke do laboratório. */
export const JOGOS_LAB_REFERENCIA = Object.freeze([
  "cobrinha-no-saida",
  "trilha-estrelas",
  "memoria",
]);

/**
 * 14u/14x/14y: protótipos de conceito só do laboratório. Mesma fase editorial, tempo e motor do jogo base;
 * só os tabuleiros vêm da fixture. Na partida, o id do jogo segue o do base (tema e arte).
 */
export const PROTOTIPOS_LAB = Object.freeze({
  [PROTOTIPO_COBRINHA_14U.id]: PROTOTIPO_COBRINHA_14U,
  [PROTOTIPO_COBRINHA_14X.id]: PROTOTIPO_COBRINHA_14X, // 14x: mais cobras, comparada ao 14u e ao HEAD.
  [PROTOTIPO_COBRINHA_14Y.id]: PROTOTIPO_COBRINHA_14Y, // 14y: régua acima e grade 9×9/10×10, comparada ao 14x.
  [PROTOTIPO_TRILHA_14V.id]: PROTOTIPO_TRILHA_14V, // 14v: passagem por estrela, comparada ao HEAD.
});

/** Índice padrão: referências do HEAD e protótipos lado a lado, para comparar. */
export const JOGOS_LAB_PADRAO = Object.freeze([...JOGOS_LAB_REFERENCIA, ...Object.keys(PROTOTIPOS_LAB)]);

const catalogoAtivo = () => ativos(CATALOGO_JOGOS_E5);

export function jogoDoCatalogo(jogoId) {
  const jogo = catalogoAtivo().find((item) => item.id === jogoId);
  if (!jogo) throw new Error(`Jogo ausente do catálogo ativo: ${jogoId}`);
  return jogo;
}

export function hrefAmostra({ jogoId, nivel, fase, variante = 0 }) {
  const q = new URLSearchParams({
    jogo: jogoId,
    nivel,
    fase: String(fase),
    variante: String(variante),
  });
  return `/laboratorio/jogos?${q.toString()}`;
}

/**
 * Sorteio determinístico: o primeiro `sortear(n)` escolhe a variante (0..n-1);
 * os demais (embaralhamento etc.) usam LCG com semente da variante.
 * Espelha a semântica de `criarSorteioSemRepetir` + randomInt, sem rede.
 */
export function criarSorteioLab(variante, sementeExtra = 0) {
  const varianteSegura = Number.isInteger(variante) && variante >= 0 ? variante : 0;
  let estado = (Math.imul(varianteSegura + 1, 2654435761) ^ (sementeExtra >>> 0)) >>> 0;
  let primeiro = true;
  return (limite) => {
    if (!Number.isInteger(limite) || limite <= 0) return 0;
    if (primeiro) {
      primeiro = false;
      return Math.min(varianteSegura, limite - 1);
    }
    estado = (Math.imul(estado, 1664525) + 1013904223) >>> 0;
    return estado % limite;
  };
}

/** Fases amostradas: as do JQ1 e as extras que o protótipo declara no nível. */
const fasesDaAmostra = (prototipo, nivel) =>
  [...FASES_AMOSTRAS_JQ1, ...(prototipo?.fasesExtras?.[nivel] ?? [])].sort((a, b) => a - b);

function resumoFase(faseEditorial, numero) {
  return {
    numero,
    liberada: true,
    trilha: faseEditorial.trilha,
    titulo: faseEditorial.titulo,
    objetivo: faseEditorial.objetivo,
    estado: "nao_explorada",
    melhorEstrelas: null,
  };
}

function resumoJogo(jogo, prototipo) {
  // Só as fases amostradas: o mapa e a próxima fase não levam a amostra ausente.
  const fasesDe = (nivel) => (jogo.fases ?? [])
    .filter((fase) => fasesDaAmostra(prototipo, nivel).includes(fase.numero))
    .map((fase) => resumoFase(fase, fase.numero));
  const fases = fasesDe(null);
  const porNivel = Object.fromEntries(NIVEIS_LAB.map((nivel) => [nivel, fasesDe(nivel)]));
  return {
    id: jogo.id,
    nome: jogo.nome,
    descricao: jogo.descricao,
    categoria: jogo.categoria,
    instrucoes: jogo.instrucoes,
    versao: jogo.versao ?? 1,
    tipoMecanica: jogo.tipoMecanica,
    fases,
    niveisComConteudo: [...NIVEIS_LAB],
    niveisLiberados: [...NIVEIS_LAB],
    nivelContinuar: "facil",
    fasesPorNivel: porNivel,
  };
}

function tempoDaAmostra(jogo, faseEditorial) {
  const base = tempoBaseDaFase(jogo, faseEditorial);
  if (base == null) return null;
  return {
    baseSegundos: base,
    limiteMs: limiteDaTentativaMs(base, 0),
    acrescimoPercentual: 0,
    expiracoesConsecutivas: 0,
  };
}

/**
 * Monta uma amostra jogável: mesmo caminho configDoNivel → validar → montarConteudo.
 */
export function montarAmostra({ jogoId, nivel, fase, variante = 0 }) {
  if (!NIVEIS_LAB.includes(nivel)) throw new Error(`Nível inválido: ${nivel}`);
  const prototipo = PROTOTIPOS_LAB[jogoId];
  const base = jogoDoCatalogo(prototipo?.base ?? jogoId);
  const doCatalogo = (base.fases ?? []).find((item) => item.numero === fase);
  // Protótipo com regra nova troca só os textos; tempo, trilha e motor seguem os do jogo base.
  const textos = prototipo?.textos?.(nivel, fase);
  const jogo = textos ? { ...base, instrucoes: textos.instrucoes } : base;
  const faseEditorial = doCatalogo && textos ? { ...doCatalogo, objetivo: textos.objetivo } : doCatalogo;
  if (!faseEditorial) throw new Error(`Fase ${fase} ausente em ${jogoId}`);
  const configBruta = prototipo
    ? prototipo.configuracao(nivel, fase)
    : configDoNivel(faseEditorial.configuracao, nivel);
  if (configBruta == null) {
    throw new Error(`Sem configuração para ${jogoId} ${nivel} fase ${fase}`);
  }
  const motor = obterMotor(jogo.tipoMecanica);
  const configuracao = motor.validarConfiguracao(configBruta);
  const conteudo = motor.montarConteudo(configuracao, criarSorteioLab(variante));
  // Confere o export público usado pelos checks (mesma lógica).
  const espelho = montarConteudoMotor(jogo.tipoMecanica, configBruta, criarSorteioLab(variante));
  if (JSON.stringify(espelho) !== JSON.stringify(conteudo)) {
    throw new Error(`Divergência montarConteudoMotor × motor em ${jogoId} ${nivel} F${fase}`);
  }

  return {
    marca: MARCA_LAB_JOGOS,
    jogoId,
    nivel,
    fase,
    variante,
    href: hrefAmostra({ jogoId, nivel, fase, variante }),
    jogo: resumoJogo(jogo, prototipo),
    faseResumo: resumoFase(faseEditorial, fase),
    inicio: {
      versao: jogo.versao ?? 1,
      tipoMecanica: jogo.tipoMecanica,
      nivel,
      conteudo,
      tempo: tempoDaAmostra(jogo, faseEditorial),
      melhorEstrelas: null,
    },
  };
}

/** As 12 amostras JQ1 de um jogo (variante 0 por padrão), mais as fases extras do protótipo. */
export function listarAmostrasJq1(jogoId, variante = 0) {
  const lista = [];
  for (const nivel of NIVEIS_LAB) {
    for (const fase of fasesDaAmostra(PROTOTIPOS_LAB[jogoId], nivel)) {
      lista.push({
        jogoId,
        nivel,
        fase,
        variante,
        href: hrefAmostra({ jogoId, nivel, fase, variante }),
      });
    }
  }
  return lista;
}

/** Pacote serializável: índice JQ1 (12) + variantes 0 e 1 montadas (24 por jogo). */
export function gerarPacoteLab(jogoIds = JOGOS_LAB_PADRAO) {
  const jogos = [];
  for (const jogoId of jogoIds) {
    const indice = listarAmostrasJq1(jogoId, 0);
    const amostras = {};
    for (const base of indice) {
      for (const variante of [0, 1]) {
        const item = { ...base, variante, href: hrefAmostra({ ...base, variante }) };
        const chave = `${item.nivel}:${item.fase}:${item.variante}`;
        const montada = montarAmostra(item);
        amostras[chave] = {
          marca: montada.marca,
          jogo: montada.jogo,
          fase: montada.faseResumo,
          inicio: montada.inicio,
          href: montada.href,
          jogoId: montada.jogoId,
          nivel: montada.nivel,
          faseNumero: montada.fase,
          variante: montada.variante,
        };
      }
    }
    jogos.push({
      id: jogoId,
      nome: PROTOTIPOS_LAB[jogoId]?.nome ?? jogoDoCatalogo(jogoId).nome,
      indice,
      amostras,
    });
  }
  return {
    marca: MARCA_LAB_JOGOS,
    geradoEm: new Date().toISOString(),
    jogos,
  };
}
