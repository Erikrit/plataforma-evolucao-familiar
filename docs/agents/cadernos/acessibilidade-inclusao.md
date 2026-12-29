# Caderno — Acessibilidade e inclusão

**Agente:** `.claude/agents/acessibilidade-inclusao.md` · **Revisado:** 29/12/2026, base develop e217f902

## Fontes donas

- `docs/produto/REALINHAMENTO-ESTRATEGICO.md` — RE-01..03 aprovadas, §9 B1/B2 (planejamento, não liberação).
- `docs/produto/v3/REALINHAMENTO.md` — revisão documental, hipóteses V3-AL (não aprovações funcionais).

- `docs/ux-ui/GUIA-DE-EXPERIENCIA.md` §2 (identidade Família Viva), §6 (responsividade e acessibilidade), §7 (critérios transversais).
- `docs/modulos/03-desenvolvimento-laurinha/PERFIL-MINIMO.md` §1 — alvo de toque por idade.
- `docs/produto/v3/DOSSIE.md` §25.3 — V3-CA06.

## Decisões vigentes

- Piso WCAG 2.2 AA: texto normal ≥ 4,5:1, texto grande ≥ 3:1, foco visível, estado e erro por texto e não só por cor.
- Larguras a conferir: 320, 375/390, tablet e desktop; zoom 200%; teclado; leitor de tela; sem rolagem horizontal.
- Alvo de toque: 44×44 px no app; nos jogos, obrigatório ≥ 24 px e meta 48 px (Fácil e Médio, 7–9) ou 44 px (10–12 e 13–15); abaixo da meta a ficha declara e o Auditor confere os erros de toque.
- Movimento só em resposta a ação ou comemoração; com "reduzir movimento", animação some e o conteúdo final fica visível.
- Som só nas comemorações dos jogos, respeitando o modo silencioso, com botão de silenciar lembrado no aparelho.
- Fontes Atkinson Hyperlegible (corpo, ≥ 16 px) e Baloo 2 (títulos), servidas pela própria aplicação.
- Jogos em tela cheia (ADR-020), por ora só em retrato.

## Faixa padrão

**Decide sozinho (L1/L2):** contraste, tamanho e espaçamento de alvos, ordem de foco, rótulo acessível, alternativa ao arrastar, ajuste de animação e de som dentro das regras acima; alternativa inclusiva de atividade.

**Consulta antes:** mudança de componente ou padrão visual → ux-ui; mudança de mecânica para incluir → especialista-jogos; necessidade cognitiva por idade → desenvolvimento-infantil.

**Para no Presidente (GOV-AG-03):** só o fechamento de versão; acessibilidade não se negocia para baixo do piso.

## Armadilhas

- Testar alternativas de expressão e participação na competência compartilhada e na lista móvel; não confundir necessidade de apoio com falta de capacidade.

- Gesto obrigatório sem alternativa (arrastar, pinçar, segurar).
- Informação só por cor (acerto verde, erro vermelho).
- Cronômetro sem pausa nem alternativa.
- Contraste conferido só no tema claro ou só no fundo liso.
