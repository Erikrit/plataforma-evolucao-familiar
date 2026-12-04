# 01: Singular e plural

**O que entregar:** Uma função única de plural, testada, aplicada em todas as contagens visíveis. Exemplos encontrados: "1 estrelas" em `biblioteca-atividades.tsx` e no Resumo, "1 dias" em Medicamentos e "1 pessoas" em `ficha-atividade.tsx`. Revisar também rótulos de item único que estejam no plural. Regra no Guia de Experiência §5, Regras da V2.

**Bloqueado por:** nenhum

**Status:** READY

**Costura:** teste unitário da função; `verificar-tela` nas telas tocadas

**Risco:** baixo

## Critérios

- [ ] V2-TXT-01 — a função devolve singular para 1 e plural para 0, 2 e mais, com teste
- [ ] V2-TXT-02 — nenhuma contagem visível mostra "1 <plural>" (varredura por `grep` registrada no ticket, incluindo `aria-label`)
- [ ] V2-TXT-03 — rótulos de item único revisados para o singular onde for coerente; lista das trocas registrada no ticket
- [ ] Sem mudança de regra, dado ou API
