/*
 * Cardápio da Bode's Burguer.
 * Fonte: cardápio público em instadelivery.com.br/bodesburguerBM (consultado em 29/11/2026).
 * Nomes, descrições e preços foram copiados sem alteração de conteúdo
 * (apenas espaços duplicados foram removidos). Fotos: as originais do cardápio.
 *
 * foto: null  -> o produto não tem foto própria no cardápio de referência.
 * adicionais: true -> o produto aceita a lista de adicionais abaixo.
 */
window.Site = window.Site || {};

window.Site.cardapio = {
  destaqueId: 5558511, // BACON GORGONZOLA

  // Adicionais oferecidos em todos os lanches (grupo "Adicionais", opcional, até 13)
  adicionais: [
    { id: 'crispi-cebola', nome: 'Crispi de Cebola', preco: 5 },
    { id: 'disco-mucarela', nome: 'Disco de Muçarela', preco: 12 },
    { id: 'queijo-brie', nome: 'Queijo Brie', preco: 10 },
    { id: 'shitake', nome: 'Shitake', preco: 10 },
    { id: 'molho-gorgonzola', nome: 'Molho Gorgonzola', preco: 8 },
    { id: 'queijo', nome: 'Queijo', preco: 7 },
    { id: 'queijo-cheddar', nome: 'Queijo Cheddar', preco: 8 },
    { id: 'bacon', nome: 'bacon', preco: 8 },
    { id: 'carne-extra', nome: 'Carne Extra', preco: 15 },
    { id: 'cebola-roxa', nome: 'Cebola Roxa', preco: 3 },
    { id: 'cebola-caramelizada', nome: 'Cebola Caramelizada', preco: 5 },
    { id: 'onion-rings', nome: 'Onion Rings', preco: 5 },
    { id: 'alface-americano', nome: 'Alface Americano', preco: 3 }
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
        { id: 5558511, nome: 'BACON GORGONZOLA', descricao: 'Suculenta hambúrguer artesanal de contra-filé 150g , queijo prato, crispy de bacon e molho gorgonzola no pão de brioche', preco: 39, foto: 'assets/img/produtos/5558511.webp', maisVendido: true, adicionais: true,
          ingredientes: ['Contra-filé 150 g', 'Queijo prato', 'Crispy de bacon', 'Molho gorgonzola', 'Pão de brioche'], peso: 'Hambúrguer de contra-filé de 150 g' },
        { id: 5558512, nome: 'HONNEY BRIE GREEN', descricao: 'Suculento hambúrguer artesanal de 150g de contra-filé, acompanhado de queijo brie, crispy de bacon, mel direto da serra da Bocaina e rúcula fresca.', preco: 39, foto: 'assets/img/produtos/5558512.webp', maisVendido: true, novidade: true, adicionais: true },
        { id: 5558514, nome: 'ZECA PIMENTEIRA', descricao: 'Suculento hambúrguer artesanal de Contra-FIlet 150g , queijo prato,cebole e bacon crisps , geléia de pimenta , no pão brioche acompanhado pelo molho do CHEF', preco: 39, foto: 'assets/img/produtos/5558514.webp', novidade: true, adicionais: true },
        { id: 5558516, nome: 'CHEDDAR BACON', descricao: 'Suculento hambúrguer artesanal de contra-filé 150g, cheddar, crispy de bacon no pão de brioche acompanhado pelo molho especial do CHEF', preco: 38, foto: 'assets/img/produtos/5558516.webp', novidade: true, adicionais: true },
        { id: 5558515, nome: 'BULL CHEDDAR AUSTRALIANO', descricao: 'Suculento hambúrguer artesanal de contra-filé 150g, cheddar, crispy de bacon e cebola caramelizada no pão australiano acompanhado pelo molho especial do CHEF.', preco: 39, foto: 'assets/img/produtos/5558515.webp', adicionais: true },
        { id: 5558517, nome: 'MEGA', descricao: 'Suculento hamburguer artesanal de contra-filé 150g , queijo prato, crispy de bacon, alface americana e cebola roxa junto do nosso especial molho de gorgonzola no pão de brioche. acompanhado pelo molho especial do CHEF', preco: 40, foto: 'assets/img/produtos/5558517.webp', adicionais: true },
        { id: 5558521, nome: 'FURIOSO', descricao: '150 G DE UMA SUCULENTA COSTELA GRILL DO CHEF, QUEIJO PRATO, ONION RINGS, BARBECUE E MOLHO ESPECIAL NO PÃO DE BRIOCHE', preco: 38, foto: 'assets/img/produtos/5558521.webp', adicionais: true },
        { id: 5558520, nome: 'HIDROPÔNICO BACON', descricao: 'Suculento hamburguer artesanal de contra-filé 150g , queijo prato, crispy de bacon, alface americana e cebola roxa no pão de brioche. acompanhado pelo molho especial do CHEF', preco: 37, foto: 'assets/img/produtos/5558520.webp', adicionais: true },
        { id: 5558519, nome: 'BODE´S BACON', descricao: 'Suculenta hambúrguer artesanal de contra-filé 150g l queijo prato, crispy de bacon e molho especial do chef no pão de brioche.', preco: 35, foto: 'assets/img/produtos/5558519.webp', adicionais: true },
        { id: 5558518, nome: 'BODE´S HIDROPÔNICO', descricao: 'Suculenta hambúrguer artesanal de contra-filé 150g l queijo prato, cebola roxa, alface americano acompanhado pelo molho do chef no no pão de brioche', preco: 30, foto: 'assets/img/produtos/5558518.webp', adicionais: true },
        { id: 5558524, nome: 'SHITA SALAD', descricao: 'SHITAKE, QUEIJO PRATO, ALFACE, CEBOLA ROXA NO PÃO DE BRIOCHE', preco: 40, foto: 'assets/img/produtos/5558524.webp', adicionais: true },
        { id: 5558523, nome: 'SUPER BODE´S', descricao: '4 suculento hambúrguer artesanal de contra filé 150g, 4 queijos, bacon, molho especial do CHEF.', preco: 80, foto: 'assets/img/produtos/5558523.webp', adicionais: true },
        { id: 5558513, nome: 'BODES FIT', descricao: 'Suculento filé de frango de 150g com tempero do chefe, acompanhado por alface americano, cebola roxa no pão de brioche com molho especial do chefe.', preco: 27, foto: 'assets/img/produtos/5558513.webp', adicionais: true },
        { id: 5558526, nome: 'BODE´S JUNIOR', descricao: 'Suculento hambúrguer artesanal de Contra-FIlet 150g , queijo prato no pão de briche com molho do chefe', preco: 27, foto: 'assets/img/produtos/5558526.webp', adicionais: true }
      ]
    },
    {
      id: 'porcoes',
      nome: 'Porções',
      capa: 'assets/img/grupos/porcoes.jpg',
      itens: [
        { id: 5558476, nome: 'CONE DE BATATA FRITA', descricao: '', preco: 12, foto: 'assets/img/produtos/5558476.webp', maisVendido: true },
        { id: 5558477, nome: 'CONE QUEIJO GOUDA EMPANADO (7 uni.)', descricao: '', preco: 19, foto: 'assets/img/produtos/5558477.webp', novidade: true },
        { id: 5558478, nome: 'CONE DE ONIONS RINGS (9 uni.)', descricao: '', preco: 12, foto: 'assets/img/produtos/5558478.webp' },
        { id: 5558479, nome: 'Porção de Batata Cheddar e Bacon', descricao: 'Deliciosa combinação de batatas crocantes cobertas com cheddar derretido e bacon crocante, uma explosão de sabor irresistível.', preco: 30, foto: 'assets/img/produtos/5558479.webp', novidade: true },
        { id: 5738712, nome: 'Quibe da Vó Lurdinha', descricao: '"Delicioso quibe recheado com carne moída temperada à moda da Vó Lurdinha. Uma tradição de família irresistível."', preco: 30, foto: 'assets/img/produtos/5738712.webp' }
      ]
    },
    {
      id: 'molhos',
      nome: 'Molhos',
      capa: 'assets/img/grupos/molhos.jpg',
      itens: [
        { id: 5558507, nome: 'Geleia de pimenta', descricao: '', preco: 5, foto: 'assets/img/produtos/5558507.webp', maisVendido: true, novidade: true },
        { id: 5558506, nome: 'molho barbecue', descricao: '', preco: 5, foto: 'assets/img/produtos/5558506.webp' },
        { id: 5558505, nome: 'Mostarda com mel do chef', descricao: '', preco: 5, foto: null },
        { id: 5558504, nome: 'molho especial do chef', descricao: '', preco: 4, foto: 'assets/img/produtos/5558504.webp', maisVendido: true, promocao: true },
        { id: 5558508, nome: 'Ketchup de goiaba do chef', descricao: '', preco: 5, foto: 'assets/img/produtos/5558508.webp' },
        { id: 5558509, nome: 'molho furioso', descricao: 'Molho furioso: Uma explosão de sabores intensos para os aventureiros que amam uma deliciosa !', preco: 5, foto: null }
      ]
    },
    {
      id: 'bebidas',
      nome: 'Bebidas',
      capa: 'assets/img/grupos/bebidas.jpg',
      itens: [
        { id: 5558480, nome: 'Água', descricao: '', preco: 5, foto: 'assets/img/produtos/5558480.webp' },
        { id: 5558481, nome: 'agua com gas', descricao: '', preco: 5, foto: 'assets/img/produtos/5558481.webp' },
        { id: 5558482, nome: 'Dell Vale Uva', descricao: 'Sabor refrescante da uva combinado com o toque natural da natureza. Experimente o aroma único de Dell Vale Uva!', preco: 8.5, foto: 'assets/img/produtos/5558482.webp' },
        { id: 5558483, nome: 'GUARAVITA', descricao: '', preco: 4, foto: 'assets/img/produtos/5558483.webp', novidade: true },
        { id: 5558484, nome: 'GUARA VITON', descricao: '', preco: 7, foto: 'assets/img/produtos/5558484.webp' },
        { id: 5558485, nome: 'Guarana Antarctica', descricao: 'Refrescante e brasileiro, nosso Guaraná Antarctica gelado é a escolha perfeita para acompanhar suas refeições ou simplesmente se refrescar.', preco: 7, foto: 'assets/img/produtos/5558485.webp' },
        { id: 6045841, nome: 'Guarana Antarctica zero', descricao: 'Refrescante e brasileiro, nosso Guaraná Antarctica gelado é a escolha perfeita para acompanhar suas refeições ou simplesmente se refrescar.', preco: 7, foto: 'assets/img/produtos/6045841.webp' },
        { id: 5558486, nome: 'Fanta Uva', descricao: 'Refrescante e saborosa, Fanta Uva é a escolha perfeita para acompanhar seu prato favorito no nosso restaurante!', preco: 7, foto: 'assets/img/produtos/5558486.webp' },
        { id: 5558487, nome: 'Fanta Laranja', descricao: 'Refrescante e cítrica, a Fanta Laranja é a bebida perfeita para acompanhar nossos pratos saborosos.', preco: 7, foto: 'assets/img/produtos/5558487.webp' },
        { id: 5558488, nome: 'Coca Cola Lata', descricao: 'lata 350ml', preco: 7, foto: 'assets/img/produtos/5558488.webp' },
        { id: 5558489, nome: 'Coca-Cola Zero', descricao: 'Refrescante e sem calorias, a Coca Cola Zero é a escolha perfeita para quem busca um sabor irresistível.', preco: 7, foto: 'assets/img/produtos/5558489.webp' },
        { id: 5558490, nome: 'Coca cola KS (normal e zero)', descricao: 'Garrafa de Vidro 290 ml', preco: 7, foto: 'assets/img/produtos/5558490.webp' },
        { id: 6279415, nome: 'coca cola 1l', descricao: '', preco: 15, foto: 'assets/img/produtos/6279415.webp' },
        { id: 6279411, nome: 'coca cola 2l', descricao: '', preco: 20, foto: 'assets/img/produtos/6279411.webp' },
        { id: 5558493, nome: 'sprite', descricao: '', preco: 7, foto: 'assets/img/produtos/5558493.webp' },
        { id: 6045636, nome: 'sprite zero', descricao: '', preco: 7, foto: 'assets/img/produtos/6045636.webp' },
        { id: 6167771, nome: 'ice tea', descricao: '', preco: 9, foto: 'assets/img/produtos/6167771.webp' },
        { id: 5558496, nome: 'Chopp', descricao: '"Chopp Brahma gelado e cremoso, perfeito para acompanhar nossos pratos saborosos e petiscos irresistíveis."', preco: 15, foto: 'assets/img/produtos/5558496.webp', alcool: true },
        { id: 5558497, nome: 'ENERGETICO MONSTER', descricao: '"Revitalize-se com nosso energético Monster, a bebida perfeita para te dar um impulso extra no seu dia."', preco: 15, foto: 'assets/img/produtos/5558497.webp' }
      ]
    }
  ]
};
