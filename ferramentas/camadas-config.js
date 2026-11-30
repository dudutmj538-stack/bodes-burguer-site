/*
 * Camadas de cada lanche nas imagens "explodidas" enviadas pelo usuário (ferramentas/fontes/*-camadas.webp).
 * area: [x0, y0, x1, y1] em pixels da imagem. Usado por recorte-camadas.js:
 *   for (const k in CFG) await cortarCamadas({ ...CFG[k], salvar: true });
 */
(function () {
const queijoAmarelo = 'r>175 && g>135 && b<150';
const cebolaRoxa = '(r>60 && b>g+4) || (r>140 && b>g*0.72 && r-g>15 && b>90)';
window.CFG = {
  'honey-brie': { src: 'fontes/honey-brie-camadas.webp', fundo: 'preto', camadas: [
    { nome: 'hb-pao-topo.png', area: [315, 60, 740, 236] },
    { nome: 'hb-rucula.png', area: [290, 238, 770, 360], abrir: 3 },
    { nome: 'hb-bacon.png', area: [310, 360, 740, 462] },
    { nome: 'hb-brie.png', area: [310, 462, 745, 598] },
    { nome: 'hb-carne.png', area: [320, 590, 735, 748], tirarCor: 'y<615 && r>200 && g>185 && b>140' },
    { nome: 'hb-pao-base.png', area: [315, 760, 740, 922] }
  ] },
  'zeca': { src: 'fontes/zeca-camadas.webp', fundo: 'preto', camadas: [
    { nome: 'zp-pao-topo.png', area: [315, 60, 740, 236] },
    { nome: 'zp-cebola-crisps.png', area: [305, 240, 745, 362], abrir: 4 },
    { nome: 'zp-bacon.png', area: [310, 362, 740, 460] },
    { nome: 'zp-queijo.png', area: [315, 462, 740, 612], cor: `fg && (y<588 || (${queijoAmarelo}))` },
    { nome: 'zp-carne.png', area: [320, 588, 735, 748], tirarCor: `y<612 && ${queijoAmarelo}` },
    { nome: 'zp-pao-base.png', area: [315, 760, 740, 922] }
  ] },
  'cheddar-bacon': { src: 'fontes/cheddar-bacon-camadas.webp', fundo: 'preto', camadas: [
    { nome: 'cb-pao-topo.png', area: [315, 60, 740, 236] },
    { nome: 'cb-bacon.png', area: [295, 250, 770, 356] },
    { nome: 'cb-bacon-crisps.png', area: [310, 360, 740, 460] },
    { nome: 'cb-cheddar.png', area: [305, 462, 750, 600], cor: 'fg && (y<585 || (r>195 && g>125))' },
    { nome: 'cb-carne.png', area: [320, 586, 735, 748], tirarCor: 'y<605 && r>195 && g>125' },
    { nome: 'cb-pao-base.png', area: [315, 760, 740, 922] }
  ] },
  'furioso': { src: 'fontes/furioso-camadas.webp', fundo: 'preto', camadas: [
    { nome: 'fu-pao-topo.png', area: [315, 60, 740, 242] },
    { nome: 'fu-onion-rings.png', area: [305, 250, 745, 435] },
    { nome: 'fu-queijo.png', area: [305, 433, 745, 630], cor: `fg && (y<590 || (${queijoAmarelo}))` },
    { nome: 'fu-costela.png', area: [320, 588, 735, 748], tirarCor: `y<630 && ${queijoAmarelo}` },
    { nome: 'fu-pao-base.png', area: [315, 760, 740, 922] }
  ] },
  'shita-salad': { src: 'fontes/shita-salad-camadas.webp', fundo: 'preto', camadas: [
    { nome: 'ss-pao-topo.png', area: [300, 60, 755, 250] },
    { nome: 'ss-shitake.png', area: [300, 255, 755, 414] },
    { nome: 'ss-queijo.png', area: [305, 415, 745, 566], tirarCor: 'g>r*1.0 && g>b+25' },
    { nome: 'ss-alface.png', area: [290, 528, 770, 686], tirarCor: 'y<566 && !(g>r*0.98 && g>b+25) && r>150', abrir: 4 },
    { nome: 'ss-cebola.png', area: [315, 686, 740, 765], abrir: 2, encher: false },
    { nome: 'ss-pao-base.png', area: [315, 765, 740, 922] }
  ] },
  'bull-cheddar': { src: 'fontes/bull-cheddar-camadas.webp', fundo: 'linha', camadas: [
    { nome: 'bc-pao-topo.png', area: [315, 60, 740, 236] },
    { nome: 'bc-bacon.png', area: [295, 248, 770, 358] },
    { nome: 'bc-bacon-cheddar.png', area: [300, 362, 750, 522] },
    { nome: 'bc-carne.png', area: [310, 512, 740, 664], tirarCor: 'y<530 && r>190 && g>120' },
    { nome: 'bc-cebola-caramelizada.png', area: [300, 664, 740, 766] },
    { nome: 'bc-pao-base.png', area: [315, 766, 740, 925] }
  ] },
  'bodes-bacon': { src: 'fontes/bodes-bacon-camadas.webp', fundo: 'linha', camadas: [
    { nome: 'bba-pao-topo.png', area: [270, 95, 830, 285] },
    { nome: 'bba-bacon.png', area: [255, 280, 815, 418] },
    { nome: 'bba-queijo.png', area: [260, 415, 845, 562], cor: `fg && (y<505 || (${queijoAmarelo}))` },
    { nome: 'bba-carne.png', area: [275, 505, 830, 712], tirarCor: `y<565 && ${queijoAmarelo}` },
    { nome: 'bba-pao-base.png', area: [265, 702, 845, 950] }
  ] },
  'bodes-hidroponico': { src: 'fontes/bodes-hidroponico-camadas.webp', fundo: 'linha', lados: [[236, 262], [872, 900]], camadas: [
    { nome: 'bh-pao-topo.png', area: [285, 70, 845, 252] },
    { nome: 'bh-alface.png', area: [255, 248, 870, 432], abrir: 4 },
    { nome: 'bh-cebola.png', area: [285, 432, 850, 522], cor: `fg && (${cebolaRoxa})`, abrir: 2, encher: false },
    { nome: 'bh-carne-queijo.png', area: [295, 518, 840, 702] },
    { nome: 'bh-pao-base.png', area: [280, 700, 865, 935] }
  ] },
  'mega': { src: 'fontes/mega-camadas.webp', fundo: 'linha', camadas: [
    { nome: 'mg-pao-topo.png', area: [285, 45, 765, 232] },
    { nome: 'mg-molho-gorgonzola.png', area: [295, 232, 760, 314] },
    { nome: 'mg-bacon.png', area: [280, 312, 770, 430] },
    { nome: 'mg-queijo.png', area: [285, 400, 770, 516], cor: `fg && (y<462 || (r>195 && g>155 && b<130))` },
    { nome: 'mg-carne.png', area: [290, 460, 760, 620], tirarCor: 'y<516 && r>195 && g>155 && b<130' },
    { nome: 'mg-alface.png', area: [260, 605, 785, 748], cor: `fg && (y>622 || g>r*0.85)`, tirarCor: 'y>722 && b>g+4', abrir: 4 },
    { nome: 'mg-cebola.png', area: [295, 724, 775, 800], cor: `fg && (${cebolaRoxa})`, abrir: 2, encher: false },
    { nome: 'mg-pao-base.png', area: [285, 770, 765, 980], tirarCor: `y<805 && (${cebolaRoxa})`,
      completar: { cx: 527, cy: 803, rx: 226, ry: 26, cor: [185, 140, 95], frente: [25, 20, 12], ruim: cebolaRoxa } }
  ] },
  'hidroponico-bacon': { src: 'fontes/hidroponico-bacon-camadas.webp', fundo: 'linha', camadas: [
    { nome: 'hbc-pao-topo.png', area: [315, 65, 740, 234] },
    { nome: 'hbc-alface.png', area: [305, 238, 750, 374], abrir: 4 },
    { nome: 'hbc-cebola.png', area: [315, 378, 735, 458], cor: `fg && (${cebolaRoxa})`, abrir: 2, encher: false },
    { nome: 'hbc-queijo.png', area: [315, 460, 740, 600], cor: 'fg && (y<588 || (r>170 && g>150 && b>70))' },
    { nome: 'hbc-carne.png', area: [320, 588, 735, 758], tirarCor: 'y<612 && r>175 && g>158 && b>70' },
    { nome: 'hbc-pao-base.png', area: [315, 765, 740, 925] }
  ] },
  'super-bodes': { src: 'fontes/super-bodes-camadas.webp', fundo: 'linha', camadas: [
    { nome: 'sb-pao-topo.png', area: [315, 75, 735, 226] },
    { nome: 'sb-bacon.png', area: [315, 262, 740, 352] },
    { nome: 'sb-carne-queijo-1.png', area: [315, 355, 745, 533] },
    { nome: 'sb-carne-queijo-2.png', area: [325, 530, 735, 622] },
    { nome: 'sb-carne-3.png', area: [325, 620, 735, 716] },
    { nome: 'sb-carne-4.png', area: [325, 714, 735, 808] },
    { nome: 'sb-pao-base.png', area: [320, 806, 735, 960] }
  ] },
  'bodes-junior': { src: 'fontes/bodes-junior-camadas.webp', fundo: 'linha', camadas: [
    { nome: 'bj-pao-topo.png', area: [325, 90, 840, 270] },
    { nome: 'bj-queijo.png', area: [305, 298, 860, 452] },
    { nome: 'bj-carne.png', area: [310, 450, 845, 636] },
    { nome: 'bj-pao-base.png', area: [305, 652, 850, 852] }
  ] }
};
// Fio de calda/mel vertical (colunas x0-x1); "pular" = trechos em que a calda faz parte do ingrediente
window.CFG['honey-brie'].fio = { x0: 517, x1: 534, pular: [[592, 660], [768, 1008]] };
window.CFG['zeca'].fio = { x0: 517, x1: 534, pular: [[588, 730], [768, 1008]] };
window.CFG['cheddar-bacon'].fio = { x0: 517, x1: 534, pular: [[586, 650], [768, 1008]] };
window.CFG['bull-cheddar'].fio = { x0: 517, x1: 534, pular: [[512, 560], [768, 1008]] };
window.CFG['hidroponico-bacon'].fio = { x0: 517, x1: 537, pular: [[588, 650], [768, 1008]] };
window.CFG['super-bodes'].fio = { x0: 517, x1: 534, pular: [[620, 665], [800, 1008]] };
window.CFG['bodes-bacon'].fio = { x0: 530, x1: 565, y: [286, 500] };

// ---- Ajustes finais usados nos recortes salvos (formas de pão/carne e cores de cada ingrediente) ----
const cil = (cx, rx, yt, yb, ry) => `((Math.abs(x-${cx})<=${rx} && y>=${yt} && y<=${yb}) || ((x-${cx})/${rx})**2+((y-${yt})/${ry})**2<1 || ((x-${cx})/${rx})**2+((y-${yb})/${ry})**2<1)`;
const forma = (cx, rx, yt, yb, ry, m = 7) => `(${cil(cx, rx - m, yt, yb, ry - m)}) || (fg && ${cil(cx, rx + 4, yt, yb, ry + 5)})`;
const cupula = (cx, rx, cy, ry, yc, m = 7) => `((((x-${cx})/${rx - m})**2+((y-${cy})/${ry - m})**2<1 && y<${yc - 3}) || (fg && ((x-${cx})/${rx + 4})**2+((y-${cy})/${ry + 4})**2<1 && y<${yc}))`;
const C = window.CFG;
let c;
// Furioso
c = C.furioso.camadas; const qf = 'r>150 && g>110 && b<130 && r-b>50';
c[2].cor = `fg && (y<590 || (${qf}))`; c[2].area[3] = 640; c[3].tirarCor = `y<640 && ${qf}`;
C['shita-salad'].camadas[4].fechar = 1;
// Bull Cheddar
C['bull-cheddar'].limite = 42; c = C['bull-cheddar'].camadas;
c[0].cor = cupula(525, 204, 222, 158, 229);
c[3].cor = forma(524, 204, 545, 638, 28); c[3].tirarCor = 'y<530 && r>190 && g>120';
c[4].cor = '(((x-518)/200)**2+((y-712)/44)**2<1) || (fg && ((x-518)/216)**2+((y-712)/56)**2<1)';
c[5].cor = `(${cil(526, 198, 800, 886, 24)}) || (fg && y<875 && ${cil(526, 209, 800, 886, 34)})`;
// Bode's Bacon
C['bodes-bacon'].limite = 40; c = C['bodes-bacon'].camadas; const qb = 'r>165 && g>105 && b<120 && r-b>80';
c[0].cor = cupula(550, 274, 262, 164, 281);
c[1].cor = 'fg && ((x-540)/280)**2+((y-350)/72)**2<1';
c[2].cor = `${qb} || (x>526 && x<570 && fg && y<540)`; c[2].area = [260, 412, 845, 566];
c[3].cor = forma(552, 270, 542, 668, 30); c[3].tirarCor = `y<566 && ${qb}`;
c[4].cor = `(${cil(556, 276, 742, 874, 32)}) || (fg && y<850 && ${cil(556, 284, 742, 874, 40)}) || (x>470 && x<610 && y>870 && y<952 && r>85 && r>g*1.9)`;
// Bode's Hidropônico
C['bodes-hidroponico'].limite = 36; c = C['bodes-hidroponico'].camadas;
c[0].cor = cupula(564, 273, 238, 166, 243);
c[1].cor = '((g>r*0.85 && g>b+25) || (fg && g>=r*0.93 && g>120 && b<g-15)) && ((x-562)/310)**2+((y-338)/96)**2<1';
c[3].cor = `${forma(570, 266, 592, 666, 28)} || (r>175 && g>135 && b<110 && y<640)`;
c[4].area = [280, 716, 865, 935]; c[4].cor = `(${cil(573, 276, 750, 882, 32)}) || (fg && y<840 && ${cil(573, 284, 750, 882, 40)})`;
// Mega
c = C.mega.camadas; const cr = '((r>60 && b>g+4) || (r>140 && b>g*0.72 && r-g>15 && b>90))';
c[0].cor = '((x-527)/229)**2+((y-214)/161)**2<1 && y<221';
c[1].cor = 'r>150 && b>95 && ((x-528)/228)**2+((y-271)/42)**2<1';
c[2].cor = '((r>g*1.9 && r>90) || (b>g*0.72 && r>120 && r-g>40) || (r>200 && g>150)) && ((x-526)/242)**2+((y-368)/60)**2<1'; c[2].area[3] = 402;
c[3].cor = 'r>175 && g>140 && b<115 && r-b>85'; c[3].area = [280, 400, 775, 516];
c[4].cor = cil(525, 228, 497, 585, 28); c[4].tirarCor = 'y<520 && r>195 && g>155 && b<120';
c[5].cor = '((g>r*0.92 && g>b+18) || (g>170 && r>160 && b>110 && g>=r*0.97)) && ((x-525)/262)**2+((y-678)/72)**2<1'; c[5].tirarCor = 'y>722 && b>g+4';
c[6].cor = `${cr} && ((x-534)/240)**2+((y-762)/42)**2<1`;
c[7].cor = cil(525, 227, 808, 934, 28); c[7].tirarCor = `y<800 && ${cr}`;
c[7].completar = { cx: 525, cy: 806, rx: 222, ry: 26, cor: [190, 150, 105], frente: [25, 20, 12], ruim: cr };
// Hidropônico Bacon
c = C['hidroponico-bacon'].camadas; const fioC = '(x>513 && x<541)';
c[0].cor = '((x-527)/202)**2+((y-221)/151)**2<1 && y<228';
c[1].cor = `(${fioC} || (g>r*0.92 && g>b+18) || (g>170 && r>150 && b>100 && g>=r*0.97)) && ((x-527)/222)**2+((y-304)/66)**2<1`;
c[3].cor = `((r>150 && g>130 && b>60 && r-b>25 && r-g<45) || (${fioC} && y<585)) && y<600 && ((x-527)/225)**2+((y-530)/80)**2<1`;
c[4].cor = cil(527, 203, 622, 724, 27); c[4].tirarCor = 'y<612 && r>175 && g>160 && b>80 && r-b>25';
c[5].cor = cil(527, 206, 800, 884, 30);
// Super Bode's (a cebola caramelizada da foto não está na receita: fica fora)
c = C['super-bodes'].camadas;
c[0].cor = '((x-525)/203)**2+((y-221)/146)**2<1 && y<213';
c[2].cor = `${cil(530, 204, 434, 506, 25)} || (y<480 && r>170 && g>160 && b>100 && ((x-530)/215)**2+((y-420)/70)**2<1)`;
c[3].cor = `${cil(530, 201, 562, 598, 24)} || (y<590 && r>180 && g>150 && ((x-530)/215)**2+((y-575)/50)**2<1)`;
c[4].cor = cil(530, 200, 650, 692, 25);
c[5].cor = cil(530, 200, 742, 778, 25);
c[6].cor = `${cil(527, 203, 816, 910, 30)} || (x>480 && x<575 && y>900 && y<960 && r>140 && g>80 && b<90)`;
// Bode's Junior
C['bodes-junior'].limite = 38; c = C['bodes-junior'].camadas;
c[0].cor = cupula(584, 250, 252, 154, 266);
c[1].cor = '(fg || (r>135 && g>80 && b<85 && r-b>85)) && r>110 && r-b>70 && g>r*0.45';
c[2].cor = forma(577, 258, 490, 598, 32, 8);
c[3].cor = cil(577, 260, 700, 806, 33);
})();
