// Globo ortográfico por pixel + linha de grande círculo saindo de Fortaleza.
const G = Math.PI / 180, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export async function criarGlobo(base, for_, cor) {
  const im = new Image(); im.src = base + 'assets/mapa/globo.jpg'; await im.decode();
  const k = document.createElement('canvas'), TW = k.width = im.width, TH = k.height = im.height, g = k.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0); const tx = g.getImageData(0, 0, TW, TH).data;
  const cv = document.createElement('canvas'), cg = cv.getContext('2d');
  const vec = (lon, lat) => [Math.cos(lat * G) * Math.cos(lon * G), Math.cos(lat * G) * Math.sin(lon * G), Math.sin(lat * G)];
  const P = vec(for_.lon, for_.lat), rumo = 68 * G, L = for_.lon * G, F = for_.lat * G, leste = [-Math.sin(L), Math.cos(L), 0], norte = [-Math.sin(F) * Math.cos(L), -Math.sin(F) * Math.sin(L), Math.cos(F)], d = leste.map((v, i) => v * Math.sin(rumo) + norte[i] * Math.cos(rumo));
  const noCirculo = a => P.map((v, i) => v * Math.cos(a) + d[i] * Math.sin(a)), lonlat = v => [Math.atan2(v[1], v[0]) / G, Math.asin(clamp(v[2], -1, 1)) / G];
  function desenhar(c, [lon0, lat0], R, cx, cy, { ini = 0, fim = 0, alfa = 1, linha = 1 } = {}) {
    const sl = Math.sin(lat0 * G), cl = Math.cos(lat0 * G), l0 = lon0 * G, q = R > 700 ? 2 : 1; // resolução menor no mergulho, quando há movimento
    const x0 = Math.max(0, Math.floor(cx - R - 2)), x1 = Math.min(1080, Math.ceil(cx + R + 2)), y0 = Math.max(0, Math.floor(cy - R - 2)), y1 = Math.min(1920, Math.ceil(cy + R + 2)), w = Math.ceil((x1 - x0) / q), h = Math.ceil((y1 - y0) / q);
    cv.width = w; cv.height = h; const id = cg.createImageData(w, h), o = id.data;
    for (let j = 0; j < h; j++) { const v = (cy - (y0 + j * q)) / R; for (let i = 0; i < w; i++) {
      const u = (x0 + i * q - cx) / R, r2 = u * u + v * v; if (r2 >= 1.006) continue; const z = Math.sqrt(Math.max(0, 1 - r2)), s = v * cl + z * sl, a = Math.atan2(u, z * cl - v * sl) + l0;
      let X = ((a / (2 * Math.PI) + .5) % 1 + 1) % 1 * TW - .5, Y = clamp((.5 - Math.asin(clamp(s, -1, 1)) / Math.PI) * TH - .5, 0, TH - 2); if (X < 0) X += TW; const xi = X | 0, yi = Y | 0, fx = X - xi, fy = Y - yi, A = (yi * TW + xi) * 4, B = (yi * TW + (xi + 1) % TW) * 4, C = A + TW * 4, D = B + TW * 4, l = .42 + .9 * clamp(z * .72 - u * .38 + v * .46), n = (j * w + i) * 4, rim = Math.pow(1 - z, 4) * 70;
      for (let e = 0; e < 3; e++) o[n + e] = ((tx[A + e] * (1 - fx) + tx[B + e] * fx) * (1 - fy) + (tx[C + e] * (1 - fx) + tx[D + e] * fx) * fy) * l + rim * [.25, .8, .75][e]; o[n + 3] = 255 * clamp((1.003 - Math.sqrt(r2)) * R / 1.5);
    } }
    cg.putImageData(id, 0, 0); c.save(); c.globalAlpha = alfa; const br = c.createRadialGradient(cx, cy, R * .96, cx, cy, R * 1.22); br.addColorStop(0, 'rgba(70,200,160,.34)'); br.addColorStop(1, 'rgba(70,200,160,0)'); c.fillStyle = br; c.fillRect(0, 0, 1080, 1920); c.imageSmoothingQuality = 'high'; c.drawImage(cv, x0, y0, w * q, h * q);
    const pj = (p, k) => { const [x, y, z] = p, ex = -Math.sin(l0) * x + Math.cos(l0) * y, m = Math.cos(l0) * x + Math.sin(l0) * y, fz = m * cl + z * sl, ny = z * cl - m * sl; return [cx + ex * R * k, cy - ny * R * k, fz, Math.hypot(ex, ny) * k]; };
    const H = 1.035, visto = p => p[2] > 0 || p[3] > 1; c.lineCap = c.lineJoin = 'round';
    if (fim > ini && linha > 0) for (const [larg, s, op] of [[40, cor, .16], [16, cor, 1]]) { c.strokeStyle = s; c.lineWidth = larg; c.globalAlpha = alfa * op * linha; c.beginPath(); let on = false; for (let i = 0, n = 220; i <= n; i++) { const p = pj(noCirculo(ini + (fim - ini) * i / n), H); if (visto(p)) { on ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]); on = true; } else on = false; } c.stroke(); }
    c.globalAlpha = alfa; const bola = (p, r, a, b) => { if (p[2] < 0) return; c.beginPath(); c.arc(p[0], p[1], r * 1.4, 0, 7); c.fillStyle = a; c.fill(); c.beginPath(); c.arc(p[0], p[1], r, 0, 7); c.fillStyle = b; c.fill(); };
    const f = pj(P, 1); bola(f, 13, '#fff', '#FF4B23'); if (fim > ini && linha > .3) bola(pj(noCirculo(fim), H), 15, 'rgba(255,208,46,.4)', '#fff'); c.restore(); return f;
  }
  return { desenhar, noCirculo, lonlat };
}
