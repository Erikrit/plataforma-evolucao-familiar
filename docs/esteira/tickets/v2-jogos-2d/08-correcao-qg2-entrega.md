# 08 — Correção do QG-2 de entrega (e2e Cobrinha + smoke-lan-ope)

**Demanda:** `V2-JOGOS-2D` · **Status:** READY · **Risco:** medio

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

- [ ] e2e-partida-2d passa incluindo Cobrinha (toque, dica, teclado, conclusão) em modo normal e reduzido.
- [ ] smoke-lan-ope PASS no ambiente local de QG, ou documentar BLOCKED com requisito (`PEF_OPERADORES_EMAILS` + API reiniciável sem lock do Prisma) se for só ambiente.
- [ ] Reexecutar QG-2 de entrega da demanda (`--entrega`; usar `--integral` só se o portão exigir as áreas da homologação) até PASS e `--verificar-entrega` exit 0.
- [ ] Atualizar ticket 07 e demais tickets da demanda com `**QG-2:** PASS — entrega <fingerprint>`.
