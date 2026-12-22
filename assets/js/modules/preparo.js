/*
 * Preparo na chapa: as etapas correm na horizontal enquanto a seção fica fixa,
 * no computador e no celular (o mesmo efeito). Com redução de movimento, vira
 * um carrossel de arrastar.
 */
(function () {
  const Site = (window.Site = window.Site || {});

  function iniciar() {
    const secao = document.querySelector('[data-preparo]');
    const trilho = document.querySelector('[data-preparo-trilho]');
    const gsap = window.gsap, ST = window.ScrollTrigger;
    if (!secao || !trilho || !gsap || !ST) return;
    gsap.registerPlugin(ST);

    // Vídeo só toca quando está na tela
    const video = document.querySelector('[data-preparo-video]');
    if (video) {
      if (Site.util.reduzirMovimento()) { video.removeAttribute('autoplay'); video.pause(); }
      else new IntersectionObserver(([e]) => {
        if (e.isIntersecting) {
          // Carrega o vídeo só quando a seção chega perto (economiza dados no mobile)
          if (video.preload === 'none') { video.preload = 'auto'; video.load(); }
          video.play().catch(() => {});
        } else { video.pause(); }
      }, { rootMargin: '300px 0px' }).observe(video);
    }

    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      secao.classList.add('is-fixo');
      const distancia = () => Math.max(0, trilho.scrollWidth - window.innerWidth);
      const barra = secao.querySelector('[data-preparo-barra]');
      const anim = gsap.to(trilho, {
        x: () => -distancia(),
        ease: 'none',
        scrollTrigger: {
          trigger: secao,
          start: 'top top',
          end: () => '+=' + distancia(),
          pin: true,
          scrub: 0.6,
          invalidateOnRefresh: true,
          onUpdate: (st) => { if (barra) barra.style.transform = `scaleX(${st.progress})`; }
        }
      });
      // Leve aproximação das fotos durante a passagem
      const fotos = gsap.fromTo(trilho.querySelectorAll('img'), { scale: 1.15 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: secao, start: 'top top', end: () => '+=' + distancia(), scrub: true } });
      return () => { secao.classList.remove('is-fixo'); anim.scrollTrigger && anim.scrollTrigger.kill(); fotos.scrollTrigger && fotos.scrollTrigger.kill(); gsap.set(trilho, { clearProps: 'transform' }); };
    });
  }

  Site.preparo = { iniciar };
})();
