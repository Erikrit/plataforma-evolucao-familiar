// Núcleo de decisões do controlador da EST-V3. Não executa agentes, comandos nem efeitos.
import {lerFaixa,normalizarTema} from './faixa-delegada.mjs';
// Tetos do piloto (ESPECIFICACAO §5): por causa, CT e sessões por ticket; sessões, tickets, tempo e
// aceites em aberto por bloco. O operador só reduz (anti-loop.mjs: congelarConfig); nada zera entre tickets.
// Prazo de sessão por papel (ajuste pós-piloto de 15/12): DEV 75 min, CONSELHO 15 min; DIAGNOSTICO usa o do DEV.
// Os valores do bloco vêm de esteira.config.json (orquestrador.msSessaoPorPapel); estes são os tetos.
export const LIMITES = Object.freeze({correcoes:3, ctTicket:2, sessoesTicket:6, sessoesBloco:16, tickets:3, msBloco:4*60*60*1000,
  msSessaoPorPapel:Object.freeze({DEV:75*60*1000, CONSELHO:15*60*1000}), aceitesAbertos:2});
const slug = /^[a-zA-Z0-9][a-zA-Z0-9_-]{0,100}$/;
const par = motivo => ({acao:'PARAR',motivo});
const txt = v => typeof v === 'string' ? v : '';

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

// Natureza declarada da dúvida. Palavra sensível só força o Presidente nas três últimas da lista
// SENSIVEL_POR_NATUREZA; TEXTO tem regra própria (grafia no ticket, sentido em CT curto).
const NATUREZAS=['TEXTO','REGRA','DADO','PERMISSAO','FLUXO'];
const SENSIVEL_POR_NATUREZA=['REGRA','DADO','PERMISSAO'];
const CT_TEXTO=['ux-ui','seguranca-privacidade'];

const semAcento=s=>s.normalize('NFD').replace(/[̀-ͯ]/g,'');
const palavras=s=>semAcento(s).toLowerCase().replace(/[^a-z0-9]+/g,' ').trim().split(' ').filter(Boolean);
const digitos=s=>(s.match(/\d+/g)??[]).join(',');
const plural=(a,b)=>a===b||a+'s'===b||b+'s'===a||a+'es'===b||b+'es'===a;

/**
 * Verdadeira apenas se os textos forem iguais depois de normalizar acentos, maiúsculas, plural simples
 * (s/es) e pontuação, sem dígito alterado e sem "não" incluído ou removido.
 */
export function soGrafia(antes,depois) {
  if(typeof antes!=='string'||typeof depois!=='string'||antes.length>2000||depois.length>2000) return false;
  if(digitos(antes)!==digitos(depois)) return false;
  const a=palavras(antes), b=palavras(depois), nao=p=>p.filter(x=>x==='nao').length;
  return nao(a)===nao(b)&&a.length===b.length&&a.every((x,i)=>plural(x,b[i]));
}

// Conferência do delta de uma dúvida TEXTO. Literal de texto: string entre aspas e, em arquivo de
// marcação, texto entre tags. Literal usado como lógica (comparado, chave de objeto, caminho de
// import ou com interpolação) fica no esqueleto, como código. Qualquer diferença no esqueleto, arquivo
// novo, apagado ou renomeado é mudança fora de literais. Arquivo .md/.txt é texto inteiro.
const ARQ_TEXTO=/\.(?:md|txt)$/i;
const ARQ_MARCACAO=/\.(?:html?|[jt]sx|vue|svelte)$/i;
const ASPAS=/(['"`])((?:\\.|(?!\1)[^\\\n])*)\1/g;
const LOGICA_ANTES=/(?:[=!]==?|\bcase|\bfrom|\bimport|\brequire\s*\(|\[)\s*$/;
const LOGICA_DEPOIS=/^\s*(?:[=!]==?|\])/;
const CHAVE=(antes,depois)=>/(?:^|[{,])\s*$/.test(antes)&&/^\s*:(?!:)/.test(depois);
const VAZIO='\u0000';

function separarLiterais(codigo,marcacao) {
  const literais=[];
  let esqueleto=codigo.replace(ASPAS,(m,q,corpo,pos,todo)=>{
    const antes=todo.slice(0,pos), depois=todo.slice(pos+m.length);
    const logica=(q==='`'&&corpo.includes('${'))||LOGICA_ANTES.test(antes)||LOGICA_DEPOIS.test(depois)||CHAVE(antes,depois);
    if(logica) return m;
    literais.push(corpo); return q+VAZIO+q;
  });
  if(marcacao) esqueleto=esqueleto.replace(/>([^<>]*)</g,(m,corpo)=>{
    if(!corpo.trim()||/[{}]/.test(corpo)||corpo.includes(VAZIO)) return m;
    literais.push(corpo); return '>'+VAZIO+'<';
  });
  return {esqueleto:esqueleto.replace(/\s+/g,' ').trim(),literais};
}

/** {foraDeLiterais, pares:[[antes, depois]]} de um diff unificado; foraDeLiterais se ilegível. */
function literaisDoDelta(delta) {
  const fora={foraDeLiterais:true,pares:[]};
  const arquivos=[];
  let atual=null, bloco=null;
  for(const l of delta.replace(/\r\n/g,'\n').split('\n')) {
    const cab=/^diff --git a\/(.+?) b\/(.+)$/.exec(l);
    if(cab) { atual={caminho:cab[2],estrutural:cab[1]!==cab[2],emHunk:false,blocos:[]}; arquivos.push(atual); bloco=null; continue; }
    if(!atual) continue;
    if(!atual.emHunk) {
      if(/^(?:new|deleted) file mode|^rename |^similarity |^Binary |^(?:---|\+\+\+) \/dev\/null$/.test(l)) atual.estrutural=true;
      if(l.startsWith('@@')) atual.emHunk=true;
      continue;
    }
    if(l.startsWith('-')||l.startsWith('+')) {
      if(!bloco) { bloco={menos:[],mais:[]}; atual.blocos.push(bloco); }
      (l[0]==='-'?bloco.menos:bloco.mais).push(l.slice(1));
    } else bloco=null;
  }
  if(!arquivos.length||arquivos.some(a=>a.estrutural||!a.blocos.length)) return fora;
  const pares=[];
  for(const a of arquivos) for(const b of a.blocos) {
    const antes=b.menos.join('\n'), depois=b.mais.join('\n');
    if(ARQ_TEXTO.test(a.caminho)) { if(!b.menos.length||!b.mais.length) return fora; pares.push([antes,depois]); continue; }
    const marc=ARQ_MARCACAO.test(a.caminho), x=separarLiterais(antes,marc), y=separarLiterais(depois,marc);
    if(x.esqueleto!==y.esqueleto||x.literais.length!==y.literais.length) return fora;
    x.literais.forEach((t,i)=>{ if(t!==y.literais[i]) pares.push([t,y.literais[i]]); });
  }
  return pares.length?{foraDeLiterais:false,pares}:fora;
}

/**
 * Natureza efetiva. TEXTO declarado é conferido contra o delta quando houver: mudança fora de literais
 * reclassifica para REGRA; literal que não é só grafia vale contra o antes/depois declarado. Sem delta,
 * a grafia só é aceita com antes/depois que passem em soGrafia; nunca pelo rótulo.
 */
function conferirNatureza(d) {
  if(d.natureza!=='TEXTO') return {natureza:d.natureza};
  const declarada=typeof d.antes==='string'&&soGrafia(d.antes,d.depois);
  if(typeof d.delta!=='string') return {natureza:'TEXTO',grafia:declarada};
  const r=literaisDoDelta(d.delta);
  const reclass=motivo=>({naturezaDeclarada:'TEXTO',reclassificada:true,motivoReclassificacao:motivo});
  if(r.foraDeLiterais) return {natureza:'REGRA',...reclass('FORA_DE_LITERAIS')};
  const grafia=r.pares.every(([a,b])=>soGrafia(a,b));
  return {natureza:'TEXTO',grafia,...(declarada&&!grafia?reclass('SENTIDO'):{})};
}

/**
 * Saída única para uma dúvida no meio do ticket: ESTEIRA_VIGENTE, PRESIDENTE, DIAGNOSTICO_TECNICO,
 * DECIDIR_NO_TICKET ou CT_CURTO. A dúvida traz {temaId, nivel, area, natureza, texto} e, para TEXTO,
 * antes/depois e/ou delta: temaId é um item exato de temasDaFaixa (sem aproximação), area é
 * saude|crianca|permissao|nenhuma e natureza é TEXTO|REGRA|DADO|PERMISSAO|FLUXO.
 */
export function classificarDuvida({ticket,duvida}={}) {
  if(typeof ticket!=='string') return {...par('TICKET_INVALIDO'),saida:'PARAR',orquestracao:false};
  const faixa=lerFaixa(ticket);
  // Ticket sem a seção (inclusive os anteriores à EST-V3) segue a esteira vigente.
  if(!faixa) return {saida:'ESTEIRA_VIGENTE',orquestracao:false,abreCt:false};
  if(!faixa.ok) return {...par('FAIXA_INVALIDA'),saida:'PARAR',orquestracao:false,erros:faixa.erros};
  const d=duvida;
  if(!d||typeof d!=='object'||Array.isArray(d)||typeof d.temaId!=='string'||!temasDaFaixa(ticket).includes(d.temaId)||
    !['L1','L2','L3'].includes(d.nivel)||!AREAS.includes(d.area)||!NATUREZAS.includes(d.natureza)||!textoCurto(d.texto,500)||
    (d.antes!==undefined||d.depois!==undefined)&&!(typeof d.antes==='string'&&typeof d.depois==='string'&&d.antes.length<=500&&d.depois.length<=500)||
    d.delta!==undefined&&!(typeof d.delta==='string'&&d.delta.length<=64*1024)||
    !opcional(d.aceite)||!opcional(d.seguranca)||!opcional(d.impactoMaterial)||!opcional(d.tecnica)) return {...par('DUVIDA_INVALIDA'),saida:'PARAR'};
  const n=conferirNatureza(d);
  const {grafia,...natureza}=n;
  const com=r=>({...r,...natureza});
  const tema=d.temaId;
  // Nível, aceite e segurança vencem a faixa e qualquer natureza: tema delegado não rebaixa decisão humana.
  if(d.nivel==='L3') return com(presidente('DECISAO_HUMANA'));
  if(d.aceite===true) return com(presidente('ACEITE'));
  if(d.seguranca===true) return com(presidente('SEGURANCA'));
  if(n.natureza==='TEXTO') {
    // Texto de interface: grafia é do desenvolvimento; mudança de sentido vai a CT curto com ux-ui e
    // seguranca-privacidade, sem Presidente. Tema que a faixa reserva ao Presidente continua com ele.
    if(faixa.presidente.includes(tema)) return com(presidente('DECISAO_HUMANA'));
    if(grafia) return com({saida:'DECIDIR_NO_TICKET',registro:'TICKET',abreCt:false,sessaoExtra:false});
    return com({saida:'CT_CURTO',motivo:'MUDANCA_DE_SENTIDO',dono:CT_TEXTO[0],pareceres:[...CT_TEXTO],abreCt:true});
  }
  // Área sensível com impacto material (não declarado conta como material) e palavra sensível em
  // REGRA, DADO ou PERMISSAO vencem a faixa.
  if(d.area!=='nenhuma'&&d.impactoMaterial!==false) return com(presidente('AREA_SENSIVEL'));
  if(SENSIVEL_POR_NATUREZA.includes(n.natureza)&&SENSIVEL.test(normalizarTema(d.texto))) return com(presidente('TEXTO_SENSIVEL'));
  if(faixa.presidente.includes(tema)) return com(presidente('DECISAO_HUMANA'));
  if(d.tecnica===true) return com({saida:'DIAGNOSTICO_TECNICO',abreCt:false,sessaoExtra:false});
  if(faixa.desenvolvimento.includes(tema)) return com({saida:'DECIDIR_NO_TICKET',registro:'TICKET',abreCt:false,sessaoExtra:false});
  // "outro" L1/L2: o gestao-produto só designa o especialista dono; não decide o mérito.
  if(tema===OUTRO) return com({saida:'CT_CURTO',dono:'gestao-produto',papelDono:'DESIGNAR_ESPECIALISTA',decideMerito:false,abreCt:true});
  return com({saida:'CT_CURTO',dono:faixa.especialistas.find(e=>e.tema===tema).agente,abreCt:true});
}

const caminhoSeguro=c=>typeof c==='string'&&c.length<=200&&/^[A-Za-z0-9_.-]+(?:\/[A-Za-z0-9_.-]+)*$/.test(c)&&!c.split('/').some(x=>x==='..'||x==='.');
const textoCurto=(t,max)=>typeof t==='string'&&t.trim().length>0&&t.length<=max;
const requisitoValido=r=>!!r&&typeof r==='object'&&/^[A-Za-z0-9][A-Za-z0-9._-]{0,40}$/.test(r.id??'')&&caminhoSeguro(r.caminho)&&
  Array.isArray(r.linhas)&&r.linhas.length===2&&r.linhas.every(n=>Number.isSafeInteger(n)&&n>0)&&r.linhas[0]<=r.linhas[1];

/**
 * Forma da dúvida gravada em `ticketAtivo.duvida` pela sessão orquestrada (etapa 6b), além do que
 * classificarDuvida confere: opções fechadas (2–6) e requisito por referência {id, caminho, linhas}.
 */
export function duvidaBemFormada(d) {
  return !!d&&typeof d==='object'&&!Array.isArray(d)&&Array.isArray(d.opcoes)&&d.opcoes.length>=2&&d.opcoes.length<=6&&
    d.opcoes.every(o=>textoCurto(o,200))&&requisitoValido(d.requisito);
}

/** Pergunta ao Presidente, em texto para o humano: motivo, pergunta, opções numeradas e requisito. */
export function formatarPerguntaPresidente({ticket,duvida:d,motivo}) {
  const r=d.requisito;
  return [`Decisão do Presidente — ticket ${ticket} (${motivo}; ${d.nivel}, área ${d.area}, natureza ${d.natureza}, tema ${d.temaId})`,
    `Pergunta: ${d.texto.trim()}`, 'Opções:', ...d.opcoes.map((o,i)=>`  ${i+1}. ${o.trim()}`),
    `Requisito: ${r.id} — ${r.caminho}, linhas ${r.linhas[0]}–${r.linhas[1]}`,
    'Retomada: registrar a decisão na fonte dona; o bloco não retoma sozinho.'].join('\n');
}

/**
 * CT curto: pergunta fechada, requisito por referência (caminho e linhas, sem copiar o texto),
 * no máximo 2 pareceres (dono + uma área afetada), síntese só se divergirem, Auditor só se criar
 * padrão, parecer válido não refeito e QP completo fora do meio do ticket.
 */
export function montarCtCurto(e={}) {
  const r=e?.requisito, l=r?.linhas;
  if(!slug.test(e?.ticket??'')||!textoCurto(e.pergunta,500)||!Array.isArray(e.opcoes)||e.opcoes.length<2||e.opcoes.length>6||!e.opcoes.every(o=>textoCurto(o,200))||
    !requisitoValido(r)||
    !agente.test(e.dono??'')||!Array.isArray(e.areasAfetadas)||!e.areasAfetadas.every(a=>agente.test(a??''))||typeof e.criaPadrao!=='boolean'||
    !Array.isArray(e.pareceresValidos)) return par('CT_INVALIDO');
  const area=e.areasAfetadas.find(a=>a!==e.dono);
  const pareceres=area?[e.dono,area]:[e.dono];
  const valido=a=>e.pareceresValidos.some(p=>p?.agente===a&&p.requisito===r.id&&p.pergunta===e.pergunta);
  return {acao:'CT_CURTO',ticket:e.ticket,pergunta:e.pergunta,opcoes:[...e.opcoes],requisito:{id:r.id,caminho:r.caminho,linhas:[l[0],l[1]]},dono:e.dono,
    pareceres,solicitar:pareceres.filter(a=>!valido(a)),sintese:{agente:'gestao-produto',so:'DIVERGENCIA'},auditor:e.criaPadrao,qpCompleto:false,
    retorno:{atualizar:'FONTE_DONA',destino:'DESENVOLVIMENTO',sessao:'NOVA'}};
}
