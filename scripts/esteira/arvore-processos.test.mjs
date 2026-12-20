// Árvore de processos da EST-V3: descendentes pela cadeia de pais e pelo grupo, comando de
// encerramento por plataforma e consulta que falha sem confirmar nada. Executor de comandos falso.
import test from 'node:test';
import assert from 'node:assert/strict';
import {criarArvore, descendentes, listarProcessos} from './arvore-processos.mjs';

const tabela = [
  {pid: 91010, ppid: 1, nome: 'claude.exe'},
  {pid: 91011, ppid: 91010, nome: 'npm'},
  {pid: 91012, ppid: 91011, nome: 'node.exe'},
  {pid: 91013, ppid: 91099, nome: 'órfão de raiz morta'},
  {pid: 91020, ppid: 1, nome: 'alheio'},
];

test('descendentes: raiz viva, filhos e netos pela cadeia de pais; alheios fora', () => {
  assert.deepEqual(descendentes(tabela, [91010]), [91010, 91011, 91012]);
});

test('descendentes: raiz já morta ainda encontra o órfão pelo pai registrado (Windows)', () => {
  assert.deepEqual(descendentes(tabela, [91099]), [91013]);
});

test('descendentes: fora do Windows, o grupo da raiz entra mesmo com o pai reatribuído', () => {
  assert.deepEqual(descendentes([{pid: 91030, ppid: 1, pgid: 91010, nome: 'node'}, {pid: 91031, ppid: 1, pgid: 91031, nome: 'outro'}], [91010]), [91030]);
});

test('listarProcessos: Windows por CIM, outros por ps; falha ou saída vazia = null', () => {
  const chamadas = [];
  const win = listarProcessos({plataforma: 'win32', executar: (cmd, args) => { chamadas.push([cmd, args.at(-1)]); return '10 1 claude.exe\r\n11 10 node.exe\r\n'; }});
  assert.deepEqual(win, [{pid: 10, ppid: 1, nome: 'claude.exe'}, {pid: 11, ppid: 10, nome: 'node.exe'}]);
  assert.equal(chamadas[0][0], 'powershell.exe');
  assert.match(chamadas[0][1], /Win32_Process/);
  const nix = listarProcessos({plataforma: 'linux', executar: (_cmd, args) => { chamadas.push(args); return ' 10 1 10 Ss claude\n 11 10 10 Z node\n'; }});
  assert.deepEqual(nix.map((p) => p.pgid), [10, 10]);
  assert.deepEqual(nix.map((p) => p.estado), ['Ss', 'Z']);
  assert.ok(chamadas.at(-1).includes('stat='));
  assert.equal(listarProcessos({plataforma: 'win32', executar: () => { throw new Error('sem powershell'); }}), null);
  assert.equal(listarProcessos({plataforma: 'linux', executar: () => ''}), null);
});

test('encerrar no Windows: taskkill /PID <raiz> /T /F e, por PID, o que a fotografia achou', () => {
  const chamadas = [];
  const arvore = criarArvore({plataforma: 'win32', executar: (cmd, args) => { chamadas.push([cmd, ...args].join(' ')); return ''; }, listar: () => tabela});
  arvore.encerrar([91010], arvore.fotografar([91010]));
  assert.deepEqual(chamadas, ['taskkill /PID 91010 /T /F', 'taskkill /PID 91011 /T /F', 'taskkill /PID 91012 /T /F']);
});

test('encerrar POSIX: grupo e também PID conhecido, sem matar o próprio processo', () => {
  const mortos = [];
  const arvore = criarArvore({
    plataforma: 'linux',
    listar: () => [{pid: 91010, ppid: 1, pgid: 91010, estado: 'Ss', nome: 'node'}, {pid: 91011, ppid: 1, pgid: 91010, estado: 'Ss', nome: 'filho'}],
    matarPid: (pid) => { mortos.push(pid); },
  });
  arvore.encerrar([91010], [91010, 91011]);
  assert.ok(mortos.includes(-91010));
  assert.ok(mortos.includes(91010));
  assert.ok(mortos.includes(91011));
  assert.equal(mortos.includes(process.pid), false);
});

test('vivos: zumbi não conta como executor; consulta pela raiz e pelos registrados; consulta indisponível devolve null', () => {
  const arvore = criarArvore({plataforma: 'win32', executar: () => '', listar: () => tabela, msConfirmar: 0});
  assert.deepEqual(arvore.vivos([91099], [91099, 91020]), [91013, 91020]);
  assert.deepEqual(arvore.vivos([91077], [91077]), []);
  assert.equal(criarArvore({listar: () => null, msConfirmar: 0}).vivos([91010], [91010]), null);
  const comZumbi = criarArvore({
    plataforma: 'linux',
    listar: () => [{pid: 91010, ppid: 1, pgid: 91010, estado: 'Z', nome: 'node'}],
    msConfirmar: 0,
  });
  assert.deepEqual(comZumbi.vivos([91010], [91010]), []);
});
