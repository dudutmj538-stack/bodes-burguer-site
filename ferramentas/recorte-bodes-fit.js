/*
 * Recorte das camadas do Bodes Fit a partir de fontes/bodes-fit-camadas.webp (fundo de madeira).
 * Uso: abrir ferramentas/recorte.html (servidor com -Ferramentas) e rodar no console:
 *   const s = document.createElement('script'); s.src = 'recorte-bodes-fit.js'; document.body.appendChild(s);
 *   await window.recorteBodesFit({ salvar: true })
 */
window.recorteBodesFit = async function ({ salvar = false } = {}) {
  const im = await new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.src = 'fontes/bodes-fit-camadas.webp'; });
  const W = im.naturalWidth, H = im.naturalHeight, N = W * H;
  const cv0 = document.createElement('canvas'); cv0.width = W; cv0.height = H;
  const cx0 = cv0.getContext('2d'); cx0.drawImage(im, 0, 0);
  const d = cx0.getImageData(0, 0, W, H).data;
  const R = (i) => d[i * 4], G = (i) => d[i * 4 + 1], B = (i) => d[i * 4 + 2];
  const lum = (i) => 0.3 * R(i) + 0.59 * G(i) + 0.11 * B(i);

  // Classificação de cor: comida x madeira
  const comida = (i) => { const r = R(i), g = G(i), b = B(i); return lum(i) > 150 || (r > 55 && b < r * 0.16) || (g > 60 && g > r * 0.85 && g > b + 30) || (r > 70 && b > g + 6); };
  const verde = (i) => G(i) > R(i) * 0.88 && G(i) > B(i) + 20;
  const oliva = (i) => G(i) > R(i) * 0.75 && B(i) < G(i) * 0.55 && G(i) > 85;
  const palido = (i) => R(i) - G(i) < 25;
  const cebolaPx = (i) => { const r = R(i), g = G(i), b = B(i); return (r > 60 && b > g + 4) || (r > 110 && b > g * 0.72 && r - g > 20 && r - g < 80 && b > 50); };
  const F = new Uint8Array(N); for (let i = 0; i < N; i++) F[i] = comida(i) ? 1 : 0;

  // Morfologia (vizinhança em disco, para não deixar quinas quadradas)
  function morf(src, k, dilatar) {
    const off = [];
    for (let dy = -k; dy <= k; dy++) for (let dx = -k; dx <= k; dx++) if (dx * dx + dy * dy <= k * k + k * 0.8) off.push([dx, dy]);
    const out = new Uint8Array(N);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      let v = dilatar ? 0 : 1;
      for (const [dx, dy] of off) {
        const xx = x + dx, yy = y + dy;
        const s = xx < 0 || yy < 0 || xx >= W || yy >= H ? 0 : src[yy * W + xx];
        if (dilatar && s) { v = 1; break; }
        if (!dilatar && !s) { v = 0; break; }
      }
      out[y * W + x] = v;
    }
    return out;
  }
  const fechar = (m, k) => morf(morf(m, k, true), k, false);
  const abrir = (m, k) => morf(morf(m, k, false), k, true);
  function maior(m) {
    const lab = new Int32Array(N), q = new Int32Array(N); let id = 0, best = 0, bestT = 0;
    for (let i = 0; i < N; i++) {
      if (!m[i] || lab[i]) continue; id++; let a = 0, b = 0; q[b++] = i; lab[i] = id;
      while (a < b) { const k = q[a++], x = k % W; for (const v of [x > 0 ? k - 1 : -1, x < W - 1 ? k + 1 : -1, k - W, k + W]) if (v >= 0 && v < N && m[v] && !lab[v]) { lab[v] = id; q[b++] = v; } }
      if (b > bestT) { bestT = b; best = id; }
    }
    const o = new Uint8Array(N); for (let i = 0; i < N; i++) o[i] = lab[i] === best ? 1 : 0; return o;
  }
  function preencherBuracos(m) {
    const vis = new Uint8Array(N), q = new Int32Array(N); let a = 0, b = 0;
    const push = (i) => { if (!m[i] && !vis[i]) { vis[i] = 1; q[b++] = i; } };
    for (let x = 0; x < W; x++) { push(x); push((H - 1) * W + x); }
    for (let y = 0; y < H; y++) { push(y * W); push(y * W + W - 1); }
    while (a < b) { const k = q[a++], x = k % W; if (x > 0) push(k - 1); if (x < W - 1) push(k + 1); if (k >= W) push(k - W); if (k < N - W) push(k + W); }
    const o = new Uint8Array(N); for (let i = 0; i < N; i++) o[i] = m[i] || !vis[i] ? 1 : 0; return o;
  }
  // Na borda vale a cor real (sem "dentes" de madeira); no miolo vale o preenchimento
  function bordaFiel(m, sel, faixa) {
    const miolo = morf(m, faixa, false);
    const selD = morf(sel, 1, true);
    const o = new Uint8Array(N); for (let i = 0; i < N; i++) o[i] = m[i] && (miolo[i] || selD[i]) ? 1 : 0;
    return maior(abrir(o, 2));
  }
  function linhas(m, y0, y1) {
    for (let y = y0; y <= y1; y++) { let a = -1, b = -1; for (let x = 0; x < W; x++) if (m[y * W + x]) { if (a < 0) a = x; b = x; } if (a >= 0) for (let x = a; x <= b; x++) m[y * W + x] = 1; }
    return m;
  }
  function camada(fn, [x0, y0, x1, y1], k, encher) {
    const sel = new Uint8Array(N);
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { const i = y * W + x; if (fn(i, x, y)) sel[i] = 1; }
    let r = k ? fechar(sel, k) : sel.slice();
    for (let i = 0; i < N; i++) { const x = i % W, y = (i / W) | 0; if (x < x0 || x >= x1 || y < y0 || y >= y1) r[i] = 0; }
    r = maior(r); if (encher) r = preencherBuracos(r);
    return { m: r, sel };
  }

  const baseDentro = (x, y) => { const u = (x - 543) / (y > 850 ? 283 : 290); if (Math.abs(u) >= 1) return false; return y <= 864 + 66 * Math.sqrt(1 - u * u); };
  const topoBase = (x, y) => { const u = (x - 543) / 293, v = (y - 776) / 30; return u * u + v * v <= 1; };

  const L = {};
  let c;
  c = camada((i) => F[i], [230, 40, 870, 306], 6, true); L.topo = bordaFiel(linhas(c.m, 215, 278), c.sel, 6);
  c = camada((i, x, y) => F[i] && !(y > 440 && (verde(i) || palido(i))), [200, 300, 870, 505], 6, true); L.frango = bordaFiel(c.m, c.sel, 7);
  c = camada((i, x, y) => ((F[i] && (verde(i) || (y > 470 && !cebolaPx(i)))) || oliva(i)) && !(y > 640 && cebolaPx(i)), [200, 445, 900, 690], 5, true); L.alface = bordaFiel(c.m, c.sel, 7);
  c = camada((i) => cebolaPx(i), [230, 640, 860, 820], 3, false); L.cebola = maior(abrir(c.m, 1));
  c = camada((i, x, y) => F[i] && baseDentro(x, y) && !(y < 815 && cebolaPx(i)), [230, 730, 860, 950], 6, true);
  L.base = linhas(c.m, 790, 900);
  for (let i = 0; i < N; i++) { const x = i % W, y = (i / W) | 0; if (L.base[i] && !baseDentro(x, y)) L.base[i] = 0; }
  // Frango x alface: o que é verde/claro fica na alface
  for (let i = 0; i < N; i++) if (L.frango[i] && L.alface[i]) { if (verde(i) || palido(i) || oliva(i)) L.frango[i] = 0; else L.alface[i] = 0; }

  // Base: completa o topo do pão que ficava sob a cebola
  const ceb = morf(L.cebola, 5, true);
  const cor = new Float32Array(N * 3); for (let i = 0; i < N; i++) { cor[i * 3] = R(i); cor[i * 3 + 1] = G(i); cor[i * 3 + 2] = B(i); }
  const ruido = (gw, gh) => { const a = new Float32Array((gw + 1) * (gh + 1)); for (let i = 0; i < a.length; i++) a[i] = Math.random() - 0.5; return (x, y) => { const fx = x / W * gw, fy = y / H * gh, ix = fx | 0, iy = fy | 0, tx = fx - ix, ty = fy - iy; const g = (i, j) => a[j * (gw + 1) + i]; return (g(ix, iy) * (1 - tx) + g(ix + 1, iy) * tx) * (1 - ty) + (g(ix, iy + 1) * (1 - tx) + g(ix + 1, iy + 1) * tx) * ty; }; };
  const n1 = ruido(60, 120), n2 = ruido(220, 500);
  const base2 = new Uint8Array(N);
  for (let i = 0; i < N; i++) { const x = i % W, y = (i / W) | 0; base2[i] = L.base[i] || topoBase(x, y) ? 1 : 0; }
  for (let y = 735; y < 830; y++) for (let x = 240; x < 850; x++) {
    const i = y * W + x;
    if (!base2[i]) continue;
    if (L.base[i] && !ceb[i] && !(B(i) > G(i) * 0.62)) continue;
    const v = Math.max(0, Math.min(1, (y - 746) / 60)), u = Math.abs((x - 543) / 293);
    const n = n1(x, y) * 26 + n2(x, y) * 18 + (Math.random() - 0.5) * 8;
    cor[i * 3] = 150 + 45 * v - 20 * u * u + n; cor[i * 3 + 1] = 82 + 32 * v - 12 * u * u + n * 0.75; cor[i * 3 + 2] = 28 + 18 * v + n * 0.4;
  }
  for (let p = 0; p < 2; p++) {
    const c2 = cor.slice();
    for (let y = 736; y < 828; y++) for (let x = 241; x < 849; x++) {
      const i = y * W + x; if (!base2[i]) continue; let s0 = 0, s1 = 0, s2 = 0, k = 0;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const v = i + dy * W + dx; if (!base2[v]) continue; s0 += c2[v * 3]; s1 += c2[v * 3 + 1]; s2 += c2[v * 3 + 2]; k++; }
      cor[i * 3] = s0 / k; cor[i * 3 + 1] = s1 / k; cor[i * 3 + 2] = s2 / k;
    }
  }

  // Exporta com borda suavizada
  function exportar(mask, corArr) {
    let alfa = new Float32Array(N); for (let i = 0; i < N; i++) alfa[i] = mask[i];
    const tmp = new Float32Array(N);
    for (let p = 0; p < 2; p++) {
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { let s = 0, k = 0; for (let t = -1; t <= 1; t++) { const xx = p ? x : x + t, yy = p ? y + t : y; if (xx < 0 || yy < 0 || xx >= W || yy >= H) continue; s += alfa[yy * W + xx]; k++; } tmp[y * W + x] = s / k; }
      alfa.set(tmp);
    }
    for (let i = 0; i < N; i++) alfa[i] = Math.max(0, Math.min(1, (alfa[i] - 0.25) / 0.75));
    let x0 = W, y0 = H, x1 = 0, y1 = 0;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (alfa[y * W + x] > 0.05) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    const m = 4; x0 = Math.max(0, x0 - m); y0 = Math.max(0, y0 - m); x1 = Math.min(W - 1, x1 + m); y1 = Math.min(H - 1, y1 + m);
    const ow = x1 - x0 + 1, oh = y1 - y0 + 1;
    const cv = document.createElement('canvas'); cv.width = ow; cv.height = oh;
    const cx = cv.getContext('2d'); const od = cx.createImageData(ow, oh);
    for (let y = 0; y < oh; y++) for (let x = 0; x < ow; x++) {
      const si = (y + y0) * W + x + x0, di = (y * ow + x) * 4;
      od.data[di] = corArr ? corArr[si * 3] : d[si * 4]; od.data[di + 1] = corArr ? corArr[si * 3 + 1] : d[si * 4 + 1]; od.data[di + 2] = corArr ? corArr[si * 3 + 2] : d[si * 4 + 2];
      od.data[di + 3] = Math.round(alfa[si] * 255);
    }
    cx.putImageData(od, 0, 0);
    return { cv, x0, y0, ow, oh };
  }
  const out = { topo: exportar(L.topo), frango: exportar(L.frango), alface: exportar(L.alface), cebola: exportar(L.cebola), base: exportar(base2, cor) };
  window.__fitOut = out;

  // Prévia sobre fundo escuro
  document.body.innerHTML = ''; document.body.style.background = '#151b26';
  const box = document.createElement('div'); box.style.cssText = 'position:relative;width:1081px;height:1300px;transform:scale(.6);transform-origin:0 0';
  document.body.appendChild(box); let y = 10;
  for (const k of ['topo', 'frango', 'alface', 'cebola', 'base']) { const o = out[k]; o.cv.style.cssText = `position:absolute;left:${o.x0}px;top:${y}px;width:${o.ow}px;height:${o.oh}px`; box.appendChild(o.cv); y += o.oh + 24; }

  const nomes = { topo: 'fit-pao-topo.png', frango: 'fit-frango.png', alface: 'fit-alface.png', cebola: 'fit-cebola-roxa.png', base: 'fit-pao-base.png' };
  const res = [];
  for (const k in nomes) {
    let st = '';
    if (salvar) { const blob = await new Promise((ok) => out[k].cv.toBlob(ok, 'image/png')); st = ' ' + (await fetch('/__salvar?nome=' + nomes[k], { method: 'POST', body: blob })).status; }
    res.push(nomes[k] + ' ' + out[k].ow + 'x' + out[k].oh + st);
  }
  return res;
};
