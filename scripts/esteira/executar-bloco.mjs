// Execução de bloco da EST-V3 (T02): lock exclusivo, journal atômico e contagem antes de invocar.
// O executor é injetado: o executor falso dos testes ou o adaptador de sessão (sessoes.mjs, T04).
// Publicação só pelo publicador injetado do controlador (publicacao.mjs, T05), registrada no journal
// antes de chamar. Nada aqui libera lock alheio. Em timeout, Ctrl+C ou falha da sessão, a árvore de
// processos dela é encerrada (arvore-processos.mjs), e confirmar que nada dela segue vivo é condição
// de qualquer retomada. A única repetição automática é a retomada única depois de TIMEOUT
// (retomadaPermitida), com as condições conferidas pelo controlador.
import {execFileSync} from 'node:child_process';
import {arvoreReal, mesmaIdentidade, pidsDaFotografia, processoExecutavel} from './arvore-processos.mjs';
import {randomUUID, createHash} from 'node:crypto';
import {closeSync, fsyncSync, mkdirSync, openSync, readFileSync, readdirSync, renameSync, rmSync, writeSync} from 'node:fs';
import {hostname} from 'node:os';
import {dirname, join, resolve} from 'node:path';
import {congelarConfig, hashConfig, iniciarSessao, novoBloco, orcamentoDisponivel, prazoSessao, registrarCt, registrarSessao, registrarTempo, resumoBloco} from './anti-loop.mjs';
import {classificarDuvida, duvidaBemFormada, formatarPerguntaPresidente, montarCtCurto, rotearEvento} from './roteamento.mjs';

const slug = /^[a-zA-Z0-9][a-zA-Z0-9_-]{0,100}$/;
const par = (motivo, extra = {}) => ({acao: 'PARAR', motivo, destino: 'OPERADOR', ...extra});
const sha256 = (s) => createHash('sha256').update(s).digest('hex');
const LOCK = 'lock', JOURNAL = 'journal.json';

/**
 * Pasta do controlador, comum a todos os worktrees do repositório: `.esteira-local/orquestrador/`
 * ao lado do diretório Git comum (o checkout principal).
 */
export function dirOrquestrador(cwd = process.cwd()) {
  const comum = execFileSync('git', ['rev-parse', '--path-format=absolute', '--git-common-dir'], {cwd, encoding: 'utf8', timeout: 10_000, windowsHide: true}).trim();
  return resolve(dirname(comum), '.esteira-local', 'orquestrador');
}

// ---------------------------------------------------------------- lock

export function lerLock(dir) {
  try { return JSON.parse(readFileSync(join(dir, LOCK), 'utf8')); } catch (e) { return e.code === 'ENOENT' ? null : {ilegivel: true}; }
}

/**
 * Lock exclusivo por criação atômica (O_EXCL). Lock existente nunca é removido aqui, nem com PID
 * morto ou reutilizado: quem libera é a própria execução ou o humano, por `recuperar`.
 */
export function adquirirLock(dir, {execucaoId, agora = Date.now}) {
  mkdirSync(dir, {recursive: true});
  let fd;
  try { fd = openSync(join(dir, LOCK), 'wx'); } catch (e) {
    if (e.code === 'EEXIST') return par('LOCK_OCUPADO', {dono: lerLock(dir)});
    throw e;
  }
  try {
    writeSync(fd, JSON.stringify({execucaoId, pid: process.pid, host: hostname(), inicio: new Date(agora()).toISOString()}));
    fsyncSync(fd);
  } finally { closeSync(fd); }
  return {acao: 'SEGUIR'};
}

/** Libera só o lock da própria execução (conferido pelo execucaoId gravado). */
export function liberarLock(dir, {execucaoId}) {
  const dono = lerLock(dir);
  if (!dono) return par('SEM_LOCK');
  if (dono.execucaoId !== execucaoId) return par('LOCK_DE_OUTRA_EXECUCAO', {dono});
  rmSync(join(dir, LOCK));
  return {acao: 'SEGUIR'};
}

// ---------------------------------------------------------------- journal

const integridade = (j) => 'sha256:' + sha256(JSON.stringify(j));

/** null se não há journal; {ok:false} se ilegível ou adulterado; {ok:true, journal}. */
export function lerJournal(dir) {
  let bruto;
  try { bruto = readFileSync(join(dir, JOURNAL), 'utf8'); } catch (e) { if (e.code === 'ENOENT') return null; throw e; }
  try {
    const {integridade: hash, ...journal} = JSON.parse(bruto);
    return hash === integridade(journal) ? {ok: true, journal} : {ok: false};
  } catch { return {ok: false}; }
}

/** Escrita atômica: arquivo temporário com fsync e rename sobre o journal. */
export function gravarJournal(dir, journal) {
  const tmp = join(dir, `${JOURNAL}.${process.pid}.${randomUUID()}.tmp`);
  const fd = openSync(tmp, 'wx');
  try {
    writeSync(fd, JSON.stringify({...journal, integridade: integridade(journal)}, null, 1));
    fsyncSync(fd);
  } finally { closeSync(fd); }
  for (let tentativa = 0; ; tentativa++) {
    try { renameSync(tmp, join(dir, JOURNAL)); return; } catch (e) {
      // Windows: antivírus/indexador pode segurar o destino por instantes.
      if (tentativa >= 4 || !['EPERM', 'EBUSY', 'EACCES'].includes(e.code)) { rmSync(tmp, {force: true}); throw e; }
      Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 25 * (tentativa + 1));
    }
  }
}

export const temporariosDoJournal = (dir) => readdirSync(dir).filter((f) => f.startsWith(JOURNAL + '.') && f.endsWith('.tmp'));

// ---------------------------------------------------------------- invocação

const vivo = (pid) => processoExecutavel(pid);

/**
 * Invoca o executor com prazo e cancelamento cooperativo. Em timeout, Ctrl+C ou falha: fotografa a
 * árvore dos filhos registrados, encerra-a (`taskkill /T /F` no Windows, grupo nos demais), sinaliza
 * o executor, espera `msGraca` e consulta a árvore pelo PID raiz e pelos PIDs conhecidos.
 * `encerrado`: o executor terminou. `confirmado`: a consulta respondeu (sem ela, nada se confirma).
 * `conhecidos`: raízes e fotografia, guardados no journal para a recuperação humana reconsultar.
 */
function identidadesDeFoto(foto) {
  return Array.isArray(foto) ? foto.filter((x) => x && typeof x === 'object' && x.inicio != null && x.inicio !== '') : [];
}

function raizesComIdentidade(raizes, registradas, atuais) {
  return raizes.filter((r) => {
    const reg = registradas.find((i) => i.pid === r);
    if (!reg) return false;
    const atual = (atuais ?? []).find((i) => i.pid === r);
    return !atual || mesmaIdentidade(atual, reg);
  });
}

function todasRaizesIdentificadas(raizes, registradas) {
  return raizes.every((r) => registradas.some((i) => i.pid === r && i.inicio != null && i.inicio !== ''));
}

async function invocar(executor, ctx, {msSessao, sinal, msGraca, arvore}) {
  const filhos = [];
  const registradas = [];
  const registrarFilho = (pid) => {
    if (!Number.isSafeInteger(pid) || pid <= 0) return;
    filhos.push(pid);
    for (let i = 0; i < 8; i++) {
      try {
        const foto = arvore.fotografar([pid]);
        const ids = identidadesDeFoto(foto);
        if (ids.some((x) => x.pid === pid)) {
          registradas.push(...ids);
          return;
        }
      } catch { /* tenta de novo; sem identidade não se sinaliza */ }
      Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 25);
    }
  };
  const cancelar = new AbortController();
  const execucao = Promise.resolve()
    .then(() => executor({...ctx, sinal: cancelar.signal, registrarFilho}))
    .then((valor) => ({tipo: 'RESULTADO', valor}), () => ({tipo: 'FALHA_EXECUTOR'}));
  let encerrado = false;
  execucao.then(() => { encerrado = true; });
  let prazo, aoInterromper;
  const corrida = [execucao, new Promise((r) => { prazo = setTimeout(() => r({tipo: 'TIMEOUT'}), msSessao); })];
  if (sinal) corrida.push(new Promise((r) => { aoInterromper = () => r({tipo: 'INTERROMPIDO_EM_SESSAO'}); sinal.addEventListener('abort', aoInterromper, {once: true}); }));
  let saida = await Promise.race(corrida);
  clearTimeout(prazo);
  if (aoInterromper) sinal.removeEventListener('abort', aoInterromper);
  const conhecidosIniciais = () => [...new Set(filhos)];
  if (saida.tipo === 'RESULTADO') {
    if (!filhos.length) return {...saida, encerrado, confirmado: true, conhecidos: [], identidades: [], vivos: []};
    if (!registradas.length || !todasRaizesIdentificadas([...new Set(filhos)], registradas)) {
      return {...saida, tipo: 'RESULTADO', encerrado, confirmado: false, conhecidos: conhecidosIniciais(), identidades: [...registradas], vivos: filhos.filter(vivo)};
    }
    // Conclusão só com a árvore inteira ausente: descendentes e grupo, pela identidade registrada.
    let vivosResultado = null;
    try { vivosResultado = arvore.vivos([...new Set(filhos)], registradas); } catch { vivosResultado = null; }
    if (!Array.isArray(vivosResultado)) {
      return {...saida, encerrado, confirmado: false, conhecidos: conhecidosIniciais(), identidades: [...registradas], vivos: filhos.filter(vivo)};
    }
    if (!vivosResultado.length) return {...saida, encerrado, confirmado: true, conhecidos: conhecidosIniciais(), identidades: [...registradas], vivos: []};
    saida = {tipo: 'FILHO_SOBREVIVENTE'};
  }
  const raizes = [...new Set(filhos)];
  let fotografia = [...registradas];
  if (raizes.length) {
    let atuais = null;
    try { atuais = arvore.fotografar(raizes); } catch { atuais = null; }
    if (atuais == null) {
      fotografia = [...registradas];
    } else {
      const atuaisId = identidadesDeFoto(atuais);
      const ainda = raizesComIdentidade(raizes, registradas, atuaisId);
      fotografia = [
        ...registradas.filter((reg) => ainda.includes(reg.pid) || !raizes.includes(reg.pid)),
        ...atuaisId.filter((a) => {
          const reg = registradas.find((i) => i.pid === a.pid);
          return !!reg && mesmaIdentidade(a, reg) && (ainda.includes(a.pid) || ainda.some((r) => a.pgid === r) || !raizes.includes(a.pid));
        }),
      ];
    }
    if (fotografia.length && todasRaizesIdentificadas(raizes, registradas)) {
      try { arvore.encerrar(raizes, fotografia); } catch { /* a confirmação decide */ }
    }
  }
  cancelar.abort();
  let graca;
  await Promise.race([execucao, new Promise((r) => { graca = setTimeout(r, msGraca); })]);
  clearTimeout(graca);
  const conhecidos = [...new Set([...raizes, ...pidsDaFotografia(fotografia), ...filhos])];
  const identidades = identidadesDeFoto(fotografia);
  if (!conhecidos.length) return {...saida, encerrado, confirmado: true, conhecidos, identidades, vivos: []};
  let vivos = null;
  if (!todasRaizesIdentificadas(raizes, identidades.length ? identidades : registradas)) vivos = null;
  else {
    try { vivos = arvore.vivos([...new Set(filhos)], identidades.length ? identidades : registradas); } catch { vivos = null; }
  }
  const confirmado = Array.isArray(vivos);
  return {...saida, encerrado, conhecidos, identidades, confirmado, vivos: confirmado ? vivos : conhecidos.filter(vivo)};
}

const STATUS = ['SUCESSO', 'FAIL', 'BLOCKED', 'COTA', 'NEEDS_DECISION', 'INCONCLUSIVO', 'DUVIDA'];
const MOTIVO = /^[A-Z][A-Z0-9_]{2,40}$/;
/** Resultado do executor é dado: só status fechado e lista de falhas; nada vira comando. */
function resultadoValido(v) {
  if (!v || typeof v !== 'object' || Array.isArray(v) || !STATUS.includes(v.status)) return false;
  if (v.status === 'COTA') return true;
  // Dúvida lida de `ticketAtivo.duvida`: objeto; forma e tema conferidos em tratarDuvida.
  if (v.status === 'DUVIDA') return !!v.duvida && typeof v.duvida === 'object' && !Array.isArray(v.duvida);
  // Parada lida do estado pelo adaptador: motivo de lista fechada em maiúsculas, nunca texto livre.
  if (v.status === 'NEEDS_DECISION' || v.status === 'INCONCLUSIVO') return MOTIVO.test(v.motivo ?? '');
  if (v.herdada !== undefined && (v.status !== 'SUCESSO' || !Array.isArray(v.herdada?.checagens) || typeof v.herdada.proposta !== 'string')) return false;
  const falhas = v.evidencia?.falhas;
  if (!Array.isArray(falhas)) return false;
  if (v.status === 'SUCESSO') return falhas.length === 0;
  if (v.status === 'FAIL') return falhas.length > 0;
  return falhas.some((f) => f?.status === 'BLOCKED');
}

// ---------------------------------------------------------------- bloco

const iguais = (a, b) => Array.isArray(a) && Array.isArray(b) && a.length === b.length && a.every((x, i) => x === b[i]);

/** Dependências dentro do plano: {ticket: [tickets anteriores do plano]}; null se fora do formato. */
function dependenciasValidas(dep, plano) {
  if (dep === undefined) return {};
  if (!dep || typeof dep !== 'object' || Array.isArray(dep)) return null;
  for (const [t, lista] of Object.entries(dep)) {
    if (!plano.includes(t) || !Array.isArray(lista) || !lista.every((x) => plano.indexOf(x) > -1 && plano.indexOf(x) < plano.indexOf(t))) return null;
  }
  return dep;
}

/**
 * Dúvida gravada pela sessão orquestrada (etapa 6b), classificada por regra fixa (classificarDuvida)
 * sobre o ticket lido pelo controlador. Devolve a parada, ou null com o próximo passo no journal:
 * DECIDIR_NO_TICKET → nova sessão de desenvolvimento que decide e registra; CT_CURTO → sessão de
 * Conselho com o CT montado (conta no teto de CT do ticket); PRESIDENTE → pergunta formatada.
 */
function tratarDuvida(j, estado, {ticket, duvida, sessaoId, lerTicket}) {
  if (!duvidaBemFormada(duvida)) return par('DUVIDA_INVALIDA');
  let texto = null;
  try { texto = typeof lerTicket === 'function' ? lerTicket(ticket) : null; } catch { texto = null; }
  if (typeof texto !== 'string') return par('TICKET_ILEGIVEL');
  const c = classificarDuvida({ticket: texto, duvida});
  if (c.saida === 'PARAR') return par(MOTIVO.test(c.motivo ?? '') ? c.motivo : 'DUVIDA_INVALIDA');
  // Mesmo tema já tratado neste ticket: a resposta anterior não resolveu; não reabrir em laço.
  const historico = (j.duvidas ??= []);
  if (historico.some((h) => h.ticket === ticket && h.temaId === duvida.temaId)) return par('DUVIDA_REPETIDA', {ticket, temaId: duvida.temaId});
  historico.push({ticket, sessaoId, temaId: duvida.temaId, saida: c.saida, ...(c.motivo ? {motivo: c.motivo} : {})});
  if (c.saida === 'PRESIDENTE') {
    return {...par(c.motivo), destino: 'PRESIDENTE', ticket, pergunta: formatarPerguntaPresidente({ticket, duvida, motivo: c.motivo}),
      opcoes: duvida.opcoes.map((o) => o.trim()), requisito: {...duvida.requisito, linhas: [...duvida.requisito.linhas]}};
  }
  if (c.saida === 'DECIDIR_NO_TICKET') {
    const autorizados = ((j.autorizados ??= {})[ticket] ??= []);
    if (!autorizados.includes(duvida.temaId)) autorizados.push(duvida.temaId);
    j.instrucao = {tipo: 'DECIDIR_DUVIDA', temaId: duvida.temaId};
    j.proximoPapel = 'DEV';
    return null;
  }
  if (c.saida === 'CT_CURTO') {
    const ct = montarCtCurto({ticket, pergunta: duvida.texto, opcoes: duvida.opcoes, requisito: duvida.requisito, dono: c.dono,
      areasAfetadas: (c.pareceres ?? []).filter((a) => a !== c.dono), criaPadrao: false, pareceresValidos: []});
    if (ct.acao === 'PARAR') return par('CT_INVALIDO');
    const limite = registrarCt(estado, ticket);
    if (limite.acao === 'PARAR') return limite;
    const numero = estado.porTicket[ticket].ct;
    j.ctPendente = {ticket, numero, temaId: duvida.temaId, ct: {...ct, numero, temaId: duvida.temaId, ...(c.papelDono ? {papelDono: c.papelDono} : {})}};
    (j.cts ??= []).push({ticket, numero, temaId: duvida.temaId, dono: ct.dono, pareceres: ct.pareceres, status: 'ABERTO'});
    j.proximoPapel = 'CONSELHO';
    return null;
  }
  // ESTEIRA_VIGENTE (ticket perdeu a faixa) e DIAGNOSTICO_TECNICO não continuam no bloco.
  return par(c.saida === 'ESTEIRA_VIGENTE' ? 'SEM_FAIXA_DELEGADA' : 'DIAGNOSTICO_TECNICO');
}

/**
 * Retomada automática única depois de TIMEOUT do próprio controlador: só para sessão de
 * desenvolvimento, com o executor encerrado e a árvore de processos da sessão confirmada encerrada
 * (consulta respondida e nenhum PID vivo), nenhuma retomada anterior do
 * ticket, nenhuma publicação do ticket no journal, orçamento para mais uma sessão e alterações do
 * working tree só no escopo do ticket (conferidas por `escopoRetomada`, injetado; ausente = não).
 * Qualquer condição falsa mantém a parada para o humano.
 */
function retomadaPermitida(j, estado, {saida, ticket, papel, escopoRetomada}) {
  if (saida.tipo !== 'TIMEOUT' || papel !== 'DEV' || !saida.encerrado || saida.confirmado !== true || saida.vivos.length) return false;
  if ((j.retomadas ?? []).some((r) => r.ticket === ticket)) return false;
  if ((j.publicacoes ?? []).some((p) => p.ticket === ticket) || j.ultimaAcao?.tipo !== 'INVOCAR') return false;
  if (!orcamentoDisponivel(estado, ticket)) return false;
  try { return typeof escopoRetomada === 'function' && escopoRetomada({ticket}) === true; } catch { return false; }
}

const DESTINOS = ['OPERADOR', 'PRESIDENTE'];
/**
 * Aplica ao journal o resultado do publicador do controlador (T05). Devolve a parada, ou null para
 * seguir. Commit possível sem push confirmado vira RECUPERACAO (efeito desconhecido, lock mantido).
 */
function aplicarPublicacao(j, r) {
  const u = j.ultimaAcao;
  if (r?.acao === 'PUBLICADO' && /^[a-f0-9]{40}$/.test(r.commit ?? '') && ['COMPLETED', 'PENDING_HUMAN'].includes(r.estado)) {
    u.status = 'CONFIRMADA';
    u.commit = r.commit;
    (j.publicacoes ??= []).push({ticket: u.ticket, commit: r.commit, estado: r.estado, em: u.em});
    j.posicao++;
    j.proximoPapel = 'DEV';
    j.instrucao = null;
    // Candidato com aceite humano pendente não libera os dependentes do plano.
    const dependentes = j.plano.slice(j.posicao).filter((x) => (j.dependencias?.[x] ?? []).includes(u.ticket));
    if (r.estado === 'PENDING_HUMAN' && dependentes.length) return {parada: {...par('ACEITE_HUMANO_PENDENTE'), destino: 'PRESIDENTE', ticket: u.ticket, dependentes}};
    return null;
  }
  if (r?.acao === 'PARAR' && MOTIVO.test(r.motivo ?? '') && DESTINOS.includes(r.destino) && !r.recuperacao) {
    u.status = 'RECUSADA';
    const {acao, motivo, destino} = r;
    const extra = Object.fromEntries(['achados', 'arquivos', 'checagens', 'erro'].filter((k) => r[k] !== undefined).map((k) => [k, r[k]]));
    return {parada: {acao, motivo, destino, ...extra}};
  }
  u.status = 'DESCONHECIDA';
  return {parada: {...par('RECUPERACAO'), ...(typeof r?.erro === 'string' ? {erro: r.erro} : {})}, recuperacao: true};
}

/**
 * Executa um bloco de tickets em sequência, uma sessão por vez, retomando do journal se existir.
 * Ordem por sessão: confere tetos → contabiliza → grava journal (INICIADA) → invoca → grava resultado.
 * `aoMarcar` é ponto de injeção de falhas para testes (ANTES_DE_INVOCAR, DEPOIS_DE_INVOCAR).
 * `escopoRetomada({ticket})` confere, depois de um TIMEOUT, se a árvore só mudou no escopo do ticket.
 */
export async function executarBloco(opcoes = {}) {
  const {dir, tickets, executor, publicar, lerTicket, limites = {}, sinal, agora = Date.now, msGraca = 2_000, confirmarAmbiente = () => false, escopoRetomada, arvore = arvoreReal, aoMarcar = () => {}} = opcoes;
  const execucaoId = opcoes.execucaoId ?? randomUUID();
  if (typeof dir !== 'string' || typeof executor !== 'function' || (publicar !== undefined && typeof publicar !== 'function')) return par('ENTRADA_INVALIDA');
  const lock = adquirirLock(dir, {execucaoId, agora});
  if (lock.acao === 'PARAR') return lock;

  let j = null;
  const gravar = () => { j.atualizadoEm = new Date(agora()).toISOString(); gravarJournal(dir, j); };
  const sair = (r, {manterLock = false} = {}) => {
    if (!manterLock) liberarLock(dir, {execucaoId});
    return j ? {...resumoBloco(j.estado, r), execucaoId, blocoId: j.blocoId, sessoesIds: (j.sessoes ?? []).map((s) => s.sessaoId), herdadas: j.herdadas ?? [], publicacoes: j.publicacoes ?? [], duvidas: j.duvidas ?? [], cts: j.cts ?? []} : {...r, execucaoId};
  };
  const parar = (r, extra = {}) => { j.parada = {...r, ...extra}; j.fase = 'PARADA'; gravar(); return sair(j.parada, {manterLock: extra.recuperacao === true}); };

  const lido = lerJournal(dir);
  if (lido && !lido.ok) return sair(par('JOURNAL_CORROMPIDO'));
  const config = congelarConfig(limites);
  if (!config) return sair(par('CONFIG_INVALIDA'));
  if (lido) {
    j = lido.journal;
    // Configuração congelada no início do bloco: retomar exige a mesma, e a gravada não pode exceder os tetos.
    if (!congelarConfig(j.estado.config) || hashConfig(j.estado.config) !== j.configHash || j.configHash !== hashConfig(config)) {
      const r = par('CONFIG_DIVERGENTE'); j = null; return sair(r);
    }
    if (!iguais(j.plano, tickets)) { const r = par('PLANO_DIVERGENTE'); j = null; return sair(r); }
    if (['INICIADA', 'DESCONHECIDA'].includes(j.ultimaAcao?.status) || j.parada?.recuperacao) {
      // Efeito da última invocação é desconhecido: reconciliar antes de qualquer repetição.
      if (!j.parada?.recuperacao) { j.parada = par('RECUPERACAO_OBRIGATORIA', {recuperacao: true}); j.fase = 'PARADA'; gravar(); }
      return sair(par('RECUPERACAO_OBRIGATORIA', {anterior: j.parada.motivo}));
    }
    if (j.fase === 'FIM' || j.estado.parada || (j.parada && !j.parada.retomavel)) {
      return sair(par('BLOCO_ENCERRADO', {anterior: j.estado.parada ?? j.parada ?? {acao: 'FIM_BLOCO'}}));
    }
    j.parada = null;
  } else {
    if (!Array.isArray(tickets) || !tickets.length || tickets.length > 20 || !tickets.every((t) => slug.test(t ?? '')) || new Set(tickets).size !== tickets.length) {
      return sair(par('PLANO_INVALIDO'));
    }
    const dependencias = dependenciasValidas(opcoes.dependencias, tickets);
    if (!dependencias) return sair(par('PLANO_INVALIDO'));
    j = {versao: 1, blocoId: randomUUID(), configHash: hashConfig(config), estado: novoBloco(config), plano: [...tickets], dependencias, posicao: 0,
      proximoPapel: 'DEV', fase: 'PREFLIGHT', ultimaAcao: null, filhos: [], parada: null, recuperacoes: [], sessoes: [], herdadas: [], publicacoes: []};
    gravar();
  }

  const estado = j.estado;
  for (;;) {
    if (sinal?.aborted) return parar(par('INTERROMPIDO'), {retomavel: true});
    const ticket = j.plano[j.posicao];
    if (!ticket) { j.fase = 'FIM'; gravar(); return sair({acao: 'FIM_BLOCO'}); }
    const papel = j.proximoPapel;
    const inicio = iniciarSessao(estado, {ticket, papel});
    if (inicio.acao === 'PARAR') { j.fase = 'PARADA'; gravar(); return sair(inicio); }
    const sessaoId = randomUUID();
    j.ultimaAcao = {tipo: 'INVOCAR', execucaoId, sessaoId, ticket, papel, status: 'INICIADA', em: new Date(agora()).toISOString()};
    // Histórico de sessões: id gerado pelo controlador e passado ao motor, um por invocação.
    (j.sessoes ??= []).push({sessaoId, ticket, papel, em: j.ultimaAcao.em});
    j.fase = papel;
    gravar(); // contador persistido antes de invocar
    aoMarcar('ANTES_DE_INVOCAR');
    const t0 = agora();
    // Contexto da sessão: só valores do journal (instrução fechada, CT montado, temas autorizados).
    const ctx = {ticket, papel, sessaoId, instrucao: papel === 'DEV' ? (j.instrucao ?? {tipo: 'IMPLEMENTAR'}) : null,
      autorizados: [...(j.autorizados?.[ticket] ?? [])], ...(papel === 'CONSELHO' ? {ct: j.ctPendente?.ct ?? null} : {})};
    const saida = await invocar(executor, ctx, {msSessao: prazoSessao(estado.config, papel), sinal, msGraca, arvore});
    aoMarcar('DEPOIS_DE_INVOCAR');
    const ms = Math.max(0, agora() - t0);

    if (saida.tipo !== 'RESULTADO' || saida.confirmado !== true || saida.vivos.length) {
      // Tempo real até o encerramento (graça incluída), nunca 0, somado ao orçamento do bloco.
      const decorrido = Math.max(1, ms);
      registrarTempo(estado, decorrido);
      j.ultimaAcao.ms = decorrido;
      // Sem consulta respondida, nada está confirmado: a parada diz isso, não o tipo da saída.
      const motivo = !saida.confirmado ? 'ARVORE_NAO_CONFIRMADA' : saida.vivos.length ? 'FILHO_SOBREVIVENTE' : saida.tipo;
      Object.assign(j.sessoes.at(-1), {ms: decorrido, fim: motivo, ...(saida.conhecidos.length ? {processos: {conhecidos: saida.conhecidos, vivos: saida.vivos}} : {})});
      if (retomadaPermitida(j, estado, {saida, ticket, papel, escopoRetomada})) {
        // A sessão de retomada segue retomada.md da skill; conta sessão e tempo como qualquer outra.
        j.ultimaAcao.status = 'RETOMADA_AUTOMATICA';
        (j.retomadas ??= []).push({ticket, sessaoId, ms: decorrido, em: new Date(agora()).toISOString()});
        j.instrucao = {tipo: 'RETOMAR', anterior: j.instrucao ?? null};
        j.proximoPapel = 'DEV';
        j.filhos = [];
        j.arvore = null;
        gravar();
        continue;
      }
      j.ultimaAcao.status = 'DESCONHECIDA';
      j.filhos = saida.vivos;
      // PIDs conhecidos da sessão: a recuperação humana reconsulta a árvore antes de liberar.
      j.arvore = saida.conhecidos.length ? {conhecidos: saida.conhecidos, ...(saida.identidades?.length ? {identidades: saida.identidades} : {})} : null;
      return parar(par(motivo), {recuperacao: true, ...(saida.vivos.length ? {pids: saida.vivos} : {})});
    }
    const v = saida.valor;
    if (!resultadoValido(v)) { j.ultimaAcao.status = 'REJEITADA'; return parar(par('RESULTADO_INVALIDO')); }
    j.ultimaAcao.status = 'CONFIRMADA';
    // Retomada concluída com resultado: as sessões seguintes voltam à instrução que foi retomada.
    if (papel === 'DEV' && j.instrucao?.tipo === 'RETOMAR') j.instrucao = j.instrucao.anterior ?? null;
    if (v.status === 'COTA') return parar(par('COTA'));
    if (v.status === 'NEEDS_DECISION') {
      // Entradas citadas (ex.: decisões fora da faixa) seguem para o humano, curtas.
      const entradas = Array.isArray(v.entradas) ? v.entradas.slice(0, 10).map((x) => String(x).slice(0, 200)) : null;
      return parar({...par(v.motivo), destino: 'PRESIDENTE', ...(entradas ? {entradas} : {})});
    }
    if (v.status === 'INCONCLUSIVO') return parar(par(v.motivo));
    if (v.status === 'DUVIDA') {
      if (papel !== 'DEV') { j.ultimaAcao.status = 'REJEITADA'; return parar(par('RESULTADO_INVALIDO')); }
      const reg = registrarSessao(estado, {ticket, papel, ms, semEvidencia: true});
      if (reg.acao === 'PARAR') { j.fase = 'PARADA'; gravar(); return sair(reg); }
      const p = tratarDuvida(j, estado, {ticket, duvida: v.duvida, sessaoId, lerTicket});
      if (p) { if (estado.parada) { j.fase = 'PARADA'; gravar(); return sair(p); } return parar(p); }
      gravar();
      continue;
    }
    const reg = registrarSessao(estado, {ticket, papel, ms, evidencia: v.evidencia});
    if (reg.acao === 'PARAR') { j.fase = 'PARADA'; gravar(); return sair(reg); }

    if (papel === 'CONSELHO') {
      // CT respondido: o adaptador já conferiu resposta, fonte dona e ticket e limpou a dúvida.
      if (v.status !== 'SUCESSO' || !j.ctPendente || j.ctPendente.ticket !== ticket) return parar(par('CT_SEM_RESPOSTA'));
      const autorizados = ((j.autorizados ??= {})[ticket] ??= []);
      if (!autorizados.includes(j.ctPendente.temaId)) autorizados.push(j.ctPendente.temaId);
      const registro = j.cts.find((c) => c.ticket === ticket && c.numero === j.ctPendente.numero);
      if (registro) registro.status = 'RESPONDIDO';
      j.ctPendente = null;
      j.instrucao = {tipo: 'IMPLEMENTAR'};
      j.proximoPapel = 'DEV';
    } else if (papel === 'DIAGNOSTICO') {
      // Diagnóstico só devolve ao desenvolvimento com o ambiente restabelecido; senão, parada operacional.
      if (v.status !== 'SUCESSO') return parar(par('AMBIENTE_INDISPONIVEL'));
      j.proximoPapel = 'DEV';
    } else if (v.status === 'BLOCKED') {
      // Só a checagem confiável do controlador confirma ambiente; a palavra do agente não basta.
      const rota = rotearEvento({tipo: 'GATE', status: 'BLOCKED', ambienteConfirmado: confirmarAmbiente(v.evidencia) === true});
      if (rota.acao === 'PARAR') return parar(par(rota.motivo));
      j.proximoPapel = 'DIAGNOSTICO';
    } else if (v.status === 'SUCESSO') {
      // FALHA_HERDADA: o ticket segue; a proposta de correção fica registrada para a triagem.
      if (v.herdada) (j.herdadas ??= []).push({ticket, sessaoId, checagens: v.herdada.checagens, proposta: v.herdada.proposta});
      if (publicar) {
        // T05: a publicação é uma ação do controlador, gravada como INICIADA antes de chamar.
        j.ultimaAcao = {tipo: 'PUBLICAR', execucaoId, sessaoId, ticket, papel, status: 'INICIADA', em: new Date(agora()).toISOString()};
        j.fase = 'PUBLICAR';
        gravar();
        aoMarcar('ANTES_DE_PUBLICAR');
        let r;
        try { r = await publicar({ticket, sessaoId}); } catch { r = null; }
        const p = aplicarPublicacao(j, r);
        if (p) return parar(p.parada, p.recuperacao ? {recuperacao: true} : {});
      } else {
        j.posicao++;
        j.proximoPapel = 'DEV';
        j.instrucao = null;
      }
    }
    gravar();
  }
}

/**
 * Ação humana explícita depois de crash, timeout, Ctrl+C ou filho sobrevivente: nomeia a execução,
 * declara o efeito da última invocação e justifica. O contador não é devolvido; com efeito
 * EXECUTADO, a evidência informada é registrada como resultado daquela sessão (sem repeti-la).
 */
export function recuperar(dir, {execucaoId, efeito, evidencia, justificativa, agora = Date.now, arvore = arvoreReal} = {}) {
  if (typeof justificativa !== 'string' || justificativa.trim().length < 10) return par('JUSTIFICATIVA_AUSENTE');
  if (!['NAO_EXECUTADO', 'EXECUTADO'].includes(efeito)) return par('ENTRADA_INVALIDA');
  const dono = lerLock(dir);
  if (dono && dono.execucaoId !== execucaoId) return par('LOCK_DE_OUTRA_EXECUCAO', {dono});
  const lido = lerJournal(dir);
  if (!lido) return par('SEM_JOURNAL');
  if (!lido.ok) return par('JOURNAL_CORROMPIDO');
  const j = lido.journal, u = j.ultimaAcao;
  if (!u || !['INICIADA', 'DESCONHECIDA'].includes(u.status)) return par('NADA_A_RECUPERAR');
  if (u.tipo === 'PUBLICAR') return par('USAR_RECUPERAR_PUBLICACAO');
  if (u.execucaoId !== execucaoId) return par('EXECUCAO_DIVERGENTE');
  // Árvore da sessão reconsultada pelos PIDs conhecidos e seus descendentes; sem resposta, não libera.
  const conhecidos = [...new Set([...(j.arvore?.conhecidos ?? []), ...(j.filhos ?? [])])];
  const identidades = identidadesDeFoto(j.arvore?.identidades);
  let vivos = [];
  if (conhecidos.length) {
    const filhos = [...new Set(j.filhos ?? [])];
    if (!identidades.length || (filhos.length && !todasRaizesIdentificadas(filhos, identidades))) {
      return par('ARVORE_NAO_CONFIRMADA', {pids: conhecidos});
    }
    try { vivos = arvore.vivos(filhos.length ? filhos : conhecidos, identidades); } catch { vivos = null; }
  }
  if (!Array.isArray(vivos)) return par('ARVORE_NAO_CONFIRMADA', {pids: conhecidos});
  if (vivos.length) return par('FILHO_SOBREVIVENTE', {pids: vivos});
  if (!dono) {
    const lock = adquirirLock(dir, {execucaoId, agora});
    if (lock.acao === 'PARAR') return lock;
  }
  if (efeito === 'EXECUTADO') {
    const v = {status: evidencia?.falhas?.length ? 'FAIL' : 'SUCESSO', evidencia};
    if (!resultadoValido(v)) { liberarLock(dir, {execucaoId}); return par('EVIDENCIA_INVALIDA'); }
    // Tempo já somado no encerramento (u.ms); sem registro, duração desconhecida: conta o prazo inteiro.
    const reg = registrarSessao(j.estado, {ticket: u.ticket, papel: u.papel, ms: u.ms !== undefined ? 0 : prazoSessao(j.estado.config, u.papel), evidencia});
    if (reg.acao !== 'PARAR' && v.status === 'SUCESSO') { if (u.papel === 'DEV') j.posicao++; j.proximoPapel = 'DEV'; }
  }
  u.status = 'RECONCILIADA_' + efeito;
  j.filhos = [];
  j.arvore = null;
  j.parada = null;
  j.fase = j.estado.parada ? 'PARADA' : 'RECUPERADA';
  j.recuperacoes.push({em: new Date(agora()).toISOString(), execucaoId, efeito, justificativa: justificativa.trim().slice(0, 500)});
  j.atualizadoEm = new Date(agora()).toISOString();
  gravarJournal(dir, j);
  liberarLock(dir, {execucaoId});
  return {acao: 'RECUPERADO', parada: j.estado.parada};
}

/**
 * Ação humana depois de uma publicação interrompida ou falha (RECUPERACAO): nomeia a execução,
 * justifica e chama de novo o publicador do controlador, que é idempotente — com o commit do
 * ticket já feito, só falta o push; nunca outro commit. Sucesso confirma a publicação e libera
 * o bloco para retomar; falha mantém a recuperação pendente.
 */
export async function recuperarPublicacao(dir, {execucaoId, justificativa, publicar, agora = Date.now} = {}) {
  if (typeof justificativa !== 'string' || justificativa.trim().length < 10) return par('JUSTIFICATIVA_AUSENTE');
  if (typeof publicar !== 'function') return par('ENTRADA_INVALIDA');
  const dono = lerLock(dir);
  if (dono && dono.execucaoId !== execucaoId) return par('LOCK_DE_OUTRA_EXECUCAO', {dono});
  const lido = lerJournal(dir);
  if (!lido) return par('SEM_JOURNAL');
  if (!lido.ok) return par('JOURNAL_CORROMPIDO');
  const j = lido.journal, u = j.ultimaAcao;
  if (u?.tipo !== 'PUBLICAR' || !['INICIADA', 'DESCONHECIDA'].includes(u.status)) return par('NADA_A_RECUPERAR');
  if (u.execucaoId !== execucaoId) return par('EXECUCAO_DIVERGENTE');
  if (!dono) {
    const lock = adquirirLock(dir, {execucaoId, agora});
    if (lock.acao === 'PARAR') return lock;
  }
  let r;
  try { r = await publicar({ticket: u.ticket, sessaoId: u.sessaoId}); } catch { r = null; }
  if (r?.acao !== 'PUBLICADO') {
    // Continua pendente: lock como estava, journal intocado.
    if (!dono) liberarLock(dir, {execucaoId});
    return par('RECUPERACAO_PENDENTE', {anterior: typeof r?.motivo === 'string' ? r.motivo : null, ...(typeof r?.erro === 'string' ? {erro: r.erro} : {})});
  }
  const p = aplicarPublicacao(j, r);
  u.status = 'RECONCILIADA_PUBLICADA';
  j.parada = p ? p.parada : null;
  j.fase = p ? 'PARADA' : 'RECUPERADA';
  j.recuperacoes.push({em: new Date(agora()).toISOString(), execucaoId, efeito: 'PUBLICACAO_CONCLUIDA', commit: r.commit, justificativa: justificativa.trim().slice(0, 500)});
  j.atualizadoEm = new Date(agora()).toISOString();
  gravarJournal(dir, j);
  liberarLock(dir, {execucaoId});
  return {acao: 'RECUPERADO', ticket: u.ticket, commit: r.commit, ...(p ? {parada: p.parada} : {})};
}
