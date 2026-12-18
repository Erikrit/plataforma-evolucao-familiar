# 12 — Revisar protótipo de Canais do Jardim

**Status:** COMPLETED — 18/12/2026, base 164e953a127c8ed202d580e774fbc7ff0a12cdc4; aceite humano da revisão v1 (sha256 060e40901ac5…) em 18/12/2026, jogada no celular, decisões 1–5 na opção da v1; QG-1 PASS (sha256:a4222e5f6e406584ad2e5eb9097ceafad1709717ae5f678405d42567c8ac350f, refeito após o registro do aceite); revisão 2 eixos; verificador PASS; publicado em 4ead912.

**QG-2:** PENDENTE_ENTREGA

**Protótipo:** [prototipo-12/Canais-do-Jardim-revisao-v1.html](prototipo-12/Canais-do-Jardim-revisao-v1.html) (revisão v1, sha256 060e40901ac5f91243c0615e806dddc99e66423c8a05547789bdc5eecca6ff8b) · [registro, antes/depois, decisões e roteiro](prototipo-12/PARECER.md)

**Bloqueado por:** 06

**Condição de liberação:** 06 concluído (régua e controles comuns verificados).

**Risco:** medio

**Costura:** protótipo jogável isolado a partir de referência aprovada, sem alterar aplicativo ou catálogo.

## O que entregar

Revisar a mecânica de Canais conforme [registro original](../v2-curadoria/01-canais-do-jardim.md): girar trechos, encaminhar água, representar bifurcações, comportas, reservatório limitado e efeitos visíveis. Preservar o que foi aprovado. Revisar desafios e interação no celular, apresentar a nova versão para aceite humano e registrar referência reprodutível no repositório. Não implementar no catálogo antes do aceite.

## Critérios

- [x] PIL-P04-01 — Protótipo revisado possui exemplos gradualmente mais complexos, montagem editável, retorno compreensível e alternativas resolúveis. A "ordem de abertura das comportas" do registro original não foi modelada como ordem no tempo; aceito em 18/12/2026 como escolha de quais comportas ficam abertas (decisão 1 do PARECER).
- [x] PIL-P04-03 — Toque, área útil, visual/controles, auxílio sob demanda, alternativas acessíveis e ativos licenciados coerentes com padrão vigente.
- [x] PIL-P04-01 — Aceite humano explícito da revisão jogável registrado; não aceitar automaticamente a versão antiga como revisão nova. aprovada pelo humano em 18/12/2026, no celular — [PARECER](prototipo-12/PARECER.md#aceite-humano--18122026).

## Evidências

- `node --test docs/esteira/tickets/piloto-01/prototipo-12/verificar-canais.mjs` com `CANAIS_NAVEGADOR=1`: 8/8 PASS. Motor: 6 fases resolúveis pelo solucionador, nenhuma resolvida de início; fases 1–2 idênticas às aprovadas; comporta obrigatória (3), reservatório decisivo (4: 3 montagens sem limite, 1 com), três canteiros com reservatório justo (5), duas soluções (6); dica 1º nível sem destaque, 2º nível converge à vitória nas 6 fases.
- Navegador (Playwright + axe-core): 320×640, 390×844, 1280×800 e 740×360 × 6 fases: 0 violações WCAG 2.2 AA, 0 alvos < 44 px, 0 rolagem horizontal, 0 erros de console; partida jogada por toque nas 6 fases com movimento reduzido; montagem editável após teste; teclado (Enter, setas); Como jogar sem consumir dica.
- Arte vetorial própria no arquivo, sem rede (PAL-09); 34,8 kB (PAL-10).
- Revisão 2 eixos: Padrões 0 violações (julgamento de duplicação solução→toques corrigido: regra única `toques` no motor, usada pela bancada e pelo verificador); Especificação sem ausência, gatilho da água e ordem das comportas levados às decisões 3 e 1.
- Não verificado: leitor de tela real, aparelho físico, texto 200% e compreensão da criança — no roteiro de aceite.

## mensagemCommit

Publicação técnica: 4ead912. Registro do aceite:

```
docs(jogos): registra aceite da revisão v1 de Canais do Jardim

Revisão jogada no celular e aprovada sem correções; decisões 1 a 5
ficam na opção da v1 e as seis fases orientam a integração do ticket 13.
```

## Execução no Claude Code

Um ticket por sessão. /implementar este ticket (tdd, QG-1, revisao-codigo, verificador). Commit/push controlados para develop após portões; PR, merge e deploy humanos.
