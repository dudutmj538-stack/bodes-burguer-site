/*
 * Ponto de entrada: inicia cada módulo do site na ordem certa.
 * Cada módulo expõe um objeto em window.Site com o método iniciar().
 */
(function () {
  const Site = window.Site || {};

  const ordem = ['preencher', 'rolagem', 'nav', 'destaque', 'cardapioUI', 'conta', 'pedido', 'apresentacao', 'preparo', 'revelar'];

  function iniciar() {
    ordem.forEach((nome) => {
      const modulo = Site[nome];
      if (modulo && typeof modulo.iniciar === 'function') {
        try { modulo.iniciar(); } catch (erro) { console.error('Falha ao iniciar ' + nome, erro); }
      }
    });
    if (window.ScrollTrigger) window.addEventListener('load', () => window.ScrollTrigger.refresh());
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar);
  else iniciar();
})();
