# 01: Consertar a checagem da entrada da família

**O que entregar:** `npm run check:e1-01 -w @pef/api` volta a passar conferindo as telas atuais.

**Bloqueado por:** nenhum

**Status:** COMPLETED

**QG-2:** PENDENTE_ENTREGA

**Risco:** baixo

**Muda:** `apps/api/scripts/check-e1-01.mjs`. **Lê:** as telas que ele confere, `apps/web/src/app/page.tsx`, `apps/web/src/app/f/page.tsx` e o componente das duas, `apps/web/src/componentes/boas-vindas-familia.tsx`. Nenhuma tela muda.

**Contexto:** ler primeiro `.esteira-local/contexto/01-check-entrada-familia.md`. Ele traz este ticket, os trechos dos requisitos, a ficha do projeto e as decisões. Abrir outro arquivo só se faltar algo nele, além do código abaixo.

**Causa conhecida (01/01/2027):** só a conferência `home-sem-login-global` falha. Ela procura a frase "Não há login global" em `painel-fundacao.tsx`; a frase saiu na modernização, e a entrada sem sessão hoje fica em `/` e `/f`. A tela está certa.

**Faixa delegada:**
- Desenvolvimento decide: nomes internos; ordem das conferências; forma de ler a tela; troca por conferência equivalente
- Especialistas: conferência de recurso que não existe mais → qa-testes
- Presidente: mudança na tela; mudança de requisito

## Requisitos

- E1-ENT-01 — docs/modulos/01-fundacao-familiar/ESPECIFICACAO.md, linhas 287–287
- CA-PIL-P01-01 — docs/modulos/01-fundacao-familiar/ESPECIFICACAO.md, linhas 492–492

## Critérios

- [x] A checagem passa nas telas atuais
- [x] Ela confere que `/` e `/f` não pedem login, não apontam para família fixa e oferecem criar e acessar
- [x] As outras cinco conferências são mantidas
- [x] Ela falha quando uma dessas regras é quebrada: demonstrado em memória com pelo menos três casos

## Decisões de implementação

- [troca por conferência equivalente] `home-sem-login-global` deixa de procurar a frase removida e confere cinco regras da entrada sem sessão: sem login, sem família fixa, mesma entrada em `/` e `/f`, oferece criar, oferece acessar. `painel-fundacao.tsx` continua coberto nas duas primeiras, como antes.
- [forma de ler a tela] As telas são lidas como texto, sem comentários, como em `check-catalogo-visual.mjs`.
- [nomes internos] A prova em memória é o resultado `prova-entrada-quebrada` e roda junto da checagem.

## Evidências

- Fingerprint: `sha256:369f0b5e3b2b144b2f70854aac1c3d7e8314e08974b0b43e725d25069b34d484`.
- Antes: `check-e1-01` FAIL só em `home-sem-login-global`. Depois: PASS, com 10 quebras em memória percebidas.
- QG-1 PASS: lint, typecheck, testes afetados e `check-e1-01`. Verificador PASS.
- Revisão feita (mais de 60 linhas alteradas): Padrões sem violação; quatro furos da Especificação corrigidos, com QG-1 repetido.
- Limite: a checagem lê o texto das telas; refatoração legítima delas pode exigir ajuste. Navegador não testado neste ticket.

## mensagemCommit

```
fix(api): checagem da entrada da família volta a proteger / e /f

A conferência procurava uma frase retirada na modernização. Agora verifica, nas telas atuais, que a entrada sem sessão não pede login, não aponta para família fixa e oferece criar e acessar, com prova em memória de que percebe cada quebra.

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>
```
