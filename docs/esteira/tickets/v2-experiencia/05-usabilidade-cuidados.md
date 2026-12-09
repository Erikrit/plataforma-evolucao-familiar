# 05: Usabilidade das telas de Cuidados — diagnóstico para aprovação

**O que entregar:** Com o tema da V2 aplicado, rodar `verificar-tela` e uma revisão guiada em Hoje, Remédios e Consultas e exames, nos perfis Responsável e Integrante. O resultado é uma lista curta de problemas por tela, cada um com evidência (captura ou passo) e uma proposta de correção. **Nenhuma mudança de código neste ticket.** A lista volta ao responsável, e o que for aprovado vira ticket novo. Regra em M02 §12 (CUI-V2-05).

**Bloqueado por:** 03

**Status:** COMPLETED — 2026-12-05. Responsável aprovou H1–H4 (H3: nome **Rotina**), R1–R4 e C1–C5; H5 ficou fora. Correção em [16](16-correcao-usabilidade-cuidados.md)

**QG-1:** PASS — sha256:19ecafdd37cce11e8bf3d67ddbcb55ac101c7057b599759ffb489967ece974d6 (lint, typecheck)

**QG-2:** PASS — entrega sha256:021a4aff06db356321ab788b5ba434c95819f39ec72851f80bf3acc463d45b21 (07, 2026-12-09, qg2-2026-12-09T23-09-34-183Z.json)

**Verificador:** PASS; revisão: Padrões 0 violações, Especificação 1 achado menor corrigido (citação em R1)

**Costura:** `verificar-tela`; roteiro de uso com dados fictícios

**Risco:** baixo

## Critérios

- [x] Lista de até 5 problemas por tela, com evidência e proposta, no fim deste ticket
- [x] Separação entre ajuste visual (L1/L2) e mudança de fluxo ou regra (L3)
- [x] Nenhuma alteração de código ou regra

## Diagnóstico (2026-12-05) — volta ao responsável para aprovação

**Como foi feito:** `verificar-tela` nas três rotas de Cuidados da Helena (seed fictício), a 320, 390 e 1280 px, como Responsável (Mikaela) e como Integrante (Ana Paula, colaboradora de cuidados): **PASS nos dois perfis**, com 0 erro de console, 0 violação do axe e 0 alvo menor que 44 px. Só houve avisos de transição sem `prefers-reduced-motion` a 320 px em Remédios e Consultas, nos componentes do Mantine (`div.m_d4fb9cad`, `p.m_8a5d1357`). Depois, uma revisão guiada com captura da página inteira já carregada, abrindo os formulários sem salvar nada. As capturas ficam no ambiente local, fora do Git: `docs/esteira/evidencias/V2-EXPERIENCIA-05-RESP/telas/` e `…-05-INT/telas/` (verificar-tela), mais as capturas do roteiro (`hoje-320`, `remedios-form-320`, `consultas-320`…).

**Níveis:** L1/L2 = ajuste visual ou de texto, sem mudar fluxo nem regra. L3 = muda fluxo, navegação ou regra de status e exige decisão de Produto.

### Hoje (rota `/cuidados`; no menu aparece como "Rotina")

| # | Problema | Evidência | Proposta | Nível |
|---|---|---|---|---|
| H1 | "Abrir opções" não diz o que acontece; é por ali que se relata a dose. | `hoje-320`; `cuidados/page.tsx:379` | Rótulo de ação: "Contar como foi" ou "Registrar dose". | L1 |
| H2 | O título repete o nome que já está no topo ("Helena Oliveira, olha o que temos para hoje!"), e "Cuidados" aparece duas vezes, no topo e no sobretítulo. Quebra em 3 linhas a 320 px. | `hoje-320` | Título "Olha o que temos para hoje!", sem o nome (o topo já identifica a pessoa). Junto com a decisão do CabecalhoArea que veio do ticket 14. | L1 |
| H3 | A mesma tela tem três nomes: "Rotina" no menu e em telas-origem, "hoje" no título e "Hoje" na especificação e nos tickets. | `remedios`/`consultas-1280` (menu lateral); `navegacao-app.tsx:167`; `telas-origem.ts:4` | Escolher um nome só ("Hoje" ou "Rotina") e aplicar no menu, no título e no glossário. | L2 (precisa da escolha do nome) |
| H4 | Uma dose futura (07:00, vista às 03:17) aparece como "Sem confirmação", o que soa como pendência ou falha. | `hoje-320`; `lib/relato-dose.ts:41` | Antes do horário, mostrar "A confirmar" ou não mostrar selo. Manter "Sem confirmação" só depois do horário. | L2 (só o texto) / L3 se mudar quando o selo aparece |
| H5 | No celular, ir de Hoje para Remédios ou Consultas só se faz pelo menu ☰ (3 toques); a tela não tem atalho. | `hoje-320` (nenhum link no conteúdo) | Atalhos "Remédios" e "Consultas e exames" no fim de Hoje, ou um seletor de três abas no topo das telas de Cuidados. | L3 |

### Remédios (Medicamentos)

| # | Problema | Evidência | Proposta | Nível |
|---|---|---|---|---|
| R1 | **Defeito visual:** a 320 px, as setas do campo "Doses ao dia" saem do campo e ficam por cima do seletor "Uso contínuo / Por dias". | `remedios-form-320`; `medicamentos/page.tsx:406-428` | Ajustar a altura dos controles do NumberInput ao campo de 44 px. Hipótese: efeito colateral dos alvos de 44 px do tema (ticket 13). Ou usar `hideControls`, como no custo de Desenvolvimento → Cadastros (`desenvolvimento/cadastros/page.tsx:187`, ticket 13). | L1 |
| R2 | "Cadastrar e ativar" fica desabilitado, sem dizer por quê, até a pessoa marcar "Confirmei estes horários…". O pop-up de validação (CUI-V2-01) nunca aparece para esse caso. | `remedios-form-320`, `remedios-form-vazio-320` (tentar salvar vazio não mostra nenhum diálogo) | Deixar o botão habilitado e, ao tocar sem a confirmação, abrir o pop-up "Falta confirmar os horários", com foco na caixa. Ou mostrar um texto de ajuda sob o botão. | L2 |
| R3 | "Adicionar medicamento" abre o formulário no fim da página, abaixo da lista, sem rolar até ele nem pôr o foco em "Nome". Com vários remédios, parece que o toque não fez nada. | `remedios-form-320`; sem `scrollIntoView`/`focus` em `cuidados/` | Ao abrir, rolar até o formulário e pôr o foco em "Nome". Vale também para Consultas (C3). | L1 |
| R4 | A Integrante vê a lista sem nenhuma ação e sem explicação. O texto de quem não pode gerenciar só aparece com a lista vazia. | `int/remedios-320`; `medicamentos/page.tsx:310` | Uma linha discreta sob o título: "Quem cadastra e altera é o responsável pelos cuidados." | L1 |

### Consultas e exames

| # | Problema | Evidência | Proposta | Nível |
|---|---|---|---|---|
| C1 | Consultas que já passaram continuam "Agendada" (29/11 e 26/11, vistas em 05/12), sem nenhum convite para registrar o que aconteceu. | `consultas-320` (Resp. e Int.); `consultas/page.tsx:929` | Selo "Passou da data — confirme" e uma ação curta "Marcar como realizada". | L3 (regra de status) |
| C2 | Lista única da mais nova para a mais antiga, misturando consultas futuras, passadas e exames. A próxima consulta não tem destaque e, com agendamentos distantes, fica abaixo deles. | `consultas-320`; `consultas/page.tsx:198` | Separar em "Próximas" (em ordem crescente) e "Anteriores e exames", ou criar um filtro Consultas / Exames. Coordenar com o ticket 06 (lista de exames). | L3 |
| C3 | "Agendar consulta" e "Registrar exame" ficam depois de toda a lista: a página tem cerca de 1.110 px a 320 px, abaixo da dobra. O formulário também abre no fim (ver R3). | `consultas-320`; `consultas/page.tsx:497` | Levar as duas ações para logo abaixo do título, em todos os tamanhos. | L2 |
| C4 | Os cartões não seguem o mesmo padrão: a consulta tem selo de status e não diz "Consulta"; o exame diz "Exame · data" e não tem selo. | `consultas-320` | Mesmo formato para os dois: tipo · data e selo. No exame, "Com arquivo" ou "Sem arquivo", se o ticket 06 aprovar. | L1 |
| C5 | O rótulo "Outro horário da consulta (minutos exatos)" é confuso: não fica claro que serve para escolher minutos fora da lista. | `consultas-form-320` | "Horário com minutos (ex.: 14:35)". | L1 |

**Fora da lista (do ambiente, não da tela):** a data aparece como `mm/dd/yyyy` porque o Chromium da verificação roda em inglês; em aparelho pt-BR o campo nativo mostra dd/mm/aaaa. A 1280 px, a captura de Consultas uma vez pegou "Carregando…" por mais de 30 s (servidor de desenvolvimento); na Integrante carregou normalmente. Toque real, leitor de tela e zoom de 200% seguem `PENDING_HUMAN`.

## mensagemCommit

```
docs(cuidados): diagnostica a usabilidade de Hoje, Remédios e Consultas

verificar-tela PASS como Responsável e Integrante, e revisão guiada com
14 problemas (5, 4 e 5 por tela), cada um com evidência, proposta e nível L1/L2 ou
L3 (CUI-V2-05). Nenhuma mudança de código: a lista volta ao Produto.
```
