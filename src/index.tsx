import "./fonts";
import React from "react";
import { Composition, getStaticFiles, registerRoot } from "remotion";
import { DURACAO, FPS } from "./config";
import { Video, VideoProps } from "./Video";

const tem = (n: string) => getStaticFiles().some((s) => s.name === n);
const base = (sub: number): VideoProps => ({ sub, flyer: tem("flyer.png"), narracao: tem("narracao.mp3"), musica: tem("musica.mp3") });

const Root: React.FC = () => (
  <>
    <Composition id="DesignNoPrado" component={Video} width={1080} height={1920} fps={FPS} durationInFrames={DURACAO} defaultProps={base(1)} />
    {/* 4 subamostras por frame: scripts/render.mjs junta tudo em motion blur real */}
    <Composition id="DesignNoPradoBlur" component={Video} width={1080} height={1920} fps={FPS * 4} durationInFrames={DURACAO * 4} defaultProps={{ ...base(4), narracao: false, musica: false }} />
  </>
);
registerRoot(Root);
