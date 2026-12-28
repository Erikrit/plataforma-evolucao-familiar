#!/usr/bin/env node
// Painel do Presidente: docs/esteira/PAINEL.md, uma página com o que espera por ele. Só lê tickets,
// estado, documento de status (`painel.status` em esteira.config.json) e Git; não decide nem altera nada. O arquivo tem idades em dias, então não
// é versionado: gerar de novo sempre que for consultar.
//
//   npm run esteira:painel
import {execFileSync} from 'node:child_process';
import {existsSync, readFileSync, readdirSync, realpathSync, writeFileSync} from 'node:fs';
import {join, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {gerarFila} from './fila.mjs';
import {lerConfiguracao, statusDoc} from './sessoes.mjs';

export const ARQUIVO_PAINEL = 'docs/esteira/PAINEL.md';
const ESPERA = {NEEDS_DECISION: 'decidir', PENDING_HUMAN: 'testar e aceitar'};
const DECISAO = /^\*\*Decisão do Presidente:\*\*\s*PENDENTE\b(.*)$/gim;
const DIAS_STATUS = 14, DIAS_FRENTE = 14;

/** Primeira data do texto (dd/mm/aaaa ou aaaa-mm-dd) em aaaa-mm-dd, ou null. */
export function lerData(texto) {
  const m = /\b(\d{2})\/(\d{2})\/(\d{4})\b|\b(\d{4})-(\d{2})-(\d{2})\b/.exec(texto ?? '');
  return !m ? null : m[1] ? `${m[3]}-${m[2]}-${m[1]}` : `${m[4]}-${m[5]}-${m[6]}`;
}
const diasDesde = (data, hoje) => Math.max(0, Math.round((Date.parse(hoje) - Date.parse(data)) / 864e5));
const idade = (data, hoje) => { const d = data && diasDesde(data, hoje); return !data ? 'sem data' : d === 0 ? 'hoje' : d === 1 ? '1 dia' : `${d} dias`; };
const celula = (s) => s.replaceAll('|', '\\|').trim();
const ler = (raiz, p) => (existsSync(join(raiz, p)) ? readFileSync(join(raiz, p), 'utf8').replace(/\r\n/g, '\n') : null);

function gitDe(raiz) {
  return (...args) => { try { return execFileSync('git', args, {cwd: raiz, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore']}).trim(); } catch { return null; } };
}

/**
 * O que espera pelo Presidente: a linha `**Decisão do Presidente:** PENDENTE desde <data> — <pergunta>`
 * em qualquer ticket, mesmo COMPLETED, e os tickets da demanda ativa parados nele pelo Status.
 */
export function lerPendencias(raiz, pastaTickets, pastaAtiva) {
  const achados = [];
  const base = join(raiz, pastaTickets);
  const arquivos = existsSync(base) ? readdirSync(base, {recursive: true}).map((p) => String(p).replaceAll('\\', '/')).filter((p) => p.endsWith('.md')).sort() : [];
  for (const p of arquivos) {
    const caminho = `${pastaTickets}/${p}`, doc = ler(raiz, caminho);
    const titulo = /^#\s+(.+)$/m.exec(doc)?.[1] ?? p;
    const perguntas = [...doc.matchAll(DECISAO)].map((m) => m[1]);
    for (const resto of perguntas) {
      const pergunta = resto.replace(/^\s*desde\s+\S+/i, '').replace(/^[\s—–:-]+/, '') || 'pergunta não escrita no ticket';
      achados.push({caminho, titulo, acao: 'decidir', pergunta, data: lerData(resto)});
    }
    const status = statusDoc(doc);
    if (!perguntas.length && ESPERA[status] && caminho.startsWith(`${pastaAtiva}/`)) {
      const linha = /^\*\*Status:\*\*(.*)$/m.exec(doc)?.[1] ?? '';
      const pendente = /Pendente:\s*(.+?)\.(?=\s|$)/.exec(linha)?.[1];
      achados.push({caminho, titulo, acao: ESPERA[status], pergunta: pendente ?? 'ver o ticket', data: lerData(linha)});
    }
  }
  return achados.sort((a, b) => (a.data ?? '0').localeCompare(b.data ?? '0'));
}

/** Itens em negrito da seção de pendências abertas do STATUS. null se a seção não existir. */
export function lerRiscos(status) {
  const secao = /^## [^\n]*Pend[êe]ncias[^\n]*\n([\s\S]*?)(?=^## |(?![\s\S]))/mi.exec(status ?? '')?.[1];
  return secao == null ? null : [...secao.matchAll(/^\d+\.\s+\*\*(.+?):?\*\*/gm)].map((m) => m[1]);
}

/** Texto do painel: {ok:true, texto, pendencias} ou {ok:false, motivo}. Só lê. */
export function gerarPainel(raiz, {hoje = new Date().toLocaleDateString('sv-SE'), git = gitDe(raiz)} = {}) {
  const lido = lerConfiguracao(raiz), fila = gerarFila(raiz);
  if (!lido || !fila.ok) return {ok: false, motivo: fila.motivo ?? 'CONFIG_INDISPONIVEL'};
  const d = lido.estado?.demanda;
  const pasta = (d?.tickets ?? '').replaceAll('\\', '/').replace(/\/$/, '');
  const pend = lerPendencias(raiz, lido.config.tickets ?? 'docs/esteira/tickets', pasta || '-');
  const link = (c) => `[${c.split('/').at(-1).replace(/\.md$/, '')}](${c.replace(/^docs\/esteira\//, '')})`;
  const br = hoje.split('-').reverse().join('/');
  const l = ['# Painel do Presidente', '', `Gerado em ${br} por \`npm run esteira:painel\`. Não editar.`, '', `## Esperando você: ${pend.length}`, ''];
  if (pend.length) {
    l.push('| Parado há | O que fazer | Pergunta ou pendência | Ticket |', '|---|---|---|---|');
    for (const p of pend) l.push(`| ${idade(p.data, hoje)} | ${p.acao} | ${celula(p.pergunta)} | ${link(p.caminho)} |`);
  } else l.push('Nada. A esteira pode seguir sem você.');

  l.push('', '## Demanda ativa', '');
  if (d?.id && pasta && existsSync(join(raiz, pasta))) {
    const docs = readdirSync(join(raiz, pasta)).filter((n) => /^\d+[a-z]?-.+\.md$/.test(n)).map((n) => ({n, doc: ler(raiz, `${pasta}/${n}`)})).map((t) => ({...t, status: statusDoc(t.doc)})).filter((t) => t.status);
    const feitos = docs.filter((t) => t.status === 'COMPLETED').length;
    const fila1 = fila.texto.split('## Próximos elegíveis')[1]?.split('\n## ')[0] ?? '';
    const proximos = [...fila1.matchAll(/^\| `([^`]+)`/gm)].map((m) => link(m[1]));
    l.push(`- **${d.id}:** ${feitos} de ${docs.length} tickets concluídos.`, `- **Próximo:** ${proximos.join(', ') || 'nenhum ticket liberado'}.`);
    for (const t of docs.filter((t) => /^\*\*Fecha entrega:\*\*\s*sim\b/im.test(t.doc) && t.status !== 'COMPLETED')) {
      l.push(`- **Guardado para o fechamento:** ${(t.doc.match(/^- \[ \]/gm) ?? []).length} itens em ${link(`${pasta}/${t.n}`)}; não pedem ação agora.`);
    }
  } else l.push('Nenhuma demanda ativa.');

  const arqStatus = lido.config.painel?.status, status = arqStatus ? ler(raiz, arqStatus) : null, riscos = lerRiscos(status);
  l.push('', '## Pendências abertas do produto', '');
  if (riscos == null) l.push(`Não encontrei a seção de pendências em \`${arqStatus ?? 'painel.status não configurado'}\`.`);
  else l.push(...(riscos.length ? riscos.map((r) => `- ${r}`) : ['Nenhuma registrada.']));

  l.push('', '## Saúde do repositório', '', 'Branches conforme o último `git fetch`.', '');
  const dataStatus = lerData(/^\*\*Atualização:\*\*(.*)$/m.exec(status ?? '')?.[1]);
  l.push(`- **Documento de status:** ${dataStatus ? `atualizado há ${idade(dataStatus, hoje).replace('hoje', 'menos de 1 dia')}${diasDesde(dataStatus, hoje) > DIAS_STATUS ? ' ⚠️ desatualizado' : ''}` : 'sem data de atualização'}.`);
  const frente = git('rev-list', '--count', 'origin/master..origin/develop'), publicada = git('log', '-1', '--format=%cs', 'origin/master');
  l.push(`- **develop × master:** ${frente ? `${frente} commits à frente; master parada há ${idade(publicada, hoje)}` : 'não foi possível comparar'}.`);
  const ramos = (git('for-each-ref', '--no-merged=origin/develop', '--sort=-committerdate', '--format=%(refname:lstrip=3) %(committerdate:short)', 'refs/remotes/origin') ?? '')
    .split('\n').filter(Boolean).map((x) => x.split(' ')).filter(([n, data]) => !['HEAD', 'master', 'develop'].includes(n) && diasDesde(data, hoje) <= DIAS_FRENTE);
  l.push(`- **Outras frentes com trabalho recente:** ${ramos.map(([n, data]) => `\`${n}\` (${idade(data, hoje)})`).join(', ') || 'nenhuma'}.`, '');
  return {ok: true, texto: l.join('\n'), pendencias: pend.length};
}

if (process.argv[1] && realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url))) {
  const raiz = resolve(process.cwd());
  const r = gerarPainel(raiz);
  if (!r.ok) { console.error(`esteira:painel: ${r.motivo}`); process.exit(1); }
  writeFileSync(join(raiz, ARQUIVO_PAINEL), r.texto);
  console.log(r.texto);
}
