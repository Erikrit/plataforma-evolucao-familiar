# EST-V3 — Homologação humana da F0 e autorização condicionada da F1

**Data:** 18/12/2026. **Autoridade:** Presidente do Produto (Erik). **Decisão humana:** “De acordo com sua recomendação vamos aprova a fase 0”. Interpretação: aprovação das opções A de EST-F0-D12–D17 e homologação humana condicionada às verificações recomendadas, sem terceira auditoria integral.

**Estado da F0:** APROVADA PELO PRESIDENTE COM RESSALVAS E CONDIÇÃO DE EVIDÊNCIA LOCAL. **QP4 do Auditor permanece AJUSTE** (não PASS); nenhuma aprovação independente foi fabricada. A F1 está autorizada após verificação objetiva das condições de entrada abaixo, sem nova solicitação de aprovação rotineira. Falha ou lacuna material nessa verificação impede iniciar código.

## Referências e verificação documental
- F0-RELATORIO.md, versão c42b9b1bedd0b2788867f2d1a572ca8f09571621, §§3.1,3.4,7,8,9,11.
- F0-REAUDITORIA.md (597916d709144a09c639b93e51d07e6d348d5201), QP4 AJUSTE.
- F0-PARECER-ARQUITETURA.md e F0-DECISOES.md (D03–D11 aprovadas).
- ChatGPT conferiu no Git, na revisão c42b9b1: errata 10 falhas/1 passe (1/11); alinhamento D06; critérios numerados 1–11 completos; identidade idempotente por efeito lógico; referências ao manifesto e logs. Não houve acesso aos logs privados nem reexecução dos testes.
- Evidências relatadas mantidas com ressalvas: Windows hooks 192/192, Node 188 pass/1 fail/1 skip; 428 16/16 em condição relatada ociosa, 1/11 sob condições adversas não medidas; Linux Docker 80/84, 3 falhas com --init, 32/32 somente em cópia com intervenções; impacto em produção não provado; spike Windows e telemetria; sonda bloqueada sem contorno; sem QG de produto, sessões reais ou segurança de SO homologada.

## Decisões complementares aprovadas (todas A)
| ID | Decisão |
|---|---|
| EST-F0-D12 | Aceite humano condicionado à conferência mecânica das correções/evidências, sem repetir auditoria integral; manter QP4=AJUSTE histórico. |
| EST-F0-D13 | Limites provisórios defensivos exclusivos da F1: 64 KiB UTF-8 por envelope/resposta; IDs/slug 128 caracteres; caminhos relativos 512; campos textuais livres 2048; listas 32. SHA completos e orçamento conforme contrato; rejeitar excesso sem truncar. Não são limites produtivos. |
| EST-F0-D14 | Claude/Cursor entregam implementação, diff e evidências; ChatGPT ou operador autorizado pode publicar somente na branch experimental após verificação e aceite aplicável. Sem push autônomo dos agentes, merge, PR, deploy ou alteração de produto. |
| EST-F0-D15 | Registrar dívida técnica de Windows/POSIX no registro experimental §3.4; dono Arquitetura/Confiabilidade, executor Claude/Cursor, verificação independente; resolver antes da F4, sem segunda demanda ativa. |
| EST-F0-D16 | Cinco execuções isoladas 428 antes e cinco depois de F1 em condições comparáveis; meta 5/5, medir QG1_MS, carga e duração; conservar falhas históricas e comparar bateria integral, sem retries indefinidos/relaxar timeout. Falha nova, aumento inexplicado ou risco material inconclusivo bloqueiam. |
| EST-F0-D17 | Zero vulnerabilidades altas/críticas; avaliar demais, inventário direto/transitivo, assinaturas e licenças. Evidência indisponível não equivale a PASS; origem não verificada, licença incompatível ou risco material impedem aceite. |

## F1-BASE — ordem de implementação (Claude Code)
**Entrada obrigatória, antes de escrever código:**
1. Worktree limpa, branch experimento/est-v3-langgraph, fast-forward somente; preservar base de controles 283aafd, conferir HEAD e diff permitido. Não sincronizar develop nesta fase.
2. Conferir localmente os arquivos de reports/f0-baseline/MANIFESTO-SHA256.txt (29 arquivos, sem fonte-HEAD.tar), recomputar hashes, confirmar logs reauditoria-npm.log e errata/contagens. Registrar índice compacto redigido (SHA/ambiente/comandos/exit codes/resultados/hashes, sem logs brutos/segredos) no diretório experimental de documentação. Confirmar as duas condições documentais já publicadas. Se evidências ausentes/divergentes ou risco material novo: parar e relatar, não inventar PASS. QP4 mantém AJUSTE histórico; o aceite humano acima autoriza seguir quando os checks objetivos forem satisfeitos, sem novo ciclo de auditoria ou aprovação.
3. Registrar baseline lint raiz e 5 execuções isoladas comparáveis do 428, com medidas e limitações; guardar SHA-256 das fontes canônicas. Validar requisitos de Node/TS/pacote. Se bloqueado por pré-requisito, relatar em vez de relaxar critérios.

**Implementar somente após entrada satisfeita:** pacote scripts/esteira-v3/ isolado, Node 24.24.0, TypeScript 5.8.x fixo e compatível, LangGraph/Core/Zod versões exatas e lockfile próprio, .npmrc ignore-scripts=true; confirmar versões testadas/compatibilidade. StateGraph de fluxo, contrato v1 fechado/export JSON Schema (limites provisórios e verificações de política separadas), ponte tipada das funções puras canônicas, executor falso, MemorySaver, dry-run e fail-closed. Fixtures fictícios; idempotência mock por efeito lógico estável, sem alegar durabilidade. Implementar os 11 critérios de §8 e ajustes §11 do relatório; conferir replay, correlação, paridade e cobertura independente. Bloqueio de tráfego externo demonstrado em runtime offline autorizado; saneamento de ambiente antes de executar process/import, espiões complementares e teste hermético; não contornar revisão de permissões, nem alegar isolamento de SO. Aquisição npm é separada do runtime. Sem SQLite, agentes reais, Git de escrita no grafo, subprocessos do grafo, rede do runtime, fila/estado produtivo, mudanças de controle raiz, QG ou publicação.

**Entrega:** executar comandos próprios ci/typecheck/lint/test, matriz de paridade e negativos, confirmar fonte canônica por hashes e diff inclusive staged/unstaged/ignored; rodar regressão vigente, lint raiz e 5 repetições 428 pós-F1 nas mesmas condições, supply chain, manifesto/índice de resultados. Relatar critérios 1–11 individualmente PASS/FAIL/BLOCKED com evidências e limitações. Entregar diff para homologação F1; não publicar automaticamente e não iniciar F2. Nenhuma mudança na develop/PILOTO-01. O Presidente mantém autoridade sobre decisões materiais.

**Próximo marco:** F1-BASE condicionada ao preflight local acima. Não confundir aprovação da direção F0 com aprovação de produção ou resultados futuros.
