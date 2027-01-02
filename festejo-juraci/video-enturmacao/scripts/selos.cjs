// Selos redondos dos patrocinadores sem logo: node scripts/selos.cjs
const {chromium} = require('playwright'), fs = require('fs'), path = require('path'), R = path.join(__dirname, '..');
const d = R + '/node_modules/@fontsource/alfa-slab-one/files/', f = fs.readFileSync(d + fs.readdirSync(d).find((x) => /-latin-400-normal\.woff2$/.test(x) && !/ext/.test(x))).toString('base64');
const selo = (linhas, w) => `<svg xmlns="http://www.w3.org/2000/svg" width="900" height="900" viewBox="0 0 900 900"><defs>
<linearGradient id="o" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFF3B8"/><stop offset=".4" stop-color="#FFD23F"/><stop offset=".55" stop-color="#F2A516"/><stop offset=".65" stop-color="#FFE07A"/><stop offset="1" stop-color="#C96F0A"/></linearGradient>
<radialGradient id="v" cy=".4"><stop offset="0" stop-color="#D93A1C"/><stop offset="1" stop-color="#7A0F07"/></radialGradient></defs>
<circle cx="450" cy="450" r="440" fill="#4A1905"/><circle cx="450" cy="450" r="428" fill="url(#o)"/><circle cx="450" cy="450" r="386" fill="#4A1905"/><circle cx="450" cy="450" r="376" fill="url(#v)"/>
<circle cx="450" cy="450" r="346" fill="none" stroke="#FFD98A" stroke-width="5" stroke-dasharray="3 17" stroke-linecap="round"/>
${linhas.length === 1 ? '<clipPath id="k"><circle cx="450" cy="450" r="376"/></clipPath><g clip-path="url(#k)"><rect y="352" width="900" height="196" fill="url(#o)"/><rect y="364" width="900" height="172" fill="#3A1406"/></g>' : ''}
${(linhas.length === 1 ? [255, 645] : [215, 685]).map((y) => [-62, 0, 62].map((x) => `<path transform="translate(${450 + x * (linhas.length === 1 ? 1.7 : 1)} ${y}) scale(${(x ? 0.8 : 1.15) * (linhas.length === 1 ? 1.9 : 1)})" fill="#FFD23F" d="M0-22 6.5-7 22-6 10 4 14 19 0 10.500-14 19-10 4-22-6-6.500-7Z"/>`).join('')).join('')}
${linhas.map(([t, y, z, c]) => `<text x="450" y="${y}" font-family="A" font-size="${z}" text-anchor="middle" fill="${c || 'url(#o)'}" stroke="#4A1905" stroke-width="${z * 0.13}" stroke-linejoin="round" paint-order="stroke">${t}</text>`).join('')}</svg>`;
(async () => { const b = await chromium.launch(), p = await b.newPage({viewport: {width: 900, height: 900}});
  for (const [n, l] of [['rondinelli', [['RONDINELLI', 488, 104]]], ['haras-hgt', [['HARAS', 368, 104, '#FFF6DF'], ['HGT', 530, 196], ['ALTO ALEGRE', 618, 66, '#FFF6DF']]]]) {
    await p.setContent(`<style>@font-face{font-family:A;src:url(data:font/woff2;base64,${f})}*{margin:0}body{background:transparent}</style>${selo(l)}`); await p.evaluate(() => document.fonts.load('50px A')); await p.waitForTimeout(150);
    console.log(n, await p.evaluate(() => [...document.querySelectorAll('text')].map((t) => Math.round(t.getBBox().width)))); await p.screenshot({path: `${R}/public/patrocinadores/${n}.png`, omitBackground: true}); }
  await b.close(); })();
