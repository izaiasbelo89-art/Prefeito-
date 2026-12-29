// Servidor estático mínimo. Uso direto: node ferramentas/servidor.js 8080
const http = require('http'), fs = require('fs'), path = require('path'); const raiz = path.resolve(__dirname, '..');
const tipos = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.jpg': 'image/jpeg', '.png': 'image/png', '.woff2': 'font/woff2', '.mp4': 'video/mp4' };
exports.servir = porta => new Promise(ok => { const s = http.createServer((q, r) => {
  const f = path.join(raiz, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html')); if (!f.startsWith(raiz) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); }
  const n = fs.statSync(f).size, h = { 'content-type': tipos[path.extname(f).toLowerCase()] || 'application/octet-stream', 'accept-ranges': 'bytes' }, m = /bytes=(\d+)-(\d*)/.exec(q.headers.range || '');
  if (m) { const a = +m[1], b = m[2] ? +m[2] : n - 1; r.writeHead(206, { ...h, 'content-range': `bytes ${a}-${b}/${n}`, 'content-length': b - a + 1 }); fs.createReadStream(f, { start: a, end: b }).pipe(r); }
  else { r.writeHead(200, { ...h, 'content-length': n }); fs.createReadStream(f).pipe(r); } }).listen(porta, () => ok(s)); });
if (require.main === module) exports.servir(+process.argv[2] || 8080).then(s => console.log('http://localhost:' + s.address().port));
