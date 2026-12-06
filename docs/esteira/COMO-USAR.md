# Como usar a esteira

Comece por `/esteira` com a demanda em uma frase. Ela lê o estado, classifica e recomenda o próximo passo; você decide.

**Na fase V2 atual:** antes de executar tickets, conferir a [fila integrada](PLANO-UNIFICADO-V2.md). Não seguir comandos antigos no fim das specs: alguns tickets estão concluídos, cancelados, absorvidos ou transferidos. **V2-PALCO 02 está COMPLETED**; o próximo é o 01B. O encerramento QG-3 da versão na VPS pertence somente a V2-EXPERIENCIA 07.

## Fluxos

| Demanda | Caminho |
|---|---|
| Correção com causa conhecida | `/esteira` → `/implementar` → `/homologar` se houver validação humana |
| Correção com causa desconhecida | `/esteira` → `/implementar` (usa `diagnosticar`) → `/homologar` se for o caso |
| Melhoria aprovada e delimitada | `/esteira` → `/implementar` |
| Nova funcionalidade ou módulo | `/esteira` → `/sabatina` → `/planejar` → `/implementar` por ticket → fechamento de entrega (QG-2, e QG-3 se fechar módulo) → `/homologar` |
| Refatoração | `/melhorar-arquitetura` → `/planejar` → `/implementar` |
| Só validar | `/esteira` → `/homologar` |
| Fim de sessão | `/passagem` e, se houve tropeço, `/retro` |
| Outro repositório | `exportar-kit.mjs` → `/configurar-esteira` |

Da sabatina aos tickets, fique na mesma sessão. Cada ticket começa em sessão nova: rode `/clear` ao fim do `/implementar`. Um segundo `/implementar` na mesma sessão é bloqueado pelo hook `um-ticket-por-sessao`.

Dentro do `/implementar`: `tdd` → QG-1 → `revisao-codigo` → correções (QG-1 de novo só se o código mudou) → `verificador`, uma vez → conclusão com `qg2: PENDENTE_ENTREGA`. Se o verificador der `FAIL`: correção, QG-1 e verificador sobre o delta; `revisao-codigo` de novo só se a correção tocar arquivos fora dos já revisados.

**QG-2 por entrega.** Build, testes e smokes de área rodam uma vez por entrega, não a cada ticket:

- **Fechamento:** só no ticket com a linha `**Fecha entrega:** sim` (o de homologação ou regressão da demanda), ou quando você pedir (`/implementar fechamento de entrega <id>`). Roda `qg2 --entrega` sobre o diff inteiro desde `referenciaBase`, e `qg3 --entrega` se fechar módulo. `PASS` marca todos os tickets com `qg2: PASS` e o fingerprint da entrega; `FAIL` vira ticket de correção pela triagem. O agente não deduz o fechamento por ser o último ticket aberto.
- **Exceção no ticket:** se o diff do ticket casar com `qg2NoTicket` (esquema, migrações, carga oficial, autenticação, autorizações), o QG-2 roda no próprio ticket, antes do verificador. Texto do ticket pedindo QG-2 não basta; o validador acusa essa linha em ticket aberto.
- **Checagem avulsa:** critério de aceite que cita um smoke ou e2e do QG-2 roda só essa checagem: `--checagem <nome>`, com evidência e fingerprint próprios.
- **Recarga do banco local:** smoke que depende do banco e falha faz o QG reaplicar a carga oficial local uma vez (`ESTEIRA_PREPARAR_BANCO=1`, só banco desta máquina) e repetir esse smoke antes do `FAIL`; a evidência registra `recarga`.
- **Homologação:** `/homologar` recusa o roteiro sem QG-2 de entrega em `PASS` com fingerprint conferido.
- Críticos (como `smoke:authz`) seguem no QG-1 de cada ticket.

## O que você decide

- Respostas da sabatina, costuras e divisão em tickets.
- Aprovação L3, termos do glossário e ADRs, que nascem como `PROPOSTA`.
- Homologação humana: `PENDING_HUMAN` só muda com o seu retorno.
- Commit, push, PR, merge e deploy, usando a `mensagemCommit` entregue.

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
npm run esteira:testar        # hooks, QG e validador
bash scripts/verificar-local.sh <id> <base> qg1                       # ticket: banco e API locais + QG-1
bash scripts/verificar-local.sh <id> origin/develop qg2 --entrega     # fechamento de entrega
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
3. `npm run esteira:sincronizar && npm run esteira:validar && npm run esteira:testar`.

Depois de 2 ou 3 tickets, repita a medição de consumo: [MEDIR-CONSUMO.md](MEDIR-CONSUMO.md).

Operação bloqueada pelo hook: execute você mesmo no terminal, se for o caso. Um comando que apenas cita a operação também é bloqueado.

## Levar para outro repositório

```bash
node scripts/esteira/exportar-kit.mjs <caminho-do-repositorio>
```

Depois, no destino, `/configurar-esteira`. O kit leva `.claude-plugin/plugin.json`, para virar plugin no futuro.
