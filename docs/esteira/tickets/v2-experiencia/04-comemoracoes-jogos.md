# 04: Catálogo vivo e comemorações dos jogos, com som

**O que entregar:**
- **Catálogo:** cor e ilustração por jogo, mais o cartão Continuar.
- **Partida:** fundo colorido.
- **Fase concluída:** estrelas, confete, "Muito bem!", De novo e Próxima.
- **Trilha concluída:** troféu, cinco estrelas, frase curta, Outro jogo e Rever uma fase.
- **Som:** curto e só nas duas comemorações, com botão de silenciar lembrado no aparelho.

Tudo num componente compartilhado acionado em `partida-jogo.tsx`, depois da confirmação do servidor e sem tocar nos tabuleiros. Regras em M03 §16 (JOG-V2-01 a 08) e no Guia §2.

**Bloqueado por:** 02

**Status:** COMPLETED

**Costura:** `smoke:e5` (saldo, progresso e histórico inalterados); `verificar-tela` em catálogo e partida

**Risco:** medio

## Critérios

- [x] JOG-V2-ACE-01 — catálogo vivo e cartão Continuar, com E5-ACE-13 preservado em 320 px
- [x] JOG-V2-ACE-02 — fase concluída só após confirmação do servidor, sem textos longos
- [x] JOG-V2-ACE-03 — trilha concluída compreensível pelas imagens, com Outro jogo e Rever uma fase
- [x] JOG-V2-ACE-04 — som só nas comemorações; silenciar funciona e é lembrado; modo silencioso respeitado
- [x] JOG-V2-ACE-05 — movimento reduzido: nada anima e o conteúdo final aparece
- [x] JOG-V2-ACE-06 — `smoke:e5` PASS: saldo, progresso e histórico iguais aos de antes
- [x] JOG-V2-ACE-07 — os 18 jogos ativos mostram as comemorações sem mudança nos tabuleiros
- [x] Sons com origem e licença registradas em `CREDITOS.md`; nenhuma dependência nova sem decisão do responsável

## Conclusão (2026-12-04)

**Fingerprint:** sha256:cc14a802930218b6b16e3b813ad8a937f5f07277d60f0837ae6b84cdad54c31f
**QG-1:** PASS exceto smoke-lan-ope herdado (ticket 10)
**QG-2:** PASS — entrega sha256:021a4aff06db356321ab788b5ba434c95819f39ec72851f80bf3acc463d45b21 (07, 2026-12-09, qg2-2026-12-09T23-09-34-183Z.json)
**Verificador:** PASS
**Evidências:** unit web 31/31; smoke:e5 54 OK; verificar-tela PASS 9/9 (catálogo, Memória, Conte e toque); Playwright com API simulada: som só na comemoração, silenciar lembrado, foco no título, axe sem violações.
**Homologação humana:** PASS — aprovada pelo responsável em 2026-12-04 (som e modo silencioso, silenciar lembrado, movimento reduzido, toque).
**Decisão pendente do responsável:** "Rever uma fase" abre a escolha de E5, mas a regra vigente (faseLiberada) trava as fases concluídas até as 15 fases do jogo terminarem.

**mensagemCommit:**

```
feat(jogos): comemora fase e trilha com estrelas, confete e som

Catálogo ganha base colorida por jogo e o cartão Continuar; a partida tem o
fundo do jogo. Depois da confirmação do servidor, um componente único mostra
"Muito bem!" ou "Trilha completa!", com som curto só ali e silenciar lembrado.
```
