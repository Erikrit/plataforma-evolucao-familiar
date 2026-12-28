# 11d — Início sem estado vazio durante o carregamento

**Status:** COMPLETED — 18/12/2026, base 924430ca10e6433f2c79b9a7e16aeee5893d322d; QG-1 PASS; verificador PASS

**Bloqueado por:** 11c

**Condição de liberação:** 11c concluído. Ticket proposto no relatório do 11c e aberto pelo humano em 18/12/2026.

**Referência:** [relatório 11c](regressao-11c/RELATORIO.md) (seção "Ticket proposto"), PIL-P02-03 e PIL-P02-04.

**O que entregar:** ao abrir o Início, quem usa vê "Carregando…" até a resposta do Início chegar, e não "Nenhuma pessoa por aqui ainda". O vazio verdadeiro (família sem pessoas) continua aparecendo. Se a carga do Início falhar, a tela mostra só o erro, sem o vazio junto. Assim também some o deslocamento de 0,033 que a modernização trouxe ao Início.

**Costura:** provedor de sessão (`apps/web/src/componentes/contexto-sessao.tsx`) expõe um sinal de Início carregado (proposta: `inicioCarregado`); o painel (`painel-fundacao.tsx`) usa esse sinal para escolher entre carregando, erro, vazio e cartões. Testes de componente nos quatro estados; medição de CLS e estados com os scripts de `regressao-11c/scripts/` (`estados.mjs`, `cls.mjs`).

**QG-2:** PENDENTE_ENTREGA (fechamento no 19)

**Fingerprint QG-1:** sha256:e5b49794b8d48e3326d9a19b1f391091d3dff7614a5398b0c789d883dea3e377 (verificador PASS sobre sha256:97b83437…; delta só documental)

**Risco:** médio. O provedor de sessão também carrega contextos, acessos e autorizações: não mudar chamadas, permissões nem o que cada perfil vê.

## Critérios

- [x] PIL-P02-04 — Entre a sessão confirmada e a resposta do Início, nenhum estado vazio aparece; aparece o estado de carregamento.
- [x] PIL-P02-04 — Família sem pessoas continua mostrando o vazio verdadeiro; falha na carga mostra só o erro.
- [x] PIL-P02-04 — CLS do Início medido pelo mesmo método do 11c (`cls.mjs`, 3 rodadas) não maior que o da V2 (0,000) ou justificado.
- [x] PIL-P02-03 — Mesmas chamadas de API, acessos e autorizações; recarregar o Início (`recarregarInicio`) e trocar de sessão seguem funcionando; smokes de autorização ficam para o QG-2 do 19.

## Execução no Claude Code

Um ticket por sessão. /implementar este ticket (tdd, QG-1, revisao-codigo, verificador). Commit/push controlados para develop após portões; PR, merge e deploy humanos.

## Decisões de implementação

- [costura] `estadoInicio()` em `lib/inicio.ts` (função pura, testada) decide carregando, erro, vazio ou conteúdo; o painel só a consulta. Sem biblioteca de teste de componente no projeto: os quatro estados têm teste unitário e verificação no navegador.
- [CLS] A hipótese do 11c (o vazio causa o 0,033) não se confirmou: com "Carregando…" na coluna principal o deslocamento seguia igual, porque "Para acompanhar" ficava logo abaixo dele e descia quando os dados chegavam. Enquanto carrega, o painel mostra só a saudação e "Carregando…", sem a grade; as duas colunas entram juntas.
- [erro] `aplicarInicio` limpa `erroSessao` ao ter sucesso (o aviso de uma carga que falhou não vale mais). `entrarNaSessao` grava `erroSessao` se a carga do Início falha na entrada: sem isso, o Início aberto depois ficaria em "Carregando…" sem fim, porque o efeito de carga é pulado para o usuário recém-entrado. `recarregarInicio` com falha segue como antes (quem chama trata o erro).

## Evidências

Build de produção na :3000, API local :3001, seed fictício `oliveira` (Responsável), 390×844, CPU 4×.

- Teste: `node --test scripts/inicio.test.mjs` — 11 pass (4 novos: carregando, vazio verdadeiro, erro carregado ou não, conteúdo).
- CLS do Início, `regressao-11c/scripts/cls.mjs`, 3 rodadas: **0,000 / 0,000 / 0,000** (antes: 0,0328, fonte "Para acompanhar"; V2: 0,000).
- Sequência em 6 carregamentos: "Carregando…" → "Escolha o acompanhamento"; "Nenhuma pessoa" nunca aparece.
- `regressao-11c/scripts/estados.mjs`: Início carregando = saudação + "Carregando…"; erro = saudação + aviso, sem vazio.
- Resposta do Início interceptada com `cartoes`, `contextos` e `destaques` vazios: "Pessoas" + "Nenhuma pessoa por aqui ainda" + Gerenciar família.
- Rede: só `GET /me` e `GET /familias/{id}/inicio`, como antes. Saídas brutas ficaram locais, fora do Git.

## mensagemCommit

```
fix(inicio): carregando no lugar do vazio falso enquanto o Início chega

O Início mostra "Carregando…" até a resposta chegar, o vazio só para família sem
pessoas e a falha só com o aviso. Sem a grade durante a carga, o CLS do Início
volta a 0,000 (era 0,033).
```
