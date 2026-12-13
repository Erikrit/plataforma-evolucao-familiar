# 08 — Apresentação autenticada: minitutorial por perfil

**Demanda:** PILOTO-01 · **Decisão:** P01 A (13/12/2026)
**Status:** PENDING
**Bloqueado por:** 07 e fechamento V2 (V2-EXPERIENCIA 07, QG-3 e aceite final conforme fila integrada).
**Risco:** medio
**Fonte funcional:** [M01 §19](../../../modulos/01-fundacao-familiar/ESPECIFICACAO.md#19-boas-vindas-públicas-e-apresentação-por-perfil--evolução-pós-v2-13122026), PIL-P01-03 a PIL-P01-06, LAN-APR-01 a 05, FUN-04 (decisão 1A de 29/11/2026).
**Costura:** catálogo de conteúdo da apresentação e navegação existente; `verificar-tela` em Como funciona por perfil; regressão `check:e2`, `smoke:lan-apr` e `smoke:authz`.

## O que entregar

- Revisar `apps/web/src/lib/conteudo-apresentacao.ts` e, se necessário, sua apresentação em `apps/web/src/componentes/apresentacao-primeiro-acesso.tsx` para adequar a Família Viva. Aplicar o roteiro do M01 §19 (impacto + passos concretos por perfil), com 4 telas para Administrador, 3 para Responsável e 2 para Integrante.
- Substituir a microcopy contraditória do Administrador pela redação compatível com FUN-04 e regra 1A: responsável nas áreas habilitadas das pessoas da própria família; nenhuma alteração de autorização. Manter distinção de perfis e vínculos.
- Preservar o componente/rota de Como funciona, seleção do perfil mais amplo, botões, comportamento de Pular/Começar, registro servidor, recuperação em falha e leitura do estado já visto. Nenhuma reapresentação obrigatória para contas que já viram, alteração de persistência ou de API.
- UX decide microcopy e exemplos dentro da direção aprovada, com exemplos fictícios, respeitando áreas indisponíveis e os limites de tempo/esforço.

## Critérios

- [ ] CA-PIL-P01-03: percorrer as 4/3/2 telas com contas fictícias representativas; texto e ações descrevem as áreas/permissões corretas; sem a afirmação obsoleta de acesso do Administrador.
- [ ] CA-PIL-P01-04: LAN-APR-01 a 05 mantidos, com Pular/Começar, login em outro navegador, falha de registro, reabertura em Como funciona, foco, teclado, toque, posição textual, movimento reduzido e 320 px sem rolagem horizontal.
- [ ] CA-PIL-P01-05 (recorte autenticado): `check:e2`, `smoke:lan-apr` e `smoke:authz` sem regressão; conta que já viu não é resetada e pode rever o conteúdo atualizado.

## Execução no Claude Code

Executar após 07 e desbloqueio externo. Ler M01, fluxo público aprovado e diff anterior; seguir QG-1, revisão e verificador na esteira, validar cada perfil com conta fictícia e registrar evidência de navegação e captura. O QG-2 (somente gatilho `qg2NoTicket` por ticket; fechamento no 19) é da entrega, não por ticket (salvo gatilho crítico previsto). Não alterar permissões para mostrar o minitutorial, não coletar cliques nem executar commit, deploy ou publicação automática.
