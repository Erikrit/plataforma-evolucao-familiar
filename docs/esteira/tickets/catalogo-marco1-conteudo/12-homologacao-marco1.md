# 12: Encerramento e homologação do Marco 1

**O que entregar:** QG-3 sobre o Marco 1 completo (18 jogos ativos, 270 fases e 60 atividades; o 2D ficou desativado no ticket 11), roteiro único de homologação no celular e atualização de STATUS, REGISTRO e M03 §15 (Marco 1 concluído). Preparar a nota de publicação para o responsável: merge para `master`, limpeza e recriação do banco da VPS de testes feitas por ele e carga oficial.

**Bloqueado por:** **não possui fila própria**; encerramento sob responsabilidade única de V2-EXPERIENCIA 07 após PALCO 07 e JOGOS-2D 07.

**Status:** **FECHAMENTO TRANSFERIDO** para [V2-EXPERIENCIA 07](../v2-experiencia/07-homologacao.md) por decisão do responsável em 2026-12-04. **Homologação humana M1-H1–H7 PASS em 2026-11-28**; QG-3 integral/fingerprint na versão atual da VPS pendente. **Não executar este ticket como nova demanda nem refazer os jogos 01–11/13/14.** O roteiro e a nota de publicação abaixo são evidências históricas, não comando para reset automático.

**Costura:** QG-3 e homologação humana

**Risco:** medio

## Critérios

- [ ] QG-3 PASS com fingerprint
- [ ] Carga oficial do zero: 18 jogos ativos, 270 fases e 60 atividades ativas
- [ ] E5-HOM — roteiro do Marco 1 homologado pelo responsável
- [ ] Nota de publicação entregue; nenhuma operação na VPS executada pelo agente

## Homologação (2026-11-28)

Automático: carga oficial do zero, duas vezes, em banco descartável local → 18 jogos ativos (23 cadastrados; 5 desativados: sequencia, pares-sombras, ache-intruso, palavra-figura, barquinho-rio), 270 fases nos ativos, 60 atividades ativas e 4 arquivadas. QG-3 integral: **BLOCKED**, sem fingerprint. Uma API local (node `apps/api/dist/main`, iniciada às 13:06, antes do build das 13:14) trava o `prisma generate` (EPERM na DLL do Prisma). O agente não pôde encerrá-la. Mesmo sem o EPERM, os smokes rodariam contra código antigo. Base: `b99de2a`.

Cada jogo já tem E5-HOM própria (tickets 01 a 09). Este roteiro confere o Marco 1 inteiro e as telas mexidas no ticket 13. Use um celular com tela de 320 a 400 px, uma família e uma criança fictícias.

### M1-H1 — Biblioteca com 18 jogos
- **Preparação:** criança fictícia de 7 anos (faixa Médios)
- **Passos:** 1. Abrir Jogos Digitais e percorrer o catálogo. 2. Usar os filtros.
- **Esperado:** aparecem exatamente estes 18: Memória de figuras, Caminhos e labirintos, Entrega no jardim, Histórias em cenas, Sudoku de figuras, Forme a palavra, Do menor ao maior, Robô com setas, Letra inicial, Adivinha pela pista, Caminho de cores, Conte e toque, Qual tem mais?, Separar o lixo, Animais por habitat, Encontre as diferenças, Ache o objeto escondido e Ligue os pontos; nenhum de Mãe e filhote, Metades, Barquinho no rio, Complete a sequência, Pares de sombras, Ache o intruso ou Palavra e figura. Os filtros funcionam e não ficam vazios sem motivo.
- **Status:** PASS
- **Retorno:** responsável pelo Produto / 2026-11-28 / aprovado na conversa de homologação (“homologação do ticket 12 aprovada”) / aparelho não informado

### M1-H2 — Trilha pela faixa e progresso
- **Passos:** 1. Abrir um jogo de cada motor: Conte e toque, Separar o lixo, Encontre as diferenças, Ligue os pontos, Caminho de cores, Memória de figuras, Do menor ao maior, Sudoku de figuras e Robô com setas (labirinto e escolha ficam no M1-H7). 2. Concluir a primeira fase da trilha. 3. Sair e voltar.
- **Esperado:** abre na trilha Médios; a fase concluída fica marcada; a fase seguinte libera; a dica aparece só quando pedida.
- **Status:** PASS
- **Retorno:** responsável pelo Produto / 2026-11-28 / aprovado na conversa de homologação (“homologação do ticket 12 aprovada”) / aparelho não informado

### M1-H3 — Faixas Pequenos e Grandes
- **Preparação:** mudar a idade da criança fictícia para 5 anos e, depois, para 11
- **Passos:** abrir Jogos Digitais e as sugestões de Atividades Reais em cada idade.
- **Esperado:** trilha e sugestões acompanham a faixa (Pequenos 5–6, Grandes 10–12); até 5 sugestões.
- **Status:** PASS
- **Retorno:** responsável pelo Produto / 2026-11-28 / aprovado na conversa de homologação (“homologação do ticket 12 aprovada”) / aparelho não informado

### M1-H4 — Atividades Reais (60) e ficha
- **Passos:** 1. Descobrir atividades pelo botão. 2. Abrir duas fichas de áreas diferentes, incluindo Números.
- **Esperado:** ficha com passos, variações fácil e difícil, versão sentado e segurança da faixa, legível em 320 px; o limite de dez por categoria continua valendo.
- **Status:** PASS
- **Retorno:** responsável pelo Produto / 2026-11-28 / aprovado na conversa de homologação (“homologação do ticket 12 aprovada”) / aparelho não informado

### M1-H5 — Acesso negado
- **Preparação:** segunda conta fictícia, de outra família
- **Passos:** colar na segunda conta o endereço de um jogo ou de uma atividade da primeira família.
- **Esperado:** acesso recusado, sem dados da outra família.
- **Status:** PASS
- **Retorno:** responsável pelo Produto / 2026-11-28 / aprovado na conversa de homologação (“homologação do ticket 12 aprovada”) / aparelho não informado

### M1-H6 — Falha de rede sem falso sucesso
- **Passos:** em uma fase quase completa, ligar o modo avião e concluir.
- **Esperado:** aviso de erro; a fase não aparece como concluída. Com a rede de volta, concluir de novo registra normalmente.
- **Status:** PASS
- **Retorno:** responsável pelo Produto / 2026-11-28 / aprovado na conversa de homologação (“homologação do ticket 12 aprovada”) / aparelho não informado

### M1-H7 — Regressão após o ticket 13
- **Passos:** jogar uma fase de Caminho de cores, Caminhos e labirintos e um jogo de escolha (Letra inicial); abrir Cuidados e o Histórico.
- **Esperado:** tudo igual ao homologado antes (toque, teclado, setas, símbolos nas cores); Cuidados e Histórico sem mudança.
- **Status:** PASS
- **Retorno:** responsável pelo Produto / 2026-11-28 / aprovado na conversa de homologação (“homologação do ticket 12 aprovada”) / aparelho não informado

**Retorno humano (2026-11-28):** roteiro M1-H1 a H7 aprovado pelo responsável. Encerramento do Marco 1 aguarda o ticket 14 e a homologação final (QG-3 integral com fingerprint, ainda não executado).

## Nota histórica de publicação (2026-11-28; não executar automaticamente nem reutilizar a contagem como fotografia da VPS atual)

1. Fazer o commit deste registro do ticket 12 na `develop` (o ticket 13 já está em `b99de2a`).
2. Merge `develop` → `master`.
3. Na VPS de testes: limpar e recriar o banco (decisão já registrada na spec), rodar `prisma migrate deploy` e `db:carga-oficial`.
4. Conferir: 18 jogos ativos, 270 fases, 60 atividades ativas.
5. Com o ticket 14 concluído, a carga desativa jogo removido do catálogo (ex.: Mãe e filhote, Metades). Na VPS, após a carga, confira que esses ids ficam `ativo: false` mesmo sem recriar o banco.
6. Rodar M1-H1 a M1-H7 na VPS e devolver o resultado de cada item.
