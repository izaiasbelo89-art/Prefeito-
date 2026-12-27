import React from "react";
import { AbsoluteFill, Html5Audio, staticFile } from "remotion";
import { Ato1 } from "./Ato1";
import { Ato2 } from "./Ato2";
import { Ato3 } from "./Ato3";
import { Ato4 } from "./Ato4";
import { COR } from "./config";
import { F } from "./fonts";
import { Legendas } from "./Legendas";
import { mola, inn, pr, Sub, useF } from "./lib";

export type VideoProps = { sub: number; flyer: boolean; narracao: boolean; musica: boolean };

const Aviso: React.FC = () => {
  const f = useF();
  const p = mola(f, 244, 0.3, 0.8) * (1 - pr(f, 744, 754, inn));
  if (p <= 0) return null;
  return <div style={{ position: "absolute", top: 256, left: 0, width: 1080, display: "flex", justifyContent: "center", opacity: Math.min(1, p) }}><div style={{ background: "rgba(8,21,15,.78)", color: COR.creme, fontFamily: F.corpo, fontWeight: 600, fontSize: 30, lineHeight: 1, padding: "9px 22px 12px", borderRadius: 30 }}>Exemplos ilustrativos</div></div>;
};

export const Video: React.FC<VideoProps> = ({ sub, flyer, narracao, musica }) => (
  <Sub.Provider value={sub}>
    <AbsoluteFill style={{ background: COR.verdeFundo, overflow: "hidden" }}>
      <Ato1 flyerPng={flyer ? staticFile("flyer.png") : null} />
      <Ato2 />
      <Ato3 />
      <Ato4 />
      <Aviso />
      <Legendas />
      {narracao && <Html5Audio src={staticFile("narracao.mp3")} />}
      {musica && <Html5Audio src={staticFile("musica.mp3")} volume={narracao ? 0.12 : 0.3} />}
    </AbsoluteFill>
  </Sub.Provider>
);
