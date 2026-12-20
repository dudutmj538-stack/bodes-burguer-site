/*
 * Servidor do site na Vercel (substitui ferramentas/api-clientes.ps1 quando o site está online).
 * As mesmas rotas do servidor do PC, então site e painel funcionam igual nos dois lugares:
 *
 *   POST /api/entrar | conta | salvar | sair | pedido          (contas e pedidos dos clientes)
 *   POST /api/loja/estado | entrar | sair | pedidos | clientes |
 *        pedido-manual | cardapio | foto | atualizar | status   (painel da loja)
 *   GET  /assets/js/dados/cardapio-loja.js  -> mudanças do cardápio salvas pelo painel
 *   GET  /assets/img/produtos/loja-NOME.jpg -> fotos enviadas pelo painel
 *
 * Os dados ficam no banco Postgres do Supabase ligado ao projeto na Vercel (esquema "bodes").
 * O vercel.json manda todas essas rotas para esta função.
 */
const crypto = require('crypto');
const { Pool } = require('pg');

const STATUS_VALIDOS = ['novo', 'preparo', 'saiu', 'pronto', 'concluido', 'cancelado'];
const CARDAPIO_PADRAO = '{"produtos":{},"faixa":{"ativo":false,"texto":""}}';

/* ---------- Banco (Postgres do Supabase) ----------
 * Tabelas no esquema "bodes" (fora da API pública do Supabase, e com RLS ligado):
 *   bodes.contas  (telefone, reg)         reg = { senha, tokens, dados }
 *   bodes.pedidos (id, recebido_em, pedido)
 *   bodes.config  (chave, valor)          loja, cardapio, foto:NOME (base64)
 */
let pool = null;
let pronto = null;
function urlBanco() {
  const u = process.env.POSTGRES_URL || process.env.DATABASE_URL || process.env.POSTGRES_PRISMA_URL;
  if (!u) throw Object.assign(new Error('Banco de dados não configurado na Vercel'), { semBanco: true });
  // O certificado do Supabase é validado pela própria conexão segura; tira o sslmode da URL
  // para o "pg" não exigir a cadeia de certificados (erro "self-signed certificate").
  const url = new URL(u);
  ['sslmode', 'supa', 'pgbouncer'].forEach((k) => url.searchParams.delete(k));
  return url.toString();
}
function banco() {
  if (!pool) {
    const local = /@(localhost|127\.0\.0\.1)[:/]/.test(urlBanco());
    pool = new Pool({ connectionString: urlBanco(), ssl: local ? false : { rejectUnauthorized: false }, max: 3, idleTimeoutMillis: 10000, connectionTimeoutMillis: 8000 });
    pool.on('error', () => { /* conexão ociosa caiu: o pool abre outra na próxima consulta */ });
  }
  return pool;
}
async function q(sql, params) {
  if (!pronto) {
    pronto = banco().query(`
      create schema if not exists bodes;
      create table if not exists bodes.contas (telefone text primary key, reg jsonb not null);
      create table if not exists bodes.pedidos (id text primary key, recebido_em bigint not null default 0, pedido jsonb not null);
      create table if not exists bodes.config (chave text primary key, valor text not null);
      alter table bodes.contas enable row level security;
      alter table bodes.pedidos enable row level security;
      alter table bodes.config enable row level security;
    `).catch(async (e) => {
      // Duas funções criando as tabelas ao mesmo tempo: a segunda só confere de novo
      await new Promise((r) => setTimeout(r, 300));
      return banco().query('select 1 from bodes.config limit 1');
    }).catch((e) => { pronto = null; throw e; });
  }
  await pronto;
  try {
    return (await banco().query(sql, params)).rows;
  } catch (e) {
    // Conexão derrubada pelo banco (ex.: função ficou parada): tenta mais uma vez com conexão nova
    if (!/terminat|ECONNRESET|Connection|timeout/i.test(String(e && e.message))) throw e;
    return (await banco().query(sql, params)).rows;
  }
}
const lerJson = (t, padrao) => { if (t == null || t === '') return padrao; try { return JSON.parse(t); } catch (e) { return padrao; } };

const db = {
  async conta(tel) { const r = await q('select reg from bodes.contas where telefone = $1', [tel]); return r[0] ? r[0].reg : null; },
  async salvarConta(tel, reg) { await q('insert into bodes.contas (telefone, reg) values ($1, $2) on conflict (telefone) do update set reg = excluded.reg', [tel, JSON.stringify(reg)]); },
  async contas() { return q('select telefone, reg from bodes.contas'); },
  async pedido(id) { const r = await q('select pedido from bodes.pedidos where id = $1', [id]); return r[0] ? r[0].pedido : null; },
  async salvarPedido(p) { await q('insert into bodes.pedidos (id, recebido_em, pedido) values ($1, $2, $3) on conflict (id) do update set pedido = excluded.pedido', [p.id, Number(p.recebidoEm) || 0, JSON.stringify(p)]); },
  async pedidos() { return (await q('select pedido from bodes.pedidos order by recebido_em, id')).map((r) => r.pedido); },
  async config(chave) { const r = await q('select valor from bodes.config where chave = $1', [chave]); return r[0] ? r[0].valor : null; },
  async salvarConfig(chave, valor) { await q('insert into bodes.config (chave, valor) values ($1, $2) on conflict (chave) do update set valor = excluded.valor', [chave, valor]); }
};

/* ---------- Utilidades ---------- */
const hashSenha = (tel, senha) => crypto.createHash('sha256').update(`bodes:${tel}:${senha}`, 'utf8').digest('hex');
const novoToken = () => crypto.randomUUID().replace(/-/g, '');
const novoId = () => novoToken().slice(0, 12);
const agora = () => Date.now();
const soDigitos = (v) => String(v == null ? '' : v).replace(/\D/g, '');
const ok = (corpo) => ({ status: 200, corpo });
const erro = (status, msg, extra) => ({ status, corpo: { erro: msg, ...(extra || {}) } });

/* ---------- Contas e pedidos dos clientes ---------- */
async function tratarApi(rota, d) {
  const tel = soDigitos(d.telefone);
  const reg = tel ? await db.conta(tel) : null;
  const tokenOk = () => reg && d.token && (reg.tokens || []).includes(String(d.token));

  switch (rota) {
    case 'entrar': {
      const senha = soDigitos(d.senha);
      if (tel.length < 10 || senha.length !== 4) return erro(400, 'Celular ou senha invalidos');
      const hash = hashSenha(tel, senha);
      let conta = reg;
      if (conta) {
        if (!conta.senha) conta.senha = hash; // senha destravada pela loja
        if (conta.senha !== hash) return erro(401, 'Senha errada para este celular');
      } else {
        const nome = String(d.nome || '').trim();
        if (!nome) return erro(404, 'Conta nao encontrada', { precisaNome: true });
        const dados = { nome, telefone: String(d.telefoneExibicao || ''), email: String(d.email || ''), promocoes: !!d.promocoes, enderecos: [], pedidos: [], criadaEm: agora() };
        conta = { senha: hash, tokens: [], dados: JSON.stringify(dados) };
      }
      const token = novoToken();
      conta.tokens = [...(conta.tokens || []), token].slice(-8);
      await db.salvarConta(tel, conta);
      return ok({ token, conta: lerJson(conta.dados, {}) });
    }
    case 'conta':
      if (!tokenOk()) return erro(401, 'Sessao expirada');
      return ok({ conta: lerJson(reg.dados, {}) });
    case 'salvar': {
      if (!tokenOk()) return erro(401, 'Sessao expirada');
      const texto = String(d.contaTexto || '');
      if (!texto.startsWith('{')) return erro(400, 'Sem dados');
      if (lerJson(texto, null) === null) return erro(400, 'Conta invalida');
      reg.dados = texto;
      await db.salvarConta(tel, reg);
      return ok({ ok: true });
    }
    case 'sair':
      if (reg) { reg.tokens = (reg.tokens || []).filter((t) => t !== String(d.token)); await db.salvarConta(tel, reg); }
      return ok({ ok: true });
    case 'pedido': {
      if (!d.pedido || typeof d.pedido !== 'object') return erro(400, 'Sem pedido');
      const p = { ...d.pedido, id: novoId(), status: 'novo', recebidoEm: agora() };
      await db.salvarPedido(p);
      return ok({ ok: true });
    }
  }
  return erro(404, 'Rota desconhecida');
}

/* ---------- Painel da loja ---------- */
async function tratarLoja(rota, d) {
  const loja = lerJson(await db.config('loja'), null) || { senha: '', tokens: [] };
  const token = String(d.token || '');
  const logado = !!token && (loja.tokens || []).includes(token);

  switch (rota) {
    case 'estado': return ok({ temSenha: !!loja.senha, logado });
    case 'entrar': {
      const senha = String(d.senha || '');
      if (senha.length < 6) return erro(400, 'A senha da loja tem pelo menos 6 caracteres');
      if (!loja.senha) loja.senha = hashSenha('loja', senha); // primeiro acesso: cria a senha
      else if (loja.senha !== hashSenha('loja', senha)) return erro(401, 'Senha da loja errada');
      const novo = novoToken();
      loja.tokens = [...(loja.tokens || []), novo].slice(-10);
      await db.salvarConfig('loja', JSON.stringify(loja));
      return ok({ token: novo });
    }
    case 'sair':
      loja.tokens = (loja.tokens || []).filter((t) => t !== token);
      await db.salvarConfig('loja', JSON.stringify(loja));
      return ok({ ok: true });
  }
  if (!logado) return erro(401, 'Entre com a senha da loja');

  switch (rota) {
    case 'pedidos': return ok({ pedidos: await db.pedidos() });

    case 'clientes': {
      const mapa = new Map();
      for (const { telefone, reg } of await db.contas()) {
        const c = reg && lerJson(reg.dados, null);
        if (!c) continue;
        const end = (c.enderecos || [])[0];
        mapa.set(telefone, { nome: String(c.nome || ''), telefone: String(c.telefone || ''), conta: true, promocoes: !!c.promocoes, pedidos: 0, total: 0, ultimo: 0, bairro: end ? String(end.bairro || '') : '' });
      }
      for (const p of await db.pedidos()) {
        if (p.status === 'cancelado') continue;
        const tel = soDigitos(p.telefone);
        if (tel.length < 10) continue;
        if (!mapa.has(tel)) mapa.set(tel, { nome: String(p.cliente || ''), telefone: String(p.telefone || ''), conta: false, promocoes: false, pedidos: 0, total: 0, ultimo: 0, bairro: '' });
        const m = mapa.get(tel);
        m.pedidos++;
        m.total += Number(p.total) || 0;
        const quando = Number(p.recebidoEm || p.data) || 0;
        if (quando > m.ultimo) { m.ultimo = quando; if (p.bairro) m.bairro = String(p.bairro); }
        if (!m.nome) m.nome = String(p.cliente || '');
      }
      return ok({ clientes: [...mapa.values()] });
    }

    case 'pedido-manual': {
      if (!d.pedido || typeof d.pedido !== 'object') return erro(400, 'Sem pedido');
      const st = STATUS_VALIDOS.includes(String(d.pedido.status)) ? String(d.pedido.status) : 'preparo';
      const p = { ...d.pedido, id: novoId(), status: st, origem: 'balcao', recebidoEm: agora() };
      await db.salvarPedido(p);
      return ok({ ok: true, id: p.id });
    }

    case 'cardapio': {
      const texto = String(d.dadosTexto || '');
      if (!texto.startsWith('{')) return erro(400, 'Sem dados');
      if (lerJson(texto, null) === null) return erro(400, 'Cardapio invalido');
      await db.salvarConfig('cardapio', texto);
      return ok({ ok: true });
    }

    case 'foto': {
      const nome = String(d.nome || '').replace(/[^a-z0-9-]/g, '');
      if (!nome) return erro(400, 'Nome invalido');
      let bytes;
      try { bytes = Buffer.from(String(d.base64 || ''), 'base64'); } catch (e) { return erro(400, 'Imagem invalida'); }
      if (bytes.length < 100 || bytes.length > 3 * 1024 * 1024 || bytes[0] !== 0xff || bytes[1] !== 0xd8) return erro(400, 'Envie uma imagem JPG');
      await db.salvarConfig('foto:' + nome, bytes.toString('base64'));
      return ok({ foto: `assets/img/produtos/loja-${nome}.jpg` });
    }

    case 'atualizar': {
      const permitidos = ['itens', 'subtotal', 'taxa', 'embalagem', 'embalagemValor', 'total', 'pagamentos', 'pagamento', 'recebido', 'troco', 'pago', 'obs', 'cliente', 'telefone', 'tipo', 'bairro', 'endereco'];
      if (!d.campos || typeof d.campos !== 'object') return erro(400, 'Sem dados');
      const p = await db.pedido(String(d.id || ''));
      if (!p) return erro(404, 'Pedido nao encontrado');
      for (const [c, v] of Object.entries(d.campos)) if (permitidos.includes(c)) p[c] = v;
      p.atualizadoEm = agora();
      await db.salvarPedido(p);
      return ok({ ok: true });
    }

    case 'status': {
      const st = String(d.status || '');
      if (!STATUS_VALIDOS.includes(st)) return erro(400, 'Status invalido');
      const p = await db.pedido(String(d.id || ''));
      if (!p) return erro(404, 'Pedido nao encontrado');
      p.status = st;
      p.atualizadoEm = agora();
      await db.salvarPedido(p);
      return ok({ ok: true });
    }
  }
  return erro(404, 'Rota desconhecida');
}

/* ---------- Arquivos servidos pelo banco ---------- */
async function cardapioJs(res) {
  let texto = CARDAPIO_PADRAO;
  try { texto = (await db.config('cardapio')) || CARDAPIO_PADRAO; } catch (e) { /* sem banco: site abre com o cardápio original */ }
  if (lerJson(texto, null) === null) texto = CARDAPIO_PADRAO;
  res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.status(200).send(`/* Gerado pelo painel da loja (não editar à mão). */\nwindow.Site = window.Site || {};\nwindow.Site.cardapioLoja = ${texto};\n`);
}
async function foto(res, nome) {
  nome = String(nome || '').replace(/[^a-z0-9-]/g, '');
  let b64 = null;
  try { if (nome) b64 = await db.config('foto:' + nome); } catch (e) { /* responde 404 abaixo */ }
  if (!b64) { res.setHeader('Cache-Control', 'no-store'); return res.status(404).send('Foto nao encontrada'); }
  res.setHeader('Content-Type', 'image/jpeg');
  res.setHeader('Cache-Control', 'public, max-age=31536000, immutable'); // cada foto nova ganha um nome novo
  res.status(200).send(Buffer.from(b64, 'base64'));
}

/* ---------- Entrada ---------- */
module.exports = async function handler(req, res) {
  const rota = String((req.query && req.query.r) || '').replace(/^\/+|\/+$/g, '');
  try {
    if (rota === '__cardapio-loja') return await cardapioJs(res);
    if (rota === '__foto') return await foto(res, req.query.nome);

    res.setHeader('Cache-Control', 'no-store');
    if (req.method !== 'POST') return res.status(405).json({ erro: 'Use POST' });
    let d = req.body;
    if (typeof d === 'string') d = lerJson(d, null);
    if (!d || typeof d !== 'object') return res.status(400).json({ erro: 'JSON invalido' });

    const r = rota.startsWith('loja/') ? await tratarLoja(rota.slice(5), d) : await tratarApi(rota, d);
    return res.status(r.status).json(r.corpo);
  } catch (e) {
    console.error('[api]', rota, e);
    res.setHeader('Cache-Control', 'no-store');
    return res.status(503).json({ erro: e.semBanco ? 'O banco de dados do site ainda nao foi ligado na Vercel.' : 'O servidor esta com instabilidade. Tente de novo em alguns segundos.' });
  }
};
