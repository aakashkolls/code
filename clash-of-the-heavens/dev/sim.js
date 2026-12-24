// node sim.js <level0> <level1> <seedsPerPair> [shard/total] : CPU v CPU over all pairs
const { chromium } = require('playwright'); const fs = require('fs');
(async () => {
  const [la = 'hard', lb = 'hard', n = 1, shard = '0/1', out = '', secs = '50'] = process.argv.slice(2), [si, st] = shard.split('/').map(Number);
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 640, height: 360 } });
  p.on('pageerror', e => console.log('PAGEERR', (e.stack || e.message).split('\n').slice(0, 6).join(' | ')));
  await p.goto('file://' + __dirname + '/index.html'); await p.waitForTimeout(300);
  const res = await p.evaluate(([la, lb, n, si, st, secs, AR, NEW]) => {
    UI.tick = () => {}; UI.results = () => {}; Scene.tick = () => {}; Scene.use = i => { STAGE.plats = ARENAS[i].plats; SURFACES.length = 1; SURFACES.push(...ARENAS[i].plats); }; for (const k of Object.keys(Sound)) if (k === 'play' || k === 'music') Sound[k] = () => {};
    const rows = [], use = {}, sp = Fighter.prototype.special; Fighter.prototype.special = function (q) { const ok = sp.call(this, q); if (ok) { const k = this.god.id + this.slot; use[k] = (use[k] || 0) + 1; } return ok; }; const dm = {}, hits = {}, kills = {}, real = strike, tryH = Ent.prototype.tryHit; let cur = null; Ent.prototype.tryHit = function (...a) { const was = cur; cur = this; const v = tryH.apply(this, a); cur = was; return v; }; window.strike = function (att, t, H, x, y) { const d = t.dmg, v = real(att, t, H, x, y), k = att.god.id + (cur ? (cur.__s === undefined ? att.slot : cur.__s) : att.state === 'attack' ? 'M' : att.state === 'special' ? att.slot : 'T'); t.__by = k; if (t.dmg > d) { dm[k] = (dm[k] || 0) + t.dmg - d; hits[k] = (hits[k] || 0) + 1; } return v; }; const t0 = performance.now(), N = GODS.length, list = []; for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) if (i !== j && (!NEW || NEW.includes(GODS[i].id) || NEW.includes(GODS[j].id))) list.push([i, j]);
    /* the pairs in a scattered order, so a run cut short by the clock is still fair */
    for (let k = si; k < list.length * n && performance.now() - t0 < secs * 1000; k += st) { const [i, j] = list[(k * 211) % list.length]; {
      const row = { a: GODS[i].id, b: GODS[j].id, ar: AR === 'mix' ? rows.length % ARENAS.length : +AR, w: '', t: 0, kos: [], err: '', states: {} }; rows.push(row);
      try {
        startMatch({ gods: [row.a, row.b], cpu: [la, lb], arena: row.ar });
        const ko = knockOut; let prev = [3, 3], pd = [0, 0], stuck = 0, lastAct = 0;
        for (let q = 0; q < 60 * 60 * 6; q++) {
          pd = G.f.map(f => f.dmg); const xs = G.f.map(f => f.x), ys = G.f.map(f => f.y), st0 = G.f.map(f => f.state); step(); for (const e of G.ents) if (e.__s === undefined) e.__s = e.owner.slot;
          G.f.forEach((f, u) => { row.states[f.state] = (row.states[f.state] || 0) + 1; if (![f.x, f.y, f.vx, f.vy, f.kx, f.ky, f.dmg].every(Number.isFinite)) throw new Error('NaN ' + f.god.id + ' ' + f.state); if (f.stocks < prev[u]) { if (f.lastHit && f.__by) kills[f.__by] = (kills[f.__by] || 0) + 1; row.kos.push([f.god.id, Math.round(pd[u]), f.lastHit ? f.foe.god.id : 'self', Math.round(xs[u]), Math.round(ys[u]), st0[u], f.lastHit ? G.t - f.lastHit.t : -1]); prev[u] = f.stocks; } });
          if (G.ents.length > 60 || FX.parts.length > 3000) throw new Error('leak ents ' + G.ents.length + ' parts ' + FX.parts.length);
          if (G.phase === 'over') break;
        }
        row.t = Math.round(G.t / 60); row.w = G.phase === 'over' ? G.winner.god.id : 'none'; row.dealt = G.f.map(f => Math.round(f.stats.dealt)); row.sudden = G.sudden;
      } catch (e) { row.err = (e.stack || e.message).split('\n').slice(0, 4).join(' | '); }
    } }
    return { rows, use, dm, hits, kills, ms: performance.now() - t0 };
  }, [la, lb, +n, si, st, +secs, process.env.ARENA || 'mix', (process.env.NEW || '').split(',').filter(Boolean).length ? process.env.NEW.split(',') : null]);
  if (out) fs.writeFileSync(out, JSON.stringify(res)); await b.close();
  console.log(shard, 'matches', res.rows.length, 'ms', Math.round(res.ms), 'errors', res.rows.filter(r => r.err).length);
})();
