/* ============================================================================
   14. MATCH FLOW
   ========================================================================== */
const VIEW = { w: 1280, h: 720, k: 1, quality: 1, lite: false };
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d', { alpha: false });
let paused = false;

/* Each god sheds its own aura, even while standing still. */
const AURA = {
  volt: (n, x, y, f, far, a, b, c) => { if (n % 14 === 0) far({ kind: 'volt', x: x + rnd(-16, 16), y: y + rnd(-34, 30), x2: rnd(-34, 34), y2: rnd(-34, 20), life: 7, size: 1.5, cols: [a, c], drag: 1 }); },
  rune: (n, x, y, f, far, a, b, c) => { if (n % 13 === 0) far({ kind: 'glow', x: x + rnd(-34, 34), y: f.y - rnd(0, 90), vy: -0.7, life: 40, size: rnd(3, 6), col: b, a: 0.9 }); },
  smoke: (n, x, y, f, far, a, b, c) => { if (n % 9 === 0) far({ kind: 'puff', x: x + rnd(-24, 24), y: f.y - rnd(0, 20), vy: -0.8, vx: rnd(-0.4, 0.4), life: 34, size: rnd(5, 11), col: c, a: 0.4 }); if (n % 12 === 0) far({ kind: 'glow', x: x + rnd(-28, 28), y: f.y - rnd(0, 70), vy: -1.2, life: 28, size: rnd(4, 7), col: b, grow: -0.1 }); },
  star: (n, x, y, f, far, a, b, c) => { if (n % 10 === 0) far({ kind: 'glow', x: x + rnd(-38, 38), y: f.y - rnd(0, 100), vy: 0.3, life: 38, size: rnd(2.4, 5.4), col: n % 20 ? a : b }); },
  feather: (n, x, y, f, far, a, b, c) => { if (n % 13 === 0) far({ kind: 'leaf', x: x + rnd(-34, 34), y: f.y - rnd(30, 100), vy: 0.7, vx: rnd(-0.8, 0.8), life: 44, size: rnd(3, 5.4), rot: rnd(TAU), vr: 0.07, col: pick([a, b]) }); },
  petal: (n, x, y, f, far, a, b, c) => { if (n % 11 === 0) far({ kind: 'leaf', x: x + rnd(-38, 38), y: f.y - rnd(40, 115), vy: 0.6, vx: rnd(-0.7, 0.7), life: 50, size: rnd(3, 5.4), rot: rnd(TAU), vr: 0.06, col: pick([b, c]) }); },
  ember: (n, x, y, f, far, a, b, c) => { if (n % 6 === 0) far({ kind: 'glow', x: x + rnd(-28, 28), y: f.y - rnd(0, 90), vy: -1.5, vx: rnd(-0.5, 0.5), life: 28, size: rnd(5, 10), col: pick([b, c]), grow: -0.14 }); },
  gale: (n, x, y, f, far, a, b, c) => { if (n % 9 === 0) far({ kind: 'drop', x: x - f.dir * 30, y: y + rnd(-44, 44), vx: f.dir * rnd(2, 4), vy: rnd(-0.6, 0.2), g: 0.02, life: 26, size: rnd(1.6, 3.6), col: pick([a, b]) }); },
  sand: (n, x, y, f, far, a, b, c) => { if (n % 8 === 0) far({ kind: 'puff', x: x + rnd(-32, 32), y: f.y - rnd(0, 26), vx: rnd(-0.9, 0.9), vy: -0.4, life: 30, size: rnd(3, 7), col: pick([a, b]), a: 0.42 }); },
  snow: (n, x, y, f, far, a, b, c) => { if (n % 8 === 0) far({ kind: 'glow', x: x + rnd(-40, 40), y: f.y - rnd(40, 120), vy: 0.8, vx: rnd(-0.5, 0.5), life: 46, size: rnd(2.4, 5), col: pick([a, b]) }); },
  shade: (n, x, y, f, far, a, b, c) => { if (n % 6 === 0) far({ kind: 'puff', x: x + rnd(-28, 28), y: f.y - rnd(0, 40), vy: -1, vx: rnd(-0.4, 0.4), life: 36, size: rnd(6, 12), col: '#1c1226', a: 0.5 }); if (n % 11 === 0) far({ kind: 'glow', x: x + rnd(-30, 30), y: f.y - rnd(0, 80), vy: -1.1, life: 30, size: rnd(4, 8), col: b, grow: -0.12 }); }
};
function shedAura(f) {
  const n = f.clock, id = f.god.id, x = f.x, y = f.cy, [a, b, c] = f.god.fx, far = (o) => FX.add(Object.assign({ back: true }, o));
  if (id === 'zeus' && n % 15 === 0) far({ kind: 'volt', x: x + rnd(-14, 14), y: y + rnd(-34, 30), x2: rnd(-34, 34), y2: rnd(-34, 20), life: 7, size: 1.5, cols: [a, c], drag: 1 });
  else if (id === 'poseidon' && n % 8 === 0) far({ kind: 'drop', x: x + rnd(-32, 32), y: f.y - rnd(0, 20), vx: rnd(-0.4, 0.4), vy: rnd(-2.2, -1), g: -0.02, life: 40, size: rnd(1.6, 4), col: pick([a, b, c]) });
  else if (id === 'hades') { if (n % 7 === 0) far({ kind: 'puff', x: x + rnd(-26, 26), y: f.y - rnd(0, 30), vy: -1.1, vx: rnd(-0.4, 0.4), life: 34, size: rnd(6, 12), col: '#2a1a26', a: 0.55 }); if (n % 9 === 0) far({ kind: 'glow', x: x + rnd(-30, 30), y: f.y - rnd(0, 50), vy: -1.4, life: 34, size: rnd(4, 8), col: b, grow: -0.08 }); }
  else if (id === 'ares' && n % 8 === 0) far({ kind: 'glow', x: x + rnd(-26, 26), y: f.y - rnd(0, 70), vy: -1.7, vx: rnd(-0.6, 0.6), life: 24, size: rnd(5, 10), col: b, grow: -0.12 });
  else if (id === 'athena' && n % 11 === 0) far({ kind: 'glow', x: x + rnd(-36, 36), y: f.y - rnd(0, 90), vy: -0.6, life: 44, size: rnd(3.4, 7), col: b, a: 0.9 });
  else if (id === 'shiva' && n % 4 === 0) far({ kind: 'glow', x: x + rnd(-24, 24), y: f.y - rnd(0, 80), vy: -2.2, vx: rnd(-0.5, 0.5), life: 20, size: rnd(6, 13), col: n % 8 ? b : c, grow: -0.3 });
  else if (id === 'vishnu' && n % 12 === 0) far({ kind: 'leaf', x: x + rnd(-36, 36), y: f.y - rnd(40, 110), vy: 0.5, vx: rnd(-0.6, 0.6), life: 50, size: rnd(3, 5.4), rot: rnd(TAU), vr: 0.06, col: pick([b, '#ff9ac0', '#fff0c0']) });
  else if (id === 'kali' && n % 4 === 0) far({ kind: 'glow', x: x - f.dir * rnd(0, 34), y: y + rnd(-34, 40), vy: -1.2, vx: -f.dir * 0.7, life: 26, size: rnd(7, 14), col: pick([b, c]), grow: -0.2 });
  else if (id === 'hanuman' && n % 9 === 0) far({ kind: 'leaf', x: x - f.dir * 30, y: y + rnd(-40, 40), vx: f.dir * rnd(1.4, 2.6), vy: rnd(-1.2, 0.4), life: 34, size: rnd(3, 5), rot: rnd(TAU), vr: 0.14, col: pick([a, b]) });
  else if (id === 'apollo' && n % 6 === 0) far({ kind: 'glow', x: x + rnd(-30, 30), y: f.y - rnd(20, 100), vy: -1, life: 34, size: rnd(4, 9), col: pick([b, c]), grow: -0.1 });
  else if (id === 'medusa' && n % 8 === 0) far({ kind: 'drop', x: x + rnd(-30, 30), y: f.y - rnd(0, 60), vy: rnd(-1.4, -0.5), g: -0.01, life: 34, size: rnd(1.8, 4), col: pick([b, c]) });
  else if (id === 'kronos' && n % 6 === 0) { const q = n * 0.09; far({ kind: 'glow', x: x + Math.cos(q) * 34, y: y - 20 + Math.sin(q) * 40, vy: 0.7, life: 36, size: rnd(3, 6.4), col: b }); }
  else if (id === 'ganesha' && n % 12 === 0) far({ kind: 'leaf', x: x + rnd(-40, 40), y: f.y - rnd(50, 120), vy: 0.6, vx: rnd(-0.6, 0.6), life: 50, size: rnd(3, 5.6), rot: rnd(TAU), vr: 0.06, col: pick(['#ff9ac0', '#ffd45c', '#ffa64a']) });
  else if (id === 'ravana' && n % 5 === 0) far({ kind: 'glow', x: x + rnd(-34, 34), y: f.y - rnd(0, 90), vy: -1.3, life: 28, size: rnd(5, 11), col: pick([b, c]), grow: -0.16 });
  else if (id === 'mahishasura') { if (n % 8 === 0) far({ kind: 'puff', x: x + rnd(-28, 28), y: f.y - rnd(0, 16), vy: -0.8, life: 30, size: rnd(6, 11), col: '#2c1a16', a: 0.55 }); if (n % 10 === 0) far({ kind: 'glow', x: x + rnd(-28, 28), y: f.y - rnd(0, 80), vy: -1.6, life: 26, size: rnd(4, 8), col: b, grow: -0.12 }); }
  else if (id === 'indra') { if (n % 16 === 0) far({ kind: 'volt', x: x + rnd(-14, 14), y: y + rnd(-34, 20), x2: rnd(-34, 34), y2: rnd(-34, 20), life: 7, size: 1.4, cols: [a, b], drag: 1 }); if (n % 10 === 0) far({ kind: 'puff', x: x + rnd(-26, 26), y: f.y - 2, vx: rnd(-0.6, 0.6), vy: -0.2, life: 30, size: rnd(5, 9), col: '#dfeaf6', a: 0.6 }); }
  else if (f.god.aura) AURA[f.god.aura](n, x, y, f, far, a, b, c);
  /* the other side of a god burns red, or shines */
  if (f.form && n % 3 === 0) far({ kind: 'glow', x: x + rnd(-26, 26), y: f.y - rnd(0, 90), vy: f.dark ? -2.6 : -1, vx: rnd(-0.5, 0.5), life: 24, size: rnd(7, 15), col: f.dark ? pick(['#ff2a2e', '#8a0f3a']) : pick(['#fff3c4', '#8fe6ff']), grow: -0.3 });
  if (f.ult >= 100 && n % 4 === 0) { const q = n * 0.16; for (const s of [0, Math.PI]) FX.add({ kind: 'glow', x: x + Math.cos(q + s) * 38, y: y + 20 - ((n * 1.4) % 70), life: 14, size: 9, col: b, grow: -0.5 }); }
}

function startMatch(cfg) {
  G.cfg = cfg; G.on = true; G.word = null; G.t = 0; G.freeze = 0; G.shake = 0; G.slow = 1; G.phase = 'intro'; G.pt = 0; G.winner = null; G.focus = null; G.boltFlash = 0; G.sudden = false; G.cut = 0; G.drop = 440; G.seed = cfg.seed === undefined ? Math.floor(Math.random() * 1e6) : cfg.seed;
  G.ents = []; FX.clear(); pads.forEach(p => p.reset()); Scene.use(cfg.arena || 0);
  G.f = [0, 1].map(i => new Fighter(i, godById(cfg.gods[i]), pads[i], i === 1 && cfg.gods[0] === cfg.gods[1]));
  G.f[0].foe = G.f[1]; G.f[1].foe = G.f[0];
  G.cpu = [0, 1].map(i => { if (!cfg.cpu[i]) return null; G.f[i].cpu = true; return new Brain(G.f[i], G.f[1 - i], cfg.cpu[i]); });
  if (cfg.carry) G.f.forEach((f, i) => { f.stocks = cfg.carry[0][i]; f.dmg = cfg.carry[1][i]; f.ult = cfg.carry[2][i]; });
  Object.assign(G.cam, { x: 0, y: -190, z: camFit() });
  paused = false; Sound.music('battle'); Sound.duck(false);
}
/* Widest zoom: the whole field between the blast zones fits the screen. */
const camFit = () => Math.min(VIEW.w / 1990, VIEW.h / 1235);

function outside(f) {
  const b = STAGE.blast, st = f.state; if (st === 'dead' || st === 'halo' || st === 'climb' || st === 'ledge' || (st === 'special' && f.slot === 4)) return null;
  if (f.x < b.l) return 'l'; if (f.x > b.r) return 'r'; if (f.y - f.h > b.b) return 'b'; if (f.y < b.t && st === 'hit') return 't'; return null;
}
function knockOut(f, side) {
  const z = G.cam.z, sx = clamp(((f.x - G.cam.x) * z) / VIEW.w + 0.5, 0.04, 0.96), sy = clamp(((f.cy - G.cam.y) * z) / VIEW.h + 0.5, 0.06, 0.94);
  const x = side === 'l' ? 0 : side === 'r' ? 1 : sx, y = side === 't' ? 0 : side === 'b' ? 1 : sy;
  FX.beams.push({ x, y, ang: Math.atan2((0.44 - y) * VIEW.h, (0.5 - x) * VIEW.w), col: PLAYER_COL[f.idx], dark: dk(PLAYER_COL[f.idx], 0.45), f: 0, len: 72, seeds: Array.from({ length: 12 }, () => rnd()) });
  if (!G.cfg.practice) f.stocks--; f.stats.falls++;
  const by = f.lastHit && G.t - f.lastHit.t < 480 ? f.lastHit.by : f.foe; if (by !== f) by.stats.kos++;
  G.focus = { x: clamp(f.x, STAGE.blast.l + 260, STAGE.blast.r - 260), y: clamp(f.cy, STAGE.blast.t + 220, 200), t: 46 };
  f.enter('dead'); f.vx = f.vy = f.kx = f.ky = 0; f.tumble = false; f.ghosts.length = 0; f.ledge = 0;
  G.freeze = Math.max(G.freeze, 5); G.shake = Math.max(G.shake, 26); Sound.play('ko', x * 2 - 1);
}

/* One simulation step at 60 Hz. */
function step() {
  G.frame++; if (!Online.live) Scene.tick();
  if (G.boltFlash > 0) G.boltFlash--;
  G.shake *= 0.88; if (G.shake < 0.25) G.shake = 0;
  if (G.focus && --G.focus.t <= 0) G.focus = null;
  if (G.freeze > 0) { G.freeze--; if (G.cut > 0) G.cut--; for (const f of G.f) { f.px = f.x; f.py = f.y; } for (const e of G.ents) { e.px = e.x; e.py = e.y; } FX.tick(); moveCamera(); return; }
  G.t++; G.pt++; G.cut = 0;
  if (G.phase === 'intro') {
    if (G.pt === 24 || G.pt === 60) Sound.play('count');
    if (G.pt === 96) { G.phase = 'fight'; G.pt = 0; Sound.play('go'); pads.forEach(p => { for (const a of ACTIONS) p.b[a] = 0; }); }
    else pads.forEach((p, i) => { if (G.cpu[i]) p.reset(); });
  }
  const live = G.phase === 'fight';
  for (let i = 0; i < 2; i++) {
    const f = G.f[i], p = pads[i]; f.jit = 0;
    if (live && G.cpu[i]) G.cpu[i].think();
    if (!live) { const keep = Object.assign({}, p.h); for (const a of ACTIONS) { p.b[a] = 0; p.h[a] = 0; } f.tick(); if (!G.cpu[i]) Object.assign(p.h, keep); } else f.tick();
    if (f.state !== 'dead') shedAura(f);
  }
  if (live) for (const f of G.frame % 2 ? G.f : [G.f[1], G.f[0]]) f.tryGrab();
  for (const e of G.ents) if (!e.dead) e.tick();
  separate();
  if (live) {
    const hits = [];
    for (const a of G.f) { const h = a.live(); if (!h) continue; const b = a.foe; if (!b.hittable() || a.seen.has(h.win)) continue; if (overlaps(h.box, b.hurt())) hits.push([a, b, h]); }
    for (const [a, b, h] of hits) { a.seen.add(h.win); const c = contact(h.box, b.hurt()), r = strike(a, b, h.H, c[0], c[1]); if (a.state === 'special' && a.spec.onHit && r !== 'counter') a.spec.onHit(a, b, r); }
    for (const e of G.ents.slice()) for (const f of G.f) e.tryHit(f);
    if (G.cfg.items && --G.drop <= 0) dropGift();
  }
  G.ents = G.ents.filter(e => !e.dead);
  const outs = G.f.map(f => [f, outside(f)]).filter(o => o[1]);
  if (live) {
    if (G.cfg.practice && G.f[0].ultT <= 0 && G.f[0].ult < 100) G.f[0].ult = Math.min(100, G.f[0].ult + 0.7);
    for (const [f, side] of outs) knockOut(f, side);
    const gone = G.f.filter(f => f.stocks <= 0);
    if (gone.length === 2) { G.sudden = true; G.word = { text: 'Sudden death', t: 0 }; for (const f of G.f) f.stocks = 1; }
    else if (gone.length === 1) { G.phase = 'over'; G.pt = 0; G.winner = gone[0].foe; G.ents.length = 0; Sound.play('game'); Sound.duck(true); }
  } else if (G.phase === 'over') {
    /* the winner always gets a proper victory shot, even after a mid-air finish over the void */
    const w = G.winner; w.inv = Math.max(w.inv, 3); if (w.y > 170) { w.y = 170; w.vy = w.ky = 0; }
    if (G.pt >= 46 && (!w.ground || w.state !== 'ground')) { w.x = w.px = clamp(w.x, -300, 300); w.y = w.py = 0; w.vx = w.vy = w.kx = w.ky = 0; w.spinR = 0; w.flip = 0; w.tumble = false; w.ledge = 0; w.atk = null; w.ghosts.length = 0; w.ground = STAGE.floor; w.enter('ground'); FX.ring(w.x, w.cy, '#ffe9a8', 16, 9, 20, 9); FX.sparks(w.x, w.cy, 24, w.god.fx, 11); FX.add({ kind: 'glow', x: w.x, y: w.cy, life: 18, size: 130, col: w.god.fx[1] }); }
  }
  if (G.sudden) for (const f of G.f) if (f.state === 'halo' && f.f === 1) f.dmg = 150;
  if (G.word && ++G.word.t > 110) G.word = null;
  FX.tick(); moveCamera();
  for (const p of pads) p.tick();
  if (G.phase === 'over') { G.slow = G.pt < 34 ? 0.3 : 1; if (G.pt === 150) { G.slow = 1; if (!Online.live) UI.results(); } }
}
/* Grounded fighters nudge each other apart instead of standing inside one another. */
function separate() {
  const [a, b] = G.f; if (!a.ground || a.ground !== b.ground || a.state === 'roll' || b.state === 'roll' || a.state === 'special' || b.state === 'special' || a.state === 'hold' || b.state === 'hold' || a.state === 'toss' || b.state === 'toss' || a.state === 'dead' || b.state === 'dead') return;
  const gap = (a.hw + b.hw) * 0.86, d = b.x - a.x; if (Math.abs(d) >= gap) return;
  const push = Math.min(1.6, (gap - Math.abs(d)) * 0.25) * (d === 0 ? (a.idx ? -1 : 1) : sgn(d)), s = a.ground;
  a.x = clamp(a.x - push, s.x1, s.x2); b.x = clamp(b.x + push, s.x1, s.x2);
}
function moveCamera() {
  const pts = []; for (const f of G.f) if (f.state !== 'dead') pts.push([f.x + clamp((f.vx + f.kx) * 9, -150, 150), f.cy + clamp((f.vy + f.ky) * 5, -90, 90)]);
  if (G.focus) pts.push([G.focus.x, G.focus.y]);
  if (!pts.length) pts.push([0, -120]);
  const b = STAGE.blast, xs = pts.map(p => clamp(p[0], b.l, b.r)), ys = pts.map(p => clamp(p[1], b.t, b.b - 90));
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(-30, ...ys), lo = camFit(); /* the floor stays in view */
  let z = clamp(Math.min(VIEW.w / (x1 - x0 + 420), VIEW.h / (y1 - y0 + 318)), lo, 1.72), x = (x0 + x1) / 2, y = (y0 + y1) / 2 - 18;
  /* the opening introduces both fighters from close by */
  const show = G.phase === 'intro' && !calmMotion.matches ? (G.pt < 38 ? G.f[0] : G.pt < 74 ? G.f[1] : null) : null; if (show) { z = 2.35; x = show.x + show.dir * 36; y = show.cy - 6; if (G.pt <= 1) Object.assign(G.cam, { x: show.x - show.dir * 20, y: y + 10, z: 1.9 }); }
  if (G.phase === 'over' && G.winner && G.pt > 40) { const side = UI.screen === 'results' && VIEW.w > 1050; z = UI.screen === 'results' && !side ? 1.7 : 2.2; x = G.winner.x + (side ? (VIEW.w * 0.23) / z : 0); y = G.winner.cy + (side ? -14 : UI.screen === 'results' ? (VIEW.w > 1050 ? 120 : -8) : -62); }
  const cam = G.cam, rate = G.phase === 'intro' ? 0.13 : z < cam.z ? 0.11 : 0.05;
  cam.z = lerp(cam.z, z, rate);
  const hw = VIEW.w / 2 / cam.z, hh = VIEW.h / 2 / cam.z, fit = (v, a, c, h) => (c - a <= h * 2 ? (a + c) / 2 : clamp(v, a + h, c - h));
  cam.x = lerp(cam.x, fit(x, b.l - 15, b.r + 15, hw), rate * 1.35); cam.y = lerp(cam.y, fit(y, b.t - 15, b.b + 15, hh), rate * 1.35);
}

/* ============================================================================
   15. RENDERING
   ========================================================================== */
function drawFighter(c, f, a) {
  if (f.state === 'dead') return;
  const g = f.god, slip = Roll.slip[f.idx], x = f.rx = lerp(f.px, f.x, a) + slip.x + (f.jit && G.freeze > 0 ? (G.frame % 2 ? 1 : -1) * f.jit * 0.6 : 0), y = f.ry = lerp(f.py, f.y, a) + slip.y, col = PLAYER_COL[f.idx], cy = y - f.h * 0.52;
  const under = floorBelow(x, y - 2); if (under) { const d = under.y - y, k = clamp(1 - d / 420, 0.15, 1); c.fillStyle = `rgba(30,14,40,${0.34 * k})`; c.beginPath(); c.ellipse(x, under.y + 1, (f.hw + 12) * k, 6 * k, 0, 0, TAU); c.fill(); }
  if (f.state === 'halo') drawHalo(c, x, y);
  c.globalCompositeOperation = 'lighter'; if (f.veil <= 0) glow(c, f.form ? (f.dark ? '#ff2a2e' : '#ffe9a8') : g.fx[1], x, cy, f.h * 0.95, (f.ult >= 100 ? 0.42 + 0.12 * Math.sin(f.clock * 0.16) : f.form ? 0.34 : 0.2) + (f.state === 'special' ? 0.24 : 0)); c.globalCompositeOperation = 'source-over';
  const locked = f.state === 'bound' && f.bindK !== SNARED && f.bindK !== SEIZED, statue = f.state === 'bound' && (f.bindK === STONE || f.bindK === STATUE), spec = f.state === 'special' ? f.spec : null;
  const opt = { t: locked ? 20 : f.clock, sway: locked ? 0 : f.sway, lift: locked ? 0 : f.lift, grounded: !!f.ground, alt: f.alt, form: f.form, empty: G.ents.some(e => e.weapon && e.owner === f && !e.dead), slot: f.idx, stamp: VIEW.lite && f.state !== 'attack' ? 'q' + ((G.frame + f.idx) >> 1) + f.state : [G.frame, f.clock, f.state, f.f, f.flash].join() };
  if (spec && spec.under) inked2d(() => { c.save(); c.translate(x, y); c.scale(f.dir, 1); X = c; X.lineJoin = X.lineCap = 'round'; spec.under(f); c.restore(); });
  FLATART = true; for (const q of f.ghosts) { c.save(); c.globalAlpha = 0.34 * (1 - q.f / 15); c.translate(q.x, q.y); c.scale(q.dir, 1); drawGod(c, g, Object.assign({}, q.pose, { r: q.pose.r + q.r }), Object.assign({}, opt, { grounded: false })); c.restore(); } FLATART = false;
  const P = Object.assign({}, f.pose, { r: f.pose.r + f.spinR + f.flipR(), sx: f.pose.sx * (1 + f.sq), sy: f.pose.sy * (1 - f.sq) });
  const st = f.state, hot = st === 'attack' && f.atk && f.f > f.atk.s - 3 && f.f < f.atk.s + f.atk.a + 7 && (f.atk.kb || f.atk.d || 0) > 4; opt.mood = statue ? '' : st === 'hit' || st === 'bound' || st === 'stun' ? 'pain' : st === 'special' || hot ? 'cry' : f.clock % 213 < 7 ? 'blink' : '';
  const ghostly = (st === 'roll' || st === 'spot' || st === 'dodge') && f.inv > 0;
  let tint = null, amt = 0;
  if (statue) { tint = '#a9a6a0'; amt = 0.86; }
  else if (locked) { tint = '#ffd98a'; amt = 0.5; }
  else if (f.flash > 0) { tint = f.flashCol; amt = 0.85 * Math.min(1, f.flash / 3); }
  else if (f.armor) { tint = '#ff7a2b'; amt = 0.3 + 0.15 * Math.sin(f.clock * 0.9); }
  else if (ghostly) { tint = '#ffffff'; amt = 0.45; }
  else if (f.inv > 5 && st !== 'halo') { tint = '#fff3c4'; amt = 0.28 + 0.24 * Math.sin(f.clock * 0.5); }
  else if (st === 'halo') { tint = '#fff3c4'; amt = 0.24; }
  else if (f.veil > 0) { tint = '#d65aff'; amt = 0.6; }
  else if (f.iron > 0) { tint = '#ffb35a'; amt = 0.24 + 0.08 * Math.sin(f.clock * 0.3); }
  else if (f.poison > 0) { tint = '#7ade3a'; amt = 0.2 + 0.08 * Math.sin(f.clock * 0.25); }
  else if (f.slowed > 0) { tint = '#ffd98a'; amt = 0.24; }
  if (tint && amt > 0.02) Object.assign(opt, { tint, amount: amt, alpha: f.veil > 0 && f.flash <= 0 ? 0.15 : ghostly ? 0.72 : 1 });
  c.save(); c.translate(x, y); c.scale(f.dir, 1); drawGod(c, g, P, opt); c.restore();
  if (st === 'shield') drawShield(c, f, x, cy);
  if (spec && spec.over) spec.over(c, f, x, cy);
  if (statue) { X = c; for (const [a, b, d] of [[-9, -70, 1], [7, -44, -1], [-4, -22, 1]]) line('rgba(70,66,62,.75)', 1.8, x + a, y + b, x + a + 6 * d, y + b + 9, x + a + 2 * d, y + b + 17); }
}
function drawShield(c, f, x, y) {
  const q = f.shield / 100, r = f.h * (0.34 + 0.36 * q) + (f.shPulse > 0 ? f.shPulse-- * 0.9 : 0), col = PLAYER_COL[f.idx], g = c.createRadialGradient(x - r * 0.3, y - r * 0.4, r * 0.1, x, y, r);
  g.addColorStop(0, rgba('#ffffff', 0.55)); g.addColorStop(0.45, rgba(col, 0.3)); g.addColorStop(1, rgba(q < 0.35 ? '#ff2a2a' : col, 0.72));
  c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = g; c.fill(); c.lineWidth = 3; c.strokeStyle = rgba('#ffffff', 0.85); c.stroke();
  c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); c.arc(x, y, r * 0.8, -2.6, -1.9); c.stroke();
}
function drawAegis(c, f, x, y) {
  if (f.f < 3 || f.f >= 46) return;
  const k = easeOut(Math.min(1, (f.f - 2) / 6)) * (f.f > 40 ? Math.max(0, (46 - f.f) / 6) : 1), r = 72 * k, t = f.clock * 0.02; X = c;
  c.save(); c.translate(x, y); glow(c, '#ffe9a8', 0, 0, r * 1.5, 0.6); c.rotate(t); const hex = q => { c.beginPath(); for (let i = 0; i < 8; i++) c.lineTo(Math.cos((i / 8) * TAU) * r * q, Math.sin((i / 8) * TAU) * r * q); c.closePath(); };
  hex(1); c.fillStyle = 'rgba(255,226,140,.24)'; c.fill(); c.lineWidth = 8; c.strokeStyle = INK; c.stroke(); c.lineWidth = 4.6; c.strokeStyle = '#ffe08a'; c.stroke(); c.rotate(-t * 2); hex(0.8); c.lineWidth = 2; c.strokeStyle = '#ffffff'; c.stroke();
  c.lineWidth = 1.6; c.strokeStyle = 'rgba(255,245,210,.75)'; for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; c.beginPath(); c.moveTo(Math.cos(a) * r * 0.8, Math.sin(a) * r * 0.8); c.lineTo(Math.cos(a) * r * 0.98, Math.sin(a) * r * 0.98); c.stroke(); } c.restore();
}
function drawHalo(c, x, y) {
  X = c; glow(c, '#ffe9a8', x, y + 4, 110, 0.75); X.save(); X.translate(x, y + 5);
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) leaf(i % 2 ? '#ffffff' : '#ffe9b8', s * 40, 2, s > 0 ? -8 - i * 17 : 188 + i * 17, 46 - i * 6, 8);
  X.beginPath(); X.ellipse(0, 0, 60, 11, 0, 0, TAU); X.lineWidth = 11; X.strokeStyle = INK; X.stroke(); X.lineWidth = 7; X.strokeStyle = '#ffd45c'; X.stroke(); X.lineWidth = 2; X.strokeStyle = '#fffbe6'; X.stroke(); X.fillStyle = 'rgba(255,244,205,.55)'; X.fill(); X.restore();
}

/* ---- text ---- */
const FONT = { big: s => `900 ${s}px Cinzel, "Times New Roman", serif`, ui: s => `700 ${s}px Teko, "Arial Narrow", Impact, sans-serif` };
function label(c, text, x, y, font, fill, o = {}) {
  c.font = font; c.textAlign = o.align || 'left'; c.textBaseline = 'alphabetic'; c.lineJoin = 'round';
  if (o.w !== 0) { c.lineWidth = o.w || 6; c.strokeStyle = o.stroke || INK; c.strokeText(text, x, y); }
  c.fillStyle = fill; c.fillText(text, x, y);
}
const HEAT = [[0, '#ffffff'], [30, '#fff2b0'], [55, '#ffe04a'], [90, '#ff9a34'], [125, '#ef3b2a'], [170, '#a3141c']];
function heat(p) { for (let i = 1; i < HEAT.length; i++) if (p <= HEAT[i][0]) return mix(HEAT[i - 1][1], HEAT[i][1], Math.round(((p - HEAT[i - 1][0]) / (HEAT[i][0] - HEAT[i - 1][0])) * 20) / 20); return '#8a0f18'; }

/* ---- portraits: a round medallion for Olympus, a pointed arch for the Hindu gods ---- */
const portraits = new Map();
function framePath(c, side, w, h) {
  c.beginPath();
  if (side === 'greek') c.arc(w / 2, h - w * 0.5, w * 0.48, 0, TAU);
  else { const t = h - w * 0.98; c.moveTo(w * 0.04, h - w * 0.12); c.lineTo(w * 0.04, t + w * 0.42); c.quadraticCurveTo(w * 0.05, t + w * 0.16, w * 0.32, t + w * 0.1); c.quadraticCurveTo(w * 0.45, t + w * 0.06, w * 0.5, t - w * 0.05); c.quadraticCurveTo(w * 0.55, t + w * 0.06, w * 0.68, t + w * 0.1); c.quadraticCurveTo(w * 0.95, t + w * 0.16, w * 0.96, t + w * 0.42); c.lineTo(w * 0.96, h - w * 0.12); c.quadraticCurveTo(w * 0.96, h - w * 0.02, w * 0.86, h - w * 0.02); c.lineTo(w * 0.14, h - w * 0.02); c.quadraticCurveTo(w * 0.04, h - w * 0.02, w * 0.04, h - w * 0.12); c.closePath(); }
}
const BUST = { t: 2, h: 0, a1: -8, a2: 10, w: 8, b1: -14, b2: 10, v: 0, l1: 6, l2: 4, k1: -6, k2: 4 };
function drawBust(c, god, alt, cx, headY, s, dir = 1, form = 0, o = {}) { const k = headScale(god); s *= 0.92 / k; c.save(); c.translate(cx, headY + (god.body.leg * 2 + god.body.torso + (god.body.head + 3) * k) * s * god.scale); c.scale(s * dir, s); drawGod(c, god, mkPose(god.bust || BUST), Object.assign({ t: 20, sway: 0.1, alt, form, empty: true }, o)); c.restore(); }
function portrait(god, alt, w, h, ring) {
  const k = Math.max(1, Math.min(3, VIEW.k * 1.1)), key = [god.id, alt ? 1 : 0, w, h, ring, k.toFixed(1)].join();
  let cv = portraits.get(key);
  if (!cv) {
    if (portraits.size > 90) portraits.clear();
    cv = newCanvas(w * k, h * k); const c = cv.getContext('2d'); c.scale(k, k);
    framePath(c, god.side, w, h); c.lineWidth = w * 0.1; c.strokeStyle = INK; c.stroke(); c.fillStyle = god.color; c.fill();
    c.save(); framePath(c, god.side, w, h); c.clip(); c.globalAlpha = 0.5; c.fillStyle = lt(god.color, 0.45); for (let i = 0; i < 12; i++) { c.beginPath(); c.moveTo(w / 2, h - w * 0.45); c.arc(w / 2, h - w * 0.45, w, (i / 12) * TAU, ((i + 0.5) / 12) * TAU); c.fill(); } c.restore();
    /* the frame passes behind the head and in front of the shoulders */
    const rim = () => { framePath(c, god.side, w, h); c.lineWidth = w * 0.055; c.strokeStyle = ring; c.stroke(); }; rim();
    c.save(); c.beginPath(); c.rect(0, 0, w, h - w * 0.5); framePathAdd(c, god.side, w, h); c.clip(); const s = (w / 46) / god.scale * (god.tall || 1); studio(() => drawBust(c, god, alt, w * 0.46, h - w * 0.5, s)); c.restore();
    c.save(); c.beginPath(); c.rect(0, h - w * 0.42, w, w); c.clip(); rim(); c.restore(); portraits.set(key, cv);
  }
  return cv;
}
function framePathAdd(c, side, w, h) { if (side === 'greek') { c.moveTo(w * 0.98, h - w * 0.5); c.arc(w / 2, h - w * 0.5, w * 0.48, 0, TAU); } else c.rect(w * 0.04, h - w * 0.6, w * 0.92, w * 0.58); }

/* What a player is called on screen. */
const tagOf = i => (Online.on ? (i === Online.me ? 'You' : 'Rival') : G.f[i] && G.f[i].cpu ? 'CPU' : 'P' + (i + 1));
/* What a human player presses for: a, side, up, down and the special button. Nothing for everybody else. */
function keysOf(i) {
  if (Online.on ? i !== Online.me : G.cpu[i]) return null; if (Joy.used[i]) return ['A', '← →', '↑', '↓', 'B']; if (document.body.classList.contains('touch')) return ['Attack', '← →', '↑', '↓', 'Special'];
  return i && !Online.on ? ['K', '← →', '↑', '↓', 'L'] : ['F', 'A D', 'W', 'S', 'G'];
}
/* Draws one key and says where it ends. */
function keycap(c, t, x, y) { c.font = FONT.ui(20); const w = Math.max(22, c.measureText(t).width + 12); c.fillStyle = INK; c.fillRect(x - 1.5, y - 12.5, w + 3, 26); c.fillStyle = '#cdbfae'; c.fillRect(x, y - 11, w, 23); c.fillStyle = '#fff6e6'; c.fillRect(x, y - 11, w, 19.5); label(c, t, x + w / 2, y + 5.6, FONT.ui(20), INK, { w: 0, align: 'center' }); return x + w; }
/* Practice: every power of your god with its keys. */
function drawCoach(c) {
  const k = keysOf(0), g = G.f[0].god; if (!k) return; const rows = [[k[4]], [k[1], k[4]], [k[2], k[4]], [k[3], k[4]], [k[4]]], say = (s, n) => s.name + (n === 4 ? ', bar full' : ''); c.save(); c.scale(0.86, 0.86); c.font = FONT.ui(24); c.fillStyle = 'rgba(26,15,34,.78)'; c.fillRect(16, 16, 126 + Math.max(...KIT[g.id].map((s, n) => c.measureText(say(s, n)).width)), 206);
  KIT[g.id].forEach((s, n) => { const y = 46 + n * 37; let x = 28; rows[n].forEach((t, j) => { if (j) { label(c, '+', x + 4, y + 6, FONT.ui(20), '#ffffff', { w: 0 }); x += 16; } x = keycap(c, t, x, y) + 2; }); label(c, say(s, n), Math.max(x + 8, 124), y + 7, FONT.ui(24), n === 4 ? '#ffd23f' : '#ffffff', { w: 0 }); }); c.restore();
}
function drawHud(c) {
  if (G.cfg.practice) drawCoach(c);
  if (Online.on) label(c, `Online, ${Math.round(Online.ping)} ms${Online.link ? ', ' + Online.link.via() : ''}`, 18, 34, FONT.ui(22), '#fff6e6', { w: 4 });
  const w = VIEW.w, pw = 374, gap = Math.min(20, (w - pw * 2) / 4), x0 = w / 2 - pw - gap, y = VIEW.h - 98;
  G.f.forEach((f, i) => {
    const x = i ? w / 2 + gap : x0, col = PLAYER_COL[i], g = f.god, out = f.stocks <= 0;
    c.save(); c.translate(x, y); if (out) c.globalAlpha = 0.45;
    const plate = (a, b, d, e, s) => { c.beginPath(); c.moveTo(a + s, b); c.lineTo(d + s, b); c.lineTo(d - s, e); c.lineTo(a - s, e); c.closePath(); };
    plate(26, 6, pw, 84, 7); c.fillStyle = 'rgba(26,15,34,.86)'; c.fill(); c.lineWidth = 3; c.strokeStyle = INK; c.stroke();
    plate(26, 78, pw - 5.4, 84, 0.6); c.fillStyle = col; c.fill();
    c.drawImage(portrait(g, f.alt, 92, 112, col), -8, -30, 92, 112);
    label(c, g.name, 94, 34, FONT.ui(28), '#ffffff', { w: 0 });
    const nw = c.measureText(g.name).width; label(c, tagOf(i), 100 + nw, 34, FONT.ui(20), col, { w: 0 });
    const many = (G.cfg.lives || STOCKS) > 3; if (many) label(c, '× ' + f.stocks, 121, 56, FONT.ui(24), '#ffffff', { w: 0 }); for (let s = 0; s < (many ? 1 : G.cfg.lives || STOCKS); s++) { const sx = 104 + s * 23, on = s < f.stocks; c.beginPath(); c.arc(sx, 49, 9.6, 0, TAU); c.fillStyle = on ? col : 'rgba(255,255,255,.13)'; c.fill(); if (on) c.drawImage(portrait(g, f.alt, 30, 36, '#ffffff'), sx - 11.5, 33.6, 23, 27.6); }
    /* four small lamps for the four specials: alone, side, up, down */
    for (let q = 0; q < 4; q++) {
      const cd = clamp(f['c' + q] / KIT[g.id][q].cd, 0, 1), px = 166 + q * 15.5, py = 42.6; c.fillStyle = 'rgba(255,255,255,.14)'; c.fillRect(px, py, 13, 13); c.fillStyle = cd ? dk(g.fx[1], 0.45) : g.fx[1]; c.fillRect(px, py + 13 * cd, 13, 13 * (1 - cd));
      c.fillStyle = cd ? 'rgba(255,255,255,.4)' : INK; c.beginPath(); const mx = px + 6.5, my = py + 6.5; if (!q) c.arc(mx, my, 2.6, 0, TAU); else { const a = q === 1 ? 0 : q === 2 ? -Math.PI / 2 : Math.PI / 2; for (let k = 0; k < 3; k++) c.lineTo(mx + Math.cos(a + k * 2.09) * 4.4, my + Math.sin(a + k * 2.09) * 4.4); } c.fill();
    }
    const full = f.ult >= 100, bw = 133, pulse = 0.5 + 0.5 * Math.sin(G.frame * 0.22); c.fillStyle = 'rgba(255,255,255,.16)'; c.fillRect(94, 64, bw, 8); c.fillStyle = full ? mix('#ffd23f', '#ffffff', Math.round(pulse * 8) / 10) : g.fx[1]; c.fillRect(94, 64, (bw * f.ult) / 100, 8); if (full && !keysOf(i)) label(c, 'Ultimate', 94 + bw / 2, 75.4, FONT.ui(17), '#ffffff', { align: 'center', w: 4 });
    /* a full bar says which button it is for */
    if (full && keysOf(i) && G.phase === 'fight') { const t = keysOf(i)[4]; c.save(); c.translate(94, -4 - pulse * 2); plate(0, -26, 172 + t.length * 9, 6, 4); c.fillStyle = mix('#ffd23f', '#fff6d0', Math.round(pulse * 8) / 10); c.fill(); c.lineWidth = 3; c.strokeStyle = INK; c.stroke(); const x2 = keycap(c, t, 14, -10); label(c, 'Ultimate ready', x2 + 6, -2.4, FONT.ui(23), INK, { w: 0 }); c.restore(); }
    if (f.state !== 'dead') {
      const kk = f.hudKick / 14, s = 1 + kk * 0.26, p = Math.floor(f.dmg), txt = String(p), jx = kk ? rnd(-5, 5) * kk : 0, jy = kk ? rnd(-5, 5) * kk : 0;
      c.translate(pw - 42 + jx, 70 + jy); c.transform(1, 0, -0.13, 1, 0, 0); c.scale(s, s);
      label(c, txt, 0, 0, FONT.ui(76), heat(f.dmg), { align: 'right', w: 9 }); label(c, '%', 2, 0, FONT.ui(38), heat(f.dmg), { w: 7 });
    }
    c.restore();
  });
}
/* Quick chat: what a player just said, in a bubble over the god. */
function drawSay(c, f, k) {
  const s = Online.says[f.idx], t = s ? performance.now() - s.t : 1e9; if (t > 2600) return; const g = Math.min(1, t / 110, (2600 - t) / 160); c.save(); c.translate(f.rx, f.ry - f.h - 80 * k); c.scale(k * g, k * g); c.font = FONT.ui(30);
  const w = c.measureText(s.text).width / 2 + 16; c.beginPath(); c.moveTo(-w, -46); c.lineTo(w, -46); c.lineTo(w, -4); c.lineTo(9, -4); c.lineTo(0, 9); c.lineTo(-9, -4); c.lineTo(-w, -4); c.closePath(); c.lineJoin = 'round'; c.lineWidth = 7; c.strokeStyle = INK; c.stroke(); c.fillStyle = '#fff6e6'; c.fill(); label(c, s.text, 0, -14, FONT.ui(30), INK, { align: 'center', w: 0 }); c.restore();
}
function announce(c) {
  const w = VIEW.w, big = (t, p, size, col, y = 300) => { const s = p < 0.16 ? lerp(2.3, 1, easeOut(p / 0.16)) : 1 + (p - 0.16) * 0.05, a = p > 0.8 ? (1 - p) / 0.2 : Math.min(1, p / 0.08); c.save(); c.globalAlpha = clamp(a, 0, 1); c.translate(w / 2, y); c.scale(s, s); const k = Math.min(1, (w - 60) / (size * t.length * 0.74)); c.scale(k, k); label(c, t, 0, size * 0.34, FONT.big(size), col, { align: 'center', w: 20 }); c.restore(); };
  if (G.phase === 'intro' && G.pt > 52) big('Ready', (G.pt - 52) / 44, 108, '#fff6e0');
  if (G.phase === 'intro' && G.pt < 74 && !calmMotion.matches) { const i = G.pt < 38 ? 0 : 1, f = G.f[i], q = i ? G.pt - 38 : G.pt, k = easeOut(clamp(q / 8, 0, 1)) * clamp((36 - q) / 5, 0, 1), s = i ? -1 : 1, x = i ? w - 64 : 64, size = Math.min(92, w * 0.09); c.save(); c.globalAlpha = k; c.translate(-s * (1 - k) * 90, 0); label(c, f.god.name, x, VIEW.h - 196, FONT.big(size), '#ffffff', { align: i ? 'right' : 'left', w: 14 }); label(c, f.god.role, x, VIEW.h - 158, FONT.ui(34), f.god.fx[1], { align: i ? 'right' : 'left', w: 6 }); c.restore(); }
  if (G.phase === 'fight' && G.pt < 56) big('Clash!', G.pt / 56, 168, '#ffd23f');
  if (G.cut > 0 && G.f[G.cutI].god.squad) squadCut(c, w, VIEW.h, G.f[G.cutI], 1 - G.cut / cutTime(G.f[G.cutI]));
  else if (G.cut > 0) {
    const m = G.f[G.cutI], g = m.god, p = 1 - G.cut / 46, k = p < 0.16 ? easeOut(p / 0.16) : p > 0.86 ? 1 - (p - 0.86) / 0.14 : 1, s = m.idx ? -1 : 1, y = VIEW.h * 0.4, H = 92 * k; c.fillStyle = `rgba(14,6,22,${0.62 * k})`; c.fillRect(0, 0, w, VIEW.h);
    if (H > 1) {
      c.save(); c.translate(w / 2, y); c.transform(1, -0.07 * s, 0, 1, 0, 0); c.fillStyle = INK; c.fillRect(-w, -H - 9, w * 2, H * 2 + 18); c.beginPath(); c.rect(-w, -H, w * 2, H * 2); c.save(); c.clip(); c.fillStyle = m.dark ? mix(g.color, '#7a0a1e', 0.4) : g.color; c.fillRect(-w, -H, w * 2, H * 2);
      for (let i = 0; i < 18; i++) { const q = ((i * 137 + G.frame * 38 * s) % (w * 1.4)) - w * 0.7; c.fillStyle = rgba(g.fx[1], 0.18 + (i % 3) * 0.1); c.fillRect(q, -H + (i * 53) % (H * 2), 210, 3 + (i % 4) * 2); }
      c.save(); c.translate(-s * (w * 0.29 + (1 - k) * 300 - p * 30), 40); c.scale(s, 1); drawBust(c, g, m.alt, 0, -26, (4.5 / g.scale) * (g.tall || 1), 1, m.form, { whole: true, mood: 'cry', slot: 2, stamp: ['cut', m.idx, m.alt, m.form, G.cutN = G.cut > (G.cutL || 0) ? (G.cutN || 0) + 1 : G.cutN].join() }); G.cutL = G.cut; c.restore(); c.restore();
      const t = KIT[g.id][4].name, size = Math.min(76, (w * 0.56) / (t.length * 0.66)); label(c, t, s * w * 0.13 + s * p * 26, size * 0.34, FONT.big(size), '#fff6e0', { align: 'center', w: 14 }); c.restore();
    }
  }
  if (G.word) big(G.word.text, G.word.t / 110, 96, '#ff5a4a');
  if (G.phase === 'over') big('Game!', Math.min(0.79, G.pt / 150), 180, '#ffffff', 176);
}
/* For computers that cannot keep up: the far background is drawn small, and only for every third picture. */
const BACK = { cv: null, n: 0, at: -1 };
function backdrop(c, cam, w, h) {
  const W = Math.round(canvas.width * 0.6), H = Math.round(canvas.height * 0.6); if (!BACK.cv || BACK.cv.width !== W || BACK.cv.height !== H) { BACK.cv = newCanvas(W, H); BACK.n = 0; }
  if (BACK.at !== Scene.at) { BACK.at = Scene.at; BACK.n = 0; }
  if (BACK.n++ % 3 === 0) { const q = BACK.cv.getContext('2d', { alpha: false }); q.setTransform(W / w, 0, 0, H / h, 0, 0); q.globalAlpha = 1; q.globalCompositeOperation = 'source-over'; Scene.drawBack(q, cam, w, h); }
  c.drawImage(BACK.cv, 0, 0, w, h);
}
function render(a) {
  const c = ctx, w = VIEW.w, h = VIEW.h, sh = G.shake * (calmMotion.matches ? 0.2 : 1);
  c.setTransform(VIEW.k, 0, 0, VIEW.k, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
  const ang = G.frame * 2.4, cam = { x: G.cam.x + (Math.cos(ang) * sh) / G.cam.z, y: G.cam.y + (Math.sin(ang * 1.3) * sh) / G.cam.z, z: G.cam.z };
  if (VIEW.lite) backdrop(c, cam, w, h); else Scene.drawBack(c, cam, w, h);
  c.save(); c.translate(w / 2, h / 2); c.scale(cam.z, cam.z); c.translate(-cam.x, -cam.y);
  const ent = front => inked2d(() => { for (const e of G.ents) if (e.front === front) { e.draw(c, lerp(e.px, e.x, a), lerp(e.py, e.y, a)); c.globalAlpha = 1; } });
  Scene.drawStage(c); drawParts(c, true); ent(false);
  const order = G.f[0].state === 'attack' || G.f[0].state === 'special' ? [G.f[1], G.f[0]] : [G.f[0], G.f[1]];
  if (G.f.some(f => f.god.squad)) warmGirls(); if (G.f.some(f => f.god.party)) warmParty();
  if (G.phase === 'over' && G.winner && G.pt > 24) { if (G.winner.god.squad) drawSquad(c, G.winner.x, G.winner.y, 0.28, G.pt - 24, 0.88); if (G.winner.god.party) drawParty(c, G.winner.x, G.winner.y, G.pt - 24, 0.92); }
  for (const f of order) { if (f.god.squad && f.state !== 'dead') drawPal(c, f, lerp(f.px, f.x, a), lerp(f.py, f.y, a)); drawFighter(c, f, a); }
  ent(true); drawSwipes(c); drawParts(c, false);
  if (UI.screen !== 'results') for (const f of G.f) if (f.state !== 'dead' && f.state !== 'halo' && (f.veil <= 0 || !f.foe)) { const y = f.ry - f.h - 30 - (f.god.tall ? 14 : 0) + Math.sin(f.clock * 0.08) * 1.5, s = 1 / cam.z; c.save(); c.translate(f.rx, y); c.scale(s, s); label(c, tagOf(f.idx), 0, -8, FONT.ui(22), PLAYER_COL[f.idx], { align: 'center', w: 5 }); c.beginPath(); c.moveTo(-7, -4); c.lineTo(7, -4); c.lineTo(0, 5); c.closePath(); c.lineWidth = 4; c.strokeStyle = INK; c.stroke(); c.fillStyle = PLAYER_COL[f.idx]; c.fill(); c.restore(); }
  if (Online.on && UI.screen !== 'results') for (const f of G.f) if (f.state !== 'dead') drawSay(c, f, 1 / cam.z);
  for (const q of FX.words) { const s = (q.f < 6 ? 0.5 + q.f / 12 : 1) / cam.z; c.save(); c.globalAlpha = q.f > 34 ? (46 - q.f) / 12 : 1; c.translate(q.x, q.y - 26); c.scale(s, s); label(c, q.text, 0, 0, FONT.ui(34), q.col, { align: 'center', w: 7 }); c.restore(); }
  c.restore();
  Scene.drawFront(c, cam, w, h);
  if (G.boltFlash > 0 && !calmMotion.matches) { c.globalAlpha = G.boltFlash * 0.06; c.fillStyle = '#dffbff'; c.fillRect(0, 0, w, h); c.globalAlpha = 1; }
  drawBeams(c, w, h);
  if (UI.screen !== 'results') { drawHud(c); announce(c); }
}
