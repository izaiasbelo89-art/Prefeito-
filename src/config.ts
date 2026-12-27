// ─────────────────────────────────────────────────────────────
//  EDITE AQUI: contatos, cores e tempos do vídeo
// ─────────────────────────────────────────────────────────────

/** Deixe vazio para não aparecer. Ex.: instagram "@seuperfil", whatsapp "(11) 90000-0000" */
export const CONTATO = {
  instagram: "@designdoprado",
  whatsapp: "(88) 98124-5913",
};

export const COR = {
  verde: "#0C3323", // verde-escuro principal
  verdeFundo: "#071F15", // verde quase preto
  verdeMedio: "#17583C",
  creme: "#F7EFDD",
  vibrante: "#FFB422", // âmbar, conversa com o dourado do logo
  tinta: "#08150F",
};

export const FPS = 30;
export const DURACAO = 945; // 31,5 s

/**
 * Legendas. "|" quebra a linha, *trecho* ganha destaque, "~" é espaço dentro de um destaque.
 * t: segundo em que cada palavra é dita (medido no áudio) · ate: segundo em que a legenda sai
 */
export const LEGENDAS: { t: number[]; ate: number; texto: string; invertida?: boolean; escura?: boolean }[] = [
  { t: [0.15, 0.35, 0.65, 0.77, 1.37, 1.47, 1.67], ate: 3.0, texto: "Vai fazer um *evento*|ou uma *promoção?*" },
  { t: [3.2, 3.66, 3.94, 4.06, 4.26], ate: 4.93, texto: "Então faz a sua|*divulgação*" },
  { t: [5.02, 5.44], ate: 6.75, texto: "ganhar|*movimento.*" },
  { t: [7.0, 7.14], ate: 8.1, texto: "No *Design~no~Prado,*", escura: true },
  { t: [8.22, 8.32, 8.6, 8.94], ate: 9.42, texto: "a gente cria *flyer,*", escura: true },
  { t: [9.54], ate: 10.2, texto: "*parado*", escura: true },
  { t: [10.28, 10.42], ate: 11.75, texto: "ou *animado.*", escura: true },
  { t: [12.0, 12.24, 12.5, 12.6], ate: 13.26, texto: "Faz vídeo de|*abertura,*" },
  { t: [13.38, 13.98], ate: 14.88, texto: "*contagem*|*regressiva*" },
  { t: [14.96, 15.1, 15.4, 15.58], ate: 16.95, texto: "e vídeo|pra *telão.*" },
  { t: [17.5, 17.86, 18.1], ate: 18.52, texto: "Anima seu *logo,*", escura: true, invertida: true },
  { t: [18.6, 18.82], ate: 19.58, texto: "seu *convite*", escura: true, invertida: true },
  { t: [19.66, 19.8, 20.14], ate: 21.3, texto: "e seus *posts.*", escura: true, invertida: true },
  { t: [21.6, 22.04, 22.26, 22.34], ate: 22.84, texto: "Você manda|a *ideia,*" },
  { t: [22.92, 23.0, 23.14, 23.42], ate: 23.76, texto: "e a gente coloca" },
  { t: [23.82, 23.92], ate: 25.1, texto: "em *movimento.*" },
  // "Design no Prado." é o próprio nome animado na tela
  { t: [27.2, 27.48, 27.64, 28.36, 28.52, 28.8, 28.96], ate: 99, texto: "Chama no *direct*|e peça o seu." },
];
