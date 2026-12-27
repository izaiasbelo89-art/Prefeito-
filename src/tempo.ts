/**
 * Sincronia com a narração. Cada par liga um instante real (s) a um "frame visual"
 * (o tempo em que as cenas foram desenhadas). A curva entre eles é suave e nunca volta.
 */
export const ANCORAS: [number, number][] = [
  [0, 0], [2.0, 88], [2.75, 118], [4.4, 150], [5.0, 178], [6.15, 226], // celular → flyer vivo
  [6.45, 242], [7.6, 284], [8.75, 328], [9.65, 364], [10.9, 402], // leque: "parado" 9.0 · "animado" 9.6
  [11.55, 421], [14.15, 510], [15.9, 583], [16.4, 602], // 3, 2, 1 → "telão" 14.5
  [17.62, 646], [18.1, 676], [18.88, 700], [20.5, 742], // "logo" 17.4 · "convite" 18.0 · "posts" 18.7
  [20.9, 757], [22.0, 804], [22.3, 815], [23.3, 853], [24.2, 886], [24.5, 896], // "ideia" 21.5 → "movimento" 23.4
  [25.0, 922], [25.7, 945], [26.4, 962], [30.5, 1085], // nome 25.0 · contatos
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
