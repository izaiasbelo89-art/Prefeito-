// node scripts/stills.mjs [pasta] [frames separados por vírgula]
import { openBrowser, renderStill, selectComposition } from "@remotion/renderer";
import { mkdirSync } from "node:fs";
import path from "node:path";
import { browserExecutable, empacotar, raiz } from "./comum.mjs";
const pasta = process.argv[2] ?? path.join(raiz, "stills");
const cenas = [0, 82, 185, 335, 492, 615, 735, 915].flatMap((a, i, t) => (i < 7 ? [[a, t[i + 1]]] : []));
const frames = process.argv[3]?.split(",").map(Number) ?? cenas.flatMap(([a, b]) => [a + 10, Math.round((a + b) / 2), b - 8]);
mkdirSync(pasta, { recursive: true });
const serveUrl = await empacotar();
const puppeteerInstance = await openBrowser("chrome", { browserExecutable });
const composition = await selectComposition({ serveUrl, id: "DesignNoPrado", puppeteerInstance, browserExecutable });
const fila = [...frames];
await Promise.all([1, 2, 3, 4].map(async () => {
  for (let f; (f = fila.shift()) !== undefined; )
    await renderStill({ composition, serveUrl, frame: f, output: path.join(pasta, `f${String(f).padStart(4, "0")}.jpeg`), imageFormat: "jpeg", jpegQuality: 88, puppeteerInstance, browserExecutable, onBrowserLog: (l) => l.type === "error" && console.log(f, l.text) });
}));
await puppeteerInstance.close({ silent: true });
console.log(frames.length, "imagens em", pasta);
