# 05 — Progressão real da Feira do Quintal

**O que entregar:** Recalibrar os pedidos para combinar produtos e quantidades com dificuldade de contagem/decisão crescente.

**Bloqueado por:** 01

**Status:** COMPLETED técnico — 17/12/2026, fluxo manual; base 521c58bf9c957562ace04db4ffc9e04bde19feaf; QG-1 PASS 9/9 (`sha256:03affd116c83d462ecd0eecfac389da64b209cd32978cde9dea1742bcb844561`, `qg1-2026-12-17T12-45-32-881Z.json`); verificador PASS. Aceite no aparelho PENDING_HUMAN no ticket 19.

**QG-2:** PENDENTE_ENTREGA (fechamento no ticket 19).

**mensagemCommit:** `feat(jogos): progressão real na Feira do Quintal nos quatro níveis` (texto completo em `ticketAtivo.mensagemCommit`).

**Reserva encerrada:** decisão do Presidente em 16/12/2026 (EST-F0-D01 A); seguir fluxo manual vigente conforme estado e fila. Tickets COMPLETED não são reabertos.

**Faixa delegada:**
- Desenvolvimento decide: nomes e estrutura internos do código; organização dos testes; mensagens de log e diagnóstico; combinação de produtos e quantidades dentro da régua aprovada
- Especialistas: progressão entre fases e níveis → especialista-jogos; dificuldade de contagem por idade → pedagogia; tempo proporcional ao esforço → desenvolvimento-infantil; legibilidade dos pedidos e da cesta → ux-ui
- Presidente: aceite no aparelho; trocar cenário, personagem, mecânica ou regra de estrelas; reduzir a lista fiscalizada ou um critério deste ticket; dinheiro, comércio ou nova regra na Feira

**Costura:** `catalogo-jogos-feira-v2.mjs`, motor feira, régua e e2e da partida.

**Risco:** medio

**Fonte funcional:** [M03 §18](../../../modulos/03-desenvolvimento-laurinha/ESPECIFICACAO.md#18-piloto-do-conselho--progressão-ajuda-e-controles-p03). Os critérios abaixo especificam evidências de execução da fonte aprovada; não reabrem as decisões anteriores.

## Escopo técnico e limites

Preservar o ciclo de pedido/conferência e identidade visual. Variar a combinação de tipos e quantidades conforme o desafio, não elevar apenas a contagem de toques; pedidos legíveis, soluções alcançáveis, e tempo coerente com o esforço. Não adicionar mecânicas de dinheiro/comércio ou novas regras não aprovadas. Migrar Feira para a fiscalização quando todos os casos passarem.

## Critérios

- [x] PIL-P03-01/06 — Os 4×15 casos e variantes passam solução/variedade e progressão por combinação/complexidade do pedido; sem repetição da configuração final ou ganho puramente por toques/tempo.
- [ ] PIL-P03-06 — Validar cesta, pedidos, tipos e conferência no aparelho (fases 1/8/15 de cada nível e fronteiras), sem perder legibilidade, andamento, progresso ou regras de estrelas; recalibrar tempo de acordo com o trabalho exigido. *Parte automática feita: tempo recalibrado pelo nível mais exigente (teste de tempos); check-feira confere tetos e composição. Aceite no aparelho PENDING_HUMAN no ticket 19.*
- [x] PIL-P03-01 — Fiscalização estrita ativa para Feira; regressão da partida comum e e2e de Feira preservados.

## Decisões de implementação

- [progressão entre fases e níveis] Pareceres de 17/12/2026 (especialista-jogos, pedagogia, desenvolvimento-infantil e ux-ui, todos APROVA COM AJUSTE ou A): o nível sobe a composição e a fase sobe a quantidade. Tipos distintos por pedido, por trilha 1–5/6–10/11–15: Médio 2-2-2/2-2-3/2-3-3; Difícil 2-2-3/2-3-3/3-3-3; Expert 2-3-3/3-3-3/3-3-3. Itens da variante mais fácil: Médio 7…30, Difícil 8…30, Expert 10…33, com o Expert de 2 a 4 itens acima do Difícil nas fases 11–15 (ajuste do especialista-jogos limitado pelo teto de 11 por pedido). Fácil intacto. Médio f15 (30) fica acima do Fácil f15 (29) porque a régua não admite que o Médio caia abaixo do Fácil; a diferença está na composição (2-3-3 contra 2-2-3). Por isso o ajuste "Médio f11–15 ≤ 27" não foi adotado.
- [dificuldade de contagem por idade] Tetos da pedagogia: Médio com no máximo 2 por tipo nas fases 1–2 e 5 depois; Difícil com 5 por tipo e 10 por pedido; Expert com 6 por tipo (7 só nas fases 13–15) e 10 por pedido (11 só a partir da fase 12).
- [legibilidade dos pedidos e da cesta] ux-ui: teto de 11 itens por pedido nos níveis novos e espaço não separável entre ícone, numeral e nome no texto do pedido, sem redesenhar a tela. Altura em 320x568 com cesta de 11 e zoom de 200% ficam para o aparelho (ticket 19).
- [tempo proporcional ao esforço] Presidente, 17/12/2026, diante da divergência (desenvolvimento-infantil e pedagogia a favor; especialista-jogos contra mudar o tempo do Fácil): tempo-base pelo nível mais exigente da fase, com a fórmula 30 s + 3 s por item da maior variante + número da fase. Resultado: 61 a 144 s (antes 41 a 127). Expert com 6,1 a 4,4 s por item; o Fácil fica mais folgado. Limiares de estrelas sem mudança. A calibração final continua no DIF-10.

## Execução no Claude Code

Após as dependências internas, com PILOTO-01 ativo, seguir `/implementar` para este ticket, usando TDD conforme costura, revisão de código, verificador, QG-1 e evidências/fingerprints reais da esteira. QG-2 por ticket somente se acionar `qg2NoTicket`; do contrário QG-2 como entrega no fechamento 19. Não modificar arquitetura ou requisitos fora do recorte; preservar dados fictícios no ensaio e histórico real, sem operação destrutiva. Entregar mensagem de commit e roteiro de homologação aplicável, com publicação controlada em develop após portões; sem deploy automático.
