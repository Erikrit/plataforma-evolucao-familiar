# EST-V3 — Proposta de adoção supervisionada

**Estado: PROPOSTA de 29/12/2026. Não adotada.** Em 29/12/2026 o Presidente aceitou os limites do começo e a revisão depois de cinco tickets. A adoção é outra decisão dele, depois do teste dos dois comandos (PV3-02).

## O que seria adotado

O fluxo enxuto (`scripts/esteira-v3/src/enxuto`) para executar um ticket por vez, com o Presidente disponível para responder. A esteira atual continua funcionando e é o caminho de volta.

## Evidência

| Prova | Fluxo | Entrega |
|---|---|---|
| Prova enxuta e D08 | Concluído, duas vezes | Tarefa mínima, fictícia |
| Painel, fatia 1 | Concluído, com uma pergunta ao Presidente | Conferidor 11 de 11 |
| Painel, fatia 2 | **Não concluído** (`DUVIDA_REPETIDA`): ticket mal delimitado | Conferidor 16 de 16 |
| [Teste real 01](TESTE-REAL-01.md) | Concluído, sem perguntas | Conferidor: tudo passou |

## Limites do começo (aceitos em 29/12/2026)

- Tickets de risco baixo ou médio. Ficam no fluxo atual: saúde, permissão, migração de banco, publicação e fechamento de versão.
- Um ticket por vez, em cópia local sem remoto. Nada é publicado pela esteira.
- Modo sem acompanhamento continua bloqueado.
- Tema de especialista é uma pergunta fechada; pergunta conhecida se responde antes de iniciar.
- Revisão depois de cinco tickets: interrupções L1/L2, retrabalho, tempo e defeitos encontrados depois.

## Uso de um ticket

A partir da pasta do projeto, com Node 24.24.0:

1. `node scripts/esteira-v3/src/uso/copia.ts preparar <ticket> <pasta-nova>` cria a cópia sem remoto, confere o ticket e instala as dependências.
2. Dentro da cópia: `node <projeto>/scripts/esteira-v3/src/enxuto/cli.ts iniciar <ticket>` e, se houver pergunta, `responder`.
3. De volta ao projeto: `node scripts/esteira-v3/src/uso/copia.ts trazer <pasta-da-copia>` cria a branch local `est-v3/<ticket>`, com um commit.
4. Revisar a branch e decidir a junção. Nenhum comando faz push, junção ou mudança na pasta aberta.

**A preparação recusa** ticket fora da demanda ativa aprovada, bloqueado ou de fechamento; risco alto; mudança em saúde, permissão, banco, publicação ou controles da esteira; e pacote acima do teto. O ticket precisa da linha `**Muda:**`, com arquivos ou pastas entre crases, além do que o pacote já exige.

**Trazer recusa** execução sem sucesso, código alterado depois do QG-1 e arquivo fora dos limites, mesmo que o ticket não o tenha declarado.

**Limites conhecidos:**
- O filtro de assuntos olha o caminho do arquivo. Quem escreve o ticket continua responsável por declarar o risco certo.
- A cópia não recebe `.env`. Se o portão do ticket usar banco e servidor locais, a preparação avisa. Para os primeiros tickets, preferir os que não usam.
- O commit inclui o estado da esteira. Se a `develop` avançar no mesmo período, `atual.json` pode dar conflito na junção.

O código fica em `scripts/esteira-v3/src/uso/`, fora do teto de 600 linhas de `src/enxuto/`, que não mudou.

## O que falta antes de adotar

1. ~~Comandos de uso diário.~~ Feitos em 29/12/2026; 8 testes passam em Linux e no Windows do Presidente. A geração do cliente Prisma na cópia será confirmada no primeiro uso.
2. ~~Juntar a `develop`.~~ Feito em 29/12/2026 (`aa8a3903`), sem conflito.
3. PR para a `develop` com CI verde. Fora da pasta nova e dos documentos, mudam: 5 arquivos em `scripts/esteira/`, as 2 cópias de `orquestrado.md`, `check-catalogo-visual.mjs` e uma entrada em `esteira.config.json`, que põe essa checagem no QG-1.
4. Decisão formal do Presidente e homologação da F4 nesse alcance supervisionado.

**O que o CI não cobre:** ele roda o lint de todo o repositório e os testes da esteira atual, mas não os de `scripts/esteira-v3`, que pedem Node 24.24.0 e dependências próprias. Esses rodam à mão. Recomendação: uma tarefa própria no CI, em ticket separado.

**Código que entra sem uso:** a branch traz também a versão anterior da EST-V3 (F0 a F4, `src` fora de `enxuto`, `uso` e das partes que eles importam). Ela não é usada no dia a dia. Recomendação: entrar assim agora e retirar o que sobrar depois da revisão dos cinco tickets.

## Depois

Hoje não há ticket elegível na demanda ativa; o primeiro uso virá da demanda de fechamento da V2. Com a adoção, a PV3-02 libera a demanda de fechamento da V2 e, em seguida, o realinhamento da V3.
