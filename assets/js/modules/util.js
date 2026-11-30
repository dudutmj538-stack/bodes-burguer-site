/*
 * Utilitários compartilhados.
 */
(function () {
  const Site = (window.Site = window.Site || {});

  const formatador = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

  function escapar(texto) {
    return String(texto == null ? '' : texto)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  Site.util = {
    escapar,

    // 39 -> "R$ 39,00"
    preco(valor) { return formatador.format(valor); },

    // Preço com "R$" menor, para títulos
    precoHtml(valor) {
      const partes = formatador.format(valor).replace(/ /g, ' ').split(' ');
      return `<small>${partes[0]}</small>${partes.slice(1).join(' ')}`;
    },

    // Procura um produto em todas as categorias
    produto(id) {
      const c = Site.cardapio;
      for (const cat of c.categorias) {
        const p = cat.itens.find((i) => i.id === Number(id));
        if (p) return { ...p, categoria: cat.id };
      }
      return null;
    },

    adicional(id) { return Site.cardapio.adicionais.find((a) => a.id === id); },

    reduzirMovimento() { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; },

    // Aviso rápido no rodapé da tela
    avisar(texto) {
      let el = document.querySelector('.toast');
      if (!el) {
        el = document.createElement('div');
        el.className = 'toast';
        el.setAttribute('role', 'status');
        el.setAttribute('aria-live', 'polite');
        document.body.appendChild(el);
      }
      el.textContent = texto;
      el.classList.add('is-visivel');
      clearTimeout(el._t);
      el._t = setTimeout(() => el.classList.remove('is-visivel'), 2200);
    },

    // Ícones desenhados para o projeto (referenciam os <symbol> do index.html)
    icone(nome) { return `<svg aria-hidden="true"><use href="#i-${nome}"/></svg>`; }
  };
})();
