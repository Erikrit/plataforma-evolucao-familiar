# 03A — Jardim dos Cristais: palco, arraste e progresso

**Status:** READY — protótipo aprovado pelo responsável em 07/12/2026. **Base técnica:** `c466c71`. **Origem:** homologação reprovada em 07/12/2026.

[Protótipo jogável de referência](referencia-03a/Jardim-dos-Cristais-v2.html) · [Ticket 03](03-jardim-cristais.md)

## Entrega e aceite

- Replicar a composição homologada da Trilha com cenário até as bordas, Sair, placa superior e pausa junto ao HUD, dica no canto inferior direito e tabuleiro central. Integrar a arte própria do Jardim respeitando safe areas, retrato, paisagem e sobreposição do cronômetro.
- Exibir sempre na partida o contador **coletados / meta**, legível na placa superior e anunciado de forma acessível. Conferir 5×5 e 6×6, abertura, troca, cascata e conclusão.
- Implementar troca por arraste entre vizinhos ortogonais com Pointer Events. Distinguir toque de arraste, tratar soltura e cancelamento e evitar troca duplicada. Preservar seleção em dois toques e teclado. Conferir arraste válido, inválido, diagonal, interrupção e ausência de rolagem indevida no tabuleiro.
- Homologar toque e arraste separadamente em aparelho real via URL e PWA instalada. Registrar o resultado observado em cada modo. Cobrir progresso/persistência, dica, expiração e estrelas com a infraestrutura já existente.
- Usar o protótipo aprovado como referência da correção. Jardim fica inativo até o aceite e a ativação do lote. Desenhar e aprovar o protótipo de cada jogo 04–06 antes da sua implementação.
