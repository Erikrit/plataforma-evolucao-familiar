# 01: Singular e plural

**O que entregar:** Uma função única de plural, testada, aplicada em todas as contagens visíveis. Exemplos encontrados: "1 estrelas" em `biblioteca-atividades.tsx` e no Resumo, "1 dias" em Medicamentos e "1 pessoas" em `ficha-atividade.tsx`. Revisar também rótulos de item único que estejam no plural. Regra no Guia de Experiência §5, Regras da V2.

**Bloqueado por:** nenhum

**Status:** COMPLETED

**QG-2:** PASS — entrega sha256:021a4aff06db356321ab788b5ba434c95819f39ec72851f80bf3acc463d45b21 (07, 2026-12-09, qg2-2026-12-09T23-09-34-183Z.json)

**Costura:** teste unitário da função; `verificar-tela` nas telas tocadas

**Risco:** baixo

## Critérios

- [x] V2-TXT-01 — a função devolve singular para 1 e plural para 0, 2 e mais, com teste
- [x] V2-TXT-02 — nenhuma contagem visível mostra "1 <plural>" (varredura por `grep` registrada no ticket, incluindo `aria-label`)
- [x] V2-TXT-03 — rótulos de item único revisados para o singular onde for coerente; lista das trocas registrada no ticket
- [x] Sem mudança de regra, dado ou API

## Registro da implementação (2026-12-04)

**Função:** `plural(n, singular, plural)` e `palavraPlural(n, singular, plural)` em `apps/web/src/lib/plural.ts`, com espelho em `apps/api/src/comum/plural.ts`, porque a API monta textos do Histórico e do PDF do Resumo. Teste: `npm run test -w @pef/web` (`apps/web/scripts/plural.test.mjs`) cobre 0, 1, 2, 1000 e -1 nas duas cópias e confere que o código delas é igual.

**Varredura V2-TXT-02** (`grep` por `${n} <palavra>s`, `{n} <palavra>s`, `(s)`, `=== 1 ?`, incluindo `aria-label`, em `apps/web/src` e `apps/api/src`). Trocadas para `plural`:

- Medicamentos: duração em dias
- Resumo: estrelas da experiência e páginas do PDF (era "página(s)")
- Biblioteca de atividades: estrelas (sucesso e última participação), sugestões renovadas, idade ("a partir de/até N anos" e faixa com mínimo igual ao máximo)
- Ficha da atividade: pessoas
- Cabeçalho da biblioteca: estrelas disponíveis
- Recompensas: estrelas
- Catálogo de jogos: fases (texto e `aria-label`)
- Jogos: dicas (peças, posições, figuras, casas), contagem (`aria-label` de figuras), traçado (`aria-label` de pontos), labirinto ("ponto(s)" vira "falta 1 ponto"/"faltam N pontos"), robô (`aria-label` de casas)
- API: Histórico "(+N estrelas)" e "(−N estrelas)"; PDF do Resumo, doses previstas e tomadas e não tomadas informadas

Restos intencionais: faixas "N–M anos" e "N a M pessoas" (sempre mais de um); `tabuleiro-ordenacao.tsx` e `dicas-jogos.ts` "falta só 1 figura" (já têm frase própria para 1); mensagens de validação de catálogo da API (`motores-jogos.ts` colunas e diferenças, `servico-sugestoes.ts` limite constante), que não chegam à família.

**V2-TXT-03:** nenhuma troca necessária. Rótulos conferidos, todos já no singular: "Adicionar medicamento", "Novo medicamento", "Registrar exame", "Agendar consulta", "Adicionar recompensa", "Nova brincadeira", "Nova recompensa", "Anexar arquivo", "Adicionar pessoa".

**Sem mudança de regra, dado ou API:** só textos; contratos de resposta inalterados.

## Conclusão

- Fingerprint: `sha256:8c0d7d22aa5370c2027166868efefaf37403d60ba522e58e32740427f7cf6fa1`
- Teste `npm run test -w @pef/web`: 7/7. QG-1: PASS. QG-2: build e 13 smokes PASS; `verificar-tela` FAIL herdado (axe color-contrast em texto dimmed/xs, coberto pelo ticket 02 V2-VIS-05; axe `list` no `ul` com Cards de Medicamentos, ticket proposto). Verificador: critérios ok; o responsável aceitou concluir em 2026-12-04.
- Proposto: ligar o teste do web ao portão da raiz (`npm run test`), para o espelho web/API ser conferido no QG.

**mensagemCommit:**

```
feat(experiencia): concorda singular e plural nas contagens

Uma função de plural, testada e espelhada na API, corrige "1 estrelas",
"1 dias", "1 pessoas" e afins em telas, aria-label, Histórico e PDF do Resumo.
```
