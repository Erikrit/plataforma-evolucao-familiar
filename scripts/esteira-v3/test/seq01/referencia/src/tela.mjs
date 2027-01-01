/* Roda no navegador, depois do domínio, no mesmo script. */
/* global document, localStorage, location, URLSearchParams, FormData, crypto, CATALOGO, criarEstado, aplicar, consultar */
const CHAVE = "ensaio-seq01", raiz = document.querySelector("main"), aviso = document.querySelector("[role=status]");
const ator = new URLSearchParams(location.search).get("ator") ?? "responsavel";
const APOIO = { AINDA_APRENDENDO: "Ainda aprendendo", COM_AJUDA: "Com ajuda", COM_AUTONOMIA: "Com autonomia" };
const MEIO = { FALA: "Fala", FIGURAS: "Figuras", GESTOS: "Gestos", DESENHOS: "Desenhos" };
const SITUACAO = { DISPONIVEL: "Disponível", ATIVA: "Em andamento", PAUSADA: "Pausada" };
const esc = (x) => String(x).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const opcoes = (o) => Object.entries(o).map(([v, t]) => `<option value="${v}">${t}</option>`).join("");
let estado, aberto = null;
try { estado = JSON.parse(localStorage.getItem(CHAVE)) ?? criarEstado(); } catch { estado = criarEstado(); }

const botao = (acao, texto, e = "") => `<button type="button" data-acao="${acao}"${e ? ` data-experiencia="${e}"` : ""}>${texto}</button>`;
const formulario = (e) => `<form data-experiencia="${e.id}"><h4>O que você observou?</h4>
<label>Quando <input type="date" name="ocasiao" required value="${new Date().toLocaleDateString("sv-SE")}"></label>
<label>Onde e fazendo o quê <input name="contexto" required></label>
<label>Como mostrou <select name="meio">${opcoes(MEIO)}</select></label>
<label>Apoio <select name="apoio">${opcoes(APOIO)}</select></label>
<button type="submit" data-acao="salvar-observacao" data-experiencia="${e.id}">Salvar observação</button> ${botao("adiar", "Observar depois", e.id)}</form>`;
const experiencia = (t, e) => `<li><h3>${esc(e.nome)}</h3>${t.situacao === "ATIVA" && t.proxima === e.id ? `<p><strong>Próximo passo:</strong> ${esc(e.instrucao)}</p>` : ""}
<details><summary>Como ensinar</summary><p>${esc(e.comoEnsinar)}</p></details>
${e.feita ? "<p>Feito</p>" : ""}${t.situacao === "ATIVA" ? `${e.feita ? "" : botao("feito", "Marcar Feito", e.id)} ${e.tipo === "MARCO" && aberto?.experiencia !== e.id ? botao("observar", "Observar", e.id) : ""}${aberto?.experiencia === e.id ? formulario(e) : ""}` : ""}</li>`;
const trilha = (t) => `<section data-trilha="${t.id}" aria-labelledby="t-${t.id}"><h2 id="t-${t.id}" tabindex="-1">${esc(t.nome)}</h2><p>Situação: ${SITUACAO[t.situacao]}</p>
${{ DISPONIVEL: botao("assumir", "Começar esta trilha"), ATIVA: botao("pausar", "Pausar"), PAUSADA: botao("retomar", "Retomar") }[t.situacao]}
<ol>${t.experiencias.map((e) => experiencia(t, e)).join("")}</ol>
<h3>Observações</h3>${t.evidencias.length ? `<ul>${t.evidencias.map((o) => `<li data-evidencia="${esc(o.id)}">${esc(o.ocasiao)} · ${esc(o.contexto)} · ${MEIO[o.meio]} · ${APOIO[o.apoio]}</li>`).join("")}</ul>` : "<p>Nada registrado ainda. Observar é opcional.</p>"}</section>`;

function desenhar(foco) {
  const v = consultar(CATALOGO, estado, ator);
  raiz.innerHTML = v.ok ? `<h1>Trilhas de ${esc(v.pessoa.nome)}</h1><p>As duas trilhas praticam: ${esc(v.competencia.nome)}.</p>${v.trilhas.map(trilha).join("")}`
    : "<h1>Sem permissão</h1><p>Você não tem permissão para ver esta página.</p>";
  if (foco) (raiz.querySelector(foco) ?? raiz.querySelector("h2"))?.focus();
}
function enviar(comando, mensagem, foco) {
  const r = aplicar(CATALOGO, estado, { ator, ...comando });
  if (r.ok) { estado = r.estado; localStorage.setItem(CHAVE, JSON.stringify(estado)); }
  aviso.textContent = r.ok ? mensagem : "Não foi possível registrar.";
  desenhar(foco);
}
raiz.addEventListener("click", (ev) => {
  const b = ev.target.closest("[data-acao]");
  if (!b || b.type === "submit") return;
  const id = b.closest("[data-trilha]").dataset.trilha, e = b.dataset.experiencia, titulo = `#t-${id}`, novo = crypto.randomUUID();
  if (b.dataset.acao === "observar") { aberto = { experiencia: e, id: novo }; return desenhar("form [name=ocasiao]"); }
  if (b.dataset.acao === "adiar") { aberto = null; aviso.textContent = "Tudo bem observar depois."; return desenhar(`[data-acao=observar][data-experiencia="${e}"]`); }
  const [tipo, mensagem] = { assumir: ["ASSUMIR", "Trilha começada."], pausar: ["PAUSAR", "Trilha pausada. Nada se perdeu."], retomar: ["RETOMAR", "Trilha retomada."], feito: ["FEITO", "Feito registrado."] }[b.dataset.acao];
  enviar({ id: novo, tipo, trilha: id, ...(e ? { experiencia: e } : {}) }, mensagem, titulo);
});
raiz.addEventListener("submit", (ev) => {
  ev.preventDefault();
  if (!aberto) return;
  const id = ev.target.closest("[data-trilha]").dataset.trilha, { id: comando, experiencia: e } = aberto;
  aberto = null;
  enviar({ id: comando, tipo: "OBSERVAR", trilha: id, experiencia: e, ...Object.fromEntries(new FormData(ev.target)) }, "Observação registrada.", `#t-${id}`);
});
desenhar();
