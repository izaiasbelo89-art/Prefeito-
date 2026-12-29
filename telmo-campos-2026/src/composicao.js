// Telmo Campos | 2026 em movimento — composição determinística: desenhar(t) produz sempre o mesmo quadro.
// Conteúdo e tempos ficam em /data. Aqui só há desenho.
export const W = 1080, H = 1920;
const COR = { papel: '#F2EBDD', tinta: '#2A2927', suave: '#635C50', cobre: '#A34A22', verde: '#23584C', fraco: '#B9AE98' };
const MAPA = { x: 540, topo: 270, base: 1075 }; // faixa em que o mapa precisa ser lido
const MES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
const TIT = '"Barlow Condensed",sans-serif', TXT = '"Barlow",sans-serif';

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const mix = (a, b, k) => a + (b - a) * k;
const fase = (t, a, b) => clamp((t - a) / (b - a));
const suave = k => k * k * (3 - 2 * k);
const io = k => k < .5 ? 4 * k * k * k : 1 - (-2 * k + 2) ** 3 / 2;
const out = k => 1 - (1 - k) ** 3;
export const num = (v, c = 0) => v.toLocaleString('pt-BR', { minimumFractionDigits: c, maximumFractionDigits: c });
const mx = lon => (lon + 180) / 360;
const my = lat => { const s = Math.sin(lat * Math.PI / 180); return .5 - Math.log((1 + s) / (1 - s)) / (4 * Math.PI); };

export function dataTela(t) {
  const [, m1, d1] = t.data_inicio.split('-'), [, m2, d2] = t.data_fim.split('-');
  if (t.data_inicio === t.data_fim) return `${d1} ${MES[m1 - 1]}`;
  return m1 === m2 ? `${d1}–${d2} ${MES[m1 - 1]}` : `${d1} ${MES[m1 - 1]} – ${d2} ${MES[m2 - 1]}`;
}

/** Monta a linha do tempo a partir de edicao.json. Alterar uma duração empurra tudo o que vem depois. */
export function montarTempo(viagens, edicao) {
  const dur = Object.fromEntries(edicao.eventos.map(e => [e.id, +e.duracao]));
  const blocos = [], eventos = []; let t = 0, km = 0; const visitas = {};
  for (const b of edicao.blocos) {
    const ini = t;
    if (b.eventos) for (let id = b.eventos[0]; id <= b.eventos[1]; id++) {
      const v = viagens.find(x => x.id === id), lugar = v.municipio + v.uf;
      visitas[lugar] = (visitas[lugar] || 0) + 1;
      eventos.push({ ...v, nome_tela: edicao.eventos.find(e => e.id === id).nome_tela, ini: t, dur: dur[id], fim: t + dur[id], km0: km, visita: visitas[lugar], aereo: v.modo.includes('avião'), bloco: b.id });
      km += v.km_ida_estimados + v.km_volta_estimados; t += dur[id];
    } else t += b.duracao;
    t = Math.round(t * 1000) / 1000;
    blocos.push({ ...b, ini, fim: t });
  }
  return { blocos, eventos, total: t, km, cidades: Object.keys(visitas).length, estados: new Set(viagens.map(v => v.uf)).size, visitas };
}

export async function carregarDados(base = '') {
  const j = n => fetch(`${base}data/${n}.json`).then(r => r.json());
  const [viagens, destinos, rotas, mapa, edicao] = await Promise.all(['viagens', 'destinos', 'rotas', 'mapa', 'edicao'].map(j));
  return { viagens, destinos, rotas, mapa, edicao };
}

export async function criarComposicao(canvas, dados, { base = '', marcadores = true, escala = 1 } = {}) {
  canvas.width = W * escala; canvas.height = H * escala;
  const c = canvas.getContext('2d', { alpha: false });
  const { destinos, rotas, mapa } = dados;
  await Promise.all([['Barlow Condensed', 'barlow-condensed', [500, 600, 700]], ['Barlow', 'barlow', [400, 500, 600]]].flatMap(([f, a, ps]) => ps.map(async p => {
    const ff = new FontFace(f, `url(${base}assets/fonts/${a}-latin-${p}-normal.woff2)`, { weight: p }); document.fonts.add(await ff.load());
  })));

  // ---------- cartografia
  const F = { x: mx(destinos.fortaleza.lon), y: my(destinos.fortaleza.lat) };
  const rel = ([lon, lat]) => [mx(lon) - F.x, my(lat) - F.y];
  const carregar = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error('Não carregou ' + src)); i.src = src; });
  const camadas = await Promise.all(mapa.camadas.map(async (l, i) => {
    const im = await carregar(`${base}assets/mapa/${l.nome}.jpg`), nat = l.w / (l.x1 - l.x0);
    if (!i) return { ...l, im, nat };
    const k = document.createElement('canvas'); k.width = l.w; k.height = l.h; const g = k.getContext('2d'); g.drawImage(im, 0, 0);
    g.globalCompositeOperation = 'destination-out'; const m = 240; // borda esfumada entre níveis
    for (const [x0, y0, x1, y1, a, b, w, h] of [[0, 0, m, 0, 0, 0, m, l.h], [l.w, 0, l.w - m, 0, l.w - m, 0, m, l.h], [0, 0, 0, m, 0, 0, l.w, m], [0, l.h, 0, l.h - m, 0, l.h - m, l.w, m]]) {
      const gr = g.createLinearGradient(x0, y0, x1, y1); gr.addColorStop(0, '#000'); gr.addColorStop(1, 'transparent'); g.fillStyle = gr; g.fillRect(a, b, w, h);
    }
    return { ...l, im: k, nat };
  }));
  const caminho = (aneis, fechar) => { const p = new Path2D(); for (const r of aneis) { r.forEach((q, i) => { const [x, y] = rel(q); i ? p.lineTo(x, y) : p.moveTo(x, y); }); if (fechar) p.closePath(); } return p; };
  const pUF = caminho(Object.values(mapa.ufs).flat(), true), pPais = caminho(mapa.paises, true), pRio = caminho(mapa.rios);
  const pMun = Object.fromEntries(Object.entries(mapa.municipios).map(([k, v]) => [k, caminho(v, true)]));
  const UF = { CE: [-39.75, -5.55], PI: [-42.7, -8.1], RN: [-36.6, -5.75], PB: [-36.6, -7.15], PE: [-38.7, -8.5], BA: [-41.8, -12.6], MA: [-45.2, -4.9], TO: [-48.3, -9], PA: [-52.8, -4.8], AM: [-63.6, -4.8], RR: [-61.6, 1.9], SP: [-49.3, -21.8], MG: [-44.8, -18.4], GO: [-49.8, -15.8], MT: [-55.6, -13], AP: [-51.9, 1.4], SE: [-37.4, -10.6], AL: [-36.4, -9.6], RO: [-63, -10.9], MS: [-54.8, -20.4], PR: [-51.6, -24.6], ES: [-40.6, -19.6], RS: [-53.4, -29.5], AC: [-70.4, -9.2] };

  // rotas: estrada = geometria OSRM/OSM; avião = arco esquemático entre localidades
  const linha = {};
  for (const [k, d] of Object.entries(destinos)) {
    if (k === 'fortaleza') continue;
    const [dx, dy] = rel([d.lon, d.lat]); let p;
    if (rotas[k]) p = [[0, 0], ...rotas[k].pontos.map(rel), [dx, dy]];
    else { // curvatura para o lado do oceano/norte
      const L = Math.hypot(dx, dy); let nx = -dy / L, ny = dx / L; if (dy > L * .7 ? nx < 0 : ny > 0) { nx = -nx; ny = -ny; }
      const cx = dx / 2 + nx * L * .34, cy = dy / 2 + ny * L * .34; p = [];
      for (let i = 0; i <= 80; i++) { const u = i / 80; p.push([2 * (1 - u) * u * cx + u * u * dx, 2 * (1 - u) * u * cy + u * u * dy]); }
    }
    const ac = [0]; for (let i = 1; i < p.length; i++) ac.push(ac[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
    linha[k] = { p, ac, L: ac.at(-1), dx, dy, aereo: !rotas[k] };
  }
  const ponto = (l, u) => { const s = u * l.L; let i = 1; while (i < l.ac.length - 1 && l.ac[i] < s) i++; const k = clamp((s - l.ac[i - 1]) / ((l.ac[i] - l.ac[i - 1]) || 1)); return { x: mix(l.p[i - 1][0], l.p[i][0], k), y: mix(l.p[i - 1][1], l.p[i][1], k), i, a: Math.atan2(l.p[i][1] - l.p[i - 1][1], l.p[i][0] - l.p[i - 1][0]) }; };

  // ---------- câmera: escala S e posição de Fortaleza na tela. Fortaleza é a âncora de todos os planos.
  const enquadrar = (pts, { larg = 760, alt = 560, cy = 650, cx = 540, max = 1e9 } = {}) => {
    const xs = [0, ...pts.map(p => p[0])], ys = [0, ...pts.map(p => p[1])], a = Math.min(...xs), b = Math.max(...xs), d = Math.min(...ys), e = Math.max(...ys);
    const S = Math.min(larg / (b - a), alt / (e - d), max); return { S, fx: cx - (a + b) / 2 * S, fy: cy - (d + e) / 2 * S };
  };
  const pt = k => [linha[k].dx, linha[k].dy];
  const grupos = { metro: ['aquiraz', 'sitios', 'catuana', 'sao_goncalo'], interior: ['monsenhor', 'iguatu', 'juatama', 'senador', 'tamboril'], piaui: ['ribeiro', 'baixa_grande'], norte: ['normandia', 'uatuma'] };
  const planos = {};
  for (const g of Object.values(grupos)) { const q = enquadrar(g.flatMap(k => rotas[k] ? linha[k].p : [pt(k), ...linha[k].p]), g === grupos.metro ? { larg: 660, alt: 500, cx: 520 } : {}); for (const k of g) planos[k] = q; }
  for (const k in linha) planos[k] ??= enquadrar(linha[k].p);
  const camAbre0 = { S: 360 * 60, fx: 700, fy: 760 }, camAbre1 = { S: 360 * 150, fx: 400, fy: 850 };
  const camCE = { ...enquadrar(grupos.interior.flatMap(k => linha[k].p), { larg: 640, alt: 640, cy: 640, cx: 560 }) };
  const camBR = enquadrar(['normandia', 'sorocaba', 'uatuma', 'custodia', 'pesqueira'].map(pt), { larg: 800, alt: 800, cy: 620, cx: 470 });
  const camFim0 = enquadrar(['ribeiro', 'varzea', 'pesqueira'].map(pt), { larg: 860, alt: 640, cy: 660 }), camFim1 = { ...camFim0, S: camFim0.S * 1.12, fx: 720, fy: 480 };
  const mc = (a, b, k) => ({ S: Math.exp(mix(Math.log(a.S), Math.log(b.S), k)), fx: mix(a.fx, b.fx, k), fy: mix(a.fy, b.fy, k) });
  const respira = (q, u, z = .05) => { const k = 1 + z * u; return { S: q.S * k, fx: 540 + (q.fx - 540) * k, fy: 650 + (q.fy - 650) * k }; };

  // ---------- mídia
  const midia = {};
  async function carregarMidia() {
    for (const m of dados.edicao.midia) {
      if (!m.arquivo) { delete midia[m.id]; continue; } if (midia[m.id]?.arquivo === m.arquivo) continue;
      const src = /^(blob:|data:)/.test(m.arquivo) ? m.arquivo : base + 'midia/' + m.arquivo;
      if (m.tipo === 'video' || /\.(mp4|webm|mov)$/i.test(m.arquivo)) {
        const v = document.createElement('video'); v.muted = true; v.playsInline = true; v.preload = 'auto'; v.src = src; // som original sempre desligado
        await new Promise((ok, no) => { v.onloadeddata = ok; v.onerror = () => no(new Error('Não carregou ' + src)); }); midia[m.id] = { arquivo: m.arquivo, el: v, video: true, w: v.videoWidth, h: v.videoHeight };
      } else { const i = await carregar(src); midia[m.id] = { arquivo: m.arquivo, el: i, w: i.naturalWidth, h: i.naturalHeight }; }
    }
  }
  const marcas = {};
  for (const [k, a] of Object.entries(dados.edicao.marcas)) if (a) marcas[k] = await carregar(base + 'midia/' + a);
  await carregarMidia();

  let T = montarTempo(dados.viagens, dados.edicao);

  // ---------- primitivas de texto
  const fonte = (px, peso = 600, f = TIT) => { c.font = `${peso} ${px}px ${f}`; };
  function texto(s, x, y, { px = 40, peso = 600, f = TIT, cor = COR.tinta, al = 'left', a = 1, halo = 0, esp = 0 } = {}) {
    if (a <= 0) return 0; c.save(); fonte(px, peso, f); c.letterSpacing = esp + 'px'; c.textAlign = al; c.globalAlpha *= a;
    if (halo) { c.strokeStyle = COR.papel; c.lineWidth = halo; c.lineJoin = 'round'; const g0 = c.globalAlpha; c.globalAlpha = g0 * .9; c.strokeText(s, x, y); c.globalAlpha = g0; }
    c.fillStyle = cor; c.fillText(s, x, y); const w = c.measureText(s).width; c.restore(); return w;
  }
  function quebrar(s, larg, px, peso) { // até duas linhas equilibradas; reduz o corpo se precisar
    for (let i = 0; i < 3; i++) { fonte(px - i * 6, peso); if (c.measureText(s).width <= larg) return { px: px - i * 6, linhas: [s] }; }
    for (px = 68; px > 40; px -= 2) {
      fonte(px, peso);
      const w = s.split(' '); let melhor = null;
      for (let i = 1; i < w.length; i++) { const a = w.slice(0, i).join(' '), b = w.slice(i).join(' '), m = Math.max(c.measureText(a).width, c.measureText(b).width); if (/^(de|do|da|e|dos|das)$/i.test(w[i - 1])) continue; if (m <= larg && (!melhor || m < melhor.m)) melhor = { m, l: [a, b] }; }
      if (melhor) return { px, linhas: melhor.l };
    }
    return { px, linhas: [s] };
  }
  const sobe = (k, fn, d = 34) => { if (k <= 0) return; c.save(); c.globalAlpha *= clamp(k * 1.6); c.translate(0, (1 - out(k)) * d); fn(); c.restore(); };

  // ---------- mapa
  function desenharMapa(q) {
    c.fillStyle = '#9FB0AC'; c.fillRect(0, 0, W, H); c.imageSmoothingQuality = 'high';
    for (const [i, l] of camadas.entries()) {
      const a = i ? suave(fase(q.S / l.nat, .3, .5)) : 1; if (a <= 0 || (i < 3 && q.S / camadas[i + 1]?.nat > .5 && i < 1)) continue;
      const x = q.fx + (l.x0 - F.x) * q.S, y = q.fy + (l.y0 - F.y) * q.S, k = q.S / l.nat, vx = Math.max(0, -x), vy = Math.max(0, -y), vw = Math.min(W, x + l.w * k) - Math.max(0, x), vh = Math.min(H, y + l.h * k) - Math.max(0, y);
      if (vw <= 0 || vh <= 0) continue; c.globalAlpha = a; c.drawImage(l.im, vx / k, vy / k, vw / k, vh / k, Math.max(0, x), Math.max(0, y), vw, vh);
    }
    c.globalAlpha = 1; c.save(); c.translate(q.fx, q.fy); c.scale(q.S, q.S); c.lineJoin = 'round';
    const lw = p => { c.lineWidth = p / q.S; };
    c.fillStyle = 'rgba(214,205,186,.55)'; c.fill(pPais);
    lw(2); c.strokeStyle = 'rgba(112,146,146,.55)'; c.stroke(pRio);
    lw(5); c.strokeStyle = 'rgba(250,246,236,.55)'; c.stroke(pUF); lw(1.6); c.strokeStyle = 'rgba(74,66,54,.55)'; c.stroke(pUF);
    c.restore();
  }
  const municipio = (ibge, q, a, cor) => { if (a <= 0) return; c.save(); c.translate(q.fx, q.fy); c.scale(q.S, q.S); c.globalAlpha = a * .2; c.fillStyle = cor; c.fill(pMun[ibge]); c.globalAlpha = a * .8; c.strokeStyle = cor; c.lineWidth = 2 / q.S; c.stroke(pMun[ibge]); c.restore(); };
  function tracar(l, q, u0, u1, { cor, larg, a = 1, casca = 0, traco = null }) {
    if (u1 - u0 < 1e-4) return; const A = ponto(l, u0), B = ponto(l, u1); c.save(); c.globalAlpha = a; c.lineJoin = c.lineCap = 'round'; c.beginPath(); c.moveTo(q.fx + A.x * q.S, q.fy + A.y * q.S);
    for (let i = A.i; i < B.i; i++) c.lineTo(q.fx + l.p[i][0] * q.S, q.fy + l.p[i][1] * q.S); c.lineTo(q.fx + B.x * q.S, q.fy + B.y * q.S);
    if (casca) { c.strokeStyle = 'rgba(248,243,232,.9)'; c.lineWidth = larg + casca; c.stroke(); }
    if (traco) { c.setLineDash(traco); c.lineCap = 'butt'; } c.strokeStyle = cor; c.lineWidth = larg; c.stroke(); c.restore();
  }
  const sombraVoo = (l, q, u, a) => { const B = ponto(l, u), k = u; c.save(); c.globalAlpha = a * .22; c.strokeStyle = COR.tinta; c.lineWidth = 7; c.lineCap = 'round'; c.beginPath(); c.moveTo(q.fx, q.fy); c.lineTo(q.fx + l.dx * k * q.S, q.fy + l.dy * k * q.S); c.stroke(); c.restore(); };
  function aviao(x, y, ang, s = 1) {
    c.save(); c.translate(x, y); c.rotate(ang); c.scale(s, s); c.beginPath();
    for (const [i, [a, b]] of [[34, 0], [27, -5], [10, -6], [-8, -34], [-16, -34], [-6, -6], [-22, -5], [-29, -15], [-35, -15], [-31, 0], [-35, 15], [-29, 15], [-22, 5], [-6, 6], [-16, 34], [-8, 34], [10, 6], [27, 5]].entries()) i ? c.lineTo(a, b) : c.moveTo(a, b);
    c.closePath(); c.lineJoin = 'round'; c.strokeStyle = COR.papel; c.lineWidth = 9; c.stroke(); c.fillStyle = COR.verde; c.fill(); c.restore();
  }
  const disco = (x, y, r, cor, borda = 4) => { c.beginPath(); c.arc(x, y, r + borda, 0, 7); c.fillStyle = COR.papel; c.fill(); c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = cor; c.fill(); };
  const onda = (x, y, k, cor, R = 90) => { if (k <= 0 || k >= 1) return; c.save(); c.globalAlpha = (1 - k) * .8; c.strokeStyle = cor; c.lineWidth = 5; c.beginPath(); c.arc(x, y, 12 + out(k) * R, 0, 7); c.stroke(); c.restore(); };
  const pos = (k, q) => k === 'fortaleza' ? [q.fx, q.fy] : [q.fx + linha[k].dx * q.S, q.fy + linha[k].dy * q.S];
  // rótulo com colisão: devolve falso quando não cabe
  let caixas = [];
  function rotulo(s, x, y, lado, { px = 40, peso = 600, cor = COR.tinta, a = 1, forcar = false, sub = '', dist = 22, limite = MAPA.base } = {}) {
    fonte(px, peso); let w = c.measureText(s).width; if (sub) { fonte(px * .74, 500); w = Math.max(w, c.measureText(sub).width); }
    const h = px * (sub ? 1.75 : 1), pad = 8;
    const cx = { d: x + dist, e: x - dist - w, c: x - w / 2, b: x - w / 2, C: x + 14 - w }, cy = { C: y - dist - h, d: y - px * .5, e: y - px * .5, c: y - dist - h, b: y + dist };
    let ok = null;
    for (const L of [lado, ...'dcbe'.replace(lado, '')]) {
      let bx = cx[L]; const by = cy[L]; if ('cb'.includes(L)) bx = clamp(bx, 40, W - 40 - w);
      const r = [bx - pad, by - pad, bx + w + pad, by + h + pad];
      if (r[0] < 24 || r[2] > W - 24 || r[1] < 130 || r[3] > limite) continue;
      if (caixas.some(b => r[0] < b[2] && r[2] > b[0] && r[1] < b[3] && r[3] > b[1])) continue; ok = [bx, by, r]; break;
    }
    if (!ok) { if (!forcar) return false; const bx = clamp(cx[lado], 30, W - 30 - w); ok = [bx, cy[lado], [bx, cy[lado], bx + w, cy[lado] + h]]; }
    caixas.push(ok[2]); texto(s, ok[0], ok[1] + px * .82, { px, peso, cor, a, halo: 9 }); if (sub) texto(sub, ok[0], ok[1] + px * 1.62, { px: px * .74, peso: 500, cor: COR.suave, a, halo: 8 });
    return true;
  }
  const reservar = (x, y, r) => caixas.push([x - r, y - r, x + r, y + r]);
  function siglas(q, a, limite) {
    c.save(); for (const [s, p] of Object.entries(UF)) {
      const [x, y] = rel(p), X = q.fx + x * q.S, Y = q.fy + y * q.S; if (X < 50 || X > W - 50 || Y < 280 || Y > limite - 20) continue;
      if (caixas.some(b => X + 30 > b[0] && X - 30 < b[2] && Y + 20 > b[1] && Y - 20 < b[3])) continue; texto(s, X, Y + 12, { px: 34, peso: 600, cor: '#7A6C55', al: 'center', a: a * .75, esp: 3 });
    } c.restore();
  }
  function fortaleza(q, luz, nome = 1, k = 0) {
    const [x, y] = [q.fx, q.fy]; if (luz > 0) { const g = c.createRadialGradient(x, y, 0, x, y, 130); g.addColorStop(0, `rgba(255,236,196,${.85 * luz})`); g.addColorStop(1, 'rgba(255,236,196,0)'); c.fillStyle = g; c.fillRect(x - 130, y - 130, 260, 260); }
    onda(x, y, k, COR.cobre); c.save(); c.globalAlpha = clamp(luz * 3); disco(x, y, 13, COR.tinta, 5); c.beginPath(); c.arc(x, y, 5, 0, 7); c.fillStyle = COR.papel; c.fill(); c.restore();
  }
  function anteriores(q, chaves, a = 1) { for (const k of chaves) { const l = linha[k]; l.aereo ? tracar(l, q, 0, 1, { cor: COR.verde, larg: 3, a: .55 * a, traco: [12, 9] }) : tracar(l, q, 0, 1, { cor: '#4A4238', larg: 3, a: .6 * a }); } }

  // ---------- moldura fixa
  const folha = (y0, a = 1) => { c.save(); c.globalAlpha = a; const g = c.createLinearGradient(0, y0 - 130, 0, y0 + 30); g.addColorStop(0, 'rgba(242,235,221,0)'); g.addColorStop(.55, 'rgba(242,235,221,.82)'); g.addColorStop(1, 'rgba(242,235,221,1)'); c.fillStyle = g; c.fillRect(0, y0 - 130, W, 161); c.fillStyle = COR.papel; c.fillRect(0, y0 + 30, W, H); c.restore(); };
  const teto = (a = 1, h = 300) => { c.save(); c.globalAlpha = a; const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(242,235,221,.97)'); g.addColorStop(.55, 'rgba(242,235,221,.8)'); g.addColorStop(1, 'rgba(242,235,221,0)'); c.fillStyle = g; c.fillRect(0, 0, W, h); c.restore(); };
  const cabecalho = a => { if (a <= 0) return; const e = dados.edicao.textos; texto(e.titulo, 80, 188, { px: 54, peso: 600, a }); texto(e.ano, 1000, 188, { px: 54, peso: 700, al: 'right', a, cor: COR.cobre }); };
  const credito = () => texto('Relevo: Terrain Tiles (Mapzen/AWS). Rotas © OpenStreetMap, OSRM. Limites: Natural Earth, IBGE.', 80, 1640, { px: 21, peso: 400, f: TXT, cor: COR.suave });
  const dia = s => { const [a, m, d] = s.split('-').map(Number); return (Date.UTC(a, m - 1, d) - Date.UTC(a, 0, 1)) / 864e5 / 365; };
  function calendario(agora, a) {
    if (a <= 0) return; const x = u => 80 + u * 920, y = 1558; c.save(); c.globalAlpha = a; c.strokeStyle = COR.fraco; c.lineWidth = 3; c.beginPath(); c.moveTo(80, y); c.lineTo(1000, y); c.stroke();
    c.strokeStyle = COR.cobre; c.lineWidth = 5; c.beginPath(); c.moveTo(80, y); c.lineTo(x(agora), y); c.stroke();
    for (const e of T.eventos) { const u = dia(e.data_inicio), f = u <= agora + 1e-6; c.beginPath(); c.arc(x(u), y, f ? 7 : 5, 0, 7); c.fillStyle = f ? (e.aereo ? COR.verde : COR.cobre) : COR.fraco; c.fill(); }
    MES.forEach((m, i) => { const at = Math.floor(agora * 12 - 1e-6) === i; texto(m, x((i + .5) / 12), y + 42, { px: 30, peso: at ? 700 : 500, cor: at ? COR.tinta : COR.suave, al: 'center' }); }); c.restore();
  }
  function contador(km, a = 1) { const w = texto(`≈ ${num(Math.round(km))} km`, 80, 1514, { px: 68, peso: 700, a }); texto(dados.edicao.textos.km_nota, 80 + w + 22, 1514, { px: 36, peso: 500, cor: COR.suave, a }); }

  // ---------- janelas de mídia. Sem arquivo, mostram o aviso de substituição (ou nada, na versão limpa).
  const daMidia = em => dados.edicao.midia.find(m => m.em === em && (midia[m.id] || marcadores));
  function janela(m, x, y, w, h, k, t = 0) {
    if (!m || k <= 0) return; const d = midia[m.id]; c.save(); c.beginPath(); c.rect(x, y + h * (1 - k), w, h * k); c.clip();
    if (d) { const z = Math.max(w / d.w, h / d.h) * (1.02 + .03 * k), lw = d.w * z, lh = d.h * z; c.drawImage(d.el, x + (w - lw) * m.foco[0], y + (h - lh) * m.foco[1], lw, lh); }
    else {
      c.fillStyle = '#CFC5B0'; c.fillRect(x, y, w, h); c.strokeStyle = 'rgba(90,80,64,.16)'; c.lineWidth = 2; c.beginPath(); for (let i = -h; i < w; i += 34) { c.moveTo(x + i, y + h); c.lineTo(x + i + h, y); } c.stroke();
      const n = w < 600, px = n ? 38 : 54; c.fillStyle = '#CFC5B0'; const cy = y + h / 2; c.fillRect(x + w / 2 - (n ? 215 : 380), cy - 78, n ? 430 : 760, 150);
      texto('Substituir por material real', x + w / 2, cy - 8, { px, peso: 600, al: 'center' }); fonte(n ? 30 : 38, 500); texto(m.descricao, x + w / 2, cy + 44, { px: n ? 30 : 38, peso: 500, al: 'center', cor: COR.suave });
    } c.restore();
  }

  // ---------- cenas
  function eventoCena(t, i) {
    const e = T.eventos[i], u = (t - e.ini) / e.dur, k = e.route_key, l = linha[k], m = daMidia(e.id), ult = i === T.eventos.length - 1;
    const f = m ? { ida: [.1, .38], volta: [.72, .95] } : { ida: [.1, .46], volta: [.64, .94] };
    const ida = io(fase(u, ...f.ida)), volta = io(fase(u, ...f.volta));
    const ant = i ? respira(planos[T.eventos[i - 1].route_key], 1 + (t - e.ini) / e.dur * .3) : camAbre1;
    const mudou = !i || planos[T.eventos[i - 1].route_key] !== planos[k], dt = mudou ? Math.min(.95, e.dur * .42) : .5;
    const q = mc(ant, respira(planos[k], u), io(fase(t, e.ini, e.ini + dt)));
    const vistos = [...new Set(T.eventos.slice(0, i).map(x => x.route_key))], cor = e.aereo ? COR.verde : COR.cobre;
    desenharMapa(q); municipio(destinos[k].ibge, q, suave(fase(ida, .8, 1)), cor); anteriores(q, vistos.filter(x => x !== k)); if (vistos.includes(k)) anteriores(q, [k], 1 - ida);
    caixas = []; const [dx, dy] = pos(k, q); reservar(q.fx, q.fy, 24); reservar(dx, dy, 22); 
    if (volta < 1) { const est = { cor, larg: 8, casca: 6, traco: e.aereo ? [22, 14] : null }; if (e.aereo) sombraVoo(l, q, ida * (1 - volta), 1); if (volta > 0) tracar(l, q, 1 - volta, 1, e.aereo ? { cor, larg: 3, a: .55, traco: [12, 9] } : { cor: '#4A4238', larg: 3, a: .6 }); tracar(l, q, 0, ida * (1 - volta), est); } else anteriores(q, [k]);
    for (const x of vistos) if (x !== k) { const [a, b] = pos(x, q); disco(a, b, 7, '#5A5042', 3); reservar(a, b, 12); }
    fortaleza(q, 1, 1, fase(u, .93, 1.0) * (volta >= 1 ? 1 : 0));
    onda(dx, dy, fase(t, e.ini + f.ida[1] * e.dur - .1, e.ini + f.ida[1] * e.dur + .6), cor, ult ? 150 : 90); if (ult) onda(dx, dy, fase(t, e.ini + f.ida[1] * e.dur + .15, e.ini + f.ida[1] * e.dur + .95), cor, 210);
    disco(dx, dy, mix(8, ult ? 17 : 14, suave(fase(ida, .7, 1))), cor, 5);
    if (ida > 0 && volta < 1) { const g = ida < 1 ? ida : 1 - volta; if (g > .004 && g < .996) { const p = ponto(l, g); const X = q.fx + p.x * q.S, Y = q.fy + p.y * q.S; e.aereo ? aviao(X, Y, p.a + (ida < 1 ? 0 : Math.PI), 1.25) : disco(X, Y, 11, cor, 6); } }
    const D = destinos[k], ap = suave(fase(t, e.ini + (mudou ? dt * .6 : .08), e.ini + (mudou ? dt * .95 : .35)));
    rotulo(D.nome, dx, dy, D.rotulo, { px: ult ? 72 : 54, peso: 700, cor, a: ap, forcar: true, dist: 28, sub: ult ? dados.edicao.textos.ultimo : e.visita > 1 ? e.aereo ? `${e.visita}ª viagem do ano, arco aproximado` : `${e.visita}ª viagem do ano a ${e.municipio}` : e.aereo ? 'arco aproximado entre cidades' : D.nome !== D.municipio ? D.municipio + '-' + D.uf : '' });
    rotulo('Fortaleza', q.fx, q.fy, q.fx > 820 ? 'b' : 'd', { px: 42, forcar: true, dist: 26 });
    for (const x of vistos) if (x !== k) { const [a, b] = pos(x, q); if (a > 0 && a < W && b > 280 && b < MAPA.base) rotulo(destinos[x].nome, a, b, destinos[x].rotulo, { px: 32, peso: 500, cor: COR.suave, a: .95, dist: 15 }); }
    siglas(q, 1, MAPA.base);
    if (m) { const g = io(fase(u, .4, .47)) * (1 - io(fase(u, .67, .73))); if (g > 0) janela(m, 0, 0, W, 1200, g, t - e.ini - .4 * e.dur); }
    teto(i ? 1 : fase(u, 0, .25)); folha(1165); cabecalho(i ? 1 : fase(u, .1, .3));
    // ficha do evento
    const s = fase(t, e.ini - .05, e.ini + .22), n = quebrar(e.nome_tela, 920, 86, 600);
    sobe(s, () => { texto(dataTela(e), 80, 1218, { px: 92, peso: 700, cor }); texto(`Viagem ${e.id} de ${T.eventos.length}`, 1000, 1218, { px: 46, peso: 600, al: 'right' }); });
    sobe(fase(t, e.ini - .02, e.ini + .26), () => n.linhas.forEach((x, j) => texto(x, 80, (n.linhas.length > 1 ? 1292 : 1304) + j * (n.px + 2), { px: n.px, peso: 600 })));
    const y = (n.linhas.length > 1 ? 1288 : 1304) + (n.linhas.length - 1) * (n.px + 2) + 58;
    sobe(fase(t, e.ini + .01, e.ini + .3), () => { texto(`${e.municipio}-${e.uf}`, 80, y, { px: 50, peso: 500 }); texto(e.aereo ? 'avião + deslocamento local' : 'por estrada', 1000, y, { px: 40, peso: 500, cor: COR.suave, al: 'right' }); });
    contador(e.km0 + e.km_ida_estimados * ida + e.km_volta_estimados * volta);
    const d0 = i ? dia(T.eventos[i - 1].data_inicio) : 0; calendario(mix(d0, dia(e.data_inicio), io(fase(t, e.ini, e.ini + Math.min(.6, e.dur * .4)))), 1);
  }
  function abertura(t, b) {
    const D = b.fim - b.ini, x = dados.edicao.textos, k = io(fase(t, 0, D)), q = mc(camAbre0, camAbre1, k); desenharMapa(q); caixas = [];
    const L = suave(fase(t, .7, 1.4)); reservar(80, 200, 500); siglas(q, 1 - fase(t, 2.8, 3.4), 1100); caixas = [];
    const some = 1 - suave(fase(t, D - .4, D)); teto(some, 1000); folha(1190 + (1 - some) * -25, 1); fortaleza(q, L, 1, fase(t, .8, 1.9));
    if (L > 0) rotulo('Fortaleza', q.fx, q.fy, 'd', { px: 58, peso: 700, a: L, dist: 30, forcar: true, limite: 1300 });
    c.save(); c.globalAlpha = some;
    c.save(); fonte(560, 700); const w = c.measureText(x.ano).width; c.translate(68, 548); c.scale(930 / w, 1); c.fillStyle = COR.tinta; c.fillText(x.ano, 0, 0); c.restore();
    sobe(1, () => texto(x.titulo, 80, 690, { px: 132, peso: 600, cor: COR.cobre }));
    const m = daMidia('abertura'); if (m) janela(m, 580, 1010, 500, 590, io(fase(t, .5, 1.2)) * some, t);
    x.abertura.forEach((s, i) => sobe(fase(t, 1.2 + i * .12, 1.7 + i * .12), () => texto(s, 80, 1330 + i * 88, { px: 86, peso: 600 }))); c.restore();
  }
  function dimensao(t, b) {
    const v = t - b.ini, D = b.fim - b.ini, s = D / 7, sai = 1 - suave(fase(v, D - .35, D)), ultimo = respira(planos.quixelo, 1), todos = Object.keys(linha), z = io(fase(v, 1.9 * s, 3.3 * s));
    const q = mc(mc(ultimo, camCE, io(fase(v, 0, .8 * s))), respira(camBR, fase(v, 3 * s, D) * .4), z); desenharMapa(q); anteriores(q, todos);
    const uf = suave(fase(v, 3.3 * s, 4 * s)) * sai; if (uf > 0) { c.save(); c.translate(q.fx, q.fy); c.scale(q.S, q.S); c.fillStyle = COR.cobre; c.globalAlpha = .26 * uf; for (const u of new Set(T.eventos.map(e => e.uf))) c.fill(pUFs[u] ??= caminho(mapa.ufs[u], true)); c.restore(); anteriores(q, todos); }
    caixas = []; reservar(q.fx, q.fy, 18); for (const k of todos) { const [x, y] = pos(k, q); if (z < .3 || destinos[k].uf !== 'CE') reservar(x, y, 11); }
    for (const k of todos) { const [x, y] = pos(k, q), a = linha[k].aereo; disco(x, y, mix(10, destinos[k].uf === 'CE' ? 5 : 10, z), a ? COR.verde : COR.cobre, 3); } fortaleza(q, 1);
    const perto = suave(fase(v, .5 * s, .9 * s)) * (1 - fase(z, 0, .25)), longe = fase(z, .8, 1) * sai, fort = 1 - fase(z, 0, .25);
    if (fort > 0) rotulo('Fortaleza', q.fx, q.fy, 'd', { px: 42, a: fort, forcar: true, dist: 26 });
    if (perto > 0) { const ja = new Set(); for (const k of ['sao_goncalo', 'sitios', 'aquiraz', 'tamboril', 'monsenhor', 'juatama', 'senador', 'iguatu', 'quixelo']) { const d = destinos[k]; if (ja.has(d.municipio)) continue; ja.add(d.municipio); const [x, y] = pos(k, q); rotulo(d.municipio, x, y, k === 'sitios' ? 'e' : k==='monsenhor' ? 'b' : d.rotulo, { px: 40, a: perto, forcar: true }); } }
    if (longe > 0) { rotulo('Fortaleza', q.fx, q.fy, 'c', { px: 40, peso: 700, a: longe, forcar: true, dist: 30, sub: '+ 9 cidades no Ceará' }); for (const k of todos) if (destinos[k].uf !== 'CE') { const d = destinos[k], [x, y] = pos(k, q); rotulo(d.municipio + '-' + d.uf, x, y, { custodia: 'c', pesqueira: 'd', varzea: 'b', baixa_grande: 'e', ribeiro: 'C', normandia: 'd', sorocaba: 'd' }[k] || d.rotulo, { px: 36, a: longe, forcar: true, dist: 16 }); } }
    teto(1 - .75 * z, 260); folha(1140); cabecalho(1 - fase(v, 1.7, 2.2));
    c.save(); c.globalAlpha = sai;
    const cel = [[T.eventos.length, 'viagens', .35], [T.cidades, 'cidades', 1.7], [T.estados, 'estados', 3.2]];
    cel.forEach(([n, r, em], i) => sobe(fase(v, em * s, (em + .45) * s), () => { const x = 80 + i * 330; texto(String(n), x - 4, 1290, { px: 230, peso: 700, cor: COR.tinta }); texto(r, x, 1350, { px: 56, peso: 500, cor: COR.suave }); }, 60));
    sobe(fase(v, 4.5 * s, 4.95 * s), () => { texto(dados.edicao.textos.km, 80, 1500, { px: 124, peso: 700, cor: COR.cobre }); texto(dados.edicao.textos.km_nota, 80, 1562, { px: 50, peso: 500 }); }, 60); c.restore();
  }
  const pUFs = {};
  function encerramento(t, b) {
    const v = t - b.ini, D = b.fim - b.ini, x = dados.edicao.textos, de = respira(camBR, .4), z = io(fase(v, 0, 1.3)), q = mc(de, mc(camFim0, camFim1, suave(fase(v, 1.2, D))), z), todos = Object.keys(linha);
    desenharMapa(q); anteriores(q, todos); for (const k of todos) { const [a, y] = pos(k, q); disco(a, y, 7, linha[k].aereo ? COR.verde : COR.cobre, 3); }
    caixas = []; fortaleza(q, 1, 1, fase(v, 1.2, 2.4)); if (z > .7) rotulo('Fortaleza', q.fx, q.fy, 'd', { px: 54, peso: 700, a: fase(z, .7, 1), forcar: true });
    const m = daMidia('encerramento'); if (m) janela(m, 0, 0, W, 1160, io(fase(v, .9, 1.6)), v); folha(1120); x.encerramento.forEach((s, i) => sobe(fase(v, .5 + i * .14, 1.05 + i * .14), () => texto(s, 80, 1215 + i * 104, { px: 108, peso: 600 })));
    sobe(fase(v, 1.3, 1.9), () => { texto(x.titulo, 80, 1500, { px: 92, peso: 700, cor: COR.cobre }); texto(x.ano, 1000, 1500, { px: 92, peso: 700, al: 'right' }); });
    const cp = marcas.capistrano_qmc; if (cp) { const h = 70; c.drawImage(cp, 80, 1530, cp.width * h / cp.height, h); }
  }
  function vinheta() { const g = c.createRadialGradient(540, 700, 500, 540, 760, 1250); g.addColorStop(0, 'rgba(60,45,28,0)'); g.addColorStop(1, 'rgba(60,45,28,.13)'); c.fillStyle = g; c.fillRect(0, 0, W, H); }

  function cena(t) { return T.blocos.find(b => t < b.fim) || T.blocos.at(-1); }
  function desenhar(t) {
    t = clamp(t, 0, T.total - 1e-4); c.setTransform(escala, 0, 0, escala, 0, 0); c.globalAlpha = 1; const b = cena(t);
    if (b.id === 'abertura') abertura(t, b); else if (b.id === 'dimensao') dimensao(t, b); else if (b.id === 'encerramento') encerramento(t, b);
    else eventoCena(t, T.eventos.findIndex(e => t < e.fim - 1e-6));
    credito(); const dp = marcas.assinatura_dp; if (dp) { const h = 40, w = dp.width * h / dp.height; c.globalAlpha = .8; c.drawImage(dp, 1000 - w, 1020, w, h); c.globalAlpha = 1; } vinheta();
  }
  /** Posiciona vídeos antes de desenhar um quadro (necessário na renderização). */
  async function preparar(t) {
    for (const m of dados.edicao.midia) { const d = midia[m.id]; if (!d?.video) continue; const alvo = typeof m.em === 'number' ? T.eventos.find(e => e.id === m.em) : T.blocos.find(b => b.id === m.em); if (t < alvo.ini || t > alvo.fim) continue;
      const s = ((m.inicio || 0) + t - alvo.ini) % (d.el.duration || 1); if (Math.abs(d.el.currentTime - s) > .001) await new Promise(ok => { d.el.onseeked = ok; d.el.currentTime = s; }); }
  }
  return { desenhar, preparar, carregarMidia, get tempo() { return T; }, atualizar() { T = montarTempo(dados.viagens, dados.edicao); return T; }, set marcadores(v) { marcadores = v; }, planos };
}
