/* ============================================================================
   15. THE POWERS OF THE NEW GODS
   More building blocks first: traps, turrets, things that circle, rains of blades, cuts that open late,
   whirlwinds and monsters from below. Then what each of them looks like, then the powers themselves.
   ========================================================================== */
const awake = t => t.state !== 'dead' && t.state !== 'halo';
/* Lies on the ground until the rival steps on it: bursts (r) or holds them (hold). */
class Trap extends Ent {
  constructor(o) { super(Object.assign({ look: 'rune', life: 500, arm: 22, w: 66, r: 0, hold: 0, kind: SNARED, d: 7, word: '', cols: null, front: false, H: { d: 11, b: 50, g: 76, ang: 78, heavy: true } }, o)); }
  step() { if (this.f % 14 === 0) FX.ember(this.x, this.y - 10, this.cols || this.owner.god.fx, { w: 24, h: 8, size: 0.7 }); }
  box() { return this.f > this.arm ? { x: this.x - this.w / 2, y: this.y - 40, w: this.w, h: 44 } : null; }
  data(t) { this.dead = true; if (!this.r) return { d: this.d, b: 0, ang: 90, set: true, stun: 6 }; Sound.play('smash', this.x / 900); new Blast({ owner: this.owner, x: this.x, y: this.y - 26, r: this.r, cols: this.cols, H: this.H }); return null; }
  onHit(t, r) { if (r !== 'hit' || t.state !== 'hit') return; t.holdStill(this.kind, this.hold + Math.min(40, t.dmg * 0.3)); Sound.play('grab', this.x / 900); if (this.word) FX.word(t.x, t.y - t.h - 14, this.word, this.owner.god.fx[0]); FX.ring(t.x, t.cy, this.owner.god.fx[1], 60, -3, 14, 7); }
  draw(c, x, y) { const k = Math.min(1, this.f / 12, (this.life - this.f) / 20); X = c; glow(c, this.owner.god.fx[1], x, y - 10, 60 * k, 0.5); X.save(); X.translate(x, y); X.scale(k, k); TRAPS[this.look](this, this.f > this.arm); X.restore(); X.globalAlpha = 1; }
}
/* Stays where it was set and does something every few frames. */
class Sentry extends Ent {
  constructor(o) { super(Object.assign({ look: 'obelisk', life: 290, every: 56, first: 28, front: false, drift: 0 }, o)); }
  step() {
    const t = this.owner.foe; if (this.drift && awake(t)) this.x += clamp((t.x - this.x) * 0.05, -this.drift, this.drift);
    if (this.f >= this.first && (this.f - this.first) % this.every === 0 && awake(t) && this.life - this.f > 8) this.act(this, t);
  }
  draw(c, x, y) { const k = Math.min(1, this.f / 10, (this.life - this.f) / 14), hot = Math.max(0, 1 - ((this.f - this.first + this.every * 4) % this.every) / 12); X = c; X.save(); X.translate(x, y); X.scale(k, k); SENTRIES[this.look](this, this.f >= this.first ? hot : 0); X.restore(); X.globalAlpha = 1; }
}
/* Circles its owner and strikes whoever comes near. With ward it also breaks what is thrown. */
class Orbit extends Ent {
  constructor(o) { super(Object.assign({ look: 'crescent', n: 3, R: 78, flat: 0.8, pace: 0.09, life: 200, rehit: 24, r: 20, size: 1, ward: false, H: { d: 4, b: 38, g: 34, ang: 62, stun: 16 } }, o)); this.x = this.owner.x; this.y = this.owner.cy; }
  at(i, x = this.x, y = this.y) { const a = this.f * this.pace + (i / this.n) * TAU, R = this.R * Math.min(1, this.f / 14); return [x + cosOf(a) * R, y + sinOf(a) * R * this.flat]; }
  step() {
    const m = this.owner; this.x = m.x; this.y = m.cy; if (!awake(m)) { this.dead = true; return; }
    if (this.ward) for (const e of G.ents) if (e.light && e.owner !== m && !e.dead && e.box() && hyp(e.x - this.x, e.y - this.y) < this.R + 16) e.shatter(m);
  }
  box() { const R = this.R + this.r; return this.f > 6 ? { x: this.x - R, y: this.y - R, w: R * 2, h: R * 2 } : null; }
  touch(t) { for (let i = 0; i < this.n; i++) { const [a, b] = this.at(i); if (Math.abs(t.x - a) < this.r + t.hw && Math.abs(t.cy - b) < this.r + t.h * 0.45) return true; } return false; }
  data(t) { return Object.assign({ dir: sideOf(this, t) }, this.H); }
  draw(c, x, y) { const k = Math.min(1, this.f / 10, (this.life - this.f) / 14); for (let i = 0; i < this.n; i++) { const [a, b] = this.at(i, x, y); X = c; glow(c, this.owner.god.fx[1], a, b, 34 * this.size, 0.55 * k); X.save(); X.translate(a, b); X.scale(k * this.size, k * this.size); ORBS[this.look](this, i); X.restore(); } X.globalAlpha = 1; }
}
/* Calls make(e, i) again and again. It is never seen itself. */
class Volley extends Ent {
  constructor(o) { super(Object.assign({ count: 8, every: 6, wait: 0, n: 0, life: 600 }, o)); }
  step() { if (this.f < this.wait || (this.f - this.wait) % this.every) return; this.make(this, this.n); this.n++; if (this.n >= this.count) this.dead = true; }
}
/* A thin line that hangs in the air for a moment and then opens into a cut. ang in degrees. */
class Cut extends Ent {
  constructor(o) { super(Object.assign({ len: 180, ang: 0, delay: 16, wide: 24, cols: null, front: true, H: { d: 6, b: 40, g: 50, ang: 60, heavy: true } }, o)); this.life = this.delay + 14; if (!this.cols) this.cols = this.owner.god.fx; }
  step() { if (this.f === this.delay) { Sound.play('swingBig', this.x / 900); FX.sparks(this.x, this.y, 7, this.cols, 13, { ang: this.ang * D2R, spread: 0.3, g: 0 }); } }
  box() { const R = this.len / 2 + 20; return this.f >= this.delay && this.f < this.delay + 6 ? { x: this.x - R, y: this.y - R, w: R * 2, h: R * 2 } : null; }
  touch(t) { const a = this.ang * D2R, dx = cosOf(a), dy = sinOf(a), px = t.x - this.x, py = t.cy - this.y, q = clamp(px * dx + py * dy, -this.len / 2, this.len / 2); return Math.abs(px - dx * q) < this.wide + t.hw * 0.7 && Math.abs(py - dy * q) < this.wide + t.h * 0.42; }
  data(t) { return Object.assign({ dir: sideOf(this, t) }, this.H); }
  draw(c, x, y) {
    const [a, b, d] = this.cols, L = this.len; X = c; X.save(); X.translate(x, y); X.rotate(this.ang * D2R);
    if (this.f < this.delay) { X.globalAlpha = 0.35 + 0.5 * (this.f / this.delay); const q = L * (0.3 + 0.7 * easeOut(this.f / this.delay)); line(b, 1.6, -q / 2, 0, q / 2, 0); }
    else { const k = 1 - (this.f - this.delay) / 14, w = this.wide * k; X.globalAlpha = Math.min(1, k * 2); glow(c, b, 0, 0, L * 0.5, 0.5 * k); for (const [q, col, l] of [[1.25, INK, 1.04], [1, d, 1], [0.7, b, 0.94], [0.34, a, 0.86]]) { X.beginPath(); X.moveTo(-L * 0.56 * l, 0); X.quadraticCurveTo(0, -w * q, L * 0.56 * l, 0); X.quadraticCurveTo(0, w * q, -L * 0.56 * l, 0); X.closePath(); X.fillStyle = col; X.fill(); } }
    X.restore(); X.globalAlpha = 1;
  }
}
/* A warning on the ground, then done(e). */
class Omen extends Ent {
  constructor(o) { super(Object.assign({ delay: 34, r: 70, chase: 0, front: false, cols: null }, o)); this.life = this.delay + 2; if (!this.cols) this.cols = this.owner.god.fx; }
  step() { const t = this.owner.foe; if (this.chase && awake(t) && this.f < this.delay - 12) this.x += clamp(clamp(t.x, STAGE.x1, STAGE.x2) - this.x, -this.chase, this.chase); if (this.f === this.delay) { this.done(this); this.dead = true; } }
  draw(c, x, y) { const k = Math.min(1, this.f / this.delay), [a, b] = this.cols; X = c; X.save(); X.translate(x, y); X.scale(1, 0.24); X.globalAlpha = 0.5 * k; dot(b, 0, 0, this.r * k); X.globalAlpha = 1; arcLine(INK, 7, 0, 0, this.r, 0, TAU); arcLine(b, 4, 0, 0, this.r, 0, TAU); arcLine(a, 4, 0, 0, this.r * (2.2 - 1.2 * k), 0, TAU); X.restore(); }
}
/* A storm with a body: it drags, stings and finally throws. */
class Zone extends Ent {
  constructor(o) { super(Object.assign({ look: 'twister', w: 100, h: 170, rehit: 9, life: 110, drag: 2.6, sting: 1.2, lift: 26, done: 0, slow: 0, venom: 0, front: true, H: { d: 6, b: 54, g: 66, ang: 82, heavy: true } }, o)); }
  step() {
    const t = this.owner.foe, dx = this.x - t.x; this.x += this.vx; if (ZONES[this.look].dust) ZONES[this.look].dust(this);
    if (this.drag && this.f > 6 && t.hittable() && t.state !== 'ledge' && t.state !== 'climb' && Math.abs(dx) < this.w * 1.7 && t.y > this.y - this.h - 20 && t.y < this.y + 40) t.x += clamp(dx * 0.06, -this.drag, this.drag);
    if (this.vx && Math.abs(this.x) > STAGE.x2 + 150) this.life = Math.min(this.life, this.f + 8);
  }
  box() { return this.f > 7 && this.life - this.f > 2 ? { x: this.x - this.w / 2, y: this.y - this.h, w: this.w, h: this.h + 4 } : null; }
  data(t) { if (this.life - this.f < 16 && this.H) { if (this.done) return null; this.done = 1; return Object.assign({ dir: sideOf(this, t) }, this.H); } return { d: this.sting, b: this.lift, ang: 88, set: true, stun: 12, multi: true, slow: this.slow, venom: this.venom, dir: sideOf(this, t) }; }
  draw(c, x, y) { const k = Math.min(1, this.f / 10, (this.life - this.f) / 10); X = c; X.save(); X.translate(x, y); X.scale(k, k); ZONES[this.look].draw(this); X.restore(); X.globalAlpha = 1; }
}
/* Something huge breaks out of the ground or drops from the sky, bites and leaves again. */
class Lunge extends Ent {
  constructor(o) { super(Object.assign({ look: 'serpent', delay: 20, w: 120, h: 270, stay: 16, size: 1, front: true, chase: 0, flip: 1, H: { d: 8, b: 46, g: 50, ang: 80, heavy: true } }, o)); this.life = this.delay + this.stay + 16; }
  get up() { const f = this.f - this.delay; return f < 0 ? 0 : f < 6 ? easeOut(f / 6) : f < this.stay ? 1 : Math.max(0, 1 - (f - this.stay) / 14); }
  step() {
    const t = this.owner.foe; if (this.f < this.delay) { if (this.chase && awake(t)) this.x += clamp(clamp(t.x, STAGE.x1 - 60, STAGE.x2 + 60) - this.x, -this.chase, this.chase); if (this.f % 4 === 0) FX.puffs(this.x + rnd(-this.w / 2, this.w / 2), this.y, 1, { size: 1.3 }); }
    if (this.f === this.delay) { Sound.play(this.size > 1.3 ? 'quake' : 'smash', this.x / 900); G.shake = Math.max(G.shake, 7 + this.size * 6); FX.chips(this.x, this.y - 6, 12, ['#9a8878', '#6f6055', '#c9b8a6'], 11); FX.puffs(this.x, this.y, 9, { w: this.w * 0.5, size: 1.6 }); }
  }
  box() { return this.f >= this.delay + 1 && this.f < this.delay + this.stay ? { x: this.x - this.w / 2, y: this.y - this.h * this.up, w: this.w, h: this.h * this.up + 10 } : null; }
  data(t) { return Object.assign({ dir: sideOf(this, t) }, this.H); }
  draw(c, x, y) { X = c; if (this.f < this.delay) { X.save(); X.translate(x, y); X.scale(1, 0.2); X.globalAlpha = 0.6; dot(INK, 0, 0, this.w * 0.62 * (this.f / this.delay)); X.restore(); X.globalAlpha = 1; return; } X.save(); X.beginPath(); X.rect(x - 600, y - 900, 1200, 908); X.clip(); X.translate(x, y + (1 - this.up) * this.h * 1.1); X.scale(this.size * this.flip, this.size); MONSTERS[this.look](this); X.restore(); }
}
/* A blast of air, sound, frost or fire from the hands or the mouth. */
class Gust extends Ent {
  constructor(o) { super(Object.assign({ look: 'wind', life: 26, far: 200, tall: 100, n: 4, rehit: 5, sting: 1.4, cnt: 0, slow: 0, venom: 0, cols: null, id: o.owner.atkId, H: { d: 6, b: 48, g: 62, ang: 34, heavy: true } }, o)); if (!this.cols) this.cols = this.owner.god.fx; this.dir = this.owner.dir; this.step(); }
  get reach() { return Math.min(this.far, 50 + this.f * this.far * 0.11); }
  step() { const m = this.owner; if (m.state !== 'special' || m.atkId !== this.id) { this.life = Math.min(this.life, this.f + 5); return; } this.dir = m.dir; this.x = m.x + m.dir * 28; this.y = m.y - m.h * 0.62; const q = rnd(0, this.reach); FX.sparks(this.x + this.dir * q, this.y + rnd(-1, 1) * this.tall * 0.4 * (q / this.far), 2, this.cols, 8, { g: 0, ang: this.dir > 0 ? 0 : Math.PI, spread: 0.3 }); }
  box() { return this.f > 1 && this.life - this.f > 3 ? { x: this.dir > 0 ? this.x - 8 : this.x + 8 - this.reach, y: this.y - this.tall / 2, w: this.reach, h: this.tall } : null; }
  data() { const x = { dir: this.dir, slow: this.slow, venom: this.venom }; return ++this.cnt < this.n ? Object.assign({ d: this.sting, b: 18, ang: 24, set: true, lift: true, stun: 11, multi: true }, x) : this.cnt > this.n ? null : Object.assign(x, this.H); }
  draw(c, x, y) {
    const L = this.reach, k = Math.min(1, (this.life - this.f) / 6), [a, b, d] = this.cols, t = this.f; X = c; glow(c, b, x + this.dir * L * 0.5, y, L * 0.7, 0.5 * k);
    facingX(c, x, y, this.dir, 1, () => { X.globalAlpha = 0.9 * k; for (let i = 0; i < 4; i++) { const q = ((t * 0.07 + i / 4) % 1), r = L * (0.12 + 0.88 * q), h = this.tall * (0.16 + 0.44 * q), w = 9 * (1 - q) + 3; for (const [e, col] of [[w + 5, INK], [w, i % 2 ? b : d], [w * 0.4, a]]) { X.beginPath(); X.moveTo(r - h * 0.5, -h); X.quadraticCurveTo(r + h * 0.55, 0, r - h * 0.5, h); X.lineWidth = e; X.strokeStyle = col; X.stroke(); } } });
    X.globalAlpha = 1;
  }
}
/* A copy of its maker that runs ahead and bursts at the first touch. */
class Double extends Decoy {
  step() { const b = this.x; if (this.f > 8 && this.f < this.life - 6) { this.x += this.dir * 4.6; const s = floorBelow(this.x, this.y - 8); if (!s || s.y - this.y > 60) this.x = b; else this.y = s.y; if (Math.abs(this.owner.foe.x - this.x) < 34 && Math.abs(this.owner.foe.y - this.y) < 80 && this.f > 14) this.f = Math.max(this.f, this.life - 1); } super.step(); }
}
/* The heart is laid on the scale against a feather: the heavier the wounds, the worse the verdict. */
class Judgement extends Ent {
  constructor(o) { super(Object.assign({ life: 132, front: true, tilt: 0 }, o)); }
  step() {
    const m = this.owner, t = m.foe; this.x = clamp(t.x, STAGE.x1 + 60, STAGE.x2 - 60); this.y = t.cy; if (t.state !== 'bound') { if (this.f > 3) this.dead = true; return; } this.tilt = approach(this.tilt, Math.min(1, 0.25 + t.dmg / 130), 0.012); if (this.f % 22 === 1) Sound.play('tick', t.pan); FX.ember(t.x, t.cy, m.god.fx, { w: 46, h: 60, size: 1 });
    if (this.f === this.life - 8) { this.dead = true; strike(m, t, { d: 13 + Math.min(14, t.dmg * 0.13), b: 60, g: 92, ang: 74, heavy: true, last: true, grab: true, dir: sgn(t.x - m.x || m.dir) }, t.x, t.cy); Sound.play('pillar', t.pan); Sound.play('smash', t.pan); FX.ring(t.x, t.cy, '#ffffff', 20, 13, 18, 11); FX.sparks(t.x, t.cy, 34, m.god.fx, 18, { g: 0 }); G.shake = Math.max(G.shake, 20); G.boltFlash = 5; }
  }
  draw(c, x, y) {
    const k = Math.min(1, this.f / 12, (this.life - this.f) / 8), a = this.tilt * 0.42 + Math.sin(this.f * 0.12) * 0.03, y0 = y - 190; X = c; glow(c, '#ffcf4a', x, y - 90, 240 * k, 0.6); X.save(); X.translate(x, y0); X.scale(k, k);
    poly(GOLD, -5, 6, 5, 6, 4, 70, -4, 70); X.save(); X.rotate(-a); poly(GOLD, -120, -5, -112, -9, 112, -9, 120, -5, 112, 3, -112, 3); X.restore(); ball(GOLD, 0, -4, 12); gem('#35c5e0', 0, -4, 6);
    for (const s of [-1, 1]) { const px = s * 116 * Math.cos(a), py = -s * 116 * Math.sin(a) * -1 * -1; for (const q of [-26, 26]) line(INK, 3.4, px, py, px + q, py + 62); for (const q of [-26, 26]) line('#ffe9a8', 1.6, px, py, px + q, py + 62); poly(GOLD, px - 32, py + 60, px + 32, py + 60, px + 20, py + 74, px - 20, py + 74); if (s < 0) { X.beginPath(); X.moveTo(px, py + 60); X.bezierCurveTo(px - 26, py + 40, px - 10, py + 22, px, py + 36); X.bezierCurveTo(px + 10, py + 22, px + 26, py + 40, px, py + 60); X.closePath(); inked('#d8303a'); } else leaf('#e6f2ff', px - 14, py + 58, -30, 34, 8); }
    X.restore();
  }
}

/* ---- what they look like ---- */
/* A running beast, feet on the ground, looking right. o: coat, light, eye, ear, tail, mane, size of the head */
function quad(o, t) {
  const c = o.c, d = deep(c, 0.66), run = Math.sin(t), leg = (x, ph, col) => { const w = Math.sin(t + ph) * 13; X.lineCap = 'round'; line(INK, 10, x, -26, x + w * 0.4, -13, x + w, -1); line(col, 6.4, x, -26, x + w * 0.4, -13, x + w, -1); };
  X.translate(0, -Math.abs(Math.cos(t)) * 5); if (o.tail) rope(o.tail === 'thin' ? c : o.d || c, o.tail === 'thin' ? 3 : 6, 2, [-28, -40, -42, -46 + run * 4, -56, -38 + run * 8]); leg(-20, 0, d); leg(20, 2.2, d); blob(c, -34, -34, -28, -50, -4, -52, 22, -56, 32, -44, 26, -24, 0, -26, -24, -20); if (o.d) soft(o.d, -16, -24, 8, -28, 24, -28, 16, -22, -6, -20); leg(-25, 3.1, c); leg(15, 5.2, c);
  if (o.mane) for (const [a, b, q] of [[24, -62, 210], [18, -54, 180], [18, -44, 160], [24, -36, 130], [34, -68, 250]]) leaf(o.mane, a, b, q + run * 5, 19, 7);
  const hx = 36, hy = -56 + run * 2; if (o.horse) { rope(c, 9, 7, [20, -46, 32, -60, 40, -74]); blob(c, 32, -84, 44, -82, 60, -68, 58, -60, 46, -64, 34, -68); poly(c, 34, -82, 36, -94, 42, -82); dot(INK, 45, -75, 2.4); dot(o.eye, 45, -75, 1.4); if (o.mane) for (const [a, b] of [[34, -84], [28, -74], [22, -62]]) leaf(o.mane, a, b, 200 + run * 8, 20, 6); return; }
  poly(d, hx - 2, hy - 8, hx + 4, hy - (o.ear || 22), hx + 9, hy - 7); blob(c, hx - 12, hy - 2, hx - 6, hy - 12, hx + 8, hy - 11, hx + 24, hy - 2, hx + 25, hy + 4, hx + 10, hy + 9, hx - 8, hy + 10); poly(c, hx - 8, hy - 8, hx - 5, hy - (o.ear || 22) - 1, hx + 3, hy - 9); if (o.d) soft(o.d, hx + 6, hy + 3, hx + 22, hy + 1, hx + 20, hy + 5, hx + 8, hy + 7);
  dot(INK, hx + 24, hy - 1, 2.4); poly('#ffffff', hx + 12, hy + 5, hx + 15, hy + 10, hx + 18, hy + 4); dot(INK, hx + 6, hy - 3, 3.4); dot(o.eye, hx + 6.4, hy - 3, 2.2); if (o.horn) { rope(o.horn, 2.4, 1.6, [hx - 2, hy - 10, hx - 6, hy - 26, hx - 2, hy - 40]); for (const [a, b] of [[-5, -22], [-5, -32]]) line(o.horn, 2.6, hx + a, hy + b, hx + a + 12, hy + b - 8); }
}
const beastShot = (gl, k, o) => ({ draw(c, x, y, e) { glow(c, gl, x, y - 10, 70 * k, 0.6); facingX(c, x, y + e.r * 0.8, sgn(e.vx || 1), k, () => { if (o.ghost) X.globalAlpha = 0.86; quad(o, e.f * 0.6); X.globalAlpha = 1; }); }, trail(e) { if (e.f % 3 === 0) FX.puffs(e.x, e.y + e.r * 0.8, 1, { size: 0.8 }); if (e.f % 2) FX.ember(e.x - e.vx * 2, e.y - 6, e.owner.god.fx, { w: 20, h: 20, size: 0.9 }); }, pop(e) { FX.puffs(e.x, e.y, 6, { size: 1.2 }); FX.sparks(e.x, e.y, 14, e.owner.god.fx, 9); } });
/* Weapons in flight: point first, or turning over and over. */
const flung = (gl, k, fn) => ({ draw(c, x, y, e) { glow(c, gl, x, y, 58 * k, 0.6); heading(c, x, y, e, k, () => fn(e)); }, trail(e) { if (e.f % 2) FX.ember(e.x - e.vx, e.y, e.owner.god.fx, { size: 0.9 }); } });
const tumbled = (gl, k, fn) => ({ draw(c, x, y, e) { glow(c, gl, x, y, 64 * k, 0.6); turning(c, x, y, e, k, () => fn(e)); }, trail(e) { if (e.f % 2) trailGlow(e, gl, 16, 10); } });
/* A blade of wind, light or water. */
const crescent = (a, b, d) => ({ draw(c, x, y, e) { const k = Math.min(1, 0.5 + e.f / 10); glow(c, b, x, y, 74 * k * e.size, 0.6); heading(c, x, y, e, 1.25 * k, () => { for (const [q, col] of [[1.12, INK], [1, d], [0.86, b], [0.62, a]]) { X.beginPath(); X.moveTo(-16 * q, -34 * q); X.quadraticCurveTo(34 * q, 0, -16 * q, 34 * q); X.quadraticCurveTo(8 * q - 4, 0, -16 * q, -34 * q); X.closePath(); X.fillStyle = col; X.fill(); } }); }, trail(e) { FX.sparks(e.x, e.y + rnd(-24, 24), 1, [a, b], 5, { g: 0 }); } });
const orbShot = (a, b, d) => ({ draw(c, x, y, e) { glow(c, b, x, y, 56 * e.size, 0.85); turning(c, x, y, e, 1, () => { star(INK, 0, 0, 8, 13, 23, 0); star(d, 0, 0, 8, 12, 20, 0); star(b, 0, 0, 8, 10, 15.6, 0.3); dot(a, 0, 0, 8); }); }, trail(e) { trailGlow(e, b, 14, 10); } });
const birdShot = (body, wing, eye, beak, gl) => ({ draw(c, x, y, e) { const w = Math.sin(e.f * 0.55) * 34; glow(c, gl, x, y, 50, 0.6); facingX(c, x, y, sgn(e.vx || 1), 1.35 * e.size, () => { X.rotate(clamp(e.vy * 0.05, -0.7, 0.7)); leaf(wing, -1, -3, 224 + w, 34, 8); leaf(wing, -10, 0, 176, 20, 5); blob(body, -13, 0, -4, -7, 7, -8, 13, -3, 8, 5, -4, 6); leaf(wing, 1, -2, 200 + w, 36, 9); ball(body, 11, -5, 6); poly(beak, 15, -8, 25, -4, 15, -2); dot(INK, 13, -6.4, 2.2); dot(eye, 13.4, -6.4, 1.3); }); }, trail(e) { if (e.f % 4 === 0) FX.add({ kind: 'leaf', x: e.x, y: e.y, vx: rnd(-1, 1), vy: rnd(-1, 1), life: 22, size: rnd(2, 5), rot: rnd(TAU), vr: 0.1, col: wing }); } });
Object.assign(SHOTS, {
  mjolnir: { draw(c, x, y, e) { glow(c, '#4fb7ff', x, y, 90, 0.7); turning(c, x, y, e, 1.35, () => { X.translate(-26, 0); Arms.hammer(); }); }, trail(e) { trailGlow(e, '#4fb7ff', 24); if (e.f % 3 === 0) FX.arcs(e.x, e.y, 1, 46, ['#ffffff', '#9fe6ff'], 7); } },
  raven: birdShot('#3a4266', '#232840', '#ffd23a', '#e0a83e', '#8fb8ff'),
  gungnir: flung('#8fb8ff', 1.3, () => Arms.gungnir()),
  dagger: flung('#7fe86a', 1.15, () => Arms.dagger()),
  moonarrow: flung('#bfe4ff', 1.15, e => { X.save(); X.globalAlpha *= 0.5; flat('#8fc4ff', -80, 0, -10, -5 * e.size, 26, 0, -10, 5 * e.size); X.restore(); line(INK, 5, -34, 0, 16, 0); line('#ffffff', 2.6, -34, 0, 16, 0); poly('#c7e6ff', 12, -7, 34, 0, 12, 7, 17, 0); for (const q of [0, 6]) poly('#5a7ad6', -36 - q, -6, -27 - q, 0, -36 - q, 6, -32 - q, 0); }),
  hound: beastShot('#bfe4ff', 0.92, { c: '#e6ecfa', d: '#ffffff', eye: '#5a9ae8', tail: 'thin', ear: 18 }),
  jackal: beastShot('#e8b840', 0.98, { c: '#34304e', d: '#e8b840', eye: '#ffd23a', tail: 'bush', ear: 28 }),
  windcut: crescent('#ffffff', '#8ff0f0', '#2a8ab0'),
  drumspark: orbShot('#ffffff', '#fff06a', '#8a5aff'),
  flare: { draw: SHOTS.sun.draw, trail: SHOTS.sun.trail },
  bolt: orbShot('#ffffff', '#9fe6ff', '#3a7ad6')
});
const TRAPS = {
  rune(e, hot) { const c = hot ? '#8fd0ff' : '#5a7ab0'; X.save(); X.scale(1, 0.3); arcLine(INK, 8, 0, 0, 38, 0, TAU); arcLine(c, 5, 0, 0, 38, 0, TAU); X.restore(); X.save(); X.translate(0, -34 + Math.sin(e.f * 0.09) * 4); X.globalAlpha *= hot ? 1 : 0.5; for (const [w, q] of [[9, INK], [4.6, c], [1.8, '#ffffff']]) { line(q, w, 0, -20, 0, 20); line(q, w, 0, -14, 12, -4); line(q, w, 0, 0, 12, 10); } X.restore(); },
  tomb(e, hot) { const o = hot ? 0 : 6; oval('#23202e', 0, 0, 44, 8, 0); poly('#d9a95a', -34, 2, -40, -12 + o, -22, -20 + o, 24, -20 + o, 40, -12 + o, 34, 2); flat('#2f7ab8', -30, -8 + o * 0.7, -20, -14 + o, -8, -14 + o, -12, -3); flat('#2f7ab8', 4, -14 + o, 16, -14 + o, 20, -3, 6, -3); if (hot) { oval(INK, 0, -11, 9, 5, 0, false); oval('#ffe27a', 0, -11, 7, 3.6, 0, false); dot(INK, 0, -11, 2.4); } }
};
const SENTRIES = {
  obelisk(e, hot) { glow(X, '#ffc83a', 0, -112, 40 + hot * 50, 0.7); poly('#b8894a', -26, 2, -26, -10, 26, -10, 26, 2); poly('#e8c98a', -17, -8, -12, -92, 12, -92, 17, -8); flat('#c9a05a', 3, -8, 3, -92, 12, -92, 17, -8); for (const [y, a] of [[-76, 0], [-56, 1], [-36, 2], [-20, 0]]) { if (a === 1) { arcLine('#8a5a2a', 2, -4, y, 4, 0, TAU); line('#8a5a2a', 2, 3, y, 9, y + 3); } else if (a === 2) line('#8a5a2a', 2, -8, y, -3, y - 5, 2, y, 7, y - 5); else { line('#8a5a2a', 2, -7, y + 3, -7, y - 4, 0, y - 4); dot('#8a5a2a', 5, y, 2); } } poly(GOLD, -14, -91, 0, -120, 14, -91); if (hot > 0) star('#fffbe0', 0, -112, 6, 6, 26 * hot, e.f * 0.2); }
};
const ORBS = {
  crescent(e, i) { X.rotate(e.f * 0.12 + i); X.beginPath(); X.arc(0, 0, 17, 0.5, 5.8); X.quadraticCurveTo(-4, 0, Math.cos(0.5) * 17, Math.sin(0.5) * 17); X.closePath(); inked('#e6f2ff'); X.beginPath(); X.arc(0, 0, 13, 1.6, 4.7); X.lineWidth = 3; X.strokeStyle = '#8fc4ff'; X.stroke(); },
  drum(e, i) { ball('#8a2a22', 0, 0, 24); ball(GOLD, 0, 0, 20); dot('#fdf1d6', 0, 0, 15); X.rotate(e.f * -0.08 + i); for (let k = 0; k < 3; k++) { X.rotate(TAU / 3); X.beginPath(); X.arc(4.6, 0, 4, 0, TAU); X.moveTo(8.6, 0); X.quadraticCurveTo(9.4, 8, 1, 10); X.fillStyle = '#5a3ab0'; X.fill(); } if (e.f % 26 < 5) FX.arcs(e.x, e.y, 0, 1, ['#ffffff']); }
};
const ZONES = {
  twister: { dust(e) { FX.add({ kind: 'puff', x: e.x + rnd(-60, 60), y: e.y - rnd(0, 20), vx: rnd(-3, 3), vy: rnd(-4, -1), life: 24, size: rnd(5, 11), col: (e.cols || e.owner.god.fx)[1], a: 0.5 }); }, draw(e) { const C = e.cols || e.owner.god.fx, t = e.f * 0.34, n = 7; for (let i = 0; i < n; i++) { const q = i / (n - 1), r = lerp(20, e.w * 0.68, q), y = -e.h * q * 0.94 - 6, w = Math.sin(t * 0.6 + i * 0.8) * 8 * q; X.save(); X.translate(w, y); X.scale(1, 0.3); for (const [d, col, a] of [[24, INK, 0], [16, C[2 - (i % 2)], 0], [6, C[0], 0.6]]) { X.beginPath(); X.arc(0, 0, r, t + i + a, t + i + 5 - a); X.lineWidth = d; X.strokeStyle = col; X.stroke(); } X.restore(); } } }
};
const MONSTERS = {
  serpent(e) { const o = e.f > e.delay + 6 ? 4 : 16, c = '#3f8a5a', d = '#2a5f48'; rope(d, 46, 34, [30, 10, 40, -70, 10, -130, 0, -190]); for (let i = 0; i < 6; i++) line('#8fd08a', 9, 14 + Math.sin(i * 0.9) * 10 - 20, -20 - i * 28, 14 + Math.sin(i * 0.9) * 10 + 12, -14 - i * 28); poly('#a8e07a', -6, -236, -20, -262, 6, -248, 14, -276, 24, -246, 44, -260, 40, -230); blob(c, -46, -196, -34, -236, 10, -250, 56, -230, 70, -204 - o, 26, -190 - o, -20, -176); blob(c, -40, -186, 0, -178 + o, 44, -178 + o, 62, -176 + o * 1.4, 34, -156 + o, -20, -160); flat('#8a1f30', -8, -188, 30, -190 - o * 0.7, 56, -194 - o, 50, -178 + o, 10, -178 + o); for (const [x, y] of [[20, -192], [38, -196], [54, -199]]) poly('#ffffff', x - 6, y - o * 0.8, x + 6, y - o * 0.8, x + 2, y + 16); for (const [x, y] of [[24, -178], [42, -178]]) poly('#ffffff', x - 5, y + o * 0.9, x + 5, y + o * 0.9, x + 1, y - 10); dot(INK, 14, -218, 10); dot('#ffe14a', 15, -218, 7.4); poly(INK, 14, -226, 18, -218, 14, -210); },
  dragon(e) { const o = e.f > e.delay + 6 ? 3 : 14, c = '#2f8a9a', d = '#1f5a78'; rope(d, 26, 20, [16, 10, 26, -70, 4, -130, 0, -180]); for (let i = 0; i < 5; i++) line('#e8f0d0', 6, -8 + Math.sin(i) * 6, -30 - i * 30, 12 + Math.sin(i) * 6, -26 - i * 30); for (const [a, l] of [[200, 34], [222, 38], [246, 32]]) leaf('#ff8a4a', -14, -200, a, l, 10); rope('#ffe9a8', 5, 3, [-6, -212, -18, -238, -10, -258]); blob(c, -26, -186, -18, -214, 10, -222, 34, -204, 56, -196 - o, 52, -184 - o, 16, -178); blob(c, -22, -178, 10, -170 + o, 46, -172 + o, 40, -160 + o, 4, -154, -16, -162); flat('#8a1f30', 4, -180, 44, -184 - o, 40, -170 + o, 12, -170 + o * 0.7); for (const q of [22, 34, 46]) poly('#ffffff', q - 4, -182 - o * 0.8, q + 4, -182 - o * 0.8, q + 1, -170 - o * 0.3); rope('#ffe27a', 2, 1.2, [48, -190 - o, 66, -180, 74, -160]); dot(INK, 8, -200, 7); dot('#ff4a2e', 9, -200, 4.8); dot('#ffe9a8', 9.6, -201, 1.8); }
};
Object.assign(HERDS, {
  hunt: { sound: 'horn', dust(e) { dustKick(e); FX.ember(e.x - sgn(e.vx) * rnd(0, 120), e.y - rnd(20, 150), e.owner.god.fx, { w: 30, h: 30, size: 1.6 }); }, draw(c, x, y, e) {
    const s = sgn(e.vx); glow(c, '#8fb8ff', x, y - 90, 230, 0.55); for (let i = 2; i >= 0; i--) facingX(c, x - s * (i * 82 - 60), y - (i % 2) * 34, s, 1.75 - i * 0.18, () => {
      X.globalAlpha = 0.92; quad({ c: i ? '#8fa6d8' : '#cfe0ff', eye: '#ffffff', horse: 1, mane: '#ffffff', tail: 'bush', d: i ? '#c4d4f4' : '#ffffff' }, e.f * 0.5 + i * 1.8); poly(i ? '#4a5a94' : '#2c3a6e', -14, -52, -20, -84, -8, -100, 8, -98, 12, -78, 8, -50); ball('#dfe8ff', 2, -106, 9); poly(GOLD, -8, -108, 0, -122, 10, -110); dot('#4fb7ff', 5, -106, 2.4); leaf('#6a7cc0', -12, -92, 190 + Math.sin(e.f * 0.4 + i) * 12, 46, 12); X.save(); X.translate(16, -78); X.rotate(-0.12); X.scale(0.9, 0.9); Arms.norseSword(null, '#dfeaff', 60); X.restore(); X.globalAlpha = 1; });
  } },
  barge: { sound: 'beam', dust(e) { FX.ember(e.x - sgn(e.vx) * rnd(20, 170), e.y - rnd(0, 60), e.owner.god.fx, { w: 40, h: 30, size: 2.2 }); }, draw(c, x, y, e) {
    const w = Math.sin(e.f * 0.2) * 5; glow(c, '#ffb02e', x, y - 120, 280, 0.8); facingX(c, x, y - 26 + w, sgn(e.vx), 1.7, () => {
      X.save(); X.globalCompositeOperation = 'lighter'; X.globalAlpha = 0.35; flat('#ff9a2e', -240, -20, -60, -80, 60, -20, -60, 20); X.restore(); rope('#c98a2c', 7, 4, [-70, -8, -92, -30, -92, -62, -78, -70]); rope('#c98a2c', 7, 4, [70, -8, 96, -30, 100, -64, 88, -76]); leaf(GOLD, 88, -74, -160, 20, 7); leaf(GOLD, -78, -70, -20, 20, 7); X.beginPath(); X.moveTo(-86, -28); X.quadraticCurveTo(0, 26, 90, -28); X.quadraticCurveTo(50, 26, 0, 26); X.quadraticCurveTo(-50, 26, -86, -28); X.closePath(); inked('#e8b23a', [-86, -28, 90, 26]); for (let i = -2; i <= 2; i++) gem(i % 2 ? '#2f7ab8' : '#e8582a', i * 22, 12, 5);
      poly('#fdf6e6', -34, -10, -34, -44, 34, -44, 34, -10); poly('#2f7ab8', -42, -44, 0, -58, 42, -44); for (const q of [-28, 0, 28]) poly(GOLD, q - 3, -10, q - 3, -44, q + 3, -44, q + 3, -10); for (let i = 0; i < 12; i++) leaf(i % 2 ? '#ff7a1e' : '#ffd23a', Math.cos((i / 12) * TAU + e.f * 0.05) * 34, -96 + Math.sin((i / 12) * TAU + e.f * 0.05) * 34, i * 30 + e.f * 2.9, 20, 8); ball('#ffa62e', 0, -96, 36); dot('#fff2b0', 8, -108, 11); });
  } }
});
const FALLS = {
  mjolnir(c, x, y, e) { const r = e.r / 92; glow(c, '#4fb7ff', x, y, e.r * 2.6, 0.9); X.save(); X.translate(x, y - 40 * r); X.rotate(Math.PI / 2 + Math.sin(e.f * 0.1) * 0.05); X.scale(5.2 * r, 5.2 * r); X.translate(-26, 0); Arms.hammer(); X.restore(); for (let i = 0; i < 3; i++) boltLine(zigzag(x + rnd(-90, 90), y - 380, x + rnd(-60, 60), y - 60, 26, 8), 3, '#ffffff', '#4fb7ff'); }
};
const HOOKS = {
  bandage(c, x, y, e, x0, L, d) { const p = []; for (let i = 0; i <= 9; i++) p.push(lerp(x0, x, i / 9), y + Math.sin(i * 1.3 - e.f * 0.6) * 7 * Math.sin((i / 9) * Math.PI)); rope('#efe2c4', 5, 6, p); for (let i = 1; i < 9; i++) line('#b89a6a', 1.6, p[i * 2] - 4, p[i * 2 + 1] - 5, p[i * 2] + 3, p[i * 2 + 1] + 5); glow(c, '#e8b840', x, y, 46, 0.6); facingX(c, x, y, d, 1.4, () => { ball('#efe2c4', 0, 0, 10); line('#b89a6a', 1.6, -8, -4, 7, 5); line('#b89a6a', 1.6, -6, 6, 8, -3); dot('#ffd23a', 2, 0, 3); }); }
};
Object.assign(RIDES, {
  sleipnir: f => { X.save(); X.translate(-6, 30); X.scale(1.35, 1.35); for (const ph of [0, 1.1]) quad({ c: ph ? '#aebbd6' : '#dfe6f4', eye: '#4fb7ff', horse: 1, mane: '#6a7cc0', tail: 'bush', d: '#8fa0cc' }, f.clock * 0.42 + ph); X.restore(); },
  stag: f => { X.save(); X.translate(-4, 26); X.rotate(clamp(f.vy * 0.03, -0.6, 0.4)); X.scale(1.25, 1.25); quad({ c: '#d9c2a0', d: '#ffffff', eye: '#5a9ae8', tail: 'thin', horn: '#efe2c8', ear: 16 }, f.f * 0.5); X.restore(); },
  sandals: f => { const w = Math.sin(f.f * 0.8) * 26; for (const [x, y] of [[-14, -4], [10, -2]]) for (let i = 0; i < 4; i++) leaf(i % 2 ? '#ffe08a' : '#ffffff', x, y, 200 + i * 20 - w, 34 - i * 4, 7); },
  dawn: f => { glow(X, '#ffcf4a', 0, -60, 100, 0.6); wingPair(f, ['#ffe27a', '#ff8a3a'], 78, 6, 13); },
  sunfalcon: f => { glow(X, '#ffb02e', 0, -60, 90, 0.5); wingPair(f, ['#ffc93a', '#2f7ab8'], 84, 7, 12); },
  thundercloud: f => { const t = f.clock * 0.1, P = [[-34, 6, 14], [-16, 2, 18], [6, 0, 20], [28, 4, 15], [42, 8, 9]]; for (const [a, b, r] of P) dot(INK, a, b + Math.sin(t + a) * 1.6, r + 2.6); for (const [a, b, r] of P) dot('#5a4a86', a, b + Math.sin(t + a) * 1.6, r); for (const [a, b, r] of P) dot('#8a7ab8', a - 1, b - 4 + Math.sin(t + a) * 1.6, r * 0.6); if (f.clock % 9 < 3) boltLine(zigzag(-10, 14, 6, 52, 9, 5), 2.6, '#ffffff', '#fff06a'); }
});

/* ---- more ways to fight ---- */
/* Many quick blows on the spot, the last one throws. */
const flurry = (name, desc, cd, o) => { const n = o.n || 6, each = o.each || 4, at = o.at || 7, end = at + n * each, R = o.reach || 96; return power(name, desc, cd, Object.assign({
  len: end + 18, lift: 3, gravK: 0.2, pose: (m, f) => { const i = Math.floor((f - at) / each); return f < at ? ['w', STRIKES[o.moves[0]].w, at - 1] : f < end ? ['s' + i, STRIKES[o.moves[i % o.moves.length]].h, 2] : ['r', relaxed(m), 12]; },
  tick(m, f) { if (f < at) { m.vx *= 0.7; return; } if (f >= end) return; const i = Math.floor((f - at) / each); if (!m.ground) m.vy = Math.min(m.vy, 1.4); m.edgeHold = !!m.ground; if ((f - at) % each) { m.vx *= 0.86; return; } m.vx = m.dir * (o.step || 3.6); Sound.play(i === n - 1 ? 'swingBig' : 'swing', m.pan); FX.swipes.push({ owner: m, f: 0, cols: m.god.fx, r: R * 0.86, th: 22, cy: -50, len: 8, a0: i % 2 ? 200 : 20, a1: i % 2 ? 20 : 190 }); if (o.each1) o.each1(m, i); },
  live(m, f) { const i = Math.floor((f - at) / each); if (f < at || f >= end) return null; const box = { x: m.dir > 0 ? m.x - 16 : m.x + 16 - R, y: m.y - m.h - 6, w: R, h: m.h + 4 }; return i < n - 1 ? { box, win: i, H: { d: o.sting || 1.5, b: 13, ang: 40, set: true, stun: each + 9, multi: true, melee: true } } : { box, win: i, H: Object.assign({ d: 6, b: 48, g: 68, ang: 42, heavy: true, melee: true }, o.H) }; },
  ai: { min: 0, max: R * 0.95, dy: 56 }
}, o)); };
/* A stance that answers the next blow and sends shots back. */
const riposte = (name, desc, cd, over, o) => Object.assign({}, SPECIALS.athena, { name, desc, cd, over }, o);
/* Trades places with the rival. */
const trade = (name, desc, cd, far, o) => cast(name, desc, cd, 13, m => {
  const t = m.foe; if (!t.hittable() || t.state === 'ledge' || t.state === 'climb' || t.state === 'bound' || hyp(t.x - m.x, t.cy - m.cy) > far) { m.c1 = 40; FX.word(m.x, m.y - m.h - 14, 'Too far', '#ffffff'); return; }
  for (const f of [m, t]) for (let i = 0; i < 9; i++) FX.add({ kind: 'puff', x: f.x + rnd(-24, 24), y: f.cy + rnd(-40, 40), vy: -0.6, life: 24, size: rnd(8, 16), col: m.god.fx[i % 2 ? 1 : 2], a: 0.7 }); const a = [m.x, m.y], b = [t.x, t.y]; for (const [f, q] of [[m, b], [t, a]]) { f.x = f.px = q[0]; f.y = f.py = q[1]; f.ground = null; f.edgeHold = false; clearRock(f); } m.vx = m.vy = 0; m.inv = Math.max(m.inv, 10); m.dir = sgn(t.x - m.x || m.dir); m.sp.grab = true; strike(m, t, Object.assign({ d: 6, b: 30, g: 20, ang: 76, stun: 26, dir: sgn(t.x - m.x || 1) }, o), t.x, t.cy); Sound.play('dodge', m.pan); Sound.play('smash', t.pan);
}, { len: 34, lift: 5, gravK: 0.1, wp: SP.raise, hp: SP.roarH, ai: { min: 90, max: far * 0.9, dy: far * 0.7 } });
/* Something good for the one who does it. */
const boon = (name, desc, cd, kind, fire, o = {}) => power(name, desc, cd, Object.assign({ len: 34, lift: 2, pose: (m, f) => (f < 12 ? ['w', o.wp || SP.roarW, 9] : ['h', o.hp || SP.roarH, 3]), tick(m, f) { if (f === 12) { fire(m); FX.ring(m.x, m.cy, m.god.fx[1], 14, 10, 18, 10); } }, ai: { self: kind } }, o));
const lob = (m, look, o) => new Shot(Object.assign({ owner: m, look, x: m.x + m.dir * 44, y: m.y - m.h * 0.68, vx: m.dir * 12 }, o));
const pillars = (m, pal, xs, each, H, o = {}) => new Volley(Object.assign({ owner: m, x: 0, y: 0, count: xs.length, every: each, make(e, i) { const s = floorBelow(xs[i], o.y === undefined ? -40 : o.y); new HellPillar({ owner: m, x: xs[i], y: s ? s.y : 330, dir: m.dir, pal, wide: o.wide || 1, H }); Sound.play('pillar', clamp(xs[i] / 900, -1, 1)); G.shake = Math.max(G.shake, 7); } }, o));
/* Draws a bow; the longer it is held the harder the arrow flies. */
const archery = (name, desc, cd, loose) => Object.assign({}, KIT.apollo[0], { name, desc, cd, tick(m, f) {
  const s = m.sp; if (f === 1) { s.q = 0; Sound.play('charge', m.pan); } if (f === 13 && m.pad.h.spc && s.q < 40) { m.f--; s.q++; if (!m.ground) m.gravK = 0.5; if (s.q % 4 === 0) FX.sparks(m.x + m.dir * 40, m.y - m.h * 0.7, 2, m.god.fx, 3 + s.q * 0.1, { g: 0 }); if (s.q === 40) { Sound.play('ready', m.pan); m.flash = 4; m.flashCol = m.god.fx[1]; } return; }
  if (f !== 15) return; const up = m.pad.h.up, down = m.pad.h.down && !m.ground; loose(m, s.q / 40, up || down ? 0.82 : 1, up ? -0.57 : down ? 0.57 : 0); Sound.play('zap', m.pan); m.vx = -m.dir * (2 + s.q / 10); } });
const drawMirror = (c, f, x, y) => { if (f.f > 44 && f.f < 100) return; X = c; X.save(); X.translate(x + f.dir * 30, y); X.scale(f.dir, 1); const g = 1 + 0.06 * Math.sin(f.f * 0.5); glow(c, f.god.fx[1], 0, 0, 84, 0.8); X.scale(0.62 * g, g); for (let i = 0; i < 12; i++) leaf(i % 2 ? '#ff8a3a' : '#ffd23a', Math.cos((i / 12) * TAU) * 38, Math.sin((i / 12) * TAU) * 38, i * 30, 18, 8); ball(GOLD, 0, 0, 42); dot('#bfeaff', 0, 0, 32); flat('#ffffff', -22, -10, -4, -28, 8, -26, -20, 6); X.restore(); };
/* The plain stamp of the foot and the plain leap at the rival, for powers that add something to them. */
const Q0 = quake('', '', 0, { R: 170, H: { d: 10, b: 48, g: 78, ang: 72, heavy: true, shock: 18 }, snd: 'thunder' }), SEEK = frenzy('', '', { sting: 1, last: 1, end: 'slashSide', moves: ['slashSide'] });
const clap = m => { for (const s of [-1, 1]) { const x = m.x + s * 128, g = floorBelow(x, m.y - 30); if (g && g.y - m.y < 90) new VajraStrike({ owner: m, x, y: g.y, tall: 520, pal: BOLTS, H: { d: 8, b: 44, g: 62, ang: 76, heavy: true, shock: 18 } }); } };
const RAINBOW = ['#ff5a5a', '#ffb03a', '#ffe66b', '#5ae07a', '#4fb7ff', '#b07aff'], GOLDFIRE = ['#7a3a0a', '#e8821e', '#ffc83a', '#ffe99a', '#fffdf0'], BOLTS = ['#ffffff', '#9fe6ff', '#3a7ad6'], DRUMBOLT = ['#ffffff', '#fff06a', '#8a5aff'];

Object.assign(KIT, {
  thor: [
    cast('Mjolnir', 'The hammer flies out and always comes back.', 92, 11, m => { lob(m, 'mjolnir', { vx: m.dir * 21, vy: m.pad.h.up ? -8 : 0, comes: true, brake: 0.8, r: 26, life: 110, weapon: true, light: false, H: { d: 7.5, b: 38, g: 58, ang: 46, heavy: true, shock: 12 } }); Sound.play('swingBig', m.pan); }, { can: m => ownCount(m, Shot) < 1, ai: { min: 110, max: 400, dy: 60 } }),
    rush('Storm Charge', 'Runs in with lightning on both shoulders. Nothing stops it.', 105, { at: 11, end: 30, speed: 15.5, tank: true, snd: 'thunder', H: { d: 10, b: 47, g: 76, ang: 42, shock: 18 }, trail(m) { FX.arcs(m.x + m.dir * 20, m.cy, 2, 64, BOLTS, 8); } }),
    rise('Hammer Flight', 'Throws the hammer up and holds on.', 50, { v: 20, vx: 3.4, H: { d: 9, b: 48, g: 70, ang: 80, shock: 14 }, hp: SP.leapU, snd: 'thunder', trail(m) { FX.arcs(m.x, m.y - m.h, 1, 50, BOLTS, 7); } }),
    quake('Thunderclap', 'Beats the ground. Lightning answers on both sides.', 165, { R: 170, H: { d: 10, b: 48, g: 78, ang: 72, heavy: true, shock: 18 }, snd: 'thunder', ep: SP.plant, land(m) { const p = m.sp.phase; Q0.land(m); if (p === 1) clap(m); }, tick(m, f) { const p = m.sp.phase; Q0.tick(m, f); if (p !== 2 && m.sp.phase === 2) clap(m); } }),
    summon('Hammer of the Heavens', 'Mjolnir grows as large as a hall and falls.', m => new Fall({ owner: m, look: 'mjolnir', x: clamp(m.foe.x, STAGE.x1, STAGE.x2), y: -1050 }))
  ],
  odin: [
    cast('Thought and Memory', 'Two ravens hunt your rival, one after the other.', 128, 11, m => { new Volley({ owner: m, x: 0, y: 0, count: 2, every: 14, make(e, i) { lob(m, 'raven', { y: m.y - m.h * 0.95, vx: m.dir * (9 + i), vy: i ? 2 : -4, turn: 0.085, r: 18, life: 90, H: { d: 4.4, b: 34, g: 40, ang: 58, heavy: true } }); Sound.play('chakra', m.pan); } }); }, { can: m => ownCount(m, Shot) < 2, ai: { min: 140, max: 700, dy: 260 } }),
    cast('Gungnir', 'The spear that never misses its mark.', 96, 14, m => { lob(m, 'gungnir', { x: m.x + m.dir * 54, vx: m.dir * 20, vy: clamp((m.foe.cy - m.cy) * 0.02, -5, 5), turn: 0.045, r: 21, life: 52, weapon: true, H: { d: 11, b: 42, g: 68, ang: 38, heavy: true } }); Sound.play('swingBig', m.pan); }, { ai: { min: 130, max: 760, dy: 130 } }),
    glide('Sleipnir', 'Rides the horse with eight legs across the sky.', 70, Object.assign({ v: 9.6, time: 46, hp: SP.ride, snd: 'horn' }, rideShow('sleipnir'))),
    cast('Rune Snare', 'Carves a rune that holds whoever steps on it.', 250, 13, m => { const x = m.x + m.dir * 60, s = floorBelow(x, m.y - 20); if (!s) { m.c3 = 24; return; } new Trap({ owner: m, x, y: s.y, look: 'rune', hold: 56, d: 7, word: 'Bound' }); Sound.play('charge', m.pan); }, { wp: SP.raise, hp: SP.plant, can: m => ownCount(m, Trap) < 2, ai: { min: 110, max: 900, dy: 900, self: 'trap' } }),
    summon('The Wild Hunt', 'The riders of the sky gallop over the field.', across('hunt', { w: 250, h: 190 }))
  ],
  loki: [
    cast('Fan of Knives', 'Three knives at once, each on its own path.', 70, 10, m => { for (const q of [-1, 0, 1]) lob(m, 'dagger', { vx: m.dir * (17 - Math.abs(q)), vy: q * 4.6 - (m.pad.h.up ? 5 : 0), r: 14, life: 40, H: { d: 4.6, b: 30, g: 34, ang: 46, stun: 15 } }); Sound.play('swing', m.pan); }, { len: 28, ai: { min: 60, max: 460, dy: 110 } }),
    trade('Switch', 'You stand where they stood, and they do not like it.', 150, 480),
    blink('Smoke Step', 'Gone in smoke, back with a bang.', 55, { out(m) { for (let i = 0; i < 12; i++) FX.add({ kind: 'puff', x: m.x + rnd(-26, 26), y: m.cy + rnd(-44, 44), vy: -0.5, life: 30, size: rnd(9, 18), col: i % 2 ? '#2f5a3a' : '#7fe86a', a: 0.6 }); } }),
    power('False Loki', 'A double runs ahead and bursts at a touch. You fade from sight.', 250, { len: 26, lift: 5, gravK: 0.2, pose: () => ['w', SP.ruin, 6], tick(m, f) { if (f !== 8) return; const s = floorBelow(m.x, m.y - 6), y = s && s.y - m.y < 120 ? s.y : m.y; new Double({ owner: m, x: m.x, y, dir: m.dir, pose: STRIKES.dashKick.w, alt: m.alt, form: m.form, life: 96 }); m.veil = 120; m.inv = Math.max(m.inv, 12); m.vx = -m.dir * 8; Sound.play('dodge', m.pan); }, can: m => ownCount(m, Decoy) < 1, ai: { min: 80, max: 460, dy: 60 } }),
    summon('Midgard Serpent', 'The snake around the world comes up to bite.', m => new Volley({ owner: m, x: 0, y: 0, count: 4, every: 30, make(e, i) { const t = m.foe, big = i === 3; new Lunge({ owner: m, x: clamp(t.x + t.vx * 8, STAGE.x1 - 40, STAGE.x2 + 40), y: 4, flip: m.dir, chase: 5, size: big ? 1.7 : 1.1, w: big ? 210 : 140, h: big ? 420 : 290, delay: big ? 34 : 20, H: big ? { d: 15, b: 62, g: 92, ang: 78, heavy: true, last: true } : { d: 5, b: 42, g: 28, ang: 84, heavy: true, stun: 20 } }); } }))
  ],
  artemis: [
    archery('Moon Arrow', 'Hold to draw. A full draw looses three arrows.', 34, (m, q, cx, cy) => { const one = (a, k) => new Shot({ owner: m, look: 'moonarrow', x: m.x + m.dir * 46, y: m.y - m.h * 0.68, vx: m.dir * (16 + q * 11) * cx, vy: (16 + q * 11) * cy + a, r: 14, size: 1 + q * 0.4, life: 60, H: { d: k, b: 31 + q * 8, g: 44 + q * 28, ang: 40, heavy: q > 0.4 } }); if (q < 1) one(0, 6.6 + q * 5.6); else for (const a of [-3.4, 0, 3.4]) one(a, 5.8); }),
    cast('Hounds of the Hunt', 'Two hounds run your rival down.', 130, 12, m => { new Volley({ owner: m, x: 0, y: 0, count: 2, every: 11, make() { lob(m, 'hound', { y: m.y - 24, vx: m.dir * 12.5, g: 0.55, runs: true, r: 24, life: 70, H: { d: 4.6, b: 36, g: 42, ang: 64, heavy: true } }); } }); Sound.play('horn', m.pan); }, { hp: SP.discW, can: m => ownCount(m, Shot) < 3, ai: { min: 90, max: 620, dy: 40 } }),
    rise('Stag Leap', 'The golden stag carries you up and forward.', 45, Object.assign({ v: 18, vx: 7.5, hp: SP.ride, H: { d: 8, b: 46, g: 62, ang: 66 } }, rideShow('stag'))),
    cast('Crescent Ward', 'Three moons circle you, cut your rival and stop arrows.', 300, 12, m => { new Orbit({ owner: m, look: 'crescent', n: 3, R: 82, life: 170, rehit: 36, ward: true, H: { d: 3.4, b: 38, g: 30, ang: 60, stun: 15 } }); Sound.play('chakra', m.pan); }, { wp: SP.raise, hp: SP.ruin, can: m => ownCount(m, Orbit) < 1, ai: { min: 0, max: 420, dy: 300, self: 'trap' } }),
    summon('Night of Arrows', 'The moon looses every arrow it has.', m => new Volley({ owner: m, x: 0, y: 0, count: 26, every: 5, wait: 14, make(e, i) { const t = m.foe, end = i === 25, x = (awake(t) && (i % 2 || end) ? t.x + t.vx * 9 : rnd(-430, 430)); new Shot({ owner: m, look: 'moonarrow', x: x - 150, y: -760, vx: end ? 7 : 6, vy: end ? 34 : 29, r: end ? 34 : 18, size: end ? 2.6 : 1.4, life: 60, light: false, H: end ? { d: 13, b: 62, g: 92, ang: 70, heavy: true, last: true } : { d: 3.6, b: 26, g: 24, ang: 70, stun: 15 } }); if (i % 2 === 0) Sound.play('zap', clamp(x / 900, -1, 1)); } }))
  ],
  hermes: [
    flurry('Winged Kicks', 'A blur of kicks, the last one from the heel.', 74, { n: 7, each: 3, at: 5, moves: ['spinKick', 'dashKick', 'kickUp'], reach: 92, step: 5, sting: 1.4, H: { d: 7, b: 50, g: 72, ang: 40 } }),
    power('Quicksilver', 'Press again up to three times, and turn between dashes.', 82, { len: 40, lift: 3, gravK: 0.1, pose: (m, f) => (f < 5 ? ['w', SP.leapW, 4] : f < 13 ? ['h' + (m.sp.n || 0), STRIKES.dashKick.h, 2] : ['r', relaxed(m), 9]),
      tick(m, f) { const s = m.sp; if (f === 1) s.n = 0; if (f < 5) { m.vx *= 0.6; m.vy *= 0.5; return; } if (f === 5) { s.vy = m.pad.h.up && !m.ground ? -11 : 0; Sound.play('dash', m.pan); FX.puffs(m.x, m.y, 4, { dir: -m.dir }); } if (f < 13) { m.edgeHold = !!m.ground; m.noGrav = true; m.vx = m.dir * 23; m.vy = s.vy; m.ghost(); } if (f === 13) { m.noGrav = false; m.gravK = 1; m.vx *= 0.35; m.vy *= 0.4; } if (f >= 13 && f < 24 && s.n < 2 && m.pad.b.spc > 0) { m.pad.take('spc'); s.n++; if (m.pad.x) m.dir = m.pad.x; m.f = 3; } if (f > 10) s.grab = true; },
      live: (m, f) => (f >= 5 && f < 13 ? { box: { x: m.x - 36, y: m.y - m.h, w: 72, h: m.h }, win: m.sp.n, H: { d: 6, b: m.sp.n < 2 ? 30 : 46, g: m.sp.n < 2 ? 24 : 74, ang: m.sp.n < 2 ? 70 : 44, heavy: true, melee: true } } : null), ai: { min: 70, max: 300, dy: 56, dash: true } }),
    glide('Talaria', 'The winged sandals. Quick and hard to catch.', 45, Object.assign({ v: 12, time: 34, hp: SP.leapU, snd: 'jump2', H: { d: 5 } }, rideShow('sandals'))),
    seize('Pickpocket', 'Takes a share of their ultimate charge.', 150, { reach: 84, hold: m => (m.sp.over ? ['z', POSES_FULL.tossF, 4] : ['h', POSES_FULL.hold, 5]), done(m, t, s) { if (s.t === 12) { const q = Math.min(22, t.ult); t.ult -= q; m.gain(q + 8); t.hudKick = m.hudKick = 10; Sound.play('catch', m.pan); FX.word(m.x, m.y - m.h - 16, 'Stolen', '#ffe08a'); FX.sparks(t.x, t.cy, 16, ['#ffe08a', '#ffffff'], 9); } if (s.t === 20) { s.over = 1; strike(m, t, { d: 9, b: 46, g: 66, ang: 48, heavy: true, last: true, grab: true, dir: m.dir }, t.x, t.cy); Sound.play('smash', m.pan); } if (s.t > 32) { m.noGrav = false; m.neutral(); } } }),
    frenzy('Faster Than Sight', 'A dozen blows before the first is felt.', { sting: 2.5, last: 13, end: 'spinKick', moves: ['spinKick', 'slashSide', 'kickUp', 'dashKick'] })
  ],
  amaterasu: [
    cast('Mirror Ray', 'Sunlight gathered in the sacred mirror.', 92, 13, m => { new Ray({ owner: m, len: 430, wide: 26, ox: 26, oy: m.h * 0.62, life: 22, H: { d: 5.6, b: 42, g: 70, ang: 34, heavy: true } }); Sound.play('beam', m.pan); m.vx = -m.dir * 2; }, { len: 44, wp: SP.discW, hp: SP.loose, ai: { min: 80, max: 420, dy: 40 } }),
    rush('Dawn Slash', 'Steps through her rival, and the light cuts a moment later.', 95, { at: 9, end: 19, speed: 23, through: true, wp: STRIKES.slashFar.w, hp: STRIKES.slashSide.h, snd: 'fire', H: { d: 4, b: 16, g: 6, ang: 80, stun: 24, heavy: false }, onHit(m, t) { new Cut({ owner: m, x: t.x, y: t.cy, ang: -24, len: 230, delay: 14, wide: 34, H: { d: 7, b: 46, g: 72, ang: 52, heavy: true, dir: m.dir } }); }, trail(m) { FX.ember(m.x, m.cy, m.god.fx, { w: 20, h: 50, size: 1.8 }); } }),
    glide('Wings of Dawn', 'Rises like the morning sun.', 65, Object.assign({ v: 9.2, time: 50, snd: 'aegis', H: { d: 7 } }, rideShow('dawn'))),
    riposte('Sacred Mirror', 'What strikes the mirror comes back brighter.', 118, drawMirror),
    summon('Break of Day', 'Pillars of light sweep in, and the sun rises around her.', m => { const s = sgn(m.foe.x - m.x || m.dir), xs = []; for (let i = 0; i < 8; i++) xs.push(m.x + s * 460 - s * i * 62); pillars(m, GOLDFIRE, xs, 9, { d: 4, b: 34, g: 22, ang: 84, stun: 18, heavy: true }, { wait: 6, wide: 0.9 }); new Volley({ owner: m, x: 0, y: 0, count: 1, every: 1, wait: 88, make() { new Blast({ owner: m, x: m.x, y: m.cy, r: 300, life: 36, hot: 14, H: { d: 18, b: 62, g: 92, ang: 62, heavy: true, last: true } }); Sound.play('pillar', m.pan); Sound.play('ultimate', m.pan); G.shake = Math.max(G.shake, 22); G.boltFlash = 8; } }); }, { len: 108, pose: (m, f) => (f < 86 ? ['w', SP.raise, 10] : ['h', SP.ruin, 3]) })
  ],
  susanoo: [
    cast('Gale Cut', 'A blade of wind that goes through everything.', 74, 10, m => { lob(m, 'windcut', { vx: m.dir * 17, vy: m.pad.h.up ? -6 : 0, r: 28, life: 42, pierce: true, H: { d: 9, b: 40, g: 60, ang: 42, heavy: true } }); Sound.play('swingBig', m.pan); }, { wp: STRIKES.slashSide.w, hp: STRIKES.slashSide.h, ai: { min: 90, max: 560, dy: 56 } }),
    rush('Drawn Blade', 'One step, one cut, and the sword is back in its sheath.', 110, { at: 13, end: 21, speed: 29, through: true, wp: SP.ramW, hp: STRIKES.slashFar.h, snd: 'swingBig', H: { d: 12, b: 46, g: 78, ang: 40 }, trail(m) { FX.sparks(m.x, m.cy, 2, m.god.fx, 10, { g: 0, ang: m.dir > 0 ? Math.PI : 0, spread: 0.2 }); } }),
    rise('Waterspout', 'The sea lifts you up and spins.', 52, { v: 19.5, n: 5, sting: 1.3, spin: true, snd: 'wave', H: { d: 5, b: 50, g: 60, ang: 82 }, start(m) { new HellPillar({ owner: m, x: m.x, y: m.y + 4, dir: m.dir, pal: SEAWATER, wide: 0.7, H: { d: 2.5, b: 58, g: 18, ang: 88 } }); }, trail(m) { for (let i = 0; i < 2; i++) FX.add({ kind: 'drop', x: m.x + rnd(-24, 24), y: m.y + rnd(-20, 30), vx: rnd(-3, 3), vy: rnd(-3, 4), g: 0.3, life: 24, size: rnd(2, 6), col: pick(SEAWATER) }); } }),
    cast('Eight Cuts', 'Lines hang in the air in front of you, then open.', 170, 12, m => { new Volley({ owner: m, x: m.x + m.dir * 120, y: m.cy, count: 6, every: 4, make(e, i) { new Cut({ owner: m, x: e.x + cosOf(i * 2.1) * 34, y: e.y + sinOf(i * 2.1) * 30, ang: i * 67 - 40, len: 190, delay: 24, wide: 22, H: i === 5 ? { d: 8, b: 50, g: 74, ang: 58, heavy: true, dir: m.dir } : { d: 2, b: 12, ang: 84, set: true, stun: 12, multi: true } }); } }); Sound.play('swing', m.pan); }, { wp: STRIKES.dual.w, hp: STRIKES.dual.h, ai: { min: 50, max: 220, dy: 70 } }),
    summon('Eight-Headed Dragon', 'Yamata no Orochi, every head at once.', m => new Volley({ owner: m, x: 0, y: 0, count: 8, every: 13, wait: 8, make(e, i) { const t = m.foe, end = i === 7, x = end || i % 2 ? t.x + t.vx * 6 : t.x + (i % 4 ? 170 : -170); new Lunge({ owner: m, look: 'dragon', x: clamp(x, STAGE.x1 - 40, STAGE.x2 + 40), y: 4, flip: i % 2 ? 1 : -1, chase: end ? 6 : 2, size: end ? 1.8 : 1.15, w: end ? 180 : 110, h: end ? 380 : 250, delay: end ? 30 : 18, H: end ? { d: 14, b: 62, g: 92, ang: 78, heavy: true, last: true } : { d: 4, b: 40, g: 24, ang: 84, heavy: true, stun: 18 } }); } }))
  ],
  raijin: [
    cast('Drum Sparks', 'Three beats, three sparks that bounce along.', 88, 10, m => { new Volley({ owner: m, x: 0, y: 0, count: 3, every: 6, make(e, i) { lob(m, 'drumspark', { vx: m.dir * (9 + i * 2.4), vy: -5 + i, g: 0.42, hops: 3, r: 16, life: 95, H: { d: 4.6, b: 30, g: 36, ang: 64, stun: 16, shock: 14 } }); Sound.play('thunder', m.pan); } }); }, { wp: STRIKES.dual.w, hp: STRIKES.dual.h, can: m => ownCount(m, Shot) < 4, ai: { min: 70, max: 460, dy: 90 } }),
    rush('Rolling Thunder', 'Spins forward behind a wall of drums.', 105, { at: 9, end: 33, speed: 13, n: 5, sting: 1.5, spin: true, round: true, w: 92, snd: 'thunder', hp: STRIKES.airDual.h, H: { d: 6, b: 48, g: 68, ang: 46, shock: 16 }, trail(m) { FX.arcs(m.x, m.cy, 2, 70, DRUMBOLT, 8); } }),
    glide('Thunderhead', 'Rides his black cloud. It bites from below.', 70, Object.assign({ v: 9, time: 50, hp: SP.ride, snd: 'thunder', trail(m, f) { if (f % 18 === 0) { const s = floorBelow(m.x, m.y + 10); new VajraStrike({ owner: m, x: m.x, y: s ? s.y : m.y + 260, tall: s ? Math.max(40, s.y - m.y - 14) : 240, pal: DRUMBOLT, H: { d: 5, b: 36, g: 40, ang: 80, shock: 12 } }); Sound.play('zap', m.pan); } } }, rideShow('thundercloud'))),
    cast('Thunder Drums', 'Each beat sends lightning further out on both sides.', 180, 12, m => { const x = m.x, y = m.y; new Volley({ owner: m, x, y, count: 3, every: 9, make(e, i) { for (const s of [-1, 1]) { const q = x + s * (88 + i * 92), g = floorBelow(q, y - 30); if (g && g.y - y < 90) new VajraStrike({ owner: m, x: q, y: g.y, tall: 460, pal: DRUMBOLT, H: { d: 7, b: 44, g: 60, ang: 74, heavy: true, shock: 16 } }); } Sound.play('thunder', m.pan); G.shake = Math.max(G.shake, 7); } }); }, { len: 46, wp: SP.raise, hp: STRIKES.dual.h, ai: { min: 60, max: 300, dy: 80 } }),
    summon('Ring of Drums', 'Eight great drums circle the god and the storm keeps time.', m => { new Orbit({ owner: m, look: 'drum', n: 8, R: 150, pace: 0.06, life: 170, rehit: 13, r: 26, H: { d: 1.8, b: 24, g: 18, ang: 70, stun: 13, shock: 8 } }); new Barrage({ owner: m, kind: 'bolt', x: 0, y: 0, life: 165, every: 13 }); })
  ],
  anubis: [
    cast('Jackal Spirit', 'A jackal of shadow and gold runs along the ground.', 84, 11, m => { lob(m, 'jackal', { y: m.y - 24, vx: m.dir * 13, g: 0.6, runs: true, r: 26, life: 66, H: { d: 8.5, b: 40, g: 56, ang: 56, heavy: true } }); Sound.play('roar', m.pan); }, { hp: SP.discW, can: m => ownCount(m, Shot) < 2, ai: { min: 90, max: 620, dy: 40 } }),
    power('Mummy Wrap', 'Linen that catches your rival and pulls them in.', 105, { len: 60, lift: 3, gravK: 0.15, pose: (m, f) => (f < 9 ? ['w', SP.throwW, 7] : ['h', SP.loose, 3]), tick(m, f) { m.vx *= 0.8; if (f === 9) { new Hook({ owner: m, x: m.x, y: m.y - m.h * 0.6, look: 'bandage', max: 310, H: { d: 5, b: 0, ang: 90, set: true, stun: 6 }, E: { d: 8, b: 50, g: 54, ang: 70, heavy: true, last: true } }); Sound.play('swing', m.pan); } if (f > 12 && f < 50 && ownCount(m, Hook) < 1) m.f = 50; }, ai: { min: 80, max: 300, dy: 36 } }),
    blink('Sandstorm Step', 'Falls apart into sand and stands up elsewhere.', 58, { snd: 'dash', out(m) { for (let i = 0; i < 18; i++) FX.add({ kind: 'puff', x: m.x + rnd(-24, 24), y: m.cy + rnd(-46, 46), vx: rnd(-2, 2), vy: rnd(-1, 1), life: 30, size: rnd(5, 12), col: i % 2 ? '#e0b86a' : '#f2dca4', a: 0.7 }); } }),
    cast('Tomb Seal', 'A sealed tomb waits underfoot and swallows whoever wakes it.', 260, 13, m => { const x = m.x + m.dir * 56, s = floorBelow(x, m.y - 20); if (!s) { m.c3 = 24; return; } new Trap({ owner: m, x, y: s.y, look: 'tomb', r: 108, cols: ['#fff0b8', '#e8b840', '#3a9ad0'], H: { d: 12.5, b: 52, g: 78, ang: 82, heavy: true } }); Sound.play('stone', m.pan); }, { wp: SP.raise, hp: SP.plant, can: m => ownCount(m, Trap) < 2, ai: { min: 120, max: 900, dy: 900, self: 'trap' } }),
    power('', '', 0, Object.assign({}, SEEK, { name: 'Weighing of the Heart', desc: 'Catch your rival and lay the heart on the scale. Deeper wounds weigh more.', pose: (m, f) => (m.sp.got ? ['z', SP.raise, 8] : f < 10 ? ['w', SP.ramW, 8] : f < 30 ? ['h', SP.ram, 3] : ['r', relaxed(m), 14]), onHit(m, t, r) { if (r === 'shield') { m.f = 30; m.vx = -m.dir * 4; return; } m.sp.got = 1; m.sp.t = 100; m.vx = m.vy = 0; m.spLen = m.f + 134; m.noGrav = true; m.inv = 140; t.holdStill(SEIZED, 140); if (t.y > -60) t.y = -60; new Judgement({ owner: m, x: t.x, y: t.cy }); Sound.play('ultimate', m.pan); }, tick(m, f) { if (m.sp.got) { m.vx = m.vy = 0; m.noGrav = true; if (m.foe.state !== 'bound' && f > 40) { m.noGrav = false; m.gravK = 1; m.neutral(); } return; } SEEK.tick(m, f); } }))
  ],
  ra: [
    cast('Solar Flare', 'A small sun that bursts where it lands.', 86, 11, m => { lob(m, 'flare', { vx: m.dir * 13.5, vy: m.pad.h.up ? -7 : -1, r: 18, life: 46, boom: { r: 80, H: { d: 7.8, b: 40, g: 60, ang: 60, heavy: true } } }); Sound.play('fire', m.pan); }, { ai: { min: 100, max: 560, dy: 80 } }),
    rush('Falcon Dive', 'Swoops across, or upwards with the up key.', 95, { at: 8, end: 24, speed: 19.5, lifts: true, hp: SP.fly, snd: 'dash', H: { d: 9, b: 45, g: 72, ang: 46 }, trail(m) { FX.ember(m.x, m.cy, m.god.fx, { w: 20, h: 40, size: 1.6 }); }, under(f) { if (f.f > 7 && f.f < 26) RIDES.sunfalcon(f); } }),
    glide('Wings of the Sun', 'Falcon wings that carry you far.', 62, Object.assign({ v: 9.8, time: 48, snd: 'aegis' }, rideShow('sunfalcon'))),
    cast('Obelisk', 'Raises an obelisk that shoots sunbeams on its own.', 340, 14, m => { const x = clamp(m.x + m.dir * 70, STAGE.x1 + 24, STAGE.x2 - 24), s = floorBelow(x, m.y - 30) || STAGE.floor; new Sentry({ owner: m, x, y: s.y, look: 'obelisk', life: 290, every: 74, act(e, t) { const dx = t.x - e.x, dy = t.cy - (e.y - 112), q = hyp(dx, dy) || 1; new Shot({ owner: m, look: 'flare', x: e.x, y: e.y - 112, vx: (dx / q) * 12, vy: (dy / q) * 12, size: 0.72, r: 17, life: 62, H: { d: 5, b: 34, g: 38, ang: 56, stun: 16 } }); Sound.play('beam', e.x / 900); } }); Sound.play('stone', m.pan); }, { wp: SP.raise, hp: SP.plant, can: m => ownCount(m, Sentry) < 1, ai: { min: 90, max: 900, dy: 900, self: 'trap' } }),
    summon('Barque of the Sun', 'The boat of Ra crosses the sky, right through your rival.', across('barge', { w: 260, h: 210 }))
  ]
});
