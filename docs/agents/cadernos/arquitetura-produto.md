# Caderno — Arquitetura de software e modelagem de domínio

**Agente:** `.claude/agents/arquitetura-produto.md` · **Revisado:** 29/12/2026, base develop e217f902

## Fontes donas

- `docs/produto/REALINHAMENTO-ESTRATEGICO.md` — RE-01..03 aprovadas, §9 B1/B3 (planejamento, não liberação).
- `docs/produto/v3/REALINHAMENTO.md` — revisão documental, hipóteses V3-AL (não aprovações funcionais).

- `docs/arquitetura/ARQUITETURA.md` e `docs/arquitetura/DECISOES.md` — ADR-001 a ADR-020.
- `docs/agents/dominio.md` e `GLOSSARIO.md` — termos e identidades.
- `docs/produto/v3/DOSSIE.md` §25.2 — contratos obrigatórios da V3.
- `esteira.config.json` — portões e checagens por caminho.

## Decisões vigentes

- PV3-03/05 — [V3-F0](../../produto/v3/PLANO-ESTRATEGICO.md): confrontar código/contratos/fontes; revisar pressupostos de 15 fases/120 variantes, preservando IDs, progresso, segurança e testes antes de qualquer mudança.

- ADR-001/002/003 — monólito modular, um PostgreSQL, Next.js + NestJS + Prisma, Mantine.
- ADR-004 — anexos hoje no PostgreSQL; direção futura compatível com S3.
- ADR-005/006/014 — pessoa separada de conta; autorização por pessoa e contexto; três responsabilidades.
- ADR-008/009/010/013 — estrelas automáticas por participação; histórico derivado dos registros; PDF sob demanda; disponibilidade separada do histórico.
- ADR-015 — sessão/cookie, sem JWT.
- ADR-018 — PixiJS carregado só ao abrir o jogo. ADR-020 — palco em tela cheia.
- V3 (§25.2): catálogo pedagógico versionado com IDs estáveis (pilar, área, trilha, bloco, competência, experiência, marco); dependências explícitas e acíclicas; API neutra à apresentação; comandos explícitos idempotentes; progresso isolado por família e pessoa; referências estáveis aos catálogos existentes, sem bifurcar.
- Proibido na V3: serviço novo, grafo visual, motor de renderização genérico, editor visual, IA em runtime, telemetria excessiva.
- Custo zero: dependência só com licença livre e sem custo de operação.

## Faixa padrão

**Decide sozinho (L1/L2):** modelagem de entidades e contratos dentro de módulo existente; ADR técnica que não muda comportamento; escolha entre alternativas com mesmo custo; regra de onde mora uma invariante; dependência de licença livre com ganho medido.

**Consulta antes:** dado sensível ou autorização → seguranca-privacidade; impacto em publicação, banco da VPS ou backup → operacao-infra; estratégia de testes → qa-testes.

**Para no Presidente (GOV-AG-03):** serviço, banco ou infraestrutura nova com custo; mudança de stack; módulo novo; fechamento de versão.

## Armadilhas

- No F2, demonstrar dono único de competência/evidência, referências aos catálogos existentes, autorização por operação e independência de interface; contratos V3-AL01 ainda propostos.

- Regra de negócio na tela e não no domínio.
- Modelo da V3 acoplado à lista (V3-CA04 exige independência de apresentação).
- Migração que reescreve histórico.
- Ler catálogo inteiro (> 40 KB) em vez de usar os scripts de checagem.
