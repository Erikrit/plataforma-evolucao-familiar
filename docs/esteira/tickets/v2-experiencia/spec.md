# V2 — Experiência: textos, visual, erros em Cuidados e celebração dos jogos

**Demanda:** `V2-EXPERIENCIA` · **Tipo:** melhoria de UX e visual · **Origem:** humano (testes da V1) · **Status:** READY nos tickets 01 a 04 e 07; tickets 05 e 06 PENDING (alinhar antes).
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

## Tickets

| Ticket | Entrega | Status | Depende de |
|---|---|---|---|
| 01 | Singular e plural | COMPLETED | — |
| 02 | Tema Família Viva (tokens, fontes, cor por pessoa, Início e navegação) | READY | — |
| 03 | Erros de validação em pop-up e horários repetidos (Cuidados) | COMPLETED | 02 |
| 04 | Catálogo vivo e comemorações dos jogos, com som | COMPLETED | 02 |
| 05 | Usabilidade das telas de Cuidados: diagnóstico para aprovação | PENDING | 03 |
| 06 | Lista de exames já adicionados | PENDING | 05 |
| 07 | Homologação da V2, com o fechamento da M1-CORRECOES-2911 (QG-3 na VPS) | READY | 01 a 04 (e 05 e 06, se aprovados) |
| 11 | Correção do relato de dose na Rotina (achado da homologação do 03) | READY | — |

## Decisões de implementação

- **Tema central:** os tokens vão para `apps/web/src/tema/mantine.ts` e `globals.css`, substituindo Azul Contemporâneo. Componentes usam o tema; não espalhar cores fixas.
- **Fontes:** `next/font/google` com `Baloo 2` (600, 700, 800) e `Atkinson Hyperlegible` (400, 700), `display: swap` e subconjunto latino. São servidas pela aplicação.
- **Cor por pessoa:** função pura que escolhe uma das seis cores da paleta a partir do identificador da pessoa, sempre igual para a mesma pessoa. Sem coluna no banco e sem configuração.
- **Plural:** uma função única (por exemplo `plural(n, "estrela", "estrelas")`) com teste, aplicada em todas as contagens visíveis. Também revisar rótulos de item único que estejam no plural.
- **Pop-up de erro:** um componente reutilizável sobre `Drawer` (celular) ou `Modal` (desktop) do Mantine, com `role="alertdialog"`. Recebe título, texto, dica e o campo que receberá o foco. Erro de rede e de servidor continua no aviso atual (`feedback.tsx`).
- **Horários repetidos:** checagem no cliente antes do envio e na API (`servico-medicamentos.ts`), com a mensagem específica antes da checagem de quantidade.
- **Comemorações:** um componente compartilhado, acionado em `partida-jogo.tsx` depois da confirmação do servidor. Confete e animações em CSS, sem biblioteca nova. Som com arquivos curtos próprios ou de licença livre (crédito em `CREDITOS.md`), tocado só por ação ligada à comemoração. Preferência de silenciar guardada no aparelho (`localStorage`, com `try/catch`).
- **Movimento reduzido:** `prefers-reduced-motion` desliga toda animação; o conteúdo final fica visível.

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

Escolher a cor da pessoa, visualizador interno de exames, narração por voz, sons fora das comemorações, novos jogos, mudança em regras de estrelas, clínicas ou de permissão.

## Execução no Claude Code

```text
/implementar docs/esteira/tickets/v2-experiencia/01-singular-plural.md
/implementar docs/esteira/tickets/v2-experiencia/02-tema-familia-viva.md
/implementar docs/esteira/tickets/v2-experiencia/03-erros-em-popup.md
/implementar docs/esteira/tickets/v2-experiencia/04-comemoracoes-jogos.md
```

Cada um em sessão nova, com `/clear` ao fim. Os tickets 05 e 06 só começam depois da aprovação do responsável.
