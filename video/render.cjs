// Uso: node video/render.cjs roteiros/exemplo.json [saida.mp4]
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');
const { pathToFileURL } = require('url');
const { chromium } = require('playwright');

const FPS = 30;

async function main() {
  const cfgPath = path.resolve(process.argv[2] || path.join(__dirname, 'roteiros/exemplo.json'));
  const out = path.resolve(process.argv[3] || cfgPath.replace(/\.json$/, '.mp4'));
  const cfg = JSON.parse(fs.readFileSync(cfgPath, 'utf8'));
  const base = path.dirname(cfgPath);
  const asUrl = p => (p && !/^(https?|data|file):/.test(p) ? pathToFileURL(path.resolve(base, p)).href : p);
  for (const s of cfg.cenas) { s.foto = asUrl(s.foto); s.logo = asUrl(s.logo); }

  const browser = await chromium.launch({ args: ['--allow-file-access-from-files'] });
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
  await page.goto(pathToFileURL(path.join(__dirname, 'template.html')).href);
  const total = await page.evaluate(c => init(c), cfg);
  await page.evaluate(() => Promise.all([document.fonts.ready,
    ...[...document.images].map(i => i.decode().catch(() => {})),
    ...[...document.querySelectorAll('.photo,[style*="url("]')].map(el => {
      const m = getComputedStyle(el).backgroundImage.match(/url\("(.+?)"\)/);
      if (!m) return; const im = new Image(); im.src = m[1]; return im.decode().catch(() => {});
    })]));

  const music = cfg.musica ? path.resolve(base, cfg.musica) : null;
  const args = ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-i', '-'];
  if (music) args.push('-i', music, '-filter:a', `afade=t=in:d=1,afade=t=out:st=${Math.max(0, total - 1.5)}:d=1.5`, '-c:a', 'aac', '-b:a', '192k', '-shortest');
  args.push('-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', out);
  const ff = spawn('ffmpeg', args, { stdio: ['pipe', 'inherit', 'inherit'] });
  const done = new Promise((res, rej) => ff.on('close', c => (c ? rej(new Error('ffmpeg saiu com código ' + c)) : res())));

  const frames = Math.round(total * FPS);
  for (let f = 0; f < frames; f++) {
    await page.evaluate(t => renderFrame(t), f / FPS);
    const buf = await page.screenshot({ type: 'jpeg', quality: 95 });
    if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
    if (f % FPS === 0) process.stdout.write(`\r${Math.round((f / frames) * 100)}%`);
  }
  ff.stdin.end();
  await done;
  await browser.close();
  console.log(`\rPronto: ${out} (${total.toFixed(1)}s)`);
}

main().catch(e => { console.error(e); process.exit(1); });
