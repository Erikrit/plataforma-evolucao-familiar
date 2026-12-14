---
name: homologar
description: Separa verificação automática da humana e gera o roteiro de homologação.
argument-hint: "demanda a homologar"
disable-model-invocation: true
---

# Homologar

0. **Conferir a entrega ativa.** Se anterior reprovada e transferida, não executar nela: direcionar ao sucessor. Aceites intermediários não usam esta skill. `node scripts/esteira/qg.mjs --verificar-entrega --demanda <id>`. Exit diferente de 0: não gerar roteiro; relatar o motivo impresso e recomendar ao humano o fechamento de entrega com `/implementar`. Concluído quando o comando sai com exit 0.
1. **Reunir critérios** da demanda e da fonte oficial, por ID. Concluído quando cada um está classificado como automático, humano ou fora do alcance local.
2. **Automático.** Se `demanda.verificacao.qg3` tem PASS, `integral: true`, `entrega: true`, base da demanda e fingerprint válido via `--verificar-fingerprint --demanda <id> --perfil qg3`, reutilizar o resultado real sem nova execução. Caso obrigatório e ausente/inválido, encaminhar ao fechamento aplicável para execução da cobertura necessária uma vez. Critérios críticos devem constar do resultado válido.
3. **Humano.** Gerar roteiro com [roteiro.md](roteiro.md); cada item começa em `PENDING_HUMAN`.
4. **Verificar o relatório** com o subagente `verificador`.
5. **Receber retornos.** Registrar quem, quando, aparelho e resultado. Só esse retorno muda o status do item. Reprovação vira correção pela `triagem`, ou sucessor aprovado com fechamento e critérios pendentes transferidos. Nunca exigir aprovação da versão reprovada para habilitar correção.
6. **Gravar** resumo no estado e, se houve transição material, no registro. Ao confirmar aceite final, atualizar ticketAtivo e registrar retorno humano `homologacaoHumana: PASS` somente com evidência, preservando base, verificações e mensagem do candidato. Publicar pelo publicador controlado os metadados ignorados do fechamento; se houver mudança não ignorada, verificar/fixar os portões pertinentes antes. Consolidação documental que não integra a versão examinada tem publicação separada, sem reabrir o aceite anterior.

Concluída quando todo critério tem status e evidência ou pendência nomeada, e nenhum item humano foi dado como feito sem retorno humano.

## Saída

```markdown
## Homologação
- demandaId:
- entrega: (saída do --verificar-entrega: fingerprint e evidência, ou motivo da recusa)
- automático: [{ criterio, status, evidencia }]
- humano: [{ criterio, status, retorno }]
- fora do alcance local:
- achados → demandas propostas:
- próxima ação:
```
