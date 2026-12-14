# EST-V3 — Ensaio executável do ticket 03 (14/12/2026)

**Estado:** protótipo experimental em modo sombra (somente leitura). Não altera develop, estado do Piloto 01, critérios ou autorização. Não invoca agente, não executa comandos vindos de agente, não publica tickets e não automatiza nenhuma mudança. Não é aprovação de EST3-T01/T02 completos ou ativação EST-V3.

## Checkpoint real

Snapshot de develop: `c09d1c6377dad9bfe403e8eba59336b5a4a66bd2` (fechamento técnico de 02). QG-1 registrado PASS 9/9, verificador PASS, fingerprint coincidente no registro; não reexecutado neste ambiente. Ticket 02 PENDING_HUMAN com aceite de aparelho explicitamente transferido ao roteiro do 19. Ticket 01 COMPLETED e 03 PENDING com dependência 01. O modo sombra indicou `03-trilha-estrelas` para triagem, sem mudar para READY nem conceder liberação; o gate anterior não substitui o atual.

## Ensaio reproduzível

Na branch experimental, com checkout separado da develop (não trocar a branch de uma sessão de implementação ativa):

```bash
npm run esteira:sombra -- --dry-run --repo <caminho-do-checkout-develop>
npm run esteira:testar
```

O script lê somente objetos Git do HEAD do checkout indicado. Não há opção de execução real. Resultado observado: `INDICAR_TRIAGEM`, demanda PILOTO-01, `03-trilha-estrelas`, aceite anterior transferido, `liberado: false`, `execucaoAutomatica: false`, efeitos vazios. Não verifica se a revisão local é a última remota; neste ensaio cotejamos HEAD remoto separadamente.

## Evidência de proteção

- 15 testes novos: seleção e parada de status/dependência, aceites transferidos, gate registrado insuficiente, roteamento de ambiente/erro/governança, L3/segurança/aceite, limites de tentativas em replay, ciclos CT e duração, contrato mínimo/replay/refs/comando inesperado. Todos PASS.
- Suíte da esteira: 181 testes de hooks, 0 falhas; 93 de 94 testes automatizados PASS, 1 SKIP (Playwright/axe ausentes). Validador estático OK e diff check OK.
- Ensaio funcional da régua existente `npm run regua:niveis -w @pef/api -- --jogo trilha-estrelas` no checkout develop: saída 1 com MODULE_NOT_FOUND ts-node. Classificado como impedimento de ambiente; não comprova defeito nem PASS da Trilha. Dependências não disponíveis, não há cota/ambiente comprovado para motor real, Docker não instalado nesta máquina. Nenhum QG fictício.
- Sem alterações no checkout develop; sem escrita em estado canônico, sem execução de publicação, sem VPS.

## Replay do histórico do estado (Fase 3, 14/12/2026)

Somente leitura e só executor falso: `node scripts/esteira/replay-est-v3.mjs --ref develop` lê, por objetos Git, as 194 versões de `docs/esteira/estado/atual.json` da develop (`c09d1c6`, 14/11 a 14/12/2026), extrai por ticket a sequência registrada de QG-1, verificador, decisões e aceites e roda o controlador em sombra (`rotearEvento`, anti-loop por `aplicarEvento`, `escolherSombra`). O relatório detalhado fica em `reports/replay-est-v3.local.md`, ignorado pelo Git. Não troca branch, não escreve no estado nem nos tickets e não invoca agente.

| Medida | Resultado |
|---|---|
| Tickets / demandas com ticket ativo no estado | 60 / 7 (118 versões; as anteriores usam o esquema por módulo) |
| Sessões que o controlador contaria / CT que gastaria | 60 / 0 |
| Chamadas ao Presidente | 17: 12 aceites humanos (PENDING_HUMAN), 3 NEEDS_DECISION do verificador, 2 ACEITES_ACUMULADOS (DEV-CAT-M1, terceiro aceite em aberto) |
| Paradas de operador | 12 LIMITE_BLOCO (teto de 3 tickets por bloco) e 1 BLOQUEIO_NAO_CLASSIFICADO (11-barquinho BLOCKED sem ambiente confirmado) |
| Avanço indicado por `escolherSombra` | 2 de 107 versões com ticket encerrado; 105 param em CHECKPOINT_INVALIDO (sem `referenciaBase`/fingerprint do verificador no esquema da época); a única comparável coincide com o histórico |
| Concluídos no histórico que o controlador não concluiria sozinho | 5: três com NEEDS_DECISION resolvido pelo responsável, um sem verificador PASS explícito e um só com aceite |
| **Avanço com evidência insuficiente** | **0** |

Limites da leitura: o estado é checkpoint, não log; falhas intermediárias só aparecem quando o registro as cita (QG-1 FAIL, "1ª deu FAIL"), então as sessões contadas são piso, não o consumo real. Tempo não é registrado (teto de 4 h não exercitado). Nenhum ticket histórico tem `**Faixa delegada:**` e CT aparece só como origem de demanda, nunca no meio de um ticket; o replay não exercita CT curto nem `classificarDuvida`. Resultado de replay não é ativação, aceite nem autorização de execução real.

## Limites e próximos critérios

Implementação parcial T01 (roteamento por evento e contrato mínimo de retorno, seleção de sombra; esquema completo/pareceres e prova de decisão ainda pendentes) e T02 (replay puro de limites e sem progresso; journal persistente, lock cross-worktree, normalização externa da causa/progresso, limites globais reais, cronômetro e interrupção de subprocessos ainda pendentes). Não confundir o replay com proteção de runtime. O contrato experimental exige conjunto mínimo de campos; não é o CT v1 completo. Os resultados e referências são dados não confiáveis, não comandos ou autorização. A seleção PENDING_HUMAN é específica para transferência documental corroborada no checkpoint; não libera execução real nem avança estado.

T03–T06 ainda não iniciados. Não ativar execução automática enquanto isolamento efetivo no ambiente alvo, verificador independente, validação dos portões, confirmação de refs, proteção de credenciais e teste supervisionado real não estiverem comprovados. Continuar desenvolvimento do ticket 03 pela esteira v2 caso necessário, preservando decisão humana e disponibilidade do ambiente. A incorporação à develop só após aprovação e checkpoint estável.
