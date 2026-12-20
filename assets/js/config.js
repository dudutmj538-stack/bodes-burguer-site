/*
 * Dados das lojas, por cidade. Edite apenas este arquivo para atualizar.
 * A cidade ativa é escolhida em cidades.js (Site.config aponta para ela).
 */
window.Site = window.Site || {};

window.Site.cidades = {
  // ---------------- Barra Mansa (RJ) ----------------
  bm: {
    id: 'bm',
    cidade: 'Barra Mansa',
    uf: 'RJ',
    nome: "Bode's Burguer",
    slogan: 'Hambúrguer artesanal',

    whatsapp: '5524999759304',
    whatsappExibicao: '(24) 99975-9304',

    // true = o WhatsApp abre sem destinatário (só para testes). Em produção fica false.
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

    // Entrega por bairro, com taxa
    entrega: { tipo: 'bairro' },
    bairros: [
      ['9 de abril', 25], ['Ano Bom', 6], ['Apóstolo Paulo', 7], ['Bairro de Fátima', 7], ['Boa Sorte', 7],
      ['Bom pastor', 6], ['Centro', 5], ['Colônia (começo)', 8], ['Colônia (Final)', 10], ['conforto', 15],
      ['cotiara', 7], ['Estamparia', 5], ['Esuardo Junqueira', 7], ['Goiabal', 9], ['Independência', 8],
      ['Jardim América', 8], ['Monte Cristo', 8], ['Morro do Cruzeiro', 7], ['piteira', 9], ['Roselândia', 9],
      ['Santa Lúcia', 10], ['santa maria', 8], ['Santa Rosa', 7], ['São Luís', 7], ['São Pedro', 10],
      ['Saudade', 6], ['Sta Clara', 9], ['sta izabel', 8], ['verbo divino', 6], ['Vila Maria', 9],
      ['Vila Nova', 9], ['Vista Alegre', 8]
    ]
  },

  // ---------------- Bananal (SP) ----------------
  bn: {
    id: 'bn',
    cidade: 'Bananal',
    uf: 'SP',
    nome: "Bode's Burguer",
    slogan: 'Hambúrguer artesanal',

    whatsapp: '5512992007748',
    whatsappExibicao: '(12) 99200-7748',

    modoDemonstracao: false,

    instagram: 'bodesburguer_bn',

    endereco: {
      linha1: 'R. Pedro José Nader, 25 - Centro',
      linha2: 'Bananal - SP',
      mapa: 'https://www.google.com/maps/search/?api=1&query=R.+Pedro+Jose+Nader+25+Centro+Bananal+SP'
    },

    horarios: [
      { dias: 'Domingo', horas: '18h30 às 23h' },
      { dias: 'Segunda e terça', horas: 'Fechado' },
      { dias: 'Quarta a sábado', horas: '18h30 às 23h' }
    ],

    tempoEntrega: '20 a 40 min',
    tempoRetirada: '20 a 40 min',

    pagamentos: [
      'Dinheiro',
      'PIX (chave exibida após o envio)',
      'Cartão de Débito - Maquininha',
      'Cartão de Crédito - Maquininha'
    ],

    // Entrega grátis (sem taxa) e também retirada no balcão
    entrega: { tipo: 'gratis' },
    bairros: []
  }
};
