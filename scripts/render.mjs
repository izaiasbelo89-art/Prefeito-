// Renderiza com motion blur real (4 subamostras por frame, obturador de 180°)
// e grava out/design-no-prado.mp4 em 1080x1920, 30 fps, H.264.
import { renderMedia, selectComposition } from "@remotion/renderer";
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, rmSync } from "node:fs";
import { cpus } from "node:os";
import path from "node:path";
import { browserExecutable, empacotar, raiz } from "./comum.mjs";
const p = (...a) => path.join(raiz, ...a);
mkdirSync(p("out"), { recursive: true }); mkdirSync(p(".cache"), { recursive: true });
const bruto = p(".cache/subframes.mp4"), final = p("out/design-no-prado.mp4");
const serveUrl = await empacotar();
const composition = await selectComposition({ serveUrl, id: "DesignNoPradoBlur", browserExecutable });
let ult = 0;
await renderMedia({ composition, serveUrl, browserExecutable, codec: "h264", crf: 10, x264Preset: "veryfast", imageFormat: "jpeg", jpegQuality: 95, colorSpace: "bt709", muted: true, concurrency: cpus().length, outputLocation: bruto,
  onProgress: ({ renderedFrames: n }) => { if (n - ult >= 420) { ult = n; console.log(`${n}/${composition.durationInFrames}`); } } });
const voz = existsSync(p("public/narracao.mp3")), mus = existsSync(p("public/musica.mp3"));
const dur = composition.durationInFrames / composition.fps;
const ent = ["-i", bruto]; let fc = "[0:v]tmix=frames=4,select='eq(mod(n,4),3)',setpts=N/(30*TB)[v]"; const a = [];
if (voz) { ent.push("-i", p("public/narracao.mp3")); fc += `;[${a.length + 1}:a]volume=1[a0]`; a.push("[a0]"); }
if (mus) { ent.push("-i", p("public/musica.mp3")); fc += `;[${a.length + 1}:a]volume=${voz ? 0.12 : 0.3},afade=t=out:st=${dur - 1.5}:d=1.5[a1]`; a.push("[a1]"); }
if (a.length) fc += `;${a.join("")}amix=inputs=${a.length}:normalize=0[a]`;
execFileSync("ffmpeg", ["-v", "error", "-y", ...ent, "-filter_complex", fc, "-map", "[v]", ...(a.length ? ["-map", "[a]", "-c:a", "aac", "-b:a", "192k"] : []), "-t", String(dur), "-r", "30", "-c:v", "libx264", "-preset", "slow", "-crf", "16", "-pix_fmt", "yuv420p", "-profile:v", "high", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-movflags", "+faststart", final], { stdio: "inherit" });
rmSync(bruto);
console.log("Pronto:", final);
