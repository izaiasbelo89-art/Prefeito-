// Cartaz do festejo (proporção A3): node scripts/cartaz.cjs <saida.png> [escala]
const {chromium} = require('playwright'), fs = require('fs'), path = require('path'), R = path.join(__dirname, '..');
const b64 = (p) => `data:image/${p.endsWith('jpg') ? 'jpeg' : 'png'};base64,${fs.readFileSync(path.join(R, 'public', p)).toString('base64')}`;
const ff = (pk, n, w) => { const d = `${R}/node_modules/@fontsource/${pk}/files/`; return `@font-face{font-family:"${n}";font-weight:${w};src:url(data:font/woff2;base64,${fs.readFileSync(`${d}${pk}-latin-${w}-normal.woff2`).toString('base64')})}`; };
const PAT = [['joner-chagas', 92], ['darbi-de-jesus', 68], ['marcos-jorge', 38], ['stelio-dener', 70], ['eder-lourinho', 50], ['rondinelli', 90], ['haras-hgt', 90]];
const html = `<style>${ff('alfa-slab-one', 'S', 400)}${ff('saira-extra-condensed', 'C', 800)}${ff('saira-extra-condensed', 'C', 700)}${ff('barlow-semi-condensed', 'B', 700)}
*{margin:0;box-sizing:border-box}body{width:1080px;height:1528px;position:relative;overflow:hidden;background:#1a0c05;color:#FFF3D6}.a{position:absolute}
.ouro{background:linear-gradient(180deg,#FFF0A8 8%,#FFCB36 42%,#EE9A10 56%,#FFD861 70%,#C9690A 96%);-webkit-background-clip:text;color:transparent}
.pd{font-family:C;font-weight:800;line-height:.98;color:#FFF6E2;text-shadow:0 -2px 1px rgba(0,0,0,.85),0 2px 1px rgba(255,255,255,.22),0 0 14px rgba(0,0,0,.55);white-space:nowrap}
.g{color:#FFC93C}.r{font-family:B;font-weight:700;font-size:22px;color:#FFC93C}.tk{font-family:S;display:flex;align-items:center;justify-content:center;border-radius:6px;background:linear-gradient(180deg,#E03A1B,#9D1509);color:#FFF1CF;box-shadow:0 10px 22px rgba(0,0,0,.5);outline:2px dashed rgba(255,225,170,.7);outline-offset:-9px}</style>
<img class="a" src="${b64('programacao-fundo.jpg')}" style="height:1200px;left:-1165px;top:-40px;filter:saturate(1.25) contrast(1.06)">
<div class="a" style="inset:0;background:radial-gradient(700px 520px at 32% 40%,rgba(255,190,90,.34),transparent 70%),linear-gradient(180deg,rgba(38,16,5,.62) 0,rgba(60,26,8,.12) 24%,rgba(40,17,6,.25) 48%,#1a0c05 66%)"></div>
<div class="a" style="left:46px;top:46px;width:520px"><div style="font-family:S;font-size:128px;line-height:120px;letter-spacing:-2px;filter:drop-shadow(0 4px 0 #6b2c05) drop-shadow(0 8px 14px rgba(0,0,0,.6))" class="ouro">08 E 09</div>
<div style="font-family:S;font-size:63px;line-height:70px;color:#FFF6E2;text-shadow:0 4px 0 #5a2506,0 8px 16px rgba(0,0,0,.6);white-space:nowrap">DE JANEIRO</div><div class="tk" style="width:452px;height:56px;font-size:31px;margin-top:14px;transform:rotate(-1.5deg)">AMAJARI, RORAIMA</div></div>
<img class="a" src="${b64('logo-festejo.png')}" style="width:456px;left:592px;top:26px;filter:drop-shadow(0 12px 22px rgba(0,0,0,.65))">
<img class="a" src="${b64('cartaz/pedra.png')}" style="left:484px;top:336px;width:580px;height:826px;filter:brightness(.92) contrast(1.15) drop-shadow(-6px 22px 30px rgba(0,0,0,.75))">
<div class="a" style="left:686px;top:380px;width:340px">
<div class="pd" style="font-size:66px">PROGRAMAÇÃO</div><div style="height:4px;background:#FFC93C;margin:12px 0 16px;box-shadow:0 2px 3px #000"></div>
<div class="pd g" style="font-size:50px">SEXTA, 08</div><div class="pd" style="font-size:33px;margin-top:8px">15H: 1ª ETAPA DAS CORRIDAS</div><div class="pd" style="font-size:64px;margin-top:8px">FORRÓ MEDONHO</div>
<div style="height:3px;background:rgba(255,201,60,.75);margin:20px 0 16px;box-shadow:0 2px 3px #000"></div>
<div class="pd g" style="font-size:50px">SÁBADO, 09</div><div class="pd" style="font-size:33px;margin-top:8px">15H: GRANDE FINAL DAS CORRIDAS</div>
<div class="pd" style="font-size:64px;margin-top:8px">SACOLEJO</div><div class="pd" style="font-size:64px;margin-top:5px">BALANÇADO</div><div class="pd" style="font-size:64px;margin-top:5px">BIXO DE PÉ</div>
<div class="pd g" style="font-size:42px;margin-top:16px">BINGO À MEIA-NOITE</div><div class="pd g" style="font-size:78px;margin-top:2px">R$ 1.000</div></div>
<img class="a" src="${b64('cartaz/serginho.png')}" style="height:905px;left:-62px;top:345px;filter:brightness(1.13) contrast(1.06) saturate(1.1) drop-shadow(0 0 2px rgba(255,190,100,.55)) drop-shadow(16px 14px 26px rgba(0,0,0,.6));-webkit-mask-image:linear-gradient(180deg,#000 80%,transparent 97%)">
<div class="a" style="left:0;right:0;bottom:0;height:480px;background:linear-gradient(180deg,transparent,rgba(22,10,4,.88) 32%,#160a04 46%)"></div>
<img class="a" src="${b64('serginho-roraima.png')}" style="width:292px;left:122px;top:880px;filter:drop-shadow(0 8px 16px rgba(0,0,0,.9)) drop-shadow(0 0 20px rgba(0,0,0,.6))">
<div class="tk a" style="left:155px;top:1196px;width:230px;height:50px;font-size:29px;transform:rotate(-2deg)">NARRADOR</div>
<div class="a" style="left:560px;top:1180px;width:480px;height:66px;border-radius:6px;background:linear-gradient(180deg,#FFD65A,#EFA21C);display:flex;justify-content:space-between;align-items:center;padding:0 22px;font-family:C;font-weight:800;font-size:42px;color:#2A1005;box-shadow:0 8px 20px rgba(0,0,0,.5)"><span>TAXA DE ROLHA</span><span>R$ 50 POR ROLHA</span></div>
<div class="a" style="left:46px;right:40px;top:1274px;display:flex;justify-content:space-between">
<div><div class="r">Realização</div><div style="display:flex;align-items:center;gap:16px;margin-top:4px"><div class="pd" style="font-size:42px">COMUNIDADE<br>JURACY</div><div style="background:#fff;border-radius:8px;padding:4px 8px;height:88px"><img src="${b64('logo-prefeitura.png')}" style="height:80px"></div></div></div>
<div><div class="r">Organização</div><div style="display:flex;align-items:center;gap:16px;margin-top:4px"><div class="pd" style="font-size:42px">TUXAUA<br>MIRIAN</div><img src="${b64('logo-celeiro.png')}" style="height:92px"></div></div></div>
<div class="a" style="left:46px;right:40px;top:1408px;display:flex;justify-content:space-between;align-items:center;height:96px;border-top:2px solid rgba(255,201,60,.5);padding-top:8px">${PAT.map(([n, h]) => `<img src="${b64(`patrocinadores/${n}.png`)}" style="height:${h * 0.9}px">`).join('')}</div>`;
(async () => { const b = await chromium.launch(), p = await b.newPage({viewport: {width: 1080, height: 1528}, deviceScaleFactor: Number(process.argv[3] || 1)}); await p.setContent(html); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(300);
  await p.screenshot({path: process.argv[2], ...(process.argv[2].endsWith('jpg') ? {type: 'jpeg', quality: 93} : {})}); await b.close(); })();
