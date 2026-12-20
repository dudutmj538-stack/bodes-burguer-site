/*
 * Cidades da Bode's Burguer (bm = Barra Mansa, bn = Bananal).
 * Resolve a cidade ativa e faz Site.config e Site.cardapio apontarem para ela.
 * Usado pelo site e pelo painel.
 */
(function () {
  const Site = (window.Site = window.Site || {});
  const CHAVE = 'bodes-cidade';
  Site.CIDADES = ['bm', 'bn'];
  Site.rotuloCidade = { bm: 'Barra Mansa', bn: 'Bananal' };

  function daURL() {
    try {
      const v = new URLSearchParams(location.search).get('cidade');
      return v && Site.CIDADES.includes(v.toLowerCase()) ? v.toLowerCase() : null;
    } catch (e) { return null; }
  }
  function salva() {
    try { const v = localStorage.getItem(CHAVE); return v && Site.CIDADES.includes(v) ? v : null; } catch (e) { return null; }
  }

  // Cidade escolhida: primeiro a da URL, depois a guardada neste aparelho
  Site.cidadeSalva = function () { return daURL() || salva(); };

  Site.definirCidade = function (c) {
    if (!Site.CIDADES.includes(c)) return false;
    try { localStorage.setItem(CHAVE, c); } catch (e) { /* navegação privada */ }
    Site.cidadeAtual = c;
    Site.config = Site.cidades[c];
    // Cópia do cardápio da cidade (as mudanças do painel são aplicadas sobre a cópia)
    Site.cardapio = JSON.parse(JSON.stringify(Site.cardapios[c]));
    document.documentElement.dataset.cidade = c;
    return true;
  };

  Site.esquecerCidade = function () { try { localStorage.removeItem(CHAVE); } catch (e) {} };
})();
