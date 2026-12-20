/*
 * Dados da loja. Edite apenas este arquivo para atualizar.
 */
window.Site = window.Site || {};

window.Site.config = {
  nome: "Bode's Burguer",
  slogan: 'Hambúrguer artesanal',

  // Somente números, com DDI e DDD
  whatsapp: '5524999759304',
  whatsappExibicao: '(24) 99975-9304',

  // true = o WhatsApp abre sem destinatário (só para testes). Em produção fica false:
  // o pedido vai para o WhatsApp da loja acima.
  modoDemonstracao: false,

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

  // Taxa de entrega por bairro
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
