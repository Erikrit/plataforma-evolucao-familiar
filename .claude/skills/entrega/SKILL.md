---
name: entrega
description: Entrega — texto da mensagemCommit e do corpo de PR para o humano usar. Use ao concluir demanda ou ticket, ou quando o humano pedir texto de commit ou PR.
---

# Entrega

Produz mensagem e orienta publicação controlada após portões. A sessão principal pode efetuar commit e push em develop exclusivamente pelo publicador da esteira. Não publicar merge, PR, tag, release ou deploy; não contornar recusa do publicador.

## Publicação controlada

Registrar `ticketAtivo.base` (SHA completo no início), `arquivos` exatos, `mensagemCommit`, `verificador: PASS`, `verificadorFingerprint` igual a `verificacao.qg1.fingerprint` após revisão e `estado: COMPLETED` (ou `PENDING_HUMAN` em candidato técnico de fechamento). QG-1 usa a base do ticket, QG-2 próprio pelo gatilho. Para fechamento, registrar `fechaEntrega`, `qg3Obrigatorio` e `aceiteHumanoObrigatorio` conforme spec; PILOTO-01 19 exige ambos. Publicar automaticamente por `node scripts/esteira/publicar-ticket.mjs --demanda <id> --ticket <slug>` somente após state/evidências conferirem. Em falha remota, não force nem refaça commit; relatar e reconciliar. Registrar SHA retornado na resposta; não gravar SHA de publicação no mesmo commit. Candidato técnico publicado não é homologação humana; registro do aceite final é posterior.

## `mensagemCommit`

```
<tipo>(<escopo>): <porquê em uma linha, até ~72 caracteres>

<1 a 2 frases com valor entregue e escopo, se preciso>
```

Seguir o estilo de `git log`. Foco no porquê; a lista de arquivos já está no diff. Em correção, citar a causa confirmada. Trabalho incompleto: `N/A` com motivo.

## Corpo de PR

Só com `node scripts/esteira/qg.mjs --verificar-entrega --demanda <id>` em exit 0. Senão, não gerar o corpo: relatar o motivo e apontar o fechamento de entrega. A linha de portões cita o QG-2 de entrega.

```markdown
## Resumo
<a menor visão que mostra a mudança: pseudocódigo, árvore, diagrama ou diff curto>

## Evidência
- **Antes:** <saída, captura ou teste vermelho>
  **Depois:** <saída, captura ou teste verde>
- Portões: <perfil → status → fingerprint>
- Pendências humanas: <itens PENDING_HUMAN>

## Risco de merge
**Porta:** mão única | mão dupla — <como reverter>
**Alcance:** <uma palavra> — <o que pode ser afetado>
```

Usar termos do glossário e dados fictícios. Migração destrutiva e mudança difícil de reverter são mão única.

Concluída quando cada afirmação do texto tem evidência real ou está marcada como pendente.
