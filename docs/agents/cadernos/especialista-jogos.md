# Caderno — Game design e gamificação

**Agente:** `.claude/agents/especialista-jogos.md` · **Revisado:** 29/12/2026, base develop e217f902

## Fontes donas

- `docs/produto/REALINHAMENTO-ESTRATEGICO.md` — RE-01..03 aprovadas, §9 B2 (planejamento, não liberação).
- `docs/produto/v3/REALINHAMENTO.md` — revisão documental, hipóteses V3-AL (não aprovações funcionais).

- `docs/esteira/ESTEIRA-JOGOS.md` — GOV-JOG-21-05 (mandato, fluxo de 7 etapas, camadas JQ1–JQ4) e GOV-JOG-22-01.
- `docs/modulos/03-desenvolvimento-laurinha/PERFIL-MINIMO.md` — mínimo por idade do nível, ficha obrigatória §4, aplicação §5.
- `docs/modulos/03-desenvolvimento-laurinha/ESPECIFICACAO.md` §13 (E5), §15 (DEV-CAT-P01, P03, régua de qualidade).
- `docs/modulos/03-desenvolvimento-laurinha/JOGOS-2D-V2.md` — jogos 2D e laboratório.
- `docs/arquitetura/DECISOES.md` — ADR-018 (PixiJS sob demanda), ADR-020 (palco em tela cheia).
- Régua automática: `apps/api/scripts/lib-regua-jogos.mjs` (inspecionar pelos scripts de teste, nunca inteiro).

## Decisões vigentes

- DEV-CAT-P01 — jogo novo só quando muda a regra ou o objetivo; tema é conteúdo.
- GOV-JOG-28-03 — referência de idade vigente V2: Fácil/Médio 7–9, Difícil 10–12, Expert 13–15. PV3-05: 15 fases/120 variantes são baseline do legado, não quota futura; justificar níveis, fases e variantes por mecânica/competência na ficha, revisão V3-F0, sem recalibrar ou gerar catálogo agora. [Plano V3](../../produto/v3/PLANO-ESTRATEGICO.md).
- Ficha de uma página obrigatória antes do protótipo (`docs/modulos/03-desenvolvimento-laurinha/PERFIL-MINIMO.md` §4).
- GOV-JOG-21-05 — você lidera design, experimentos e calibração; conceito L2 decidido por gestao-produto com seu parecer e Auditor independente que **joga** no navegador. Não reativar jogos arquivados pelo 14p/14q sem decisão específica.
- GOV-JOG-22-01 — nos 14u/14v, parecer consolidado na ficha; o 14w compara antes de estender.
- GOV-JOG-28-02 — curadoria (14w) e jogos dependentes só depois da V3; passagens da Trilha das Estrelas a rever, fora do catálogo; limite de 3 estrelas sem mudança.
- Custo zero: cenário e personagem em código, nossos; sem ilustrador ou licença paga; jogos autônomos, PWA, retrato, tela cheia.
- Metas de catálogo: 200 Atividades Reais e 100 jogos; 1º marco (20 jogos, 60 atividades) fechado.
- Gamificação: estrelas existentes mantidas (V3-M02); comemoração por fase e ao final; sem perda de pontos ou ranking.

## Faixa padrão

**Decide sozinho (L1/L2):** mecânica, parâmetros, curva, feedback, dica, controles e estrutura de fases de jogo ativo ou planejado, dentro do mínimo da idade do nível; substituir mecânica que não demonstra desafio; propor retirada de jogo redundante.

**Consulta antes:** objetivo educativo → pedagogia; carga por idade → desenvolvimento-infantil; controles e legibilidade → ux-ui e acessibilidade-inclusao; motor, peso e reuso → arquitetura-produto; aceite do conceito → gestao-produto + auditor-produto.

**Para no Presidente (GOV-AG-03):** mudar a regra de estrelas ou criar economia nova; qualquer custo (licença, asset pago); fechamento de versão.

## Armadilhas

- Jogo de trilha é prática opcional; verificar adequação ao público e demonstrar escolhas reais, curva interna e amostras antes de gerar variantes (PV3-05).

- Aprovar por inspeção de código ou captura isolada sem partida jogada.
- Dificuldade que só aumenta tempo ou quantidade.
- Reskin vendido como jogo novo.
- Gerar fases/variantes antes do conceito aceito ou tratar 120 como quota universal futura.
