# EST-V3 — F4: prova enxuta de pausa e retomada

Data: 2026-12-22. Autoridade: `F4-DECISAO-D06.md`. Base: `4bb6ad95b3f223aedaea11001e0253417cfd7de4` em `experimento/est-v3-langgraph`, com alterações não commitadas. Ambiente: Windows 11, Node 24.24.0, Claude Code 2.1.356.

## Situação

**A sessão real rodou em 2026-12-22, das 20:47 às 20:54, em uma única tentativa: pausou na dúvida, retomou com a resposta e terminou em `FIM`/`SUCESSO`.** A tentativa da D06 está usada. Não houve ciclo de correção.

**Aceita pelo Presidente em 2026-12-22 como prova de pausa e retomada, não de economia** (`F4-DECISAO-D07.md`).

| Aceite | Com sessão falsa | Com sessão real |
|---|---|---|
| 1. Chega à dúvida, o processo termina, nenhum Node aberto | PASS | PASS na dúvida e no término; zero Node conferido só depois do fim, não durante a pausa |
| 2. `responder` em outro processo retoma sem repetir a sessão | PASS | PASS: outro processo, 2 sessões distintas. O reinício do terminal não foi observado por mim |
| 3. Mesma resposta duas vezes não repete efeito | PASS | PASS: `SEM_PAUSA_ABERTA`, exit 2, nenhum arquivo alterado, continuam 2 sessões |
| 4. Relatório por sessão e papel: pacote, tokens, turnos, tempo | PASS | PASS |
| 5. Arquivos lidos fora do pacote | PASS com transcrição simulada | PASS como medição: 8 e 13 arquivos. O pacote não evitou releituras |
| 6. Até cerca de 500 linhas | 494 linhas em `src/enxuto/` | — |

Sobre o aceite 6: 17 linhas passam de 140 colunas, então o código é denso. O preparador do repositório descartável (170 linhas) fica em `test/enxuto/` e está fora da conta.

## Resultado da sessão real

Execução `2753cb65-c77c-4ec5-8894-dfb7adee4ebd`, em `_f4-prova-enxuta`, sem remoto e sem commit novo.

| | Sessão 1 | Sessão 2 | Total |
|---|---|---|---|
| Papel e resultado | DEV, `DUVIDA` | DEV, `SUCESSO` | |
| Pacote | 2.309 bytes | 2.509 bytes | |
| Tempo | 37 s | 2 min 45 s | 3 min 22 s |
| Turnos | 16 | 52 | 68 |
| Tokens de entrada / saída | 12 / 3.053 | 58 / 16.829 | 70 / 19.882 |
| Cache lido / criado | 219.927 / 35.885 | 797.027 / 86.664 | 1.016.954 / 122.549 |
| Custo informado pelo CLI | US$ 0,39 | US$ 0,98 | US$ 1,37 |
| Subagentes | nenhum | `revisor-especificacao`, `revisor-padroes`, `verificador` | |

- **Decisão:** opção 1, devolver `Olá!` sem nome. Está no ticket e no `atual.json` do repositório descartável, com `via: PRESIDENTE`.
- **Entrega:** `src/saudacao.mjs` e 4 testes. QG-1 e verificador PASS no mesmo fingerprint. Repeti `npm run test:afetados` depois: 5/5.
- **Encerramento:** lock liberado e nenhum processo Node aberto.

### Achados, sem correção

1. **O pacote não substituiu a leitura das fontes.** As duas sessões releram ticket, estado, requisitos, `projeto.md` e `esteira.config.json`, embora o pacote já traga o ticket, os trechos dos requisitos e a ficha. Não há execução de controle sem pacote: esta prova não demonstra economia.
2. **O requisito ficou desatualizado.** `docs/requisitos.md` ainda diz que SAU-02 "não tem regra". A resposta é gravada no ticket e no estado, não na fonte do requisito, e o pacote da sessão 2 levou os dois textos, que se contradizem. A sessão seguiu a decisão, mas isso é um risco em ticket real.

## Como rodar a prova

Roteiro usado; mantido como registro. Repetir `iniciar` seria outra tentativa e exige nova decisão.

No PowerShell, com o Presidente presente. A sessão real consome a cota do Claude.

```powershell
$pasta = "D:\projeto develop\Plataforma de evolução familiar"
$v3 = "$pasta\pef-est-v3-langgraph\scripts\esteira-v3"
node "$v3\test\enxuto\preparar-prova.ts" "$pasta\_f4-prova-enxuta"
Set-Location "$pasta\_f4-prova-enxuta"
node "$v3\src\enxuto\cli.ts" iniciar 01-saudacao
```

O comando imprime a pergunta, as opções e o id da execução, e termina. Fechar o terminal, abrir outro, definir `$pasta` e `$v3` de novo, voltar à pasta da prova e responder:

```powershell
node "$v3\src\enxuto\cli.ts" responder <execucao> <opcao>
```

Repetir a mesma linha comprova o aceite 3: a saída esperada é `SEM_PAUSA_ABERTA`. O relatório fica em `.esteira-local/enxuto/<execucao>/relatorio.json`. Qualquer outra saída `PARAR` encerra a prova: não repetir nem corrigir, só relatar.

## O que foi feito

- **`grafo.ts`:** `PREPARAR → DEV → CONFERIR → (ESPERAR_PRESIDENTE | FIM)`. Depois da resposta, de um parecer ou de uma dúvida que o desenvolvimento pode decidir, o grafo volta a PREPARAR para a sessão seguinte. Sem essa volta, o ticket não chegaria ao verificador.
- **`pacote.ts`:** pacote de até 12 KB; o da prova tem cerca de 2,5 KB. Também para se as linhas citadas não contiverem o ID, sinal de que a fonte mudou de lugar.
- **`medicao.ts`:** números do JSON da sessão e, da transcrição local do Claude Code, só caminhos lidos e nomes de subagentes.
- **`cli.ts`:** `iniciar` e `responder`. Recusa repositório com qualquer remoto. Neste repositório, `iniciar 04-cobrinha` parou em `REMOTO_PRESENTE`, sem efeito.
- **`nucleo.ts`:** porta para as regras de `scripts/esteira`: plano, resultado, faixa, CT curto, lock, prazos e árvore de processos. Nenhum arquivo existente mudou.

O executor é a sessão DEV. O verificador é acionado pela skill dentro dela, e `SUCESSO` exige QG-1 PASS e verificador PASS no mesmo fingerprint. O especialista só entra por CT curto, no tema dele, com até 2 pareceres.

## Checagens

| Checagem | Resultado |
|---|---|
| `npm run typecheck` | exit 0 |
| `npm run lint` | exit 0 |
| `test/enxuto.test.ts` | 11/11, 79 s |
| `test/isolamento.test.ts` (varre `src/`) | 5/5 |
| Processos Node da prova depois dos testes | nenhum |

Não rodei as demais suítes do pacote nem a suíte integral da esteira. As falhas da D05 continuam como estavam. Não houve verificação independente.

`FILA.md`, `atual.json` e `sessoes.mjs` não mudaram. Os testes criam repositórios Git temporários, com um commit de base em cada um, e os apagam no fim. Neste repositório não houve commit.

## Falhas reais no caminho

1. **`ARVORE_NAO_CONFIRMADA` em três testes e `LOCK_OCUPADO` em um quarto.** A foto da árvore de processos leva cerca de 2 s no Windows, e a sessão falsa terminava antes. A sessão falsa passou a durar 6 s, e a foto é repetida até 3 vezes se falhar. Uma sessão real que termine em menos de 2 s pararia por esse motivo.
2. **Typecheck e lint.** Um método fora do alvo ES2022 e globais não declarados na fixture. Corrigidos.
3. **Relatório sobrescrito.** Achado em revisão: a resposta repetida regravava o relatório da execução concluída. Corrigido e coberto por teste.
4. **Validador da esteira reprovou o repositório descartável.** Faltavam `test:afetados`, `fluxo`, `proximaAcao` e um ticket de fechamento. A fixture foi completada; o validador não mudou.

## Limites conhecidos

- **Leituras:** só a ferramenta Read é observada. Grep, Glob, comandos e o que o CLI carrega sozinho (`CLAUDE.md`, skills) não aparecem.
- **Tokens:** a soma por modelo (`modelUsage`) deve incluir os subagentes. A sessão real não confirmou isso: o relatório não separa os números por subagente.
- **Queda no meio da sessão, ou processo que não se confirma encerrado:** o lock fica em `.esteira-local/orquestrador/lock` do repositório descartável e nada retoma sozinho. Não há comando de recuperação nesta fatia.
- **Isolamento:** hooks e permissões são barreira de configuração, não física. Por isso a presença do Presidente é obrigatória nesta prova.
