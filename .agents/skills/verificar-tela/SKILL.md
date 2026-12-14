---
name: verificar-tela
description: Verificação de telas da web local — capturas em 320, 390 e 1280 px, console, axe (WCAG 2.2 AA), alvos de toque e movimento reduzido. Use quando o QG-2 rodar a checagem verificar-tela, ou ao mudar uma tela e querer ver o resultado antes da homologação.
---

# Verificar tela

O script mede; você lê o resumo e olha poucas capturas.

## Passos

1. **Rodar**, se o QG-2 não rodou: `node scripts/esteira/verificar-tela.mjs` (rotas pelo diff e `telasPorArea`) ou `--rotas /a,/b --perfil <nome>`. Exit 3 é `BLOCKED`: relatar o motivo impresso (ambiente, Chromium ou seed) e quem o supre.
2. **Ler o resumo** impresso, ou `telas/resumo.json` nas evidências da demanda, só nos itens com achado. `FAIL` (exit 1) vem de erro de console ou violação `serious`/`critical` do axe; o resto é aviso.
3. **Olhar capturas** só das rotas que o diff tocou, até `limiteCapturasVistas` de `esteira.config.json`. Prioridade: telas com achado, depois 320 px, depois 1280 px.
4. **Relatar** cada achado com rota, largura e critério: as seções de responsividade, acessibilidade e aceite transversal do guia de experiência indicado em `docs/agents/projeto.md`. Alvo menor que 44×44 marcado como aviso (link em texto corrido) não reprova sozinho.

Concluído quando todo `FAIL` tem causa apontada e toda captura vista tem achado ou "sem achado".

## Limites

- Captura não é homologação. Toque real, leitor de tela, zoom de 200%, contraste percebido e fluidez em aparelho seguem `PENDING_HUMAN` em `/homologar`.
- Só ambiente local, com perfis fictícios; nunca dados reais.
