// Versão stories: 31 s, mapa em perspectiva, cortes em 120 BPM (1 tempo = 0,5 s). Sem fotos.
import { montarTempo } from './composicao.js';
import { criarGlobo } from './globo.js';
const W = 1080, H = 1920, TAU = Math.PI * 2, AM = '#FFD02E', VM = '#FF4B23', BR = '#FFFFFF', ESC = '#04211A';
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, k) => a + (b - a) * k, fase = (t, a, b) => clamp((t - a) / (b - a));
const io = k => k < .5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2, out = k => 1 - (1 - k) ** 4, bate = k => { const c = 1.9; return 1 + (c + 1) * (k - 1) ** 3 + c * (k - 1) ** 2; };
const mx = lon => (lon + 180) / 360, my = lat => { const s = Math.sin(lat * Math.PI / 180); return .5 - Math.log((1 + s) / (1 - s)) / (4 * Math.PI); };

// Roteiro: destaque = um evento em tela cheia; rajada = vários em sequência. Todas as 33 viagens passam, em ordem.
export const CENAS = [
  { tipo: 'abre', ini: 0, fim: 3, cam: [-39.4, -4.7, 120, -7], cam2: [-38.7, -4.1, 330, 0] },
  { tipo: 'rajada', ini: 3, fim: 5.5, de: 1, ate: 6, cam: [-39.35, -4.95, 215, 5] },
  { tipo: 'destaque', ini: 5.5, fim: 8, id: 7, l1: 'Haras', l2: 'Primavera', sub: 'XIX Torneio, Aquiraz-CE', cam: [-38.5, -3.9, 1250, -9] },
  { tipo: 'destaque', ini: 8, fim: 10.5, id: 8, l1: 'Normandia', sub: 'Festival da Melancia, Roraima', cam: [-49.3, -2.2, 37, 6] },
  { tipo: 'rajada', ini: 10.5, fim: 12.5, de: 9, ate: 12, cam: [-41.6, -6, 118, -5] },
  { tipo: 'destaque', ini: 12.5, fim: 15, id: 13, l1: 'Sorocaba', sub: 'Mega Race, em maio', cam: [-44, -16, 33, -8] },
  { tipo: 'rajada', ini: 15, fim: 17, pesos: { 16: 2 }, de: 14, ate: 18, cam: [-42.8, -15, 37, 4] },
  { tipo: 'destaque', ini: 17, fim: 19.5, id: 19, l1: 'Uatumã', sub: 'GP Mega Uatumã, Amazonas', cam: [-48.4, -4.4, 41, 7] },
  { tipo: 'rajada', ini: 19.5, fim: 23, de: 20, ate: 32, cam: [-42.6, -7.4, 88, -4] },
  { tipo: 'destaque', ini: 23, fim: 26, id: 33, l1: 'Quixelô', sub: 'GP Lagoa do Jatobá', sub2: 'o último do ano', cam: [-39.0, -5.3, 225, 6] },
  { tipo: 'soma', ini: 26, fim: 27.5, cam: [-47.6, -10.6, 34, 0] },
  { tipo: 'fecha', ini: 27.5, fim: 31, cam: [-46, -9, 38, -5] },
];
// "Quase uma volta ao mundo": 22 s. As 33 rotas saem em ordem cronológica; só estes nomes aparecem, cada um no seu lugar do ano.
export const VOLTA = [
  { tipo: 'globo', ini: 0, fim: 7.5, cam: [-47, -13, 26, 0] },
  { tipo: 'mergulho', ini: 7.5, fim: 9.5, cam: [-47, -13, 28, 0] },
  { tipo: 'lances', ini: 9.5, fim: 18, cam: [-46.6, -13.2, 28, 0], nomes: { 7: [['Haras', 'Primavera'], 'março'], 8: [['Normandia'], 'março'], 13: [['Sorocaba'], 'maio'], 19: [['Uatumã'], 'julho'], 33: [['Quixelô'], 'dezembro'] } },
  { tipo: 'soma', ini: 18, fim: 19.5, l1: '33 viagens', cam: [-47.6, -10.6, 34, 0] },
  { tipo: 'fecha', ini: 19.5, fim: 22, cam: [-46, -9, 38, -5] },
];
const VOLTA_TERRA = 40075; // km, linha do Equador

export async function criarStories(canvas, dados, { base = '', escala = 1, roteiro = 'stories' } = {}) {
  const volta_ = roteiro === 'volta', cenas = volta_ ? VOLTA : CENAS, TOTAL = cenas.at(-1).fim;
  canvas.width = W * escala; canvas.height = H * escala; const c = canvas.getContext('2d', { alpha: false });
  const { destinos, rotas, mapa } = dados, T = montarTempo(dados.viagens, dados.edicao), ev = id => T.eventos[id - 1];
  await Promise.all([600, 700].map(async p => document.fonts.add(await new FontFace('Barlow Condensed', `url(${base}assets/fonts/barlow-condensed-latin-${p}-normal.woff2)`, { weight: p }).load())));
  const F = [mx(destinos.fortaleza.lon), my(destinos.fortaleza.lat)], rel = ([a, b]) => [mx(a) - F[0], my(b) - F[1]];
  const camadas = await Promise.all(mapa.camadas.map(async (l, i) => {
    const im = new Image(); im.src = `${base}assets/mapa/stories-${l.nome}.jpg`; await im.decode(); const nat = l.w / (l.x1 - l.x0); if (!i) return { ...l, im, nat };
    const k = document.createElement('canvas'); k.width = l.w; k.height = l.h; const g = k.getContext('2d'), m = 240; g.drawImage(im, 0, 0); g.globalCompositeOperation = 'destination-out';
    for (const [x0, y0, x1, y1, a, b, w, h] of [[0, 0, m, 0, 0, 0, m, l.h], [l.w, 0, l.w - m, 0, l.w - m, 0, m, l.h], [0, 0, 0, m, 0, 0, l.w, m], [0, l.h, 0, l.h - m, 0, l.h - m, l.w, m]]) { const gr = g.createLinearGradient(x0, y0, x1, y1); gr.addColorStop(0, '#000'); gr.addColorStop(1, 'transparent'); g.fillStyle = gr; g.fillRect(a, b, w, h); }
    return { ...l, im: k, nat };
  }));
  const cam2d = an => { const p = new Path2D(); for (const r of an) { r.forEach((q, i) => { const [x, y] = rel(q); i ? p.lineTo(x, y) : p.moveTo(x, y); }); p.closePath(); } return p; };
  const pUF = cam2d(Object.values(mapa.ufs).flat()), pPais = cam2d(mapa.paises), porUF = Object.fromEntries(Object.entries(mapa.ufs).map(([k, v]) => [k, cam2d(v)]));

  const globo = volta_ ? await criarGlobo(base, destinos.fortaleza, AM) : null, fracao = T.km / VOLTA_TERRA;
  // rotas: estrada no chão (geometria OSM); avião com altura
  const linha = {};
  for (const [k, d] of Object.entries(destinos)) {
    if (k === 'fortaleza') continue; const D = rel([d.lon, d.lat]), aereo = !rotas[k], p = [];
    if (aereo) for (let i = 0; i <= 70; i++) { const u = i / 70; p.push([D[0] * u, D[1] * u, Math.sin(u * Math.PI)]); } else for (const q of [[0, 0], ...rotas[k].pontos.map(rel), D]) p.push([...q, 0]);
    const ac = [0]; for (let i = 1; i < p.length; i++) ac.push(ac[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])); linha[k] = { p, ac, L: ac.at(-1), D, aereo };
  }
  const em = (l, u) => { const s = clamp(u) * l.L; let i = 1; while (i < l.ac.length - 1 && l.ac[i] < s) i++; const k = clamp((s - l.ac[i - 1]) / ((l.ac[i] - l.ac[i - 1]) || 1)); return { i, q: l.p[i].map((v, j) => mix(l.p[i - 1][j], v, k)) }; };

  // ---------- chão em perspectiva: desenha visto de cima e deforma linha a linha
  const DIST = 1850, TH = 38 * Math.PI / 180, ST = Math.sin(TH), CT = Math.cos(TH), CY = 800, SW = 1960, Y0 = -2080, Y1 = 900;
  const chao = document.createElement('canvas'); chao.width = SW; chao.height = Y1 - Y0; const g = chao.getContext('2d', { alpha: false });
  let q; // câmera corrente: {x,y (mercator rel.), S, r}
  const camera = ([lon, lat, pxg, rot]) => { const [x, y] = rel([lon, lat]); return { x, y, S: pxg * 360, r: rot * Math.PI / 180 }; };
  const mc = (a, b, k) => { const S = Math.exp(mix(Math.log(a.S), Math.log(b.S), k)); const w = Math.abs(a.S - b.S) < 1 ? k : (1 / a.S - 1 / S) / (1 / a.S - 1 / b.S); return { S, x: mix(a.x, b.x, w), y: mix(a.y, b.y, w), r: mix(a.r, b.r, k) }; };
  function proj([x, y, h = 0], alt = 0) { const dx = (x - q.x) * q.S, dy = (y - q.y) * q.S, cs = Math.cos(q.r), sn = Math.sin(q.r), X = dx * cs - dy * sn, Y = dx * sn + dy * cs, z = h * alt, e = DIST / Math.max(200, DIST - Y * ST - z * CT); return [540 + X * e, CY + (Y * CT - z * ST) * e, e]; }
  function mapaBase(ufs = 0) {
    g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#05242F'; g.fillRect(0, 0, SW, chao.height); g.translate(SW / 2, -Y0); g.rotate(q.r); g.scale(q.S, q.S); g.translate(-q.x, -q.y); g.imageSmoothingQuality = 'medium';
    for (const [i, l] of camadas.entries()) { const a = i ? fase(q.S / l.nat, .3, .5) : 1; if (!a) continue; g.globalAlpha = a; g.drawImage(l.im, l.x0 - F[0], l.y0 - F[1], l.x1 - l.x0, l.y1 - l.y0); }
    g.globalAlpha = .55; g.fillStyle = '#062A26'; g.fill(pPais); g.globalAlpha = .3; g.lineWidth = 2.4 / q.S; g.strokeStyle = '#D8FFE6'; g.stroke(pUF);
    if (ufs) { g.globalAlpha = .5 * ufs; g.fillStyle = AM; for (const u of new Set(T.eventos.map(e => e.uf))) g.fill(porUF[u]); }
    g.globalAlpha = 1;
    for (let sy = 0; sy < H; sy += 2) { const k = (sy + 1 - CY) / DIST, Y = DIST * k / (CT + k * ST), e = DIST / (DIST - Y * ST), k2 = (sy + 3 - CY) / DIST, h = Math.max(1, DIST * k2 / (CT + k2 * ST) - Y), w = W / e; c.drawImage(chao, SW / 2 - w / 2, clamp(Y - Y0, 0, chao.height - h), w, h, 0, sy, W, 2.6); }
  }
  function sombras() {
    const n = c.createLinearGradient(0, 0, 0, 620); n.addColorStop(0, 'rgba(4,33,26,.88)'); n.addColorStop(1, 'rgba(4,33,26,0)'); c.fillStyle = n; c.fillRect(0, 0, W, 620);
    const b = c.createLinearGradient(0, 950, 0, 1500); b.addColorStop(0, 'rgba(4,33,26,0)'); b.addColorStop(1, 'rgba(4,33,26,.94)'); c.fillStyle = b; c.fillRect(0, 950, W, 970);
  }
  const altura = l => Math.hypot(...l.D) * q.S * .34;
  function rota(l, a, b, { cor = AM, larg = 14, al = 1, brilho = 0, sombra = 0 } = {}) {
    if (b - a < .002 || al <= 0) return; const A = em(l, a), B = em(l, b), pts = [A.q, ...l.p.slice(A.i, B.i), B.q], h = altura(l); c.save(); c.lineCap = c.lineJoin = 'round';
    const tr = (hh, s, w, o) => { c.beginPath(); pts.forEach((p, i) => { const [x, y] = proj(p, hh); i ? c.lineTo(x, y) : c.moveTo(x, y); }); c.strokeStyle = s; c.lineWidth = w; c.globalAlpha = al * o; c.stroke(); };
    if (sombra && l.aereo) tr(0, '#00130E', larg * 1.3, .45); if (brilho) tr(h, cor, larg * 3, .2); else if (!l.aereo && larg > 8) tr(0, '#00130E', larg + 8, .5); if (l.aereo && larg < 8) c.setLineDash([16, 12]); tr(h, cor, larg, 1); c.restore();
  }
  function ponto(p, r, cor, k = 1) { if (k <= 0) return; const [x, y, e] = proj(p); c.save(); c.globalAlpha = clamp(k * 2); for (const [m, s] of [[1.55, 'rgba(0,19,14,.5)'], [1.25, BR], [.85, cor]]) { c.beginPath(); c.ellipse(x, y, r * e * m * bate(k), r * e * m * .82 * bate(k), 0, 0, TAU); c.fillStyle = s; c.fill(); } c.restore(); }
  function onda(p, k, cor, R = 170) { if (k <= 0 || k >= 1) return; const [x, y] = proj(p); c.save(); c.globalAlpha = 1 - k; c.strokeStyle = cor; c.lineWidth = 14 * (1 - k) + 2; c.beginPath(); c.ellipse(x, y, R * out(k), R * .78 * out(k), 0, 0, TAU); c.stroke(); c.restore(); }
  function aviao(l, u, volta) {
    const h = altura(l), [x, y] = proj(em(l, u).q, h), [x2, y2] = proj(em(l, clamp(u + (volta ? -.02 : .02))).q, h), [x0, y0] = proj(em(l, clamp(u - (volta ? -.02 : .02))).q, h); c.save(); c.translate(x, y); c.rotate(Math.atan2(y2 - y0, x2 - x0)); c.scale(2.3, 2.3); c.beginPath();
    [[34, 0], [27, -5], [10, -6], [-8, -34], [-16, -34], [-6, -6], [-22, -5], [-29, -15], [-35, -15], [-31, 0], [-35, 15], [-29, 15], [-22, 5], [-6, 6], [-16, 34], [-8, 34], [10, 6], [27, 5]].forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.closePath(); c.shadowColor = 'rgba(0,19,14,.6)'; c.shadowBlur = 18; c.shadowOffsetY = 16; c.fillStyle = BR; c.fill(); c.restore();
  }
  // ---------- texto
  const fonte = (px, p = 700) => { c.font = `${p} ${px}px "Barlow Condensed",sans-serif`; };
  function texto(s, y, px, { cor = BR, p = 700, x = 80, al = 'left', a = 1, larg = 920 } = {}) { c.save(); fonte(px, p); const w = c.measureText(s).width; if (w > larg) { px *= larg / w; fonte(px, p); } c.globalAlpha *= a; c.textAlign = al; c.shadowColor = 'rgba(0,19,14,.55)'; c.shadowBlur = 22; c.fillStyle = cor; c.fillText(s, x, y); c.restore(); return px; }
  // palavra que entra por baixo de uma máscara
  function bater(s, y, px, k, o = {}) { k = clamp(k); if (k <= 0) return; fonte(px, o.p || 700); const w = c.measureText(s).width, f = Math.min(px, px * (o.larg || 920) / w); c.save(); c.beginPath(); c.rect(0, y - f * .98, W, f * 1.26); c.clip(); c.translate(0, (1 - out(k)) * f * 1.15); texto(s, y, f, o); c.restore(); return f; }
  // faixas de farda de jóquei como corte
  function faixas(t, em_, cores) { const k = (t - em_) / .56 + .5; if (k <= 0 || k >= 1) return; c.save(); c.translate(540, 960); c.rotate(-.42); const n = 6, h = 2700 / n; for (let i = 0; i < n; i++) { const d = i * .045, a = io(fase(k, d, .5 + d * .4)), b = io(fase(k, .5 + d * .4, .78 + d)); c.fillStyle = cores[i % cores.length]; const x0 = -1500 + 3000 * b, x1 = -1500 + 3000 * a; if (x1 > x0) c.fillRect(x0, -1350 + i * h, x1 - x0, h + 2); } c.restore(); }
  function contador(n, pulso) { c.save(); fonte(150); const s = String(n), z = 1 + .22 * (1 - out(pulso)); c.translate(80, 390); c.scale(z, z); c.shadowColor = 'rgba(0,19,14,.55)'; c.shadowBlur = 20; c.fillStyle = AM; c.fillText(s, 0, 0); const w = c.measureText(s).width; fonte(54, 600); c.fillStyle = BR; c.fillText(n === 1 ? 'viagem' : 'viagens', w + 18, 0); c.restore(); }
  const marca = (a = 1) => { texto('Telmo Campos 2026', 390, 50, { p: 600, x: 1000, al: 'right', a }); };

  const credito = () => texto('Mapa: © OpenStreetMap, Natural Earth, IBGE, Mapzen/AWS', 1640, 24, { p: 600, a: .6 });
  const alvo = VOLTA[2], dur = id => ({ 7: 1.15, 8: .95, 13: .95, 19: .95, 33: 1.25 })[id] || (id < 7 ? .17 : id > 19 ? .105 : .12), em0 = [], CE = camera([-39.3, -4.9, 225, -3]), PR = camera([-38.55, -3.95, 900, -5]), QX = camera([-39, -5.3, 240, 4]), BR0 = camera(alvo.cam);
  { let a = .05; const soma = T.eventos.reduce((x, e) => x + dur(e.id), 0), k = (alvo.fim - alvo.ini - .15) / soma; for (const e of T.eventos) { em0[e.id] = [a, a += dur(e.id) * k]; } }
  const fundo = () => { const h = c.createRadialGradient(540, 760, 100, 540, 900, 1200); h.addColorStop(0, '#0B3B3B'); h.addColorStop(1, '#03171A'); c.fillStyle = h; c.fillRect(0, 0, W, H); };
  function cenaVolta(s, v, D) {
    const INC = 24, TAUg = Math.PI * 2, fimA = TAUg * fracao, meio = TAUg - (TAUg - fimA) / 2;
    if (s.tipo === 'globo') {
      const u = io(fase(v, 2.7, 6.3)), foco = v < 2.7 ? mix(-1.15, 0, out(fase(v, 0, 2.7))) : mix(0, meio, u) - .45 * Math.sin(Math.PI * u), R = mix(400, 432, fase(v, 0, 7.5));
      const ce = globo.lonlat(globo.noCirculo(foco)); fundo(); globo.desenhar(c, [ce[0], ce[1] + INC], R, 540, 760, { fim: fimA * u }); sombras();
      const sai = 1 - fase(v, 2.55, 2.75); if (sai > 0) { c.save(); c.globalAlpha = sai; bater('O Telmo quase deu', 1205, 130, .6 + v); bater('a volta', 1380, 205, .45 + v, { cor: AM }); bater('ao mundo.', 1555, 205, .4 + v, { cor: AM }); c.restore(); }
      else { const km = T.km * u; if (v < 6.2) texto(`${Math.floor(km / 100) * 100 < 1000 ? Math.floor(km / 100) * 100 : (Math.floor(km / 100) * 100).toLocaleString('pt-BR')} km`, 1420, 270, { cor: AM }); else { const z = 1 + .1 * (1 - out(fase(v, 6.2, 6.6))); c.save(); c.translate(80, 1420); c.scale(z, z); c.translate(-80, -1420); texto('Cerca de', 1190, 110); texto('38 mil km', 1420, 270, { cor: AM }); c.restore(); } texto('estimativa de ida e volta', 1500, 54, { p: 600 }); }
      texto('Telmo Campos 2026', 330, 60, { p: 600, x: 540, al: 'center' });
    } else if (s.tipo === 'mergulho') {
      const k = io(fase(v, 0, 1.25)), f0 = globo.lonlat(globo.noCirculo(meio)), a = fase(v, .85, 1.1); if (a < 1) { fundo(); globo.desenhar(c, [mix(f0[0] > 0 ? f0[0] - 360 : f0[0], -47, k), mix(f0[1] + INC, -13, k)], Math.exp(mix(Math.log(432), Math.log(1720), k)), 540 - 29 * k, 760 + 111 * k, { fim: fimA, linha: 1 - fase(v, .45, .8) }); }
      if (a > 0) { q = mc(camera([-47, -13, 27, 0]), BR0, io(fase(v, .8, 2))); c.save(); if (a < 1) { const cc = document.createElement('canvas'); cc.width = canvas.width; cc.height = canvas.height; cc.getContext('2d').drawImage(canvas, 0, 0); mapaBase(.8); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1 - a; c.drawImage(cc, 0, 0); } else mapaBase(.8 * (1 - fase(v, 1.6, 2))); c.restore(); }
      sombras(); if (a > 0) ponto([0, 0], 20, AM, a); bater('Sem sair', 1310, 250, fase(v, .35, .65)); bater('do Brasil.', 1520, 250, fase(v, .65, .95), { cor: AM }); marca();
    } else {
      const E = id => em0[id], cam = [[0, BR0], [.55, CE], [E(6)[1] - .1, CE], [E(7)[0] + .35, PR], [E(8)[0] - .12, PR], [E(8)[0] + .4, BR0], [E(27)[0], BR0], [E(33)[0] + .3, QX], [D + 1, QX]]; let i = 1; while (cam[i][0] < v) i++; q = mc(cam[i - 1][1], cam[i][1], io(fase(v, cam[i - 1][0], cam[i][0])));
      mapaBase(); const antes = new Set(); let at = 0, nom = 0;
      for (const e of T.eventos) { if (v < E(e.id)[0]) break; at = e.id; if (s.nomes[e.id]) nom = e.id; const dd = v - E(e.id)[0], lim = s.nomes[e.id] ? 1.05 : .6; if (dd > lim && !antes.has(e.route_key)) { antes.add(e.route_key); const l = linha[e.route_key]; rota(l, 0, 1, { larg: 5, cor: l.aereo ? BR : AM, al: .45 }); ponto(l.D, 11, BR); } }
      sombras();
      for (const e of T.eventos) { const u = v - E(e.id)[0], g_ = !!s.nomes[e.id], l = linha[e.route_key]; if (u < 0 || u > 1.05) continue; const vai = io(fase(u, 0, g_ ? .5 : .28)), vol = io(fase(u, g_ ? .62 : .3, g_ ? 1.02 : .6)); rota(l, 0, vai * (1 - vol), { cor: l.aereo ? BR : AM, larg: g_ ? 17 : 11, brilho: 1, sombra: 1 }); rota(l, 1 - vol, 1, { larg: 5, cor: l.aereo ? BR : AM, al: .45 }); onda(l.D, fase(u, g_ ? .45 : .2, g_ ? 1.05 : .6), g_ ? AM : BR, g_ ? 230 : 90); ponto(l.D, g_ ? 25 : 14, VM, fase(u, g_ ? .4 : .18, g_ ? .65 : .35)); const w = vai < 1 ? vai : 1 - vol; if (g_ && l.aereo && w > .02 && w < .98) aviao(l, w, vol > 0); }
      ponto([0, 0], 20, AM); if (at) contador(at, fase(v, E(at)[0], E(at)[0] + .14)); marca();
      if (nom) { const [ls, mes] = s.nomes[nom], k = v - E(nom)[0], prox = Object.keys(s.nomes).map(Number).find(x => x > nom), sai = prox && prox > nom + 1 ? 1 - fase(v, E(nom)[1] + .1, E(nom)[1] + .3) : 1; c.save(); c.globalAlpha = sai; const y = ls.length > 1 ? 1210 : 1350; ls.forEach((x, j) => bater(x, y + j * 205, ls.length > 1 ? 225 : 300, fase(k, j * .06 - .04, .22 + j * .06), { cor: AM })); if (sai > 0) texto(mes, y + (ls.length - 1) * 205 + 105, 86, { p: 600, a: sai * fase(k, .1, .3) }); c.restore(); }
      else { bater('Saindo', 1290, 220, 1 - fase(v, E(6)[1] - .1, E(6)[1])); bater('de Fortaleza', 1480, 220, 1 - fase(v, E(6)[1] - .1, E(6)[1]), { cor: AM }); }
    }
    credito();
  }
  const cams = cenas.map(s => camera(s.cam));
  function desenhar(t) {
    t = clamp(t, 0, TOTAL - 1e-4); c.setTransform(escala, 0, 0, escala, 0, 0); c.globalAlpha = 1; const n = cenas.findIndex(s => t < s.fim), s = cenas[n], v = t - s.ini, D = s.fim - s.ini, corte = s.tipo === 'destaque' || cenas[n - 1]?.tipo === 'destaque';
    if (s.tipo === 'globo' || s.tipo === 'mergulho' || s.tipo === 'lances') return cenaVolta(s, v, D);
    const vivo = (cam, u) => ({ ...cam, S: cam.S * (1 + .07 * u), r: cam.r * (1 - .7 * u) }); // deriva constante
    q = s.cam2 ? mc(cams[0], camera(s.cam2), io(fase(v, .2, 2.9))) : vivo(cams[n], v / D); if (!s.cam2 && !corte && n) q = mc(vivo(cams[n - 1], 1), q, io(fase(v, 0, .6))); else if (n) { const k = 1.35 - .35 * out(fase(v, 0, .7)); if (s.id === 33) q.S *= 1 + .1 * io(fase(v, D * .3, D * .5)); q.S *= s.tipo === 'destaque' ? 1 / k : k; }
    if (!volta_ && n === 1) q = mc(camera(cenas[0].cam2), vivo(cams[1], v / D), io(fase(v, 0, .5)));
    mapaBase(s.tipo === 'soma' ? out(fase(v, .5, .8)) : s.tipo === 'fecha' ? .5 : 0);
    const pas = s.tipo === 'soma' || s.tipo === 'fecha' ? 33 : s.tipo === 'abre' ? 0 : (s.id || s.de) - 1, chaves = [...new Set(T.eventos.slice(0, pas).map(e => e.route_key))], fim = pas === 33;
    for (const k of chaves) { const l = linha[k]; rota(l, 0, 1, fim ? { larg: l.aereo ? 7 : 6, cor: l.aereo ? BR : AM, al: .95, brilho: 1 } : { larg: 4, cor: BR, al: .5 }); ponto(l.D, fim ? 12 : 9, fim ? VM : BR); }
    sombras(); const Fz = [0, 0];

    if (s.tipo === 'abre') {
      onda(Fz, fase(v, 1.5, 2.3), AM, 260); ponto(Fz, 22, VM, fase(v, 1.45, 1.8));
      const sai = fase(v, 1.35, 1.5); c.save(); c.globalAlpha = 1 - sai; const z = 1 + .06 * v; c.translate(540, 1180); c.scale(z, z); c.translate(-540, -1180);
      texto('33', 1290, 860, { cor: AM, x: 540, al: 'center', larg: 940 }); texto('viagens', 1480, 230, { x: 540, al: 'center' }); c.restore();
      if (v < 1.5) texto('Telmo Campos', 400, 130, { x: 540, al: 'center', a: 1 - sai }); else { marca(); bater('Tudo começa', 1310, 190, fase(v, 1.5, 1.85)); bater('em Fortaleza', 1500, 190, fase(v, 1.75, 2.1), { cor: AM }); }
    }
    if (s.tipo === 'rajada') {
      const N = s.ate - s.de + 1, peso = i => s.pesos?.[s.de + i] || 1, soma = Array.from({ length: N }, (_, i) => peso(i)).reduce((a, b) => a + b), em0 = []; let at = 0;
      for (let i = 0, a = .1; i < N; i++) { em0.push(a); a += peso(i) * (D - .35) / soma; }
      for (let i = 0; i < N; i++) { const e = ev(s.de + i), u = v - em0[i], l = linha[e.route_key]; if (u < 0) continue; at = i; const vai = out(fase(u, 0, .26)), volta = io(fase(u, .3, .62)); rota(l, 0, vai * (1 - volta), { cor: l.aereo ? BR : AM, larg: 13, brilho: 1, sombra: 1 }); rota(l, 1 - volta, 1, { larg: 4, cor: BR, al: .5 }); onda(l.D, fase(u, .12, .6), AM); ponto(l.D, 17, VM, fase(u, .1, .3)); }
      const e = ev(s.de + at), u = v - em0[at]; ponto(Fz, 18, AM); contador(e.id, fase(u, 0, .16)); marca();
      // sempre o município, para a contagem de visitas bater com as 18 cidades
      const uf = { CE: 'Ceará', PI: 'Piauí', BA: 'Bahia', SP: 'São Paulo', PE: 'Pernambuco', TO: 'Tocantins' }[e.uf];
      bater(e.municipio, 1400, 190, at ? fase(u, -.09, .08) : fase(v, -.06, .12)); texto(e.visita > 1 ? `${e.visita}ª vez no ano` : uf, 1492, 80, { p: 600, cor: AM });
    }
    if (s.tipo === 'destaque') {
      const e = ev(s.id), l = linha[e.route_key], ult = s.id === 33, vai = io(fase(v, .25, D * .46)), volta = io(fase(v, D * .62, D * .93)), op = { cor: l.aereo ? BR : AM, larg: 17, brilho: 1, sombra: 1 };
      rota(l, 0, vai * (1 - volta), op); rota(l, 1 - volta, 1, { larg: 5, cor: BR, al: .7 }); onda(l.D, fase(v, D * .44, D * .44 + .6), AM, ult ? 330 : 230); if (ult) onda(l.D, fase(v, D * .44 + .2, D * .44 + .9), VM, 420); ponto(l.D, 26, VM, fase(v, D * .4, D * .4 + .3)); ponto(Fz, 20, AM); onda(Fz, fase(v, D * .9, D * .9 + .5), AM);
      const u = vai < 1 ? vai : 1 - volta; if (l.aereo && u > .01 && u < .99) aviao(l, u, volta > 0); else if (!l.aereo && u > .01 && u < .99) { const [x, y] = proj(em(l, u).q); c.beginPath(); c.arc(x, y, 17, 0, TAU); c.fillStyle = BR; c.fill(); }
      const [fx, fy] = proj(Fz); texto('Fortaleza', l.aereo ? fy + 74 : fy - 34, 48, { p: 600, x: clamp(fx, 130, 930), al: 'center' }); contador(s.id, fase(v, .1, .3)); marca();
      const dois = !!s.l2, y = dois ? 1200 : 1330; if (ult) { const f = fase(v, D * .44, D * .44 + .35); if (f > 0 && f < 1) { c.save(); c.globalAlpha = .55 * (1 - f); c.fillStyle = AM; c.fillRect(0, 0, W, H); c.restore(); } }
      if (ult) { const z = 1 + .09 * (1 - out(fase(v, D * .44, D * .44 + .45))) * (v >= D * .44 ? 1 : 0); c.save(); c.translate(80, 1330); c.scale(z, z); c.translate(-80, -1330); }
      bater(s.l1, y, ult ? 335 : dois ? 200 : 290, fase(v, .2, .5), { cor: AM }); if (dois) bater(s.l2, y + 190, 240, fase(v, .3, .6), { cor: AM }); bater(s.sub, dois ? 1490 : 1450, 86, fase(v, .5, .8), { p: 600 }); if (ult) c.restore(); if (s.sub2) bater(s.sub2, 1552, 86, fase(v, D * .44, D * .44 + .3), { p: 600, cor: AM });
    }
    if (s.tipo === 'soma') { ponto(Fz, 20, AM); marca(); bater(s.l1 || '18 cidades', 1320, 250, fase(v, .05, .3)); bater('8 estados', 1530, 250, fase(v, .6, .85), { cor: AM }); }
    if (s.tipo === 'fecha' && volta_) { ponto(Fz, 22, AM); onda(Fz, fase(v, .1, .9), AM, 420); bater('Obrigado', 1270, 270, fase(v, .05, .35), { cor: AM }); bater('a quem fez parte', 1415, 145, fase(v, .3, .55)); bater('do caminho.', 1555, 145, fase(v, .4, .65)); texto('Telmo Campos', 390, 128, { a: fase(v, .2, .5) }); texto('2026', 390, 128, { cor: AM, x: 1000, al: 'right', a: fase(v, .2, .5) }); }
    if (s.tipo === 'fecha' && !volta_) { ponto(Fz, 22, AM); onda(Fz, fase(v, .1, .9), AM, 420); bater('Cerca de', 1090, 130, fase(v, 0, .25)); bater('38 mil km', 1310, 300, fase(v, .1, .4), { cor: AM }); bater('por vocês.', 1500, 210, fase(v, .5, .8)); texto('estimativa de ida e volta', 1592, 48, { p: 600, a: fase(v, .3, .5) }); texto('Telmo Campos', 390, 128, { a: fase(v, .2, .5) }); texto('2026', 390, 128, { cor: AM, x: 1000, al: 'right', a: fase(v, .2, .5) }); }
    credito();
    cenas.forEach((x, i) => { if (x.tipo === 'destaque') faixas(t, x.ini, i % 2 ? [VM, AM, BR] : [AM, VM, ESC]); });
  }
  return { desenhar, preparar: async () => {}, tempo: { total: TOTAL } };
}
