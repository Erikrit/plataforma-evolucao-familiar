import test from 'node:test';
import assert from 'node:assert/strict';
import {rotearEvento} from './roteamento.mjs';

// Casos C e B da matriz (PLANO-DE-IMPLEMENTACAO): gate nunca é liberado pelo Conselho;
// L3, segurança, operação e aceite param para o Presidente.
test('roteia falha ambiental e técnica sem usar Conselho para liberar gate', () => {
  assert.equal(rotearEvento({tipo: 'GATE', status: 'BLOCKED', ambienteConfirmado: true}).acao, 'DIAGNOSTICO_LOCAL');
  assert.equal(rotearEvento({tipo: 'GATE', status: 'FAIL'}).acao, 'DESENVOLVIMENTO');
  assert.equal(rotearEvento({tipo: 'GATE', status: 'BLOCKED'}).acao, 'PARAR');
  assert.equal(rotearEvento({tipo: 'GATE', status: 'PASS'}).acao, 'VERIFICACAO_INDEPENDENTE');
});

test('L1/L2 verificadas vão ao Conselho; L3, segurança e aceite param', () => {
  assert.equal(rotearEvento({tipo: 'GOVERNANCA', nivel: 'L2', fontesVerificadas: true, conflitoMaterial: false}).acao, 'CONSELHO');
  for (const tipo of ['L3', 'SEGURANCA', 'OPERACIONAL', 'ACEITE']) assert.equal(rotearEvento({tipo}).acao, 'PARAR');
  assert.equal(rotearEvento({tipo: 'GOVERNANCA', nivel: 'L2'}).acao, 'PARAR');
});
