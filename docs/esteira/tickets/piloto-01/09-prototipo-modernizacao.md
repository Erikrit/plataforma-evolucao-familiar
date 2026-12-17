# 09 — Protótipo visual de Início e Cuidados

**Status:** PENDING_HUMAN — 17/12/2026, base 9402ce2d54a4cef0290d587f78b9be236979cd83; protótipo v1 entregue; QG-1 PASS (sha256:2da96dfd2be9075a1f349f652009aad2148de824e78a51c550c611d412d2b890); verificador PASS; aguarda aceite humano da proposta visual. Aceite da direção P02 A não equivale ao aceite deste protótipo.

**QG-2:** PENDENTE_ENTREGA

**Protótipo:** [prototipo-09/Modernizacao-Inicio-Cuidados-v1.html](prototipo-09/Modernizacao-Inicio-Cuidados-v1.html) (v1, sha256 4c4e0285fb863970f64034b85d8f1f97dd394078dae099a3f6e831dbeb4d81fb) · [parecer, antes/depois e decisões](prototipo-09/PARECER.md)

**Bloqueado por:** nenhum.

**Referência:** [modernização visual](../pos-v2/modernizacao-visual.md), PIL-P02-01, PIL-P02-02 e PIL-P02-04; [Guia de Experiência](../../../ux-ui/GUIA-DE-EXPERIENCIA.md).

**O que entregar:** protótipo navegável em recorte mobile de Início e Cuidados, com exemplo representativo de Desenvolvimento; comparação com a V2 testada e reprovada. Identificar melhorias de hierarquia, contraste, espaçamento, ilustrações úteis, navegação e estados. A direção Família Viva continua vigente até aceite da proposta concreta; não aplicar ao código do aplicativo nesta etapa.

**Costura:** protótipo interativo autocontido, dados fictícios, registro de antes/depois, parecer UX/arquitetura e portão humano visual; se surgir lacuna que justifique outra tecnologia, descrever POC isolada, sem alterar dependências da aplicação.

**Risco:** baixo.

## Critérios

- [x] PIL-P02-01 — Início, Cuidados e exemplo de Desenvolvimento acessíveis no protótipo; identidade Família Viva preservada, ausência de nova regra ou fluxo concorrente.
- [x] PIL-P02-02 — documentar como a solução utiliza a stack atual; qualquer alternativa é motivada por lacuna concreta, não pela novidade.
- [x] PIL-P02-04 — apresentar comparação em larguras 320, 390, 768 e 1280 px, contraste, alvos, teclado, foco, movimento reduzido, estados vazio/carregando/erro e recursos com licença.
- [ ] Aceite humano explícito da proposta visual, associado à versão do protótipo; pendências/correções registradas antes de liberar 10. **PENDING_HUMAN** — decisões listadas no PARECER.

## Evidências

- Checagem Playwright + axe-core no arquivo final: 3 telas × 4 estados × 4 larguras × 2 versões, 0 violações WCAG 2.2 AA, 0 alvos < 44×44, 0 rolagem horizontal, 0 erros de console; fluxo do painel de relato (foco, Esc, sucesso após salvar, falha preservada) conferido.
- Pareceres UX e arquitetura (subagentes, somente leitura) aplicados ou levados ao humano no PARECER.
- Revisão 2 eixos: Padrões — FILA regenerada; Especificação — sem ausência, "Antes" reconstruído levado à decisão humana.
- Fora do escopo, proposto: contraste 2,55:1 do botão "Informou que tomou" (cuidados/page.tsx:336) — corrigir em 11a ou ticket próprio.
- Não verificado: leitor de tela real, ampliação de texto 200%, aparelho, medições JS/CSS (11c).

## mensagemCommit

```
docs(experiencia): protótipo v1 de Início e Cuidados para aceite visual

Antes × depois navegável em 320–1280 px, com estados, contraste e alvos conferidos;
parecer de stack sem dependência nova e decisões para o aceite humano antes do ticket 10.
```
