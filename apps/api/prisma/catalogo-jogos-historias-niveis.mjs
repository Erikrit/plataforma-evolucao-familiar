/**
 * Histórias em cenas — Médio, Difícil e Expert com conteúdo próprio (PILOTO-01, ticket 02; M03 §18,
 * PIL-P03-01/02). Substitui o deslocamento de fase com teto: cada nível tem 15 fases × 2 histórias
 * novas, sem repetir a solução de outra fase ou nível.
 *
 * A dificuldade cresce, fase a fase e entre níveis na mesma fase, por: cenas (teto de 8, decisão de
 * 13/12/2026), nomes ocultos, intrusas, intrusas plausíveis (`plausivel: true`: do mesmo cenário, mas
 * fora da cadeia da história) e saída da pista. O Fácil continua na raiz da fase.
 *
 * Curadoria: cada história é uma cadeia em que uma cena produz ou permite a seguinte, para haver uma
 * só ordem defensável; a intrusa plausível não substitui nenhuma cena. Sem nomes, as figuras de uma
 * história são todas diferentes. Revisão humana na homologação (amostras 1/8/15 de cada nível).
 * Régua: npm run regua:niveis -w @pef/api -- --jogo historias-cenas
 */

const slug = (texto) =>
  texto
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

/** "🍞 Pegar o pão" → cena; prefixo "~" marca a intrusa plausível. */
function peca(texto) {
  const plausivel = texto.startsWith("~");
  const [simbolo, ...resto] = (plausivel ? texto.slice(1) : texto).split(" ");
  const nome = resto.join(" ");
  return { id: slug(nome), nome, simbolo, ...(plausivel ? { plausivel: true } : {}) };
}

/** História: enunciado, pista (null quando a fase tira a pista), cenas em ordem e intrusas. */
const h = (enunciado, dica, cenas, intrusas = []) => ({ enunciado, dica, cenas, intrusas });

/**
 * Perfil de cada fase: [ocultar nomes, ...histórias]. O número de cenas, de intrusas e de plausíveis e
 * a pista estão nas próprias histórias; a régua confere a progressão.
 */
const MEDIO = [
  [false,
    h("A pipa no céu.", null, ["🪁 Montar a pipa", "🧵 Amarrar a linha na pipa", "🌬️ Vento leva a pipa ao céu"]),
    h("O suco de laranja.", null, ["🍊 Cortar a laranja", "🥤 Pôr o suco no copo", "😋 Beber: que delícia"])],
  [false,
    h("Da ovelha à meia.", "A lã vira linha antes da meia.", ["🐑 Ovelha com muita lã", "✂️ Cortar a lã com tesoura", "🧵 Fazer linha com a lã", "🧦 Tricotar a meia"]),
    h("A sopa de legumes.", "Lave antes de cozinhar.", ["🥕 Colher a cenoura", "💧 Lavar a cenoura com água", "🔥 Cozinhar a sopa no fogo", "🥣 Servir a sopa na tigela"])],
  [false,
    h("Hora de dormir.", null, ["🚿 Tomar banho no chuveiro", "👕 Vestir o pijama", "🛏️ Deitar na cama", "⏰ Acordar com o despertador"]),
    h("O piquenique.", null, ["🧺 Arrumar a cesta", "🚶 Caminhar até o parque", "🥪 Comer o lanche na grama", "♻️ Jogar o lixo na reciclagem"])],
  [true,
    h("Do leite ao queijo.", "O queijo é feito de leite.", ["🐄 Vaca dá leite", "🥛 Leite fresco", "🧀 Queijo pronto", "🥪 Sanduíche de queijo"]),
    h("Do trigo ao pão.", "O pão é feito do trigo.", ["🌾 Trigo no campo", "🚜 Trator colhe o trigo", "🔥 Assar no forno", "🍞 Pão quentinho"])],
  [true,
    h("Do broto ao suco.", "A laranja nasce na árvore.", ["🌱 Plantar a muda", "🌳 Árvore crescida", "🍊 Colher a laranja", "🥤 Suco no copo", "😋 Beber: que delícia"]),
    h("A casa nova.", "O caminhão leva as caixas.", ["📦 Guardar as coisas na caixa", "🚚 Caminhão leva as caixas", "🏠 Chegar na casa nova", "✂️ Abrir a caixa com tesoura", "🧸 Ursinho no quarto novo"])],
  [true,
    h("O brócolis da horta.", null, ["🌱 Plantar a muda de brócolis", "💧 Regar com água", "🥦 Brócolis crescido", "🔥 Cozinhar no fogo", "🍽️ Servir no prato"]),
    h("O presente do amigo.", null, ["🧸 Escolher o ursinho", "📦 Pôr o ursinho na caixa", "🎁 Embrulhar o presente", "🚗 Ir de carro até a festa", "🎉 Entregar na festa"])],
  [true,
    h("Do milho à pipoca.", "A pipoca vem do milho.", ["🌱 Plantar a semente de milho", "💧 Regar com água", "🌽 Colher o milho", "🔥 Esquentar no fogo", "🍿 Pipoca estourando", "😋 Comer: que delícia"]),
    h("A camiseta suja.", "Lave antes de secar.", ["⚽ Jogar bola no campo", "👕 Camiseta suja de terra", "🧺 Pôr no cesto de roupa", "🧼 Lavar com sabão", "💧 Enxaguar com água", "☀️ Secar no sol"])],
  [true,
    h("A pescaria.", null, ["⛵ Barco sai para o lago", "🎣 Jogar a vara de pescar", "🐟 Peixe fisgado", "🧊 Guardar no gelo", "🔥 Assar o peixe no fogo", "🍽️ Servir no prato"]),
    h("O ovo do café da manhã.", null, ["🐔 Galinha bota o ovo", "🥚 Pegar o ovo no ninho", "🍳 Fritar o ovo na frigideira", "🍞 Pôr o ovo no pão", "🍽️ Servir no prato", "😋 Comer: que delícia"])],
  [true,
    h("O girassol.", "A abelha visita a flor aberta.", ["🪴 Encher o vaso de terra", "🌱 Plantar a semente", "💧 Regar com água", "🌻 Girassol aberto", "🐝 Abelha visita o girassol", "🐦 Pássaro come as sementes"], ["🚀 Foguete subindo ao espaço"]),
    h("O dia de neve.", "Vista o cachecol antes de sair.", ["❄️ Neve caindo lá fora", "🧣 Pôr o cachecol", "🚪 Sair pela porta", "⛄ Fazer o boneco de neve", "🏠 Voltar para casa", "☕ Beber chocolate na xícara"], ["🐳 Baleia nadando no mar"])],
  [true,
    h("O banho do cachorro.", "O xampu vem antes do enxágue.", ["🐶 Cachorro sujo de lama", "🪣 Encher o balde de água", "🧴 Passar xampu do frasco", "🧽 Esfregar com a esponja", "💧 Enxaguar com água", "☀️ Secar no sol"], ["~🦴 Osso do cachorro"]),
    h("Da ovelha ao boné.", "Primeiro a lã, depois a linha.", ["🐑 Ovelha com lã comprida", "✂️ Tosar a lã com tesoura", "🧼 Lavar a lã com sabão", "🧵 Fiar a lã em linha", "🧢 Costurar o boné", "🚶 Passear de boné"], ["~🐄 Vaca no pasto"])],
  [true,
    h("Da semente à melancia.", "A flor vem antes da fruta.", ["🌱 Plantar a semente", "💧 Regar com água", "🌸 Flor no pé de melancia", "🐝 Abelha visita a flor", "🍉 Melancia grande", "🍽️ Servir a melancia no prato", "😋 Comer: que delícia"], ["~🐌 Caracol no jardim"]),
    h("A carta para a vovó.", "A carta viaja no caminhão.", ["📄 Pegar o papel", "✏️ Escrever com o lápis", "✉️ Fechar o envelope", "📮 Pôr no correio", "🚚 Caminhão leva a carta", "🏠 Carta chega na casa da vovó", "📖 Vovó lendo a carta"], ["~📎 Clipe de papel"])],
  [true,
    h("O bolo de banana.", null, ["🍌 Descascar a banana", "🥣 Misturar a banana na massa", "🔥 Assar no forno", "🎂 Bolo pronto", "🕯️ Acender a vela", "🎉 Cantar parabéns na festa", "🍽️ Comer o bolo no prato"], ["~🪑 Cadeira da cozinha"]),
    h("Da batata ao purê.", null, ["🌱 Plantar a batata", "💧 Regar a horta com água", "🥔 Colher a batata", "🧽 Esfregar a casca com a esponja", "🔥 Cozinhar no fogo", "🥣 Amassar o purê na tigela", "😋 Comer: que delícia"], ["~🪱 Minhoca na terra"])],
  [true,
    h("Do vaso à salada.", "Lave a fruta antes de servir.", ["🪴 Encher o vaso de terra", "🌱 Plantar a muda de morango", "💧 Regar com água", "🌸 Flor no pé de morango", "🍓 Colher o morango", "🧼 Lavar o morango", "🥣 Pôr na tigela", "😋 Comer: que delícia"], ["~🐞 Joaninha na folha"]),
    h("A viagem de trem.", "O bilhete vem antes do trem.", ["🎒 Arrumar a mochila", "🚶 Caminhar até a estação", "🎫 Comprar o bilhete", "🚂 Trem chega na estação", "🪑 Sentar na cadeira do trem", "🌄 Ver as montanhas da janela", "🏠 Chegar na casa da tia", "🛏️ Dormir na cama nova"], ["~📰 Jornal no banco da estação"])],
  [true,
    h("O mel da colmeia.", "O mel vai no pão antes de comer.", ["🌱 Plantar a semente", "🌸 Flor aberta no jardim", "🐝 Abelha leva o pólen", "🍯 Mel no pote", "🍞 Passar mel no pão", "😋 Comer: que delícia", "🪥 Escovar os dentes", "🛏️ Deitar na cama"], ["~🐌 Caracol na folha", "🦈 Tubarão no fundo do mar"]),
    h("O picolé de frutas.", "Gele antes de comer.", ["🍓 Colher o morango", "🧼 Lavar a fruta", "🥣 Amassar na tigela", "🥤 Pôr o suco no copo", "🧊 Gelar no congelador", "🍭 Picolé pronto", "😋 Chupar: que delícia", "🪥 Escovar os dentes"], ["~🧽 Esponja na pia", "🚁 Helicóptero voando"])],
  [true,
    h("A casa do passarinho.", null, ["🪵 Pegar a madeira", "🪚 Serrar a madeira", "🔨 Martelar a casinha", "🖌️ Pintar a casinha", "🌳 Pendurar na árvore", "🐦 Pássaro chega", "🪺 Ninho com ovos", "🐣 Pintinho sai do ovo"], ["~🍂 Folha seca no chão", "🐘 Elefante na savana"]),
    h("O pão de milho.", null, ["🌽 Colher o milho", "🫙 Guardar o fubá no pote", "🥣 Misturar a massa na tigela", "🔥 Assar no forno", "🍞 Pão de milho pronto", "🧈 Passar manteiga no pão", "🍽️ Servir no prato", "😋 Comer: que delícia"], ["~🐔 Galinha no quintal", "🐧 Pinguim no gelo"])],
];

const DIFICIL = [
  [false,
    h("A planta da janela.", "A muda cresce depois de regar.", ["🪴 Encher o vaso de terra", "🌱 Plantar a muda", "💧 Regar com água", "🌷 Tulipa aberta"]),
    h("O bilhete do amigo.", "Escreva antes de fechar.", ["📄 Pegar o papel", "✏️ Escrever com o lápis", "💌 Fechar o bilhete", "🎒 Guardar na mochila"])],
  [false,
    h("O passeio de bicicleta.", null, ["🧢 Pôr o boné", "🚲 Pedalar a bicicleta", "💦 Suor no calor", "🥤 Beber água no copo"]),
    h("A maçã do lanche.", null, ["🍎 Lavar a maçã", "🥣 Pôr na tigela", "🥄 Comer com a colher", "🪥 Escovar os dentes"])],
  [true,
    h("Do coco à água.", "Colha o coco antes de beber.", ["🌴 Coqueiro na praia", "🥥 Colher o coco", "🥤 Pôr a água do coco no copo", "😋 Beber: que delícia"]),
    h("Do ovo ao pintinho.", "O pintinho sai do ovo.", ["🐔 Galinha choca no ninho", "🥚 Ovo quentinho", "🐣 Pintinho sai do ovo", "🌽 Pintinho come milho"])],
  [true,
    h("O sanduíche da escola.", "O sanduíche vai na mochila.", ["🍞 Cortar o pão", "🧀 Pôr o queijo no pão", "🥪 Sanduíche pronto", "🎒 Guardar na mochila", "🏫 Lanchar na escola"]),
    h("A árvore de maçã.", "A flor vem antes da fruta.", ["🌱 Plantar a semente", "🌳 Árvore crescida", "🌸 Flor na árvore", "🍎 Colher a maçã", "🥧 Torta de maçã"])],
  [true,
    h("O copo de leite.", null, ["🐄 Vaca no pasto", "🪣 Tirar o leite no balde", "🔥 Ferver o leite no fogo", "🥛 Leite no copo", "😋 Beber: que delícia"]),
    h("A torre do castelo.", null, ["🧱 Empilhar os tijolos", "🏗️ Guindaste sobe a torre", "🏰 Castelo pronto", "🔑 Abrir a porta com a chave", "👑 Rei no castelo"])],
  [true,
    h("A abóbora da horta.", "A flor vem antes da abóbora.", ["🌱 Plantar a semente", "💧 Regar com água", "🌼 Flor amarela", "🎃 Abóbora grande", "🔥 Cozinhar no fogo", "🥣 Sopa na tigela"]),
    h("A meia limpa.", "Seque depois de lavar.", ["🧦 Meia suja", "🧺 Pôr no cesto de roupa", "🧼 Lavar com sabão", "💧 Enxaguar com água", "☀️ Secar no sol", "👟 Calçar o tênis com a meia"])],
  [true,
    h("Do cacau ao chocolate.", "O chocolate vem do cacau.", ["🌱 Plantar a muda", "🌳 Árvore crescida", "🫘 Colher o cacau", "☀️ Secar no sol", "🍫 Chocolate pronto", "😋 Comer: que delícia"], ["🐙 Polvo no fundo do mar"]),
    h("O joelho ralado.", "Lave antes de pôr o curativo.", ["🛴 Andar de patinete", "🤕 Cair e machucar", "💧 Lavar com água", "🩹 Pôr o curativo", "🛋️ Descansar no sofá", "😊 Ficar bem de novo"], ["❄️ Floco de neve caindo"])],
  [true,
    h("A sopa da vovó.", "Lave os legumes antes de cozinhar.", ["🥕 Colher a cenoura", "🧼 Lavar a cenoura", "🔥 Cozinhar no fogo", "🥣 Servir na tigela", "🥄 Tomar com a colher", "😋 Que delícia"], ["~🫙 Pote vazio na prateleira"]),
    h("A lagarta e a folha.", "A lagarta vira borboleta.", ["🌳 Árvore no jardim", "🥚 Ovo na folha da árvore", "🐛 Lagarta sai do ovo", "🍃 Lagarta come a folha", "🦋 Borboleta voa", "🌸 Borboleta pousa na flor"], ["~🐞 Joaninha no galho"])],
  [true,
    h("A pizza de casa.", null, ["🌾 Farinha do trigo", "🥣 Misturar a massa na tigela", "🍅 Pôr o tomate na massa", "🧀 Pôr o queijo", "🔥 Assar no forno", "🍕 Pizza pronta"], ["~🥤 Copo de suco"]),
    h("A horta da escola.", null, ["🏫 Chegar à escola", "🪴 Encher o vaso de terra", "🌱 Plantar a muda", "💧 Regar com água", "🥬 Alface crescida", "🥗 Salada no almoço"], ["~📏 Régua na mesa"])],
  [true,
    h("O boneco de neve.", "A neve derrete no sol.", ["❄️ Neve caindo lá fora", "🧥 Vestir o casaco", "🚪 Sair pela porta", "⛄ Fazer o boneco de neve", "🥕 Pôr a cenoura no nariz", "☀️ Sol derrete o boneco", "💧 Água da neve derretida"], ["~🧊 Gelo na pia"]),
    h("O pão de sementes.", "As sementes saem da flor.", ["🌱 Plantar a semente", "💧 Regar com água", "🌻 Girassol aberto", "✂️ Colher a flor seca com tesoura", "🫘 Tirar as sementes", "🥣 Misturar na massa", "🍞 Pão com sementes"], ["~🌷 Tulipa no vaso"])],
  [true,
    h("A vela da festa.", null, ["🥚 Quebrar o ovo", "🥣 Misturar a massa na tigela", "🔥 Assar no forno", "🎂 Bolo pronto", "🕯️ Acender a vela", "🎉 Cantar parabéns na festa", "🌬️ Soprar a vela"], ["~🎁 Presente embrulhado"]),
    h("O passarinho no ninho.", null, ["🌳 Árvore no parque", "🪺 Ninho com ovos", "🐣 Pintinho sai do ovo", "🐛 Lagarta para o filhote", "🐦 Pássaro aprende a voar", "☁️ Pássaro voa até a nuvem", "🌙 Dormir sob a lua"], ["~🍂 Folha seca no chão"])],
  [true,
    h("O sorvete de manga.", "Gele antes de servir.", ["🥭 Colher a manga", "🧼 Lavar a manga", "🥣 Bater a manga na tigela", "🧊 Gelar no congelador", "🍨 Sorvete pronto", "🥄 Comer com a colher", "😋 Que delícia"], ["~🍽️ Prato no armário", "🚂 Trem na estação"]),
    h("O desenho na parede.", "Pinte depois de desenhar.", ["📄 Pegar o papel", "✏️ Desenhar com o lápis", "🖍️ Pintar com giz de cera", "✂️ Recortar o desenho", "📎 Prender com clipe", "🖼️ Pendurar o quadro", "👀 Mostrar o quadro para a família"], ["~📏 Régua na mesa", "🐫 Camelo no deserto"])],
  [true,
    h("O pão do lanche.", null, ["🌾 Trigo no campo", "🚜 Trator colhe o trigo", "🫙 Farinha no pote", "🥣 Misturar a massa na tigela", "🔥 Assar no forno", "🍞 Pão quentinho", "🧈 Passar manteiga no pão", "😋 Comer: que delícia"], ["~🐄 Vaca no pasto", "🦒 Girafa na savana"]),
    h("O caminho da água.", null, ["☀️ Sol esquenta o mar", "☁️ Nuvem se forma", "🌧️ Chuva cai", "💧 Gotas molham a terra", "🌱 Broto nasce", "🌸 Flor aberta", "🐝 Abelha visita a flor", "🍯 Mel no pote"], ["~☂️ Guarda-chuva fechado", "🐘 Elefante na savana"])],
  [true,
    h("A colheita de uvas.", "A flor vem antes da uva.", ["🌱 Plantar a muda", "💧 Regar com água", "🌸 Flor na videira", "🍇 Colher a uva", "🧺 Pôr na cesta", "🥤 Suco de uva no copo", "😋 Beber: que delícia", "🪥 Escovar os dentes"], ["~🐞 Joaninha na folha", "~🐌 Caracol na folha"]),
    h("A pipa no parque.", "A linha vai antes do vento.", ["📄 Pegar o papel", "✂️ Recortar o papel", "🪁 Montar a pipa", "🧵 Amarrar a linha", "🌬️ Vento sopra", "☁️ Pipa perto da nuvem", "🌧️ Chuva começa", "🏠 Voltar para casa"], ["~⚽ Bola no gramado", "~🐦 Pássaro no galho"])],
  [true,
    h("A fogueira do acampamento.", null, ["⛺ Montar a barraca", "🪵 Juntar a lenha", "🔥 Acender a fogueira", "🌽 Assar o milho", "😋 Comer: que delícia", "🌙 Dormir sob a lua", "☀️ Acordar com o sol", "🎒 Arrumar a mochila para voltar"], ["~🦉 Coruja na árvore", "~🍄 Cogumelo no chão"]),
    h("A caneca de barro.", null, ["🪣 Pegar barro no balde", "💧 Molhar o barro", "✋ Moldar a caneca com a mão", "☀️ Secar no sol", "🔥 Queimar no forno", "🖌️ Pintar a caneca", "☕ Café na xícara de barro", "😋 Beber: que delícia"], ["~🍽️ Prato no armário", "~🥄 Colher na gaveta"])],
];

const EXPERT = [
  [false,
    h("A muda de feijão.", null, ["🫙 Pôr algodão no pote", "🫘 Pôr o feijão no algodão", "💧 Molhar com água", "🌱 Broto nasce"], ["~🥄 Colher na mesa"]),
    h("A lanterna da noite.", null, ["🌙 Noite de lua", "🔦 Acender a lanterna", "🔍 Procurar o ursinho", "🧸 Achar o ursinho"], ["~🕯️ Vela na mesa"])],
  [true,
    h("A limonada.", "O gelo vai no suco pronto.", ["🍋 Cortar o limão", "🥤 Espremer no copo", "🧊 Pôr gelo", "😋 Beber: que delícia"], ["~🍞 Pão na mesa"]),
    h("O bolo de milho.", "O milho vai na massa.", ["🌽 Colher o milho", "🥣 Misturar a massa", "🔥 Assar no forno", "🎂 Bolo de milho pronto"], ["~🪑 Cadeira da cozinha"])],
  [true,
    h("A meia furada.", "A linha vai na agulha antes de costurar.", ["🧦 Meia furada", "🧵 Pôr a linha na agulha", "🪡 Costurar o furo", "👟 Calçar o tênis", "⚽ Jogar bola"], ["~🧢 Boné no cabide"]),
    h("O suco de uva.", "Lave antes de amassar.", ["🍇 Colher a uva", "🧼 Lavar a uva", "🥣 Amassar na tigela", "🥤 Suco no copo", "😋 Beber: que delícia"], ["~🍌 Banana na fruteira"])],
  [true,
    h("O biscoito da vovó.", null, ["🥚 Quebrar o ovo", "🥣 Misturar a massa na tigela", "⭐ Cortar biscoito de estrela", "🔥 Assar no forno", "🍪 Biscoito pronto"], ["~☕ Xícara na mesa"]),
    h("A carta perdida.", null, ["✏️ Escrever com o lápis", "💌 Fechar o envelope", "🌬️ Vento leva a carta", "🔎 Procurar com a lupa", "📮 Pôr no correio"], ["~📘 Livro na estante"])],
  [true,
    h("O jardim de tulipas.", "A abelha visita a flor aberta.", ["🪴 Encher o vaso de terra", "🌱 Plantar a muda", "💧 Regar com água", "🌷 Tulipa aberta", "🐝 Abelha visita a tulipa", "🍯 Mel no pote"], ["~🐌 Caracol na folha"]),
    h("A chuva na horta.", "A nuvem vem antes da chuva.", ["☀️ Sol esquenta o mar", "☁️ Nuvem se forma", "🌧️ Chuva cai na horta", "🌱 Broto nasce", "🥕 Colher a cenoura", "🍽️ Servir no prato"], ["~🪣 Balde no quintal"])],
  [true,
    h("O pão de queijo.", "O queijo vai na massa.", ["🐄 Vaca dá leite", "🧀 Queijo pronto", "🥣 Misturar o queijo na massa", "✋ Enrolar bolinhas com a mão", "🔥 Assar no forno", "😋 Comer: que delícia"], ["🦀 Caranguejo na areia", "~🍳 Frigideira no fogão"]),
    h("A bicicleta nova.", "Aperte o parafuso antes de pedalar.", ["🎁 Ganhar o presente", "✂️ Abrir a fita com tesoura", "📦 Tirar da caixa", "🔩 Apertar o parafuso", "🚲 Bicicleta pronta", "🌳 Pedalar até o parque"], ["🦓 Zebra na savana", "~🛴 Patinete na garagem"])],
  [true,
    h("A tartaruga marinha.", "Os filhotes vão para o mar.", ["🌙 Lua na praia", "🐢 Tartaruga na areia", "🥚 Ovos na areia", "☀️ Sol esquenta os ovos", "🌊 Filhotes correm para o mar", "🐟 Nadar com os peixes"], ["~🦀 Caranguejo na areia", "~🪨 Pedra na praia"]),
    h("A geleia de morango.", "Cozinhe antes de pôr no pote.", ["🍓 Colher o morango", "🧼 Lavar o morango", "🔥 Cozinhar no fogo", "🫙 Pôr a geleia no pote", "🍞 Passar no pão", "😋 Comer: que delícia"], ["~🧽 Esponja na pia", "~🥛 Leite na geladeira"])],
  [true,
    h("A chegada do inverno.", null, ["🌬️ Vento frio sopra", "🍂 Folhas caem", "❄️ Neve caindo", "🧥 Vestir o casaco", "⛄ Fazer o boneco de neve", "☕ Beber chocolate na xícara"], ["~🪑 Cadeira na varanda", "~🕯️ Vela na janela"]),
    h("O banho de mangueira.", null, ["☀️ Sol muito quente", "🚰 Abrir a torneira", "💦 Respingo de água", "🧴 Passar sabonete do frasco", "💧 Enxaguar com água", "🧺 Toalha do cesto"], ["~🩴 Chinelo no quintal", "~🐶 Cachorro no quintal"])],
  [true,
    h("A plantação de arroz.", "A água vem antes da muda.", ["🌧️ Chuva enche o campo", "🌱 Plantar a muda", "🌾 Arroz crescido no campo", "🚜 Trator colhe o arroz", "🍚 Cozinhar o arroz", "🍽️ Servir no prato", "😋 Comer: que delícia"], ["~🥔 Batata na horta"]),
    h("A pintura da casa.", "A parede seca antes de pintar.", ["🏠 Casa com parede velha", "🪜 Subir na escada", "🧽 Lavar a parede com a esponja", "☀️ Secar no sol", "🖌️ Pintar a parede", "🏡 Casa colorida", "🎉 Festa na casa nova"], ["~🪑 Cadeira na varanda"])],
  [true,
    h("A sopa de abóbora.", null, ["🎃 Colher a abóbora", "🧼 Lavar a abóbora", "🔥 Cozinhar no fogo", "🥣 Bater a sopa na tigela", "🥄 Tomar com a colher", "😋 Que delícia", "🪥 Escovar os dentes"], ["~🧺 Cesta vazia"]),
    h("O voo do balão.", null, ["🎈 Encher o balão", "🧵 Amarrar a linha", "🌬️ Vento puxa o balão", "👋 Soltar a linha", "☁️ Balão chega na nuvem", "🌧️ Chuva cai", "🌈 Arco-íris aparece"], ["~🐦 Pássaro no céu"])],
  [true,
    h("A pescaria no rio.", "O peixe vai no gelo antes do fogo.", ["🪱 Cavar a minhoca", "🎣 Pôr a minhoca no anzol", "🌊 Jogar o anzol no rio", "🐟 Peixe fisgado", "🧊 Guardar no gelo", "🔥 Assar o peixe no fogo", "🍽️ Servir no prato"], ["~🦆 Pato no rio", "🚀 Foguete subindo ao espaço"]),
    h("O sorvete de morango.", "Bata antes de gelar.", ["🍓 Colher o morango", "🧼 Lavar o morango", "🥣 Bater na tigela", "🧊 Gelar no congelador", "🍦 Sorvete pronto", "🥄 Comer com a colher", "😋 Que delícia"], ["~🧽 Esponja na pia", "🐫 Camelo no deserto"])],
  [true,
    h("A cabana na floresta.", null, ["🌳 Árvore caída", "🪓 Cortar a madeira", "🪵 Empilhar os troncos", "🔨 Martelar a cabana", "🛖 Cabana pronta", "🔥 Fogueira na frente", "🌙 Dormir sob a lua"], ["~🍄 Cogumelo no chão", "~🦉 Coruja no galho"]),
    h("O suco de melancia.", null, ["🌱 Plantar a semente", "💧 Regar com água", "🍉 Colher a melancia", "🧼 Lavar a melancia", "🥣 Bater na tigela", "🥤 Suco no copo", "😋 Beber: que delícia"], ["~🐞 Joaninha na folha", "~🪴 Vaso na janela"])],
  [true,
    h("Do algodão à camiseta.", "Fie antes de costurar.", ["🌱 Plantar o algodão", "☁️ Algodão branco como nuvem", "🧺 Colher na cesta", "🧵 Fiar a linha", "🪡 Costurar com a agulha", "👕 Camiseta nova", "🧼 Lavar com sabão", "☀️ Secar no sol"], ["~🐑 Ovelha no pasto", "~🧸 Ursinho na cama"]),
    h("O passeio de barco.", "O colete vem antes do barco.", ["🎒 Arrumar a mochila", "🚗 Ir de carro até o lago", "🦺 Vestir o colete", "⛵ Barco sai no lago", "🌬️ Vento leva o barco", "🐟 Ver o peixe nadar", "🌅 Sol se pondo", "🏠 Voltar para casa"], ["~🦆 Pato no lago", "~🪨 Pedra na margem"])],
  [true,
    h("O pé de feijão.", null, ["🫘 Feijão no pote", "💧 Molhar o algodão", "🌱 Broto nasce", "🪴 Pôr o broto no vaso", "☀️ Sol na janela", "🌿 Pé de feijão crescido", "🧺 Colher na cesta", "🍽️ Servir no prato"], ["~🐞 Joaninha na folha", "~🐌 Caracol no vaso", "🚁 Helicóptero voando"]),
    h("A caixa de correio.", null, ["📄 Pegar o papel", "✏️ Escrever com o lápis", "💌 Fechar o envelope", "📮 Pôr no correio", "🚚 Caminhão leva a carta", "🏠 Carta chega em casa", "✂️ Abrir com a tesoura", "📖 Lendo a carta"], ["~📦 Caixa de papelão", "~📰 Jornal na porta", "🐬 Golfinho no mar"])],
  [true,
    h("O mel da floresta.", null, ["🌱 Broto nasce", "🌳 Árvore crescida", "🌸 Flor na árvore", "🐝 Abelha leva o pólen", "🍯 Mel no pote", "🧺 Levar na cesta", "🍞 Passar mel no pão", "😋 Comer: que delícia"], ["~🐿️ Esquilo no galho", "~🐞 Joaninha na folha", "~🍄 Cogumelo no chão"]),
    h("A torta de maçã.", null, ["🌳 Árvore crescida", "🌸 Flor na árvore", "🍎 Colher a maçã", "🧼 Lavar a maçã", "🥣 Misturar com a massa", "🔥 Assar no forno", "🥧 Torta pronta", "😋 Comer: que delícia"], ["~🪑 Cadeira da cozinha", "~🫙 Pote vazio", "~🕯️ Vela na mesa"])],
];

/** Monta a configuração de um nível: só as histórias, com nomes ocultos e pista conforme a fase. */
const montar = ([ocultarNomes, ...historias]) => ({
  conjuntos: historias.map(({ enunciado, dica, cenas, intrusas }) => ({
    enunciado,
    ...(dica ? { dica } : {}),
    ...(ocultarNomes ? { ocultarNomes: true } : {}),
    cenas: cenas.map(peca),
    ...(intrusas.length ? { intrusas: intrusas.map(peca) } : {}),
  })),
});

/** Médio, Difícil e Expert de cada fase (índice 0 = fase 1). */
export const NIVEIS_HISTORIAS = Object.freeze({
  medio: MEDIO.map(montar),
  dificil: DIFICIL.map(montar),
  expert: EXPERT.map(montar),
});
