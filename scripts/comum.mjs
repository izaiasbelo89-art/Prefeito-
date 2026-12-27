import { bundle } from "@remotion/bundler";
import { existsSync, readdirSync } from "node:fs";
import path from "node:path";
export const raiz = path.resolve(import.meta.dirname, "..");
// usa o Chromium já instalado no ambiente, se houver; senão o Remotion baixa o dele
const pw = "/opt/pw-browsers";
const dir = existsSync(pw) && readdirSync(pw).find((d) => d.startsWith("chromium_headless_shell-"));
const exe = dir && `${pw}/${dir}/chrome-headless-shell-linux64/chrome-headless-shell`;
export const browserExecutable = exe && existsSync(exe) ? exe : null;
export const empacotar = () => bundle({ entryPoint: path.join(raiz, "src/index.tsx"), publicDir: path.join(raiz, "public") });
