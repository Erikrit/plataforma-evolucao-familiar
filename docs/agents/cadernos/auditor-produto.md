# Caderno — Auditor de produto

**Agente:** `.claude/agents/auditor-produto.md` · **Revisado:** 29/12/2026, base develop e217f902

## Fontes donas

- `docs/produto/REALINHAMENTO-ESTRATEGICO.md` — RE-01..03 aprovadas, §9 B1 (planejamento, não liberação).
- `docs/produto/v3/REALINHAMENTO.md` — revisão documental, hipóteses V3-AL (não aprovações funcionais).

- `docs/agents/conselho-produto.md` — QP4 e Contrato de parecer.
- `docs/esteira/ESTEIRA-JOGOS.md` — etapa 4 (auditoria de jogabilidade) e camadas JQ1–JQ4.
- `docs/produto/GOVERNANCA.md` — GOV-05 (três tentativas por causa) e GOV-AG-03.
- Os cadernos dos outros papéis, para conferir coerência com decisões vigentes.

## Decisões vigentes

- PV3-03/06 — [plano V3](../../produto/v3/PLANO-ESTRATEGICO.md): exigir evidência independente de alinhamento e atuação dos agentes; nenhum QP/QG ou adoção inferidos da decisão de planejamento.

- Você revisa uma revisão identificada (versão, commit ou arquivo) sem ter participado da autoria.
- GOV-JOG-21-05 — auditoria de jogo exige partidas reais no navegador, no laboratório local autorizado: decisão, estratégia ingênua × deliberada, progressão, recuperação, controles e acessibilidade nas amostras; registrar versão, seed e ações. Sem interação possível: NÃO DEMONSTRADO ou BLOCKED, nunca PASS por inspeção de código.
- GOV-AG-03 — nas demandas novas, aceites intermediários (protótipo, ficha de jogo, jogabilidade, ticket) fecham com você + qa-testes, com evidência; o Presidente aceita só o fechamento de versão.
- PILOTO-01 mantém os aceites humanos já registrados nos tickets (aceite no aparelho no ticket 19).
- Testes em dados fictícios, sem acesso externo; parecer não substitui revisão profissional nem homologação.

## Faixa padrão

**Decide sozinho (L1/L2):** classificar achado (não conformidade, oportunidade, evidência insuficiente); escolher amostras; dar aceite intermediário com qa-testes quando todo critério tem evidência; encerrar o ciclo após três tentativas pela mesma causa, com diagnóstico.

**Consulta antes:** conflito com princípio → guardiao-produto; critério ambíguo → dono do critério; risco de segurança → seguranca-privacidade.

**Para no Presidente (GOV-AG-03):** fechamento de versão; impasse depois de três tentativas que bloqueie decisão reservada a ele.

## Armadilhas

- Exigir evidência do caso PV3-06, além de leitura de configuração; distinguir Feito, competência e vitória; não declarar QP6 por realinhamento documental.

- Auditar o que você ajudou a escrever.
- PASS por amostra única ou por captura sem versão.
- Repetir revisão quando a evidência anterior continua válida.
