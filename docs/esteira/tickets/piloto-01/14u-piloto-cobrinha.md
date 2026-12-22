# 14u — Piloto de conceito — Cobrinha

**Status:** COMPLETED — 22/12/2026: técnico (QG-1 PASS, revisão, verificador PASS); aceite L2 histórico, revisto pelo Presidente; base 463cb00a035eba7d76fc3261e94b907cd7e6ab2f.

**QG-1:** PASS — `sha256:d8cb53cf355091197e343f96c0e3a0ffb0d71ce34fdb69659fd43a8efc62c4f9`

**QG-2:** PENDENTE_ENTREGA

**Verificador:** PASS — fingerprint conferido, 7/7 testes JQ2, sem mudança em catálogo, carga, `apps/api/src` ou `apps/web/src`.

**Bloqueado por:** 14t

**Condição de liberação:** predecessores COMPLETED; decisão GOV-JOG-21-05 aprovada.

**Risco:** medio (experimento isolado, sem integrar catálogo)

Fonte obrigatória: [Esteira especializada de jogos](../../ESTEIRA-JOGOS.md) e [GOV-JOG-22-01](../../ESTEIRA-JOGOS.md#gov-jog-22-01). Um ticket por sessão.

Decisão de produto vigente: [ficha da Cobrinha](jogos/cobrinha.md#direcao-vigente). A expansão depende do 14x.

## Entrega e critérios

- [x] Especialista em Jogos entrega o parecer consolidado na ficha, com consultas conforme GOV-JOG-22-01: objetivo, perfil, mecânica, alternativas, medidas relevantes e comparação com HEAD. Tabuleiro inicialmente percebido como ocupado; progressão por dependências, ordenação, quantidade/densidade e geometria quando úteis, não só tamanho. Explorar além dos antigos tetos se acessível e justificável. Verificar toques rápidos e saídas sem esperas artificiais.
- [x] Criar apenas protótipo local jogável (12 amostras representativas, F1/F8/F15 nos 4 níveis, variante alternável; incluir F3/F5 quando necessário), sem gerar catálogo nem alterar fluxo público; usar motor/interface reais e fixtures de laboratório. Testes focais JQ2 a cada alteração.
- [x] Auditor independente do autor joga via navegador, registra diferenças, estratégia deliberada versus ingênua, erro/recuperação, acessibilidade, solução e progressão; evidência rastreável JQ1/JQ2. Sem navegador = BLOCKED, não PASS.
- [x] Diretor registra aceite delegado do conceito ou ajuste/rejeição/deferimento fundamentado, limitações, custo e próximos passos; até três tentativas pela causa. Conceito rejeitado fundamentado pode fechar avaliação técnica, nunca liberar geração. Escalar só L3 ou impasse real. Não solicitar aceite presidencial rotineiro.
- [x] Registrar ficha e relatório comparável com referência positiva, medições previstas em GOV-JOG-22-01 e recomendações ao 14w; QG-1/revisão/verificador aplicáveis. Sem expansão 120, mudança em catálogo, migração ou deploy.

## Decisões de implementação

Ficha e decisões integrais: [jogos/cobrinha.md](jogos/cobrinha.md). Aqui fica só a referência pelo ID de cada seção.

- [parecer] Jogos: 6 cobras longas e entrelaçadas; grade 8×8 e limite de 6 mantidos. Ajustes medidos: teto de 3 erros no Fácil F15; "cabeças convergentes" no lugar de "frente a frente", que não tem solução. Ver ficha § Parecer de Jogos.
- [costura] Entrada `cobrinha-no-saida@14u` em `PROTOTIPOS_LAB` (`apps/api/scripts/lab-jogos-montar.mjs`). Fixture e régua em `apps/api/scripts/lab-jogos-cobrinha-14u.mjs`; passam pelo mesmo `validarConfiguracao`/`montarConteudo`, com a fase editorial, o tempo e o tema reais. Catálogo, carga e fluxo público não mudam. A web não muda; só o teste de isolamento 14t passou a usar a lista padrão.
- [JQ2] `apps/api/scripts/lab-jogos-cobrinha-14u.test.mjs` (em `test:lab-jogos` e `test:jogos`): motor real aceita as 24 amostras; régua do parecer por amostra; tocador deliberado com 0 erros; distância entre aleatório e deliberado crescente por nível; leitura e espaço erram em ≥ 60% do Difícil e Expert; sem tabuleiro repetido; negativo: o HEAD reprova (Fácil F1 vazio, Expert sem cadeia).
- [auditoria] Auditor independente: PASS COM RESSALVAS (ficha § Auditoria; evidência local `docs/esteira/evidencias/PILOTO-01/lab-jogos/14u/` com `SHA256SUMS`).
- [decisão L2] Diretor: **ACEITO**, com a cauda/seta redesenhada como pré-condição do JQ3 e o platô do Difícil e do Expert declarado como limitação (ficha § Decisão do Diretor). UX/Inclusão consultada por gatilho (ficha § Consulta UX/Inclusão). Recomendações ao 14w: ficha § Recomendações ao 14w. Métricas: ficha § Métricas do piloto.
- [escopo] Sem expansão 120, catálogo, migração ou deploy. Nenhuma correção de produto neste ticket (cauda, pausa e painel do laboratório têm destino registrado).

## Conclusão

- Fingerprint QG-1: `sha256:d8cb53cf355091197e343f96c0e3a0ffb0d71ce34fdb69659fd43a8efc62c4f9` (`docs/esteira/evidencias/PILOTO-01/qg1-2026-12-22T16-16-41-432Z.json`). Revisão: Padrões sem violação, e a regra "cobra livre" foi unificada em `estaLivre`; as lacunas de rastreio de Especificação foram corrigidas na ficha. Verificador PASS. QG-2 PENDENTE_ENTREGA (sem gatilho no ticket).
- Aceite L2 registrado na execução original. A pré-condição então registrada para a geração integral (JQ3) era redesenhar a cauda pelo critério UX. As pendências humanas (criança real, aparelho físico, leitor de tela, Dica, baixa visão) ficam para a homologação no 19. Recomendações: ficha § Recomendações ao 14w.

**mensagemCommit:**

```
feat(jogos): protótipo da Cobrinha começa com o tabuleiro ocupado

No laboratório, 24 tabuleiros de cobras longas e entrelaçadas separam os níveis pelo quanto um toque ao acaso erra; o
Diretor aceitou o conceito, com a cauda a redesenhar antes das 120 variantes. Catálogo e jogo publicado não mudam.

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
```
