const { open } = require('./lib');
const lang = process.argv[2] || 'en';
const out = (n) => `raw-${lang}/${n}.png`;
require('fs').mkdirSync(`raw-${lang}`, { recursive: true });
(async () => {
  const { b, p } = await open(lang);
  const snap = async n => { await p.waitForTimeout(400); await p.screenshot({ path: out(n) }); console.log('shot', n); };
  await p.evaluate(() => __G.chooseScenario('powers'));
  await p.waitForTimeout(400);
  await p.evaluate(() => { __G.startAs(211); });
  await p.waitForTimeout(500);
  await p.evaluate(() => { const c = document.getElementById('closeRules'); c && c.click(); });
  await p.waitForTimeout(500);
  const turn = async (attackShot) => {
    return p.evaluate(async (attackShot) => {
      const G = __G, S = G.S; const sleep = ms => new Promise(r => setTimeout(r, ms));
      if (S.phase === 'deploy') { G.autoDeploy(); S.phase = 'ops'; G.render(); }
      let n = 0;
      const mine = () => S.owners.map((o, i) => i).filter(i => G.isPlayer(i));
      for (const s of mine()) {
        if (!G.canLaunch(s)) continue;
        const tg = [...G.NB(s)].filter(t => !G.isPlayer(t) && G.canAttack(s, t) && S.troops[t] * (attackShot ? 3 : 1.3) < S.troops[s] && (!attackShot || G.travelTurns(s, t) <= 1)).sort((a, c) => S.troops[a] - S.troops[c])[0];
        if (tg === undefined) continue;
        G.ui.sel = s; G.onClick(tg); n++;
        if (attackShot && n === 1) return { attacked: true, tg };
        await sleep(150);
      }
      return { n, phase: S.phase, turn: S.turn, own: mine().length };
    }, attackShot);
  };
  const end = async () => { await p.evaluate(() => { __G.endTurn(); }); await p.waitForTimeout(1800); };
  for (let k = 0; k < 10; k++) { console.log(JSON.stringify(await turn(false))); await end(); }
  // map hero: turn to Germany area
  await p.evaluate(() => { const G = __G; G.ui.sel = -1; G.svg.call(G.zoom.scaleTo, 1.7); G.turnTo(211); G.render(); });
  await p.evaluate(() => { if (__G.S.phase === 'deploy') { __G.autoDeploy(); __G.S.phase = 'ops'; __G.render(); } });
  await p.waitForTimeout(1500);
  await snap('map');
  console.log(JSON.stringify(await turn(true)));
  await p.waitForTimeout(900);
  await snap('battle');
  await p.waitForTimeout(3000);
  await p.evaluate(() => { __G.ui.sel = -1; __G.render(); document.getElementById('pop').hidden = true; });
  for (const t of ['nation', 'dip', 'world']) { await p.evaluate(t => __G.setTab(t), t); await p.waitForTimeout(500); await snap('tab-' + t); }
  await p.evaluate(() => __G.setTab('region'));
  // zoom out world view
  await p.evaluate(() => { const G = __G; G.svg.call(G.zoom.scaleTo, 1.15); G.turnTo(211); });
  await p.waitForTimeout(1200);
  await snap('globe');
  await p.evaluate(() => { document.getElementById('newBtn').click(); });
  await p.waitForTimeout(800);
  await p.evaluate(() => { const y=[...document.querySelectorAll('button')].find(b=>/^(Yes|New game|확인|새 게임|예|시작)/.test(b.textContent.trim()) && b.closest('#overlayBox')); y && y.click(); });
  await p.waitForTimeout(800);
  await snap('scenario');
  await b.close();
})();
