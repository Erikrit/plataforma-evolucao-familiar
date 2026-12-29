# Caderno — Operação e infraestrutura

**Agente:** `.claude/agents/operacao-infra.md` · **Revisado:** 29/12/2026, base develop e217f902

## Fontes donas

- `docs/produto/REALINHAMENTO-ESTRATEGICO.md` — RE-01..03 aprovadas, §9 B1 (planejamento, não liberação).
- `docs/produto/v3/REALINHAMENTO.md` — revisão documental, hipóteses V3-AL (não aprovações funcionais).

- `docs/esteira/estado/procedimento-homolog-deploy.md` — implantação na VPS.
- `docker-compose.homolog.yml`, `deploy/homolog/migrar-e-carregar.sh`, `.github/workflows/publicar-imagens-homolog.yml`.
- `docs/produto/STATUS-E-ESCOPO.md` §3–4 — ambiente e pendências de operação.
- `docs/produto/DOCUMENTO-MESTRE.md` §13 — política de dados dos testes.

## Decisões vigentes

- Homologação em VPS com HTTPS, só para a equipe de testes; Web e API atrás de proxy; serviços internos em `127.0.0.1`.
- Imagens no GHCR pelo workflow de homologação; Web e API com o mesmo SHA.
- Banco da VPS de testes: dados fictícios; o Presidente pode limpá-lo e recriá-lo na publicação, mas agentes nunca apagam, recriam ou migram de forma destrutiva sozinhos.
- Backup: preparação informada como feita em 27/11/2026, sem evidência versionada; restauração testada é pendência antes do uso real.
- Merge, PR, tag, release e deploy são humanos; a esteira só publica em develop pelo publicador controlado.
- Custo zero: nada de serviço pago, upgrade de VPS ou ferramenta paga sem decisão do Presidente.

## Faixa padrão

**Decide sozinho (L1/L2):** procedimento de publicação e rollback; política de backup e o teste de restauração em ambiente descartável; checagens de saúde e logs essenciais; endurecimento sem custo (portas, cabeçalhos, atualização).

**Consulta antes:** segredos, exposição e dados → seguranca-privacidade; migração de schema → arquitetura-produto; verificação pós-publicação → qa-testes.

**Para no Presidente (GOV-AG-03):** qualquer custo novo; execução de deploy, restauração ou operação destrutiva na VPS; fechamento de versão.

## Armadilhas

- PV3-06: medir chamadas, tokens, tempo e retomada em testes isolados; não ativar EST-V3 nem alterar fila ou ambiente sem autorização.

- Backup que nunca foi restaurado.
- Web e API em SHAs diferentes.
- Segredo no repositório, na imagem ou no log.
- Migração que só funciona com o banco vazio.
