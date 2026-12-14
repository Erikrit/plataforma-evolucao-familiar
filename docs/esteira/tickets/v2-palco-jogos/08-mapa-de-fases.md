# 08 — Mapa de fases dentro dos jogos e catálogo simplificado

**Status:** COMPLETED. Protótipo v3 aprovado pelo responsável em 07/12/2026.

**Base:** `610ef7a`

**QG-1:** PASS — `sha256:7196848a16381d1a16c5cf54f4340da7aba6e54aed2b7cfd371aa90818f7547e` (`qg1-2026-12-08T17-25-41-258Z.json`)

**QG-2:** PASS — entrega `sha256:91ac0dc47b8c26e2059579fea56f5ffa22612dcab273aa4b2fb2ba2d5d09500f` (fechada no 08B)

**Verificador:** PASS

**Homologação humana:** PASS após [08C](08c-mapa-camadas-e-paisagem.md) (2026-12-08, aparelho). Reprovação inicial (sobreposição / dois Sair / paisagem) corrigida e reaceita.

**mensagemCommit:** |
  feat(jogos): mapa de fases comum e catálogo sem destaque

  Catálogo só com nome e ícone; trilha interna compartilhada com seletor de
  nível preparado para o 08A; após concluir, Ver trilha e Próxima fase.

**Arquivos:**
- `apps/web/src/lib/mapa-fases.ts`
- `apps/web/scripts/mapa-fases.test.mjs`
- `apps/web/src/componentes/desenvolvimento/jogos/mapa-fases.tsx`
- `apps/web/src/componentes/desenvolvimento/jogos/mapa-fases.module.css`
- `apps/web/src/componentes/desenvolvimento/jogos/partida-jogo.tsx`
- `apps/web/src/componentes/desenvolvimento/jogos/comemoracao-jogo.tsx`
- `apps/web/src/app/f/[slug]/pessoas/[pessoaId]/desenvolvimento/biblioteca/jogos/page.tsx`
- tabuleiros HUD (rótulo Ver trilha)
- `apps/web/package.json`

**Ordem:** iniciar após PALCO 05/07 e a entrega técnica do V2-JOGOS-2D 07, em paralelo à prototipação das reposições e ao aceite humano do pacote 2D. Validar o mapa também nas reposições durante sua integração e consolidar o aceite em V2-EXPERIENCIA 07.

[Protótipo jogável aprovado da Trilha das Estrelas](referencia-08-mapa/Mapa-da-Trilha-das-Estrelas-v3.html)

## Referência de nível aprovada em 08/12/2026

[Protótipo visual aprovado — Trilha com seletor de nível](https://chatgpt.com/library?file_id=libfile_6c3ff7f325b881919c474aa8ef428ead&account_id=personal). A seleção fica somente no cabeçalho do mapa, em um botão com o nível atual que abre as quatro opções. As fases seguem o caminho ilustrado do mapa v3. O catálogo continua sem seletor. No palco, a entrada para essa área continua sendo **Ver trilha** ou o controle de mapa.

Neste ticket, entregar a navegação comum e a estrutura do mapa capaz de apresentar o nível e as fases recebidos. O [08A](08a-niveis-piloto.md) conecta o seletor à progressão real com a Cobrinha. O [08B](08b-niveis-catalogo.md) estende o mesmo fluxo ao catálogo. Validar a referência no celular antes de copiar integrações.

## Entrega

- Aplicar o perfil a todos os jogos digitais da entrega V2, inclusive aos títulos ativados no pacote 2D. Compartilhar a navegação do mapa e tematizar cada jogo. Preservar IDs, fases, estrelas, regras de desbloqueio e progresso persistido.
- Na tela Jogos Digitais, retirar a seção **Em destaque** inteira e a exposição de fases, números e progresso por fase. Cada jogo fica identificado pelo nome, com o ícone do catálogo como recurso visual. As fases e estrelas por fase ficam dentro do jogo.
- Ao abrir um jogo pelo catálogo, entrar diretamente na primeira fase pendente. Para um jogo todo concluído, abrir o mapa interno. Permitir acessar a trilha pelo próprio jogo.
- Mostrar a fase atual, as fases concluídas com a melhor avaliação disponível e as bloqueadas. Tocar em fase liberada ou já concluída abre a partida imediatamente. Um toque em fase bloqueada explica o bloqueio.
- Após concluir, mostrar **Ver trilha** e **Próxima fase** quando houver. Na última, mostrar **Ver trilha**. Para repetir, tocar na fase desejada pelo mapa.
- O HTML demonstra o fluxo com progresso de amostra. Na aplicação, usar o estado persistido e os tabuleiros reais de cada fase.

## Aceite

- Conferir os títulos ativos da V2 em retrato e paisagem. Validar catálogo com nome, sem destaques nem fase visível, filtros preservados e retorno à lista.
- Cobrir primeira entrada, retomada, mapa após concluir, acesso direto de um toque ou teclado, fase bloqueada, replay e última fase.
- Conferir alvos de toque, leitor de tela, foco, movimento reduzido, persistência e regressão de DIF/EST. Usar a Trilha como referência visual e testar também os motores DOM e os títulos 2D novos.
