/*
 * Aplica no cardápio do site as mudanças feitas no painel da loja
 * (Site.cardapioLoja, carregado por cidade de dados/cardapio-loja.js):
 *   - preço, nome, descrição, foto, categoria e "mais vendido" editados;
 *   - preço promocional (promo) menor que o preço: o cartão mostra "de R$ X por R$ Y";
 *   - produtos novos (novo: true) entram no fim da categoria;
 *   - removido: true some do site;
 *   - pausa: 'AAAA-MM-DD' = esgotado só naquele dia; 'sempre' = pausado até liberar;
 *   - faixa: { ativo, texto } = aviso de promoção no topo do site.
 *
 * Exposto como Site.aplicarLoja(): o boot chama depois de escolher a cidade e carregar as mudanças.
 */
(function () {
  const Site = (window.Site = window.Site || {});

  Site.aplicarLoja = function () {
    const loja = Site.cardapioLoja && Site.cardapioLoja.produtos;
    if (Site.cardapio && loja) {
      const d = new Date();
      const hoje = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      Site.hojeISO = hoje;
      const CAMPOS = ['nome', 'descricao', 'preco', 'foto', 'maisVendido', 'adicionais'];
      const cats = Site.cardapio.categorias;
      const indisponivel = (o) => !!o && (o.pausa === 'sempre' || o.pausa === hoje);
      const promocao = (p, o) => {
        const promo = Number(o.promo);
        if (promo > 0 && promo < Number(p.preco)) { p.precoOriginal = Number(p.preco); p.preco = promo; p.promocao = true; }
      };

      const mover = [];
      cats.forEach((cat) => {
        cat.itens = cat.itens.filter((p) => {
          const o = loja[p.id];
          if (!o) return true;
          if (o.removido) return false;
          CAMPOS.forEach((c) => { if (o[c] !== undefined && o[c] !== null && o[c] !== '') p[c] = o[c]; });
          if (o.maisVendido === false) p.maisVendido = false;
          promocao(p, o);
          p.indisponivel = indisponivel(o);
          if (o.categoria && o.categoria !== cat.id) { mover.push([p, o.categoria]); return false; }
          return true;
        });
      });
      mover.forEach(([p, catId]) => { const c = cats.find((x) => x.id === catId); if (c) c.itens.push(p); });

      Object.entries(loja).forEach(([id, o]) => {
        if (!o.novo || o.removido) return;
        const cat = cats.find((c) => c.id === o.categoria) || cats[0];
        const p = {
          id: Number(id), nome: o.nome || 'Produto', descricao: o.descricao || '', preco: Number(o.preco) || 0,
          foto: o.foto || '', maisVendido: !!o.maisVendido, adicionais: !!o.adicionais, indisponivel: indisponivel(o)
        };
        promocao(p, o);
        cat.itens.push(p);
      });
    }

    // Faixa de promoção no topo do site
    const faixa = Site.cardapioLoja && Site.cardapioLoja.faixa;
    const header = document.querySelector('[data-header]');
    if (faixa && faixa.ativo && String(faixa.texto || '').trim() && header && !document.querySelector('.faixa-promo')) {
      const div = document.createElement('div');
      div.className = 'faixa-promo';
      div.setAttribute('role', 'note');
      const span = document.createElement('span');
      span.textContent = faixa.texto;
      div.appendChild(span);
      header.prepend(div);
      document.documentElement.classList.add('tem-faixa');
    }
  };
})();
