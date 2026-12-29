# 01: Consertar a checagem visual do catálogo

**O que entregar:** `npm run check:catalogo-visual -w @pef/api` volta a passar conferindo a tela atual. Hoje falha porque procura textos e estruturas de telas antigas.

**Bloqueado por:** nenhum

**Status:** COMPLETED

**QG-2:** PENDENTE_ENTREGA

**Risco:** baixo

**Contexto:** ler primeiro `.esteira-local/contexto/01-check-catalogo-visual.md`. Ele traz este ticket, os trechos dos requisitos, a ficha do projeto e as decisões. Abrir outro arquivo só se faltar algo nele, além do código abaixo.

**Muda:** só `apps/api/scripts/check-catalogo-visual.mjs`. **Lê:** os arquivos de tela que ele já confere e os componentes que eles usam. A tela não muda.

**Faixa delegada:**
- Desenvolvimento decide: nomes internos; ordem das conferências; forma de ler a tela; troca por conferência equivalente
- Especialistas: conferência de recurso que não existe mais → qa-testes
- Presidente: mudança na tela; mudança de requisito

## Requisitos

- UX-03 — docs/modulos/03-desenvolvimento-laurinha/ESPECIFICACAO.md, linhas 291–291
- UX-04 — docs/modulos/03-desenvolvimento-laurinha/ESPECIFICACAO.md, linhas 292–292
- UX-05 — docs/modulos/03-desenvolvimento-laurinha/ESPECIFICACAO.md, linhas 293–293

## Decisões que afetam

- catalogo-visual — docs/esteira/tickets/piloto-01/14s-residuais-qualidade-jogos.md, linhas 18–18

## Critérios

- [x] A checagem passa e cobre UX-03, UX-04 e UX-05 na tela atual
- [x] Toda conferência que hoje passa é mantida
- [x] Cada conferência que hoje falha é trocada por equivalente na tela atual ou retirada, com o motivo escrito neste ticket
- [x] "Sequência" saiu do catálogo com autorização: essa conferência sai sem nova consulta
- [x] A checagem falha quando um item conferido some da tela: demonstrado com pelo menos três casos

## Decisões de implementação

- [forma de ler a tela] Lê o código das telas sem os comentários e procura o uso do item (elemento, propriedade, texto), não só a importação.
- [ordem das conferências] Conferências agrupadas por UX-03, UX-04 e UX-05.
- [troca por conferência equivalente] As conferências que falhavam foram trocadas conforme a tabela abaixo.
- [troca por conferência equivalente] A própria checagem retira sete itens da tela, em memória, e exige falhar em cada um.

## Conferências que falhavam

| Antiga | Destino | Motivo |
|---|---|---|
| `Sequência` nos nomes curtos | Retirada | O jogo saiu do catálogo com autorização |
| `cols={4}` na página de jogos | Trocada: `gradeCatalogo` com 2 colunas e 3 a partir de 600 px | A grade passou para o CSS no PALCO 08D, homologado em 09/12/2026 |
| `ItemCatalogoJogo` ou `miniaturaJogo` | Trocada: `CartaoJogo` com `CapaJogo` e nome completo | O 08D trocou a miniatura pelo cartão com capa |
| `Escolher fase` na página de jogos | Trocada: "Ver trilha", `MapaFases` e "Escolha uma fase" na partida | A escolha fica dentro do jogo (E5-F04) |
| `primeiraFasePendente` na página de jogos | Trocada: `destinoAberturaDoJogo` e o link do cartão | A regra de abertura mudou de função: fase pendente, ou mapa se tudo concluído |
| `jogoCompletoAposEstaFase` na partida | Trocada: `tipoComemoracao` e a regra de todas as fases | A função foi substituída; continua valendo E5-ACE-13 |
| `Biblioteca ·` no cabeçalho | Trocada: `tituloDaPessoa("Biblioteca", nomePessoa)` | O título agora é "Biblioteca de (nome)" |
| `estrelas disponíveis` no cabeçalho | Trocada: `SaldoEstrelas` no cabeçalho e o texto no componente | O texto foi para o componente compartilhado |

## Divergências encontradas, fora deste ticket

A checagem confere a tela atual. Acertar a tela ou o texto do requisito é decisão do Presidente.

- E5-F01 e E5-ACE-13 pedem quatro ícones por linha; a tela segue o 08D, com duas ou três colunas.
- DEV-F01 e DEV-F03 chamam a primeira aba de "Explorar"; a tela mostra "Ativas".
- DEV-F01 pede "Biblioteca · Nome da pessoa"; a tela mostra "Biblioteca de (nome)", conforme o ticket 11b do PILOTO-01.

## Evidências

- Antes: `check-catalogo-visual` em FAIL (exit 1), 29/12/2026 15:55 UTC.
- QG-1: PASS (lint, typecheck, testes afetados e `check-catalogo-visual`), base `c87a117`, fingerprint `sha256:2f9fdb5f1e0fabf332963ee151a5779e1d0549ad3c9cf52632aca3a5b6f67a84`.
- Revisão: dois achados corrigidos (retorno com filtros sem cobertura; trechos da prova longos demais).
- Verificador: PASS no mesmo fingerprint.
- Limites: a checagem lê o código e não abre a tela no navegador. Não confere o parâmetro `mapa=1` entre o link e a partida, nem os rótulos de estado das fases no mapa.

## mensagemCommit

```
test(catalogo): conferir a tela atual na checagem visual

A checagem falhava por procurar textos e estruturas de telas antigas. Agora cobre UX-03, UX-04 e UX-05 e prova que falha quando um item some.

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>
```
