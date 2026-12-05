# 03 — Arte da Trilha das Estrelas em código (cenário e raposa)

**Demanda:** `V2-PALCO` · **Status:** PENDING · **Depende de:** só a spec; **pode correr em paralelo aos tickets 01 e 02** · **Risco:** médio.

**Fonte:** [spec](spec.md) (PAL-09: custo zero), [ADR-020](../../../arquitetura/DECISOES.md) e o [dossiê de arte](arte-trilha-dossie.md).

**Entrega:** módulo de arte da Trilha, desenhado em código e testável sem o palco: (1) cenário vetorial em camadas conforme a bíblia do dossiê (noite, lua, montanhas, pinheiros, cristais, cogumelos; clareira central limpa); (2) rig da raposa com as peças e os pivôs do contrato do dossiê, pose neutra e limites de giro; (3) medição de peso do módulo contra PAL-10; (4) linhas em `CREDITOS.md` ("autoria própria, em código"). As funções recebem uma interface mínima de desenho, para serem usadas pelo palco do 02 e animadas pela `vida` no 04.

**Fora do escopo:** animação (04), integração ao palco (02/04), imagem de IA, ilustrador, contrato de cessão e qualquer custo.

**Aceite:** PAL-09; PAL-ACE-09; cenário e raposa dentro de 250 kB e 80 kB (esperado: poucos kB); nenhuma peça do rig gira abrindo vão visível nos limites do dossiê (teste de geometria); clareira central sem objetos; revisão de adequação infantil pelo responsável junto do portão do 04.

**Ação humana:** nenhuma para produzir arte. O responsável só aprova o aspecto no aparelho (portão do 04).

**Por que paralelo:** não depende do palco nem do Pixi do 02; evita que o 04 espere.

## Execução no Claude Code

Um ticket por sessão. `/implementar` este ticket com `tdd` nas costuras, QG-1, `verificador`, QG-2 e `revisao-codigo`. Preservar progresso, saldo e histórico. Commit e publicação são do humano.
