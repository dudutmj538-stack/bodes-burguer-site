/*
 * Acompanhamento do status do pedido no site do cliente.
 *   - Guarda o pedido atual (id do servidor + cidade) no localStorage quando é enviado.
 *   - Mostra os passos (Aceito -> Em preparo -> Saiu/Pronto -> Concluído) na confirmação.
 *   - Mostra uma pílula flutuante quando o cliente volta ao site com um pedido em andamento.
 *   - Consulta api/pedido-status de tempos em tempos e atualiza, com animação.
 */
(function () {
  const Site = (window.Site = window.Site || {});
  const CHAVE = 'bodes-pedido-atual';
  const INTERVALO = 9000;          // ms entre consultas
  const VALIDADE = 3 * 3600 * 1000; // 3h: depois disso para de acompanhar

  function passosDe(tipo) {
    const entrega = tipo === 'entrega';
    return [
      { nome: 'Pedido aceito' },
      { nome: 'Em preparo' },
      { nome: entrega ? 'Saiu para entrega' : 'Pronto para retirar' },
      { nome: entrega ? 'Entregue' : 'Retirado' }
    ];
  }
  function indiceDe(status, tipo) {
    const ordem = tipo === 'entrega' ? ['novo', 'preparo', 'saiu', 'concluido'] : ['novo', 'preparo', 'pronto', 'concluido'];
    const i = ordem.indexOf(status);
    return i < 0 ? 0 : i;
  }
  const DICAS = {
    novo: 'A loja recebeu seu pedido e já vai começar. 🧾',
    preparo: 'Seu pedido está sendo preparado. 🍔',
    saiu: 'Saiu para entrega 🛵 Já já chega aí!',
    pronto: 'Seu pedido está pronto para retirar! 🎉',
    concluido: 'Pedido concluído. Obrigado pela preferência! 💛',
    cancelado: 'Este pedido foi cancelado. Fale com a loja em caso de dúvida.'
  };

  let timer = null, info = null;
  const el = {};

  const ler = () => { try { return JSON.parse(localStorage.getItem(CHAVE) || 'null'); } catch (e) { return null; } };
  const gravar = (o) => { try { localStorage.setItem(CHAVE, JSON.stringify(o)); } catch (e) {} };
  const limpar = () => { try { localStorage.removeItem(CHAVE); } catch (e) {} };

  function render(status) {
    if (!info) return;
    const tipo = info.tipo || 'retirada';
    const cancelado = status === 'cancelado';
    const idx = cancelado ? -1 : indiceDe(status, tipo);

    if (el.passos) {
      el.passos.innerHTML = passosDe(tipo).map((p, i) => {
        const estado = cancelado ? 'espera' : i < idx ? 'feito' : i === idx ? 'ativo' : 'espera';
        const marca = (i < idx && !cancelado) ? '<svg aria-hidden="true"><use href="#i-ok"/></svg>' : (i + 1);
        return `<li class="statusp__passo is-${estado}">
            <span class="statusp__ponto">${marca}</span>
            <span class="statusp__nome">${p.nome}</span>
          </li>`;
      }).join('');
      el.passos.classList.toggle('is-cancelado', cancelado);
      el.passos.style.setProperty('--ativo', String(Math.max(0, idx)));
    }
    if (el.dica) el.dica.textContent = DICAS[status] || '';
    if (el.caixa) el.caixa.removeAttribute('hidden');
    pilula(status);
  }

  function pilula(status) {
    if (!el.pilula) return;
    const tipo = info.tipo || 'retirada';
    const cancelado = status === 'cancelado';
    const fim = status === 'concluido' || cancelado;
    const nome = cancelado ? 'Pedido cancelado' : (passosDe(tipo)[indiceDe(status, tipo)] || {}).nome || 'Pedido aceito';
    if (el.pilFase) el.pilFase.textContent = nome;
    if (el.pilNum) el.pilNum.textContent = info.numero ? 'Pedido ' + info.numero : '';
    el.pilula.classList.toggle('is-fim', fim);
    el.pilula.classList.toggle('is-cancelado', cancelado);
    el.pilula.removeAttribute('hidden');
  }

  async function consultar() {
    if (!info) return;
    try {
      const r = await fetch('api/pedido-status', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: info.id, cidade: info.cidade }), cache: 'no-store'
      });
      const j = await r.json();
      if (!j || j.status == null) return; // ainda não encontrou; tenta de novo
      if (j.tipo && !info.tipo) { info.tipo = j.tipo; gravar(info); }
      if (j.numero && !info.numero) { info.numero = j.numero; gravar(info); }
      render(j.status);
      if (j.status === 'concluido' || j.status === 'cancelado') { parar(); setTimeout(limpar, 60000); }
    } catch (e) { /* silencioso */ }
  }

  function parar() { if (timer) { clearInterval(timer); timer = null; } }

  // Chamado quando um pedido é enviado. abrirConfirma: mostra o rastreador na tela de confirmação.
  function acompanhar(novo, abrirConfirma) {
    info = Object.assign({ data: Date.now(), tipo: 'retirada' }, novo);
    gravar(info);
    if (abrirConfirma && el.caixa) el.caixa.removeAttribute('hidden');
    render(novo.status || 'novo');
    parar();
    consultar();
    timer = setInterval(consultar, INTERVALO);
  }

  function iniciar() {
    el.caixa = document.querySelector('[data-status-pedido]');
    el.passos = document.querySelector('[data-status-passos]');
    el.dica = document.querySelector('[data-status-dica]');
    el.pilula = document.querySelector('[data-status-pilula]');
    el.pilFase = document.querySelector('[data-status-pilula-fase]');
    el.pilNum = document.querySelector('[data-status-pilula-num]');
    const fechar = document.querySelector('[data-status-pilula-fechar]');
    if (fechar) fechar.addEventListener('click', () => { if (el.pilula) el.pilula.setAttribute('hidden', ''); });

    // Ao voltar ao site: se há um pedido em andamento e recente, retoma o acompanhamento (pílula)
    const salvo = ler();
    if (salvo && salvo.id && (Date.now() - (salvo.data || 0) < VALIDADE)) {
      info = salvo;
      consultar();
      parar();
      timer = setInterval(consultar, INTERVALO);
    }
  }

  Site.statusPedido = { iniciar, acompanhar, parar };
})();
