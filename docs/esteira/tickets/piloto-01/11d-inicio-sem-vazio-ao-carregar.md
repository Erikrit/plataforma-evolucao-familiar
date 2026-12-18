# 11d — Início sem estado vazio durante o carregamento

**Status:** READY

**Bloqueado por:** 11c

**Condição de liberação:** 11c concluído. Ticket proposto no relatório do 11c e aberto pelo humano em 18/12/2026.

**Referência:** [relatório 11c](regressao-11c/RELATORIO.md) (seção "Ticket proposto"), PIL-P02-03 e PIL-P02-04.

**O que entregar:** ao abrir o Início, quem usa vê "Carregando…" até a resposta do Início chegar, e não "Nenhuma pessoa por aqui ainda". O vazio verdadeiro (família sem pessoas) continua aparecendo. Se a carga do Início falhar, a tela mostra só o erro, sem o vazio junto. Assim também some o deslocamento de 0,033 que a modernização trouxe ao Início.

**Costura:** provedor de sessão (`apps/web/src/componentes/contexto-sessao.tsx`) expõe um sinal de Início carregado (proposta: `inicioCarregado`); o painel (`painel-fundacao.tsx`) usa esse sinal para escolher entre carregando, erro, vazio e cartões. Testes de componente nos quatro estados; medição de CLS e estados com os scripts de `regressao-11c/scripts/` (`estados.mjs`, `cls.mjs`).

**Risco:** médio. O provedor de sessão também carrega contextos, acessos e autorizações: não mudar chamadas, permissões nem o que cada perfil vê.

## Critérios

- [ ] PIL-P02-04 — Entre a sessão confirmada e a resposta do Início, nenhum estado vazio aparece; aparece o estado de carregamento.
- [ ] PIL-P02-04 — Família sem pessoas continua mostrando o vazio verdadeiro; falha na carga mostra só o erro.
- [ ] PIL-P02-04 — CLS do Início medido pelo mesmo método do 11c (`cls.mjs`, 3 rodadas) não maior que o da V2 (0,000) ou justificado.
- [ ] PIL-P02-03 — Mesmas chamadas de API, acessos e autorizações; recarregar o Início (`recarregarInicio`) e trocar de sessão seguem funcionando; smokes de autorização ficam para o QG-2 do 19.

## Execução no Claude Code

Um ticket por sessão. /implementar este ticket (tdd, QG-1, revisao-codigo, verificador). Commit/push controlados para develop após portões; PR, merge e deploy humanos.
