/*
 * Pedido: personalização com adicionais, sacola, finalização e
 * envio da mensagem pronta pelo WhatsApp.
 * A sacola fica salva no navegador (localStorage).
 */
(function () {
  const Site = (window.Site = window.Site || {});
  const CHAVE = 'bodes-pedido-v1';

  /* ================= Estado ================= */
  let itens = carregar();
  let personalizando = null; // { produto, qtd, adicionais: {id: n}, obs }

  function carregar() {
    try {
      const salvo = JSON.parse(localStorage.getItem(CHAVE) || '[]');
      return Array.isArray(salvo) ? salvo.filter((i) => Site.util.produto(i.id)) : [];
    } catch (e) { return []; }
  }
  function salvar() {
    try { localStorage.setItem(CHAVE, JSON.stringify(itens)); } catch (e) { /* navegação privada */ }
  }

  function chaveDe(id, adicionais, obs) {
    const ads = Object.keys(adicionais || {}).filter((k) => adicionais[k] > 0).sort().map((k) => k + ':' + adicionais[k]).join(',');
    return [id, ads, (obs || '').trim().toLowerCase()].join('|');
  }

  function precoUnitario(item) {
    const p = Site.util.produto(item.id);
    let total = p ? p.preco : 0;
    Object.entries(item.adicionais || {}).forEach(([id, n]) => {
      const a = Site.util.adicional(id);
      if (a) total += a.preco * n;
    });
    return total;
  }
  const subtotal = () => itens.reduce((s, i) => s + precoUnitario(i) * i.qtd, 0);
  const quantidade = () => itens.reduce((s, i) => s + i.qtd, 0);

  function adicionar(id, qtd = 1, adicionais = {}, obs = '') {
    const prod = Site.util.produto(id);
    if (!prod || prod.indisponivel) { if (prod) Site.util.avisar(`${prod.nome} está esgotado hoje`); return false; }
    const chave = chaveDe(id, adicionais, obs);
    const existente = itens.find((i) => i.chave === chave);
    if (existente) existente.qtd += qtd;
    else itens.push({ chave, id: Number(id), qtd, adicionais: { ...adicionais }, obs: obs.trim() });
    salvar();
    atualizarTudo(true);
  }

  function alterar(chave, delta) {
    const item = itens.find((i) => i.chave === chave);
    if (!item) return;
    item.qtd += delta;
    if (item.qtd <= 0) itens = itens.filter((i) => i !== item);
    salvar();
    atualizarTudo();
  }

  function remover(chave) {
    itens = itens.filter((i) => i.chave !== chave);
    salvar();
    atualizarTudo();
  }

  /* ================= Elementos ================= */
  let el = {};

  function travarRolagem(travar) {
    const algumAberto = document.querySelector('.painel.is-aberto, .modal.is-aberto, .raiox.is-aberto');
    document.body.classList.toggle('trava-rolagem', travar || !!algumAberto);
  }

  function abrir(painel, foco) {
    painel.classList.add('is-aberto');
    painel.removeAttribute('inert');
    painel.setAttribute('aria-hidden', 'false');
    travarRolagem(true);
    painel._origemFoco = document.activeElement;
    setTimeout(() => (foco || painel.querySelector('[data-fechar]'))?.focus({ preventScroll: true }), 60);
  }
  function fechar(painel) {
    if (!painel.classList.contains('is-aberto')) return;
    painel.classList.remove('is-aberto');
    painel.setAttribute('inert', '');
    painel.setAttribute('aria-hidden', 'true');
    travarRolagem(false);
    painel._origemFoco?.focus?.({ preventScroll: true });
  }

  /* ================= Personalizar (adicionais) ================= */
  function abrirPersonalizar(produto) {
    personalizando = { produto, qtd: 1, adicionais: {}, obs: '' };
    const u = Site.util;
    const c = Site.cardapio;
    el.pzConteudo.innerHTML = `
      <div class="pz__foto">${produto.foto ? `<img src="${produto.foto}" alt="${u.escapar(produto.nome)}">` : '<img class="sem-foto-logo" src="assets/img/marca/logo-256.webp" alt="">'}</div>
      <div class="pz__texto">
        <div class="pz__cabeca">
          ${produto.maisVendido ? '<span class="selo">Mais vendido</span>' : ''}
          <h2 class="pz__nome" id="pz-titulo">${u.escapar(produto.nome)}</h2>
          <p class="pz__descricao">${u.escapar(produto.descricao)}</p>
          <p class="pz__preco preco">${u.precoHtml(produto.preco)}</p>
        </div>
        <fieldset class="pz__grupo">
          <legend><span>Adicionais</span><small>Opcional · até ${c.maxAdicionais}</small><b data-pz-contagem>0/${c.maxAdicionais}</b></legend>
          <ul class="pz__lista">
            ${c.adicionais.map((a) => `
              <li class="pz__adicional" data-pz-adicional="${a.id}">
                <span class="pz__adicional-nome">${u.escapar(a.nome)}</span>
                <span class="pz__adicional-preco">+ ${u.preco(a.preco)}</span>
                <span class="contador">
                  <button type="button" class="botao-redondo botao-redondo--pequeno" data-pz-menos="${a.id}" aria-label="Remover ${u.escapar(a.nome)}" disabled>${u.icone('menos')}</button>
                  <output data-pz-qtd="${a.id}" aria-live="polite">0</output>
                  <button type="button" class="botao-redondo botao-redondo--pequeno" data-pz-mais="${a.id}" aria-label="Adicionar ${u.escapar(a.nome)}">${u.icone('mais')}</button>
                </span>
              </li>`).join('')}
          </ul>
        </fieldset>
        <label class="campo">
          <span class="campo__rotulo">Observação <small>opcional</small></span>
          <textarea class="campo__entrada" rows="2" maxlength="140" placeholder="Ex.: sem cebola roxa" data-pz-obs></textarea>
        </label>
      </div>`;
    atualizarPersonalizar();
    abrir(el.pz, el.pz.querySelector('[data-fechar]'));
  }

  function totalAdicionais() { return Object.values(personalizando.adicionais).reduce((s, n) => s + n, 0); }

  function atualizarPersonalizar() {
    if (!personalizando) return;
    const u = Site.util;
    const max = Site.cardapio.maxAdicionais;
    const usados = totalAdicionais();
    el.pz.querySelectorAll('[data-pz-adicional]').forEach((li) => {
      const id = li.dataset.pzAdicional;
      const n = personalizando.adicionais[id] || 0;
      li.querySelector('[data-pz-qtd]').textContent = n;
      li.querySelector('[data-pz-menos]').disabled = n === 0;
      li.querySelector('[data-pz-mais]').disabled = usados >= max;
      li.classList.toggle('is-escolhido', n > 0);
    });
    const contagem = el.pz.querySelector('[data-pz-contagem]');
    if (contagem) contagem.textContent = `${usados}/${max}`;
    el.pzQtd.textContent = personalizando.qtd;
    el.pzMenos.disabled = personalizando.qtd <= 1;
    const unit = precoUnitario({ id: personalizando.produto.id, adicionais: personalizando.adicionais });
    el.pzTotal.textContent = u.preco(unit * personalizando.qtd);
  }


  /* ================= Sacola ================= */
  function descricaoAdicionais(item) {
    return Object.entries(item.adicionais || {}).filter(([, n]) => n > 0).map(([id, n]) => {
      const a = Site.util.adicional(id);
      return a ? `${n > 1 ? n + 'x ' : ''}${a.nome}` : '';
    }).filter(Boolean);
  }

  function renderSacola() {
    const u = Site.util;
    if (!itens.length) {
      el.lista.innerHTML = `
        <div class="sacola__vazia">
          <p class="sacola__vazia-titulo">Sua sacola está vazia.</p>
          <p>Escolha um lanche no cardápio para começar.</p>
          <a class="botao botao--pequeno" href="#cardapio" data-fechar-sacola>Ver cardápio</a>
        </div>`;
    } else {
      el.lista.innerHTML = itens.map((item) => {
        const p = u.produto(item.id);
        const ads = descricaoAdicionais(item);
        return `
          <li class="linha">
            <div class="linha__foto">${p.foto ? `<img src="${p.foto}" alt="" loading="lazy" decoding="async">` : '<img class="sem-foto-logo" src="assets/img/marca/logo-256.webp" alt="" loading="lazy">'}</div>
            <div class="linha__info">
              <p class="linha__nome">${u.escapar(p.nome)}</p>
              ${p.indisponivel ? '<p class="linha__esgotado">Esgotado hoje: remova para continuar</p>' : ''}
              ${ads.length ? `<p class="linha__extra">+ ${u.escapar(ads.join(', '))}</p>` : ''}
              ${item.obs ? `<p class="linha__extra">Obs.: ${u.escapar(item.obs)}</p>` : ''}
              <div class="linha__acoes">
                <span class="contador">
                  <button type="button" class="botao-redondo botao-redondo--pequeno" data-menos="${u.escapar(item.chave)}" aria-label="Diminuir quantidade de ${u.escapar(p.nome)}">${u.icone('menos')}</button>
                  <output aria-live="polite">${item.qtd}</output>
                  <button type="button" class="botao-redondo botao-redondo--pequeno" data-mais="${u.escapar(item.chave)}" aria-label="Aumentar quantidade de ${u.escapar(p.nome)}">${u.icone('mais')}</button>
                </span>
                <button type="button" class="linha__remover" data-remover="${u.escapar(item.chave)}">Remover</button>
              </div>
            </div>
            <p class="linha__preco preco">${u.preco(precoUnitario(item) * item.qtd)}</p>
          </li>`;
      }).join('');
    }
    el.subtotal.textContent = u.preco(subtotal());
    // Algum item ficou esgotado depois de entrar na sacola: precisa tirar antes de continuar
    el.continuar.disabled = !itens.length || itens.some((i) => { const p = u.produto(i.id); return !p || p.indisponivel; });
  }

  function atualizarContador(pulsar) {
    const n = quantidade();
    document.querySelectorAll('[data-carrinho-contador]').forEach((c) => { c.textContent = n; });
    document.querySelectorAll('[data-carrinho-gatilho]').forEach((b) => {
      b.setAttribute('aria-label', `Abrir pedido, ${n} ${n === 1 ? 'item' : 'itens'}`);
      if (pulsar) { b.classList.remove('is-pulsando'); void b.offsetWidth; b.classList.add('is-pulsando'); }
    });
    if (el.barra) {
      el.barra.classList.toggle('is-visivel', n > 0);
      el.barraTotal.textContent = Site.util.preco(subtotal());
      el.barraQtd.textContent = `${n} ${n === 1 ? 'item' : 'itens'}`;
    }
  }

  function atualizarTudo(pulsar) {
    renderSacola();
    atualizarContador(pulsar);
    if (el.sacola.dataset.etapa === 'finalizar') atualizarResumo();
  }

  function mostrarEtapa(etapa) {
    el.sacola.dataset.etapa = etapa;
    el.sacola.querySelectorAll('[data-etapa-painel]').forEach((p) => { p.hidden = p.dataset.etapaPainel !== etapa; });
    const titulos = { itens: 'Seu pedido', finalizar: 'Finalizar pedido', enviado: 'Pedido pronto' };
    el.sacolaTitulo.textContent = titulos[etapa];
    el.sacola.querySelector('[data-rolagem-sacola]').scrollTop = 0;
    if (etapa === 'finalizar') { el.falta.hidden = true; preencherComConta(); atualizarResumo(); }
  }

  function abrirSacola() {
    mostrarEtapa(!itens.length || el.sacola.dataset.etapa === 'enviado' ? 'itens' : el.sacola.dataset.etapa || 'itens');
    abrir(el.sacola);
  }

  /* ================= Finalização ================= */
  const semAcento = (t) => String(t || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  const bairros = () => Site.config.bairros || [];
  const taxaDe = (nome) => { const b = bairros().find(([n]) => n === nome); return b ? b[1] : 0; };
  // Cidade com entrega grátis (sem taxa e sem escolher bairro)
  const entregaGratis = () => (Site.config.entrega || {}).tipo === 'gratis';
  const nomeBairro = (n) => n.replace(/(^|\s)(\p{L})/gu, (m, e, l) => e + l.toUpperCase()); // "santa maria" -> "Santa Maria"

  // Nome curto para cada forma de pagamento do cardápio
  function nomePagamento(p) {
    if (/pix/i.test(p)) return 'PIX';
    if (/dinheiro/i.test(p)) return 'Dinheiro';
    if (/d[ée]bito/i.test(p)) return 'Débito';
    if (/cr[ée]dito/i.test(p)) return 'Crédito';
    return p;
  }

  function montarFormulario() {
    const cfg = Site.config;
    const u = Site.util;
    el.pagamentos.innerHTML = cfg.pagamentos.map((p) => `
      <label class="ck-pag"><input type="radio" name="pagamento" value="${u.escapar(p)}"><span>${u.escapar(nomePagamento(p))}</span></label>`).join('');
    el.form.querySelectorAll('[data-tempo-entrega]').forEach((s) => { s.textContent = cfg.tempoEntrega; });
    el.form.querySelectorAll('[data-tempo-retirada]').forEach((s) => { s.textContent = cfg.tempoRetirada; });
    el.form.querySelector('[data-endereco-loja]').textContent = `${cfg.endereco.linha1}, ${cfg.endereco.linha2}`;
    el.form.querySelector('[data-preco-embalagem]').textContent = '+ ' + u.preco(Site.cardapio.embalagem.preco);
    // Bananal: entrega grátis, sem campo de bairro
    const gratis = entregaGratis();
    el.form.classList.toggle('sem-bairro', gratis);
    const notaGratis = el.form.querySelector('[data-ck-gratis]');
    if (notaGratis) notaGratis.hidden = !gratis;
  }

  /* ----- Bairro: só um campo de texto; as sugestões aparecem enquanto digita ----- */
  let sugestaoAtiva = -1;
  function sugerirBairros() {
    const u = Site.util;
    const termo = semAcento(el.buscaBairro.value.trim());
    // Digitou de novo depois de escolher: o bairro escolhido deixa de valer até escolher outro
    if (el.bairroValor.value && semAcento(nomeBairro(el.bairroValor.value)) !== termo) { el.bairroValor.value = ''; atualizarResumo(); }
    if (!termo) { fecharSugestoes(); return; }
    const achados = bairros().filter(([n]) => semAcento(n).includes(termo))
      .sort((a, b) => (semAcento(a[0]).startsWith(termo) ? 0 : 1) - (semAcento(b[0]).startsWith(termo) ? 0 : 1) || a[0].localeCompare(b[0], 'pt-BR'))
      .slice(0, 5);
    sugestaoAtiva = achados.length ? 0 : -1;
    el.sugestoes.innerHTML = achados.length
      ? achados.map(([n, t], i) => `<li role="option" id="ck-sug-${i}" data-ck-bairro="${u.escapar(n)}" class="${i === 0 ? 'is-ativa' : ''}" aria-selected="${i === 0}"><span>${u.escapar(nomeBairro(n))}</span><small>entrega ${u.preco(t)}</small></li>`).join('')
      : '<li class="ck-sugestoes__nada">Não entregamos nesse bairro. Confira o nome ou escolha retirada.</li>';
    el.sugestoes.hidden = false;
    el.buscaBairro.setAttribute('aria-expanded', 'true');
    if (achados.length) el.buscaBairro.setAttribute('aria-activedescendant', 'ck-sug-0'); else el.buscaBairro.removeAttribute('aria-activedescendant');
  }
  function fecharSugestoes() {
    el.sugestoes.hidden = true;
    el.buscaBairro.setAttribute('aria-expanded', 'false');
    el.buscaBairro.removeAttribute('aria-activedescendant');
  }
  function escolherBairro(nome) {
    el.bairroValor.value = nome;
    el.buscaBairro.value = nomeBairro(nome);
    fecharSugestoes();
    atualizarResumo();
    renderContaNoCheckout();
  }

  // Quem entrou na conta encontra os dados e o endereço principal já preenchidos
  function preencherComConta() {
    const conta = Site.conta && Site.conta.atual();
    const f = el.form;
    if (conta) {
      if (!f.nome.value) f.nome.value = conta.nome;
      if (!f.telefone.value) f.telefone.value = conta.telefone || '';
      if (!el.bairroValor.value && !f.endereco.value) {
        const end = conta.enderecos.find((e) => e.id === conta.padrao) || conta.enderecos[0];
        if (end) aplicarEndereco(end);
      }
    }
    renderContaNoCheckout();
  }

  function aplicarEndereco(end) {
    const f = el.form;
    if (end.bairro) escolherBairro(end.bairro);
    f.endereco.value = end.endereco || '';
    f.complemento.value = [end.complemento, end.referencia].filter(Boolean).join(', ');
  }

  function renderContaNoCheckout() {
    const u = Site.util;
    const conta = Site.conta && Site.conta.atual();
    if (conta) {
      el.ckConta.innerHTML = `<p class="ck-conta__logado">Seus dados vêm da sua conta.</p>`;
      const d = dadosForm();
      el.enderecosSalvos.hidden = !conta.enderecos.length;
      el.enderecosSalvos.innerHTML = conta.enderecos.length ? conta.enderecos.map((e) => {
        const ativo = d.bairro === e.bairro && d.endereco.toLowerCase() === (e.endereco || '').toLowerCase();
        return `<button type="button" class="ck-salvo${ativo ? ' is-ativo' : ''}" data-ck-usar-endereco="${e.id}" aria-pressed="${ativo}"><b>${u.escapar(e.apelido)}</b><small>${u.escapar(e.endereco)}</small></button>`;
      }).join('') : '';
      el.salvarEndereco.hidden = false;
    } else {
      el.ckConta.innerHTML = `<p class="ck-conta__convite">Já tem conta? <button type="button" data-conta-gatilho>Entrar</button> e seus dados aparecem aqui. Não é obrigatório.</p>`;
      el.enderecosSalvos.hidden = true;
      el.salvarEndereco.hidden = true;
    }
  }

  function dadosForm() {
    const f = new FormData(el.form);
    const tipo = f.get('tipo') || 'entrega';
    const bairro = entregaGratis() ? '' : (f.get('bairro') || '');
    return {
      nome: (f.get('nome') || '').trim(),
      telefone: (f.get('telefone') || '').trim(),
      tipo,
      bairro,
      taxa: entregaGratis() ? 0 : (tipo === 'entrega' && bairro ? taxaDe(bairro) : 0),
      endereco: (f.get('endereco') || '').trim(),
      complemento: (f.get('complemento') || '').trim(),
      pagamento: f.get('pagamento') || '',
      troco: (f.get('troco') || '').trim(),
      embalagem: f.get('embalagem') === 'sim',
      obs: (f.get('obs') || '').trim(),
      salvarEndereco: f.get('salvarEndereco') === 'sim'
    };
  }

  // O que ainda falta preencher, na ordem da tela
  function faltando(d) {
    const falta = [];
    if (!d.nome) falta.push({ texto: 'seu nome', campo: el.form.nome });
    if (d.tipo === 'entrega') {
      if (!entregaGratis() && !d.bairro) falta.push({ texto: 'o bairro', campo: el.buscaBairro });
      if (!d.endereco) falta.push({ texto: 'rua e número', campo: el.form.endereco });
    }
    if (!d.pagamento) falta.push({ texto: 'a forma de pagamento', campo: el.pagamentos.querySelector('input') });
    return falta;
  }

  const totalDe = (d) => subtotal() + d.taxa + (d.embalagem ? Site.cardapio.embalagem.preco : 0);

  function atualizarResumo() {
    const u = Site.util;
    const d = dadosForm();
    el.form.classList.toggle('is-retirada', d.tipo === 'retirada');
    el.form.classList.toggle('is-dinheiro', /dinheiro/i.test(d.pagamento));
    el.bairroEscolhido.textContent = (!entregaGratis() && d.bairro) ? `· entrega ${u.preco(d.taxa)}` : '';
    const total = totalDe(d);
    el.ckTotal.textContent = u.preco(total);
    const linhaEntrega = d.tipo !== 'entrega' ? 'grátis'
      : (entregaGratis() ? 'grátis' : (d.bairro ? u.preco(d.taxa) : 'escolha o bairro'));
    el.resumo.innerHTML = `
      <div><dt>Itens</dt><dd>${u.preco(subtotal())}</dd></div>
      <div><dt>${d.tipo === 'entrega' ? 'Entrega' : 'Retirada'}</dt><dd>${linhaEntrega}</dd></div>
      ${d.embalagem ? `<div><dt>Embalagem</dt><dd>${u.preco(Site.cardapio.embalagem.preco)}</dd></div>` : ''}
      <div class="ck-totais__total"><dt>Total</dt><dd>${u.preco(total)}</dd></div>`;
    // Depois de uma tentativa de envio, a mensagem do que falta se atualiza sozinha
    if (!el.falta.hidden) {
      const falta = faltando(d);
      el.falta.textContent = falta.length ? `Falta ${falta.map((x) => x.texto).join(', ')}.` : '';
      el.falta.hidden = !falta.length;
    }
    return total;
  }

  function montarMensagem(numero) {
    const u = Site.util;
    const d = dadosForm();
    const linhas = [];
    linhas.push(`*Novo pedido ${numero} · ${Site.config.nome}*`);
    linhas.push('');
    linhas.push(`*Cliente:* ${d.nome}`);
    if (d.telefone) linhas.push(`*Telefone:* ${d.telefone}`);
    if (d.tipo === 'entrega') {
      linhas.push(entregaGratis() ? '*Entrega* (grátis)' : `*Entrega* · ${nomeBairro(d.bairro)}`);
      linhas.push(`${d.endereco}${d.complemento ? ', ' + d.complemento : ''}`);
    } else {
      linhas.push('*Retirada no local*');
    }
    linhas.push('');
    linhas.push('*Itens*');
    itens.forEach((item) => {
      const p = u.produto(item.id);
      linhas.push(`${item.qtd}x ${p.nome} · ${u.preco(precoUnitario(item) * item.qtd)}`);
      Object.entries(item.adicionais || {}).filter(([, n]) => n > 0).forEach(([id, n]) => {
        const a = u.adicional(id);
        if (a) linhas.push(`   + ${n}x ${a.nome} (${u.preco(a.preco * n)})`);
      });
      if (item.obs) linhas.push(`   Obs.: ${item.obs}`);
    });
    linhas.push('');
    linhas.push(`Subtotal: ${u.preco(subtotal())}`);
    if (d.tipo === 'entrega') linhas.push(`Taxa de entrega: ${entregaGratis() ? 'grátis' : u.preco(d.taxa)}`);
    if (d.embalagem) linhas.push(`Embalagem para viagem: ${u.preco(Site.cardapio.embalagem.preco)}`);
    linhas.push(`*Total: ${u.preco(totalDe(d))}*`);
    linhas.push('');
    linhas.push(`*Pagamento:* ${d.pagamento}${/dinheiro/i.test(d.pagamento) && d.troco ? ` (troco para R$ ${d.troco})` : ''}`);
    if (d.obs) linhas.push(`*Observações:* ${d.obs}`);
    return linhas.join('\n');
  }

  function enviar(e) {
    e.preventDefault();
    if (!itens.length) { mostrarEtapa('itens'); return; }
    const d = dadosForm();
    const falta = faltando(d);
    if (falta.length) {
      el.falta.hidden = false;
      atualizarResumo();
      falta[0].campo.scrollIntoView({ behavior: 'smooth', block: 'center' });
      setTimeout(() => falta[0].campo.focus({ preventScroll: true }), 300);
      return;
    }
    const numero = '#' + String(Date.now()).slice(-4);
    const mensagem = montarMensagem(numero);
    const cfg = Site.config;
    const u = Site.util;
    // Em modo de teste (modoDemonstracao), o WhatsApp abre sem destinatário
    const destino = cfg.modoDemonstracao ? '' : cfg.whatsapp;
    el.linkWhats.href = `https://wa.me/${destino}?text=${encodeURIComponent(mensagem)}`;
    el.prontoNumero.textContent = `Pedido ${numero}`;
    el.prontoTexto.textContent = d.tipo === 'entrega'
      ? `${u.preco(totalDe(d))} · entrega${entregaGratis() ? '' : ' em ' + nomeBairro(d.bairro)}, cerca de ${cfg.tempoEntrega}. Toque em "Enviar no WhatsApp" para mandar à loja.`
      : `${u.preco(totalDe(d))} · retirada em cerca de ${cfg.tempoRetirada}. Toque em "Enviar no WhatsApp" para mandar à loja.`;

    const registro = {
      numero, data: Date.now(), cidade: Site.cidadeAtual, total: totalDe(d), tipo: d.tipo, cliente: d.nome, telefone: d.telefone,
      bairro: d.tipo === 'entrega' ? d.bairro : '', endereco: d.tipo === 'entrega' ? [d.endereco, d.complemento].filter(Boolean).join(', ') : '',
      pagamento: d.pagamento, troco: d.troco, embalagem: d.embalagem, obs: d.obs, origem: 'site',
      subtotal: subtotal(), taxa: d.taxa, embalagemValor: d.embalagem ? Site.cardapio.embalagem.preco : 0,
      itens: itens.map((i) => ({ id: i.id, qtd: i.qtd, adicionais: i.adicionais, obs: i.obs, nome: u.produto(i.id).nome, unitario: precoUnitario(i), valor: precoUnitario(i) * i.qtd }))
    };
    // Todo pedido fica registrado no sistema da loja (aparece no painel).
    // Ao salvar, o servidor devolve o id -> começa o acompanhamento do status ao vivo.
    if (Site.conta) {
      Promise.resolve(Site.conta.registrarNaLoja(registro)).then((resp) => {
        if (resp && resp.id && Site.statusPedido) {
          Site.statusPedido.acompanhar({ id: resp.id, cidade: registro.cidade, numero: registro.numero, tipo: registro.tipo, status: 'novo' }, true);
        }
      }).catch(() => {});
    }
    // Conta (opcional): guarda o endereço e o pedido no histórico
    let salvo = false;
    if (Site.conta && Site.conta.atual()) {
      if (d.tipo === 'entrega' && d.salvarEndereco) Site.conta.adicionarEndereco({ bairro: d.bairro, endereco: d.endereco, complemento: d.complemento });
      salvo = Site.conta.registrarPedido({ numero, data: registro.data, total: registro.total, tipo: d.tipo, itens: registro.itens });
    }
    el.prontoSalvo.hidden = !salvo;
    mostrarEtapa('enviado');
  }

  /* ================= Início ================= */
  function iniciar() {
    if (!Site.cardapio) return;
    el = {
      pz: document.querySelector('[data-personalizar]'),
      pzConteudo: document.querySelector('[data-pz-conteudo]'),
      pzQtd: document.querySelector('[data-pz-quantidade]'),
      pzMenos: document.querySelector('[data-pz-qtd-menos]'),
      pzMais: document.querySelector('[data-pz-qtd-mais]'),
      pzTotal: document.querySelector('[data-pz-total]'),
      pzConfirmar: document.querySelector('[data-pz-confirmar]'),
      sacola: document.querySelector('[data-sacola]'),
      sacolaTitulo: document.querySelector('[data-sacola-titulo]'),
      lista: document.querySelector('[data-sacola-lista]'),
      subtotal: document.querySelector('[data-sacola-subtotal]'),
      continuar: document.querySelector('[data-sacola-continuar]'),
      form: document.querySelector('[data-checkout]'),
      sugestoes: document.querySelector('[data-ck-sugestoes]'),
      bairroValor: document.querySelector('[data-ck-bairro-valor]'),
      buscaBairro: document.querySelector('[data-ck-busca-bairro]'),
      bairroEscolhido: document.querySelector('[data-ck-bairro-escolhido]'),
      enderecosSalvos: document.querySelector('[data-ck-enderecos]'),
      salvarEndereco: document.querySelector('[data-ck-salvar-endereco]'),
      ckConta: document.querySelector('[data-ck-conta]'),
      pagamentos: document.querySelector('[data-pagamentos]'),
      resumo: document.querySelector('[data-resumo]'),
      falta: document.querySelector('[data-ck-falta]'),
      ckTotal: document.querySelector('[data-ck-total]'),
      linkWhats: document.querySelector('[data-link-whats]'),
      prontoNumero: document.querySelector('[data-pronto-numero]'),
      prontoTexto: document.querySelector('[data-pronto-texto]'),
      prontoSalvo: document.querySelector('[data-pronto-salvo]'),
      barra: document.querySelector('[data-barra-pedido]'),
      barraTotal: document.querySelector('[data-barra-total]'),
      barraQtd: document.querySelector('[data-barra-qtd]')
    };
    if (!el.sacola || !el.pz) return;

    montarFormulario();
    mostrarEtapa('itens');
    atualizarTudo();

    // Adicionar a partir de qualquer card ou da ficha
    document.addEventListener('click', (e) => {
      const botao = e.target.closest('[data-adicionar]');
      if (!botao) return;
      personalizar(botao.dataset.adicionar);
    });

    // Personalizar: adicionais e quantidade
    el.pz.addEventListener('click', (e) => {
      const mais = e.target.closest('[data-pz-mais]');
      const menos = e.target.closest('[data-pz-menos]');
      if (mais && totalAdicionais() < Site.cardapio.maxAdicionais) {
        const id = mais.dataset.pzMais;
        personalizando.adicionais[id] = (personalizando.adicionais[id] || 0) + 1;
        atualizarPersonalizar();
      } else if (menos) {
        const id = menos.dataset.pzMenos;
        personalizando.adicionais[id] = Math.max(0, (personalizando.adicionais[id] || 0) - 1);
        atualizarPersonalizar();
      }
      if (e.target.closest('[data-fechar]') || e.target === el.pz) fechar(el.pz);
    });
    el.pz.addEventListener('input', (e) => { if (e.target.matches('[data-pz-obs]')) personalizando.obs = e.target.value; });
    el.pzMenos.addEventListener('click', () => { personalizando.qtd = Math.max(1, personalizando.qtd - 1); atualizarPersonalizar(); });
    el.pzMais.addEventListener('click', () => { personalizando.qtd = Math.min(20, personalizando.qtd + 1); atualizarPersonalizar(); });
    el.pzConfirmar.addEventListener('click', () => {
      const p = personalizando;
      if (!p) return;
      adicionar(p.produto.id, p.qtd, p.adicionais, p.obs);
      fechar(el.pz);
      Site.util.avisar(`${p.qtd}x ${p.produto.nome} adicionado ao pedido`);
    });

    // Abrir e fechar a sacola
    document.addEventListener('click', (e) => {
      if (e.target.closest('[data-carrinho-gatilho]')) { document.body.classList.remove('menu-aberto'); abrirSacola(); return; }
      if (e.target.closest('[data-fechar-sacola]') || (e.target.closest('[data-sacola]') && e.target.closest('[data-fechar]')) || e.target === el.sacola) fechar(el.sacola);
    });

    // Quantidades e remoção dentro da sacola
    el.lista.addEventListener('click', (e) => {
      const mais = e.target.closest('[data-mais]');
      const menos = e.target.closest('[data-menos]');
      const rem = e.target.closest('[data-remover]');
      if (mais) alterar(mais.dataset.mais, 1);
      if (menos) alterar(menos.dataset.menos, -1);
      if (rem) remover(rem.dataset.remover);
    });

    el.continuar.addEventListener('click', () => mostrarEtapa('finalizar'));
    el.sacola.querySelectorAll('[data-voltar]').forEach((b) => b.addEventListener('click', () => mostrarEtapa('itens')));
    el.form.addEventListener('input', (e) => {
      if (e.target === el.buscaBairro) { sugerirBairros(); return; }
      atualizarResumo();
    });
    el.form.addEventListener('change', (e) => {
      if (e.target === el.buscaBairro) return;
      atualizarResumo();
      if (e.target.name === 'endereco') renderContaNoCheckout();
    });
    // Bairro: setas escolhem a sugestão, Enter confirma, Esc fecha
    el.buscaBairro.addEventListener('keydown', (e) => {
      const opcoes = [...el.sugestoes.querySelectorAll('[data-ck-bairro]')];
      if (el.sugestoes.hidden || !opcoes.length) { if (e.key === 'Enter') e.preventDefault(); return; }
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        sugestaoAtiva = (sugestaoAtiva + (e.key === 'ArrowDown' ? 1 : -1) + opcoes.length) % opcoes.length;
        opcoes.forEach((o, i) => { o.classList.toggle('is-ativa', i === sugestaoAtiva); o.setAttribute('aria-selected', String(i === sugestaoAtiva)); });
        el.buscaBairro.setAttribute('aria-activedescendant', opcoes[sugestaoAtiva].id);
      } else if (e.key === 'Enter') {
        e.preventDefault();
        escolherBairro(opcoes[Math.max(0, sugestaoAtiva)].dataset.ckBairro);
        el.form.endereco.focus();
      } else if (e.key === 'Escape') { e.stopPropagation(); fecharSugestoes(); }
    });
    // Toque/clique numa sugestão (pointerdown: acontece antes de o campo perder o foco)
    el.sugestoes.addEventListener('pointerdown', (e) => {
      const op = e.target.closest('[data-ck-bairro]');
      if (!op) return;
      e.preventDefault();
      escolherBairro(op.dataset.ckBairro);
    });
    el.buscaBairro.addEventListener('blur', () => setTimeout(() => {
      fecharSugestoes();
      // Digitou o nome exato e saiu do campo: vale como escolhido
      if (!el.bairroValor.value) {
        const exato = bairros().find(([n]) => semAcento(n) === semAcento(el.buscaBairro.value.trim()));
        if (exato) escolherBairro(exato[0]);
      }
    }, 120));
    el.form.addEventListener('click', (e) => {
      const usar = e.target.closest('[data-ck-usar-endereco]');
      if (!usar) return;
      const conta = Site.conta.atual();
      const end = conta && conta.enderecos.find((x) => x.id === usar.dataset.ckUsarEndereco);
      if (end) { aplicarEndereco(end); atualizarResumo(); renderContaNoCheckout(); }
    });
    el.form.addEventListener('submit', enviar);
    el.sacola.querySelector('[data-novo-pedido]').addEventListener('click', () => {
      itens = []; salvar(); el.form.reset(); el.bairroValor.value = ''; atualizarTudo(); mostrarEtapa('itens'); fechar(el.sacola);
    });

    // Entrou ou saiu da conta com a finalização aberta: atualiza os dados
    if (Site.conta) Site.conta.aoMudar(() => { if (el.sacola.dataset.etapa === 'finalizar') { preencherComConta(); atualizarResumo(); } });

    document.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape') return;
      if (el.pz.classList.contains('is-aberto')) fechar(el.pz);
      else if (el.sacola.classList.contains('is-aberto') && !document.querySelector('[data-conta].is-aberto')) fechar(el.sacola);
    });
  }

  // Abre a personalização (ou adiciona direto, se o produto não tiver adicionais)
  function personalizar(id) {
    const p = Site.util.produto(id);
    if (!p) return;
    if (p.indisponivel) { Site.util.avisar(`${p.nome} está esgotado hoje`); return; }
    if (p.adicionais) abrirPersonalizar(p);
    else { adicionar(p.id); Site.util.avisar(`${p.nome} adicionado ao pedido`); }
  }

  Site.pedido = { iniciar, adicionar, personalizar, abrirSacola };
})();
