const { chromium } = require('playwright');
const fs = require('fs');
async function open(lang, w = 1280, h = 720, dpr = 1.5) {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: dpr, locale: lang === 'en' ? 'en-US' : 'ko-KR' });
  p.on('pageerror', e => console.log('ERR', e.message));
  await p.route(/cdnjs\.cloudflare\.com.*d3\.min\.js/, r => r.fulfill({ body: fs.readFileSync(__dirname + '/node_modules/d3/dist/d3.min.js'), contentType: 'application/javascript' }));
  await p.route(/jsdelivr.*topojson-client/, r => r.fulfill({ body: fs.readFileSync(__dirname + '/node_modules/topojson-client/dist/topojson-client.min.js'), contentType: 'application/javascript' }));
  await p.addInitScript(l => { if (!sessionStorage.getItem('x')) { localStorage.clear(); localStorage.setItem('iron-frontier-lang', l); sessionStorage.setItem('x', 1); } }, lang);
  await p.goto('http://localhost:8765/iron-frontier.html');
  await p.waitForTimeout(2500);
  return { b, p };
}
module.exports = { open };
