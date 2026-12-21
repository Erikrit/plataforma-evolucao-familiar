# 14t — Laboratório local e contrato de prova jogável

**Status:** PENDING

**Bloqueado por:** 14b, 14n, 14p, 14q

**Condição de liberação:** predecessores COMPLETED; decisão GOV-JOG-21-05 aprovada.

**Risco:** medio (isolamento de build, motor/interface; sem DB ou API)

Fonte obrigatória: [Esteira especializada de jogos](../../ESTEIRA-JOGOS.md). Um ticket por sessão.

## Entrega e critérios

- [ ] Arquitetura mínima: reutilizar CATALOGO_JOGOS_E5, configDoNivel, montarConteudoMotor, lib-fonte-api.mjs e dispatcher/tabuleiros existentes conforme HEAD; adapter de memória no limite de PartidaJogo, sem segunda engine. Provar que mesma lógica e estados são usados; se necessário, delimitar pequena costura e declarar lacuna.
- [ ] Comando local documentado (preferir `npm run lab:jogos -w @pef/web`), loopback, dist/build separado, fixtures determinísticas fictícias, sem DB, login, API, PWA, SW, rede externa ou credenciais; prova de 404 e ausência de fixtures no build normal. Não criar infraestrutura adicional.
- [ ] Índice e deep-link jogo/nível/fase/variante, 12 amostras F1/F8/F15 × 4, repetição/avanço e variante, um tabuleiro carregado sob demanda; mesma aparência, HUD, pausa, dicas e controles.
- [ ] Playwright existente: smoke real de Cobrinha, Trilha e ao menos uma referência positiva; interação concreta, reinício, erros, viewport móvel. Testes focais de motor e isolamento; comprovar execução sem stack/DB.
- [ ] Evidência estruturada por revisão/seed/caso/viewport/critério/resultado/ação, tempo e hash/referência; como especialista/auditor executam em sessão independente. Registrar comando e tempos; nenhum PASS sem execução. QG-1, revisão, verificador e QG-2 por gatilho vigente.
- [ ] Governança avalia o laboratório antes de liberar os dois pilotos, sem pedir aprovação presidencial do método já autorizado. Não corrigir jogos aqui nem gerar 120 variantes.
