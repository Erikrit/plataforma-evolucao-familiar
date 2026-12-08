# 02 — Trilha das Estrelas

**Demanda:** `V2-JOGOS-2D` · **Status:** COMPLETED (base `dd54a86`) · **Risco:** médio.

**Nota 2026-12-05:** a arte, o movimento e o campo desta Trilha são refeitos em [V2-PALCO 02 a 04](../v2-palco-jogos/spec.md#tickets-um-por-sessão). Regra, fases e régua permanecem; a leitura de movimento reduzido da raposa passa a PAL-ACE-05.

**Fonte:** [regras, conteúdo e aceite RAP](../../../modulos/03-desenvolvimento-laurinha/JOGOS-2D-V2.md#trilha-das-estrelas).

**Referência de tela:** [cena de Trilha das Estrelas no Laboratório, 2D Animado](referencia-laboratorio-2d-animado.md#trilha-das-estrelas-rap). Observação para comparar na homologação, não regra; divergências de texto e de faixa com a fonte, a decidir, em [§3](referencia-laboratorio-2d-animado.md#3-conferência-com-jogos-2d-v2md).

**Entrega:** integrar movimento contínuo, colisão, coleta, pausa e pedras móveis ao contrato de tabuleiro, ao catálogo e à sessão compartilhada. Versionar e validar 15 fases de acordo com a matriz da fonte. Registrar arte original, cenas de referência e resultados da régua.

**Costura do ticket 01:** associar o tabuleiro em `partida-jogo.tsx` com `tabuleiroSobDemanda` (`tabuleiro-sob-demanda.tsx`), que já trata falha de carga com nova tentativa. Estender `e2e:partida-2d` (`apps/web/scripts/e2e-partida-2d.mjs`) a este jogo e medir com `check:peso-2d` contra o build da base.

- [x] RAP-ACE — Provar o caminho para as cinco estrelas em cada fase. Exercitar a partida comum com este primeiro tabuleiro e comparar as três cenas de referência.
- [x] Validar toque, teclado, movimento reduzido, dica, saída durante a partida e uma única conclusão no fluxo existente.
- [x] Verificar o jogo no build 2D sob demanda e deixar a ativação do lote para o ticket 07.

## Resultado

- **Jogo:** `trilha-estrelas`, mecânica `estrelas`, categoria `coordenacao`, **inativo** (`ativo: false`) até o ticket 07. Catálogo em `apps/api/prisma/catalogo-jogos-estrelas-v2.mjs`, composto em `catalogos-oficiais.mjs`. Motor no servidor valida cinco estrelas, pedras (raio 0,02–0,12) e pedra móvel dentro da área; sem tráfego de movimentos.
- **Partida:** `estrelas/` segue o Barquinho: simulação pura (movimento contínuo, deslize pela borda da pedra, toque em pedra mantém a posição, pausa congela tudo, pedra móvel `x = centro + sin(t·v)·alcance` em segundos ativos), controlador, cena PixiJS sob demanda e tabuleiro. Começa em repouso (**Começar**), **Pausar/Continuar**, **Recomeçar** local; aba escondida pausa; teclas só com foco e soltas ao perder o foco. Dica 1 orienta; dica 2 marca a estrela disponível mais perto.
- **Fases (RAP-04):** variante 1 da fase 1 = Exploração, da 8 = Rotas, da 13 = Desafio, com as coordenadas da fonte; demais variantes geradas de forma determinística e congeladas. Régua: pedras `0,0,0,0,0,1,2,3,3,3,4,4,4,4,4`; percurso 179→236 nas fases 1–5; contorno 3→14 nas 6–10; alcance da pedra móvel 14→26 nas 11–15; 0 falhas no modo estrito.
- **RAP-ACE:** `check:e5` conduz a simulação real até as cinco estrelas pela rota da régua em 15 fases × 2 variantes × com e sem movimento reduzido; cada estrela conta uma vez e a vitória sai uma vez; o servidor aceita os 30 cenários.
- **Fluxo comum:** `e2e:partida-2d` 5/5: falha de carga com nova tentativa nos dois jogos 2D; toque, pausa, dica em dois níveis, teclado, uma única conclusão e comemoração após a confirmação, com e sem movimento reduzido; **Começar** sobre a cena; saída no meio volta ao catálogo com os filtros, sem conclusão.
- **Peso (ADR-018):** `check:peso-2d` contra o build de `dd54a86`: 40 rotas sem aumento acima de 2 kB (maior +654 B, catálogo de jogos); PixiJS 112 kB e o jogo (4,5 kB + 2,1 kB gzip) só sob demanda.
- **Cenas de referência:** fases 1, 8 e 13 capturadas em 320/390/1280 px, sem erro de console nem rolagem horizontal. Diferenças com o Laboratório para a homologação: contador "★ n / 5" no canto superior direito, como lá; a lua fica no centro do céu para não ficar sob o contador; faixa de céu decorativa acima da área jogável 4:3.
- **Arte:** original, desenhada em código (PixiJS e o ícone SVG raposa e estrela); sem recurso externo nem crédito a registrar.
- **Leitura a confirmar na homologação:** com movimento reduzido a raposa continua andando de forma contínua (RAP-02 pede trajeto sem teletransporte), sem caminhada, brilho nem explosão; só a pedra móvel muda em passos, com o próximo trecho pontilhado (RAP-03). J2D-VIS-02 admitiria posições discretas também para a raposa.
- **Fora do escopo:** `check:catalogo-visual` já falha na base (`jogoCompletoAposEstaFase` ausente em `partida-jogo.tsx`); não está em portão. Julgamentos da revisão sem mudança: medidas repetidas entre motor, régua e simulação (o `check:e5` confere régua × simulação), laço de quadros longo no renderizador, `catch` da cena sem log (como no Barquinho).
- **QG-1:** PASS — `sha256:79c43a62d618ff1bc2a63afd9290c61e451457929ffb50337da2117fb47a5242`. **Revisão:** Padrões 0 violações; Especificação 0 faltas.
- **QG-2:** PASS — entrega sha256:02ad171e73c1f518e6af43bfd79c13daf97a9d3cdf384bdc954f7dfb77dc18d1
- **Verificador:** PASS. Pendente humano (ticket 07): comparar as três cenas com o Laboratório e confirmar a leitura de movimento reduzido da raposa.

**mensagemCommit:**

```text
feat(jogos): Trilha das Estrelas com 15 fases, inativa até o lote

Raposa guiada por toque ou teclado recolhe cinco estrelas, contornando
pedras fixas e a pedra que rola, com pausa, recomeço e dica em dois níveis
(RAP-01 a RAP-04). PixiJS só ao abrir o jogo (ADR-018); a régua prova as
cinco estrelas nas 15 fases e o check:e5 as recolhe na simulação real.
```
