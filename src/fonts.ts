import "@fontsource/anton/400.css";
import "@fontsource/shrikhand/400.css";
import "@fontsource/caveat/700.css";
import "@fontsource/archivo-black/400.css";
import "@fontsource/titan-one/400.css";
import "@fontsource/dm-serif-display/400.css";
import "@fontsource-variable/bricolage-grotesque/wght.css";
import { continueRender, delayRender } from "remotion";

export const F = {
  corpo: "'Bricolage Grotesque Variable'",
  anton: "Anton",
  shrik: "Shrikhand",
  mao: "Caveat",
  archivo: "'Archivo Black'",
  titan: "'Titan One'",
  serif: "'DM Serif Display'",
};
if (typeof document !== "undefined") {
  const h = delayRender("fontes");
  Promise.all(Object.values(F).flatMap((n) => [`400 40px ${n}`, `700 40px ${n}`, `800 40px ${n}`]).map((s) => document.fonts.load(s, "Açãé"))).then(() => continueRender(h));
}
