# 08 — Apresentação autenticada: minitutorial por perfil

**Demanda:** PILOTO-01 · **Decisão:** P01 A (13/12/2026)
**Status:** COMPLETED técnico — 17/12/2026, fluxo manual; base 463f6771b0445f1422dbd7af241242e9ccc0808a; QG-1 PASS 4/4 (`sha256:6fb54027133cf2bf4cba632bd91fa458622bb6ecae42f951b4be4d27b8c1da2e`, `qg1-2026-12-17T15-17-16-720Z.json`); check-e2 e authz PASS no mesmo fingerprint; verificador PASS. Leitura humana das telas 2–4 e dos perfis Responsável/Integrante no aparelho PENDING_HUMAN no ticket 19.
**QG-2:** PENDENTE_ENTREGA (fechamento no ticket 19).
**mensagemCommit:** `feat(fundacao): minitutorial por perfil orienta os primeiros passos` (texto completo em `ticketAtivo.mensagemCommit`).
**Bloqueado por:** 07
**Risco:** medio
**Fonte funcional:** [M01 §19](../../../modulos/01-fundacao-familiar/ESPECIFICACAO.md#19-boas-vindas-públicas-e-apresentação-por-perfil--evolução-pós-v2-13122026), PIL-P01-03 a PIL-P01-06, LAN-APR-01 a 05, FUN-04 (decisão 1A de 29/11/2026).
**Costura:** catálogo de conteúdo da apresentação e navegação existente; `verificar-tela` em Como funciona por perfil; regressão `check:e2`, `smoke:lan-apr` e `smoke:authz`.

## O que entregar

- Revisar `apps/web/src/lib/conteudo-apresentacao.ts` e, se necessário, sua apresentação em `apps/web/src/componentes/apresentacao-primeiro-acesso.tsx` para adequar a Família Viva. Aplicar o roteiro do M01 §19 (impacto + passos concretos por perfil), com 4 telas para Administrador, 3 para Responsável e 2 para Integrante.
- Substituir a microcopy contraditória do Administrador pela redação compatível com FUN-04 e regra 1A: responsável nas áreas habilitadas das pessoas da própria família; nenhuma alteração de autorização. Manter distinção de perfis e vínculos.
- Preservar o componente/rota de Como funciona, seleção do perfil mais amplo, botões, comportamento de Pular/Começar, registro servidor, recuperação em falha e leitura do estado já visto. Nenhuma reapresentação obrigatória para contas que já viram, alteração de persistência ou de API.
- UX decide microcopy e exemplos dentro da direção aprovada, com exemplos fictícios, respeitando áreas indisponíveis e os limites de tempo/esforço.

## Critérios

- [x] CA-PIL-P01-03: percorrer as 4/3/2 telas com contas fictícias representativas; texto e ações descrevem as áreas/permissões corretas; sem a afirmação obsoleta de acesso do Administrador.
- [x] CA-PIL-P01-04: LAN-APR-01 a 05 mantidos, com Pular/Começar, login em outro navegador, falha de registro, reabertura em Como funciona, foco, teclado, toque, posição textual, movimento reduzido e 320 px sem rolagem horizontal.
- [x] CA-PIL-P01-05 (recorte autenticado): `check:e2`, `smoke:lan-apr` e `smoke:authz` sem regressão; conta que já viu não é resetada e pode rever o conteúdo atualizado.

## Execução no Claude Code

Executar após o 07 do Piloto 01. Ler M01, fluxo público aprovado e diff anterior; seguir QG-1, revisão e verificador na esteira, validar cada perfil com conta fictícia e registrar evidência de navegação e captura. O QG-2 (somente gatilho `qg2NoTicket` por ticket; fechamento no 19) é da entrega, não por ticket (salvo gatilho crítico previsto). Não alterar permissões para mostrar o minitutorial, não coletar cliques; usar publicação controlada em develop após portões, sem deploy.

## Evidências do fechamento

- Copy de `apps/web/src/lib/conteudo-apresentacao.ts` reescrita pelo roteiro do M01 §19: 4 telas (Administrador), 3 (Responsável), 2 (Integrante). Sem a afirmação antiga de que o Administrador não vê dados; tela 3 do Administrador segue a decisão 1A, restrita à própria família. Ícone `convite` ficou sem uso e saiu da lista e do componente.
- Testes de roteiro em `apps/web/scripts/selos-estado.test.mjs` (contagem 4/3/2, decisão 1A, caminhos da UI, limites de Responsável/Integrante, nenhuma promessa de recurso indisponível); vermelhos com a copy antiga, verdes depois.
- QG-1 PASS 4/4 (lint, typecheck, testes-afetados, smoke-lan-apr); `checagem-check-e2-2026-12-17T15-18-06-716Z.json` e `checagem-authz-2026-12-17T16-06-59-017Z.json` PASS no mesmo fingerprint. Nenhuma alteração de API, persistência, permissão ou rota.
- `verificar-tela` em `/f/oliveira/como-funciona` (perfil admin, tela 1 de 4) a 320, 390 e 1280 px: HTTP 200, axe 0, alvos pequenos 0, animações 0, console 0. O `next start` obsoleto da porta 3000 foi encerrado com autorização humana; o script subiu o build atual e o encerrou ao fim.
- Revisão: Padrões 0 violações (julgamentos: testes no arquivo `selos-estado`, regex de termos proibidos, listas de áreas repetidas na copy); Especificação nenhum ausente ou divergente (julgamento: telas 3/4 do Administrador e 3 do Responsável são mais densas, como o roteiro prevê).
- Não verificado: telas 2–4 e perfis Responsável/Integrante só por teste de conteúdo; leitura no aparelho fica para o 19.
