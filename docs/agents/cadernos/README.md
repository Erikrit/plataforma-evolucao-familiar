# Cadernos dos especialistas

**Decisão:** GOV-AG-01 e GOV-AG-02 (28/12/2026), em `docs/produto/GOVERNANCA.md`.

O agente em `.claude/agents/` é o **papel**, portátil entre projetos. O caderno é o **projeto visto por esse papel**: o que já foi decidido, onde está a fonte e até onde ele decide sozinho. Cada agente lê o próprio caderno antes de qualquer outra fonte.

## Formato (até 60 linhas)

1. **Fontes donas:** caminhos e seções que o papel consulta, por trecho.
2. **Decisões vigentes:** uma linha por decisão em vigor, com ID e fonte. Resumo, não cópia: a regra continua na fonte dona.
3. **Faixa padrão:** três listas.
   - **Decide sozinho (L1/L2):** temas que o papel resolve e registra.
   - **Consulta antes:** temas em que precisa do parecer de outro papel, com o nome dele.
   - **Para no Presidente:** só o que GOV-AG-03 reserva ao humano, mais algo específico do domínio, se houver.
4. **Armadilhas:** erros que já aconteceram ou que o papel deve procurar.

## Manutenção

- **Quem grava:** a sessão principal, no mesmo commit em que registra a decisão na fonte dona. Os agentes continuam somente leitura.
- **Só o vigente:** decisão revogada ou substituída sai do caderno; o Git guarda o histórico. Decisão nova que contradiz uma linha substitui a linha.
- **Sem cópia:** o caderno aponta para a fonte; não transcreve requisito, critério ou tabela.
- **Passou de 60 linhas:** condensar linhas afins ou mover o detalhe para a fonte dona.
- **Revisado:** atualizar a data e o commit da linha de cabeçalho a cada alteração.

## Faixa do caderno e faixa do ticket

A faixa padrão vale para todo ticket. A seção `**Faixa delegada:**` do ticket, quando existir, lista os temas do ticket e para quem vão, a partir dos cadernos dos donos, e registra **só as exceções** à faixa padrão (por exemplo, um tema que neste ticket fica com o Presidente). Tema de dúvida que não aparece em nenhum caderno: consulta ao dono por CT curto, nunca decisão própria.

## Papéis

| Agente | Caderno |
|---|---|
| gestao-produto | `docs/agents/cadernos/gestao-produto.md` |
| guardiao-produto | `docs/agents/cadernos/guardiao-produto.md` |
| pedagogia | `docs/agents/cadernos/pedagogia.md` |
| desenvolvimento-infantil | `docs/agents/cadernos/desenvolvimento-infantil.md` |
| pesquisa-cientifica | `docs/agents/cadernos/pesquisa-cientifica.md` |
| experiencia-familiar | `docs/agents/cadernos/experiencia-familiar.md` |
| acessibilidade-inclusao | `docs/agents/cadernos/acessibilidade-inclusao.md` |
| seguranca-privacidade | `docs/agents/cadernos/seguranca-privacidade.md` |
| ux-ui | `docs/agents/cadernos/ux-ui.md` |
| especialista-jogos | `docs/agents/cadernos/especialista-jogos.md` |
| arquitetura-produto | `docs/agents/cadernos/arquitetura-produto.md` |
| auditor-produto | `docs/agents/cadernos/auditor-produto.md` |
| saude-cuidados | `docs/agents/cadernos/saude-cuidados.md` |
| qa-testes | `docs/agents/cadernos/qa-testes.md` |
| operacao-infra | `docs/agents/cadernos/operacao-infra.md` |
