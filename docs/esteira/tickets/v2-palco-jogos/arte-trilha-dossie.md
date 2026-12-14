# Dossiê de arte — Trilha das Estrelas e raposa do Bosque (em código, custo zero)

**Demanda:** `V2-PALCO` · **Ticket:** 03 · **Regra de negócio (2026-12-05):** a arte não gera custo; só obra própria em código ou licença gratuita (PAL-09). Não é parecer jurídico.

## 1. Decisões do responsável

| Tema | Decisão |
|---|---|
| Custo | Zero. Sem ilustrador, contrato de cessão, banco pago ou assinatura. |
| Origem da arte | Criada pelo projeto, em código (formas vetoriais em Pixi). Elementos externos só CC0, conferidos. |
| Público | 9 a 12 anos: visual rico, menos infantilizado; noturno aceito. |
| Raposa | Cartoon limpo, sombreado suave; uma só no Bosque (Trilha e Orquestra). |
| Estilo dos jogos | Misto por jogo: um mundo (o Bosque), cada jogo com sua hora do dia. |
| Cenas agora | Só retrato; paisagem recompõe as camadas depois, se o celular deitado for usado. |

## 2. Bíblia do Bosque (proposta; a Trilha é a única com referência pronta no Laboratório)

| Jogo | Hora e clima | Paleta | Elementos |
|---|---|---|---|
| Trilha das Estrelas | Noite, lua cheia | Roxo, azul-noite, brilho rosa-laranja no horizonte | Montanhas, pinheiros, árvores nas laterais, cristais roxos e cogumelos turquesa nos cantos |
| Orquestra do Bosque | Entardecer | Roxo e azul, lua clara, nuvens | Silhuetas de pinheiros, palco oval, vaga-lumes |
| Jardim dos Cristais | Crepúsculo violeta | Violeta e lilás, acentos dourado, azul-água, rosa | Gruta-jardim, cristais, folhas grandes |
| Cobrinha · Nó de Saída | Madrugada fria | Azul-petróleo, névoa | Pedras úmidas, musgo, folhas |
| Feira do Quintal | Dia de sol | Creme, amarelo, verde-folha | Quintal, bancas, frutas |

Regras comuns: luz principal do alto, bordas suaves, sem texto, marca, personagem de terceiros nem estilo de artista nomeado. O personagem e os itens de jogo não fazem parte do cenário.

## 3. Cenário da Trilha em código (retrato)

Camadas, de trás para frente, todas vetoriais e com paralaxe leve:

| Camada | Conteúdo |
|---|---|
| Céu | Degradê azul-noite para roxo; estrelas pequenas que cintilam; lua cheia no alto à direita, com halo |
| Montanhas | Duas fileiras em silhueta, brilho rosa-laranja no horizonte, névoa |
| Pinheiros | Faixa em silhueta; árvores grandes nas bordas esquerda e direita |
| Chão | Clareira plana, lilás médio e uniforme; **centro livre** |
| Primeiro plano | Cristais roxos, cogumelos turquesa que pulsam e folhagem **só nas bordas e cantos**; vaga-lumes e névoa animados pela `vida` |

**Zona segura:** nada importante nos 15% de cada lateral nem no centro da clareira, pois ali o jogo desenha e ali a imagem pode ser cortada ao cobrir a tela.

**Aceite do cenário:** sem texto; centro limpo; uma silhueta laranja de cerca de 90 px e uma estrela amarela de 70 px leem bem sobre a clareira; lua e montanhas visíveis após cortar 16% de cada lateral; nada assustador para a idade (sem rostos em árvores, olhos na névoa); peso do módulo dentro do teto de 250 kB (esperado: poucos kB).

## 4. Raposa em código

### 4.1 Personagem

Esperta, curiosa e ágil; expressiva sem ser "bebê". Pelagem laranja-queimado; creme no peito, no focinho e na ponta da cauda; marrom-escuro nas patas e atrás das orelhas; olho âmbar escuro. Contorno leve, sombreado suave por degradê, luz fria da lua no alto à direita e brilho morno-turquesa de baixo.

### 4.2 Peças do rig

Vista lateral voltada para a direita, em pose neutra (o jogo espelha). Cada peça é uma função de desenho com origem no próprio pivô.

| # | Peça | Pivô e limite de giro |
|---|---|---|
| 1 | Corpo (peito creme) | Centro do tronco |
| 2 | Cabeça com focinho | Pescoço, ±15° |
| 3 | Orelha esquerda | Base, ±25° |
| 4 | Orelha direita | Base, ±25° |
| 5 | Olhos abertos | Presos à cabeça |
| 6 | Olhos fechados | Mesmo encaixe dos abertos |
| 7 | Boca aberta (feliz) | Presa ao focinho |
| 8 | Cauda, base | Emenda no corpo, ±25° |
| 9 | Cauda, meio | Junção com a base, ±25° |
| 10 | Cauda, ponta branca | Junção com o meio, ±25° |
| 11 | Pata dianteira ao fundo | Ombro, ±35°, um tom mais escura |
| 12 | Pata dianteira em primeiro plano | Ombro, ±35° |
| 13 | Pata traseira ao fundo | Quadril, ±35°, um tom mais escura |
| 14 | Pata traseira em primeiro plano | Quadril, ±35° |
| 15 | Chocalho (Orquestra) | Objeto solto, preso à pata 12; só exigido na Orquestra |

**Estados animados pela `vida` (ticket 04):** respirar, piscar, balançar cauda e orelhas, andar, pular ao coletar, alegria.

### 4.3 Aceite da raposa

- Montada em pose neutra, a silhueta é legível sobre lilás e sobre azul-noite a cerca de 90 px de altura.
- Teste de geometria: girar cada peça até o limite não abre vão visível na emenda.
- Respeita `prefers-reduced-motion`: pose estática, sem perder a leitura.
- Sem expressão agressiva, arma ou elemento de marca.
- Módulo dentro do teto de 80 kB.

## 5. Origem e registro

- Tudo o que o projeto desenhar em código entra em `CREDITOS.md` como "autoria própria, em código".
- Elemento externo só se for CC0 (ou licença gratuita equivalente que permita o uso) e com a licença **conferida na página da fonte, na data**, e registrada. Prioridade para elementos genéricos, como partículas e ícones.
- Imagem gerada por IA não é base. Se o responsável quiser usar uma como detalhe opcional e a ferramenta for gratuita para ele, registrar ferramenta, data, pedido e termos; a proteção autoral de imagem de IA é incerta e varia por país.

## 6. Plano B (também a custo zero)

Se o portão do ticket 04 não aprovar o aspecto: refinar formas, degradês, brilho e animação em código; trocar elementos genéricos por CC0; avaliar um personagem em outra técnica gratuita. Contratar ilustrador só por decisão e orçamento do responsável.

## 7. Ação do responsável

Nenhuma para produzir arte. Aprovar o aspecto e a adequação para 9 a 12 anos no celular, no portão do ticket 04.
