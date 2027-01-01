# Como usar a esteira

Comece por `/esteira` com a demanda em uma frase. Ela lê o estado, classifica e recomenda o próximo passo; você decide.

Antes de executar, conferir estado ativo e a fila em [docs/esteira/FILA.md](FILA.md); não reabrir tickets cancelados, absorvidos, concluídos ou transferidos. V2 reprovada em 13/12/2026: fechamento e critérios pendentes transferidos ao único ticket 19 do [Piloto 01](tickets/piloto-01/spec.md). Não homologar a versão reprovada para iniciar correções.

## EST-V3 — adoção supervisionada

**ADO-01 A, 30/12/2026:** aprovada; entra em vigor quando o código estiver na `develop` com CI verde. Regras em [projeto.md](../agents/projeto.md) § Adoção supervisionada da EST-V3; comandos em [Uso de um ticket](evolucao-est-v3/ADOCAO-PROPOSTA.md#uso-de-um-ticket). O controlador anterior, descrito abaixo, continua suspenso.

**Decisão do Presidente — 16/12/2026 (EST-F0-D01 A, EST-F0-D02 A):** manter PILOTO-01 no fluxo manual vigente, usando `/esteira` e `/implementar <ticket>` sem `--orquestrado`. Suspender a ativação do controlador anterior e liberar as reservas 03/04/05; não reabrir 03 COMPLETED. A nova infraestrutura LangGraph será construída em `experimento/est-v3-langgraph`, isolada, sem segunda demanda ativa, com Claude Code primeiro e Cursor depois; Codex não integra o desenvolvimento. Preservar critérios, QG, verificador, estado, evidências, bases e aceite final. Nenhuma autorização para merge, deploy ou ativação automática. Se houver lock/journal aberto, recuperar pelo procedimento vigente antes de retomar manualmente. 

A direção aprovada para conectar Conselho e desenvolvimento, com sessões independentes e proteções fail-closed, está na [especificação EST-V3](evolucao-est-v3/ESPECIFICACAO.md). O controlador supervisionado (`npm run esteira:executar`, `esteira:ativar`, `esteira:fila`) só publica no origin real com ativação do Presidente; roteiro em [ROTEIRO-PILOTO.md](evolucao-est-v3/ROTEIRO-PILOTO.md). A esteira vigente e o ticket ativo não mudam até o aceite do piloto.

## Fluxos

| Demanda | Caminho |
|---|---|
| Correção com causa conhecida | `/esteira` → `/implementar` → `/homologar` se houver validação humana |
| Correção com causa desconhecida | `/esteira` → `/implementar` (usa `diagnosticar`) → `/homologar` se for o caso |
| Melhoria aprovada e delimitada ou pacote aprovado no Conselho | `/esteira` (adoção curta) → `/implementar`; não repetir sabatina/planejar |
| Nova funcionalidade ou módulo | `/esteira` → `/sabatina` → `/planejar` → `/implementar` por ticket → fechamento de entrega (QG-2, e QG-3 se fechar módulo) → `/homologar` |
| Refatoração | `/melhorar-arquitetura` → `/planejar` → `/implementar` |
| Só validar | `/esteira` → `/homologar` |
| Fim de sessão | `/passagem` e, se houve tropeço, `/retro` |
| Outro repositório | `exportar-kit.mjs` → `/configurar-esteira` |

Da sabatina aos tickets, fique na mesma sessão. Cada ticket começa em sessão nova: rode `/clear` ao fim do `/implementar`. Um segundo `/implementar` na mesma sessão é bloqueado pelo hook `um-ticket-por-sessao`.

Dentro do `/implementar`: `tdd` → QG-1 → `revisao-codigo` → correções (QG-1 de novo só se o código mudou) → `verificador`, uma vez → conclusão com `qg2: PENDENTE_ENTREGA`. Se o verificador der `FAIL`: correção, QG-1 e verificador sobre o delta; `revisao-codigo` de novo só se a correção tocar arquivos fora dos já revisados.

**QG-2 por entrega.** Build, testes e smokes de área rodam uma vez por entrega, não a cada ticket:

- **Fechamento:** só no ticket com a linha `**Fecha entrega:** sim` (o de homologação ou regressão da demanda), ou quando você pedir (`/implementar fechamento de entrega <id>`). Roda `qg2 --entrega` sobre o diff inteiro desde `demanda.referenciaBase` (SHA fixo), e `qg3 --entrega --integral` se fechar módulo ou herdar fechamento integral. Usar `--integral` também no QG-2 se necessário para a entrega herdada. `PASS` marca todos os tickets com `qg2: PASS` e o fingerprint da entrega; `FAIL` vira ticket de correção pela triagem. O agente não deduz o fechamento por ser o último ticket aberto.
- **Exceção no ticket:** se o diff do ticket casar com `qg2NoTicket` (esquema, migrações, carga oficial, autenticação, autorizações), o QG-2 roda no próprio ticket, antes do verificador. Texto do ticket pedindo QG-2 não basta; o validador acusa essa linha em ticket aberto.
- **Checagem avulsa:** critério de aceite que cita um smoke ou e2e do QG-2 roda só essa checagem: `--checagem <nome>`, com evidência e fingerprint próprios.
- **Recarga do banco local:** smoke que depende do banco e falha faz o QG reaplicar a carga oficial local uma vez (`ESTEIRA_PREPARAR_BANCO=1`, só banco desta máquina) e repetir esse smoke antes do `FAIL`; a evidência registra `recarga`.
- **Homologação:** `/homologar` recusa o roteiro final sem QG-2 de entrega em `PASS` com fingerprint conferido. Reutilizar QG-3 integral PASS válido; aceites intermediários não executam homologação integral.
- Críticos (como `smoke:authz`) seguem no QG-1 de cada ticket.

## O que você decide

- Somente decisões materiais ainda abertas; pacote aprovado não repete sabatina nem planejamento.
- Aprovação L3, termos do glossário e ADRs, que nascem como `PROPOSTA`.
- Homologação humana: `PENDING_HUMAN` só muda com o seu retorno.
- PR, merge e deploy humanos. Commit e push automático para develop após portões pelo publicador controlado.

## Comandos

```bash
npm run esteira:qg -- --perfil qg1 --demanda <id>              # executa as checagens
npm run esteira:qg -- --verificar-fingerprint --demanda <id>   # evidência ainda vale?
npm run esteira:qg -- --gatilho-qg2 --base-ticket <sha>        # o ticket exige QG-2 próprio?
npm run esteira:qg -- --checagem e2e-partida-2d --demanda <id> --base <sha>  # uma checagem só
npm run esteira:qg -- --perfil qg2 --entrega --demanda <id>    # fechamento de entrega
npm run esteira:qg -- --verificar-entrega --demanda <id>       # libera homologação e PR?
npm run esteira:validar       # skills, adaptador, espelhos e estado
npm run esteira:sincronizar   # regenera os espelhos de Codex e Cursor
npm run esteira:testar:validador     # só o validador (~2 min)
npm run esteira:testar               # hooks, QG, validador, publicador (~5 min)
npm run esteira:testar:orquestrador  # controlador EST-V3 suspenso (~11 min; o CI roda sempre)
bash scripts/verificar-local.sh <id> <base> qg1                       # ticket: banco e API locais + QG-1
bash scripts/verificar-local.sh <id> demanda qg2 qg3 --entrega --integral     # fechamento de entrega
npm run esteira:qg -- --construir --base <ref>                 # build registrado para o QG reaproveitar
npm run esteira:tela -- --rotas /f/oliveira --perfil admin  # capturas, console, axe, toque e movimento
```

| Resultado | O que fazer |
|---|---|
| `FAIL` | Ver a saída no JSON de evidência e corrigir a causa |
| `BLOCKED` | Suprir o requisito citado (Docker, API local, banco local) e repetir; `verificar-local.sh` prepara os três |
| `NOT_APPLICABLE` | Nada; o motivo está registrado |
| Fingerprint divergente | Repetir os perfis listados |

Smokes gravam no banco local. Dentro do QG, só rodam se API e banco forem locais.

`verificar-local.sh` roda só os perfis pedidos. Builda uma vez (`--construir`), e o QG registra a checagem `build` como `reaproveitado` quando base e fingerprint são os mesmos. Prepara o banco (generate, migrate, carga) só se `apps/api/prisma/`, o banco ou o contêiner mudaram desde a última vez; o hash fica em `.esteira-local/`, e `ESTEIRA_PREPARAR_BANCO=1` força. O `verificar-tela` reaproveita a API de pé e não prepara o banco de novo.

`verificar-tela` entra no QG-2 quando o diff toca a web e alguma rota de `telasPorArea` casa. Uma vez por máquina: `npx playwright install chromium` e `npm run db:seed -w @pef/api` (perfis fictícios). Capturas e `resumo.json` ficam em `docs/esteira/evidencias/<id>/telas/`, locais.

## Editar a esteira

1. Skills e subagentes: só em `.claude/`. Os espelhos são gerados.
2. O que é deste projeto: `docs/agents/*.md` e `esteira.config.json`.
3. `npm run esteira:sincronizar && npm run esteira:validar`, e então só os testes que o diff pede:

| O diff toca | Rodar |
|---|---|
| `.claude/skills`, `.claude/agents`, `docs/agents`, `AGENTS.md`, `CLAUDE.md`, `esteira.config.json`, tickets, estado | `npm run esteira:testar:validador` |
| `.claude/hooks`, `scripts/esteira/` (fora do controlador), `package.json` | `npm run esteira:testar` |
| `executar-bloco`, `sessoes`, `publicacao`, `orquestrado`, `ativacao`, `permissoes-sessao` em `scripts/esteira/` | `npm run esteira:testar` e `npm run esteira:testar:orquestrador` |

Rodar a suíte uma vez, depois da última edição. Falha: corrigir e repetir só o arquivo de teste que falhou (`node --test scripts/esteira/<arquivo>.test.mjs`). O CI roda as duas suítes.

**Busca:** usar a ferramenta Grep/Glob ou `git grep`, que respeitam o `.gitignore`. `grep -r` e `find` na raiz entram em `node_modules`, `docs/esteira/evidencias` e worktrees, e travam.

Depois de 2 ou 3 tickets, repita a medição de consumo: [MEDIR-CONSUMO.md](MEDIR-CONSUMO.md).

Operação bloqueada pelo hook: relatar o motivo, sem contornar. O publicador controlado é o fluxo autorizado de commit/push em develop.

## Levar para outro repositório

```bash
node scripts/esteira/exportar-kit.mjs <caminho-do-repositorio>
```

Depois, no destino, `/configurar-esteira`. O kit leva `.claude-plugin/plugin.json`, para virar plugin no futuro.
