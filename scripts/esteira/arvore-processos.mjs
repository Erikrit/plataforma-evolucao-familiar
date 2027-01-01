// Árvore de processos de uma sessão da EST-V3: fotografa, encerra e confirma. No Windows, o
// encerramento é `taskkill /PID <pid> /T /F`; nos demais sistemas, SIGKILL no grupo de processos
// (a sessão é aberta com `detached`, líder do próprio grupo) e também SIGKILL nos PIDs conhecidos.
// Zumbi (estado Z) não é executor vivo. A confirmação consulta a tabela de processos do sistema
// pelo PID raiz (descendentes, também órfãos de raiz já morta) e pelos PIDs registrados. Consulta
// que falha não confirma nada: devolve null, e quem chama para para o humano.
// Identidade: PID sozinho não basta. A fotografia guarda início/geração (e pgid fora do Windows).
// Sem identidade conferida, nenhum sinal é enviado. PID reciclado, identidade ilegível ou raiz
// sem identidade registrada não reidentificam o ocupante atual e não confirmam encerramento.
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

function identidadesDe(lista) {
  return (Array.isArray(lista) ? lista : []).map((x) => identidadeDe(x)).filter(Boolean);
}

function ilegivel(proc) {
  return !!proc && (proc.inicio == null || proc.inicio === '');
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
  const ids = [];
  for (const pid of descendentes(tabela, raizes)) {
    const proc = tabela.find((p) => p.pid === pid);
    if (!proc) continue;
    if (ilegivel(proc)) return null;
    const id = identidadeDe(proc);
    if (!id) return null;
    ids.push(id);
  }
  return ids;
}

function identidadeDaRaiz(raizesIds, pid) {
  return raizesIds.find((i) => i.pid === pid) ?? null;
}

/**
 * Implementação real, injetável nos testes. `fotografar` antes de encerrar (descendentes ainda
 * ligados à raiz) devolve identidades ou null; `encerrar` só sinaliza PID com identidade
 * revalidada; `vivos` devolve os PIDs ainda executáveis da árvore, ou null se a consulta falhar
 * ou a identidade for incerta. Zumbi não entra em `vivos`. Consulta indisponível não autoriza
 * matar PID incerto.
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
    const ids = identidadesDe(conhecidos);
    const executaveis = tabela.filter((p) => !ehZumbi(p));
    const porPid = new Map(tabela.map((p) => [p.pid, p]));
    const vivos = new Set();
    const raizesOk = [];
    for (const r of raizes) {
      if (!Number.isSafeInteger(r) || r === process.pid) continue;
      const reg = identidadeDaRaiz(ids, r);
      if (!reg) return null;
      const atual = porPid.get(r);
      if (!atual) {
        raizesOk.push(reg);
        continue;
      }
      if (ilegivel(atual)) return null;
      if (!mesmaIdentidade(atual, reg)) continue;
      raizesOk.push(reg);
      if (!ehZumbi(atual)) vivos.add(r);
    }
    const pidsRaizViva = raizesOk.filter((reg) => {
      const atual = porPid.get(reg.pid);
      return atual && mesmaIdentidade(atual, reg);
    }).map((reg) => reg.pid);
    if (pidsRaizViva.length) {
      for (const pid of descendentes(executaveis, pidsRaizViva)) {
        const atual = porPid.get(pid);
        if (!atual || ehZumbi(atual)) continue;
        if (ilegivel(atual)) return null;
        vivos.add(pid);
      }
    }
    for (const c of ids) {
      if (c.pid === process.pid) continue;
      const atual = porPid.get(c.pid);
      if (!atual) continue;
      if (ilegivel(atual)) return null;
      if (mesmaIdentidade(atual, c) && !ehZumbi(atual)) vivos.add(c.pid);
    }
    for (const reg of raizesOk) {
      const atual = porPid.get(reg.pid);
      if (atual && mesmaIdentidade(atual, reg)) continue;
      for (const p of executaveis) {
        if (p.pid === process.pid) continue;
        const noGrupo = p.ppid === reg.pid || (p.pgid !== undefined && (p.pgid === reg.pid || (reg.pgid !== undefined && p.pgid === reg.pgid)));
        if (!noGrupo) continue;
        if (ilegivel(p)) return null;
        const conhecido = ids.find((i) => i.pid === p.pid);
        if (conhecido && mesmaIdentidade(p, conhecido)) vivos.add(p.pid);
        else if (!conhecido) return null;
      }
    }
    return [...vivos].filter((p) => p !== process.pid).sort((a, b) => a - b);
  };
  return {
    fotografar(raizes) {
      const t = listar();
      if (!t) return null;
      for (const r of raizes) {
        const atual = t.find((p) => p.pid === r);
        if (atual && ilegivel(atual)) return null;
      }
      return fotoDaTabela(t, raizes);
    },
    encerrar(raizes, fotografia = []) {
      const tabela = listar();
      if (!tabela) return;
      const fotos = identidadesDe(fotografia);
      if (!fotos.length) return;
      const idsRaiz = raizes.map((r) => fotos.find((f) => f.pid === r)).filter(Boolean);
      if (idsRaiz.length !== raizes.filter((r) => r !== process.pid).length) return;
      for (const r of raizes) {
        if (r === process.pid) continue;
        const foto = fotos.find((f) => f.pid === r);
        const atual = tabela.find((p) => p.pid === r);
        if (!atual || !foto) continue;
        if (ilegivel(atual) || !mesmaIdentidade(atual, foto)) continue;
        matar(r, true);
      }
      const depois = listar();
      if (!depois) return;
      const raizesVivas = raizes.filter((r) => {
        const foto = fotos.find((f) => f.pid === r);
        const atual = depois.find((p) => p.pid === r);
        return foto && atual && mesmaIdentidade(atual, foto);
      });
      for (const foto of fotos) {
        if (raizes.includes(foto.pid) || foto.pid === process.pid) continue;
        const atual = depois.find((p) => p.pid === foto.pid);
        if (!atual || ilegivel(atual) || !mesmaIdentidade(atual, foto)) continue;
        if (!aindaDaArvore(depois, foto, raizesVivas.length ? raizesVivas : raizes.filter((r) => {
          const atualRaiz = depois.find((p) => p.pid === r);
          return !atualRaiz;
        }))) continue;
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
