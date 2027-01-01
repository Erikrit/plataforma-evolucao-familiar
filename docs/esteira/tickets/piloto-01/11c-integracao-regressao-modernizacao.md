# 11c — Integração e regressão da modernização visual

**Status:** COMPLETED — 18/12/2026, base 067a71ae68f4a94e64fa57aeaf6a3671129e176c; QG-1 PASS; verificador PASS.

**QG-2:** PENDENTE_ENTREGA

**Bloqueado por:** 11b

**Condição de liberação:** 11b concluído (sequência 09 → 10 → 11 → 11a → 11b).

**Referência:** [modernização visual](../pos-v2/modernizacao-visual.md), PIL-P02-01 a PIL-P02-04.

**O que entregar:** verificar a aplicação integrada da modernização e consolidar as evidências por rota/módulo. Corrigir desvios visuais demonstrados dentro do escopo aprovado; encaminhar conflitos de padrão/regra ao dono, sem modificar regras constitucionais, permissões ou escopo. Não criar segundo fechamento integrado: o resultado segue como insumo do ticket 19 do PILOTO-01.

**Costura:** comparação com referência V2 e protótipo aprovado, `verificar-tela` nas rotas afetadas, revisão manual de teclado e movimento reduzido, evidências por perfil, testes funcionais e smokes de autorização aplicáveis. Comparar recursos e desempenho na mesma configuração de build/dispositivo/rede.

**Risco:** médio.

## Critérios

- [x] PIL-P02-01/02 — revisão coerente com o protótipo aceito e fonte de verdade única de tema/componentes; sem bibliotecas ou atualizações major não justificadas/aprovadas.
- [x] PIL-P02-03 — regressão dos módulos e permissões sem alteração de fluxo/regras; sem interferir na experiência de jogo.
- [x] PIL-P02-04 — capturas 320/390/768/1280 px; evidências de contraste, foco, alvos, teclado, leitor de tela, ampliação de texto, movimento reduzido e estados vazio/carregando/erro; sem achados impeditivos abertos.
- [x] PIL-P02-04 — inventário de recursos/atribuições e tabela comparativa de JS/CSS inicial, recursos, tempos de carregamento e estabilidade visual, com método reproduzível; sem regressões injustificadas.
- [x] Registrar limitações e resultados reais, anexar roteiro comparativo para homologação final do piloto no 19; não simular portões nem aceite.

## Decisões de implementação

- [carregamento] Histórico e Resumo: "Carregando…" abaixo do cartão de Período depois que a sessão é confirmada (antes, no topo), para o cartão não pular (CLS 0,14 → 0,03/0,00). Mesmo texto e mesmas chamadas.
- [filtro em pílula] `SegmentedControl` com `flex-wrap` no tema: a opção que não cabe desce de linha (320 px e texto ampliado), em vez de sair do cartão.
- [foco] Cartão-botão (`.mantine-Card-root[role=button]`) ganha o contorno de foco do cartão-link.
- [texto ampliado] Pontos de quebra da grade de duas colunas em rem, numa constante compartilhada (`QUEBRAS_DUAS_COLUNAS`, Início e Cuidados), e coluna mínima da grade de pessoas em rem; iguais a 100%.
- [estado de erro] Cuidados, Medicamentos e Consultas só mostram vazio e listas com os dados carregados (`rotina != null` / `listaCarregada`); com falha, só o erro (antes, "Nada previsto para hoje" junto do erro, já na V2).
- [escopo] Estado vazio passageiro do Início vira ticket proposto (exige sinal novo no provedor de sessão); achados de texto a 200% em 320/390 px, iguais aos da V2, ficam como limitação registrada.

## Evidências

Relatório completo, método, tabela e roteiro do 19: [regressao-11c/RELATORIO.md](regressao-11c/RELATORIO.md). Saídas locais em `docs/esteira/evidencias/PILOTO-01/regressao-11c/` (prefixo `v2-` para a V2). Cada medição rodou nas duas versões, com o mesmo script.

- V2 (`7994106`) × atual, em build de produção, com a mesma API, banco e seed. Desempenho em 3 rodadas por versão, mediana e faixa, em 13 rotas:
  - JS +0,8 a +1,9 kB por rota. Cuidados tem +4,7 kB (Rotina do 11a); Gerenciar −9,8 kB (redistribuição de chunks). CSS +0,2 kB.
  - Tempos com faixas sobrepostas em todas as rotas.
  - CLS do Histórico 0,141 → 0,023 e do Resumo 0,138 → 0,002. No Início, 0,000 → 0,033: regressão pequena, abaixo de 0,1, ligada ao ticket proposto.
- Varredura de 21 rotas × 4 larguras (84 páginas): axe 0, alvos 0 (só o aviso de "Ver licença"), 0 animações com movimento reduzido. No console, só o 401 já conhecido das rotas públicas.
- Estados carregando/erro/normal em 6 rotas: axe 0 e nenhum erro de JS. Erro sem vazio falso. Único vazio falso restante: o carregamento do Início (ticket proposto).
- Teclado em 6 rotas: contorno visível em todos os focáveis. Na V2, Cuidados e Medicamentos tinham cartões sem contorno.
- Contraste só pelo axe: 0 violações; 1 item incompleto (número de estrelas da Biblioteca).
- Texto a 200% (fonte do navegador 32 px): 768/1280 sem rolagem nem corte nas 16 rotas. A 320/390 os achados restantes são menos que na V2 e ficam registrados como limitação.
- Rede: 541 requisições, nenhuma origem externa. Nenhuma dependência ou recurso novo (inventário e licenças no relatório).
- `npm test -w @pef/web` 190/190.
- Tickets propostos (ver relatório): estado vazio passageiro do Início; limpar as listas de Medicamentos/Consultas ao trocar de pessoa.
- Não verificado: leitor de tela real, aparelho físico, rede móvel, vazios de Histórico/Resumo/Cuidados (o seed tem dados). Tudo isso está no roteiro do 19.
- Revisão: Padrões 0 violações (3 julgamentos); Especificação: lacunas de evidência cobertas. Verificador PASS.

## mensagemCommit

```
fix(experiencia): regressão da modernização — estados, foco e texto ampliado

Carregando abaixo do período no Histórico e no Resumo (o cartão não pula mais),
filtro em pílula que desce de linha a 320 px, contorno de foco nos cartões-botão,
erro sem vazio falso em Cuidados, Medicamentos e Consultas, e duas colunas do
Início/Cuidados com quebras em rem para texto a 200%. Relatório V2 × atual com
método reproduzível e roteiro para o ticket 19.
```
