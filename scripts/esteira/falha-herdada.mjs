// Regra FALHA_HERDADA da EST-V3 (ESPECIFICACAO §5): checagem NÃO crítica que já falhava igual na
// base da demanda não para o ticket. O controlador confirma rodando a mesma checagem na
// `demanda.referenciaBase` num worktree temporário e comparando a assinatura das falhas; se idêntica,
// o ticket segue e nasce uma proposta de ticket de correção (arquivo local, nunca ticket canônico).
// Crítica, segurança, autorização, bloqueio de ambiente, motivo não técnico ou falha nova: como hoje.
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {closeSync, mkdirSync, mkdtempSync, openSync, rmdirSync, writeSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {assinaturaFalhas, normalizarMotivo} from './anti-loop.mjs';

export const PROPOSTAS = 'reports/propostas';
const sha40 = /^[a-f0-9]{40}$/;
const slug = /^[a-zA-Z0-9][a-zA-Z0-9_-]{0,100}$/;
const checagemValida = /^[a-zA-Z0-9][a-zA-Z0-9._:-]{0,60}$/;
// Nome de checagem que toca segurança/autorização nunca é herdável, mesmo fora de `criticos`.
const SENSIVEL = /auth|autoriz|segur|isolament|acesso|permiss|sessao|cookie|privacidade/i;
const presidente = (motivo, extra = {}) => ({acao: 'PARAR', motivo, destino: 'PRESIDENTE', herdada: false, ...extra});

/**
 * NEEDS_DECISION do verificador só é candidato a herdada se TODOS os motivos forem do tipo CHECAGEM
 * e o conjunto de checagens falhas na evidência do qg.mjs for exatamente o citado, só com FAIL (não
 * BLOCKED) e nenhuma crítica ou sensível. `verificador`: {status, motivos:[{tipo, checagem}]}.
 */
export function elegivelHerdada({verificador, falhas, criticos = []} = {}) {
  if (verificador?.status !== 'NEEDS_DECISION') return {ok: false, motivo: 'NAO_E_NEEDS_DECISION'};
  const m = verificador.motivos;
  if (!Array.isArray(m) || !m.length || m.length > 20) return {ok: false, motivo: 'MOTIVO_AUSENTE'};
  if (!m.every((x) => x?.tipo === 'CHECAGEM' && checagemValida.test(x.checagem ?? ''))) return {ok: false, motivo: 'MOTIVO_NAO_TECNICO'};
  if (!Array.isArray(falhas) || !falhas.length || assinaturaFalhas(falhas) === null) return {ok: false, motivo: 'EVIDENCIA_INVALIDA'};
  const criticas = new Set(criticos);
  if (falhas.some((f) => criticas.has(f.checagem) || f.origem === 'critico' || SENSIVEL.test(f.checagem))) return {ok: false, motivo: 'CHECAGEM_CRITICA'};
  if (m.some((x) => criticas.has(x.checagem) || SENSIVEL.test(x.checagem))) return {ok: false, motivo: 'CHECAGEM_CRITICA'};
  if (falhas.some((f) => f.status !== 'FAIL')) return {ok: false, motivo: 'BLOQUEIO_DE_AMBIENTE'};
  const citadas = [...new Set(m.map((x) => x.checagem))].sort();
  const falhando = [...new Set(falhas.map((f) => f.checagem))].sort();
  if (citadas.join('\n') !== falhando.join('\n')) return {ok: false, motivo: 'FALHAS_NAO_CITADAS'};
  return {ok: true, checagens: citadas};
}

const git = (cwd, args) => execFileSync('git', args, {cwd, encoding: 'utf8', timeout: 60_000, windowsHide: true, stdio: ['ignore', 'pipe', 'pipe']});

/**
 * Roda as checagens na base num worktree temporário destacado, sempre removido ao fim.
 * `executarNaBase({cwd, checagem})` devolve {status:'PASS'|'FAIL'|'BLOCKED', motivo}; BLOCKED ou
 * erro tornam a base inconclusiva. Devolve {ok, falhas} ou {ok:false, motivo}.
 */
export async function checarNaBase({raiz, sha, checagens, executarNaBase}) {
  if (!sha40.test(sha ?? '')) return {ok: false, motivo: 'BASE_INVALIDA'};
  if (typeof executarNaBase !== 'function') return {ok: false, motivo: 'EXECUTOR_BASE_AUSENTE'};
  const dir = mkdtempSync(join(tmpdir(), 'est-v3-base-'));
  try { git(raiz, ['worktree', 'add', '--detach', dir, sha]); } catch {
    try { rmdirSync(dir); } catch { /* pasta vazia criada aqui; se sobrou algo, fica para o humano */ }
    return {ok: false, motivo: 'WORKTREE_BASE_FALHOU'};
  }
  const falhas = [];
  let resultado = null;
  try {
    for (const checagem of checagens) {
      let r;
      try { r = await executarNaBase({cwd: dir, checagem}); } catch { resultado = {ok: false, motivo: 'BASE_INCONCLUSIVA'}; break; }
      if (r?.status === 'PASS') continue;
      if (r?.status !== 'FAIL' || typeof r.motivo !== 'string' || !r.motivo.trim()) { resultado = {ok: false, motivo: 'BASE_INCONCLUSIVA'}; break; }
      falhas.push({checagem, status: 'FAIL', motivo: r.motivo.slice(0, 500)});
    }
  } finally {
    // Remove só o worktree que esta função criou (caminho próprio, gerado por mkdtemp).
    try { git(raiz, ['worktree', 'remove', '--force', dir]); } catch { resultado = {...(resultado ?? {ok: true, falhas}), worktreeResidual: dir}; }
  }
  return resultado ?? {ok: true, falhas};
}

/**
 * Proposta de ticket de correção em `reports/propostas/*.local.md` (ignorado pelo Git). Nome
 * determinado pela demanda, ticket e assinatura: a mesma falha herdada não gera duas propostas.
 */
export function gravarProposta(raiz, {demanda, ticket, checagens, falhas, base, assinatura, agora = Date.now}) {
  if (!slug.test(demanda ?? '') || !slug.test(ticket ?? '') || !/^sha256:[a-f0-9]{64}$/.test(assinatura ?? '')) throw new Error('proposta inválida');
  const nome = `${demanda}-${ticket}-herdada-${assinatura.slice(7, 19)}.local.md`;
  const rel = `${PROPOSTAS}/${nome}`;
  mkdirSync(join(raiz, PROPOSTAS), {recursive: true});
  let fd;
  try { fd = openSync(join(raiz, rel), 'wx'); } catch (e) { if (e.code === 'EEXIST') return {caminho: rel, nova: false}; throw e; }
  const linhas = [
    `# Proposta — corrigir falha herdada em ${checagens.join(', ')}`,
    '',
    '**Status:** PROPOSTA — gerada pelo controlador; não é ticket canônico. Adotar pela `triagem`.',
    '',
    `**Origem:** ${demanda} / ${ticket}, verificador NEEDS_DECISION só por checagem não crítica.`,
    `**Base da demanda:** \`${base}\` (a mesma falha ocorre nela, assinatura idêntica).`,
    `**Assinatura:** \`${assinatura}\``,
    `**Gerada em:** ${new Date(agora()).toISOString()}`,
    '',
    '## Falhas (motivo normalizado)',
    '',
    ...falhas.map((f) => `- \`${f.checagem}\` ${f.status}: ${normalizarMotivo(f.motivo).slice(0, 200)}`),
    '',
    '## Critério sugerido',
    '',
    `- [ ] ${checagens.join(', ')} em PASS na base atual, sem reduzir a régua da checagem.`,
    '',
  ];
  try { writeSync(fd, linhas.join('\n')); } finally { closeSync(fd); }
  return {caminho: rel, nova: true};
}

/**
 * Decide o destino de um NEEDS_DECISION do verificador. Inelegível ou base inconclusiva: Presidente,
 * sem rodar a base quando inelegível. Assinatura idêntica na base: FALHA_HERDADA, o ticket segue
 * e grava a proposta. Assinatura diferente (inclui base em PASS): FALHA_NOVA, Presidente.
 */
export async function avaliarFalhaHerdada({raiz, demanda, ticket, verificador, falhas, criticos, referenciaBase, executarNaBase, agora} = {}) {
  const e = elegivelHerdada({verificador, falhas, criticos});
  if (!e.ok) return presidente(e.motivo, {baseExecutada: false});
  if (!slug.test(demanda ?? '') || !slug.test(ticket ?? '')) return presidente('ENTRADA_INVALIDA', {baseExecutada: false});
  const naBase = await checarNaBase({raiz, sha: referenciaBase, checagens: e.checagens, executarNaBase});
  if (!naBase.ok) return presidente(naBase.motivo === 'BASE_INVALIDA' ? 'BASE_INVALIDA' : 'BASE_INCONCLUSIVA', {baseExecutada: naBase.motivo !== 'BASE_INVALIDA', ...(naBase.worktreeResidual ? {worktreeResidual: naBase.worktreeResidual} : {})});
  const assinatura = assinaturaFalhas(falhas);
  const daBase = naBase.falhas.length ? assinaturaFalhas(naBase.falhas) : null;
  const extra = {baseExecutada: true, assinatura, assinaturaBase: daBase, ...(naBase.worktreeResidual ? {worktreeResidual: naBase.worktreeResidual} : {})};
  if (daBase !== assinatura) return presidente('FALHA_NOVA', extra);
  const proposta = gravarProposta(raiz, {demanda, ticket, checagens: e.checagens, falhas, base: referenciaBase, assinatura, agora});
  return {acao: 'FALHA_HERDADA', segue: true, herdada: true, checagens: e.checagens, proposta: proposta.caminho, ...extra};
}
