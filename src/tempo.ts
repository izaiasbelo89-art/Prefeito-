/**
 * Sincronia com a narração. Cada par liga um instante real (s) a um "frame visual"
 * (o tempo em que as cenas foram desenhadas). A curva entre eles é suave e nunca volta.
 */
export const ANCORAS: [number, number][] = [
  [0, 0], [2.35, 88], [3.1, 118], [5.0, 150], [5.6, 178], [6.75, 226], // celular → flyer vivo
  [7.05, 242], [8.2, 284], [9.4, 328], [10.25, 364], [11.6, 402], // leque: "parado" 9.5 · "animado" 10.4
  [12.25, 421], [15.05, 510], [16.9, 583], [17.45, 602], // 3, 2, 1 → "telão" 15.6
  [18.7, 646], [19.4, 676], [20.05, 700], [21.2, 742], // "logo" 18.1 · "convite" 18.8 · "posts" 20.1
  [21.65, 757], [22.75, 804], [22.98, 815], [23.8, 853], [24.75, 886], [25.05, 896], // "ideia" → "movimento" 23.9
  [25.6, 922], [26.3, 945], [27.1, 962], [31.5, 1094], // nome 25.6 · contatos
];
const n = ANCORAS.length, X = ANCORAS.map((a) => a[0] * 30), Y = ANCORAS.map((a) => a[1]);
const D = X.slice(1).map((x, i) => (Y[i + 1] - Y[i]) / (x - X[i]));
// cúbica monotônica: tangentes por média harmônica
const M = X.map((_, i) => (i === 0 ? D[0] : i === n - 1 ? D[n - 2] : (2 * D[i - 1] * D[i]) / (D[i - 1] + D[i])));
export const visual = (f: number) => {
  if (f <= 0) return f;
  if (f >= X[n - 1]) return Y[n - 1] + (f - X[n - 1]) * D[n - 2];
  let i = 0;
  while (f >= X[i + 1]) i++;
  const h = X[i + 1] - X[i], t = (f - X[i]) / h, t2 = t * t, t3 = t2 * t;
  return (2 * t3 - 3 * t2 + 1) * Y[i] + (t3 - 2 * t2 + t) * h * M[i] + (3 * t2 - 2 * t3) * Y[i + 1] + (t3 - t2) * h * M[i + 1];
};
