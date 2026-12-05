# 13: Refatoração geral — código duplicado e sem uso

**O que entregar:** Varredura do projeto inteiro (`apps/api`, `apps/web`, `scripts/`) removendo código duplicado e sem uso, sem mudar comportamento. Cada remoção ou unificação é coberta pelos portões existentes; o que não tiver cobertura ganha teste antes de mudar.

**Bloqueado por:** 01 a 11 (roda depois de toda a implementação do Marco 1 e antes do encerramento no 12)

**Status:** COMPLETED — 2026-11-28; fingerprint `sha256:ebfabc300244df248b67e9ca68228a32d217fb269f6632019decc3278a5ae1a4`

**Costura:** QG-1 e QG-2 completos (lint, typecheck, build, checks e smokes com banco e API locais)

**Risco:** medio

## Pontos já conhecidos (revisão do ticket 01)

- Faixas Pequenos/Médios/Grandes definidas em vários lugares: `lib-regua-atividades.mjs`, `ficha-padrao.ts`, `ficha-atividade.tsx`, `apps/web/src/lib/api.ts` e `NOMES_TRILHA` em `apps/web/src/lib/trilhas-jogos.ts`.
- Valores de `lugar` repetidos na régua, em `ficha-padrao.ts`, na migração e na web.
- Tipo `DesafioCatalogo` repete os campos de `LinhaFicha`; `smoke-e4` reimplementa parte da checagem da ficha.
- Exports sem uso, como `FAIXAS_FICHA` fora de `ficha-padrao.ts`.
- `check-e4` valida por busca de trechos de texto, o que é frágil.
- Do ticket 02: teto `LIMITE_CATALOGO_ATIVO` (60) espelhado em `constantes-desenvolvimento.ts`, no texto procurado pelo `check-e4` e em `smoke-e4`; totais 40/44 soltos em `carga-oficial`, `check-e4`, `qg-cat-01` e no teste da régua; filtros `ativo !== false` repetidos fora da régua.
- Do ticket 03: totais 60/4 também em `qg-cat-trilhas`; o `where` Prisma `{ familiaId: null, origem: "catalogo" }` repetido entre `qg-cat-trilhas` e `qg-cat-01`.
- Do ticket 04: `qg-cat-01` confere `jogos === 8`, desatualizado desde DEV-CAT-M1 (a base já tinha 12 jogos) e fora dos portões; `check-cat-04` diz “oficial 8/120” sobre o subconjunto antigo.
- Do ticket 04 (régua): a divisão por `inicio`/`pista` na escolha se repete em cinco pontos (rótulo, dica, letra inicial, distrações parecidas, regra por trilha); a normalização do início aparece duas vezes; a checagem de fonte do `aria-label` em `check-e5` procura o literal exato.
- Do ticket 05: `DIRECOES_CORES` e `andar` (caminho-cores.ts) repetem `DIRECOES` e `proximaPosicao` do tabuleiro do labirinto; alfabeto das cores repetido entre lista e regex no motor do servidor.
- Do ticket 04 (comportamento a decidir): a carga oficial faz upsert e não desativa um jogo que saiu do catálogo. No banco local, o `mae-filhote` carregado antes da retirada ficou ativo e foi desativado à mão (`ativo = false`).

## Decisão adiada para este ticket

- **Faixas de duração da matriz de cobertura** (até 10, até 20 e acima de 20 minutos), definidas no código sem base na especificação. Com as 60 atividades prontas, levar ao responsável se mantém, ajusta ou remove (decisão de 2026-11-27).
  - **Decidido em 2026-11-28:** o responsável manteve as faixas como estão (só informativas).

## Critérios

- [x] Nenhum código sem uso nem duplicação relevante restante, com a lista do que foi removido ou unificado
- [x] Comportamento preservado: QG-1 e QG-2 PASS com fingerprint, régua e smokes nos mesmos totais de antes
- [x] Faixas de duração da matriz decididas pelo responsável e aplicadas
- [x] Nenhuma mudança de banco destrutiva sem aprovação explícita

## Resultado (2026-11-28)

**Removido (sem uso):**

- `scripts/qg-cat-01.mjs` e `qg:cat-01`: falhava desde o Marco 1 (`jogos === 8`), gravava evidência em `docs/esteira/estado/` e foi substituído pelo `qg-cat-trilhas`.
- `scripts/diag-renovar-sugestoes.mjs`: diagnóstico pontual, sem comando.
- Web (`lib/api.ts`): `obterAcessos`, `alterarProgramacaoMedicamento` + `AlteracaoProgramacaoMedicamento`, `obterResumoPrevia`, `guardarDesafio`, `retirarDesafioGuardado`. Os endpoints da API ficam; só o cliente sem chamada saiu.
- Web: `consultaCategoriaJogos` (deprecated), `caminhoAposSlug`, `podeAcompanharDesenvolvimento` e `VERSAO_TWEMOJI` (virou comentário).
- API: `ehResponsabilidade`, `combinacoesPorArea`, `STATUS_MEDICAMENTO` + `StatusMedicamento`, `ORIGEM_CONTEUDO_AUTORAL`, e o `export` de `FAIXAS_FICHA`, `SegurancaPorFaixa` e `FaixaFicha`; na régua, o `export` de `LUGARES`.
- `lib-authz-smoke.mjs`: `IDS_SEED` e `resolverPessoa`.

**Unificado:**

- `prisma/catalogos-oficiais.mjs`: uma só composição dos catálogos de jogos, que é usada pela carga, pela régua, pelo check-e5 e pelo qg-cat-trilhas. Concentra também `TOTAIS_ATIVIDADES` (60/4), que antes estava solto na carga, no check-e4 e no qg-cat-trilhas, e `ativos`/`estaAtivo`, no lugar de `ativo !== false` repetido.
- `scripts/lib-fonte-api.mjs`: carrega o TypeScript do servidor e da web nos scripts. O registro do ts-node repetido em check-cat-03, check-cat-04 e check-e5 saiu. O `smoke-e4` lê `LIMITE_CATALOGO_ATIVO` da constante (o espelho saiu). A régua lê áreas, faixas e lugares do servidor. O check-e4 confere os limites pelo valor, não mais pelo texto.
- Carga oficial: os campos do jogo e da fase são escritos uma só vez para `create` e `update`.
- Faixas etárias: `FAIXAS_ETARIAS` em `constantes-desenvolvimento.ts`, usada pela ficha, pela faixa da pessoa nas sugestões e pela régua. Na web, `lib/faixas-etarias.ts` é usada pelos tipos de `api.ts`, pelas trilhas e pela ficha.
- Os tipos `DesafioCatalogo` e `LinhaFicha` passam a vir dos selects do Prisma.
- Web: `direcoes-grade.ts` atende o Labirinto e o Caminho de cores.
- Motor das cores: as casas válidas vêm da lista de cores, sem a regex repetida.
- Régua de jogos: `regraDaEscolha` concentra a divisão entre início e pista e a normalização do início.
- check-e5: o `aria-label` da escolha agora é conferido pelo comportamento, com `rotulos-escolha.ts`. O código Twemoji vem do módulo da web, sem cópia.
- check-cat-04: a base de 8 jogos fica nomeada como "até o CAT-04", não como "oficial".
- Na revisão: `ONDE_CATALOGO_GLOBAL` (constantes-desenvolvimento.ts) substitui o `where` `{ origem: "catalogo", familiaId: null }`, que se repetia oito vezes nos serviços de desafios, participações e sugestões, além de smoke-e4 e qg-cat-trilhas. A carga oficial mantém o literal porque roda na VPS sem ts-node.
- Na revisão: o smoke-e4 confere a ficha das sugestões com `avaliarFicha` da régua, sem reimplementar a regra. O apelido `CATALOGO_CARREGADO` saiu, e a régua e os testes usam `CATALOGO_JOGOS_E5`, `ativos` e `estaAtivo`. As faixas da web passaram ao formato `min`/`max` do servidor, e o check-e4 confere que são iguais.

**Mantido de propósito:**

- Espelhos entre web e API (faixas, lugares, tipos de resposta): são dois pacotes sem biblioteca comum. Unificar exige um pacote compartilhado, o que é decisão de arquitetura.
- A migração SQL com os valores de `lugar`, porque migração aplicada não se edita.
- Os totais esperados nos testes da régua (60, 18 ativos e 5 arquivados): são oráculos independentes.
- Scripts sem comando que ainda passam (exit 0 em 2026-11-28, com a API local) ganharam comando em vez de sair: `check:catalogo-visual`, `check:lembretes-lote`, `check:m01-acessos-corr`, `check:m01-simp-cad` e `smoke:est-02-sessao`.
- `export` de tipos só usados no próprio arquivo (Config* dos motores, tipos de `api.ts`): fazem parte da superfície do módulo, não são código morto.
- Por decisão do responsável em 2026-11-28, a carga continua sem desativar o jogo que sai do catálogo. Fica como ticket proposto.

## Evidências

- QG-1 integral PASS: `docs/esteira/evidencias/DEV-CAT-M1-CONTEUDO/qg1-2026-11-28T16-11-23-515Z.json`.
- QG-2 integral PASS: `qg2-2026-11-28T16-17-40-848Z.json`, com o mesmo fingerprint.
- Totais iguais à linha de base: régua de jogos 65/65 e 23 jogos; régua de atividades 21/21, 60 ativas e saída `--json` idêntica byte a byte; check-e4 14; smoke-e4 24; smoke-e5 55; carga 60/4.
- Verificador: PASS. Revisão: Padrões sem violação; os achados de Especificação foram corrigidos.

## Ticket proposto

- A carga oficial passar a desativar o jogo que saiu do catálogo. Fica adiado por decisão do responsável em 2026-11-28.

## mensagemCommit

```
refactor: remove código sem uso e unifica catálogos e faixas

Uma só composição dos catálogos, faixas etárias e filtro do catálogo
global; scripts leem limites do servidor. Sai o qg-cat-01, quebrado
desde o Marco 1. Comportamento preservado: QG-1 e QG-2 com os mesmos
totais.
```
