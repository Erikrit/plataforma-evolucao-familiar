# 14t — Laboratório local e contrato de prova jogável

**Status:** COMPLETED — 22/12/2026: técnico (QG-1 PASS, revisão, verificador PASS); base 971a2da2dccf51f260f297ae7ce4be018492af5b. Commit `2b6b30e`.

**QG-1:** PASS — `sha256:f4b84c49b98ce40a04a9fd6ce721be7c45bca0f0d07c68fe6eb1c32793624852` (evidência anterior `sha256:4d5f1f72…` invalidada por divergência em `docs/esteira/FILA.md` e reexecutada).

**QG-2:** PENDENTE_ENTREGA

**Verificador:** PASS — sessão independente com shell conferiu fingerprint `sha256:f4b84c49…` e critérios; o subagente Cursor em Ask/readonly recusou `git status --short` e `--verificar-fingerprint` (bloqueio de ambiente, não de produto). Fingerprint reconfirmado após o commit `2b6b30e`.

**Bloqueado por:** 14b, 14n, 14p, 14q

**Condição de liberação:** predecessores COMPLETED; decisão GOV-JOG-21-05 aprovada.

**Risco:** medio (isolamento de build, motor/interface; sem DB ou API)

Fonte obrigatória: [Esteira especializada de jogos](../../ESTEIRA-JOGOS.md). Um ticket por sessão.

## Como usar (especialista / auditor)

```bash
npm run lab:jogos -w @pef/web
# http://127.0.0.1:3010/laboratorio/jogos
# Só gera fixtures: npm run lab:jogos -w @pef/web -- --gerar
# Smoke sem API/DB: npm run e2e:lab-jogos -w @pef/web
```

Dist isolado: `.next-lab`. Fixtures: `apps/web/.lab-jogos/amostras.json` (gitignored). Sem flag `PEF_LABORATORIO_JOGOS=1` a rota e `/amostras` respondem 404. Sessão independente: subir o lab, abrir deep-link `?jogo=&nivel=&fase=&variante=`, jogar no viewport móvel; evidência em `docs/esteira/evidencias/PILOTO-01/lab-jogos/`.

## Entrega e critérios

- [x] Arquitetura mínima: reutilizar CATALOGO_JOGOS_E5, configDoNivel, montarConteudoMotor, lib-fonte-api.mjs e dispatcher/tabuleiros existentes conforme HEAD; adapter de memória no limite de PartidaJogo, sem segunda engine. Provar que mesma lógica e estados são usados; se necessário, delimitar pequena costura e declarar lacuna.
- [x] Comando local documentado (preferir `npm run lab:jogos -w @pef/web`), loopback, dist/build separado, fixtures determinísticas fictícias, sem DB, login, API, PWA, SW, rede externa ou credenciais; prova de 404 e ausência de fixtures no build normal. Não criar infraestrutura adicional.
- [x] Índice e deep-link jogo/nível/fase/variante, 12 amostras F1/F8/F15 × 4, repetição/avanço e variante, um tabuleiro carregado sob demanda; mesma aparência, HUD, pausa, dicas e controles.
- [x] Playwright existente: smoke real de Cobrinha, Trilha e ao menos uma referência positiva; interação concreta, reinício, erros, viewport móvel. Testes focais de motor e isolamento; comprovar execução sem stack/DB.
- [x] Evidência estruturada por revisão/seed/caso/viewport/critério/resultado/ação, tempo e hash/referência; como especialista/auditor executam em sessão independente. Registrar comando e tempos; nenhum PASS sem execução. QG-1, revisão, verificador e QG-2 por gatilho vigente.
- [x] Governança avalia o laboratório antes de liberar os dois pilotos, sem pedir aprovação presidencial do método já autorizado. Não corrigir jogos aqui nem gerar 120 variantes.

## Decisões de implementação

- [costura] Adapter `clientePartida` + `hrefFase` em `PartidaJogo`; fixtures via `lab-jogos-montar.mjs` (catálogo + motores); UI em `/laboratorio/jogos` só com `PEF_LABORATORIO_JOGOS=1` e dist `.next-lab`.
- [lacuna] `ProvedorSessao` ainda monta no layout raiz (sem login); lab aborta API no e2e. SW do palco só em `NODE_ENV=production` — lab usa `next dev`.
- [lacuna adapter] Sem persistência nem conferência server-side de movimentos: `primeiraDescoberta` sempre true; `niveisLiberados` todos; `proximoNivel` null. Estrelas e expiração espelham `avaliarTentativa` / `acrescimoPercentual` de `regras-tempo.ts`. JQ2 de estado da Trilha no 14v.
- [sair] Com `hrefFase`, Sair usa `retorno` limpo (índice), sem reanexar query da partida.
- [layout] Filho flex da `.area` do palco (sem `position:fixed` no wrapper) para a moldura Pixi ocupar a janela.
- [tempo] Fixtures usam `tempoBaseDaFase` + `limiteDaTentativaMs` (mesmas regras do serviço); mapa só lista F1/F8/F15.
- [evidência e2e] `e2e-lab-jogos-2026-12-22T00-49-33-139Z.json` · sha256:beda6c3c586d6dab031747e5f6ff78116ddb6476ef8aad0a471a6715f1bdf5e9 (Cobrinha jogada+reinício; Trilha efeito na descrição+reinício; Memória carta fecha no reinício; 320 px; build normal 404 e fixtures fora do standalone).
- [isolamento] Rota lê `PEF_LAB_JOGOS_AMOSTRAS`; `outputFileTracingExcludes` de `.lab-jogos`. Prova: `next build` sem flag em `.next-lab-404`.
- [governança L2] ACEITO como ferramenta (Diretor), com cauda/seta Cobrinha transferida ao 14u; JQ2 de estado da Trilha no 14v. Auditor jogou F1/F8/variante; layout rechecado (canvas 355×676).

## Conclusão

- Fingerprint QG-1: `sha256:f4b84c49b98ce40a04a9fd6ce721be7c45bca0f0d07c68fe6eb1c32793624852` (`docs/esteira/evidencias/PILOTO-01/qg1-2026-12-22T12-22-46-747Z.json`); e2e `sha256:beda6c3c586d6dab031747e5f6ff78116ddb6476ef8aad0a471a6715f1bdf5e9`; verificador PASS. QG-2 PENDENTE_ENTREGA. Libera 14u e 14v.

**mensagemCommit:**

```
feat(jogos): laboratório local isolado para prova jogável

O laboratório sobe em loopback com as mesmas partidas e tabuleiros, 12 amostras por jogo e 404 no build normal, sem API nem banco.
```
