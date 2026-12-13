# 07 — Boas-vindas públicas: comunicar o valor da plataforma

**Demanda:** PILOTO-01 · **Decisão:** P01 A (13/12/2026)
**Status:** PENDING
**Bloqueado por:** fechamento V2 (V2-EXPERIENCIA 07, QG-3 e aceite final conforme fila integrada).
**Risco:** medio
**Fonte funcional:** [M01 §19](../../../modulos/01-fundacao-familiar/ESPECIFICACAO.md#19-boas-vindas-públicas-e-apresentação-por-perfil--evolução-pós-v2-13122026), PIL-P01-01, PIL-P01-02, PIL-P01-05, PIL-P01-06.
**Costura:** componente compartilhado de boas-vindas em `/` e `/f`; `verificar-tela` nas rotas públicas; regressão `check:e1-ent` / `smoke:e1-ent`.

## O que entregar

- Ampliar `apps/web/src/componentes/boas-vindas-familia.tsx` mantendo o compartilhamento pelas páginas públicas. Usar direção de copy do M01 §19: título acolhedor, contexto de uso e gratuidade, três eixos (Cuidados, Desenvolvimento, Evolução) com exemplos realmente disponíveis e CTA claro.
- Seguir Família Viva, mobile-first e sem excesso de texto. Ajustes da redação, composição, ilustrações e ícones são L1/L2, dentro dos padrões e critérios aprovados. Nenhum dado familiar real ou promessa de lançamento, de desempenho infantil ou de recursos não entregues.
- Preservar a jornada existente de criação/acesso/convite, identificador de família, validações, destinos, cadastro e autenticação; não introduzir nova lib, API, rastreamento ou dependência externa.

## Critérios

- [ ] CA-PIL-P01-01: ambas as rotas mostram a mesma proposta de valor, gratuidade, três eixos e os dois caminhos operáveis; fluxo com endereço válido/inválido, criação e informação de convite preservado.
- [ ] CA-PIL-P01-02: texto não promete resultados nem funcionalidades futuras; conferir 320, 390 e 1280 px com foco, contraste, toque e sem overflow horizontal.
- [ ] CA-PIL-P01-05 (recorte público): `check:e1-ent` e `smoke:e1-ent` sem regressão; não modificar autenticação, cadastro ou autorização.

## Execução no Claude Code

Executar somente após o desbloqueio. Conferir fonte funcional e código vigente; aplicar QG-1, revisão e verificador conforme a esteira, com homologação visual de ambos os caminhos públicos. O QG-2 (somente gatilho `qg2NoTicket` por ticket; fechamento no 19) é da entrega, não por ticket (salvo gatilho crítico previsto). Console 401 de sondagem anônima, se reaparecer, deve ser identificado com evidência e tratado conforme política de herdados, sem silenciar erros novos. Não executar commit, deploy ou publicação automática.
