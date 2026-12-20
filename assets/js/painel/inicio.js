/*
 * Começo do painel.
 *  1. Escolhe a loja (Barra Mansa ou Bananal). Sem escolha, mostra os dois botões.
 *  2. Carrega o cardápio e as mudanças daquela cidade.
 *  3. Já entrou antes? confere com o servidor; senão, pede a senha dessa loja.
 */
(function () {
  const P = window.Painel;
  const Site = window.Site;

  function carregarOverrides(c) {
    return new Promise((r) => {
      const s = document.createElement('script');
      s.src = `assets/js/dados/cardapio-loja.js?cidade=${encodeURIComponent(c)}&t=${Date.now()}`;
      s.onload = r; s.onerror = r;
      document.head.appendChild(s);
    });
  }

  async function entrarNaCidade(c) {
    P.usarCidade(c);
    document.querySelector('[data-pn-cidade-escolha]')?.setAttribute('hidden', '');
    await carregarOverrides(c);
    P.carregarLoja();
    document.querySelectorAll('[data-pn-cidade-nome]').forEach((e) => { e.textContent = Site.rotuloCidade[c]; });
    if (P.token) P.api('pedidos').then(() => P.abrirPainel()).catch(() => P.sairLocal());
    else P.mostrarEntrada();
  }

  document.querySelectorAll('[data-pn-escolher-cidade]').forEach((b) => {
    b.addEventListener('click', () => entrarNaCidade(b.dataset.pnEscolherCidade));
  });
  document.querySelectorAll('[data-pn-trocar-cidade]').forEach((b) => {
    b.addEventListener('click', () => { Site.esquecerCidade(); location.href = location.pathname; });
  });

  const c = Site.cidadeSalva && Site.cidadeSalva();
  if (c) entrarNaCidade(c);
  else document.querySelector('[data-pn-cidade-escolha]')?.removeAttribute('hidden');
})();
