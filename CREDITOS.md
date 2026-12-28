# Créditos

Ideias de terceiros adaptadas na esteira (`.claude/`). Nenhum código foi copiado; o texto foi reescrito.

| Origem | Licença | O que inspirou | Onde |
|---|---|---|---|
| [DietrichGebert/ponytail](https://github.com/DietrichGebert/ponytail) | MIT | Menor mudança completa: listar o alcance antes de escrever, escada de degraus, atalho com limite declarado, linha de riscos não verificados, achado de revisão com caso concreto e eixo de carga esperada | `.claude/skills/implementar/SKILL.md`, `.claude/agents/revisor-padroes.md` |

## Sons dos jogos

| Som | Origem | Licença | Onde |
|---|---|---|---|
| Comemoração de fase (3 notas) e de trilha (6 notas) | Autoria própria: notas sintetizadas no aparelho com Web Audio, sem arquivo de áudio nem biblioteca | Própria do projeto | `apps/web/src/lib/som-comemoracao.ts` (JOG-V2-05) |
| Orquestra do Bosque — tom curto por músico (S/O/C/R) | Autoria própria: quatro frequências distintas no Web Audio, sem arquivo | Própria do projeto | `apps/web/src/lib/som-orquestra.ts` (exceção JOG-V2-05 / Ritmo e áudio) |

## Imagens dos jogos

Regra de negócio (DEC-01 a 04, revisão de Produto de 06/12/2026): custo adicional zero. Entram ilustrações originais geradas por IA para o projeto, arte própria em código e recursos gratuitos compatíveis com uso familiar não comercial (CC0, BY, SA, NC e licenças próprias). Por arquivo, conferir modificação, distribuição no Git e no cliente, atribuição e compartilhamento pela mesma licença, e registrar aqui origem, termos, data e alterações antes de entrar no repositório. Origem incerta ou uso incompatível fica fora. Reavaliar antes de comercializar.

| Imagem | Ferramenta ou origem | Data | Termos de uso conferidos | Licença | Onde |
|---|---|---|---|---|---|
| Vida da Trilha: vaga-lumes, poeira dos passos e faíscas da coleta | Autoria própria, em código: formas vetoriais desenhadas pelo projeto, sem arquivo de imagem | 2026-12-06 | Não se aplica: obra do projeto | Própria do projeto | `apps/web/src/componentes/desenvolvimento/jogos/estrelas/renderizador-pixi.ts` e `.../jogos/vida/vida.ts` (V2-PALCO 04) |
| Estrelas, halo, sombra da raposa, marcas de destino e dica, pedras musgosas (provisórias, a aprovar) | Autoria própria, em código, no estilo do protótipo aprovado | 2026-12-06 | Não se aplica: obra do projeto | Própria do projeto | `apps/web/src/componentes/desenvolvimento/jogos/estrelas/renderizador-pixi.ts` (V2-PALCO 04B) |

## Trilha V2 · 06/12/2026

Arte original gerada com ChatGPT Image para o projeto, a partir da proposta central aprovada. Uso autorizado pelo responsável. [Acervo](docs/esteira/tickets/v2-palco-jogos/referencia-04b/). clareira.png → clareira.webp (compressão), raposa.png → raposa.webp (900×600, compressão com transparência). Trilha-v2.html incorpora esses WebPs. Sem licença CC0 atribuída às gerações.

Na aplicação (V2-PALCO 04B, 06/12/2026): `clareira.webp` e `raposa.webp` copiados sem alteração (mesmo SHA-256 do acervo) para `apps/web/src/componentes/desenvolvimento/jogos/arte/trilha/`, distribuídos no Git e servidos ao cliente pelo build. Na tela, a clareira é recortada e esfumada em tempo de execução (sem esticar), sem mudar o arquivo. Substituem a arte em código do V2-PALCO 03 (céu, lua, montanhas, pinheiros, chão lilás, cristais, cogumelos, folhagem e raposa em peças), removida.

## Jardim dos Cristais (JOGOS-2D 03B)

Cenário do protótipo aprovado `Jardim-dos-Cristais-v2.html` (07/12/2026), extraído do WebP embutido e copiado para `apps/web/src/componentes/desenvolvimento/jogos/arte/cristais/jardim.webp`. Uso autorizado pelo responsável. Sem licença CC0 atribuída à geração.

## Memória de figuras (PALCO 05)

Arte 2.5D original gerada por IA para o projeto e aprovada pelo responsável em 06/12/2026. [Cenário otimizado em WebP](docs/esteira/tickets/v2-palco-jogos/referencia-05-memoria/mesa-memoria.webp).

## Letra inicial e Adivinha pela pista

Cenários Cartoon 2.5D gerados por IA para a plataforma e aprovados em 07/12/2026. Os WebPs correspondem às imagens embutidas nos [protótipos aprovados](docs/esteira/tickets/v2-palco-jogos/referencia-05-escolha/).

## Lote Labirinto do PALCO 05

Cenários Cartoon 2.5D originais gerados por IA para o projeto e aprovados em 07/12/2026. [WebPs e protótipos](docs/esteira/tickets/v2-palco-jogos/referencia-05-labirinto/). Mascote reutilizado da Trilha das Estrelas.

## Dupla de Ordenação do PALCO 05

Cenários Cartoon 2.5D gerados por IA para o projeto e aprovados em 07/12/2026. [Protótipos e WebPs](docs/esteira/tickets/v2-palco-jogos/referencia-05-ordenacao/). `cinema.webp` e `oficina.webp` copiados sem alteração para `apps/web/src/componentes/desenvolvimento/jogos/arte/ordenacao/`.

## Sudoku de figuras

Cenário Cartoon 2.5D gerado por IA para o projeto e aprovado em 07/12/2026. [Cenário WebP](docs/esteira/tickets/v2-palco-jogos/referencia-05-sudoku/sudoku-ok.webp), copiado sem alteração para `apps/web/src/componentes/desenvolvimento/jogos/arte/sudoku/azulejos.webp`.

## Do menor ao maior

Cenário Cartoon 2.5D gerado por IA para o projeto e aprovado em 07/12/2026. [Cenário WebP](docs/esteira/tickets/v2-palco-jogos/referencia-05-ordenacao/pista-aprovada.webp), copiado sem alteração para `apps/web/src/componentes/desenvolvimento/jogos/arte/ordenacao/pista.webp`.

## Cobrinha · Nó de Saída

O cenário `cobrinha/clareira.webp` reproduz o WebP incorporado ao protótipo Cobrinha-No-de-Saida-v4.html. A grade, os corpos, as caudas e as cabeças são desenhados em código a partir dessa referência original do projeto.

## Orquestra do Bosque

O cenário `orquestra/bosque.webp` reproduz o WebP incorporado ao protótipo Orquestra-do-Bosque-v2.html. Os quatro músicos (animal, instrumento e símbolo) e os realces de apresentação/resposta são desenhados em código a partir dessa referência original do projeto.

## Feira do Quintal

O cenário `feira/feira.webp` reproduz o WebP incorporado ao protótipo Feira-do-Quintal.html. Banca, cesta e conferência por tipo seguem essa referência original do projeto.

## Canais do Jardim

Arte vetorial própria do projeto, desenhada em código (SVG em `canais/tabuleiro.tsx`) a partir da [revisão v1](docs/esteira/tickets/piloto-01/prototipo-12/Canais-do-Jardim-revisao-v1.html) aceita em 18/12/2026: jardim, canos de cobre, nascente com volante, comportas, canteiros, flores, vazamento e gota vazia. Sem imagem externa, sem atribuição de terceiros e sem custo (PAL-09); o tabuleiro não baixa imagem e usa a fonte do sistema (PAL-10). A capa `arte/capas/canais-jardim.webp` (600×400, 11 kB) é o mesmo desenho, convertido em WebP com sharp, já instalado; a figura 💧 (`1f4a7`) sobre ela é Twemoji 17.0.3, CC-BY 4.0, já presente no projeto.

## Quebra-cabeça da Clareira

Arte vetorial própria do projeto, desenhada em código (SVG em `quebra-cabeca/figuras.tsx` e `quebra-cabeca/tabuleiro.tsx`) a partir do [protótipo aprovado](docs/esteira/tickets/v2-curadoria/referencias-aprovadas/Quebra-Cabeca-da-Clareira-8-Pecas.html): coelho, pássaro, morango e pera vêm do protótipo; raposa, gato, coruja, pato, maçã, laranja, tartaruga e caracol seguem o mesmo traço; costura com encaixe, silhuetas tracejadas, céu ao entardecer, vaga-lumes e bandeja de madeira. O palco reaproveita `arte/trilha/clareira.webp`, já servida pela Trilha das Estrelas (sem peso novo). Sem imagem externa, sem atribuição de terceiros e sem custo (PAL-09); o tabuleiro não baixa imagem própria e usa a fonte do sistema (PAL-10). A capa `arte/capas/quebra-cabeca-clareira.webp` (600×400, 8 kB) é o mesmo desenho, convertido em WebP com sharp, já instalado; a figura 🧩 (`1f9e9`) sobre ela é Twemoji 17.0.3, CC-BY 4.0, já presente no projeto.

## Capas do catálogo de Jogos Digitais (PALCO 08D)

Protótipo aprovado em 08/12/2026: [Catalogo-Jogos-Digitais-Completo.html](docs/esteira/tickets/v2-palco-jogos/referencia-08d/Catalogo-Jogos-Digitais-Completo.html). Em `apps/web/src/componentes/desenvolvimento/jogos/arte/capas/`, em 09/12/2026:

- **13 capas derivadas** dos cenários já registrados acima: recorte 600×400 na altura de 54% (posição do protótipo) e compressão WebP com sharp. Origem e licença seguem as do cenário de cada jogo. Trilha e Ligue os pontos tinham a mesma imagem no protótipo; só a Trilha mantém a clareira.
- **`ligue-pontos.webp`:** capa própria desenhada em código (SVG do projeto: céu noturno, pontos numerados, traço e lápis) e convertida em WebP. Própria do projeto.
- **Figuras sobre as capas:** Twemoji 17.0.3, CC-BY 4.0. Para este ticket entraram `1f48e`, `1f40d`, `1f3b5`, `1f98b`, `1f98a`, `1f9e9` e `1f520`, sem modificação. Origem em `apps/web/public/figuras/twemoji/ORIGEM.md`.
