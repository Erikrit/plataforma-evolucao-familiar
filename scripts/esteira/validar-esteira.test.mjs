/** Testes do validador, do sincronizador e da exportação, em diretórios temporários. */
import assert from "node:assert/strict";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { exportarKit } from "./exportar-kit.mjs";
import { sincronizar } from "./sincronizar-agentes.mjs";
import { SEM_ADAPTADOR, qg2PorTicket, ticketAberto, validar } from "./validar-esteira.mjs";

function kit(t, { adaptador = true } = {}) {
  const raiz = mkdtempSync(join(tmpdir(), "kit-"));
  t.after(() => rmSync(raiz, { recursive: true, force: true }));
  exportarKit(raiz);
  const tpl = (de, para) => cpSync(join(raiz, "scripts/esteira/templates", de), join(raiz, para));
  const editar = (rel, f) => writeFileSync(join(raiz, rel), f(readFileSync(join(raiz, rel), "utf8")));
  const editarJson = (rel, f) =>
    editar(rel, (s) => {
      const o = JSON.parse(s);
      f(o);
      return JSON.stringify(o);
    });
  if (adaptador) {
    tpl("esteira.config.example.json", "esteira.config.json");
    tpl("CLAUDE.template.md", "CLAUDE.md");
    tpl("AGENTS.template.md", "AGENTS.md");
    tpl("settings.template.json", ".claude/settings.json");
    tpl("estado.template.json", "docs/esteira/estado/atual.json");
    for (const n of ["projeto", "rastreador", "dominio"]) tpl(`${n}.template.md`, `docs/agents/${n}.md`);
    writeFileSync(join(raiz, "GLOSSARIO.md"), "# Glossário\n");
    writeFileSync(join(raiz, "package.json"), JSON.stringify({ scripts: { lint: "x", build: "x", "esteira:qg": "node scripts/esteira/qg.mjs" } }));
    sincronizar(raiz, JSON.parse(readFileSync(join(raiz, "esteira.config.json"), "utf8")));
  }
  const acusa = (trecho) => {
    const { erros } = validar(raiz);
    assert.ok(erros.some((e) => e.includes(trecho)), `esperava "${trecho}" em ${JSON.stringify(erros)}`);
  };
  return { raiz, editar, editarJson, acusa };
}

test("kit sem adaptador acusa apenas o adaptador ausente", (t) => {
  const { raiz } = kit(t, { adaptador: false });
  assert.deepEqual(validar(raiz).erros, [SEM_ADAPTADOR]);
  assert.ok(!existsSync(join(raiz, "docs")));
});

test("kit com os templates preenchidos passa", (t) => {
  assert.deepEqual(validar(kit(t).raiz).erros, []);
});

test("exportar não sobrescreve arquivo diferente sem --forcar", (t) => {
  const { raiz, editar } = kit(t, { adaptador: false });
  editar("scripts/esteira/qg.mjs", (s) => `${s}\n// local`);
  assert.throws(() => exportarKit(raiz), /forcar/);
  assert.equal(exportarKit(raiz, { forcar: true }).substituidos, 1);
});

test("acusa defeitos de skill", (t) => {
  const { editar, acusa } = kit(t);
  const s = (n) => `.claude/skills/${n}/SKILL.md`;
  editar(s("tdd"), (x) => x.replace("name: tdd", "name: outro"));
  acusa("difere da pasta");
  editar(s("sabatina"), (x) => `${x}\nChamar a skill \`planejar\`.\n`);
  acusa("chama a skill de usuário planejar");
  editar(s("retro"), (x) => x.replace("disable-model-invocation: true\n", "").replace("disable-model-invocation: true\r\n", ""));
  acusa("retro: skill de usuário sem");
  editar(s("homologar"), (x) => `${x}\n[x](nao-existe.md)\n`);
  acusa("link quebrado");
  editar(s("triagem"), (x) => x.replace(/description: .*/, `description: Use ${"a".repeat(1100)}`));
  acusa("caracteres");
  editar(s("entrega"), (x) => `${x}\nVer \`/inexistente\`.\n`);
  acusa("/inexistente");
});

test("permissoesSessao: lista ausente, inválida ou com script inexistente é acusada", (t) => {
  for (const [valor, trecho] of [
    [undefined, "permissoesSessao ausente ou inválida"],
    [[], "permissoesSessao ausente ou inválida"],
    [["Bash"], "permissoesSessao ausente ou inválida"],
    [["Read", "Bash(npm run inexistente:*)"], "script inexistente no package.json: npm run inexistente"],
  ]) {
    const { editarJson, acusa } = kit(t);
    editarJson("esteira.config.json", (c) => {
      if (valor === undefined) delete c.permissoesSessao;
      else c.permissoesSessao = valor;
    });
    acusa(trecho);
  }
});

test("comandos de checagem das skills e agentes orquestrados: únicos, da raiz e dentro de permissoesSessao", (t) => {
  const casos = [
    [".claude/skills/implementar/SKILL.md", "Rodar `cd /repo && npm run esteira:qg -- --perfil qg1`.", "cd /repo && npm run esteira:qg"],
    [".claude/agents/verificador.md", "Executar `npm run esteira:qg -- --perfil qg1; echo fim`.", "npm run esteira:qg -- --perfil qg1; echo fim"],
    [".claude/skills/portao-qualidade/SKILL.md", "```bash\nnode scripts/esteira/qg.mjs --perfil qg1 --demanda X\n```", "node scripts/esteira/qg.mjs"],
    [".claude/skills/revisao-codigo/SKILL.md", "Usar `git -C ../outro diff`.", "git -C ../outro diff"],
    [".claude/skills/implementar/retomada.md", "Rodar `git show HEAD`.", "git show HEAD"],
    [".claude/skills/tdd/SKILL.md", "Rodar `node --test scripts/regua-niveis.test.mjs`.", "node --test scripts/regua-niveis.test.mjs"],
  ];
  for (const [arquivo, linha, trecho] of casos) {
    const { editar, acusa } = kit(t);
    editar(arquivo, (x) => `${x}\n${linha}\n`);
    acusa(`${arquivo}: comando fora de permissoesSessao ou composto (cd, &&, ;): ${trecho}`);
  }
  // Marcadores de documentação não contam como redirecionamento ou pipe.
  const { raiz, editar } = kit(t);
  editar(".claude/skills/implementar/SKILL.md", (x) => `${x}\nRodar \`npm run esteira:qg -- --perfil <qg1|qg2> --demanda <id> [--entrega]\`.\n`);
  assert.deepEqual(validar(raiz).erros.filter((e) => e.includes("comando fora")), []);
});

test("acusa termo do projeto no núcleo", (t) => {
  const { editar, editarJson, acusa } = kit(t);
  editarJson("esteira.config.json", (c) => {
    c.termosDoProjeto = ["TermoDoProjeto"];
  });
  editar(".claude/agents/verificador.md", (x) => `${x}\nTermoDoProjeto\n`);
  acusa("termo do projeto no núcleo");
});

test("acusa comando inexistente, crítico opcional e requisito indefinido", (t) => {
  const { editarJson, acusa } = kit(t);
  editarJson("esteira.config.json", (c) => {
    c.perfis.qg1.push({ nome: "x", cmd: "npm run nada" });
    c.criticos.push({ nome: "y", cmd: "npm run lint", padroes: ["["], seExistir: true, requer: ["z"] });
  });
  for (const m of ["comando inexistente", "não aceita seExistir", "regex inválida", 'requer "z"']) acusa(m);
});

test("acusa reaproveitavel fora dos perfis ou não booleano", (t) => {
  const { editarJson, acusa } = kit(t);
  editarJson("esteira.config.json", (c) => {
    c.criticos.push({ nome: "r", cmd: "npm run lint", padroes: ["^x/"], reaproveitavel: true });
  });
  acusa("só perfis aceitam reaproveitavel");
  editarJson("esteira.config.json", (c) => {
    c.criticos.pop();
    c.perfis.qg1.push({ nome: "b", cmd: "npm run lint", reaproveitavel: "sim" });
  });
  acusa("reaproveitavel deve ser true ou false");
});

test("acusa qg2NoTicket que não é lista de regex válidas", (t) => {
  const { editarJson, acusa } = kit(t);
  editarJson("esteira.config.json", (c) => {
    c.qg2NoTicket = ["["];
  });
  acusa("regex inválida em qg2NoTicket");
  editarJson("esteira.config.json", (c) => {
    c.qg2NoTicket = "^src/";
  });
  acusa("qg2NoTicket deve ser lista");
});

test("acusa telasPorArea sem rota, com regex inválida ou perfil indefinido", (t) => {
  const { editarJson, acusa } = kit(t);
  editarJson("esteira.config.json", (c) => {
    c.limiteCapturasVistas = 0;
    c.telasPorArea = [{ padroes: ["["], rotas: ["sem-barra"], perfil: "fantasma" }];
  });
  for (const m of ["regex inválida em telasPorArea/0", "rotas começando por /", 'perfil "fantasma"', "limiteCapturasVistas"]) acusa(m);
});

test("acusa espelho divergente e arquivo sem fonte", (t) => {
  const { raiz, editar, acusa } = kit(t);
  editar(".agents/skills/tdd/SKILL.md", (x) => `${x}mudou`);
  acusa("diferente da fonte");
  writeFileSync(join(raiz, ".agents/skills/solto.md"), "x");
  acusa("sem fonte");
});

test("sincronizar remove só o que gerou", (t) => {
  const { raiz, editarJson } = kit(t);
  writeFileSync(join(raiz, ".agents/skills/solto.md"), "x");
  rmSync(join(raiz, ".claude/skills/tdd"), { recursive: true });
  editarJson("esteira.config.json", () => {});
  sincronizar(raiz, JSON.parse(readFileSync(join(raiz, "esteira.config.json"), "utf8")));
  assert.ok(!existsSync(join(raiz, ".agents/skills/tdd/SKILL.md")));
  assert.ok(existsSync(join(raiz, ".agents/skills/solto.md")));
});

test("acusa ticket aberto com QG-2 por ticket e pasta sem Fecha entrega", (t) => {
  const { raiz, editarJson, acusa } = kit(t);
  editarJson("esteira.config.json", (c) => {
    c.tickets = "tk";
  });
  const ticket = (rel, status, execucao, extra = "") => {
    mkdirSync(join(raiz, "tk", rel, ".."), { recursive: true });
    writeFileSync(join(raiz, "tk", rel), `# T\n\n**Status:** ${status}\n${extra}\n## Execução no Claude Code\n\n${execucao}\n\n## Outra\n\nQG-2 aqui não conta.\n`);
  };
  const porTicket = "`/implementar` com tdd, QG-1, verificador, QG-2 e revisao-codigo.";
  const padrao = "`/implementar` (tdd, QG-1, revisao-codigo, verificador; QG-2 só se casar com qg2NoTicket).";
  ticket("d1/01-a.md", "PENDING", porTicket);
  ticket("d1/02-b.md", "aguarda 01", padrao);
  ticket("d1/03-c.md", "COMPLETED", porTicket);
  ticket("d2/01-x.md", "COMPLETED", porTicket);
  ticket("d2/02-y.md", "PENDING — proposto, aguarda priorização", padrao);
  ticket("d2/03-z.md", "BLOCKED — descartado", padrao);
  ticket("d2/04-w.md", "**FECHAMENTO TRANSFERIDO** para outro", padrao);
  const erros = () => validar(raiz).erros.filter((e) => e.startsWith("tk/"));
  acusa("tk/d1/01-a.md: execução manda rodar QG-2 por ticket");
  acusa('tk/d1: tickets abertos sem nenhum "**Fecha entrega:** sim"');
  assert.equal(erros().length, 2, JSON.stringify(erros()));

  ticket("d1/01-a.md", "PENDING", padrao);
  ticket("d1/02-b.md", "aguarda 01", padrao, "\n**Fecha entrega:** sim\n");
  assert.deepEqual(erros(), []);
  // Fecha entrega só conta em ticket aberto.
  ticket("d1/02-b.md", "COMPLETED", padrao, "\n**Fecha entrega:** sim\n");
  acusa('tk/d1: tickets abertos sem nenhum "**Fecha entrega:** sim"');
});

test("acusa Faixa delegada fora do formato; ticket sem a seção é isento", (t) => {
  const { raiz, editarJson, acusa } = kit(t);
  editarJson("esteira.config.json", (c) => {
    c.tickets = "tk";
  });
  const padrao = "`/implementar` (tdd, QG-1, revisao-codigo, verificador; QG-2 só se casar com qg2NoTicket).";
  const ticket = (rel, status, faixa = "") => {
    mkdirSync(join(raiz, "tk", rel, ".."), { recursive: true });
    writeFileSync(join(raiz, "tk", rel), `# T\n\n**Status:** ${status}\n\n**Fecha entrega:** sim\n${faixa}\n## Execução no Claude Code\n\n${padrao}\n`);
  };
  const erros = () => validar(raiz).erros.filter((e) => e.startsWith("tk/"));
  ticket("d1/01-antigo.md", "COMPLETED");
  ticket("d1/02-sem-faixa.md", "READY");
  assert.deepEqual(erros(), []);
  const valida = "\n**Faixa delegada:**\n- Desenvolvimento decide: nomes internos\n- Especialistas: dificuldade → especialista-jogos\n- Presidente: aceite\n";
  ticket("d1/02-sem-faixa.md", "READY", valida);
  assert.deepEqual(erros(), []);
  ticket("d1/02-sem-faixa.md", "READY", "\n**Faixa delegada:**\n- Desenvolvimento decide: nomes internos\n- Especialistas: dificuldade\n");
  acusa("tk/d1/02-sem-faixa.md: Faixa delegada inválida");
  acusa("lista ausente ou vazia: Presidente");
  acusa('especialista fora do formato "tema → agente"');
});

test("acusa recargaLocal com requisito sem URL, sem comandos ou exceto inexistente", (t) => {
  const { editarJson, acusa } = kit(t);
  editarJson("esteira.config.json", (c) => {
    c.ambiente.cmdApenas = { cmd: "x" };
    c.recargaLocal = { requisito: "cmdApenas", exceto: ["fantasma"] };
    delete c.ambienteTela;
  });
  for (const m of ['recargaLocal requer "cmdApenas"', "recargaLocal sem cmds", "checagem inexistente fantasma"]) acusa(m);
});

test("ticketAberto e qg2PorTicket", () => {
  assert.equal(ticketAberto("**Status:** READY"), true);
  assert.equal(ticketAberto("**Demanda:** `X` · **Status:** PENDING · **Depende de:** 02"), true);
  assert.equal(ticketAberto("**Status:** PENDING: proposto."), false);
  assert.equal(ticketAberto("**Status:** COMPLETED (base `a`)"), false);
  assert.equal(ticketAberto("**Status:** NÃO EXECUTADO — encerrada"), false);
  assert.equal(ticketAberto("**Status:** SUPERSEDED — absorvido"), false);
  assert.equal(ticketAberto("sem status"), false);
  assert.equal(qg2PorTicket("## Execução no Claude Code\n\nQG-1 e QG-2.\n"), true);
  assert.equal(qg2PorTicket("## Execução no Claude Code\n\nQG-2 só se casar com qg2NoTicket.\n"), false);
  assert.equal(qg2PorTicket("## Execução no Claude Code\n\nQG-1.\n\n## Depois\n\nQG-2 PASS.\n"), false);
});

test("acusa hook sem PowerShell, CLAUDE.md longo e estado inválido", (t) => {
  const { editar, editarJson, acusa } = kit(t);
  editarJson(".claude/settings.json", (s) => {
    s.hooks.PreToolUse[0].matcher = "Bash|mcp__.*";
  });
  acusa("não cobre PowerShell");
  editarJson(".claude/settings.json", (s) => {
    delete s.hooks.UserPromptSubmit;
  });
  acusa("UserPromptSubmit");
  editar("CLAUDE.md", (x) => x + "\nlinha".repeat(40));
  acusa("menos de 40");
  editarJson("docs/esteira/estado/atual.json", (e) => {
    e.demanda = { id: "X", estado: "PRONTO" };
  });
  acusa("estado inválido");
});

test("acusa link quebrado, import ausente e nome solto em AGENTS.md, CLAUDE.md e docs/agents", (t) => {
  const { raiz, editar, acusa } = kit(t);
  editar("AGENTS.md", (x) => `${x}\n[fila](docs/esteira/FALTA.md)\n`);
  acusa("AGENTS.md: link quebrado docs/esteira/FALTA.md");
  editar("CLAUDE.md", (x) => `${x}\n@FALTA.md\n`);
  acusa("CLAUDE.md: import quebrado @FALTA.md");
  editar("docs/agents/dominio.md", (x) => `${x}\nVer \`DECISOES.md\` e \`GLOSSARIO.md\`.\n`);
  acusa("docs/agents/dominio.md: nome solto DECISOES.md");
  editar("docs/agents/projeto.md", (x) => `${x}\nFonte: \`node docs/nao/existe.mjs --x\`; ver \`docs/agents/rastreador.md\`.\n`);
  acusa("docs/agents/projeto.md: caminho inexistente a partir da raiz docs/nao/existe.mjs");
  writeFileSync(join(raiz, "docs/agents/extra.md"), "[conselho.md](conselho.md)\n");
  acusa("docs/agents/extra.md: link quebrado conselho.md");
  acusa("docs/agents/extra.md: nome solto conselho.md");
  const erros = validar(raiz).erros.join("\n");
  assert.ok(!/GLOSSARIO\.md|rastreador\.md/.test(erros), erros);
});

test("acusa leituraMaxBytes inválido ou sem hook de Read", (t) => {
  const { editarJson, acusa } = kit(t);
  editarJson(".claude/settings.json", (s) => {
    s.hooks.PreToolUse = s.hooks.PreToolUse.filter((g) => g.matcher !== "Read");
  });
  acusa("leituraMaxBytes sem hook PreToolUse em Read");
  editarJson("esteira.config.json", (c) => {
    c.leituraMaxBytes = "40000";
  });
  acusa("leituraMaxBytes deve ser inteiro positivo");
});

test("acusa FILA.md desatualizado e reserva fora do formato; fila gerada passa", async (t) => {
  const { raiz, editarJson, acusa } = kit(t);
  const { gerarFila } = await import("./fila.mjs");
  mkdirSync(join(raiz, "docs/esteira"), { recursive: true });
  writeFileSync(join(raiz, "docs/esteira/FILA.md"), "# Fila editada à mão\n");
  acusa("docs/esteira/FILA.md: desatualizado");
  writeFileSync(join(raiz, "docs/esteira/FILA.md"), gerarFila(raiz).texto);
  assert.deepEqual(validar(raiz).erros, []);
  editarJson("esteira.config.json", (c) => {
    c.fila = { reservas: [{ demanda: "X", tickets: ["03"] }] };
  });
  acusa("fila.reservas fora do formato");
});
