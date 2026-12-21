// Árvore de processos de uma sessão da EST-V3: fotografa, encerra e confirma. No Windows, o
// encerramento é `taskkill /PID <pid> /T /F`; nos demais sistemas, SIGKILL no grupo de processos
// (a sessão é aberta com `detached`, líder do próprio grupo) e também SIGKILL nos PIDs conhecidos.
// Zumbi (estado Z) não é executor vivo. A confirmação consulta a tabela de processos do sistema
// pelo PID raiz (descendentes, também órfãos de raiz já morta) e pelos PIDs registrados. Consulta
// que falha não confirma nada: devolve null, e quem chama para para o humano.
// Identidade: PID sozinho não basta. A fotografia guarda início/geração (e pgid fora do Windows).
// Sem identidade conferida, nenhum sinal é enviado.
import {execFileSync} from 'node:child_process';
import {readFileSync} from 'node:fs';

const espera = (ms) => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
const PS_WIN = "Get-CimInstance Win32_Process | ForEach-Object { '{0}|{1}|{2}|{3}' -f $_.ProcessId,$_.ParentProcessId,$_.CreationDate,$_.Name }";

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

/** starttime do /proc/pid/stat (campo 22). Falha de leitura devolve null. */
export function inicioProc(pid, ler = readFileSync) {
  try {
    const st = String(ler(`/proc/${pid}/stat`, 'utf8'));
    const fecha = st.lastIndexOf(')');
    if (fecha < 0) return null;
    const inicio = st.slice(fecha + 2).split(' ')[19];
    return inicio ? String(inicio) : null;
  } catch { return null; }
}

export function processoExecutavel(pid, {plataforma = process.platform, ler = readFileSync} = {}) {
  try { process.kill(pid, 0); } catch (e) { return e.code === 'EPERM'; }
  if (plataforma === 'win32') return true;
  const estado = estadoProc(pid, ler);
  if (estado == null) return true;
  return !estado.includes('Z');
}

export function identidadeDe(proc) {
  if (!proc || !Number.isSafeInteger(proc.pid) || proc.pid <= 0) return null;
  if (proc.inicio == null || proc.inicio === '') return null;
  return {pid: proc.pid, inicio: String(proc.inicio), ...(proc.pgid !== undefined ? {pgid: proc.pgid} : {})};
}

export function mesmaIdentidade(atual, foto) {
  if (!atual || !foto || atual.pid !== foto.pid) return false;
  if (atual.inicio == null || foto.inicio == null || atual.inicio === '' || foto.inicio === '') return false;
  if (String(atual.inicio) !== String(foto.inicio)) return false;
  if (atual.pgid !== undefined && foto.pgid !== undefined && atual.pgid !== foto.pgid) return false;
  return true;
}

export function pidsDaFotografia(fotografia) {
  return (fotografia ?? []).map((x) => (typeof x === 'number' ? x : x?.pid)).filter((p) => Number.isSafeInteger(p) && p > 0);
}

/** Tabela [{pid, ppid, pgid?, estado?, nome, inicio?}] dos processos do sistema; null se a consulta falhar. */
export function listarProcessos({plataforma = process.platform, executar = execFileSync, ler = readFileSync} = {}) {
  try {
    const win = plataforma === 'win32';
    const saida = win
      ? executar('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', PS_WIN], {encoding: 'utf8', timeout: 30_000, windowsHide: true, maxBuffer: 16 * 1024 * 1024})
      : executar('ps', ['-A', '-o', 'pid=', '-o', 'ppid=', '-o', 'pgid=', '-o', 'stat=', '-o', 'comm='], {encoding: 'utf8', timeout: 30_000, maxBuffer: 16 * 1024 * 1024});
    const tabela = [];
    for (const linha of String(saida).split(/\r?\n/)) {
      if (win) {
        const m = /^\s*(\d+)\|(\d+)\|([^|]*)\|(.*)$/.exec(linha);
        if (!m) continue;
        const inicio = m[3].trim();
        tabela.push({pid: +m[1], ppid: +m[2], nome: m[4].trim(), ...(inicio ? {inicio} : {})});
      } else {
        const m = /^\s*(\d+)\s+(\d+)\s+(\d+)\s+(\S+)\s*(.*)$/.exec(linha);
        if (!m) continue;
        const pid = +m[1];
        const inicio = inicioProc(pid, ler);
        tabela.push({pid, ppid: +m[2], pgid: +m[3], estado: m[4], nome: m[5].trim(), ...(inicio ? {inicio} : {})});
      }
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

function aindaDaArvore(tabela, foto, raizes) {
  const atual = tabela.find((p) => p.pid === foto.pid);
  if (!atual || !mesmaIdentidade(atual, foto)) return false;
  if (foto.pid === process.pid) return false;
  if (raizes.includes(foto.pid)) return true;
  if (atual.pgid !== undefined && raizes.includes(atual.pgid)) return true;
  return descendentes(tabela, raizes).includes(foto.pid);
}

function fotoDaTabela(tabela, raizes) {
  return descendentes(tabela, raizes).map((pid) => identidadeDe(tabela.find((p) => p.pid === pid))).filter(Boolean);
}

/**
 * Implementação real, injetável nos testes. `fotografar` antes de encerrar (descendentes ainda
 * ligados à raiz) devolve identidades ou null; `encerrar` só sinaliza PID com identidade
 * revalidada; `vivos` devolve os PIDs ainda executáveis da árvore, ou null se a consulta falhar.
 * Zumbi não entra em `vivos`. Consulta indisponível não autoriza matar PID incerto.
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
    const porPid = new Map(executaveis.map((p) => [p.pid, p]));
    const vivos = new Set();
    for (const pid of descendentes(executaveis, raizes)) vivos.add(pid);
    for (const c of conhecidos) {
      const pid = typeof c === 'number' ? c : c?.pid;
      if (!Number.isSafeInteger(pid) || pid === process.pid) continue;
      const atual = porPid.get(pid);
      if (!atual) continue;
      // PID sem identidade não entra: número reciclado não prova o processo da sessão.
      if (typeof c === 'object' && c && c.inicio != null && mesmaIdentidade(atual, c)) vivos.add(pid);
    }
    return [...vivos].filter((p) => p !== process.pid).sort((a, b) => a - b);
  };
  return {
    fotografar(raizes) {
      const t = listar();
      return t ? fotoDaTabela(t, raizes) : null;
    },
    encerrar(raizes, fotografia = []) {
      const tabela = listar();
      if (!tabela) return;
      // Fotografia vazia ou só com PID numérico não autoriza reidentificar na tabela atual.
      const fotos = (Array.isArray(fotografia) ? fotografia : [])
        .map((x) => (x && typeof x === 'object' ? x : null))
        .filter((x) => x && x.inicio != null && x.inicio !== '');
      if (!fotos.length) return;
      for (const r of raizes) {
        if (r === process.pid) continue;
        const foto = fotos.find((f) => f.pid === r);
        const atual = tabela.find((p) => p.pid === r);
        if (!atual || !foto || !mesmaIdentidade(atual, foto)) continue;
        matar(r, true);
      }
      const depois = listar();
      if (!depois) return;
      for (const foto of fotos) {
        if (raizes.includes(foto.pid) || foto.pid === process.pid) continue;
        if (!aindaDaArvore(depois, foto, raizes)) continue;
        matar(foto.pid, plataforma === 'win32');
      }
    },
    vivos(raizes, conhecidos = []) {
      const todos = [...new Set([...raizes, ...conhecidos])];
      let v = consultar(raizes, todos);
      for (let t = 0; v && v.length && t < msConfirmar; t += 250) { espera(250); v = consultar(raizes, todos); }
      return v;
    },
  };
}

export const arvoreReal = criarArvore();
