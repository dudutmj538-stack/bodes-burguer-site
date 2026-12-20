/*
 * Cardápio completo: abas de categoria fixas no topo, faixas de capa
 * e cards de produto montados a partir de dados/cardapio.js.
 */
(function () {
  const Site = (window.Site = window.Site || {});

  // Lanches e porções usam cards grandes; molhos e bebidas, cards compactos
  const COMPACTAS = ['molhos', 'bebidas'];

  function selos(p) {
    const s = [];
    if (p.indisponivel) s.push('<span class="selo selo--esgotado">Esgotado hoje</span>');
    if (p.maisVendido) s.push('<span class="selo">Mais vendido</span>');
    if (p.novidade) s.push('<span class="selo selo--vermelho">Novidade</span>');
    if (p.promocao) s.push('<span class="selo selo--vermelho">Promoção</span>');
    if (p.alcool) s.push('<span class="selo selo--contorno">+18</span>');
    return s.join('');
  }

  function iniciais(nome) {
    return nome.replace(/[^\p{L}\s]/gu, '').split(/\s+/).filter(Boolean).slice(0, 2).map((p) => p[0]).join('').toUpperCase();
  }

  function foto(p, classe) {
    const u = Site.util;
    if (!p.foto) {
      // Produto ainda sem foto: mostra a logo da loja
      return `<div class="${classe} ${classe}--sem-foto" aria-hidden="true"><img src="assets/img/marca/logo-256.webp" alt="" loading="lazy" decoding="async" width="256" height="256"></div>`;
    }
    return `<div class="${classe}"><img src="${p.foto}" alt="${u.escapar(p.nome)}" loading="lazy" decoding="async" width="500" height="500"></div>`;
  }

  function cardGrande(p) {
    const u = Site.util;
    const rotuloBotao = p.adicionais ? `Personalizar e adicionar ${p.nome}` : `Adicionar ${p.nome} ao pedido`;
    // Lanches com montagem cadastrada abrem a apresentação "por dentro do lanche"
    const temMontagem = !!(Site.montagens && Site.montagens[p.id] && p.foto);
    const acaoFoto = temMontagem ? `data-apresentar="${p.id}"` : `data-adicionar="${p.id}"`;
    return `
      <article class="produto${temMontagem ? ' produto--montagem' : ''}${p.indisponivel ? ' is-esgotado' : ''}" data-revelar="subir">
        <button class="produto__foto-botao" type="button" ${acaoFoto} ${temMontagem ? `aria-label="Ver ${u.escapar(p.nome)} por dentro"` : 'tabindex="-1" aria-hidden="true"'}>
          ${foto(p, 'produto__foto')}
          ${temMontagem ? '<span class="produto__ver" aria-hidden="true">Ver por dentro</span>' : ''}
        </button>
        <div class="produto__selos">${selos(p)}</div>
        <div class="produto__corpo">
          <h3 class="produto__nome">${temMontagem ? `<button type="button" class="produto__nome-botao" data-apresentar="${p.id}">${u.escapar(p.nome)}</button>` : u.escapar(p.nome)}</h3>
          ${p.descricao ? `<p class="produto__descricao">${u.escapar(p.descricao)}</p>` : ''}
          <div class="produto__rodape">
            <p class="produto__preco preco">${p.precoOriginal ? `<s class="preco-de">${u.preco(p.precoOriginal)}</s>` : ''}${u.precoHtml(p.preco)}</p>
            <button class="botao-redondo botao-redondo--cheio produto__mais" type="button" data-adicionar="${p.id}" aria-label="${u.escapar(p.indisponivel ? p.nome + ' esgotado hoje' : rotuloBotao)}"${p.indisponivel ? ' disabled' : ''}>${u.icone('mais')}</button>
          </div>
        </div>
      </article>`;
  }

  function cardCompacto(p) {
    const u = Site.util;
    return `
      <article class="item${p.indisponivel ? ' is-esgotado' : ''}" data-revelar="subir">
        ${foto(p, 'item__foto')}
        <div class="item__corpo">
          <h3 class="item__nome">${u.escapar(p.nome)}</h3>
          ${p.descricao ? `<p class="item__descricao">${u.escapar(p.descricao)}</p>` : ''}
          <div class="item__linha">
            <span class="item__preco preco">${p.precoOriginal ? `<s class="preco-de">${u.preco(p.precoOriginal)}</s> ` : ''}${u.preco(p.preco)}</span>
            <span class="item__selos">${selos(p)}</span>
          </div>
        </div>
        <button class="botao-redondo botao-redondo--pequeno item__mais" type="button" data-adicionar="${p.id}" aria-label="${p.indisponivel ? u.escapar(p.nome) + ' esgotado hoje' : 'Adicionar ' + u.escapar(p.nome) + ' ao pedido'}"${p.indisponivel ? ' disabled' : ''}>${u.icone('mais')}</button>
      </article>`;
  }

  function montar(raiz, abas) {
    const u = Site.util;
    const cats = Site.cardapio.categorias;

    abas.innerHTML = cats.map((c) =>
      `<a class="abas__link" href="#cat-${c.id}" data-aba="${c.id}">${u.escapar(c.nome)}<span>${c.itens.length}</span></a>`
    ).join('');

    raiz.innerHTML = cats.map((c, i) => {
      const compacta = COMPACTAS.includes(c.id);
      return `
        <section class="categoria categoria--${c.id}" id="cat-${c.id}" aria-labelledby="cat-${c.id}-titulo">
          <header class="categoria__capa" data-revelar="surgir">
            <img src="${c.capa}" alt="" loading="lazy" decoding="async">
            <div class="categoria__capa-texto">
              <span class="categoria__numero">0${i + 1}</span>
              <h3 class="categoria__titulo" id="cat-${c.id}-titulo">${u.escapar(c.nome)}</h3>
              <span class="categoria__total">${c.itens.length} ${c.itens.length === 1 ? 'opção' : 'opções'}</span>
            </div>
          </header>
          <div class="${compacta ? 'grade-itens' : 'grade-produtos'}">
            ${c.itens.map(compacta ? cardCompacto : cardGrande).join('')}
          </div>
        </section>`;
    }).join('');
  }

  // Destaca a aba da categoria visível e mantém a aba ativa à vista
  function observarAbas(abas) {
    const links = [...abas.querySelectorAll('[data-aba]')];
    const obs = new IntersectionObserver((entradas) => {
      entradas.forEach((e) => {
        if (!e.isIntersecting) return;
        const id = e.target.id.replace('cat-', '');
        links.forEach((l) => {
          const ativo = l.dataset.aba === id;
          l.classList.toggle('is-ativa', ativo);
          if (ativo) l.setAttribute('aria-current', 'true'); else l.removeAttribute('aria-current');
          if (ativo) abas.scrollTo({ left: l.offsetLeft - 16, behavior: 'smooth' });
        });
      });
    }, { rootMargin: '-35% 0px -60% 0px' });
    document.querySelectorAll('.categoria').forEach((s) => obs.observe(s));
  }

  /* ----- Busca: filtra todos os itens enquanto digita ----- */
  const semAcento = (t) => String(t || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  function iniciarBusca(raiz) {
    const campo = document.querySelector('[data-busca-cardapio]');
    const info = document.querySelector('[data-busca-info]');
    if (!campo) return;
    // Texto pesquisável de cada card (nome + descrição)
    raiz.querySelectorAll('.produto, .item').forEach((card) => {
      card.dataset.busca = semAcento(card.textContent.replace(/\s+/g, ' '));
    });
    let espera;
    campo.addEventListener('input', () => {
      clearTimeout(espera);
      espera = setTimeout(() => {
        const termos = semAcento(campo.value.trim()).split(/\s+/).filter(Boolean);
        let total = 0;
        raiz.querySelectorAll('.categoria').forEach((cat) => {
          let n = 0;
          cat.querySelectorAll('.produto, .item').forEach((card) => {
            const ok = termos.every((t) => card.dataset.busca.includes(t));
            card.hidden = !ok;
            if (ok) { n++; card.classList.add('is-visivel'); } // aparece já revelado
          });
          cat.hidden = n === 0;
          // As abas acompanham a busca: número encontrado e some a categoria vazia
          const aba = document.querySelector('[data-aba="' + cat.id.replace('cat-', '') + '"]');
          if (aba) { aba.hidden = n === 0; aba.querySelector('span').textContent = n; }
          total += n;
          const trilho = cat.querySelector('[data-carrossel]');
          if (trilho) { trilho.scrollLeft = 0; trilho.dispatchEvent(new Event('scroll')); }
        });
        info.hidden = !termos.length;
        info.textContent = !termos.length ? '' : total ? `${total} ${total === 1 ? 'item encontrado' : 'itens encontrados'}` : 'Nada encontrado. Tente outro nome.';
        if (window.ScrollTrigger) window.ScrollTrigger.refresh();
      }, 120);
    });
  }

  /* ----- Celular: carrossel de arrastar com o card do centro em destaque ----- */
  function iniciarCarrosseis(raiz) {
    const movel = window.matchMedia('(max-width: 759px)');
    raiz.querySelectorAll('.grade-produtos, .grade-itens').forEach((grade) => {
      grade.setAttribute('data-carrossel', '');
      // No celular a faixa inteira aparece de uma vez; os cards não sobem um por um ao entrar de lado
      if (movel.matches) grade.setAttribute('data-revelar', 'subir');
      const cards = () => [...grade.children].filter((c) => !c.hidden);
      // Contador e barra de progresso abaixo do carrossel
      const info = document.createElement('div');
      info.className = 'carrossel__info';
      info.setAttribute('aria-hidden', 'true');
      info.innerHTML = '<span class="carrossel__pos" data-pos></span><span class="carrossel__barra"><i data-barra></i></span><span class="carrossel__dica">Arraste</span>';
      grade.after(info);
      const pos = info.querySelector('[data-pos]'), barra = info.querySelector('[data-barra]');
      const ehProduto = grade.classList.contains('grade-produtos');

      let agendado = false;
      const atualizar = () => {
        agendado = false;
        if (!movel.matches) return;
        const lista = cards();
        const max = grade.scrollWidth - grade.clientWidth;
        const p = max > 0 ? grade.scrollLeft / max : 0;
        barra.style.transform = `scaleX(${Math.max(0.06, p)})`;
        if (!ehProduto) { pos.textContent = `${lista.length} itens`; return; }
        // Só atualiza o contador "2 / 14" (sem mexer no tamanho dos cards: o arraste fica liso)
        const centro = grade.scrollLeft + grade.clientWidth / 2;
        let atual = 0, menor = Infinity;
        lista.forEach((c, i) => {
          const dist = Math.abs(c.offsetLeft + c.offsetWidth / 2 - centro);
          if (dist < menor) { menor = dist; atual = i; }
        });
        const texto = lista.length ? `${atual + 1} / ${lista.length}` : '';
        if (pos.textContent !== texto) pos.textContent = texto;
      };
      grade.addEventListener('scroll', () => { if (!agendado) { agendado = true; requestAnimationFrame(atualizar); } }, { passive: true });
      movel.addEventListener('change', atualizar);
      window.addEventListener('resize', () => requestAnimationFrame(atualizar));
      // Mouse (computador estreito): arrastar com o botão pressionado
      let arrastando = null;
      grade.addEventListener('pointerdown', (e) => { if (e.pointerType === 'mouse' && movel.matches) arrastando = { x: e.clientX, s: grade.scrollLeft, moveu: false }; });
      window.addEventListener('pointermove', (e) => { if (!arrastando) return; const dx = e.clientX - arrastando.x; if (Math.abs(dx) > 4) arrastando.moveu = true; grade.scrollLeft = arrastando.s - dx; });
      let bloquearClique = false;
      window.addEventListener('pointerup', () => {
        if (arrastando && arrastando.moveu) { bloquearClique = true; setTimeout(() => { bloquearClique = false; }, 60); }
        arrastando = null;
      });
      // Arrastou com o mouse: o clique que vem junto não abre o lanche
      grade.addEventListener('click', (e) => { if (bloquearClique) { e.preventDefault(); e.stopPropagation(); } }, true);
      atualizar();
    });
  }

  function iniciar() {
    const raiz = document.querySelector('[data-cardapio]');
    const abas = document.querySelector('[data-abas]');
    if (!raiz || !abas || !Site.cardapio) return;
    montar(raiz, abas);
    observarAbas(abas);
    iniciarCarrosseis(raiz);
    iniciarBusca(raiz);
    if (Site.revelar) Site.revelar.observar(raiz);
  }

  Site.cardapioUI = { iniciar };
})();
