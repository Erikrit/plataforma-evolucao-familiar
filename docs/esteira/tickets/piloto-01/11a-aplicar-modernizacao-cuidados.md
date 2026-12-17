# 11a — Aplicar modernização visual: Cuidados

**Status:** COMPLETED — 17/12/2026, base b1580d9f18c6a497dfe723ac89a788f2f1908ab1; QG-1 PASS; verificador PASS.

**QG-2:** PENDENTE_ENTREGA

**Decisões humanas (17/12/2026):** título da Rotina "Os cuidados de <nome>" (MOD-02, "de" sem inferir gênero); selo "Informou que não tomou" neutro, como no protótipo v1.

**Bloqueado por:** 11

**Condição de liberação:** 11 concluído (usa a base visual do 10).

**Referência:** [modernização visual](../pos-v2/modernizacao-visual.md), PIL-P02-01, PIL-P02-03 e PIL-P02-04.

**O que entregar:** aplicar a base aceita nas telas de Rotina, Medicamentos e Consultas e exames. Priorizar legibilidade, horários, status inequívocos e ações importantes; não infantilizar a experiência. Manter fluxo, dados, permissões, relato de dose, avisos de segurança, menu lateral, erro em pop-up e navegação atualmente aprovados. Não reintroduzir abas no conteúdo.

**Costura:** aplicação por módulo com componentes compartilhados; `verificar-tela` nas rotas de Cuidados, smokes relevantes e smoke de autorização. Comparação com protótipo e V2 reprovada (baseline identificada).

**Risco:** médio.

## Critérios

- [x] PIL-P02-01/03 — correspondência ao visual aprovado; horários, rótulos e estados identificáveis sem depender de cor; ações e campos inalterados.
- [x] PIL-P02-03 — ordem das ações, relato de dose, navegação lateral, erro e permissão sem regressões; sem exposições novas de dados sensíveis.
- [x] PIL-P02-04 — capturas 320/390/768/1280 px, contraste, alvos, foco, teclado, movimento reduzido e ampliação de texto; estados de carregamento, erro e vazio utilizáveis.
- [x] PIL-P02-04 — recursos e impacto de desempenho verificados; sem regressão injustificada.

## Evidências

- Rotina pelo protótipo 09 v1: título "Os cuidados de <nome>" (MOD-02; "Os cuidados de hoje" enquanto o nome carrega); um único "Próximo cuidado" com horário de 40 px, nome de 21 px, selo e a chamada "Registrar relato"; demais doses em duas linhas ("Outros horários"; "Horários de hoje" sem próximo), doses passadas discretas; "Consultas" na coluna lateral acima de 700 px; observação do dia sob demanda, com foco no campo ao abrir e de volta ao botão ao fechar; painel com o nome do remédio como título, "Informou que tomou" em `cuidados` (6,48:1) e o erro de gravação dentro do painel aberto.
- Selos por situação (`seloSituacaoDose`): texto + ícone; tomou = sucesso/check, não tomou = neutro/traço (decisão humana), sem confirmação = neutro/tracejado, a confirmar = informação/relógio. `SeloStatus` deixa de ser Badge e quebra a linha em vez de cortar o status a 320 px.
- Leitura de 18 px (MOD-01) por `TelaCuidados` nas três telas e nos painéis. Medicamentos e Consultas: status no painel em selo; contraste corrigido (`teal` → `cuidados`, `red` → `red.9`, `yellow` → `apoio` com autoContrast, "Encerrar" em contorno). Tema: X dos painéis com nome "Fechar" e 44 px; `role="img"` nos ícones com rótulo (axe `aria-prohibited-attr` pré-existente). Removidos sem uso: ícones de dose, `MarcadorSituacaoDose`, `BlocoHorario`; `Seta` passa a `familia-viva`.
- `npm test -w @pef/web` 188/188 (relato-dose 12/12, novo teste de ícones distintos). QG-1 PASS (lint, typecheck, testes afetados, isolamento).
- verificar-tela 320/390/1280 nas três rotas de Cuidados, pessoa, Histórico, Resumo e Início: axe 0, alvos 0, console 0; só o 401 pré-existente das rotas públicas. Verificação extra local (perfil Responsável fictício) 320/768/1280 em 13 estados — Rotina, observação aberta, painel pelo teclado (Enter abre, Esc devolve o foco ao cartão), falha simulada de relato, vazio, erro, Medicamentos com painel e confirmações, Consultas com painel e confirmação: axe 0, alvos 0, sem rolagem horizontal.
- Desempenho (build de produção, base × atual): Rotina 6,81 kB / 176 kB → 9,3 kB / 179 kB (destaque, duas colunas, observação sob demanda); Medicamentos 205 kB e Consultas 192 kB iguais; compartilhado 104 kB igual; sem dependência nova.
- Revisão: Padrões 0 violações (`BlocoHorario` morto removido); Especificação sem ausência. Verificador PASS.
- Para o humano (julgamentos, sem bloquear): (1) textos "Os cuidados de hoje" (título sem nome) e "Horários de hoje" (lista sem próximo cuidado), fora do protótipo; (2) "A confirmar" passa a azul suave; (3) mudanças compartilhadas: selo sem Badge, "Fechar" de 44 px em todos os painéis, título h1 de Histórico a ≤ 480 px segue a escala do tema (28 px) após remover `.cuidados-mobile h1`.
- Não verificado (11c/19): leitor de tela, texto a 200%, aparelho, tempos de carregamento e CLS; smokes de Cuidados e de autorização no QG-2 da entrega.

## mensagemCommit

```
feat(cuidados): Rotina do protótipo aceito com um único próximo cuidado

Título com o nome da pessoa, leitura de 18 px, selos com ícone e texto, observação
sob demanda e painel de relato com o nome do remédio; contraste dos botões de
Cuidados corrigido. Mesmos dados, permissões e fluxo de relato.
```
