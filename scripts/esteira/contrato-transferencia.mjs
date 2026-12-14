// Validação mínima experimental do envelope de retorno. Não aceita comandos,
// autorização, resultado de gate ou campo desconhecido. Não é a fronteira de SO.
const id=/^[a-f0-9-]{36}$/;
const sha=/^[a-f0-9]{40}$/;
const resultados=new Set(['PROPOSTA_L1_L2','QUESTAO_L3','IMPEDIMENTO_TECNICO','IMPEDIMENTO_AMBIENTE','IMPEDIMENTO_SEGURANCA','IMPEDIMENTO_OPERACIONAL','CANDIDATO_TECNICO','ACEITE_PENDENTE']);
const keys=['versao','solicitacaoId','correlacaoId','sessaoId','sequencia','resultado','resumo','referencias'];
const seguro=p=>typeof p==='string'&&p.length<=240&&/^[a-zA-Z0-9_./-]+$/.test(p)&&!p.startsWith('/')&&!p.split('/').some(x=>!x||x==='.'||x==='..'||x==='.git');
export function validarRetorno(texto,solicitacao,consumidos=new Set()) {
  if(typeof texto!=='string'||Buffer.byteLength(texto)>16384) throw Error('RETORNO_TAMANHO');
  const r=JSON.parse(texto);
  if(!r||typeof r!=='object'||Array.isArray(r)||Object.keys(r).length!==keys.length||keys.some(k=>!Object.hasOwn(r,k))) throw Error('RETORNO_ESQUEMA');
  if(r.versao!==1||solicitacao?.versao!==1||!Number.isSafeInteger(r.sequencia)||r.sequencia<1||r.sequencia!==solicitacao.sequencia) throw Error('RETORNO_SEQUENCIA');
  for(const k of ['solicitacaoId','correlacaoId','sessaoId']) if(!id.test(r[k]??'')||r[k]!==solicitacao[k]) throw Error('RETORNO_CORRELACAO');
  if(consumidos.has(r.solicitacaoId)) throw Error('RETORNO_REPLAY');
  if(!resultados.has(r.resultado)||typeof r.resumo!=='string'||!r.resumo.trim()||r.resumo.length>2000) throw Error('RETORNO_RESULTADO');
  if(!Array.isArray(r.referencias)||r.referencias.length>16||r.referencias.some(x=>!x||typeof x!=='object'||Object.keys(x).length!==2||!seguro(x.caminho)||!sha.test(x.revisao??'')||x.revisao!==solicitacao.head)) throw Error('RETORNO_REFERENCIAS');
  consumidos.add(r.solicitacaoId);
  return {resultado:r.resultado,resumo:r.resumo,referencias:r.referencias,autorizado:false};
}
