const ENTIDADES = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };

const escapar = (valor) => String(valor).replace(/[&<>"']/g, (caractere) => ENTIDADES[caractere]);

const ESTILO = `
  * { box-sizing: border-box; }
  body { margin: 0 auto; min-width: 320px; max-width: 60rem; padding: 1rem; background: #f4f6f8; color: #182839; font: 1rem/1.5 system-ui, sans-serif; overflow-wrap: anywhere; }
  h1, h2 { color: #176b62; }
  article { margin: 0 0 1rem; padding: 1rem; border: 1px solid #176b62; border-left-width: 4px; }
  h3 { margin: 0 0 .5rem; }
  dl { margin: 0; }
  dt { font-weight: 600; }
  dd { margin: 0 0 .5rem; }
  .alerta { color: #8a540d; font-weight: 600; }
  .bloqueio { color: #a2393e; font-weight: 600; }
`;

// Campo null ou vazio não gera linha: a página não inventa valor para o que falta.
function campo(rotulo, valor, classe) {
  if (valor === null || valor === undefined || valor === "") return "";
  return `<dt>${rotulo}</dt><dd${classe ? ` class="${classe}"` : ""}>${escapar(valor)}</dd>`;
}

const atualidade = (valor) => campo("Atualidade", valor, valor === "ATUAL" ? "" : "alerta");

const cartao = (titulo, campos) => `<article><h3>${escapar(titulo)}</h3><dl>${campos.join("")}</dl></article>`;

const secao = (id, titulo, conteudo) =>
  `<section aria-labelledby="${id}"><h2 id="${id}">${titulo}</h2>\n${conteudo}\n</section>`;

const cartaoItem = (item, camposProprios) =>
  cartao(item.titulo, [
    ...camposProprios,
    campo("Pergunta", item.pergunta),
    campo("Opções", item.opcoes.join(" · ")),
    campo("Recomendação", item.recomendacao),
    campo("Condição", item.condicao),
    campo("Situação", item.situacao),
    atualidade(item.atualidade),
    campo("Id", item.id),
  ]);

export function renderizar({ fila, foraDaFila, invalidos, frentes, indicadores }) {
  const itensDaFila = fila.map((item) => cartaoItem(item, [campo("Dias parado", item.diasParado)]));
  const secoes = [
    secao("fila", "Fila do Presidente", itensDaFila.join("\n") || "<p>Nenhuma decisão esperando por você</p>"),
    secao(
      "fora-da-fila",
      `Fora da fila (${foraDaFila.length})`,
      foraDaFila.map((item) => cartaoItem(item, [campo("Motivo", item.motivo)])).join("\n"),
    ),
    secao(
      "invalidos",
      `Inválidos (${invalidos.length})`,
      invalidos.map(({ id, motivo }) => cartao(id ?? "Inválido", [campo("Motivo", motivo, "bloqueio")])).join("\n"),
    ),
    secao(
      "frentes",
      `Frentes (${frentes.length})`,
      frentes
        .map((frente) =>
          cartao(frente.nome, [
            campo("Situação", frente.situacao),
            campo("Bloqueio", frente.bloqueio, "bloqueio"),
            campo("Próxima ação", frente.proximaAcao),
            atualidade(frente.atualidade),
          ]),
        )
        .join("\n"),
    ),
    secao(
      "indicadores",
      `Indicadores (${indicadores.length})`,
      `<dl>${indicadores.map(({ nome, valor }) => campo(escapar(nome), valor)).join("")}</dl>`,
    ),
  ];

  return `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Central do Presidente</title>
<style>${ESTILO}</style>
</head>
<body>
<main>
<h1>Central do Presidente</h1>
${secoes.join("\n")}
</main>
</body>
</html>
`;
}
