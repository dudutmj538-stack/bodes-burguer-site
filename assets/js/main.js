/*
 * Ponto de entrada do site.
 *  1. Decide a cidade (Barra Mansa ou Bananal). Sem cidade escolhida, mostra a tela de escolha.
 *  2. Carrega as mudanças do painel daquela cidade (dados/cardapio-loja.js?cidade=...).
 *  3. Inicia cada módulo na ordem certa.
 */
(function () {
  const Site = window.Site || {};
  const ordem = ['preencher', 'rolagem', 'nav', 'destaque', 'cardapioUI', 'conta', 'pedido', 'apresentacao', 'preparo', 'revelar', 'statusPedido'];

  function iniciarModulos() {
    ordem.forEach((nome) => {
      const modulo = Site[nome];
      if (modulo && typeof modulo.iniciar === 'function') {
        try { modulo.iniciar(); } catch (erro) { console.error('Falha ao iniciar ' + nome, erro); }
      }
    });
    if (window.ScrollTrigger) window.addEventListener('load', () => { try { window.scrollTo(0, 0); } catch (e) {} window.ScrollTrigger.refresh(); });
  }

  // Carrega as mudanças do cardápio da cidade (não trava o site se falhar)
  function carregarMudancasLoja(cidade) {
    return new Promise((resolve) => {
      const s = document.createElement('script');
      s.src = `assets/js/dados/cardapio-loja.js?cidade=${encodeURIComponent(cidade)}&t=${Date.now()}`;
      s.onload = resolve;
      s.onerror = resolve;
      document.head.appendChild(s);
    });
  }

  async function iniciarComCidade(cidade) {
    Site.definirCidade(cidade);
    document.querySelector('[data-cidade-escolha]')?.setAttribute('hidden', '');
    document.body.classList.remove('sem-cidade');
    await carregarMudancasLoja(cidade);
    if (typeof Site.aplicarLoja === 'function') { try { Site.aplicarLoja(); } catch (e) { console.error(e); } }
    iniciarModulos();
    // Mostra em que cidade o cliente está e permite trocar
    document.querySelectorAll('[data-cidade-nome]').forEach((el) => { el.textContent = Site.rotuloCidade[cidade]; });
  }

  function mostrarEscolha() {
    const tela = document.querySelector('[data-cidade-escolha]');
    document.body.classList.add('sem-cidade');
    if (tela) tela.removeAttribute('hidden');
  }

  function boot() {
    // Botões de escolher cidade (tela inicial)
    document.querySelectorAll('[data-escolher-cidade]').forEach((b) => {
      b.addEventListener('click', () => iniciarComCidade(b.dataset.escolherCidade));
    });
    // Botões de trocar cidade (cabeçalho/rodapé)
    document.querySelectorAll('[data-trocar-cidade]').forEach((b) => {
      b.addEventListener('click', (e) => { e.preventDefault(); Site.esquecerCidade(); location.href = location.pathname; });
    });

    const cidade = Site.cidadeSalva && Site.cidadeSalva();
    if (cidade) iniciarComCidade(cidade);
    else mostrarEscolha();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
