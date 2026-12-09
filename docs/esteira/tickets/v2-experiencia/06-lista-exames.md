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

**Status:** COMPLETED (base 79934f0; homologação humana PENDING_HUMAN) — segundo da fila (ordem definida pelo responsável em 2026-12-05: V2-EXPERIENCIA 05 → 06 → 08 → V2-JOGOS-2D 01 a 06 → V2-EXPERIENCIA 07)

**QG-2:** PASS — entrega sha256:021a4aff06db356321ab788b5ba434c95819f39ec72851f80bf3acc463d45b21 (07, 2026-12-09, qg2-2026-12-09T23-09-34-183Z.json)

**Costura:** smoke de exames (E3) com caso de metadados na listagem; `smoke:authz`; `verificar-tela` em Consultas e exames

**Risco:** baixo

## Critérios

- [x] CUI-V2-ACE-06 — lista com nome, tipo e tamanho do arquivo e Baixar de um toque, também no detalhe; nenhum conteúdo exibido na aplicação
- [x] CUI-V2-ACE-07 — estado "Baixando…", confirmação que orienta abrir no aplicativo do aparelho e indicação clara de exame sem anexo
- [x] CUI-V2-ACE-08 — metadados e download respeitam E3-EX-03; quem não pode ver anexos não vê nome, tipo nem tamanho
- [x] E3-EX-01 a E3-EX-04 continuam valendo (smoke de exames PASS)
- [x] Listagem envia apenas os metadados (`nomeArquivo`, `mimeTipo`, `tamanhoBytes`), nunca o conteúdo; o download continua pela rota privada existente
- [x] Componentes da Família Viva (ticket 12): item de lista com ícone e selo; `verificar-tela` sem axe sério ou crítico e com alvos de 44 px ou mais

## Conclusão (2026-12-05)

- **Fingerprint QG-1:** sha256:24892ab037fb26bffe4cd8be8c6adbaace0af3531c509f9e760193ab93adca2a
- **QG-2:** PENDENTE_ENTREGA
- **Revisão:** Padrões 0 violações; Especificação 0 faltas (anexo revogado e mensagem de rede ajustados). **Verificador:** PASS
- **Evidências:** smoke-e3 26/26 (casos CUI-V2-ACE-06 e 08); unit web 57/57; check-e3 12/12; verificar-tela PASS 320/390/1280 (local, `docs/esteira/evidencias/V2-EXPERIENCIA-06/telas/`); roteiro Playwright do clique em Baixar e do detalhe
- **Ressalvas:** selo "Com documento" ainda vale para anexo revogado (nada revoga hoje); estado "Arquivo indisponível" sem recaptura de tela
- **mensagemCommit:**

```
feat(cuidados): mostra o arquivo do exame na lista e baixa com um toque

Cada exame com anexo mostra nome, tipo e tamanho, com Baixar na lista e no detalhe,
"Baixando…" e confirmação para abrir no aplicativo do aparelho; a API lista só os
metadados, e só para quem pode ver anexos. Sem visualizador na aplicação.
```
