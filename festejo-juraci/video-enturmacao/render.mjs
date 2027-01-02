// node render.mjs            -> MP4 final em out/
// node render.mjs still 20 70 -> quadros de estilo em out/
import {bundle} from '@remotion/bundler';
import {renderMedia, renderStill, selectComposition} from '@remotion/renderer';
import {existsSync} from 'fs';
const chrome = '/opt/pw-browsers/chromium_headless_shell';
const browserExecutable = process.env.CHROME || (existsSync('/opt/pw-browsers/chromium') ? '/opt/pw-browsers/chromium' : undefined);
const a = process.argv.slice(2), semVideo = a.includes('--sem-filmagens'), inputProps = {filmagens: !semVideo};
const chromeMode = browserExecutable ? 'chrome-for-testing' : 'headless-shell';
const serveUrl = await bundle({entryPoint: new URL('./src/index.ts', import.meta.url).pathname});
const composition = await selectComposition({serveUrl, id: process.env.FILME || 'Enturmacao', inputProps, browserExecutable, chromeMode});
if (a[0] === 'still') {
  const q = a.slice(1).filter((x) => /^\d+$/.test(x)).map(Number); const fila = [...q];
  await Promise.all([0, 1, 2, 3].map(async () => { while (fila.length) { const f = fila.shift(); await renderStill({serveUrl, composition, frame: f, output: `out/q${String(f).padStart(4, '0')}${semVideo ? 's' : ''}.jpeg`, imageFormat: 'jpeg', jpegQuality: 88, scale: 0.5, inputProps, browserExecutable, chromeMode}); } }));
} else if (a[0] === 'capa') {
  const capa = await selectComposition({serveUrl, id: process.env.CAPA || 'Capa', inputProps, browserExecutable, chromeMode}); await renderStill({serveUrl, composition: capa, output: 'out/capa.jpg', imageFormat: 'jpeg', jpegQuality: 95, inputProps, browserExecutable, chromeMode});
} else if (a[0] === 'arte') {
  for (const id of ['ProgStory', 'ProgFeed']) { const c = await selectComposition({serveUrl, id, inputProps: {}, browserExecutable, chromeMode}); await renderStill({serveUrl, composition: c, output: `out/${id}.jpg`, imageFormat: 'jpeg', jpegQuality: 95, inputProps: {}, browserExecutable, chromeMode}); }
} else if (a[0] === 'audio') { // só o som, pra trocar a trilha sem refazer as imagens
  await renderMedia({serveUrl, composition, codec: 'wav', outputLocation: 'out/som.wav', inputProps, browserExecutable, chromeMode});
} else {
  let u = 0;
  await renderMedia({serveUrl, composition, ...(process.env.TRECHO ? {frameRange: process.env.TRECHO.split('-').map(Number), muted: true} : {}), codec: 'h264', crf: 17, pixelFormat: 'yuv420p', colorSpace: 'bt709', audioCodec: 'aac', audioBitrate: '256k', imageFormat: 'jpeg', jpegQuality: 95, concurrency: 4, outputLocation: process.env.SAIDA || 'out/bruto.mp4', inputProps, browserExecutable, chromeMode,
    onProgress: ({progress}) => { if (progress - u > 0.1) { u = progress; console.log(Math.round(progress * 100) + '%'); } }});
}
