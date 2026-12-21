# 14c — Memória: níveis próprios

**Status:** COMPLETED — 19/12/2026: técnico (QG-1 PASS, revisão, verificador PASS); base b2024f06993a9ee2f51b58ba004c1863fcba51b5.

**QG-2:** PENDENTE_ENTREGA

**Bloqueado por:** 14b, 14p

**Condição de liberação:** 14b concluído (régua de desafio por mecânica vigente). Fatiado do 14a sob a autorização do próprio ticket ("fatiar em subtickets 14b, 14c etc."), sem demanda concorrente.

**Risco:** medio (catálogo/carga de jogos; sem schema, autorização ou dados reais).

**Costura:** catálogo oficial → gerador/configuração por nível → régua estrita → motor real e teste de solução → carga.

Decisões vigentes: PIL-P03-09..11 (níveis independentes, desafio real por nível, sem migração de dados fictícios). Matriz e achados de origem: [14a-matriz-desafio.md](14a-matriz-desafio.md). Um ticket por sessão; PILOTO-01 e a esteira manual.

## Achado

`memoria`: Médio/Difícil/Expert repetem fases do Fácil deslocadas e saturam em 10 pares (Expert fases 5–15) — repetição 90, progressão de fase 23, de nível 16.

## Critérios de aceite

- [x] Memória: Médio, Difícil e Expert com configurações próprias nas 15 fases, sem repetir solução do Fácil nem de outra fase/nível (fim do deslocamento com teto); identidade do jogo preservada, sem pressão de tempo nova.
- [x] Fase 1 de cada nível com o piso do 14b para o motor memoria; crescimento perceptível nas primeiras fases e sem regressão da métrica principal até a 15.
- [x] Título(s) passam a ser fiscalizados de forma estrita (`regua-niveis-migrados.json`) com zero achados; teste de solução do motor em todas as variantes.
- [x] Caso negativo por motor: configuração que cresce só em contagem, variante equivalente ou início trivial reprova no teste.
- [x] QG-1, revisão e verificador; QG-2 só pelo gatilho; nenhum PASS geral até o 19.

## Complemento 14n (régua, base cc813d3)

O 14n acrescentou à régua o platô depois da F5: no máximo 4 fases seguidas sem avanço da métrica ou de secundária da mesma habilidade, 5 com a métrica no teto de referência do motor (GOV-JOG-19-04; calibração do Conselho 14n, provisória até revisão profissional). Achados novos deste ticket registrados por id em `apps/api/scripts/regua-niveis-migrados.json`: 2 (memoria). Corrigir junto com os demais, sem baixar critério: estagnação no teto se resolve com outra dimensão da mesma habilidade, não com contagem.

## Deliberação do Conselho — GOV-JOG-19-13 (19/12/2026, base 07fad90)

**QP4 favorável; decisão L2: opção 1, sombras.** Especialista em Jogos, parecer UX/pedagogia/Desenvolvimento Infantil e Auditor/Guardião convergiram. O limite de 10 pares (20 cartas) permanece. Não ampliar para 14–16 pares, nem alterar grade/conceito/tempo/estrelas. Não reativar o título arquivado `pares-sombras` ou criar modo/jogo novo. A proposta utiliza o contrato `faces`/`face: "sombra"` e o renderizador já existente; o objetivo segue recordar posições e encontrar duas cartas do mesmo objeto (ID comum).

- Medir `sombras` como número de pares válidos figura↔silhueta: exatamente uma face objeto e uma sombra, mesmo símbolo/identidade real, sem nome visível que revele a correspondência e sem silhuetas indistinguíveis entre objetos. Pares idênticos normais medem 0; flag isolado, pares de sombra dupla, símbolos divergentes, duplicados ou decorativos não contam e configuração inválida reprova. Verificar forma **renderizada** (CSS preto pode colapsar símbolos diferentes apenas pela cor); curadoria explícita e testes negativos de nomes/IDs distintos mas forma igual, inclusive símbolos equivalentes.
- Adicionar secundária `sombras` em `METRICAS.memoria` (progressão fase a fase) e `REGUA_DESAFIO.memoria` (cresce-cedo/platô). Manter principal `pares` na régua de fase, principal `semelhanca` (pares confundíveis/grupos) no desafio, pisos/marcos existentes, teto de referência 7 e integridade 14n por variante (métrica finita). Crescimento de sombras só vale se exige discriminação/recuperação de memória real; não compensar queda da semelhança ou reduzir critérios. Não contar mais viradas, mera troca de cor, nomes, velocidade ou quantidade de cartas como desafio suficiente.
- Demonstrar viabilidade da curva completa antes de congelar catálogo. Exemplo matemático Expert: começar em 7 pares/5 semelhança/0 sombras e chegar a 10/7/9 dá espaço a 14 avanços em dimensões, sem ultrapassar 10 pares; é testemunha de capacidade numérica, não matriz prescrita nem prova de catálogo. Calibrar a mistura de pares normais e sombras com o motor real, início acessível, crescimento até F5 e marcos 1/3/5/8/15; manter evolução material e evitar oscilações para maquiar platô. Não exigir que todos os pares virem sombras. Preservar Fácil e referências aceitas; correção pontual só com evidência, sem reescrever a baseline.
- Preservar identidade de solução: chave canônica de objetos (IDs e símbolos efetivos quando necessário), sem transformar as mesmas figuras em solução "nova" apenas alterando a face, ordem/embaralhamento ou renomeando IDs. 4 níveis × 15 fases × 2 variantes = 120 configurações jogáveis, todas com solução inequívoca, sem equivalência/falha nova. Corrigir repetições e os dois IDs de platô `memoria|dificil|f13|v0|desafio|plato` e `memoria|expert|f11|v0|desafio|plato`; retirar IDs somente após zero achado estrito e inclusão de memória nos fiscalizados. Preservar negativos, integridade, solução e demais portões.
- UX: manter orientação de jogo sob demanda; texto/feedback/dicas que hoje dizem "figura igual" precisam distinguir "encontre o par correspondente" (figura ou silhueta do mesmo objeto), sem entregar resposta automática. A sombra não mostra o nome do objeto; após virar, descrição acessível individual e equivalente, sem revelar posição/ID do par; não deixar todas as sombras com rótulo indistinguível. Verificar teclado/leitor de tela, toque, contraste/identificação de contornos, área útil/alvos ≥44 px ou alternativa tátil equivalente, 320/390 e paisagem baixa, rotação e movimento reduzido. Nenhum novo cronômetro punitivo/pressão; manter dicas em duas etapas.
- QG-1, críticos, revisão e verificador obrigatórios; QG-2 pelo gatilho. Amostras reais e negativas no 14j; revisão profissional pendente no 19, sem alegar adequação pedagógica definitiva. Se geração real provar inviabilidade apesar de dimensões legítimas, retornar ao Conselho com evidência e não aumentar limite/alterar mecânica por conveniência.

**Desbloqueio:** a decisão resolve o conflito relatado pelo operador local do 14c; continuar no mesmo ticket, sem nova demanda ou sabatina. A develop examinada ainda registra 14c PENDING; não atribuir execução concluída ou alterar checkpoint local. Aceite do 14 Quebra-cabeça permanece PENDING_HUMAN, sem interferência.

## Bloqueio — GOV-JOG-19-14 (19/12/2026)

Ao assumir o 14c (base bf701e1), a régua raiz avaliava os arquivados e o `pares-sombras` (rótulo "Sombra" igual em todas as cartas, silhuetas fora da curadoria) reprovaria as regras novas de sombra. O Presidente decidiu remover os 14 jogos arquivados (14p catálogo/carga/régua, 14q código órfão); o 14c retoma depois do 14p, sem depender do 14q.

Levantamento já feito, para a retomada (sem código versionado):
- Silhueta medida na forma renderizada: máscara alfa dos SVGs Twemoji 17.0.3 a 64 px, IoU crua e com recorte centrado, vale a maior; limiar proposto 0,70. Folha de silhuetas revisada à vista: ficam fora vaca (parece porco), cometa (parece folha) e lápis; pares só visuais (lua~banana, sol~girassol, chuva~nuvem, vela~fogo, pássaro~papagaio) entram como próximos.
- Proposta: tabela curada `apps/api/prisma/silhuetas-memoria.mjs` (41 figuras elegíveis com descrição acessível e próximas), métrica `sombras` com validação estrita, chave canônica pelos símbolos efetivos; curvas testemunha Médio 5/2/0→10/7/8, Difícil 6/4/0→10/7/9, Expert 7/5/0→10/7/9 (um avanço por fase no Expert), a confirmar com o motor real.

## Decisões de implementação

- [curva] Matriz [pares, semelhança, sombras] em `apps/api/scripts/gerar-memoria-niveis.mjs`: Médio 5/2/0 → 10/7/8, Difícil 6/4/0 → 10/7/9, Expert 7/5/0 → 10/7/9 (as testemunhas do Conselho, confirmadas pelo motor real e pela régua); a cada fase sobe pares, semelhança ou sombras, sem oscilar; no máximo 9 de 10 pares em sombra. Saída congelada em `catalogo-jogos-memoria-niveis-dados.mjs`, conferida em teste.
- [silhuetas] Curadoria em `apps/api/prisma/silhuetas-memoria.mjs` (43 figuras, limiar 0,70; vaca, cometa e lápis fora; pares só visuais marcados como manuais); conferência da forma renderizada por `npm run silhuetas:medir -w @pef/api`, que usa o `sharp` já instalado com o Next (atalho, fora dos testes; sem dependência nova). Cinco descrições reescritas para não usar palavra de outra figura (raio, folha, flor, vela, casco).
- [métrica] `sombras` conta pares com exatamente uma face objeto e uma sombra do mesmo símbolo efetivo, figura da curadoria, descrição curada como nome acessível, sem figura próxima no conjunto, sem citar o nome de outra figura e sem descrição repetida; sombra inválida reprova e não conta. Dois pares com o mesmo símbolo efetivo são ambíguos mesmo com nomes diferentes. Chave da solução = símbolos efetivos.
- [textos] Títulos das 15 fases deixam de contar pares (eram compartilhados entre níveis e mentiam nos níveis de cima) e os objetivos viram "Encontre todos os pares." (mantido "Algumas figuras se parecem." onde havia); `instrucoes` e `descricao` citam a sombra. Mensagens da mesa e dica de 1º nível só mudam quando há sombra; o Fácil fica com os textos aceitos. Carta de sombra sem texto visível; leitor de tela ouve a descrição.
- [fora do escopo] Tempo-base (20 s + 12 s por par do Fácil) e `versao` 2 mantidos, como nas migrações anteriores e pela decisão de não alterar tempo.

## Conclusão

- Fingerprint QG-1: `sha256:58cfb1da282ed712c2aaa53101e4c21d5827d76ab5edf44b3664858ec0946a67` (`docs/esteira/evidencias/PILOTO-01/qg1-2026-12-20T01-58-12-344Z.json`, refeito após regenerar a FILA); verificador PASS (delta da FILA conferido à parte).
- Régua: `memoria` estrita, 0 achados nos 4 níveis × 15 fases × 2 variantes; portão incremental PASS; `silhuetas:medir` PASS; dados congelados conferem com o gerador.
- Pendências: verificação de tela e acessibilidade das sombras (teclado, leitor de tela, toque, contraste, 320/390, paisagem baixa, movimento reduzido) no QG-2 de entrega e no `/homologar`; ratificação humana dos títulos/objetivos neutros (mudam também o texto do Fácil) e das instruções; calibração provisória até a revisão profissional (19).

**mensagemCommit:**

```
feat(jogos): Memória com níveis próprios e sombras como dimensão de desafio

Médio, Difícil e Expert ganham conjuntos próprios (até 10 pares) em que semelhança e pares figura↔sombra da curadoria
de silhuetas crescem fase a fase; o Fácil aceito fica intacto e a Memória passa à régua estrita.
```

## Deliberação posterior — GOV-JOG-21-01..04 (21/12)

Parecer consolidado em [14m](14m-desafio-fiscalizados.md). Decisões editoriais e técnicas L2 encaminhadas; evidências, ressalvas, reaceites materiais aplicáveis e calibração profissional preservados. Não reabrir este ticket técnico; correções focais no 14s conforme escopo e validação no 14j/19. Não confundir parecer com homologação.
