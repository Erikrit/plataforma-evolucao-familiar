#!/usr/bin/env node
// Único modo disponível: leitura de uma revisão Git, sem runner nem publicador.
import {execFileSync} from 'node:child_process';
import {resolve} from 'node:path';
import {escolherSombra,rotearEvento} from './roteamento.mjs';
const args=process.argv.slice(2);
if(args.length!==3||args[0]!=='--dry-run'||args[1]!=='--repo') {
  console.error('Uso: node scripts/esteira/orquestrador-sombra.mjs --dry-run --repo <checkout-develop>'); process.exit(2);
}
try {
  const cwd=resolve(args[2]);
  const git=(...a)=>execFileSync('git',a,{cwd,encoding:'utf8',maxBuffer:4*1024*1024,timeout:10000,windowsHide:true});
  const head=git('rev-parse','HEAD').trim();
  const branch=git('branch','--show-current').trim();
  const read=p=>git('show',head+':'+p);
  const estado=JSON.parse(read('docs/esteira/estado/atual.json'));
  const pasta=estado?.demanda?.tickets?.replace(/\/$/,'');
  if(typeof pasta!=='string'||!/^docs\/esteira\/tickets\/[a-zA-Z0-9_-]+$/.test(pasta)) throw Error('PASTA_INVALIDA');
  const arqs=git('ls-tree','--name-only',head+':'+pasta).trim().split('\n');
  const tickets=Object.fromEntries(arqs.filter(x=>/^\d+[a-z]?-[a-zA-Z0-9_-]+\.md$/.test(x)).map(x=>[x.slice(0,-3),read(pasta+'/'+x)]));
  const resultado=escolherSombra({estado,tickets,head,branch});
  const gate=estado.demanda?.verificacao?.qg1;
  const ambiente=gate?.status==='BLOCKED'&&gate.checagens?.filter(x=>x.status==='BLOCKED').length>0&&gate.checagens.filter(x=>x.status==='BLOCKED').every(x=>typeof x.motivo==='string'&&x.motivo.startsWith('api-local:'));
  console.log(JSON.stringify({modo:'SOMBRA_SOMENTE_LEITURA',branch,head,resultado,gateRegistrado:gate?.status??null,roteamentoGate:gate?rotearEvento({tipo:'GATE',status:gate.status,ambienteConfirmado:ambiente}):null,execucaoAutomatica:false,efeitos:[],limitacao:'Sem revalidação de fingerprint, ambiente, isolamento ou aceite; triagem indicada, não autorizada.'},null,2));
  if(resultado.acao==='PARAR')process.exitCode=3;
} catch(e) {console.error(JSON.stringify({modo:'SOMBRA',acao:'PARAR',motivo:'LEITURA_INVALIDA',execucaoAutomatica:false}));process.exitCode=3;}
