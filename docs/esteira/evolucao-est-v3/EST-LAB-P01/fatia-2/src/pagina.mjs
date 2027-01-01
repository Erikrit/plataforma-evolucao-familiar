import { ehDoPresidente } from "./projecao.mjs";

const ENTIDADES = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };

const escapar = (valor) => String(valor).replace(/[&<>"']/g, (caractere) => ENTIDADES[caractere]);

const ESTILO = `
  * { box-sizing: border-box; }
  body { margin: 0 auto; min-width: 320px; max-width: 60rem; padding: 1rem; background: #f4f6f8; color: #182839; font: 1rem/1.5 system-ui, sans-serif; overflow-wrap: anywhere; }
  h1, h2 { color: #176b62; }
  summary { padding: .5rem 0; cursor: pointer; }
  summary h2 { display: inline; }
  article { margin: 0 0 1rem; padding: 1rem; border: 1px solid #176b62; border-left-width: 4px; }
  h3 { margin: 0 0 .5rem; }
  dl { margin: 0; }
  dt { font-weight: 600; }
  dd { margin: 0 0 .5rem; }
  .alerta { color: #8a540d; font-weight: 600; }
  .bloqueio { color: #a2393e; font-weight: 600; }
`;

const ACAO = { DECISAO: "Decidir", HOMOLOGACAO: "Testar e aceitar" };
const SITUACAO = {
  PENDENTE: "Em aberto",
  CONDICIONAL: "Depende de uma condição não informada",
  ADIADA: "Adiada",
  RESPONDIDA: "Respondida",
};

// Campo null ou vazio não gera linha: a página não inventa valor para o que falta.
function campo(rotulo, valor, classe) {
  if (valor === null || valor === undefined || valor === "") return "";
  return `<dt>${rotulo}</dt><dd${classe ? ` class="${classe}"` : ""}>${escapar(valor)}</dd>`;
}

const atualidade = (valor) => campo("Atualidade", valor, valor === "ATUAL" ? "" : "alerta");

const cartao = (titulo, campos, destaque = "") =>
  `<article><h3>${escapar(titulo)}</h3>${destaque}<dl>${campos.join("")}</dl></article>`;

const secaoAberta = (id, titulo, conteudo) =>
  `<section aria-labelledby="${id}"><h2 id="${id}">${titulo}</h2>\n${conteudo}\n</section>`;

const secaoFechada = (id, titulo, quantidade, conteudo) =>
  quantidade === 0
    ? ""
    : `<section aria-labelledby="${id}"><details><summary><h2 id="${id}">${titulo} (${quantidade})</h2></summary>\n${conteudo}\n</details></section>`;

const cartaoItem = (item, camposProprios) =>
  cartao(
    item.titulo,
    [
      ...camposProprios,
      campo("Pergunta", item.pergunta),
      campo("Opções", item.opcoes.join(" · ")),
      campo("Recomendação", item.recomendacao),
      atualidade(item.atualidade),
      campo("Ticket", item.fonte.caminho),
      campo("Identificação", item.id === item.fonte.caminho ? null : item.id),
    ],
    item.condicao ? `<p>Depende de: ${escapar(item.condicao)}</p>` : "",
  );

const cartaoDaFila = (item) =>
  cartaoItem(item, [campo("O que fazer", ACAO[item.tipo]), campo("Dias parado", item.diasParado ?? "sem data")]);

// Com a condição escrita, "Depende de: ..." já diz a situação do item condicional.
const situacaoDe = ({ situacao, condicao }) => (situacao === "CONDICIONAL" && condicao ? null : SITUACAO[situacao]);

const cartaoForaDaFila = (item) =>
  cartaoItem(item, [
    campo("Motivo", ehDoPresidente(item) ? null : "Não é do Presidente"),
    campo("Situação", situacaoDe(item)),
  ]);

// O motivo da projeção traz nome de campo e mensagem de validação; a página não os mostra.
const cartaoInvalido = ({ id }) =>
  cartao(id ?? "Item sem identificação", [
    campo("Motivo", "Não foi possível ler este item: falta informação ou há um dado fora do formato", "bloqueio"),
  ]);

const cartaoFrente = (frente) =>
  cartao(frente.nome, [
    campo("Situação", frente.situacao),
    campo("Bloqueio", frente.bloqueio, "bloqueio"),
    campo("Próxima ação", frente.proximaAcao),
    atualidade(frente.atualidade),
  ]);

const cartaoDemanda = ({ id, proximaAcao }) =>
  cartao(id, [campo("Situação", "Demanda ativa"), campo("Próxima ação", proximaAcao)]);

export function renderizar({ fila, foraDaFila, invalidos, frentes, indicadores }, { demanda = null, avisos = [] } = {}) {
  const listaDeAvisos = avisos.map(({ caminho, motivo }) => `<li>${escapar(motivo)}: ${escapar(caminho)}</li>`);
  const filaVazia = avisos.length
    ? '<p class="alerta">Não foi possível conferir tudo</p>'
    : "<p>Nenhuma decisão esperando por você</p>";
  const cartoesDeFrentes = [...(demanda ? [cartaoDemanda(demanda)] : []), ...frentes.map(cartaoFrente)];

  const secoes = [
    avisos.length ? secaoAberta("avisos", "Avisos", `<ul class="alerta">${listaDeAvisos.join("")}</ul>`) : "",
    secaoAberta("fila", "Fila do Presidente", fila.map(cartaoDaFila).join("\n") || filaVazia),
    secaoFechada("fora-da-fila", "Fora da fila", foraDaFila.length, foraDaFila.map(cartaoForaDaFila).join("\n")),
    secaoFechada("invalidos", "Inválidos", invalidos.length, invalidos.map(cartaoInvalido).join("\n")),
    secaoFechada("frentes", "Frentes", cartoesDeFrentes.length, cartoesDeFrentes.join("\n")),
    secaoFechada(
      "indicadores",
      "Indicadores",
      indicadores.length,
      `<dl>${indicadores.map(({ nome, valor }) => campo(escapar(nome), valor)).join("")}</dl>`,
    ),
  ].filter(Boolean);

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
