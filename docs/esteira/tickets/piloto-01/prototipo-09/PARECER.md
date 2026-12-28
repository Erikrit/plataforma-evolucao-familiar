# Protótipo 09 v1: parecer e registro antes/depois

**Ticket:** [09 — Protótipo visual de Início e Cuidados](../09-prototipo-modernizacao.md). **Base:** `9402ce2d54a4cef0290d587f78b9be236979cd83`. **Data:** 17/12/2026.
**Arquivo:** [Modernizacao-Inicio-Cuidados-v1.html](Modernizacao-Inicio-Cuidados-v1.html), sha256 `4c4e0285fb863970f64034b85d8f1f97dd394078dae099a3f6e831dbeb4d81fb`.

Para ver o protótipo, abra o arquivo em qualquer navegador. Ele não acessa a rede e usa somente dados fictícios. A bancada no topo controla a tela (Início, Cuidados, Desenvolvimento), a versão (antes, depois ou lado a lado), a largura (320, 390, 768, 1280), o estado (com dados, vazio, carregando, erro), o movimento reduzido e a falha ao salvar. Abaixo das telas aparecem as melhorias, a conferência automática de alvos e contraste e o roteiro de teste.

**Limite:** o "Antes" reconstrói a estrutura e os textos do código na base (`painel-fundacao.tsx`, `cuidados/page.tsx`, `familia-viva.tsx`, `biblioteca`). Ele não é uma captura de tela. As capturas reais antes/depois e as medições de JS/CSS ficam com a regressão do ticket 11c (PIL-P02-04), porque este ticket não altera o aplicativo.

## O que a proposta muda (sem nova regra nem fluxo)

| Tela | Melhoria |
|---|---|
| Início | Saudação vira título com data. Cada área autorizada do cartão vira um botão real de 56 px; na V2 o cartão leva a um único destino, embora liste as áreas. "Para acompanhar" usa os mesmos dados de hoje (`consulta_proxima` e `experiencia_recente`, já filtrados pela API) e ganha ícone da área, ponto na cor da pessoa e quando. Gerenciar família fica secundária e perde o jargão. A ilustração aparece só no estado vazio. |
| Cuidados | Corpo de 18 px, horário do próximo cuidado em 40 px e nome em 21 px, para leitura por pessoas idosas. Um único destaque, "Próximo cuidado", com a chamada "Registrar relato"; na V2 a mesma dose aparece no destaque e na lista. Cartões da lista em 2 linhas. Selos com ícone e texto. "Sem confirmação" fica neutro (§5.9). Observação do dia sob demanda (§5.1). Painel inferior com o nome do remédio como título e botões de 52 px. Sem abas: Medicamentos e Consultas continuam no menu da pessoa. |
| Desenvolvimento (exemplo) | Blocos de jogo coloridos com base sólida. Conquista ilustrada, sem placar. Sugestões continuam sob demanda, agora num botão com seção própria. |
| Navegação | Faixa da pessoa com a área ativa no topo. Drawer no celular e barra lateral a partir de 1000 px, as duas com área e pessoa ativas. |

## Uso da stack atual (PIL-P02-02)

Versões no lockfile: Next.js 15.5.29, React 19.3.1, Mantine 8.3.18. A proposta **não exige dependência nova nem POC**. Nenhuma lacuna concreta foi encontrada.

| Elemento | Como implementar com o que já existe |
|---|---|
| Cartão de pessoa e botões por área | `Card` e `FaixaPessoa` em `painel-fundacao.tsx`. O botão por área já existe em `CartaoContextosPessoa` e pode ser unificado. |
| Para acompanhar | Os mesmos `destaques` de `painel-fundacao.tsx`, com `IconeArea`. |
| Faixa da pessoa com área ativa | `navegacao-app.tsx` (AppShell e Drawer) e `corDaPessoa`. |
| Próximo cuidado e lista de doses | `CartaoMedicamento`, `BlocoHorario` e `SeloStatus` em `familia-viva.tsx`; o `proximo` já vem da API. |
| Observação sob demanda | `Collapse` do Mantine, ou estado local com o `Textarea` atual. |
| Painel de relato | O `Drawer` bottom/right atual da página de Cuidados. |
| Vazio, carregando, erro | `EstadoVazio`, `EstadoCarregando` (ou `Skeleton`) e `MensagemFeedback`/`Alert`. |
| Ilustrações | SVG local, como os ícones atuais. Sem rede de terceiros. |

As fontes (Baloo 2 e Atkinson Hyperlegible) continuam servidas por `next/font`. O base64 no protótipo existe só para deixá-lo autocontido e não vai para a aplicação.

**Tokens:** a proposta reaproveita `coresPef`. Para o ticket 10, ficam propostos como acréscimo ao tema (sem segundo sistema): `okTexto #0B5E49`, `neutroFundo #EEF0F7`, `neutroTexto #3F4770`, `erroFundo #FDECEF`, `erroTexto #A3123A` e `sombraAlta`. O raio continua de 24 px.

## Validação (PIL-P02-04)

Checagem automática com Playwright e axe-core, no arquivo final, em 3 telas × 4 estados × 4 larguras × 2 versões:

- 0 violações axe (WCAG 2.0/2.1/2.2 A e AA).
- 0 alvos de toque abaixo de 44×44 px.
- 0 casos de rolagem horizontal.
- 0 erros de console.
- As duas fontes embutidas carregaram.

Fluxo do painel de relato no "Depois":

- o foco entra no painel e fica preso nele com Tab;
- Esc fecha o painel e devolve o foco ao cartão;
- "Salvando…" desabilita os botões, e o sucesso aparece só depois da gravação simulada;
- com a falha simulada, o painel continua aberto com "Não foi possível salvar. Nada foi alterado."

Contraste (WCAG; a própria página recalcula):

| Par | Razão |
|---|---|
| Texto / fundo | 13,57 |
| Secundário / fundo | 6,77 |
| Branco / ação principal | 6,22 |
| Branco / botão Cuidados `#0B6B53` | 6,48 |
| Cuidados em menta suave | 5,67 |
| Desenvolvimento em sol suave | 5,70 |
| Selo "Informou que tomou" | 6,77 |
| Selo neutro | 7,86 |
| Selo "A confirmar" | 9,66 |
| Aviso de erro | 6,81 |
| Faixas uva / céu / sol | 5,72 / 4,94 / 8,18 |

Movimento: o painel e o menu deslizam só em resposta ao toque. Ficam estáticos com "Reduzir movimento" e com `prefers-reduced-motion`.

**Não verificado por máquina, fica para o humano ou para o 11c:**

- leitor de tela real;
- ampliação só do texto a 200% (o refluxo equivalente a 400% está coberto por 320 px);
- aparelho físico;
- medições de JS/CSS e de carregamento.

## Achado fora do escopo: ticket proposto

Na V2 atual, o botão "Informou que tomou" usa `color="teal"` com texto branco (`apps/web/src/app/f/[slug]/pessoas/[pessoaId]/cuidados/page.tsx:336`, Mantine teal 6 `#12B886`). O contraste é **2,55:1**, abaixo do mínimo de 4,5:1 do Guia §6. Proposta: corrigir em 11a (Cuidados) ou num ticket de correção próprio, usando a cor do tema `#0B6B53` (6,48:1). O mesmo padrão aparece em `consultas/page.tsx:907` (`"red" : "teal"`). A correção deve conferir os dois. Este ticket não corrige: o escopo dele é o protótipo.

## Licenças e recursos

| Recurso | Origem | Licença |
|---|---|---|
| Baloo 2, Atkinson Hyperlegible | subconjunto latino servido pela aplicação (`next/font`, Google Fonts) | SIL Open Font License 1.1 |
| Ilustrações e ícones | SVG originais feitos neste protótipo | do projeto, sem atribuição externa |

Nenhum recurso pago, nenhuma rede em tempo de uso.

## Pareceres

**UX (subagente ux-ui, somente leitura):** recomendou

- retirar o agregador "Próximos", que misturava passado e futuro e não tinha previsão;
- definir o critério do "Próximo cuidado";
- rever "Hoje com…", que repete "Hoje" (Guia §7);
- confirmar se "Compromissos" e "Brincadeiras para hoje" eram conteúdo novo.

Ajustes aplicados na v1:

- a seção volta a "Para acompanhar", com os dados atuais da API;
- o destaque usa o `proximo` que a API já entrega e some quando ele não existe, como hoje;
- o título passa a "Os cuidados da Vó Lúcia";
- "Compromissos" vira "Consultas", que é o que a Rotina já mostra;
- as sugestões voltam a ficar sob demanda.

**Arquitetura (subagente arquitetura-produto, somente leitura):** concluiu que há cobertura integral por Mantine e pelos componentes existentes, sem dependência nova. Tokens novos só como acréscimo a `coresPef`. Apontou dois pontos para decidir: um raio de 28 px (resolvido ao manter 24) e o corpo de 17–18 px, que mudaria o tema inteiro se fosse aplicado globalmente. Pediu para confirmar na API o resumo do cartão e a conquista exibida.

## Decisões para o aceite humano

1. **Tipografia do corpo:** 18 px só em Cuidados e 17 px nas demais telas (proposta), ou manter 16 px fora de Cuidados.
2. **Título da Rotina:** "Os cuidados da Vó Lúcia" (proposta) ou outra saudação com o nome.
3. **Conquista no topo da Biblioteca:** manter só se o dado da experiência recente já existir; senão, retirar no ticket 11b.
4. **Comparação com a V2:** aceitar o "Antes" reconstruído a partir do código como comparação deste protótipo, deixando as capturas reais para o 11c; ou pedir capturas da V2 antes de liberar o 10.
5. **Miniaturas das sugestões de brincadeira** (Desenvolvimento): são ilustrações novas, fora de boas-vindas, vazios e conquistas (PIL-P02-01). Opções: manter, por darem pista do tipo de brincadeira; trocar pelo ícone da área; ou retirar. Os ícones dos jogos já existem no app.
6. **Estética geral:** destaque de 40 px, espaçamento de 28 px, Gerenciar família tracejada, densidade da lista.

O aceite deve citar a versão (v1 e o sha256 acima). Pendências e correções são registradas no ticket antes de liberar o 10.

## Aceite humano — 17/12/2026

**Decisão do Presidente:** as seis decisões aprovadas sobre o protótipo v1 (sha256 `4c4e0285fb863970f64034b85d8f1f97dd394078dae099a3f6e831dbeb4d81fb`), com a ressalva MOD-02. Valem para os tickets 10, 11, 11a, 11b e 11c.

1. **MOD-01 Tipografia:** corpo de 18 px em Cuidados e 17 px nas demais telas.
2. **MOD-02 Título da Rotina:** usar exclusivamente o nome da pessoa, sem título de parentesco ou tratamento (Vó, Vô, Tio, Tia, Mãe, Pai etc.).
3. **MOD-03 Conquista na Biblioteca:** aparece só se o dado de experiência recente já existir na API. Sem dado, fica de fora no 11b, sem regra nova.
4. **MOD-04 Comparação com a V2:** o "Antes" reconstruído vale para este aceite. As capturas reais ficam para o 11c.
5. **MOD-05 Miniaturas das sugestões:** mantidas como pista do tipo de brincadeira.
6. **MOD-06 Estética geral:** aprovada como no protótipo (destaque de 40 px, espaçamento de 28 px, Gerenciar família tracejada, densidade da lista).

**Observações da sessão (não fazem parte da decisão):**

- O nome fictício "Vó Lúcia" usado no protótipo v1 não serve de modelo para o MOD-02.
- Proposta de redação a confirmar no 11a: "Os cuidados de <nome>". A preposição "de" evita inferir o gênero da pessoa, que a escolha entre "da" e "do" exigiria.
