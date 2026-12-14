#!/usr/bin/env node
/** Publicação restrita, após o portão do ticket. Nenhum deploy, merge ou force. */
import { readFileSync, existsSync } from 'node:fs';
import { resolve, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { arquivosAlterados, calcularFingerprint, verificarFingerprint, verificarEntrega, gatilhoQg2 } from './qg.mjs';

const raizPadrao = fileURLToPath(new URL('../../', import.meta.url));
const sha = /^[a-f0-9]{40}$/;
const falhar = m => { throw new Error(m); };
const json = p => JSON.parse(readFileSync(p, 'utf8'));
const pass = v => v === 'PASS' || v?.status === 'PASS';
const nomeValido = /^[a-zA-Z0-9][a-zA-Z0-9._-]*$/;
const normalizar = p => p.replaceAll('\\', '/');
const calcularMetadados = (raiz,arquivos,cfg) => calcularFingerprint(raiz,arquivos,cfg.fingerprint?.ignorar ?? []).porArquivo;

/** Marca do ambiente das sessões do orquestrador: nelas quem publica é o controlador, nunca a sessão. */
export const MARCA_SESSAO = 'ESTEIRA_SESSAO_ORQUESTRADA';

export function publicarTicket({ raiz = raizPadrao, demanda, ticket, verificarApenas = false, escopo }) {
  if (process.env[MARCA_SESSAO]) falhar('Sessão orquestrada não publica: a publicação é do controlador.');
  if (!nomeValido.test(demanda ?? '') || !nomeValido.test(ticket ?? '')) falhar('Identificador de demanda/ticket inválido.');
  raiz = resolve(raiz);
  const git = (...args) => {
    const r = spawnSync('git', args, {cwd: raiz, encoding:'utf8', maxBuffer: 16*1024*1024});
    if (r.status !== 0) falhar(`Git recusou ${args[0]}: ${r.error?.message ?? r.stderr?.trim() ?? 'erro'}. Não forçar; reconciliar a causa.`);
    return r.stdout;
  };
  const lista = (...args) => git(...args).split('\0').filter(Boolean).map(normalizar);
  if (git('branch','--show-current').trim() !== 'develop') falhar('Publicação automática permitida apenas na branch develop.');
  const cfg = json(resolve(raiz,'esteira.config.json'));
  // A política do commit corrente (não uma edição ainda não validada) autoriza o destino.
  const cfgHead = JSON.parse(git('show','HEAD:esteira.config.json'));
  const origens = cfgHead.publicacao?.origensPermitidas;
  const urls = [git('remote','get-url','origin').trim(), ...git('remote','get-url','--push','--all','origin').trim().split(/\r?\n/)];
  if (!Array.isArray(origens) || !urls.every(u => origens.includes(u)) || urls.length !== 2) falhar('Origin de leitura/publicação não corresponde ao destino aprovado.');
  const {demanda:d} = json(resolve(raiz,cfg.estado));
  const t = d?.ticketAtivo;
  if (d?.id !== demanda || t?.ticket !== ticket || !['COMPLETED','PENDING_HUMAN'].includes(t.estado)) falhar('Ticket ativo não está concluído tecnicamente.');
  if (d.aprovacao?.status !== 'APROVADA' && d.aprovacao?.status !== 'DOCUMENTADA') falhar('Demanda sem aprovação registrada.');
  if (!sha.test(d.referenciaBase ?? '') || !sha.test(t.base ?? '')) falhar('Base imutável da demanda/ticket ausente.');
  if ((d.bloqueios ?? []).length) falhar('Demanda possui bloqueios não resolvidos.');
  const v = d.verificacao ?? {};
  if (!pass(v.qg1) || v.qg1.base !== t.base || !verificarFingerprint({raiz,demanda,perfil:'qg1'}).ok) falhar('QG-1 do ticket ausente, inválido ou divergente.');
  if (!pass(t.verificador) || t.verificadorFingerprint !== v.qg1.fingerprint) falhar('Verificador PASS sem fingerprint correspondente ao QG-1.');
  const pasta = normalizar(d.tickets ?? '');
  const caminhoTicket = normalizar(`${pasta.replace(/\/$/,'')}/${ticket}.md`);
  const caminhoValido = p => typeof p==='string' && p===normalizar(p) && !p.startsWith('/') && !p.split('/').some(s=>s==='..'||s==='.'||!s) && !p.includes(':');
  if (!caminhoValido(caminhoTicket) || !pasta.startsWith('docs/esteira/tickets/') || !existsSync(resolve(raiz,caminhoTicket))) falhar('Caminho de ticket inválido.');
  const doc = readFileSync(resolve(raiz,caminhoTicket),'utf8');
  const fechamento = t.fechaEntrega===true || /^\*\*Fecha entrega:\*\*\s*sim\b/im.test(doc);
  if (fechamento) {
    if (!v.qg2?.entrega || !verificarEntrega({raiz,demanda}).ok) falhar('QG-2 de entrega ausente ou divergente.');
    const qg3 = t.qg3Obrigatorio!==false || /^\*\*QG-3 obrigatório:\*\*\s*sim\b/im.test(doc);
    if (qg3 && (!v.qg2.integral || !v.qg3?.entrega || !v.qg3.integral || !verificarFingerprint({raiz,demanda,perfil:'qg3'}).ok)) falhar('QG-2/QG-3 integrais obrigatórios não comprovados.');
    if (t.estado==='COMPLETED' && (t.aceiteHumanoObrigatorio!==false || /^\*\*Aceite humano obrigatório:\*\*\s*sim\b/im.test(doc)) && !pass(t.homologacaoHumana)) falhar('Aceite humano final ainda não registrado. Use PENDING_HUMAN para publicar candidato técnico validado, não para fechar a demanda.');
  } else if (gatilhoQg2({raiz,baseTicket:t.base}).qg2NoTicket) {
    if (v.qg2?.base !== t.base || !verificarFingerprint({raiz,demanda,perfil:'qg2'}).ok) falhar('QG-2 próprio obrigatório ausente ou divergente.');
  }
  const msg = t.mensagemCommit;
  if (typeof msg!=='string' || !msg.trim() || msg.trim()==='N/A') falhar('Mensagem de commit ausente.');
  if (!Array.isArray(t.arquivos) || !t.arquivos.every(caminhoValido)) falhar('Liste arquivos exatos no ticket (sem diretórios/curingas).');
  const permitido = new Set([...t.arquivos, normalizar(cfg.estado), caminhoTicket, 'docs/esteira/REGISTRO.md']);
  const proibido = p => /(?:^|\/)(?:\.env(?:\.|$)|backups(?:\/|$)|\.git(?:\/|$))/i.test(p) || /\.(?:pem|key|p12|pfx|sql|dump|bak)$/i.test(p);
  const fora = arquivosAlterados(raiz,t.base).filter(p=>!permitido.has(p)||proibido(p));
  if (fora.length) falhar(`Alterações fora do escopo do ticket: ${fora.join(', ')}`);
  if (escopo !== undefined) {
    // Escopo explícito do controlador: o delta publicado é exatamente o que ele conferiu.
    if (!Array.isArray(escopo) || !escopo.every(caminhoValido)) falhar('Escopo explícito inválido.');
    const alterados = arquivosAlterados(raiz,t.base);
    if (alterados.length!==new Set(escopo).size || alterados.some(p=>!escopo.includes(p))) falhar('Delta difere do escopo conferido pelo controlador; não publicar.');
  }
  const head = git('rev-parse','HEAD').trim();
  const sujo = arquivosAlterados(raiz,head);
  const msgAceite = `docs(esteira): registrar aceite ${demanda} ${ticket}`;
  const msgHead = git('log','-1','--format=%B').trim();
  const candidatoAnterior = head!==t.base && git('rev-parse','HEAD^').trim()===t.base && msgHead===msg.trim();
  const aceiteAnterior = fechamento && head!==t.base && msgHead===msgAceite &&
    git('rev-parse','HEAD^^').trim()===t.base && git('log','-1','--format=%B','HEAD^').trim()===msg.trim();
  const somenteMetadados = fechamento && candidatoAnterior && t.estado==='COMPLETED' && pass(t.homologacaoHumana) && sujo.length>0 &&
    !Object.keys(calcularMetadados(raiz,sujo,cfg)).length &&
    JSON.parse(git('show',`HEAD:${cfg.estado}`)).demanda.ticketAtivo.estado==='PENDING_HUMAN';
  if (lista('diff','--cached','--name-only','-z').length) falhar('Índice já contém alterações; não publicar staging alheio.');
  // HEAD deve ser a base do ticket ou exatamente o commit dele, para retry sem duplicação.
  if (head!==t.base && !candidatoAnterior && !aceiteAnterior) falhar('HEAD mudou desde o ticket; não publicar commits alheios.');
  if (head!==t.base && sujo.length && !somenteMetadados) falhar('Commit do ticket já existe; somente registro de aceite final em metadados ignorados pode ser publicado sem nova validação.');
  if (head===t.base && !sujo.length) falhar('Não há alterações para publicar.');
  if (verificarApenas) return {ok:true,demanda,ticket,arquivos:sujo,head};
  const remoto=git('ls-remote','--exit-code','origin','refs/heads/develop').trim().split(/\s+/)[0];
  if (remoto!==t.base && remoto!==head && !(aceiteAnterior && remoto===git('rev-parse','HEAD^').trim())) falhar('develop remota avançou; não force nem integre automaticamente.');
  if (head===t.base || somenteMetadados) {
    // paths passados como argumentos literais, não use add -A global nem --no-verify.
    git('--literal-pathspecs','add','--',...sujo);
    git('commit','-m',somenteMetadados?msgAceite:msg);
  }
  const publicado=git('rev-parse','HEAD').trim();
  if (git('status','--porcelain').trim()) falhar('Árvore mudou durante o commit; não publicar.');
  if (remoto!==publicado) git('-c','remote.origin.mirror=false','-c','push.followTags=false','push','--no-force','--no-follow-tags','origin','HEAD:refs/heads/develop');
  return {ok:true,demanda,ticket,commit:publicado,branch:'develop',estado:t.estado};
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    const args=process.argv.slice(2);
    if (args.length!==4 || args[0]!=='--demanda' || args[2]!=='--ticket') falhar('Uso: node scripts/esteira/publicar-ticket.mjs --demanda <id> --ticket <slug>');
    console.log(JSON.stringify(publicarTicket({demanda:args[1],ticket:args[3]}),null,2));
  } catch(e) { console.error(e.message); process.exitCode=1; }
}
