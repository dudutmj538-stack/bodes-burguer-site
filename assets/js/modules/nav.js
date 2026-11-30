/*
 * Navegação: cabeçalho que muda ao rolar, menu do celular
 * e destaque do link da seção visível.
 */
(function () {
  const Site = (window.Site = window.Site || {});

  function iniciarHeader() {
    const header = document.querySelector('[data-header]');
    if (!header) return;

    let ultimoY = window.scrollY;
    let agendado = false;

    function atualizar() {
      const y = window.scrollY;
      header.classList.toggle('is-solido', y > 24);
      // Só esconde depois de passar da primeira tela e se o menu estiver fechado
      const descendo = y > ultimoY && y > window.innerHeight * 0.6;
      const menuAberto = document.body.classList.contains('menu-aberto');
      header.classList.toggle('is-oculto', descendo && !menuAberto);
      document.documentElement.classList.toggle('header-oculto', descendo && !menuAberto);
      ultimoY = y;
      agendado = false;
    }

    window.addEventListener('scroll', () => {
      if (!agendado) { agendado = true; requestAnimationFrame(atualizar); }
    }, { passive: true });
    atualizar();
  }

  function iniciarMenuMovel() {
    const gatilho = document.querySelector('[data-menu-gatilho]');
    const menu = document.querySelector('[data-menu-movel]');
    if (!gatilho || !menu) return;

    function definir(aberto) {
      document.body.classList.toggle('menu-aberto', aberto);
      document.body.classList.toggle('trava-rolagem', aberto);
      gatilho.setAttribute('aria-expanded', String(aberto));
      gatilho.setAttribute('aria-label', aberto ? 'Fechar menu' : 'Abrir menu');
      menu.toggleAttribute('inert', !aberto);
    }

    definir(false);
    gatilho.addEventListener('click', () => definir(!document.body.classList.contains('menu-aberto')));
    menu.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => definir(false)));
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && document.body.classList.contains('menu-aberto')) {
        definir(false);
        gatilho.focus();
      }
    });
    // Fecha ao voltar para tela grande
    window.matchMedia('(min-width: 1000px)').addEventListener('change', (e) => { if (e.matches) definir(false); });
  }

  function iniciarLinkAtivo() {
    const links = document.querySelectorAll('.nav__link[href^="#"]');
    if (!links.length || !('IntersectionObserver' in window)) return;

    const porId = new Map();
    links.forEach((l) => porId.set(l.getAttribute('href').slice(1), l));

    const observador = new IntersectionObserver((entradas) => {
      entradas.forEach((entrada) => {
        if (!entrada.isIntersecting) return;
        links.forEach((l) => l.classList.remove('is-ativo'));
        const link = porId.get(entrada.target.id);
        if (link) link.classList.add('is-ativo');
      });
    }, { rootMargin: '-45% 0px -50% 0px' });

    porId.forEach((_, id) => {
      const secao = document.getElementById(id);
      if (secao) observador.observe(secao);
    });
  }

  Site.nav = {
    iniciar() {
      iniciarHeader();
      iniciarMenuMovel();
      iniciarLinkAtivo();
    }
  };
})();
