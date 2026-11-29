/**
 * ADR-019 — parse de PEF_OPERADORES_EMAILS (lista vazia, espaços, maiúsculas).
 * Rodar: npm run test:emails-operadores -w @pef/api
 */
import assert from "node:assert/strict";
import { test } from "node:test";
import {
  ehEmailOperador,
  parsearEmailsOperadores,
} from "./lib-emails-operadores.cjs";

test("lista ausente ou vazia não libera ninguém", () => {
  assert.deepEqual(parsearEmailsOperadores(undefined), []);
  assert.deepEqual(parsearEmailsOperadores(null), []);
  assert.deepEqual(parsearEmailsOperadores(""), []);
  assert.deepEqual(parsearEmailsOperadores("   "), []);
  assert.equal(ehEmailOperador("a@pef.local", undefined), false);
  assert.equal(ehEmailOperador("a@pef.local", ""), false);
});

test("reconhece e-mail com maiúsculas e espaços na lista", () => {
  const lista = "  Smoke.LAN.Ope@pef.local , Outro@X.com  ";
  assert.deepEqual(parsearEmailsOperadores(lista), [
    "smoke.lan.ope@pef.local",
    "outro@x.com",
  ]);
  assert.equal(ehEmailOperador("smoke.lan.ope@pef.local", lista), true);
  assert.equal(ehEmailOperador("SMOKE.LAN.OPE@PEF.LOCAL", lista), true);
  assert.equal(ehEmailOperador(" fora@pef.local ", lista), false);
});
