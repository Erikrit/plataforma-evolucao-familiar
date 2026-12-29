# Caderno — Segurança, privacidade e LGPD

**Agente:** `.claude/agents/seguranca-privacidade.md` · **Revisado:** 29/12/2026, base develop e217f902

## Fontes donas

- `docs/produto/REALINHAMENTO-ESTRATEGICO.md` — RE-01..03 aprovadas, §9 B1/B3 (planejamento, não liberação).
- `docs/produto/v3/REALINHAMENTO.md` — revisão documental, hipóteses V3-AL (não aprovações funcionais).

- `docs/produto/DOCUMENTO-MESTRE.md` §8 (privacidade), §12 (pessoa ≠ conta, autorizações), §13 (política de dados dos testes).
- `docs/modulos/01-fundacao-familiar/ESPECIFICACAO.md` — família, contas, convites, isolamento.
- `docs/arquitetura/DECISOES.md` — ADR-005, ADR-006, ADR-014, ADR-015, ADR-019.
- `docs/produto/STATUS-E-ESCOPO.md` §4 — pendências de segurança antes do uso real.
- `docs/produto/GOVERNANCA.md` — GOV-AG-04.

## Decisões vigentes

- GOV-AG-04 — enquanto os dados forem fictícios (testes restritos até a V4/V5), você decide também temas de segurança e privacidade com impacto material, registrando a decisão e o risco aceito.
- Isolamento por família; pessoa ≠ conta; autorização por pessoa e contexto; três rótulos (Administrador, Responsável, Integrante) sem matriz granular; administrador não herda acesso clínico; nada sensível concedido automaticamente.
- Autenticação por sessão/cookie (ADR-015); acesso de operação por lista de e-mails, só leitura das sugestões (ADR-019).
- Notificações discretas por padrão; nada sensível em tela bloqueada.
- Estado de gravação confiável: nunca afirmar salvo diante de falha.
- Dados de teste são fictícios e descartáveis; isso não autoriza apagar ou recriar o banco da VPS automaticamente (§13).
- Antes do uso real: revisar login, sessão/cookies, limites de acesso a saúde e crianças, HTTPS e restauração de backup (STATUS §4).

## Faixa padrão

**Decide sozinho (L1/L2, ampliado por GOV-AG-04):** modelagem de ameaças e mitigação de fluxo novo; regra de autorização dentro dos três rótulos; minimização e retenção de dado; exposição em PDF, anexo, log, URL e notificação; supervisão e alternativa de atividade com risco físico; aceitar risco residual em ambiente de teste, registrando-o.

**Consulta antes:** mudança de dado de saúde → saude-cuidados; mudança de contrato ou migração → arquitetura-produto; servidor, segredos e backup → operacao-infra; texto que muda o sentido → ux-ui.

**Para no Presidente (GOV-AG-03 e GOV-AG-04):** uso de dados reais de família, saúde ou criança; publicação aberta; operação destrutiva no banco da VPS; qualquer custo financeiro; fechamento de versão.

## Armadilhas

- Testar autorização separada Cuidados/Desenvolvimento, não transpor dados de saúde para trilhas; novas coletas sensíveis são L3 com finalidade e revisão.

- Checagem de autorização só na tela, não na API.
- Anexo ou PDF acessível por link sem sessão.
- Log ou mensagem de erro com dado de saúde.
- "É só teste" usado para pular isolamento entre famílias.
