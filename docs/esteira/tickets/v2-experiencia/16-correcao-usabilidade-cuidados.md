# 16: Correção da usabilidade de Cuidados: Rotina, Medicamentos, Consultas e exames

**O que entregar:** Corrigir, nas telas de Cuidados, os achados do diagnóstico do ticket 05 que o responsável aprovou em 2026-12-05: H1 a H4, R1 a R4 e C1 a C5. H5 (atalhos entre as telas) ficou fora. Cada item, com evidência e proposta, está em [05-usabilidade-cuidados.md § Diagnóstico](05-usabilidade-cuidados.md). Regra em M02 §12 (CUI-V2-05). Nenhuma regra clínica muda; a API e os status gravados continuam os mesmos.

**Bloqueado por:** 05

**Status:** READY — aprovado pelo responsável em 2026-12-05 (conversa de aceite do diagnóstico), com o nome **Rotina** para a tela de H3; a posição na fila (antes ou depois do 06) é decisão do responsável

**Costura:** unidade em `lib/relato-dose.ts` (selo pelo horário) e no rótulo de status da consulta; `verificar-tela` nas três rotas de Cuidados, como Responsável e como Integrante; smoke E3 sem regressão

**Risco:** medio — C1 e C2 mudam fluxo e leitura da lista (L3 aprovado)

## Critérios

### Rotina (`/cuidados`)

- [ ] **H1** — O cartão da dose diz o que faz ao ser tocado: "Registrar dose" no lugar de "Abrir opções" (`cuidados/page.tsx:379`).
- [ ] **H2** — O título fica "Olha o que temos para hoje!", sem o nome da pessoa, que já aparece no topo. "Cuidados" não se repete entre o topo e o sobretítulo, conforme o CabecalhoArea decidido no ticket 14.
- [ ] **H3** — A tela se chama **Rotina** em todo lugar: menu (já é), telas-origem (já é) e glossário em `docs/agents/dominio.md`. Não sobra "Hoje" como nome de tela na interface.
- [ ] **H4** — Dose cujo horário ainda não chegou mostra o selo "A confirmar". "Sem confirmação" só aparece depois do horário. Teste de unidade cobre antes, na hora e depois do horário. O Resumo continua com "Sem confirmação" nos dias que já passaram.

### Medicamentos

- [ ] **R1** — A 320 px, as setas do campo "Doses ao dia" ficam dentro do campo e não cobrem o seletor "Uso contínuo / Por dias". Antes de mudar, confirmar a causa (hipótese: alvos de 44 px do tema, ticket 13). A captura de 320 px mostra o campo limpo.
- [ ] **R2** — "Cadastrar e ativar" fica habilitado. Tocar sem marcar "Confirmei estes horários…" abre o pop-up de validação (CUI-V2-01), com título curto e frase de correção, e o foco volta à caixa ao fechar.
- [ ] **R3** — Ao tocar em "Adicionar medicamento", a tela rola até o formulário e o foco vai para "Nome". Respeita `prefers-reduced-motion` (rolagem sem animação).
- [ ] **R4** — Quem não pode gerenciar (Integrante) vê, sob o título, a linha "Quem cadastra e altera é o responsável pelos cuidados." também com a lista preenchida.

### Consultas e exames

- [ ] **C1** — Consulta com status *agendada* e data já passada mostra o selo "Passou da data — confirme" e a ação "Marcar como realizada" no cartão, que usa a confirmação já existente (CUI-F05, `consultas/page.tsx:783-811`). A ação só aparece para quem pode organizar. Nenhum status muda sozinho.
- [ ] **C2** — A lista se divide em **Próximas** (consultas futuras, da mais próxima para a mais distante) e **Anteriores e exames** (da mais recente para a mais antiga). Cada seção tem estado vazio próprio, se preciso.
- [ ] **C3** — "Agendar consulta" e "Registrar exame" ficam logo abaixo do título, em todos os tamanhos e só para quem pode organizar. O formulário aberto recebe rolagem e foco, como em R3.
- [ ] **C4** — Os cartões de consulta e de exame seguem o mesmo formato: tipo · data e selo de status. O exame não ganha campos novos; tamanho do arquivo e baixar com um toque continuam no ticket 06.
- [ ] **C5** — O rótulo "Outro horário da consulta (minutos exatos)" passa a "Horário com minutos (ex.: 14:35)" (`consultas/page.tsx:580`).

### Transversais

- [ ] `verificar-tela` PASS nas três rotas, nos perfis Responsável e Integrante, a 320, 390 e 1280 px.
- [ ] Nenhuma mudança na API, nas validações ou nas permissões. As regras de E3 e CUI-F05/F06 continuam como estão.
- [ ] Homologação humana (toque real a 320 px, leitor de tela no pop-up de R2 e na lista dividida de C2) segue `PENDING_HUMAN` em `/homologar`.

## Fora do escopo

- H5 (atalhos entre Rotina, Medicamentos e Consultas): não aprovado.
- Itens de exame do ticket 06 (tamanho e tipo do arquivo, baixar com um toque).
