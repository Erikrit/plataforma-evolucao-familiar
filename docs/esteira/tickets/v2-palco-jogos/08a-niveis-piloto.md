# 08A — Progressão por nível e piloto na Cobrinha

**Demanda:** V2-PALCO · **Status:** COMPLETED · **Depende de:** 08 + 08C (homologados) · **Risco:** alto (persistência).

**Base:** 39b7065 · **Costura:** `mapa-fases` (ações/desbloqueio) + `regras-niveis` (API) + motor Cobrinha + partida/mapa.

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

**QG-1:** PASS — `sha256:6ef1f699ad72fdd172bdbe1966b39dabcdd91d4cf5653bbc2241fe59acc71011` ([evidência](../../evidencias/V2-PALCO/qg1-2026-12-08T19-33-51-069Z.json))

**QG-2:** PASS — entrega `sha256:91ac0dc47b8c26e2059579fea56f5ffa22612dcab273aa4b2fb2ba2d5d09500f` (fechada no 08B; ticket tinha QG-2 de schema em `qg2-2026-12-08T19-53-48-820Z.json`).

**Verificador:** PASS — REJ-01/02/03, piloto Cobrinha, mapa/HUD; fingerprint conferido.

**Homologação:** PASS — responsável aprovou o piloto no celular em 2026-12-08 (confirmação nesta conversa).

**Fingerprint:** `sha256:6ef1f699ad72fdd172bdbe1966b39dabcdd91d4cf5653bbc2241fe59acc71011`

**mensagemCommit:** |
  feat(jogos): progressão por nível com piloto na Cobrinha

  Persiste progresso por nível (legado como Fácil), sorteia variantes
  sem repetir a anterior e libera o próximo nível ao completar a trilha.

## Supersessão parcial de REJ-02 A — 18/12/2026

Registro acima é histórico e seu aceite não é reaberto. PIL-P03-09 substitui exclusivamente a exigência de completar 15 fases para acessar outro nível: todos os níveis ficam disponíveis desde o início, mantendo sequência interna, progresso independente, variante, replay e demais proteções. Implementação no [14a](../piloto-01/14a-recalibracao-jogos.md).
