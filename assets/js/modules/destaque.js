/*
 * Primeira tela e ficha do lanche em destaque.
 * A ficha é montada a partir do cardápio (dados/cardapio.js).
 * No computador, a primeira descida fixa a tela: o lanche desliza para
 * a esquerda, o título gigante sai e a ficha completa aparece ao lado.
 *
 * Quando o lanche tem imagens próprias de cada ingrediente (Site.pilhas[id].ativo),
 * a foto é trocada pelo lanche em camadas (modules/palco.js): montado na
 * primeira tela e desmontado, camada por camada, na primeira descida,
 * com os números de cada camada iguais aos da lista de ingredientes da ficha.
 */
(function () {
  const Site = (window.Site = window.Site || {});
  // Progresso atual da desmontagem e escala do lanche (compartilhado com o redesenho)
  const estadoDestaque = { desmontar: 0, escala: 1.22 };

  // Ingredientes na ordem das camadas (de cima para baixo), quando houver imagens próprias
  function ingredientesDe(p) {
    const pilha = Site.pilhas && Site.pilhas[p.id];
    if (Site.palco && Site.palco.modoDe(p.id) === 'pilha') {
      return pilha.camadas.map((id) => ({ id, nome: (Site.ingredientes[id] || {}).nome || id }));
    }
    return (p.ingredientes || []).map((nome) => ({ id: null, nome }));
  }

  function montarFicha(el, p) {
    const u = Site.util;
    const selos = [];
    if (p.maisVendido) selos.push('<span class="selo">Mais vendido</span>');
    selos.push('<span class="selo selo--contorno">Hambúrguer artesanal</span>');

    const ingredientes = ingredientesDe(p).map((i) => `<li${i.id ? ` data-ing="${i.id}"` : ''}>${u.escapar(i.nome)}</li>`).join('');

    el.innerHTML = `
      <div class="ficha__selos">${selos.join('')}</div>
      <h2 class="ficha__nome" id="ficha-titulo">${u.escapar(p.nome)}</h2>
      <p class="ficha__descricao">${u.escapar(p.descricao)}</p>
      ${ingredientes && !(Site.palco && Site.palco.modoDe(p.id) === 'pilha') ? `
      <div class="ficha__bloco">
        <h3 class="ficha__subtitulo">Ingredientes</h3>
        <ul class="ficha__ingredientes">${ingredientes}</ul>
      </div>` : ''}
      ${p.peso ? `
      <div class="ficha__bloco">
        <h3 class="ficha__subtitulo">Peso</h3>
        <p class="ficha__peso"><strong>150 g</strong><span>${u.escapar(p.peso)}</span></p>
      </div>` : ''}
      <div class="ficha__rodape">
        <p class="ficha__preco preco">${u.precoHtml(p.preco)}</p>
        <div class="ficha__acoes">
          <button class="botao" type="button" data-adicionar="${p.id}">Adicionar ao pedido ${u.icone('mais')}</button>
          ${Site.palco && Site.palco.modoDe(p.id) ? `<button class="botao botao--contorno" type="button" data-apresentar="${p.id}">Ver por dentro</button>` : ''}
        </div>
      </div>
      ${p.adicionais ? `<p class="ficha__nota">Personalize com até ${Site.cardapio.maxAdicionais} adicionais antes de confirmar.</p>` : ''}
    `;
  }

  /* ---------- Lanche em camadas no lugar da foto ---------- */
  async function montarCamadas(secao, p) {
    if (!Site.palco || Site.palco.modoDe(p.id) !== 'pilha') return null;
    const foto = secao.querySelector('[data-destaque-foto]');
    const caixa = secao.querySelector('[data-destaque-camadas]');
    const alvo = secao.querySelector('[data-destaque-palco]');
    foto.classList.add('com-camadas');

    // O palco ocupa a largura da foto e a altura livre da tela (para caber desmontado)
    const medidaCaixa = () => {
      const r = foto.getBoundingClientRect();
      const movel = window.innerWidth < 960;
      // Celular: a área do lanche é a própria foto (posicionada pela cena, em tela cheia)
      const altura = movel ? Math.max(300, r.height) : Math.min(window.innerHeight - 170, 740);
      caixa.style.width = Math.max(r.width, 260) + 'px';
      caixa.style.height = altura + 'px';
      caixa.style.marginLeft = -Math.max(r.width, 260) / 2 + 'px';
      caixa.style.marginTop = -altura / 2 + 'px';
    };
    medidaCaixa();
    const palco = await Site.palco.criar({ alvo, caixa, produtoId: p.id, rotulos: false, ladoSetas: 'esq', alturaMax: () => caixa.getBoundingClientRect().height - 40 });
    alvo.style.setProperty('--rotulo', '190px');
    if (!palco) { foto.classList.remove('com-camadas'); return null; }
    palco.tl.pause().seek('montado');
    palco.medidaCaixa = medidaCaixa;

    // Passar o mouse num ingrediente da lista destaca a camada
    const lista = secao.querySelector('.ficha__ingredientes');
    if (lista) {
      lista.addEventListener('pointerover', (e) => {
        const li = e.target.closest('li[data-ing]');
        if (!li) return;
        lista.querySelectorAll('li').forEach((x) => x.classList.toggle('is-ativo', x === li));
        alvo.classList.add('tem-foco');
        alvo.querySelectorAll('.rx-camada').forEach((c) => c.classList.toggle('is-foco', c.dataset.rxIngs === li.dataset.ing));
      });
      lista.addEventListener('pointerleave', () => {
        lista.querySelectorAll('li').forEach((x) => x.classList.remove('is-ativo'));
        alvo.classList.remove('tem-foco');
        alvo.querySelectorAll('.rx-camada').forEach((c) => c.classList.remove('is-foco'));
      });
    }
    return palco;
  }

  // Avança a desmontagem do palco de 0 (montado) a 1 (desmontado)
  function desmontagem(palco, p) {
    const t0 = palco.tl.labels.montado, t1 = palco.tl.labels.desmontado;
    palco.tl.pause().seek(t0 + (t1 - t0) * Math.max(0, Math.min(1, p)));
  }

  function animar(secao, palco) {
    const gsap = window.gsap, ST = window.ScrollTrigger;
    if (!gsap || !ST) return;
    gsap.registerPlugin(ST);
    ST.config({ ignoreMobileResize: true }); // a barra do navegador do celular não recalcula as animações

    const foto = secao.querySelector('[data-destaque-foto]');
    const titulo = secao.querySelector('[data-destaque-titulo]');
    const rotulo = secao.querySelector('[data-destaque-rotulo]');
    const chamada = secao.querySelector('[data-destaque-chamada]');
    const ficha = secao.querySelector('[data-destaque-ficha]');
    const fichaFilhos = ficha.children;
    const alvoPalco = secao.querySelector('[data-destaque-palco]');
    const estado = estadoDestaque;
    const aplicar = () => {
      if (!palco) return;
      desmontagem(palco, estado.desmontar);
      alvoPalco.style.scale = String(estado.escala);
      alvoPalco.style.translate = estado.y ? `0 ${estado.y}px` : '';
    };

    const mm = gsap.matchMedia();
    mm.add('(min-width: 960px) and (prefers-reduced-motion: no-preference)', () => {
      document.documentElement.classList.add('pin-ok');

      // Distância para centralizar a foto na primeira tela
      // (medido pelo layout, sem a transformação já aplicada pela animação)
      const palcoPai = foto.offsetParent;
      const deslocamento = () => {
        const centroFoto = foto.offsetLeft + foto.offsetWidth / 2;
        const centroTela = window.innerWidth / 2 - palcoPai.getBoundingClientRect().left;
        return centroTela - centroFoto;
      };

      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: secao,
          start: 'top top',
          end: palco ? '+=130%' : '+=85%',
          pin: true,
          scrub: 0.6,
          invalidateOnRefresh: true,
          anticipatePin: 1,
          refreshPriority: 10 // é a primeira seção da página: calcula antes das outras
        },
        onUpdate: aplicar
      });

      // Primeira tela: o lanche fica em cima e o nome gigante embaixo, sem um cobrir o outro.
      // Área livre = do cabeçalho até o topo do título (medido pelo layout, sem transformações).
      const areaLivre = () => {
        const topoTitulo = titulo.offsetTop;
        // O espaço livre começa abaixo do rótulo "O mais pedido da casa" (que fica sob o cabeçalho)
        const cabecalho = Math.max(parseFloat(getComputedStyle(palcoPai).paddingTop) || 0, rotulo ? rotulo.offsetTop + rotulo.offsetHeight + 12 : 0);
        return { topo: cabecalho, base: topoTitulo, altura: Math.max(120, topoTitulo - cabecalho - 48) };
      };
      const subida = () => {
        const a = areaLivre();
        const centroFoto = foto.offsetTop + foto.offsetHeight / 2;
        return (a.topo + a.base) / 2 - centroFoto;
      };
      // O lanche montado e ampliado precisa caber na área livre
      const escalaInicial = () => (palco && palco.alturaMontado ? Math.max(0.7, Math.min(1.22, areaLivre().altura / palco.alturaMontado)) : 1.22);

      // fromTo com destino explícito: o recálculo ao redimensionar não "congela" a posição inicial
      tl.fromTo(foto, { x: deslocamento, y: subida, scale: 1.04, rotation: palco ? 0 : -2 }, { x: 0, y: 0, scale: 1, rotation: 0, duration: 1, ease: 'power2.inOut', immediateRender: true }, 0)
        .to(titulo, { yPercent: -20, autoAlpha: 0, scale: 0.94, duration: 0.55, ease: 'power1.in' }, 0)
        .to([rotulo, chamada], { autoAlpha: 0, y: -20, duration: 0.3 }, 0)
        .fromTo(fichaFilhos, { autoAlpha: 0, x: 60 }, { autoAlpha: 1, x: 0, duration: 0.5, stagger: 0.06, ease: 'power2.out', immediateRender: true }, 0.35);

      if (palco) {
        // Montado e maior na primeira tela; desmonta enquanto desliza para o lado da ficha
        tl.fromTo(estado, { escala: escalaInicial }, { escala: 1, duration: 1, ease: 'power2.inOut', immediateRender: true }, 0)
          .fromTo(estado, { desmontar: 0 }, { desmontar: 1, duration: 1.1, ease: 'none', immediateRender: true }, 0.35);
        aplicar();
      }

      // Animação montada e posição inicial aplicada (immediateRender): já pode revelar a cena.
      document.documentElement.classList.add('hero-pronto');
      return () => document.documentElement.classList.remove('pin-ok');
    });

    // Celular: igual ao computador. A cena fica fixa na tela; o nome e o botão saem,
    // o lanche cresce até ocupar a tela e desmonta, camada por camada, com os nomes.
    const cena = secao.querySelector('[data-destaque-cena]');
    // Lanche montado centralizado no espaço entre o topo da foto e o topo do título
    const inicioMovel = () => {
      const topo = foto.offsetTop, base = titulo.offsetTop - 12;
      const livre = Math.max(140, base - topo);
      // Lanche montado grande: ocupa o espaço livre, sem passar de 92% da largura da tela
      const largura = alvoPalco.offsetWidth || 1;
      const porLargura = (window.innerWidth * 0.92) / largura;
      const escala = palco && palco.alturaMontado ? Math.max(0.6, Math.min(1.7, porLargura, (livre - 12) / palco.alturaMontado)) : 1;
      const centroFoto = topo + foto.offsetHeight / 2;
      return { y: (topo + base) / 2 - centroFoto, escala };
    };
    mm.add('(max-width: 959px) and (prefers-reduced-motion: no-preference)', () => {
      // Vindo da tela grande: limpa o que a animação do computador deixou nos elementos
      gsap.set([titulo, rotulo, chamada, foto, ...fichaFilhos], { clearProps: 'transform,translate,opacity,visibility' });
      if (!palco || !cena) return;
      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: cena, start: 'top top', end: '+=160%',
          pin: cena, scrub: 0.5, invalidateOnRefresh: true, anticipatePin: 1, refreshPriority: 10
        },
        onUpdate: aplicar
      });
      tl.to([titulo, chamada, rotulo], { autoAlpha: 0, y: -24, duration: 0.22, stagger: 0.03 }, 0)
        .fromTo(estado, { y: () => inicioMovel().y, escala: () => inicioMovel().escala }, { y: 0, escala: 1, duration: 0.4, ease: 'power2.inOut', immediateRender: true }, 0.05)
        .fromTo(estado, { desmontar: 0 }, { desmontar: 1, duration: 0.7, immediateRender: true }, 0.25)
        .to({}, { duration: 0.15 }); // um respiro com o lanche aberto antes de seguir a página
      aplicar();
      return () => { estado.y = 0; aplicar(); };
    });

    // Redução de movimento: sem animação (computador mostra aberto; celular, montado)
    mm.add('(prefers-reduced-motion: reduce)', () => {
      if (!palco) return;
      const movel = window.innerWidth < 960;
      const ini = movel ? inicioMovel() : { y: 0, escala: 1 };
      estado.escala = ini.escala; estado.y = ini.y; estado.desmontar = movel ? 0 : 1; aplicar();
    });
  }

  async function iniciar() {
    const secao = document.querySelector('[data-destaque]');
    if (!secao || !Site.cardapio) return;
    const p = Site.util.produto(Site.cardapio.destaqueId);
    if (!p) return;
    montarFicha(secao.querySelector('[data-destaque-ficha]'), p);
    let palco = null;
    try { palco = await montarCamadas(secao, p); } catch (e) { console.error('Camadas do destaque', e); }
    // Sem lanche em camadas: usa a foto estática (revela a moldura, que ficava oculta para não "piscar")
    const fotoEl = secao.querySelector('[data-destaque-foto]');
    if (fotoEl) { if (palco) fotoEl.classList.remove('foto-estatica'); else { fotoEl.classList.remove('com-camadas'); fotoEl.classList.add('foto-estatica'); } }
    animar(secao, palco);
    if (window.ScrollTrigger) { window.ScrollTrigger.sort(); window.ScrollTrigger.refresh(); }

    // Redesenha as camadas ao redimensionar, mantendo o ponto da desmontagem
    if (palco) {
      let espera;
      let ultimaLargura = window.innerWidth, ultimaAltura = window.innerHeight;
      window.addEventListener('resize', () => {
        // No celular a barra do navegador aparece/some ao rolar e muda a altura: isso não redesenha
        const soBarra = window.innerWidth === ultimaLargura && Math.abs(window.innerHeight - ultimaAltura) < 160;
        if (soBarra) return;
        ultimaLargura = window.innerWidth; ultimaAltura = window.innerHeight;
        clearTimeout(espera);
        espera = setTimeout(async () => {
          palco.medidaCaixa();
          await palco.desenhar();
          desmontagem(palco, estadoDestaque.desmontar);
          if (window.ScrollTrigger) window.ScrollTrigger.refresh();
        }, 200);
      });
    }
  }

  Site.destaque = { iniciar };
})();
