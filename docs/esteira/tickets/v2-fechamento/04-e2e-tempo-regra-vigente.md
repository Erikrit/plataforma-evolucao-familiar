# 04: Teste de tempo dos jogos segue a regra vigente

**O que entregar:** `npm run e2e:tempo-jogos -w @pef/web` passa no jogo atual, conferindo a dica gradual do Labirinto e o pedido de Histórias em cenas.

**Bloqueado por:** 03

**Status:** BLOCKED

**Motivo do bloqueio:** a suíte não está em nenhum portão, e a sessão da EST-V3 só a roda por ele. Incluir `e2e-tempo-jogos` em `esteira.config.json`, pelo fluxo atual; depois, mudar este ticket para READY.

**Risco:** baixo

**Muda:** `apps/web/scripts/e2e-tempo-jogos.mjs`. Nenhum jogo muda.

**Contexto:** ler primeiro `.esteira-local/contexto/04-e2e-tempo-regra-vigente.md`. Abrir outro arquivo só se faltar algo nele, além do código acima.

**Causa conhecida (01/01/2027):**
- **Labirinto e Entrega no Jardim:** `provarCampoDoLabirinto` espera a casa destacada depois da primeira Dica. Pela regra vigente, a primeira só orienta; o destaque vem no segundo pedido feito no mesmo lugar (`tabuleiro-labirinto.tsx`). Quatro cenários falham.
- **Histórias em cenas:** `provarMesaDeOrdenacao` procura um parágrafo com "menor" ou "Forme a palavra", que esse jogo não tem. Dois cenários falham.

Com os dois trechos corrigidos numa cópia, os seis passaram. O defeito é do teste.

**Faixa delegada:**
- Desenvolvimento decide: forma de localizar o pedido de cada jogo; nomes internos
- Especialistas: dúvida sobre o que a primeira Dica pode mostrar → especialista-jogos
- Presidente: mudar a regra da Dica; retirar cenário; mudar um jogo

## Requisitos

- PIL-P03-07 — docs/modulos/03-desenvolvimento-laurinha/ESPECIFICACAO.md, linhas 483–485

## Critérios

- [ ] O teste confere que a primeira Dica orienta sem destacar casa e que a segunda, no mesmo lugar, destaca
- [ ] Em Histórias, o teste localiza o pedido que a tela mostra. Nos três jogos de ordenar, falha com mensagem clara se não o encontrar
- [ ] Nenhuma asserção, tamanho, limite ou cenário é retirado ou reduzido
- [ ] `npm run esteira:qg -- --checagem e2e-tempo-jogos --demanda V2-FECHAMENTO` passa duas vezes seguidas, com todos os cenários

## Preparação e conferência

As mesmas do [ticket 03](03-e2e-partidas-estavel.md): banco de teste, build e variáveis antes de `iniciar`; conferência manual das asserções depois do `trazer`.
