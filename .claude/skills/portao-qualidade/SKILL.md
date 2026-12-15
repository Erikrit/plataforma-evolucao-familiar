---
name: portao-qualidade
description: Portão de qualidade (QG-1, QG-2, QG-3, homologação) com evidência gerada por script. Use após implementar, antes de declarar conclusão ou ao homologar.
---

# Portão de qualidade

O script gera o status; você executa e interpreta.

## Perfis

| Perfil | Quando | Cobre |
|---|---|---|
| `qg1` | A cada fatia pronta e em todo ticket | Verificação rápida, testes afetados e críticos do perfil |
| `qg2 --entrega` | Fechamento de entrega: ticket com `**Fecha entrega:** sim` ou pedido do humano | Build, testes e áreas tocadas no diff inteiro desde `demanda.referenciaBase` imutável |
| `qg2` no ticket | Só quando o diff do ticket casa com `qg2NoTicket` (`--gatilho-qg2`), antes do verificador | O mesmo, sem fechar a entrega |
| `--checagem <nome>` | Critério de aceite do ticket que cita um smoke ou e2e do QG-2 | Só essa checagem, com evidência e fingerprint próprios; não substitui perfil |
| `qg3` | Fechamento de módulo/transversal ou fechamento integral herdado; `--entrega --integral` quando fechar integralmente | Regressão integrada |
| homologação | Validação, com ou sem código, depois do QG-2 de entrega | [homologacao.md](homologacao.md) |

## Passos

1. Escolher o perfil por impacto e risco. As checagens, os padrões **críticos** e os requisitos vêm de `esteira.config.json`.
2. Executar, da raiz, um comando por vez (sem cd nem encadear com && ou ;):

   ```bash
   npm run esteira:qg -- --perfil <qg1|qg2|qg3> --demanda <id> [--entrega]
   npm run esteira:qg -- --checagem <nome> --demanda <id> --base <base do ticket>
   ```

   Ticket sem QG-2 próprio: registrar `qg2: PENDENTE_ENTREGA`, não `PASS`; uma checagem avulsa em `PASS` não muda isso.
   Smoke que depende do banco local e falha: com `recargaLocal` no adaptador, o script reaplica a carga local uma vez e repete só esse smoke; a evidência mostra `recarga`. FAIL depois da recarga é falha real.

3. Ler o resumo que o script imprime (status, checagens com exit, fingerprint, caminho da evidência). Cada status relatado é copiado dele. Abrir o JSON de evidência só quando houver `FAIL` ou `BLOCKED`, e só a checagem afetada.
4. Interpretar: para `FAIL`, apontar a causa na saída capturada; para `BLOCKED`, o requisito ausente e quem pode supri-lo. A checagem `verificar-tela` rodou: chamar a skill `verificar-tela` para ler o resumo e as capturas.
5. Decidir se bloqueia a conclusão.

Concluído quando toda checagem do resumo aparece no relatório com status, comando e exit code, e o fingerprint registrado confere com a árvore.

## Política de evidência

- `PASS` / `FAIL`: houve execução com exit code.
- `BLOCKED`: requisito indisponível. `PENDING`: ainda não executado.
- `PENDING_HUMAN`: depende de pessoa, aparelho ou família; só evidência humana muda esse status.
- `NOT_APPLICABLE`: a verificação não se aplica, com motivo.
- Checagem **crítica** selecionada é obrigatória em todo perfil que a declara, inclusive no QG-1 de cada ticket; adiar o QG-2 não reduz críticos.
- `PENDENTE_ENTREGA`: QG-2 adiado para o fechamento de entrega; não conta como `PASS`.
- Fingerprint divergente invalida a evidência; reexecutar o pertinente. Avanço da branch não deve apagar o diff da entrega. Não repetir QG-3 PASS integral com base/fingerprint/cobertura válidos.
- Áreas intocadas com fingerprint válido mantêm sua evidência.
- O estado versionado recebe resumo que se sustenta sozinho; a saída bruta fica local.

Ticket `COMPLETED` exige QG-1 com obrigatórias em `PASS`, QG-2 em `PASS` ou `PENDENTE_ENTREGA`, `verificador` em `PASS` e nenhum item humano dado como feito sem evidência. Roteiro de homologação e corpo de PR exigem `npm run esteira:qg -- --verificar-entrega --demanda <id>` com exit 0: QG-2 de entrega em `PASS` e fingerprint conferido. Homologação sem código usa o `verificador` para validar o relatório de achados.

## Saída

```markdown
## Portão de qualidade
- perfil:
- demandaId:
- impacto / risco:
- checagens: [{ nome, status, comando, exit }]
- evidencia:
- fingerprint:
- evidenciasInvalidas: []
- bloqueiaCompletude:
- próxima ação:
```
