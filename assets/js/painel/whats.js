/*
 * WhatsApp da loja (Evolution API): a loja lê o QR code aqui e os avisos ao cliente saem sozinhos.
 * O servidor só oferece isso quando a Evolution está configurada na Vercel (rota whats).
 * Sem ela (ou desconectado), os avisos abrem o WhatsApp com a mensagem pronta, como antes.
 */
(function () {
  const P = window.Painel;
  const u = window.Site.util;
  const modal = P.el('[data-wa-modal]');
  const corpo = P.el('[data-wa-corpo]');
  const botao = P.el('[data-wa-abrir]');

  P.whats = { configurado: false, conectado: false };
  let timer = null;
  let qrDesde = 0;

  function atualizarBotao() {
    botao.hidden = false;
    botao.classList.toggle('is-conectado', P.whats.conectado);
    botao.textContent = P.whats.conectado ? 'WhatsApp conectado' : 'WhatsApp';
  }

  async function consultar(acao) {
    try {
      const r = await P.api('whats', { acao: acao || 'estado' });
      P.whats.configurado = !!r.configurado;
      P.whats.conectado = r.estado === 'open';
      atualizarBotao();
      return r;
    } catch (e) {
      // Servidor do PC (sem Evolution) ou sem internet: segue com o WhatsApp manual
      P.whats.configurado = false; P.whats.conectado = false;
      atualizarBotao();
      return { configurado: false };
    }
  }

  function tela(r) {
    if (!r.configurado) {
      corpo.innerHTML = `
        <strong class="pn-wa__estado">Avisos pelo WhatsApp: modo manual</strong>
        <p>Hoje, ao mudar a etapa do pedido, o WhatsApp do cliente abre com a mensagem pronta e você toca em <b>Enviar</b>.</p>
        <p>Para as mensagens irem sozinhas, o site precisa de um servidor de WhatsApp (Evolution API). Depois de configurado, é só ler um QR code aqui com o celular da loja.</p>`;
      return;
    }
    if (r.estado === 'open') {
      corpo.innerHTML = `
        <strong class="pn-wa__estado">✅ WhatsApp conectado</strong>
        <p>Os avisos de <b>em preparo</b>, <b>saiu para entrega</b> e <b>pronto para retirar</b> vão sozinhos para o cliente.</p>
        <button class="pn-mini pn-mini--perigo" type="button" data-wa-sair>Desconectar este WhatsApp</button>`;
      return;
    }
    if (r.qr) {
      corpo.innerHTML = `
        <strong class="pn-wa__estado">Leia o QR code com o celular da loja</strong>
        <img src="${u.escapar(r.qr)}" alt="QR code para conectar o WhatsApp">
        <ol>
          <li>Abra o WhatsApp no celular da loja.</li>
          <li>Toque em <b>⋮</b> (ou Configurações) e em <b>Dispositivos conectados</b>.</li>
          <li>Toque em <b>Conectar um dispositivo</b> e aponte para este código.</li>
        </ol>
        <p>O código muda a cada poucos segundos; esta tela atualiza sozinha.</p>`;
      return;
    }
    corpo.innerHTML = `
      <strong class="pn-wa__estado">${r.estado === 'erro' ? 'Servidor do WhatsApp fora do ar' : 'WhatsApp desconectado'}</strong>
      <p>${r.erro ? u.escapar(r.erro) + ' ' : ''}Enquanto isso, os avisos abrem o WhatsApp com a mensagem pronta para você enviar.</p>
      <button class="botao" type="button" data-wa-conectar>Conectar WhatsApp</button>`;
  }

  async function abrir() {
    modal.hidden = false;
    document.body.classList.add('pn-travado');
    corpo.innerHTML = '<p>Verificando…</p>';
    tela(await consultar('estado'));
  }
  function fechar() {
    modal.hidden = true;
    document.body.classList.remove('pn-travado');
    clearInterval(timer); timer = null;
  }

  async function conectar() {
    corpo.innerHTML = '<p>Gerando o QR code…</p>';
    const r = await consultar('conectar');
    tela(r);
    qrDesde = Date.now();
    clearInterval(timer);
    // Confere a conexão a cada 4 s e troca o QR a cada 25 s (até 3 minutos)
    timer = setInterval(async () => {
      if (modal.hidden) { clearInterval(timer); return; }
      const e = await consultar('estado');
      if (e.estado === 'open') { clearInterval(timer); tela(e); P.avisar('WhatsApp conectado! Os avisos agora vão sozinhos.'); return; }
      if (Date.now() - qrDesde > 180000) { clearInterval(timer); tela({ configurado: true, estado: 'close' }); return; }
      if ((Date.now() - qrDesde) % 25000 < 4000) tela(await consultar('conectar'));
    }, 4000);
  }

  botao.addEventListener('click', abrir);
  modal.addEventListener('click', async (e) => {
    if (e.target === modal || e.target.closest('[data-wa-fechar]')) { fechar(); return; }
    if (e.target.closest('[data-wa-conectar]')) { conectar(); return; }
    if (e.target.closest('[data-wa-sair]')) {
      if (!confirm('Desconectar o WhatsApp da loja? Os avisos voltam a abrir o WhatsApp para você enviar.')) return;
      corpo.innerHTML = '<p>Desconectando…</p>';
      tela(await consultar('desconectar'));
    }
  });

  // Ao entrar e a cada 2 minutos: sabe se os avisos podem ir sozinhos
  P.aoEntrar.push(() => { consultar('estado'); });
  setInterval(() => { if (P.token && !P.el('[data-pn-app]').hidden) consultar('estado'); }, 120000);

  // Aviso com link (quando o envio automático falha, a loja toca para abrir o WhatsApp)
  P.avisarComLink = function (texto, rotulo, href) {
    const a = P.el('[data-pn-aviso]');
    a.textContent = texto;
    const link = document.createElement('a');
    link.href = href; link.target = '_blank'; link.rel = 'noopener'; link.textContent = rotulo;
    a.appendChild(link);
    a.classList.add('is-visivel');
    clearTimeout(a._t);
    a._t = setTimeout(() => a.classList.remove('is-visivel'), 9000);
  };
})();
