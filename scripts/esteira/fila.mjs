#!/usr/bin/env node
// Fila gerada (EST-V3, etapa 7): docs/esteira/FILA.md sai dos tickets e do estado, com a mesma
// regra do dry-run do orquestrador (sessoes.mjs): status PENDING ou READY, `**Bloqueado por:**`
// reconhecido e dependências COMPLETED. A fila manual dispensa só a Faixa delegada, que é exigência
// do orquestrador; tickets reservados (`fila.reservas` em esteira.config.json) saem da fila manual
// e aparecem com a decisão do dry-run. O validar-esteira acusa FILA.md desatualizado.
//
//   npm run esteira:fila              (regrava docs/esteira/FILA.md)
//   npm run esteira:fila -- --verificar   (exit 1 se desatualizado)
import {readdirSync, readFileSync, realpathSync, writeFileSync} from 'node:fs';
import {join, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {LIMITES} from './roteamento.mjs';
import {STATUS_CANDIDATOS, lerConfiguracao, lerDependencias, numero, planejar, statusDoc} from './sessoes.mjs';

export const ARQUIVO_FILA = 'docs/esteira/FILA.md';
const slug = /^[a-zA-Z0-9][a-zA-Z0-9_-]{0,100}$/;
const EM_ANDAMENTO = ['IN_PROGRESS', 'IN_VALIDATION', 'NEEDS_DECISION', 'BLOCKED', 'PENDING_HUMAN'];
const FECHA_ENTREGA = /^\*\*Fecha entrega:\*\*\s*sim\b/im;

/** Reservas da configuração: lista (vazia se ausente) ou null se fora do formato. */
export function lerReservas(config) {
  const r = config?.fila?.reservas;
  if (r === undefined) return [];
  const ok = Array.isArray(r) && r.every((x) => slug.test(x?.demanda ?? '') && Array.isArray(x.tickets) && x.tickets.length &&
    x.tickets.every((n) => typeof n === 'string' && /^\d+[a-z]?$/.test(n)) && typeof x.para === 'string' && x.para.trim() && typeof x.decisao === 'string' && x.decisao.trim());
  return ok ? r : null;
}

const cod = (s) => `\`${s}\``;
const listaNumeros = (ns) => ns.join(', ').replace(/, ([^,]+)$/, ' e $1');

/** Texto de FILA.md: {ok:true, texto} ou {ok:false, motivo}. Só lê. */
export function gerarFila(raiz) {
  const lido = lerConfiguracao(raiz);
  if (!lido) return {ok: false, motivo: 'CONFIG_INDISPONIVEL'};
  const reservas = lerReservas(lido.config);
  if (!reservas) return {ok: false, motivo: 'RESERVAS_INVALIDAS'};
  const d = lido.estado?.demanda;
  const linhas = ['# Fila de tickets', '',
    '<!-- Gerado por `npm run esteira:fila` a partir dos tickets, do estado e de `fila.reservas` em esteira.config.json. Não editar à mão: o `npm run esteira:validar` acusa divergência. -->', '',
    `Fonte curta para escolher o próximo ticket. O estado vivo está em ${cod(lido.config.estado)} e no \`**Status:**\` de cada ticket; se divergirem, eles valem. Conferir na \`develop\` antes de executar. Ler cada ticket só quando ele for escolhido.`, ''];
  if (!d?.id || typeof d.tickets !== 'string' || d.tickets.includes('..')) {
    return {ok: true, texto: [...linhas, '## Demanda ativa', '', 'Nenhuma demanda ativa com pasta de tickets.', ''].join('\n')};
  }
  const pasta = d.tickets.replaceAll('\\', '/').replace(/\/$/, '');
  let nomes, nomesSpec;
  try { nomesSpec = readdirSync(join(raiz, pasta)); nomes = nomesSpec.filter((n) => n.endsWith('.md') && numero(n)); } catch { return {ok: false, motivo: 'TICKETS_INVALIDOS'}; }
  nomes.sort((a, b) => a.localeCompare(b, 'en', {numeric: true}));
  const tickets = nomes.map((n) => {
    const doc = readFileSync(join(raiz, pasta, n), 'utf8').replace(/\r\n/g, '\n');
    return {nome: n.slice(0, -3), num: numero(n), caminho: `${pasta}/${n}`, status: statusDoc(doc) ?? null, deps: lerDependencias(doc), fecha: FECHA_ENTREGA.test(doc)};
  });
  const statusPorNumero = new Map(tickets.map((t) => [t.num, t.status]));
  const reservados = new Map(reservas.filter((r) => r.demanda === d.id).flatMap((r) => r.tickets.map((n) => [n, r])));
  const candidatos = tickets.filter((t) => STATUS_CANDIDATOS.includes(t.status));
  const prontos = candidatos.filter((t) => t.deps && t.deps.every((n) => statusPorNumero.get(n) === 'COMPLETED'));
  const manual = prontos.filter((t) => !reservados.has(t.num));
  const naoReconhecida = candidatos.filter((t) => !t.deps);

  linhas.push('## Demanda ativa', '');
  const fechamento = tickets.filter((t) => t.fecha && t.status !== 'COMPLETED');
  const spec = nomesSpec.includes('spec.md') ? `, spec em ${cod(`${pasta}/spec.md`)}` : '';
  linhas.push(`**${d.id}** (${d.estado ?? 'sem estado'}), tickets em ${cod(pasta)}${spec}. É a única demanda ativa.` +
    (fechamento.length ? ` Fechamento da entrega (QG-2, QG-3 e aceite final): ${fechamento.map((t) => cod(t.caminho)).join(', ')}.` : ''), '');

  linhas.push('## Próximos elegíveis (fila manual)', '',
    'Tickets `PENDING` ou `READY` com todas as dependências `COMPLETED`, pela mesma regra do dry-run do orquestrador, sem exigir Faixa delegada. O de menor número vem primeiro. Os reservados ficam fora.', '');
  if (manual.length) {
    linhas.push('| Ticket | Status | Bloqueado por |', '|---|---|---|');
    for (const t of manual) linhas.push(`| ${cod(t.caminho)} | ${t.status} | ${t.deps.length ? t.deps.join(', ') : 'nenhum'} |`);
  } else linhas.push('Nenhum ticket elegível.');
  linhas.push('');

  const andamento = tickets.filter((t) => EM_ANDAMENTO.includes(t.status));
  if (andamento.length) {
    linhas.push('## Em andamento', '', 'Não reimplementar; seguir pelo estado.', '');
    for (const t of andamento) linhas.push(`- ${cod(t.caminho)} — ${t.status}`);
    linhas.push('');
  }

  const porReserva = new Map();
  for (const [n, r] of reservados) porReserva.set(r, [...(porReserva.get(r) ?? []), n]);
  if (porReserva.size) {
    const p = planejar(raiz, lido, d.id, LIMITES.tickets);
    const decisao = new Map((p.examinados ?? []).map((e) => [numero(e.ticket), e]));
    for (const [r, ns] of porReserva) {
      linhas.push('## Reserva', '', `Os tickets ${listaNumeros(ns)} ficam reservados para ${r.para.trim()}. Decisão: ${r.decisao.trim()}. Não implementá-los pelo fluxo manual.`, '',
        `Plano do dry-run (\`npm run esteira:executar -- ${d.id} --dry-run\`): ${p.acao === 'PARAR' ? `parado (${p.motivo})` : p.plano.length ? p.plano.map(cod).join(', ') : 'vazio'}.`, '',
        '| Ticket | Status | Dry-run | Motivo |', '|---|---|---|---|');
      for (const n of ns) {
        const t = tickets.find((x) => x.num === n), e = decisao.get(n);
        linhas.push(`| ${t ? cod(t.caminho) : `${n} (ausente)`} | ${t?.status ?? '—'} | ${e?.decisao ?? '—'} | ${e?.motivo ?? '—'} |`);
      }
      linhas.push('');
    }
  }

  if (naoReconhecida.length) {
    linhas.push('## Dependência não reconhecida', '',
      `\`**Bloqueado por:**\` fora do formato (números separados por vírgula, ou "nenhum") deixa o ticket fora das duas filas até conferência humana: ${listaNumeros(naoReconhecida.map((t) => t.num))}.`, '');
  }

  linhas.push('## Não reabrir', '', 'Tickets `COMPLETED`, cancelados, absorvidos ou transferidos não voltam à fila.', '');
  return {ok: true, texto: linhas.join('\n')};
}

/** FILA.md gravado confere com o gerado? {ok, motivo?}. Fim de linha não conta. */
export function filaAtualizada(raiz) {
  const g = gerarFila(raiz);
  if (!g.ok) return g;
  let atual;
  try { atual = readFileSync(join(raiz, ARQUIVO_FILA), 'utf8').replace(/\r\n/g, '\n'); } catch { return {ok: false, motivo: 'FILA_AUSENTE'}; }
  return atual === g.texto ? {ok: true} : {ok: false, motivo: 'FILA_DESATUALIZADA'};
}

if (process.argv[1] && realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url))) {
  const raiz = resolve(process.cwd());
  if (process.argv.includes('--verificar')) {
    const r = filaAtualizada(raiz);
    console.log(JSON.stringify(r));
    process.exit(r.ok ? 0 : 1);
  }
  const g = gerarFila(raiz);
  if (!g.ok) { console.error(`esteira:fila: ${g.motivo}`); process.exit(1); }
  writeFileSync(join(raiz, ARQUIVO_FILA), g.texto);
  console.log(`esteira:fila: ${ARQUIVO_FILA} gravado`);
}
