/**
 * Consultas e exames (V2-EXPERIENCIA, ticket 16: C1, C2, C4).
 * Rodar: npm run test -w @pef/web
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import ts from "typescript";

const fonte = readFileSync(
  new URL("../src/lib/compromissos-cuidados.ts", import.meta.url),
  "utf8",
);
const { outputText } = ts.transpileModule(fonte, {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
});
const { seloStatusConsulta, passouDaData, dividirCompromissos, seloExame } =
  await import(`data:text/javascript;base64,${Buffer.from(outputText).toString("base64")}`);

const agora = new Date("2026-12-05T12:00:00Z");
const consulta = (id, dataHora, status = "agendada") => ({ id, dataHora, status });

test("agendada com data passada pede confirmação, sem mudar o status", () => {
  const c = consulta("c1", "2026-11-29T10:00:00Z");
  assert.equal(passouDaData(c, agora), true);
  assert.deepEqual(seloStatusConsulta(c, agora), {
    tom: "atencao",
    rotulo: "Passou da data — confirme",
  });
  assert.equal(c.status, "agendada");
});

test("agendada futura continua 'Agendada'", () => {
  const c = consulta("c2", "2026-12-10T10:00:00Z");
  assert.equal(passouDaData(c, agora), false);
  assert.deepEqual(seloStatusConsulta(c, agora), { tom: "neutro", rotulo: "Agendada" });
});

test("realizada e cancelada passadas não pedem confirmação", () => {
  const r = consulta("c3", "2026-11-29T10:00:00Z", "realizada");
  const x = consulta("c4", "2026-11-29T10:00:00Z", "cancelada");
  assert.equal(passouDaData(r, agora), false);
  assert.equal(passouDaData(x, agora), false);
  assert.deepEqual(seloStatusConsulta(r, agora), { tom: "sucesso", rotulo: "Realizada" });
  assert.deepEqual(seloStatusConsulta(x, agora), { tom: "atencao", rotulo: "Cancelada" });
});

test("Próximas em ordem crescente; Anteriores e exames da mais recente para a mais antiga", () => {
  const { proximas, anteriores } = dividirCompromissos(
    [
      consulta("longe", "2027-03-01T10:00:00Z"),
      consulta("passada", "2026-11-26T10:00:00Z"),
      consulta("perto", "2026-12-08T10:00:00Z"),
      consulta("ontem", "2026-12-04T10:00:00Z"),
    ],
    [
      { id: "e1", data: "2026-12-01T12:00:00Z" },
      { id: "e2", data: null, criadoEm: "2026-11-20T12:00:00Z" },
    ],
    agora,
  );
  assert.deepEqual(
    proximas.map((i) => i.consulta.id),
    ["perto", "longe"],
  );
  assert.deepEqual(
    anteriores.map((i) => (i.kind === "consulta" ? i.consulta.id : i.exame.id)),
    ["ontem", "e1", "passada", "e2"],
  );
});

test("sem itens, as duas seções ficam vazias", () => {
  const { proximas, anteriores } = dividirCompromissos([], [], agora);
  assert.equal(proximas.length, 0);
  assert.equal(anteriores.length, 0);
});

test("selo do exame segue o formato do cartão sem campo novo", () => {
  assert.deepEqual(seloExame({ anexoId: "a1" }, true), { tom: "sucesso", rotulo: "Com documento" });
  assert.deepEqual(seloExame({ anexoId: null }, true), { tom: "neutro", rotulo: "Sem documento" });
  assert.deepEqual(seloExame({ anexoId: "a1" }, false), { tom: "neutro", rotulo: "Registrado" });
});
