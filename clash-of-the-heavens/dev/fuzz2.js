const { chromium } = require('playwright');
(async () => {
  const si = +process.argv[2], secs = +process.argv[3] || 25, b = await chromium.launch(), p = await b.newPage({ viewport: { width: 640, height: 360 } });
  p.on('pageerror', e => console.log('PAGEERR', (e.stack || e.message).split('\n').slice(0, 5).join(' | '))); await p.goto('file://' + __dirname + '/index.html'); await p.waitForTimeout(300);
  const r = await p.evaluate(([si, secs]) => {
    UI.tick = () => {}; UI.results = () => {}; Sound.play = () => {}; Sound.music = () => {}; const issues = {}, note = (k, m) => { issues[k] = issues[k] || { n: 0, m }; issues[k].n++; }, seen = {}; let steps = 0, games = 0; const end = performance.now() + secs * 1000, limit = { special: 420, attack: 130, hit: 400, roll: 60, spot: 60, dodge: 60, land: 40, climb: 40, ledge: 330, dizzy: 260, halo: 330, dead: 120, shield: 700, squat: 6, grab: 40, hold: 170, held: 240, toss: 40, turn: 40, bound: 250 };
    let gi = si * 7; while (performance.now() < end) {
      const a = GODS[gi % GODS.length].id, c = GODS[(gi * 3 + 1 + Math.floor(gi / GODS.length)) % GODS.length].id; gi++; startMatch({ gods: [a, c], cpu: [null, null], arena: games % ARENAS.length, items: true, lives: 1 + games % 5 }); games++; const mash = pick([0.05, 0.12, 0.3]), run = [0, 0], last = ['', ''];
      for (let i = 0; i < 9000 && performance.now() < end; i++) {
        for (const q of pads) for (const k of ACTIONS) { if (Math.random() < mash * 0.35) q.press(k); else if (q.h[k] && Math.random() < 0.12) q.release(k); }
        if (Math.random() < 0.0004) pads[0].reset(); if (Math.random() < 0.0015) pick(G.f).ult = 100;
        try { step(); if (i % 900 === 0) render(Math.random()); } catch (e) { note('EXC ' + e.message, (e.stack || '').split('\n').slice(1, 4).join(' | ') + ' ' + a + ' v ' + c); break; } steps++;
        for (const f of G.f) {
          seen[f.state] = (seen[f.state] || 0) + 1; if (G.freeze === 0) { run[f.idx] = f.state === last[f.idx] ? run[f.idx] + 1 : 0; last[f.idx] = f.state; }
          if (![f.x, f.y, f.vx, f.vy, f.kx, f.ky, f.dmg, f.shield, f.pose.t, f.pose.r, f.spinR].every(Number.isFinite)) { note('NaN ' + f.god.id + ' ' + f.state, a + c); G.phase = 'over'; }
          if (f.state === 'attack' && f.f < (f.__p || 0)) run[f.idx] = 0; f.__p = f.f; if (limit[f.state] && run[f.idx] > limit[f.state] && G.phase === 'fight' && G.freeze === 0 && G.cut === 0) { note('stuck ' + f.state + ' ' + f.god.id, `f=${f.f} y=${f.y | 0}`); run[f.idx] = 0; }
          if (f.state !== 'dead' && (Math.abs(f.x) > 1080 || f.y > 900 || f.y < -900)) note('out of world ' + f.state, `${f.god.id} ${f.x | 0},${f.y | 0}`);
          if (f.state === 'ground' && f.noGrav) note('noGrav on ground', f.god.id); if (f.state === 'air' && (f.noGrav || f.gravK !== 1)) note('gravity left off ' + f.god.id, ''); if (f.state === 'held' && f.foe.state !== 'hold' && f.foe.state !== 'toss' && run[f.idx] > 3) note('held by nobody', f.foe.state); if (f.armor && f.state !== 'special') note('armor left on', f.god.id);
          if (f.ground && !SURFACES.includes(f.ground)) note('bad ground', ''); if (f.state === 'air' && f.y > 6 && f.y - f.h < STAGE.bottom - 6 && Math.abs(f.x) < STAGE.x2 - 12) note('inside the stage', `${f.god.id} ${f.x | 0},${f.y | 0} vy${f.vy.toFixed(1)}`);
          if (f.shield < -80 || f.shield > 100) note('shield range', f.shield);
        }
        if (G.ents.length > 60) note('many entities', G.ents.length); if (G.phase === 'over' && G.pt > 160) { if (G.winner.state !== 'ground') note('winner not standing', G.winner.state); break; }
      }
    }
    return { games, steps, issues, seen, heap: performance.memory ? Math.round(performance.memory.usedJSHeapSize / 1e6) : 0 };
  }, [si, secs]);
  console.log(si, r.games, 'games', r.steps, 'steps heap', r.heap, 'MB', JSON.stringify(r.issues), si === 0 ? JSON.stringify(r.seen) : ''); await b.close();
})();
