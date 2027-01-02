// Tarja da versão de aprovação: node scripts/tarja.cjs saida.png
const {chromium} = require('playwright'), fs = require('fs'), path = require('path'), d = path.join(__dirname, '../node_modules/@fontsource/alfa-slab-one/files/');
const f = fs.readFileSync(d + 'alfa-slab-one-latin-400-normal.woff2').toString('base64');
(async () => { const b = await chromium.launch(), p = await b.newPage({viewport: {width: 1080, height: 1920}});
  await p.setContent(`<style>@font-face{font-family:A;src:url(data:font/woff2;base64,${f})}*{margin:0}body{background:transparent}.t{position:absolute;left:0;width:1080px;top:1596px;height:120px;background:#FFC928;display:flex;align-items:center;justify-content:center;font:62px A;color:#1c0d05;box-shadow:0 10px 30px rgba(0,0,0,.5)}.t:before,.t:after{content:'';position:absolute;left:0;right:0;height:12px;background:repeating-linear-gradient(120deg,#1c0d05 0 22px,#FFC928 22px 44px)}.t:before{top:0}.t:after{bottom:0}</style><div class=t>AGUARDANDO APROVAÇÃO</div>`);
  await p.evaluate(() => document.fonts.load('50px A', 'AÇÃO')); await p.waitForTimeout(150); await p.screenshot({path: process.argv[2], omitBackground: true}); await b.close(); })();
