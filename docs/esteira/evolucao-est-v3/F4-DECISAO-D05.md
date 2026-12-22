# EST-F4-D05 — A aprovada

Erik aprovou a opção A do parecer F4-PARECER-AJUSTE-FINAL.md em 22/12/2026. O candidato experimental é bcda48708e961b6bd97613daa5a425c1ca194eaa. A autorização cobre exclusivamente verificação em ambiente local autorizado com Docker e registro de evidências. O teto de correções ordinárias permanece consumido (3/3). F4 real continua bloqueada.

## Execução da verificação

1. Ler F4-PARECER-AJUSTE-FINAL.md, F4-AJUSTE-FINAL.md e F4-DECISAO-D04.md. Conferir os SHAs e usar cópias descartáveis do baseline dae7836a7f8c8a3d6955bd52c077b2d692c59f58 e do candidato bcda487. Trabalhar com fixtures, sem segredos ou dados reais. Preservar o código, os testes, a configuração e o estado do candidato.
2. Executar a suíte do pacote, typecheck, lint e os fluxos oficiais de mock no Docker autorizado. Registrar evidência da origem dos volumes, da manutenção do limite de armazenamento durante a execução e da retomada persistente após interrupção controlada do launcher em fixture própria. Classificar cada ponto conforme o que for efetivamente comprovado.
3. Aplicar D04 ao teste 428. Predefinir uma única bateria de cinco execuções no baseline e cinco no candidato, com instrumentação e carga comparáveis, isoladas da suíte. Registrar causa, tempos separados de QG1 e do passo, prazo de 2.000 ms e assertivas originais. Exigir 5/5 no candidato e suíte integral sem regressões. Preservar todas as evidências e falhas históricas. Se a carga estiver indisponível ou as condições divergirem, registrar D16 BLOCKED.
4. Entregar F4-VERIFICACAO-D05.md com executor da verificação, SHAs, ambiente, comandos, códigos de saída, métricas e matriz por critério. Acionar verificação independente com acesso autorizado. Caso um portão exija código ou uma capacidade indisponível, registrar o bloqueio e encaminhar o resultado para decisão. A primeira sessão real depende de revisão humana de segurança e autorização específica.
