# Fechamento da V2 — proposta de demanda e entrada gradual da EST-V3

**Estado: PROPOSTA de 01/01/2027. PENDENTE de decisão do Presidente (L3).** Não muda estado, fila, base nem dependências. Cumpre o passo 3 da [ADO-01](evolucao-est-v3/ADOCAO-PROPOSTA.md) e a PV3-02.

## O que se pede

1. **Sucessão:** abrir a demanda `V2-FECHAMENTO` como única ativa. O PILOTO-01 fica suspenso até depois da V3, como já decidido na PV3-01, sem ser concluído nem cancelado.
2. **Transferência dos critérios do ticket 19:** adotar a [matriz do B7, §2](../produto/realinhamento/B7-CARTEIRA-PRIORIZACAO.md). Linhas `V2` passam para a nova demanda; linhas `P` ficam com o piloto; `V2+P` valem para cada um no seu escopo; `S` continua como condição de uso real. Nenhum critério é dispensado.
3. **Primeiro ticket** na EST-V3, descrito abaixo.

Base da demanda: o commit da `develop` na ativação. QG-2, QG-3 integrais e aceite humano final continuam no ticket de fechamento, pelo fluxo atual.

## Entrada gradual

Um ticket por vez até a revisão dos cinco. O que cresce é a dificuldade, não a quantidade simultânea.

| Ticket | Tipo | O que prova de novo |
|---|---|---|
| 1 | Checagem, sem banco: o descrito abaixo | `preparar`, sessão real e `trazer` na máquina do Presidente |
| 2 | Pequeno, com banco e servidor locais | Portão completo dentro da cópia |
| 3 | Correção pequena de tela | Especialista consultado num caso real |
| 4 e 5 | Risco médio, mais de um arquivo | Retrabalho e tempo em trabalho comum |

Os tickets 2 a 5 saem das linhas `V2` da matriz, depois de conferir o que ainda falha. Não estão definidos aqui.

**Para avançar:** `SUCESSO`, resultado aceito na revisão sem refazer e nenhuma pergunta L1/L2 ao Presidente. **Se falhar:** registrar a causa e repetir o mesmo nível. Falha de `preparar` ou `trazer` no ticket 1 para a adoção (ADO-01, condição 4).

## Ticket 1

**Por que este:** `check:e1-01` falha hoje. Cinco das seis conferências passam; a sexta procura um texto que saiu na modernização. A checagem está fora dos portões, e a regra da entrada ficou sem proteção automática. Os propostos M1 05 (contraste) e V2 10 (`smoke-lan-ope`) foram descartados: o código atual já traz as correções.

Na ativação, a checagem entra no QG-1 por `esteira.config.json`. Sem isso a sessão não pode rodá-la. O texto abaixo foi aceito por `preparar` em uma cópia descartável, com pacote de 4,7 KB.

````markdown
# 01: Consertar a checagem da entrada da família

**O que entregar:** `npm run check:e1-01 -w @pef/api` volta a passar conferindo as telas atuais.

**Bloqueado por:** nenhum

**Status:** READY

**Risco:** baixo

**Muda:** `apps/api/scripts/check-e1-01.mjs`. **Lê:** as telas que ele confere, `apps/web/src/app/page.tsx` e `apps/web/src/app/f/page.tsx`. Nenhuma tela muda.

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
````

## Decisão do Presidente

PENDENTE desde 01/01/2027.
