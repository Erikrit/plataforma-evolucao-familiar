# Ficha — Trilha das Estrelas (Fácil)

**NEEDS_DECISION**, sem protótipo. [Ticket 14v](../14v-piloto-trilha.md). Especialista em Jogos, 23/12/2026. Medido em F1, F6, F8, F11 e F15 (`3931a61`). Valor proposto é hipótese a provar no protótipo.

**Habilidade:** planejar ordem e caminho antes de andar. O adulto pode ler a instrução, não decidir a jogada.

## 1. Decisão da criança

- **Hoje:** por onde contornar a pedra. Ordem ruim custa só alguns segundos.
- **Proposta:** qual estrela pegar primeiro e por onde ir. A partir da F6 há duas passagens: cada estrela recolhida abre uma e fecha a outra.
- **Se errar:** a passagem útil fecha à vista e a raposa dá a volta. Não perde estrelas, e sempre existe um caminho.

## 2. Desafio, espera e dedo

| | O que é | Medida e limite proposto |
|---|---|---|
| Desafio | escolher ordem e caminho | Script: quem só toca em estrelas vence ≤ 5%; da F6 em diante, 30% a 80% das 120 ordens obrigam uma volta maior (≥ 0,5 altura do campo) |
| Espera | ficar parado até poder seguir | Script: 0 s obrigatório; hoje a pedra que rola atrasa até 3,5 s |
| Dedo | acertar um ponto pequeno | Script, a 320 px: área de toque do desvio ≥ 48 px (F1–F5) ou ≥ 44 px (F6–F15); vão ≥ 48 px, hoje 36 px na F11. Auditor anota toques perdidos |

## 3. Limites por bloco (atual → proposto)

| | F1–F5 (7–9 anos) | F6–F10 (10–12) | F11–F15 (13–15) |
|---|---|---|---|
| Passos à frente | não medido → ≤ 2 | não medido → ≤ 3 | não medido → ≤ 4 |
| Regras juntas | 1 → 1 | 1 → 2 | 2 → até 3 |
| Desvios obrigatórios | F1 0 → 0; F2 0 → 1; F3–F5 1 → 1 | 1 → 1 a 2 | 1 → 2 a 3 |
| Pares de passagens | 0 → 0 | 0 → 1 | 0 → 1 a 2 |
| Pedra que rola | 0 → 0 | 0 → 0 | 1 → 0 |
| Vence só com estrelas, sem pressa | F1 100% → ≤ 5% desde F2 | F6 0%, F8 12–15% → ≤ 5% | F11 0–1%, F15 1–13% → ≤ 5% |
| Idem, trocando a cada 0,5 s | F1 100% → ≤ 5% desde F2 | F6 0%, F8 24–35% → ≤ 5% | F11 0–19%, F15 11–28% → ≤ 5% |
| Instrução | 3 frases → 1 curta, com figura | 3 → até 2 | 3 → parágrafo curto |
| Duração (não medida) | → ≤ 5 min | → ≤ 8 min | → ≤ 10 min |

**Exceção:** F1 aberta, para aprender o controle. **Bloco não atendido:** nenhum. O Bloco 3 é o mais arriscado: se a F15 reprovar no protótipo, passa a não atendido.

## 4. Atalho de tocar direto nas estrelas

Hoje há roteiro só com estrelas em F1, F6, F8, F15 e numa variante da F11. **Regra:** da F2 em diante, ao menos uma estrela fica num recanto que obriga a tocar no chão. **Teste:** os dois tocadores do quadro vencem ≤ 5%; da F3 em diante, a busca que troca de estrela no meio do trajeto não acha roteiro. Se achar, o mapa é refeito.

## 5. Mecânica

- **A. Passagem por tempo:** segue a direção de 20/12 (GOV-JOG-20-01), mas tende a virar espera.
- **B. Passagem por estrela (recomendada):** a criança causa a mudança, vê o efeito e não espera. Muda o motor: consultar Arquitetura e UX/Inclusão antes do protótipo.

## 6. Tema e linguagem no Bloco 3

Mesma raposa e trilha, frases diretas, sem diminutivo nem elogio infantil: "Planeje a ordem. Cada estrela abre uma passagem e fecha a outra." Aberta e fechada se distinguem pela forma, não só pela cor.

## 7. O Presidente reprova se…

1. Da F2 em diante, dá para ganhar tocando só nas estrelas.
2. A raposa precisa ficar parada esperando para seguir.
3. Na F8 ou na F15, trocar a ordem das estrelas não muda nada que se veja.
4. A passagem muda e não dá para entender por quê.
5. Tocar bem perto do lugar certo faz a raposa bater na pedra várias vezes.
6. A F15 parece a F8 com mais pedras.

**Sinais.** Fácil demais: toca sem olhar e acerta. Adequado: olha antes e muda a ordem depois de errar. Difícil demais: repete a mesma batida ou toca ao acaso.
