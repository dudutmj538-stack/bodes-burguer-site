/*
 * Dados da loja. Fonte: cardápio público da Bode's Burguer no InstaDelivery
 * (consultado em 29/11/2026). Edite apenas este arquivo para atualizar.
 */
window.Site = window.Site || {};

window.Site.config = {
  nome: "Bode's Burguer",
  slogan: 'Hambúrguer artesanal',

  // Somente números, com DDI e DDD
  whatsapp: '5524999759304',
  whatsappExibicao: '(24) 99975-9304',

  // Modo demonstração: o pedido não é enviado direto para o número da loja.
  // O WhatsApp abre com a mensagem pronta para o cliente escolher o contato.
  // Troque para false quando a loja autorizar o uso do site.
  modoDemonstracao: true,

  instagram: 'bodesburguer_bn',

  endereco: {
    linha1: 'R. Dr. Mario Ramos, Centro',
    linha2: 'Barra Mansa - RJ',
    mapa: 'https://www.google.com/maps/search/?api=1&query=R.+Dr.+Mario+Ramos+Centro+Barra+Mansa+RJ'
  },

  horarios: [
    { dias: 'Todos os dias', horas: '18h às 23h' }
  ],

  tempoEntrega: '25 min',
  tempoRetirada: '20 min',

  pagamentos: [
    'Dinheiro',
    'PIX (chave exibida após o envio)',
    'Cartão de Débito - Maquininha',
    'Cartão de Crédito - Maquininha'
  ],

  // Taxa de entrega por bairro (valores do cardápio de referência)
  bairros: [
    ['9 de abril', 25], ['Ano Bom', 6], ['Apóstolo Paulo', 7], ['Bairro de Fátima', 7], ['Boa Sorte', 7],
    ['Bom pastor', 6], ['Centro', 5], ['Colônia (começo)', 8], ['Colônia (Final)', 10], ['conforto', 15],
    ['cotiara', 7], ['Estamparia', 5], ['Esuardo Junqueira', 7], ['Goiabal', 9], ['Independência', 8],
    ['Jardim América', 8], ['Monte Cristo', 8], ['Morro do Cruzeiro', 7], ['piteira', 9], ['Roselândia', 9],
    ['Santa Lúcia', 10], ['santa maria', 8], ['Santa Rosa', 7], ['São Luís', 7], ['São Pedro', 10],
    ['Saudade', 6], ['Sta Clara', 9], ['sta izabel', 8], ['verbo divino', 6], ['Vila Maria', 9],
    ['Vila Nova', 9], ['Vista Alegre', 8]
  ]
};
