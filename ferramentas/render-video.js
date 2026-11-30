// Renderiza um vídeo animado (HTML) em MP4 vertical 1080x1920.
// Uso: node ferramentas/render-video.js <entrada.html> <saida.mp4> [fps]
// O HTML deve definir window.DURACAO (segundos) e window.renderAt(t).
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const path = require('path');

(async () => {
  const [entrada, saida, fpsArg] = process.argv.slice(2);
  if (!entrada || !saida) {
    console.error('Uso: node ferramentas/render-video.js <entrada.html> <saida.mp4> [fps]');
    process.exit(1);
  }
  const fps = Number(fpsArg) || 30;
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 540, height: 960 }, deviceScaleFactor: 2 });
  await page.goto('file://' + path.resolve(entrada));
  await page.evaluate(() => document.fonts.ready);
  const duracao = await page.evaluate(() => window.DURACAO);
  const total = Math.round(duracao * fps);

  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(fps),
    '-i', '-', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '20', '-movflags', '+faststart', saida],
    { stdio: ['pipe', 'inherit', 'inherit'] });

  for (let i = 0; i < total; i++) {
    await page.evaluate(t => window.renderAt(t), i / fps);
    const buf = await page.screenshot({ type: 'jpeg', quality: 92 });
    if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
    if (i % fps === 0) process.stdout.write(`\r${Math.round((i / total) * 100)}%`);
  }
  ff.stdin.end();
  await new Promise(r => ff.on('close', r));
  await browser.close();
  console.log(`\nPronto: ${saida} (${duracao}s, ${total} quadros)`);
})();
