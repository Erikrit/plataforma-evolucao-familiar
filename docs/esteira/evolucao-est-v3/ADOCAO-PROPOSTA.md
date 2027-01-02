# EST-V3 — Proposta de adoção supervisionada

**Estado: ADO-01 A APROVADA pelo Presidente em 30/12/2026, com as sete condições abaixo.** Entra em vigor quando este código estiver na `develop` com CI verde; até lá, vale o fluxo atual. O primeiro ticket real ainda depende das condições 4 e 5.

## Decisão ADO-01 — opção A aprovada

**Pergunta feita:** adotar a EST-V3 no modo supervisionado?

| Opção | O que acontece |
|---|---|
| **A — Adotar com as travas abaixo (recomendada)** | Vale quando o código entrar na `develop` com CI verde. Libera preparar a demanda de fechamento da V2 (PV3-02). |
| B — Adiar | Seguem os ensaios fictícios. Não há ticket real elegível: a demanda que traria o próximo depende desta adoção. |
| C — Não adotar | Segue a esteira atual. A PV3-02 precisa de nova decisão, porque está condicionada à adoção. |

**Condições aceitas com a opção A:**

1. **Alcance:** os [limites do começo](#limites-do-começo-aceitos-em-29122026), sem ampliar. Saúde, permissão, banco, publicação e fechamento de versão ficam no fluxo atual, inclusive QG-2, QG-3 e aceite da V2.
2. **Homologação da F4 só nesse alcance.** O candidato antigo (D05) continua reprovado, e o modo sem acompanhamento continua bloqueado.
3. **Exceção à [especificação](ESPECIFICACAO.md), §7.** Ela pede, antes do uso supervisionado, as etapas T01, T02, T04 e T05 concluídas com a matriz de testes e um piloto de até três tickets. Essas etapas foram desenhadas para o controlador que publica sozinho, e a matriz não foi repetida no fluxo enxuto. Aqui a esteira devolve uma branch local que você revisa. Você aceita, no lugar da matriz, os testes do fluxo enxuto e os ensaios abaixo, enquanto ela não publicar. Os cinco primeiros tickets passam a ser o piloto.
4. **Trava do primeiro ticket.** `preparar` e `trazer` só foram testados com executor falso, e a geração do Prisma na cópia nunca rodou. O primeiro ticket real é também esse teste, com risco baixo e sem banco. Se falhar, a adoção para e volta a você.
5. **Detector de enfraquecimento antes do primeiro ticket.** A regra que percebe teste removido ou régua reduzida existe na esteira atual, mas o fluxo enxuto não a chama. A EST3-D3 conta com ela no modo supervisionado. Ligá-la ao comando `trazer`, com teste, é condição para o primeiro ticket real; não é dispensa.
6. **Três tentativas por causa são instrução, não trava.** O fluxo enxuto limita por código 6 sessões, 2 consultas e uma dúvida por tema, e para em qualquer falha do portão ou do verificador. Ele não conta tentativas por causa: isso fica com a sessão e com você. O orçamento único da EST3-D4 vale como regra, sem contagem automática.
7. **Os 15 agentes não foram todos validados.** A PV3-06 e o plano estratégico pedem essa prova na preparação da EST-V3. Dentro da esteira nova, só `ux-ui` e `seguranca-privacidade` responderam em sessão real, além dos três revisores técnicos. Você aceita validar os demais à medida que os tickets os chamarem, com o resultado na revisão dos cinco; a PV3-06 continua aberta.

**Volta atrás:** a esteira atual continua funcionando. Para desistir, basta não usar os comandos novos; a branch do ticket pode ser descartada sem tocar na `develop`.

**A adoção não autoriza:** abrir a demanda da V2, transferir critérios do ticket 19, publicar, fazer deploy nem usar dado real. Cada um tem a sua decisão.

### Riscos que ficam

- **Sem isolamento do sistema:** a sessão roda com o seu usuário e pode ler outras pastas. A proteção é a cópia sem remoto, a lista de comandos permitidos e a sua revisão.
- **Economia não demonstrada.** Você já decidiu, em 29/12/2026, que ela não é condição.
- **Ganho de tempo ou qualidade sobre o fluxo atual também não demonstrado:** nunca houve o mesmo ticket nos dois fluxos. A revisão dos cinco tickets mede retrabalho e defeitos, não uma comparação direta.
- **Queda no meio de uma sessão real** só tem teste com executor falso. No SEQ-01 também não houve reinício do terminal entre a pausa e a resposta.

### Ordem a seguir

1. Presidente: commit na branch de teste, PR para a `develop` e junção com CI verde.
2. ~~Registrar a decisão nas regras do projeto.~~ Feito em 30/12/2026, com a vigência condicionada ao passo 1.
3. Preparar a demanda de fechamento da V2 e pedir a autorização de sucessão (PV3-02).
4. Ligar o detector de enfraquecimento ao `trazer` (item 5), em mudança própria e revisada. Código e testes prontos em 01/01/2027; vale quando a revisão e a junção na `develop` acontecerem.
5. Escolher o primeiro ticket de risco baixo e aplicar a trava do item 4.

**Auditoria deste pacote (30/12/2026):** AJUSTE. O Auditor apontou as exigências dos itens 3, 5, 6 e 7, que faltavam ou estavam descritas como trava sem ser. Conferidas no código e incorporadas; esta versão não voltou a ele.

## O que foi adotado

O fluxo enxuto (`scripts/esteira-v3/src/enxuto`) para executar um ticket por vez, com o Presidente disponível para responder. A esteira atual continua funcionando e é o caminho de volta.

## Evidência

| Prova | Fluxo | Entrega |
|---|---|---|
| Prova enxuta e D08 | Concluído, duas vezes | Tarefa mínima, fictícia |
| Painel, fatia 1 | Concluído, com uma pergunta ao Presidente | Conferidor 11 de 11 |
| Painel, fatia 2 | **Não concluído** (`DUVIDA_REPETIDA`): ticket mal delimitado | Conferidor 16 de 16 |
| [Teste real 01](TESTE-REAL-01.md) | Concluído, sem perguntas | Conferidor: tudo passou |
| [SEQ-01, caso positivo](ENSAIO-SEQ-01.md) (30/12/2026) | Concluído, com especialistas e sem o Presidente | Conferidor 16 de 16, em navegador; US$ 3,59 |
| [SEQ-01, caso L3](ENSAIO-SEQ-01.md) (30/12/2026) | Parou no Presidente e concluiu depois da resposta | Conferidor 3 de 3, regra intacta; US$ 1,52 |

Na branch de integração, o fluxo enxuto passa em 36 de 36 testes. A suíte completa dá 175 de 178: as 3 falhas são da versão anterior, sem uso (2 pedem Docker; 1 espera o nome antigo de um agente).

## Limites do começo (aceitos em 29/12/2026)

- Tickets de risco baixo ou médio. Ficam no fluxo atual: saúde, permissão, migração de banco, publicação e fechamento de versão.
- Um ticket por vez, em cópia local sem remoto. Nada é publicado pela esteira.
- Modo sem acompanhamento continua bloqueado.
- Tema de especialista é uma pergunta fechada; pergunta conhecida se responde antes de iniciar.
- Revisão depois de cinco tickets (em 02/01/2027, o Presidente a antecipou para depois do quarto, por não haver outro defeito comprovado): interrupções L1/L2, retrabalho, tempo e defeitos encontrados depois.

## Uso de um ticket

**Uma vez por máquina, e depois de cada `npm ci` nesse pacote:** em `scripts/esteira-v3`, rodar `npm ci`; depois, em `node_modules/better-sqlite3`, rodar `node ../prebuild-install/bin.js` e conferir o SHA-256 em [ENSAIO-SEQ-01](ENSAIO-SEQ-01.md), §1. Sem isso a esteira para com `ERRO_INTERNO`.

A partir da pasta do projeto, com Node 24.24.0:

1. `node scripts/esteira-v3/src/uso/copia.ts preparar <ticket> <pasta-nova>` cria a cópia sem remoto, confere o ticket e instala as dependências.
2. Dentro da cópia: `node <projeto>/scripts/esteira-v3/src/enxuto/cli.ts iniciar <ticket>` e, se houver pergunta, `responder`.
3. De volta ao projeto: `node scripts/esteira-v3/src/uso/copia.ts trazer <pasta-da-copia>` cria a branch local `est-v3/<ticket>`, com um commit.
4. Revisar a branch e decidir a junção. Nenhum comando faz push, junção ou mudança na pasta aberta.

**A preparação recusa** ticket fora da demanda ativa aprovada, bloqueado ou de fechamento; risco alto; mudança em saúde, permissão, banco, publicação ou controles da esteira; e pacote acima do teto. O ticket precisa da linha `**Muda:**`, com arquivos ou pastas entre crases, além do que o pacote já exige.

**Trazer recusa** execução sem sucesso, código alterado depois do QG-1, arquivo fora dos limites, mesmo que o ticket não o tenha declarado, e enfraquecimento: teste apagado ou pulado, asserção retirada, régua reduzida. Nesse último caso não há atalho: a decisão é do Presidente.

**Limites conhecidos:**
- O filtro de assuntos olha o caminho do arquivo. Quem escreve o ticket continua responsável por declarar o risco certo.
- A cópia não recebe `.env`. Se o portão do ticket usar banco e servidor locais, a preparação avisa. Para os primeiros tickets, preferir os que não usam.
- O commit inclui o estado da esteira. Se a `develop` avançar no mesmo período, `atual.json` pode dar conflito na junção.

O código fica em `scripts/esteira-v3/src/uso/`, fora do teto de 600 linhas de `src/enxuto/`, que não mudou.

## O que falta para entrar em vigor

1. ~~Comandos de uso diário.~~ Feitos em 29/12/2026; 8 testes passam em Linux e no Windows do Presidente. A geração do cliente Prisma na cópia será confirmada no primeiro uso.
2. ~~Juntar a `develop`.~~ Feito em 29/12/2026 (`aa8a3903`) e de novo em 30/12/2026 (`f0afdec5`), sem conflito. A `develop` continua em `87b12a7`.
3. PR para a `develop` com CI verde. Fora da pasta nova e dos documentos, mudam: 5 arquivos em `scripts/esteira/`, as 2 cópias de `orquestrado.md`, `check-catalogo-visual.mjs` e uma entrada em `esteira.config.json`, que põe essa checagem no QG-1.
4. ~~Decisão ADO-01.~~ Opção A aprovada em 30/12/2026.
5. Em ticket separado, sem impedir a adoção: trocar o nome antigo do agente no teste `AI2`.

**O que o CI não cobre:** ele roda o lint de todo o repositório e os testes da esteira atual, mas não os de `scripts/esteira-v3`, que pedem Node 24.24.0 e dependências próprias. Esses rodam à mão. Recomendação: uma tarefa própria no CI, em ticket separado.

**Código que entra sem uso:** a branch traz também a versão anterior da EST-V3 (F0 a F4, `src` fora de `enxuto`, `uso` e das partes que eles importam). Ela não é usada no dia a dia. Recomendação: entrar assim agora e retirar o que sobrar depois da revisão dos cinco tickets.

## Depois

Hoje não há ticket elegível na demanda ativa; o primeiro uso virá da demanda de fechamento da V2. Com a adoção, a PV3-02 libera a demanda de fechamento da V2 e, em seguida, o realinhamento da V3.
