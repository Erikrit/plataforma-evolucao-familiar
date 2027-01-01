# Modelo de spec

```markdown
# <Demanda>

## Problema
Do ponto de vista de quem usa.

## Solução
Comportamento esperado, com termos do glossário.

## Requisitos
- <ID> — <referência à fonte> — APROVADO | PENDENTE

## Decisões de implementação
Módulos, interfaces, contratos e esquema. Sem caminhos de arquivo nem trechos de código, que envelhecem; exceção para um trecho curto que expressa a decisão melhor que prosa.

## Costuras e testes
Costuras confirmadas, o que cada uma pega e deixa passar, testes semelhantes já existentes.

## Riscos e dependências

## Fora do escopo

## Execução no Claude Code
Um ticket por sessão, seguido de `/clear`, na ordem de dependência:

/implementar <caminho do ticket 01>
/implementar <caminho do ticket 02>

- Por ticket: QG-1 (com os críticos) e `qg2: PENDENTE_ENTREGA`. O QG-2 roda no próprio ticket só se o diff casar com `qg2NoTicket`.
- Fechamento de entrega: no ticket marcado `**Fecha entrega:** sim` ou a pedido, `qg2 --entrega` uma vez sobre o diff desde `demanda.referenciaBase` imutável; `qg3 --entrega --integral` se fechar módulo ou herdar fechamento integral.
- Homologação depois do QG-2 de entrega em `PASS`.
```

Em cada ticket:

- Seção `## Execução no Claude Code` com a linha padrão, que não cita QG-2: `Um ticket por sessão. /implementar este ticket (tdd, QG-1, revisao-codigo, verificador). Commit/push pelo publicador controlado após portões; PR, merge e deploy humanos.`
- O ticket de homologação ou de regressão da demanda leva a linha `**Fecha entrega:** sim`; só um ticket aberto por pasta. O validador acusa pasta com ticket aberto sem essa linha.
- Opcional, para tickets novos: seção `**Faixa delegada:**` com três listas curtas de temas separados por `;`. Sem ela, o ticket segue a esteira como hoje; tickets antigos ficam isentos. Se presente, o validador exige as três listas no formato:

  ```markdown
  **Faixa delegada:**
  - Desenvolvimento decide: <tema>; <tema>
  - Especialistas: <tema> → <agente dono>; <tema> → <agente dono>
  - Presidente: <tema>; <tema>
  ```

  Tema na faixa não rebaixa decisão humana: L3, aceite, segurança e saúde, criança ou permissão com impacto material vão ao humano mesmo assim. Dúvida em execução escolhe um tema desta lista ou `outro` (texto livre não casa tema), declara a área (`saude`, `crianca`, `permissao` ou `nenhuma`) e a natureza (`TEXTO`, `REGRA`, `DADO`, `PERMISSAO` ou `FLUXO`); com natureza REGRA, DADO ou PERMISSAO vai ao humano se o texto citar saúde, medicamento, dose, exame, dados de criança, permissão, acesso, privacidade, excluir ou apagar. Correções de grafia (acento, maiúsculas, plural, pontuação, sem número nem "não") ficam com o desenvolvimento e se registram no ticket; texto que muda o sentido vai a CT curto com `ux-ui` e `seguranca-privacidade`; TEXTO com delta fora de literais é reclassificado. `outro` L1/L2 vai ao `gestao-produto` só para designar o especialista dono.
