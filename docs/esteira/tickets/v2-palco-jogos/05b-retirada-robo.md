# 05B — Retirada de Robô com setas

**Status:** COMPLETED (base cbffb2a) · **Decisão de Produto:** 07/12/2026 · **Depende de:** 05A concluído.

O responsável retirou Robô com setas por sobreposição com os jogos de percurso do jardim, incluindo Entrega no jardim. A substituição faz parte da curadoria futura. O título substituto ainda será definido.

## Entrega

- Desativar `robo-setas` pela carga oficial, usando o mecanismo do [05A](05a-retirada-catalogo.md). Preservar fases, tentativas, progresso, histórico e saldo.
- Ajustar expectativas vigentes de catálogo e smokes. No catálogo anterior à ativação do pacote 2D, a retirada reduz a base de 10 para 9 títulos ativos e de 150 para 135 fases ativas.
- Cancelar o lote visual de Robô com setas. Preservar Entrega no jardim, Caminhos e labirintos e a fila dos jogos 2D aprovados.

## Aceite

- Aplicar carga duas vezes em banco local de teste com progresso preexistente. Conferir catálogo, retomada, sugestões, acesso direto e autorização de consulta ao histórico.
- Registrar a evidência antes de PALCO 07. A entrega V2 conserva PALCO 08 como última implementação.

## Conclusão (07/12/2026)

**QG-1:** PASS — `sha256:8c47e032ac35dfb9ee3ac7b16245f1842c79cc211159f7a05e579d6731159e6b` ([evidência](../../evidencias/V2-PALCO/qg1-2026-12-07T15-09-17-186Z.json)).
**QG-2:** PASS no ticket (gatilho `qg2NoTicket` por `carga-oficial.mjs`), mesmo fingerprint ([evidência](../../evidencias/V2-PALCO/qg2-2026-12-07T15-16-35-421Z.json)). Não fecha entrega. A primeira execução caiu só em `smoke:authz` por ECONNRESET da API local; a segunda passou sem mudança de código.
**Verificador:** PASS. **Revisão:** sem violação objetiva nos dois eixos.

- [x] Desativação pela carga: `robo-setas` com `ativo: false` no catálogo e fora dos ativos obrigatórios da carga, como no 05A. As 15 fases continuam na carga.
- [x] Expectativas: a régua, o `qg:cat-trilhas` e o `smoke:e5` esperam 9 ativos e 135 fases ativas.
- [x] Carga ×2 com progresso preexistente: o `qg:cat-trilhas` usa banco descartável com os nove títulos reativados e progresso fictício. Nas duas cargas ficaram 9 ativos, 135 fases e nove arquivados, com retrato idêntico de fases, progresso, estrelas, tentativas e saldo. No banco local fictício, Robô tinha 15 fases e 1697 registros de progresso. Depois das cargas 1 e 2: 9 ativos, 135 fases, Robô inativo e md5 do progresso idêntico ao de antes.
- [x] Catálogo, retomada, acesso direto e histórico: o `smoke:e5` passou com 76/76. Robô fica fora do catálogo e responde 404 por acesso direto, também na rota com tempo. Os destaques ignoram o título arquivado, e o histórico e o resumo continuam acessíveis. O isolamento entre famílias e a revogação de autorização foram mantidos. Sugestões: `smoke:lan-sug` e `smoke:e4` PASS.
- [x] Lote visual de Robô cancelado. Entrega no jardim, Caminhos e labirintos e a fila 2D seguem intactos; `apps/web` sem mudança.
- Riscos: o `smoke:e5` deixa de abrir o motor `robo`, e o ramo de fase sem tempo de `servico-jogos` não tem mais caminho no catálogo oficial. A cobertura volta se uma reposição reaproveitar o motor ou se o ramo ganhar teste unitário. A frase "Robô com setas segue sem tempo" do [05](05-jogos-dom.md) é registro histórico do lote Labirinto. A conferência em VPS fica na homologação final da V2.

**mensagemCommit:**

```
feat(jogos): arquiva Robô com setas por sobreposição com o jardim

A carga oficial desativa Robô com setas e deixa 9 títulos ativos e 135 fases. Fases, progresso, estrelas e histórico seguem preservados, e o título arquivado não abre novas partidas.
```
