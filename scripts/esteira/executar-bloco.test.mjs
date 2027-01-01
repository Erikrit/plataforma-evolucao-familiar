// Matriz E–I da EST-V3 (PLANO-DE-IMPLEMENTACAO.md; ESPECIFICACAO §4–§6): limites persistidos,
// progresso, crash, lock e timeout. Só executor falso; journal e lock em pastas temporárias.
import test from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync, spawn} from 'node:child_process';
import {mkdtempSync, readFileSync, rmSync, writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join, resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {causaDe, simularBloco} from './anti-loop.mjs';
import {criarArvore} from './arvore-processos.mjs';
import {adquirirLock, dirOrquestrador, executarBloco, gravarJournal, lerJournal, lerLock, liberarLock, recuperar, temporariosDoJournal} from './executar-bloco.mjs';

const MODULO = pathToFileURL(resolve('scripts/esteira/executar-bloco.mjs')).href;
const pasta = (t) => { const d = mkdtempSync(join(tmpdir(), 'est-v3-')); t.after(() => rmSync(d, {recursive: true, force: true})); return d; };
const falha = (checagem, motivo, status = 'FAIL') => ({checagem, status, motivo});
const sessao = (ticket, falhas, extra = {}) => ({tipo: 'SESSAO', ticket, papel: 'DEV', ms: 60_000, evidencia: {falhas}, ...extra});
const c = falha('build', 'tsc TS2322 em src/a.ts:10');
const d = (n) => falha('testes', 'caso ' + n);
const justificativa = 'conferido o checkout: sessão não chegou a alterar arquivos';
const vivo = (pid) => { try { process.kill(pid, 0); } catch (e) { return e.code === 'EPERM'; } if (process.platform === 'win32') return true; try { const st = readFileSync(`/proc/${pid}/stat`, 'utf8'); const estado = st.slice(st.lastIndexOf(')') + 2).split(' ')[0]; return !estado.includes('Z'); } catch { return true; } };
const esperar = (ms) => new Promise((r) => setTimeout(r, ms));
const matar = (pid) => { try { process.kill(pid, 'SIGKILL'); } catch { /* já morto */ } };

// Árvore real com confirmação curta; variantes com falha injetada no encerramento ou na consulta.
const arvoreRapida = criarArvore({msConfirmar: 300});
const semMatar = {...arvoreRapida, encerrar: () => {}};
/** Encerramento sem /T: mata só a raiz registrada, e o neto fica órfão. */
const soRaiz = {...arvoreRapida, encerrar: (raizes) => raizes.forEach(matar)};
const semConsulta = {...arvoreRapida, vivos: () => null};
// No Windows o neto sai do job do pai (detached) para sobreviver como órfão; fora dele, fica no grupo do filho.
const NETO = `const n = require('node:child_process').spawn(process.execPath, ['-e', 'setInterval(() => {}, 1000)'], {stdio: 'ignore', windowsHide: true, detached: process.platform === 'win32'});
console.log(n.pid); setInterval(() => {}, 1000);`;

/** Executor falso com roteiro: cada passo é um resultado, ou TRAVA, CRASH, FILHO. Relógio falso avança 1 min por sessão. */
function executorFalso(roteiro, relogio = {t: 0}) {
  const chamadas = [];
  const fn = async (ctx) => {
    chamadas.push(ctx);
    const passo = roteiro[chamadas.length - 1];
    relogio.t += passo?.ms ?? 60_000;
    if (!passo) throw new Error('roteiro esgotado');
    passo.antes?.(ctx);
    // Cooperativo: só termina quando o controlador cancela.
    if (passo.tipo === 'TRAVA') return new Promise((r) => ctx.sinal.addEventListener('abort', () => r({status: 'FAIL', evidencia: {falhas: [d('x')]}}), {once: true}));
    if (passo.tipo === 'CRASH') throw new Error('motor caiu');
    if (passo.tipo === 'NETO') {
      // Filho que abre um neto e fica vivo; o executor registra só o filho (a raiz) e termina no cancelamento.
      const filho = spawn(process.execPath, ['-e', NETO], {stdio: ['ignore', 'pipe', 'ignore'], windowsHide: true, detached: process.platform !== 'win32'});
      fn.filhos.push(filho);
      const neto = await new Promise((r) => filho.stdout.once('data', (b) => r(Number(String(b).trim()))));
      fn.netos.push(neto);
      ctx.registrarFilho(filho.pid);
      return new Promise((r) => ctx.sinal.addEventListener('abort', () => r({status: 'FAIL', evidencia: {falhas: [d('x')]}}), {once: true}));
    }
    if (passo.tipo === 'FILHO') {
      const filho = spawn(process.execPath, ['-e', 'setInterval(() => {}, 1000)'], {stdio: 'ignore', detached: process.platform !== 'win32'});
      ctx.registrarFilho(filho.pid);
      fn.filhos.push(filho);
      return new Promise(() => {}); // ignora o cancelamento
    }
    if (passo.tipo === 'NETO_SUCESSO') {
      const filho = spawn(process.execPath, ['-e', NETO], {stdio: ['ignore', 'pipe', 'ignore'], windowsHide: true, detached: process.platform !== 'win32'});
      fn.filhos.push(filho);
      const neto = await new Promise((r) => filho.stdout.once('data', (b) => r(Number(String(b).trim()))));
      fn.netos.push(neto);
      ctx.registrarFilho(filho.pid);
      return {status: 'SUCESSO', evidencia: {falhas: []}};
    }
    return {status: passo.status, evidencia: {falhas: passo.falhas ?? []}};
  };
  fn.chamadas = chamadas;
  fn.filhos = [];
  fn.netos = [];
  return Object.assign(fn, {agora: () => relogio.t});
}
const rodar = (dir, executor, extra = {}) => executarBloco({dir, tickets: ['01'], executor, agora: executor.agora, msGraca: 100, ...extra});

// ---------------------------------------------------------------- E

test('E — mesma causa: 3 correções no total, somadas entre DEV e Conselho e persistidas após Ctrl+C e retomada', async (t) => {
  const dir = pasta(t);
  const sinal = new AbortController();
  const ex1 = executorFalso([
    {status: 'FAIL', falhas: [c, d(1), d(2), d(3)]},
    {status: 'FAIL', falhas: [c, d(1), d(2)]},
    {tipo: 'TRAVA', antes: () => setImmediate(() => sinal.abort())},
  ]);
  let r = await rodar(dir, ex1, {sinal: sinal.signal});
  assert.equal(r.motivo, 'INTERROMPIDO_EM_SESSAO');
  assert.equal(r.recuperacao, true);
  assert.equal(r.sessoes, 3, 'sessão interrompida conta');
  const execucaoId = lerLock(dir).execucaoId;
  assert.equal((await rodar(dir, executorFalso([]))).motivo, 'LOCK_OCUPADO');
  assert.equal(recuperar(dir, {execucaoId, efeito: 'NAO_EXECUTADO', justificativa}).acao, 'RECUPERADO');
  const ex2 = executorFalso([{status: 'FAIL', falhas: [c, d(1)]}, {status: 'FAIL', falhas: [c]}, {status: 'SUCESSO'}]);
  r = await rodar(dir, ex2);
  assert.equal(r.motivo, 'LIMITE_CAUSA');
  assert.equal(r.causa, causaDe('01', c));
  assert.equal(r.sessoes, 4, '1 identificação + 3 correções, contando a interrompida');
  assert.equal(ex2.chamadas.length, 1);
  assert.equal(lerJournal(dir).journal.estado.causas[causaDe('01', c)], 3);
  assert.equal(lerLock(dir), null, 'parada limpa libera o próprio lock');

  // Conselho consome o mesmo orçamento da causa; CT rebatizado não renova o teto de CT; sessões do ticket incluem Conselho.
  const conselho = (ticket) => ({tipo: 'SESSAO', ticket, papel: 'CONSELHO', ms: 60_000});
  r = simularBloco([sessao('03', [c, d(1), d(2), d(3)]), conselho('03'), sessao('03', [c, d(1), d(2)]), conselho('03'), sessao('03', [c])]);
  assert.equal(r.motivo, 'LIMITE_CAUSA');
  assert.equal(r.sessoes, 4);
  const doc = '# 03\n\n## Critérios\n\n- 03-C1 — três estrelas\n';
  const ct = (n) => ({tipo: 'CT_PROPOSTA', ticket: '03', origem: {ticket: '03', tipo: 'DUVIDA'}, ticketAntes: doc, ticketDepois: doc, rotulo: 'causa ' + n});
  r = simularBloco([sessao('03', [c]), ct(1), ct(2), ct(3)]);
  assert.equal(r.motivo, 'LIMITE_CT');
  assert.equal(r.ct['03'], 2);
  const novas = (s) => Array.from({length: 6 - s}, (_, j) => d(`${s}-${j}`));
  r = simularBloco([sessao('04', novas(0)), conselho('04'), sessao('04', novas(2)), conselho('04'), sessao('04', novas(4)), conselho('04'), sessao('04', novas(5))]);
  assert.equal(r.motivo, 'LIMITE_TICKET');
  assert.equal(r.sessoes, 6);
});

// ---------------------------------------------------------------- F

test('F — mesmo resultado, A→B→A ou só título/log mudando: parada imediata, sem nova tentativa', async (t) => {
  const A = falha('testes', 'assert em trilha.test.ts:12'), B = falha('lint', 'no-unused-vars em trilha.ts');
  assert.equal(simularBloco([sessao('03', [A]), sessao('03', [A])]).motivo, 'SEM_PROGRESSO');
  const aba = simularBloco([sessao('03', [A, B]), sessao('03', [A]), sessao('03', [A, B])]);
  assert.equal(aba.motivo, 'SEM_PROGRESSO');
  assert.equal(aba.sessoes, 3);
  const comHora = (h) => falha('testes', `assert em trilha.test.ts:12 às 2026-12-14T${h}Z pid 4812345`);
  const log = simularBloco([sessao('03', [comHora('10:00:00')], {rotulo: 'tipagem', resumo: 'corrigi'}), sessao('03', [comHora('10:30:00')], {rotulo: 'novo título', resumo: 'atualizei o log'})]);
  assert.equal(log.motivo, 'SEM_PROGRESSO');

  const dir = pasta(t);
  const ex = executorFalso([{status: 'FAIL', falhas: [A]}, {status: 'FAIL', falhas: [A]}, {status: 'SUCESSO'}]);
  const r = await rodar(dir, ex);
  assert.equal(r.motivo, 'SEM_PROGRESSO');
  assert.equal(ex.chamadas.length, 2);
  const de_novo = executorFalso([{status: 'SUCESSO'}]);
  const r2 = await rodar(dir, de_novo);
  assert.equal(r2.motivo, 'BLOCO_ENCERRADO');
  assert.equal(r2.anterior.motivo, 'SEM_PROGRESSO');
  assert.equal(de_novo.chamadas.length, 0, 'restart não renova tentativa');
});

// ---------------------------------------------------------------- G

test('G — crash antes de invocar: contador conservado, lock não é liberado sozinho, retomada só após reconciliação', async (t) => {
  const dir = pasta(t);
  const ex = executorFalso([{status: 'SUCESSO'}]);
  await assert.rejects(rodar(dir, ex, {aoMarcar: (m) => { if (m === 'ANTES_DE_INVOCAR') throw new Error('CRASH_SIMULADO'); }}), /CRASH_SIMULADO/);
  assert.equal(ex.chamadas.length, 0);
  const j = lerJournal(dir).journal;
  assert.equal(j.estado.sessoes, 1, 'contabilizado antes de invocar');
  assert.equal(j.ultimaAcao.status, 'INICIADA');
  const dono = lerLock(dir);
  assert.ok(dono, 'lock do processo morto permanece');
  assert.equal((await rodar(dir, executorFalso([{status: 'SUCESSO'}]))).motivo, 'LOCK_OCUPADO');
  assert.equal(recuperar(dir, {execucaoId: 'outra', efeito: 'NAO_EXECUTADO', justificativa}).motivo, 'LOCK_DE_OUTRA_EXECUCAO');
  assert.equal(recuperar(dir, {execucaoId: dono.execucaoId, efeito: 'NAO_EXECUTADO', justificativa: 'ok'}).motivo, 'JUSTIFICATIVA_AUSENTE');
  assert.deepEqual(lerLock(dir), dono);
  assert.equal(recuperar(dir, {execucaoId: dono.execucaoId, efeito: 'NAO_EXECUTADO', justificativa}).acao, 'RECUPERADO');
  const ex2 = executorFalso([{status: 'SUCESSO'}]);
  const r = await rodar(dir, ex2);
  assert.equal(r.acao, 'FIM_BLOCO');
  assert.equal(r.sessoes, 2, 'a sessão do crash continua contada');
  assert.equal(lerJournal(dir).journal.recuperacoes.length, 1);
  assert.deepEqual(temporariosDoJournal(dir), [], 'nenhum temporário do journal sobra');
});

test('G — crash real do processo depois de invocar: sem remoção cega do lock, reconciliação sem repetir a ação', async (t) => {
  const dir = pasta(t);
  const script = join(dir, 'filho.mjs');
  writeFileSync(script, `import {executarBloco} from ${JSON.stringify(MODULO)};\nawait executarBloco({dir: process.argv[2], tickets: ['01', '02'], executor: async () => { process.exit(9); }});\n`);
  const saida = (() => { try { execFileSync(process.execPath, [script, dir], {stdio: 'pipe', timeout: 20_000}); return 0; } catch (e) { return e.status; } })();
  assert.equal(saida, 9);
  const dono = lerLock(dir);
  assert.ok(dono && !vivo(dono.pid), 'lock de PID morto');
  assert.equal(lerJournal(dir).journal.ultimaAcao.status, 'INICIADA');
  const ex = executorFalso([{status: 'SUCESSO'}]);
  const ocupado = await executarBloco({dir, tickets: ['01', '02'], executor: ex, agora: ex.agora});
  assert.equal(ocupado.motivo, 'LOCK_OCUPADO');
  assert.deepEqual(lerLock(dir), dono, 'lock intacto');
  // O humano confere o checkout e declara que a sessão 01 chegou a concluir: registra, não repete.
  assert.equal(recuperar(dir, {execucaoId: dono.execucaoId, efeito: 'EXECUTADO', evidencia: {falhas: []}, justificativa: 'conferido: sessão 01 concluiu antes do crash'}).acao, 'RECUPERADO');
  const r = await executarBloco({dir, tickets: ['01', '02'], executor: ex, agora: ex.agora});
  assert.equal(r.acao, 'FIM_BLOCO');
  assert.deepEqual(ex.chamadas.map((x) => x.ticket), ['02'], 'ticket 01 não reinvocado');
  assert.equal(r.sessoes, 2);
});

test('G — journal sem lock com ação em aberto exige recuperação; journal adulterado para', async (t) => {
  const dir = pasta(t);
  await assert.rejects(rodar(dir, executorFalso([]), {aoMarcar: (m) => { if (m === 'DEPOIS_DE_INVOCAR') throw new Error('CRASH_SIMULADO'); }}));
  const {execucaoId} = lerLock(dir);
  assert.equal(liberarLock(dir, {execucaoId}).acao, 'SEGUIR'); // humano liberou só o lock
  const ex = executorFalso([{status: 'SUCESSO'}]);
  const r = await rodar(dir, ex);
  assert.equal(r.motivo, 'RECUPERACAO_OBRIGATORIA');
  assert.equal(ex.chamadas.length, 0);
  assert.equal(lerLock(dir), null);
  const bruto = JSON.parse(readFileSync(join(dir, 'journal.json'), 'utf8'));
  bruto.estado.sessoes = 0;
  writeFileSync(join(dir, 'journal.json'), JSON.stringify(bruto));
  assert.equal((await rodar(dir, ex)).motivo, 'JOURNAL_CORROMPIDO');
  assert.equal(ex.chamadas.length, 0);
});

// ---------------------------------------------------------------- H

test('H — dois processos disputando o lock: um só escritor', async (t) => {
  const dir = pasta(t);
  const codigo = `import {adquirirLock} from ${JSON.stringify(MODULO)};\nconsole.log(JSON.stringify(adquirirLock(process.argv[1], {execucaoId: process.argv[2]})));`;
  const disputar = (id) => new Promise((ok, erro) => {
    const p = spawn(process.execPath, ['--input-type=module', '-e', codigo, dir, id], {stdio: ['ignore', 'pipe', 'inherit']});
    let out = '';
    p.stdout.on('data', (b) => { out += b; });
    p.on('error', erro);
    p.on('close', () => ok(JSON.parse(out)));
  });
  const resultados = await Promise.all([disputar('p1'), disputar('p2')]);
  assert.equal(resultados.filter((r) => r.acao === 'SEGUIR').length, 1, JSON.stringify(resultados));
  assert.equal(resultados.filter((r) => r.motivo === 'LOCK_OCUPADO').length, 1);
});

test('H — dois worktrees do mesmo repositório usam o mesmo lock', async (t) => {
  const raiz = pasta(t);
  const repo = join(raiz, 'repo'), wt = join(raiz, 'wt');
  const git = (cwd, ...a) => execFileSync('git', a, {cwd, stdio: 'pipe', windowsHide: true});
  execFileSync('git', ['init', '-q', repo], {stdio: 'pipe'});
  writeFileSync(join(repo, 'a.txt'), 'a');
  git(repo, 'add', 'a.txt');
  git(repo, '-c', 'user.name=teste', '-c', 'user.email=teste@exemplo.invalid', '-c', 'commit.gpgsign=false', 'commit', '-q', '--no-verify', '-m', 'base');
  git(repo, 'worktree', 'add', '-q', wt);
  const d1 = dirOrquestrador(repo), d2 = dirOrquestrador(wt);
  assert.equal(d1, d2);
  assert.match(d1.replace(/\\/g, '/'), /\/repo\/\.esteira-local\/orquestrador$/);
  assert.equal(adquirirLock(d1, {execucaoId: 'principal'}).acao, 'SEGUIR');
  const r = await executarBloco({dir: d2, tickets: ['01'], executor: executorFalso([{status: 'SUCESSO'}])});
  assert.equal(r.motivo, 'LOCK_OCUPADO');
  assert.equal(r.dono.execucaoId, 'principal');
});

test('H — lock antigo com PID morto ou reutilizado não é removido às cegas', async (t) => {
  const dir = pasta(t);
  for (const pid of [2 ** 22 + 12345, process.pid]) {
    const lock = JSON.stringify({execucaoId: 'antiga', pid, host: 'x', inicio: '2026-12-01T00:00:00.000Z'});
    writeFileSync(join(dir, 'lock'), lock);
    const ex = executorFalso([{status: 'SUCESSO'}]);
    assert.equal((await rodar(dir, ex)).motivo, 'LOCK_OCUPADO', 'pid ' + pid);
    assert.equal(adquirirLock(dir, {execucaoId: 'nova'}).motivo, 'LOCK_OCUPADO');
    assert.equal(liberarLock(dir, {execucaoId: 'nova'}).motivo, 'LOCK_DE_OUTRA_EXECUCAO');
    assert.equal(readFileSync(join(dir, 'lock'), 'utf8'), lock);
    assert.equal(ex.chamadas.length, 0);
    rmSync(join(dir, 'lock'));
  }
});

// ---------------------------------------------------------------- I

test('I — timeout: cancela, preserva WIP, mantém lock e journal em recuperação obrigatória', async (t) => {
  const dir = pasta(t);
  writeFileSync(join(dir, 'wip.txt'), 'trabalho em andamento');
  const ex = executorFalso([{tipo: 'TRAVA'}]);
  const r = await rodar(dir, ex, {limites: {msSessaoPorPapel: {DEV: 50}}});
  assert.equal(r.motivo, 'TIMEOUT');
  assert.equal(r.recuperacao, true);
  assert.ok(ex.chamadas[0].sinal.aborted, 'cancelamento cooperativo enviado');
  assert.ok(lerLock(dir), 'lock mantido');
  assert.equal(lerJournal(dir).journal.ultimaAcao.status, 'DESCONHECIDA');
  assert.equal(readFileSync(join(dir, 'wip.txt'), 'utf8'), 'trabalho em andamento');
  assert.equal((await rodar(dir, executorFalso([]), {limites: {msSessaoPorPapel: {DEV: 50}}})).motivo, 'LOCK_OCUPADO');
});

test('I — Ctrl+C entre sessões para retomável; config congelada impede retomar com outros tetos', async (t) => {
  const dir = pasta(t);
  const sinal = new AbortController();
  const ex = executorFalso([{status: 'FAIL', falhas: [d(1), d(2)], antes: () => {}}, {status: 'SUCESSO'}]);
  // Interrompe exatamente entre a primeira e a segunda sessão.
  const r = await rodar(dir, ex, {sinal: sinal.signal, limites: {sessoesBloco: 8}, aoMarcar: (m) => { if (m === 'DEPOIS_DE_INVOCAR') sinal.abort(); }});
  assert.equal(r.motivo, 'INTERROMPIDO');
  assert.equal(r.retomavel, true);
  assert.equal(lerLock(dir), null);
  assert.equal(ex.chamadas.length, 1);
  assert.equal((await rodar(dir, ex, {limites: {sessoesBloco: 16}})).motivo, 'CONFIG_DIVERGENTE');
  const fim = await rodar(dir, ex, {limites: {sessoesBloco: 8}});
  assert.equal(fim.acao, 'FIM_BLOCO');
  assert.equal(fim.sessoes, 2);
});

test('I — processo filho sobrevivente ao encerramento: parada com PID registrado; recuperação reconsulta a árvore', async (t) => {
  const dir = pasta(t);
  const ex = executorFalso([{tipo: 'FILHO'}]);
  t.after(() => ex.filhos.forEach((f) => f.kill()));
  const r = await rodar(dir, ex, {limites: {msSessaoPorPapel: {DEV: 100}}, arvore: semMatar});
  assert.equal(r.motivo, 'FILHO_SOBREVIVENTE');
  const pid = ex.filhos[0].pid;
  assert.deepEqual(r.pids, [pid]);
  assert.ok(vivo(pid), 'encerramento falhou: o órfão segue vivo e é relatado');
  assert.ok(lerLock(dir));
  const execucaoId = lerLock(dir).execucaoId;
  assert.equal(recuperar(dir, {execucaoId, efeito: 'NAO_EXECUTADO', justificativa, arvore: semMatar}).motivo, 'FILHO_SOBREVIVENTE');
  assert.equal(recuperar(dir, {execucaoId, efeito: 'NAO_EXECUTADO', justificativa, arvore: semConsulta}).motivo, 'ARVORE_NAO_CONFIRMADA');
  ex.filhos[0].kill();
  for (let i = 0; i < 50 && vivo(pid); i++) await esperar(50);
  assert.equal(recuperar(dir, {execucaoId, efeito: 'NAO_EXECUTADO', justificativa, arvore: arvoreRapida}).acao, 'RECUPERADO');
});

test('I — timeout encerra a árvore real da sessão (taskkill /T /F no Windows, grupo nos demais)', async (t) => {
  const dir = pasta(t);
  const ex = executorFalso([{tipo: 'FILHO'}]);
  t.after(() => ex.filhos.forEach((f) => f.kill()));
  const r = await rodar(dir, ex, {limites: {msSessaoPorPapel: {DEV: 100}}, arvore: arvoreRapida});
  const pid = ex.filhos[0].pid;
  for (let i = 0; i < 50 && vivo(pid); i++) await esperar(50);
  assert.ok(!vivo(pid), 'filho encerrado pelo controlador');
  // O executor ignorou o cancelamento (não terminou): parada para o humano, sem retomada.
  assert.equal(r.motivo, 'TIMEOUT');
  assert.equal(r.recuperacao, true);
  assert.deepEqual(lerJournal(dir).journal.sessoes[0].processos, {conhecidos: [pid], vivos: []});
});

test('I — cota do motor, falha do executor, ambiente não confirmado e limite global param sem nova tentativa', async (t) => {
  let ex = executorFalso([{status: 'COTA'}, {status: 'SUCESSO'}]);
  let r = await rodar(pasta(t), ex);
  assert.equal(r.motivo, 'COTA');
  assert.equal(ex.chamadas.length, 1);

  ex = executorFalso([{tipo: 'CRASH'}]);
  r = await rodar(pasta(t), ex);
  assert.equal(r.motivo, 'FALHA_EXECUTOR');
  assert.equal(r.recuperacao, true);

  const api = falha('authz', 'api-local: sem resposta em localhost', 'BLOCKED');
  ex = executorFalso([{status: 'BLOCKED', falhas: [api]}, {status: 'SUCESSO'}]);
  r = await rodar(pasta(t), ex);
  assert.equal(r.motivo, 'BLOQUEIO_NAO_CLASSIFICADO');
  ex = executorFalso([{status: 'BLOCKED', falhas: [api]}, {status: 'SUCESSO'}, {status: 'SUCESSO'}]);
  r = await rodar(pasta(t), ex, {confirmarAmbiente: () => true});
  assert.equal(r.acao, 'FIM_BLOCO');
  assert.deepEqual(ex.chamadas.map((x) => x.papel), ['DEV', 'DIAGNOSTICO', 'DEV']);

  ex = executorFalso([{status: 'FAIL', falhas: [d(1), d(2), d(3)]}, {status: 'FAIL', falhas: [d(1), d(2)]}, {status: 'FAIL', falhas: [d(1)]}]);
  r = await executarBloco({dir: pasta(t), tickets: ['01', '02'], executor: ex, agora: ex.agora, limites: {sessoesBloco: 2}});
  assert.equal(r.motivo, 'LIMITE_BLOCO');
  assert.equal(ex.chamadas.length, 2);

  ex = executorFalso([{status: 'OK'}]);
  r = await rodar(pasta(t), ex);
  assert.equal(r.motivo, 'RESULTADO_INVALIDO');
});

test('journal: escrita atômica sobre arquivo existente e integridade conferida', (t) => {
  const dir = pasta(t);
  gravarJournal(dir, {versao: 1, n: 1});
  gravarJournal(dir, {versao: 1, n: 2});
  assert.deepEqual(lerJournal(dir), {ok: true, journal: {versao: 1, n: 2}});
  assert.deepEqual(temporariosDoJournal(dir), []);
  writeFileSync(join(dir, 'journal.json'), '{"versao":1,"n":3,"integridade":"sha256:00"}');
  assert.deepEqual(lerJournal(dir), {ok: false});
});

// ---------------------------------------------------------------- ajustes pós-piloto (15/12)

const prazoCurto = {limites: {msSessaoPorPapel: {DEV: 50}}};
const dentroDoEscopo = () => true;

test('tempo real no estouro — reproduz o "ms": 0 do piloto de 15/12: TIMEOUT soma o decorrido ao bloco', async (t) => {
  const dir = pasta(t);
  // Relógio real: a sessão trava até o controlador cancelar no prazo do DEV.
  const r = await rodar(dir, executorFalso([{tipo: 'TRAVA'}]), {...prazoCurto, agora: Date.now});
  assert.equal(r.motivo, 'TIMEOUT');
  assert.ok(r.ms >= 50, `ms do bloco = ${r.ms}; no piloto era 0`);
  const j = lerJournal(dir).journal;
  assert.equal(j.estado.ms, r.ms);
  assert.equal(j.ultimaAcao.ms, r.ms);
  assert.deepEqual([j.sessoes[0].fim, j.sessoes[0].ms], ['TIMEOUT', r.ms]);
  // Recuperação humana não soma o tempo de novo.
  const execucaoId = lerLock(dir).execucaoId;
  assert.equal(recuperar(dir, {execucaoId, efeito: 'EXECUTADO', evidencia: {falhas: [d(1)]}, justificativa}).acao, 'RECUPERADO');
  assert.equal(lerJournal(dir).journal.estado.ms, r.ms);
});

test('tempo real no estouro — Ctrl+C e relógio parado registram o decorrido, nunca 0', async (t) => {
  let dir = pasta(t);
  const sinal = new AbortController();
  let r = await rodar(dir, executorFalso([{tipo: 'TRAVA', antes: () => setTimeout(() => sinal.abort(), 30)}]), {sinal: sinal.signal, agora: Date.now});
  assert.equal(r.motivo, 'INTERROMPIDO_EM_SESSAO');
  assert.ok(r.ms >= 30, `ms = ${r.ms}`);
  dir = pasta(t);
  const parado = executorFalso([{tipo: 'TRAVA', ms: 0}]);
  r = await rodar(dir, parado, prazoCurto);
  assert.equal(r.motivo, 'TIMEOUT');
  assert.equal(r.ms, 1, 'sessão existiu: mínimo de 1 ms');
});

test('retomada automática única — TIMEOUT com condições atendidas abre uma sessão DEV --retomar e conclui', async (t) => {
  const dir = pasta(t);
  // Relógio falso: 30 ms na sessão que estoura, 10 ms na retomada (dentro do prazo de 50 ms).
  const ex = executorFalso([{tipo: 'TRAVA', ms: 30}, {status: 'SUCESSO', ms: 10}]);
  const escopos = [];
  const r = await rodar(dir, ex, {...prazoCurto, escopoRetomada: (x) => { escopos.push(x); return true; }});
  assert.equal(r.acao, 'FIM_BLOCO');
  assert.deepEqual(ex.chamadas.map((c) => [c.papel, c.instrucao?.tipo]), [['DEV', 'IMPLEMENTAR'], ['DEV', 'RETOMAR']]);
  assert.deepEqual(escopos, [{ticket: '01'}]);
  assert.equal(r.sessoes, 2, 'a retomada conta sessão');
  assert.equal(r.ms, 40, 'e tempo: as duas sessões no orçamento');
  const j = lerJournal(dir).journal;
  assert.equal(j.retomadas.length, 1);
  assert.equal(j.sessoes[0].fim, 'TIMEOUT');
  assert.equal(lerLock(dir), null);
});

test('retomada automática única — segundo TIMEOUT do mesmo ticket para para o humano', async (t) => {
  const dir = pasta(t);
  const ex = executorFalso([{tipo: 'TRAVA'}, {tipo: 'TRAVA'}, {status: 'SUCESSO'}]);
  const r = await rodar(dir, ex, {...prazoCurto, escopoRetomada: dentroDoEscopo});
  assert.equal(r.motivo, 'TIMEOUT');
  assert.equal(r.recuperacao, true);
  assert.equal(ex.chamadas.length, 2, 'no máximo 1 retomada por ticket');
  assert.equal(lerJournal(dir).journal.ultimaAcao.status, 'DESCONHECIDA');
  assert.ok(lerLock(dir), 'lock mantido para a recuperação humana');
});

test('retomada automática única — alteração fora do escopo, escopo ilegível ou ausente para', async (t) => {
  for (const escopoRetomada of [() => false, () => { throw new Error('git falhou'); }, undefined, () => 'sim']) {
    const dir = pasta(t);
    const ex = executorFalso([{tipo: 'TRAVA'}, {status: 'SUCESSO'}]);
    const r = await rodar(dir, ex, {...prazoCurto, escopoRetomada});
    assert.equal(r.motivo, 'TIMEOUT');
    assert.equal(ex.chamadas.length, 1);
  }
});

test('retomada automática única — publicação do ticket já iniciada no journal para', async (t) => {
  const dir = pasta(t);
  const sinal = new AbortController();
  // Bloco parado retomável antes da primeira sessão; o journal passa a registrar publicação do ticket.
  sinal.abort();
  assert.equal((await rodar(dir, executorFalso([]), {...prazoCurto, sinal: sinal.signal})).motivo, 'INTERROMPIDO');
  const j = lerJournal(dir).journal;
  j.publicacoes = [{ticket: '01', commit: 'a'.repeat(40), estado: 'PENDING_HUMAN', em: j.atualizadoEm}];
  gravarJournal(dir, j);
  const ex = executorFalso([{tipo: 'TRAVA'}, {status: 'SUCESSO'}]);
  const r = await rodar(dir, ex, {...prazoCurto, escopoRetomada: dentroDoEscopo});
  assert.equal(r.motivo, 'TIMEOUT');
  assert.equal(ex.chamadas.length, 1);
});

test('retomada automática única — crash, Ctrl+C, filho sobrevivente ou orçamento esgotado param', async (t) => {
  let ex = executorFalso([{tipo: 'CRASH'}, {status: 'SUCESSO'}]);
  let r = await rodar(pasta(t), ex, {...prazoCurto, escopoRetomada: dentroDoEscopo});
  assert.equal(r.motivo, 'FALHA_EXECUTOR');
  assert.equal(ex.chamadas.length, 1);

  const sinal = new AbortController();
  ex = executorFalso([{tipo: 'TRAVA', antes: () => setImmediate(() => sinal.abort())}, {status: 'SUCESSO'}]);
  r = await rodar(pasta(t), ex, {sinal: sinal.signal, escopoRetomada: dentroDoEscopo});
  assert.equal(r.motivo, 'INTERROMPIDO_EM_SESSAO');
  assert.equal(ex.chamadas.length, 1);

  const comFilho = ex = executorFalso([{tipo: 'FILHO'}, {status: 'SUCESSO'}]);
  t.after(() => comFilho.filhos.forEach((f) => f.kill()));
  r = await rodar(pasta(t), ex, {...prazoCurto, escopoRetomada: dentroDoEscopo, arvore: semMatar});
  assert.equal(r.motivo, 'FILHO_SOBREVIVENTE');
  assert.equal(ex.chamadas.length, 1);

  ex = executorFalso([{tipo: 'TRAVA'}, {status: 'SUCESSO'}]);
  r = await rodar(pasta(t), ex, {limites: {msSessaoPorPapel: {DEV: 50}, sessoesBloco: 1}, escopoRetomada: dentroDoEscopo});
  assert.equal(r.motivo, 'TIMEOUT');
  assert.equal(ex.chamadas.length, 1, 'sem orçamento para outra sessão');
});

test('retomada automática única — retomada de dúvida delegada volta à instrução anterior depois do resultado', async (t) => {
  const dir = pasta(t);
  const sinal = new AbortController();
  sinal.abort();
  assert.equal((await rodar(dir, executorFalso([]), {...prazoCurto, sinal: sinal.signal})).motivo, 'INTERROMPIDO');
  const j = lerJournal(dir).journal;
  j.instrucao = {tipo: 'DECIDIR_DUVIDA', temaId: 'nome do arquivo'};
  gravarJournal(dir, j);
  const ex = executorFalso([{tipo: 'TRAVA', ms: 30}, {status: 'FAIL', falhas: [d(1)], ms: 10}, {status: 'SUCESSO', ms: 10}]);
  const r = await rodar(dir, ex, {...prazoCurto, escopoRetomada: dentroDoEscopo});
  assert.equal(r.acao, 'FIM_BLOCO');
  assert.deepEqual(ex.chamadas.map((c) => c.instrucao), [
    {tipo: 'DECIDIR_DUVIDA', temaId: 'nome do arquivo'},
    {tipo: 'RETOMAR', anterior: {tipo: 'DECIDIR_DUVIDA', temaId: 'nome do arquivo'}},
    {tipo: 'DECIDIR_DUVIDA', temaId: 'nome do arquivo'},
  ]);
});

// ---------------------------------------------------------------- árvore de processos (ajuste EST-V3)

const prazoComSpawn = {limites: {msSessaoPorPapel: {DEV: 3_000}}};

test('árvore — executor falso deixa um neto vivo depois do encerramento: parada para o humano, sem retomada', async (t) => {
  const dir = pasta(t);
  const ex = executorFalso([{tipo: 'NETO', ms: 10}, {status: 'SUCESSO', ms: 10}]);
  t.after(() => { ex.netos.forEach(matar); ex.filhos.forEach((f) => f.kill()); });
  const r = await rodar(dir, ex, {...prazoComSpawn, escopoRetomada: dentroDoEscopo, arvore: soRaiz});
  const [neto] = ex.netos;
  assert.ok(vivo(neto), 'neto órfão segue vivo');
  assert.equal(r.motivo, 'FILHO_SOBREVIVENTE');
  assert.ok(r.pids.includes(neto), `neto ${neto} relatado em ${r.pids}`);
  assert.equal(ex.chamadas.length, 1, 'sem retomada');
  assert.equal(r.recuperacao, true);
  const execucaoId = lerLock(dir).execucaoId;
  // A recuperação humana reconsulta a árvore pelo PID raiz e pelos registrados: o neto barra.
  assert.equal(recuperar(dir, {execucaoId, efeito: 'NAO_EXECUTADO', justificativa, arvore: arvoreRapida}).motivo, 'FILHO_SOBREVIVENTE');
  matar(neto);
  for (let i = 0; i < 50 && vivo(neto); i++) await esperar(50);
  assert.equal(recuperar(dir, {execucaoId, efeito: 'NAO_EXECUTADO', justificativa, arvore: arvoreRapida}).acao, 'RECUPERADO');
});

test('árvore — árvore encerrada (filho e neto) e confirmada: retomada única', async (t) => {
  const dir = pasta(t);
  const ex = executorFalso([{tipo: 'NETO', ms: 10}, {status: 'SUCESSO', ms: 10}]);
  t.after(() => { ex.netos.forEach(matar); ex.filhos.forEach((f) => f.kill()); });
  const r = await rodar(dir, ex, {...prazoComSpawn, escopoRetomada: dentroDoEscopo, arvore: arvoreRapida});
  const [neto] = ex.netos;
  assert.ok(!vivo(ex.filhos[0].pid) && !vivo(neto), 'filho e neto encerrados');
  assert.equal(r.acao, 'FIM_BLOCO');
  assert.deepEqual(ex.chamadas.map((c) => c.instrucao?.tipo), ['IMPLEMENTAR', 'RETOMAR']);
  const j = lerJournal(dir).journal;
  assert.equal(j.sessoes[0].fim, 'TIMEOUT');
  assert.ok(j.sessoes[0].processos.conhecidos.includes(neto), 'neto fotografado antes do encerramento');
  assert.deepEqual(j.sessoes[0].processos.vivos, []);
});

test('árvore — consulta de processos indisponível: nada confirmado, parada sem retomada', async (t) => {
  const dir = pasta(t);
  const ex = executorFalso([{tipo: 'NETO', ms: 10}, {status: 'SUCESSO', ms: 10}]);
  t.after(() => { ex.netos.forEach(matar); ex.filhos.forEach((f) => f.kill()); });
  const r = await rodar(dir, ex, {...prazoComSpawn, escopoRetomada: dentroDoEscopo, arvore: semConsulta});
  assert.equal(r.motivo, 'ARVORE_NAO_CONFIRMADA');
  assert.equal(r.recuperacao, true);
  assert.equal(ex.chamadas.length, 1);
});

test('árvore — sessão com resultado e neto ainda vivo não conclui', async (t) => {
  const dir = pasta(t);
  const ex = executorFalso([{tipo: 'NETO_SUCESSO'}]);
  t.after(() => { ex.netos.forEach(matar); ex.filhos.forEach((f) => f.kill()); });
  const r = await rodar(dir, ex, {arvore: arvoreRapida});
  assert.equal(r.motivo, 'FILHO_SOBREVIVENTE');
  assert.equal(r.recuperacao, true);
});

test('árvore — Ctrl+C durante a sessão também encerra a árvore', async (t) => {
  const dir = pasta(t);
  const sinal = new AbortController();
  const ex = executorFalso([{tipo: 'NETO', ms: 10}]);
  t.after(() => { ex.netos.forEach(matar); ex.filhos.forEach((f) => f.kill()); });
  const r = await rodar(dir, ex, {...prazoComSpawn, sinal: sinal.signal, arvore: arvoreRapida, aoMarcar: (m) => { if (m === 'ANTES_DE_INVOCAR') setTimeout(() => sinal.abort(), 800); }});
  assert.equal(r.motivo, 'INTERROMPIDO_EM_SESSAO');
  assert.ok(!vivo(ex.filhos[0].pid) && !vivo(ex.netos[0]), 'filho e neto encerrados');
});
