/*
 * Palco do lanche: desenha um lanche em camadas e anima montagem/desmontagem.
 * Usado na primeira tela (guiado pela rolagem) e na apresentação de cada produto.
 *
 * Dois modos, escolhidos pelos dados:
 *   - "pilha": cada camada é uma imagem própria de ingrediente (Site.pilhas + Site.ingredientes[].imagem).
 *     Usado quando TODAS as imagens da receita existem.
 *   - "fatias": enquanto faltam imagens, usa faixas da foto real do produto (Site.montagens).
 *
 * Geometria do modo pilha (tudo em pixels, calculado a partir do tamanho real de cada imagem):
 *   - montado:    cada camada se apoia na de baixo, sobrepondo (1 - espessura) da própria altura;
 *   - desmontado: cada camada fica inteira, sem tocar na vizinha, com um vão fixo entre elas.
 *   As camadas são posicionadas no ponto desmontado e deslocadas (y) até o ponto montado.
 *   Montar = y vai para o deslocamento calculado; desmontar = y volta a 0. Sempre o mesmo ponto.
 */
(function () {
  const Site = (window.Site = window.Site || {});

  const carregar = (src) => new Promise((ok, erro) => {
    const i = new Image();
    i.onload = () => ok(i);
    i.onerror = () => erro(new Error('imagem não carregou: ' + src));
    i.src = src;
  });

  function modoDe(id) {
    const pilha = Site.pilhas && Site.pilhas[id];
    const ing = Site.ingredientes || {};
    // Só usa imagens próprias nos lanches liberados (ativo) e com todas as imagens prontas
    if (pilha && pilha.ativo && pilha.camadas.every((c) => ing[c] && ing[c].imagem)) return 'pilha';
    if (Site.montagens && Site.montagens[id]) return 'fatias';
    return null;
  }

  function marcadorHtml(m, larguraPalco) {
    const u = Site.util;
    const comprimento = m.lado === 'esq' ? m.x + 26 : larguraPalco - m.x + 26;
    return `
      <button type="button" class="rx-marcador rx-marcador--${m.lado}" style="left:${m.x}px;top:${m.y}px" data-rx-ing="${m.ing}" aria-label="${m.n}. ${u.escapar(m.nome)}">
        <span class="rx-marcador__linha" style="width:${comprimento}px" aria-hidden="true"></span>
        <span class="rx-marcador__rotulo" style="${m.lado === 'esq' ? 'right' : 'left'}:${comprimento + 12}px" aria-hidden="true"><b>${String(m.n).padStart(2, '0')}</b>${u.escapar(m.nome)}</span>
        <span class="rx-marcador__ponto" aria-hidden="true">${m.n}</span>
      </button>`;
  }

  /* ================= Modo pilha (imagem por ingrediente) ================= */
  async function desenharPilha(inst) {
    const { alvo, produtoId } = inst;
    const pilha = Site.pilhas[produtoId];
    const ing = Site.ingredientes;
    const imgs = await Promise.all(pilha.camadas.map((id) => carregar(ing[id].imagem)));
    const { largura: W, altura: H, rotulo } = inst.medir();
    const n = pilha.camadas.length;
    const vao = Math.max(10, H * 0.022); // espaço livre entre camadas desmontadas

    // Altura de cada camada para uma largura de palco S=1
    const props = pilha.camadas.map((id, i) => {
      const info = ing[id];
      const largura = info.largura || 1;
      const prop = imgs[i].naturalHeight / imgs[i].naturalWidth;
      return { id, info, largura, alturaRel: largura * prop, espessura: info.espessura ?? 0.6 };
    });
    // S tal que a pilha desmontada caiba na altura e as camadas caibam na largura
    const somaAlturas = props.reduce((s, p) => s + p.alturaRel, 0);
    const maxLargura = Math.max(...props.map((p) => p.largura));
    let S = Math.min((H - vao * (n - 1)) / somaAlturas, (W - rotulo * 2 - 16) / maxLargura, 620);
    S = Math.max(S, 160);
    const larguraPalco = S * maxLargura;

    // Posições desmontadas (sem sobreposição) e montadas (apoiadas)
    let yDes = 0, yMon = 0;
    const camadas = props.map((p, i) => {
      const w = S * p.largura, h = S * p.alturaRel;
      const c = { ...p, w, h, x: (larguraPalco - w) / 2, des: yDes, mon: yMon, img: imgs[i] };
      yDes += h + vao;
      yMon += i < n - 1 ? h * p.espessura : h;
      return c;
    });
    const alturaDes = yDes - vao;
    const alturaMon = yMon;
    const deslocMon = (alturaDes - alturaMon) / 2; // pilha montada centralizada no palco
    camadas.forEach((c) => { c.monY = c.mon + deslocMon - c.des; });

    // Marcadores: centro de cada camada, lado alternado
    let numero = 0;
    const marcadores = [];
    const html = camadas.map((c, i) => {
      const repetida = camadas.findIndex((o) => o.id === c.id || o.info.nome === c.info.nome) !== i; // ex.: 4 carnes do Super Bode's
      let marc = '';
      if (!repetida) {
        numero += 1;
        const lado = inst.ladoSetas || (numero % 2 ? 'esq' : 'dir');
        // Ponto sobre o ingrediente, perto da borda do lado da seta
        const m = { n: numero, ing: c.id, nome: c.info.nome, lado, x: c.x + c.w * (lado === 'esq' ? 0.2 : 0.8), y: c.h / 2 };
        marcadores.push(m);
        marc = marcadorHtml(m, larguraPalco);
      }
      return `
        <div class="rx-camada rx-camada--pilha" style="top:${c.des}px;height:${c.h}px;z-index:${n - i}" data-rx-camada="${i}" data-rx-ings="${c.id}">
          <img class="rx-camada__img" src="${c.info.imagem}" alt="${Site.util.escapar(c.info.nome)}" draggable="false" style="left:${c.x}px;width:${c.w}px;height:${c.h}px">
          ${marc}
        </div>`;
    }).join('');

    alvo.style.width = larguraPalco + 'px';
    alvo.style.height = alturaDes + 'px';
    alvo.innerHTML = '<div class="rx-esteira" aria-hidden="true"><i></i></div>' + html;
    inst.marcadores = marcadores;
    inst.alturaMontado = alturaMon; // altura do lanche montado (px, sem escala)
    inst.extras = { tambem: pilha.tambem || [], acompanha: pilha.acompanha || [] };

    // Linha do tempo: começa montado (y = deslocamento), desmonta para y = 0
    const els = [...alvo.querySelectorAll('.rx-camada')];
    construirLinha(inst, els, (i) => camadas[i].monY, 0);

    // Montado, a parte de baixo do pão de cima (o miolo) fica escondida sobre o recheio,
    // como num lanche de verdade; ela reaparece quando o lanche desmonta.
    const recortes = camadas.map((c, i) => ({ el: els[i].querySelector('.rx-camada__img'), base: c.info.esconderBase || 0 })).filter((r) => r.base > 0);
    if (recortes.length) {
      const tl = inst.tl;
      recortes.forEach((r) => {
        tl.set(r.el, { clipPath: `inset(0% 0% ${r.base * 100}% 0%)` }, 0)
          .to(r.el, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.5, ease: 'power2.out' }, tl.labels.montado + 0.45);
      });
    }
  }

  /* ================= Modo fatias (foto real do produto) ================= */
  async function desenharFatias(inst) {
    const { alvo, produtoId } = inst;
    const p = Site.util.produto(produtoId);
    const m = Site.montagens[produtoId];
    const foto = await carregar(p.foto);
    const proporcao = foto.naturalHeight / foto.naturalWidth;
    const n = m.camadas.length;
    const { largura: W, altura: H, rotulo } = inst.medir();
    const razao = n > 5 ? 0.06 : 0.075;
    const vaoAlt = m.camadas[n - 1].ate - m.camadas[0].de;
    let lado = Math.min(W - rotulo * 2 - 16, H / ((vaoAlt * proporcao) / m.recorte[2] + razao * (n - 1)), 560);
    lado = Math.max(lado, 200);
    const espaco = lado * razao;
    const lado0 = m.recorte[2];
    const cx = Math.min(m.recorte[0], 1 - lado0);
    const kx = lado / lado0, ky = kx * proporcao;
    const cy = m.camadas[0].de;
    const alturaTotal = (m.camadas[n - 1].ate - cy) * ky + espaco * (n - 1);
    const deslocBase = (espaco * (n - 1)) / 2;

    let numero = 0;
    const marcadores = [];
    const html = m.camadas.map((c, i) => {
      const marc = (c.marcadores || []).map((mk) => {
        numero += 1;
        const lado_ = mk.x < 0.47 ? 'esq' : mk.x > 0.53 ? 'dir' : (numero % 2 ? 'esq' : 'dir');
        const info = Site.ingredientes[mk.ing] || { nome: mk.ing };
        const mm = { n: numero, ing: mk.ing, nome: info.nome, lado: lado_, x: (mk.x - cx) * kx, y: (mk.y - c.de) * ky };
        marcadores.push(mm);
        return marcadorHtml(mm, lado);
      }).join('');
      return `
        <div class="rx-camada" style="top:${(c.de - cy) * ky + deslocBase}px;height:${(c.ate - c.de) * ky + (i < n - 1 ? 1 : 0)}px" data-rx-camada="${i}" data-rx-ings="${(c.marcadores || []).map((mk) => mk.ing).join(' ')}">
          <div class="rx-camada__foto"><img src="${p.foto}" alt="" draggable="false" style="width:${kx}px;height:${ky}px;left:${-cx * kx}px;top:${-c.de * ky}px"></div>
          ${marc}
        </div>`;
    }).join('');

    alvo.style.width = lado + 'px';
    alvo.style.height = alturaTotal + 'px';
    alvo.innerHTML = '<div class="rx-esteira" aria-hidden="true"><i></i></div>' + html;
    inst.marcadores = marcadores;
    inst.extras = { tambem: m.tambem || [], acompanha: m.acompanha || [] };

    // Começa junto (foto inteira) e separa a partir do centro
    const els = [...alvo.querySelectorAll('.rx-camada')];
    const centro = (n - 1) / 2;
    construirLinha(inst, els, () => 0, (i) => (i - centro) * espaco);
  }

  /* ================= Linha do tempo comum ================= */
  function construirLinha(inst, camadas, yMontado, yDesmontado) {
    const gsap = window.gsap;
    const alvo = inst.alvo;
    const pontos = alvo.querySelectorAll('.rx-marcador__ponto');
    const linhas = alvo.querySelectorAll('.rx-marcador__linha');
    const rotulos = alvo.querySelectorAll('.rx-marcador__rotulo');
    const esteira = alvo.querySelector('.rx-esteira');
    if (inst.tl) inst.tl.kill();
    const tl = gsap.timeline({ paused: true });
    tl.set(camadas, { y: yMontado })
      .set([pontos, rotulos, esteira], { autoAlpha: 0 })
      .set(linhas, { scaleX: 0 })
      .fromTo(alvo, { autoAlpha: 0, scale: 0.96 }, { autoAlpha: 1, scale: 1, duration: 0.6, ease: 'power2.out' })
      .addLabel('montado')
      .to(camadas, {
        y: typeof yDesmontado === 'function' ? yDesmontado : () => yDesmontado,
        duration: 1.2, ease: 'power3.inOut', stagger: { each: 0.05, from: 'center' }
      }, '+=0.3')
      .to(esteira, { autoAlpha: 1, duration: 0.6 }, '<0.3')
      .fromTo(pontos, { autoAlpha: 0, scale: 0 }, { autoAlpha: 1, scale: 1, duration: 0.45, ease: 'back.out(2)', stagger: 0.08, immediateRender: false }, '-=0.25')
      .to(linhas, { scaleX: 1, duration: 0.5, ease: 'power2.out', stagger: 0.08 }, '<0.1')
      .to(rotulos, { autoAlpha: 1, duration: 0.4, stagger: 0.08 }, '<0.2')
      .addLabel('desmontado');
    inst.tl = tl;
  }

  /* ================= Instância ================= */
  async function criar({ alvo, caixa, produtoId, rotulos = true, alturaMax, ladoSetas = null }) {
    const modo = modoDe(produtoId);
    if (!modo) return null;
    const inst = {
      alvo, caixa, produtoId, modo, ladoSetas, tl: null, marcadores: [], extras: { tambem: [], acompanha: [] },
      medir() {
        const r = caixa.getBoundingClientRect();
        const movel = window.innerWidth < 900;
        const rotulo = rotulos && !movel ? Math.min(175, r.width * 0.2) : 0;
        const altura = alturaMax ? alturaMax() : r.height - 24;
        alvo.style.setProperty('--rotulo', rotulo + 'px');
        alvo.classList.toggle('is-movel', movel || !rotulos);
        return { largura: r.width, altura, rotulo };
      },
      async desenhar() {
        if (modo === 'pilha') await desenharPilha(inst);
        else await desenharFatias(inst);
        return inst;
      },
      destruir() { if (inst.tl) inst.tl.kill(); alvo.innerHTML = ''; }
    };
    await inst.desenhar();
    return inst;
  }

  Site.palco = { criar, modoDe };
})();
