# 14x — Cobrinha: revisar conceito no celular com mais cobras

**Status:** COMPLETED

**Bloqueado por:** 14u

**Condição de liberação:** 14u COMPLETED técnico. Retorno do Presidente de 22/12/2026 reprova a experiência com teto fixo de seis; direção registrada na [ficha da Cobrinha](jogos/cobrinha.md#direcao-vigente).

**Risco:** medio (protótipo local, motor de jogo e interação compartilhada se necessários)

## Entrega e critérios

- [x] Revalidar o conceito no laboratório, com mecânica, layouts, tabuleiros e identidade visual próprios. Manter 12 amostras F1/F8/F15 nos 4 níveis, com duas variantes para comparação. Priorizar provar o novo teto em poucas amostras antes de completar a matriz.
- [x] Levantar os pontos que impõem seis (validação do motor, representação/identificação e renderização). Usar a menor mudança compatível; se mudar contrato compartilhado, consultar Arquitetura pontualmente e testar compatibilidade das fases existentes. Consultar UX/Inclusão apenas na mudança de toque/legibilidade. Seguir o fluxo enxuto [GOV-JOG-22-01](../../ESTEIRA-JOGOS.md#gov-jog-22-01) como continuação do 14u.
- [x] Difícil e Expert passam de seis cobras nas amostras intermediárias e finais. A contagem precisa crescer de forma perceptível entre amostras representativas dos níveis superiores, junto com escolhas de ordem e bloqueios reais. Experimentar ao menos um tabuleiro mais avançado na faixa de 16–20 como hipótese de escala, calibrando depois pelo toque, legibilidade e solução. Se não couber com qualidade, registrar a melhor alternativa com mais de seis e apresentar prova comparativa; não repetir seis cobras alongadas como solução.
- [x] Demonstrar tabuleiro ocupado desde o início, serpentes em comprimentos variados, direção clara e distinção de cauda/seta. Toques rápidos em cobras com saídas independentes funcionam sem esperar a animação anterior; conflitos de saída dão feedback sem aceitar movimento inválido. Medir contagem, ocupação, decisões de saída e solução; verificar que dificuldade cresce pela combinação de escolhas, não pelo relógio ou toque impreciso.
- [x] Provar JQ2 no motor real (solução, colisões, dependências e compatibilidade das amostras antigas). Auditor independente joga no navegador em viewport de celular e compara o 14u com as novas amostras iniciais, intermediárias e avançadas. Registrar tela, toques, sequência de saídas e pontos de erro, inclusive em 320 px e em largura usual de celular. Distinguir teste em emulação de aparelho físico. Sem evidência de jogo real no navegador, registrar BLOCKED.
- [x] Especialista em Jogos consolida parecer na ficha original; Diretor registra resultado do novo conceito com evidência da auditoria e mantém o retorno do Presidente rastreável. Preservar revisão, verificador e QG aplicáveis. 14w só encaminha JQ3 da Cobrinha com conceito revisado ACEITO; se houver reprovação fundamentada, 14w registra o destino antes de propor integração. Sem geração integral de 120 variantes nem alteração no catálogo publicado neste ticket.

## Fechamento (22/12/2026)

**QG-2:** PENDENTE_ENTREGA

- **Fingerprint QG-1:** `sha256:25ed29a6d301b071635cb6fc64b3d178297bb388b99078788c427626d0f94714` (base `7df0c08`; evidência `docs/esteira/evidencias/PILOTO-01/qg1-2026-12-22T19-16-51-516Z.json`: lint, typecheck, testes afetados, authz, check-e4 e check-e5 em PASS).
- **Revisão:** Padrões com 2 itens menores, corrigidos; Especificação sem requisito ausente. **Verificador:** PASS, com o mesmo fingerprint.
- **Conceito:** ACEITO pelo Diretor (L2 delegado), com até 20 cobras. Pareceres, medidas, auditoria e decisão estão na [ficha](jogos/cobrinha.md#revisão-14x--mais-cobras-2212). Auditoria: PASS COM RESSALVAS; as ressalvas 1–2 foram corrigidas e as 3–5 seguem para o ticket de integração, antes do JQ3.
- **JQ2:** `lab-jogos-cobrinha-14x.test.mjs` (15 testes), COB-ACE verde e `cobrinha-revisao-08f` (5 testes).
- **Pendente para a homologação humana:** aparelho físico, pessoa ou criança real, leitor de tela real e contraste medido.

**mensagemCommit:**

```
feat(jogos): Cobrinha do laboratório chega a 20 cobras no 8×8

Revisão pedida pelo Presidente: 24 tabuleiros com mais cobras, curtas e longas, e dificuldade que cresce
por dependências; motor aceita até 20, cauda sem seta e toque alinhado à casa. Catálogo publicado não muda.

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
```
