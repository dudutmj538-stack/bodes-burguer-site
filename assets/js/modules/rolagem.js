/*
 * Rolagem suave (Lenis) sincronizada com o GSAP ScrollTrigger.
 * Desativada quando o sistema pede redução de movimento.
 */
(function () {
  const Site = (window.Site = window.Site || {});

  function iniciar() {
    const reduzir = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduzir || !window.Lenis || !window.gsap) return;

    const lenis = new window.Lenis({ lerp: 0.1, wheelMultiplier: 1, smoothWheel: true });
    Site.lenis = lenis;

    if (window.ScrollTrigger) {
      window.gsap.registerPlugin(window.ScrollTrigger);
      lenis.on('scroll', window.ScrollTrigger.update);
    }
    window.gsap.ticker.add((tempo) => lenis.raf(tempo * 1000));
    window.gsap.ticker.lagSmoothing(0);

    const toque = window.matchMedia('(pointer: coarse)').matches;

    // Links internos usam a rolagem suave
    document.addEventListener('click', (e) => {
      const link = e.target.closest('a[href^="#"]');
      if (!link) return;
      const id = link.getAttribute('href');
      if (id.length < 2) return;
      const alvo = document.querySelector(id);
      if (!alvo) return;
      e.preventDefault();
      // Categorias do cardápio descontam a barra de abas fixa
      const abas = document.querySelector('.abas-wrap');
      const offset = id === '#inicio' ? 0 : id.startsWith('#cat-') ? -((abas ? abas.offsetHeight : 0) + 16) : -8;
      // O clique pode vir de dentro de um painel/menu que fecha neste mesmo clique (rolagem travada):
      // espera o fechamento e força a rolagem
      setTimeout(() => {
        document.body.classList.remove('trava-rolagem');
        lenis.start();
        if (toque) {
          // Celular: rolagem nativa do navegador (mais leve e não depende do quadro de animação)
          window.scrollTo({ top: alvo.getBoundingClientRect().top + window.scrollY + offset, behavior: 'smooth' });
        } else {
          lenis.scrollTo(alvo, { offset, duration: 1.2, force: true });
        }
      }, 30);
      history.replaceState(null, '', id);
    });
    Site.irPara = (seletor) => {
      const alvo = document.querySelector(seletor);
      if (alvo) lenis.scrollTo(alvo, { offset: -8, duration: 1.2, force: true });
    };

    // Menu do celular aberto: trava a rolagem suave
    new MutationObserver(() => {
      if (document.body.classList.contains('trava-rolagem')) lenis.stop(); else lenis.start();
    }).observe(document.body, { attributes: true, attributeFilter: ['class'] });
  }

  Site.rolagem = { iniciar };
})();
