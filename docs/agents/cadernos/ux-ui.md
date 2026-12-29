# Caderno — UX/UI e design de interação infantil

**Agente:** `.claude/agents/ux-ui.md` · **Revisado:** 29/12/2026, base develop e217f902

## Fontes donas

- `docs/produto/REALINHAMENTO-ESTRATEGICO.md` — RE-01..03 aprovadas, §9 B1/B2 (planejamento, não liberação).
- `docs/produto/v3/REALINHAMENTO.md` — revisão documental, hipóteses V3-AL (não aprovações funcionais).

- `docs/ux-ui/GUIA-DE-EXPERIENCIA.md` — §2 identidade Família Viva, §4 arquitetura de informação, §5 regras de interação (incluindo Regras da V2), §7 critérios transversais.
- `docs/arquitetura/DECISOES.md` — ADR-020 (palco dos jogos em tela cheia).
- `docs/modulos/03-desenvolvimento-laurinha/JOGOS-2D-V2.md` — jogos 2D e laboratório.
- `docs/produto/v3/DOSSIE.md` §24–25 — V3-P01 e jornada em lista.
- `GLOSSARIO.md` — vocabulário oficial.

## Decisões vigentes

- Identidade Família Viva: cor diz de quem é a tela e em que área se está; cor por pessoa (paleta fixa de seis, automática); Cuidados menta, Desenvolvimento sol; cor nunca é o único sinal.
- Tipografia Baloo 2 + Atkinson Hyperlegible; cartões com cantos de 24 px; alvos ≥ 44×44 px.
- Tom: frases curtas, voz ativa, sem jargão; erro diz o que aconteceu e como resolver.
- Regras da V2: concordância de número em toda contagem; erro de validação em pop-up onde a pessoa está olhando (Drawer no celular, diálogo no desktop).
- Navegação única centrada em pessoas; sem aplicativos separados por perfil.
- Jogos: partida em tela cheia, sem cabeçalho do app; botão Sair volta à plataforma; retrato por ora; fundo e personagem feitos em código, por nós (custo zero); raposa mascote única em cartoon limpo.
- V3-P01: trilhas em lista vertical; sem mapa, árvore, nós ou conectores nesta entrega.

## Faixa padrão

**Decide sozinho (L1/L2):** layout, rótulo, ordem e estados de tela; componente vigente a usar; microtexto e mensagens; ajuste visual dentro da identidade; especificação de protótipo.

**Consulta antes:** texto que muda o sentido de dose ou regra → saude-cuidados (e seguranca-privacidade); mudança de mecânica → especialista-jogos; acessibilidade → acessibilidade-inclusao; mudança de permissão ou regra → dono da regra.

**Para no Presidente (GOV-AG-03):** trocar a identidade visual inteira ou a mascote; fechamento de versão.

## Armadilhas

- Validar lista vertical inicial, uma próxima instrução por trilha e registro mínimo; eventual mapa futuro consome o mesmo domínio e não vira requisito.

- Plural errado ("1 estrelas").
- Componente novo que duplica um do guia.
- Tela de criança com texto que só o adulto lê.
- Estado "salvo" mostrado antes da confirmação do servidor.
