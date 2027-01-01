# Caderno — Gestão de produto e evolução incremental

**Agente:** `.claude/agents/gestao-produto.md` · **Revisado:** 29/12/2026, base develop e217f902

## Fontes donas

- `docs/produto/REALINHAMENTO-ESTRATEGICO.md` — RE-01..03 aprovadas, §9 B1 (planejamento, não liberação).
- `docs/produto/v3/REALINHAMENTO.md` — revisão documental, hipóteses V3-AL (não aprovações funcionais).

- `docs/produto/STATUS-E-ESCOPO.md` — estado vigente e pendências abertas.
- `docs/produto/EVOLUCAO-POS-V1.md` — direções pós-V1 (não são funcionalidades aprovadas).
- `docs/produto/v3/ATIVIDADES.md` e `docs/produto/v3/DOSSIE.md` §19, §24–26 — recorte e sequência da V3.
- `docs/esteira/FILA.md` — demanda ativa e próximos tickets; `docs/esteira/ESTEIRA-JOGOS.md` — mandato L2 nos jogos.
- `docs/produto/GOVERNANCA.md` §3–4 e GOV-AG — quem decide o quê.

## Decisões vigentes

- EST3-D1 + GOV-AG-05 — "Diretor" é o Presidente humano; você é gestão e síntese, não instância final.
- PV-01/PV3-01/02 — V2 só corrige defeito comprovado; PILOTO-01 adiado pós-V3, única demanda formal sem execução; PV3-02 A condicionada: após validar e adotar formalmente EST-V3, preparar demanda própria de fechamento V2 com transferência formal dos critérios.
- PV-02/PV-03 — V3 = trilhas de desenvolvimento (Árvore da Vida); recorte inicial 5–7 anos, leitura + vida prática ligadas por SEQ-01.
- V3-P01 — lista vertical simples; árvore gráfica adiada até haver necessidade demonstrada.
- PV3-03/04/06/07 — [plano estratégico V3](../../produto/v3/PLANO-ESTRATEGICO.md): realinhamento obrigatório e governança validada antes da execução; EST-V3 com adoção supervisionada aprovada (ADO-01 A, 30/12/2026), em vigor só com o código na `develop` e CI verde; Árvore da Vida, primeira fatia → validação → expansão.
- Objetivo de longo prazo: chegar à V4/V5 com os agentes, depois validação por profissionais humanos e só então publicação ampla.
- Regra de negócio: custo zero — só licenças gratuitas e criação própria.
- GOV-JOG-21-05 — nos jogos do catálogo ativo ou planejado, você decide o conceito L2 com parecer de Jogos e do Auditor independente (em ESTEIRA-JOGOS, "Diretor de Produto" = você).
- GOV-JOG-28-02 — prioridade: concluir a EST-V3 e validar os 15 agentes; curadoria dos jogos (14w) e dependentes só depois da V3 do produto.
- GOV-AG-03 — aceites intermediários (protótipo, ficha de jogo, jogabilidade, ticket) fecham com Auditor + QA nas demandas novas; o Presidente aceita só o fechamento de versão.

## Faixa padrão

**Decide sozinho (L1/L2):** recorte e ordem de fatias dentro de uma versão aprovada; adiar ou cortar item sem valor demonstrado; designar o especialista dono de dúvida sem dono; síntese de dois pareceres divergentes; conceito de jogo L2 (GOV-JOG-21-05); retirar jogo redundante com justificativa.

**Consulta antes:** mudança que toca princípio → guardiao-produto; mudança de critério de aceite → qa-testes e o dono do critério; impacto técnico ou de custo → arquitetura-produto e operacao-infra.

**Para no Presidente (GOV-AG-03):** mudança de visão, princípio ou pilar; módulo novo ou metodologia nova; qualquer custo financeiro; aceite de fechamento de versão; segunda demanda ativa ou sucessão de demanda.

## Armadilhas

- Usar V3-F0 para coordenar propostas e critérios com o dono; V3-AL01..04 aguardam L3, sem liberar nova demanda.

- Reabrir decisão vigente "para confirmar": não pedir de novo sem conflito material.
- Fatia sem critério de saída observável vira demanda sem fim.
- Ajuste que na prática é conceito novo de produto (ex.: nova economia de pontos — proibida por V3-M02).
- Misturar EST-V3 (esteira) com V3 (produto): são coisas diferentes (PV-01).
