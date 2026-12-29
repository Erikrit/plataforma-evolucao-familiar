# EST-V3 — Proposta de adoção supervisionada

**Estado: PROPOSTA de 29/12/2026. Não adotada.** A decisão é do Presidente (PV3-02).

## O que seria adotado

O fluxo enxuto (`scripts/esteira-v3/src/enxuto`) para executar um ticket por vez, com o Presidente disponível para responder. A esteira atual continua funcionando e é o caminho de volta.

## Evidência

| Prova | Fluxo | Entrega |
|---|---|---|
| Prova enxuta e D08 | Concluído, duas vezes | Tarefa mínima, fictícia |
| Painel, fatia 1 | Concluído, com uma pergunta ao Presidente | Conferidor 11 de 11 |
| Painel, fatia 2 | **Não concluído** (`DUVIDA_REPETIDA`): ticket mal delimitado | Conferidor 16 de 16 |
| [Teste real 01](TESTE-REAL-01.md) | Concluído, sem perguntas | Conferidor: tudo passou |

## Limites propostos para o começo

- Tickets de risco baixo ou médio. Ficam no fluxo atual: saúde, permissão, migração de banco, publicação e fechamento de versão.
- Um ticket por vez, em cópia local sem remoto. Nada é publicado pela esteira.
- Modo sem acompanhamento continua bloqueado.
- Tema de especialista é uma pergunta fechada; pergunta conhecida se responde antes de iniciar.
- Revisão depois de cinco tickets: interrupções L1/L2, retrabalho, tempo e defeitos encontrados depois.

## O que falta antes de adotar

1. **Uso diário.** A esteira recusa repositório com remoto. Nos testes, a cópia foi preparada por um script feito para cada ticket. Faltam um comando que prepare a cópia de **qualquer** ticket e outro que traga o resultado de volta para uma branch, sem commit automático na `develop`.
2. Juntar a `develop` (`fe4b547a`) nesta branch. A junção foi simulada e não tem conflito.
3. PR para a `develop` com CI verde. Fora da pasta nova e dos documentos, mudam 7 arquivos: 5 em `scripts/esteira/` e as 2 cópias de `orquestrado.md`.
4. Decisão formal do Presidente e homologação da F4 nesse alcance supervisionado.

## Depois

Com a adoção, a PV3-02 libera a demanda de fechamento da V2 e, em seguida, o realinhamento da V3.
