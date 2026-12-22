---
name: implementar
description: Implementa um ticket ou demanda aprovada, com TDD, portões de qualidade, verificação e revisão.
argument-hint: "ticket ou demanda"
disable-model-invocation: true
---

# Implementar

Um ticket da **fronteira** por vez. Estados, limites e caminhos: `docs/agents/projeto.md` e `docs/agents/rastreador.md`.

## Entrada

Aceitar ticket do rastreador, demanda delimitada e aprovada pela `triagem`, ou pedido de fechamento de entrega de uma demanda. Aprovação ausente: `NEEDS_DECISION` e parar.

Em retomada, seguir [retomada.md](retomada.md) antes do ciclo.

## Jogos — somente no modo manual (GOV-JOG-21-05)

Para tickets de jogos do PILOTO-01, aplicar `docs/esteira/ESTEIRA-JOGOS.md` e a etapa indicada no ticket. Fora da exceção 14u/14v, acionar Diretor, Jogos, Pedagogia/Desenvolvimento Infantil e UX nas decisões de design, com Arquitetura/Inclusão conforme impacto. Em todos os casos, o Auditor de Produto independente joga no navegador. O executor implementa, sem acumular autoria e auditoria. JQ1/JQ2 precedem aceite L2 do conceito e JQ3 (120 variantes); laboratório local isolado, nenhum catálogo integral antes de aceite. Uma ficha e evidência por revisão, uma sessão por ticket. Resolver julgamentos de conceito/curadoria delegados com o Conselho e registrar decisão, não consultar humano novamente; L3, limite/impasse real ou aceite de integração expressamente pendente mantém o fluxo humano. Sem capacidade de prova obrigatória, BLOCKED. Manter QG-1, críticos, verificador e gatilho QG-2; JQ4 e fechamento integral no 19. Esta seção não altera o contrato --orquestrado.

Em 14u e 14v, a regra piloto [GOV-JOG-22-01](../../../docs/esteira/ESTEIRA-JOGOS.md#gov-jog-22-01) prevalece nas convocações, no contexto, nos critérios do ticket e no registro de fechamento.

## Modo orquestrado

Só com o argumento `--orquestrado`, que o controlador da EST-V3 passa ao ticket com `**Faixa delegada:**`. Sem ele, nada desta seção vale. O ciclo é o mesmo, com estas diferenças:

- **Identificar o ticket.** Ao assumir, gravar `ticketAtivo.ticket` com o id recebido (nome do arquivo sem `.md`); o controlador só lê esse campo.
- **Não publicar.** Terminar após o passo Concluir, com a `mensagemCommit` gravada no ticket; a publicação é do controlador. Não chamar o publicador nem fazer commit.
- **Um comando por vez, da raiz.** A sessão já roda com a pasta na raiz do repositório e só tem liberados os comandos de `permissoesSessao` (esteira.config.json). Cada comando sai sozinho e começa pelo programa — sem cd, &&, ;, pipe nem git -C —, pelos scripts npm fixos, ex.: `npm run esteira:qg -- --verificar-fingerprint --demanda <id> --perfil qg1`. Ler e buscar com as ferramentas Read, Grep e Glob, não pelo shell. Comando negado: não contornar por outro caminho; registrar o bloqueio.
- **Registrar cada decisão.** Toda decisão tomada no ticket vira uma linha em `## Decisões de implementação` do ticket: `- [<tema>] <decisão>`, com `<tema>` copiado da lista "Desenvolvimento decide" da faixa. O controlador para o bloco em `DECISAO_FORA_DA_FAIXA` diante de linha nova sem tema dessa lista.
- **Não decidir fora da lista.** Decisão cujo tema não está em "Desenvolvimento decide": não decidir nem contornar. Gravar `ticketAtivo.duvida` e parar:
  - `temaId`: tema da faixa (qualquer das três listas) em minúsculas e sem acentos, ex.: "Tom da saudação" vira `"tom da saudacao"`; ou `"outro"`;
  - `nivel`: `L1`, `L2` ou `L3`; `natureza`: `TEXTO`, `REGRA`, `DADO`, `PERMISSAO` ou `FLUXO`; `area`: `saude`, `crianca`, `permissao` ou `nenhuma`;
  - `texto`: a pergunta fechada (até 500 caracteres); `opcoes`: 2 a 6 opções curtas;
  - `requisito`: `{id, caminho, linhas: [início, fim]}` do trecho que gera a dúvida, sem copiar o texto.

  Gravar `NEEDS_DECISION` no estado (`ticketAtivo.estado`) e no ticket e encerrar a sessão sem portões, revisão nem verificador. Uma dúvida por sessão; o trabalho feito fica na árvore.
- **`--decidir-duvida`.** O controlador delegou ao desenvolvimento a dúvida de `ticketAtivo.duvida`: escolher uma das opções, registrar `- [<temaId>] <decisão>`, remover `duvida`, gravar `IN_PROGRESS` e seguir o ciclo.
- **`--retomar`.** O controlador encerrou por prazo a sessão anterior deste ticket e conferiu que o processo terminou, que nada foi publicado e que as alterações estão no escopo do ticket. Seguir [retomada.md](retomada.md) e continuar o ciclo do ponto válido, sem refazer o que confere. Vale uma vez por ticket: não repetir o trabalho às pressas para caber no prazo.
- **Retomada após CT.** `ticketAtivo.duvidasResolvidas` lista as dúvidas respondidas e a fonte dona atualizada: ler o trecho da fonte e seguir o ciclo, sem perguntar de novo o mesmo tema.

## Ciclo

1. **Assumir.** Dizer o título do ticket; gravar `IN_PROGRESS`, os arquivos previstos e a base do ticket (`git rev-parse HEAD`, SHA completo; registrar `ticketAtivo.base` para o publicador). Ticket `READY` com aprovação registrada dispensa reler status e governança. Localizar cada requisito e ADR pelo ID com a ferramenta Grep e ler só o trecho (offset e limite); guardar os trechos como ID + `arquivo:linha`. Glossário só para termo novo. Arquivos de dados grandes (catálogos) são inspecionados pelos scripts que o adaptador indica, nunca lidos inteiros.
2. **Construir.** Chamar `tdd` nas **costuras** acordadas, uma **fatia vertical** por vez. Bug de causa desconhecida: chamar `diagnosticar` antes. Concluído quando todo critério de aceite tem teste verde ou justificativa escrita para não ter.
   - **Alcance primeiro.** Antes de escrever, listar o que a mudança precisa alcançar: chamadores, testes, fixtures, configuração. Item da lista não tocado precisa de motivo.
   - **Menor mudança completa.** Subir a escada e parar no primeiro degrau que resolve:
     1. Precisa existir? Se o critério não pede, não fazer.
     2. Já existe no código? Reusar.
     3. A biblioteca ou a plataforma já fazem? Usar.
     4. Uma dependência já instalada faz? Usar; dependência nova é decisão do humano.
     5. Uma linha legível resolve? Escrever a linha.
     6. Só então, o código mínimo que fecha o critério.
   - **Nunca cortar:** validação, tratamento de erro que evita perda de dados, segurança, acessibilidade e o que a especificação pede.
   - **Atalho com limite conhecido** leva comentário no código: `atalho: <limite>, <quando evoluir>`.
3. **QG-1.** Chamar `portao-qualidade` com `--base <SHA completo da base do ticket>`. Falha: corrigir a causa e repetir, contando tentativas **por causa raiz**; esgotado o limite do adaptador, `BLOCKED` com diagnóstico.
4. **Revisar.** Chamar `revisao-codigo`. Corrigir violação objetiva e requisito ausente; levar julgamentos ao humano, exceto conceitos L2 de jogos delegados no modo manual acima (resolver com Conselho e registrar). Código mudou: QG-1 de novo; senão, seguir.
5. **QG-2 só pelo gatilho.** Rodar `npm run esteira:qg -- --gatilho-qg2 --base-ticket <base do ticket>`. Com `qg2NoTicket: true`, chamar `portao-qualidade` no perfil `qg2` aqui, com `--base <SHA completo da base do ticket>`, antes do verificador. Senão o QG-2 fica para o fechamento de entrega, mesmo que o texto do ticket peça QG-2. Critério de aceite que cita um smoke ou e2e do QG-2: rodar só essa checagem, com `npm run esteira:qg -- --checagem <nome> --demanda <id> --base <base do ticket>`, e citar a evidência dela.
6. **Verificar, uma vez.** Gravar `IN_VALIDATION` e acionar o subagente `verificador` com demanda, critérios como trechos citados (ID + `arquivo:linha` + texto), arquivos, fingerprint, evidências, risco e o estado do QG-2 (`PENDENTE_ENTREGA` ou o status do QG-2 do ticket); não passar caminho de documento inteiro como critério. Seguir só com `PASS`; registrar `ticketAtivo.verificador: PASS` e `verificadorFingerprint` igual ao QG-1 verificado. `FAIL`: corrigir a causa, rodar o QG-1 e acionar o `verificador` sobre o delta da correção, com os achados anteriores; `revisao-codigo` de novo só se a correção tocar arquivos fora dos já revisados. `BLOCKED` ou `NEEDS_DECISION` param e são relatados.
7. **Concluir.** Confirmar com `npm run esteira:qg -- --verificar-fingerprint --demanda <id> --perfil qg1` (e `--perfil qg2` se o QG-2 rodou no ticket); gravar `COMPLETED` técnico (ou `PENDING_HUMAN` quando há aceite final pendente), fingerprint e resumo de evidências no estado e no ticket, com `qg2: PENDENTE_ENTREGA` (linha `**QG-2:**` no ticket e `ticketAtivo.qg2` no estado) ou o status do QG-2 do ticket. Chamar `entrega` para a `mensagemCommit` e gravá-la no ticket. Ticket com a linha `**Fecha entrega:** sim`, ou pedido do humano: seguir para o fechamento de entrega. Para publicar, seguir o publicador controlado indicado em `entrega` apenas com portões aplicáveis válidos. Fechamento com QG ou aceite pendente não é entrega concluída. Encerrada a demanda inteira, incluir em `demandasConcluidas` um resumo com id, fingerprint de entrega e `mensagemCommit`, dentro do limite da configuração. Terminar recomendando /clear (ou sessão nova) antes do próximo ticket; o hook bloqueia um segundo /implementar na mesma sessão.

## Fechamento de entrega

Roda uma vez por entrega, só em dois casos: (a) no ticket com a linha `**Fecha entrega:** sim`; (b) quando o humano pede. Não deduzir o fechamento pela pasta (último ticket, nenhum outro aberto); sem a linha nem o pedido, o ticket conclui com `qg2: PENDENTE_ENTREGA`.

1. Chamar `portao-qualidade` no perfil `qg2` com `--entrega`: diff inteiro desde `demanda.referenciaBase` imutável. Se fechar módulo ou herdar fechamento integral, `qg3 --entrega --integral`; quando a entrega exige regressão integral herdada, QG-2 também `--integral`. Reutilizar somente evidência PASS da mesma base, fingerprint e cobertura; não repetir QG-3 no roteiro humano.
2. `FAIL`: não corrigir no fechamento. Chamar `triagem` com a causa e a evidência para virar ticket de correção na pasta da demanda; os tickets seguem `PENDENTE_ENTREGA`. `BLOCKED`: relatar o requisito e quem o supre.
3. `PASS`: confirmar com `npm run esteira:qg -- --verificar-entrega --demanda <id>`; gravar `**QG-2:** PASS — entrega <fingerprint>` em todo ticket da demanda e `demanda.entrega` no estado (`qg2`, fingerprint, evidência).

Concluído quando os tickets da demanda e o estado mostram o mesmo fingerprint de entrega, ou a falha virou ticket de correção.

Aceite intermediário de protótipo/jogabilidade é evidência de produto, não homologação integral. Registrar versão e retorno humano quando exigido, ou decisão L2 de conceito prevista na seção de jogos manual; se dependência do próximo ticket, aguardar sem repetir QG-2/QG-3 integrais. Validação humana final pendente fica `PENDING_HUMAN` e segue para `/homologar` após fechamento.

Concluída quando o estado gravado, o ticket e o fingerprint conferem com a árvore de trabalho, e a `mensagemCommit` foi entregue ao humano.

## Guarda-corpos

- Escopo é o do ticket; descoberta nova vira ticket proposto.
- Requisito ambíguo vira `NEEDS_DECISION`, exceto decisão de conceito L2 delegada na seção manual de jogos, resolvida e registrada pelo Conselho.
- Publicação automática somente pelo publicador controlado em develop após evidências requeridas e escopo explícito; nunca forçar push, merge, deploy ou incluir alterações alheias.

## Saída

```markdown
## Implementação
- demandaId / ticket:
- estado:
- arquivos:
- criteriosOk: []
- fingerprint:
- qg1 / revisão / verificador:
- qg2: PENDENTE_ENTREGA | status do QG-2 do ticket | PASS — entrega <fingerprint>
- gatilho qg2NoTicket: (arquivos que casaram, ou nenhum)
- evidencias: []
- Não verificado / riscos: (o que nenhum teste ou portão cobriu, atalhos deixados e o risco que resta; "nenhum" só se for verdade)
- mensagemCommit: |
- proximaAcao: (rodar /clear antes do próximo ticket)
```
