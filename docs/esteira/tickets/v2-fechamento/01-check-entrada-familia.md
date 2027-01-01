# 01: Consertar a checagem da entrada da família

**O que entregar:** `npm run check:e1-01 -w @pef/api` volta a passar conferindo as telas atuais.

**Bloqueado por:** nenhum

**Status:** READY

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

- [ ] A checagem passa nas telas atuais
- [ ] Ela confere que `/` e `/f` não pedem login, não apontam para família fixa e oferecem criar e acessar
- [ ] As outras cinco conferências são mantidas
- [ ] Ela falha quando uma dessas regras é quebrada: demonstrado em memória com pelo menos três casos

## Decisões de implementação
