import Database from "better-sqlite3";
import { VERSAO_ESTADO } from "./constantes.ts";

const esperaBusy = new Int32Array(new SharedArrayBuffer(4));

function comRetryBusy<T>(fn: () => T): T {
  const fim = Date.now() + 5000;
  for (;;) {
    try {
      return fn();
    } catch (e) {
      const codigo = (e as { code?: string }).code;
      if (codigo !== "SQLITE_BUSY" || Date.now() >= fim) throw e;
      Atomics.wait(esperaBusy, 0, 0, 20);
    }
  }
}

export type StatusExecucao =
  | "ATIVA"
  | "AGUARDANDO_HUMANO"
  | "TERMINADA"
  | "INDETERMINADA";

export type MetaExecucao = {
  versaoEstado: number;
  execucaoId: string;
  threadId: string;
  ticket: string;
  status: StatusExecucao;
  terminoEm: number | null;
  referenciaAceite: boolean;
  referenciaIncidente: boolean;
};

const STATUS_OK = new Set<StatusExecucao>([
  "ATIVA",
  "AGUARDANDO_HUMANO",
  "TERMINADA",
  "INDETERMINADA",
]);

export function validarMeta(
  bruto: unknown,
): { ok: true; valor: MetaExecucao } | { ok: false; motivo: string } {
  if (!bruto || typeof bruto !== "object" || Array.isArray(bruto)) {
    return { ok: false, motivo: "ESTADO_CORRUPTO" };
  }
  const o = bruto as Record<string, unknown>;
  if (typeof o.versaoEstado !== "number" || !Number.isInteger(o.versaoEstado)) {
    return { ok: false, motivo: "ESTADO_CORRUPTO" };
  }
  if (typeof o.execucaoId !== "string" || typeof o.threadId !== "string" || typeof o.ticket !== "string") {
    return { ok: false, motivo: "ESTADO_CORRUPTO" };
  }
  if (typeof o.status !== "string" || !STATUS_OK.has(o.status as StatusExecucao)) {
    return { ok: false, motivo: "ESTADO_CORRUPTO" };
  }
  if (o.terminoEm !== null && (typeof o.terminoEm !== "number" || !Number.isFinite(o.terminoEm))) {
    return { ok: false, motivo: "ESTADO_CORRUPTO" };
  }
  if (typeof o.referenciaAceite !== "boolean") return { ok: false, motivo: "ESTADO_CORRUPTO" };
  if (typeof o.referenciaIncidente !== "boolean") return { ok: false, motivo: "ESTADO_CORRUPTO" };
  const esperadas = [
    "versaoEstado",
    "execucaoId",
    "threadId",
    "ticket",
    "status",
    "terminoEm",
    "referenciaAceite",
    "referenciaIncidente",
  ];
  if (Object.keys(o).some((k) => !esperadas.includes(k))) {
    return { ok: false, motivo: "ESTADO_CORRUPTO" };
  }
  return {
    ok: true,
    valor: {
      versaoEstado: o.versaoEstado,
      execucaoId: o.execucaoId,
      threadId: o.threadId,
      ticket: o.ticket,
      status: o.status as StatusExecucao,
      terminoEm: o.terminoEm as number | null,
      referenciaAceite: o.referenciaAceite,
      referenciaIncidente: o.referenciaIncidente,
    },
  };
}

export type PassoDb = {
  status: "RESERVADO" | "CONFIRMADO";
  payload: unknown;
};

const SCHEMA = `
CREATE TABLE IF NOT EXISTS meta (
  chave TEXT PRIMARY KEY,
  valor TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS estado (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  versao INTEGER NOT NULL,
  json TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS journal (
  seq INTEGER PRIMARY KEY AUTOINCREMENT,
  em INTEGER NOT NULL,
  evento TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS passos (
  chave TEXT PRIMARY KEY,
  status TEXT NOT NULL,
  payload TEXT,
  em INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS hitl (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  json TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS tombstone (
  execucao_id TEXT PRIMARY KEY,
  em INTEGER NOT NULL,
  motivo TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS auditoria (
  seq INTEGER PRIMARY KEY AUTOINCREMENT,
  em INTEGER NOT NULL,
  resumo TEXT NOT NULL
);
`;

export class BancoControlador {
  readonly db: Database.Database;

  constructor(caminho: string) {
    this.db = comRetryBusy(() => new Database(caminho));
    this.db.pragma("busy_timeout = 5000");
    comRetryBusy(() => {
      const modo = String(this.db.pragma("journal_mode", { simple: true })).toLowerCase();
      if (modo !== "wal") this.db.pragma("journal_mode = WAL");
    });
    this.db.pragma("foreign_keys = ON");
    comRetryBusy(() => this.db.exec(SCHEMA));
  }

  integridadeOk(): boolean {
    const r = this.db.pragma("integrity_check", { simple: true });
    return r === "ok";
  }

  gravarMeta(meta: MetaExecucao): void {
    const stmt = this.db.prepare(
      "INSERT INTO meta(chave, valor) VALUES (?, ?) ON CONFLICT(chave) DO UPDATE SET valor = excluded.valor",
    );
    const tx = this.db.transaction(() => {
      stmt.run("json", JSON.stringify(meta));
    });
    tx();
  }

  lerMeta(): MetaExecucao | null {
    const row = this.db.prepare("SELECT valor FROM meta WHERE chave = ?").get("json") as
      | { valor: string }
      | undefined;
    if (!row) return null;
    try {
      const v = validarMeta(JSON.parse(row.valor) as unknown);
      return v.ok ? v.valor : null;
    } catch {
      return null;
    }
  }

  temMeta(): boolean {
    const row = this.db.prepare("SELECT valor FROM meta WHERE chave = ?").get("json") as
      | { valor: string }
      | undefined;
    return Boolean(row);
  }

  metaCorrupta(): boolean {
    const row = this.db.prepare("SELECT valor FROM meta WHERE chave = ?").get("json") as
      | { valor: string }
      | undefined;
    if (!row) return false;
    try {
      const v = validarMeta(JSON.parse(row.valor) as unknown);
      return !v.ok;
    } catch {
      return true;
    }
  }

  gravarEstado(json: unknown, versao = VERSAO_ESTADO): void {
    this.db
      .prepare(
        "INSERT INTO estado(id, versao, json) VALUES (1, ?, ?) ON CONFLICT(id) DO UPDATE SET versao = excluded.versao, json = excluded.json",
      )
      .run(versao, JSON.stringify(json));
  }

  gravarEstadoEHitl(json: unknown, hitl: unknown | null, versao = VERSAO_ESTADO): void {
    const tx = this.db.transaction(() => {
      this.gravarEstado(json, versao);
      if (hitl !== null && hitl !== undefined) this.gravarHitl(hitl);
    });
    tx();
  }

  lerEstado(): { versao: number; json: unknown } | { corrupto: true } | null {
    const row = this.db.prepare("SELECT versao, json FROM estado WHERE id = 1").get() as
      | { versao: number; json: string }
      | undefined;
    if (!row) return null;
    try {
      return { versao: row.versao, json: JSON.parse(row.json) as unknown };
    } catch {
      return { corrupto: true };
    }
  }

  registrarJournal(em: number, evento: Record<string, unknown>): void {
    this.db.prepare("INSERT INTO journal(em, evento) VALUES (?, ?)").run(em, JSON.stringify(evento));
  }

  lerPasso(chave: string): PassoDb | null {
    const row = this.db
      .prepare("SELECT status, payload FROM passos WHERE chave = ?")
      .get(chave) as { status: string; payload: string | null } | undefined;
    if (!row) return null;
    if (row.status !== "RESERVADO" && row.status !== "CONFIRMADO") return null;
    let payload: unknown = null;
    if (row.payload) {
      try {
        payload = JSON.parse(row.payload) as unknown;
      } catch {
        payload = null;
      }
    }
    return { status: row.status, payload };
  }

  reservarPasso(chave: string, em: number): { ok: true } | { ok: false; motivo: string } {
    const existente = this.lerPasso(chave);
    if (existente?.status === "CONFIRMADO") return { ok: false, motivo: "EFEITO_JA_CONFIRMADO" };
    if (existente?.status === "RESERVADO") return { ok: false, motivo: "EFEITO_INDETERMINADO" };
    try {
      this.db
        .prepare("INSERT INTO passos(chave, status, payload, em) VALUES (?, 'RESERVADO', NULL, ?)")
        .run(chave, em);
      return { ok: true };
    } catch {
      return { ok: false, motivo: "EFEITO_INDETERMINADO" };
    }
  }

  confirmarPasso(chave: string, payload: unknown, em: number): void {
    this.db
      .prepare(
        "UPDATE passos SET status = 'CONFIRMADO', payload = ?, em = ? WHERE chave = ?",
      )
      .run(JSON.stringify(payload), em, chave);
  }

  cancelarPassoReservado(chave: string): boolean {
    const r = this.db
      .prepare("DELETE FROM passos WHERE chave = ? AND status = 'RESERVADO'")
      .run(chave);
    return r.changes === 1;
  }

  temPassoReservado(): boolean {
    const row = this.db
      .prepare("SELECT chave FROM passos WHERE status = 'RESERVADO' LIMIT 1")
      .get() as { chave: string } | undefined;
    return Boolean(row);
  }

  listarPassosReservados(): string[] {
    const rows = this.db
      .prepare("SELECT chave FROM passos WHERE status = 'RESERVADO'")
      .all() as Array<{ chave: string }>;
    return rows.map((r) => r.chave);
  }

  lerJournal(): Array<{ seq: number; em: number; evento: unknown }> | { corrupto: true } {
    const rows = this.db.prepare("SELECT seq, em, evento FROM journal ORDER BY seq").all() as Array<{
      seq: number;
      em: number;
      evento: string;
    }>;
    const saida: Array<{ seq: number; em: number; evento: unknown }> = [];
    for (const row of rows) {
      try {
        saida.push({ seq: row.seq, em: row.em, evento: JSON.parse(row.evento) as unknown });
      } catch {
        return { corrupto: true };
      }
    }
    return saida;
  }

  gravarHitl(json: unknown): void {
    this.db
      .prepare(
        "INSERT INTO hitl(id, json) VALUES (1, ?) ON CONFLICT(id) DO UPDATE SET json = excluded.json",
      )
      .run(JSON.stringify(json));
  }

  lerHitl(): unknown | { corrupto: true } | null {
    const row = this.db.prepare("SELECT json FROM hitl WHERE id = 1").get() as
      | { json: string }
      | undefined;
    if (!row) return null;
    try {
      return JSON.parse(row.json) as unknown;
    } catch {
      return { corrupto: true };
    }
  }

  gravarTombstone(execucaoId: string, em: number, motivo: string): void {
    this.db
      .prepare(
        "INSERT INTO tombstone(execucao_id, em, motivo) VALUES (?, ?, ?) ON CONFLICT(execucao_id) DO NOTHING",
      )
      .run(execucaoId, em, motivo);
  }

  temTombstone(execucaoId: string): boolean {
    const row = this.db
      .prepare("SELECT execucao_id FROM tombstone WHERE execucao_id = ?")
      .get(execucaoId);
    return Boolean(row);
  }

  auditar(em: number, resumo: string): void {
    this.db.prepare("INSERT INTO auditoria(em, resumo) VALUES (?, ?)").run(em, resumo);
  }

  fechar(): void {
    this.db.close();
  }
}

export function abrirBancoGlobalTombstone(caminho: string): BancoControlador {
  return new BancoControlador(caminho);
}
