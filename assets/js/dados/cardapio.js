/*
 * Cardápio da Bode's Burguer.
 * Nomes e descrições revisados (ortografia). Preços do cardápio da loja.
 *
 * foto: null  -> produto ainda sem foto (o site mostra a logo da loja no lugar).
 * adicionais: true -> o produto aceita a lista de adicionais abaixo.
 */
window.Site = window.Site || {};

window.Site.cardapio = {
  destaqueId: 5558511, // BACON GORGONZOLA

  // Adicionais oferecidos em todos os lanches (grupo "Adicionais", opcional, até 13)
  adicionais: [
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
  ],
  maxAdicionais: 13,

  // Item "embalagem para viagem" do cardápio original, oferecido na finalização
  embalagem: { id: 6542706, nome: 'Embalagem para viagem', preco: 3 },

  categorias: [
    {
      id: 'lanches',
      nome: 'Lanches',
      capa: 'assets/img/grupos/lanches.jpg',
      itens: [
        { id: 5558511, nome: 'Bacon Gorgonzola', descricao: 'Suculento hambúrguer artesanal de contra-filé (150 g), queijo prato, crispy de bacon e molho gorgonzola no pão brioche.', preco: 39, foto: 'assets/img/produtos/5558511.webp', maisVendido: true, adicionais: true,
          ingredientes: ['Contra-filé 150 g', 'Queijo prato', 'Crispy de bacon', 'Molho gorgonzola', 'Pão brioche'], peso: 'Hambúrguer de contra-filé de 150 g' },
        { id: 5558512, nome: 'Honey Brie Green', descricao: 'Suculento hambúrguer artesanal de contra-filé (150 g), queijo brie, crispy de bacon, mel da Serra da Bocaina e rúcula fresca.', preco: 39, foto: 'assets/img/produtos/5558512.webp', maisVendido: true, novidade: true, adicionais: true },
        { id: 5558514, nome: 'Zeca Pimenteira', descricao: 'Suculento hambúrguer artesanal de contra-filé (150 g), queijo prato, crispy de cebola e bacon e geleia de pimenta no pão brioche. Acompanha o molho do chef.', preco: 39, foto: 'assets/img/produtos/5558514.webp', novidade: true, adicionais: true },
        { id: 5558516, nome: 'Cheddar Bacon', descricao: 'Suculento hambúrguer artesanal de contra-filé (150 g), cheddar e crispy de bacon no pão brioche. Acompanha o molho especial do chef.', preco: 38, foto: 'assets/img/produtos/5558516.webp', novidade: true, adicionais: true },
        { id: 5558515, nome: 'Bull Cheddar Australiano', descricao: 'Suculento hambúrguer artesanal de contra-filé (150 g), cheddar, crispy de bacon e cebola caramelizada no pão australiano. Acompanha o molho especial do chef.', preco: 39, foto: 'assets/img/produtos/5558515.webp', adicionais: true },
        { id: 5558517, nome: 'Mega', descricao: 'Suculento hambúrguer artesanal de contra-filé (150 g), queijo prato, crispy de bacon, alface americana, cebola roxa e nosso molho especial de gorgonzola no pão brioche. Acompanha o molho especial do chef.', preco: 40, foto: 'assets/img/produtos/5558517.webp', adicionais: true },
        { id: 5558521, nome: 'Furioso', descricao: 'Suculenta costela grelhada do chef (150 g), queijo prato, onion rings, barbecue e molho especial no pão brioche.', preco: 38, foto: 'assets/img/produtos/5558521.webp', adicionais: true },
        { id: 5558520, nome: 'Hidropônico Bacon', descricao: 'Suculento hambúrguer artesanal de contra-filé (150 g), queijo prato, crispy de bacon, alface americana e cebola roxa no pão brioche. Acompanha o molho especial do chef.', preco: 37, foto: 'assets/img/produtos/5558520.webp', adicionais: true },
        { id: 5558519, nome: 'Bode\'s Bacon', descricao: 'Suculento hambúrguer artesanal de contra-filé (150 g), queijo prato, crispy de bacon e molho especial do chef no pão brioche.', preco: 35, foto: 'assets/img/produtos/5558519.webp', adicionais: true },
        { id: 5558518, nome: 'Bode\'s Hidropônico', descricao: 'Suculento hambúrguer artesanal de contra-filé (150 g), queijo prato, cebola roxa e alface americana no pão brioche. Acompanha o molho do chef.', preco: 30, foto: 'assets/img/produtos/5558518.webp', adicionais: true },
        { id: 5558524, nome: 'Shita Salad', descricao: 'Shitake, queijo prato, alface e cebola roxa no pão brioche.', preco: 40, foto: 'assets/img/produtos/5558524.webp', adicionais: true },
        { id: 5558523, nome: 'Super Bode\'s', descricao: 'Quatro suculentos hambúrgueres artesanais de contra-filé (150 g cada), quatro fatias de queijo, bacon e molho especial do chef.', preco: 80, foto: 'assets/img/produtos/5558523.webp', adicionais: true },
        { id: 5558513, nome: 'Bode\'s Fit', descricao: 'Suculento filé de frango (150 g) com tempero do chef, alface americana e cebola roxa no pão brioche, com molho especial do chef.', preco: 27, foto: 'assets/img/produtos/5558513.webp', adicionais: true },
        { id: 5558526, nome: 'Bode\'s Junior', descricao: 'Suculento hambúrguer artesanal de contra-filé (150 g) e queijo prato no pão brioche, com molho do chef.', preco: 27, foto: 'assets/img/produtos/5558526.webp', adicionais: true }
      ]
    },
    {
      id: 'porcoes',
      nome: 'Porções',
      capa: 'assets/img/grupos/porcoes.jpg',
      itens: [
        { id: 5558476, nome: 'Cone de Batata Frita', descricao: '', preco: 12, foto: 'assets/img/produtos/5558476.webp', maisVendido: true },
        { id: 5558477, nome: 'Cone de Queijo Gouda Empanado (7 unid.)', descricao: '', preco: 19, foto: 'assets/img/produtos/5558477.webp', novidade: true },
        { id: 5558478, nome: 'Cone de Onion Rings (9 unid.)', descricao: '', preco: 12, foto: 'assets/img/produtos/5558478.webp' },
        { id: 5558479, nome: 'Porção de Batata com Cheddar e Bacon', descricao: 'Batatas crocantes cobertas com cheddar derretido e bacon crocante. Uma combinação irresistível.', preco: 30, foto: 'assets/img/produtos/5558479.webp', novidade: true },
        { id: 5738712, nome: 'Quibe da Vó Lurdinha', descricao: 'Quibe recheado com carne moída temperada à moda da Vó Lurdinha. Uma tradição de família.', preco: 30, foto: 'assets/img/produtos/5738712.webp' }
      ]
    },
    {
      id: 'molhos',
      nome: 'Molhos',
      capa: 'assets/img/grupos/molhos.jpg',
      itens: [
        { id: 5558507, nome: 'Geleia de Pimenta', descricao: '', preco: 5, foto: 'assets/img/produtos/5558507.webp', maisVendido: true, novidade: true },
        { id: 5558506, nome: 'Molho Barbecue', descricao: '', preco: 5, foto: 'assets/img/produtos/5558506.webp' },
        { id: 5558505, nome: 'Mostarda com Mel do Chef', descricao: '', preco: 5, foto: null },
        { id: 5558504, nome: 'Molho Especial do Chef', descricao: '', preco: 4, foto: 'assets/img/produtos/5558504.webp', maisVendido: true, promocao: true },
        { id: 5558508, nome: 'Ketchup de Goiaba do Chef', descricao: '', preco: 5, foto: 'assets/img/produtos/5558508.webp' },
        { id: 5558509, nome: 'Molho Furioso', descricao: 'Uma explosão de sabores intensos para quem gosta de um molho apimentado.', preco: 5, foto: null }
      ]
    },
    {
      id: 'bebidas',
      nome: 'Bebidas',
      capa: 'assets/img/grupos/bebidas.jpg',
      itens: [
        { id: 5558480, nome: 'Água sem Gás', descricao: '', preco: 5, foto: 'assets/img/produtos/5558480.webp' },
        { id: 5558481, nome: 'Água com Gás', descricao: '', preco: 5, foto: 'assets/img/produtos/5558481.webp' },
        { id: 5558482, nome: 'Del Valle Uva', descricao: 'Suco de uva Del Valle, refrescante e saboroso.', preco: 8.5, foto: 'assets/img/produtos/5558482.webp' },
        { id: 5558483, nome: 'Guaravita', descricao: '', preco: 4, foto: 'assets/img/produtos/5558483.webp', novidade: true },
        { id: 5558484, nome: 'Guaraviton', descricao: '', preco: 7, foto: 'assets/img/produtos/5558484.webp' },
        { id: 5558485, nome: 'Guaraná Antarctica', descricao: 'Refrescante e brasileiro: Guaraná Antarctica gelado, perfeito para acompanhar o seu lanche.', preco: 7, foto: 'assets/img/produtos/5558485.webp' },
        { id: 6045841, nome: 'Guaraná Antarctica Zero', descricao: 'Refrescante e sem açúcar: Guaraná Antarctica Zero gelado, perfeito para acompanhar o seu lanche.', preco: 7, foto: 'assets/img/produtos/6045841.webp' },
        { id: 5558486, nome: 'Fanta Uva', descricao: 'Refrescante e saborosa, perfeita para acompanhar o seu lanche.', preco: 7, foto: 'assets/img/produtos/5558486.webp' },
        { id: 5558487, nome: 'Fanta Laranja', descricao: 'Refrescante e cítrica, perfeita para acompanhar o seu lanche.', preco: 7, foto: 'assets/img/produtos/5558487.webp' },
        { id: 5558488, nome: 'Coca-Cola Lata', descricao: 'Lata de 350 ml.', preco: 7, foto: 'assets/img/produtos/5558488.webp' },
        { id: 5558489, nome: 'Coca-Cola Zero', descricao: 'Refrescante e sem açúcar, com o sabor de sempre.', preco: 7, foto: 'assets/img/produtos/5558489.webp' },
        { id: 5558490, nome: 'Coca-Cola KS (normal ou zero)', descricao: 'Garrafa de vidro de 290 ml.', preco: 7, foto: 'assets/img/produtos/5558490.webp' },
        { id: 6279415, nome: 'Coca-Cola 1 L', descricao: '', preco: 15, foto: 'assets/img/produtos/6279415.webp' },
        { id: 6279411, nome: 'Coca-Cola 2 L', descricao: '', preco: 20, foto: 'assets/img/produtos/6279411.webp' },
        { id: 5558493, nome: 'Sprite', descricao: '', preco: 7, foto: 'assets/img/produtos/5558493.webp' },
        { id: 6045636, nome: 'Sprite Zero', descricao: '', preco: 7, foto: 'assets/img/produtos/6045636.webp' },
        { id: 6167771, nome: 'Ice Tea', descricao: '', preco: 9, foto: 'assets/img/produtos/6167771.webp' },
        { id: 5558496, nome: 'Chopp', descricao: 'Chopp Brahma gelado e cremoso, perfeito para acompanhar os lanches e as porções.', preco: 15, foto: 'assets/img/produtos/5558496.webp', alcool: true },
        { id: 5558497, nome: 'Energético Monster', descricao: 'Para dar aquele impulso extra no seu dia.', preco: 15, foto: 'assets/img/produtos/5558497.webp' }
      ]
    }
  ]
};
