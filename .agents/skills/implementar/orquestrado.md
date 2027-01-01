# Implementar — modo orquestrado

Vale só com o argumento `--orquestrado`, que o controlador da EST-V3 passa ao ticket com `**Faixa delegada:**`. O ciclo da [SKILL.md](SKILL.md) é o mesmo, com estas diferenças:

- **Começar pelo pacote.** Se o ticket aponta para `.esteira-local/contexto/<ticket>.md`, ler primeiro esse pacote. Ele substitui a leitura do ticket, dos requisitos citados, da ficha e das decisões. Não abrir essas fontes de novo, nem `projeto.md`, `rastreador.md`, `GLOSSARIO.md` ou `esteira.config.json`, mesmo que outra skill mande, salvo se faltar algo; nesse caso, ler só o trecho que falta. Do `atual.json`, ler só o que for gravar.
- **Identificar o ticket.** Ao assumir, gravar `ticketAtivo.ticket` com o id recebido (nome do arquivo sem `.md`); o controlador só lê esse campo.
- **Não publicar.** Terminar após o passo Concluir, com a `mensagemCommit` gravada no ticket; a publicação é do controlador. Não chamar o publicador nem fazer commit.
- **Um comando por vez, da raiz.** A sessão já roda com a pasta na raiz do repositório e só tem liberados os comandos de `permissoesSessao` (esteira.config.json). Cada comando sai sozinho e começa pelo programa — sem cd, &&, ;, pipe nem git -C —, pelos scripts npm fixos, ex.: `npm run esteira:qg -- --verificar-fingerprint --demanda <id> --perfil qg1`. Ler e buscar com as ferramentas Read, Grep e Glob, não pelo shell. Comando negado: não contornar por outro caminho; registrar o bloqueio.
- **Registrar cada decisão.** Toda decisão tomada no ticket vira uma linha em `## Decisões de implementação` do ticket: `- [<tema>] <decisão>`, com `<tema>` copiado da lista "Desenvolvimento decide" da faixa. O controlador para o bloco em `DECISAO_FORA_DA_FAIXA` diante de linha nova sem tema dessa lista.
- **Não decidir fora da lista.** Decisão cujo tema não está em "Desenvolvimento decide": não decidir nem contornar. Gravar `ticketAtivo.duvida` e parar:
  - `temaId`: tema da faixa (qualquer das três listas) em minúsculas e sem acentos, ex.: "Tom da saudação" vira `"tom da saudacao"`; ou `"outro"`;
  - `nivel`: `L1`, `L2` ou `L3`; `natureza`: `TEXTO`, `REGRA`, `DADO`, `PERMISSAO` ou `FLUXO`; `area`: `saude`, `crianca`, `permissao` ou `nenhuma`;
  - `texto`: a pergunta fechada (até 500 caracteres); `opcoes`: 2 a 6 opções curtas;
  - `requisito`: `{id, caminho, linhas: [início, fim]}` do trecho que gera a dúvida, sem copiar o texto.

  Gravar `NEEDS_DECISION` no estado (`ticketAtivo.estado`) e no ticket e encerrar a sessão sem portões, revisão nem verificador. Uma dúvida por sessão; o trabalho feito fica na árvore.
- **Ticket pequeno dispensa a revisão.** Pular o passo Revisar (`revisao-codigo`, 2 revisores) só quando tudo isto vale: ticket com `**Risco:** baixo`; até 60 linhas de código alteradas desde a base do ticket, somando incluídas e removidas, com testes e arquivos novos; e nada de saúde, criança, permissão, segurança ou banco. Na dúvida, revisar. Registrar a dispensa e o número de linhas no resumo de evidências do ticket. QG-1 e `verificador` continuam obrigatórios.
- **`--decidir-duvida`.** O controlador delegou ao desenvolvimento a dúvida de `ticketAtivo.duvida`: escolher uma das opções, registrar `- [<temaId>] <decisão>`, remover `duvida`, gravar `IN_PROGRESS` e seguir o ciclo.
- **`--retomar`.** O controlador encerrou por prazo a sessão anterior deste ticket e conferiu que o processo terminou, que nada foi publicado e que as alterações estão no escopo do ticket. Seguir [retomada.md](retomada.md) e continuar o ciclo do ponto válido, sem refazer o que confere. Vale uma vez por ticket: não repetir o trabalho às pressas para caber no prazo.
- **Retomada após CT.** `ticketAtivo.duvidasResolvidas` lista as dúvidas respondidas e a fonte dona atualizada: ler o trecho da fonte, se o pacote não o trouxer, e seguir o ciclo, sem perguntar de novo o mesmo tema.
