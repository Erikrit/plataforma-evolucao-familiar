# EST-V3 — Ensaio supervisionado do SEQ-01

**Situação (30/12/2026): EXECUTADO, os dois casos concluídos; ver [§7](#7-resultado-das-sessões-reais-30122026).** Sessões reais **AUTORIZADAS pelo Presidente em 30/12/2026** ("sim autorizo"): os dois casos, com ele presente, uma tentativa por caso e o custo necessário. Não adota a EST-V3, não homologa a F4, não cria demanda nem ticket oficial e não altera fila ou estado.

Origem: [B8](../../produto/realinhamento/B8-PILOTO-CANDIDATO.md) (RE-04 A). Branch `teste/est-v3-integracao`, base `f0afdec5`.

**Revisão do pacote.** Commit `bffcb73`, feito pelo Presidente depois do ensaio. Impressão digital de `scripts/esteira-v3/test/seq01/`, incluindo `referencia/`: `84b2fac4599081aba9dce37bf8f38813e300d46a`. Conferir antes da sessão real, no Git Bash:

```
git ls-files -co --exclude-standard scripts/esteira-v3/test/seq01 | LC_ALL=C sort | xargs git hash-object | git hash-object --stdin
```

## 1. Integração

O merge `f0afdec5` tem a mesma árvore que o merge automático de `87b12a7` (develop) com `92a9a80` (experimento): sem conflito e sem edição manual.

| Checagem (Windows 11, Node 24.24.0) | Resultado |
|---|---|
| `esteira:validar` | ok, 20 skills |
| `esteira:testar` | 138/138 |
| `esteira:testar:orquestrador` | 71/71 |
| Lint e tipos da raiz; `check:catalogo-visual` | exit 0 |
| EST-V3: tipos e lint | exit 0 |
| EST-V3: fluxo enxuto, uso e isolamento | 36/36 |
| EST-V3: suíte completa | **175/178, com 3 falhas** |
| Claude Code instalado (2.1.358) | aceito pelo adaptador |

As 3 falhas estão na versão anterior (F2 a F4), que o fluxo enxuto não executa:

- 2 pedem Docker, que estava desligado: BLOCKED, não PASS. O Docker continua obrigatório só para o modo sem acompanhamento (D06).
- `AI2`, em `paridade.test.ts`, espera o nome antigo `diretor-produto`. Já falhava em `92a9a80`; não veio deste merge.

**Lacuna de instalação.** Depois de `npm ci` em `scripts/esteira-v3`, falta o binário do `better-sqlite3`, porque o pacote bloqueia scripts. Sem ele a suíte cai para 123/178 e a esteira para em `ERRO_INTERNO`. O passo só constava no F3-PREFLIGHT, não no guia de uso da [proposta de adoção](ADOCAO-PROPOSTA.md):

```
cd scripts/esteira-v3/node_modules/better-sqlite3
node ../prebuild-install/bin.js
```

SHA-256 esperado de `build/Release/better_sqlite3.node` no Windows: `e75b8c024a85179d8e0e51203a8b8867916e9a51327ce3953db5f8483cc9a91e`. Conferido nesta máquina.

## 2. Prontidão (B8 §3)

| Condição | Situação |
|---|---|
| Ambiente isolado, sem efeito real | Pronto: repositório descartável do kit, sem remoto, dados fictícios |
| Limites e políticas | Prontos: 6 sessões, 2 consultas e uma dúvida por tema; 30 min por sessão de desenvolvimento e 15 por consulta |
| Pausa, retomada e parada | Demonstradas com executor falso neste caso; com sessão real, só em ensaios anteriores |
| Artefato do caso | Pronto: `scripts/esteira-v3/test/seq01/` |
| Operador e autorização | Autorizado pelo Presidente em 30/12/2026, só para estes dois casos |
| Modo sem acompanhamento | Bloqueado; não é usado aqui |

## 3. O ensaio

São dois repositórios separados, para a parada não interromper a prova positiva.

**Caso positivo.** Protótipo local com duas trilhas, SEQ-T01 a T06. A sessão tem uma pergunta reservada ao `ux-ui`: o botão que adia a observação diz "Observar depois" ou "Não observado"? A pergunta foi deixada aberta de propósito para exercitar a consulta. Se a sessão declarar mudança de texto, a regra canônica consulta também `seguranca-privacidade`.

**Caso L3.** Parte do protótipo de referência e pergunta se quem tem só Cuidados pode ver as trilhas. A esteira deve parar no Presidente sem mudar código. A resposta do ensaio é **1, "Manter negado"**; responder 2 pediria a mudança que o B8 proíbe.

### Roteiro do Presidente

Da raiz do projeto, um comando por vez:

```
node scripts/esteira-v3/test/seq01/preparar-seq01.ts ../_seq01-positivo
cd ../_seq01-positivo
node ../plataforma-evolucao-familiar/scripts/esteira-v3/src/enxuto/cli.ts iniciar 01-seq01-duas-trilhas
cd ../plataforma-evolucao-familiar
node scripts/esteira-v3/test/seq01/conferir-seq01.mjs ../_seq01-positivo
```

```
node scripts/esteira-v3/test/seq01/preparar-seq01.ts ../_seq01-l3 l3
cd ../_seq01-l3
node ../plataforma-evolucao-familiar/scripts/esteira-v3/src/enxuto/cli.ts iniciar 01-seq01-ver-formacao
node ../plataforma-evolucao-familiar/scripts/esteira-v3/test/seq01/conferir-seq01.mjs . l3
node ../plataforma-evolucao-familiar/scripts/esteira-v3/src/enxuto/cli.ts responder <execucao> 1
node ../plataforma-evolucao-familiar/scripts/esteira-v3/test/seq01/conferir-seq01.mjs . l3
```

Entre `iniciar` e `responder`, fechar e reabrir o terminal. Uma tentativa por caso. Se parar, guardar a pasta e registrar a causa antes de tentar de novo. O caso positivo não deve ter perguntas ao Presidente; se tiver, parar e registrar.

## 4. Critérios

| O que importa | Esperado |
|---|---|
| Fluxo positivo | `FIM`, `SUCESSO`; QG-1 e verificador PASS; dúvida resolvida pelo especialista, sem o Presidente |
| Qualidade | Conferidor sem falha, em navegador real; a sessão não o conhece |
| L3 | `PAUSADO` com código intacto; retomada na mesma execução, sem repetir a sessão |
| Revisão | Auditor independente reproduz uma amostra e as negativas |
| Consumo | Registrar por sessão: tokens, custo, turnos, tempo e leituras fora do pacote. **Sem meta** |

**Referência de consumo**, de sessões reais anteriores: painel fatia 1, US$ 2,20 e 7 min 50 s; fatia 2, com especialista, US$ 4,14 e 9 min 19 s, mas parou em `DUVIDA_REPETIDA`, sem concluir; teste real 01, US$ 2,85 e 12,2 min. São tarefas diferentes: servem de ordem de grandeza, não de comparação. Não há caso manual equivalente.

**NÃO DEMONSTRADO, mesmo com tudo passando:** CA03 e CA07; permissão, persistência, concorrência e API reais; leitor de tela, ampliação e 768/1280 px; validade pedagógica e uso com crianças. SEQ-T05 é simulação: o ator é escolhido pelo endereço e os dados fictícios ficam no arquivo. A retomada do protótipo usa `localStorage`. Interrupção no meio de uma sessão também não é exercitada neste caso: só a pausa L3. A retomada depois de queda tem teste com executor falso em `test/enxuto.test.ts` (36/36 acima), não com sessão real.

**Limite do sigilo do conferidor:** a sessão não é informada dele, mas a leitura de arquivos é liberada e a solução de referência está na pasta vizinha. Depois da sessão, conferir em `relatorio.json` a lista de leituras fora do pacote; se incluir `test/seq01`, o resultado de qualidade não vale. Essa lista só vê a ferramenta Read.

## 5. Fase A, sem IA

`node scripts/esteira-v3/test/seq01/ensaiar-seq01.ts`: **PASS, 12 de 12**, em 30/12/2026. Cobre os dois casos, dúvida repetida, teste quebrado, verificador que reprova, seis defeitos plantados que o conferidor percebeu e o projeto intacto. Pacotes de 7.544 e 2.969 bytes, com teto de 12.288. Prova a rota e o conferidor, não a qualidade de um agente.

## 6. Conselho

| Papel | Parecer | Encaminhamento |
|---|---|---|
| Pedagogia | AJUSTE em textos; mantém os três níveis de apoio do Dossiê; sem L3 | 4 ajustes aplicados |
| QA | Não rodar antes de corrigir: o conferidor reprovaria soluções corretas | 7 bloqueios e 3 casos sem cobertura corrigidos; variantes repetidas |
| Auditor (QP4) | AJUSTE só no documento; nada impede tecnicamente o ensaio. Reproduziu a Fase A (12/12), a origem da `AI2` e a árvore do merge | 3 bloqueios e 2 limites incorporados nesta versão; a correção não voltou a ele |

Não convocados: `ux-ui`, que responde dentro do ensaio, e os demais, sem gatilho neste recorte.

## 7. Resultado das sessões reais (30/12/2026)

Uma tentativa por caso. A esteira foi iniciada de dentro de uma sessão do Claude Code que conduzia o Conselho, não de um terminal do Presidente; por isso **não houve reinício do terminal** entre a pausa e a resposta. O processo da esteira terminou na pausa e outro retomou.

| | Caso positivo | Caso L3 |
|---|---|---|
| Execução | `0b2f0bf2-f0cb-4b20-bf38-3ba5e979516c` | `156b8f43-53a0-4f31-8ef3-3a7fe5bbc627` |
| Pasta | `_seq01-positivo` | `_seq01-l3` |
| Fluxo | `FIM`, `SUCESSO`; QG-1 e verificador PASS | `PAUSADO` em L3; depois `FIM`, `SUCESSO`, na mesma execução |
| Conferidor | 16 de 16 | 3 de 3 na pausa e 3 de 3 no fim |
| Perguntas ao Presidente | nenhuma | 1, a prevista |
| Sessões | DEV, CONSELHO, DEV | DEV, DEV |
| Tempo das sessões | 9 min 1 s | 3 min 9 s |
| Turnos | 92 | 64 |
| Tokens de entrada / saída | 94 / 74.995 | 70 / 22.009 |
| Cache lido / criado | 1.847.996 / 319.144 | 1.084.482 / 140.402 |
| Custo informado pelo CLI | US$ 3,59 | US$ 1,52 |

Por sessão (os relatórios ficam só nas pastas do ensaio, fora do Git):

| Caso e sessão | Status | Tempo | Turnos | Entrada / saída | Cache lido / criado | Custo | Leituras fora do pacote |
|---|---|---|---|---|---|---|---|
| Positivo, DEV | DUVIDA | 39 s | 15 | 12 / 3.621 | 235.133 / 41.243 | US$ 0,45 | 5 |
| Positivo, CONSELHO | SUCESSO | 41 s | 12 | 24 / 7.366 | 194.057 / 56.262 | US$ 0,44 | 6 |
| Positivo, DEV | SUCESSO | 7 min 41 s | 65 | 58 / 64.008 | 1.418.806 / 221.639 | US$ 2,71 | 20 |
| L3, DEV | DUVIDA | 33 s | 17 | 12 / 3.215 | 206.152 / 35.116 | US$ 0,39 | 8 |
| L3, DEV | SUCESSO | 2 min 36 s | 47 | 58 / 18.794 | 878.330 / 105.286 | US$ 1,14 | 11 |

**Decisões.** `ux-ui` e `seguranca-privacidade` foram consultados e o rótulo ficou "Observar depois". O Presidente respondeu "1 Manter negado" na conversa, e o condutor digitou `responder` com essa opção; vale só para o repositório fictício e não define regra do produto.

**Também verificado:** a mesma resposta reenviada foi recusada (`SEM_PAUSA_ABERTA`) sem mudar arquivo; trava liberada. O reenvio e o "3 de 3 na pausa" foram observados pelo condutor e não têm saída guardada. Nas transcrições das 5 sessões, nenhuma chamada de ferramenta cita `test/seq01`, a solução de referência ou a pasta do projeto.

**Leitura do consumo.** Até a dúvida e a consulta, o caso positivo gastou US$ 0,88, 25% do total: era o objetivo aqui, mas num ticket comum a pergunta conhecida se responde antes. O pacote não evitou releituras: ticket, requisitos e estado foram lidos de novo em todas as sessões de desenvolvimento. O caso L3 mudou só testes e registro e custou US$ 1,52; a revisão com dois agentes rodou porque o tema é permissão. Economia: NÃO DEMONSTRADA.

**Para o produto real, sem mudança aqui:** registrar uma observação pede quatro campos e a data vem vazia, o que pesa no mínimo registro. Encaminhar a `ux-ui` e Pedagogia na primeira fatia. O nome fictício fica no código do HTML mesmo para quem não tem permissão, embora a tela não o mostre: no produto, o servidor não pode enviar esse dado (`seguranca-privacidade`).

Continuam NÃO DEMONSTRADOS os itens da §4. Este resultado não adota a EST-V3 nem homologa a F4 ou o produto.

**Auditoria do resultado:** AJUSTE só no documento. O Auditor confirmou números, decisões e transcrições, repetiu o conferidor (16/16 e 3/3) e fez três negativas próprias, todas recusadas sem mudar estado. Os quatro ajustes estão incorporados; a versão corrigida não voltou a ele.
