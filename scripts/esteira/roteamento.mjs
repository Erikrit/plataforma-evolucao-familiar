// Núcleo experimental de decisões em sombra. Não executa agentes, comandos nem efeitos.
import {lerFaixa,normalizarTema} from './faixa-delegada.mjs';
// Tetos do piloto (ESPECIFICACAO §5): por causa, CT e sessões por ticket; sessões, tickets, tempo e
// aceites em aberto por bloco. O operador só reduz (anti-loop.mjs: congelarConfig); nada zera entre tickets.
export const LIMITES = Object.freeze({correcoes:3, ctTicket:2, sessoesTicket:6, sessoesBloco:16, tickets:3, msBloco:4*60*60*1000, msSessao:30*60*1000, aceitesAbertos:2});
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
  // FAIL do verificador volta ao desenvolvimento na mesma causa e orçamento (§5); não para o bloco.
  if(e.tipo==='VERIFICADOR') {
    if(e.status==='FAIL') return {acao:'DESENVOLVIMENTO',mesmaCausa:true};
    if(e.status==='PASS') return {acao:'VERIFICADO'};
    if(e.status==='BLOCKED') return par('VERIFICACAO_INCONCLUSIVA');
    return par('STATUS_INVALIDO');
  }
  if(e.tipo==='CT_PROPOSTA') return rotearCt(e);
  return par('EVENTO_DESCONHECIDO');
}

const ORIGENS_CT=['FALHA','VERIFICADOR_FAIL','DUVIDA'];
/** Seção `## Critérios` normalizada por linha; null se ausente. */
const criterios=doc=>{
  const t=doc.replace(/\r\n/g,'\n'), m=/^##[ \t]+Crit[ée]rios[ \t]*$/m.exec(t);
  if(!m) return null;
  const resto=t.slice(m.index+m[0].length), fim=resto.search(/^##[ \t]/m);
  return (fim<0?resto:resto.slice(0,fim)).split('\n').map(l=>l.trim().replace(/\s+/g,' ')).filter(Boolean).join('\n');
};
/**
 * CT proposto no meio do ticket. Nascido de falha ou de FAIL do verificador no próprio ticket e
 * alterando seus critérios: Presidente (não se muda a régua para passar). Demais: CT curto, com
 * revalidação quando o critério muda.
 */
function rotearCt(e) {
  const o=e.origem;
  if(!slug.test(e.ticket??'')||!o||typeof o!=='object'||!slug.test(o.ticket??'')||!ORIGENS_CT.includes(o.tipo)||
    typeof e.ticketAntes!=='string'||typeof e.ticketDepois!=='string') return par('EVENTO_INVALIDO');
  const antes=criterios(e.ticketAntes), depois=criterios(e.ticketDepois);
  if(antes===null||depois===null) return {...par('CRITERIOS_ILEGIVEIS'),destino:'PRESIDENTE'};
  const muda=antes!==depois;
  if(muda&&o.ticket===e.ticket&&o.tipo!=='DUVIDA') return {...par('CRITERIO_EM_EXECUCAO'),destino:'PRESIDENTE'};
  return {acao:'CT_CURTO',alteraCriterio:muda,revalidar:muda};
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
    if(e.destino==='CONSELHO'&&ct>=LIMITES.ctTicket) return {...par('LIMITE_CT'),sessoes,ct};
    if((causas.get(e.causa)??0)>=LIMITES.correcoes) return {...par('LIMITE_CAUSA'),sessoes,ct};
    progresso.add(e.progresso); causas.set(e.causa,(causas.get(e.causa)??0)+1);
    sessoes++; ms+=e.ms; if(e.destino==='CONSELHO')ct++;
  }
  return {acao:'FIM_REPLAY',sessoes,ct,causas:Object.fromEntries(causas),ms,liberado:false};
}

// Faixa delegada e CT curto (EST-V3 §2A, EST3-D2). Classificação por regra fixa sobre campos
// declarados pelo controlador; texto livre nunca vira comando, aprovação, tema nem dono.
const AREAS=['saude','crianca','permissao','nenhuma'];
const OUTRO='outro';
const agente=/^[a-z][a-z0-9-]{0,60}$/;
// Palavras que forçam o Presidente mesmo com area "nenhuma" (comparadas sem acento e em minúsculas).
const SENSIVEL=/\b(?:saude|medicamentos?|doses?|exames?|dados d[ea]s? criancas?|permissao|permissoes|acessos?|acessar|privacidade|exclu(?:ir|i|ido|ida|idos|idas|sao)|apag(?:ar|a|ado|ada|ados|adas|ue))\b/;
const presidente=motivo=>({...par(motivo),destino:'PRESIDENTE',saida:'PRESIDENTE',abreCt:false,sessaoExtra:false});
const opcional=v=>v===undefined||typeof v==='boolean';

/** Lista fechada de temaId que uma dúvida pode trazer: os temas da faixa, na ordem, mais "outro". */
export function temasDaFaixa(ticket) {
  const f=lerFaixa(ticket);
  if(!f?.ok) return null;
  return [...f.desenvolvimento,...f.especialistas.map(e=>e.tema),...f.presidente,OUTRO];
}

/**
 * Saída única para uma dúvida no meio do ticket: ESTEIRA_VIGENTE, PRESIDENTE, DIAGNOSTICO_TECNICO,
 * DECIDIR_NO_TICKET ou CT_CURTO. A dúvida traz {temaId, nivel, area, texto}: temaId é um item exato
 * de temasDaFaixa (sem aproximação), area é saude|crianca|permissao|nenhuma e o texto passa pela
 * checagem de palavras sensíveis.
 */
export function classificarDuvida({ticket,duvida}={}) {
  if(typeof ticket!=='string') return {...par('TICKET_INVALIDO'),saida:'PARAR',orquestracao:false};
  const faixa=lerFaixa(ticket);
  // Ticket sem a seção (inclusive os anteriores à EST-V3) segue a esteira vigente.
  if(!faixa) return {saida:'ESTEIRA_VIGENTE',orquestracao:false,abreCt:false};
  if(!faixa.ok) return {...par('FAIXA_INVALIDA'),saida:'PARAR',orquestracao:false,erros:faixa.erros};
  const d=duvida;
  if(!d||typeof d!=='object'||Array.isArray(d)||typeof d.temaId!=='string'||!temasDaFaixa(ticket).includes(d.temaId)||
    !['L1','L2','L3'].includes(d.nivel)||!AREAS.includes(d.area)||!textoCurto(d.texto,500)||
    !opcional(d.aceite)||!opcional(d.seguranca)||!opcional(d.impactoMaterial)||!opcional(d.tecnica)) return {...par('DUVIDA_INVALIDA'),saida:'PARAR'};
  const tema=d.temaId;
  // Nível, aceite, segurança, área sensível com impacto material e palavra sensível vencem a faixa:
  // o tema estar delegado não rebaixa uma decisão humana. Impacto não declarado conta como material.
  if(d.nivel==='L3') return presidente('DECISAO_HUMANA');
  if(d.aceite===true) return presidente('ACEITE');
  if(d.seguranca===true) return presidente('SEGURANCA');
  if(d.area!=='nenhuma'&&d.impactoMaterial!==false) return presidente('AREA_SENSIVEL');
  if(SENSIVEL.test(normalizarTema(d.texto))) return presidente('TEXTO_SENSIVEL');
  if(faixa.presidente.includes(tema)) return presidente('DECISAO_HUMANA');
  if(d.tecnica===true) return {saida:'DIAGNOSTICO_TECNICO',abreCt:false,sessaoExtra:false};
  if(faixa.desenvolvimento.includes(tema)) return {saida:'DECIDIR_NO_TICKET',registro:'TICKET',abreCt:false,sessaoExtra:false};
  // "outro" L1/L2: o diretor-produto só designa o especialista dono; não decide o mérito.
  if(tema===OUTRO) return {saida:'CT_CURTO',dono:'diretor-produto',papelDono:'DESIGNAR_ESPECIALISTA',decideMerito:false,abreCt:true};
  return {saida:'CT_CURTO',dono:faixa.especialistas.find(e=>e.tema===tema).agente,abreCt:true};
}

const caminhoSeguro=c=>typeof c==='string'&&c.length<=200&&/^[A-Za-z0-9_.-]+(?:\/[A-Za-z0-9_.-]+)*$/.test(c)&&!c.split('/').some(x=>x==='..'||x==='.');
const textoCurto=(t,max)=>typeof t==='string'&&t.trim().length>0&&t.length<=max;

/**
 * CT curto: pergunta fechada, requisito por referência (caminho e linhas, sem copiar o texto),
 * no máximo 2 pareceres (dono + uma área afetada), síntese só se divergirem, Auditor só se criar
 * padrão, parecer válido não refeito e QP completo fora do meio do ticket.
 */
export function montarCtCurto(e={}) {
  const r=e?.requisito, l=r?.linhas;
  if(!slug.test(e?.ticket??'')||!textoCurto(e.pergunta,500)||!Array.isArray(e.opcoes)||e.opcoes.length<2||e.opcoes.length>6||!e.opcoes.every(o=>textoCurto(o,200))||
    !r||!/^[A-Za-z0-9][A-Za-z0-9._-]{0,40}$/.test(r.id??'')||!caminhoSeguro(r.caminho)||!Array.isArray(l)||l.length!==2||!l.every(n=>Number.isSafeInteger(n)&&n>0)||l[0]>l[1]||
    !agente.test(e.dono??'')||!Array.isArray(e.areasAfetadas)||!e.areasAfetadas.every(a=>agente.test(a??''))||typeof e.criaPadrao!=='boolean'||
    !Array.isArray(e.pareceresValidos)) return par('CT_INVALIDO');
  const area=e.areasAfetadas.find(a=>a!==e.dono);
  const pareceres=area?[e.dono,area]:[e.dono];
  const valido=a=>e.pareceresValidos.some(p=>p?.agente===a&&p.requisito===r.id&&p.pergunta===e.pergunta);
  return {acao:'CT_CURTO',ticket:e.ticket,pergunta:e.pergunta,opcoes:[...e.opcoes],requisito:{id:r.id,caminho:r.caminho,linhas:[l[0],l[1]]},dono:e.dono,
    pareceres,solicitar:pareceres.filter(a=>!valido(a)),sintese:{agente:'diretor-produto',so:'DIVERGENCIA'},auditor:e.criaPadrao,qpCompleto:false,
    retorno:{atualizar:'FONTE_DONA',destino:'DESENVOLVIMENTO',sessao:'NOVA'}};
}
