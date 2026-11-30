/*
 * Conta do cliente (opcional): ninguém precisa entrar para comprar.
 * Quem entra tem nome, celular, endereços e pedidos anteriores guardados,
 * e a finalização do pedido já vem preenchida.
 *
 * As contas ficam salvas no computador da loja, pelo servidor do site
 * (ferramentas/api-clientes.ps1 -> clientes/contas.json): a mesma conta funciona
 * no computador e no celular. Login = celular + senha de 4 números.
 * O navegador guarda só a sessão (celular + token) e uma cópia da conta para abrir rápido.
 * Sem servidor (ex.: arquivo aberto direto), cai para o modo local: salva só neste navegador.
 */
(function () {
  const Site = (window.Site = window.Site || {});
  const CHAVE_SESSAO = 'bodes-sessao-v2';   // { telefone, token, local? }
  const CHAVE_CACHE = 'bodes-conta-cache-v2';
  const CHAVE_LOCAIS = 'bodes-contas-locais-v2'; // só no modo sem servidor
  const ouvintes = [];
  let el = {};
  let visao = 'perfil'; // perfil | endereco
  let conta = null;     // conta em memória

  /* ================= Dados ================= */
  const ler = (k, padrao) => { try { return JSON.parse(localStorage.getItem(k)) ?? padrao; } catch (e) { return padrao; } };
  const gravar = (k, v) => { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* navegação privada */ } };
  const digitos = (t) => String(t || '').replace(/\D/g, '');
  const sessao = () => ler(CHAVE_SESSAO, null);

  // O corpo vai só com caracteres ASCII (acentos viram \uXXXX), como o servidor espera
  const ascii = (obj) => JSON.stringify(obj).replace(/[\u007f-￿]/g, (c) => '\\u' + c.charCodeAt(0).toString(16).padStart(4, '0'));

  async function api(rota, dados) {
    let r;
    try {
      r = await fetch('api/' + rota, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: ascii(dados), cache: 'no-store' });
    } catch (e) { const x = new Error('sem-servidor'); x.semServidor = true; throw x; }
    const tipo = r.headers.get('content-type') || '';
    if (!tipo.includes('json')) { const x = new Error('sem-servidor'); x.semServidor = true; throw x; }
    const json = await r.json();
    if (!r.ok) { const x = new Error(json.erro || 'erro'); x.status = r.status; x.dados = json; throw x; }
    return json;
  }

  function atual() { return conta; }

  function definirConta(c, s) {
    conta = c;
    gravar(CHAVE_CACHE, c);
    if (s !== undefined) gravar(CHAVE_SESSAO, s);
    avisarMudanca();
  }

  // Salva no servidor (ou neste navegador, no modo local)
  function salvarConta() {
    gravar(CHAVE_CACHE, conta);
    avisarMudanca();
    const s = sessao();
    if (!s) return Promise.resolve();
    if (s.local) {
      const locais = ler(CHAVE_LOCAIS, {});
      locais[s.telefone] = { ...(locais[s.telefone] || {}), conta };
      gravar(CHAVE_LOCAIS, locais);
      return Promise.resolve();
    }
    return api('salvar', { telefone: s.telefone, token: s.token, contaTexto: JSON.stringify(conta) })
      .catch((e) => { console.error('Conta não salva', e); Site.util.avisar('Não foi possível salvar na conta agora'); });
  }

  function avisarMudanca() {
    atualizarGatilhos();
    ouvintes.forEach((fn) => { try { fn(conta); } catch (e) { console.error(e); } });
    if (el.painel && el.painel.classList.contains('is-aberto')) render();
  }

  // Entrar: celular + senha. Se a conta não existir, pede o nome e cria.
  async function entrar({ telefone, senha, nome, email, promocoes }) {
    const tel = digitos(telefone);
    try {
      const r = await api('entrar', { telefone: tel, senha, nome, email, promocoes: !!promocoes, telefoneExibicao: formatarTel(tel) });
      definirConta(normalizar(r.conta), { telefone: tel, token: r.token });
      return { conta, nova: !!nome };
    } catch (e) {
      if (!e.semServidor) throw e;
      // Modo local (sem servidor)
      const locais = ler(CHAVE_LOCAIS, {});
      const reg = locais[tel];
      if (reg) {
        if (reg.senha !== senha) { const x = new Error('Senha errada para este celular'); x.status = 401; throw x; }
      } else {
        if (!nome) { const x = new Error('Conta não encontrada'); x.status = 404; x.dados = { precisaNome: true }; throw x; }
        locais[tel] = { senha, conta: normalizar({ nome, telefone: formatarTel(tel), email: email || '', enderecos: [], pedidos: [], criadaEm: Date.now() }) };
        gravar(CHAVE_LOCAIS, locais);
      }
      definirConta(locais[tel].conta, { telefone: tel, local: true });
      return { conta, nova: !reg };
    }
  }

  function sair() {
    const s = sessao();
    if (s && !s.local) api('sair', { telefone: s.telefone, token: s.token }).catch(() => {});
    gravar(CHAVE_SESSAO, null);
    gravar(CHAVE_CACHE, null);
    visao = 'perfil';
    conta = null;
    avisarMudanca();
  }

  // Ao abrir o site: mostra a cópia salva e confirma com o servidor (traz o que mudou em outro aparelho)
  async function restaurar() {
    const s = sessao();
    if (!s) return;
    const cache = ler(CHAVE_CACHE, null);
    if (cache) { conta = normalizar(cache); atualizarGatilhos(); }
    if (s.local) { const reg = ler(CHAVE_LOCAIS, {})[s.telefone]; if (reg) definirConta(normalizar(reg.conta)); return; }
    try {
      const r = await api('conta', { telefone: s.telefone, token: s.token });
      definirConta(normalizar(r.conta));
    } catch (e) {
      if (e.status === 401) { sair(); Site.util.avisar('Sua sessão expirou. Entre de novo na conta.'); }
      // sem servidor: segue com a cópia salva
    }
  }

  function normalizar(c) {
    c = c || {};
    c.enderecos = Array.isArray(c.enderecos) ? c.enderecos : c.enderecos ? [c.enderecos] : [];
    c.pedidos = Array.isArray(c.pedidos) ? c.pedidos : c.pedidos ? [c.pedidos] : [];
    c.pedidos.forEach((p) => { p.itens = Array.isArray(p.itens) ? p.itens : p.itens ? [p.itens] : []; });
    return c;
  }

  function formatarTel(t) {
    const d = digitos(t).slice(-11);
    if (d.length === 11) return `(${d.slice(0, 2)}) ${d.slice(2, 3)} ${d.slice(3, 7)}-${d.slice(7)}`;
    if (d.length === 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
    return t;
  }
  const iniciais = (nome) => String(nome || '').trim().split(/\s+/).slice(0, 2).map((p) => p[0] || '').join('').toUpperCase();

  // Usado pela finalização do pedido
  function adicionarEndereco(end) {
    if (!conta) return;
    const igual = conta.enderecos.find((e) => e.bairro === end.bairro && (e.endereco || '').toLowerCase() === end.endereco.toLowerCase());
    if (igual) { Object.assign(igual, end, { id: igual.id, apelido: igual.apelido }); conta.padrao = igual.id; }
    else {
      const novo = { ...end, id: 'e' + Date.now().toString(36), apelido: end.apelido || (conta.enderecos.length ? 'Endereço ' + (conta.enderecos.length + 1) : 'Casa') };
      conta.enderecos.push(novo);
      conta.padrao = novo.id;
    }
    return salvarConta();
  }
  function registrarPedido(pedido) {
    if (!conta) return false;
    conta.pedidos.unshift(pedido);
    conta.pedidos = conta.pedidos.slice(0, 30);
    salvarConta();
    return true;
  }
  function atualizarDados(dados) {
    if (!conta) return;
    Object.assign(conta, dados);
    return salvarConta();
  }

  // Registro de todos os pedidos enviados (com ou sem conta), para a loja
  function registrarNaLoja(pedido) { return api('pedido', { pedido }).catch(() => {}); }

  /* ================= Interface ================= */
  function atualizarGatilhos() {
    const conta = atual();
    // Sem nome nem inicial no topo: só o estado (entrou ou não)
    document.querySelectorAll('.conta-gatilho').forEach((b) => {
      b.classList.toggle('is-logado', !!conta);
      b.setAttribute('aria-label', conta ? 'Minha conta' : 'Entrar na conta (opcional)');
    });
    document.querySelectorAll('[data-conta-texto]').forEach((t) => { t.textContent = conta ? 'Minha conta' : 'Entrar'; });
    document.querySelectorAll('[data-conta-menu]').forEach((b) => { b.textContent = conta ? 'Minha conta' : 'Entrar na conta'; });
  }

  function travarRolagem() {
    document.body.classList.toggle('trava-rolagem', !!document.querySelector('.painel.is-aberto, .modal.is-aberto, .raiox.is-aberto'));
  }
  function abrir() {
    document.body.classList.remove('menu-aberto');
    render();
    el.painel.classList.add('is-aberto');
    el.painel.removeAttribute('inert');
    el.painel.setAttribute('aria-hidden', 'false');
    travarRolagem();
    el.painel._origemFoco = document.activeElement;
    setTimeout(() => (el.painel.querySelector('input') || el.painel.querySelector('[data-fechar]'))?.focus({ preventScroll: true }), 80);
  }
  function fechar() {
    if (!el.painel.classList.contains('is-aberto')) return;
    el.painel.classList.remove('is-aberto');
    el.painel.setAttribute('inert', '');
    el.painel.setAttribute('aria-hidden', 'true');
    travarRolagem();
    el.painel._origemFoco?.focus?.({ preventScroll: true });
  }

  function opcoesBairro(selecionado) {
    const u = Site.util;
    return '<option value="">Selecione o bairro</option>' + Site.config.bairros.slice().sort((a, b) => a[0].localeCompare(b[0], 'pt-BR'))
      .map(([nome, taxa]) => `<option value="${u.escapar(nome)}"${nome === selecionado ? ' selected' : ''}>${u.escapar(nome)} · ${u.preco(taxa)}</option>`).join('');
  }

  function render() {
    const u = Site.util;
    const conta = atual();
    if (!conta) {
      el.corpo.innerHTML = `
        <div class="conta-entrar">
          <p class="conta-entrar__selo">Opcional</p>
          <h3 class="conta-entrar__titulo">Peça mais rápido da próxima vez</h3>
          <p class="conta-entrar__texto">Entre com seu celular para guardar seus endereços e pedidos, no computador e no celular. Você <b>não precisa de conta</b> para comprar.</p>
          <form class="conta-form" data-conta-entrar novalidate>
            <label class="campo"><span class="campo__rotulo">Celular (WhatsApp)</span><input class="campo__entrada" name="telefone" type="tel" inputmode="tel" autocomplete="tel" placeholder="(24) 9 0000-0000" data-mascara-tel required></label>
            <div class="campo"><label class="campo__rotulo" for="conta-senha">Senha de 4 números</label><div class="conta-senha"><input class="campo__entrada" id="conta-senha" name="senha" type="password" inputmode="numeric" autocomplete="off" maxlength="4" pattern="[0-9]*" placeholder="••••" required><button type="button" class="conta-senha__ver" data-conta-ver-senha aria-pressed="false">Mostrar</button></div></div>
            <div data-conta-nome-campo hidden class="conta-form"><label class="campo"><span class="campo__rotulo">Seu nome <small>primeira vez aqui: vamos criar sua conta</small></span><input class="campo__entrada" name="nome" autocomplete="name" placeholder="Como devemos te chamar?"></label><label class="ck-check"><input type="checkbox" name="promocoes" value="sim" checked><span>Quero receber promoções no WhatsApp</span></label></div>
            <p class="conta-erro" data-conta-erro hidden></p>
            <button class="botao botao--largo" type="submit" data-conta-botao>Entrar</button>
            <p class="conta-nota">Primeira vez? Digite seu celular e crie uma senha de 4 números.</p>
          </form>
          <ul class="conta-vantagens">
            <li><b>Endereços salvos</b><span>Escolha onde entregar com um toque.</span></li>
            <li><b>Pedidos anteriores</b><span>Repita o seu lanche preferido.</span></li>
            <li><b>Dados preenchidos</b><span>A finalização do pedido já vem pronta.</span></li>
          </ul>
        </div>`;
      return;
    }

    if (visao === 'endereco') {
      el.corpo.innerHTML = `
        <button class="botao-voltar" type="button" data-conta-visao="perfil"><svg aria-hidden="true"><use href="#i-seta"/></svg>Voltar</button>
        <h3 class="conta-secao__titulo">Novo endereço</h3>
        <form class="conta-form" data-conta-endereco novalidate>
          <label class="campo"><span class="campo__rotulo">Nome do endereço</span><input class="campo__entrada" name="apelido" placeholder="Casa, Trabalho..." value="${conta.enderecos.length ? '' : 'Casa'}"></label>
          <label class="campo"><span class="campo__rotulo">Bairro</span><select class="campo__entrada" name="bairro" required>${opcoesBairro('')}</select></label>
          <label class="campo"><span class="campo__rotulo">Rua e número</span><input class="campo__entrada" name="endereco" autocomplete="street-address" placeholder="Ex.: Rua Dr. Mario Ramos, 100" required></label>
          <div class="checkout__dupla">
            <label class="campo"><span class="campo__rotulo">Complemento <small>opcional</small></span><input class="campo__entrada" name="complemento" placeholder="Apto, bloco"></label>
            <label class="campo"><span class="campo__rotulo">Referência <small>opcional</small></span><input class="campo__entrada" name="referencia" placeholder="Perto de..."></label>
          </div>
          <p class="conta-erro" data-conta-erro hidden></p>
          <button class="botao botao--largo" type="submit">Salvar endereço</button>
        </form>`;
      return;
    }

    const desde = new Date(conta.criadaEm || Date.now()).toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
    const enderecos = conta.enderecos.map((e) => `
      <li class="conta-endereco${e.id === conta.padrao ? ' is-padrao' : ''}">
        <div><b>${u.escapar(e.apelido)}</b>${e.id === conta.padrao ? '<span class="conta-tag">Principal</span>' : ''}
          <p>${u.escapar(e.endereco)}${e.complemento ? ', ' + u.escapar(e.complemento) : ''} · ${u.escapar(e.bairro)}</p></div>
        <div class="conta-endereco__acoes">
          ${e.id === conta.padrao ? '' : `<button type="button" data-conta-padrao="${e.id}">Tornar principal</button>`}
          <button type="button" data-conta-remover-end="${e.id}">Remover</button>
        </div>
      </li>`).join('');
    const pedidos = conta.pedidos.map((p, i) => `
      <li class="conta-pedido">
        <div class="conta-pedido__topo"><b>Pedido ${u.escapar(p.numero)}</b><span>${new Date(p.data).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' })}</span></div>
        <p>${u.escapar(p.itens.map((it) => `${it.qtd}x ${it.nome}`).join(', '))}</p>
        <div class="conta-pedido__base"><strong>${u.preco(p.total)}</strong><button class="botao botao--pequeno" type="button" data-conta-repetir="${i}">Pedir de novo</button></div>
      </li>`).join('');

    el.corpo.innerHTML = `
      <div class="conta-cartao">
        <div>
          <p class="conta-cartao__ola">Olá,</p>
          <p class="conta-cartao__nome">${u.escapar(conta.nome)}</p>
          <p class="conta-cartao__info">${u.escapar(conta.telefone)} · cliente desde ${desde}</p>
        </div>
        <dl class="conta-cartao__numeros">
          <div><dt>Pedidos</dt><dd>${conta.pedidos.length}</dd></div>
          <div><dt>Endereços</dt><dd>${conta.enderecos.length}</dd></div>
        </dl>
      </div>

      <section class="conta-secao">
        <div class="conta-secao__cabeca"><h3 class="conta-secao__titulo">Pedidos anteriores</h3></div>
        ${pedidos ? `<ul class="conta-lista">${pedidos}</ul>` : '<p class="conta-vazio">Seus pedidos enviados por aqui aparecem nesta lista.</p>'}
      </section>

      <section class="conta-secao">
        <div class="conta-secao__cabeca"><h3 class="conta-secao__titulo">Endereços</h3><button class="conta-link" type="button" data-conta-visao="endereco">+ Adicionar</button></div>
        ${enderecos ? `<ul class="conta-lista">${enderecos}</ul>` : '<p class="conta-vazio">Nenhum endereço ainda. Ele é salvo quando você faz um pedido com entrega, ou adicione agora.</p>'}
      </section>

      <section class="conta-secao">
        <div class="conta-secao__cabeca"><h3 class="conta-secao__titulo">Meus dados</h3></div>
        <form class="conta-form" data-conta-dados novalidate>
          <label class="campo"><span class="campo__rotulo">Nome</span><input class="campo__entrada" name="nome" autocomplete="name" value="${u.escapar(conta.nome)}" required></label>
          <label class="campo"><span class="campo__rotulo">E-mail <small>opcional</small></span><input class="campo__entrada" name="email" type="email" autocomplete="email" value="${u.escapar(conta.email || '')}" placeholder="voce@email.com"></label>
          <label class="ck-check"><input type="checkbox" name="promocoes" value="sim"${conta.promocoes ? ' checked' : ''}><span>Quero receber promoções no WhatsApp</span></label>
          <p class="conta-nota">Celular ${u.escapar(conta.telefone)} identifica sua conta.</p>
          <button class="botao botao--contorno botao--largo" type="submit">Salvar dados</button>
        </form>
      </section>

      <button class="conta-sair" type="button" data-conta-sair>Sair da conta</button>`;
  }

  function erro(form, texto) {
    const p = form.querySelector('[data-conta-erro]');
    if (!p) return;
    p.textContent = texto;
    p.hidden = !texto;
  }

  // Máscara simples de celular: (24) 9 9999-9999
  function mascararTel(input) {
    const d = digitos(input.value).slice(0, 11);
    let t = d;
    if (d.length > 2) t = `(${d.slice(0, 2)}) ${d.slice(2)}`;
    if (d.length > 3 && d.length === 11) t = `(${d.slice(0, 2)}) ${d.slice(2, 3)} ${d.slice(3, 7)}${d.length > 7 ? '-' + d.slice(7) : ''}`;
    else if (d.length > 6) t = `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
    input.value = t;
  }

  function iniciar() {
    el = { painel: document.querySelector('[data-conta]'), corpo: document.querySelector('[data-conta-corpo]') };
    if (!el.painel) return;
    atualizarGatilhos();
    restaurar();

    document.addEventListener('input', (e) => { if (e.target.matches('[data-mascara-tel]')) mascararTel(e.target); });

    document.addEventListener('click', (e) => {
      if (e.target.closest('[data-conta-gatilho]')) { e.preventDefault(); visao = 'perfil'; abrir(); return; }
      if (e.target === el.painel || (e.target.closest('[data-conta]') && e.target.closest('[data-fechar]'))) { fechar(); return; }
      if (!e.target.closest('[data-conta]')) return;
      const t = e.target;
      const ver = t.closest('[data-conta-ver-senha]');
      if (ver) {
        const campo = ver.parentElement.querySelector('input');
        const mostrar = campo.type === 'password';
        campo.type = mostrar ? 'text' : 'password';
        ver.textContent = mostrar ? 'Esconder' : 'Mostrar';
        ver.setAttribute('aria-pressed', String(mostrar));
        return;
      }
      const ir = t.closest('[data-conta-visao]');
      if (ir) { visao = ir.dataset.contaVisao; render(); el.corpo.scrollTop = 0; return; }
      if (t.closest('[data-conta-sair]')) { sair(); Site.util.avisar('Você saiu da conta'); return; }
      const padrao = t.closest('[data-conta-padrao]');
      if (padrao) { conta.padrao = padrao.dataset.contaPadrao; salvarConta(); return; }
      const rem = t.closest('[data-conta-remover-end]');
      if (rem) { conta.enderecos = conta.enderecos.filter((x) => x.id !== rem.dataset.contaRemoverEnd); if (conta.padrao === rem.dataset.contaRemoverEnd) conta.padrao = conta.enderecos[0]?.id; salvarConta(); return; }
      const rep = t.closest('[data-conta-repetir]');
      if (rep) {
        const p = atual().pedidos[Number(rep.dataset.contaRepetir)];
        if (p && Site.pedido) {
          let n = 0;
          p.itens.forEach((it) => { if (Site.util.produto(it.id) && Site.pedido.adicionar(it.id, it.qtd, it.adicionais || {}, it.obs || '') !== false) n++; });
          fechar();
          Site.util.avisar(n ? 'Itens do pedido adicionados à sacola' : 'Esses itens não estão mais no cardápio');
          if (n) setTimeout(() => Site.pedido.abrirSacola(), 350);
        }
      }
    });

    document.addEventListener('submit', (e) => {
      const f = e.target;
      if (!f.closest || !f.closest('[data-conta]')) return;
      e.preventDefault();
      const d = Object.fromEntries(new FormData(f));
      if (f.matches('[data-conta-entrar]')) {
        const campoNome = f.querySelector('[data-conta-nome-campo]');
        const botao = f.querySelector('[data-conta-botao]');
        if (digitos(d.telefone).length < 10) return erro(f, 'Digite o celular com DDD, ex.: (24) 9 0000-0000.');
        if (digitos(d.senha).length !== 4) return erro(f, 'A senha tem 4 números.');
        if (!campoNome.hidden && !String(d.nome || '').trim()) return erro(f, 'Digite seu nome para criar a conta.');
        erro(f, '');
        botao.disabled = true;
        entrar({ telefone: d.telefone, senha: digitos(d.senha), nome: campoNome.hidden ? '' : d.nome.trim(), promocoes: !campoNome.hidden && d.promocoes === 'sim' })
          .then(({ conta: c, nova }) => {
            Site.util.avisar(nova ? `Conta criada. Bem-vindo, ${c.nome.split(' ')[0]}!` : `Bem-vindo de volta, ${c.nome.split(' ')[0]}!`);
            render();
          })
          .catch((err) => {
            botao.disabled = false;
            if (err.status === 404 && err.dados && err.dados.precisaNome) {
              // Celular novo: pede o nome e cria a conta com essa senha
              campoNome.hidden = false;
              botao.textContent = 'Criar conta';
              erro(f, '');
              campoNome.querySelector('input').focus();
            } else if (err.status === 401) erro(f, 'Senha errada para este celular.');
            else erro(f, err.message || 'Não foi possível entrar agora.');
          });
      } else if (f.matches('[data-conta-dados]')) {
        if (!String(d.nome || '').trim()) return Site.util.avisar('Digite seu nome');
        atualizarDados({ nome: d.nome.trim(), email: (d.email || '').trim(), promocoes: d.promocoes === 'sim' });
        Site.util.avisar('Dados salvos');
      } else if (f.matches('[data-conta-endereco]')) {
        if (!d.bairro) return erro(f, 'Escolha o bairro.');
        if (!String(d.endereco || '').trim()) return erro(f, 'Digite a rua e o número.');
        adicionarEndereco({ apelido: (d.apelido || '').trim() || undefined, bairro: d.bairro, endereco: d.endereco.trim(), complemento: (d.complemento || '').trim(), referencia: (d.referencia || '').trim() });
        visao = 'perfil'; render();
        Site.util.avisar('Endereço salvo');
      }
    });

    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && el.painel.classList.contains('is-aberto')) fechar(); });
  }

  Site.conta = {
    iniciar, atual, abrir, fechar, adicionarEndereco, registrarPedido, registrarNaLoja, formatarTel,
    aoMudar(fn) { ouvintes.push(fn); }
  };
})();
