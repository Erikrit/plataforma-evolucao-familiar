// Núcleo experimental de decisões em sombra. Não executa agentes, comandos nem efeitos.
export const LIMITES = Object.freeze({correcoes:3, ciclosCT:3, sessoesTicket:8, sessoesBloco:16, tickets:3, msBloco:4*60*60*1000, msSessao:30*60*1000});
const slug = /^[a-zA-Z0-9][a-zA-Z0-9_-]{0,100}$/;
const hash = /^sha256:[a-f0-9]{64}$/;
const sha = /^[a-f0-9]{40}$/;
const par = motivo => ({acao:'PARAR',motivo});
const statusDoc = text => /^\*\*Status:\*\*\s*([A-Z_]+)\b/m.exec(text)?.[1];
const numero = nome => /^([0-9]+[a-z]?)-/.exec(nome)?.[1];
const txt = v => typeof v === 'string' ? v : '';
const aprovado = d => ['APROVADA','DOCUMENTADA'].includes(d?.aprovacao?.status);

/** Indicação somente leitura. Nunca transiciona para READY nem autoriza execução. */
export function escolherSombra({estado,tickets,head,branch}) {
  const d=estado?.demanda, t=d?.ticketAtivo;
  if(branch!=='develop'||!sha.test(head??'')||!slug.test(d?.id??'')||!aprovado(d)||!sha.test(d?.referenciaBase??'')) return par('CHECKPOINT_INVALIDO');
  if(!Array.isArray(d.bloqueios)||d.bloqueios.length) return par('BLOQUEIOS');
  if(d.estado!=='IN_PROGRESS'&&d.estado!=='READY') return par('DEMANDA_NAO_ELEGIVEL');
  if(!tickets||typeof tickets!=='object'||Array.isArray(tickets)) return par('TICKETS_INVALIDOS');
  const entries=Object.entries(tickets).filter(([n])=>numero(n)).sort(([a],[b])=>a.localeCompare(b,'en',{numeric:true}));
  const byNum=new Map();
  for(const [n,doc] of entries) {
    if(!slug.test(n)||typeof doc!=='string'||byNum.has(numero(n))||!statusDoc(doc)) return par('FILA_AMBIGUA');
    byNum.set(numero(n),{n,doc,status:statusDoc(doc)});
  }
  const atual=entries.find(([n])=>n===t?.ticket);
  if(!atual||statusDoc(atual[1])!==t.estado) return par('TICKET_ATIVO_DIVERGENTE');
  if(['IN_PROGRESS','IN_VALIDATION','BLOCKED','NEEDS_DECISION','READY'].includes(t.estado)) return par('TICKET_ATIVO_NAO_ENCERRADO');
  if(!['COMPLETED','PENDING_HUMAN'].includes(t.estado)) return par('ESTADO_ATIVO_DESCONHECIDO');
  const q=d.verificacao?.qg1;
  if(q?.status!=='PASS'||!sha.test(t.base??'')||q.base!==t.base||!hash.test(q.fingerprint??'')||t.verificador!=='PASS'||t.verificadorFingerprint!==q.fingerprint||
    !Array.isArray(q.checagens)||!q.checagens.length||q.checagens.some(c=>!['PASS','NOT_APPLICABLE'].includes(c.status)||(c.status==='PASS'&&c.exit!==0))) return par('PORTOES_REGISTRADOS_INSUFICIENTES');
  // Transferências humanas só são reconhecidas em sombra quando documento e estado
  // apontam expressamente ao fechamento e o ticket de fechamento exige aceite.
  const fechamentos=[...byNum.values()].filter(x=>/^\*\*Fecha entrega:\*\*\s*sim\b/im.test(x.doc));
  const destino=fechamentos.length===1?fechamentos[0]:null;
  const fim=destino?numero(destino.n):null;
  const refFim=fim?new RegExp('\\b'+fim+'\\b'):null;
  const transferido=t.estado==='PENDING_HUMAN'&&destino&&refFim.test(txt(t.pendenciasHumanas))&&refFim.test(txt(d.proximaAcao))&&refFim.test(atual[1])&&
    /^\*\*Fecha entrega:\*\*\s*sim\b/im.test(destino.doc)&&/^\*\*Aceite humano obrigatório:\*\*\s*sim\b/im.test(destino.doc)&&
    new RegExp('vai ao roteiro do '+fim+'\\b','i').test(atual[1]);
  if(t.estado==='PENDING_HUMAN'&&!transferido) return par('ACEITE_PENDENTE');
  // Somente o sucessor imediato, sem pular pendências. Dependência com sintaxe
  // não reconhecida exige triagem; não interpretar texto livre como aprovação.
  const next=entries.find(([n])=>entries.findIndex(([x])=>x===n)>entries.findIndex(([x])=>x===t.ticket));
  if(!next) return par('SEM_SUCESSOR');
  const [nome,doc]=next, st=statusDoc(doc);
  if(!['PENDING','READY'].includes(st)) return par('SUCESSOR_NAO_ELEGIVEL');
  if(/^\*\*Fecha entrega:\*\*\s*sim\b/im.test(doc)) return par('FECHAMENTO_EXIGE_TRIAGEM');
  const deps=/^\*\*Bloqueado por:\*\*\s*([^\n]+)$/m.exec(doc)?.[1]?.trim();
  if(!deps||!/^\d+[a-z]?(?:\s*,\s*\d+[a-z]?)*$/.test(deps)) return par('DEPENDENCIA_NAO_RECONHECIDA');
  for(const n of deps.split(',').map(x=>x.trim())) if(byNum.get(n)?.status!=='COMPLETED') return par('DEPENDENCIA_NAO_CONCLUIDA');
  return {acao:'INDICAR_TRIAGEM',demanda:d.id,ticket:nome,status:st,head,anterior:t.ticket,aceiteTransferido:transferido===true,portoes:'REGISTRO_NAO_REVALIDADO',liberado:false};
}

/** Roteamento por evento observado pelo controlador, jamais pelo texto livre do agente. */
export function rotearEvento(e) {
  if(!e||typeof e!=='object'||Array.isArray(e)) return par('EVENTO_INVALIDO');
  if(e.tipo==='ACEITE'||e.tipo==='L3') return par('DECISAO_HUMANA');
  if(e.tipo==='SEGURANCA'||e.tipo==='OPERACIONAL') return par(e.tipo);
  if(e.tipo==='GATE') {
    if(e.status==='BLOCKED') return e.ambienteConfirmado===true?{acao:'DIAGNOSTICO_LOCAL'}:par('BLOQUEIO_NAO_CLASSIFICADO');
    if(e.status==='FAIL') return {acao:'DESENVOLVIMENTO'};
    if(e.status==='PASS') return {acao:'VERIFICACAO_INDEPENDENTE'};
    return par('STATUS_INVALIDO');
  }
  if(e.tipo==='GOVERNANCA') {
    if(e.nivel==='L3'||e.conflitoMaterial===true) return par('DECISAO_HUMANA');
    if(['L1','L2'].includes(e.nivel)&&e.fontesVerificadas===true&&e.conflitoMaterial===false) return {acao:'CONSELHO'};
    return par('GOVERNANCA_INCONCLUSIVA');
  }
  return par('EVENTO_DESCONHECIDO');
}

/** Replay puro de tentativas (nenhuma persistência/execução real nesta fase). */
export function simularTentativas(eventos) {
  const causas=new Map(), progresso=new Set();
  let ct=0,sessoes=0,ms=0;
  if(!Array.isArray(eventos)||eventos.length>LIMITES.sessoesBloco+1) return par('ENTRADA_INVALIDA');
  for(const e of eventos) {
    if(!e||!slug.test(e.causa??'')||!hash.test(e.progresso??'')||!['DEV','CONSELHO'].includes(e.destino)||!Number.isSafeInteger(e.ms)||e.ms<0) return par('EVENTO_INVALIDO');
    if(progresso.has(e.progresso)) return {...par('SEM_PROGRESSO'),sessoes,ct};
    if(sessoes>=LIMITES.sessoesTicket||ms+e.ms>LIMITES.msBloco||e.ms>LIMITES.msSessao) return {...par('LIMITE_SESSOES_TEMPO'),sessoes,ct};
    if(e.destino==='CONSELHO'&&ct>=LIMITES.ciclosCT) return {...par('LIMITE_CT'),sessoes,ct};
    if((causas.get(e.causa)??0)>=LIMITES.correcoes) return {...par('LIMITE_CAUSA'),sessoes,ct};
    progresso.add(e.progresso); causas.set(e.causa,(causas.get(e.causa)??0)+1);
    sessoes++; ms+=e.ms; if(e.destino==='CONSELHO')ct++;
  }
  return {acao:'FIM_REPLAY',sessoes,ct,causas:Object.fromEntries(causas),ms,liberado:false};
}
