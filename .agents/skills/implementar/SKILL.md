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

Em 14u e 14v, a regra piloto GOV-JOG-22-01 (`docs/esteira/ESTEIRA-JOGOS.md` § GOV-JOG-22-01) prevalece nas convocações, no contexto, nos critérios do ticket e no registro de fechamento.

## Modo orquestrado

Só com o argumento `--orquestrado`; sem ele, ignorar esta seção. Ler [orquestrado.md](orquestrado.md) antes do ciclo. Não chamar o publicador nem fazer commit: a publicação é do controlador.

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
