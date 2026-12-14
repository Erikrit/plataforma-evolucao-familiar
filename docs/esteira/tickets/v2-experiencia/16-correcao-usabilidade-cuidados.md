# 16: Correção da usabilidade de Cuidados: Rotina, Medicamentos, Consultas e exames

**O que entregar:** Corrigir, nas telas de Cuidados, os achados do diagnóstico do ticket 05 que o responsável aprovou em 2026-12-05: H1 a H4, R1 a R4 e C1 a C5. H5 (atalhos entre as telas) ficou fora. Cada item, com evidência e proposta, está em [05-usabilidade-cuidados.md § Diagnóstico](05-usabilidade-cuidados.md). Regra em M02 §12 (CUI-V2-05). Nenhuma regra clínica muda; a API e os status gravados continuam os mesmos.

**Bloqueado por:** 05

**Status:** COMPLETED (base 2b39fe7; homologação humana PENDING_HUMAN) — aprovado pelo responsável em 2026-12-05 (conversa de aceite do diagnóstico), com o nome **Rotina** para a tela de H3; a posição na fila (antes ou depois do 06) é decisão do responsável

**Costura:** unidade em `lib/relato-dose.ts` (selo pelo horário) e no rótulo de status da consulta; `verificar-tela` nas três rotas de Cuidados, como Responsável e como Integrante; smoke E3 sem regressão

**Risco:** medio — C1 e C2 mudam fluxo e leitura da lista (L3 aprovado)

## Critérios

### Rotina (`/cuidados`)

- [x] **H1** — O cartão da dose diz o que faz ao ser tocado: "Registrar dose" no lugar de "Abrir opções" (`cuidados/page.tsx:379`).
- [x] **H2** — O título fica "Olha o que temos para hoje!", sem o nome da pessoa, que já aparece no topo. "Cuidados" não se repete entre o topo e o sobretítulo, conforme o CabecalhoArea decidido no ticket 14.
- [x] **H3** — A tela se chama **Rotina** em todo lugar: menu (já é), telas-origem (já é) e glossário em `docs/agents/dominio.md`. Não sobra "Hoje" como nome de tela na interface.
- [x] **H4** — Dose cujo horário ainda não chegou mostra o selo "A confirmar". "Sem confirmação" só aparece depois do horário. Teste de unidade cobre antes, na hora e depois do horário. O Resumo continua com "Sem confirmação" nos dias que já passaram.

### Medicamentos

- [x] **R1** — A 320 px, as setas do campo "Doses ao dia" ficam dentro do campo e não cobrem o seletor "Uso contínuo / Por dias". Antes de mudar, confirmar a causa (hipótese: alvos de 44 px do tema, ticket 13). A captura de 320 px mostra o campo limpo.
- [x] **R2** — "Cadastrar e ativar" fica habilitado. Tocar sem marcar "Confirmei estes horários…" abre o pop-up de validação (CUI-V2-01), com título curto e frase de correção, e o foco volta à caixa ao fechar.
- [x] **R3** — Ao tocar em "Adicionar medicamento", a tela rola até o formulário e o foco vai para "Nome". Respeita `prefers-reduced-motion` (rolagem sem animação).
- [x] **R4** — Quem não pode gerenciar (Integrante) vê, sob o título, a linha "Quem cadastra e altera é o responsável pelos cuidados." também com a lista preenchida.

### Consultas e exames

- [x] **C1** — Consulta com status *agendada* e data já passada mostra o selo "Passou da data — confirme" e a ação "Marcar como realizada" no cartão, que usa a confirmação já existente (CUI-F05, `consultas/page.tsx:783-811`). A ação só aparece para quem pode organizar. Nenhum status muda sozinho.
- [x] **C2** — A lista se divide em **Próximas** (consultas futuras, da mais próxima para a mais distante) e **Anteriores e exames** (da mais recente para a mais antiga). Cada seção tem estado vazio próprio, se preciso.
- [x] **C3** — "Agendar consulta" e "Registrar exame" ficam logo abaixo do título, em todos os tamanhos e só para quem pode organizar. O formulário aberto recebe rolagem e foco, como em R3.
- [x] **C4** — Os cartões de consulta e de exame seguem o mesmo formato: tipo · data e selo de status. O exame não ganha campos novos; tamanho do arquivo e baixar com um toque continuam no ticket 06.
- [x] **C5** — O rótulo "Outro horário da consulta (minutos exatos)" passa a "Horário com minutos (ex.: 14:35)" (`consultas/page.tsx:580`).

### Transversais

- [x] `verificar-tela` PASS nas três rotas, nos perfis Responsável e Integrante, a 320, 390 e 1280 px.
- [x] Nenhuma mudança na API, nas validações ou nas permissões. As regras de E3 e CUI-F05/F06 continuam como estão.
- [ ] Homologação humana (toque real a 320 px, leitor de tela no pop-up de R2 e na lista dividida de C2) segue `PENDING_HUMAN` em `/homologar`.

## Fora do escopo

- H5 (atalhos entre Rotina, Medicamentos e Consultas): não aprovado.
- Itens de exame do ticket 06 (tamanho e tipo do arquivo, baixar com um toque).

## Conclusão

**QG-1:** PASS — sha256:b91bb82c049c654ffa036c8567381060e163709bd8f6655f5d7f512757671a4f
**QG-2:** PASS — entrega sha256:021a4aff06db356321ab788b5ba434c95819f39ec72851f80bf3acc463d45b21 (07, 2026-12-09, qg2-2026-12-09T23-09-34-183Z.json)
**Revisão:** Padrões, 1 violação corrigida (relógio de 1 minuto também em Consultas, no lugar do `agora` congelado) e nome do auxiliar de teste; Especificação, H1–H4, R1–R4, C1–C5 atendidos, 0 faltas.
**Verificador:** PASS
**Evidências:** unit web 53/53 (relato-dose com antes/na hora/depois e compromissos-cuidados novos, vermelho → verde); verificar-tela PASS 9/9 como Responsável e 9/9 como Integrante (0 console, 0 axe, 0 alvo pequeno, 0 animação; `docs/esteira/evidencias/V2-EXPERIENCIA-16-{RESP,INT}/telas/`, locais); roteiro Playwright a 320 px: setas dentro do campo (y 463–497 no campo 458–502, seletor em 514), pop-up "Confirme os horários" com foco em `cuidado-med-conferidos` ao fechar, foco em "Nome" e em "Categoria" ao abrir os formulários; smoke-e3 24/24.

**Causa do R1:** a regra global `button { min-height: 2.75rem }` de `globals.css` (anterior ao ticket 13) valia para as setas do NumberInput, que são botões. Corrigido com `.mantine-NumberInput-control { min-height: 0 }`, o que vale para todos os NumberInput.

**Pendente humano:** toque real a 320 px, leitor de tela no pop-up de R2 e na lista dividida de C2 (`/homologar`).

**Decisões levadas ao responsável:**
- Pop-up de validação compartilhado (Medicamentos e Consultas): o Mantine devolvia o foco ao botão e passava por cima do campo a corrigir. Agora o foco vai ao campo, ou volta a quem abriu o pop-up quando o erro não aponta campo.
- `CabecalhoArea` ganhou `sobretitulo` opcional; só a Rotina usa ("Rotina" no lugar de "Cuidados").
- Selo do exame: "Com documento" ou "Sem documento" para quem vê anexos, "Registrado" para quem não vê (derivado de `anexoId`, sem campo novo).
- O selo "Passou da data — confirme" também aparece para a Integrante, que não tem a ação, como diz o critério.
- Consulta futura cancelada fica em Próximas (o critério divide pela data).
- Dose já relatada também diz "Registrar dose", embora a ação seja corrigir (H1 ao pé da letra).
- Glossário: "Rotina" e "A confirmar" entram como `PROPOSTA` em `GLOSSARIO.md`. A especificação M02 §12 (CUI-V2-05) ainda diz "Hoje" e "Remédios" e não foi alterada.

## mensagemCommit

```
fix(cuidados): corrige a usabilidade de Rotina, Medicamentos e Consultas

Rotina sem nome repetido, com "Registrar dose" e "A confirmar" antes do horário;
setas do campo de doses de volta ao campo (a regra global de 44 px do botão as
esticava), pop-up de horários com foco na caixa, e consultas divididas em
Próximas e Anteriores, com "Passou da data — confirme". Sem mudança na API.
```
