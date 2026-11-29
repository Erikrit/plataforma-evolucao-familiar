# 01: Apresentação no primeiro acesso, por perfil

**O que entregar:** No primeiro login, cada conta vê a apresentação do seu perfil de experiência: Administrador até 4 telas, Responsável até 3 e Integrante até 2. Os botões **Anterior**, **Próximo** e **Pular** ficam sempre visíveis. **Começar** ou **Pular** gravam na conta, no servidor, que a apresentação foi vista, e levam à página inicial da família. **Configurações → Como funciona** reabre a apresentação do perfil atual a qualquer momento. Regras e conteúdo em M01 §17.1.

**Bloqueado por:** nenhum

**Status:** COMPLETED

**Costura:** API de sessão/conta (smoke) e interface (roteiro de homologação)

**Risco:** medio

## Critérios

- [x] LAN-APR-01 — primeiro login abre a apresentação do perfil certo, com no máximo 4, 3 e 2 telas; perfil calculado no servidor a partir das autorizações ativas
- [x] LAN-APR-02 — Pular ou Começar gravam a data na conta; novo login em outro navegador vai direto à página inicial; reenvio é idempotente
- [x] LAN-APR-03 — falha ao gravar não bloqueia a entrada; a apresentação volta no próximo login
- [x] LAN-APR-04 — Configurações → Como funciona reabre a apresentação sem alterar o registro
- [x] LAN-APR-05 — teclado e toque, posição anunciada em texto ("2 de 4"), foco na abertura, movimento reduzido e 320 px sem rolagem horizontal — implementação ok; prova visual PENDING_HUMAN (homologação adiada até o ticket 02 / tela de sugestão)
- [x] Textos curtos, sem jargão e sem prometer recurso inexistente (por exemplo notificações); o Administrador recebe a mensagem de que não vê automaticamente dados de saúde e das crianças
- [x] Migração da coluna na conta coerente numa instalação do zero; smokes `e1-*` e `authz` sem regressão

## Execução

- **Branch:** develop
- **Base:** 3b63368
- **Fingerprint:** sha256:1d7abb13250f50256d9e629763d660c0d95e91de755bb7e3d06edd09e085efde
- **QG-1:** PASS — lint, typecheck, authz, check-e1, check-e2, smoke-lan-apr
- **Verificador:** PASS (LAN-APR-05 PENDING_HUMAN)
- **QG-2:** PASS — build, authz, carga-trilhas, smoke-ff-nasc, smoke-e1-ent, smoke-lan-apr, smoke-e1-03, smoke-e2
- **Revisão:** Padrões 0 violações (julgamentos leves); Especificação ok com LAN-APR-05 parcial até homologação
- **Commit:** `7c63575` (2026-11-28)
- **mensagemCommit:** |
  feat(fundacao): apresentar a plataforma no primeiro acesso por perfil

  Grava na conta quando a pessoa conclui ou pula a apresentação, reabre
  em Configurações → Como funciona e cobre Admin, Responsável e Integrante.
- **Homologação:** adiada pelo responsável até a finalização da tela de sugestão (ticket 02); apresentação e sugestão entram antes do fechamento documental do Marco 1.
