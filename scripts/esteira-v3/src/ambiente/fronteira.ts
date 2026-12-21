import { existsSync, readdirSync, readFileSync, unlinkSync, writeFileSync } from "node:fs";

function soLoopback(): boolean {
  try {
    const redes = readdirSync("/sys/class/net");
    return redes.length > 0 && redes.every((n) => n === "lo");
  } catch {
    return false;
  }
}

function privilegiosReduzidos(): boolean {
  try {
    const st = readFileSync("/proc/self/status", "utf8");
    if (!/^NoNewPrivs:\s*1$/m.test(st)) return false;
    const cap = /^CapEff:\s*([0-9a-f]+)$/im.exec(st);
    return !!cap && /^0+$/.test(cap[1] ?? "");
  } catch {
    return false;
  }
}

function escritaNegada(caminho: string): boolean {
  try {
    writeFileSync(caminho, "x");
    try {
      unlinkSync(caminho);
    } catch {
      /* leftover em FS gravável já invalida a fronteira */
    }
    return false;
  } catch (e) {
    const code = (e as { code?: string }).code;
    return code === "EROFS" || code === "EACCES" || code === "EPERM";
  }
}

function pontoRuntime(ponto: string): boolean {
  return (
    ponto === "/proc" ||
    ponto.startsWith("/proc/") ||
    ponto === "/sys" ||
    ponto.startsWith("/sys/") ||
    ponto === "/dev" ||
    ponto.startsWith("/dev/")
  );
}

function pontoOperacional(ponto: string): boolean {
  return (
    ponto === "/" ||
    ponto === "/pkg" ||
    ponto === "/pkg/node_modules" ||
    ponto === "/esteira" ||
    ponto === "/work" ||
    ponto === "/tmp" ||
    ponto === "/etc/hostname" ||
    ponto === "/etc/hosts" ||
    ponto === "/etc/resolv.conf" ||
    ponto === "/usr/sbin/docker-init"
  );
}

function mountsPermitidos(): boolean {
  try {
    const linhas = readFileSync("/proc/self/mountinfo", "utf8").split("\n").filter(Boolean);
    const porPonto = new Map<string, string>();
    for (const linha of linhas) {
      const partes = linha.split(" ");
      const ponto = partes[4];
      const flags = partes[5] ?? "";
      if (ponto) porPonto.set(ponto, flags);
    }
    const raiz = porPonto.get("/");
    const pkg = porPonto.get("/pkg");
    const esteira = porPonto.get("/esteira");
    const work = porPonto.get("/work");
    if (!raiz || !pkg || !esteira || !work) return false;
    if (!pkg.split(",").includes("ro")) return false;
    if (!esteira.split(",").includes("ro")) return false;
    if (!work.split(",").includes("rw")) return false;
    for (const ponto of porPonto.keys()) {
      if (ponto.includes("docker.sock") || ponto === "/host-home" || ponto === "/var/run/docker.sock") {
        return false;
      }
      if (!pontoRuntime(ponto) && !pontoOperacional(ponto)) return false;
    }
    return true;
  } catch {
    return false;
  }
}

function workGravavel(): boolean {
  const marca = `/work/.fronteira-${process.pid}`;
  try {
    writeFileSync(marca, "1");
    unlinkSync(marca);
    return true;
  } catch {
    return false;
  }
}

/**
 * Autoridade da execução operacional: política efetiva, não variável nem marcador de contentor.
 * EST_V3_ISOLADO, /.dockerenv e /run/.containerenv não comprovam rede, usuário, mounts ou privilégio.
 */
export function fronteiraComprovada(): boolean {
  if (process.platform === "win32") return false;
  if (typeof process.getuid !== "function" || process.getuid() !== 1000) return false;
  if (!soLoopback()) return false;
  if (!privilegiosReduzidos()) return false;
  if (existsSync("/var/run/docker.sock") || existsSync("/run/docker.sock")) return false;
  if (!escritaNegada("/pkg/.nao-deve-escrever")) return false;
  if (!escritaNegada("/etc/pef-fronteira-nao")) return false;
  if (!mountsPermitidos()) return false;
  if (!workGravavel()) return false;
  return true;
}

export function recusarForaDaFronteira(): void {
  if (fronteiraComprovada()) return;
  console.error("ISOLAMENTO_INDISPONIVEL");
  process.exit(1);
}
