// Renderiza o MP4. node ferramentas/render.js [--limpa] [--saida arquivo.mp4] [--crf 20] [--quadros 1.5,8,12 --pasta dir]
const { chromium } = require('playwright'), { spawn } = require('child_process'), fs = require('fs'), path = require('path'), { servir } = require('./servidor');
const a = process.argv, op = (n, d) => { const i = a.indexOf('--' + n); return i < 0 ? d : a[i + 1]; }, limpa = a.includes('--limpa');
(async () => {
  const s = await servir(0), url = `http://localhost:${s.address().port}/render.html?limpa=${limpa ? 1 : 0}`, nav = await chromium.launch();
  const abrir = async () => { const p = await nav.newPage(); p.on('pageerror', e => { console.error(e); process.exit(1); }); await p.goto(url); await p.waitForFunction('window.pronto', null, { timeout: 60000 }); return p; };
  if (op('quadros')) { const p = await abrir(), d = op('pasta', 'saida/quadros'); fs.mkdirSync(d, { recursive: true }); for (const t of op('quadros').split(',')) fs.writeFileSync(path.join(d, `${String((+t).toFixed(2)).padStart(6, '0')}.jpg`), Buffer.from(await p.evaluate(t => quadro(t), +t), 'base64')); await nav.close(); s.close(); return; }
  const N = 4, ps = await Promise.all(Array.from({ length: N }, abrir)), total = Math.round(await ps[0].evaluate('total') * 30), saida = op('saida', `saida/telmo-campos-2026${limpa ? '-limpa' : ''}.mp4`);
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', '30', '-c:v', 'mjpeg', '-i', '-', '-vf', 'scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p', '-c:v', 'libx264', '-preset', 'medium', '-crf', op('crf', '23'), '-profile:v', 'high', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', '-r', '30', '-movflags', '+faststart', saida], { stdio: ['pipe', 'inherit', 'inherit'] });
  const fim = new Promise(ok => ff.on('close', ok)), pend = new Map(); let prox = 0, esc = 0; const t0 = Date.now();
  await Promise.all(ps.map(async p => { while (prox < total) { const i = prox++; while (i - esc > 60) await new Promise(r => setTimeout(r, 20)); pend.set(i, Buffer.from(await p.evaluate(t => quadro(t), (i + .0) / 30), 'base64')); while (pend.has(esc)) { const b = pend.get(esc); pend.delete(esc++); if (!ff.stdin.write(b)) await new Promise(r => ff.stdin.once('drain', r)); if (esc % 300 === 0) console.log(`${esc}/${total} ${((Date.now() - t0) / 1000).toFixed(0)}s`); } } }));
  ff.stdin.end(); const cod = await fim; await nav.close(); s.close(); console.log(cod ? 'ffmpeg falhou' : `ok ${saida} ${total} quadros`); process.exit(cod);
})();
