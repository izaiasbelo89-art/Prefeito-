// ─────────────────────────────────────────────────────────────
//  EDITE AQUI: contatos, cores e tempos do vídeo
// ─────────────────────────────────────────────────────────────

/** Deixe vazio para não aparecer. Ex.: instagram "@seuperfil", whatsapp "(11) 90000-0000" */
export const CONTATO = {
  instagram: "",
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
export const DURACAO = 1050; // 35 s

/**
 * Legendas. Frames a 30 fps. "|" quebra a linha, *trecho* ganha destaque,
 * "~" é um espaço que mantém o destaque inteiro.
 */
export const LEGENDAS: { de: number; ate: number; texto: string; invertida?: boolean; escura?: boolean }[] = [
  { de: 2, ate: 116, texto: "Vai fazer um *evento*|ou uma *promoção?*" },
  { de: 121, ate: 176, texto: "Então faz a sua|*divulgação*" },
  { de: 177, ate: 238, texto: "ganhar|*movimento.*" },
  { de: 244, ate: 287, texto: "No *Design~no~Prado,*", escura: true },
  { de: 288, ate: 331, texto: "a gente cria *flyer,*", escura: true },
  { de: 332, ate: 367, texto: "*parado*", escura: true },
  { de: 368, ate: 414, texto: "ou *animado.*", escura: true },
  { de: 421, ate: 464, texto: "Faz vídeo de|*abertura,*" },
  { de: 465, ate: 510, texto: "*contagem*|*regressiva*" },
  { de: 513, ate: 586, texto: "e vídeo|pra *telão.*" },
  { de: 603, ate: 647, texto: "Anima seu *logo,*", escura: true, invertida: true },
  { de: 648, ate: 700, texto: "seu *convite*", escura: true, invertida: true },
  { de: 701, ate: 748, texto: "e seus *posts.*", escura: true, invertida: true },
  { de: 757, ate: 814, texto: "Você manda|a *ideia,*" },
  { de: 815, ate: 852, texto: "e a gente coloca" },
  { de: 853, ate: 900, texto: "em *movimento.*" },
  // "Design no Prado." é o próprio nome animado na tela (frame ~922)
  { de: 966, ate: 1060, texto: "Chama no *direct*|e peça o seu." },
];
