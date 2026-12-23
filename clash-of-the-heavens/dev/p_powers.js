/* every god, every power: runs it against a dummy, reports damage and draws one contact sheet */
const { chromium } = require('playwright'), fs = require('fs');
(async () => {
  const [from, to, out] = [+process.argv[2] || 0, +process.argv[3] || 16, process.argv[4] || 'powers.jpg'];
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1280, height: 720 } }); const errs = [];
  p.on('pageerror', e => errs.push((e.stack || e.message).split('\n').slice(0, 3).join(' | '))); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
  await p.goto('file://' + __dirname + '/index.html'); await p.waitForTimeout(700);
  const r = await p.evaluate(([from, to]) => {
    const miss = new Set(), rows = [], CW = 380, CH = 214, sheet = document.createElement('canvas'); sheet.width = CW * 5; sheet.height = CH * (to - from); const s = sheet.getContext('2d'); s.font = '700 17px sans-serif';
    Sound.play = n => { if (!Sound.bank[n]) miss.add(n); };
    for (let gi = from; gi < to; gi++) for (let slot = 0; slot < 5; slot++) {
      const g = GODS[gi]; UI.mode = 'local'; UI.cursor = [gi, (gi + 5) % 16]; UI.show('game'); startMatch({ gods: UI.cursor.map(i => GODS[i].id), cpu: [null, null] }); G.phase = 'fight'; G.pt = 99; paused = true;
      const [a, t] = G.f, S = KIT[g.id][slot], ai = S.ai || {}, line = { id: g.id, slot, name: S.name }; try {
        const d = slot === 2 ? 40 : ai.max ? Math.min(330, (ai.min || 0) + ((ai.max || 200) - (ai.min || 0)) * 0.42) : 150; a.x = a.px = -120; t.x = t.px = -120 + d; a.dmg = 60; t.dmg = 40; if (slot === 2) { t.y = t.py = -70; t.ground = null; t.enter('air'); }
        a.ult = slot === 4 ? 100 : 0; a.dir = 1; if (slot === 2) { a.pad.h.up = 1; a.pad.h.right = 1; a.pad.lastX = 1; } if (slot === 1) { a.pad.h.right = 1; a.pad.lastX = 1; }
        const d0 = t.dmg, s0 = t.stocks; a.special(slot); line.state = a.state; let first = -1, shot = -1, peak = 0, max = 0, len = -1; const when = slot === 4 ? 105 : slot === 2 ? 14 : 24;
        for (let f = 0; f < 330; f++) { if (f === 30) a.pad.reset(); step(); if (len < 0 && a.state !== 'special') len = f; const got = t.dmg - d0; if (t.stocks === s0) max = Math.max(max, got); if (first < 0 && got > 0) first = f; if (shot < 0 && ((first >= 0 && f >= first + 3 && f >= when) || f > (slot === 4 ? 150 : 60))) { shot = f; const fx = (a.x + t.x) / 2; G.cam.x = clamp(fx, -420, 420); G.cam.y = slot === 4 ? -170 : -110; G.cam.z = slot === 4 ? 0.62 : 0.9; const k = G.cut; G.cut = 0; render(1); G.cut = k; const cw = canvas.width, ch = canvas.height; s.drawImage(canvas, 0, ch * 0.06, cw, ch * 0.88 * 0.92, slot * CW, (gi - from) * CH, CW - 3, CH - 3); s.fillStyle = '#000'; s.fillRect(slot * CW, (gi - from) * CH, CW - 3, 20); s.fillStyle = '#fff'; s.fillText(`${g.name}: ${S.name}`, slot * CW + 5, (gi - from) * CH + 15); } }
        Object.assign(line, { dmg: Math.round(max * 10) / 10, first, len, heal: Math.round(60 - a.dmg), ko: s0 - t.stocks, me: a.stocks < STOCKS ? 'DIED' : '', nan: [a.x, a.y, t.x, t.y, a.dmg, t.dmg].some(v => !Number.isFinite(v)) }); G.ents.length = 0;
      } catch (e) { line.err = (e.stack || e.message).split('\n').slice(0, 3).join(' | '); } rows.push(line);
    }
    return { rows, miss: [...miss], pic: sheet.toDataURL('image/jpeg', 0.82) };
  }, [from, to]);
  fs.writeFileSync(out, Buffer.from(r.pic.split(',')[1], 'base64')); const by = {}; for (const l of r.rows) (by[l.id] = by[l.id] || []).push(l.err ? `ERR ${l.err}` : `${l.name} ${l.dmg}@${l.first}/${l.len}${l.heal ? ' self' + l.heal : ''}${l.ko ? ' KO' : ''}${l.me}${l.nan ? ' NAN' : ''}${l.state !== 'special' ? ' state ' + l.state : ''}`);
  for (const k in by) console.log(k + ': ' + by[k].join('; ')); console.log('missing sounds:', r.miss.join(' ') || 'none', '| page errors:', [...new Set(errs)].slice(0, 6)); await b.close();
})();
