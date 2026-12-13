# V2 — Experiência: textos, visual, erros em Cuidados e celebração dos jogos

**Demanda:** `V2-EXPERIENCIA` · **Tipo:** melhoria de UX e visual · **Origem:** humano (testes da V1) · **Status reconciliado em 2026-12-05:** 01–06, 08 e 11–16 **COMPLETED tecnicamente**. 06, 08 e 16 ainda têm verificações humanas em aparelho **PENDING_HUMAN**. 07 **PENDING**, agora fechamento único após V2-PALCO 07 **e** V2-JOGOS-2D 07. Propostos 09/10 não estão aprovados como implementação. [Ordem única](../../PLANO-UNIFICADO-V2.md).
**Aprovação:** L3 APROVADA em 2026-12-04. O responsável aprovou o protótipo do canvas *PEF V2 — Proposta visual* com o pedido de som só nas comemorações.

**Fontes:**
- [Guia de Experiência v2.5](../../../ux-ui/GUIA-DE-EXPERIENCIA.md): §2 Identidade Família Viva e §5 Regras da V2.
- [Módulo 02 §12](../../../modulos/02-cuidados-vovo/ESPECIFICACAO.md) (CUI-V2).
- [Módulo 03 §16](../../../modulos/03-desenvolvimento-laurinha/ESPECIFICACAO.md) (JOG-V2).

**Quando:** liberada em 2026-12-04. A `M1-CORRECOES-2911` foi homologada pelo responsável, e o fechamento dela (ticket 04, QG-3 na VPS) passou para o ticket 07 desta demanda. Um ticket por sessão.

## Problema

Nos testes, o aplicativo foi descrito como "sem vida": cores opacas, pouca interação e jogos sem fundo nem comemoração que chame a atenção da criança. As contagens erram o plural ("1 estrelas", "1 dias", "1 pessoas"). Em Cuidados, o erro de validação aparece no topo da página, fora da vista, e no caso de horários repetidos a mensagem nem diz qual é o problema.

## Solução

- Identidade Família Viva: cor por pessoa e por área, Baloo 2 nos títulos e Atkinson Hyperlegible no corpo, cartões e botões mais tocáveis.
- Erros de validação em pop-up onde a pessoa está, começando por Medicamentos, com mensagem específica para horários repetidos.
- Comemoração de fase e de trilha nos jogos, com som só nelas.
- Singular e plural corretos em todo o aplicativo.

**Decisão de 13/12/2026:** V2 reprovada pelo Produto. O [ticket 07](07-homologacao.md) foi transferido ao [PILOTO-01 19](../piloto-01/19-fechamento-piloto.md); QG-3 e aceite final ficam para a nova versão após as correções. Não executar homologação separada nem considerar concluído por aceite.

## Tickets

| Ticket | Entrega | Status | Depende de |
|---|---|---|---|
| 01 | Singular e plural | COMPLETED | — |
| 02 | Tema Família Viva (tokens, fontes, cor por pessoa, Início e navegação) | COMPLETED | — |
| 03 | Erros de validação em pop-up e horários repetidos (Cuidados) | COMPLETED | 02 |
| 04 | Catálogo vivo e comemorações dos jogos, com som | COMPLETED | 02 |
| 05 | Usabilidade das telas de Cuidados: diagnóstico para aprovação | COMPLETED | 03 |
| 06 | Arquivos dos exames: encontrar e baixar, sem visualizar na aplicação | COMPLETED | 05 (ordem da fila) |
| 07 | **Fechamento transferido para PILOTO-01 19** (QG-3 integral, aceite humano, M1-CORRECOES 04 e DEV-CAT-M1-CONTEUDO 12) | TRANSFERIDO — V2 reprovada | 01–06, 08, **11–16**, V2-PALCO **07** e V2-JOGOS-2D **07**, inclusive pendências humanas 06/08/16 |
| [08](08-proposto-herdados-acessibilidade.md) | Acessibilidade em Medicamentos e Gestão da família | COMPLETED | 06 (ordem da fila) |
| 11 | Correção do relato de dose na Rotina (achado da homologação do 03) | COMPLETED | — |
| 12 | Família Viva em todas as telas: componentes base e Cuidados | COMPLETED | — |
| 13 | Família Viva em todas as telas: Desenvolvimento | COMPLETED | 12 |
| 14 | Família Viva em todas as telas: página da pessoa, Histórico e Resumo | COMPLETED | 12 |
| 15 | Família Viva em todas as telas: públicas, gestão e conta | COMPLETED | 12 |
| [16](16-correcao-usabilidade-cuidados.md) | Correções do diagnóstico 05 (Cuidados) | **COMPLETED técnico**, humano PENDING_HUMAN | 05 |

## Ordem de execução (2026-12-05)

**Etapa anterior 05 → 06 → 08 já está concluída tecnicamente**; o 16 também foi entregue, com homologação humana parcial pendente. **Fila histórica (substituída em 13/12/2026 pela transferência ao PILOTO-01):** V2-PALCO 02 → 01B → 04 (portão humano) → 05 → 07 → V2-JOGOS-2D 03–07 → **este ticket 07**, fechamento integrado de Marco 1, correções e V2. O 06/08/16 não serão reimplementados: verificar no roteiro integrado do PILOTO-01 19. Os propostos 09 (resumo do Início) e 10 (smoke não determinístico) permanecem fora da execução, salvo nova priorização ou reprodução de falha. [Plano único](../../PLANO-UNIFICADO-V2.md).

## Decisões de implementação

- **Tema central:** os tokens vão para `apps/web/src/tema/mantine.ts` e `globals.css`, substituindo Azul Contemporâneo. Componentes usam o tema; não espalhar cores fixas.
- **Fontes:** `next/font/google` com `Baloo 2` (600, 700, 800) e `Atkinson Hyperlegible` (400, 700), `display: swap` e subconjunto latino. São servidas pela aplicação.
- **Cor por pessoa:** função pura que escolhe uma das seis cores da paleta a partir do identificador da pessoa, sempre igual para a mesma pessoa. Sem coluna no banco e sem configuração.
- **Plural:** uma função única (por exemplo `plural(n, "estrela", "estrelas")`) com teste, aplicada em todas as contagens visíveis. Também revisar rótulos de item único que estejam no plural.
- **Pop-up de erro:** um componente reutilizável sobre `Drawer` (celular) ou `Modal` (desktop) do Mantine, com `role="alertdialog"`. Recebe título, texto, dica e o campo que receberá o foco. Erro de rede e de servidor continua no aviso atual (`feedback.tsx`).
- **Horários repetidos:** checagem no cliente antes do envio e na API (`servico-medicamentos.ts`), com a mensagem específica antes da checagem de quantidade.
- **Comemorações:** um componente compartilhado, acionado em `partida-jogo.tsx` depois da confirmação do servidor. Confete e animações em CSS, sem biblioteca nova. Som com arquivos curtos próprios ou de licença livre (crédito em `CREDITOS.md`), tocado só por ação ligada à comemoração. Preferência de silenciar guardada no aparelho (`localStorage`, com `try/catch`).
- **Movimento reduzido:** `prefers-reduced-motion` desliga toda animação; o conteúdo final fica visível.

## Família Viva em todas as telas (aprovado em 2026-12-04)

Depois de ver o ticket 02, o responsável aprovou em 2026-12-04 **replicar o tema em todo o sistema** (tickets 12 a 15). O vocabulário visual é o mesmo em todas as telas e vem de componentes compartilhados, não de estilos por tela:

- **Topo:** na cor da pessoa nas telas da pessoa (já entregue no 02); nas demais, fundo da base.
- **Cabeçalho de área:** ícone num quadrado na cor da área (Cuidados menta, Desenvolvimento sol, Histórico e Resumo na tinta), título em Baloo 2 e subtítulo curto.
- **Abas e filtros:** em pílula, com o item atual em fundo branco, como no protótipo de Cuidados.
- **Cartões:** 24 px, sombra do tema, sem borda. Itens de lista com ícone da área à esquerda e status em selo com texto.
- **Estado vazio:** ícone grande, uma frase convidativa e a ação principal. Nunca uma tela em branco.
- **Botões:** principal com base colorida; secundários claros. Alvos de 44 px ou mais.
- **Movimento:** só em resposta ao toque (pressionar, abrir, confirmar), com movimento reduzido respeitado. Nenhuma animação nova fora das comemorações.

Regras de negócio, fluxos, campos, permissões e textos de regra não mudam. A fonte visual é o protótipo aprovado e o Guia §2.

## Costuras e testes

| Costura | Pega | Testes |
|---|---|---|
| Função de plural | 0, 1, 2 e quantidades grandes | teste unitário novo |
| Cor por pessoa | Mesma cor para a mesma pessoa; contraste da paleta | teste unitário novo |
| API de medicamentos | Horários repetidos recusados com a mensagem certa | smoke de Cuidados existente, mais um caso |
| Telas | Contraste, alvos de toque, movimento reduzido, 320/390/1280 px | `verificar-tela` no QG-2 |
| Jogos | Saldo, progresso e histórico inalterados | `smoke:e5` |

## Riscos

- **Médio:** a troca de tema toca todas as telas. Mitigação: começar pelos tokens e pelo Início (ticket 02), rodar `verificar-tela` nas áreas e fazer ajustes pontuais nos tickets seguintes.
- **Baixo:** licença dos sons. Usar sons próprios ou de licença livre com crédito registrado.

## Fora do escopo

Escolher a cor da pessoa, visualizador interno de exames, narração por voz, novos jogos, mudança em regras de estrelas, clínicas ou de permissão. Sons fora das comemorações permaneceram fora deste pacote; exceções por jogo passam a ser autorizadas em [JOGOS-2D-V2 · Ritmo e áudio](../../../modulos/03-desenvolvimento-laurinha/JOGOS-2D-V2.md#ritmo-e-áudio) (2026-12-08).

## Execução no Claude Code

```text
/implementar docs/esteira/tickets/v2-experiencia/01-singular-plural.md
/implementar docs/esteira/tickets/v2-experiencia/02-tema-familia-viva.md
/implementar docs/esteira/tickets/v2-experiencia/03-erros-em-popup.md
/implementar docs/esteira/tickets/v2-experiencia/04-comemoracoes-jogos.md
/implementar docs/esteira/tickets/v2-experiencia/12-familia-viva-base-cuidados.md
/implementar docs/esteira/tickets/v2-experiencia/13-familia-viva-desenvolvimento.md
/implementar docs/esteira/tickets/v2-experiencia/14-familia-viva-pessoa-historico-resumo.md
/implementar docs/esteira/tickets/v2-experiencia/15-familia-viva-publicas-conta.md
```

Cada um em sessão nova, com `/clear` ao fim. Os tickets 05, 06, 08 e 16 já estão concluídos tecnicamente; **não executar novamente comandos antigos desta lista**. O 07 fica reservado ao **único QG-3 final da V2 na VPS**, após PALCO 07 e JOGOS-2D 07, com aceite humano pendente de telas incorporado.
