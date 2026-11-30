/*
 * Apresentação "por dentro do lanche" (abre ao clicar em qualquer lanche).
 * O desenho das camadas e a animação ficam em modules/palco.js;
 * aqui ficam a janela, a lista de ingredientes, a descrição e os botões.
 * Abrir: qualquer elemento com [data-apresentar="ID"].
 */
(function () {
  const Site = (window.Site = window.Site || {});

  let el = {};
  let atual = null; // { produto, palco (instância), desmontado, selecionado }

  function preencherLista() {
    const u = Site.util;
    const ing = Site.ingredientes;
    const p = atual.palco;
    el.lista.innerHTML = p.marcadores.map((mk) =>
      `<li><button type="button" class="rx-item" data-rx-ing="${mk.ing}"><span>${String(mk.n).padStart(2, '0')}</span>${u.escapar(mk.nome)}</button></li>`
    ).join('');
    const nome = (id) => u.escapar((ing[id] || {}).nome || id);
    const links = (ids) => ids.map((id) => `<button type="button" class="rx-link" data-rx-ing="${id}">${nome(id)}</button>`).join(', ');
    const extras = [];
    if (p.extras.tambem.length) extras.push(`<p><b>Também na receita:</b> ${links(p.extras.tambem)}</p>`);
    if (p.extras.acompanha.length) extras.push(`<p><b>Acompanha:</b> ${links(p.extras.acompanha)}</p>`);
    el.extra.innerHTML = extras.join('');
    el.extra.hidden = !extras.length;
  }

  function rotuloBotao() { el.botaoMontar.textContent = atual && atual.desmontado ? 'Montar o lanche' : 'Desmontar'; }

  function desmontar() {
    if (!atual || !atual.palco) return;
    atual.desmontado = true; rotuloBotao();
    if (Site.util.reduzirMovimento()) atual.palco.tl.progress(1).pause();
    else atual.palco.tl.tweenTo('desmontado');
  }
  function montar() {
    if (!atual || !atual.palco) return;
    atual.desmontado = false; selecionar(null); rotuloBotao();
    if (Site.util.reduzirMovimento()) atual.palco.tl.seek('montado').pause();
    else atual.palco.tl.tweenTo('montado');
  }
  function repetir() {
    if (!atual || !atual.palco) return;
    selecionar(null);
    atual.desmontado = true; rotuloBotao();
    if (Site.util.reduzirMovimento()) atual.palco.tl.progress(1).pause();
    else atual.palco.tl.restart();
  }

  function selecionar(id) {
    if (!atual) return;
    if (id && atual.selecionado === id) id = null;
    atual.selecionado = id;
    const u = Site.util;
    el.raiz.querySelectorAll('[data-rx-ing]').forEach((b) => b.classList.toggle('is-ativo', b.dataset.rxIng === id));
    const naImagem = !!(id && el.palco.querySelector(`.rx-camada[data-rx-ings~="${id}"]`));
    el.palco.classList.toggle('tem-foco', naImagem);
    el.palco.querySelectorAll('.rx-camada').forEach((c) => c.classList.toggle('is-foco', !!id && c.dataset.rxIngs.split(' ').includes(id)));
    if (id) {
      const info = Site.ingredientes[id] || { nome: id, descricao: '' };
      el.detalhe.innerHTML = `<p class="rx-detalhe__nome">${u.escapar(info.nome)}</p><p>${u.escapar(info.descricao)}</p>`;
      el.detalhe.hidden = false;
      if (naImagem && !atual.desmontado) desmontar();
    } else {
      el.detalhe.hidden = true;
    }
  }

  async function abrir(id) {
    const p = Site.util.produto(id);
    if (!p || !Site.palco.modoDe(p.id)) return false;
    const u = Site.util;
    if (atual && atual.palco) atual.palco.destruir();
    const sessao = (atual = { produto: p, palco: null, desmontado: true, selecionado: null });

    el.nome.textContent = p.nome;
    el.preco.innerHTML = u.precoHtml(p.preco);
    el.descricao.textContent = p.descricao;
    el.selos.innerHTML = (p.maisVendido ? '<span class="selo">Mais vendido</span>' : '') + (p.novidade ? '<span class="selo selo--vermelho">Novidade</span>' : '');
    el.detalhe.hidden = true;
    el.lista.innerHTML = '';
    el.extra.hidden = true;
    el.adicionar.dataset.produto = p.id;

    el.raiz._origemFoco = document.activeElement;
    el.raiz.classList.add('is-aberto');
    el.raiz.removeAttribute('inert');
    el.raiz.setAttribute('aria-hidden', 'false');
    document.body.classList.add('trava-rolagem');
    el.rolagem.scrollTop = 0;
    el.palco.innerHTML = '';

    // Mede com a janela já visível (o tempo-limite cobre abas em segundo plano, onde o quadro não roda)
    await new Promise((r) => { requestAnimationFrame(r); setTimeout(r, 60); });
    const palco = await Site.palco.criar({ alvo: el.palco, caixa: el.palcoWrap, produtoId: p.id,
      alturaMax: () => (window.innerWidth < 900 ? Math.min(window.innerHeight * 0.62, 560) : el.palcoWrap.getBoundingClientRect().height - 24) });
    if (atual !== sessao) { palco && palco.destruir(); return true; } // fechou ou trocou enquanto carregava
    atual.palco = palco;
    preencherLista();
    rotuloBotao();
    if (u.reduzirMovimento()) palco.tl.progress(1).pause();
    else palco.tl.play(0);
    el.fechar.focus();
    return true;
  }

  function fechar() {
    if (!el.raiz.classList.contains('is-aberto')) return;
    el.raiz.classList.remove('is-aberto');
    el.raiz.setAttribute('inert', '');
    el.raiz.setAttribute('aria-hidden', 'true');
    if (!document.querySelector('.modal.is-aberto, .painel.is-aberto')) document.body.classList.remove('trava-rolagem');
    if (atual && atual.palco) atual.palco.destruir();
    atual = null;
    el.raiz._origemFoco?.focus?.();
  }

  function iniciar() {
    const raiz = document.querySelector('[data-raiox]');
    if (!raiz || !Site.palco || !window.gsap) return;
    el = {
      raiz,
      rolagem: raiz.querySelector('[data-rx-rolagem]'),
      palcoWrap: raiz.querySelector('[data-rx-palco-wrap]'),
      palco: raiz.querySelector('[data-rx-palco]'),
      nome: raiz.querySelector('[data-rx-nome]'),
      preco: raiz.querySelector('[data-rx-preco]'),
      descricao: raiz.querySelector('[data-rx-descricao]'),
      selos: raiz.querySelector('[data-rx-selos]'),
      lista: raiz.querySelector('[data-rx-lista]'),
      extra: raiz.querySelector('[data-rx-extra]'),
      detalhe: raiz.querySelector('[data-rx-detalhe]'),
      botaoMontar: raiz.querySelector('[data-rx-montar]'),
      repetir: raiz.querySelector('[data-rx-repetir]'),
      adicionar: raiz.querySelector('[data-rx-adicionar]'),
      fechar: raiz.querySelector('[data-rx-fechar]')
    };

    document.addEventListener('click', (e) => {
      const gatilho = e.target.closest('[data-apresentar]');
      if (!gatilho) return;
      const p = Site.util.produto(gatilho.dataset.apresentar);
      if (p && Site.palco.modoDe(p.id)) { e.preventDefault(); abrir(p.id); }
    });

    raiz.addEventListener('click', (e) => {
      const ingBotao = e.target.closest('[data-rx-ing]');
      if (ingBotao) { selecionar(ingBotao.dataset.rxIng); return; }
      if (e.target.closest('[data-rx-fechar]')) fechar();
    });
    el.botaoMontar.addEventListener('click', () => (atual && atual.desmontado ? montar() : desmontar()));
    el.repetir.addEventListener('click', repetir);
    el.adicionar.addEventListener('click', () => {
      const id = el.adicionar.dataset.produto;
      fechar();
      if (Site.pedido && Site.pedido.personalizar) Site.pedido.personalizar(id);
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && el.raiz.classList.contains('is-aberto') && !document.querySelector('.modal.is-aberto')) fechar();
    });

    // Redesenha ao redimensionar, mantendo o estado
    let espera;
    window.addEventListener('resize', () => {
      if (!atual || !atual.palco) return;
      clearTimeout(espera);
      espera = setTimeout(async () => {
        const estava = atual.desmontado, sel = atual.selecionado;
        await atual.palco.desenhar();
        preencherLista();
        if (estava) atual.palco.tl.progress(1).pause(); else atual.palco.tl.seek('montado').pause();
        if (sel) { atual.selecionado = null; selecionar(sel); }
      }, 150);
    });
  }

  Site.apresentacao = { iniciar, abrir, fechar };
})();
