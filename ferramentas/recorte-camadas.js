/*
 * Recorte genérico de lanches "explodidos" (uma imagem com as camadas separadas).
 * Abrir ferramentas/recorte.html (servidor com -Ferramentas) e carregar este arquivo:
 *   const s = document.createElement('script'); s.src = 'recorte-camadas.js'; document.body.appendChild(s);
 *
 *   await faixas('fontes/x.webp', 'preto')      -> faixas de linhas com ingrediente (para achar as camadas)
 *   await cortarCamadas({ src, fundo, camadas: [...], salvar })
 *     fundo: 'preto' | 'madeira'
 *     camada: { nome: 'arquivo.png', area: [x0, y0, x1, y1], cor?: 'regra r,g,b', tirarCor?: 'regra',
 *               fechar?: 5, abrir?: 6, encher?: true, completar?: { cx, cy, rx, ry } }
 *       abrir: remove fios finos (calda/mel escorrendo) que ligam a camada a outras
 *       completar: elipse do topo do pão a completar com cor de pão (quando algo estava apoiado nele)
 */
(function () {
  const carregar = (src) => new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.src = src; });

  async function ler(src) {
    const im = await carregar(src);
    const W = im.naturalWidth, H = im.naturalHeight;
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const cx = cv.getContext('2d'); cx.drawImage(im, 0, 0);
    return { W, H, N: W * H, d: cx.getImageData(0, 0, W, H).data };
  }

  function ferramentas(img) {
    const { W, H, N } = img;
    function morf(src, k, dilatar) {
      const off = [];
      for (let dy = -k; dy <= k; dy++) for (let dx = -k; dx <= k; dx++) if (dx * dx + dy * dy <= k * k + k * 0.8) off.push(dy * W + dx, dx);
      const out = new Uint8Array(N);
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        const i = y * W + x; let v = dilatar ? 0 : 1;
        for (let o = 0; o < off.length; o += 2) {
          const xx = x + off[o + 1], j = i + off[o];
          const s = xx < 0 || xx >= W || j < 0 || j >= N ? 0 : src[j];
          if (dilatar && s) { v = 1; break; }
          if (!dilatar && !s) { v = 0; break; }
        }
        out[i] = v;
      }
      return out;
    }
    const fechar = (m, k) => (k ? morf(morf(m, k, true), k, false) : m);
    const abrir = (m, k) => (k ? morf(morf(m, k, false), k, true) : m);
    function maior(m) {
      const lab = new Int32Array(N), q = new Int32Array(N); let id = 0, best = 0, bestT = 0;
      for (let i = 0; i < N; i++) {
        if (!m[i] || lab[i]) continue; id++; let a = 0, b = 0; q[b++] = i; lab[i] = id;
        while (a < b) { const k = q[a++], x = k % W; for (const v of [x > 0 ? k - 1 : -1, x < W - 1 ? k + 1 : -1, k - W, k + W]) if (v >= 0 && v < N && m[v] && !lab[v]) { lab[v] = id; q[b++] = v; } }
        if (b > bestT) { bestT = b; best = id; }
      }
      const o = new Uint8Array(N); for (let i = 0; i < N; i++) o[i] = lab[i] === best ? 1 : 0; return o;
    }
    function encher(m) {
      const vis = new Uint8Array(N), q = new Int32Array(N); let a = 0, b = 0;
      const push = (i) => { if (!m[i] && !vis[i]) { vis[i] = 1; q[b++] = i; } };
      for (let x = 0; x < W; x++) { push(x); push((H - 1) * W + x); }
      for (let y = 0; y < H; y++) { push(y * W); push(y * W + W - 1); }
      while (a < b) { const k = q[a++], x = k % W; if (x > 0) push(k - 1); if (x < W - 1) push(k + 1); if (k >= W) push(k - W); if (k < N - W) push(k + W); }
      const o = new Uint8Array(N); for (let i = 0; i < N; i++) o[i] = m[i] || !vis[i] ? 1 : 0; return o;
    }
    return { morf, fechar, abrir, maior, encher };
  }

  function regraFundo(fundo) {
    if (fundo === 'preto') return (r, g, b) => { const l = 0.3 * r + 0.59 * g + 0.11 * b; return l > 34 || Math.max(r, g, b) - Math.min(r, g, b) > 28; };
    // madeira escura: comida é clara, muito saturada (laranja/vermelho sem azul), verde ou roxa
    return (r, g, b) => { const l = 0.3 * r + 0.59 * g + 0.11 * b; return l > 150 || (r > 55 && b < r * 0.16) || (g > 60 && g > r * 0.85 && g > b + 30) || (r > 70 && b > g + 6); };
  }

  /*
   * Máscara do que NÃO é fundo.
   *   'preto': fundo quase preto.
   *   'linha': fundo de madeira com veios horizontais — a cor do fundo de cada linha é estimada pelas
   *            laterais da imagem (fora do lanche) e interpolada; é ingrediente o que se afasta dela.
   */
  function mascaraFundo(img, fundo, { lados = null, limite = 30 } = {}) {
    const { W, H, N, d } = img; const m = new Uint8Array(N);
    if (fundo !== 'linha') {
      const f = regraFundo(fundo);
      for (let i = 0; i < N; i++) m[i] = f(d[i * 4], d[i * 4 + 1], d[i * 4 + 2]) ? 1 : 0;
      return m;
    }
    const [xa, xb] = lados || [[Math.round(W * 0.04), Math.round(W * 0.24)], [Math.round(W * 0.78), Math.round(W * 0.96)]];
    const media = (y, a, b) => { const s = [0, 0, 0]; let n = 0; for (let yy = Math.max(0, y - 3); yy <= Math.min(H - 1, y + 3); yy++) for (let x = a; x < b; x++) { const i = (yy * W + x) * 4; s[0] += d[i]; s[1] += d[i + 1]; s[2] += d[i + 2]; n++; } return s.map((v) => v / n); };
    const cl = (xa[0] + xa[1]) / 2, cr = (xb[0] + xb[1]) / 2;
    for (let y = 0; y < H; y++) {
      const L = media(y, xa[0], xa[1]), R = media(y, xb[0], xb[1]);
      for (let x = 0; x < W; x++) {
        const t = Math.max(0, Math.min(1, (x - cl) / (cr - cl))), i = (y * W + x) * 4;
        const dist = Math.hypot(d[i] - (L[0] * (1 - t) + R[0] * t), d[i + 1] - (L[1] * (1 - t) + R[1] * t), d[i + 2] - (L[2] * (1 - t) + R[2] * t));
        m[y * W + x] = dist > limite ? 1 : 0;
      }
    }
    return m;
  }

  // Linhas (y) com ingrediente na faixa central: ajuda a achar onde começa e termina cada camada
  window.faixas = async function (src, fundo, x0f = 0.22, x1f = 0.78, minimo = 0.04, opc = {}) {
    const img = await ler(src); const { W, H } = img; const t = ferramentas(img);
    const m = mascaraFundo(img, fundo, opc);
    const a = t.abrir(m, 5);
    const x0 = Math.round(W * x0f), x1 = Math.round(W * x1f); const out = []; let ini = -1;
    for (let y = 0; y <= H; y++) {
      let c = 0; if (y < H) for (let x = x0; x < x1; x++) c += a[y * W + x];
      const tem = y < H && c > (x1 - x0) * minimo;
      if (tem && ini < 0) ini = y;
      if (!tem && ini >= 0) {
        // largura da camada nessa faixa
        let xa = W, xb = 0; for (let yy = ini; yy < y; yy++) for (let x = 0; x < W; x++) if (a[yy * W + x]) { if (x < xa) xa = x; if (x > xb) xb = x; }
        out.push(`y ${ini}-${y - 1}  x ${xa}-${xb}`); ini = -1;
      }
    }
    return `${W}x${H}\n` + out.join('\n');
  };

  window.cortarCamadas = async function ({ src, fundo = 'preto', lados = null, limite = 30, fio: fioImagem = null, camadas, salvar = false, previa = true }) {
    const img = await ler(src); const { W, H, N, d } = img; const t = ferramentas(img);
    const FG = mascaraFundo(img, fundo, { lados, limite });
    const R = (i) => d[i * 4], G = (i) => d[i * 4 + 1], B = (i) => d[i * 4 + 2];
    const saidas = [];
    for (const c of camadas) {
      const [x0, y0, x1, y1] = c.area;
      // cor/tirarCor recebem r, g, b, x, y e fg (1 = não é fundo)
      const cor = c.cor ? new Function('r', 'g', 'b', 'x', 'y', 'fg', 'return (' + c.cor + ');') : null;
      const tirar = c.tirarCor ? new Function('r', 'g', 'b', 'x', 'y', 'fg', 'return (' + c.tirarCor + ');') : null;
      const sel = new Uint8Array(N);
      for (let y = Math.max(0, y0); y < Math.min(H, y1); y++) for (let x = Math.max(0, x0); x < Math.min(W, x1); x++) {
        const i = y * W + x, r = R(i), g = G(i), b = B(i);
        let ok = cor ? cor(r, g, b, x, y, FG[i]) : FG[i];
        if (ok && tirar && tirar(r, g, b, x, y, FG[i])) ok = false;
        sel[i] = ok ? 1 : 0;
      }
      let m = t.fechar(sel, c.fechar ?? 5);
      for (let i = 0; i < N; i++) { const x = i % W, y = (i / W) | 0; if (x < x0 || x >= x1 || y < y0 || y >= y1) m[i] = 0; }
      // Tira fios finos (calda escorrendo) e pedaços soltos
      const k = c.abrir ?? 6;
      const corpo = t.maior(t.abrir(m, k));
      const perto = t.morf(corpo, k + 2, true);
      for (let i = 0; i < N; i++) m[i] = m[i] && perto[i] ? 1 : 0;
      m = t.maior(m);
      if (c.encher !== false) m = t.encher(m);
      // Borda fiel à cor real (sem "dentes" do fundo), miolo preenchido
      if (c.encher !== false) {
        const miolo = t.morf(m, 6, false), selD = t.morf(sel, 1, true);
        for (let i = 0; i < N; i++) m[i] = m[i] && (miolo[i] || selD[i]) ? 1 : 0;
        m = t.maior(t.abrir(m, 2));
      }
      // Cor (com o topo do pão completado, se pedido)
      const corArr = new Float32Array(N * 3);
      for (let i = 0; i < N; i++) { corArr[i * 3] = R(i); corArr[i * 3 + 1] = G(i); corArr[i * 3 + 2] = B(i); }
      if (c.completar) {
        const { cx, cy, rx, ry, cor: base = [150, 82, 28], frente = [45, 32, 18] } = c.completar;
        const dentro = (x, y) => { const u = (x - cx) / rx, v = (y - cy) / ry; return u * u + v * v <= 1; };
        const ruim = c.completar.ruim ? new Function('r', 'g', 'b', 'return (' + c.completar.ruim + ');') : () => true;
        for (let y = Math.round(cy - ry); y <= cy + ry; y++) for (let x = Math.round(cx - rx); x <= cx + rx; x++) {
          if (!dentro(x, y)) continue; const i = y * W + x;
          if (m[i] && !ruim(R(i), G(i), B(i))) continue;
          m[i] = 1;
          const v = (y - (cy - ry)) / (2 * ry), u = Math.abs((x - cx) / rx);
          const n = (Math.random() - 0.5) * 10 + Math.sin(x * 0.07 + y * 0.3) * 6 + Math.sin(x * 0.021 - y * 0.11) * 9;
          corArr[i * 3] = base[0] + frente[0] * v - 20 * u * u + n; corArr[i * 3 + 1] = base[1] + frente[1] * v - 12 * u * u + n * 0.75; corArr[i * 3 + 2] = base[2] + frente[2] * v + n * 0.4;
        }
        for (let p = 0; p < 2; p++) {
          const c2 = corArr.slice();
          for (let y = Math.round(cy - ry - 2); y <= cy + ry + 2; y++) for (let x = Math.round(cx - rx - 2); x <= cx + rx + 2; x++) {
            const i = y * W + x; if (!m[i]) continue; let s0 = 0, s1 = 0, s2 = 0, q = 0;
            for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const v = i + dy * W + dx; if (!m[v]) continue; s0 += c2[v * 3]; s1 += c2[v * 3 + 1]; s2 += c2[v * 3 + 2]; q++; }
            corArr[i * 3] = s0 / q; corArr[i * 3 + 1] = s1 / q; corArr[i * 3 + 2] = s2 / q;
          }
        }
      }
      // Fio de calda/mel atravessando a camada: refeito com a cor dos dois lados (ou removido na borda)
      const fio = c.fio === undefined ? fioImagem : c.fio;
      if (fio) {
        const fx0 = fio.x0 - 2, fx1 = fio.x1 + 2;
        for (let y = y0; y < y1; y++) {
          if ((fio.pular || []).some(([a, b]) => y >= a && y <= b)) continue;
          if (fio.y && (y < fio.y[0] || y > fio.y[1])) continue;
          const ia = y * W + fx0 - 3, ib = y * W + fx1 + 3;
          const ok = m[ia] && m[ib];
          // Copia a textura real das laterais como espelho (metade esquerda espelha a esquerda,
          // metade direita espelha a direita), em vez de esticar uma cor só: sem faixa lisa
          const meio = (fx0 + fx1) / 2;
          for (let x = fx0; x <= fx1; x++) {
            const i = y * W + x; if (!m[i]) continue;
            if (!ok) { m[i] = 0; continue; }
            let sx = x < meio ? fx0 - 1 - (x - fx0) : fx1 + 1 + (fx1 - x);
            let si = y * W + sx;
            if (!m[si]) { sx = x < meio ? fx1 + 1 + (x - fx0) : fx0 - 1 - (fx1 - x); si = y * W + sx; }
            if (!m[si]) { m[i] = 0; continue; }
            for (let q = 0; q < 3; q++) corArr[i * 3 + q] = corArr[si * 3 + q];
          }
          // Costura suave no meio (2 px) para não aparecer a linha do espelho
          const xm = Math.round(meio);
          for (let x = xm - 1; x <= xm + 1; x++) {
            const i = y * W + x, a = i - 2, b = i + 2;
            if (m[i] && m[a] && m[b]) for (let q = 0; q < 3; q++) corArr[i * 3 + q] = (corArr[a * 3 + q] + corArr[b * 3 + q] + corArr[i * 3 + q]) / 3;
          }
        }
      }
      // Alfa com borda suave e recorte justo
      let alfa = new Float32Array(N); for (let i = 0; i < N; i++) alfa[i] = m[i];
      const tmp = new Float32Array(N);
      for (let p = 0; p < 2; p++) {
        for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { let s = 0, q = 0; for (let e = -1; e <= 1; e++) { const xx = p ? x : x + e, yy = p ? y + e : y; if (xx < 0 || yy < 0 || xx >= W || yy >= H) continue; s += alfa[yy * W + xx]; q++; } tmp[y * W + x] = s / q; }
        alfa.set(tmp);
      }
      for (let i = 0; i < N; i++) alfa[i] = Math.max(0, Math.min(1, (alfa[i] - 0.25) / 0.75));
      let a0 = W, b0 = H, a1 = 0, b1 = 0;
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (alfa[y * W + x] > 0.05) { if (x < a0) a0 = x; if (x > a1) a1 = x; if (y < b0) b0 = y; if (y > b1) b1 = y; }
      const mg = 4; a0 = Math.max(0, a0 - mg); b0 = Math.max(0, b0 - mg); a1 = Math.min(W - 1, a1 + mg); b1 = Math.min(H - 1, b1 + mg);
      const ow = a1 - a0 + 1, oh = b1 - b0 + 1;
      const cv = document.createElement('canvas'); cv.width = ow; cv.height = oh;
      const cx2 = cv.getContext('2d'); const od = cx2.createImageData(ow, oh);
      for (let y = 0; y < oh; y++) for (let x = 0; x < ow; x++) {
        const si = (y + b0) * W + x + a0, di = (y * ow + x) * 4;
        od.data[di] = corArr[si * 3]; od.data[di + 1] = corArr[si * 3 + 1]; od.data[di + 2] = corArr[si * 3 + 2]; od.data[di + 3] = Math.round(alfa[si] * 255);
      }
      cx2.putImageData(od, 0, 0);
      saidas.push({ nome: c.nome, cv, x: a0, y: b0, ow, oh });
    }
    if (previa) {
      document.body.innerHTML = ''; document.body.style.background = '#151b26';
      const box = document.createElement('div'); document.body.appendChild(box);
      const esc = Math.min(1, 800 / (saidas.reduce((s, o) => s + o.oh + 20, 0)));
      box.style.cssText = `position:relative;width:${W}px;height:3000px;transform:scale(${esc});transform-origin:0 0`;
      let y = 6; for (const o of saidas) { o.cv.style.cssText = `position:absolute;left:${o.x}px;top:${y}px`; box.appendChild(o.cv); y += o.oh + 20; }
    }
    const res = [];
    for (const o of saidas) {
      let st = '';
      if (salvar) {
        // .webp (o que o site usa) ou .png, conforme o nome
        const webp = /.webp$/.test(o.nome);
        const blob = await new Promise((ok) => o.cv.toBlob(ok, webp ? 'image/webp' : 'image/png', webp ? 0.86 : undefined));
        st = ' ' + (await fetch('/__salvar?nome=' + o.nome, { method: 'POST', body: blob })).status;
      }
      res.push(`${o.nome} ${o.ow}x${o.oh} @${o.x},${o.y}${st}`);
    }
    window.__ultimas = saidas;
    return res.join('\n');
  };
})();
