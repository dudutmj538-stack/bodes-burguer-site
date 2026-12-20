/*
 * Cardápios da Bode's Burguer, por cidade (bm = Barra Mansa, bn = Bananal).
 * A cidade ativa é escolhida em cidades.js (Site.cardapio aponta para ela).
 *
 * foto: null  -> produto ainda sem foto (o site mostra a logo da loja no lugar).
 * adicionais: true -> o produto aceita a lista de adicionais abaixo.
 */
window.Site = window.Site || {};

(function () {
  // Adicionais oferecidos em todos os lanches (grupo "Adicionais", opcional, até 13)
  const ADICIONAIS = [
    { id: 'crispi-cebola', nome: 'Crispy de Cebola', preco: 5 },
    { id: 'disco-mucarela', nome: 'Disco de Muçarela', preco: 12 },
    { id: 'queijo-brie', nome: 'Queijo Brie', preco: 10 },
    { id: 'shitake', nome: 'Shitake', preco: 10 },
    { id: 'molho-gorgonzola', nome: 'Molho Gorgonzola', preco: 8 },
    { id: 'queijo', nome: 'Queijo', preco: 7 },
    { id: 'queijo-cheddar', nome: 'Queijo Cheddar', preco: 8 },
    { id: 'bacon', nome: 'Bacon', preco: 8 },
    { id: 'carne-extra', nome: 'Carne Extra', preco: 15 },
    { id: 'cebola-roxa', nome: 'Cebola Roxa', preco: 3 },
    { id: 'cebola-caramelizada', nome: 'Cebola Caramelizada', preco: 5 },
    { id: 'onion-rings', nome: 'Onion Rings', preco: 5 },
    { id: 'alface-americano', nome: 'Alface Americana', preco: 3 }
  ];
  const EMBALAGEM = { id: 6542706, nome: 'Embalagem para viagem', preco: 3 };
  const foto = (id) => `assets/img/produtos/${id}.webp`;

  // ================= Barra Mansa =================
  const bm = {
    destaqueId: 5558511,
    adicionais: ADICIONAIS,
    maxAdicionais: 13,
    embalagem: EMBALAGEM,
    categorias: [
      {
        id: 'lanches', nome: 'Lanches', capa: 'assets/img/grupos/lanches.jpg',
        itens: [
          { id: 5558511, nome: 'Bacon Gorgonzola', descricao: 'Suculento hambúrguer artesanal de contra-filé (150 g), queijo prato, crispy de bacon e molho gorgonzola no pão brioche.', preco: 39, foto: foto(5558511), maisVendido: true, adicionais: true,
            ingredientes: ['Contra-filé 150 g', 'Queijo prato', 'Crispy de bacon', 'Molho gorgonzola', 'Pão brioche'], peso: 'Hambúrguer de contra-filé de 150 g' },
          { id: 5558512, nome: 'Honey Brie Green', descricao: 'Suculento hambúrguer artesanal de contra-filé (150 g), queijo brie, crispy de bacon, mel da Serra da Bocaina e rúcula fresca.', preco: 39, foto: foto(5558512), maisVendido: true, novidade: true, adicionais: true },
          { id: 5558514, nome: 'Zeca Pimenteira', descricao: 'Suculento hambúrguer artesanal de contra-filé (150 g), queijo prato, crispy de cebola e bacon e geleia de pimenta no pão brioche. Acompanha o molho do chef.', preco: 39, foto: foto(5558514), novidade: true, adicionais: true },
          { id: 5558516, nome: 'Cheddar Bacon', descricao: 'Suculento hambúrguer artesanal de contra-filé (150 g), cheddar e crispy de bacon no pão brioche. Acompanha o molho especial do chef.', preco: 38, foto: foto(5558516), novidade: true, adicionais: true },
          { id: 5558515, nome: 'Bull Cheddar Australiano', descricao: 'Suculento hambúrguer artesanal de contra-filé (150 g), cheddar, crispy de bacon e cebola caramelizada no pão australiano. Acompanha o molho especial do chef.', preco: 39, foto: foto(5558515), adicionais: true },
          { id: 5558517, nome: 'Mega', descricao: 'Suculento hambúrguer artesanal de contra-filé (150 g), queijo prato, crispy de bacon, alface americana, cebola roxa e nosso molho especial de gorgonzola no pão brioche. Acompanha o molho especial do chef.', preco: 40, foto: foto(5558517), adicionais: true },
          { id: 5558521, nome: 'Furioso', descricao: 'Suculenta costela grelhada do chef (150 g), queijo prato, onion rings, barbecue e molho especial no pão brioche.', preco: 38, foto: foto(5558521), adicionais: true },
          { id: 5558520, nome: 'Hidropônico Bacon', descricao: 'Suculento hambúrguer artesanal de contra-filé (150 g), queijo prato, crispy de bacon, alface americana e cebola roxa no pão brioche. Acompanha o molho especial do chef.', preco: 37, foto: foto(5558520), adicionais: true },
          { id: 5558519, nome: "Bode's Bacon", descricao: 'Suculento hambúrguer artesanal de contra-filé (150 g), queijo prato, crispy de bacon e molho especial do chef no pão brioche.', preco: 35, foto: foto(5558519), adicionais: true },
          { id: 5558518, nome: "Bode's Hidropônico", descricao: 'Suculento hambúrguer artesanal de contra-filé (150 g), queijo prato, cebola roxa e alface americana no pão brioche. Acompanha o molho do chef.', preco: 30, foto: foto(5558518), adicionais: true },
          { id: 5558524, nome: 'Shita Salad', descricao: 'Shitake, queijo prato, alface e cebola roxa no pão brioche.', preco: 40, foto: foto(5558524), adicionais: true },
          { id: 5558523, nome: "Super Bode's", descricao: 'Quatro suculentos hambúrgueres artesanais de contra-filé (150 g cada), quatro fatias de queijo, bacon e molho especial do chef.', preco: 80, foto: foto(5558523), adicionais: true },
          { id: 5558513, nome: "Bode's Fit", descricao: 'Suculento filé de frango (150 g) com tempero do chef, alface americana e cebola roxa no pão brioche, com molho especial do chef.', preco: 27, foto: foto(5558513), adicionais: true },
          { id: 5558526, nome: "Bode's Junior", descricao: 'Suculento hambúrguer artesanal de contra-filé (150 g) e queijo prato no pão brioche, com molho do chef.', preco: 27, foto: foto(5558526), adicionais: true }
        ]
      },
      {
        id: 'porcoes', nome: 'Porções', capa: 'assets/img/grupos/porcoes.jpg',
        itens: [
          { id: 5558476, nome: 'Cone de Batata Frita', descricao: '', preco: 12, foto: foto(5558476), maisVendido: true },
          { id: 5558477, nome: 'Cone de Queijo Gouda Empanado (7 unid.)', descricao: '', preco: 19, foto: foto(5558477), novidade: true },
          { id: 5558478, nome: 'Cone de Onion Rings (9 unid.)', descricao: '', preco: 12, foto: foto(5558478) },
          { id: 5558479, nome: 'Porção de Batata com Cheddar e Bacon', descricao: 'Batatas crocantes cobertas com cheddar derretido e bacon crocante. Uma combinação irresistível.', preco: 30, foto: foto(5558479), novidade: true },
          { id: 5738712, nome: 'Quibe da Vó Lurdinha', descricao: 'Quibe recheado com carne moída temperada à moda da Vó Lurdinha. Uma tradição de família.', preco: 30, foto: foto(5738712) }
        ]
      },
      {
        id: 'molhos', nome: 'Molhos', capa: 'assets/img/grupos/molhos.jpg',
        itens: [
          { id: 5558507, nome: 'Geleia de Pimenta', descricao: '', preco: 5, foto: foto(5558507), maisVendido: true, novidade: true },
          { id: 5558506, nome: 'Molho Barbecue', descricao: '', preco: 5, foto: foto(5558506) },
          { id: 5558505, nome: 'Mostarda com Mel do Chef', descricao: '', preco: 5, foto: null },
          { id: 5558504, nome: 'Molho Especial do Chef', descricao: '', preco: 4, foto: foto(5558504), maisVendido: true, promocao: true },
          { id: 5558508, nome: 'Ketchup de Goiaba do Chef', descricao: '', preco: 5, foto: foto(5558508) },
          { id: 5558509, nome: 'Molho Furioso', descricao: 'Uma explosão de sabores intensos para quem gosta de um molho apimentado.', preco: 5, foto: null }
        ]
      },
      {
        id: 'bebidas', nome: 'Bebidas', capa: 'assets/img/grupos/bebidas.jpg',
        itens: [
          { id: 5558480, nome: 'Água sem Gás', descricao: '', preco: 5, foto: foto(5558480) },
          { id: 5558481, nome: 'Água com Gás', descricao: '', preco: 5, foto: foto(5558481) },
          { id: 5558482, nome: 'Del Valle Uva', descricao: 'Suco de uva Del Valle, refrescante e saboroso.', preco: 8.5, foto: foto(5558482) },
          { id: 5558483, nome: 'Guaravita', descricao: '', preco: 4, foto: foto(5558483), novidade: true },
          { id: 5558484, nome: 'Guaraviton', descricao: '', preco: 7, foto: foto(5558484) },
          { id: 5558485, nome: 'Guaraná Antarctica', descricao: 'Refrescante e brasileiro: Guaraná Antarctica gelado, perfeito para acompanhar o seu lanche.', preco: 7, foto: foto(5558485) },
          { id: 6045841, nome: 'Guaraná Antarctica Zero', descricao: 'Refrescante e sem açúcar: Guaraná Antarctica Zero gelado, perfeito para acompanhar o seu lanche.', preco: 7, foto: foto(6045841) },
          { id: 5558486, nome: 'Fanta Uva', descricao: 'Refrescante e saborosa, perfeita para acompanhar o seu lanche.', preco: 7, foto: foto(5558486) },
          { id: 5558487, nome: 'Fanta Laranja', descricao: 'Refrescante e cítrica, perfeita para acompanhar o seu lanche.', preco: 7, foto: foto(5558487) },
          { id: 5558488, nome: 'Coca-Cola Lata', descricao: 'Lata de 350 ml.', preco: 7, foto: foto(5558488) },
          { id: 5558489, nome: 'Coca-Cola Zero', descricao: 'Refrescante e sem açúcar, com o sabor de sempre.', preco: 7, foto: foto(5558489) },
          { id: 5558490, nome: 'Coca-Cola KS (normal ou zero)', descricao: 'Garrafa de vidro de 290 ml.', preco: 7, foto: foto(5558490) },
          { id: 6279415, nome: 'Coca-Cola 1 L', descricao: '', preco: 15, foto: foto(6279415) },
          { id: 6279411, nome: 'Coca-Cola 2 L', descricao: '', preco: 20, foto: foto(6279411) },
          { id: 5558493, nome: 'Sprite', descricao: '', preco: 7, foto: foto(5558493) },
          { id: 6045636, nome: 'Sprite Zero', descricao: '', preco: 7, foto: foto(6045636) },
          { id: 6167771, nome: 'Ice Tea', descricao: '', preco: 9, foto: foto(6167771) },
          { id: 5558496, nome: 'Chopp', descricao: 'Chopp Brahma gelado e cremoso, perfeito para acompanhar os lanches e as porções.', preco: 15, foto: foto(5558496), alcool: true },
          { id: 5558497, nome: 'Energético Monster', descricao: 'Para dar aquele impulso extra no seu dia.', preco: 15, foto: foto(5558497) }
        ]
      }
    ]
  };

  // ================= Bananal =================
  const bn = {
    destaqueId: 5558511,
    adicionais: ADICIONAIS,
    maxAdicionais: 13,
    embalagem: EMBALAGEM,
    categorias: [
      {
        id: 'lanches', nome: 'Lanches', capa: 'assets/img/grupos/lanches.jpg',
        itens: [
          { id: 5558511, nome: 'Bacon Gorgonzola', descricao: 'Suculento hambúrguer artesanal de contra-filé (150 g), queijo prato, crispy de bacon e molho gorgonzola no pão brioche.', preco: 38, foto: foto(5558511), maisVendido: true, adicionais: true,
            ingredientes: ['Contra-filé 150 g', 'Queijo prato', 'Crispy de bacon', 'Molho gorgonzola', 'Pão brioche'], peso: 'Hambúrguer de contra-filé de 150 g' },
          { id: 5558512, nome: 'Honey Brie Green', descricao: 'Suculento hambúrguer artesanal de contra-filé (150 g), queijo brie, crispy de bacon, mel da Serra da Bocaina e rúcula fresca.', preco: 39, foto: foto(5558512), maisVendido: true, novidade: true, adicionais: true },
          { id: 5558514, nome: 'Zeca Pimenteira', descricao: 'Suculento hambúrguer artesanal de contra-filé (150 g), queijo prato, crispy de cebola e bacon e geleia de pimenta no pão brioche. Acompanha o molho do chef.', preco: 38, foto: foto(5558514), novidade: true, adicionais: true },
          { id: 5558516, nome: 'Cheddar Bacon', descricao: 'Suculento hambúrguer artesanal de contra-filé (150 g), cheddar e crispy de bacon no pão brioche. Acompanha o molho especial do chef.', preco: 38, foto: foto(5558516), novidade: true, adicionais: true },
          { id: 5558515, nome: 'Bull Cheddar Australiano', descricao: 'Suculento hambúrguer artesanal de contra-filé (150 g), cheddar, crispy de bacon e cebola caramelizada no pão australiano. Acompanha o molho especial do chef.', preco: 38, foto: foto(5558515), adicionais: true },
          { id: 5558517, nome: 'Mega', descricao: 'Suculento hambúrguer artesanal de contra-filé (150 g), queijo prato, crispy de bacon, alface americana, cebola roxa e nosso molho especial de gorgonzola no pão brioche. Acompanha o molho especial do chef.', preco: 39, foto: foto(5558517), adicionais: true },
          { id: 5558520, nome: 'Hidropônico Bacon', descricao: 'Suculento hambúrguer artesanal de contra-filé (150 g), queijo prato, crispy de bacon, alface americana e cebola roxa no pão brioche. Acompanha o molho especial do chef.', preco: 37, foto: foto(5558520), adicionais: true },
          { id: 5558521, nome: 'Furioso', descricao: 'Suculenta costela grelhada do chef (150 g), queijo prato, onion rings, barbecue e molho especial no pão brioche.', preco: 38, foto: foto(5558521), adicionais: true },
          { id: 5558519, nome: "Bode's Bacon", descricao: 'Suculento hambúrguer artesanal de contra-filé (150 g), queijo prato, crispy de bacon e molho especial do chef no pão brioche.', preco: 35, foto: foto(5558519), adicionais: true },
          { id: 5558518, nome: "Bode's Hidropônico", descricao: 'Suculento hambúrguer artesanal de contra-filé (150 g), queijo prato, cebola roxa e alface americana no pão brioche. Acompanha o molho do chef.', preco: 30, foto: foto(5558518), adicionais: true },
          { id: 5558524, nome: 'Shita Salad', descricao: 'Shitake, queijo prato, alface e cebola roxa no pão brioche.', preco: 40, foto: foto(5558524), adicionais: true },
          { id: 5558523, nome: "Super Bode's", descricao: 'Quatro suculentos hambúrgueres artesanais de contra-filé (150 g cada), quatro fatias de queijo, bacon e molho especial do chef.', preco: 80, foto: foto(5558523), adicionais: true },
          { id: 5558513, nome: "Bode's Fit", descricao: 'Suculento filé de frango (150 g) com tempero do chef, alface americana e cebola roxa no pão brioche, com molho especial do chef.', preco: 27, foto: foto(5558513), adicionais: true },
          { id: 5558526, nome: "Bode's Junior", descricao: 'Suculento hambúrguer artesanal de contra-filé (150 g) e queijo prato no pão brioche, com molho do chef.', preco: 27, foto: foto(5558526), adicionais: true }
        ]
      },
      {
        id: 'porcoes', nome: 'Porções', capa: 'assets/img/grupos/porcoes.jpg',
        itens: [
          { id: 5558476, nome: 'Cone de Batata Frita', descricao: '', preco: 12, foto: foto(5558476), maisVendido: true },
          { id: 5558477, nome: 'Cone de Queijo Gouda Empanado (7 unid.)', descricao: '', preco: 19, foto: foto(5558477), novidade: true },
          { id: 5558478, nome: 'Cone de Onion Rings (9 unid.)', descricao: '', preco: 12, foto: foto(5558478) },
          { id: 5558479, nome: 'Porção de Batata com Cheddar e Bacon', descricao: 'Batatas crocantes cobertas com cheddar derretido e bacon crocante. Uma combinação irresistível.', preco: 30, foto: foto(5558479), novidade: true }
        ]
      },
      {
        id: 'molhos', nome: 'Molhos', capa: 'assets/img/grupos/molhos.jpg',
        itens: [
          { id: 5558504, nome: 'Molho Especial do Chef', descricao: '', preco: 4, foto: foto(5558504), maisVendido: true, promocao: true },
          { id: 5558505, nome: 'Mostarda com Mel do Chef', descricao: '', preco: 4, foto: null },
          { id: 5558506, nome: 'Molho Barbecue', descricao: '', preco: 5, foto: foto(5558506) },
          { id: 5558507, nome: 'Geleia de Pimenta', descricao: '', preco: 5, foto: foto(5558507), maisVendido: true, novidade: true },
          { id: 5558508, nome: 'Ketchup de Goiaba do Chef', descricao: '', preco: 5, foto: foto(5558508) },
          { id: 5558509, nome: 'Molho Furioso', descricao: 'Uma explosão de sabores intensos para quem gosta de um molho apimentado.', preco: 5, foto: null }
        ]
      },
      {
        id: 'bebidas', nome: 'Bebidas', capa: 'assets/img/grupos/bebidas.jpg',
        itens: [
          { id: 5558480, nome: 'Água sem Gás', descricao: '', preco: 5, foto: foto(5558480) },
          { id: 5558481, nome: 'Água com Gás', descricao: '', preco: 5, foto: foto(5558481) },
          { id: 5558482, nome: 'Del Valle Uva', descricao: 'Suco de uva Del Valle, refrescante e saboroso.', preco: 8.5, foto: foto(5558482) },
          { id: 5558483, nome: 'Guaravita', descricao: '', preco: 4, foto: foto(5558483), novidade: true },
          { id: 5558484, nome: 'Guaraviton', descricao: '', preco: 7, foto: foto(5558484) },
          { id: 5558485, nome: 'Guaraná Antarctica', descricao: 'Refrescante e brasileiro: Guaraná Antarctica gelado, perfeito para acompanhar o seu lanche.', preco: 7, foto: foto(5558485) },
          { id: 6045841, nome: 'Guaraná Antarctica Zero', descricao: 'Refrescante e sem açúcar, com o sabor de sempre.', preco: 7, foto: foto(6045841) },
          { id: 5558486, nome: 'Fanta Uva', descricao: 'Refrescante e saborosa, perfeita para acompanhar o seu lanche.', preco: 7, foto: foto(5558486) },
          { id: 5558487, nome: 'Fanta Laranja', descricao: 'Refrescante e cítrica, perfeita para acompanhar o seu lanche.', preco: 7, foto: foto(5558487) },
          { id: 5558488, nome: 'Coca-Cola Lata', descricao: 'Lata de 350 ml.', preco: 7, foto: foto(5558488) },
          { id: 5558489, nome: 'Coca-Cola Zero', descricao: 'Refrescante e sem açúcar, com o sabor de sempre.', preco: 7, foto: foto(5558489) },
          { id: 5558490, nome: 'Coca-Cola KS (normal ou zero)', descricao: 'Garrafa de vidro de 290 ml.', preco: 7, foto: foto(5558490) },
          { id: 5558493, nome: 'Sprite', descricao: '', preco: 7, foto: foto(5558493) },
          { id: 6045636, nome: 'Sprite Zero', descricao: '', preco: 7, foto: foto(6045636) },
          { id: 6279415, nome: 'Refrigerante 1 L', descricao: '', preco: 15, foto: foto(6279415) },
          { id: 6279411, nome: 'Refrigerante 2 L', descricao: '', preco: 20, foto: foto(6279411) },
          { id: 5558497, nome: 'Energético Monster', descricao: 'Para dar aquele impulso extra no seu dia.', preco: 15, foto: foto(5558497) },
          { id: 9000005, nome: 'Red Bull', descricao: 'Red Bull gelado para dar energia ao seu dia.', preco: 15, foto: null },
          { id: 9000001, nome: 'Latão Heineken / Brahma / Império +18', descricao: 'Cerveja em latão, gelada. Venda proibida para menores de 18 anos.', preco: 12, foto: null, alcool: true },
          { id: 5558496, nome: 'Chopp Brahma +18', descricao: 'Chopp Brahma gelado e cremoso. Venda proibida para menores de 18 anos.', preco: 10, foto: foto(5558496), alcool: true },
          { id: 9000002, nome: 'Heineken Long Neck +18', descricao: 'Cerveja Heineken long neck, gelada. Venda proibida para menores de 18 anos.', preco: 10, foto: null, alcool: true },
          { id: 9000003, nome: 'Corona Long Neck +18', descricao: 'Cerveja Corona long neck, gelada. Venda proibida para menores de 18 anos.', preco: 10, foto: null, alcool: true },
          { id: 9000006, nome: 'Dose de Absolut +18', descricao: 'Dose de vodca Absolut. Venda proibida para menores de 18 anos.', preco: 15, foto: null, alcool: true },
          { id: 9000007, nome: 'Combo Red Bull e Absolut +18', descricao: 'Red Bull com uma dose de Absolut. Venda proibida para menores de 18 anos.', preco: 30, foto: null, alcool: true },
          { id: 9000008, nome: 'Cambuci com Cachaça +18', descricao: 'Cambuci com cachaça. Venda proibida para menores de 18 anos.', preco: 5, foto: null, alcool: true }
        ]
      },
      {
        id: 'entretenimento', nome: 'Entretenimento', capa: 'assets/img/grupos/bebidas.jpg',
        itens: [
          { id: 9000020, nome: 'Ficha de Sinuca', descricao: 'Ficha para a mesa de sinuca da loja.', preco: 2, foto: null }
        ]
      }
    ]
  };

  // Remove itens marcados para ignorar (placeholders de edição)
  [bm, bn].forEach((m) => m.categorias.forEach((c) => { c.itens = c.itens.filter((p) => p && !p._ignorar && p.nome); }));

  window.Site.cardapios = { bm, bn };
})();
