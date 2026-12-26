// node roll.js <shard> <shards> : records CPU fights through the online engine, then replays them with late inputs from both seats
const { chromium } = require('playwright');
(async () => {
  const [si, st] = process.argv.slice(2).map(Number), b = await chromium.launch(), p = await b.newPage({ viewport: { width: 640, height: 360 } }); const errs = [];
  p.on('pageerror', e => errs.push((e.stack || e.message).split('\n').slice(0, 4).join(' | '))); await p.goto('file://' + __dirname + '/../index.html'); await p.waitForTimeout(300);
  const r = await p.evaluate(([si, st]) => {
    UI.tick = () => {}; const out = { fights: 0, frames: 0, bad: [], undone: 0, replays: 0, keys: [], ms: {}, trig: 0 };
    const fx = () => { let h = 0; for (const k of EFFECTS) { h = h * 31 + FX[k].length | 0; for (const o of FX[k]) { h = Math.imul(h ^ Math.round((o.x || 0) * 1e6), 16777619) ^ Math.round((o.y || 0) * 1e6) ^ (o.life || 0) * 97; } } return h; };
    const more = () => [G.shake, G.cam.x, G.cam.y, G.cam.z, ...G.f.flatMap(f => [f.sway, f.spinR, f.sq, f.runPh, f.stats.dealt, f.stats.best, f.stats.kos, f.chain, f.comboI, f.ledgeN, f.seen.size, f.ghosts.length, f.lastHit ? f.lastHit.t * 2 + f.lastHit.by.idx : -1]), ...G.ents.flatMap(e => [e.seen.size, (e.owner ? e.owner.idx : 9 + e.kind.length), e.group ? e.group.n : -1])].join();
    let arena = 0; const begin = (gods, me, delay) => { startMatch({ gods, cpu: [null, null], arena, items: true, lives: 3, seed: 77 }); G.f.forEach((f, i) => { f.clock = i * 7; }); Online.on = Online.live = true; Online.me = me; Roll.start(me, delay); };
    const N = 60 * 40; let pair = 0;
    const t9 = performance.now(); const all = []; for (let i = 0; i < GODS.length; i++) for (let j = i; j < GODS.length; j++) all.push([i, j]); const from = Math.floor(Math.random() * all.length); for (let k = 0; k < all.length; k++) { const [i, j] = all[(from + k * 211) % all.length]; if ((pair++) % st !== si || performance.now() - t9 > 55000) continue; const gods = [GODS[i].id, GODS[j].id]; arena = (out.fights + si) % ARENAS.length;
      /* the reference fight: CPU brains press the buttons, nothing arrives late */
      begin(gods, 0, 0); const keys0 = G.f.map(f => Object.keys(f).sort().join()), shadow = [new Pad(), new Pad()], brains = [0, 1].map(k => new Brain(G.f[k], G.f[1 - k], 'hard')), script = [[], []], marks = []; const real = pads.slice();
      for (let n = 0; n < N && !(G.phase === 'over' && G.pt > 100); n++) {
        const m = [0, 1].map(k => { if (G.phase !== 'fight') return 0; const f = G.f[k]; f.pad = shadow[k]; brains[k].think(); shadow[k].tick(); f.pad = real[k]; return ACTIONS.reduce((s, a, q) => s | (shadow[k].h[a] ? 1 << q : 0), 0); });
        script[0].push(m[0]); script[1].push(m[1]); Roll.take(n, [m[1]]); Roll.advance(m[0]); if (n % 20 === 0) marks.push([n, fingerprint(), fx(), more()]);
      }
      const L = script[0].length, end = [fingerprint(), fx(), more()]; if (Roll.undone) out.bad.push(gods + ' reference rolled back');
      G.f.forEach((f, k) => { const now = Object.keys(f).sort().join(); if (now !== keys0[k]) out.keys.push(gods[k] + ': ' + Object.keys(f).filter(x => !keys0[k].split(',').includes(x))); });
      out.fights++; out.frames += L;
      /* the same fight again from both seats, with the other side's buttons late, bunched and out of step */
      for (const me of [0, 1]) for (const lag of [[1, 5], [6, 14], [15, 27]]) {
        begin(gods, me, 0); const mine = script[me], theirs = script[1 - me]; let sent = 0, next = 0; const t0 = performance.now();
        for (let n = 0; n < L; ) {
          if (n >= next || Roll.full()) { const upto = Math.min(L, Math.max(sent, n - lag[0] - Math.floor(Math.random() * (lag[1] - lag[0])) + 1)); const from = Math.max(0, sent - Math.floor(Math.random() * 6)); if (upto > from) { Roll.take(from, theirs.slice(from, upto)); sent = Math.max(sent, upto); } next = n + Math.floor(Math.random() * 4); if (Roll.full()) { Roll.take(sent, theirs.slice(sent, sent + 3)); sent += 3; } }
          if (!Roll.full()) { Roll.advance(mine[n]); n++; }
        }
        Roll.take(Roll.got + 1, theirs.slice(Roll.got + 1)); out.ms[lag] = (out.ms[lag] || 0) + (performance.now() - t0) / L; out.replays++; out.undone = Math.max(out.undone, Roll.undone);
        const e = [fingerprint(), fx(), more()]; if (e[0] !== end[0]) out.bad.push(`${gods} seat ${me} lag ${lag}: match differs`); else if (e[1] !== end[1]) out.bad.push(`${gods} seat ${me} lag ${lag}: effects differ`); else if (e[2] !== end[2]) out.bad.push(`${gods} seat ${me} lag ${lag}: details differ`);
      }
      /* and once more in a browser whose sine, exp, pow... round differently */
      const names = ['sin', 'cos', 'tan', 'exp', 'log', 'pow', 'hypot', 'atan2', 'atan'], keep = {}; for (const k of names) { keep[k] = Math[k]; Math[k] = (...a) => { const v = keep[k](...a); return v * (1 + 3e-10); }; }
      begin(gods, 0, 0); Roll.take(0, script[1]); for (let n = 0; n < L; n++) Roll.advance(script[0][n]); for (const k of names) Math[k] = keep[k]; if (fingerprint() !== end[0]) { out.trig++; out.bad.push(gods + ' depends on native trig'); }
      Online.live = Online.on = false;
    }
    for (const k in out.ms) out.ms[k] = +(out.ms[k] / out.replays * 3).toFixed(3); return out;
  }, [si, st]);
  console.log(JSON.stringify({ ...r, bad: r.bad.slice(0, 6), nbad: r.bad.length, keys: [...new Set(r.keys)] }), errs.slice(0, 3)); await b.close();
})();
