// Conferência dos dados e da linha do tempo: node ferramentas/conferir.js
const fs = require('fs'), path = require('path'), R = path.join(__dirname, '..'), L = n => JSON.parse(fs.readFileSync(path.join(R, 'data', n + '.json')));
(async () => {
  const { montarTempo, dataTela } = await import('data:text/javascript,' + encodeURIComponent(fs.readFileSync(path.join(R, 'src/composicao.js'), 'utf8')));
  const v = L('viagens'), d = L('destinos'), r = L('rotas'), e = L('edicao'), T = montarTempo(v, e); let mal = 0;
  const ok = (c, m) => { console.log((c ? 'ok    ' : 'FALHA ') + m); if (!c) mal++; }, uf = {}; v.forEach(x => uf[x.uf] = (uf[x.uf] || 0) + 1);
  const est = v.filter(x => !x.modo.includes('avião')), av = v.filter(x => x.modo.includes('avião')), soma = a => Math.round(a.reduce((s, x) => s + x.km_ida_estimados + x.km_volta_estimados, 0) * 10) / 10;
  ok(v.length === 33 && T.eventos.length === 33 && new Set(T.eventos.map(x => x.id)).size === 33, '33 viagens, todas na linha do tempo, sem repetição');
  ok(new Set(v.map(x => x.evento + x.data_inicio)).size === 33, 'nenhum evento duplicado (nome + data)');
  ok(new Set(v.map(x => x.municipio + x.uf)).size === 18 && T.cidades === 18, '18 municípios'); ok(Object.keys(uf).length === 8, '8 estados: ' + JSON.stringify(uf));
  ok(av.length === 5 && est.length === 28, '5 viagens aéreas e 28 rodoviárias'); ok(soma(est) === 16608.4, 'rodoviário 16.608,4 km'); ok(soma(av) === 21652, 'aéreo 21.652 km');
  ok(Math.abs(T.km - 38260.4) < .01, 'contador final = soma da base = ' + T.km.toFixed(1));
  let a = 0; ok(v.every(x => (a += x.km_ida_volta_estimados, Math.abs(a - x.km_acumulados_estimados) < .01 && Math.abs(x.km_ida_estimados + x.km_volta_estimados - x.km_ida_volta_estimados) < .01)), 'acumulado confere em cada uma das 33 linhas');
  ok(T.eventos.every((x, i) => !i || x.data_inicio > T.eventos[i - 1].data_inicio), 'ordem cronológica'); ok(v.every(x => d[x.route_key]), 'todo evento tem destino no mapa');
  ok(est.every(x => r[x.route_key]) && av.every(x => !r[x.route_key]), 'estrada só onde é rodoviário; arco só nas aéreas');
  ok(Object.values(r).every(x => Math.abs(x.dif_pct) <= 10), 'traçado das estradas a até 10% dos km de referência'); ok(!/\baras\b/i.test(JSON.stringify([v, e])), 'textos usam "Haras" com H');
  console.log('\nBlocos'); T.blocos.forEach(b => console.log(' ', b.ini.toFixed(2).padStart(5), '-', b.fim.toFixed(2).padStart(5), b.nome)); ok(Math.abs(T.total - 90) < .01, 'duração ' + T.total.toFixed(2) + ' s');
  const lentas = e.narracao.map(n => [n.texto.split(/\s+/).length / (n.fim - n.inicio), n.texto]); console.log('\nNarração (palavras/s, conforto até ~2,8)'); lentas.forEach(([p, t]) => console.log(' ', p.toFixed(1), t.slice(0, 60)));
  process.exit(mal ? 1 : 0);
})();
