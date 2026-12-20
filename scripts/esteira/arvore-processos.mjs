// Árvore de processos de uma sessão da EST-V3: fotografa, encerra e confirma. No Windows, o
// encerramento é `taskkill /PID <pid> /T /F`; nos demais sistemas, SIGKILL no grupo de processos
// (a sessão é aberta com `detached`, líder do próprio grupo) e também SIGKILL nos PIDs conhecidos.
// Zumbi (estado Z) não é executor vivo. A confirmação consulta a tabela de processos do sistema
// pelo PID raiz (descendentes, também órfãos de raiz já morta) e pelos PIDs registrados. Consulta
// que falha não confirma nada: devolve null, e quem chama para para o humano.
import {execFileSync} from 'node:child_process';
import {readFileSync} from 'node:fs';

const espera = (ms) => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
const PS_WIN = "Get-CimInstance Win32_Process | ForEach-Object { '{0} {1} {2}' -f $_.ProcessId,$_.ParentProcessId,$_.Name }";

export function ehZumbi(proc) {
  return typeof proc?.estado === 'string' && proc.estado.includes('Z');
}

/** Lê o estado Linux em /proc; falha de leitura não inventa zumbi. */
export function estadoProc(pid, ler = readFileSync) {
  try {
    const st = String(ler(`/proc/${pid}/stat`, 'utf8'));
    const fecha = st.lastIndexOf(')');
    if (fecha < 0) return null;
    return st.slice(fecha + 2).split(' ')[0] ?? null;
  } catch { return null; }
}

export function processoExecutavel(pid, {plataforma = process.platform, ler = readFileSync} = {}) {
  try { process.kill(pid, 0); } catch (e) { return e.code === 'EPERM'; }
  if (plataforma === 'win32') return true;
  const estado = estadoProc(pid, ler);
  if (estado == null) return true;
  return !estado.includes('Z');
}

/** Tabela [{pid, ppid, pgid?, estado?, nome}] dos processos do sistema; null se a consulta falhar. */
export function listarProcessos({plataforma = process.platform, executar = execFileSync} = {}) {
  try {
    const win = plataforma === 'win32';
    const saida = win
      ? executar('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', PS_WIN], {encoding: 'utf8', timeout: 30_000, windowsHide: true, maxBuffer: 16 * 1024 * 1024})
      : executar('ps', ['-A', '-o', 'pid=', '-o', 'ppid=', '-o', 'pgid=', '-o', 'stat=', '-o', 'comm='], {encoding: 'utf8', timeout: 30_000, maxBuffer: 16 * 1024 * 1024});
    const tabela = [];
    for (const linha of String(saida).split(/\r?\n/)) {
      const m = win ? /^\s*(\d+)\s+(\d+)\s*(.*)$/.exec(linha) : /^\s*(\d+)\s+(\d+)\s+(\d+)\s+(\S+)\s*(.*)$/.exec(linha);
      if (!m) continue;
      tabela.push(win
        ? {pid: +m[1], ppid: +m[2], nome: m[3].trim()}
        : {pid: +m[1], ppid: +m[2], pgid: +m[3], estado: m[4], nome: m[5].trim()});
    }
    return tabela.length ? tabela : null;
  } catch { return null; }
}

/**
 * PIDs da árvore das raízes na tabela: as próprias raízes vivas, os descendentes pela cadeia de
 * pais (no Windows o pai morto continua no ParentProcessId do órfão) e, fora do Windows, o grupo.
 */
export function descendentes(tabela, raizes) {
  const alvo = new Set(raizes);
  const filhos = new Map();
  for (const p of tabela) { if (!filhos.has(p.ppid)) filhos.set(p.ppid, []); filhos.get(p.ppid).push(p.pid); }
  const achados = new Set(tabela.filter((p) => alvo.has(p.pid) || (p.pgid !== undefined && alvo.has(p.pgid))).map((p) => p.pid));
  const fila = [...raizes, ...achados];
  while (fila.length) {
    for (const f of filhos.get(fila.shift()) ?? []) if (!achados.has(f) && f !== process.pid) { achados.add(f); fila.push(f); }
  }
  achados.delete(process.pid);
  return [...achados].sort((a, b) => a - b);
}

function aindaDaArvore(tabela, pid, raizes, fotografia) {
  if (pid === process.pid) return false;
  const atual = tabela.find((p) => p.pid === pid);
  if (!atual) return false;
  if (raizes.includes(pid) || fotografia.includes(pid)) return true;
  if (atual.pgid !== undefined && raizes.includes(atual.pgid)) return true;
  return descendentes(tabela, raizes).includes(pid);
}

/**
 * Implementação real, injetável nos testes. `fotografar` antes de encerrar (descendentes ainda
 * ligados à raiz); `encerrar` mata a árvore de cada raiz e, por PID, o que a fotografia achou;
 * `vivos` devolve os PIDs ainda executáveis da árvore (raízes, registrados, fotografia e
 * descendentes atuais das raízes), ou null se a consulta falhar. Zumbi não entra em `vivos`.
 */
export function criarArvore({plataforma = process.platform, executar = execFileSync, listar = () => listarProcessos({plataforma, executar}), msConfirmar = 5_000, matarPid = (pid, sinal) => process.kill(pid, sinal)} = {}) {
  const matar = (pid, arvore) => {
    try {
      if (plataforma === 'win32') executar('taskkill', ['/PID', String(pid), ...(arvore ? ['/T'] : []), '/F'], {stdio: 'ignore', timeout: 30_000, windowsHide: true});
      else {
        if (arvore) { try { matarPid(-pid, 'SIGKILL'); } catch { /* grupo ausente: o PID ainda pode viver */ } }
        matarPid(pid, 'SIGKILL');
      }
    } catch { /* já morto ou sem grupo: a confirmação decide */ }
  };
  const consultar = (raizes, conhecidos) => {
    const tabela = listar();
    if (!tabela) return null;
    const executaveis = tabela.filter((p) => !ehZumbi(p));
    const vivos = new Set(executaveis.map((p) => p.pid));
    return [...new Set([...descendentes(executaveis, raizes), ...conhecidos.filter((p) => vivos.has(p))])].filter((p) => p !== process.pid).sort((a, b) => a - b);
  };
  return {
    fotografar(raizes) { const t = listar(); return t ? descendentes(t, raizes) : []; },
    encerrar(raizes, fotografia = []) {
      for (const r of raizes) matar(r, true);
      const tabela = listar();
      for (const p of fotografia) {
        if (raizes.includes(p) || p === process.pid) continue;
        if (tabela && !aindaDaArvore(tabela, p, raizes, fotografia)) continue;
        matar(p, plataforma === 'win32');
      }
    },
    vivos(raizes, conhecidos = []) {
      const todos = [...new Set([...raizes, ...conhecidos])];
      let v = consultar(raizes, todos);
      // O sistema pode levar um instante para retirar processos encerrados da tabela.
      for (let t = 0; v && v.length && t < msConfirmar; t += 250) { espera(250); v = consultar(raizes, todos); }
      return v;
    },
  };
}

export const arvoreReal = criarArvore();
