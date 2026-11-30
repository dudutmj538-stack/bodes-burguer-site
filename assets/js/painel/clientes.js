/*
 * Aba Clientes: contas do site + quem já fez pedido (pelo celular).
 * Mensagem de promoção: o WhatsApp de cada cliente abre com o texto pronto.
 */
(function () {
  const P = window.Painel;
  const u = window.Site.util;
  const el = (s) => P.el(s, P.el('[data-pn-tela="clientes"]'));
  const CHAVE_MSG = 'bodes-loja-msg-promo';

  let clientes = [];
  let filtro = 'aceitam';
  let busca = '';

  async function carregar() {
    try {
      const r = await P.api('clientes');
      clientes = (r.clientes || []).sort((a, b) => (b.ultimo || 0) - (a.ultimo || 0) || String(a.nome).localeCompare(String(b.nome), 'pt-BR'));
      render();
    } catch (e) { el('[data-cl-lista]').innerHTML = `<p class="pn-vazio">Não foi possível carregar: ${u.escapar(e.message)}</p>`; }
  }

  function render() {
    const termo = P.semAcento(busca);
    const lista = clientes
      .filter((c) => (filtro === 'aceitam' ? c.promocoes : filtro === 'conta' ? c.conta : true))
      .filter((c) => !termo || P.semAcento([c.nome, c.telefone, c.bairro].join(' ')).includes(termo));
    const msg = el('[data-cl-msg]').value.trim();
    el('[data-cl-lista]').innerHTML = lista.length ? lista.map((c) => {
      const tel = String(c.telefone || '').replace(/\D/g, '').replace(/^55/, '');
      const link = `https://wa.me/55${tel}${msg ? '?text=' + encodeURIComponent(msg.replace(/\{nome\}/gi, String(c.nome || '').split(' ')[0])) : ''}`;
      return `
        <article class="pn-cl-item">
          <div class="pn-cl-item__avatar" aria-hidden="true">${u.escapar(String(c.nome || '?').trim().charAt(0).toUpperCase())}</div>
          <div class="pn-cl-item__info">
            <strong>${u.escapar(c.nome || 'Sem nome')}</strong>
            <span>${u.escapar(c.telefone || '')}${c.bairro ? ' · ' + u.escapar(P.tituloBairro(c.bairro)) : ''}</span>
            <span class="pn-cl-item__tags">
              ${c.conta ? '<em class="pn-tag pn-tag--site">Conta no site</em>' : ''}
              ${c.promocoes ? '<em class="pn-tag pn-tag--retirada">Aceita promoções</em>' : '<em class="pn-tag pn-tag--cinza">Não pediu promoções</em>'}
            </span>
          </div>
          <div class="pn-cl-item__numeros"><b>${c.pedidos}</b> ${c.pedidos === 1 ? 'pedido' : 'pedidos'}<small>${c.total ? u.preco(c.total) : ''}${c.ultimo ? ' · último ' + new Date(c.ultimo).toLocaleDateString('pt-BR') : ''}</small></div>
          ${tel.length >= 10 ? `<a class="botao botao--pequeno" href="${link}" target="_blank" rel="noopener">WhatsApp</a>` : ''}
        </article>`;
    }).join('') : `<p class="pn-vazio">${filtro === 'aceitam' ? 'Ninguém marcou que aceita promoções ainda. Os clientes escolhem isso ao criar a conta no site.' : 'Nenhum cliente encontrado.'}</p>`;
  }

  function iniciar() {
    const tela = P.el('[data-pn-tela="clientes"]');
    el('[data-cl-msg]').value = localStorage.getItem(CHAVE_MSG) || '';
    tela.addEventListener('click', (e) => {
      const f = e.target.closest('[data-cl-filtro]');
      if (!f) return;
      filtro = f.dataset.clFiltro;
      P.els('[data-cl-filtro]').forEach((b) => b.classList.toggle('is-ativo', b === f));
      render();
    });
    tela.addEventListener('input', (e) => {
      if (e.target.matches('[data-cl-busca]')) { busca = e.target.value.trim(); render(); }
      if (e.target.matches('[data-cl-msg]')) { localStorage.setItem(CHAVE_MSG, e.target.value); render(); }
    });
  }

  let iniciado = false;
  P.abas.clientes = { abrir() { if (!iniciado) { iniciar(); iniciado = true; } carregar(); } };
})();
