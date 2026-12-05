# 06: Arquivos dos exames — encontrar e baixar, sem visualizar na aplicação

**O que entregar:** Em Consultas e exames, deixar mais fácil encontrar e baixar o arquivo anexado a cada exame.
- **Na lista:** cada exame com anexo mostra um indicador com nome, tipo (ícone de PDF ou imagem) e tamanho, e o botão **Baixar**, de um toque.
- **No detalhe:** o mesmo indicador e o mesmo botão.
- **Durante o download:** o botão mostra "Baixando…".
- **Ao concluir:** uma confirmação curta diz que o arquivo pode ser aberto no aplicativo do aparelho.
- **Sem anexo:** o exame indica isso claramente.

Regra em M02 §12 (CUI-V2-06, CUI-V2-ACE-06 a 08).

**Decisão do responsável (2026-12-05):** a aplicação **não exibe o arquivo**: sem visualizador, sem prévia, sem miniatura do conteúdo. A pessoa baixa e abre no aplicativo do celular ou do computador. Exibir o arquivo dentro da aplicação acrescentaria complexidade desnecessária.

**Bloqueado por:** 05 (só pela ordem da fila; o escopo já está definido e não depende do diagnóstico)

**Status:** READY — segundo da fila (ordem definida pelo responsável em 2026-12-05: V2-EXPERIENCIA 05 → 06 → 08 → V2-JOGOS-2D 01 a 06 → V2-EXPERIENCIA 07)

**Costura:** smoke de exames (E3) com caso de metadados na listagem; `smoke:authz`; `verificar-tela` em Consultas e exames

**Risco:** baixo

## Critérios

- [ ] CUI-V2-ACE-06 — lista com nome, tipo e tamanho do arquivo e Baixar de um toque, também no detalhe; nenhum conteúdo exibido na aplicação
- [ ] CUI-V2-ACE-07 — estado "Baixando…", confirmação que orienta abrir no aplicativo do aparelho e indicação clara de exame sem anexo
- [ ] CUI-V2-ACE-08 — metadados e download respeitam E3-EX-03; quem não pode ver anexos não vê nome, tipo nem tamanho
- [ ] E3-EX-01 a E3-EX-04 continuam valendo (smoke de exames PASS)
- [ ] Listagem envia apenas os metadados (`nomeArquivo`, `mimeTipo`, `tamanhoBytes`), nunca o conteúdo; o download continua pela rota privada existente
- [ ] Componentes da Família Viva (ticket 12): item de lista com ícone e selo; `verificar-tela` sem axe sério ou crítico e com alvos de 44 px ou mais
