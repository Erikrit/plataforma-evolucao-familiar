# 03 — Arte da Trilha das Estrelas em código (cenário e raposa)

**Demanda:** `V2-PALCO` · **Status:** COMPLETED (base `d54bb96`) · **Depende de:** só a spec; **pode correr em paralelo aos tickets 01 e 02** · **Risco:** médio.

**Fonte:** [spec](spec.md) (PAL-09: custo zero), [ADR-020](../../../arquitetura/DECISOES.md) e o [dossiê de arte](arte-trilha-dossie.md).

**Entrega:** módulo de arte da Trilha, desenhado em código e testável sem o palco: (1) cenário vetorial em camadas conforme a bíblia do dossiê (noite, lua, montanhas, pinheiros, cristais, cogumelos; clareira central limpa); (2) rig da raposa com as peças e os pivôs do contrato do dossiê, pose neutra e limites de giro; (3) medição de peso do módulo contra PAL-10; (4) linhas em `CREDITOS.md` ("autoria própria, em código"). As funções recebem uma interface mínima de desenho, para serem usadas pelo palco do 02 e animadas pela `vida` no 04.

**Fora do escopo:** animação (04), integração ao palco (02/04), imagem de IA, ilustrador, contrato de cessão e qualquer custo.

**Aceite:** PAL-09; PAL-ACE-09; cenário e raposa dentro de 250 kB e 80 kB (esperado: poucos kB); nenhuma peça do rig gira abrindo vão visível nos limites do dossiê (teste de geometria); clareira central sem objetos; revisão de adequação infantil pelo responsável junto do portão do 04.

**Ação humana:** nenhuma para produzir arte. O responsável só aprova o aspecto no aparelho (portão do 04).

**Por que paralelo:** não depende do palco nem do Pixi do 02; evita que o 04 espere.

## Execução no Claude Code

Um ticket por sessão. `/implementar` este ticket com `tdd` nas costuras, QG-1, `verificador`, QG-2 e `revisao-codigo`. Preservar progresso, saldo e histórico. Commit e publicação são do humano.

## Conclusão (2026-12-05)

- [x] Entrega (1) cenário em 5 camadas (céu, montanhas, pinheiros, chão, primeiro plano), clareira livre em 3 retratos — `arte/cenario-trilha.ts`
- [x] Entrega (2) rig de 14 peças com pai, pivô, limite de giro e emenda — `arte/raposa.ts`; o chocalho (peça 15) fica para a Orquestra, como diz o dossiê §4.2
- [x] Entrega (3) peso gzip, medido pelo alto (transpilado sem minificar): cenário 2,8 kB / 250 kB; raposa 2,3 kB / 80 kB
- [x] Entrega (4) e PAL-ACE-09: 9 linhas em `CREDITOS.md`, uma por elemento
- [x] Interface mínima `Pincel` (`arte/pincel.ts`), compatível com `Graphics` do Pixi, conferida no typecheck
- [ ] Adequação infantil e aspecto no aparelho: PENDING_HUMAN, no portão do 04

**Fingerprint:** `sha256:a5bcea4e1824d0d28c47a9c1daf92ef1eec1b680f6d8145bb76fa55497d868d8`
**QG-1:** PASS (docs/esteira/evidencias/V2-PALCO/qg1-2026-12-05T21-49-31-701Z.json) · **Revisão:** Padrões 0 violações (renomeações aplicadas); Especificação sem falta (créditos por elemento aplicados) · **Verificador:** PASS
**QG-2:** PENDENTE_ENTREGA
**Evidências:** `npm test -w @pef/web` 77/77 (arte-trilha 15/15); mutação manual derruba o teste de emenda.

**mensagemCommit:**

```
feat(jogos): cenário da Trilha e raposa desenhados em código, a custo zero

Céu, lua, montanhas, pinheiros e cantos com cristais e cogumelos em cinco
camadas, com a clareira livre, e raposa de 14 peças sem vão nas emendas
(PAL-09). Créditos de autoria própria; ainda fora do palco até o ticket 04.
```
