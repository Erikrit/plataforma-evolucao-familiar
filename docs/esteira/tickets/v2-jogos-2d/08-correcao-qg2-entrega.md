# 08 — Correção do QG-2 de entrega (e2e Cobrinha + smoke-lan-ope)

**Demanda:** `V2-JOGOS-2D` · **Status:** COMPLETED · **Risco:** medio

**Base:** `5f2c80d`

**Bloqueado por:** nenhum (abre após FAIL do QG-2 de entrega do [07](07-homologacao.md))

**Origem:** fechamento de entrega do ticket 07 em 2026-12-08 — `qg2 --entrega --integral` FAIL.

**Evidência:** `docs/esteira/evidencias/V2-JOGOS-2D/qg2-2026-12-08T14-29-27-885Z.json`

**Costura:** `apps/web/scripts/e2e-partida-2d.mjs` (Cobrinha); ambiente/API para `smoke:lan-ope` se ainda falhar após o e2e.

**Fecha entrega:** sim (retoma o fechamento da demanda após o verde)

## Causa registrada

1. **e2e-partida-2d** — `jogarCobrinha`: timeout 30s em `locator('[data-casa="34"]').tap()` após `goto` da fase 13. Casa 34 existe no cenário; hipótese: botões ficam `disabled` até o Pixi ficar pronto e a cena não libera em headless, ou a página não monta o tabuleiro a tempo.
2. **smoke-lan-ope** — `LAN-OPE-03-projecao-fechada` com `chavesCom: null` (lista de operador vazia/ausente). Recarga tentou `prisma:generate` e falhou com `EPERM` no `query_engine-windows.dll.node` (DLL travada pela API em execução). Pode ser ambiente (`PEF_OPERADORES_EMAILS` / processo Node segurando o engine), não regressão do lote 2D.

Demais checagens do QG-2 integral: PASS (build, testes, authz, carga-trilhas, smokes e1–e5, lan-apr/sug, verificar-tela).

## Critérios

- [x] e2e-partida-2d passa incluindo Cobrinha (toque, dica, teclado, conclusão) em modo normal e reduzido.
- [x] smoke-lan-ope PASS no ambiente local de QG. As sugestões da rodada ocupam as três primeiras posições mesmo após execuções consecutivas, com as mesmas assertivas de paginação e projeção.
- [x] Reexecutar QG-2 de entrega da demanda (`--entrega`; usar `--integral` só se o portão exigir as áreas da homologação) até PASS e `--verificar-entrega` exit 0.
- [x] Atualizar ticket 07 e demais tickets da demanda com o fingerprint de entrega.

**Diagnóstico confirmado:** o toque alcançou a casa 34. O E2E aguardava uma explicação retirada no aceite do 07. A regressão agora verifica separadamente o realce da laranja e da roxa e o contador zerado. Na suíte completa, a saída da partida também podia fechar o contexto durante a leitura do catálogo. O encerramento agora aguarda as rotas em andamento. No smoke, as datas retroativas intercalavam sugestões de rodadas distintas.

**QG-2:** PASS — entrega sha256:02ad171e73c1f518e6af43bfd79c13daf97a9d3cdf384bdc954f7dfb77dc18d1

**QG-1:** PASS (4/4). **Verificador:** PASS. QG-2 integral com 18/18 checagens e E2E 31/31. Evidências locais em docs/esteira/evidencias/V2-JOGOS-2D/.

**mensagemCommit:** test(jogos): estabiliza a regressão 2D e o smoke de operação
