/**
 * Calibração editorial dos níveis Médio/Difícil/Expert (V2-PALCO 08B).
 * Fácil permanece na raiz da configuração (legado + régua).
 * Conteúdo mais difícil = configuração da fase N + deslocamento (teto na última).
 * atalho: deslocamentos únicos para todos os motores; evoluir por motor se a homologação pedir.
 */

export const DESLOCAMENTOS_NIVEL = Object.freeze({
  medio: 5,
  dificil: 8,
  expert: 10,
});

export const NIVEIS_COM_DESLOCAMENTO = Object.freeze(
  /** @type {readonly ("medio" | "dificil" | "expert")[]} */
  (["medio", "dificil", "expert"]),
);

/** Remove a chave `niveis` e devolve só o conteúdo jogável da raiz. */
export function configRaizSemNiveis(configuracao) {
  if (configuracao == null || typeof configuracao !== "object" || Array.isArray(configuracao)) {
    return configuracao;
  }
  const { niveis: _niveis, ...raiz } = configuracao;
  return raiz;
}

/**
 * @param {readonly { numero?: number, configuracao: unknown }[]} fases
 * @param {Readonly<Record<string, number>>} [deslocamentos]
 */
export function enriquecerFasesComNiveis(fases, deslocamentos = DESLOCAMENTOS_NIVEL) {
  const lista = [...fases];
  return lista.map((fase, indice) => {
    const bruto = fase.configuracao;
    const raiz = configRaizSemNiveis(bruto);
    const existentes =
      bruto != null
      && typeof bruto === "object"
      && !Array.isArray(bruto)
      && bruto.niveis != null
      && typeof bruto.niveis === "object"
      && !Array.isArray(bruto.niveis)
        ? { ...bruto.niveis }
        : {};
    const niveis = { ...existentes };
    for (const [nivel, delta] of Object.entries(deslocamentos)) {
      if (niveis[nivel] != null) continue;
      const fonte = lista[Math.min(indice + delta, lista.length - 1)];
      niveis[nivel] = structuredClone(configRaizSemNiveis(fonte.configuracao));
    }
    return {
      ...fase,
      configuracao: { ...raiz, niveis },
    };
  });
}

/**
 * Níveis próprios de um título, sem deslocamento de fase (PIL-P03-09): `porNivel` traz, por nível, as variantes das
 * 15 fases, gravadas no `campo` do motor ("mapas", "conjuntos"...). A raiz (Fácil) fica intacta.
 * @param {{ fases: readonly { configuracao: object }[] }} jogo
 * @param {string} campo
 * @param {Readonly<Record<string, readonly unknown[]>>} porNivel
 */
export function comNiveisProprios(jogo, campo, porNivel) {
  return comConfiguracoesProprias(jogo, (nivel, i) => ({ [campo]: porNivel[nivel][i] }));
}

/**
 * Como `comNiveisProprios`, para motor cuja configuração tem mais de um campo por nível (Sudoku: tamanho, figuras e grades).
 * @param {{ fases: readonly { configuracao: object }[] }} jogo
 * @param {(nivel: "medio" | "dificil" | "expert", indiceFase: number) => object} configuracaoDe
 */
export function comConfiguracoesProprias(jogo, configuracaoDe) {
  return {
    ...jogo,
    fases: jogo.fases.map((fase, i) => ({
      ...fase,
      configuracao: {
        ...fase.configuracao,
        niveis: Object.fromEntries(NIVEIS_COM_DESLOCAMENTO.map((nivel) => [nivel, configuracaoDe(nivel, i)])),
      },
    })),
  };
}

/** Aplica a calibração só em títulos ativos; arquivados ficam intactos. */
export function enriquecerCatalogoComNiveis(jogos, estaAtivo = (item) => item.ativo !== false) {
  return jogos.map((jogo) => {
    if (!estaAtivo(jogo)) return jogo;
    return { ...jogo, fases: enriquecerFasesComNiveis(jogo.fases) };
  });
}
