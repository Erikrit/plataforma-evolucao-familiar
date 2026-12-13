import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { execFileSync } from 'node:child_process';
import { publicarTicket } from './publicar-ticket.mjs';
import { calcularFingerprint, arquivosAlterados } from './qg.mjs';

function fixture(t) {
  const tmp=mkdtempSync(join(tmpdir(),'pef-publicar-')); t.after(()=>rmSync(tmp,{recursive:true,force:true}));
  const raiz=join(tmp,'work'), origin=join(tmp,'origin.git');mkdirSync(raiz);
  const run=(cwd,...a)=>execFileSync('git',a,{cwd,encoding:'utf8',stdio:['ignore','pipe','pipe']}).trim();
  const g=(...a)=>run(raiz,...a);
  run(tmp,'init','--bare',origin);g('init','-b','develop');g('config','user.name','Teste');g('config','user.email','teste@example.invalid');g('remote','add','origin',origin);
  const w=(p,s)=>{mkdirSync(join(raiz,p,'..'),{recursive:true});writeFileSync(join(raiz,p),typeof s==='string'?s:JSON.stringify(s));};
  const cfg={estado:'docs/esteira/estado/atual.json',referenciaBase:'HEAD',fingerprint:{ignorar:['^docs/esteira/']},qg2NoTicket:['^schema/'],publicacao:{origensPermitidas:[origin]}};
  w('esteira.config.json',cfg);w('src/a.txt','antes');w('docs/esteira/tickets/d/01-a.md','**Status:** READY');w(cfg.estado,{});
  g('add','.');g('commit','-m','base');g('push','origin','develop');const base=g('rev-parse','HEAD');
  w('src/a.txt','depois');w('docs/esteira/tickets/d/01-a.md','**Status:** COMPLETED');
  const fp=calcularFingerprint(raiz,arquivosAlterados(raiz,base),cfg.fingerprint.ignorar).valor;
  const state={demanda:{id:'D',referenciaBase:base,tickets:'docs/esteira/tickets/d/',aprovacao:{status:'APROVADA'},verificacao:{qg1:{status:'PASS',base,fingerprint:fp}},ticketAtivo:{ticket:'01-a',estado:'COMPLETED',base,verificador:'PASS',verificadorFingerprint:fp,arquivos:['src/a.txt'],mensagemCommit:'fix: exemplo'}}};
  w(cfg.estado,state);return {raiz,origin,g,w,state,cfg,base,pub:(x={})=>publicarTicket({raiz,demanda:'D',ticket:'01-a',...x})};
}
test('publica somente ticket validado em develop e é idempotente',t=>{const f=fixture(t);const p=f.pub();assert.equal(p.commit,f.g('rev-parse','HEAD'));assert.equal(f.g('ls-remote','origin','refs/heads/develop').split(/\s+/)[0],p.commit);assert.equal(f.pub().commit,p.commit);});
test('recusa verificador ausente ou fingerprint divergente',t=>{const f=fixture(t);f.state.demanda.ticketAtivo.verificador='FAIL';f.w(f.cfg.estado,f.state);assert.throws(()=>f.pub(),/Verificador/);f.state.demanda.ticketAtivo.verificador='PASS';f.w(f.cfg.estado,f.state);f.w('src/a.txt','alteração posterior');assert.throws(()=>f.pub(),/QG-1/);assert.equal(f.g('rev-parse','HEAD'),f.base);});
test('recusa arquivo alheio e branch diferente',t=>{const f=fixture(t);f.w('outro.txt','alheio');const fp=calcularFingerprint(f.raiz,arquivosAlterados(f.raiz,f.base),f.cfg.fingerprint.ignorar).valor;f.state.demanda.verificacao.qg1.fingerprint=fp;f.state.demanda.ticketAtivo.verificadorFingerprint=fp;f.w(f.cfg.estado,f.state);assert.throws(()=>f.pub(),/fora do escopo/);f.g('switch','-c','feature');assert.throws(()=>f.pub(),/branch develop/);});
test('recusa QG-2 próprio quando alteração crítica',t=>{const f=fixture(t);f.w('schema/a.txt','novo');f.state.demanda.ticketAtivo.arquivos.push('schema/a.txt');const fp=calcularFingerprint(f.raiz,arquivosAlterados(f.raiz,f.base),f.cfg.fingerprint.ignorar).valor;f.state.demanda.verificacao.qg1.fingerprint=fp;f.state.demanda.ticketAtivo.verificadorFingerprint=fp;f.w(f.cfg.estado,f.state);assert.throws(()=>f.pub(),/QG-2 próprio/);});
test('recusa fechamento sem QG-2 e remoto não autorizado',t=>{const f=fixture(t);f.w('docs/esteira/tickets/d/01-a.md','**Fecha entrega:** sim');assert.throws(()=>f.pub(),/QG-2 de entrega/);f.g('remote','set-url','origin','https://example.invalid/outro.git');assert.throws(()=>f.pub(),/destino aprovado/);});

test('candidato técnico final e registro posterior de aceite sem repetir portões',t=>{const f=fixture(t); const d=f.state.demanda; d.ticketAtivo.estado='PENDING_HUMAN'; d.ticketAtivo.fechaEntrega=true; d.ticketAtivo.qg3Obrigatorio=true; d.ticketAtivo.aceiteHumanoObrigatorio=true; const fp=d.verificacao.qg1.fingerprint; for(const perfil of ['qg2','qg3'])d.verificacao[perfil]={status:'PASS',base:f.base,fingerprint:fp,entrega:true,integral:true}; f.w('docs/esteira/tickets/d/01-a.md','**Fecha entrega:** sim\n**QG-3 obrigatório:** sim');f.w(f.cfg.estado,f.state);const candidato=f.pub();assert.equal(candidato.estado,'PENDING_HUMAN');d.ticketAtivo.estado='COMPLETED';d.ticketAtivo.homologacaoHumana='PASS';f.w(f.cfg.estado,f.state);const aceito=f.pub();assert.equal(aceito.estado,'COMPLETED');assert.notEqual(aceito.commit,candidato.commit);assert.equal(f.pub().commit,aceito.commit);});
