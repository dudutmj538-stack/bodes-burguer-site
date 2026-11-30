/*
 * Revela elementos suavemente quando entram na tela.
 * Elementos com [data-revelar] ganham .is-visivel uma única vez.
 * Títulos com [data-revelar-texto] têm as palavras animadas uma a uma.
 */
(function () {
  const Site = (window.Site = window.Site || {});

  function dividirPalavras(el) {
    if (el.dataset.dividido) return;
    // Preserva <em> e <br> do título original
    const fragmento = document.createDocumentFragment();
    let i = 0;

    function processar(no, destino) {
      no.childNodes.forEach((filho) => {
        if (filho.nodeType === Node.TEXT_NODE) {
          filho.textContent.split(/(\s+)/).forEach((parte) => {
            if (!parte) return;
            if (/^\s+$/.test(parte)) { destino.appendChild(document.createTextNode(' ')); return; }
            const palavra = document.createElement('span');
            palavra.className = 'palavra';
            const interno = document.createElement('span');
            interno.style.setProperty('--i', i++);
            interno.textContent = parte;
            palavra.appendChild(interno);
            destino.appendChild(palavra);
          });
        } else if (filho.nodeName === 'BR') {
          destino.appendChild(document.createElement('br'));
        } else {
          const copia = filho.cloneNode(false);
          processar(filho, copia);
          destino.appendChild(copia);
        }
      });
    }

    processar(el, fragmento);
    el.setAttribute('aria-label', el.textContent.trim().replace(/\s+/g, ' '));
    el.replaceChildren(fragmento);
    el.querySelectorAll('.palavra').forEach((p) => p.setAttribute('aria-hidden', 'true'));
    el.dataset.dividido = 'true';
  }

  function observar(raiz) {
    const alvos = (raiz || document).querySelectorAll('[data-revelar]:not(.is-visivel), [data-revelar-texto]:not(.is-visivel)');
    alvos.forEach((el) => { if (el.hasAttribute('data-revelar-texto')) dividirPalavras(el); });

    if (!('IntersectionObserver' in window)) {
      alvos.forEach((el) => el.classList.add('is-visivel'));
      return;
    }

    const observador = new IntersectionObserver((entradas, obs) => {
      entradas.forEach((entrada) => {
        if (!entrada.isIntersecting) return;
        entrada.target.classList.add('is-visivel');
        obs.unobserve(entrada.target);
      });
    }, { rootMargin: '0px 0px -4% 0px', threshold: 0 });

    alvos.forEach((el) => observador.observe(el));
  }

  Site.revelar = { iniciar: observar, observar };
})();
