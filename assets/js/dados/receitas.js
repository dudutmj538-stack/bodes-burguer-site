/*
 * Receitas e camadas de cada lanche, usadas pela apresentação "por dentro do lanche".
 *
 * As camadas são FATIAS DA FOTO REAL de cada produto (não há imagens separadas
 * de ingredientes no cardápio da loja). Cada lanche tem sua própria foto,
 * suas próprias alturas de corte e apenas os ingredientes da sua receita
 * (tirada da descrição oficial em dados/cardapio.js).
 *
 * Coordenadas em fração da foto original (0 a 1):
 *   recorte:   [x, y, lado]   quadrado da foto exibido no palco
 *   camadas:   { de, ate }    faixa horizontal da foto (de cima para baixo)
 *   marcadores { ing, x, y }  ponto exato do ingrediente na foto
 *   tambem:    ingredientes da receita que não aparecem na foto
 *   acompanha: itens que a descrição diz que acompanham o lanche
 */
window.Site = window.Site || {};

window.Site.ingredientes = {
  'pao-brioche': { nome: 'Pão de brioche', descricao: 'Pão macio e dourado, de massa amanteigada, que fecha o lanche.' },
  'pao-brioche-base': { nome: 'Base de brioche', descricao: 'A metade de baixo do pão de brioche, que sustenta as camadas.' },
  'pao-australiano': { nome: 'Pão australiano', descricao: 'Pão escuro e levemente adocicado, a assinatura do Bull Cheddar.' },
  'pao-australiano-base': { nome: 'Base de pão australiano', descricao: 'A metade de baixo do pão australiano.' },
  'contra-file': { nome: 'Contra-filé 150 g', descricao: 'Hambúrguer artesanal de contra-filé, com 150 g.' },
  'carne-4': { nome: '4 hambúrgueres de contra-filé', descricao: 'Quatro hambúrgueres artesanais de contra-filé de 150 g cada.' },
  'costela': { nome: 'Costela grelhada 150 g', descricao: '150 g de costela grelhada do chef.' },
  'frango': { nome: 'Filé de frango 150 g', descricao: 'Filé de frango de 150 g com tempero do chef.' },
  'queijo-prato': { nome: 'Queijo prato', descricao: 'Fatia de queijo prato derretida sobre a carne.' },
  'queijos-4': { nome: '4 queijos', descricao: 'Uma fatia de queijo derretida sobre cada um dos quatro hambúrgueres.' },
  'cheddar': { nome: 'Cheddar', descricao: 'Cheddar derretido sobre a carne.' },
  'queijo-brie': { nome: 'Queijo brie', descricao: 'Queijo brie, de casca branca e sabor suave.' },
  'crispy-bacon': { nome: 'Crispy de bacon', descricao: 'Bacon frito até ficar crocante.' },
  'bacon': { nome: 'Bacon', descricao: 'Bacon frito sobre os hambúrgueres.' },
  'bacon-cebola-caramelizada': { nome: 'Crispy de bacon e cebola caramelizada', descricao: 'Bacon crocante misturado à cebola caramelizada, cozida até dourar.' },
  'cebola-bacon-crisps': { nome: 'Crispy de cebola e bacon', descricao: 'Cebola e bacon fritos até ficarem crocantes.' },
  'molho-gorgonzola': { nome: 'Molho gorgonzola', descricao: 'Molho cremoso de queijo gorgonzola.' },
  'molho-chef': { nome: 'Molho especial do chef', descricao: 'O molho da casa, receita do chef.' },
  'geleia-pimenta': { nome: 'Geleia de pimenta', descricao: 'Geleia agridoce de pimenta.' },
  'mel': { nome: 'Mel da Serra da Bocaina', descricao: 'Mel direto da Serra da Bocaina, regado sobre o lanche.' },
  'rucula': { nome: 'Rúcula fresca', descricao: 'Folhas de rúcula fresca.' },
  'alface': { nome: 'Alface americana', descricao: 'Folhas crocantes de alface americana.' },
  'cebola-roxa': { nome: 'Cebola roxa', descricao: 'Cebola roxa crua, em rodelas.' },
  'onion-rings': { nome: 'Onion rings', descricao: 'Anéis de cebola empanados e fritos.' },
  'barbecue': { nome: 'Barbecue', descricao: 'Molho barbecue.' },
  'shitake': { nome: 'Shitake', descricao: 'Cogumelo shitake.' }
};

window.Site.montagens = {
  // BACON GORGONZOLA: contra-filé 150g, queijo prato, crispy de bacon, molho gorgonzola, pão de brioche
  5558511: {
    recorte: [0.05, 0.14, 0.86],
    camadas: [
      { de: 0.24, ate: 0.49, marcadores: [{ ing: 'pao-brioche', x: 0.5, y: 0.36 }] },
      { de: 0.49, ate: 0.64, marcadores: [{ ing: 'molho-gorgonzola', x: 0.25, y: 0.55 }, { ing: 'crispy-bacon', x: 0.62, y: 0.58 }] },
      { de: 0.64, ate: 0.78, marcadores: [{ ing: 'queijo-prato', x: 0.5, y: 0.72 }] },
      { de: 0.78, ate: 0.85, marcadores: [{ ing: 'contra-file', x: 0.55, y: 0.81 }] },
      { de: 0.85, ate: 0.94, marcadores: [{ ing: 'pao-brioche-base', x: 0.5, y: 0.89 }] }
    ]
  },

  // HONNEY BRIE GREEN: contra-filé 150g, queijo brie, crispy de bacon, mel da Serra da Bocaina, rúcula
  5558512: {
    recorte: [0.15, 0.06, 0.7],
    camadas: [
      { de: 0.16, ate: 0.39, marcadores: [{ ing: 'mel', x: 0.455, y: 0.27 }] },
      { de: 0.39, ate: 0.48, marcadores: [{ ing: 'pao-brioche', x: 0.45, y: 0.43 }] },
      { de: 0.48, ate: 0.535, marcadores: [{ ing: 'rucula', x: 0.25, y: 0.515 }, { ing: 'crispy-bacon', x: 0.6, y: 0.495 }] },
      { de: 0.535, ate: 0.61, marcadores: [{ ing: 'queijo-brie', x: 0.32, y: 0.565 }, { ing: 'contra-file', x: 0.62, y: 0.58 }] },
      { de: 0.61, ate: 0.68, marcadores: [{ ing: 'pao-brioche-base', x: 0.45, y: 0.645 }] }
    ]
  },

  // ZECA PIMENTEIRA: contra-filé 150g, queijo prato, cebola e bacon crisps, geleia de pimenta, pão brioche; molho do chef
  5558514: {
    recorte: [0, 0, 1],
    camadas: [
      { de: 0.02, ate: 0.31, marcadores: [{ ing: 'pao-brioche', x: 0.5, y: 0.17 }] },
      { de: 0.31, ate: 0.41, marcadores: [{ ing: 'cebola-bacon-crisps', x: 0.55, y: 0.36 }] },
      { de: 0.41, ate: 0.51, marcadores: [{ ing: 'queijo-prato', x: 0.45, y: 0.46 }] },
      { de: 0.51, ate: 0.66, marcadores: [{ ing: 'contra-file', x: 0.5, y: 0.58 }] },
      { de: 0.66, ate: 0.82, marcadores: [{ ing: 'pao-brioche-base', x: 0.5, y: 0.75 }] }
    ],
    tambem: ['geleia-pimenta'],
    acompanha: ['molho-chef']
  },

  // CHEDDAR BACON: contra-filé 150g, cheddar, crispy de bacon, pão de brioche; molho especial do chef
  5558516: {
    recorte: [0.1, 0.12, 0.8],
    camadas: [
      { de: 0.16, ate: 0.45, marcadores: [{ ing: 'pao-brioche', x: 0.5, y: 0.3 }] },
      { de: 0.45, ate: 0.53, marcadores: [{ ing: 'crispy-bacon', x: 0.64, y: 0.5 }] },
      { de: 0.53, ate: 0.65, marcadores: [{ ing: 'cheddar', x: 0.4, y: 0.58 }] },
      { de: 0.65, ate: 0.79, marcadores: [{ ing: 'contra-file', x: 0.45, y: 0.71 }] },
      { de: 0.79, ate: 0.88, marcadores: [{ ing: 'pao-brioche-base', x: 0.5, y: 0.83 }] }
    ],
    acompanha: ['molho-chef']
  },

  // BULL CHEDDAR AUSTRALIANO: contra-filé 150g, cheddar, crispy de bacon, cebola caramelizada, pão australiano; molho do chef
  5558515: {
    recorte: [0.1, 0.15, 0.8],
    camadas: [
      { de: 0.25, ate: 0.43, marcadores: [{ ing: 'pao-australiano', x: 0.5, y: 0.34 }] },
      { de: 0.43, ate: 0.51, marcadores: [{ ing: 'bacon-cebola-caramelizada', x: 0.5, y: 0.47 }] },
      { de: 0.51, ate: 0.60, marcadores: [{ ing: 'cheddar', x: 0.6, y: 0.56 }] },
      { de: 0.60, ate: 0.73, marcadores: [{ ing: 'contra-file', x: 0.45, y: 0.67 }] },
      { de: 0.73, ate: 0.83, marcadores: [{ ing: 'pao-australiano-base', x: 0.5, y: 0.78 }] }
    ],
    acompanha: ['molho-chef']
  },

  // MEGA: contra-filé 150g, queijo prato, crispy de bacon, alface americana, cebola roxa, molho gorgonzola, pão de brioche; molho do chef
  5558517: {
    recorte: [0.05, 0.1, 0.9],
    camadas: [
      { de: 0.21, ate: 0.42, marcadores: [{ ing: 'pao-brioche', x: 0.5, y: 0.32 }] },
      { de: 0.42, ate: 0.50, marcadores: [{ ing: 'crispy-bacon', x: 0.74, y: 0.46 }, { ing: 'queijo-prato', x: 0.52, y: 0.488 }] },
      { de: 0.50, ate: 0.65, marcadores: [{ ing: 'contra-file', x: 0.55, y: 0.6 }, { ing: 'cebola-roxa', x: 0.88, y: 0.62 }] },
      { de: 0.65, ate: 0.79, marcadores: [{ ing: 'alface', x: 0.25, y: 0.7 }] },
      { de: 0.79, ate: 0.91, marcadores: [{ ing: 'pao-brioche-base', x: 0.5, y: 0.85 }] }
    ],
    tambem: ['molho-gorgonzola'],
    acompanha: ['molho-chef']
  },

  // FURIOSO: costela grill 150g, queijo prato, onion rings, barbecue, molho especial, pão de brioche
  5558521: {
    recorte: [0.1, 0.28, 0.66],
    camadas: [
      { de: 0.38, ate: 0.49, marcadores: [{ ing: 'pao-brioche', x: 0.45, y: 0.43 }] },
      { de: 0.49, ate: 0.57, marcadores: [{ ing: 'onion-rings', x: 0.5, y: 0.53 }] },
      { de: 0.57, ate: 0.67, marcadores: [{ ing: 'barbecue', x: 0.35, y: 0.6 }, { ing: 'queijo-prato', x: 0.58, y: 0.59 }, { ing: 'costela', x: 0.64, y: 0.627 }] },
      { de: 0.67, ate: 0.75, marcadores: [{ ing: 'pao-brioche-base', x: 0.45, y: 0.71 }] }
    ],
    tambem: ['molho-chef']
  },

  // HIDROPÔNICO BACON: contra-filé 150g, queijo prato, crispy de bacon, alface americana, cebola roxa, pão de brioche; molho do chef
  5558520: {
    recorte: [0.02, 0.04, 0.96],
    camadas: [
      { de: 0.32, ate: 0.47, marcadores: [{ ing: 'pao-brioche', x: 0.5, y: 0.39 }] },
      { de: 0.47, ate: 0.55, marcadores: [{ ing: 'crispy-bacon', x: 0.62, y: 0.5 }] },
      { de: 0.55, ate: 0.62, marcadores: [{ ing: 'queijo-prato', x: 0.3, y: 0.565 }, { ing: 'contra-file', x: 0.15, y: 0.6 }] },
      { de: 0.62, ate: 0.67, marcadores: [{ ing: 'cebola-roxa', x: 0.7, y: 0.64 }] },
      { de: 0.67, ate: 0.76, marcadores: [{ ing: 'alface', x: 0.35, y: 0.71 }] },
      { de: 0.76, ate: 0.87, marcadores: [{ ing: 'pao-brioche-base', x: 0.5, y: 0.82 }] }
    ],
    acompanha: ['molho-chef']
  },

  // BODE'S BACON: contra-filé 150g, queijo prato, crispy de bacon, molho especial do chef, pão de brioche
  5558519: {
    recorte: [0.05, 0.1, 0.9],
    camadas: [
      { de: 0.24, ate: 0.42, marcadores: [{ ing: 'pao-brioche', x: 0.5, y: 0.33 }] },
      { de: 0.42, ate: 0.51, marcadores: [{ ing: 'crispy-bacon', x: 0.45, y: 0.46 }] },
      { de: 0.51, ate: 0.59, marcadores: [{ ing: 'queijo-prato', x: 0.7, y: 0.55 }] },
      { de: 0.59, ate: 0.69, marcadores: [{ ing: 'contra-file', x: 0.4, y: 0.64 }] },
      { de: 0.69, ate: 0.81, marcadores: [{ ing: 'pao-brioche-base', x: 0.5, y: 0.75 }] }
    ],
    tambem: ['molho-chef']
  },

  // BODE'S HIDROPÔNICO: contra-filé 150g, queijo prato, cebola roxa, alface americana, pão de brioche; molho do chef
  5558518: {
    recorte: [0.08, 0.15, 0.85],
    camadas: [
      { de: 0.33, ate: 0.47, marcadores: [{ ing: 'pao-brioche', x: 0.5, y: 0.4 }] },
      { de: 0.47, ate: 0.57, marcadores: [{ ing: 'queijo-prato', x: 0.42, y: 0.5 }, { ing: 'contra-file', x: 0.67, y: 0.54 }] },
      { de: 0.57, ate: 0.63, marcadores: [{ ing: 'cebola-roxa', x: 0.75, y: 0.6 }] },
      { de: 0.63, ate: 0.74, marcadores: [{ ing: 'alface', x: 0.3, y: 0.68 }] },
      { de: 0.74, ate: 0.87, marcadores: [{ ing: 'pao-brioche-base', x: 0.5, y: 0.81 }] }
    ],
    acompanha: ['molho-chef']
  },

  // SHITA SALAD: shitake, queijo prato, alface, cebola roxa, pão de brioche
  5558524: {
    recorte: [0, 0.1, 0.9],
    camadas: [
      { de: 0.25, ate: 0.51, marcadores: [{ ing: 'pao-brioche', x: 0.5, y: 0.38 }] },
      { de: 0.51, ate: 0.68, marcadores: [{ ing: 'shitake', x: 0.65, y: 0.6 }] },
      { de: 0.68, ate: 0.88, marcadores: [{ ing: 'alface', x: 0.4, y: 0.8 }, { ing: 'cebola-roxa', x: 0.585, y: 0.722 }] },
      { de: 0.88, ate: 0.99, marcadores: [{ ing: 'pao-brioche-base', x: 0.4, y: 0.93 }] }
    ],
    tambem: ['queijo-prato']
  },

  // SUPER BODE'S: 4 hambúrgueres de contra-filé 150g, 4 queijos, bacon, molho especial do chef
  5558523: {
    recorte: [0.1, 0.15, 0.8],
    camadas: [
      { de: 0.26, ate: 0.38, marcadores: [{ ing: 'pao-brioche', x: 0.5, y: 0.32 }] },
      { de: 0.38, ate: 0.43, marcadores: [{ ing: 'bacon', x: 0.78, y: 0.4 }] },
      { de: 0.43, ate: 0.53, marcadores: [{ ing: 'carne-4', x: 0.35, y: 0.5 }] },
      { de: 0.53, ate: 0.63, marcadores: [] },
      { de: 0.63, ate: 0.73, marcadores: [{ ing: 'queijos-4', x: 0.55, y: 0.68 }] },
      { de: 0.73, ate: 0.81, marcadores: [] },
      { de: 0.81, ate: 0.89, marcadores: [{ ing: 'pao-brioche-base', x: 0.5, y: 0.85 }] }
    ],
    tambem: ['molho-chef']
  },

  // BODES FIT: filé de frango 150g com tempero do chef, alface americana, cebola roxa, pão de brioche, molho especial do chef
  5558513: {
    recorte: [0.02, 0.1, 0.9],
    camadas: [
      { de: 0.21, ate: 0.39, marcadores: [{ ing: 'pao-brioche', x: 0.5, y: 0.3 }] },
      { de: 0.39, ate: 0.55, marcadores: [{ ing: 'frango', x: 0.55, y: 0.47 }] },
      { de: 0.55, ate: 0.64, marcadores: [{ ing: 'cebola-roxa', x: 0.17, y: 0.575 }] },
      { de: 0.64, ate: 0.84, marcadores: [{ ing: 'alface', x: 0.45, y: 0.72 }, { ing: 'pao-brioche-base', x: 0.66, y: 0.695 }] }
    ],
    tambem: ['molho-chef']
  },

  // BODE'S JUNIOR: contra-filé 150g, queijo prato, pão de brioche, molho do chef
  5558526: {
    recorte: [0.1, 0.2, 0.8],
    camadas: [
      { de: 0.40, ate: 0.57, marcadores: [{ ing: 'pao-brioche', x: 0.5, y: 0.48 }] },
      { de: 0.57, ate: 0.65, marcadores: [{ ing: 'queijo-prato', x: 0.35, y: 0.61 }] },
      { de: 0.65, ate: 0.72, marcadores: [{ ing: 'contra-file', x: 0.6, y: 0.68 }] },
      { de: 0.72, ate: 0.82, marcadores: [{ ing: 'pao-brioche-base', x: 0.5, y: 0.77 }] }
    ],
    tambem: ['molho-chef']
  }
};

/*
 * Pilhas de ingredientes (modo "pilha" do palco): ordem de cima para baixo,
 * só com ingredientes da descrição oficial de cada lanche.
 * Um lanche passa a usar este modo quando TODAS as imagens da sua pilha existirem
 * (campo "imagem" de cada ingrediente). Até lá, usa as fatias da foto real.
 */
window.Site.pilhas = {
  // ativo: usa as imagens próprias (a ordem segue a imagem de referência aprovada pelo usuário)
  5558511: { ativo: true, camadas: ['pao-brioche-topo', 'molho-gorgonzola', 'crispy-bacon', 'queijo-prato', 'contra-file', 'pao-brioche-base'] },
  5558512: { camadas: ['pao-brioche-topo', 'mel', 'rucula', 'crispy-bacon', 'queijo-brie', 'contra-file', 'pao-brioche-base'] },
  5558514: { camadas: ['pao-brioche-topo', 'geleia-pimenta', 'cebola-bacon-crisps', 'queijo-prato', 'contra-file', 'pao-brioche-base'], acompanha: ['molho-chef'] },
  5558516: { camadas: ['pao-brioche-topo', 'crispy-bacon', 'cheddar', 'contra-file', 'pao-brioche-base'], acompanha: ['molho-chef'] },
  5558515: { camadas: ['pao-australiano-topo', 'cebola-caramelizada', 'crispy-bacon', 'cheddar', 'contra-file', 'pao-australiano-base'], acompanha: ['molho-chef'] },
  5558517: { camadas: ['pao-brioche-topo', 'molho-gorgonzola', 'crispy-bacon', 'queijo-prato', 'contra-file', 'cebola-roxa', 'alface', 'pao-brioche-base'], acompanha: ['molho-chef'] },
  5558521: { camadas: ['pao-brioche-topo', 'barbecue', 'onion-rings', 'queijo-prato', 'costela', 'pao-brioche-base'], tambem: ['molho-chef'] },
  5558520: { camadas: ['pao-brioche-topo', 'crispy-bacon', 'queijo-prato', 'contra-file', 'cebola-roxa', 'alface', 'pao-brioche-base'], acompanha: ['molho-chef'] },
  5558519: { camadas: ['pao-brioche-topo', 'crispy-bacon', 'queijo-prato', 'contra-file', 'pao-brioche-base'], tambem: ['molho-chef'] },
  5558518: { camadas: ['pao-brioche-topo', 'queijo-prato', 'contra-file', 'cebola-roxa', 'alface', 'pao-brioche-base'], acompanha: ['molho-chef'] },
  5558524: { camadas: ['pao-brioche-topo', 'shitake', 'queijo-prato', 'cebola-roxa', 'alface', 'pao-brioche-base'] },
  5558523: { camadas: ['pao-brioche-topo', 'bacon', 'queijo-prato', 'contra-file', 'queijo-prato', 'contra-file', 'queijo-prato', 'contra-file', 'queijo-prato', 'contra-file', 'pao-brioche-base'], tambem: ['molho-chef'] },
  // Bodes Fit: camadas recortadas da imagem enviada pelo usuário (o molho especial vem junto do pão de cima)
  5558513: { ativo: true, camadas: ['fit-pao-topo', 'fit-frango', 'fit-alface', 'fit-cebola-roxa', 'fit-pao-base'] },
  5558526: { camadas: ['pao-brioche-topo', 'queijo-prato', 'contra-file', 'pao-brioche-base'], tambem: ['molho-chef'] }
};

/*
 * Imagem e encaixe de cada ingrediente no modo pilha.
 *   imagem:    PNG com fundo transparente em assets/img/ingredientes (null = ainda não existe)
 *   largura:   largura relativa ao pão (1 = largura do pão)
 *   espessura: fração da altura da imagem que soma na altura do lanche montado
 *              (o resto fica encaixado sob a camada de cima)
 */
(function () {
  const ing = window.Site.ingredientes;
  const pasta = 'assets/img/ingredientes/';
  const layout = {
    'pao-brioche-topo': { imagem: 'pao-brioche-topo.webp', largura: 1, espessura: 0.5, esconderBase: 0.27 },
    'pao-brioche-base': { imagem: 'pao-brioche-base.webp', largura: 0.986, espessura: 0.8 },
    'pao-australiano-topo': { imagem: null, largura: 1, espessura: 0.82 },
    'pao-australiano-base': { imagem: null, largura: 1, espessura: 0.8 },
    'contra-file': { imagem: 'contra-file.webp', largura: 0.964, espessura: 0.66 },
    'costela': { imagem: null, largura: 0.96, espessura: 0.62 },
    'frango': { imagem: null, largura: 0.98, espessura: 0.55 },
    'queijo-prato': { imagem: 'queijo-prato.webp', largura: 0.965, espessura: 0.24 },
    'cheddar': { imagem: 'cheddar.webp', largura: 1.04, espessura: 0.25 },
    'queijo-brie': { imagem: null, largura: 0.92, espessura: 0.35 },
    'crispy-bacon': { imagem: 'crispy-bacon.webp', largura: 1.01, espessura: 0.3 },
    'bacon': { imagem: null, largura: 1.02, espessura: 0.4 },
    'cebola-bacon-crisps': { imagem: null, largura: 0.92, espessura: 0.4 },
    'onion-rings': { imagem: null, largura: 1, espessura: 0.45 },
    'molho-gorgonzola': { imagem: 'molho-gorgonzola.webp', largura: 0.93, espessura: 0.3 },
    'barbecue': { imagem: null, largura: 0.9, espessura: 0.2 },
    'geleia-pimenta': { imagem: null, largura: 0.88, espessura: 0.2 },
    'mel': { imagem: null, largura: 0.86, espessura: 0.15 },
    'alface': { imagem: null, largura: 1.08, espessura: 0.35 },
    'rucula': { imagem: null, largura: 1.02, espessura: 0.3 },
    'cebola-roxa': { imagem: null, largura: 0.94, espessura: 0.3 },
    'cebola-caramelizada': { imagem: null, largura: 0.9, espessura: 0.3 },
    'shitake': { imagem: null, largura: 0.94, espessura: 0.4 },
    // Bodes Fit (larguras proporcionais aos recortes da mesma foto)
    'fit-pao-topo': { imagem: 'fit-pao-topo.webp', largura: 1, espessura: 0.8 },
    'fit-frango': { imagem: 'fit-frango.webp', largura: 1.041, espessura: 0.68 },
    'fit-alface': { imagem: 'fit-alface.webp', largura: 1.08, espessura: 0.55 },
    'fit-cebola-roxa': { imagem: 'fit-cebola-roxa.webp', largura: 1.01, espessura: 0.57 },
    'fit-pao-base': { imagem: 'fit-pao-base.webp', largura: 1.007, espessura: 0.8 }
  };
  ing['fit-pao-topo'] = { nome: 'Pão de brioche com molho especial do chef', descricao: 'Pão de brioche macio e dourado, com o molho especial do chef.' };
  ing['fit-frango'] = { nome: ing['frango'].nome, descricao: 'Suculento filé de frango de 150 g com tempero do chef.' };
  ing['fit-alface'] = { nome: ing['alface'].nome, descricao: ing['alface'].descricao };
  ing['fit-cebola-roxa'] = { nome: ing['cebola-roxa'].nome, descricao: ing['cebola-roxa'].descricao };
  ing['fit-pao-base'] = { nome: ing['pao-brioche-base'].nome, descricao: ing['pao-brioche-base'].descricao };
  ing['pao-brioche-topo'] = { nome: 'Pão de brioche', descricao: ing['pao-brioche'].descricao };
  ing['pao-australiano-topo'] = { nome: 'Pão australiano', descricao: ing['pao-australiano'].descricao };
  Object.entries(layout).forEach(([id, l]) => {
    ing[id] = Object.assign(ing[id] || { nome: id, descricao: '' }, l, { imagem: l.imagem ? pasta + l.imagem : null });
  });
})();
/*
 * Lanches com camadas recortadas das imagens enviadas pelo usuário (ferramentas/fontes/*-camadas.webp).
 * Cada camada: [arquivo, nome, largura do recorte em px, espessura, ingrediente de referência (descrição)].
 * A largura relativa é calculada pelo pão de cima de cada lanche (mesma foto, mesma escala).
 * Só entram ingredientes da descrição oficial; o que a foto não mostra fica em "tambem".
 */
(function () {
  const ing = window.Site.ingredientes;
  const pasta = 'assets/img/ingredientes/';
  const B = 'Pão de brioche', BB = 'Base de brioche', CF = 'Contra-filé 150 g';
  const lanches = {
    5558512: { camadas: [['hb-pao-topo', B, 412, 0.85, 'pao-brioche'], ['hb-rucula', 'Rúcula fresca', 473, 0.45, 'rucula'], ['hb-bacon', 'Crispy de bacon', 419, 0.5, 'crispy-bacon'], ['hb-brie', 'Queijo brie', 431, 0.5, 'queijo-brie'], ['hb-carne', CF, 410, 0.72, 'contra-file'], ['hb-pao-base', 'Base de brioche com mel da Serra da Bocaina', 420, 1, 'mel']] },
    5558514: { camadas: [['zp-pao-topo', B, 413, 0.85, 'pao-brioche'], ['zp-cebola-crisps', 'Crispy de cebola', 430, 0.5, 'cebola-bacon-crisps'], ['zp-bacon', 'Crispy de bacon', 420, 0.5, 'cebola-bacon-crisps'], ['zp-queijo', 'Queijo prato', 422, 0.32, 'queijo-prato'], ['zp-carne', CF, 411, 0.72, 'contra-file'], ['zp-pao-base', 'Base de brioche com geleia de pimenta', 419, 1, 'geleia-pimenta']], acompanha: ['molho-chef'] },
    5558516: { camadas: [['cb-pao-topo', B, 413, 0.85, 'pao-brioche'], ['cb-bacon', 'Crispy de bacon', 462, 0.5, 'crispy-bacon'], ['cb-bacon-crisps', 'Crispy de bacon', 420, 0.5, 'crispy-bacon'], ['cb-cheddar', 'Cheddar', 430, 0.42, 'cheddar'], ['cb-carne', CF, 411, 0.72, 'contra-file'], ['cb-pao-base', BB, 419, 1, 'pao-brioche-base']], acompanha: ['molho-chef'] },
    5558515: { camadas: [['bc-pao-topo', 'Pão australiano', 411, 0.85, 'pao-australiano'], ['bc-bacon', 'Crispy de bacon', 469, 0.5, 'crispy-bacon'], ['bc-bacon-cheddar', 'Crispy de bacon e cheddar', 439, 0.6, 'cheddar'], ['bc-carne', CF, 419, 0.72, 'contra-file'], ['bc-cebola-caramelizada', 'Cebola caramelizada', 425, 0.55, null], ['bc-pao-base', 'Base do pão', 428, 1, 'pao-brioche-base']], acompanha: ['molho-chef'] },
    5558519: { camadas: [['bba-pao-topo', B, 560, 0.85, 'pao-brioche'], ['bba-bacon', 'Crispy de bacon', 530, 0.5, 'crispy-bacon'], ['bba-queijo', 'Queijo prato', 579, 0.32, 'queijo-prato'], ['bba-carne', CF, 554, 0.72, 'contra-file'], ['bba-pao-base', 'Base de brioche com molho especial do chef', 579, 1, 'molho-chef']] },
    5558518: { camadas: [['bh-pao-topo', B, 558, 0.85, 'pao-brioche'], ['bh-alface', 'Alface americana', 601, 0.45, 'alface'], ['bh-cebola', 'Cebola roxa', 555, 0.45, 'cebola-roxa'], ['bh-carne-queijo', CF + ' com queijo prato', 550, 0.78, 'contra-file'], ['bh-pao-base', BB, 579, 1, 'pao-brioche-base']], acompanha: ['molho-chef'] },
    5558517: { camadas: [['mg-pao-topo', B, 467, 0.85, 'pao-brioche'], ['mg-molho-gorgonzola', 'Molho gorgonzola', 459, 0.4, 'molho-gorgonzola'], ['mg-bacon', 'Crispy de bacon', 472, 0.5, 'crispy-bacon'], ['mg-queijo', 'Queijo prato', 438, 0.35, 'queijo-prato'], ['mg-carne', CF, 467, 0.72, 'contra-file'], ['mg-alface', 'Alface americana', 516, 0.45, 'alface'], ['mg-cebola', 'Cebola roxa', 463, 0.45, 'cebola-roxa'], ['mg-pao-base', BB, 465, 1, 'pao-brioche-base']], acompanha: ['molho-chef'] },
    5558521: { camadas: [['fu-pao-topo', 'Pão de brioche com molho especial', 412, 0.85, 'pao-brioche'], ['fu-onion-rings', 'Onion rings', 430, 0.55, 'onion-rings'], ['fu-queijo', 'Queijo prato com barbecue', 436, 0.3, 'barbecue'], ['fu-costela', 'Costela grelhada 150 g', 410, 0.72, 'costela'], ['fu-pao-base', BB, 419, 1, 'pao-brioche-base']] },
    5558520: { camadas: [['hbc-pao-topo', B, 413, 0.85, 'pao-brioche'], ['hbc-alface', 'Alface americana', 438, 0.45, 'alface'], ['hbc-cebola', 'Cebola roxa', 416, 0.45, 'cebola-roxa'], ['hbc-queijo', 'Queijo prato', 419, 0.32, 'queijo-prato'], ['hbc-carne', CF, 417, 0.72, 'contra-file'], ['hbc-pao-base', BB, 423, 1, 'pao-brioche-base']], tambem: ['crispy-bacon'], acompanha: ['molho-chef'] },
    5558524: { camadas: [['ss-pao-topo', B, 439, 0.85, 'pao-brioche'], ['ss-shitake', 'Shitake', 446, 0.55, 'shitake'], ['ss-queijo', 'Queijo prato', 428, 0.32, 'queijo-prato'], ['ss-alface', 'Alface', 475, 0.45, 'alface'], ['ss-cebola', 'Cebola roxa', 413, 0.45, 'cebola-roxa'], ['ss-pao-base', BB, 419, 1, 'pao-brioche-base']] },
    5558523: { camadas: [['sb-pao-topo', B, 415, 0.88, 'pao-brioche'], ['sb-bacon', 'Bacon', 417, 0.5, 'bacon'], ['sb-carne-queijo-1', CF + ' com queijo', 425, 0.8, 'contra-file'], ['sb-carne-queijo-2', CF + ' com queijo', 413, 0.82, 'contra-file'], ['sb-carne-3', CF, 411, 0.82, 'contra-file'], ['sb-carne-4', CF, 411, 0.82, 'contra-file'], ['sb-pao-base', 'Base de brioche com molho especial do chef', 417, 1, 'molho-chef']] },
    5558526: { camadas: [['bj-pao-topo', B, 513, 0.85, 'pao-brioche'], ['bj-queijo', 'Queijo prato', 548, 0.32, 'queijo-prato'], ['bj-carne', CF, 529, 0.72, 'contra-file'], ['bj-pao-base', BB, 531, 1, 'pao-brioche-base']], tambem: ['molho-chef'] }
  };
  Object.entries(lanches).forEach(([id, l]) => {
    const w0 = l.camadas[0][2];
    const n = l.camadas.length;
    l.camadas.forEach(([arq, nome, w, espessura, ref], i) => {
      // A camada logo acima do pão de baixo afunda no topo dele (como no lanche montado de verdade)
      if (i === n - 2) espessura = Math.min(espessura, 0.56);
      ing[arq] = { nome, descricao: (ref && ing[ref] && ing[ref].descricao) || '', imagem: pasta + arq + '.webp', largura: w / w0, espessura };
    });
    window.Site.pilhas[id] = { ativo: true, camadas: l.camadas.map((c) => c[0]), tambem: l.tambem || [], acompanha: l.acompanha || [] };
  });
})();
