// Todos os textos, tempos e cores do filme ficam aqui.
export const FPS = 30;
export const AUDIO_EM = 0.667; // a narração entra depois do traço inicial de "VEM AÍ"
export const DURACAO = 1134;
export const s = (seg: number) => Math.round(seg * FPS);
/** tempo da narração (segundos do mp3) -> frame do filme */
export const n = (seg: number) => Math.round((seg + AUDIO_EM) * FPS);

export const COR = {
  ouro: '#E2AE45', ouroClaro: '#F6D98A', ouroEsc: '#8C5A17', marrom: '#22130B', marrom2: '#3A2013',
  marfim: '#F5EAD0', terra: '#7C341B', terraEsc: '#4E1E10', grafite: '#1B1A19', tinta: '#26150B',
};
export const TITULO = 'Rokkitt';
export const INFO = 'Barlow Semi Condensed';

// Coloque o instrumental em public/ e escreva o nome aqui, ex.: 'instrumental.mp3'
export const TRILHA: string | null = 'instrumental.mp3';
export const VOLUME_TRILHA = 0.22;

// início / fim em segundos da narração
export const LEGENDAS: [number, number, string][] = [
  [0.1, 2.95, 'Vem aí o Festejo da Comunidade Juracy!'],
  [3.2, 6.5, 'A XXV edição é nos dias 8 e 9 de janeiro,'],
  [6.55, 8.98, 'na Comunidade Juracy, em Amajari!'],
  [9.03, 11.72, 'E antes da festa, já tem compromisso marcado!'],
  [11.85, 13.85, 'Dia 2 de janeiro tem a enturmação'],
  [13.86, 15.3, 'das corridas de cavalo!'],
  [15.38, 17.25, 'Já se programe pra participar!'],
  [17.35, 19.2, 'Vem aí muita disputa na pista'],
  [19.22, 21.38, 'e muito forró pra animar a festa!'],
  [21.44, 23.2, 'A realização é da comunidade'],
  [23.24, 24.86, 'e da Prefeitura de Amajari,'],
  [24.9, 26.84, 'com a organização da Tuxaua Mirian'],
  [26.88, 28.14, 'e do Rancho Celeiro!'],
  [28.2, 30.1, 'Aguarde as próximas informações!'],
  [30.18, 32.13, 'Em breve, a programação completa'],
  [32.16, 33.85, 'do Festejo Juracy!'],
];
