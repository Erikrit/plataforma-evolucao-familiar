// Árvore de processos da EST-V3: descendentes pela cadeia de pais e pelo grupo, comando de
// encerramento por plataforma e consulta que falha sem confirmar nada. Executor de comandos falso.
import test from 'node:test';
import assert from 'node:assert/strict';
import {criarArvore, descendentes, listarProcessos} from './arvore-processos.mjs';

const tabela = [
  {pid: 10, ppid: 1, nome: 'claude.exe'},
  {pid: 11, ppid: 10, nome: 'npm'},
  {pid: 12, ppid: 11, nome: 'node.exe'},
  {pid: 13, ppid: 99, nome: 'órfão de raiz morta'},
  {pid: 20, ppid: 1, nome: 'alheio'},
];

test('descendentes: raiz viva, filhos e netos pela cadeia de pais; alheios fora', () => {
  assert.deepEqual(descendentes(tabela, [10]), [10, 11, 12]);
});

test('descendentes: raiz já morta ainda encontra o órfão pelo pai registrado (Windows)', () => {
  assert.deepEqual(descendentes(tabela, [99]), [13]);
});

test('descendentes: fora do Windows, o grupo da raiz entra mesmo com o pai reatribuído', () => {
  assert.deepEqual(descendentes([{pid: 30, ppid: 1, pgid: 10, nome: 'node'}, {pid: 31, ppid: 1, pgid: 31, nome: 'outro'}], [10]), [30]);
});

test('listarProcessos: Windows por CIM, outros por ps; falha ou saída vazia = null', () => {
  const chamadas = [];
  const win = listarProcessos({plataforma: 'win32', executar: (cmd, args) => { chamadas.push([cmd, args.at(-1)]); return '10 1 claude.exe\r\n11 10 node.exe\r\n'; }});
  assert.deepEqual(win, [{pid: 10, ppid: 1, nome: 'claude.exe'}, {pid: 11, ppid: 10, nome: 'node.exe'}]);
  assert.equal(chamadas[0][0], 'powershell.exe');
  assert.match(chamadas[0][1], /Win32_Process/);
  const nix = listarProcessos({plataforma: 'linux', executar: () => ' 10 1 10 Ss claude\n 11 10 10 S node\n 12 10 10 Z node\n'});
  assert.deepEqual(nix, [{pid: 10, ppid: 1, pgid: 10, nome: 'claude'}, {pid: 11, ppid: 10, pgid: 10, nome: 'node'}], 'zumbi fica fora');
  assert.equal(listarProcessos({plataforma: 'win32', executar: () => { throw new Error('sem powershell'); }}), null);
  assert.equal(listarProcessos({plataforma: 'linux', executar: () => ''}), null);
});

test('encerrar no Windows: taskkill /PID <raiz> /T /F e, por PID, o que a fotografia achou', () => {
  const chamadas = [];
  const arvore = criarArvore({plataforma: 'win32', executar: (cmd, args) => { chamadas.push([cmd, ...args].join(' ')); return ''; }, listar: () => tabela});
  arvore.encerrar([10], arvore.fotografar([10]));
  assert.deepEqual(chamadas, ['taskkill /PID 10 /T /F', 'taskkill /PID 11 /T /F', 'taskkill /PID 12 /T /F']);
});

test('vivos: consulta pela raiz e pelos registrados; consulta indisponível devolve null', () => {
  const arvore = criarArvore({plataforma: 'win32', executar: () => '', listar: () => tabela, msConfirmar: 0});
  assert.deepEqual(arvore.vivos([99], [99, 20]), [13, 20]);
  assert.deepEqual(arvore.vivos([77], [77]), []);
  assert.equal(criarArvore({listar: () => null, msConfirmar: 0}).vivos([10], [10]), null);
});
