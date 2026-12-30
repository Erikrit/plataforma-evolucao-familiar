// Árvore de processos da EST-V3: descendentes pela cadeia de pais e pelo grupo, comando de
// encerramento por plataforma e consulta que falha sem confirmar nada. Executor de comandos falso.
import test from 'node:test';
import assert from 'node:assert/strict';
import {criarArvore, descendentes, listarProcessos} from './arvore-processos.mjs';

const tabela = [
  {pid: 91010, ppid: 1, nome: 'claude.exe', inicio: 't-raiz'},
  {pid: 91011, ppid: 91010, nome: 'npm', inicio: 't-filho'},
  {pid: 91012, ppid: 91011, nome: 'node.exe', inicio: 't-neto'},
  {pid: 91013, ppid: 91099, nome: 'órfão de raiz morta', inicio: 't-orfao'},
  {pid: 91020, ppid: 1, nome: 'alheio', inicio: 't-alheio'},
];

test('descendentes: raiz viva, filhos e netos pela cadeia de pais; alheios fora', () => {
  assert.deepEqual(descendentes(tabela, [91010]), [91010, 91011, 91012]);
});

test('descendentes: raiz já morta ainda encontra o órfão pelo pai registrado (Windows)', () => {
  assert.deepEqual(descendentes(tabela, [91099]), [91013]);
});

test('descendentes: fora do Windows, o grupo da raiz entra mesmo com o pai reatribuído', () => {
  assert.deepEqual(descendentes([{pid: 91030, ppid: 1, pgid: 91010, nome: 'node', inicio: 't30'}, {pid: 91031, ppid: 1, pgid: 91031, nome: 'outro', inicio: 't31'}], [91010]), [91030]);
});

test('listarProcessos: Windows por CIM, outros por ps; falha ou saída vazia = null', () => {
  const chamadas = [];
  const win = listarProcessos({plataforma: 'win32', executar: (cmd, args) => { chamadas.push([cmd, args.at(-1)]); return '10|1|2026-01-01|claude.exe\r\n11|10|2026-01-02|node.exe\r\n'; }});
  assert.deepEqual(win, [{pid: 10, ppid: 1, nome: 'claude.exe', inicio: '2026-01-01'}, {pid: 11, ppid: 10, nome: 'node.exe', inicio: '2026-01-02'}]);
  assert.equal(chamadas[0][0], 'powershell.exe');
  assert.match(chamadas[0][1], /Win32_Process/);
  assert.match(chamadas[0][1], /CreationDate/);
  const nix = listarProcessos({
    plataforma: 'linux',
    executar: (_cmd, args) => { chamadas.push(args); return ' 10 1 10 Ss claude\n 11 10 10 Z node\n'; },
    ler: (caminho) => {
      if (String(caminho).includes('/proc/10/stat')) return '10 (claude) S 1 10 10 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 111';
      if (String(caminho).includes('/proc/11/stat')) return '11 (node) Z 10 10 10 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 222';
      throw new Error('sem proc');
    },
  });
  assert.deepEqual(nix.map((p) => p.pgid), [10, 10]);
  assert.deepEqual(nix.map((p) => p.estado), ['Ss', 'Z']);
  assert.deepEqual(nix.map((p) => p.inicio), ['111', '222']);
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
    listar: () => [{pid: 91010, ppid: 1, pgid: 91010, estado: 'Ss', nome: 'node', inicio: 'a'}, {pid: 91011, ppid: 1, pgid: 91010, estado: 'Ss', nome: 'filho', inicio: 'b'}],
    matarPid: (pid) => { mortos.push(pid); },
  });
  arvore.encerrar([91010], arvore.fotografar([91010]));
  assert.ok(mortos.includes(-91010));
  assert.ok(mortos.includes(91010));
  assert.ok(mortos.includes(91011));
  assert.equal(mortos.includes(process.pid), false);
});

test('vivos: zumbi não conta como executor; consulta pela raiz e pelos registrados; consulta indisponível devolve null', () => {
  const arvore = criarArvore({plataforma: 'win32', executar: () => '', listar: () => tabela, msConfirmar: 0});
  assert.deepEqual(arvore.vivos([91099], [{pid: 91099, inicio: 't-raiz-morta'}, {pid: 91013, inicio: 't-orfao'}, {pid: 91020, inicio: 't-alheio'}]), [91013, 91020]);
  assert.equal(arvore.vivos([91099], [91020]), null);
  assert.equal(arvore.vivos([91077], [91077]), null);
  assert.equal(criarArvore({listar: () => null, msConfirmar: 0}).vivos([91010], [{pid: 91010, inicio: 't-raiz'}]), null);
  const comZumbi = criarArvore({
    plataforma: 'linux',
    listar: () => [{pid: 91010, ppid: 1, pgid: 91010, estado: 'Z', nome: 'node', inicio: 'z'}],
    msConfirmar: 0,
  });
  assert.deepEqual(comZumbi.vivos([91010], [{pid: 91010, inicio: 'z', pgid: 91010}]), []);
});

test('encerrar: PID reciclado com outro início não recebe sinal', () => {
  const mortos = [];
  let atual = [
    {pid: 91010, ppid: 1, pgid: 91010, estado: 'Ss', nome: 'sessao', inicio: 'geracao-1'},
    {pid: 91011, ppid: 91010, pgid: 91010, estado: 'Ss', nome: 'filho', inicio: 'filho-1'},
  ];
  const arvore = criarArvore({
    plataforma: 'linux',
    listar: () => atual,
    matarPid: (pid) => { mortos.push(pid); },
  });
  const foto = arvore.fotografar([91010]);
  atual = [{pid: 91011, ppid: 1, pgid: 91011, estado: 'Ss', nome: 'alheio', inicio: 'geracao-2'}];
  arvore.encerrar([91010], foto);
  assert.equal(mortos.includes(91011), false);
  assert.equal(mortos.includes(-91011), false);
  assert.equal(mortos.includes(91010), false);
});

test('encerrar: tabela indisponível não mata PID incerto, inclusive a raiz', () => {
  const mortos = [];
  const arvore = criarArvore({
    plataforma: 'linux',
    listar: () => null,
    matarPid: (pid) => { mortos.push(pid); },
  });
  arvore.encerrar([91010], [{pid: 91010, inicio: 'x', pgid: 91010}]);
  assert.deepEqual(mortos, []);
});

test('encerrar: raiz morta com PID reciclado não mata o processo novo', () => {
  const mortos = [];
  const arvore = criarArvore({
    plataforma: 'linux',
    listar: () => [{pid: 91010, ppid: 1, pgid: 91010, estado: 'Ss', nome: 'alheio', inicio: 'nova'}],
    matarPid: (pid) => { mortos.push(pid); },
  });
  arvore.encerrar([91010], [{pid: 91010, inicio: 'antiga', pgid: 91010}]);
  assert.deepEqual(mortos, []);
});

test('vivos: neto sobrevivente continua na árvore mesmo com a raiz morta', () => {
  const arvore = criarArvore({
    plataforma: 'linux',
    listar: () => [{pid: 91012, ppid: 1, pgid: 91010, estado: 'Ss', nome: 'neto', inicio: 'n'}],
    msConfirmar: 0,
  });
  assert.deepEqual(arvore.vivos([91010], [{pid: 91010, inicio: 'r', pgid: 91010}, {pid: 91011, inicio: 'f', pgid: 91010}, {pid: 91012, inicio: 'n', pgid: 91010}]), [91012]);
});

test('encerrar: fotografia vazia não reidentifica o ocupante atual do PID', () => {
  const mortos = [];
  const arvore = criarArvore({
    plataforma: 'linux',
    listar: () => [{pid: 91010, ppid: 1, pgid: 91010, estado: 'Ss', nome: 'alheio', inicio: 'nova'}],
    matarPid: (pid) => { mortos.push(pid); },
  });
  arvore.encerrar([91010], []);
  arvore.encerrar([91010], [91010]);
  assert.deepEqual(mortos, []);
});

test('encerrar: reciclagem antes da foto não autoriza sinal com identidade tardia ausente da foto original', () => {
  const mortos = [];
  let atual = [{pid: 91010, ppid: 1, pgid: 91010, estado: 'Ss', nome: 'sessao', inicio: 'geracao-1'}];
  const arvore = criarArvore({
    plataforma: 'linux',
    listar: () => atual,
    matarPid: (pid) => { mortos.push(pid); },
  });
  const foto = arvore.fotografar([91010]);
  atual = [{pid: 91010, ppid: 1, pgid: 91010, estado: 'Ss', nome: 'alheio', inicio: 'geracao-2'}];
  arvore.encerrar([91010], foto);
  assert.equal(mortos.includes(91010), false);
  assert.equal(mortos.includes(-91010), false);
});

test('vivos: multi-raiz, uma sem identidade, não confirma', () => {
  const arvore = criarArvore({
    plataforma: 'linux',
    listar: () => [
      {pid: 91010, ppid: 1, pgid: 91010, estado: 'Ss', nome: 'a', inicio: 'a'},
      {pid: 91020, ppid: 1, pgid: 91020, estado: 'Ss', nome: 'b', inicio: 'b'},
    ],
    msConfirmar: 0,
  });
  assert.equal(arvore.vivos([91010, 91020], [{pid: 91010, inicio: 'a', pgid: 91010}]), null);
});

test('vivos: identidade ilegível não se confunde com ausência', () => {
  const arvore = criarArvore({
    plataforma: 'win32',
    listar: () => [{pid: 91010, ppid: 1, nome: 'sessao'}],
    msConfirmar: 0,
  });
  assert.equal(arvore.fotografar([91010]), null);
  assert.equal(arvore.vivos([91010], [{pid: 91010, inicio: 'geracao-1'}]), null);
});

test('vivos: raiz desaparecida sem identidade fotografada do órfão não confirma encerramento', () => {
  const arvore = criarArvore({
    plataforma: 'linux',
    listar: () => [{pid: 91012, ppid: 1, pgid: 91010, estado: 'Ss', nome: 'neto', inicio: 'n'}],
    msConfirmar: 0,
  });
  assert.equal(arvore.vivos([91010], [{pid: 91010, inicio: 'r', pgid: 91010}]), null);
});

test('vivos: PID reciclado da raiz não enumera o grupo do ocupante novo', () => {
  const arvore = criarArvore({
    plataforma: 'linux',
    listar: () => [
      {pid: 91010, ppid: 1, pgid: 91010, estado: 'Ss', nome: 'alheio', inicio: 'nova'},
      {pid: 91011, ppid: 91010, pgid: 91010, estado: 'Ss', nome: 'filho-alheio', inicio: 'filho-novo'},
    ],
    msConfirmar: 0,
  });
  assert.deepEqual(arvore.vivos([91010], [{pid: 91010, inicio: 'antiga', pgid: 91010}]), []);
});

test('encerrar: descendente fora do grupo conhecido não recebe sinal', () => {
  const mortos = [];
  const arvore = criarArvore({
    plataforma: 'linux',
    listar: () => [
      {pid: 91010, ppid: 1, pgid: 91010, estado: 'Ss', nome: 'sessao', inicio: 'r'},
      {pid: 91030, ppid: 1, pgid: 91030, estado: 'Ss', nome: 'fora', inicio: 'x'},
    ],
    matarPid: (pid) => { mortos.push(pid); },
  });
  arvore.encerrar([91010], [{pid: 91010, inicio: 'r', pgid: 91010}, {pid: 91030, inicio: 'x', pgid: 91030}]);
  assert.equal(mortos.includes(91030), false);
  assert.equal(mortos.includes(-91030), false);
});
