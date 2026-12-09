# 18: Correção do e2e da Cobrinha no QG-2 integral

**Demanda:** `V2-EXPERIENCIA` · **Tipo:** correcao · **Origem:** QG-2 de entrega do ticket 07, reexecução de 2026-12-09

**O que entregar:** o e2e da partida 2D cobre a Cobrinha de forma estável. Ele passa isolado e também depois das demais checagens do QG-2 integral (smokes e `carga-trilhas`) no banco local, sem depender de execução anterior.

**Bloqueado por:** nenhum

**Status:** COMPLETED (base fa20322) · fingerprint sha256:021a4aff06db356321ab788b5ba434c95819f39ec72851f80bf3acc463d45b21

**Aprovação:** correção de teste ou de ambiente de checagem, sem mudança de regra. O comportamento da Cobrinha foi aprovado no V2-PALCO 08A, com a referência COB-03 no próprio e2e. Se o diagnóstico apontar defeito no jogo ou na carga oficial, voltar à triagem antes de mudar código de produto.

**Costura:** `apps/web/scripts/e2e-partida-2d.mjs`, função `jogarCobrinha` (por volta das linhas 1023–1100), e, se a causa for o ambiente, a recarga local de `scripts/esteira/qg.mjs`

**Risco:** baixo

## Diagnóstico inicial (causa ainda desconhecida: chamar `diagnosticar`)

- Evidência integral: `docs/esteira/evidencias/V2-EXPERIENCIA/qg2-2026-12-09T18-37-43-786Z.json`. 17 de 18 checagens PASS; `e2e-partida-2d` FAIL na linha 1037: `locator('[data-casa="46"]:enabled')` não ficou visível em 45 s.
- A falha se repete isolada: `checagem-e2e-partida-2d-2026-12-09T18-39-03-789Z.json`.
- O mesmo código do app (`db5e1db`; `cd89068` só mexe em docs) passou isolado com 31 de 31 às 18:22 (`checagem-e2e-partida-2d-2026-12-09T18-22-34-744Z.json`), antes do QG-2 integral. A Feira, corrigida no 17, passou nas duas execuções.
- Hipótese: `jogarCobrinha` usa `jaNoCatalogo: true` e depende do estado da Cobrinha no catálogo do banco local. A `carga-trilhas` ou um smoke do QG-2 alteram esse estado.
- A recarga local automática não rodou: `prisma generate` deu EPERM no `query_engine-windows.dll.node`, travado por processos node em execução (API local). Isso impede o mecanismo `recargaLocal` de limpar o estado.

## Como isolar a falha antes de repetir o portão

1. Na primeira falha, guardar captura, URL final, erros do navegador, resposta do catálogo para a pessoa fictícia, requisição de início da Cobrinha e estado do tabuleiro (ausente, carregando, com erro ou botões desabilitados). O seletor da casa 46 é calculado da referência COB-03. O timeout sozinho não demonstra seletor obsoleto nem defeito no jogo.
2. Comparar antes e depois das checagens que precedem o e2e (incluindo carga-trilhas e smokes), na mesma revisão e no mesmo banco. Cobrinha usa o catálogo real da pessoa de seed e intercepta início e conclusão; verificar se a rota acessou essa configuração e se o payload interceptado abriu a mesa. Se a mesma entrada válida falhar no produto, tratar a regressão na triagem. Se só a preparação da prova variar, corrigir o teste ou o ambiente e manter os asserts de toque, bloqueio, saída e conclusão.
3. Tratar EPERM como falha da recuperação local. Identificar o processo que mantém o motor Prisma em uso e ajustar a recuperação local antes de depender dela. Preservar o erro original do e2e. Confirmar a correção com a suíte 2D no ambiente preparado pelo QG-2, antes de repetir o portão integral do 07.

## Causa raiz (diagnóstico de 2026-12-09)

**Ambiente de checagem, não o jogo nem a carga.** O `next start` local (iniciado às 13:15) continuou servindo o build antigo depois que a checagem `build` do QG-2 integral regravou `apps/web/.next` às 15:33.

- Evidência: no laço `node scripts/e2e-partida-2d.mjs --cobrinha`, a página da partida pede `/_next/static/chunks/891-0c151c70bda1cb53.js`, o servidor responde 400 e aparece `ChunkLoadError: Loading chunk 891 failed` / "Application error". Nenhum tabuleiro é montado.
- O HTML servido trazia o buildId `1l71Qd4o…`; o `.next/BUILD_ID` em disco era `DNPSruVl…`. O único chunk ausente no disco era o `891-0c15…` (no disco, `891-94b5…`).
- O catálogo da pessoa de seed estava íntegro: Cobrinha ativa, fase 1 liberada. Isso descarta a hipótese de carga ou smoke.
- A API local também era anterior ao `dist` novo e prendia `query_engine-windows.dll.node`: `prisma generate` deu EPERM, reproduzido com a API rodando.
- O PASS das 18:22Z testou o servidor antigo, não a árvore daquele momento.

**Correção (decisão do humano em 2026-12-09: reiniciar local):** `scripts/esteira/servidores-locais.mjs`, chamado pelo `qg.mjs`.
- Antes de uma checagem que requer `api-local` ou `web-local`, o servidor desta máquina iniciado antes do seu build é encerrado e sobe de novo pelo `ambienteTela`, com o `envApi` do adaptador.
- A API para antes da recarga do banco.
- No fim, o portão encerra só o que ele mesmo subiu. Os servidores do humano precisam ser iniciados de novo depois do portão.
- O e2e não mudou.

## Critérios

- [x] COR-18-01: causa raiz identificada e escrita no ticket, com evidência (estado do banco, página ou teste).
- [x] COR-18-02: `e2e-partida-2d` PASS isolado logo depois de uma execução do QG-2 integral no mesmo banco local, sem reset manual.
- [x] COR-18-03: nenhum outro caso do e2e regride (31 de 31 ou a nova contagem justificada).

## Evidências

- QG-1 PASS (lint, typecheck, testes-afetados): `qg1-2026-12-09T21-25-27-673Z.json`; `esteira:testar` 68/68.
- QG-2 integral (sem `--entrega`) 18/18 PASS, com API e web reiniciadas pelo portão: `qg2-2026-12-09T21-17-36-367Z.json`. A diferença para a árvore final é só um comentário, provada pelo verificador.
- `e2e-partida-2d` 31/31 logo depois, sem reset: `checagem-e2e-partida-2d-2026-12-09T21-21-38-947Z.json`. Na árvore final: `checagem-e2e-partida-2d-2026-12-09T21-29-27-639Z.json`.
- EPERM: reproduzido com a API rodando. A recarga com a API parada pelo portão passou com exit 0.
- Verificador: PASS.

**QG-2:** PASS — entrega sha256:021a4aff06db356321ab788b5ba434c95819f39ec72851f80bf3acc463d45b21 (07, 2026-12-09, qg2-2026-12-09T23-09-34-183Z.json)

**mensagemCommit:**

```
fix(esteira): portão reinicia web e API locais anteriores ao build

O build do QG-2 regravava .next e dist por baixo dos servidores já rodando:
a web servia pedaços inexistentes (ChunkLoadError na Cobrinha) e a API
prendia o motor Prisma (EPERM na recarga). O qg agora reinicia o servidor
local mais velho que o build e para a API antes da recarga.
```
