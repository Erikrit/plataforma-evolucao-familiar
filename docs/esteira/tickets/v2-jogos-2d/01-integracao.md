# 01 — Integração dos jogos 2D com catálogo e partida

**Demanda:** `V2-JOGOS-2D` · **Status:** COMPLETED (base `0859121`) — V2-EXPERIENCIA 02, 04, 05, 06 e 08 concluídos. O fechamento do Marco 1 segue para a homologação da V2, após os jogos 2D. · **Risco:** alto nas fronteiras de autorização e persistência.

**Entrega:** preparar a integração comum conforme [J2D-01 a J2D-05](../../../modulos/03-desenvolvimento-laurinha/JOGOS-2D-V2.md#regras-comuns) e a [spec da demanda](spec.md#costuras-da-implementação). Reusar catálogo, início, dica, confirmação, progresso e celebração. Associar o carregamento 2D sob demanda à partida nas costuras existentes, extraindo infraestrutura comum só onde houver uso concreto. Coordenar com o ticket 02 para exercitar a costura com o primeiro tabuleiro real.

- [x] Conferir a V2 no fluxo compartilhado, incluindo saída, filtros, erro de rede e confirmação.
- [x] Validar os contratos de carga, versão e progresso já existentes com jogos atuais. Preservar permissões em servidor, histórico e saldo. Cobrir início sem nascimento para Desenvolvimento autorizado.
- [x] Confirmar que as rotas iniciais não baixam o runtime 2D. Usar a régua e a verificação de peso da spec.

## Resultado

- **Costura:** `tabuleiro-sob-demanda.tsx` carrega o tabuleiro 2D por `import()`; falha de carga mostra "Não foi possível carregar o jogo." com **Tentar novamente**, e a partida e **Sair do jogo** (com filtros) continuam (J2D-04). O Barquinho já usa a costura. O ticket 02 a reusa.
- **Evidência:** `npm run e2e:partida-2d -w @pef/web` (vermelho antes: *Application error*; verde depois). `check:peso-2d` contra o build da base: 40 rotas sem aumento acima de 2 kB, jogar +137 B, PixiJS 112 kB só sob demanda. Servidor intocado: `smoke:e5` 54/54 (inclui início sem nascimento, versão, reenvio, outra família e revogação), `smoke:ff-nasc` 20/20, `smoke:authz`, `check:e5`, `test:regua`.
- **QG-1:** PASS — `sha256:1b91d3b2ce2ccaace67e04326921694b83ea0ff3c266b4f75d39c18760bf77cc`. **Revisão:** Padrões 0 violações; Especificação 0 faltas. **Verificador:** PASS.
- **QG-2:** PASS — entrega sha256:02ad171e73c1f518e6af43bfd79c13daf97a9d3cdf384bdc954f7dfb77dc18d1
- **Limite:** falha de renderização do tabuleiro também mostra o aviso de carga. Confirmação (J2D-03) sem teste de cliente novo; coberta pelo `smoke:e5` e pelo código inalterado.

**mensagemCommit:**

```text
feat(jogos): mantém a partida quando o jogo 2D não carrega

Tabuleiros 2D passam pela carga sob demanda comum, com aviso curto, nova
tentativa e saída com os filtros (J2D-04); o Barquinho já usa a costura,
provada pelo e2e:partida-2d.
```
