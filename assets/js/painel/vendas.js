/*
 * Aba Vendas: faturamento e o que mais vendeu em qualquer dia ou período.
 * Busca no servidor os pedidos do período (rota vendas) e soma aqui.
 * Cancelados não entram no faturamento; aparecem só na contagem de cancelados.
 */
(function () {
  const P = window.Painel;
  const u = window.Site.util;
  const tela = () => P.el('[data-pn-tela="vendas"]');
  const el = (s) => P.el(s, tela());

  let periodo = 'hoje';
  let carregando = 0;

  /* ---------- Datas (no fuso do aparelho da loja) ---------- */
  const inicioDia = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const fimDia = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate(), 23, 59, 59, 999);
  const somaDias = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
  const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const deIso = (s) => { const [a, m, d] = String(s).split('-').map(Number); return new Date(a, m - 1, d); };
  const dataCurta = (d) => d.toLocaleDateString('pt-BR', { weekday: 'short', day: '2-digit', month: '2-digit' });
  const dataLonga = (d) => d.toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' });

  function intervalo(nome) {
    const hoje = new Date();
    if (nome === 'hoje') return [inicioDia(hoje), fimDia(hoje)];
    if (nome === 'ontem') { const o = somaDias(hoje, -1); return [inicioDia(o), fimDia(o)]; }
    if (nome === '7') return [somaDias(inicioDia(hoje), -6), fimDia(hoje)];
    if (nome === '30') return [somaDias(inicioDia(hoje), -29), fimDia(hoje)];
    if (nome === 'mes') return [new Date(hoje.getFullYear(), hoje.getMonth(), 1), fimDia(hoje)];
    if (nome === 'mes-passado') return [new Date(hoje.getFullYear(), hoje.getMonth() - 1, 1), fimDia(new Date(hoje.getFullYear(), hoje.getMonth(), 0))];
    return null;
  }

  /* ---------- Carregar e somar ---------- */
  async function carregar(de, ate) {
    const meu = ++carregando;
    const form = el('[data-vd-datas]');
    form.de.value = iso(de); form.ate.value = iso(ate);
    el('[data-vd-titulo]').textContent = iso(de) === iso(ate) ? dataLonga(de) : `${dataLonga(de)} até ${dataLonga(ate)}`;
    ['[data-vd-produtos]', '[data-vd-dias]', '[data-vd-pagamentos]', '[data-vd-origem]'].forEach((s) => { el(s).innerHTML = '<p class="pn-vazio">Carregando…</p>'; });
    try {
      const r = await P.api('vendas', { de: de.getTime(), ate: ate.getTime() });
      if (meu !== carregando) return; // o usuário já escolheu outro período
      mostrar(r.pedidos || [], de, ate);
    } catch (e) {
      if (meu !== carregando) return;
      el('[data-vd-produtos]').innerHTML = `<p class="pn-vazio">Não foi possível carregar: ${u.escapar(e.message)}</p>`;
      ['[data-vd-dias]', '[data-vd-pagamentos]', '[data-vd-origem]'].forEach((s) => { el(s).innerHTML = ''; });
    }
  }

  const quando = (p) => Number(p.recebidoEm || p.data) || 0;
  const valor = (p) => Number(p.total) || 0;

  function linhas(lista, max) {
    if (!lista.length) return '<p class="pn-vazio">Nada neste período.</p>';
    const topo = Math.max(...lista.map((x) => x.barra || 0), 1);
    return lista.map((x) => `
      <div class="pn-vd-linha">
        <span>${u.escapar(x.nome)}</span><b>${u.escapar(x.valor)}</b>
        ${x.detalhe ? `<small>${u.escapar(x.detalhe)}</small>` : ''}
        ${x.barra !== undefined ? `<div class="pn-vd-barrinha"><i style="width:${Math.max(2, Math.round((x.barra / topo) * 100))}%"></i></div>` : ''}
      </div>`).join('') + (max && lista.length >= max ? '' : '');
  }

  function mostrar(pedidos, de, ate) {
    const validos = pedidos.filter((p) => p.status !== 'cancelado');
    const cancelados = pedidos.length - validos.length;
    const fat = validos.reduce((s, p) => s + valor(p), 0);
    el('[data-vd-n="pedidos"]').textContent = String(validos.length);
    el('[data-vd-n="faturamento"]').textContent = u.preco(fat);
    el('[data-vd-n="ticket"]').textContent = u.preco(validos.length ? fat / validos.length : 0);
    el('[data-vd-n="cancelados"]').textContent = String(cancelados);

    // Mais vendidos (quantidade e valor de cada produto)
    const prod = new Map();
    validos.forEach((p) => (p.itens || []).forEach((it) => {
      const nome = String(it.nome || 'Produto').trim();
      const chave = nome.toLowerCase();
      const x = prod.get(chave) || { nome, qtd: 0, total: 0 };
      x.qtd += Number(it.qtd) || 0;
      x.total += Number(it.valor) || (Number(it.unitario) || 0) * (Number(it.qtd) || 0);
      prod.set(chave, x);
    }));
    const produtos = [...prod.values()].sort((a, b) => b.qtd - a.qtd || b.total - a.total);
    el('[data-vd-produtos]').innerHTML = linhas(produtos.map((x) => ({ nome: `${x.qtd}x ${x.nome}`, valor: u.preco(x.total), barra: x.qtd })));

    // Por dia (todos os dias do período, mesmo os sem venda; no máximo 62 linhas)
    const porDia = new Map();
    validos.forEach((p) => {
      const k = iso(new Date(quando(p)));
      const x = porDia.get(k) || { n: 0, total: 0 };
      x.n++; x.total += valor(p);
      porDia.set(k, x);
    });
    const dias = [];
    for (let d = inicioDia(ate); d >= inicioDia(de) && dias.length < 62; d = somaDias(d, -1)) {
      const x = porDia.get(iso(d)) || { n: 0, total: 0 };
      dias.push({ nome: dataCurta(d), valor: u.preco(x.total), detalhe: `${x.n} pedido${x.n === 1 ? '' : 's'}`, barra: x.total });
    }
    el('[data-vd-dias]').innerHTML = linhas(dias);

    // Formas de pagamento
    const pag = new Map();
    validos.forEach((p) => {
      const nome = (P.textoPagamento ? P.textoPagamento(p) : p.pagamento) || 'Não informado';
      const x = pag.get(nome) || { n: 0, total: 0 };
      x.n++; x.total += valor(p);
      pag.set(nome, x);
    });
    el('[data-vd-pagamentos]').innerHTML = linhas([...pag.entries()].sort((a, b) => b[1].total - a[1].total)
      .map(([nome, x]) => ({ nome, valor: u.preco(x.total), detalhe: `${x.n} pedido${x.n === 1 ? '' : 's'}`, barra: x.total })));

    // Como pediram: site × balcão e entrega × retirada
    const grupos = [
      ['Pelo site', (p) => p.origem !== 'balcao'],
      ['No balcão', (p) => p.origem === 'balcao'],
      ['Entrega', (p) => p.tipo === 'entrega'],
      ['Retirada', (p) => p.tipo === 'retirada'],
      ['Consumo no balcão', (p) => p.tipo === 'balcao']
    ].map(([nome, f]) => {
      const l = validos.filter(f);
      const t = l.reduce((s, p) => s + valor(p), 0);
      return { nome, valor: u.preco(t), detalhe: `${l.length} pedido${l.length === 1 ? '' : 's'}`, barra: t, n: l.length };
    }).filter((x) => x.n > 0);
    el('[data-vd-origem]').innerHTML = linhas(grupos);
  }

  /* ---------- Controles ---------- */
  function escolher(nome) {
    periodo = nome;
    P.els('[data-vd-periodo]', tela()).forEach((b) => b.classList.toggle('is-ativo', b.dataset.vdPeriodo === nome));
    const r = intervalo(nome);
    if (r) carregar(r[0], r[1]);
  }
  tela().addEventListener('click', (e) => {
    const b = e.target.closest('[data-vd-periodo]');
    if (b) escolher(b.dataset.vdPeriodo);
  });
  el('[data-vd-datas]').addEventListener('submit', (e) => {
    e.preventDefault();
    const f = e.target;
    let de = deIso(f.de.value), ate = deIso(f.ate.value);
    if (isNaN(de) || isNaN(ate)) return;
    if (ate < de) [de, ate] = [ate, de];
    periodo = 'datas';
    P.els('[data-vd-periodo]', tela()).forEach((b) => b.classList.remove('is-ativo'));
    carregar(inicioDia(de), fimDia(ate));
  });

  P.abas.vendas = { abrir: () => { if (periodo === 'datas') { el('[data-vd-datas]').requestSubmit(); } else escolher(periodo); } };
})();
