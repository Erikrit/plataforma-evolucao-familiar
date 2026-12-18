# 11e — Medicamentos e Consultas limpos ao trocar de pessoa

**Status:** COMPLETED — 18/12/2026, base d5c1dfe220d85a12ed8f556d7b784d9d86ea2aab; QG-1 PASS; verificador PASS

**Bloqueado por:** 11c

**Condição de liberação:** 11c concluído. Achado do verificador no 11c, anterior a ele; ticket aberto pelo humano em 18/12/2026.

**Referência:** [relatório 11c](regressao-11c/RELATORIO.md) (seção "Ticket proposto"), PIL-P02-03.

**O que entregar:** ao passar de uma pessoa para outra sem recarregar a página, Medicamentos e Consultas não mostram dados de saúde da pessoa anterior em momento algum. Enquanto a nova pessoa carrega, aparece o carregamento; se a carga falhar, aparece só o erro.

**Costura:** `apps/web/src/app/f/[slug]/pessoas/[pessoaId]/cuidados/medicamentos/page.tsx` e `.../consultas/page.tsx`: listas (`lista`, `consultas`, `exames`) e a marca `listaCarregada` voltam ao estado inicial quando `pessoaId` muda, e uma resposta atrasada da pessoa anterior não sobrescreve a atual. Teste de componente trocando `pessoaId` com a segunda carga falhando e com a primeira resposta chegando depois.

**QG-2:** PENDENTE_ENTREGA (fechamento no 19)

**Fingerprint QG-1:** sha256:d77265a7def6a02d298ac3a098a0de71dc53021702e2619379367591c54a2c47 (verificador PASS; delta posterior só documental)

**Risco:** alto (dados de saúde e isolamento entre pessoas). Não mudar chamadas, permissões nem regras de cuidado.

## Critérios

- [x] PIL-P02-03 — Trocar de pessoa com falha na carga da nova: nenhum medicamento, consulta ou exame da pessoa anterior na tela; só o erro.
- [x] PIL-P02-03 — Trocar de pessoa com a resposta da anterior chegando depois: a tela mostra só os dados da pessoa atual.
- [x] PIL-P02-03 — Fluxo normal sem mudança: carregar, cadastrar e atualizar continuam iguais; mesmas chamadas de API.

## Execução no Claude Code

Um ticket por sessão. /implementar este ticket (tdd, QG-1, revisao-codigo, verificador). Commit/push controlados para develop após portões; PR, merge e deploy humanos.

## Decisões de implementação

- [costura] As listas ficam num estado `{ pessoaId, dados }` (`lib/dados-por-pessoa.ts`, funções puras e testadas). A tela só usa os dados se forem do `pessoaId` atual, então a lista da anterior some já na renderização da troca, antes de qualquer efeito; `listaCarregada` passa a ser derivada (dados da pessoa atual presentes). Resposta de outra pessoa (inclusive a recarga após cadastrar/atualizar iniciada antes da troca) é descartada pela ref `pessoaNaTela`.
- [efeito] A carga inicial ganhou a marca `ativa` com limpeza: nome, erro e carregando de uma resposta atrasada da pessoa anterior não chegam à tela.
- [troca] Ao trocar de pessoa, o detalhe aberto, a confirmação, os avisos, o nome e o carregando voltam ao inicial ainda na renderização (padrão do React de ajustar estado ao mudar uma prop, `pessoaDoEstado`), não num efeito: nenhum quadro é pintado com o detalhe da pessoa anterior. Em Consultas, também o download e o anexo pendente (o anexo enviado para a anterior não pode seguir para um exame da nova). Achado da revisão (Especificação).
- [teste-componente] A costura pede teste de componente; sem jsdom/RTL no projeto, ficou teste unitário da lógica + verificação no navegador, como no 11d. Aceite humano desta substituição fica pendente (ticket 19).
- [teste] Sem biblioteca de teste de componente no projeto (dependência nova é decisão humana): a lógica de troca tem teste unitário (5 casos) e o comportamento na tela foi verificado no navegador.
- [observação] O Next remonta a página quando o `pessoaId` muda (verificado: o título anterior sai do DOM). O vazamento descrito no 11c não era alcançável pela navegação atual; a guarda deixa o componente correto sem depender disso.

## Evidências

`next dev` em :3002 com o código do ticket, API local :3001, seed fictício `oliveira` (Responsável), 390×900; troca no cliente (`router.push`), DOM amostrado a cada ~15 ms. Saída bruta local, fora do Git.

- Teste: `node --test scripts/dados-por-pessoa.test.mjs` — 5 pass; `npm run test -w @pef/web` — 199 pass.
- Falha na nova (Vovó → Laurinha, listas da Laurinha com 500): Medicamentos e Consultas mostram só "Não foi possível concluir / Erro 500"; Omeprazol, consulta de cardiologia e aferição de pressão da Vovó nunca aparecem depois da troca.
- Anterior atrasada (listas da Vovó atrasadas 2,5 s, troca para Laurinha a 0,3 s): nenhum dado da Vovó em 4 s; ao fim, o vazio verdadeiro da Laurinha.
- Roteiro repetido após a correção da revisão (resets na renderização), com servidores novos: mesmos resultados.
- Fluxo normal: mesmas chamadas de antes — `GET /me`, `GET /familias/{id}/pessoas/{pessoa}`, `GET /pessoas/{pessoa}/medicamentos` (ou `/consultas` + `/exames`); cadastrar e atualizar seguem chamando `carregar` da mesma forma.

## mensagemCommit

```
fix(cuidados): Medicamentos e Consultas presos à pessoa da tela ao trocar

As listas de saúde só aparecem para a pessoa de quem vieram: ao trocar de pessoa,
nada da anterior fica na tela, nem com falha na carga nem com resposta atrasada.
Detalhe aberto, avisos e anexo pendente também voltam ao inicial.
```
