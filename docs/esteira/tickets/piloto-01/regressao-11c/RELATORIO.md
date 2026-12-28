# 11c — Integração e regressão da modernização visual

**Data:** 18/12/2026. **Comparação:** V2 (`7994106`, base do PILOTO-01) × atual (base do 11c `067a71a` + correções deste ticket). As duas versões foram compiladas em produção (`next build`) e servidas na porta 3000, uma de cada vez. Usaram a mesma API local (:3001), o mesmo banco e o mesmo seed fictício: família `oliveira`, perfil Responsável `admin@pef.local`. Nenhum dado real. **Cada medição abaixo foi feita nas duas versões com o mesmo script.**

**Limite da comparação:** entre `7994106` e `067a71a` há 45 commits do piloto. Além da modernização 09–11b, entram os tickets de jogos 01–08. A tela de partida não foi comparada, e diferenças de tamanho só são atribuídas à modernização quando o diff mostra isso.

## Método (reproduzível)

Os scripts ficam nesta pasta e rodam da raiz do repositório, com a API em :3001 e a web da versão medida em :3000. Os resultados e as capturas são locais, em `docs/esteira/evidencias/PILOTO-01/regressao-11c/` (pasta ignorada pelo Git). Prefixo `v2-` para a V2, sem prefixo para a atual.

| O quê | Script | Como |
|---|---|---|
| JS/CSS/fontes/imagens, requisições, FCP, LCP, CLS, load + capturas 320/390/768/1280 | `medir-regressao.mjs <rotulo> <saida> 5` | Chromium do Playwright, cache frio por rodada, 390×844, CPU 4× mais lenta (CDP), rede local sem limitação, service worker bloqueado; mediana de 5 carregamentos |
| Tabela das rodadas | `agregar.mjs "<json,…>" "<json,…>"` | Mediana das 3 rodadas por versão, com a faixa mín–máx |
| axe (WCAG 2.0–2.2 A/AA), alvos < 44 px, console, animação com movimento reduzido | `scripts/varrer.mjs <saida>` | `verificarRotas` do `verificar-tela` em 21 rotas × 320/390/768/1280 (84 páginas) |
| Estados carregando/erro/normal, teclado e contraste | `scripts/estados.mjs <saida>` | API interceptada (atraso de 8 s ou HTTP 500; só a sessão passa) em 6 rotas; axe completo e `color-contrast`, com os itens "incompletos"; Tab por toda a página, conferindo o contorno do foco |
| Texto a 200% | `scripts/texto200real.mjs <saida> <perfil-temp> 320,390,768,1280` | Fonte padrão do navegador em 32 px (`Page.setFontSizes`, o ajuste de tamanho de texto do Chrome); procura rolagem horizontal e rótulos cortados em 16 rotas |
| Origem dos deslocamentos e do LCP | `scripts/cls.mjs`, `scripts/lcp.mjs <rotas sem barra inicial>` | Entradas `layout-shift` e `largest-contentful-paint`, com o elemento |
| Rede de terceiros | `scripts/externos.mjs` | Origem de toda requisição em 12 rotas |

## Correções feitas neste ticket

| Achado (rota, largura, critério) | Na V2? | Correção |
|---|---|---|
| Histórico e Resumo: o cartão de Período pula ~160 px quando os dados chegam (CLS 0,141 e 0,138; limite "bom" 0,1) | Sim | Enquanto a sessão não é confirmada, "Carregando…" fica no topo; depois, abaixo do Período, onde os dados entram. **CLS 0,023 e 0,002.** |
| Histórico/Resumo a 320 px: "Brincadeiras" e "Personalizado" saem do cartão no filtro em pílula | Sim (citado no 11b) | Tema: `SegmentedControl` com `flex-wrap`. A opção que não cabe desce de linha. Nada muda quando cabe (390 px+). |
| Cuidados (Rotina) e Medicamentos: cartão-botão (`div[role=button]`) com foco sem contorno (WCAG 2.4.7) | Sim (`v2-estados.log`) | `globals.css`: `.mantine-Card-root[role=button]:focus-visible` com o contorno de 3 px do cartão-link |
| Cuidados e Medicamentos/Consultas com falha de carga: o erro aparece junto com "Nada previsto para hoje" / "Nenhum medicamento cadastrado" (estado vazio falso numa tela de saúde) | Sim | O vazio e as listas só aparecem com os dados carregados (`rotina != null` / `listaCarregada`); com falha, fica só o erro |
| Início com texto a 200%, 768 px: duas colunas mantidas, "Desenvolvimento" cortado e rolagem horizontal | Não: veio da modernização (ticket 11, grade de contêiner em px) | Pontos de quebra em rem (`QUEBRAS_DUAS_COLUNAS`, compartilhados com Cuidados) e coluna mínima da grade de pessoas em rem. A 100% nada muda (700 px / 250 px). |

## Resultados

**Varredura (84 páginas, atual):**
- 0 violações axe e 0 alvos abaixo de 44×44 px. O único aviso é o link "Ver licença" em texto corrido no catálogo de Jogos, isento pela WCAG 2.5.8.
- 0 animações rodando com movimento reduzido e nenhum redirecionamento inesperado.
- `status: FAIL` só pelo 401 já conhecido no console das rotas públicas (`/f`, `/f/criar`, entrar, convites), que consultam a sessão sem estar logadas.

**Estados (`estados.json`, 6 rotas × carregando/erro/normal):**

| Rota | Carregando | Erro (HTTP 500) | V2 no erro |
|---|---|---|---|
| Início | **"Nenhuma pessoa por aqui ainda"** (vazio falso; ticket proposto) | "Não foi possível concluir" | vazio falso, axe 1 |
| Cuidados | "Carregando rotina…" | só o erro | erro + "Nada previsto para hoje", axe 1 |
| Medicamentos | "Carregando medicamentos…" | só o erro | erro + "Nenhum medicamento cadastrado", axe 1 |
| Biblioteca | "Abrindo Desenvolvimento…" | erro + "Tentar novamente" | igual |
| Histórico | Período + "Carregando histórico…" abaixo | erro, com o Período | erro, axe 1 |
| Resumo | Período + "Carregando resumo…" abaixo | erro, com o Período | erro, axe 1 |

Na atual: axe 0 e nenhum erro de JavaScript em todos os 18 estados. Vazio verdadeiro: só a Biblioteca ("Vocês ainda não escolheram uma brincadeira.", capturas da varredura). Com o seed, Histórico, Resumo e Cuidados têm dados, então os vazios dessas telas não foram exercitados. Ficam no roteiro do 19.

**Contraste:** só pelo axe (`color-contrast`), sem medição manual de pares. 0 violações nas 84 páginas e nos 18 estados. 1 item "incompleto": o número de estrelas da Biblioteca ("conteúdo curto demais para decidir"). Ele fica para conferência humana. Não cobertos: foco e hover, e selos em estados que não aparecem no seed.

**Teclado (`estados.json`):** Início 16, Cuidados 3, Medicamentos 4, Biblioteca 4, Histórico 2 e Resumo 6 paradas, **todas com contorno visível**. Na V2, Cuidados e Medicamentos tinham 2 paradas cada sem contorno.

**Texto a 200%** (`texto200-real.json`, mesmo método nas duas versões):
- 768 e 1280 px: 0 rolagem e 0 rótulos cortados nas 16 rotas.
- 320/390 px: continuam achados, todos presentes também na V2 (`v2-texto200-real.log`), que ainda tinha selos cortados em Consultas ("Agendada", "Passou da data — confirme", "Sem documento"), Medicamentos ("Ativo") e Gerenciar ("conta ativa/sem conta"), além de "Sugerir brincadeiras".
- O que resta a 320/390: os botões de área do Início, as abas "Atividades reais/Jogos digitais", os botões longos ("Adicionar medicamento", "Salvar brincadeira", "Preparar PDF") e rolagem em Desenvolvimento, Histórico/Resumo a 320, Gerenciar e Criar. Ver Limitações.

**Desempenho:** mediana de 3 rodadas por versão (cada uma com mediana de 5 carregamentos), faixa entre rodadas, V2 → atual:

| Rota | JS kB | CSS kB | Req. | FCP ms | LCP ms | load ms | CLS |
|---|---|---|---|---|---|---|---|
| entrar | 211.2 → 212.0 | 44.3 → 44.5 | 29 → 29 | 280 (264–304) → 300 (252–348) | 1612 (1584–1696) → 1632 (1612–1740) | 900 (814–935) → 936 (850–1038) | 0.000 → 0.000 |
| inicio | 203.6 → 204.8 | 44.3 → 44.5 | 33 → 33 | 220 (204–320) → 288 (264–312) | 1860 (1832–1956) → 1700 (1668–1732) | 837 (811–949) → 893 (889–937) | 0.000 → 0.033 |
| pessoa | 207.2 → 208.1 | 44.3 → 44.5 | 31 → 31 | 300 (276–312) → 316 (268–328) | 1912 (1884–1928) → 1904 (1848–2036) | 902 (881–945) → 901 (862–920) | 0.002 → 0.002 |
| cuidados | 213.7 → 218.4 | 44.3 → 44.5 | 29 → 30 | 332 (312–348) → 288 (280–296) | 1600 (1568–1660) → 1584 (1568–1600) | 946 (939–972) → 903 (841–911) | 0.002 → 0.009 |
| medicamentos | 244.0 → 245.9 | 44.3 → 44.5 | 35 → 35 | 296 (224–332) → 284 (268–328) | 1576 (1520–1684) → 1652 (1572–1728) | 918 (817–968) → 1000 (923–1023) | 0.005 → 0.007 |
| consultas | 230.6 → 232.4 | 44.3 → 44.5 | 32 → 32 | 288 (272–300) → 276 (272–328) | 2224 (2208–2324) → 1636 (1636–1644) | 928 (880–965) → 947 (946–984) | 0.005 → 0.007 |
| biblioteca | 237.5 → 239.3 | 44.3 → 44.5 | 33 → 33 | 312 (308–328) → 304 (300–308) | 2316 (2284–2588) → 2488 (2140–2544) | 955 (945–999) → 949 (947–956) | 0.002 → 0.002 |
| jogos | 237.7 → 239.5 | 44.3 → 44.5 | 60 → 60 | 312 (284–316) → 308 (296–308) | 2004 (1996–2012) → 2072 (1996–2128) | 1048 (927–1055) → 1052 (1026–1080) | 0.055 → 0.059 |
| recompensas | 220.7 → 222.3 | 44.3 → 44.5 | 31 → 31 | 292 (288–308) → 304 (264–308) | 1872 (1868–1940) → 1932 (1912–1960) | 901 (889–971) → 943 (927–967) | 0.005 → 0.005 |
| cadastros | 238.4 → 239.1 | 44.3 → 44.5 | 32 → 32 | 300 (280–312) → 300 (292–304) | 2384 (2364–2440) → 2324 (308–2476) | 943 (907–976) → 956 (932–1002) | 0.000 → 0.000 |
| historico | 212.8 → 214.8 | 44.3 → 44.5 | 29 → 29 | 312 (280–320) → 300 (276–304) | 2304 (2284–2332) → 2336 (1648–2376) | 918 (903–960) → 918 (888–940) | 0.141 → 0.023 |
| resumo | 216.0 → 217.8 | 44.3 → 44.5 | 33 → 32 | 288 (280–316) → 296 (288–308) | 1528 (1520–1540) → 2356 (2020–2488) | 910 (889–912) → 904 (716–941) | 0.138 → 0.002 |
| gerenciar | 234.1 → 224.3 | 44.3 → 44.5 | 33 → 31 | 304 (296–336) → 264 (196–300) | 1568 (1560–1612) → 1504 (1380–1520) | 972 (955–1005) → 926 (725–933) | 0.000 → 0.000 |

Fontes (55,2 kB; 43,8 na tela da pessoa) e imagens (145,4 kB só em Jogos) iguais nas duas versões.

Leitura:
- **Bytes** (determinísticos): JS +0,8 a +1,9 kB por rota, CSS +0,2 kB.
  - Cuidados tem +4,7 kB e 1 requisição a mais: é a Rotina do 11a (chunk da rota 6,82 → 9,24 kB no `next build`).
  - Gerenciar tem −9,8 kB e 2 requisições a menos sem mudança de código relevante (o ticket 11 alterou 1 linha). É redistribuição de módulos entre chunks feita pelo Next.
  - O JS compartilhado ficou em 104 kB nas duas versões.
- **Tempos:** as faixas de V2 e atual se sobrepõem em todas as rotas. A maior diferença de mediana é o load de Medicamentos (+82 ms com CPU 4×; faixas 817–968 e 923–1023), junto com +1,9 kB de JS. Nenhuma rota passa de 1,1 s de load. Sem regressão demonstrável nesta máquina; tempos não substituem aparelho e rede móvel.
- **LCP do Resumo** (`lcp.log`): o subtítulo é pintado no mesmo tempo nas duas versões (1348 e 1552 ms). Na atual, o parágrafo "Sem confirmação não significa…" (11.550 px²) que chega com os dados ficou maior que o subtítulo (11.320 px²) e passou a ser o LCP. O load não mudou (910 → 904 ms).
- **CLS do Início 0,000 → 0,033** (`cls.log`): regressão pequena, abaixo de 0,1, causada pela modernização. A V2 já mostrava o vazio falso durante o carregamento (`v2-lcp.log`), mas sem deslocamento. No layout novo, a seção "Para acompanhar" perde altura ao trocar o vazio pelas pessoas. O ticket proposto abaixo resolve as duas coisas.

**Recursos e licenças (PIL-P02-04):** `externos.log` registra 541 requisições em 12 rotas e **nenhuma origem externa**. A modernização (09–11b) não acrescentou arquivo em `public/` nem dependência: o lockfile é idêntico ao da V2 e o `package.json` só mudou nos scripts. Inventário servido:

| Recurso | Origem | Licença / atribuição |
|---|---|---|
| Fontes Baloo 2 e Atkinson Hyperlegible | Google Fonts, baixadas no build por `next/font` e servidas pela aplicação | SIL Open Font License 1.1; sem atribuição obrigatória na tela |
| Figuras de jogos e capas (`public/figuras/twemoji`, 235 SVG) | Twemoji 17.0.3 (jdecked) | CC-BY 4.0; atribuição exibida na Biblioteca de jogos; registro em `public/figuras/twemoji/ORIGEM.md` |
| Ícones do app (`public/icones`) | Próprios do projeto | — |
| Ilustrações e ícones de interface (vazios, boas-vindas, áreas) | SVG original em código (`icones-experiencia.tsx`, `familia-viva.tsx`) | Próprios do projeto |

**Regressão funcional e de permissões (PIL-P02-03):** as correções não mudam dados, chamadas de API, permissões, rotas nem textos. Só mudam *quando* cada estado aparece e o layout. `npm test -w @pef/web` passou 190/190, e o QG-1 do ticket também. Os smokes de autorização e o e2e de partida rodam no QG-2 da entrega (ticket 19). O palco de jogos não foi tocado. O `flex-wrap` do tema e o contorno do cartão-botão valem para toda a aplicação; estão cobertos pela varredura das 21 rotas.

## Ticket proposto (fora do escopo)

**Início mostra "Nenhuma pessoa por aqui ainda" enquanto carrega e quando a carga do Início falha (V2).** Entre a sessão confirmada e a resposta do Início (~1 s com CPU 4×), `cartoes` fica vazio e o painel mostra o estado vazio com a ilustração. Esse vazio vira o LCP da tela; a troca dele pelas pessoas causa o CLS de 0,033.
- **Por que ficou de fora:** a correção pede um sinal de "Início carregado" em `contexto-sessao.tsx`, que também carrega contextos e autorizações.
- **Proposta:** o provedor expõe `inicioCarregado`, e o painel mostra `EstadoCarregando` até lá.
- **Critério:** nenhum estado vazio antes da resposta do Início; o vazio verdadeiro continua aparecendo.

**Robustez ao trocar de pessoa (verificador, anterior ao ticket).** Em Medicamentos e Consultas, `lista` e `listaCarregada` não voltam ao estado inicial quando `pessoaId` muda sem recarregar a página. Se a carga da nova pessoa falhar, a lista da pessoa anterior pode continuar visível. São dados de saúde, então vale um ticket próprio: limpar as listas e a marca ao trocar de pessoa. Critério: com falha na nova pessoa, nenhum dado da anterior na tela.

## Limitações (não verificado por máquina)

- **Leitor de tela real** (TalkBack/VoiceOver), **aparelho físico** e toque real: ficam para o humano no ticket 19.
- **Texto a 200% em 320/390 px:** os achados acima, menos que na V2. O critério WCAG 1.4.4 está atendido a 768 e 1280 px. No celular com texto a 200%, botões de área, abas da Biblioteca e alguns botões longos ainda cortam ou rolam. A correção pode ir para um ticket próprio, se o humano priorizar.
- **Contraste:** coberto só pelo axe. Ficam sem cobertura foco e hover, selos fora do seed e o item incompleto das estrelas.
- **Tempos:** medidos numa única máquina, com rede local.
- **Texto a 200%:** medido com `Page.setFontSizes` em modo headless, não pelo menu do Chrome.

## Roteiro comparativo para a homologação final (ticket 19)

Em aparelho real, com perfil fictício. Para comparar com a V2, abrir a mesma tela na homologação anterior.

1. **Início (390 px):** cartões por pessoa com um botão por área; "Para acompanhar" abaixo. Ao abrir, observar se "Nenhuma pessoa por aqui ainda" pisca (ticket proposto).
2. **Cuidados → Rotina:** um único "Próximo cuidado" e "Outros horários". Com teclado externo ou leitor de tela, cada cartão anuncia remédio e horário e mostra o foco. Sem rede (modo avião depois de abrir o app e recarregar): só a mensagem de erro, sem "Nada previsto para hoje".
3. **Histórico e Resumo:** trocar "Últimos 7 dias" → "Últimos 30 dias"; o cartão de Período não pode pular. A 320 px, "Brincadeiras" aparece inteiro (segunda linha). Num período personalizado sem registros, conferir o vazio ("Nenhum acontecimento neste período" / "Sem dados neste período"), que a máquina não exercitou.
4. **Biblioteca:** título "Biblioteca de <nome>", estrelas, "Sugerir brincadeiras" tracejado, cartões com seta; Jogos com o palco de sempre.
5. **Texto grande:** ajustar o tamanho do texto do aparelho ao máximo e repetir 1–4; anotar o que cortar (comparar com as Limitações).
6. **Leitor de tela:** percorrer 1–4 com TalkBack/VoiceOver: títulos, nome dos botões ("Cuidados de <nome>"), selos de dose com texto e não só cor.
7. **Movimento reduzido:** ativar no aparelho; painéis e menu sem animação.
8. **Contraste:** conferir o número de estrelas da Biblioteca (item incompleto do axe) e os selos de dose sob luz forte.
