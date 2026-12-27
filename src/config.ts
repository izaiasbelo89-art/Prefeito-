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
export const DURACAO = 915; // 30,5 s

/**
 * Legendas. "|" quebra a linha, *trecho* ganha destaque, "~" é espaço dentro de um destaque.
 * t: segundo em que cada palavra é dita (medido no áudio) · ate: segundo em que a legenda sai
 */
export const LEGENDAS: { t: number[]; ate: number; texto: string; invertida?: boolean; escura?: boolean }[] = [
  { t: [0.15, 0.37, 0.65, 0.79, 1.19, 1.29, 1.47], ate: 2.68, texto: "Vai fazer um *evento*|ou uma *promoção?*" },
  { t: [2.85, 3.27, 3.51, 3.63, 3.83], ate: 4.36, texto: "Então faz a sua|*divulgação*" },
  { t: [4.45, 4.87], ate: 6.12, texto: "ganhar|*movimento.*" },
  { t: [6.4, 6.52], ate: 7.46, texto: "No *Design~no~Prado,*", escura: true },
  { t: [7.56, 7.7, 7.98, 8.28], ate: 8.86, texto: "a gente cria *flyer,*", escura: true },
  { t: [9.0], ate: 9.34, texto: "*parado*", escura: true },
  { t: [9.46, 9.58], ate: 11.0, texto: "ou *animado.*", escura: true },
  { t: [11.3, 11.56, 11.84, 11.92], ate: 12.62, texto: "Faz vídeo de|*abertura,*" },
  { t: [12.76, 13.28], ate: 13.8, texto: "*contagem*|*regressiva*" },
  { t: [13.92, 14.06, 14.36, 14.54], ate: 15.95, texto: "e vídeo|pra *telão.*" },
  { t: [16.67, 17.17, 17.35], ate: 17.68, texto: "Anima seu *logo,*", escura: true, invertida: true },
  { t: [17.77, 17.95], ate: 18.27, texto: "seu *convite*", escura: true, invertida: true },
  { t: [18.37, 18.45, 18.69], ate: 20.5, texto: "e seus *posts.*", escura: true, invertida: true },
  { t: [20.85, 21.21, 21.41, 21.49], ate: 22.15, texto: "Você manda|a *ideia,*" },
  { t: [22.3, 22.4, 22.56, 22.88], ate: 23.22, texto: "e a gente coloca" },
  { t: [23.34, 23.42], ate: 24.6, texto: "em *movimento.*" },
  // "Design no Prado." é o próprio nome animado na tela
  { t: [26.5, 26.8, 26.9, 27.28, 27.44, 27.74, 27.84], ate: 99, texto: "Chama no *direct*|e peça o seu." },
];
