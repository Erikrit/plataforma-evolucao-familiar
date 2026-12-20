/**
 * Curadoria das sombras da Memória de figuras (PILOTO-01, ticket 14c; GOV-JOG-19-13, opção 1).
 *
 * A carta de sombra mostra a figura Twemoji em preto (`.figura[data-face="sombra"]`: grayscale + brightness 0),
 * então duas figuras de contorno parecido viram a mesma mancha. As medidas vêm da forma **renderizada**: máscara
 * alfa dos SVGs Twemoji locais (apps/web/public/figuras/twemoji) a 64 px, IoU crua (mesma caixa, como na carta) e
 * IoU com a silhueta recortada e centrada (mesma forma em outra posição ou escala); vale a maior. Conferir com
 * `npm run silhuetas:medir -w @pef/api`.
 *
 * Só as figuras de `SILHUETAS` podem virar sombra: contorno reconhecível na folha de silhuetas revisada e
 * nenhuma figura do vocabulário a ≥ `LIMIAR_SILHUETA`, salvo as listadas em `proximas`, que não podem estar
 * no mesmo conjunto que a sombra. `proximas` também traz pares parecidos só pelo olho (curadoria manual,
 * marcados no comentário), como lua e banana. A `descricao` é o nome acessível da carta de sombra: descreve o
 * contorno sem dizer o nome do objeto nem palavra de outra figura, para quem usa leitor de tela comparar como quem vê.
 * Ficaram de fora, mesmo abaixo do limiar, as de contorno ambíguo na folha: vaca (parece porco), cometa (parece
 * folha) e lápis (barra sem ponta legível).
 * atalho: limiar 0,70 e lista calibrados no 14c, provisórios até a revisão profissional (ticket 19); remedir
 * se o conjunto Twemoji ou o filtro da sombra mudarem.
 */
export const LIMIAR_SILHUETA = 0.7;

/** Símbolo efetivo: sem o seletor de variação U+FE0F, para "☀" e "☀️" serem a mesma figura. */
export const simboloEfetivo = (simbolo) => String(simbolo ?? "").replaceAll("\uFE0F", "");

const CURADORIA = {
  // animais
  "🐈": { descricao: "Sombra com orelhas pontudas e rabo comprido", proximas: [] },
  "🐝": { descricao: "Sombra pequena com asas e ferrão", proximas: ["🥪", "🐖"] },
  "🐇": { descricao: "Sombra com orelhas compridas", proximas: [] },
  "🐦": { descricao: "Sombra com bico, asa e pés finos", proximas: ["🦜"] }, // 🦜: manual
  "🐢": { descricao: "Sombra com casco redondo e patas curtas", proximas: [] },
  "🦒": { descricao: "Sombra com pescoço bem comprido", proximas: [] },
  "🐒": { descricao: "Sombra sentada com rabo enrolado", proximas: [] },
  "🦆": { descricao: "Sombra com bico achatado, boiando", proximas: [] },
  "🦀": { descricao: "Sombra com garras e muitas patas", proximas: [] },
  "🐳": { descricao: "Sombra grande que solta um jato para cima", proximas: [] },
  // plantas
  "🍃": { descricao: "Sombra achatada com ponta, levada pelo vento", proximas: [] },
  "🌵": { descricao: "Sombra alta com braços para cima", proximas: ["🌳", "🥝", "🥭", "🍪", "🎲", "📦", "🍨", "🍚"] },
  "🌱": { descricao: "Sombra pequena com duas pontas abertas num talo", proximas: [] },
  "🌷": { descricao: "Sombra de pétalas fechadas num cabo", proximas: ["🥚", "🪵"] },
  // frutas
  "🍐": { descricao: "Sombra larga embaixo e fina em cima, com cabinho", proximas: [] },
  "🍌": { descricao: "Sombra curva e comprida, com ponta", proximas: ["🌙"] }, // 🌙: manual
  "🍒": { descricao: "Sombra de duas bolinhas penduradas", proximas: [] },
  "🍍": { descricao: "Sombra oval com tufo pontudo em cima", proximas: [] },
  // céu
  "☀️": { descricao: "Sombra redonda com pontas em volta", proximas: ["🌻"] }, // 🌻: manual
  "🌙": { descricao: "Sombra fina em forma de C", proximas: ["🍌"] }, // 🍌: manual
  "⭐": { descricao: "Sombra com cinco pontas", proximas: [] },
  "🌧️": { descricao: "Sombra fofa com pingos caindo", proximas: ["☁️"] }, // ☁️: manual
  "❄️": { descricao: "Sombra com seis pontas ramificadas", proximas: [] },
  "⚡": { descricao: "Sombra em zigue-zague", proximas: [] },
  // transportes
  "⛵": { descricao: "Sombra com pano em triângulo e fundo curvo", proximas: ["🛖"] },
  "🚲": { descricao: "Sombra com duas rodas grandes e guidão", proximas: [] },
  "🚗": { descricao: "Sombra baixa e arredondada sobre rodas", proximas: ["⛺"] },
  "🛵": { descricao: "Sombra com assento, escudo e rodas pequenas", proximas: [] },
  "✈️": { descricao: "Sombra com asas abertas e cauda", proximas: [] },
  "🚁": { descricao: "Sombra com hélice em cima e cauda fina", proximas: [] },
  "🚀": { descricao: "Sombra pontuda com aletas embaixo", proximas: ["🥕", "🌈", "🩹"] },
  "🛴": { descricao: "Sombra com cabo alto e prancha baixa", proximas: [] },
  // casa
  "🔑": { descricao: "Sombra com argola e dentes", proximas: ["🔎"] },
  "🚿": { descricao: "Sombra de cano curvo com pingos", proximas: [] },
  "🪥": { descricao: "Sombra comprida e fina com cerdas na ponta", proximas: [] },
  "🛏️": { descricao: "Sombra baixa com cabeceira e travesseiro", proximas: [] },
  "🪑": { descricao: "Sombra com encosto alto e pés", proximas: [] },
  "🕯️": { descricao: "Sombra fina com chama em cima", proximas: ["🔥"] }, // 🔥: manual
  // brinquedos
  "🪁": { descricao: "Sombra de losango com rabiola", proximas: [] },
  "🎈": { descricao: "Sombra redonda presa num fio", proximas: [] },
  // roupas
  "👟": { descricao: "Sombra baixa com sola e bico", proximas: ["✏️", "📏", "🍫"] },
  "🧦": { descricao: "Sombra dobrada em forma de L", proximas: [] },
  // escola
  "✂️": { descricao: "Sombra com duas lâminas cruzadas e dois aros", proximas: [] },
};

/**
 * Figuras que podem virar sombra, pelo símbolo efetivo. `proximas` também em símbolo efetivo.
 * @type {Readonly<Record<string, { simbolo: string, descricao: string, proximas: readonly string[] }>>}
 */
export const SILHUETAS = Object.freeze(Object.fromEntries(
  Object.entries(CURADORIA).map(([simbolo, { descricao, proximas }]) => [
    simboloEfetivo(simbolo),
    Object.freeze({ simbolo, descricao, proximas: Object.freeze(proximas.map(simboloEfetivo)) }),
  ]),
));

/** Curadoria da sombra do símbolo, ou `null` se ele não pode virar sombra. */
export const silhuetaDe = (simbolo) => SILHUETAS[simboloEfetivo(simbolo)] ?? null;
