/*
 * Aba Pedidos: pedidos ao vivo (site e balcão), etapas, números do dia.
 */
(function () {
  const P = window.Painel;
  const u = window.Site.util;
  const INTERVALO = 4000;

  const retirada = (p) => p.tipo === 'retirada' || p.tipo === 'balcao';
  const ETAPAS = {
    novo: { nome: 'Novo', proxima: 'preparo', acao: 'Começar preparo' },
    preparo: { nome: 'Em preparo', proxima: (p) => (retirada(p) ? 'pronto' : 'saiu'), acao: (p) => (p.tipo === 'balcao' ? 'Pronto' : retirada(p) ? 'Pronto para retirar' : 'Saiu para entrega') },
    saiu: { nome: 'Saiu para entrega', proxima: 'concluido', acao: 'Entregue' },
    pronto: { nome: 'Pronto', proxima: 'concluido', acao: (p) => (p.tipo === 'balcao' ? 'Entregue' : 'Retirado') },
    concluido: { nome: 'Concluído' },
    cancelado: { nome: 'Cancelado' }
  };
  const ATIVOS = ['novo', 'preparo', 'saiu', 'pronto'];
  // Pago: marcado ao receber; pedidos de balcão antigos (antes da marca) já vinham pagos
  const pago = (p) => p.pago === true || (p.pago === undefined && p.origem === 'balcao' && Array.isArray(p.pagamentos) && p.pagamentos.length > 0);

  let pedidos = [];
  let conhecidos = null;
  let filtro = 'ativos';
  let busca = '';
  let som = localStorage.getItem('bodes-loja-som') !== 'nao';
  let avisar = localStorage.getItem('bodes-loja-avisar') !== 'nao';

  /* ---------- Aviso ao cliente pelo WhatsApp ----------
   * Ao mudar a etapa (Começar preparo / Saiu para entrega / Pronto para retirar), abre o WhatsApp
   * do cliente com a mensagem pronta. A loja só toca em "Enviar".
   * Pedido de balcão (cliente está na loja) e pedido sem celular não geram aviso. */
  function mensagemCliente(p, status) {
    const cfg = window.Site.config || {};
    const loja = cfg.nome || 'a loja';
    const nome = String(p.cliente || '').trim().split(/\s+/)[0];
    const oi = nome ? `Olá, ${nome}!` : 'Olá!';
    const num = p.numero ? ` ${p.numero}` : '';
    if (status === 'preparo') return `${oi} Aqui é da ${loja} 🍔\nSeu pedido${num} já está sendo preparado. Avisamos assim que ${retirada(p) ? 'estiver pronto' : 'sair para entrega'}!`;
    if (status === 'saiu') return `${oi} Seu pedido${num} da ${loja} saiu para entrega 🛵\nJá já chega aí. Bom apetite!`;
    if (status === 'pronto') {
      const end = cfg.endereco ? ` em ${cfg.endereco.linha1}` : '';
      return `${oi} Seu pedido${num} da ${loja} está pronto para retirada${end} ✅\nTe esperamos!`;
    }
    return '';
  }
  function telefoneCliente(p) {
    let tel = String(p.telefone || '').replace(/\D/g, '').replace(/^0+/, '');
    if (tel.startsWith('55') && tel.length >= 12) tel = tel.slice(2);
    return tel.length >= 10 && tel.length <= 11 ? '55' + tel : '';
  }
  function linkAviso(p, status) {
    if (!avisar || !p || p.tipo === 'balcao') return '';
    const tel = telefoneCliente(p);
    const msg = mensagemCliente(p, status);
    return tel && msg ? `https://wa.me/${tel}?text=${encodeURIComponent(msg)}` : '';
  }
  let timer = null;

  P.pedidos = () => pedidos;
  P.recarregarPedidos = () => carregar();

  async function carregar() {
    if (!P.token) return;
    try {
      const r = await P.api('pedidos');
      pedidos = (r.pedidos || []).filter(Boolean).sort((a, b) => (b.recebidoEm || b.data || 0) - (a.recebidoEm || a.data || 0));
      const ids = new Set(pedidos.map((p) => p.id));
      if (conhecidos) {
        // Só avisa pedido novo que veio do site (o do balcão foi a própria loja que fez)
        const novos = pedidos.filter((p) => !conhecidos.has(p.id) && p.status === 'novo' && p.origem !== 'balcao');
        if (novos.length) { tocar(); P.avisar(novos.length === 1 ? `Novo pedido ${novos[0].numero} de ${novos[0].cliente || 'cliente'}` : `${novos.length} pedidos novos`); }
      }
      conhecidos = ids;
      P.el('[data-pn-ao-vivo]').classList.remove('is-offline');
      render();
    } catch (e) {
      if (!e.status) P.el('[data-pn-ao-vivo]').classList.add('is-offline');
    }
  }

  const hoje = (p) => new Date(p.recebidoEm || p.data || 0).toDateString() === new Date().toDateString();
  const minutos = (p) => Math.floor((Date.now() - (p.recebidoEm || p.data || Date.now())) / 60000);
  const hora = (p) => new Date(p.recebidoEm || p.data || Date.now()).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });

  function bate(p) {
    if (!busca) return true;
    const t = P.semAcento([p.numero, p.cliente, p.telefone, p.bairro, p.endereco].join(' '));
    return busca.split(/\s+/).every((b) => t.includes(b));
  }

  function cartao(p) {
    const etapa = ETAPAS[p.status] || ETAPAS.novo;
    const prox = typeof etapa.proxima === 'function' ? etapa.proxima(p) : etapa.proxima;
    const acao = typeof etapa.acao === 'function' ? etapa.acao(p) : etapa.acao;
    const min = minutos(p);
    const atrasado = ATIVOS.includes(p.status) && min >= 35;
    const itens = (p.itens || []).map((it) => {
      const ads = Object.entries(it.adicionais || {}).filter(([, n]) => n > 0).map(([id, n]) => { const a = u.adicional(id); return a ? `${n > 1 ? n + 'x ' : ''}${a.nome}` : ''; }).filter(Boolean);
      return `<li><b>${it.qtd}x</b> ${u.escapar(it.nome)}${ads.length ? `<small>+ ${u.escapar(ads.join(', '))}</small>` : ''}${it.obs ? `<small>Obs.: ${u.escapar(it.obs)}</small>` : ''}</li>`;
    }).join('');
    const tel = String(p.telefone || '').replace(/\D/g, '');
    const tag = p.tipo === 'balcao' ? ['balcao', 'Balcão'] : p.tipo === 'retirada' ? ['retirada', 'Retirada'] : ['entrega', 'Entrega'];
    return `
      <article class="pn-pedido pn-pedido--${u.escapar(p.status)}${atrasado ? ' is-atrasado' : ''}" data-pn-id="${u.escapar(p.id)}">
        <header class="pn-pedido__topo">
          <strong>${u.escapar(p.numero || '')}</strong>
          <span class="pn-tag pn-tag--${tag[0]}">${tag[1]}</span>
          ${p.origem === 'balcao' ? '' : '<span class="pn-tag pn-tag--site">Site</span>'}
          <span class="pn-pedido__tempo" title="Recebido às ${hora(p)}">${hora(p)}${ATIVOS.includes(p.status) ? ` · ${min < 1 ? 'agora' : 'há ' + min + ' min'}` : ''}</span>
        </header>
        ${p.cliente || p.telefone ? `<p class="pn-pedido__cliente">${u.escapar(p.cliente || 'Cliente')}${p.telefone ? ` <small>${u.escapar(p.telefone)}</small>` : ''}</p>` : ''}
        ${p.tipo === 'entrega' ? `<p class="pn-pedido__end">${u.escapar(P.tituloBairro(p.bairro))}${p.endereco ? ' · ' + u.escapar(p.endereco) : ''}</p>` : ''}
        <ul class="pn-pedido__itens">${itens}</ul>
        ${p.obs ? `<p class="pn-pedido__obs">Obs.: ${u.escapar(p.obs)}</p>` : ''}
        <div class="pn-pedido__conta">
          <span>${pago(p) ? '<em class="pn-tag pn-tag--retirada">Pago</em> ' : (p.status !== 'cancelado' ? '<em class="pn-tag pn-tag--alerta">A receber</em> ' : '')}${u.escapar(P.textoPagamento(p))}${p.troco ? ` · troco ${isNaN(Number(p.troco)) ? 'p/ R$ ' + u.escapar(p.troco) : u.preco(Number(p.troco))}` : ''}${p.embalagem ? ' · embalagem' : ''}</span>
          <strong>${u.preco(p.total || 0)}</strong>
        </div>
        <footer class="pn-pedido__acoes">
          ${prox ? `<button class="botao botao--pequeno" type="button" data-pn-mudar="${prox}">${u.escapar(acao)}</button>` : `<span class="pn-pedido__status">${u.escapar(etapa.nome)}</span>`}
          ${ATIVOS.includes(p.status) ? '<button class="pn-mini" type="button" data-pn-editar>Editar itens</button>' : ''}
          ${!pago(p) && p.status !== 'cancelado' ? '<button class="pn-mini" type="button" data-pn-receber>Receber</button>' : ''}
          ${tel ? `<a class="pn-mini" href="https://wa.me/55${tel.replace(/^55/, '')}" target="_blank" rel="noopener">WhatsApp</a>` : ''}
          <button class="pn-mini" type="button" data-pn-imprimir>Imprimir</button>
          ${ATIVOS.includes(p.status) ? '<button class="pn-mini pn-mini--perigo" type="button" data-pn-mudar="cancelado">Cancelar</button>' : ''}
          ${p.status === 'cancelado' || p.status === 'concluido' ? '<button class="pn-mini" type="button" data-pn-mudar="novo">Reabrir</button>' : ''}
        </footer>
      </article>`;
  }

  function render() {
    const doDia = pedidos.filter(hoje).filter((p) => p.status !== 'cancelado');
    const fat = doDia.reduce((s, p) => s + (p.total || 0), 0);
    P.el('[data-pn-n="pedidos"]').textContent = doDia.length;
    P.el('[data-pn-n="faturamento"]').textContent = u.preco(fat);
    P.el('[data-pn-n="ticket"]').textContent = u.preco(doDia.length ? fat / doDia.length : 0);
    const andamento = pedidos.filter((p) => ATIVOS.includes(p.status));
    P.el('[data-pn-n="andamento"]').textContent = andamento.length;
    const novos = pedidos.filter((p) => p.status === 'novo').length;
    document.title = (novos ? `(${novos}) ` : '') + 'Painel da loja | Bode\'s Burguer';
    const selo = P.el('[data-pn-aba-novos]');
    selo.hidden = !novos; selo.textContent = novos;

    const quadro = P.el('[data-pn-quadro]');
    const outros = P.el('[data-pn-lista="outros"]');
    if (filtro === 'ativos') {
      quadro.hidden = false; outros.hidden = true;
      const grupos = { novo: [], preparo: [], caminho: [] };
      andamento.filter(bate).slice().reverse().forEach((p) => grupos[p.status === 'saiu' || p.status === 'pronto' ? 'caminho' : p.status].push(p));
      Object.entries(grupos).forEach(([k, lista]) => {
        P.el(`[data-pn-conta="${k}"]`).textContent = lista.length;
        P.el(`[data-pn-lista="${k}"]`).innerHTML = lista.length ? lista.map(cartao).join('') : `<p class="pn-vazio">${k === 'novo' ? 'Nenhum pedido novo. Os do site aparecem aqui sozinhos, com aviso sonoro.' : 'Nada por aqui.'}</p>`;
      });
    } else {
      quadro.hidden = true; outros.hidden = false;
      const lista = pedidos.filter(bate).filter((p) => (filtro === 'concluidos' ? p.status === 'concluido' && hoje(p) : filtro === 'cancelados' ? p.status === 'cancelado' : true));
      outros.innerHTML = lista.length ? lista.map(cartao).join('') : '<p class="pn-vazio">Nenhum pedido neste filtro.</p>';
    }
  }

  // Mudar etapa, cancelar, imprimir, filtros
  document.addEventListener('click', async (e) => {
    const tela = e.target.closest('[data-pn-tela="pedidos"]');
    if (!tela) return;
    const card = e.target.closest('[data-pn-id]');
    const mudar = e.target.closest('[data-pn-mudar]');
    const p0 = card && pedidos.find((x) => x.id === card.dataset.pnId);
    if (card && e.target.closest('[data-pn-editar]') && p0) { P.editarNoBalcao(p0); return; }
    if (card && e.target.closest('[data-pn-receber]') && p0) {
      const pag = await P.perguntarPagamento(p0);
      if (pag && pag.pago) await salvarPagamento(p0, pag);
      return;
    }
    if (mudar && card) {
      const status = mudar.dataset.pnMudar;
      const p = pedidos.find((x) => x.id === card.dataset.pnId);
      if (status === 'cancelado' && !confirm(`Cancelar o pedido ${p ? p.numero : ''}?`)) return;
      // Concluir pedido ainda não pago: pergunta como foi pago (dá para concluir sem registrar)
      if (status === 'concluido' && p && !pago(p)) {
        const pag = await P.perguntarPagamento(p);
        if (!pag) return;
        if (pag.pago && !(await salvarPagamento(p, pag))) return;
      }
      const aviso = linkAviso(p, status);
      // WhatsApp da loja conectado (Evolution): o servidor manda a mensagem sozinho.
      // Senão, a aba do WhatsApp abre já no clique (o navegador bloqueia se abrir depois) com a mensagem pronta.
      const automatico = !!(aviso && P.whats && P.whats.conectado);
      const janela = aviso && !automatico ? window.open('', '_blank') : null;
      mudar.disabled = true;
      try {
        const r = await P.api('status', { id: card.dataset.pnId, status, aviso: aviso ? mensagemCliente(p, status) : '' });
        if (p) p.status = status;
        render();
        const etapa = `Pedido ${p ? p.numero : ''}: ${ETAPAS[status].nome}`;
        if (automatico && r.whats === 'enviado') {
          P.avisar(`${etapa}. Cliente avisado no WhatsApp ✅`);
        } else if (automatico) {
          P.avisarComLink(`${etapa}. Não consegui avisar o cliente automaticamente.`, 'Abrir WhatsApp', aviso);
        } else if (aviso) {
          if (janela && !janela.closed) janela.location.href = aviso;
          else window.location.href = aviso; // navegador bloqueou a aba nova: abre o WhatsApp aqui mesmo
          P.avisar(`${etapa}. Toque em Enviar no WhatsApp para avisar o cliente.`);
        } else {
          P.avisar(etapa);
        }
      } catch (err) {
        if (janela) janela.close();
        mudar.disabled = false;
        P.avisar('Não foi possível atualizar: ' + err.message);
      }
      return;
    }
    if (e.target.closest('[data-pn-imprimir]') && card) { P.imprimir(pedidos.find((x) => x.id === card.dataset.pnId)); return; }
    const f = e.target.closest('[data-pn-filtro]');
    if (f) {
      filtro = f.dataset.pnFiltro;
      P.els('[data-pn-filtro]').forEach((b) => b.classList.toggle('is-ativo', b === f));
      render();
    }
  });
  P.el('[data-pn-busca]').addEventListener('input', (e) => { busca = P.semAcento(e.target.value.trim()); render(); });

  // Guarda como o pedido foi pago (formas, valores, troco)
  async function salvarPagamento(p, pag) {
    try {
      await P.api('atualizar', { id: p.id, campos: pag });
      Object.assign(p, pag);
      render();
      P.avisar(`Pagamento do pedido ${p.numero} registrado`);
      return true;
    } catch (err) { P.avisar('Não foi possível registrar o pagamento: ' + err.message); return false; }
  }

  /* ---------- Som de pedido novo ---------- */
  let audio = null;
  function tocar() {
    if (!som) return;
    try {
      audio = audio || new (window.AudioContext || window.webkitAudioContext)();
      [0, 0.18, 0.36].forEach((t, i) => {
        const o = audio.createOscillator(), g = audio.createGain();
        o.frequency.value = i === 2 ? 1046 : 784;
        g.gain.setValueAtTime(0.0001, audio.currentTime + t);
        g.gain.exponentialRampToValueAtTime(0.25, audio.currentTime + t + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + t + 0.16);
        o.connect(g).connect(audio.destination);
        o.start(audio.currentTime + t); o.stop(audio.currentTime + t + 0.18);
      });
    } catch (e) { /* sem áudio */ }
  }
  function atualizarSom() {
    const b = P.el('[data-pn-som]');
    b.textContent = som ? 'Som ligado' : 'Som desligado';
    b.setAttribute('aria-pressed', String(som));
  }
  function atualizarAvisar() {
    const b = P.el('[data-pn-avisar]');
    if (!b) return;
    b.textContent = avisar ? 'Avisar cliente: sim' : 'Avisar cliente: não';
    b.setAttribute('aria-pressed', String(avisar));
  }
  const botaoAvisar = P.el('[data-pn-avisar]');
  if (botaoAvisar) botaoAvisar.addEventListener('click', () => {
    avisar = !avisar;
    localStorage.setItem('bodes-loja-avisar', avisar ? 'sim' : 'nao');
    atualizarAvisar();
    P.avisar(avisar ? 'O cliente será avisado no WhatsApp a cada etapa.' : 'Avisos ao cliente desligados.');
  });
  P.el('[data-pn-som]').addEventListener('click', () => {
    som = !som;
    localStorage.setItem('bodes-loja-som', som ? 'sim' : 'nao');
    atualizarSom();
    if (som) tocar();
  });

  // Os pedidos atualizam sempre (mesmo em outra aba do painel), para o aviso tocar
  P.aoEntrar.push(() => {
    atualizarSom();
    atualizarAvisar();
    carregar();
    clearInterval(timer);
    timer = setInterval(carregar, INTERVALO);
  });
  setInterval(() => { if (P.abaAtual === 'pedidos' && !P.el('[data-pn-app]').hidden) render(); }, 30000);

  P.abas.pedidos = { abrir: render };
})();
