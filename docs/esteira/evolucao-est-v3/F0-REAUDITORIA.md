# EST-V3 — F0-REAUDITORIA (17/12/2026)

**Status:** QP4 = **AJUSTE**. Homologação da F0 **não** registrada. F1 **não** iniciada. Encaminhado à governança por ressalva material do Auditor.

**Branch/HEAD:** `experimento/est-v3-langgraph` = `cf06103` (igual a `origin`). Worktree limpa. `origin/develop` = `f4b5705`; base de controles `283aafd` permanece ancestral; **0** arquivos de controle alterados entre a base e a develop (só FILA/estado/tickets do PILOTO-01).

**Referências:** `F0-RELATORIO.md` (e1a533c + errata/delta desta atividade), `F0-PARECER-ARQUITETURA.md` (f502a34), `F0-DECISOES.md` (cf06103; EST-F0-D03–D11 aprovadas). Auditor: invocação independente `bccbce2f-bf39-4a4b-b850-b94295fcfcef` (somente leitura). Evidências locais em `reports/f0-baseline/` (ignorado pelo Git): `MANIFESTO-SHA256.txt`, `reauditoria-npm.log`.

## 1. Resultado do Auditor (QP4)

Parecer: **AJUSTE** (não PASS, não BLOQUEADO). Diagnóstico investigativo da F0 sustentado no essencial; falhas e limitações preservadas. Ressalvas materiais:

1. Contagem sob carga do §3.1 (“2/12”) não rastreável aos logs.
2. Duas afirmações do spike sem log (`npm ci --ignore-scripts`, `npm audit`).
3. §3.4 / D4 do relatório conflitavam com a D06 aprovada.
4. Critérios 2, 3, 6, 8, 9 e 11 não verificáveis como escritos; delta do parecer ainda não consolidado no relatório.

Condições mínimas que o Auditor listou para destravar (sem novo ciclo automático): corrigir contagem; gerar ou rebaixar logs do spike; alinhar §3.4/D4 à D06; consolidar relatório com os 6 ajustes + achados; manifesto SHA-256.

## 2. Ajustes realizados nesta atividade

| Item | Situação |
|---|---|
| Contagem §3.1 | **Corrigida** no relatório: 10 falhas / 1 passe (1/11). 16/16 ocioso mantido. |
| Logs do spike | **Gerados** em `reauditoria-npm.log`: `npm ci --ignore-scripts` exit 0 com 0 `.node`; import falha (“Could not locate the bindings file”); `npm audit` = 0 vulnerabilidades. |
| Manifesto | **Gerado** `MANIFESTO-SHA256.txt` (29 arquivos; sem `fonte-HEAD.tar`). |
| §3.4 / D4 ↔ D06 | **Reescrito** no relatório: dívida registrada; sem segunda demanda ativa; correção em branch experimental/pacote técnico; backport separado. |
| Critérios F1 | **Consolidados** no §8 do relatório (11 originais + delta do parecer + achados do Auditor). |
| Homologação / F1 | **Não** registradas; **não** iniciadas. |

Checagem adicional: Node 24.24.0 expõe `--permission` e `--allow-fs-*` / `--allow-child-process`, **sem** `--allow-net`. Rede no critério 6 continua por espiões/teste hermético.

## 3. Evidências e riscos remanescentes

Preservados: flaky 428, falhas POSIX em cópia, skip de `verificar-tela`, spike at-least-once, telemetria quando habilitada, n=1, só Windows/Node 24 no spike, Docker≠Linux nativo, sem sessão `claude` real, sem revisão humana de segurança.

Abertos: A+C não testado; comandos `docker run` não arquivados; at-least-once do SqliteSaver não se transfere ao MemorySaver da F1; `langsmith` transitivo (só “sem uso/tráfego”); ADR “sanear antes do import” imprecisa frente à leitura tardia do ambiente; evidência só local; pendências L3 (limites do contrato, autoridade de commit na branch experimental, local/dono do registro da dívida, aceite da homologação condicionada).

## 4. Critérios de aceite consolidados da F1

Ver `F0-RELATORIO.md` §8 (versão consolidada desta reauditoria). Os 11 critérios originais foram preservados; nenhum foi retirado.

## 5. Parecer sobre o encerramento da Fase 0

A F0 cumpriu o objetivo investigativo. Com QP4 = AJUSTE, a homologação **não** se encerra automaticamente. Próximo passo humano: Presidente decide se homologa condicionada às correções já documentadas (conferência mecânica) ou exige nova checagem do Auditor; decide também as pendências L3. Até o registro formal da homologação, **não** iniciar código da F1. Manter develop/PILOTO-01 no fluxo manual; sem merge, deploy ou publicação de produto.
