/*
 * Aba Cardápio: tudo o que aparece no site.
 *   - disponibilidade rápida: Disponível / Esgotado hoje (volta sozinho amanhã) / Pausado;
 *   - editar nome, descrição, preço, preço promocional, categoria, foto, selos;
 *   - criar produto novo e excluir (os do cardápio original podem ser restaurados);
 *   - faixa de promoção no topo do site.
 * As mudanças ficam em P.loja.produtos[id] e são gravadas pelo servidor (P.salvarLoja).
 */
(function () {
  const P = window.Painel;
  const Site = window.Site;
  const u = Site.util;
  const el = (s) => P.el(s, P.el('[data-pn-tela="cardapio"]'));
  const modal = P.el('[data-cd-modal]');
  const m = (s) => P.el(s, modal);

  let cat = 'todas';
  let busca = '';
  let editando = null;   // id do produto aberto no formulário (null = novo)
  let fotoNova = null;   // { base64, previa } escolhida e ainda não enviada
  let disp = '';

  // Produto original do cardápio do site (para saber o que mudou)
  const original = (id) => { for (const c of Site.cardapio.categorias) { const p = c.itens.find((i) => i.id === id); if (p) return { ...p, categoria: c.id }; } return null; };
  const mudancas = (id) => (P.loja.produtos[id] = P.loja.produtos[id] || {});

  /* ---------- Lista ---------- */
  function render() {
    const cats = [{ id: 'todas', nome: 'Todas' }, ...P.categorias(), { id: 'excluidos', nome: 'Excluídos' }];
    el('[data-cd-cats]').innerHTML = cats.map((c) => `<button type="button" data-cd-cat="${c.id}" class="${c.id === cat ? 'is-ativo' : ''}">${u.escapar(c.nome)}</button>`).join('');
    const termo = P.semAcento(busca);
    const todos = P.produtos().filter((p) => !termo || P.semAcento(p.nome + ' ' + p.descricao).includes(termo));
    const grupos = cat === 'excluidos' ? [{ id: 'excluidos', nome: 'Excluídos' }] : P.categorias().filter((c) => cat === 'todas' || c.id === cat);
    el('[data-cd-lista]').innerHTML = grupos.map((g) => {
      const itens = g.id === 'excluidos' ? todos.filter((p) => p.removido) : todos.filter((p) => !p.removido && p.categoria === g.id);
      if (!itens.length) return g.id === 'excluidos' ? '<p class="pn-vazio">Nenhum produto excluído.</p>' : '';
      return `<section class="pn-cd-grupo"><h3>${u.escapar(g.nome)} <small>${itens.length}</small></h3>${itens.map(linha).join('')}</section>`;
    }).join('') || '<p class="pn-vazio">Nenhum produto encontrado.</p>';
  }

  function linha(p) {
    const estadoTxt = p.removido ? 'Excluído' : p.pausa === 'hoje' ? 'Esgotado hoje' : p.pausa === 'sempre' ? 'Pausado' : 'Disponível';
    return `
      <article class="pn-cd-item${p.disponivel ? '' : ' is-off'}" data-cd-id="${p.id}">
        <div class="pn-cd-item__foto">${p.foto ? `<img src="${u.escapar(p.foto)}" alt="" loading="lazy">` : '<span>Sem foto</span>'}</div>
        <div class="pn-cd-item__info">
          <strong>${u.escapar(p.nome)}</strong>
          <span>${p.promo ? `<s>${u.preco(p.preco)}</s> <b class="pn-cd-promo">${u.preco(p.promo)}</b>` : u.preco(p.preco)}
            ${p.novo ? '<em class="pn-tag pn-tag--site">Novo</em>' : ''}${p.maisVendido ? '<em class="pn-tag pn-tag--entrega">Mais vendido</em>' : ''}</span>
        </div>
        ${p.removido
          ? '<div class="pn-cd-item__acoes"><button class="pn-mini" type="button" data-cd-restaurar>Restaurar</button></div>'
          : `<div class="pn-segmento pn-segmento--mini" role="group" aria-label="Disponibilidade de ${u.escapar(p.nome)}">
              <button type="button" data-cd-disp-rapida="" class="${p.pausa === '' ? 'is-ativo' : ''}">Disponível</button>
              <button type="button" data-cd-disp-rapida="hoje" class="${p.pausa === 'hoje' ? 'is-ativo is-alerta' : ''}">Esgotado hoje</button>
              <button type="button" data-cd-disp-rapida="sempre" class="${p.pausa === 'sempre' ? 'is-ativo is-alerta' : ''}">Pausado</button>
            </div>
            <div class="pn-cd-item__acoes"><button class="pn-mini" type="button" data-cd-editar>Editar</button></div>`}
        <span class="sr-only">${estadoTxt}</span>
      </article>`;
  }

  async function salvar(msg) {
    try { await P.salvarLoja(); P.avisar(msg || 'Cardápio salvo: já está no site'); render(); return true; }
    catch (e) { P.avisar('Não foi possível salvar: ' + e.message); return false; }
  }

  // Esgotado hoje guarda a data de hoje: amanhã volta sozinho
  const valorPausa = (v) => (v === 'hoje' ? P.hojeISO() : v === 'sempre' ? 'sempre' : '');

  /* ---------- Formulário ---------- */
  function abrirForm(id) {
    editando = id;
    fotoNova = null;
    const p = id ? P.produto(id) : null;
    const f = m('[data-cd-form]');
    f.reset();
    m('[data-cd-titulo]').textContent = p ? 'Editar produto' : 'Novo produto';
    m('[data-cd-categorias]').innerHTML = P.categorias().map((c) => `<option value="${c.id}">${u.escapar(c.nome)}</option>`).join('');
    f.nome.value = p ? p.nome : '';
    f.descricao.value = p ? p.descricao : '';
    f.preco.value = p ? p.preco.toFixed(2).replace('.', ',') : '';
    f.promo.value = p && p.promo ? p.promo.toFixed(2).replace('.', ',') : '';
    f.categoria.value = p ? p.categoria : (cat !== 'todas' && cat !== 'excluidos' ? cat : 'lanches');
    f.maisVendido.checked = p ? p.maisVendido : false;
    f.adicionais.checked = p ? p.adicionais : f.categoria.value === 'lanches';
    disp = p ? p.pausa : '';
    marcarDisp();
    mostrarFoto(p && p.foto);
    m('[data-cd-excluir]').hidden = !p;
    erro('');
    modal.hidden = false;
    document.body.classList.add('pn-travado');
    setTimeout(() => f.nome.focus(), 50);
  }
  function fecharForm() { modal.hidden = true; document.body.classList.remove('pn-travado'); editando = null; fotoNova = null; }
  function marcarDisp() { m('[data-cd-disp]').querySelectorAll('[data-valor]').forEach((b) => b.classList.toggle('is-ativo', b.dataset.valor === disp)); }
  function mostrarFoto(src) { m('[data-cd-previa]').innerHTML = src ? `<img src="${u.escapar(src)}" alt="">` : '<span>Sem foto</span>'; }
  function erro(t) { const e = m('[data-cd-erro]'); e.textContent = t; e.hidden = !t; }

  // Foto: reduz para no máximo 900px e vira JPEG antes de enviar
  m('[data-cd-arquivo]').addEventListener('change', async (e) => {
    const arq = e.target.files[0];
    if (!arq) return;
    if (!arq.type.startsWith('image/')) return erro('Escolha um arquivo de imagem.');
    try {
      const bmp = await createImageBitmap(arq);
      const k = Math.min(1, 900 / Math.max(bmp.width, bmp.height));
      const c = document.createElement('canvas');
      c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
      c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
      const dataUrl = c.toDataURL('image/jpeg', 0.82);
      fotoNova = { base64: dataUrl.split(',')[1], previa: dataUrl };
      mostrarFoto(dataUrl);
      erro('');
    } catch (err) { erro('Não foi possível ler essa imagem.'); }
    e.target.value = '';
  });

  m('[data-cd-form]').addEventListener('submit', async (e) => {
    e.preventDefault();
    const f = e.target;
    const nome = f.nome.value.trim();
    const preco = P.numero(f.preco.value);
    const promo = P.numero(f.promo.value);
    if (!nome) return erro('Digite o nome do produto.');
    if (!(preco > 0)) return erro('Digite o preço (ex.: 32,00).');
    if (promo && promo >= preco) return erro('O preço promocional precisa ser menor que o preço normal.');
    const botao = m('[data-cd-salvar]');
    botao.disabled = true;
    try {
      const id = editando || 9000000 + (Date.now() % 1000000);
      let foto;
      if (fotoNova) foto = (await P.api('foto', { nome: `${id}-${Date.now().toString(36)}`, base64: fotoNova.base64 })).foto;
      const o = mudancas(id);
      const base = original(id);
      const dados = { nome, descricao: f.descricao.value.trim(), preco, categoria: f.categoria.value, maisVendido: f.maisVendido.checked, adicionais: f.adicionais.checked };
      if (base) {
        // Produto do cardápio original: guarda só o que mudou
        Object.entries(dados).forEach(([k, v]) => { if (v !== (k === 'maisVendido' || k === 'adicionais' ? !!base[k] : base[k])) o[k] = v; else delete o[k]; });
      } else {
        Object.assign(o, dados, { novo: true });
      }
      if (foto) o.foto = foto;
      if (promo) o.promo = promo; else delete o.promo;
      const pausa = valorPausa(disp);
      if (pausa) o.pausa = pausa; else delete o.pausa;
      if (!Object.keys(o).length) delete P.loja.produtos[id];
      if (await salvar(editando ? 'Produto salvo: já está no site' : 'Produto criado: já está no site')) fecharForm();
    } catch (err) { erro('Não foi possível salvar: ' + err.message); }
    botao.disabled = false;
  });

  m('[data-cd-excluir]').addEventListener('click', async () => {
    const p = P.produto(editando);
    if (!p || !confirm(`Excluir "${p.nome}" do cardápio? ${p.novo ? '' : 'Ele vai para "Excluídos" e pode ser restaurado.'}`)) return;
    if (p.novo) delete P.loja.produtos[p.id];
    else mudancas(p.id).removido = true;
    if (await salvar('Produto excluído do site')) fecharForm();
  });

  modal.addEventListener('click', (e) => {
    if (e.target === modal || e.target.closest('[data-cd-fechar]')) { fecharForm(); return; }
    const b = e.target.closest('[data-cd-disp] [data-valor]');
    if (b) { disp = b.dataset.valor; marcarDisp(); }
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !modal.hidden) fecharForm(); });

  /* ---------- Eventos da lista ---------- */
  function iniciar() {
    const tela = P.el('[data-pn-tela="cardapio"]');
    tela.addEventListener('click', async (e) => {
      const t = e.target;
      const c = t.closest('[data-cd-cat]');
      if (c) { cat = c.dataset.cdCat; render(); return; }
      if (t.closest('[data-cd-novo]')) { abrirForm(null); return; }
      const item = t.closest('[data-cd-id]');
      const id = item && Number(item.dataset.cdId);
      if (item && t.closest('[data-cd-editar]')) { abrirForm(id); return; }
      const rapida = t.closest('[data-cd-disp-rapida]');
      if (item && rapida) {
        const o = mudancas(id);
        const v = valorPausa(rapida.dataset.cdDispRapida);
        if (v) o.pausa = v; else delete o.pausa;
        if (!Object.keys(o).length) delete P.loja.produtos[id];
        const p = P.produto(id);
        await salvar(`${p.nome}: ${rapida.textContent.trim().toLowerCase()}`);
        return;
      }
      if (item && t.closest('[data-cd-restaurar]')) {
        const o = mudancas(id);
        delete o.removido;
        if (!Object.keys(o).length) delete P.loja.produtos[id];
        await salvar('Produto restaurado no site');
        return;
      }
      if (t.closest('[data-cd-faixa-salvar]')) {
        P.loja.faixa = { ativo: el('[data-cd-faixa-ativa]').checked, texto: el('[data-cd-faixa-texto]').value.trim() };
        if (P.loja.faixa.ativo && !P.loja.faixa.texto) { P.avisar('Escreva o texto da faixa'); return; }
        await salvar(P.loja.faixa.ativo ? 'Faixa de promoção no ar' : 'Faixa de promoção desligada');
      }
    });
    tela.addEventListener('input', (e) => { if (e.target.matches('[data-cd-busca]')) { busca = e.target.value.trim(); render(); } });
    el('[data-cd-faixa-texto]').value = P.loja.faixa.texto || '';
    el('[data-cd-faixa-ativa]').checked = !!P.loja.faixa.ativo;
  }

  let iniciado = false;
  P.abas.cardapio = { abrir() { if (!iniciado) { iniciar(); iniciado = true; } render(); } };
})();
