const { chromium } = require('playwright');
module.exports = async (name, fn, opt = {}) => {
  const b = await chromium.launch(), ctx = await b.newContext(Object.assign({ viewport: { width: 960, height: 540 } }, opt)), p = await ctx.newPage(); p.setDefaultTimeout(5000); let bad = 0, n = 0; const errs = [];
  p.on('pageerror', e => errs.push((e.stack || e.message).split('\n').slice(0, 4).join(' | '))); p.on('console', m => { if (m.type() === 'error') errs.push('console: ' + m.text()); });
  await p.goto(process.env.URL || 'file://' + __dirname + '/index.html'); await p.waitForTimeout(500); await p.evaluate(() => { UI.pickArena = () => 0; });
  const t = {
    p, ok: (c, m) => { n++; if (!c) { bad++; console.log(`  FAIL [${name}] ${m}`); } }, ev: (f, a) => p.evaluate(f, a),
    until: async (expr, ms = 6000) => { try { await p.waitForFunction(expr, null, { timeout: ms, polling: 15 }); return true; } catch (e) { return false; } },
    tap: async (k, hold = 45) => { await p.keyboard.down(k); await p.waitForTimeout(hold); await p.keyboard.up(k); await p.waitForTimeout(25); },
    /* start a match directly and skip the countdown */
    fight: async (a, b2, cpu = [null, null], mode = 'local') => { await p.evaluate(([a, b2, cpu, mode]) => { UI.mode = mode; UI.cursor = [a, b2].map(id => GODS.findIndex(g => g.id === id)); UI.locked = [true, true]; UI.begin(); G.pt = 90; }, [a, b2, cpu, mode]); await t.until("G.phase==='fight'"); },
    put: (i, o) => p.evaluate(([i, o]) => { const f = G.f[i]; Object.assign(f, o); f.px = f.x; f.py = f.y; if (o.air) { f.ground = null; f.enter('air'); f.jumps = 1; f.dodged = f.lifted = false; } else if (o.state === undefined) { f.ground = STAGE.floor; f.y = f.py = 0; f.vx = f.vy = f.kx = f.ky = 0; f.enter('ground'); } for (const a of ACTIONS) f.pad.b[a] = 0; }, [i, o])
  };
  try { await fn(t); } catch (e) { bad++; console.log(`  FAIL [${name}] threw after check ${n}`, e.message.split('\n').slice(0, 14).join(' / '), await p.evaluate(() => JSON.stringify({ screen: UI.screen, paused, phase: G.phase, st: G.f.map(f => f.state + f.stocks) }))); }
  if (errs.length) { bad += errs.length; console.log(`  FAIL [${name}] page errors:`, [...new Set(errs)].slice(0, 5)); }
  console.log(`${bad ? 'NOT OK' : 'ok    '} ${name}: ${n} checks, ${bad} failed`); await b.close(); process.exitCode = bad ? 1 : 0;
};
