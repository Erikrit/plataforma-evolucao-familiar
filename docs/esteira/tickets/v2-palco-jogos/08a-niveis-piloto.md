# 08A — Progressão por nível e piloto na Cobrinha

**Demanda:** V2-PALCO · **Status:** READY · **Depende de:** 08 + 08C (homologados) · **Risco:** alto (persistência).

[Protótipo visual aprovado — Trilha com seletor de nível](https://chatgpt.com/library?file_id=libfile_6c3ff7f325b881919c474aa8ef428ead&account_id=personal).

- Reutilizar o mapa, o HUD e a navegação do 08. No cabeçalho do mapa, mostrar apenas o nível atual. O botão abre Fácil, Médio, Difícil e Expert. Ao selecionar um nível liberado, mostrar sua trilha com fases e melhores estrelas. Consultar ou fechar o mapa preserva a tentativa.
- REJ-01 B: cada nova entrada em uma fase sorteia uma variante validada para aquele jogo, fase e nível. Se houver mais de uma variante distinta, evitar repetir a imediatamente anterior. A composição permanece estável durante a tentativa. Selecionar uma fase no mapa abre uma nova tentativa.
- REJ-02 A: iniciar em Fácil. Completar as 15 fases de um nível libera o próximo, sem exigência de estrelas. Na última conclusão, oferecer **Jogar no Médio**, **Jogar no Difícil** ou **Jogar no Expert**, conforme o caso, junto de **Ver trilha**. Permitir retornar a níveis liberados.
- REJ-03 A: persistir progresso e melhor avaliação por pessoa, jogo, fase e nível. Preservar o progresso existente como Fácil, sem duplicar registros. Jogos digitais não têm pontos resgatáveis. Adotar DIF e EST vigentes.
- Validar o fluxo compartilhado em três fases piloto no Fácil e Médio da Cobrinha, com variantes solucionáveis e com dificuldade comparável dentro do nível. A trilha abreviada é só para teste. Reutilizar as 15 fases oficiais no produto.

## Aceite

Conferir retomada, reentrada, consulta sem perder a tentativa, bloqueios, desbloqueio, melhor avaliação, proteção por pessoa/família, conclusão repetida ou concorrente e preservação do histórico após carga repetida. Validar o piloto no celular antes de expandir.

## Execução no Claude Code

Executar /implementar após 08. Usar o contrato comum e o motor já existente.
