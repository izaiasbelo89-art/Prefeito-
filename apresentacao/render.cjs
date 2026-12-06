// Uso: node apresentacao/render.cjs [saida.mp4] [inicio] [fim]
const fs = require('fs'), path = require('path'), { spawn, execFileSync } = require('child_process');
const { pathToFileURL } = require('url');
const { chromium } = require('playwright');
const FPS = 30, D = __dirname;
const out = path.resolve(process.argv[2] || path.join(D, 'apresentacao-wanessa.mp4'));
const from = +(process.argv[3] || 0), to = process.argv[4] ? +process.argv[4] : null;
const NARR = path.join(D, 'audio/narracao.mp3');
const LINES = [0, 4.676, 10.475, 15.882, 19.2, 28.604, 36.571, 44.617, 53.133, 59.246, 65.776, 73.979, 81.607, 86.936];

// volume da narração por quadro (para a onda animada)
const pcm = execFileSync('ffmpeg', ['-loglevel', 'error', '-i', NARR, '-ac', '1', '-ar', '8000', '-f', 'f32le', '-'], { maxBuffer: 1 << 28 });
const f32 = new Float32Array(pcm.buffer, pcm.byteOffset, pcm.length / 4), per = 8000 / FPS, rms = [];
for (let i = 0; i * per < f32.length; i++) { let s = 0; const a = Math.floor(i * per), b = Math.min(f32.length, Math.floor((i + 1) * per)); for (let j = a; j < b; j++) s += f32[j] * f32[j]; rms.push(Math.sqrt(s / Math.max(1, b - a))); }

(async () => {
  const browser = await chromium.launch({ args: ['--allow-file-access-from-files', '--autoplay-policy=no-user-gesture-required'] });
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
  page.on('pageerror', e => console.error('ERRO NA PÁGINA:', e.message));
  await page.goto(pathToFileURL(path.join(D, 'editor.html')).href);
  const END = await page.evaluate(r => init(r), rms);
  const last = to ?? END;
  const silent = out.replace(/\.mp4$/, '.video.mp4');
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', silent], { stdio: ['pipe', 'inherit', 'inherit'] });
  const done = new Promise((res, rej) => ff.on('close', c => (c ? rej(new Error('ffmpeg ' + c)) : res())));
  const f0 = Math.round(from * FPS), f1 = Math.round(last * FPS);
  for (let f = f0; f < f1; f++) {
    await page.evaluate(t => renderFrame(t), f / FPS);
    const buf = await page.screenshot({ type: 'jpeg', quality: 93 });
    if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
    if (f % (FPS * 5) === 0) console.log(`${(f / FPS).toFixed(0)}s / ${last.toFixed(0)}s`);
  }
  ff.stdin.end(); await done; await browser.close();

  // áudio: narração + fala original da Wanessa (baixa) na técnica 1 + whooshes nas transições
  const whoosh = path.join(D, 'audio/whoosh.wav');
  if (!fs.existsSync(whoosh)) execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'lavfi', '-i', 'anoisesrc=d=0.55:c=pink:a=0.6', '-af', 'highpass=f=400,lowpass=f=4500,afade=t=in:d=0.22:curve=exp,afade=t=out:st=0.22:d=0.33', '-ar', '44100', '-ac', '2', whoosh]);
  const cuts = LINES.slice(1).map(t => t - 0.18).filter(t => t >= from && t < last);
  const fc = [`[0:a]atrim=${from}:${last},asetpts=PTS-STARTPTS,volume=1.0[n]`];
  const mix = ['[n]'];
  if (19.2 < last && 19.2 + 9.4 > from) {
    fc.push(`[1:a]atrim=0:9.4,asetpts=PTS-STARTPTS,volume=0.28,adelay=${Math.max(0, (19.2 - from) * 1000) | 0}:all=1[o]`); mix.push('[o]');
  }
  if (cuts.length) {
    fc.push(`[2:a]volume=0.35,asplit=${cuts.length}${cuts.map((_, i) => `[w${i}]`).join('')}`);
    cuts.forEach((c, i) => { fc.push(`[w${i}]adelay=${((c - from) * 1000) | 0}:all=1[x${i}]`); mix.push(`[x${i}]`); });
  }
  fc.push(`${mix.join('')}amix=inputs=${mix.length}:normalize=0:duration=longest,apad,atrim=0:${last - from},alimiter=limit=0.95[a]`);
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', NARR, '-i', path.join(D, 'midia/outubro-rosa.mp4'), '-i', whoosh, '-i', silent,
    '-filter_complex', fc.join(';'), '-map', '3:v', '-map', '[a]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', out]);
  fs.unlinkSync(silent);
  console.log('Pronto:', out);
})().catch(e => { console.error(e); process.exit(1); });
