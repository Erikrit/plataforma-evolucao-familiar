# F0 — Parecer de arquitetura e encaminhamento à homologação
**Data:** 17/12/2026 | **Status:** PARECER FAVORÁVEL COM AJUSTES — F0 não homologada.
Referência: F0-RELATORIO.md no commit e1a533c1da65acf368d9f8b7131c35e7e5867238 da branch experimento/est-v3-langgraph. Conferência remota em 17/12: develop 9402ce2d54a4cef0290d587f78b9be236979cd83. O relatório foi publicado após sua redação (que dizia sem commit); o diff desde a249ab4 é apenas o relatório. Sem acesso direto aos logs ignorados no ambiente do operador: números abaixo são evidências relatadas, não testes reexecutados pelo arquiteto.

## Parecer
A F0 cumpriu o objetivo investigativo: baseline, limitações, reaproveitamento, spike e proposta. Não requer que toda falha histórica esteja corrigida para concluir diagnóstico. Contudo, QP4=AJUSTE, sem reapreciação independente da versão ajustada: não declarar aprovação, não executar F1 ainda. Solicitar revisão focal do Auditor sobre §§3,4,7,8 e ajustes abaixo, com referências/evidências. Se persistir divergência material, encaminhar ao Conselho e Presidente, sem loop automático de parecer.

### Decisões recomendadas (correspondem ao §9 do relatório)
| ID | Recomendação | Condição |
|---|---|---|
| EST-F0-D03 / D1 | Homologar F0 **após** reavaliação do Auditor e aceite humano | Aceitar somente evidências identificadas; manter exceções/limitações abertas; F1 bloqueada até homologação |
| EST-F0-D04 / D2 | scripts/esteira-v3/ | Pacote experimental próprio, sem workspace do app, sem alteração de scripts da esteira vigente; lint/typecheck/testes próprios |
| EST-F0-D05 / D3 | LangGraph, core e Zod com versões exatas e lockfile | Candidatas relatadas 1.8.1, 1.5.6, 4.6.7, confirmar compatibilidade TS5; sem LangSmith como serviço, sem tracing ou dependência direta desnecessária; dependências transitivas inventariadas; sem SQLite em F1 |
| EST-F0-D06 / D4 | Registrar dívida técnica de processos Windows/POSIX para resolver antes da F4 | Não abrir segunda demanda de produto nem modificar develop agora; correção/testes em branch experimental ou pacote técnico aprovado, backport separado quando necessário. Execução real no SO alvo bloqueada até provas de encerramento e reconciliação. Tratar fixture e CTL reais separadamente |
| EST-F0-D07 / D5 | Congelar base de controles em 283aafd até F1 | HEAD atual e1a533c contém docs; verificar delta de develop ao iniciar cada fase, reconciliar antes de integração e F6; não congelar a evolução de produto |
| EST-F0-D08 / D6 | TypeScript 5.x, pin exato compatível (preferência alinhada ao repo 5.8.x) | Node 24.24.0 para experimento; sem elevar engine global; testar outros runtimes antes de declarar suporte |
| EST-F0-D09 / D7 | Adiar SQLite/addon à F3 | comparar SqliteSaver e alternativa, licença, scripts de instalação, segurança, Windows/Linux |
| EST-F0-D10 / D8 | Não aceitar antecipadamente risco de operar sem isolamento | F1–F3 mock/dry-run sem efeitos reais; antes da F4 homologar isolamento/permissões e processo, delimitar piloto supervisionado; autônomo conforme EST3-T03 |
| EST-F0-D11 / D9 | Adiar política completa até F3 | desde F1, dados fictícios, mínimos, não sensíveis; nenhuma telemetria/transmissão; checkpoints de produção ainda não existem |

## Ajustes obrigatórios propostos aos critérios da F1 (sem reduzir os 11 originais)
1. Critério 2: Zod/JSON Schema validam estrutura/tipos/limites; correlação, replay (ID emitido, unicidade/histórico do mock), revisão e caminho permitido são validações de política separadas. Testar ambos, inclusive referências absolutas/traversal. Não inventar critérios de aceite nem afirmar paridade de IDs sem fixture.
2. Critério 3: fixtures explícitos, esperado independente e determinístico, inventariar IDs aplicáveis/não aplicáveis/lacunas justificadas. Não gerar expectativa automaticamente pela mesma função sob teste. A ponte reutiliza regras canônicas sem importações com efeitos.
3. Critério 4: idempotência de mock por identidade estável e registro antes/depois; teste de replay/exceção injetada não prova durabilidade. F1 não executa processos nem efeitos reais.
4. Critérios 5–6: remover configuração de tracing antes da importação e bloquear rede na execução (teste hermético com endpoint apenas local controlado, sem credenciais reais e tentativa de egress externa bloqueada). Testar inclusive variáveis herdadas. Não confundir ausência de dependência direta com inexistência transitiva. Separar aquisição/auditoria npm (rede autorizada de instalação) do runtime offline; não usar segredo real. Enforce sandbox/permission model quando suportado e testado, espiões complementares, sem chamar isso isolamento de SO. Dry-run sem escrita fora do pacote, subprocesso, Git de escrita, acesso a publicação/ativação ou estado real.
5. Critério 8: comparar baseline e F1 nas mesmas condições e revisionar evidência. O teste 428 intermitente permanece registrado mesmo se passar isolado; comparar comando completo, ambiente, duração e falha; qualquer falha nova, aumento inexplicado ou segurança inconclusiva bloqueia. Não relaxar testes, mascarar status ou declarar PASS global. Lint raiz e validação do pacote separados; executar pré-requisitos em ambiente descartável, informar bloqueios sem inventar verde.
6. Critérios 9–10: verificar diff/hash das fontes canônicas, lockfile, dependências e scripts; não alterar package/engine/lint raiz, QG ou fingerprint. ignore-scripts local de F1 e auditoria sem instalar SQLite. Nenhuma ativação, merge ou publicação de produto. 

## Evidência considerada
- Windows: validar 0 erros/20 skills; hooks 192/192; node 188 pass, 1 fail, 1 skip. Teste 428 16/16 ocioso; sob carga 2/12 pass; causa exclusiva prazo não provada.
- Docker Linux: 80/84; com --init 3 falhas; intervenções em cópia descartável 32/32 em duas suítes. Não equivale a correção no repo ou Linux nativo validado. Correspondência com cinco falhas da inspeção antiga não provada.
- Experimentos Windows em processos reais limitados a n=1 por cenário; spike de dependências e SQLite/at-least-once; telemetria observada quando habilitada; sem modelo real, sem QG de produto. 
- Pareceres reais de arquitetura, inclusão/segurança e Guardião; auditor AJUSTE. Registro humano e reavaliação pendentes.

## Próxima ação
Claude: reavaliar a versão do F0-RELATORIO e este parecer com Auditor independente. Entregar delta dos 11 critérios (sem retirar requisitos), resultados verificáveis, riscos abertos, parecer QP4 e proposta final. Nenhum código F1 nesta sessão. Manter PILOTO-01 manual, sem nova demanda ativa, sem merge, deploy ou publicação de produto. Após decisão humana, documentar ADR e iniciar F1 estritamente na branch.
