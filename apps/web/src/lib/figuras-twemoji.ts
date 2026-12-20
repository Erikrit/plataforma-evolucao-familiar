/**
 * Ilustrações Twemoji (D3, 2026-11-26): SVGs servidos pela plataforma em
 * /figuras/twemoji/<código>.svg. Origem e licença em public/figuras/twemoji/ORIGEM.md.
 * Twemoji 17.0.3; lista gerada a partir dos arquivos baixados (DEV-CAT-M1, ticket 10).
 */
const DISPONIVEIS = new Set<string>(["1f304","1f305","1f308","1f309","1f30a","1f30b","1f319","1f327","1f32c","1f331","1f332","1f333","1f334","1f335","1f336","1f337","1f338","1f33b","1f33c","1f33d","1f33e","1f33f","1f342","1f343","1f344","1f345","1f347","1f349","1f34a","1f34b","1f34c","1f34d","1f34e","1f350","1f351","1f352","1f353","1f355","1f357","1f35a","1f35e","1f366","1f368","1f36a","1f36b","1f36d","1f36f","1f373","1f37d","1f37e","1f37f","1f381","1f382","1f383","1f388","1f389","1f392","1f3a3","1f3a9","1f3ab","1f3b2","1f3b3","1f3b5","1f3b9","1f3c0","1f3c6","1f3d7","1f3df","1f3e0","1f3e1","1f3e2","1f3e5","1f3eb","1f3ed","1f3f0","1f404","1f405","1f407","1f408","1f409","1f40c","1f40d","1f40f","1f410","1f411","1f412","1f414","1f416","1f418","1f419","1f41b","1f41c","1f41d","1f41e","1f41f","1f422","1f423","1f426","1f427","1f42b","1f42c","1f42d","1f433","1f434","1f436","1f438","1f439","1f43b","1f43b-200d-2744-fe0f","1f43c","1f43f","1f440","1f442","1f443","1f445","1f44b","1f451","1f453","1f455","1f457","1f45f","1f478","1f48c","1f48e","1f4a6","1f4a7","1f4c4","1f4ca","1f4ce","1f4cf","1f4d2","1f4d6","1f4d8","1f4e6","1f4ee","1f4f0","1f4f7","1f50d","1f50e","1f511","1f512","1f520","1f522","1f524","1f525","1f526","1f528","1f529","1f53a","1f54a","1f56f","1f58c","1f58d","1f5bc","1f60a","1f60b","1f680","1f681","1f682","1f68c","1f697","1f69a","1f69c","1f6a2","1f6aa","1f6b0","1f6b2","1f6b6","1f6bf","1f6cb","1f6cf","1f6d6","1f6e1","1f6f4","1f6f5","1f6fc","1f915","1f916","1f93f","1f941","1f944","1f954","1f955","1f957","1f95a","1f95b","1f95d","1f963","1f964","1f965","1f966","1f967","1f96a","1f96b","1f96c","1f96d","1f980","1f981","1f986","1f988","1f989","1f98a","1f98b","1f98d","1f992","1f993","1f997","1f998","1f99c","1f9a2","1f9a5","1f9a6","1f9a9","1f9ab","1f9b4","1f9ba","1f9c0","1f9c2","1f9c5","1f9c8","1f9ca","1f9db","1f9e0","1f9e2","1f9e3","1f9e5","1f9e6","1f9e9","1f9ed","1f9f1","1f9f4","1f9f5","1f9f8","1f9fa","1f9fc","1f9fd","1fa73","1fa74","1fa79","1fa81","1fa86","1fa90","1fa91","1fa93","1fa9a","1fa9c","1faa1","1faa3","1faa5","1faa8","1fab0","1fab1","1fab4","1fab5","1faba","1fad8","1fad9","1fadb","2328","23f0","2600","2601","2602","2604","2615","265f","267b","2693","26a1","26bd","26c4","26ea","26f5","26fa","2702","2708","2709","270b","270f","2744","2b50"]);

/** Código do arquivo Twemoji: pontos de código em hexadecimal, sem FE0F fora de sequências com ZWJ. */
export function codigoTwemoji(simbolo: string): string {
  const pontos = [...simbolo].map((c) => c.codePointAt(0)!.toString(16));
  return (pontos.includes("200d") ? pontos : pontos.filter((p) => p !== "fe0f")).join("-");
}

/** Caminho do SVG local, ou null se a figura não estiver no conjunto (usa o emoji do aparelho). */
export function caminhoFigura(simbolo: string): string | null {
  const codigo = codigoTwemoji(simbolo);
  return DISPONIVEIS.has(codigo) ? `/figuras/twemoji/${codigo}.svg` : null;
}

export const CREDITO_TWEMOJI = "Ilustrações: Twemoji, © Twitter, Inc. e colaboradores, licença CC-BY 4.0.";
