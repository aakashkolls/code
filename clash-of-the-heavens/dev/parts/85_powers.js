/* ============================================================================
   13. BUILDING BLOCKS FOR THE POWERS
   ========================================================================== */
const sideOf = (e, t) => (Math.abs(t.x - e.x) < 6 ? e.owner.dir : sgn(t.x - e.x));
const ownCount = (m, K) => { let n = 0; for (const e of G.ents) if (e instanceof K && e.owner === m && !e.dead) n++; return n; };
const heading = (c, x, y, e, k, fn) => { X = c; X.save(); X.translate(x, y); X.rotate(Math.atan2(e.vy, e.vx)); X.scale(k * e.size, k * e.size * (e.vx < 0 ? -1 : 1)); X.lineJoin = X.lineCap = 'round'; fn(); X.restore(); };
const turning = (c, x, y, e, k, fn) => { X = c; X.save(); X.translate(x, y); X.rotate(e.spin); X.scale(k * e.size, k * e.size); X.lineJoin = X.lineCap = 'round'; fn(); X.restore(); };
const facingX = (c, x, y, s, k, fn) => { X = c; X.save(); X.translate(x, y); X.scale(s * k, k); X.lineJoin = X.lineCap = 'round'; fn(); X.restore(); };
const star = (col, x, y, n, r0, r1, rot) => { const p = []; for (let i = 0; i < n * 2; i++) { const a = rot + (i / (n * 2)) * TAU, r = i % 2 ? r0 : r1 * (0.8 + 0.2 * Math.sin(i * 5.3)); p.push(x + Math.cos(a) * r, y + Math.sin(a) * r); } flat(col, ...p); };
const trailGlow = (e, col, size = 16, life = 14) => FX.add({ kind: 'glow', x: e.x, y: e.y, life, size, grow: -size / life, col, a: 0.8 });

/* What thrown things look like, and what they leave behind. */
const SHOTS = {
  trident: { draw(c, x, y, e) { glow(c, '#46e6d6', x, y, 70, 0.6); heading(c, x, y, e, 1.45, () => Arms.trident()); }, trail(e) { FX.add({ kind: 'drop', x: e.x - e.vx, y: e.y + rnd(-8, 8), vx: e.vx * 0.2, vy: rnd(-1, 1), g: 0.2, life: 18, size: rnd(2, 5), col: pick(['#eafffb', '#46e6d6', '#1f9fc4']) }); } },
  spear: { draw(c, x, y, e) { glow(c, '#ff5a40', x, y, 60, 0.6); heading(c, x, y, e, 1.4, () => Arms.spear()); }, trail(e) { FX.ember(e.x, e.y, ['#ff5a40', '#ffb35a'], { size: 1 }); } },
  owl: {
    draw(c, x, y, e) {
      const w = Math.sin(e.f * 0.5) * 28; glow(c, '#ffe9a8', x, y, 62, 0.75);
      facingX(c, x, y, sgn(e.vx || 1), 1.6, () => { X.rotate(clamp(e.vy * 0.05, -0.6, 0.6)); leaf('#aebbe8', -1, -3, 224 + w, 32, 7); leaf('#aebbe8', -3, -2, 206 + w, 27, 6); blob('#eef1ff', -9, -5, 0, -10, 9, -8, 13, 0, 6, 7, -5, 6, -17, 5, -16, 0); leaf('#ffffff', 1, -1, 196 - w, 30, 7); leaf('#dfe6ff', -1, 1, 176 - w, 24, 5); dot(INK, 7.6, -3, 4); dot('#ffd23a', 7.6, -3, 2.9); dot(INK, 8.2, -3, 1.3); poly('#ffb02e', 11.4, -1, 16.4, 1.4, 11, 3); });
    }, trail(e) { if (e.f % 2) FX.add({ kind: 'leaf', x: e.x, y: e.y, vx: rnd(-1, 1), vy: rnd(-1, 1), life: 20, size: rnd(2, 4.4), rot: rnd(TAU), vr: 0.1, col: '#ffffff' }); }
  },
  arrow: { draw(c, x, y, e) { glow(c, '#ffb03a', x, y, 40 + 40 * e.size, 0.85); heading(c, x, y, e, 1.25, () => { X.save(); X.globalCompositeOperation = 'lighter'; X.globalAlpha *= 0.55; flat('#ff9a2e', -92, 0, -10, -6, 26, 0, -10, 6); X.restore(); line(INK, 5.4, -36, 0, 18, 0); line('#fff6dc', 2.8, -36, 0, 18, 0); poly('#ffd23a', 14, -7.6, 36, 0, 14, 7.6, 19, 0); for (const q of [0, 6]) { poly('#ff7a1e', -38 - q, -7, -28 - q, 0, -38 - q, 7, -34 - q, 0); } }); }, trail(e) { FX.ember(e.x - e.vx, e.y, ['#ffd23a', '#ff7a1e', '#fffbe0'], { size: 0.9 + e.size * 0.5 }); } },
  sun: { draw(c, x, y, e) { glow(c, '#ffb03a', x, y, 74, 0.9); turning(c, x, y, e, 1.25, () => { for (let i = 0; i < 10; i++) leaf(i % 2 ? '#ff7a1e' : '#ffd23a', Math.cos((i / 10) * TAU) * 13, Math.sin((i / 10) * TAU) * 13, i * 36, 13, 5); ball('#ffc93a', 0, 0, 15); arcLine('#ff8a1e', 2, 0, 0, 9, 0, TAU); dot('#fffbe0', -4, -5, 3); }); }, trail(e) { FX.ember(e.x, e.y, ['#ffd23a', '#ff7a1e'], { w: 12, h: 12, size: 1.2 }); } },
  venom: { draw(c, x, y, e) { const w = Math.sin(e.f * 0.6) * 2; glow(c, '#94e64a', x, y, 50, 0.7); heading(c, x, y, e, 1.3, () => { blob('#4fa83a', -26, 0, -8, -9 - w, 6, -10, 13, -2, 12, 6, 2, 11 + w, -10, 7); soft('#a8f05a', -12, 0, -2, -6, 6, -6, 8, 0, 2, 5); dot('#f4ffd8', 5, -4, 2.4); }); }, trail(e) { FX.add({ kind: 'drop', x: e.x, y: e.y, vx: e.vx * 0.3, vy: rnd(-1, 1), g: 0.3, life: 20, size: rnd(2, 4.6), col: pick(['#94e64a', '#4fa83a', '#c8ff8a']) }); } },
  sand: { draw(c, x, y, e) { glow(c, '#ffd98a', x, y, 80, 0.7); X = c; for (let i = 0; i < 3; i++) arcLine(i % 2 ? '#fff0c4' : '#e0a83e', 5 - i, x, y, 17 + i * 8, e.f * (0.22 + i * 0.05) + i * 2, e.f * (0.22 + i * 0.05) + i * 2 + 3.6); facingX(c, x, y, 1, 1.4, () => { X.rotate(e.f * 0.05); poly('#d9efff', -8, -11, 8, -11, 1.4, 0, 8, 11, -8, 11, -1.4, 0); flat('#ffd98a', -5, -6, 5, -6, 0, 0); flat('#ffd98a', -7, 10, 7, 10, 0, 4); band('#ecc766', [-9, -11.6], [9, -11.6], 0, 1, 1.9); band('#ecc766', [-9, 11.6], [9, 11.6], 0, 1, 1.9); }); }, trail(e) { const a = rnd(TAU); FX.add({ kind: 'glow', x: e.x + Math.cos(a) * 30, y: e.y + Math.sin(a) * 30, vx: -Math.sin(a) * 2, vy: Math.cos(a) * 2, life: 22, size: rnd(3, 7), col: '#ffd98a' }); } },
  scythe: { draw(c, x, y, e) { glow(c, '#ecc766', x, y, 92, 0.55); X = c; X.save(); X.globalAlpha = 0.4; for (let i = 0; i < 3; i++) arcLine('#fff6dc', 7 - i * 2, x, y, 66 - i * 9, e.spin - 1.9, e.spin - 0.2); X.restore(); turning(c, x, y, e, 1.16, () => { X.translate(-16, 0); Arms.scythe(); }); }, trail(e) { trailGlow(e, '#ecc766', 20); } },
  rock: { draw(c, x, y, e) { turning(c, x, y, e, 1, () => { poly('#9a8878', -26, -8, -14, -24, 6, -27, 24, -15, 27, 5, 16, 22, -6, 27, -23, 15); wash('#ffffff', 0.25, -20, -8, -11, -20, 5, -23, 0, -12, -10, -4); line('#5a4a40', 2, -8, 26, -3, 12, 8, 6, 26, 6); line('#5a4a40', 1.8, -3, 12, -14, 4, -24, 6); soft('#6fa04a', -14, -24, 0, -28, 8, -25, 0, -19, -8, -20); }); }, trail(e) { if (e.f % 3 === 0) FX.puffs(e.x, e.y + 10, 1, { size: 0.8 }); }, pop(e) { FX.chips(e.x, e.y, 14, ['#9a8878', '#6f6055', '#c9b8a6'], 10); FX.puffs(e.x, e.y + 10, 8, { w: 30, size: 1.3 }); Sound.play('crack', e.x / 900); } },
  rainbow: { draw(c, x, y, e) { glow(c, '#ffffff', x, y, 44, 0.6); heading(c, x, y, e, 1.15, () => { const C = ['#ff5a5a', '#ffb03a', '#ffe66b', '#5ae07a', '#4fb7ff', '#b07aff']; C.forEach((q, i) => { X.save(); X.globalAlpha *= 0.85; line(q, 3.1, -92 + i * 3, (i - 2.5) * 3, 4, (i - 2.5) * 2.2); X.restore(); }); line(INK, 5, -20, 0, 14, 0); line('#ffffff', 2.6, -20, 0, 14, 0); poly('#ffffff', 10, -8, 32, 0, 10, 8, 15, 0); }); }, trail(e) { trailGlow(e, pick(['#ff5a5a', '#ffe66b', '#5ae07a', '#4fb7ff', '#b07aff']), 9, 12); } },
  modak: { draw(c, x, y, e) { glow(c, '#ffb03a', x, y, 40, 0.6); turning(c, x, y, e, 1, () => Arms.modak(1.7)); }, trail(e) { FX.sparks(e.x, e.y - 10, 1, ['#ffd35a', '#ff7a2e'], 4); } },
  voice: { draw(c, x, y, e) { glow(c, '#d65aff', x, y, 50, 0.7); X = c; const s = sgn(e.vx); for (let i = 0; i < 3; i++) { X.globalAlpha = 0.6 - i * 0.16; arcLine('#ffb0ff', 3, x - s * 6, y, 22 + ((e.f * 1.6 + i * 9) % 27), s > 0 ? -0.7 : Math.PI - 0.7, s > 0 ? 0.7 : Math.PI + 0.7); } X.globalAlpha = 0.92; LOOK.ravana.mini(paletteOf('ravana', e.owner.alt, e.owner.form), x, y, 1.25 * e.size, s, e.f * 0.3); X.globalAlpha = 1; }, trail(e) { if (e.f % 2) trailGlow(e, '#d65aff', 13); } },
  moon: { draw(c, x, y, e) { const k = Math.min(1, 0.4 + e.f / 14); glow(c, '#d65aff', x, y, 96 * k, 0.8); heading(c, x, y, e, 1.5 * k, () => { const m = (r, d, col) => { X.beginPath(); X.arc(0, 0, r, -1.45, 1.45); X.quadraticCurveTo(r * 0.7 - d, 0, Math.cos(-1.45) * r, Math.sin(-1.45) * r); X.closePath(); X.fillStyle = col; X.fill(); }; m(36, 2, INK); m(33.4, 1, '#8a2aa8'); m(32, -4, '#e6a8ff'); m(30.6, -12, '#ffffff'); }); }, trail(e) { FX.sparks(e.x, e.y + rnd(-40, 40), 1, ['#ffeaff', '#d65aff'], 4, { g: 0 }); } },
  mouse: { draw(c, x, y, e) { const r = Math.sin(e.f * 0.9); facingX(c, x, y + e.r, sgn(e.vx || 1), 1.5, () => { rope('#e8a8a0', 1.2, 0.7, [-11, -5, -18, -4 + r * 2, -25, -9 - r * 2]); for (const [q, s] of [[-7, 1], [6, -1]]) line('#5f5650', 3, q, -3, q + r * s * 4, 0.6); blob('#8f857c', -13, -4, -8, -12, 3, -12, 11, -9, 17, -4, 11, -1, -8, 0); dot(INK, 6, -12, 4.6); dot('#c9b8b0', 6, -12, 3.4); dot('#f0a8a8', 6.2, -11.6, 1.9); dot(INK, 11.4, -7, 1.3); dot('#f08a9a', 17, -4.4, 1.5); }); }, trail(e) { if (e.f % 4 === 0) FX.puffs(e.x, e.y + e.r, 1, { size: 0.5 }); } },
  disc: { draw(c, x, y, e) { glow(c, '#ffcf3a', x, y, 50, 0.7); turning(c, x, y, e, 1, () => Arms.chakra(17)); }, trail(e) { if (e.f % 2) trailGlow(e, '#ffcf3a', 14, 10); } }
};
/* Anything thrown. g gravity, turn homing (0 to 1), hops bounces left, comes flies back to the thrower,
   pierce keeps going after a hit, boom the blast it ends in, pool leaves a venom puddle, runs along the ground. */
class Shot extends Ent {
  constructor(o) { super(Object.assign({ look: 'arrow', r: 18, g: 0, turn: 0, hops: 0, brake: 0.45, comes: false, back: undefined, loose: 0, pierce: false, runs: false, pool: false, boom: null, to: null, size: 1, spin: 0, top: 2, life: 70, light: true, reflects: true, weapon: false }, o)); if (this.comes) this.back = false; }
  step() {
    const m = this.owner, t = m.foe, L = SHOTS[this.look]; this.spin += 0.34 * sgn(this.vx || 1);
    if (this.loose) { if (this.f > this.loose + 40) this.dead = true; }
    else if (this.comes && !this.back) { this.vx = approach(this.vx, 0, this.brake); if (Math.abs(this.vx) < 0.7) { this.back = true; this.seen.clear(); } }
    else if (this.comes) {
      this.top = Math.min(19, this.top + 0.6); const dx = m.x - this.x, dy = m.cy - this.y, q = hyp(dx, dy) || 1; this.vx = (dx / q) * this.top; this.vy = (dy / q) * this.top;
      if (m.state === 'dead') this.loose = this.f; else if (q < 38) { this.dead = true; Sound.play('catch', m.pan); FX.ring(m.x, m.cy, m.god.fx[1], 10, 4, 12, 5); return; }
    }
    if (this.turn && t.state !== 'dead' && t.state !== 'halo') { const dx = t.x - this.x, dy = t.cy - this.y, q = hyp(dx, dy) || 1, v = hyp(this.vx, this.vy); this.vx += ((dx / q) * v - this.vx) * this.turn; this.vy += ((dy / q) * v - this.vy) * this.turn; }
    this.vy += this.g; const oy = this.y; this.x += this.vx; this.y += this.vy;
    if (L.trail) L.trail(this);
    if (this.to !== null && this.y >= this.to) return this.end();
    if (this.g && this.vy > 0) for (const s of SURFACES) if (this.x > s.x1 && this.x < s.x2 && oy + this.r * 0.8 <= s.y + 2 && this.y + this.r * 0.8 >= s.y) { this.floor(s); break; }
    if (this.g && !this.dead && Math.abs(this.x) < STAGE.x2 && this.y > 26 && this.y < STAGE.bottom) this.end();
  }
  floor(s) {
    this.y = s.y - this.r * 0.8;
    if (this.runs) { this.vy = 0; return; }
    if (this.hops > 0) { this.hops--; this.vy *= -0.74; this.vx *= 0.94; Sound.play('land', this.x / 900); FX.puffs(this.x, s.y, 4, { w: 16 }); return; }
    if (this.pool) new Puddle({ owner: this.owner, x: this.x, y: s.y }); this.end();
  }
  end() { this.dead = true; const L = SHOTS[this.look]; if (this.boom) new Blast(Object.assign({ owner: this.owner, x: this.x, y: this.y, power: this.power }, this.boom)); else if (L.pop) L.pop(this); else FX.sparks(this.x, this.y, 10, this.owner.god.fx, 8); }
  box() { const r = this.r * this.size; return { x: this.x - r, y: this.y - r, w: r * 2, h: r * 2 }; }
  data() { if (this.boom) { this.end(); return null; } return this.H; }
  onHit(t, r) { if (r === 'counter') this.dead = true; else if (!this.pierce && !this.comes) this.end(); }
  draw(c, x, y) { X = c; SHOTS[this.look].draw(c, x, y, this); }
}
/* A round burst of force. With n above 1 it stings n - 1 times and the last sting launches. */
class Blast extends Ent {
  constructor(o) {
    super(Object.assign({ r: 84, life: 20, hot: 9, n: 1, cnt: 0, sting: 1.4, follow: false, cols: null, H: { d: 10, b: 44, g: 76, ang: 62, heavy: true } }, o)); if (!this.cols) this.cols = this.owner.god.fx; this.seed = rnd(TAU);
    FX.sparks(this.x, this.y, 16, this.cols, 6 + this.r * 0.09, { g: 0 }); FX.ring(this.x, this.y, this.cols[0], this.r * 0.3, this.r * 0.075, 14, 8); G.shake = Math.max(G.shake, this.r * 0.06);
  }
  get now() { return this.r * easeOut(Math.min(1, (this.f + 2) / 8)); }
  step() { if (this.follow) { this.x = this.owner.x; this.y = this.owner.cy; } }
  box() { const r = this.now; return this.f < this.hot ? { x: this.x - r, y: this.y - r, w: r * 2, h: r * 2 } : null; }
  touch(t) { return hyp(t.x - this.x, t.cy - this.y) < this.now + t.hw * 0.8; }
  data(t) { const dir = sideOf(this, t); if (++this.cnt < this.n) return { d: this.sting, b: 12, ang: 88, set: true, stun: 12, multi: true, dir }; return Object.assign({ dir }, this.H); }
  draw(c, x, y) {
    const k = 1 - this.f / this.life, r = this.now, [a, b, d] = this.cols; X = c; glow(c, b, x, y, r * 1.6, 0.85 * k); X.globalAlpha = Math.min(1, k * 1.5);
    star(d, x, y, 11, r * 0.7, r * 1.12, this.seed + this.f * 0.05); star(b, x, y, 9, r * 0.52, r * 0.94, this.seed - this.f * 0.07); X.globalAlpha = Math.min(1, k * 1.9); dot(a, x, y, r * 0.5 * k); arcLine(a, 5 * k + 1, x, y, r, 0, TAU); X.globalAlpha = 1;
  }
}
/* Venom left on the ground: anyone standing in it keeps being poisoned. */
class Puddle extends Ent {
  constructor(o) { super(Object.assign({ life: 170, front: false }, o)); }
  step() { if (this.f % 7 === 0) FX.add({ kind: 'drop', x: this.x + rnd(-36, 36), y: this.y - 4, vy: rnd(-2.4, -1), g: 0.08, life: 22, size: rnd(2, 5), col: pick(['#94e64a', '#c8ff8a']) }); }
  box() { return { x: this.x - 44, y: this.y - 12, w: 88, h: 14 }; }
  data(t) { t.poison = Math.max(t.poison, 74); return null; }
  draw(c, x, y) { const k = Math.min(1, this.f / 8, (this.life - this.f) / 20); X = c; glow(c, '#94e64a', x, y - 4, 70 * k, 0.5); X.save(); X.translate(x, y + 1); X.scale(k, k); oval('#2f7a3a', 0, 0, 48, 8, 0); oval('#7fd63e', -2, -1.4, 38, 5, 0, false); for (let i = 0; i < 4; i++) { const q = (this.f * 0.03 + i * 0.27) % 1; dot('#c8ff8a', -26 + i * 17, -2 - q * 3, 3.6 * Math.sin(q * Math.PI)); } X.restore(); }
}
/* Drags whoever is near towards its middle, then throws them up. */
class Whirlpool extends Ent {
  constructor(o) { super(Object.assign({ life: 92, rehit: 11, cnt: 0, done: 0 }, o)); }
  step() {
    const t = this.owner.foe, dx = this.x - t.x; if (this.f % 2) FX.add({ kind: 'drop', x: this.x + rnd(-74, 74), y: this.y - rnd(0, 20), vx: rnd(-2, 2), vy: rnd(-5, -2), g: 0.3, life: 24, size: rnd(2, 5), col: pick(SEAWATER) });
    if (this.f > 8 && this.f < 84 && t.hittable() && t.state !== 'ledge' && t.state !== 'climb' && Math.abs(dx) < 200 && t.y > this.y - 170 && t.y < this.y + 40) t.x += clamp(dx * 0.05, -3.1, 3.1);
  }
  box() { return this.f > 8 ? { x: this.x - 62, y: this.y - 66, w: 124, h: 70 } : null; }
  data(t) { if (this.life - this.f < 14) { if (this.done) return null; this.done = 1; return { d: 6, b: 58, g: 64, ang: 86, heavy: true, dir: sideOf(this, t) }; } return { d: 1.1, b: 14, ang: 90, set: true, stun: 11, multi: true, dir: sideOf(this, t) }; }
  draw(c, x, y) { const k = Math.min(1, this.f / 10, (this.life - this.f) / 10), t = this.f; X = c; glow(c, '#46e6d6', x, y - 16, 130 * k, 0.5); X.save(); X.translate(x, y - 2); X.scale(k, k * 0.32); for (let i = 5; i >= 0; i--) { const r = 24 + i * 13; X.save(); X.translate(0, -i * 25); arcLine(INK, 15, 0, 0, r, t * 0.3 + i, t * 0.3 + i + 5); arcLine(SEAWATER[1 + (i % 3)], 10.5, 0, 0, r, t * 0.3 + i, t * 0.3 + i + 5); arcLine('#f4fffd', 3.4, 0, -4, r, t * 0.3 + i + 0.5, t * 0.3 + i + 2.6); X.restore(); } X.restore(); }
}
/* Hands of the dead wait in the ground and hold whoever steps on them. */
class Grasp extends Ent {
  constructor(o) { super(Object.assign({ life: 250, front: true, got: 0 }, o)); }
  step() { if (this.f % 5 === 0) FX.add({ kind: 'puff', x: this.x + rnd(-44, 44), y: this.y - 3, vy: -0.8, life: 26, size: rnd(5, 10), col: '#2a1a3a', a: 0.6 }); if (this.got && this.owner.foe.state !== 'bound') this.dead = true; }
  box() { return this.f > 12 && !this.got ? { x: this.x - 48, y: this.y - 26, w: 96, h: 30 } : null; }
  touch(t, b) { return !!t.ground && overlaps(b, t.hurt()); }
  data() { return { d: 8, b: 0, ang: 90, set: true, stun: 6 }; }
  onHit(t, r) { if (r === 'counter' || r === 'shield') { this.dead = true; return; } if (t.state !== 'hit') return; this.got = 1; t.holdStill(SNARED, 54 + Math.min(40, t.dmg * 0.3)); this.life = this.f + 110; Sound.play('grab', this.x / 900); }
  draw(c, x, y) {
    const k = Math.min(1, this.f / 12, (this.life - this.f) / 14), up = this.got ? 1.5 : 1; X = c; X.save(); X.translate(x, y); oval('#1c1028', 0, 1, 54 * k, 8 * k, 0); X.globalAlpha *= 0.7; oval('#7a3ab0', 0, 1, 40 * k, 5 * k, 0, false); X.globalAlpha = 1;
    for (let i = 0; i < 5; i++) { const w = Math.sin(this.f * 0.12 + i * 1.7), h = (30 + (i % 2) * 13) * k * up; X.save(); X.translate(-38 + i * 19, 3); X.rotate((w * 0.18 - (i - 2) * (this.got ? -0.26 : 0.1)) * 1); poly('#b9c4b0', -3.4, 0, -2.6, -h, 2.6, -h, 3.4, 0); for (let j = 0; j < 4; j++) { const a = -0.8 + j * 0.5; line(INK, 5, 0, -h, Math.sin(a) * 9, -h - 8 - w * 2, Math.sin(a) * 9 + (this.got ? -4 : 3), -h - 13); line('#d3dcc8', 2.6, 0, -h, Math.sin(a) * 9, -h - 8 - w * 2, Math.sin(a) * 9 + (this.got ? -4 : 3), -h - 13); } X.restore(); } X.restore();
  }
}
/* A cloud that drifts after the rival and strikes below itself. */
class StormCloud extends Ent {
  constructor(o) { super(Object.assign({ life: 216, front: true }, o)); }
  step() {
    const t = this.owner.foe; if (t.state !== 'dead' && t.state !== 'halo') this.x += clamp((t.x - this.x) * 0.04, -1.9, 1.9);
    if (this.f % 48 === 38 && this.life - this.f > 8) { const s = floorBelow(this.x, this.y), y = s ? s.y : 300; new VajraStrike({ owner: this.owner, x: this.x, y, tall: y - this.y - 6, H: { d: 6.5, b: 40, g: 46, ang: 76, shock: 14 } }); Sound.play('zap', this.x / 900); }
    if (this.f % 48 > 26 && this.f % 4 === 0) FX.arcs(this.x + rnd(-40, 40), this.y + 8, 1, 26, ['#ffffff', '#6ff0ff'], 5);
  }
  draw(c, x, y) { const k = Math.min(1, this.f / 14, (this.life - this.f) / 16), t = this.f; X = c; X.save(); X.translate(x, y); X.scale(k, k); glow(c, '#6ff0ff', 0, 0, 92, 0.35 + (t % 48 > 26 ? 0.4 : 0)); const P = [[-44, 6, 19], [-22, -8, 25], [6, -14, 28], [32, -4, 23], [50, 8, 15], [2, 8, 24]]; for (const [a, b, r] of P) dot(INK, a, b + Math.sin(t * 0.08 + a) * 2, r + 3); for (const [a, b, r] of P) dot('#5f7396', a, b + Math.sin(t * 0.08 + a) * 2, r); for (const [a, b, r] of P) dot('#8fa6c8', a - 2, b - 5 + Math.sin(t * 0.08 + a) * 2, r * 0.72); for (const [a, b, r] of P) dot('#c4d6ec', a - 4, b - 10 + Math.sin(t * 0.08 + a) * 2, r * 0.36); X.restore(); }
}
/* A folded lotus that bursts open under the rival's feet. */
class LotusMine extends Ent {
  constructor(o) { super(Object.assign({ life: 520, front: false }, o)); }
  step() { const t = this.owner.foe; if (this.f % 16 === 0) FX.ember(this.x, this.y - 12, ['#ff9ac0', '#ffe9a8'], { w: 20, h: 8, size: 0.7 }); if (this.f > 26 && t.hittable() && overlaps({ x: this.x - 34, y: this.y - 44, w: 68, h: 48 }, t.hurt())) { this.dead = true; Sound.play('smash', this.x / 900); new Blast({ owner: this.owner, x: this.x, y: this.y - 26, r: 104, cols: ['#fff6fb', '#ff9ac0', '#c23a78'], H: { d: 11.5, b: 50, g: 78, ang: 80, heavy: true } }); for (let i = 0; i < 16; i++) FX.add({ kind: 'leaf', x: this.x, y: this.y - 20, vx: rnd(-8, 8), vy: rnd(-10, -2), g: 0.2, life: rnd(30, 56), size: rnd(5, 10), rot: rnd(TAU), vr: rnd(-0.2, 0.2), col: pick(['#ff9ac0', '#ffc4dc', '#e2558e']) }); } }
  draw(c, x, y) { const k = Math.min(1, this.f / 16, (this.life - this.f) / 20), b = 1 + Math.sin(this.f * 0.1) * 0.05; X = c; glow(c, '#ff9ac0', x, y - 12, 46 * k, 0.55); X.save(); X.translate(x, y); X.scale(k * b * 1.5, (k * 1.5) / b); oval('#3f8a4a', 0, 0, 20, 4, 0); for (const a of [-150, -30, -128, -52, -90]) leaf(a === -90 ? '#ffd0e4' : '#ff9ac0', 0, -1, a, 20, 7); dot('#ffd23a', 0, -4, 2.6); X.restore(); }
}
/* A double that stands where its maker stood, and bursts when it is struck, touched or forgotten. */
class Decoy extends Ent {
  constructor(o) { super(Object.assign({ life: 150, front: false, pose: null, alt: false, form: 0 }, o)); }
  step() {
    const m = this.owner, t = m.foe, h = t.live(), b = { x: this.x - m.hw, y: this.y - m.h, w: m.hw * 2, h: m.h }; if (this.f % 6 === 0) FX.ember(this.x, this.y - 40, ['#d65aff', '#6a1488'], { w: 24, h: 40, size: 0.8 });
    if (this.f < this.life - 1 && !(this.f > 8 && ((h && overlaps(h.box, b)) || (t.hittable() && overlaps(b, t.hurt()) && this.f > 20)))) return;
    this.dead = true; Sound.play('smash', this.x / 900); FX.word(this.x, this.y - m.h - 10, 'Maya', '#e6a8ff'); new Blast({ owner: m, x: this.x, y: this.y - 48, r: 112, H: { d: 10, b: 48, g: 66, ang: 58, heavy: true } });
  }
  draw(c, x, y) { X = c; X.save(); X.translate(x, y); X.scale(this.dir, 1); X.globalAlpha = Math.min(1, this.f / 8) * (0.86 + 0.14 * Math.sin(this.f * 0.7)); drawGod(c, this.owner.god, this.pose, { t: this.f, alt: this.alt, form: this.form, grounded: true }); X.restore(); X.globalAlpha = 1; }
}
/* A straight ray from the body of its owner. It stings while it lasts and launches at the end. */
class Ray extends Ent {
  constructor(o) { super(Object.assign({ life: 24, len: 420, wide: 26, ox: 16, oy: 80, rehit: 5, sting: 1.5, cols: null, done: 0, cold: 0, id: o.owner.atkId, H: { d: 6, b: 44, g: 80, ang: 36, heavy: true } }, o)); if (!this.cols) this.cols = this.owner.god.fx; this.dir = this.owner.dir; this.step(); }
  step() {
    const m = this.owner; if (!this.cold && (m.state !== 'special' || m.atkId !== this.id)) { this.cold = 1; this.life = Math.min(this.life, this.f + 6); } if (!this.cold) { this.dir = m.dir; this.x = m.x + m.dir * this.ox; this.y = m.y - this.oy; }
    if (this.f % 2) FX.sparks(this.x + this.dir * rnd(0, this.len * 0.6), this.y + rnd(-1, 1) * this.wide * 0.6, 1, this.cols, 7, { g: 0, ang: this.dir > 0 ? 0 : Math.PI, spread: 0.3 }); G.shake = Math.max(G.shake, this.wide * 0.05);
  }
  box() { return this.cold || this.f < 2 || this.life - this.f < 4 ? null : { x: this.dir > 0 ? this.x : this.x - this.len, y: this.y - this.wide / 2, w: this.len, h: this.wide }; }
  data() { if (this.life - this.f < 11) { if (this.done) return null; this.done = 1; return Object.assign({ dir: this.dir }, this.H); } return { d: this.sting, b: 22, ang: 14, set: true, lift: true, stun: 11, multi: true, dir: this.dir }; }
  draw(c, x, y) {
    const k = Math.min(1, this.f / 3, (this.life - this.f) / 6), L = this.len * Math.min(1, (this.f + 1) / 4), w = this.wide * k * (1 + 0.1 * Math.sin(this.f * 2.1)), [a, b, d] = this.cols; X = c; glow(c, b, x, y, w * 2.6, 0.9); glow(c, b, x + this.dir * L, y, w * 2, 0.7);
    facingX(c, x, y, this.dir, 1, () => { const lay = (q, col, al) => { X.globalAlpha = al; X.beginPath(); X.moveTo(-w * 0.2, 0); X.quadraticCurveTo(0, -w * q, w * 0.9, -w * q); for (let i = 1; i <= 8; i++) X.lineTo(w * 0.9 + ((L - w) * i) / 8, -w * q * (1 + 0.14 * Math.sin(i * 2 - this.f * 0.9))); X.quadraticCurveTo(L + w * 0.6, 0, L, w * q); for (let i = 7; i >= 0; i--) X.lineTo(w * 0.9 + ((L - w) * i) / 8, w * q * (1 + 0.14 * Math.sin(i * 2.3 - this.f * 0.8))); X.quadraticCurveTo(0, w * q, -w * 0.2, 0); X.closePath(); X.fillStyle = col; X.fill(); }; lay(0.82, INK, 0.5); lay(0.72, d, 0.9); lay(0.54, b, 1); lay(0.28, a, 1); X.globalAlpha = 1; });
  }
}
/* Fire from the mouth. */
class Breath extends Ent {
  constructor(o) { super(Object.assign({ life: 30, rehit: 5, id: o.owner.atkId, done: 0 }, o)); }
  get reach() { return Math.min(178, 40 + this.f * 13); }
  step() { const m = this.owner; if (m.state !== 'special' || m.atkId !== this.id) { this.dead = true; return; } this.dir = m.dir; this.x = m.x + m.dir * 34; this.y = m.y - m.h * 0.78; for (let i = 0; i < 4; i++) { const v = rnd(7, 13); FX.add({ kind: 'glow', x: this.x, y: this.y + rnd(-4, 4), vx: m.dir * v, vy: rnd(-1.7, 2.6), life: rnd(11, 17), size: rnd(12, 19), grow: 1.1, col: pick(['#ff7a2e', '#ffd35a', '#e0381b', '#fff0b8']), drag: 0.97 }); } if (this.f % 3 === 0) FX.add({ kind: 'puff', x: this.x + m.dir * 60, y: this.y, vx: m.dir * 5, vy: -1, life: 26, size: rnd(8, 14), col: '#4a3230', a: 0.5 }); }
  box() { return this.f > 2 ? { x: this.dir > 0 ? this.x - 10 : this.x + 10 - this.reach, y: this.y - 34, w: this.reach, h: 88 } : null; }
  data() { if (this.life - this.f < 8) { if (this.done) return null; this.done = 1; return { d: 5, b: 48, g: 62, ang: 42, heavy: true, dir: this.dir }; } return { d: 1.5, b: 16, ang: 40, set: true, stun: 12, multi: true, dir: this.dir }; }
  draw(c, x, y) { const L = this.reach, d = this.dir; X = c; glow(c, '#ff7a2e', x + d * L * 0.55, y + 6, L * 0.7, 0.7); const f = (q, w, col) => { const p = []; for (let i = 0; i <= 6; i++) p.push(x + (d * L * q * i) / 6, y - (w * i) / 6 + Math.sin(this.f * 0.9 + i * 1.8) * 5 * (i / 6)); p.push(x + d * L * q * 1.12, y + 8); for (let i = 6; i >= 0; i--) p.push(x + (d * L * q * i) / 6, y + (w * 1.3 * i) / 6 + 3 + Math.sin(this.f * 0.8 + i * 1.5) * 5 * (i / 6)); pathBlob(p); X.fillStyle = col; X.fill(); }; f(1, 34, '#c21f1a'); f(0.88, 25, '#ff7a2e'); f(0.7, 15, '#ffd35a'); f(0.46, 7, '#fff6d0'); }
}
/* Shoots out and comes back. With drag it brings the rival along. */
class Hook extends Ent {
  constructor(o) { super(Object.assign({ look: 'chain', L: 10, max: 300, pace: 27, drag: true, back: undefined, home: 0, got: 0, life: 90, id: o.owner.atkId, H: { d: 5, b: 0, ang: 90, set: true, stun: 6 }, E: { d: 9, b: 52, g: 56, ang: 62, heavy: true, last: true } }, o)); }
  free() { const t = this.owner.foe; if (this.got && t.state === 'bound') t.neutral(); this.got = 0; this.dead = true; }
  step() {
    const m = this.owner, t = m.foe; if (m.state !== 'special' || m.atkId !== this.id || this.f > 80) return this.free();
    this.dir = m.dir; if (!this.home) { this.L += this.pace; if (this.L >= this.max) this.home = 1; } else this.L -= this.pace * (this.got ? 0.85 : 1.25);
    this.x = m.x + m.dir * (24 + Math.max(0, this.L)); this.y = m.y - m.h * 0.6;
    if (this.got) { if (t.state !== 'bound') this.got = 0; else { t.x = this.x + m.dir * 10; t.y = Math.min(this.y + t.h * 0.52, m.y - 4); clearRock(t); t.dir = -m.dir; if (this.L < 40) { t.neutral(); strike(m, t, Object.assign({ dir: m.dir }, this.E), t.x, t.cy); this.dead = true; m.spLen = Math.max(m.f + 12, 30); return; } } }
    if (this.L <= 4) this.dead = true;
  }
  box() { return this.home ? null : { x: this.x - 26, y: this.y - 26, w: 52, h: 52 }; }
  onHit(t, r) { this.home = 1; if (this.drag && r === 'hit') { this.got = 1; t.holdStill(SEIZED, 70); Sound.play('grab', this.x / 900); } }
  draw(c, x, y) {
    const m = this.owner, x0 = m.rx + this.dir * 24, L = Math.abs(x - x0), d = this.dir; X = c; if (HOOKS[this.look]) return HOOKS[this.look](c, x, y, this, x0, L, d);
    if (this.look === 'chain') { glow(c, '#8a5aff', x, y, 46, 0.6); for (let i = 0; i * 13 < L; i++) { const q = x0 + d * i * 13, w = Math.sin(this.f * 0.6 + i * 0.7) * 5; oval('#6f6480', q, y + w, 8, i % 2 ? 3 : 5, 0); oval(INK, q, y + w, 4, i % 2 ? 1 : 2.2, 0, false); } facingX(c, x, y, d, 1.3, () => { poly('#c9c2dc', -8, -4, 4, -5, 14, -15, 22, -7, 15, -2, 16, 2, 22, 8, 13, 15, 4, 5, -8, 4); gem('#b07aff', 2, 0, 3); }); }
    else { const p = []; for (let i = 0; i <= 9; i++) p.push(lerp(x0, x, i / 9), y + Math.sin(i * 1.1 - this.f * 0.7) * 9 * Math.sin((i / 9) * Math.PI)); rope('#3f9a4a', 6, 8, p); facingX(c, x, y, d, 1.9, () => { const o = this.home ? 2 : 6; line('#ff5a72', 1, 10, 0, 18, -1); blob('#2f7a3a', -8, -5, 2, -8, 12, -5 - o * 0.5, 15, -1 - o * 0.3, 0, 1); blob('#3f9a4a', -8, 5, 2, 7, 11, 4 + o * 0.5, 13, 1 + o * 0.4, 0, 0); poly('#ffffff', 10, -2 - o * 0.4, 12, 3, 13, -1.6 - o * 0.4); dot('#ffe14a', 3, -4, 1.8); dot(INK, 3.6, -4, 0.8); }); }
  }
}
/* Eyes that turn people to stone, if they are looking back. */
class Gaze extends Ent {
  constructor(o) { super(Object.assign({ life: 22, met: 0, R: 250 }, o)); }
  step() {}
  box() { return this.f > 1 && this.f < 9 ? { x: this.dir > 0 ? this.x : this.x - this.R, y: this.y - 74, w: this.R, h: 160 } : null; }
  data(t) { this.met = t.dir === -this.dir ? 1 : 0; return this.met ? { d: 5, b: 0, ang: 90, set: true, stun: 6, dir: this.dir } : { d: 6, b: 44, g: 40, ang: 46, dir: this.dir }; }
  onHit(t, r) { if (!this.met || t.state !== 'hit') return; t.holdStill(STONE, 62 + Math.min(58, t.dmg * 0.45)); t.dir = -this.dir; Sound.play('stone', t.pan); FX.word(t.x, t.y - t.h - 14, 'Petrified', '#d8d4cc'); FX.chips(t.x, t.cy, 8, ['#b9b6b0', '#dedbd4'], 6); }
  draw(c, x, y) { const k = 1 - this.f / this.life, d = this.dir, R = this.R * Math.min(1, this.f / 4 + 0.3); X = c; glow(c, '#ffe14a', x, y, 46, k); X.save(); X.globalCompositeOperation = 'lighter'; for (let i = 0; i < 4; i++) { X.globalAlpha = 0.2 * k; flat(i % 2 ? '#d8ff6a' : '#ffe14a', x, y, x + d * R, y - 74 + i * 12, x + d * R, y + 86 - i * 12); } X.globalAlpha = k; for (let i = 0; i < 5; i++) line('#fffbd0', 2, x + d * 14, y, x + d * R * (0.6 + 0.1 * i), y - 56 + i * 30); X.restore(); }
}
/* A herd, a flood or an army that crosses the whole field and carries the rival along. */
class Stampede extends Ent {
  constructor(o) { super(Object.assign({ look: 'flood', w: 210, h: 190, rehit: 6, cnt: 0, n: 9, sting: 1.9, life: 120, front: true, H: { d: 13, b: 60, g: 92, ang: 44, heavy: true, last: true } }, o)); }
  step() { this.x += this.vx; const l = HERDS[this.look]; l.dust(this); if (this.f % 5 === 0) G.shake = Math.max(G.shake, 7); if (this.f % 16 === 1) Sound.play(l.sound, clamp(this.x / 900, -1, 1)); }
  box() { return this.cnt > this.n ? null : { x: this.x - this.w / 2, y: this.y - this.h, w: this.w, h: this.h + 6 }; }
  data() { return this.cnt < this.n && Math.abs(this.x) < 560 ? { d: this.sting, b: (Math.abs(this.vx) / LAUNCH) * 1.04, ang: 12, set: true, lift: true, stun: 13, multi: true } : this.H; }
  onHit(t, r) { this.cnt = r === 'counter' ? 99 : this.cnt >= this.n || Math.abs(this.x) >= 560 ? 99 : this.cnt + 1; }
  draw(c, x, y) { HERDS[this.look].draw(c, x, y, this); }
}
const dustKick = e => { for (let i = 0; i < 2; i++) FX.puffs(e.x - sgn(e.vx) * rnd(0, e.w * 0.5), Math.min(e.y, 0), 1, { dir: -sgn(e.vx), size: 1.6, w: 30 }); };
const HERDS = {
  flood: { sound: 'wave', dust(e) { for (let i = 0; i < 5; i++) FX.add({ kind: 'drop', x: e.x + sgn(e.vx) * rnd(-90, 110), y: e.y - rnd(20, 230), vx: e.vx * rnd(0.2, 0.9), vy: rnd(-6, -1), g: 0.34, life: rnd(16, 34), size: rnd(3, 8), col: pick(SEAWATER) }); }, draw(c, x, y, e) { c.save(); c.translate(x, y + 6); c.scale(2.3, 2.3); TidalWave.prototype.draw.call(e, c, 0, 0); c.restore(); } },
  phalanx: {
    sound: 'dash', dust: dustKick,
    draw(c, x, y, e) { for (let r = 1; r >= 0; r--) for (let i = 0; i < 4; i++) { const q = x - sgn(e.vx) * (i * 44 - 66 + r * 22), b = Math.abs(Math.sin(e.f * 0.45 + i * 1.3 + r)) * 6; glow(c, '#ffe9a8', q, y - 50, 60, 0.3); facingX(c, q, y - b - r * 6, sgn(e.vx), 1.5 - r * 0.12, () => { X.globalAlpha = 0.95 - r * 0.2; blob('#d9b04a', -9, -44, -12, -20, -9, 0, 6, 0, 8, -20, 5, -44); ball('#ffe08a', 0, -53, 9); poly('#8f3a4a', -12, -52, -9, -66, 1, -70, 9, -65, 3, -62, -5, -58, -7, -50); flat(INK, 1, -56, 9, -55, 8, -51, 3, -51); X.save(); X.translate(9, -30); X.scale(1.25, 1.25); Arms.aegisShield(); X.restore(); X.save(); X.translate(-2, -42); X.rotate(0.05 * Math.sin(e.f * 0.4 + i)); Arms.spear(); X.restore(); }); X.globalAlpha = 1; } }
  },
  airavata: {
    sound: 'horn', dust(e) { dustKick(e); if (e.f % 3 === 0) FX.arcs(e.x + rnd(-90, 90), e.y - rnd(40, 190), 1, 60, ['#ffffff', '#6ff0ff'], 8); },
    draw(c, x, y, e) {
      const t = e.f * 0.42; glow(c, '#6ff0ff', x, y - 100, 230, 0.5);
      facingX(c, x, y - Math.abs(Math.sin(t)) * 7, sgn(e.vx), 2.1, () => {
        const w = '#f2f5ff', d = '#bcc6e4', leg = (q, ph, col) => { const s = Math.sin(t + ph) * 10; poly(col, q - 8, -36, q + 8, -36, q + 8 + s, 0, q - 8 + s, 0); line('#ffd24a', 2.6, q - 7 + s * 0.86, -5, q + 7 + s * 0.86, -5); };
        rope(d, 2, 1.2, [-47, -58, -56, -46, -58, -32 + Math.sin(t) * 4]); leg(-24, 0, d); leg(24, 2.6, d); blob(w, -48, -50, -40, -78, -8, -86, 26, -80, 40, -58, 30, -32, -34, -30); leg(-34, 3.1, w); leg(14, 5.4, w);
        blob('#1c7f9c', -26, -80, 10, -86, 14, -46, -4, -40, -24, -46); line('#ffd24a', 2.6, -25, -48, -4, -42, 13, -48); for (const q of [-16, -5, 6]) ball('#ffd24a', q, -56, 2.4); blob(w, 24, -84, 44, -92, 62, -80, 64, -58, 50, -46, 30, -54);
        for (const [q, l] of [[8, 30], [0, 34], [-7, 28]]) rope(q ? d : w, 6.4, 2.4, [58, -60 + q * 0.3, 68, -46 + q, 70 + q * 0.4, -30, 77 + Math.sin(t + q) * 5, -22 + (l - 34) * 0.4]); for (const q of [0, 6]) poly('#fff6da', 54, -54 + q, 60, -56 + q, 82, -52 + q * 1.6, 76, -47 + q * 1.4);
        blob(d, 24, -82, 12, -86 + Math.sin(t) * 4, 8, -62, 20, -48, 34, -56); soft('#f0c8d8', 22, -78, 14, -80 + Math.sin(t) * 4, 13, -62, 22, -53, 29, -60); flat(INK, 48, -74, 57, -72, 55, -67, 50, -68); dot('#6ff0ff', 53, -70.6, 1.7); poly('#ffd24a', 34, -90, 38, -102, 44, -94, 50, -106, 54, -93, 60, -98, 60, -84, 44, -88); gem('#35c5e0', 48, -92, 2.6);
      });
    }
  },
  buffalo: {
    sound: 'moo', dust: dustKick,
    draw(c, x, y, e) {
      for (let i = 3; i >= 0; i--) {
        const s = sgn(e.vx), t = e.f * 0.5 + i * 1.7, q = x - s * (i * 58 - 62), k = 1.7 - (i % 2) * 0.24;
        facingX(c, q, y - Math.abs(Math.sin(t)) * 10 - (i % 2) * 8, s, k, () => {
          const h = i % 2 ? '#4a332e' : '#5f4038', d = dk(h, 0.3), leg = (a, ph, col) => { const w = Math.sin(t + ph) * 11; line(INK, 9.4, a, -24, a + w * 0.5, -12, a + w, -1); line(col, 6.4, a, -24, a + w * 0.5, -12, a + w, -1); }; leg(-18, 0, d); leg(18, 2, d); blob(h, -32, -30, -24, -50, 0, -56, 20, -62, 32, -48, 26, -24, -26, -20); leg(-24, 3, h); leg(12, 5, h);
          blob(h, 20, -56, 38, -56, 50, -40, 50, -30, 40, -28, 26, -38); for (const [a, b] of [[-1, dk('#efe0c0', 0.2)], [1, '#efe0c0']]) { X.beginPath(); X.moveTo(30, -54); X.quadraticCurveTo(38 + a * 4, -72, 58 + a * 3, -72); X.quadraticCurveTo(46 + a * 3, -64, 40, -50); X.closePath(); inked(b); } dot('#ff4a1e', 40, -46, 3); dot('#ffe08a', 40.6, -46, 1.4); dot(INK, 47.6, -36, 1.6); line('#ffb060', 1.6, 49, -34, 58, -32); rope(d, 2, 1, [-32, -40, -42, -46, -50, -40 + Math.sin(t) * 5]);
        });
      }
    }
  },
  tusk: { sound: 'dash', dust(e) { FX.sparks(e.x - sgn(e.vx) * 120, e.y - 40 + rnd(-30, 30), 2, ['#fff4e0', '#ffd45c', '#ffa64a'], 9, { g: 0 }); }, draw(c, x, y, e) { glow(c, '#ffd45c', x, y - 44, 190, 0.7); facingX(c, x, y - 44, sgn(e.vx), 1, () => { X.save(); X.globalCompositeOperation = 'lighter'; X.globalAlpha = 0.35; flat('#ffa64a', -330, 0, -60, -44, 130, 0, -60, 44); X.restore(); X.beginPath(); X.moveTo(-118, -26); X.quadraticCurveTo(0, -46, 150, 14); X.quadraticCurveTo(20, 16, -112, 30); X.quadraticCurveTo(-128, 2, -118, -26); X.closePath(); inked(lit('#fff4dc', [-118, -46, 150, 30])); X.beginPath(); X.moveTo(-104, -16); X.quadraticCurveTo(0, -34, 122, 8); X.quadraticCurveTo(0, -20, -104, -6); X.closePath(); X.fillStyle = '#ffffff'; X.fill(); for (const q of [-104, -84, -40]) { X.beginPath(); X.ellipse(q, 1, 5, 28 - (q + 104) * 0.05, 0.05, 0, TAU); inked('#ffd45c'); } gem('#e5304a', -94, 0, 7); }); } }
};
/* The sun, or a whole mountain, falls on the rival. */
class Fall extends Ent {
  constructor(o) { super(Object.assign({ look: 'sun', r: 92, life: 200, vy: 3, seed: 0, H: { d: 9, b: 34, g: 30, ang: -70, heavy: true } }, o)); }
  step() {
    const t = this.owner.foe; this.vy = Math.min(24, this.vy + 0.34); this.y += this.vy; if (this.y < -260 && t.state !== 'dead' && t.state !== 'halo') this.x += clamp(clamp(t.x, STAGE.x1, STAGE.x2) - this.x, -5.4, 5.4);
    if (this.look === 'sun') for (let i = 0; i < 3; i++) FX.ember(this.x, this.y - 30, ['#ffd23a', '#ff7a1e', '#fffbe0'], { w: this.r, h: 40, vy: -4, size: 2.4 }); else FX.puffs(this.x + rnd(-80, 80), this.y - 60, 1, { size: 1.6 });
    if (this.y < -this.r * 0.55) return; this.dead = true; Sound.play('quake', this.x / 900); Sound.play('pillar', this.x / 900); G.shake = Math.max(G.shake, 26); G.boltFlash = 8;
    new Blast(Object.assign({ owner: this.owner, x: this.x, y: -40, r: 290, life: 34, hot: 13, H: { d: 21, b: 64, g: 92, ang: 66, heavy: true, last: true } }, this.boom)); for (const q of [-1, 0, 1]) { FX.puffs(this.x + q * 110, 0, 9, { w: 60, size: 2.2 }); FX.chips(this.x + q * 70, -10, 9, this.look === 'sun' ? ['#ffd23a', '#ff7a1e', '#5a2a1a'] : ['#9a8878', '#6fa04a', '#c9b8a6'], 15); }
  }
  box() { return { x: this.x - this.r, y: this.y - this.r, w: this.r * 2, h: this.r * 2 }; }
  touch(t) { return hyp(t.x - this.x, t.cy - this.y) < this.r + 18; }
  data(t) { return Object.assign({ dir: sideOf(this, t) }, this.H); }
  draw(c, x, y) {
    const t = this.f, r = this.r; X = c; if (FALLS[this.look]) return FALLS[this.look](c, x, y, this);
    if (this.look === 'sun') { glow(c, '#ff8a1e', x, y, r * 2.6, 0.9); for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU + t * 0.02; leaf(i % 2 ? '#ff7a1e' : '#ffc42e', x + Math.cos(a) * r * 0.86, y + Math.sin(a) * r * 0.86, a / D2R, r * (0.5 + 0.12 * Math.sin(t * 0.3 + i * 2)), 19); } ball('#ffb52e', x, y, r); X.globalAlpha = 0.8; for (let i = 0; i < 5; i++) arcLine('#ff7a1e', 7, x, y, r * (0.3 + i * 0.13), t * 0.05 + i * 1.7, t * 0.05 + i * 1.7 + 1.8); X.globalAlpha = 1; dot('#fff6c4', x - r * 0.2, y - r * 0.24, r * 0.36); return; }
    X.save(); X.translate(x, y); X.scale(r / 92, r / 92); blob('#7a6a5e', -104, 34, -70, 78, -20, 96, 34, 90, 82, 66, 104, 26, 60, 8, -60, 10); poly('#8f7d6e', -108, 36, -84, -18, -58, -34, -34, -84, -10, -56, 14, -112, 40, -58, 62, -40, 84, -8, 108, 30, 60, 46, 0, 38, -56, 48); flat('#c9b8a6', -34, -84, -40, -40, -62, 6, -56, -32); flat('#c9b8a6', 14, -112, 8, -60, -14, -4, -8, -54); flat('#5f5148', 40, -58, 44, -18, 70, 26, 62, -36); poly('#ffffff', 14, -112, 26, -86, 18, -90, 10, -82, 4, -90); poly('#ffffff', -34, -84, -26, -70, -34, -72, -42, -66);
    for (const [a, b, q] of [[-82, 22, 17], [-52, 34, 20], [-14, 28, 18], [26, 34, 21], [66, 26, 18], [92, 24, 12], [-32, -4, 12], [46, 0, 13]]) { dot(INK, a, b, q + 2.4); dot('#4f8f3a', a, b, q); dot('#7fc24e', a - 3, b - 4, q * 0.62); } for (const [a, b] of [[-60, 24], [-6, 20], [40, 26], [78, 18]]) glow(c, '#8fffd0', a, b, 16, 0.6 + 0.4 * Math.sin(t * 0.2 + a)); X.restore();
  }
}
/* Lightning, hellfire or discs that keep coming for a while. */
class Barrage extends Ent {
  constructor(o) { super(Object.assign({ kind: 'bolt', life: 150, every: 9, n: 0 }, o)); }
  step() {
    const m = this.owner, t = m.foe, up = t.state !== 'dead' && t.state !== 'halo', end = this.f === this.life - 12; if (this.f < 8 || (this.f % this.every && !end)) return; if (this.f > this.life - 12 && !end) return; this.n++;
    if (this.kind === 'disc') { const a = this.n * 0.9; if (!end) { new Shot({ owner: m, look: 'disc', x: m.x + cosOf(a) * 80, y: m.cy - 30 + sinOf(a) * 60, vx: cosOf(a) * 14, vy: sinOf(a) * 14 - 3, turn: 0.075, r: 20, life: 90, H: { d: 3.8, b: 30, g: 26, ang: 66, stun: 14 } }); Sound.play('chakra', m.pan); } else if (up) { new Shot({ owner: m, look: 'disc', x: m.x, y: m.cy - 90, vx: sgn(t.x - m.x || m.dir) * 9, vy: -6, turn: 0.13, r: 40, size: 2, life: 110, pierce: true, H: { d: 12, b: 60, g: 90, ang: 62, heavy: true, last: true } }); Sound.play('ultimate', m.pan); } return; }
    const x = clamp(up && (this.n % 2 || end) ? t.x + (t.vx + t.kx) * 5 : luck(-430, 430, this.n), STAGE.x1 - 180, STAGE.x2 + 180), s = floorBelow(x, -40), y = s ? 0 : 330;
    if (this.kind === 'bolt') { new VajraStrike({ owner: m, x, y, wide: end ? 2 : 1, pal: ['#ffffff', '#ffe66b', '#4fb7ff'], H: end ? { d: 14, b: 62, g: 92, ang: 78, heavy: true, last: true } : { d: 4.6, b: 34, g: 30, ang: 82, stun: 16, shock: 14 } }); Sound.play(end ? 'thunder' : 'zap', x / 900); G.boltFlash = end ? 8 : 3; G.shake = Math.max(G.shake, end ? 18 : 7); }
    else { new HellPillar({ owner: m, x, y: s ? 0 : Math.min(t.y + 70, 330), dir: m.dir, wide: end ? 1.9 : 0.9, H: end ? { d: 15, b: 62, g: 92, ang: 78, heavy: true, last: true } : { d: 6, b: 40, g: 30, ang: 84, heavy: true } }); Sound.play('pillar', x / 900); G.shake = Math.max(G.shake, end ? 18 : 8); }
  }
}
/* Time stands still for the rival. Every blow is paid out at the end. */
class TimeStop extends Ent {
  constructor(o) { super(Object.assign({ life: 210, front: false, look: 'clock' }, o)); }
  step() {
    const m = this.owner, t = m.foe; this.x = t.x; this.y = t.cy; if (t.state !== 'bound') { if (this.f > 3) this.dead = true; return; }
    if (this.look === 'clock') { if (this.f % 30 === 1) Sound.play('tick', t.pan); if (this.f % 5 === 0) FX.add({ kind: 'glow', x: t.x + rnd(-60, 60), y: t.cy + rnd(-60, 60), life: 24, size: rnd(4, 9), col: '#ffd98a' }); }
    else if (this.f > 16 && this.f % 13 === 0 && this.f < this.life - 14) { strike(m, t, { d: 3.4, b: 0, g: 0, ang: 80, grab: true }, t.x + rnd(-16, 16), t.cy + rnd(-24, 24)); FX.chips(t.x, t.cy, 4, ['#b9b6b0', '#94e64a'], 8); G.shake = Math.max(G.shake, 5); }
    if (this.f === this.life - 6) { strike(m, t, { d: this.look === 'clock' ? 13 : 12, b: 62, g: 92, ang: 58, heavy: true, last: true, grab: true, dir: this.look === 'clock' ? sgn(t.x - m.x || m.dir) : m.dir }, t.x, t.cy); this.dead = true; Sound.play(this.look === 'clock' ? 'shieldBreak' : 'crack', t.pan); FX.ring(t.x, t.cy, '#ffffff', 20, 12, 18, 10); FX.chips(t.x, t.cy, 18, this.look === 'clock' ? ['#fff6dc', '#ecc766'] : ['#b9b6b0', '#8f8c88'], 13); G.shake = Math.max(G.shake, 16); }
  }
  draw(c, x, y) {
    const k = Math.min(1, this.f / 12, (this.life - this.f) / 8); X = c;
    if (this.look === 'clock') { glow(c, '#ffd98a', x, y, 190 * k, 0.5); arcLine(INK, 13, x, y, 98 * k, 0, TAU); arcLine('#ecc766', 8, x, y, 98 * k, 0, TAU); X.globalAlpha = 0.24; dot('#fff6dc', x, y, 92 * k); X.globalAlpha = 1; for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; line('#ecc766', i % 3 ? 3 : 6, x + Math.cos(a) * 78 * k, y + Math.sin(a) * 78 * k, x + Math.cos(a) * 90 * k, y + Math.sin(a) * 90 * k); } const h = -1.57 + (this.f / this.life) * TAU; line(INK, 8, x, y, x + Math.cos(h) * 74 * k, y + Math.sin(h) * 74 * k); line('#fff6dc', 4.6, x, y, x + Math.cos(h) * 74 * k, y + Math.sin(h) * 74 * k); return; }
    for (let i = 0; i < 4; i++) { const s = i % 2 ? 1 : -1, q = Math.sin(clamp((this.f - 10 - i * 3) / 13, 0, 99) * Math.PI) ** 2, b = Math.min(1, this.f / 14) * k, x0 = x + s * (90 + i * 26), hy = y - 90 + i * 22, hx = x0 - s * (20 + 56 * q + i * 10); rope(i < 2 ? '#2f7a3a' : '#3f9a4a', 17, 12, [x0, 30, x0 + s * 24, lerp(30, y + 20, b), x0 + s * 8, lerp(30, y - 50, b), hx, lerp(40, hy, b)]); facingX(c, hx, lerp(40, hy, b), -s, 2.7, () => { blob('#2f7a3a', -8, -5, 2, -8, 12, -6 - 3 * q, 15, -2 - 3 * q, 0, 1); blob('#4fae5a', -8, 5, 2, 7, 11, 5 + 3 * q, 13, 1 + 3 * q, 0, 0); poly('#ffffff', 10, -3 - q, 12, 3, 13, -2 - q); dot('#ffe14a', 3, -4, 2); dot(INK, 3.6, -4, 0.9); }); }
  }
}
/* Ten rays meet in one burning point that hunts the rival. */
class TenRays extends Ent {
  constructor(o) { super(Object.assign({ life: 112, rehit: 7, id: o.owner.atkId, front: true }, o)); }
  step() {
    const m = this.owner, t = m.foe; if (t.state !== 'dead' && t.state !== 'halo') { const dx = t.x - this.x, dy = t.cy - this.y, q = hyp(dx, dy) || 1, v = Math.min(q, 3 + this.f * 0.09); this.x += (dx / q) * v; this.y += (dy / q) * v; } G.shake = Math.max(G.shake, 5); FX.sparks(this.x, this.y, 2, m.god.fx, 10, { g: 0 });
    if (m.state !== 'special' || m.atkId !== this.id) { this.dead = true; return; } if (this.f === this.life - 2) { new Blast({ owner: m, x: this.x, y: this.y, r: 176, life: 26, H: { d: 14, b: 62, g: 92, ang: 60, heavy: true, last: true } }); Sound.play('pillar', this.x / 900); G.shake = Math.max(G.shake, 20); }
  }
  box() { return this.f > 6 ? { x: this.x - 46, y: this.y - 46, w: 92, h: 92 } : null; }
  data(t) { return { d: 1.9, b: 10, ang: 90, set: true, stun: 12, multi: true, dir: sideOf(this, t) }; }
  draw(c, x, y) { const m = this.owner, k = Math.min(1, this.f / 6, (this.life - this.f) / 5); X = c; X.save(); X.globalCompositeOperation = 'lighter'; for (let i = 0; i < 10; i++) { const q = i - 4.5, x0 = m.rx + q * 11, y0 = m.ry - m.h * 0.93 + Math.abs(q) * 1.6, w = (3 + Math.sin(this.f * 0.9 + i)) * k; X.globalAlpha = 0.4; line('#a02aff', w * 3.4, x0, y0, x, y); X.globalAlpha = 0.95; line('#ffb0ff', w, x0, y0, x, y); } X.restore(); glow(c, '#d65aff', x, y, 110 * k, 1); star('#ffffff', x, y, 8, 16, 52 * k, this.f * 0.2); star('#e6a8ff', x, y, 8, 9, 32 * k, -this.f * 0.3); }
}
/* A quiet marker: the place Kronos can step back to. */
class Marker extends Ent {
  constructor(o) { super(Object.assign({ life: 300, front: false }, o)); }
  step() { if (this.owner.at <= 0 || this.owner.ax !== this.x) this.dead = true; }
  draw(c, x, y) { const m = this.owner, k = 0.5 + 0.2 * Math.sin(this.f * 0.2), a = -1.57 + (this.f / this.life) * TAU; X = c; glow(c, '#ffd98a', x, y - 48, 80, k); X.globalAlpha = 0.34; X.save(); X.translate(x, y); X.scale(m.dir, 1); drawGod(c, m.god, m.stance, { t: 20, alt: m.alt, form: m.form }); X.restore(); X.globalAlpha = 0.9; arcLine('#ecc766', 4, x, y - 48, 58, a, 4.71); X.globalAlpha = 1; }
}

/* ---- things carried or ridden while a power runs, drawn in the fighter's own frame ---- */
const wingPair = (f, cols, len, n, spread) => { const w = Math.sin(f.f * 0.42) * 24; for (const [s, k] of [[0.86, 0], [1, 1]]) for (let i = 0; i < n; i++) leaf(k ? cols[i % 2] : dk(cols[i % 2], 0.25), -4 + k * 3, -64, 196 + (k ? 0 : 14) + i * spread - w * (0.5 + i * 0.12), len * s * (1 - i * 0.1), 9 - i * 0.6); };
const RIDES = {
  nike: f => wingPair(f, ['#ffffff', '#ffe9b8'], 74, 6, 13),
  gorgon: f => { const w = Math.sin(f.f * 0.42) * 0.42; for (const k of [0.8, 1]) { X.save(); X.translate(-6, -62); X.rotate(w * k - (1 - k)); poly(k < 1 ? '#7a5a1c' : '#c9962e', 0, 0, -26, -40, -62, -56, -58, -34, -70, -20, -52, -14, -54, 6, -34, -2, -26, 14, -12, 2); for (const [a, b] of [[-62, -56], [-70, -20], [-54, 6]]) line('#ffe08a', 1.8, -4, -4, -26, -34, a, b); X.restore(); } },
  garuda: f => { wingPair(f, ['#ffb02e', '#d6361c'], 86, 6, 13); X.save(); X.translate(12, -22); X.rotate(clamp(f.vy * 0.03, -0.5, 0.5)); for (const a of [168, 180, 192]) leaf('#d6361c', -20, 6, a, 34, 5); blob('#e8a02e', -26, 2, -8, -11, 14, -10, 26, -13, 34, -4, 22, 5, 4, 12, -18, 10); ball('#fff3d8', 32, -10, 8.6); poly('#ffb02e', 38, -13, 51, -6, 38, -3); dot(INK, 35, -11.6, 1.7); poly('#ffd45c', 25, -17, 28, -27, 32, -19, 36, -27, 38, -16); X.restore(); },
  cloud: f => { const t = f.clock * 0.1; for (const [a, b, r] of [[-34, 6, 14], [-16, 2, 18], [6, 0, 20], [28, 4, 15], [42, 8, 9]]) dot(INK, a, b + Math.sin(t + a) * 1.6, r + 2.4); for (const [a, b, r] of [[-34, 6, 14], [-16, 2, 18], [6, 0, 20], [28, 4, 15], [42, 8, 9]]) dot('#e6f1fb', a, b + Math.sin(t + a) * 1.6, r); for (const [a, b, r] of [[-18, -4, 9], [6, -7, 11], [27, -1, 7]]) dot('#ffffff', a, b + Math.sin(t + a) * 1.6, r); },
  pushpaka: f => { glow(X, '#ffcf3a', 0, 6, 90, 0.6); poly('#8a5a14', -54, 0, 54, 0, 42, 16, 0, 24, -42, 16); poly('#ffc93a', -60, -5, 66, -5, 56, 6, -52, 6); flat('#fff0b0', -56, -3.4, 60, -3.4, 58, -1.4, -54, -1.4); for (const q of [-40, -20, 0, 20, 40]) gem(q % 40 ? '#e5304a' : '#35c5e0', q, 11, 3.2); poly('#ffc93a', -54, -5, -62, -40, -46, -26, -42, -5); leaf('#ffe9a8', 60, -3, -52, 26, 6); for (const q of [-30, 0, 30]) glow(X, '#ff8a2a', q, 26 + Math.sin(f.clock * 0.6 + q) * 3, 20, 0.9); },
  chariot: f => { const t = f.clock; glow(X, '#ffb03a', 0, 0, 100, 0.8); X.save(); X.translate(-8, -6); X.rotate(t * 0.2); for (let i = 0; i < 12; i++) leaf(i % 2 ? '#ff7a1e' : '#ffd23a', Math.cos((i / 12) * TAU) * 16, Math.sin((i / 12) * TAU) * 16, i * 30, 12, 4); arcLine(INK, 7.4, 0, 0, 16, 0, TAU); arcLine('#ffc93a', 4.4, 0, 0, 16, 0, TAU); for (let i = 0; i < 6; i++) line('#ffc93a', 2.4, 0, 0, Math.cos((i / 6) * TAU) * 15, Math.sin((i / 6) * TAU) * 15); X.restore(); poly('#ffd23a', -28, -2, 26, -2, 34, -30, 22, -20, -22, -18); X.save(); X.globalCompositeOperation = 'lighter'; X.globalAlpha *= 0.8; for (const q of [0, 1]) { const y = -14 + q * 9, w = Math.sin(t * 0.5 + q * 2) * 5; flat('#ff9a2e', 34, y + 8, 44, y - 8, 62, y - 14, 70, y - 26, 78, y - 12, 70, y - 4, 66, y + 6, 74 + w, y + 20, 64 + w, y + 18, 56, y + 8, 46 - w, y + 22, 40 - w, y + 18); } X.restore(); },
  bull: f => { X.save(); X.globalCompositeOperation = 'lighter'; X.globalAlpha *= 0.5; flat('#ff7a2e', -90, -40, 10, -96, 62, -50, 10, 0); X.restore(); }
};
const drawBulwark = (c, f, x, y) => { if (f.f < 4 || f.f > 31) return; const k = f.f > 7 && f.f < 30 ? 1 : 0.55, d = f.dir; X = c; X.save(); X.translate(x + d * 34, y); X.scale(d, 1); glow(c, '#ffe9a8', 0, 0, 70 * k, 0.8); X.globalAlpha = 0.85 * k; X.beginPath(); X.ellipse(0, 0, 15, 46, 0, -1.7, 1.7); X.lineWidth = 11; X.strokeStyle = INK; X.stroke(); X.lineWidth = 7; X.strokeStyle = '#ffe08a'; X.stroke(); X.lineWidth = 2; X.strokeStyle = '#ffffff'; X.stroke(); X.restore(); };

/* ============================================================================
   14. THE POWERS
   Each god has five: on its own, with a side key, with up, with down, and the ultimate.
   ========================================================================== */
Object.assign(SP, {
  aim: mkPose({ t: -2, a1: 86, a2: 2, w: 90, b1: 34, b2: 82, v: 90, l1: 26, l2: 10, k1: -30, k2: 6 }), loose: mkPose({ t: -8, a1: 88, a2: 0, w: 92, b1: -30, b2: 60, l1: 28, l2: 10, k1: -34, k2: 8 }),
  sing: mkPose({ t: -6, h: -16, a1: 58, a2: 56, w: 158, b1: 78, b2: 50, l1: 12, l2: 6, k1: -16, k2: 6 }), fly: mkPose({ t: 22, a1: 70, a2: 20, w: 110, b1: -60, b2: -10, v: 40, l1: -20, l2: 14, k1: -40, k2: 20 }), ride: mkPose({ t: 6, a1: 76, a2: 26, w: 120, b1: 60, b2: 40, l1: 34, l2: 40, k1: -16, k2: 14 }),
  stompW: mkPose({ t: -8, a1: 150, a2: 30, w: 200, b1: 130, b2: 40, l1: 98, l2: 92, k1: -8, k2: 12 }), stompH: mkPose({ t: 26, a1: 30, a2: 20, w: 40, b1: 40, b2: 20, l1: 34, l2: 40, k1: -30, k2: 34, hy: 3 }),
  spitW: mkPose({ t: -18, h: -22, a1: -30, a2: 60, w: 110, b1: 40, b2: 80, l1: 20, l2: 14, k1: -22, k2: 10 }), spitH: mkPose({ t: 28, h: 12, a1: -56, a2: 40, w: 100, b1: -30, b2: 60, v: 60, l1: 44, l2: 40, k1: -36, k2: 8 }), stare: mkPose({ t: 14, h: 4, a1: -48, a2: 50, w: 40, b1: -30, b2: 60, v: 40, l1: 30, l2: 20, k1: -30, k2: 8 }),
  ruin: mkPose({ t: -4, h: -6, a1: 128, a2: 30, w: 196, b1: 120, b2: 34, v: 190, l1: 22, l2: 6, k1: -26, k2: 6 })
});
const relaxed = m => (m.ground ? m.stance : mkPose(POSES.fall));
const power = (name, desc, cd, o) => Object.assign({ name, desc, cd, len: 36, lift: 4, gravK: 0.35, ai: { min: 60, max: 400, dy: 60 } }, o);
/* Winds up and lets go on frame `at`. */
const cast = (name, desc, cd, at, fire, o = {}) => power(name, desc, cd, Object.assign({
  len: at + 22, pose: (m, f) => (f < at ? ['w', o.wp || SP.throwW, Math.max(4, at - 3)] : ['h', o.hp || SP.throwH, 3]),
  tick(m, f) { if (f === 1 && at > 11) Sound.play('charge', m.pan); if (f < at && f % 3 === 0) FX.ember(m.x + m.dir * 10, m.cy - 10, m.god.fx, { w: 30, h: 30, size: 0.9 }); if (f === at) fire(m); if (o.after) o.after(m, f); }
}, o));
/* A charge along the ground or through the air. */
const rush = (name, desc, cd, o) => {
  const at = o.at || 8, end = o.end || 24, v = o.speed || 17, n = o.n || 1;
  return power(name, desc, cd, Object.assign({
    len: end + 20, lift: 3, pose: (m, f) => (f < at ? ['w', o.wp || SP.ramW, at - 1] : f < end ? ['h', o.spin ? mkPose(Object.assign({}, o.hp, { tw: f * 34 })) : o.hp || SP.ram, 3] : ['r', relaxed(m), 12]),
    tick(m, f) {
      m.edgeHold = !!m.ground; m.armor = !!o.tank && f >= 4 && f < end;
      if (f < at) { m.gravK = 0.15; m.vx *= 0.72; m.vy *= 0.8; if (o.wind) o.wind(m, f); else if (f % 2) FX.ember(m.x - m.dir * 16, m.cy, m.god.fx, { w: 12, h: 30, size: 1 }); }
      if (f === at) { m.sp.up = !!o.lifts && !m.ground && m.pad.h.up ? 1 : 0; Sound.play(o.snd || 'dash', m.pan); FX.puffs(m.x - m.dir * 18, m.y, 6, { dir: -m.dir, size: 1.1 }); G.shake = Math.max(G.shake, 4); if (o.start) o.start(m); }
      if (f >= at && f < end) { m.noGrav = true; m.vx = m.dir * v * (m.sp.up ? 0.76 : 1); m.vy = m.sp.up ? -v * 0.62 : 0; if (f % 2) m.ghost(); if (o.trail) o.trail(m, f); if (o.tank) for (const e of G.ents) if (e.light && e.owner !== m && !e.dead && e.box() && Math.abs(e.x - m.x) < 70 && Math.abs(e.y - m.cy) < 70) e.shatter(m); }
      if (f === end) { m.noGrav = false; m.gravK = 1; m.vx *= 0.36; m.vy *= 0.4; } if (f > at + 5) m.sp.grab = true;
    },
    live(m, f) {
      if (f < at || f >= end || m.sp.hit) return null; const w = o.w || 68, box = { x: o.round ? m.x - w * 0.7 : m.dir > 0 ? m.x - 14 : m.x + 14 - w, y: m.y - m.h - (o.round ? 6 : 0), w: o.round ? w * 1.4 : w, h: m.h + (o.round ? 6 : -4) }, k = (end - at) / n, win = Math.min(n - 1, Math.floor((f - at) / k));
      return win < n - 1 ? { box, win, H: { d: o.sting || 1.6, b: (v / LAUNCH) * 0.62, ang: 18, set: true, lift: true, stun: Math.ceil(k) + 8, multi: true, melee: true } } : { box, win, H: Object.assign({ heavy: true, melee: true }, o.H) };
    },
    onHit(m, t, r) { if (o.through || n > 1) return; m.sp.hit = 1; m.f = end - 1; m.vx = -m.dir * 3.4; m.noGrav = false; if (!m.ground) m.vy = -4; },
    ai: { min: 80, max: v * (end - at) * 0.9, dy: 46, dash: true }
  }, o));
};
/* Straight up, or up and forward, hitting on the way. */
const rise = (name, desc, cd, o) => {
  const at = o.at || 5, v = o.v || 17.5, n = o.n || 1;
  return power(name, desc, cd, Object.assign({
    len: 80, lift: 0, gravK: 0.15, pose: (m, f) => (f < at ? ['w', o.wp || SP.leapW, at] : ['h', o.spin ? mkPose(Object.assign({}, o.hp || SP.leapU, { tw: f * 32 })) : o.hp || SP.leapU, 4]),
    tick(m, f) {
      if (f < at) { m.vx *= 0.8; return; }
      if (f === at) { m.ground = null; m.edgeHold = false; m.gravK = 1; m.noGrav = false; m.kx = m.ky = 0; m.vy = -v * Math.sqrt(m.god.grav / 0.56); m.vx = m.dir * (o.vx || 0); m.sq = -0.26; Sound.play(o.snd || 'leap', m.pan); FX.puffs(m.x, m.y, 9, { w: 26, size: 1.2 }); FX.ring(m.x, m.y, m.god.fx[1], 12, 6, 15, 6); if (o.start) o.start(m); }
      m.vx = approach(m.vx, m.pad.x * (o.air || 7) + m.dir * (o.vx || 0) * 0.5, 0.55); if (f % 3 === 0) m.ghost(); if (o.trail) o.trail(m, f);
      m.sp.grab = m.vy > -3; if (f > at + 5 && m.vy > 1) m.neutral();
    },
    live(m, f) {
      const i = f - at, last = o.last || 18; if (i < 0 || i > last) return null; const w = o.w || 84, win = Math.min(n - 1, Math.floor((i * n) / (last + 1))), box = { x: m.x - w / 2, y: m.y - m.h - 22, w, h: m.h + 30 };
      return win < n - 1 ? { box, win, H: { d: o.sting || 1.6, b: 64, ang: 84, set: true, lift: true, stun: 14, multi: true, melee: true } } : { box, win, H: Object.assign({ d: 8, b: 46, g: 66, ang: 78, heavy: true, melee: true }, o.H) };
    },
    ai: { min: 0, max: 70, dy: 40, up: 210 }
  }, o));
};
/* Free flight for a while. Attack, dodge or the jump key ends it early. */
const glide = (name, desc, cd, o) => power(name, desc, cd, Object.assign({
  kind: 'glide',
  len: (o.time || 52) + 6, lift: 0, gravK: 0, pose: (m, f) => (f < 5 ? ['w', SP.leapW, 5] : ['h', o.hp || SP.fly, 6]),
  tick(m, f) {
    const p = m.pad, v = o.v || 9; if (f < 5) { m.vx *= 0.7; m.vy *= 0.6; return; }
    if (f === 5) { m.ground = null; m.edgeHold = false; m.kx = m.ky = 0; m.vy = -11; Sound.play(o.snd || 'leap', m.pan); FX.ring(m.x, m.y, m.god.fx[1], 12, 6, 15, 6); FX.puffs(m.x, m.y, 7, { w: 26 }); p.b.up = p.b.atk = p.b.shd = 0; }
    m.noGrav = true; m.vx = approach(m.vx, p.x * v, 0.8); m.vy = approach(m.vy, (p.h.down - p.h.up) * v * 0.72 - 1.5 - (f < 16 ? 5 : 0), 0.7); if (p.x) m.dir = p.x; if (f % 4 === 0) m.ghost(); if (o.trail) o.trail(m, f);
    m.sp.grab = f > 14; if (f > 13 && (p.b.atk > 0 || p.b.shd > 0 || p.b.up > 0)) { m.noGrav = false; m.neutral(); }
  },
  live(m, f) { return f > 5 && f < (o.hot || 18) ? { box: { x: m.x - 40, y: m.y - m.h - 8, w: 80, h: m.h + 26 }, win: 0, H: Object.assign({ d: 6, b: 48, g: 50, ang: 70, heavy: true, melee: true }, o.H) } : null; },
  land(m) { if (m.f > 12) { m.noGrav = false; m.neutral(); } else m.ground = null; },
  ai: { min: 0, max: 0, dy: -1 }
}, o));
/* Vanishes and appears again a step away, in the direction that is held. */
const blink = (name, desc, cd, o) => power(name, desc, cd, Object.assign({
  kind: 'blink',
  len: 34, lift: 1, gravK: 0.1, pose: (m, f) => (f < 9 ? ['w', SP.roarW, 7] : f < 24 ? ['h', SP.roarH, 3] : ['r', relaxed(m), 8]),
  tick(m, f) {
    const p = m.pad; if (f < 9) { m.vx *= 0.7; m.vy *= 0.6; if (o.wind) o.wind(m, f); return; }
    if (f === 9) {
      let dx = p.x, dy = p.h.down - p.h.up; if (!dx && !dy) dy = -1; const q = hyp(dx, dy), n = 21; FX.ring(m.x, m.cy, m.god.fx[1], 40, -3, 12, 6); if (o.out) o.out(m);
      for (let i = 0; i < n; i++) { const x = m.x + (dx / q) * 12, y = m.y + (dy / q) * 12; if (y < Math.min(m.y, CEILING)) break; if (x + m.hw > STAGE.x1 && x - m.hw < STAGE.x2 && y > 0.5 && y - m.h < STAGE.bottom) break; m.x = x; m.y = y; }
      m.px = m.x; m.py = m.y; m.ground = null; m.edgeHold = false; m.noGrav = true; m.vx = m.vy = m.kx = m.ky = 0; m.inv = Math.max(m.inv, 8); if (dx) m.dir = dx; Sound.play(o.snd || 'dodge', m.pan); m.sp.grab = true;
      new Blast(Object.assign({ owner: m, x: m.x, y: m.cy, r: 84, H: Object.assign({ d: 7.5, b: 46, g: 64, ang: 64, heavy: true }, o.H) }, o.boom));
    }
    if (f === 15) { m.noGrav = false; m.gravK = 1; m.vy = -3; } if (f > 24 && !m.ground) m.neutral();
  }, ai: { min: 150, max: 260, dy: 60 }
}, o));
/* Down through the air, or a stamp on the spot, and the ground answers. */
const quake = (name, desc, cd, o) => {
  const boom = m => { m.sp.phase = 2; m.noGrav = false; m.vx = 0; m.f = 100; m.spLen = 124; m.sq = 0.34; new GroundQuake({ owner: m, x: m.x, y: m.y, R: o.R || 196, H: o.H }); Sound.play('quake', m.pan); if (o.snd) Sound.play(o.snd, m.pan); G.shake = Math.max(G.shake, 14); };
  return power(name, desc, cd, Object.assign({
    len: 99, lift: 2, gravK: 0.2, pose: m => (m.sp.phase === 2 ? ['e', o.ep || SP.stompH, 3] : m.sp.phase === 1 ? ['d', SP.leapD, 4] : ['w', o.wp || SP.stompW, 9]),
    tick(m, f) {
      const s = m.sp; if (s.phase === 2) return;
      if (!s.phase) { if (m.ground && !o.hop) { if (f === 15) boom(m); return; } if (f === 5) { m.ground = null; m.edgeHold = false; m.vy = o.hop && f < 8 ? -13 : -3; m.gravK = 1; m.seen.clear(); Sound.play('jump', m.pan); } if (f >= 17) { s.phase = 1; m.noGrav = true; m.vx = 0; Sound.play('swingBig', m.pan); } return; }
      m.vy = 27; m.vx = 0; m.ghost(); FX.sparks(m.x + rnd(-20, 20), m.y - 20, 2, m.god.fx, 8, { ang: -Math.PI / 2, spread: 0.3, g: 0 }); if (!floorBelow(m.x, m.y - 60)) { m.noGrav = false; m.vy = 6; m.neutral(); }
    },
    land(m) { if (m.sp.phase === 1) boom(m); else if (!m.sp.phase && m.f < 6) m.ground = null; else m.neutral(); },
    live(m) { return m.sp.phase === 1 ? { box: { x: m.x - 38, y: m.y - m.h, w: 76, h: m.h + 14 }, win: 1, H: { d: 11, b: 34, g: 84, ang: -72, heavy: true, melee: true, spike: true } } : null; },
    ai: { min: 0, max: (o.R || 196) * 0.8, dy: 40, up: 60, air: 150 }
  }, o));
};
/* A grab that no shield stops. done runs on the captured rival. */
const seize = (name, desc, cd, o) => power(name, desc, cd, Object.assign({
  len: 46, lift: 3, gravK: 0.3, pose: (m, f) => (f < 11 && !m.sp.got ? ['w', POSES_FULL.grabW, 8] : m.sp.got ? o.hold(m) : f < 24 ? ['h', POSES_FULL.grab, 3] : ['r', relaxed(m), 14]),
  tick(m, f) {
    const t = m.foe, s = m.sp; if (s.got) { s.t++; if (t.state !== 'bound' && !s.over) { m.neutral(); return; } o.done(m, t, s); if (t.state === 'bound') clearRock(t); return; }
    if (f === 9) { m.vx = m.dir * 9; Sound.play('swingBig', m.pan); }
    if (f < 11 || f > 17 || !t.hittable() || t.state === 'ledge' || t.state === 'climb' || t.state === 'held') return; const d = (t.x - m.x) * m.dir; if (d < -10 || d > o.reach || Math.abs(t.y - m.y) > 60) return;
    s.got = 1; s.t = 0; s.over = 0; m.vx = 0; m.vy = 0; m.noGrav = !m.ground; m.spLen = 200; t.holdStill(SEIZED, 90); t.dir = -m.dir; Sound.play('grab', m.pan); FX.ring(t.x, t.cy, '#ffffff', 12, 5, 10, 5); G.freeze = Math.max(G.freeze, 4);
  }, ai: { min: 0, max: o.reach * 0.9, dy: 44 }
}, o));
const POSES_FULL = { grabW: mkPose(POSES.grabW), grab: mkPose(POSES.grab), hold: mkPose(POSES.hold), tossU: mkPose(POSES.tossU), tossB: mkPose(POSES.tossB), tossF: mkPose(POSES.tossF) };
/* The ultimate of the close fighters: catch the rival, strike a dozen times from every side, then finish. */
const frenzy = (name, desc, o) => power(name, desc, 0, Object.assign({
  len: 50, lift: 4, gravK: 0, pose: (m, f) => (m.sp.got ? (m.sp.t > 64 ? ['z', STRIKES[o.end].h, 3] : ['s' + Math.floor(m.sp.t / 5), STRIKES[o.moves[Math.floor(m.sp.t / 5) % o.moves.length]].h, 3]) : f < 10 ? ['w', SP.ramW, 8] : f < 30 ? ['h', SP.ram, 3] : ['r', relaxed(m), 14]),
  tick(m, f) {
    const s = m.sp, t = m.foe; m.noGrav = f < 31 || !!s.got;
    if (!s.got) { if (f < 10) { m.vx *= 0.7; m.vy *= 0.6; } else if (f < 30) { m.edgeHold = !!m.ground; m.vx = Math.abs(m.x) > STAGE.x2 + 230 && m.x * m.dir > 0 ? 0 : m.dir * 25; m.vy = clamp((t.y - m.y) * 0.16, -9, 9); if (m.vy < -1) m.ground = null; m.ghost(); FX.ember(m.x, m.cy, m.god.fx, { w: 26, h: 44, size: 1.6 }); } else if (f === 30) m.vx *= 0.3; if (f === 10) Sound.play('dash', m.pan); return; }
    s.t++; m.vx = m.vy = 0; m.inv = 5; m.ground = null; if (s.t < 64) t.x += clamp(clamp(t.x, STAGE.x1, STAGE.x2) - t.x, -12, 12);
    if (s.t < 64) { if (s.t % 5 === 0) { const q = s.t / 5; m.dir = q % 2 ? 1 : -1; m.x = t.x - m.dir * (52 + (q % 3) * 10); m.y = t.y + ((q % 4) - 1.5) * 9; m.ghost(); FX.swipes.push({ owner: m, f: 0, cols: m.god.fx, r: 104, th: 28, cy: -50, len: 9, a0: q % 2 ? 210 : 20, a1: q % 2 ? 20 : 200 }); strike(m, t, { d: o.sting, b: 0, g: 0, ang: 50, melee: true }, t.x + rnd(-14, 14), t.cy + rnd(-26, 26)); G.shake = Math.max(G.shake, 5); } return; }
    if (s.t === 64) { m.dir = s.way; m.x = t.x - m.dir * 58; m.y = t.y; Sound.play('charge', m.pan); FX.ring(t.x, t.cy, m.god.fx[1], 120, -8, 12, 8); }
    if (s.t === 76) { strike(m, t, { d: o.last, b: 64, g: 94, ang: 42, heavy: true, melee: true, last: true, dir: m.dir }, t.x, t.cy); G.shake = Math.max(G.shake, 20); FX.ring(t.x, t.cy, '#ffffff', 20, 14, 18, 12); FX.sparks(t.x, t.cy, 40, m.god.fx, 20, { g: 0 }); }
    if (s.t >= 92) { m.noGrav = false; m.gravK = 1; m.neutral(); }
  },
  live(m, f) { return !m.sp.got && f >= 10 && f < 30 ? { box: { x: m.dir > 0 ? m.x - 20 : m.x - 70, y: m.y - m.h - 10, w: 90, h: m.h + 20 }, win: 0, H: { d: 4, b: 0, ang: 80, set: true, stun: 10, heavy: true, melee: true } } : null; },
  onHit(m, t, r) { if (r === 'shield') { m.f = 30; m.vx = -m.dir * 4; return; } m.sp.got = 1; m.sp.t = 0; m.sp.way = m.dir; m.spLen = 400; t.holdStill(SEIZED, 130); if (t.y > -40) t.y = -40; },
  ai: { min: 0, max: 380, dy: 120, dash: true }
}, o));
/* Calls something down or across the field. */
const summon = (name, desc, make, o = {}) => power(name, desc, 0, Object.assign({
  len: 60, lift: 6, gravK: 0.1, pose: (m, f) => (f < 40 ? ['w', o.wp || SP.raise, 8] : ['r', relaxed(m), 14]),
  tick(m, f) { m.vx *= 0.8; if (f < 36) { m.vy = Math.min(m.vy, 1); FX.ember(m.x, m.cy, m.god.fx, { w: 40, h: 60, size: 1.4 }); if (f % 6 === 0) FX.ring(m.x, m.cy, m.god.fx[1], 20, 9, 12, 5); } if (f === 8) make(m); }, ai: { min: 0, max: 1200, dy: 900 }
}, o));
const across = (look, o) => m => new Stampede(Object.assign({ owner: m, look, x: -m.dir * 980, y: 0, vx: m.dir * 21 }, o));
const rideShow = kind => ({ under(f) { if (f.f > 4) RIDES[kind](f); } });

const KIT = {
  zeus: [
    Object.assign(SPECIALS.zeus, { name: 'Thunderbolt', desc: 'Hurls a bolt that flies straight across the field and stuns.', cd: 80 }),
    rush('Lightning Dash', 'Becomes lightning and passes straight through.', 90, { at: 7, end: 18, speed: 23, through: true, snd: 'zap', H: { d: 8, b: 44, g: 70, ang: 50, shock: 14 }, trail(m) { FX.arcs(m.x, m.cy, 2, 60, ['#ffffff', '#4fb7ff'], 9); } }),
    power('Sky Zip', 'Rides a spark in any direction you hold.', 45, {
      len: 40, lift: 0, gravK: 0.1, pose: (m, f) => (f < 6 ? ['w', SP.leapW, 5] : f < 18 ? ['h', SP.leapU, 2] : ['r', relaxed(m), 10]),
      tick(m, f) { const p = m.pad; if (f < 6) { m.vx *= 0.7; return; } if (f === 6) { const dx = p.x, dy = p.x && !p.h.up ? (p.h.down ? 1 : 0) : -1, q = hyp(dx, dy); m.sp.vx = (dx / q) * 23; m.sp.vy = (dy / q) * 23; if (m.sp.vy < 0) { m.ground = null; m.edgeHold = false; } m.kx = m.ky = 0; if (dx) m.dir = dx; Sound.play('zap', m.pan); FX.arcs(m.x, m.cy, 7, 80, ['#ffffff', '#4fb7ff'], 10); } if (f < 17) { m.noGrav = true; m.vx = m.sp.vx; m.vy = m.sp.vy; m.ghost(); FX.arcs(m.x, m.cy, 1, 50, ['#ffffff', '#ffe66b'], 8); } if (f === 17) { m.noGrav = false; m.gravK = 1; m.vx *= 0.3; m.vy *= 0.3; } m.sp.grab = f > 12; if (f > 24 && !m.ground) m.neutral(); },
      live: (m, f) => (f >= 6 && f < 17 ? { box: { x: m.x - 36, y: m.y - m.h - 8, w: 72, h: m.h + 12 }, win: 0, H: { d: 7, b: 48, g: 58, ang: 72, heavy: true, melee: true, shock: 12 } } : null), ai: { min: 0, max: 60, dy: 40, up: 220 }
    }),
    cast('Thunder Crown', 'A ring of lightning crackles around you and throws everyone off.', 175, 10, m => { new Blast({ owner: m, x: m.x, y: m.cy, r: 102, life: 28, hot: 20, n: 4, rehit: 4, sting: 1.6, follow: true, H: { d: 5, b: 50, g: 62, ang: 58, heavy: true, shock: 16 } }); Sound.play('thunder', m.pan); FX.arcs(m.x, m.cy, 14, 120, ['#ffffff', '#4fb7ff', '#ffe66b'], 18); }, { len: 42, wp: SP.roarW, hp: SP.ruin, ai: { min: 0, max: 115, dy: 90 } }),
    summon('Storm of Olympus', 'The sky opens and lightning hunts your rival.', m => new Barrage({ owner: m, kind: 'bolt', x: 0, y: 0, life: 150, every: 11 }))
  ],
  poseidon: [
    Object.assign(SPECIALS.poseidon, { name: 'Tidal Surge', desc: 'A wave carries your rival away and tosses them up.', cd: 110 }),
    cast('Trident Throw', 'The trident pierces everything in its path.', 85, 12, m => { new Shot({ owner: m, look: 'trident', x: m.x + m.dir * 50, y: m.y - m.h * 0.6, vx: m.dir * 19, r: 22, life: 44, pierce: true, weapon: true, H: { d: 9.5, b: 36, g: 60, ang: 40, heavy: true } }); Sound.play('swingBig', m.pan); m.vx = -m.dir * 3; }, { ai: { min: 120, max: 640, dy: 48 } }),
    rise('Geyser', 'A pillar of water shoots you into the sky.', 50, { v: 20.5, n: 4, sting: 1.4, snd: 'wave', H: { d: 5, b: 52, g: 58, ang: 84 }, hp: SP.raise, start(m) { new HellPillar({ owner: m, x: m.x, y: m.y + 4, dir: m.dir, pal: SEAWATER, wide: 0.7, H: { d: 3, b: 60, g: 20, ang: 88 } }); }, trail(m) { for (let i = 0; i < 3; i++) FX.add({ kind: 'drop', x: m.x + rnd(-24, 24), y: m.y + rnd(0, 30), vx: rnd(-3, 3), vy: rnd(-3, 4), g: 0.3, life: 26, size: rnd(2, 6), col: pick(SEAWATER) }); } }),
    cast('Whirlpool', 'Opens a whirlpool that drags your rival in.', 260, 13, m => { const x = clamp(m.x + m.dir * 130, STAGE.x1 + 30, STAGE.x2 - 30), s = floorBelow(x, m.y - 30) || STAGE.floor; new Whirlpool({ owner: m, x, y: s.y }); Sound.play('wave', m.pan); }, { wp: SP.raise, hp: SP.plant, ai: { min: 60, max: 230, dy: 70 } }),
    summon('Great Flood', 'The sea itself crosses the field.', across('flood', { w: 230, h: 230 }))
  ],
  athena: [
    cast('Owl Strike', 'Her owl hunts your rival down.', 118, 12, m => { new Shot({ owner: m, look: 'owl', x: m.x + m.dir * 44, y: m.y - m.h * 0.8, vx: m.dir * 9.5, vy: -1, turn: 0.07, r: 20, life: 120, H: { d: 7, b: 40, g: 54, ang: 56, heavy: true } }); Sound.play('chakra', m.pan); }, { can: m => ownCount(m, Shot) < 2, ai: { min: 140, max: 700, dy: 260 } }),
    rush('Phalanx Rush', 'Charges behind a shield that shrugs off arrows and blows.', 110, { at: 10, end: 30, speed: 14.5, tank: true, wp: STRIKES.dashBash.w, hp: STRIKES.dashBash.h, H: { d: 9, b: 46, g: 72, ang: 44 }, trail(m) { FX.sparks(m.x + m.dir * 36, m.cy + rnd(-30, 30), 1, ['#ffffff', '#ffe9a8'], 7, { g: 0 }); }, over: drawBulwark }),
    glide('Wings of Nike', 'Victory lends you her wings. Steer freely.', 60, Object.assign({ v: 9.4, time: 50, snd: 'aegis' }, rideShow('nike'))),
    Object.assign(SPECIALS.athena, { name: 'Aegis', desc: 'Raise the shield: blows are answered and shots are sent back.', cd: 120 }),
    summon('Phalanx of Athens', 'An army of golden spears sweeps the field.', across('phalanx', { w: 250, h: 140 }))
  ],
  apollo: [
    power('Sun Arrow', 'Hold to draw the bow further. Aim with up and down.', 34, {
      len: 38, lift: 3, gravK: 0.25, pose: (m, f) => { const a = m.pad.h.up ? 36 : m.pad.h.down && !m.ground ? -30 : 0, b = f < 15 ? SP.aim : SP.loose; return [f < 15 ? 'w' : 'h', Object.assign({}, b, { a1: b.a1 + a, w: b.w + a, b1: b.b1 + a * 0.6, h: -a * 0.4 }), f < 15 ? 8 : 2]; },
      tick(m, f) {
        const s = m.sp; if (f === 1) { s.q = 0; Sound.play('charge', m.pan); } if (f === 13 && m.pad.h.spc && s.q < 40) { m.f--; s.q++; if (!m.ground) m.gravK = 0.5; if (s.q % 4 === 0) FX.sparks(m.x + m.dir * 40, m.y - m.h * 0.7, 2, ['#fffbe0', '#ffd23a'], 3 + s.q * 0.1, { g: 0 }); if (s.q === 40) { Sound.play('ready', m.pan); m.flash = 4; m.flashCol = '#ffd23a'; } return; }
        if (f !== 15) return; const up = m.pad.h.up, down = m.pad.h.down && !m.ground, q = s.q / 40, v = 17 + q * 11, cx = up || down ? 0.82 : 1, cy = up ? -0.57 : down ? 0.57 : 0; new Shot({ owner: m, look: 'arrow', x: m.x + m.dir * 46, y: m.y - m.h * 0.68, vx: m.dir * v * cx, vy: v * cy, r: 15, size: 1 + q * 0.7, life: 62, pierce: q >= 1, H: { d: 8 + q * 8, b: 31 + q * 12, g: 46 + q * 38, ang: 38, heavy: q > 0.4 } }); Sound.play('zap', m.pan); m.vx = -m.dir * (2 + q * 4);
      }, ai: { min: 150, max: 760, dy: 60, charge: 34 }
    }),
    cast('Sunburst Disc', 'A small sun that bounces along the ground.', 95, 11, m => { new Shot({ owner: m, look: 'sun', x: m.x + m.dir * 40, y: m.y - m.h * 0.7, vx: m.dir * 10.5, vy: -4, g: 0.42, hops: 4, r: 25, life: 130, H: { d: 10, b: 44, g: 66, ang: 60, heavy: true } }); Sound.play('fire', m.pan); }, { ai: { min: 100, max: 460, dy: 90 } }),
    glide('Sun Chariot', 'Two horses of fire carry you anywhere.', 60, Object.assign({ v: 10.4, time: 44, hp: SP.ride, hot: 40, snd: 'fire', H: { d: 7, b: 48, g: 54, ang: 68 }, trail(m) { FX.ember(m.x - m.dir * 24, m.y - 4, ['#ffd23a', '#ff7a1e'], { w: 20, h: 10, size: 1.5 }); } }, rideShow('chariot'))),
    power('Healing Hymn', 'Sing to heal your wounds. A blow breaks the song.', 420, { len: 76, lift: 2, gravK: 0.4, pose: () => ['w', SP.sing, 10], tick(m, f) { if (f === 1) Sound.play('heal', m.pan); m.vx *= 0.8; if (f > 10 && f % 8 === 0) { m.dmg = Math.max(0, m.dmg - 2); m.hudKick = 5; FX.add({ kind: 'leaf', x: m.x + rnd(-40, 40), y: m.y - rnd(10, 60), vx: rnd(-0.5, 0.5), vy: -1.6, life: 40, size: rnd(4, 7), rot: rnd(TAU), vr: 0.05, col: pick(['#ffe27a', '#b8ff9a']) }); FX.ring(m.x, m.cy, '#ffe9a8', 20, 5, 16, 4); } }, ai: { self: 'heal' } }),
    summon('Chariot of the Sun', 'The sun leaves its path and falls on the field.', m => new Fall({ owner: m, look: 'sun', x: clamp(m.foe.x, STAGE.x1, STAGE.x2), y: -900 }))
  ],
  hades: [
    Object.assign(SPECIALS.hades, { name: 'Hellfire Pillar', desc: 'The ground cracks open ahead of you and hell comes through.', cd: 125 }),
    power('Soul Chain', 'A long chain that drags your rival to you.', 130, { len: 60, lift: 3, gravK: 0.2, pose: (m, f) => (f < 13 ? ['w', SP.throwW, 9] : ['h', SP.throwH, 3]), tick(m, f) { if (f === 14) { new Hook({ owner: m, look: 'chain', x: m.x + m.dir * 30, y: m.y - m.h * 0.6, max: 330 }); Sound.play('chain', m.pan); } }, ai: { min: 90, max: 330, dy: 46 } }),
    blink('Shadow Step', 'Sink into the dark and rise somewhere else.', 60, { wind(m) { FX.add({ kind: 'puff', x: m.x + rnd(-26, 26), y: m.y - rnd(0, 80), vy: -1, life: 26, size: rnd(9, 17), col: '#2a1a3a', a: 0.8 }); }, out(m) { for (let i = 0; i < 12; i++) FX.add({ kind: 'puff', x: m.x + rnd(-26, 26), y: m.y - rnd(0, 90), vx: rnd(-2, 2), vy: rnd(-3, 0), life: 34, size: rnd(9, 18), col: '#2a1a3a', a: 0.8 }); }, boom: { cols: ['#e8d8ff', '#8a5aff', '#2a1a3a'] } }),
    cast('Grasping Dead', 'Hands wait in the ground and hold whoever steps on them.', 260, 14, m => { const x = m.x + m.dir * 96, s = floorBelow(x, m.y - 20); if (!s) { m.c3 = 30; return; } new Grasp({ owner: m, x, y: s.y }); Sound.play('fire', m.pan); }, { wp: SP.raise, hp: SP.plant, can: m => ownCount(m, Grasp) < 1, ai: { min: 60, max: 260, dy: 60, self: 'trap' } }),
    summon('Gates of Tartarus', 'The gates open and hellfire hunts your rival.', m => new Barrage({ owner: m, kind: 'pillar', x: 0, y: 0, life: 150, every: 15 }), { wp: SP.ruin })
  ],
  ares: [
    cast('Spear Throw', 'A heavy spear. Hold up to throw it high.', 80, 12, m => { const u = m.pad.h.up || m.foe.y < m.y - 120; new Shot({ owner: m, look: 'spear', x: m.x + m.dir * 44, y: m.y - m.h * 0.75, vx: m.dir * (u ? 12 : 17), vy: u ? -10 : -2.6, g: 0.3, r: 20, life: 90, H: { d: 10, b: 38, g: 66, ang: 42, heavy: true } }); Sound.play('swingBig', m.pan); }, { ai: { min: 130, max: 520, dy: 90, up: 180 } }),
    Object.assign(SPECIALS.ares, { name: 'War Charge', desc: 'Runs through blows and shots and rams whoever is left.', cd: 115 }),
    rise('Rising Blade', 'A spinning cut that climbs.', 45, { v: 17.8, vx: 3, n: 3, sting: 2.4, w: 104, spin: true, hp: STRIKES.dual.h, snd: 'swingBig', H: { d: 5.5, b: 50, g: 74, ang: 74 }, trail(m) { FX.sparks(m.x, m.cy, 2, ['#ffffff', '#ff5a40'], 10, { g: 0 }); } }),
    power('Blood Rage', 'For five seconds you hit harder and move faster.', 780, { len: 34, lift: 2, pose: (m, f) => (f < 12 ? ['w', SP.roarW, 9] : ['h', SP.roarH, 3]), tick(m, f) { if (f === 12) { m.rage = 320; Sound.play('roar', m.pan); G.shake = Math.max(G.shake, 9); FX.ring(m.x, m.cy, '#ff3a2e', 14, 10, 18, 10); FX.word(m.x, m.y - m.h - 18, 'Rage', '#ff5a40'); } }, ai: { self: 'buff' } }),
    frenzy('Fury of War', 'Catch your rival and cut from every side.', { sting: 1.9, last: 13, end: 'dual', moves: ['slashDown', 'slashFar', 'slashUp', 'dual', 'slashSide'] })
  ],
  medusa: [
    cast('Venom Spit', 'Poisons on contact and leaves a puddle behind.', 100, 12, m => { new Shot({ owner: m, look: 'venom', x: m.x + m.dir * 30, y: m.y - m.h * 0.86, vx: m.dir * 11.5, vy: -5.4, g: 0.4, r: 21, life: 90, pool: true, H: { d: 7, b: 30, g: 30, ang: 50, stun: 16, venom: 240 } }); Sound.play('spit', m.pan); }, { wp: SP.spitW, hp: SP.spitH, ai: { min: 90, max: 380, dy: 90 } }),
    power('Serpent Lash', 'A snake strikes far ahead. Its bite is venom.', 85, { len: 44, lift: 3, gravK: 0.25, pose: (m, f) => (f < 9 ? ['w', SP.ramW, 7] : ['h', SP.throwH, 3]), tick(m, f) { if (f === 9) { new Hook({ owner: m, look: 'snake', drag: false, max: 230, pace: 30, x: m.x + m.dir * 30, y: m.y - m.h * 0.6, H: { d: 9.5, b: 40, g: 58, ang: 48, heavy: true, venom: 96 } }); Sound.play('spit', m.pan); } }, ai: { min: 60, max: 235, dy: 44 } }),
    glide('Gorgon Wings', 'Golden wings beat against the air.', 60, Object.assign({ v: 8.8, time: 48 }, rideShow('gorgon'))),
    cast('Stone Gaze', 'Whoever looks back at you turns to stone.', 190, 15, m => { new Gaze({ owner: m, x: m.x + m.dir * 16, y: m.y - m.h * 0.88, dir: m.dir }); Sound.play('stone', m.pan); G.shake = Math.max(G.shake, 5); }, { len: 44, wp: SP.roarW, hp: SP.stare, ai: { min: 30, max: 225, dy: 70 } }),
    summon('Eyes of the Gorgon', 'Your rival turns to stone, and the serpents feed.', m => { const t = m.foe; if (t.state === 'dead' || t.state === 'halo') return; t.neutral(); t.holdStill(STATUE, 120); if (t.y > 0) t.y = -30; new TimeStop({ owner: m, look: 'snakes', x: t.x, y: t.cy, life: 112 }); Sound.play('stone', t.pan); }, { len: 100, wp: SP.stare, pose: (m, f) => (f < 90 ? ['w', SP.stare, 8] : ['r', relaxed(m), 10]) })
  ],
  kronos: [
    cast('Sands of Time', 'A slow swirl of sand that makes your rival sluggish.', 130, 13, m => { new Shot({ owner: m, look: 'sand', x: m.x + m.dir * 50, y: m.y - m.h * 0.5, vx: m.dir * 6, r: 30, life: 96, pierce: true, light: false, H: { d: 7, b: 38, g: 42, ang: 62, slow: 170 } }); Sound.play('tick', m.pan); }, { wp: SP.raise, hp: SP.plant, ai: { min: 90, max: 460, dy: 60 } }),
    cast("Reaper's Arc", 'The scythe spins out and comes back.', 100, 11, m => { new Shot({ owner: m, look: 'scythe', x: m.x + m.dir * 50, y: m.y - m.h * 0.55, vx: m.dir * 18, r: 34, brake: 0.5, comes: true, weapon: true, life: 170, H: { d: 7.5, b: 40, g: 60, ang: 58, heavy: true } }); Sound.play('chakra', m.pan); }, { can: m => !G.ents.some(e => e.weapon && e.owner === m && !e.dead), wp: STRIKES.slashSide.w, hp: STRIKES.slashSide.h, ai: { min: 80, max: 330, dy: 70 } }),
    blink('Time Slip', 'Skip a moment and stand somewhere else.', 60, { snd: 'tick', H: { slow: 80 }, wind(m) { FX.ember(m.x, m.cy, ['#ffd98a', '#fff6dc'], { w: 34, h: 50, size: 1.2 }); } }),
    power('Rewind', 'Mark this moment. Use it again to return, with your wounds undone.', 300, {
      len: 24, lift: 2, gravK: 0.2, pose: () => ['w', SP.raise, 5],
      tick(m, f) { if (f !== 7) return; if (m.at > 0) { FX.ring(m.x, m.cy, '#ffd98a', 70, -4, 16, 8); m.x = m.px = m.ax; m.y = m.py = m.ay; m.ground = null; m.vx = m.vy = m.kx = m.ky = 0; m.dmg = Math.max(m.ad, m.dmg - 16); m.at = 0; m.inv = Math.max(m.inv, 16); m.hudKick = 12; m.sp.grab = true; Sound.play('heal', m.pan); FX.ring(m.x, m.cy, '#ffffff', 14, 9, 16, 8); FX.sparks(m.x, m.cy, 24, ['#fff6dc', '#ffd98a'], 12, { g: 0 }); FX.word(m.x, m.y - m.h - 16, 'Rewind', '#ffd98a'); } else { m.at = 300; m.ax = m.x; m.ay = Math.min(m.y, 0); m.ad = m.dmg; m.c3 = 24; new Marker({ owner: m, x: m.ax, y: m.ay }); Sound.play('tick', m.pan); } }, ai: { self: 'rewind' }
    }),
    summon('Time Stop', 'The world holds its breath while you do not.', m => { const t = m.foe; if (t.state === 'dead' || t.state === 'halo') return; t.neutral(); t.holdStill(FROZEN, 230); new TimeStop({ owner: m, x: t.x, y: t.cy }); Sound.play('stone', 0); }, { len: 26, pose: (m, f) => ['w', SP.ruin, 6] })
  ],
  shiva: [
    cast('Third Eye', 'A narrow ray from the eye that sees everything.', 125, 16, m => { new Ray({ owner: m, len: 460, wide: 26, oy: m.h * 0.92, ox: 12, life: 24, cols: ['#ffffff', '#ff8a2a', '#c2301c'], H: { d: 6, b: 46, g: 78, ang: 38, heavy: true } }); Sound.play('beam', m.pan); }, { len: 50, wp: SP.roarW, hp: SP.stare, ai: { min: 90, max: 450, dy: 34 } }),
    Object.assign(SPECIALS.shiva, { name: 'Tandava', desc: 'Dances forward and leaves a trail of fire. Hold up in the air to climb.', cd: 95 }),
    rise('Nataraja Spin', 'The cosmic dancer whirls upward.', 45, { v: 17.4, n: 5, sting: 1.4, w: 110, spin: true, hp: SP.danceH, snd: 'fire', H: { d: 4.4, b: 50, g: 72, ang: 76 }, trail(m) { FX.ember(m.x, m.cy, ['#ffd35a', '#ff8a2a', '#3f86ff'], { w: 40, h: 40, size: 1.4 }); } }),
    power('Damaru Beat', 'Three drum beats, each wider than the last.', 170, { len: 58, lift: 5, gravK: 0.15, pose: (m, f) => ['w' + (Math.floor(f / 7) % 2), Math.floor(f / 7) % 2 ? SP.ruin : SP.raise, 3], tick(m, f) { m.vx *= 0.8; if (f === 9 || f === 23 || f === 37) { const i = (f - 9) / 14; new Blast({ owner: m, x: m.x, y: m.cy, r: 84 + i * 32, life: 16, hot: 7, cols: ['#fff4d0', '#ff8a2a', '#3f86ff'], H: i < 2 ? { d: 3, b: 26, ang: 76, set: true, stun: 17, multi: true } : { d: 7, b: 52, g: 78, ang: 56, heavy: true } }); Sound.play('quake', m.pan); } }, ai: { min: 0, max: 105, dy: 90 } }),
    power('The Eye Opens', 'Once open, nothing in front of it remains.', 0, { len: 104, lift: 7, gravK: 0, pose: (m, f) => (f < 92 ? ['w', SP.stare, 8] : ['r', relaxed(m), 12]), tick(m, f) { m.vx *= 0.8; m.vy *= 0.9; m.noGrav = f < 96; if (f < 14) FX.ember(m.x, m.y - m.h, m.god.fx, { w: 40, h: 40, size: 1.8 }); if (f === 14) { new Ray({ owner: m, len: 1700, wide: 120, oy: m.h * 0.72, ox: 18, life: 74, rehit: 6, sting: 1.9, cols: ['#ffffff', '#ff8a2a', '#c2301c'], H: { d: 14, b: 62, g: 94, ang: 36, heavy: true, last: true } }); Sound.play('beam', m.pan); Sound.play('pillar', m.pan); } if (f > 14 && f % 20 === 0) Sound.play('beam', m.pan); }, ai: { min: 60, max: 900, dy: 70 } })
  ],
  vishnu: [
    Object.assign(SPECIALS.vishnu, { name: 'Sudarshana Chakra', desc: 'The disc flies out and returns, cutting both ways. Aim with up and down.', cd: 60 }),
    rush('Garuda Dash', 'The great eagle carries you forward. Hold up in the air to climb.', 95, Object.assign({ at: 8, end: 24, speed: 18, lifts: true, through: true, hp: SP.fly, H: { d: 9, b: 46, g: 70, ang: 54 }, trail(m) { FX.add({ kind: 'leaf', x: m.x - m.dir * 30, y: m.cy + rnd(-30, 30), vx: -m.dir * 2, life: 30, size: rnd(5, 9), rot: rnd(TAU), vr: 0.1, col: pick(['#ffb02e', '#d6361c']) }); } }, rideShow('garuda'))),
    glide('Garuda Flight', 'Long and steady flight on the back of the eagle.', 70, Object.assign({ v: 9, time: 62, hp: SP.ride }, rideShow('garuda'))),
    cast('Lotus Mine', 'Plants a lotus that bursts open under your rival.', 200, 12, m => { const s = floorBelow(m.x + m.dir * 40, m.y - 10); if (!s) { m.c3 = 20; return; } new LotusMine({ owner: m, x: m.x + m.dir * 40, y: s.y }); Sound.play('catch', m.pan); }, { wp: SP.discW, hp: SP.plant, can: m => ownCount(m, LotusMine) < 2, ai: { min: 130, max: 900, dy: 900, self: 'trap' } }),
    summon('A Thousand Discs', 'Golden discs pour out and find your rival.', m => new Barrage({ owner: m, kind: 'disc', x: 0, y: 0, life: 110, every: 7 }), { len: 100, pose: (m, f) => (f < 90 ? ['w', SP.ruin, 8] : ['r', relaxed(m), 10]) })
  ],
  hanuman: [
    cast('Boulder', 'Throws a rock as big as yourself.', 125, 16, m => { new Shot({ owner: m, look: 'rock', x: m.x + m.dir * 40, y: m.y - m.h * 1.05, vx: m.dir * 13, vy: -6.6, g: 0.44, hops: 1, r: 27, size: 1.15, life: 120, light: false, H: { d: 12.5, b: 44, g: 78, ang: 50, heavy: true } }); Sound.play('swingBig', m.pan); }, { len: 42, ai: { min: 110, max: 420, dy: 100 } }),
    rush('Burning Tail', 'Whirls forward with his tail on fire.', 120, { at: 9, end: 33, speed: 9.5, n: 5, sting: 1.7, round: true, w: 92, spin: true, hp: STRIKES.tailKick.h, wp: STRIKES.tailKick.w, snd: 'fire', H: { d: 6.5, b: 50, g: 74, ang: 50 }, start(m) { m.sp.group = { n: 0, t: 0 }; }, trail(m, f) { for (let i = 0; i < 3; i++) FX.ember(m.x - m.dir * 10, m.cy + 10, ['#ffd35a', '#ff8a2a', '#e0491b'], { w: 56, h: 20, size: 1.6 }); if (m.ground && f % 7 === 0) new TandavaFlame({ owner: m, x: m.x - m.dir * 34, y: m.y, group: m.sp.group, dir: m.dir }); }, ai: { min: 20, max: 190, dy: 50, dash: true } }),
    rise('Mountain Leap', 'One leap over the ocean.', 50, { v: 22, at: 7, last: 15, H: { d: 7, b: 48, g: 58, ang: 82 }, air: 8.4, trail(m) { FX.ember(m.x, m.y - 10, ['#ffb02e', '#ffd35a', '#e0491b'], { w: 14, h: 10, vy: 3, size: 1.3 }); } }),
    quake('Mountain Drop', 'Leaps and lands like a mountain. In the air, falls at once.', 130, { hop: true, R: 200, wp: SP.leapW, H: { d: 11, b: 50, g: 80, ang: 74, heavy: true } }),
    summon('Dronagiri', 'He could not find the herb, so he brought the mountain.', m => new Fall({ owner: m, look: 'mountain', r: 100, x: clamp(m.foe.x, STAGE.x1, STAGE.x2), y: -940 }))
  ],
  indra: [
    Object.assign(SPECIALS.indra, { name: 'Vajra Strike', desc: 'Lightning falls a few steps ahead of you.', cd: 125 }),
    cast('Rainbow Arrows', 'Three arrows from the bow of the storm.', 95, 12, m => { for (const v of [-4.6, 0, 4.6]) new Shot({ owner: m, look: 'rainbow', x: m.x + m.dir * 44, y: m.y - m.h * 0.62, vx: m.dir * 17, vy: v - 0.6, r: 15, life: 42, H: { d: 4.6, b: 34, g: 46, ang: 46, stun: 14 } }); Sound.play('zap', m.pan); }, { wp: SP.aim, hp: SP.loose, ai: { min: 90, max: 520, dy: 100 } }),
    glide('Cloud Ride', 'A cloud lifts you wherever you like.', 70, Object.assign({ v: 9.6, time: 60, hp: SP.ride, snd: 'jump2' }, rideShow('cloud'))),
    cast('Storm Cloud', 'A dark cloud follows your rival and strikes from above.', 380, 13, m => { new StormCloud({ owner: m, x: m.x + m.dir * 130, y: Math.min(m.y, 0) - 250 }); Sound.play('thunder', m.pan); }, { wp: SP.raise, hp: SP.ruin, can: m => ownCount(m, StormCloud) < 1, ai: { min: 60, max: 900, dy: 900, self: 'trap' } }),
    summon('Airavata', 'The white elephant of the storm charges across.', across('airavata', { w: 260, h: 220 }))
  ],
  kali: [
    Object.assign(SPECIALS.kali, { name: 'Crimson Roar', desc: 'A scream that throws everything near you away.', cd: 170 }),
    rush('Blood Rush', 'Too fast to see. The cuts open a moment later.', 95, { at: 9, end: 19, speed: 26, n: 4, sting: 1.5, through: true, hp: STRIKES.flurry ? STRIKES.flurry.h : SP.ram, H: { d: 6.5, b: 44, g: 80, ang: 46 }, trail(m) { FX.ember(m.x, m.cy, ['#ff3350', '#7a0420'], { w: 20, h: 40, size: 1.5 }); } }),
    rise('Reaping Leap', 'Climbs with blades in every hand.', 45, { v: 17.2, vx: 5, n: 5, sting: 1.3, w: 100, spin: true, hp: STRIKES.slashUp.h, snd: 'swingBig', H: { d: 5, b: 48, g: 76, ang: 66 }, trail(m) { FX.sparks(m.x, m.cy, 2, ['#ffe6e6', '#ff3350'], 9, { g: 0 }); } }),
    seize('Blood Feast', 'Seize your rival and drink back your strength.', 230, { reach: 92, hold: m => [m.sp.t % 14 < 7 ? 'a' : 'b', m.sp.t % 14 < 7 ? POSES_FULL.hold : POSES_FULL.grab, 4], done(m, t, s) { if (s.over) { if (s.t > s.over + 14) m.neutral(); return; } t.x = m.x + m.dir * 46; t.y = Math.min(t.y, m.y); if (s.t % 12 === 6) { strike(m, t, { d: 2.4, b: 0, g: 0, ang: 70, grab: true }, t.x, t.cy); m.dmg = Math.max(0, m.dmg - 2.6); m.hudKick = 6; for (let i = 0; i < 8; i++) FX.add({ kind: 'glow', x: t.x, y: t.cy + rnd(-20, 20), vx: -m.dir * rnd(2, 5), vy: rnd(-2, 1), life: 20, size: rnd(6, 11), col: '#ff3350', drag: 1 }); Sound.play('heal', m.pan); } if (s.t === 46) { s.over = s.t; strike(m, t, { d: 3, b: 56, g: 50, ang: 52, heavy: true, grab: true, last: true, dir: m.dir }, t.x, t.cy); m.noGrav = false; } } }),
    frenzy('Dance of Destruction', 'The dance that ends worlds.', { sting: 2, last: 14, end: 'slashUp', moves: ['claw', 'slashDown', 'slashUp', 'slashSide', 'flurry'].filter(k => STRIKES[k]) })
  ],
  ganesha: [
    cast('Modak Bomb', 'A sweet with a surprise inside. Hold up to throw it high.', 90, 11, m => { const u = m.pad.h.up || m.foe.y < m.y - 120; new Shot({ owner: m, look: 'modak', x: m.x + m.dir * 34, y: m.y - m.h * 0.9, vx: m.dir * (u ? 6.4 : 10.4), vy: u ? -13 : -6.6, g: 0.44, hops: 1, r: 16, life: 90, boom: { r: 98, cols: ['#fff4e0', '#ffa64a', '#e0427a'], H: { d: 11, b: 46, g: 70, ang: 64, heavy: true } } }); Sound.play('jump2', m.pan); }, { ai: { min: 90, max: 360, dy: 110 } }),
    seize('Trunk Toss', 'Catch your rival with your trunk and hurl them. Any direction works.', 120, { reach: 128, hold: m => (m.sp.over ? ['o', m.sp.w === 3 ? POSES_FULL.tossU : m.sp.w === 2 ? POSES_FULL.tossB : POSES_FULL.tossF, 3] : ['a', POSES_FULL.hold, 5]), done(m, t, s) { if (s.over) { if (s.t > s.over + 16) m.neutral(); return; } const q = Math.min(1, s.t / 22); t.x = m.x + m.dir * lerp(80, 46, q); t.y = m.y - 26 - 60 * q * (1 - q) * 4; if (s.t >= 24) { const p = m.pad, w = p.h.up ? 3 : p.x === -m.dir ? 2 : 1; s.over = s.t; s.w = w; t.y = m.y - 30; strike(m, t, { d: 11, b: 58, g: 66, ang: w === 3 ? 88 : 42, heavy: true, grab: true, last: true, dir: w === 2 ? -m.dir : m.dir }, t.x, t.cy); m.noGrav = false; Sound.play('horn', m.pan); } } }),
    rise('Mushika Spring', 'His mouse gives you a lift and then runs at your rival.', 60, { v: 20, H: { d: 6, b: 46, g: 54, ang: 82 }, snd: 'jump2', start(m) { new Shot({ owner: m, look: 'mouse', x: m.x, y: m.y - 14, vx: m.dir * 7.4, vy: 0, g: 0.6, runs: true, r: 14, life: 100, H: { d: 5, b: 42, g: 36, ang: 74 } }); } }),
    quake('Elephant Stomp', 'The whole floor jumps.', 150, { R: 240, snd: 'horn', H: { d: 12, b: 50, g: 78, ang: 78, heavy: true } }),
    summon('Broken Tusk', 'The tusk that wrote an epic, thrown like a spear.', m => { new Stampede({ owner: m, look: 'tusk', x: m.x - m.dir * 160, y: Math.min(m.y, 0) + 6, vx: m.dir * 25, w: 270, h: 110, life: 90, n: 7, sting: 2.4, H: { d: 15, b: 64, g: 94, ang: 40, heavy: true, last: true } }); Sound.play('horn', m.pan); }, { wp: SP.throwH, ai: { min: 40, max: 900, dy: 80 } })
  ],
  ravana: [
    cast('Ten Voices', 'His lesser heads fly out screaming.', 115, 14, m => { for (let i = 0; i < 5; i++) { const a = (i - 2) * 0.24; new Shot({ owner: m, look: 'voice', x: m.x + m.dir * 40, y: m.y - m.h * 0.8, vx: m.dir * 11 * cosOf(a), vy: 11 * sinOf(a), r: 16, life: 48, H: { d: 3.2, b: 34, g: 40, ang: 54, stun: 12 } }); } Sound.play('roar', m.pan); }, { wp: SP.roarW, hp: SP.roarH, ai: { min: 70, max: 430, dy: 130 } }),
    cast('Chandrahasa Crescent', 'The moon blade cuts the air itself.', 95, 12, m => { new Shot({ owner: m, look: 'moon', x: m.x + m.dir * 40, y: m.y - m.h * 0.55, vx: m.dir * 13.5, r: 34, life: 46, pierce: true, H: { d: 9.5, b: 40, g: 66, ang: 44, heavy: true } }); Sound.play('swingBig', m.pan); }, { wp: STRIKES.slashSide.w, hp: STRIKES.slashSide.h, ai: { min: 80, max: 520, dy: 56 } }),
    glide('Pushpaka', 'The stolen flying palace answers your call.', 70, Object.assign({ v: 9.4, time: 58, hp: SP.ride }, rideShow('pushpaka'))),
    power('Maya Clone', 'Leaves a double that bursts when struck, and hides you.', 300, { len: 28, lift: 5, gravK: 0.2, pose: () => ['w', SP.ruin, 6], tick(m, f) { if (f !== 8) return; const s = floorBelow(m.x, m.y - 6), y = s && s.y - m.y < 120 ? s.y : m.y; new Decoy({ owner: m, x: m.x, y, dir: m.dir, pose: m.stance, alt: m.alt, form: m.form }); m.veil = 130; m.inv = Math.max(m.inv, 14); m.vx = -m.dir * 9; Sound.play('dodge', m.pan); for (let i = 0; i < 10; i++) FX.add({ kind: 'puff', x: m.x + rnd(-26, 26), y: m.y - rnd(0, 90), vx: rnd(-2, 2), vy: rnd(-2, 0), life: 34, size: rnd(9, 18), col: '#6a3a7a', a: 0.8 }); }, can: m => ownCount(m, Decoy) < 1, ai: { min: 0, max: 220, dy: 120, self: 'trap' } }),
    power('Ten-Headed Wrath', 'Twenty eyes burn on one point.', 0, { len: 134, lift: 6, gravK: 0, pose: (m, f) => (f < 122 ? ['w', SP.ruin, 8] : ['r', relaxed(m), 10]), tick(m, f) { m.vx *= 0.8; m.vy *= 0.9; m.noGrav = f < 126; if (f === 12) { new TenRays({ owner: m, x: m.x + m.dir * 120, y: m.cy }); Sound.play('beam', m.pan); } if (f > 12 && f % 20 === 0) Sound.play('beam', m.pan); }, ai: { min: 0, max: 1200, dy: 900 } })
  ],
  mahishasura: [
    power('Ember Breath', 'A wide breath of fire.', 125, { len: 56, lift: 3, gravK: 0.15, pose: (m, f) => (f < 12 ? ['w', SP.spitW, 10] : ['h', SP.spitH, 4]), tick(m, f) { if (f === 1) Sound.play('charge', m.pan); if (f === 12) { new Breath({ owner: m, x: m.x + m.dir * 34, y: m.y - m.h * 0.78, dir: m.dir }); Sound.play('fire', m.pan); } if (f === 26) Sound.play('fire', m.pan); }, ai: { min: 20, max: 165, dy: 50 } }),
    rush('Bull Charge', 'Nothing stops the buffalo once it runs.', 150, Object.assign({ at: 14, end: 42, speed: 15.5, tank: true, w: 82, snd: 'moo', H: { d: 13, b: 50, g: 82, ang: 42 }, wind(m, f) { if (f % 4 === 0) FX.puffs(m.x - m.dir * 26, m.y, 2, { dir: -m.dir, size: 1.2 }); }, trail(m) { FX.puffs(m.x - m.dir * 24, m.y, 1, { dir: -m.dir, size: 1.3 }); FX.ember(m.x + m.dir * 20, m.cy, ['#ff7a2e', '#ffd35a'], { w: 10, h: 40, size: 1.3 }); }, ai: { min: 110, max: 380, dy: 50, dash: true } }, rideShow('bull'))),
    rise('Rampage Leap', 'Leaps forward, horns first.', 60, { v: 18.4, vx: 8, at: 7, w: 96, hp: SP.ram, H: { d: 10, b: 48, g: 74, ang: 64 }, trail(m) { FX.ember(m.x, m.cy, ['#ff7a2e', '#5a1c10'], { w: 24, h: 40, size: 1.4 }); } }),
    power('Demon Shift', 'For five seconds light blows cannot move you.', 780, { len: 34, lift: 2, pose: (m, f) => (f < 12 ? ['w', SP.roarW, 9] : ['h', SP.ruin, 3]), tick(m, f) { if (f === 12) { m.iron = 320; Sound.play('moo', m.pan); G.shake = Math.max(G.shake, 10); FX.ring(m.x, m.cy, '#ff7a2e', 14, 10, 18, 10); FX.chips(m.x, m.y, 12, ['#5a4a40', '#8f7d6e'], 9); FX.word(m.x, m.y - m.h - 18, 'Iron hide', '#ffb35a'); } }, ai: { self: 'buff' } }),
    summon('Buffalo Stampede', 'The herd comes, and it does not turn.', across('buffalo', { w: 270, h: 140 }), { wp: SP.roarH })
  ]
};
const SLOT_KEYS = ['Special', 'Side + Special', 'Up + Special', 'Down + Special', 'Ultimate'];
