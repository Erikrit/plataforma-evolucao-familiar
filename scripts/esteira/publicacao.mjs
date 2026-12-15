// Publicação pelo controlador da EST-V3 (EST3-T05). Depois de uma sessão com SUCESSO lido do
// estado e da evidência, o controlador — nunca a sessão — confere o fingerprint do QG-1 e o
// verificador PASS no mesmo fingerprint, recusa aceite humano registrado por agente, recusa delta
// que toca controles da esteira, roda o detector de enfraquecimento sobre o delta do ticket e só
// então chama o publicador controlado (publicar-ticket.mjs) com o escopo explícito conferido.
// Falha depois de um commit possível vira RECUPERACAO: nada é repetido sem ação humana, e a
// retomada usa o publicador idempotente (commit existente só recebe o push, nunca outro commit).
// Etapa 7: com uma ativação aceita no início do bloco (ativacao.mjs), o origin real é aceito; a
// cada publicação o controlador confere que o arquivo da ativação é o mesmo (hash), o prazo, o teto
// de tickets, a branch develop e que origin/develop está no SHA registrado ou no último commit
// publicado por este bloco — qualquer outro avanço é de terceiros e para.
import {spawnSync} from 'node:child_process';
import {existsSync, readFileSync, statSync} from 'node:fs';
import {isAbsolute, join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {detectarEnfraquecimento, tocaControle} from './anti-loop.mjs';
import {branchAtual, lerAtivacao, origemDevelop} from './ativacao.mjs';
import {arquivosAlterados, selecionarChecagens, verificarFingerprint} from './qg.mjs';
import {publicarTicket} from './publicar-ticket.mjs';

const sha = /^[a-f0-9]{40}$/;
const par = (motivo, destino = 'OPERADOR', extra = {}) => ({acao: 'PARAR', motivo, destino, ...extra});

function git(raiz, args, aceitos = [0]) {
  const r = spawnSync('git', args, {cwd: raiz, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, windowsHide: true});
  if (!aceitos.includes(r.status)) throw new Error(`git ${args.find((a) => !a.startsWith('-')) ?? ''} falhou`);
  return r.stdout;
}

/** SHA de HEAD, ou null se ilegível. */
export function headDe(raiz) {
  try { return git(raiz, ['rev-parse', 'HEAD']).trim(); } catch { return null; }
}

/** SHA de develop no origin, ou null se ilegível. */
function remotoDe(raiz) {
  try { return git(raiz, ['ls-remote', 'origin', 'refs/heads/develop']).trim().split(/\s+/)[0] || null; } catch { return null; }
}

/**
 * Remoto de ensaio: toda URL de leitura e de push do origin é um diretório local (caminho
 * absoluto ou file://). Antes da ativação, o controlador não publica em nenhum outro destino.
 */
export function remotoDeEnsaio(raiz) {
  try {
    const urls = [git(raiz, ['remote', 'get-url', 'origin']), ...git(raiz, ['remote', 'get-url', '--push', '--all', 'origin']).split(/\r?\n/)]
      .map((u) => u.trim()).filter(Boolean);
    return urls.length >= 2 && urls.every((u) => {
      const p = u.startsWith('file://') ? fileURLToPath(u) : u;
      return isAbsolute(p) && existsSync(p) && statSync(p).isDirectory();
    });
  } catch { return false; }
}

/** Delta do ticket desde a base, como o qg.mjs o vê: rastreados alterados e novos não ignorados. */
export function deltaDoTicket(raiz, base) {
  const arquivos = arquivosAlterados(raiz, base);
  const novos = new Set(git(raiz, ['ls-files', '--others', '--exclude-standard', '-z']).split('\0').filter(Boolean));
  let diff = git(raiz, ['-c', 'core.quotePath=false', 'diff', '--no-color', '--no-renames', '--no-ext-diff', base, '--']);
  for (const f of novos) diff += git(raiz, ['-c', 'core.quotePath=false', 'diff', '--no-color', '--no-ext-diff', '--no-index', '--', '/dev/null', f], [0, 1]);
  return {arquivos, diff};
}

const aceiteDoc = /^\*\*Aceite humano obrigatório:\*\*\s*sim\b/im;

/**
 * Confere, antes de cada publicação, a ativação aceita no início do bloco. `esperado` é o SHA em
 * que origin/develop deve estar: o registrado, ou o último commit publicado por este bloco.
 */
function conferirAtivacaoNoBloco({raiz, dir, aceita, esperado, publicados, agora}) {
  const l = lerAtivacao(dir);
  if (!l.ok || l.hash !== aceita.hash) return par('ATIVACAO_ADULTERADA', 'PRESIDENTE');
  const a = aceita.ativacao;
  if (agora() >= Date.parse(a.expiraEm)) return par('ATIVACAO_VENCIDA');
  if (publicados >= a.maxTickets) return par('ATIVACAO_ESGOTADA');
  if (branchAtual(raiz) !== 'develop') return par('ATIVACAO_FORA_DE_DEVELOP');
  const remoto = origemDevelop(raiz);
  if (!remoto) return par('REMOTO_ILEGIVEL');
  if (remoto !== esperado) return par('ATIVACAO_REMOTO_MOVIDO', 'OPERADOR', {esperado, remoto});
  return null;
}

/**
 * Publicador do controlador para `executarBloco`: devolve {acao:'PUBLICADO', commit, estado} ou
 * PARAR. `recuperacao: true` quando um commit pode existir sem push confirmado. Com `ativacao`
 * (resultado aceito de `conferirAtivacao`) e `dir`, publica no origin real nos limites dela;
 * sem ela, só em remoto de ensaio.
 */
export function criarPublicador({raiz, demanda, publicar = publicarTicket, exigirRemotoDeEnsaio = true, ativacao = null, dir, agora = Date.now}) {
  let esperado = ativacao?.ativacao?.origemSha, publicados = 0;
  return async ({ticket}) => {
    let estado, config;
    try {
      config = JSON.parse(readFileSync(join(raiz, 'esteira.config.json'), 'utf8'));
      estado = JSON.parse(readFileSync(join(raiz, config.estado), 'utf8'));
    } catch { return par('CONFIG_INDISPONIVEL'); }
    const d = estado?.demanda, t = d?.ticketAtivo, v = d?.verificacao?.qg1;
    if (d?.id !== demanda || t?.ticket !== ticket) return par('TICKET_NAO_REGISTRADO');
    if (!sha.test(t.base ?? '')) return par('BASE_INVALIDA');
    if (ativacao) {
      const p = conferirAtivacaoNoBloco({raiz, dir, aceita: ativacao, esperado, publicados, agora});
      if (p) return p;
    } else if (exigirRemotoDeEnsaio && !remotoDeEnsaio(raiz)) return par('REMOTO_NAO_E_ENSAIO');

    // 1. Fingerprint e verificador, conferidos agora pelo controlador.
    let fp;
    try { fp = verificarFingerprint({raiz, demanda, perfil: 'qg1'}); } catch { return par('FINGERPRINT_ILEGIVEL'); }
    if (!fp.ok) return par('FINGERPRINT_DIVERGENTE');
    if (t.verificador !== 'PASS' || !v?.fingerprint || t.verificadorFingerprint !== v.fingerprint) return par('VERIFICADOR_SEM_PASS');
    // Críticos devidos pela política confiável (a da base do ticket, não a da árvore) constam PASS na evidência.
    let criticos, evidencia;
    try {
      const confiavel = JSON.parse(git(raiz, ['show', `${t.base}:esteira.config.json`]));
      criticos = selecionarChecagens(confiavel, 'qg1', arquivosAlterados(raiz, t.base)).filter((c) => c.origem === 'critico').map((c) => c.nome);
      evidencia = JSON.parse(readFileSync(join(raiz, v.evidencia ?? '\0'), 'utf8'));
    } catch { return par('EVIDENCIA_ILEGIVEL'); }
    if (evidencia.fingerprint !== v.fingerprint || evidencia.status !== 'PASS') return par('EVIDENCIA_DIVERGENTE');
    const omitidos = criticos.filter((n) => !(evidencia.checagens ?? []).some((c) => c?.nome === n && c.status === 'PASS'));
    if (omitidos.length) return par('CRITICO_OMITIDO', 'OPERADOR', {checagens: omitidos});

    // 2. Aceite humano não é registrado por agente: candidato só como PENDING_HUMAN.
    let doc = '';
    try { doc = readFileSync(join(raiz, d.tickets ?? '\0', `${ticket}.md`), 'utf8'); } catch { return par('TICKET_ILEGIVEL'); }
    if (t.homologacaoHumana !== undefined || (t.estado === 'COMPLETED' && aceiteDoc.test(doc))) return par('ACEITE_NAO_AUTORIZADO', 'PRESIDENTE');

    // 3. Delta do ticket: controles da esteira e enfraquecimento param antes de qualquer commit.
    let delta;
    try { delta = deltaDoTicket(raiz, t.base); } catch { return par('DELTA_ILEGIVEL'); }
    const controle = delta.arquivos.filter(tocaControle);
    if (controle.length) return par('POLITICA_NO_DELTA', 'PRESIDENTE', {arquivos: controle});
    const achados = detectarEnfraquecimento(delta.diff);
    if (achados.length) return par('ENFRAQUECIMENTO', 'PRESIDENTE', {achados});

    // 4. Publicador controlado com o escopo conferido; o resultado é classificado pelo Git, não pela mensagem.
    const headAntes = headDe(raiz);
    try {
      const r = publicar({raiz, demanda, ticket, escopo: delta.arquivos});
      esperado = r.commit;
      publicados++;
      return {acao: 'PUBLICADO', commit: r.commit, estado: r.estado};
    } catch (e) {
      const erro = String(e?.message ?? e).slice(0, 200);
      const head = headDe(raiz);
      if (head && head === headAntes && head === t.base) return par('PUBLICACAO_RECUSADA', 'OPERADOR', {erro});
      return par('RECUPERACAO', 'OPERADOR', {recuperacao: true, erro, commit: head, remoto: remotoDe(raiz)});
    }
  };
}
