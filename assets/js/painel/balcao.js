/*
 * Aba Balcão: pedido feito na loja (manual) e edição de pedidos já feitos.
 *   - toca nos produtos para escolher (o card mostra quantos foram escolhidos);
 *   - cada item: quantidade, adicionais (mais um ingrediente) e observação;
 *   - cliente opcional, balcão/retirada/entrega, embalagem;
 *   - pagamento agora (1 ou 2 formas, troco) ou depois (registrado ao concluir em Pedidos);
 *   - "Editar itens" em Pedidos abre o pedido aqui; salvar atualiza o mesmo pedido.
 */
(function () {
  const P = window.Painel;
  const Site = window.Site;
  const u = Site.util;

  const estado = novoEstado();
  function novoEstado() {
    return { itens: [], cat: 'todas', busca: '', tipo: 'balcao', quando: 'agora', destino: 'preparo', editando: null };
  }
  let seq = 0;
  let pg = null; // bloco de pagamento (base.js)

  const el = (s) => P.el(s, P.el('[data-pn-tela="balcao"]'));

  /* ---------- Produtos ---------- */
  function renderCategorias() {
    const cats = [{ id: 'todas', nome: 'Todos' }, ...P.categorias()];
    el('[data-bl-cats]').innerHTML = cats.map((c) => `<button type="button" data-bl-cat="${c.id}" class="${c.id === estado.cat ? 'is-ativo' : ''}">${u.escapar(c.nome)}</button>`).join('');
  }
  function qtdNoPedido(id) { return estado.itens.filter((it) => it.id === id).reduce((s, it) => s + it.qtd, 0); }
  function renderProdutos() {
    const termo = P.semAcento(estado.busca);
    const lista = P.produtos().filter((p) => !p.removido)
      .filter((p) => estado.cat === 'todas' || p.categoria === estado.cat)
      .filter((p) => !termo || P.semAcento(p.nome + ' ' + p.descricao).includes(termo));
    el('[data-bl-grade]').innerHTML = lista.length ? lista.map((p) => {
      const n = qtdNoPedido(p.id);
      return `
      <button type="button" class="pn-bl-prod${p.disponivel ? '' : ' is-esgotado'}${n ? ' is-escolhido' : ''}" data-bl-add="${p.id}" ${p.disponivel ? '' : 'disabled'}>
        ${n ? `<span class="pn-bl-prod__qtd" aria-label="${n} no pedido">${n}</span>` : ''}
        ${p.foto ? `<img src="${u.escapar(p.foto)}" alt="" loading="lazy">` : '<span class="pn-bl-prod__sem">Sem foto</span>'}
        <span class="pn-bl-prod__nome">${u.escapar(p.nome)}</span>
        <span class="pn-bl-prod__preco">${p.promo ? `<s>${u.preco(p.preco)}</s> ` : ''}${u.preco(p.precoVenda)}${p.disponivel ? '' : ' · esgotado'}</span>
      </button>`;
    }).join('') : '<p class="pn-vazio">Nenhum produto encontrado.</p>';
  }

  /* ---------- Itens ---------- */
  const unitario = (it) => {
    const p = P.produto(it.id);
    const base = p ? p.precoVenda : (it.unitarioBase || 0);
    return base + Object.entries(it.adicionais).reduce((s, [id, n]) => { const a = u.adicional(id); return s + (a ? a.preco * n : 0); }, 0);
  };
  function adicionar(id) {
    const p = P.produto(id);
    if (!p || !p.disponivel) return;
    const igual = estado.itens.find((it) => it.id === p.id && !Object.values(it.adicionais).some((n) => n > 0) && !it.obs);
    if (igual) igual.qtd++;
    else estado.itens.push({ chave: ++seq, id: p.id, nome: p.nome, qtd: 1, adicionais: {}, obs: '', aberto: false });
    renderItens();
    renderProdutos();
  }
  function renderItens() {
    const lista = el('[data-bl-itens]');
    const qtd = estado.itens.reduce((s, it) => s + it.qtd, 0);
    el('[data-bl-conta]').textContent = qtd;
    if (!estado.itens.length) { lista.innerHTML = '<li class="pn-vazio">Toque nos produtos ao lado para escolher.</li>'; renderTotais(); return; }
    lista.innerHTML = estado.itens.map((it) => {
      const p = P.produto(it.id) || { nome: it.nome || 'Produto', adicionais: true };
      const ads = Object.entries(it.adicionais).filter(([, n]) => n > 0).map(([id, n]) => { const a = u.adicional(id); return a ? `${n > 1 ? n + 'x ' : ''}${a.nome}` : ''; }).filter(Boolean);
      return `
        <li class="pn-bl-item" data-bl-item="${it.chave}">
          <div class="pn-bl-item__linha">
            <span class="pn-bl-qtd">
              <button type="button" data-bl-menos aria-label="Menos">−</button><b>${it.qtd}</b><button type="button" data-bl-mais aria-label="Mais">+</button>
            </span>
            <span class="pn-bl-item__nome">${u.escapar(p.nome)}${ads.length ? `<small>+ ${u.escapar(ads.join(', '))}</small>` : ''}${it.obs ? `<small>Obs.: ${u.escapar(it.obs)}</small>` : ''}</span>
            <strong>${u.preco(unitario(it) * it.qtd)}</strong>
            <button type="button" class="pn-bl-tirar" data-bl-tirar aria-label="Tirar ${u.escapar(p.nome)} do pedido">×</button>
          </div>
          <div class="pn-bl-item__extra">
            <button type="button" class="pn-link" data-bl-abrir>${it.aberto ? 'Fechar adicionais' : '+ Ingrediente / adicional'}</button>
            <input class="pn-input pn-input--peq" placeholder="Obs. (ex.: sem cebola)" value="${u.escapar(it.obs)}" data-bl-item-obs>
          </div>
          ${it.aberto ? `<div class="pn-bl-ads">${Site.cardapio.adicionais.map((a) => `
            <span class="pn-bl-ad${it.adicionais[a.id] ? ' is-ativo' : ''}">
              ${u.escapar(a.nome)} <small>+${u.preco(a.preco)}</small>
              <span class="pn-bl-qtd pn-bl-qtd--peq"><button type="button" data-bl-ad-menos="${a.id}">−</button><b>${it.adicionais[a.id] || 0}</b><button type="button" data-bl-ad-mais="${a.id}">+</button></span>
            </span>`).join('')}</div>` : ''}
        </li>`;
    }).join('');
    renderTotais();
  }

  /* ---------- Totais ---------- */
  function contas() {
    const subtotal = estado.itens.reduce((s, it) => s + unitario(it) * it.qtd, 0);
    const bairro = el('[data-bl-bairro]').value;
    const taxa = estado.tipo === 'entrega' && bairro ? (Site.config.bairros.find(([n]) => n === bairro) || [0, 0])[1] : 0;
    const emb = el('[data-bl-embalagem]').checked ? Site.cardapio.embalagem.preco : 0;
    return { subtotal, taxa, emb, total: Math.round((subtotal + taxa + emb) * 100) / 100 };
  }
  function renderTotais() {
    const c = contas();
    el('[data-bl-totais]').innerHTML = `
      <div><dt>Itens</dt><dd>${u.preco(c.subtotal)}</dd></div>
      ${estado.tipo === 'entrega' ? `<div><dt>Entrega</dt><dd>${c.taxa ? u.preco(c.taxa) : 'escolha o bairro'}</dd></div>` : ''}
      ${c.emb ? `<div><dt>Embalagem</dt><dd>${u.preco(c.emb)}</dd></div>` : ''}
      <div class="pn-bl-totais__total"><dt>Total</dt><dd>${u.preco(c.total)}</dd></div>`;
    el('[data-bl-total]').textContent = u.preco(c.total);
    const qtd = estado.itens.reduce((s, it) => s + it.qtd, 0);
    el('[data-bl-ir]').hidden = !qtd;
    el('[data-bl-flutua-qtd]').textContent = `${qtd} ${qtd === 1 ? 'item' : 'itens'}`;
    el('[data-bl-flutua-total]').textContent = u.preco(c.total);
    if (pg) pg.atualizar();
  }

  function marcarSegmento(seletor, valor) {
    el(seletor).querySelectorAll('[data-valor]').forEach((b) => b.classList.toggle('is-ativo', b.dataset.valor === valor));
  }
  function definirQuando(v) {
    estado.quando = v;
    marcarSegmento('[data-bl-quando]', v);
    el('[data-bl-pg]').hidden = v !== 'agora';
    el('[data-bl-pg-depois]').hidden = v === 'agora';
  }
  function erro(t) { const p = el('[data-bl-erro]'); p.textContent = t; p.hidden = !t; }

  /* ---------- Registrar / salvar ---------- */
  function montarPedido(c) {
    return {
      tipo: estado.tipo,
      cliente: el('[data-bl-nome]').value.trim(), telefone: el('[data-bl-tel]').value.trim(),
      bairro: estado.tipo === 'entrega' ? el('[data-bl-bairro]').value : '',
      endereco: estado.tipo === 'entrega' ? el('[data-bl-endereco]').value.trim() : '',
      itens: estado.itens.map((it) => { const p = P.produto(it.id); return { id: it.id, qtd: it.qtd, nome: p ? p.nome : it.nome || 'Produto', adicionais: it.adicionais, obs: it.obs, unitario: unitario(it), valor: unitario(it) * it.qtd }; }),
      subtotal: c.subtotal, taxa: c.taxa, embalagem: c.emb > 0, embalagemValor: c.emb, total: c.total,
      obs: el('[data-bl-obs]').value.trim()
    };
  }

  async function registrar() {
    const c = contas();
    if (!estado.itens.length) return erro('Escolha pelo menos um produto.');
    if (estado.tipo === 'entrega' && (!el('[data-bl-bairro]').value || !el('[data-bl-endereco]').value.trim())) return erro('Para entrega, escolha o bairro e digite o endereço.');
    if (estado.quando === 'agora') { const e = pg.validar(); if (e) return erro(e); }
    erro('');
    const base = montarPedido(c);
    const pagamento = estado.quando === 'agora' ? pg.dados() : { pago: false, pagamentos: [], pagamento: '', recebido: 0, troco: 0 };
    const botao = el('[data-bl-registrar]');
    botao.disabled = true;
    try {
      if (estado.editando) {
        // Pedido já feito: atualiza itens e valores (o pagamento só muda se foi marcado "paga agora")
        const campos = { ...base, ...(estado.quando === 'agora' ? pagamento : {}) };
        await P.api('atualizar', { id: estado.editando.id, campos });
        P.avisar(`Pedido ${estado.editando.numero} atualizado`);
        if (el('[data-bl-imprimir]').checked) P.imprimir({ ...estado.editando, ...campos });
        limpar();
        P.recarregarPedidos();
        P.trocarAba('pedidos');
      } else {
        const pedido = { numero: '#B' + String(Date.now()).slice(-4), data: Date.now(), origem: 'balcao', status: estado.destino, ...base, ...pagamento };
        const r = await P.api('pedido-manual', { pedido });
        P.avisar(`Pedido ${pedido.numero} registrado`);
        if (el('[data-bl-imprimir]').checked) P.imprimir({ ...pedido, id: r.id, recebidoEm: Date.now() });
        limpar();
        P.recarregarPedidos();
      }
    } catch (err) { erro('Não foi possível salvar: ' + err.message); }
    botao.disabled = false;
  }

  function limpar() {
    Object.assign(estado, novoEstado(), { cat: estado.cat });
    ['[data-bl-nome]', '[data-bl-tel]', '[data-bl-endereco]', '[data-bl-obs]'].forEach((s) => { el(s).value = ''; });
    el('[data-bl-bairro]').value = '';
    el('[data-bl-embalagem]').checked = false;
    el('[data-bl-entrega]').hidden = true;
    marcarSegmento('[data-bl-tipo]', 'balcao');
    marcarSegmento('[data-bl-destino]', 'preparo');
    el('[data-bl-destino]').hidden = false;
    definirQuando('agora');
    if (pg) pg.limpar();
    el('[data-bl-editando]').hidden = true;
    el('[data-bl-registrar-texto]').textContent = 'Registrar pedido';
    erro('');
    renderItens();
    renderProdutos();
  }

  // Aberto pelo botão "Editar itens" de um pedido (aba Pedidos)
  P.editarNoBalcao = function (p) {
    P.trocarAba('balcao');
    limpar();
    estado.editando = p;
    estado.tipo = ['balcao', 'retirada', 'entrega'].includes(p.tipo) ? p.tipo : 'entrega';
    estado.itens = (p.itens || []).map((it) => ({
      chave: ++seq, id: it.id, nome: it.nome, qtd: it.qtd || 1, adicionais: { ...(it.adicionais || {}) }, obs: it.obs || '', aberto: false,
      // Preço do lanche sem os adicionais (usado só se o produto não existir mais no cardápio)
      unitarioBase: Math.max(0, (Number(it.unitario) || 0) - Object.entries(it.adicionais || {}).reduce((s, [id, n]) => { const a = u.adicional(id); return s + (a ? a.preco * n : 0); }, 0))
    }));
    el('[data-bl-nome]').value = p.cliente || '';
    el('[data-bl-tel]').value = p.telefone || '';
    marcarSegmento('[data-bl-tipo]', estado.tipo);
    el('[data-bl-entrega]').hidden = estado.tipo !== 'entrega';
    el('[data-bl-bairro]').value = p.bairro || '';
    el('[data-bl-endereco]').value = p.endereco || '';
    el('[data-bl-embalagem]').checked = !!p.embalagem;
    el('[data-bl-obs]').value = p.obs || '';
    el('[data-bl-destino]').hidden = true; // a etapa do pedido continua a mesma
    definirQuando(p.pago ? 'agora' : 'depois');
    if (p.pago && pg) pg.sugerir(p.pagamento || '');
    el('[data-bl-editando-num]').textContent = p.numero || '';
    el('[data-bl-editando]').hidden = false;
    el('[data-bl-registrar-texto]').textContent = 'Salvar alterações';
    renderItens();
    renderProdutos();
  };

  /* ---------- Eventos ---------- */
  function iniciar() {
    const tela = P.el('[data-pn-tela="balcao"]');
    el('[data-bl-bairro]').innerHTML = '<option value="">Bairro</option>' + Site.config.bairros.slice().sort((a, b) => a[0].localeCompare(b[0], 'pt-BR'))
      .map(([n, t]) => `<option value="${u.escapar(n)}">${u.escapar(P.tituloBairro(n))} · ${u.preco(t)}</option>`).join('');
    el('[data-bl-preco-emb]').textContent = '+ ' + u.preco(Site.cardapio.embalagem.preco);
    pg = P.criarPagamento(el('[data-bl-pg]'), () => contas().total);

    tela.addEventListener('click', (e) => {
      const t = e.target;
      if (t.closest('[data-bl-pg]')) return; // o bloco de pagamento cuida dos próprios cliques
      const cat = t.closest('[data-bl-cat]');
      if (cat) { estado.cat = cat.dataset.blCat; renderCategorias(); renderProdutos(); return; }
      const add = t.closest('[data-bl-add]');
      if (add) { adicionar(add.dataset.blAdd); return; }
      const li = t.closest('[data-bl-item]');
      const it = li && estado.itens.find((x) => x.chave === Number(li.dataset.blItem));
      if (it) {
        if (t.closest('[data-bl-mais]')) { it.qtd++; renderItens(); renderProdutos(); return; }
        if (t.closest('[data-bl-menos]')) { it.qtd--; if (it.qtd <= 0) estado.itens = estado.itens.filter((x) => x !== it); renderItens(); renderProdutos(); return; }
        if (t.closest('[data-bl-tirar]')) { estado.itens = estado.itens.filter((x) => x !== it); renderItens(); renderProdutos(); return; }
        if (t.closest('[data-bl-abrir]')) { it.aberto = !it.aberto; renderItens(); return; }
        const am = t.closest('[data-bl-ad-mais]'), an = t.closest('[data-bl-ad-menos]');
        if (am) { it.adicionais[am.dataset.blAdMais] = (it.adicionais[am.dataset.blAdMais] || 0) + 1; renderItens(); return; }
        if (an) { it.adicionais[an.dataset.blAdMenos] = Math.max(0, (it.adicionais[an.dataset.blAdMenos] || 0) - 1); renderItens(); return; }
      }
      const seg = t.closest('[data-valor]');
      if (seg) {
        const grupo = seg.parentElement;
        if (grupo.matches('[data-bl-tipo]')) { estado.tipo = seg.dataset.valor; el('[data-bl-entrega]').hidden = estado.tipo !== 'entrega'; marcarSegmento('[data-bl-tipo]', estado.tipo); }
        else if (grupo.matches('[data-bl-destino]')) { estado.destino = seg.dataset.valor; marcarSegmento('[data-bl-destino]', estado.destino); }
        else if (grupo.matches('[data-bl-quando]')) definirQuando(seg.dataset.valor);
        renderTotais();
        return;
      }
      if (t.closest('[data-bl-ir]')) { el('[data-bl-comanda]').scrollIntoView({ behavior: 'smooth', block: 'start' }); return; }
      if (t.closest('[data-bl-registrar]')) { registrar(); return; }
      if (t.closest('[data-bl-limpar]')) { if (!estado.itens.length || confirm('Cancelar este pedido? Os itens escolhidos serão apagados.')) limpar(); return; }
      if (t.closest('[data-bl-sair-edicao]')) { limpar(); P.trocarAba('pedidos'); }
    });
    tela.addEventListener('input', (e) => {
      const t = e.target;
      if (t.closest('[data-bl-pg]')) return;
      if (t.matches('[data-bl-busca]')) { estado.busca = t.value.trim(); renderProdutos(); return; }
      if (t.matches('[data-bl-item-obs]')) { const it = estado.itens.find((x) => x.chave === Number(t.closest('[data-bl-item]').dataset.blItem)); if (it) it.obs = t.value; }
    });
    tela.addEventListener('change', (e) => { if (!e.target.closest('[data-bl-pg]')) renderTotais(); });
    limpar();
  }

  let iniciado = false;
  function garantir() { if (!iniciado) { iniciar(); iniciado = true; } }
  const editarOriginal = P.editarNoBalcao;
  P.editarNoBalcao = (p) => { garantir(); editarOriginal(p); };
  P.abas.balcao = {
    abrir() {
      garantir();
      renderCategorias();
      renderProdutos();
      renderItens();
    }
  };
})();
