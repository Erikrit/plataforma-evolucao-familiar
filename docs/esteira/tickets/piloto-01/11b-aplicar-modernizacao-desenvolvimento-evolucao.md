# 11b — Aplicar modernização visual: Desenvolvimento e Evolução

**Status:** COMPLETED — 17/12/2026, base 4e1f57fad6ee241b1a5a3e7b64763bb36c4b3ba4; QG-1 PASS; verificador PASS.

**QG-2:** PENDENTE_ENTREGA

**Bloqueado por:** 11a

**Condição de liberação:** 11a concluído (usa a base visual do 10).

**Referência:** [modernização visual](../pos-v2/modernizacao-visual.md), PIL-P02-01, PIL-P02-03 e PIL-P02-04.

**O que entregar:** aplicar a base visual conforme necessidade às telas de Desenvolvimento (área da criança, atividades, biblioteca, recompensas e catálogo) e ao acompanhamento/Evolução já existentes. Manter o caráter lúdico em Desenvolvimento, a clareza dos registros/rótulos e a experiência centrada na pessoa. Não alterar estrelas, progresso, filtros, conteúdo das atividades, mecânica, fases, instruções, controles de jogos ou sua identidade de palco. Esses pontos permanecem nos tickets proprietários.

**Costura:** rotas dos módulos afetados e seus componentes visuais, `verificar-tela` com dados fictícios e smokes de desenvolvimento/evolução/autorização aplicáveis. Conferir compatibilidade com alterações dos demais tickets do piloto.

**Risco:** médio.

## Critérios

- [x] PIL-P02-01/03 — componentes reutilizados, correspondência ao exemplo de Desenvolvimento aceito e estados da Evolução preservados, sem alterar conteúdo, registro ou regras.
- [x] PIL-P02-03 — catálogos, navegação, filtros, saldo, progresso, histórico e permissões não regridem; palco de jogos não é alterado.
- [x] PIL-P02-04 — capturas 320/390/768/1280 px, contraste, alvos, foco, teclado, movimento reduzido, ampliação de texto e estados de carregamento, vazio e erro.
- [x] PIL-P02-04 — licença e desempenho documentados conforme a base; sem regressão injustificada.

## Decisões de implementação

- [título] "<Tela> de <nome>" nas telas da pessoa (Biblioteca, Recompensas, Cadastros, Histórico, Resumo), como "Biblioteca do Theo" no protótipo 09 v1, com "de" para não inferir gênero (decisão humana do 11a, MOD-02); sem nome, só a tela.
- [conquista] MOD-03: fora do 11b. A única experiência recente da API é a do Início (família, até 2 itens, `montarDestaquesInicio`); não há dado por pessoa na Biblioteca, e derivá-lo seria regra nova.
- [sugestões] Continuam sob demanda; "Sugerir brincadeiras" vira o botão tracejado do protótipo, com o mesmo rótulo (citado no vazio e no check-e4). Sem seção "Brincadeiras em casa": seria texto novo.
- [jogos] Catálogo de Jogos sem mudança além do título: já usa blocos coloridos com base sólida (PALCO 08D), e palco e identidade ficam com os tickets proprietários.

## Evidências

- Biblioteca: título "Biblioteca de <nome>", saldo de estrelas inalterado; cartões de atividade com seta de "abre"; "Sugerir brincadeiras" no `BotaoSobDemanda` tracejado de 56 px (cor do Desenvolvimento), extraído da observação do dia de Cuidados (mesmo visual lá); miniaturas das sugestões em 56 px (MOD-05). Mesmos dados, filtros, URLs, permissões, ficha e registro.
- Recompensas, Cadastros, Histórico e Resumo: título "<Tela> de <nome>" via `tituloDaPessoa` (`lib/rotulos-experiencia.ts`, teste `titulo-pessoa.test.mjs` 2/2). Demais elementos já estavam na base Família Viva (tickets 10/11).
- `npm test -w @pef/web` 190/190; QG-1 PASS (lint, typecheck, testes afetados, isolamento, check-e4).
- verificar-tela (base do ticket): 45 páginas em 320/390/1280. Rotas de Desenvolvimento, Evolução, Cuidados e Início com axe 0, alvos 0 e console 0. Só o 401 pré-existente das rotas públicas e o link "Ver licença" (aviso, crédito em texto) em Jogos.
- Verificação extra local (Responsável fictício, movimento reduzido), 320/768/1280 em 9 estados cada: Jogos, Recompensas, Cadastros, Histórico, Resumo, Biblioteca, sugestões abertas pelo teclado (foco em "Sugerir brincadeiras", Enter), ficha da sugestão e Executadas. Axe 0, sem rolagem horizontal, console 0; só "Ver licença".
- Desempenho (build de produção, base × atual, primeiro carregamento): Biblioteca 11,1 → 11,3 kB / 194 kB igual; Cadastros 6,55 → 6,58 kB; Histórico 6,69 → 6,71 kB; Resumo 151 → 152 kB; Cuidados 9,3 → 9,24 kB / 178 kB; compartilhado 104 kB igual. Sem dependência nem recurso externo novos (licença: nada a registrar).
- Revisão: Padrões 0 violações (import de Recompensas reagrupado); Especificação sem ausência. Verificador PASS.
- Para o humano (julgamentos, sem bloquear): o botão de sugestões fica mais alto (56 px) e tracejado, e a "área da criança" e o catálogo de Jogos só mudam no título. No Histórico a 320 px, "Brincadeiras" no seletor de tipo fica cortado (rolagem do controle); isso já existia e fica para o 11c.
- Não verificado (11c/19): leitor de tela, texto a 200%, aparelho, tempos de carregamento e CLS; smokes de desenvolvimento e de autorização no QG-2 da entrega.

## mensagemCommit

```
feat(desenvolvimento): Biblioteca e Evolução no visual do protótipo aceito

Títulos "<Tela> de <nome>" nas telas da pessoa, sugestões sob demanda no botão
tracejado compartilhado com Cuidados, miniaturas maiores nas sugestões e seta nos
cartões de atividade. Mesmos dados, filtros, estrelas, permissões e jogos.
```
