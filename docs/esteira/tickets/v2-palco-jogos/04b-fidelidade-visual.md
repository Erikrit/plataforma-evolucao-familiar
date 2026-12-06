# 04B — Fidelidade visual da Trilha das Estrelas

**Demanda:** V2-PALCO · **Status:** COMPLETED (aceite humano informado em 06/12/2026) (base 7b6c88d; QG-1 PASS sha256:bda7e45c…4b58; verificador PASS; qg2 PENDENTE_ENTREGA) · **Depende de:** entrega técnica 04 em 0d13fba · **Risco:** alto.

## Revisão de Produto L3 aprovada em 06/12/2026

04B aprovado pelo responsável no celular em 06/12/2026. Próximo trabalho: V2-PALCO 05 por lotes com DIF-01 a 10.

**DEC-01 a 04 e VIS-01.** Cartoon 2.5D com ilustrações originais geradas por IA, camadas e animação híbrida. Priorizar sprites prontos ou modelos animados pré-renderizados, depois arte por partes e movimento procedural complementar. PAL-09 admite recursos gratuitos compatíveis com uso familiar não comercial, incluindo CC0, BY, SA, NC e licenças próprias. Conferir por arquivo modificação, distribuição no Git e no cliente, atribuição e compartilhamento pela mesma licença. Registrar origem, termos, data e alterações em CREDITOS.md. Excluir origem incerta ou uso incompatível. Reavaliar antes de comercializar. Custo adicional zero.

**DEC-05, 06 e VIS-02, 03.** Catálogo com ícone, nome e apenas status de conclusão. Remover contagem de fases e percentual também de Continuar. Retomar diretamente a primeira pendência. Jornada e seleção dentro do jogo, preservando bloqueios e liberação vigente. Um cenário por jogo nas 15 fases. Na Trilha, Bosque do Crepúsculo. Vale da Lua e Reino dos Cristais reservados para expansão. Ver E5-F04 e DIF-01 a 10 para tempo e bônus. Sair, progresso local, pausa e Dica visíveis. Pausa reúne continuar, reiniciar, ajuda, seleção quando liberada e sair. Instrução inicial dispensada no primeiro gesto. Preservar relatórios familiares, filtros, API e idempotência.

**DEC-07.** PAL-10 e ADR-020 item 6 passam a tetos experimentais de 2,5 MB na abertura fria, 800 kB de cenário, 600 kB de personagem e 64 MB de texturas. Medir recursos transferidos e memória decodificada separadamente. Manter +2 kB gzip nas telas comuns, controle frio/quente em até 3 s/1 s no aparelho, média ≥55 fps, p95 ≤25 ms e demais critérios vigentes. Ajustar verificadores na implementação com testes de limite. Carregar por jogo e mundo.

**DEC-08 a 11.** Escolher renderizador pela mecânica, PixiJS na Trilha, DOM/CSS/SVG nos tabuleiros. Acervo interno por origem, licença e título, sob demanda. Conceito → aceite visual → protótipo interativo → aceite de jogabilidade → implementação → homologação móvel. Referência de fidelidade da Trilha aprovada no laboratório V2. Cada título terá aprovação própria.

## Entrega e validação

1. Abrir [HTML aprovado](referencia-04b/Trilha-v2.html) localmente. SHA-256 ae852530a15511633c8b005d77a794e18c0d46feefef9ce6eeb73db5943f128b. Usar os dois WebPs irmãos diretamente na cena. PNGs são matrizes. Manter o HTML isolado da aplicação. O laboratório de uma fase orienta aparência e ritmo. Usar simulação, colisões, obstáculos, 15 configurações e salvamento de produção.
2. Reproduzir a clareira contínua com lua e copa acima, terreno central e cogumelos abaixo. Eliminar painel lilás, barras e título truncado. Compor paisagem sem esticar a arte, validar recorte com Produto. HUD de madeira e folha com alvos ≥44 px, safe areas e foco. Preservar teclado, leitor de tela e movimento reduzido.
3. Atlas 3×2, repouso 0 e corrida 1–5 por distância, espelhamento, desaceleração e sombra. Comparar arranque, inversão, diagonal, chegada e coleta em vídeo. Alinhar pivô, área de colisão e patas. Manter coordenadas do motor. Validar fase inicial antes de expandir. Aplicar o Bosque às 15 fases conforme DEC-05 revisada. Só a clareira e a raposa base têm referência anexada.
4. Comparar capturas pareadas e gravações com o HTML nas seis dimensões PAL-ACE-01. Rodar regressão das 15 fases, dica, pausa, reinício, saída, retomada, falha e repetição de salvamento, saldo e histórico. Executar check:e5, smoke:e5, check:peso-2d, e2e:partida-2d e gates da esteira. Medir fase 13 com ?medir em Android/PWA, iPhone quando disponível. Registrar tempos, quadros e memória.
5. Exigir PAL-IM-ACE-01 a 09 e aceite explícito no aparelho para fidelidade, controles integrados e conforto. Reprovação mantém propagação bloqueada. Abrir 05 somente após registro humano. Preservar ativação posterior do catálogo.

## Evidência de homologação em celular — 06/12/2026

O responsável aprovou a qualidade gráfica e o desempenho observados em um **Samsung Galaxy S26**, pelo navegador, com acesso direto pela URL. O teste foi executado sem instalação da PWA.

**Trilha das Estrelas, fase 13 — Desafio da pedra móvel.** A captura do painel de medição cobre **17 s** de partida em retrato e foi feita antes da conclusão, com **4 de 5 estrelas coletadas**. [Captura enviada pelo responsável](evidencias/04b-s26-fase-13.jpeg).

| Métrica | Resultado observado |
|---|---:|
| FPS médio | 59,6 fps |
| p95 do tempo de quadro | 16,8 ms |
| Maior tempo de quadro | 66,8 ms |
| Quadros acima de 100 ms | 0 |
| Escala de resolução | 2 |
| Memória de texturas | 12,4 MB |

Na amostra, a média atende ao mínimo de 55 fps, o p95 fica abaixo de 25 ms e as texturas ficam abaixo do teto de 64 MB da DEC-07. A média ficou 0,4 fps abaixo da meta de 60 fps. O registro de zero quadros acima de 100 ms cobre somente os 17 s observados. Para evidência integral do PAL-10 e PAL-ACE, seguem sem medição documentada a janela de 60 s em Android simples, a execução em PWA instalada e o tempo até habilitar o controle em cache frio e quente no aparelho. O aceite humano já registrado para o 04B permanece válido no contexto observado.
