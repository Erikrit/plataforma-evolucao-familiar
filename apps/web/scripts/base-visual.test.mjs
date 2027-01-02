/**
 * Base visual compartilhada (PILOTO-01, ticket 10; PIL-P02-02 e PIL-P02-04).
 * Tokens do protótipo 09 v1 aceito (MOD-01 a MOD-06): uma só fonte em `src/tema/tokens.ts`.
 * Rodar: npm run test -w @pef/web
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { test } from "node:test";
import ts from "typescript";

const fonte = readFileSync(
  new URL("../src/tema/tokens.ts", import.meta.url),
  "utf8",
);
const { outputText } = ts.transpileModule(fonte, {
  compilerOptions: {
    module: ts.ModuleKind.ESNext,
    target: ts.ScriptTarget.ES2022,
  },
});
const {
  coresPef,
  TONS_SELO,
  PALETA_CUIDADOS,
  TIPOGRAFIA,
  ALVOS,
  varsLeituraCuidados,
} = await import(
  `data:text/javascript;base64,${Buffer.from(outputText).toString("base64")}`
);

function luminancia(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contraste(a, b) {
  const [l1, l2] = [luminancia(a), luminancia(b)].sort((x, y) => y - x);
  return (l1 + 0.05) / (l2 + 0.05);
}

test("tokens novos do protótipo entram como acréscimo a coresPef, sem trocar os vigentes", () => {
  assert.equal(coresPef.primaria, "#3A4FE0");
  assert.equal(coresPef.cuidadosIcone, "#0B6B53");
  assert.equal(coresPef.okTexto, "#0B5E49");
  assert.equal(coresPef.neutroFundo, "#EEF0F7");
  assert.equal(coresPef.neutroTexto, "#3F4770");
  assert.equal(coresPef.erroFundo, "#FDECEF");
  assert.equal(coresPef.erroTexto, "#A3123A");
  assert.match(coresPef.sombraAlta, /14px 34px/);
});

test("todo tom de selo tem texto com 4,5:1 ou mais sobre o fundo (Guia §6)", () => {
  assert.deepEqual(Object.keys(TONS_SELO).sort(), [
    "atencao",
    "informacao",
    "neutro",
    "sucesso",
  ]);
  for (const [tom, { fundo, texto }] of Object.entries(TONS_SELO)) {
    const razao = contraste(texto, fundo);
    assert.ok(razao >= 4.5, `${tom}: ${razao.toFixed(2)}:1`);
  }
});

test("pares de texto do protótipo passam de 4,5:1", () => {
  const pares = [
    ["erro", coresPef.erroTexto, coresPef.erroFundo],
    ["secundário", coresPef.textoSecundario, coresPef.fundo],
    ["branco na ação principal", "#FFFFFF", coresPef.primaria],
    ["branco no botão de Cuidados", "#FFFFFF", coresPef.cuidadosIcone],
  ];
  for (const [nome, texto, fundo] of pares) {
    const razao = contraste(texto, fundo);
    assert.ok(razao >= 4.5, `${nome}: ${razao.toFixed(2)}:1`);
  }
});

test("paleta Cuidados: 10 tons e o tom 6 (botão cheio) é a cor do tema, com texto branco legível", () => {
  assert.equal(PALETA_CUIDADOS.length, 10);
  assert.equal(PALETA_CUIDADOS[6], coresPef.cuidadosIcone);
  for (const tom of PALETA_CUIDADOS.slice(6)) {
    assert.ok(contraste("#FFFFFF", tom) >= 4.5, `branco sobre ${tom}`);
  }
});

test("MOD-01: corpo de 17 px nas telas e 18 px em Cuidados", () => {
  assert.equal(TIPOGRAFIA.corpo, 17);
  assert.equal(TIPOGRAFIA.corpoCuidados, 18);
  assert.equal(
    varsLeituraCuidados["--mantine-font-size-md"],
    "calc(1.125rem * var(--mantine-scale))",
  );
});

test("alvos de toque do protótipo ficam em 44 px ou mais (Guia §2)", () => {
  for (const [nome, px] of Object.entries(ALVOS)) {
    assert.ok(px >= 44, `${nome}: ${px} px`);
  }
  assert.equal(ALVOS.botao, 52);
});

/* Cesta da Feira do Quintal (E5-ACE-10). */

const PASTA_FEIRA = "../src/componentes/desenvolvimento/jogos/feira/";
const lerFeira = (nome) =>
  readFileSync(new URL(PASTA_FEIRA + nome, import.meta.url), "utf8");
const exigir = createRequire(import.meta.url);

function carregarFeira(nome, modulos = {}) {
  const { outputText: codigo } = ts.transpileModule(lerFeira(nome), {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
      jsx: ts.JsxEmit.ReactJSX,
    },
  });
  const exports = {};
  new Function("require", "exports", codigo)((id) => modulos[id] ?? exigir(id), exports);
  return exports;
}

/**
 * Desenha o tabuleiro real, com a partida real, numa árvore mínima.
 * atalho: não há DOM no projeto; foco e leitor de tela reais são conferidos no navegador.
 */
function abrirFeira() {
  const celulas = [];
  let vez = 0;
  let arvore;
  let focado = null;
  let refs = [];
  const celula = (criar) => (celulas[vez++] ??= criar());
  const react = {
    useState(inicial) {
      const c = celula(() => ({ valor: inicial }));
      return [c.valor, (v) => { c.valor = typeof v === "function" ? v(c.valor) : v; }];
    },
    useRef: (inicial) => celula(() => ({ current: inicial })),
    useMemo: (criar) => celula(() => ({ valor: criar() })).valor,
    useCallback: (f) => f,
    useEffect: () => {},
  };
  const nada = () => null;
  const { TabuleiroFeira } = carregarFeira("tabuleiro.tsx", {
    react,
    "./partida": carregarFeira("partida.ts"),
    "../palco-partida": { NoHud: nada, useSaidaDoPalco: () => null },
    "../hud-palco": { BotaoHud: nada },
    "../modal-pausa-palco": { ModalPausaPalco: nada },
    "./tabuleiro.module.css": { default: new Proxy({}, { get: (_, classe) => classe }) },
  });

  function montar(el) {
    if (el == null || typeof el === "boolean") return [];
    if (Array.isArray(el)) return el.flatMap(montar);
    if (typeof el !== "object") return [{ texto: String(el), children: [], todos: () => [] }];
    if (typeof el.type === "function") return montar(el.type(el.props));
    const filhos = montar(el.props.children);
    const no = {
      tag: el.type,
      props: el.props,
      texto: filhos.map((f) => f.texto).join(""),
      children: filhos.filter((f) => f.tag),
      todos: () => no.children.flatMap((f) => [f, ...f.todos()]),
      querySelectorAll(seletor) {
        const dado = /^\[data-produto="(\d)"\]$/.exec(seletor)?.[1];
        assert.ok(dado || /^\w+$/.test(seletor), `seletor sem suporte no teste: ${seletor}`);
        return no.todos().filter((f) =>
          dado ? String(f.props["data-produto"]) === dado : f.tag === seletor);
      },
      querySelector: (seletor) => no.querySelectorAll(seletor)[0] ?? null,
      focus() {
        if (no.tag === "button" && !no.props.disabled) focado = no;
      },
    };
    if (el.props.ref) {
      el.props.ref.current = no;
      refs.push(el.props.ref);
    }
    return [no];
  }

  function desenhar() {
    for (const ref of refs) ref.current = null;
    refs = [];
    vez = 0;
    [arvore] = montar(TabuleiroFeira({
      pedidos: [[2, 1, 1], [1, 1, 1], [1, 2, 1]],
      aoConcluir() {},
      registrarObterDica() {},
    }));
  }
  desenhar();

  const comRotulo = (rotulo) =>
    arvore.todos().filter((n) => n.props["aria-label"] === rotulo);
  return {
    todos: () => arvore.todos(),
    itens: () => arvore.todos().filter((n) => /^Retirar /.test(n.props["aria-label"] ?? "")),
    listas: () => arvore.todos().filter((n) => n.tag === "ul" || n.props.role === "list"),
    focado: () => focado,
    async clicar(rotulo, indice = 0) {
      focado = null;
      comRotulo(rotulo)[indice].props.onClick();
      desenhar();
      await Promise.resolve();
    },
  };
}

test("Feira: cada item da cesta fica num item de lista; vazia, não há lista", async () => {
  const feira = abrirFeira();
  assert.equal(feira.listas().length, 0);
  assert.ok(feira.todos().some((n) => n.texto === "Cesta vazia"));

  await feira.clicar("Acrescentar maçã");
  await feira.clicar("Acrescentar pera");
  const [lista] = feira.listas();
  assert.deepEqual(lista.children.map((n) => n.tag), ["li", "li"]);
  assert.deepEqual(
    lista.children.map((n) => n.children.map((b) => [b.tag, b.props["aria-label"]])),
    [[["button", "Retirar maçã"]], [["button", "Retirar pera"]]],
  );

  await feira.clicar("Retirar maçã");
  await feira.clicar("Retirar pera");
  assert.equal(feira.listas().length, 0);
});

test("Feira: ao retirar, o foco vai para o próximo item, o anterior ou a banca", async () => {
  const feira = abrirFeira();
  for (const nome of ["maçã", "cenoura", "pera"]) await feira.clicar(`Acrescentar ${nome}`);
  await feira.clicar("Retirar cenoura");
  assert.equal(feira.focado()?.props["aria-label"], "Retirar pera");
  await feira.clicar("Retirar pera");
  assert.equal(feira.focado()?.props["aria-label"], "Retirar maçã");
  await feira.clicar("Retirar maçã");
  assert.equal(feira.focado()?.props["aria-label"], "Acrescentar maçã");
});

/** Declarações da regra cujo seletor é exatamente o pedido. */
function regraFeira(seletor) {
  const css = lerFeira("tabuleiro.module.css");
  const corpo = css.split("}").map((r) => r.split("{")).find(([s]) => s.trim() === seletor)?.[1];
  assert.ok(corpo, `regra ausente: ${seletor}`);
  return Object.fromEntries(
    corpo.split(";").filter((d) => d.includes(":")).map((d) => {
      const corte = d.indexOf(":");
      return [d.slice(0, corte).trim(), d.slice(corte + 1).trim()];
    }),
  );
}

function misturar(texto, fundo, opacidade) {
  const canal = (hex, i) => parseInt(hex.slice(i, i + 2), 16);
  return `#${[1, 3, 5]
    .map((i) => Math.round(canal(texto, i) * opacidade + canal(fundo, i) * (1 - opacidade)))
    .map((c) => c.toString(16).padStart(2, "0"))
    .join("")}`;
}

test("Feira: textos da cesta com 4,5:1 nas duas cores do fundo, contando a opacidade", () => {
  const caixa = regraFeira(".cestaShell");
  const fundos = caixa.background.match(/#[0-9a-f]{6}/gi);
  assert.equal(fundos.length, 2);
  const titulo = regraFeira(".cestaShell h2");
  const vazia = regraFeira(".vazia");
  const textos = [
    // Sem cor própria, o título recebe a cor global de h2.
    ["Cesta", titulo.color ?? "#1d2550", Number(titulo.opacity ?? 1)],
    ["Cesta vazia", vazia.color ?? caixa.color, Number(vazia.opacity ?? 1)],
  ];
  for (const [nome, cor, opacidade] of textos) {
    for (const fundo of fundos) {
      const razao = contraste(misturar(cor, fundo, opacidade), fundo);
      assert.ok(razao >= 4.5, `${nome} sobre ${fundo}: ${razao.toFixed(2)}:1`);
    }
  }
});

test("Feira: botões da cesta têm 44 × 44 px ou mais", () => {
  const botao = regraFeira(".cesta button");
  assert.ok(parseFloat(botao["min-width"]) >= 44);
  assert.ok(parseFloat(botao["min-height"]) >= 44);
});
