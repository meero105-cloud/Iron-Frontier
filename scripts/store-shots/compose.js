const { chromium } = require('playwright');
const fs = require('fs');
const C = {
  en: [['map', 'Conquer the world on a real 3D globe'], ['battle', 'Plan every attack. Push the front line.'], ['tab-nation', 'Build your economy, grow your army'], ['tab-dip', 'Peace treaties, federation and trade'], ['scenario', '7 scenarios from the Stone Age to today'], ['globe', 'Turn-based or real-time: you choose']],
  ko: [['map', '실제 지구본 위에서 세계를 정복하라'], ['battle', '작전을 세우고 전선을 밀어붙여라'], ['tab-nation', '내정으로 키우고 군대로 넓혀라'], ['tab-dip', '평화 조약 · 연방 통합 · 무역'], ['scenario', '석기 시대부터 현대까지 7개 시나리오'], ['globe', '턴제도, 실시간도 마음대로']],
};
const css = `@import url('https://fonts.googleapis.com/css2?family=Black+Han+Sans&family=Black+Ops+One&family=Noto+Sans+KR:wght@500;700&display=swap');
*{margin:0;box-sizing:border-box} body{width:1920px;height:1080px;overflow:hidden;background:radial-gradient(ellipse at 50% 0%,#3a4128 0%,#1d2116 55%,#111309 100%);}
.stripe{position:absolute;left:0;right:0;height:10px;background:repeating-linear-gradient(-45deg,#d9a63a 0 18px,#1d2116 18px 36px);opacity:.85}`;
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
  fs.mkdirSync('out', { recursive: true });
  for (const lang of ['en', 'ko']) for (const [k, [f, cap]] of C[lang].entries()) {
    const img = 'data:image/png;base64,' + fs.readFileSync(`raw-${lang}/${f}.png`).toString('base64');
    const font = lang === 'en' ? "'Black Ops One'" : "'Black Han Sans'";
    await p.setContent(`<style>${css}
      h1{position:absolute;top:34px;left:0;right:0;text-align:center;font:400 ${lang === 'en' ? 70 : 74}px ${font},sans-serif;color:#f1c75b;letter-spacing:${lang === 'en' ? 1 : 2}px;text-shadow:0 3px 0 #000a,0 0 30px #0008}
      .shot{position:absolute;left:192px;top:168px;width:1536px;height:864px;border-radius:14px;border:3px solid #c9a14a;box-shadow:0 20px 60px #000c;overflow:hidden}
      .shot img{width:100%;height:100%;display:block}</style>
      <div class="stripe" style="top:0"></div><h1>${cap}</h1><div class="shot"><img src="${img}"></div><div class="stripe" style="bottom:0"></div>`);
    await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(300);
    await p.screenshot({ path: `out/${lang}-${k + 1}-${f}.png` });
  }
  // feature graphics 1024x500
  await p.setViewportSize({ width: 1024, height: 500 });
  const icon = 'data:image/png;base64,' + fs.readFileSync('icon-512.png').toString('base64');
  for (const [lang, title, sub, tag] of [['en', 'IRON FRONTIER', 'WORLD CONQUEST STRATEGY', 'Real world map · Turns or real time'], ['ko', '철의 경계선', 'IRON FRONTIER', '실제 세계 지도 위의 세계 정복 전략']]) {
    const bg = 'data:image/png;base64,' + fs.readFileSync(`globe-${lang}.png`).toString('base64');
    const tf = lang === 'en' ? "400 66px 'Black Ops One'" : "400 92px 'Black Han Sans'";
    await p.setContent(`<style>${css} body{width:1024px;height:500px;background:#14170e}
      .bg{position:absolute;right:-150px;top:-90px;width:680px;height:680px;background:url(${bg}) center/cover no-repeat;opacity:.85}
      .fade{position:absolute;inset:0;background:linear-gradient(90deg,#14170e 38%,#14170ebb 58%,#14170e00 85%)}
      .icon{position:absolute;left:56px;top:150px;width:200px;height:200px;border-radius:40px;box-shadow:0 10px 40px #000c}
      .t{position:absolute;left:290px;top:${lang === 'en' ? 150 : 128}px;font:${tf},sans-serif;color:#f1c75b;text-shadow:0 3px 0 #000}
      .s{position:absolute;left:294px;top:${lang === 'en' ? 232 : 240}px;font:400 26px 'Black Ops One',sans-serif;letter-spacing:6px;color:#e8dcc0}
      .g{position:absolute;left:294px;top:292px;font:500 26px 'Noto Sans KR',sans-serif;color:#e8dcc0cc}</style>
      <div class="bg"></div><div class="fade"></div><img class="icon" src="${icon}"><div class="t">${title}</div><div class="s">${sub}</div><div class="g">${tag}</div>`);
    await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(300);
    await p.screenshot({ path: `out/feature-graphic-${lang}-1024x500.png` });
  }
  await b.close();
})();
