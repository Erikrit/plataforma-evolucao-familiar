/**
 * Permissões da sessão orquestrada (EST-V3 etapa 7b): lista fixa e mínima em
 * `esteira.config.json` → `permissoesSessao`, passada ao Claude Code por `--allowedTools`, sem
 * depender de settings.json nem settings.local.json. Só lê texto; não executa nada.
 *
 *   "permissoesSessao": ["Read", "Grep", "Glob", "Bash(npm run esteira:qg:*)", "Bash(git status:*)"]
 */

/** Ferramenta sem argumento (só leitura) ou Bash com prefixo de comando `Bash(<prefixo>:*)`. */
const LEITURA = new Set(["Read", "Grep", "Glob"]);
const BASH = /^Bash\(([a-z][a-z0-9 :._/-]{1,120}?):\*\)$/;
/** Encadeamento, troca de pasta ou redirecionamento: a sessão roda um comando por vez, da raiz. */
const COMPOSTO = /&&|\|\||[;|<>`]|\$\(|(^|\s)cd(\s|$)|(^|\s)-C\s/;

const prefixo = (p) => BASH.exec(p)?.[1] ?? null;

/**
 * Lista válida de `permissoesSessao`, ou null (falha fechada): ausente, vazia, com entrada fora do
 * formato, repetida, ou com prefixo composto. Sem Bash nem PowerShell genéricos.
 */
export function lerPermissoesSessao(config) {
  const l = config?.permissoesSessao;
  if (!Array.isArray(l) || !l.length || new Set(l).size !== l.length) return null;
  const ok = l.every((p) => typeof p === "string" && (LEITURA.has(p) || (prefixo(p) && !COMPOSTO.test(prefixo(p)))));
  return ok ? [...l] : null;
}

/** Comando único (sem cd, &&, ;, pipe nem redirecionamento) coberto por um prefixo da lista. */
export function comandoPermitido(cmd, permissoes) {
  const c = String(cmd ?? "").trim();
  if (!c || COMPOSTO.test(c)) return false;
  return (permissoes ?? []).map(prefixo).filter(Boolean).some((p) => c === p || c.startsWith(`${p} `));
}

/** Comando de checagem citado em texto de skill ou agente: trecho de código que roda npm, node, git ou cd. */
const CANDIDATO = /^(?:cd|npm|npx|node|git)(?:\s|$)/;
export function comandosCitados(texto) {
  const t = String(texto ?? "").replace(/\r\n/g, "\n");
  const blocos = [...t.matchAll(/^[ \t]*```[a-z]*\n([\s\S]*?)^[ \t]*```/gm)].flatMap((m) => m[1].split("\n"));
  const semBlocos = t.replace(/^[ \t]*```[a-z]*\n[\s\S]*?^[ \t]*```/gm, "");
  const trechos = [...semBlocos.matchAll(/`([^`\n]+)`/g)].map((m) => m[1]);
  // Marcadores de documentação (`<id>`, `[--entrega]`) viram texto simples antes da conferência.
  return [...blocos, ...trechos].map((s) => s.trim()).filter((s) => CANDIDATO.test(s))
    .map((s) => s.replace(/<[^<>\n]*>/g, "X").replace(/\[([^[\]\n]*)\]/g, "$1"));
}

/** Skills e agentes que o modo orquestrado executa sem quem aprove permissões. */
export const ARQUIVOS_ORQUESTRADOS = [
  ".claude/skills/implementar/SKILL.md",
  ".claude/skills/implementar/retomada.md",
  ".claude/skills/portao-qualidade/SKILL.md",
  ".claude/skills/portao-qualidade/homologacao.md",
  ".claude/skills/revisao-codigo/SKILL.md",
  ".claude/agents/verificador.md",
  ".claude/agents/revisor-padroes.md",
  ".claude/agents/revisor-especificacao.md",
];
