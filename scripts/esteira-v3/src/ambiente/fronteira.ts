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
    const nm = porPonto.get("/pkg/node_modules");
    const esteira = porPonto.get("/esteira");
    const work = porPonto.get("/work");
    if (!raiz || !pkg || !nm || !esteira || !work) return false;
    if (!raiz.split(",").includes("ro")) return false;
    if (!pkg.split(",").includes("ro")) return false;
    if (!nm.split(",").includes("ro")) return false;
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

function raizDoMount(ponto: string): string | null {
  try {
    const linhas = readFileSync("/proc/self/mountinfo", "utf8").split("\n").filter(Boolean);
    for (const linha of linhas) {
      const partes = linha.split(" ");
      if (partes[4] === ponto) return (partes[3] ?? "").replace(/\\/g, "/");
    }
    return null;
  } catch {
    return null;
  }
}

function donoHostAprovado(): boolean {
  try {
    const bruto = JSON.parse(readFileSync("/pkg/.dono-host.json", "utf8")) as unknown;
    if (!bruto || typeof bruto !== "object" || Array.isArray(bruto)) return false;
    const o = bruto as Record<string, unknown>;
    return (
      typeof o.pid === "number" &&
      Number.isInteger(o.pid) &&
      o.pid > 0 &&
      typeof o.host === "string" &&
      o.host.length > 0 &&
      typeof o.inicio === "string" &&
      o.inicio.length > 0 &&
      typeof o.token === "string" &&
      o.token.length >= 8
    );
  } catch {
    return false;
  }
}

function origemAprovada(): boolean {
  try {
    const origens = [
      readFileSync("/pkg/.pef-origem", "utf8").trim(),
      readFileSync("/pkg/node_modules/.pef-origem", "utf8").trim(),
      readFileSync("/esteira/.pef-origem", "utf8").trim(),
      readFileSync("/work/.pef-origem", "utf8").trim(),
    ];
    if (origens.some((o) => o.length < 8)) return false;
    if (new Set(origens).size !== 1) return false;
    if (existsSync("/pkg/.env") || existsSync("/esteira/.env") || existsSync("/pkg/.git") || existsSync("/work/.git")) {
      return false;
    }
    const pkg = raizDoMount("/pkg");
    const nm = raizDoMount("/pkg/node_modules");
    const esteira = raizDoMount("/esteira");
    const work = raizDoMount("/work");
    if (!pkg || !nm || !esteira || !work) return false;
    if (!pkg.includes("f4-hermetico-stage-") || !pkg.endsWith("/pkg")) return false;
    const stage = pkg.slice(0, -"/pkg".length);
    if (!esteira.startsWith(stage) || !esteira.endsWith("/esteira")) return false;
    if (!nm.includes("esteira-v3-linux") || !nm.endsWith("/node_modules")) return false;
    if (!work.endsWith("/f4-hermetico-work")) return false;
    if (!donoHostAprovado()) return false;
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
  if (!origemAprovada()) return false;
  if (!workGravavel()) return false;
  return true;
}

export function recusarForaDaFronteira(): void {
  if (fronteiraComprovada()) return;
  console.error("ISOLAMENTO_INDISPONIVEL");
  process.exit(1);
}
