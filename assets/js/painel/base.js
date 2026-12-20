/*
 * Painel da loja: base compartilhada pelas abas.
 *   - conversa com o servidor (rotas api/loja/*), entrada com a senha da loja e abas;
 *   - catálogo da loja = cardápio do site + mudanças salvas no painel (Site.cardapioLoja);
 *   - impressão da comanda completa.
 * Cada aba fica no seu arquivo: pedidos.js, balcao.js, cardapio.js, clientes.js.
 */
(function () {
  const Site = window.Site;
  const u = Site.util;
  const P = (window.Painel = {
    token: '',
    cidade: '',
    abas: {},       // nome -> { abrir() } registrado por cada aba
    aoEntrar: [],   // funções chamadas depois de entrar
    el: (s, raiz = document) => raiz.querySelector(s),
    els: (s, raiz = document) => [...raiz.querySelectorAll(s)]
  });

  /* ---------- Servidor ---------- */
  const ascii = (o) => JSON.stringify(o).replace(/[\u007f-￿]/g, (c) => '\\u' + c.charCodeAt(0).toString(16).padStart(4, '0'));
  P.api = async function (rota, dados = {}) {
    let r;
    try {
      r = await fetch('api/loja/' + rota, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: ascii({ ...dados, token: P.token, cidade: P.cidade }), cache: 'no-store' });
    } catch (e) { throw Object.assign(new Error('Sem conexão com o servidor da loja'), { semServidor: true }); }
    const tipo = r.headers.get('content-type') || '';
    if (!tipo.includes('json')) throw Object.assign(new Error('Sem conexão com o servidor da loja. Confira a internet e tente de novo.'), { semServidor: true });
    const j = await r.json();
    if (!r.ok) {
      if (r.status === 401 && rota !== 'entrar') P.sairLocal();
      throw Object.assign(new Error(j.erro || 'Erro'), { status: r.status });
    }
    return j;
  };

  P.avisar = function (texto) {
    const a = P.el('[data-pn-aviso]');
    a.textContent = texto;
    a.classList.add('is-visivel');
    clearTimeout(a._t);
    a._t = setTimeout(() => a.classList.remove('is-visivel'), 2800);
  };

  // "32,50" ou "32.50" -> 32.5
  P.numero = (t) => { const n = parseFloat(String(t || '').replace(/\s/g, '').replace(/\.(?=\d{3}(\D|$))/g, '').replace(',', '.')); return isFinite(n) ? Math.round(n * 100) / 100 : 0; };
  P.hojeISO = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
  P.semAcento = (t) => String(t || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  P.tituloBairro = (b) => String(b || '').replace(/(^|\s)(\p{L})/gu, (m, e, l) => e + l.toUpperCase());

  /* ---------- Catálogo da loja ---------- */
  // Mudanças salvas pelo painel (vêm de dados/cardapio-loja.js e são atualizadas a cada gravação)
  P.carregarLoja = function () {
    P.loja = JSON.parse(JSON.stringify(Site.cardapioLoja || {}));
    P.loja.produtos = P.loja.produtos || {};
    P.loja.faixa = P.loja.faixa || { ativo: false, texto: '' };
  };
  P.carregarLoja();

  // Escolhe a cidade do painel (cada cidade tem sua senha e seus pedidos)
  P.usarCidade = function (c) {
    Site.definirCidade(c);
    P.cidade = c;
    P.chaveToken = 'bodes-loja-token-' + c;
    P.token = localStorage.getItem(P.chaveToken) || '';
  };

  P.categorias = () => Site.cardapio.categorias.map((c) => ({ id: c.id, nome: c.nome }));

  // Lista completa para o painel: produtos do site + novos, com o estado de cada um
  P.produtos = function () {
    const lista = [];
    const hoje = P.hojeISO();
    Site.cardapio.categorias.forEach((cat) => cat.itens.forEach((base) => {
      const o = P.loja.produtos[base.id] || {};
      lista.push(montar(base.id, { ...base, categoria: cat.id }, o, hoje, false));
    }));
    Object.entries(P.loja.produtos).forEach(([id, o]) => { if (o.novo) lista.push(montar(Number(id), { categoria: o.categoria }, o, hoje, true)); });
    return lista;
  };
  function montar(id, base, o, hoje, novo) {
    const v = (c) => (o[c] !== undefined && o[c] !== null && o[c] !== '' ? o[c] : base[c]);
    const preco = Number(v('preco')) || 0;
    const promo = Number(o.promo) > 0 && Number(o.promo) < preco ? Number(o.promo) : 0;
    return {
      id, novo,
      nome: v('nome') || 'Produto', descricao: v('descricao') || '', foto: v('foto') || '',
      categoria: o.categoria || base.categoria, preco, promo, precoVenda: promo || preco,
      maisVendido: o.maisVendido !== undefined ? !!o.maisVendido : !!base.maisVendido,
      adicionais: o.adicionais !== undefined ? !!o.adicionais : !!base.adicionais,
      removido: !!o.removido,
      pausa: o.pausa === 'sempre' ? 'sempre' : o.pausa === hoje ? 'hoje' : '',
      disponivel: !o.removido && o.pausa !== 'sempre' && o.pausa !== hoje
    };
  }
  P.produto = (id) => P.produtos().find((p) => p.id === Number(id));

  // Grava as mudanças do cardápio (o site passa a mostrar na hora)
  P.salvarLoja = async function () {
    await P.api('cardapio', { dadosTexto: JSON.stringify(P.loja) });
    Site.cardapioLoja = JSON.parse(JSON.stringify(P.loja));
  };

  /* ---------- Formas de pagamento ---------- */
  P.nomePag = (p) => (/pix/i.test(p) ? 'PIX' : /dinheiro/i.test(p) ? 'Dinheiro' : /d[ée]bito/i.test(p) ? 'Débito' : /cr[ée]dito/i.test(p) ? 'Crédito' : p || '');
  P.textoPagamento = (p) => {
    if (Array.isArray(p.pagamentos) && p.pagamentos.length) return p.pagamentos.map((x) => `${P.nomePag(x.forma)} ${u.preco(x.valor)}`).join(' + ');
    return P.nomePag(p.pagamento);
  };

  /* ---------- Bloco de pagamento (Balcão e "como foi pago" em Pedidos) ---------- */
  // P.criarPagamento(caixa, () => total) desenha: 4 formas, dividir em 2, dinheiro recebido e troco.
  const FORMAS = ['Dinheiro', 'PIX', 'Débito', 'Crédito'];
  P.criarPagamento = function (caixa, pegarTotal) {
    const botoes = (n) => FORMAS.map((f) => `<button type="button" data-valor="${f}">${f}</button>`).join('');
    caixa.innerHTML = `
      <div class="pn-segmento pn-segmento--4" data-pg-forma="1">${botoes(1)}</div>
      <label class="pn-check"><input type="checkbox" data-pg-dividir> Dividir em 2 formas de pagamento</label>
      <div class="pn-bl-divisao" data-pg-divisao hidden>
        <label class="pn-bl-valor"><span>Valor na 1ª forma</span><input class="pn-input" inputmode="decimal" placeholder="0,00" data-pg-valor1></label>
        <span class="pn-bl-legenda">2ª forma <b data-pg-valor2>R$ 0,00</b></span>
        <div class="pn-segmento pn-segmento--4" data-pg-forma="2">${botoes(2)}</div>
      </div>
      <label class="pn-bl-valor" data-pg-recebido-campo hidden><span>Dinheiro recebido <small>para calcular o troco</small></span><input class="pn-input" inputmode="decimal" placeholder="0,00" data-pg-recebido></label>
      <p class="pn-bl-troco" data-pg-troco hidden></p>`;
    const q = (s) => caixa.querySelector(s);
    const st = { forma1: '', forma2: '', dividir: false };
    const marcar = (n, v) => q(`[data-pg-forma="${n}"]`).querySelectorAll('[data-valor]').forEach((b) => b.classList.toggle('is-ativo', b.dataset.valor === v));

    function contas() {
      const total = Math.round((Number(pegarTotal()) || 0) * 100) / 100;
      let v1 = total, v2 = 0;
      if (st.dividir) { v1 = Math.min(total, Math.max(0, P.numero(q('[data-pg-valor1]').value))); v2 = Math.round((total - v1) * 100) / 100; }
      const emDinheiro = (st.forma1 === 'Dinheiro' ? v1 : 0) + (st.dividir && st.forma2 === 'Dinheiro' ? v2 : 0);
      const recebido = P.numero(q('[data-pg-recebido]').value);
      const troco = emDinheiro > 0 && recebido > emDinheiro ? Math.round((recebido - emDinheiro) * 100) / 100 : 0;
      return { total, v1, v2, emDinheiro, recebido, troco };
    }
    function atualizar() {
      const c = contas();
      q('[data-pg-valor2]').textContent = u.preco(c.v2);
      q('[data-pg-recebido-campo]').hidden = !(c.emDinheiro > 0);
      const t = q('[data-pg-troco]');
      t.hidden = !(c.emDinheiro > 0 && c.recebido > 0);
      t.textContent = c.recebido >= c.emDinheiro ? `Troco: ${u.preco(c.troco)}` : `Faltam ${u.preco(c.emDinheiro - c.recebido)} em dinheiro`;
      t.classList.toggle('is-falta', c.recebido > 0 && c.recebido < c.emDinheiro);
    }
    caixa.addEventListener('click', (e) => {
      const b = e.target.closest('[data-pg-forma] [data-valor]');
      if (!b) return;
      const n = b.parentElement.dataset.pgForma;
      st['forma' + n] = b.dataset.valor;
      marcar(n, b.dataset.valor);
      atualizar();
    });
    caixa.addEventListener('input', atualizar);
    caixa.addEventListener('change', (e) => {
      if (!e.target.matches('[data-pg-dividir]')) return;
      st.dividir = e.target.checked;
      q('[data-pg-divisao]').hidden = !st.dividir;
      if (!st.dividir) { st.forma2 = ''; marcar(2, ''); }
      atualizar();
    });
    return {
      atualizar,
      validar() {
        const c = contas();
        if (!st.forma1) return 'Escolha a forma de pagamento.';
        if (st.dividir) {
          if (!(c.v1 > 0 && c.v1 < c.total)) return 'No pagamento dividido, digite um valor da 1ª forma menor que o total.';
          if (!st.forma2) return 'Escolha a 2ª forma de pagamento.';
        }
        if (c.emDinheiro > 0 && c.recebido > 0 && c.recebido < c.emDinheiro) return 'O dinheiro recebido é menor que o valor em dinheiro.';
        return '';
      },
      dados() {
        const c = contas();
        const pagamentos = st.dividir ? [{ forma: st.forma1, valor: c.v1 }, { forma: st.forma2, valor: c.v2 }] : [{ forma: st.forma1, valor: c.total }];
        return { pagamentos, pagamento: pagamentos.map((x) => x.forma).join(' + '), recebido: c.recebido || 0, troco: c.troco || 0, pago: true };
      },
      // Começa com a forma que o cliente escolheu no site (ex.: "PIX (chave...)" -> PIX)
      sugerir(texto) { const f = P.nomePag(texto); if (FORMAS.includes(f)) { st.forma1 = f; marcar(1, f); atualizar(); } },
      limpar() {
        Object.assign(st, { forma1: '', forma2: '', dividir: false });
        marcar(1, ''); marcar(2, '');
        q('[data-pg-dividir]').checked = false; q('[data-pg-divisao]').hidden = true;
        q('[data-pg-valor1]').value = ''; q('[data-pg-recebido]').value = '';
        atualizar();
      }
    };
  };

  /* ---------- Janela "Como foi pago?" ---------- */
  P.perguntarPagamento = function (p) {
    return new Promise((resolver) => {
      const caixa = document.createElement('div');
      caixa.className = 'pn-modal';
      caixa.innerHTML = `
        <div class="pn-modal__caixa" role="dialog" aria-modal="true" aria-label="Como foi pago">
          <header class="pn-modal__topo"><h2>Como foi pago? <small>${u.escapar(p.numero || '')}</small></h2><button class="pn-mini" type="button" data-x>Fechar</button></header>
          <div class="pn-modal__corpo">
            <p class="pn-pg-total">Total do pedido <b>${u.preco(p.total || 0)}</b></p>
            ${p.pagamento ? `<p class="pn-sub">O cliente escolheu: ${u.escapar(P.textoPagamento(p))}${p.troco ? ` (troco ${isNaN(Number(p.troco)) ? 'p/ R$ ' + u.escapar(p.troco) : u.preco(Number(p.troco))})` : ''}</p>` : ''}
            <div class="pn-pag" data-pg></div>
            <p class="pn-erro" data-erro hidden></p>
          </div>
          <footer class="pn-modal__rodape">
            <button class="pn-mini" type="button" data-pular>Concluir sem registrar</button>
            <button class="botao" type="button" data-ok>Confirmar pagamento</button>
          </footer>
        </div>`;
      document.body.appendChild(caixa);
      const pg = P.criarPagamento(caixa.querySelector('[data-pg]'), () => p.total || 0);
      pg.sugerir(p.pagamento || '');
      const fim = (v) => { caixa.remove(); resolver(v); };
      caixa.addEventListener('click', (e) => {
        if (e.target === caixa || e.target.closest('[data-x]')) return fim(null);
        if (e.target.closest('[data-pular]')) return fim({});
        if (e.target.closest('[data-ok]')) {
          const erro = pg.validar();
          const pe = caixa.querySelector('[data-erro]');
          pe.textContent = erro; pe.hidden = !erro;
          if (!erro) fim(pg.dados());
        }
      });
    });
  };

  /* ---------- Comanda (impressão) ---------- */
  P.imprimir = function (p) {
    if (!p) return;
    const cfg = Site.config;
    const quando = new Date(p.recebidoEm || p.data || Date.now());
    const linha = (esq, dir = '', classe = '') => `<div class="l ${classe}"><span>${esq}</span><span>${dir}</span></div>`;
    const itens = (p.itens || []).map((it) => {
      const prod = P.produto(it.id);
      const valor = it.valor !== undefined ? it.valor : (prod ? prod.precoVenda : 0) * it.qtd;
      const ads = Object.entries(it.adicionais || {}).filter(([, n]) => n > 0).map(([id, n]) => {
        const a = u.adicional(id);
        // O valor do item já inclui os adicionais: aqui só lista o que vai junto
        return a ? linha(`&nbsp;&nbsp;+ ${n}x ${u.escapar(a.nome)}`, `(${u.preco(a.preco * n)} cada)`, 'pequena') : '';
      }).join('');
      return linha(`<b>${it.qtd}x ${u.escapar(it.nome)}</b>`, u.preco(valor)) + ads + (it.obs ? `<div class="obs">Obs.: ${u.escapar(it.obs)}</div>` : '');
    }).join('');
    const subtotal = p.subtotal !== undefined ? p.subtotal : (p.itens || []).reduce((s, it) => s + (it.valor || 0), 0);
    const tipo = p.tipo === 'retirada' ? 'RETIRADA NA LOJA' : p.tipo === 'balcao' ? 'BALCÃO' : 'ENTREGA';
    const pagamentos = Array.isArray(p.pagamentos) && p.pagamentos.length
      ? p.pagamentos.map((x) => linha(P.nomePag(x.forma), u.preco(x.valor))).join('')
      : linha(P.nomePag(p.pagamento), u.preco(p.total || 0));
    const html = `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><title>Pedido ${u.escapar(p.numero || '')}</title>
      <style>
        @page { size: 80mm auto; margin: 4mm; }
        * { box-sizing: border-box; }
        body { width: 72mm; margin: 0 auto; font: 12px/1.35 'Courier New', monospace; color: #000; }
        .c { text-align: center; } h1 { margin: 0; font-size: 18px; letter-spacing: 1px; } h2 { margin: 6px 0 2px; font-size: 15px; }
        .sep { border-top: 1px dashed #000; margin: 6px 0; } .l { display: flex; justify-content: space-between; gap: 8px; }
        .l span:last-child { white-space: nowrap; } .pequena { font-size: 11px; } .obs { padding-left: 12px; font-size: 11px; }
        .total { font-size: 16px; font-weight: bold; } .tipo { font-size: 14px; font-weight: bold; border: 1px solid #000; padding: 2px 6px; display: inline-block; }
      </style></head><body>
      <div class="c">
        <h1>${u.escapar(cfg.nome.toUpperCase())}</h1>
        <div>${u.escapar(cfg.slogan || '')}</div>
        <div>${u.escapar(cfg.endereco.linha1)} · ${u.escapar(cfg.endereco.linha2)}</div>
        <div>WhatsApp ${u.escapar(cfg.whatsappExibicao)}${cfg.instagram ? ' · @' + u.escapar(cfg.instagram) : ''}</div>
      </div>
      <div class="sep"></div>
      <div class="c"><h2>PEDIDO ${u.escapar(p.numero || '')}</h2>
        <div>${quando.toLocaleDateString('pt-BR')} ${quando.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })} · ${p.origem === 'balcao' ? 'Balcão' : 'Site'}</div>
        <div style="margin-top:4px"><span class="tipo">${tipo}</span></div></div>
      <div class="sep"></div>
      ${p.cliente ? `<div>Cliente: <b>${u.escapar(p.cliente)}</b></div>` : ''}
      ${p.telefone ? `<div>Celular: ${u.escapar(p.telefone)}</div>` : ''}
      ${p.tipo === 'entrega' ? `<div>Bairro: <b>${u.escapar(P.tituloBairro(p.bairro))}</b></div><div>Endereço: ${u.escapar(p.endereco || '')}</div>` : ''}
      <div class="sep"></div>
      ${itens}
      <div class="sep"></div>
      ${linha('Subtotal', u.preco(subtotal))}
      ${p.tipo === 'entrega' ? linha('Taxa de entrega', u.preco(p.taxa || 0)) : ''}
      ${p.embalagem ? linha('Embalagem', u.preco(p.embalagemValor !== undefined ? p.embalagemValor : Site.cardapio.embalagem.preco)) : ''}
      ${linha('TOTAL', u.preco(p.total || 0), 'total')}
      <div class="sep"></div>
      <div><b>Pagamento</b></div>
      ${pagamentos}
      ${p.troco ? linha('Troco', isNaN(Number(p.troco)) ? 'p/ R$ ' + u.escapar(p.troco) : u.preco(Number(p.troco))) : ''}
      ${p.obs ? `<div class="sep"></div><div><b>Obs. do pedido:</b> ${u.escapar(p.obs)}</div>` : ''}
      <div class="sep"></div>
      <div class="c">Obrigado pela preferência!</div>
      <script>window.onload = function () { window.print(); setTimeout(function () { window.close(); }, 300); };<\/script>
      </body></html>`;
    const w = window.open('', '_blank', 'width=420,height=700');
    if (!w) { P.avisar('Libere as janelas pop-up deste site para imprimir'); return; }
    w.document.open(); w.document.write(html); w.document.close();
  };

  /* ---------- Entrada ---------- */
  P.sairLocal = function () { P.token = ''; if (P.chaveToken) localStorage.removeItem(P.chaveToken); P.mostrarEntrada(); };

  P.mostrarEntrada = async function () {
    P.el('[data-pn-app]').hidden = true;
    P.el('[data-pn-entrar]').hidden = false;
    try {
      const e = await P.api('estado');
      if (!e.temSenha) {
        P.el('[data-pn-entrar-texto]').textContent = 'Primeiro acesso: crie a senha da loja (mínimo 6 caracteres). Guarde bem, ela protege os pedidos.';
        P.el('[data-pn-entrar-rotulo]').textContent = 'Nova senha da loja';
        P.el('[data-pn-entrar-botao]').textContent = 'Criar senha e entrar';
      }
    } catch (e) { erroEntrada(e.message); }
    P.el('[data-pn-form-entrar] input').focus();
  };
  function erroEntrada(t) { const p = P.el('[data-pn-erro]'); p.textContent = t; p.hidden = !t; }

  P.el('[data-pn-form-entrar]').addEventListener('submit', async (e) => {
    e.preventDefault();
    const senha = e.target.senha.value;
    if (senha.length < 6) return erroEntrada('A senha da loja tem pelo menos 6 caracteres.');
    try {
      const r = await P.api('entrar', { senha });
      P.token = r.token;
      localStorage.setItem(P.chaveToken, P.token);
      e.target.reset();
      erroEntrada('');
      P.abrirPainel();
    } catch (err) { erroEntrada(err.status === 401 ? 'Senha da loja errada.' : err.message); }
  });

  P.el('[data-pn-sair]').addEventListener('click', async () => {
    try { await P.api('sair'); } catch (e) { /* sai mesmo sem conexão */ }
    P.sairLocal();
  });

  /* ---------- Alterar senha ---------- */
  function montarTrocaSenha() {
    const modal = P.el('[data-senha-modal]');
    if (!modal) return;
    const form = P.el('[data-senha-form]', modal);
    const aviso = P.el('[data-senha-aviso]', modal);
    const mostrarAviso = (t) => { aviso.textContent = t || ''; aviso.hidden = !t; };
    const fechar = () => { modal.hidden = true; form.reset(); mostrarAviso(''); };
    const abrir = () => {
      const rot = window.Site.rotuloCidade || {};
      const nome = rot[P.cidade] || P.cidade || '';
      const alvo = P.el('[data-senha-cidade]', modal); if (alvo) alvo.textContent = nome;
      form.reset(); mostrarAviso(''); modal.hidden = false;
      const primeiro = P.el('input[name=atual]', modal); if (primeiro) primeiro.focus();
    };
    const botao = P.el('[data-pn-trocar-senha]');
    if (botao) botao.addEventListener('click', abrir);
    P.el('[data-senha-cancelar]', modal).addEventListener('click', fechar);
    modal.addEventListener('click', (e) => { if (e.target === modal) fechar(); });
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const atual = form.atual.value;
      const nova = form.nova.value;
      const nova2 = form.nova2.value;
      if (nova.length < 6) { mostrarAviso('A nova senha precisa de pelo menos 6 caracteres.'); return; }
      if (nova !== nova2) { mostrarAviso('As duas novas senhas não são iguais.'); return; }
      const btn = P.el('[data-senha-salvar]', modal); btn.disabled = true;
      try {
        await P.api('trocar-senha', { senhaAtual: atual, senhaNova: nova });
        fechar();
        P.avisar('Senha alterada com sucesso.');
      } catch (err) {
        mostrarAviso((err.status === 403 || err.status === 401) ? 'A senha atual está errada.' : (err.message || 'Não deu para alterar a senha.'));
      } finally { btn.disabled = false; }
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', montarTrocaSenha);
  else montarTrocaSenha();

  P.abrirPainel = function () {
    P.el('[data-pn-entrar]').hidden = true;
    P.el('[data-pn-app]').hidden = false;
    P.aoEntrar.forEach((fn) => fn());
    P.trocarAba(P.abaAtual || 'pedidos');
  };

  /* ---------- Abas ---------- */
  P.trocarAba = function (nome) {
    P.abaAtual = nome;
    P.els('[data-pn-aba]').forEach((b) => b.classList.toggle('is-ativa', b.dataset.pnAba === nome));
    P.els('[data-pn-tela]').forEach((t) => { t.hidden = t.dataset.pnTela !== nome; });
    if (P.abas[nome] && P.abas[nome].abrir) P.abas[nome].abrir();
    window.scrollTo(0, 0);
  };
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-pn-aba]');
    if (b) P.trocarAba(b.dataset.pnAba);
  });
})();
