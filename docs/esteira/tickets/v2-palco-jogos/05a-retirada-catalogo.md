# 05A — Retirada de oito jogos antes do novo layout

**Demanda:** V2-PALCO · **Status:** COMPLETED (base b3d779c) · **Decisão:** CAT-01 A · **Risco:** alto (persistência).

**Ordem.** Próxima sessão da [fila integrada](../../PLANO-UNIFICADO-V2.md). Ao concluir, retomar [05 por Letra inicial](05-jogos-dom.md). É pré-requisito da publicação do novo layout em [V2-EXPERIENCIA 07](../v2-experiencia/07-homologacao.md).

| Identificador | Jogo |
|---|---|
| `adivinha-pista` | Adivinha pela pista |
| `caminho-cores` | Caminho de cores |
| `conte-toque` | Conte e toque |
| `qual-tem-mais` | Qual tem mais? |
| `separar-lixo` | Separar o lixo |
| `animais-habitat` | Animais por habitat |
| `encontre-diferencas` | Encontre as diferenças |
| `ache-escondido` | Ache o objeto escondido |

Desativar pela carga oficial versionada, reaproveitando a semântica existente. Ajustar as expectativas vigentes do catálogo e dos smokes que dependem de jogos ativos. Preservar fases e registros, inclusive progresso, tentativas, estrelas, histórico e saldo. Guardar a arte aprovada de Adivinha pela pista como evidência.

## Aceite

- Carga oficial aplicada duas vezes em banco local de teste, incluindo o caso de base já carregada com progresso fictício. Confirmar os mesmos 10 ativos e 150 fases ativas nas duas execuções e a integridade dos registros dos oito títulos.
- Verificar catálogo, sugestões, retomada e acesso direto. Os títulos arquivados deixam de oferecer novas partidas. O histórico familiar existente continua acessível conforme as autorizações vigentes.
- Preservar os cinco jogos previstos no pacote V2-JOGOS-2D. A ativação do pacote permanece no ticket 07 dessa demanda.
- Registrar as evidências e retomar PALCO 05. A conferência em VPS integra a homologação final da V2.

## Execução no Claude Code

Executar /implementar para 05A em sessão própria, com QG afetados e verificador. Usar banco local com dados fictícios.

## Conclusão (07/12/2026)

**QG-1:** PASS — `sha256:570b27d10621e285b8c498c9041be99fd0f43d404049b26ab681730ec8e3ea9d` ([evidência](../../evidencias/V2-PALCO/qg1-2026-12-07T02-09-07-721Z.json)).
**QG-2:** PASS no ticket (gatilho `qg2NoTicket` por `carga-oficial.mjs`), mesmo fingerprint ([evidência](../../evidencias/V2-PALCO/qg2-2026-12-07T02-13-36-006Z.json)). Não fecha entrega.
**Verificador:** PASS. **Revisão:** sem violação objetiva nos dois eixos.

- [x] Carga ×2: `qg:cat-trilhas` em banco descartável parte de base com os oito ativos (18) e progresso fictício (conclusão, estrelas, expirações, limite de tentativa e saldo). Nas duas execuções: 10 ativos, 150 fases ativas, oito arquivados, retrato de fases/progresso/saldo idêntico. No banco local fictício, a segunda carga deu 10 ativos, 150 fases ativas, 8 arquivados com 120 fases e 608 registros de progresso preservados.
- [x] Catálogo, retomada e acesso direto: `smoke:e5` confere 10 jogos, os oito fora do catálogo e 404 ao iniciar por URL, destaques que ignoram título arquivado aberto por último, e histórico e resumo dos oito acessíveis, com isolamento por família. As sugestões de jogos são os destaques. As sugestões de Atividades Reais não mudam (`smoke:lan-sug` e `smoke:e4` PASS).
- [x] Pacote V2-JOGOS-2D: `trilha-estrelas` segue inativa e intocada. A ativação continua no ticket 07.
- [x] Arte aprovada de Adivinha pela pista preservada como evidência em [referencia-05-escolha/Adivinha-pela-pista.html](referencia-05-escolha/Adivinha-pela-pista.html).
- Servidor sem mudança: a listagem já filtra `ativo` e o início exige jogo ativo. Histórico e resumo não filtram.
- Riscos: o `smoke:e5` deixa de abrir os motores cores, contagem, classificar e diferencas. A cobertura volta se uma reposição reaproveitar algum deles. A recarga automática do QG falha com EPERM no `prisma generate` quando a API local está rodando; a carga foi aplicada à parte no banco local fictício. `check:catalogo-visual` já falhava na base, sem relação com este ticket. Conferência em VPS fica na homologação final da V2.

**mensagemCommit:**

```
feat(jogos): arquiva oito títulos antes do novo layout

A carga oficial desativa os oito jogos da curadoria CAT-01 A e deixa 10 ativos e 150 fases. Fases, progresso, estrelas e histórico seguem preservados, e os títulos arquivados não abrem novas partidas.
```

A retirada posterior de Robô com setas é tratada no [PALCO 05B](05b-retirada-robo.md). Os totais desta evidência representam a conclusão do 05A.
