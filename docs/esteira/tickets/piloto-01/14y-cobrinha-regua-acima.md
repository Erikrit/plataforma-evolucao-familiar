# 14y — Cobrinha: subir a régua um patamar por nível e ampliar o tabuleiro se preciso

**Status:** COMPLETED

**Bloqueado por:** 14x

**Condição de liberação:** 14x COMPLETED técnico (commit `7f25e84`). O humano testou o laboratório em 22/12/2026 e reprovou o conceito 14x; a nova direção está na [ficha da Cobrinha](jogos/cobrinha.md#direcao-vigente).

**Risco:** medio (protótipo local; se a grade mudar, o motor e a interação compartilhada mudam)

## Entrega e critérios

- [x] Revalidar o conceito no laboratório, com uma nova entrada ao lado do HEAD, do 14u e do 14x. Manter as 12 amostras (F1, F8 e F15 nos 4 níveis), cada uma com duas variantes. Primeiro, provar a régua nova no Expert F15 e no Difícil F15; só então completar a matriz.
- [x] O **Fácil** adota a régua atual do Difícil 14x (`ALVOS_14X.dificil` e `PISOS_14X.dificil` em `apps/api/scripts/lab-jogos-cobrinha-14x.mjs`): F1, F8 e F15 com 10, 13 e 16 cobras, profundidade 7, 7–8 e 8–9, e erros do aleatório por cobra ≥ 1,5, crescendo dentro do nível. O **Médio** adota a régua atual do Expert 14x: 12, 16 e 20 cobras, profundidade 8, 9 e 10–11, e erros por cobra ≥ 1,65.
- [x] O **Difícil** e o **Expert** ficam acima do Expert 14x em quantidade de cobras, profundidade e erros por cobra. A curva continua crescente dentro de cada nível e entre os níveis na mesma fase, e as faixas de Fácil, Médio e Difícil não se sobrepõem. Jogos fixa os números depois da medição, como no 14x. A dificuldade tem de vir da combinação de escolhas, não do relógio nem de toque impreciso; não repetir cobras alongadas nem simplesmente acrescentar cobras sem dependência.
- [x] Se o 8×8 não comportar a régua de Difícil e Expert, ampliar o tabuleiro (decisão do humano em 22/12). Consultar Arquitetura, porque a grade de 8 está fixa no motor, na régua (`lib-regua-jogos.mjs`), em `partida.ts`, `cena.ts` e `tabuleiro.tsx`, e consultar UX/Inclusão sobre o alvo de toque e a legibilidade a 320 px. O menor lado da casa tem de medir ≥ 24 px (WCAG 2.5.8). Testar a compatibilidade dos 120 tabuleiros do catálogo e das amostras 14u e 14x. Se `MAX_COBRAS` precisar passar de 20, isso entra na mesma consulta.
- [x] Provar o JQ2 no motor real: solução, dependências, curva e compatibilidade. O Auditor independente joga no navegador, em viewport de celular, nas amostras iniciais, intermediárias e avançadas, e compara com o 14x. Registrar toques, bloqueios, a causa de cada erro e as medidas a 320 px e na largura usual. Distinguir emulação de aparelho físico. Sem evidência de jogo real no navegador, BLOCKED.
- [x] Jogos consolida o parecer na ficha, e o Diretor registra a decisão com a evidência da auditoria. A reprovação do 14x (22/12) tem de ficar rastreável. Preservar revisão, verificador e QG aplicáveis. As ressalvas 3–5 do 14x continuam destinadas ao ticket de integração. Não gerar as 120 variantes nem alterar o catálogo publicado neste ticket.

## Decisões incorporadas (GOV-JOG-22-01 item 5, fonte na ficha)

- Números fixados por Jogos após a medição, grade 8/8/9/10, consultas e auditoria: [ficha § Revisão 14y](jogos/cobrinha.md#revisão-14y--régua-um-patamar-acima-2212). Decisão L2 do Diretor: ACEITO COM AJUSTES, sem liberar as 120 variantes.
- Decisão do humano (22/12/2026, nesta sessão): no toque bloqueado, não mostrar quem bloqueia, nem no texto nem com contorno. Aplicada ao componente compartilhado (laboratório e jogo publicado).
- Nota de domínio (Arquitetura): `lado` é parâmetro da fase da Cobrinha, de 8 a 10, padrão 8. O conteúdo sempre traz o lado.

## Fechamento

**QG-2:** PENDENTE_ENTREGA

- **QG-1:** PASS, fingerprint `sha256:58b2d0b8df753bfd381570dd90cd09b44271a7011c3e56c240b4990c3de08ca3` (`docs/esteira/evidencias/PILOTO-01/qg1-2026-12-22T21-31-33-249Z.json`).
- **Revisão:** padrões sem violação (3 sugestões aplicadas); especificação sem requisito ausente.
- **Verificador:** PASS sobre o mesmo fingerprint.
- **Auditoria:** PASS COM RESSALVAS, `docs/esteira/evidencias/PILOTO-01/lab-jogos/14y/SHA256SUMS`.
- **Conceito:** ACEITO COM AJUSTES (Diretor, L2). As pendências humanas e os destinos estão na ficha.
- **Aceite do humano (22/12):** APROVADO após teste no laboratório, versão `3c77b17` ([ficha](jogos/cobrinha.md#aceite-do-humano-14y-2212)). É evidência de produto, não homologação integral.

**mensagemCommit:**

```
feat(jogos): Cobrinha do laboratório sobe a régua e cresce para 9×9 e 10×10

Revisão pedida pelo humano: Fácil e Médio herdam o Difícil e o Expert do 14x, e Difícil e Expert passam de 20
cobras em grade maior; o bloqueio não revela mais quem bloqueia. Catálogo publicado não muda.

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
```
