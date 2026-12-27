import React from "react";
import { COR, LEGENDAS } from "./config";
import { F } from "./fonts";
import { inn, mola, pr, useF } from "./lib";

/** Legenda cinética: cada palavra sobe da máscara no tempo da fala. Ocupa y 1360–1565. */
export const Legendas: React.FC = () => {
  const f = useF();
  return (
    <>
      {LEGENDAS.filter((l) => f >= l.de && f < l.ate + 6).map((l) => {
        const linhas = l.texto.split("|").map((s) => s.trim().split(/\s+/));
        const total = linhas.flat().length;
        const maior = Math.max(...linhas.map((p) => p.join(" ").replace(/\*/g, "").length));
        const size = Math.min(linhas.length > 1 ? 88 : 104, 960 / (maior * 0.525));
        const passo = Math.min(5.5, ((l.ate - l.de) * 0.5) / total);
        let i = -1;
        return (
          <div key={l.de} style={{ position: "absolute", left: 0, width: 1080, top: 1360, height: 205, display: "flex", flexDirection: "column", justifyContent: "center", fontFamily: F.corpo, fontWeight: 800, fontSize: size, lineHeight: 1.12, letterSpacing: "-0.035em", color: l.escura ? COR.tinta : COR.creme }}>
            {linhas.map((ps, li) => (
              <div key={li} style={{ display: "flex", justifyContent: "center", gap: "0.24em" }}>
                {ps.map((raw) => {
                  i++;
                  const hi = raw.startsWith("*");
                  const p = mola(f, l.de + i * passo, 0.42, 0.62);
                  const s = pr(f, l.ate - 4, l.ate + 5, inn);
                  const box = mola(f, l.de + i * passo - 0.5, 0.6, 0.8);
                  return (
                    <span key={i} style={{ position: "relative", display: "inline-block", overflow: "hidden", padding: hi ? "0 0.16em 0.06em" : "0 0 0.06em", whiteSpace: "pre" }}>
                      {hi && <span style={{ position: "absolute", inset: "0.05em 0 0.01em", borderRadius: "0.16em", background: l.invertida ? COR.verde : COR.vibrante, transform: `scaleX(${Math.min(1, box) * (1 - s)})`, transformOrigin: s > 0 ? "100% 50%" : "0% 50%" }} />}
                      <span style={{ position: "relative", display: "inline-block", color: hi ? (l.invertida ? COR.vibrante : COR.tinta) : undefined, transform: `translateY(${(1 - p) * 115 - s * 120}%)` }}>{raw.replace(/\*/g, "").replace(/~/g, " ")}</span>
                    </span>
                  );
                })}
              </div>
            ))}
          </div>
        );
      })}
    </>
  );
};
