# 07: Homologação final integrada da V2 — único QG-3

**Status:** PENDING_HUMAN — QG-2 de entrega integral PASS 18/18 em 2026-12-09; V2 disponibilizada à equipe de testes na VPS; aguarda QG-3 e aceite (base `be15b60`; desbloqueado pelo [18](18-correcao-e2e-cobrinha.md) em 2026-12-09). A reexecução do QG-2 `--entrega --integral` de 2026-12-09 (HEAD `cd89068`) teve 17 de 18 checagens PASS; o `e2e-partida-2d` falhou na Cobrinha. Este ticket é o **dono único do QG-3 integral e do aceite da versão na VPS**, depois de V2-PALCO 07/08/08A/08B/08D e V2-JOGOS-2D 07. **Não repetir** QG-3 separado para catálogo, M1 ou LAN. [Fila canônica](../../PLANO-UNIFICADO-V2.md).

**QG-2:** PASS — entrega sha256:021a4aff06db356321ab788b5ba434c95819f39ec72851f80bf3acc463d45b21 (07, 2026-12-09, qg2-2026-12-09T23-09-34-183Z.json)

**Fecha entrega:** sim

**Antes do aceite em VPS:** recriar o banco local de testes, executar carga oficial, regressão do conjunto integrado e QG-2 de entrega. Depois, na janela de homologação, recriar o banco da VPS de testes, aplicar migrações e carga oficial da versão e preparar dados fictícios. Ver [fila canônica](../../PLANO-UNIFICADO-V2.md).

**O que entregar:** QG-3 sobre o conjunto integrado e roteiro com dados fictícios na versão identificada da VPS, cobrindo:
- plurais;
- Início com cores por pessoa;
- erro de horário repetido em pop-up;
- comemorações de fase e de trilha, com som e com silenciar;
- movimento reduzido;
- [partida imersiva por jogo](../v2-palco-jogos/spec.md) (Opção A, PAL-IM), incluindo os cinco jogos 2D, um jogo DOM, Sair/Dica temáticos, acessibilidade, progresso e desempenho; **portão humano da Trilha registrado no PALCO 04**.

**Inclui o fechamento da M1-CORRECOES-2911.** O ticket 04 dessa demanda foi movido para cá em 2026-12-04, por decisão do responsável:
- identificar a versão instalada na VPS de testes;
- rodar o QG-3 integral cobrindo também a Entrega 1, o 01b e a Entrega 3, já homologados pelo responsável em 2026-12-04;
- registrar o aceite nessa versão;
- incorporar o aceite já registrado do catálogo ao fechamento do ticket 12 de `catalogo-marco1-conteudo` e reconciliar `REGISTRO.md` e M03 §15.

A revisão de segurança e as condições de uso real seguem no STATUS §4.

Depois do aceite, atualizar o STATUS, o `REGISTRO.md` e o estado da esteira.

**Bloqueado por:** V2-EXPERIENCIA **01–06, 08 e 11–16** concluídos no código; pendências humanas dos **06/08/16** no roteiro; **V2-PALCO 07** concluído e **V2-JOGOS-2D 07** concluído/ativação validada. M1-CORRECOES 04 e DEV-CAT-M1-CONTEUDO 12 são **fechamentos transferidos, não pré-requisitos executáveis em paralelo**.

**Critério de início:** completar V2-PALCO 07/08/08A/08B/08D e V2-JOGOS-2D 07. Não começar este QG-3 antes do portão humano da Trilha (PALCO 04).

**Costura:** QG-3 e homologação humana

**Risco:** medio

## Retomada do QG-2 de entrega

O ticket 17 corrigiu expectativas desatualizadas da Feira e de Ligue os Pontos e registrou 31/31 no e2e isolado. Na execução integral seguinte, as outras 17 checagens passaram, mas o e2e falhou na Cobrinha. A Cobrinha também falhou em nova checagem isolada no mesmo ambiente. A recarga automática encontrou EPERM ao gerar o cliente Prisma no Windows. O [ticket 18](18-correcao-e2e-cobrinha.md) corrigiu a execução com servidores locais desatualizados. O QG-2 integral seguinte passou 18/18 e `--verificar-entrega` retornou exit 0. O responsável informou em 10/12/2026 a imagem `56fbc7da67b2c3d41b9428a3a1b23d66ab9577c3` na VPS de testes, com acesso restrito à equipe. Resultados de migrações/carga, QG-3 e aceite final ainda pendentes de registro. [Procedimento de implantação](../../estado/procedimento-homolog-deploy.md).

## Recorte de catálogo na publicação

Confirmar o catálogo oficial da V2 com **14 títulos ativos e 210 fases-base**. O estado da esteira registra essa conferência na carga local após o reset. Verificar que os títulos retirados no PALCO 05A e o Robô com Setas do PALCO 05B não aparecem no catálogo ou nas sugestões e que o histórico foi preservado. Canais do Jardim e as reposições restantes estão no pós-V2. Exigir conclusão do PALCO 08/08A/08B/08D e validar mapa, níveis, variantes e progresso em todos os títulos ativos.

## Critérios

- [ ] QG-3 PASS com fingerprint
- [ ] V2-TXT, V2-VIS, CUI-V2-ACE e JOG-V2-ACE homologados pelo responsável
- [ ] J2D-VIS-ACE-01 a 03 verificados por motor via **V2-PALCO 05** (ticket 01a SUPERSEDED), além dos critérios PAL-IM da Opção A.
- [ ] M1-CORR-05A — QG-3 PASS e aceite das correções vigentes da M1 na versão identificada na VPS
- [ ] Ticket 12 do catálogo, `REGISTRO.md` e M03 §15 reconciliados
- [ ] Nota de publicação entregue ao responsável
