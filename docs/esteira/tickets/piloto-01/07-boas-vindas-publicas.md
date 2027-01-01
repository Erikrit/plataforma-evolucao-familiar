# 07 — Boas-vindas públicas: comunicar o valor da plataforma

**Demanda:** PILOTO-01 · **Decisão:** P01 A (13/12/2026)
**Status:** COMPLETED técnico — 17/12/2026, fluxo manual; base 46577254d4c4bb5c45b2ac3985293ab917e28819; QG-1 PASS 4/4 (`sha256:762666590135d31ddc21748f0f22137527fa60fb1818024c63782ced64ff559a`, `qg1-2026-12-17T14-53-14-340Z.json`); smoke-e1-entrada PASS no mesmo fingerprint; verificador PASS. Leitura humana do tom e do contraste PENDING_HUMAN no ticket 19.
**QG-2:** PENDENTE_ENTREGA (fechamento no ticket 19).
**mensagemCommit:** `feat(fundacao): boas-vindas públicas comunicam o valor da plataforma` (texto completo em `ticketAtivo.mensagemCommit`).
**Bloqueado por:** nenhum.
**Risco:** medio
**Fonte funcional:** [M01 §19](../../../modulos/01-fundacao-familiar/ESPECIFICACAO.md#19-boas-vindas-públicas-e-apresentação-por-perfil--evolução-pós-v2-13122026), PIL-P01-01, PIL-P01-02, PIL-P01-05, PIL-P01-06.
**Costura:** componente compartilhado de boas-vindas em `/` e `/f`; `verificar-tela` nas rotas públicas; regressão `check:e1-ent` / `smoke:e1-ent`.

## O que entregar

- Ampliar `apps/web/src/componentes/boas-vindas-familia.tsx` mantendo o compartilhamento pelas páginas públicas. Usar direção de copy do M01 §19: título acolhedor, contexto de uso e gratuidade, três eixos (Cuidados, Desenvolvimento, Evolução) com exemplos realmente disponíveis e CTA claro.
- Seguir Família Viva, mobile-first e sem excesso de texto. Ajustes da redação, composição, ilustrações e ícones são L1/L2, dentro dos padrões e critérios aprovados. Nenhum dado familiar real ou promessa de lançamento, de desempenho infantil ou de recursos não entregues.
- Preservar a jornada existente de criação/acesso/convite, identificador de família, validações, destinos, cadastro e autenticação; não introduzir nova lib, API, rastreamento ou dependência externa.

## Critérios

- [x] CA-PIL-P01-01: ambas as rotas mostram a mesma proposta de valor, gratuidade, três eixos e os dois caminhos operáveis; fluxo com endereço válido/inválido, criação e informação de convite preservado.
- [x] CA-PIL-P01-02: texto não promete resultados nem funcionalidades futuras; conferir 320, 390 e 1280 px com foco, contraste, toque e sem overflow horizontal.
- [x] CA-PIL-P01-05 (recorte público): `check:e1-ent` e `smoke:e1-ent` sem regressão; não modificar autenticação, cadastro ou autorização.

## Execução no Claude Code

Executar na demanda ativa após as dependências internas. Conferir fonte funcional e código vigente; aplicar QG-1, revisão e verificador conforme a esteira, com homologação visual de ambos os caminhos públicos. O QG-2 (somente gatilho `qg2NoTicket` por ticket; fechamento no 19) é da entrega, não por ticket (salvo gatilho crítico previsto). Console 401 de sondagem anônima, se reaparecer, deve ser identificado com evidência e tratado conforme política de herdados, sem silenciar erros novos. Usar publicação controlada em develop após portões; não executar deploy.

## Evidências do fechamento

- `check:e1-ent` ok com dois registros novos: `boas-vindas-proposta-valor` (gratuidade, três eixos, Criar/Acessar/convite) e `boas-vindas-sem-promessa` (sem recurso planejado, lançamento, garantia, comparação ou cobrança). Antes da mudança, o primeiro falhava.
- `verificar-tela` em `/` e `/f` a 320, 390 e 1280 px: axe 0, alvos pequenos 0, animações 0; capturas sem rolagem horizontal. Rodado em `next dev` na porta 3010, porque a 3000 servia um `next start` de build anterior.
- Console: só a sondagem anônima `GET /me` de `apps/web/src/componentes/contexto-sessao.tsx` (não alterado). Na porta 3000 ela aparece como 401 herdado; na 3010, como CORS, porque a API só libera a origem 3000. O componente do ticket não faz requisição.
- Revisão: Padrões 0 violações (props repetidas dos botões unificadas); Especificação nenhum ausente ou excedente.
