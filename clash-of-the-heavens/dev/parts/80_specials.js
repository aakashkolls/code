/* ============================================================================
   11. PROJECTILES AND HAZARDS
   ========================================================================== */
class Ent {
  constructor(o) { Object.assign(this, { f: 0, vx: 0, vy: 0, life: 60, rehit: 0, seen: new Map(), dead: false, light: false, reflects: false, front: true, power: 1 }, o); this.px = this.x; this.py = this.y; G.ents.push(this); }
  tick() { this.px = this.x; this.py = this.y; this.f++; this.step(); if (this.f >= this.life) this.dead = true; }
  step() { this.x += this.vx; this.y += this.vy; }
  box() { return null; }
  touch(t, b) { return overlaps(b, t.hurt()); }
  data() { return this.H; }
  tryHit(t) {
    if (this.dead || t === this.owner || !t.hittable()) return;
    const last = this.seen.get(t); if (last !== undefined && (!this.rehit || G.t - last < this.rehit)) return;
    const b = this.box(); if (!b) return;
    const S = t.state === 'special' ? t.spec : null;
    if (this.reflects && S && S.reflect && S.guard(t) && hyp(clamp(t.x, b.x, b.x + b.w) - t.x, clamp(t.cy, b.y, b.y + b.h) - t.cy) < 66) return S.reflect(t, this);
    if (!this.touch(t, b)) return;
    if (this.light && t.armor) return this.shatter(t);
    const H = this.data(t); if (!H) return;
    this.seen.set(t, G.t);
    const h = Object.assign({ dir: sgn(this.vx || t.x - this.x) }, H); h.d *= this.power;
    const c = contact(b, t.hurt()), r = strike(this.owner, t, h, c[0], c[1]);
    if (this.onHit) this.onHit(t, r);
  }
  shatter(by) { this.dead = true; Sound.play('shieldHit', by.pan); FX.sparks(this.x, this.y, 16, this.owner.god.fx, 11); FX.ring(this.x, this.y, '#ffffff', 10, 6, 12, 6); G.shake = Math.max(G.shake, 4); FX.word(by.x, by.y - by.h - 14, 'Shattered', '#ffb35a'); }
  draw() {}
}
/* The surface directly below a point, or null over the void. */
function floorBelow(x, y) { let best = null; for (const s of SURFACES) if (x >= s.x1 && x <= s.x2 && s.y >= y - 4 && (!best || s.y < best.y)) best = s; return best; }

class ZeusBolt extends Ent {
  constructor(o) { super(Object.assign({ life: 48, light: true, reflects: true, H: { d: 9.5, b: 28, g: 30, ang: 32, stun: 40, heavy: true, shock: 36 } }, o)); }
  step() { this.x += this.vx; if (this.f % 2 === 0) FX.sparks(this.x - this.vx, this.y, 1, ['#ffe66b', '#6fd6ff'], 4, { g: 0 }); }
  box() { return { x: this.x - 46, y: this.y - 14, w: 92, h: 28 }; }
  onHit() { this.dead = true; FX.arcs(this.x, this.y, 8, 90, ['#ffffff', '#4fb7ff'], 12); }
  draw(c, x, y) {
    const s = sgn(this.vx); X = c; glow(c, '#4fb7ff', x, y, 74, 0.7); glow(c, '#ffe66b', x + s * 24, y, 44, 0.8);
    boltLine(zigzag(x - s * 78, y + rnd(-6, 6), x + s * 48, y, 13, 8), 4.4, '#ffffff', '#4fb7ff'); boltLine(zigzag(x - s * 56, y + rnd(-10, 10), x + s * 44, y, 17, 7), 2.4, '#fffbe0', '#ffe66b');
    X.save(); X.translate(x + s * 20, y); X.scale(s * 1.15, 1.15); poly('#ffe04a', -30, 2, -6, -8, -4, -2, 16, -9, 17, -3, 44, 0, 14, 9, 12, 2.4, -7, 9, -9, 3); flat('#fffde8', -18, 1, -4, -5, -2, 0, 17, -5.6, 18, -1, 32, 0, 14, 5, 12, -0.6, -6, 5.6, -8, 1); X.restore();
  }
}
class TidalWave extends Ent {
  constructor(o) { super(Object.assign({ life: 66, reflects: true, rehit: 7, count: 0 }, o)); this.surf = floorBelow(this.x, this.y - 6); if (this.surf && this.surf.y - this.y > 60) this.surf = null; if (this.surf) this.y = this.py = this.surf.y; }
  get size() { return Math.min(1, 0.25 + this.f / 13) * (this.life - this.f < 12 ? (this.life - this.f) / 12 : 1); }
  step() {
    this.x += this.vx; if (!this.surf) { this.y += 1.2; const s = floorBelow(this.x, this.y - 8); if (s && s.y <= this.y + 2) { this.surf = s; this.y = s.y; } }
    else if (this.x < this.surf.x1 || this.x > this.surf.x2) { this.surf = null; this.life = Math.min(this.life, this.f + 26); }
    for (let i = 0; i < 2; i++) FX.add({ kind: 'drop', x: this.x + sgn(this.vx) * rnd(-40, 44), y: this.y - rnd(10, 92) * this.size, vx: this.vx * rnd(0.2, 1), vy: rnd(-4, -1), g: 0.34, life: rnd(12, 26), size: rnd(1.6, 4.4), col: pick(['#eafffb', '#46e6d6', '#1f9fc4']) });
  }
  box() { const k = this.size; return k < 0.3 ? null : { x: this.x - 52 * k, y: this.y - 104 * k, w: 104 * k, h: 108 * k }; }
  data() { return this.count < 3 && this.life - this.f > 12 ? { d: 1.8, b: Math.abs(this.vx) / LAUNCH * 1.12, ang: 14, set: true, lift: true, stun: 11, multi: true } : { d: 7, b: 64, g: 72, ang: 80, heavy: true }; }
  onHit(t, r) { this.count++; if (this.count > 3 || r === 'counter') { this.life = Math.min(this.life, this.f + 11); this.rehit = 0; for (let i = 0; i < 16; i++) FX.add({ kind: 'drop', x: this.x + rnd(-40, 40), y: this.y - rnd(0, 60), vx: rnd(-3, 3), vy: rnd(-14, -5), g: 0.45, life: rnd(24, 44), size: rnd(2, 6), col: pick(['#eafffb', '#46e6d6', '#1f9fc4']) }); } }
  draw(c, x, y) {
    const s = sgn(this.vx), k = this.size, t = this.f; X = c; X.save(); X.translate(x, y + 4); X.scale(s * k, k); X.lineJoin = 'round';
    const w = Math.sin(t * 0.35) * 4;
    const body = () => { X.beginPath(); X.moveTo(-92, 2); X.quadraticCurveTo(-56, -8, -36, -46); X.quadraticCurveTo(-14, -112 + w, 34, -108 + w); X.quadraticCurveTo(70, -102, 66, -68); X.quadraticCurveTo(62, -82, 44, -80); X.quadraticCurveTo(24, -76, 28, -44); X.quadraticCurveTo(32, -12, 66, 2); X.closePath(); };
    body(); inked('#1577ab'); X.save(); body(); X.clip();
    X.beginPath(); X.moveTo(-60, 4); X.quadraticCurveTo(-30, -24, -20, -58); X.quadraticCurveTo(-4, -98 + w, 34, -98 + w); X.quadraticCurveTo(10, -82, 12, -46); X.quadraticCurveTo(14, -14, 44, 4); X.closePath(); X.fillStyle = '#2fb6d6'; X.fill();
    X.beginPath(); X.moveTo(-20, 4); X.quadraticCurveTo(0, -30, -2, -60); X.quadraticCurveTo(2, -88 + w, 26, -92 + w); X.quadraticCurveTo(4, -70, 6, -40); X.quadraticCurveTo(8, -14, 24, 4); X.closePath(); X.fillStyle = '#7ff0e4'; X.fill(); X.restore();
    for (let i = 0; i < 9; i++) { const q = i / 8, a = -2.5 + q * 3.1; dot(INK, 36 + Math.cos(a) * 31, -76 + Math.sin(a) * 31 + w * 0.6, 8.6 - q * 2 + Math.sin(t * 0.5 + i)); }
    for (let i = 0; i < 9; i++) { const q = i / 8, a = -2.5 + q * 3.1; dot('#f4fffd', 36 + Math.cos(a) * 31, -76 + Math.sin(a) * 31 + w * 0.6, 7 - q * 2 + Math.sin(t * 0.5 + i)); }
    for (let i = 0; i < 7; i++) dot('#e6fffb', -82 + i * 25, 1 + Math.sin(t * 0.6 + i * 2) * 2.4, 8);
    X.restore();
  }
}
const HELLFIRE = ['#2a0f1c', '#9c1526', '#ff5a1e', '#ffb83e', '#fff3c4'], SEAWATER = ['#0d3350', '#1577ab', '#2fb6d6', '#7ff0e4', '#f4fffd'];
class HellPillar extends Ent {
  constructor(o) { super(Object.assign({ life: 34, wide: 1, pal: HELLFIRE, H: { d: 14, b: 46, g: 96, ang: 72, heavy: true } }, o)); this.vx = 0; }
  step() {
    if (this.f < 22) for (let i = 0; i < 3; i++) FX.ember(this.x, this.y - rnd(0, 230), ['#ffd35a', '#ff6a2b', '#c21f2a'], { w: 42, h: 10, vy: -5, size: 2.1 });
    if (this.f < 14 && this.f % 3 === 0) FX.chips(this.x + rnd(-30, 30), this.y, 1, ['#3a3344', '#5a4a60', '#8f1a24'], 8);
  }
  box() { return this.f > 1 && this.f < 15 ? { x: this.x - 47 * this.wide, y: this.y - 268, w: 94 * this.wide, h: 284 } : null; }
  data(t) { return Object.assign({ dir: Math.abs(t.x - this.x) < 12 ? this.dir : sgn(t.x - this.owner.x) }, this.H); }
  draw(c, x, y) {
    const p = this.f / this.life, k = this.f < 5 ? easeOut(this.f / 5) : p > 0.5 ? 1 - (p - 0.5) * 2 : 1, h = 280 * (this.f < 7 ? easeOut(this.f / 7) : 1), P = this.pal, W = this.wide; X = c;
    glow(c, P[2], x, y - 90, 190 * W, 0.6 * k); glow(c, P[3], x, y - 20, 110 * W, 0.8 * k);
    const col = (w, hh, fill, ph, ink) => { w *= W; const pts = []; for (let i = 0; i <= 9; i++) { const q = i / 9; pts.push(x - w * k * (1 - q * 0.45 + 0.24 * Math.sin(i * 2.1 - this.f * 0.9 + ph)), y + 8 - hh * q); } pts.push(x + Math.sin(this.f) * 6, y - hh - 34 * k); for (let i = 9; i >= 0; i--) { const q = i / 9; pts.push(x + w * k * (1 - q * 0.45 + 0.24 * Math.sin(i * 2.3 - this.f * 0.9 + ph + 2)), y + 8 - hh * q); } pathBlob(pts); if (ink) inked(fill); else { X.fillStyle = fill; X.fill(); } };
    X.globalAlpha = Math.min(1, k * 1.6); col(56, h, P[0], 0, true); col(47, h * 0.96, P[1], 1); col(34, h * 0.88, P[2], 2.2); col(20, h * 0.76, P[3], 3.1); col(9, h * 0.6, P[4], 4); X.globalAlpha = 1;
    X.save(); X.globalAlpha = k; X.beginPath(); X.ellipse(x, y + 2, 70 * k * W, 13 * k, 0, 0, TAU); X.lineWidth = 6; X.strokeStyle = P[2]; X.stroke(); X.restore();
  }
}
class TandavaFlame extends Ent {
  constructor(o) { super(Object.assign({ life: 74, rehit: 20, front: false, seed: rnd(TAU) }, o)); this.vx = 0; }
  step() { if (this.f % 5 === 0) FX.ember(this.x, this.y - 18, ['#ffd35a', '#ff8a2a', '#3f86ff'], { w: 10, h: 12, size: 0.9 }); }
  box() { return this.f > 5 && this.life - this.f > 8 && this.group.n < 4 ? { x: this.x - 17, y: this.y - 40, w: 34, h: 42 } : null; }
  data() { if (this.group.n >= 4 || (this.group.t && G.t - this.group.t < 16)) return null; this.group.n++; this.group.t = G.t; return { d: 1.5, b: 20, ang: 74, set: true, stun: 10, multi: true, dir: this.dir }; }
  draw(c, x, y) {
    const k = Math.min(1, this.f / 6) * Math.min(1, (this.life - this.f) / 20), t = this.f * 0.32 + this.seed; X = c; X.save(); X.translate(x, y + 2); X.scale(k, k); glow(c, '#ff8a2a', 0, -16, 40, 0.55);
    const fl = (w, h, col, ph, ink) => { pathBlob([-w, 0, -w * 0.9, -h * 0.42, -w * 0.3 + Math.sin(t + ph) * 3, -h * 0.72, Math.sin(t * 1.3 + ph) * 6, -h * 1.25, w * 0.42, -h * 0.6, w * 0.95, -h * 0.36, w, 0]); if (ink) inked(col); else { X.fillStyle = col; X.fill(); } };
    fl(15, 44, '#e0491b', 0, true); fl(10, 32, '#ff9a34', 1); fl(5.4, 20, '#fff0b8', 2); X.restore();
  }
}
class SudarshanaChakra extends Ent {
  constructor(o) { super(Object.assign({ life: 150, light: true, reflects: true, back: false, loose: 0, weapon: true, spin: 0 }, o)); this.sp = Math.abs(this.vx); }
  step() {
    this.spin += 0.55; const m = this.owner;
    if (this.loose) { this.x += this.vx; this.y += this.vy; if (this.f > this.loose + 40) this.dead = true; }
    else if (!this.back) { this.vx = approach(this.vx, 0, 0.46); this.vy = lerp(this.vy, sinOf(this.f * 0.2) * 2.4, 0.05); this.x += this.vx; this.y += this.vy; if (Math.abs(this.vx) < 0.6) { this.back = true; this.seen.clear(); this.sp = 2; Sound.play('chakra', this.x / 900); } }
    else {
      this.sp = Math.min(20, this.sp + 0.62); const dx = m.x - this.x, dy = m.cy - this.y, far = hyp(dx, dy) || 1; this.vx = (dx / far) * this.sp; this.vy = (dy / far) * this.sp; this.x += this.vx; this.y += this.vy;
      if (m.state === 'dead') this.loose = this.f;
      else if (hyp(m.cy - this.y, m.x - this.x) < 34) { this.dead = true; m.c0 = Math.min(m.c0, 14); Sound.play('catch', m.pan); FX.ring(m.x, m.cy, '#ffcf3a', 10, 4, 12, 5); }
    }
    if (this.f % 2 === 0) FX.add({ kind: 'glow', x: this.x, y: this.y, life: 14, size: 22, grow: -1, col: '#ffcf3a', a: 0.7 });
  }
  box() { return { x: this.x - 27, y: this.y - 27, w: 54, h: 54 }; }
  data() { return this.back ? { d: 8, b: 38, g: 66, ang: 66, heavy: true, dir: sgn(this.vx) } : { d: 7.5, b: 30, g: 46, ang: 52, stun: 22, dir: sgn(this.vx) }; }
  draw(c, x, y) { X = c; glow(c, '#ffcf3a', x, y, 60, 0.75); X.save(); X.translate(x, y); X.scale(1, 0.86); X.rotate(this.spin * sgn(this.vx || 1)); X.globalAlpha = 0.35; for (let i = 0; i < 3; i++) { X.rotate(0.5); arcLine('#fff0a8', 5, 0, 0, 30, 0, 1.5); } X.globalAlpha = 1; Arms.chakra(21); X.restore(); }
}
class CrimsonRoar extends Ent {
  constructor(o) { super(Object.assign({ life: 26 }, o)); this.marks = Array.from({ length: 22 }, () => [rnd(TAU), rnd(0.6, 1)]); }
  get r() { return lerp(26, 172, easeOut(Math.min(1, this.f / 12))); }
  step() { this.x = this.owner.x; this.y = this.owner.cy; if (this.f < 12) FX.sparks(this.x, this.y, 5, ['#ffe6e6', '#ff3350', '#7a0420'], 17, { g: 0 }); }
  box() { return this.f < 14 ? { x: this.x - this.r, y: this.y - this.r, w: this.r * 2, h: this.r * 2 } : null; }
  touch(t) { return hyp(t.x - this.x, t.cy - this.y) < this.r + 16; }
  data(t) { const dx = t.x - this.x, dy = this.y - t.cy + 26; return { d: 13, b: 48, g: 84, ang: dy <= 0 ? 24 : clamp(atanOf(dy / (Math.abs(dx) + 1)) / D2R, 24, 82), heavy: true, dir: Math.abs(dx) < 4 ? this.owner.dir : sgn(dx) }; }
  draw(c, x, y) {
    const p = this.f / this.life, r = this.r, k = 1 - p; X = c; glow(c, '#ff1e3c', x, y, r * 1.5, 0.75 * k);
    X.globalAlpha = 0.28 * k; dot('#ff2a48', x, y, r); X.globalAlpha = k; arcLine('#5a0014', 20 * k + 3, x, y, r, 0, TAU); arcLine('#ff3350', 13 * k + 2, x, y, r, 0, TAU); arcLine('#ffe6e6', 5 * k + 1, x, y, r * 0.98, 0, TAU); arcLine('#ff3350', 6 * k, x, y, r * 0.68, 0, TAU);
    for (const [a, q] of this.marks) { const r0 = r * q * 0.72, r1 = r * (q * 0.3 + 0.86), n = a + 0.045; flat('#ff6a7c', x + Math.cos(a - 0.04) * r0, y + Math.sin(a - 0.04) * r0, x + Math.cos(a) * r1, y + Math.sin(a) * r1, x + Math.cos(n) * r0, y + Math.sin(n) * r0); } X.globalAlpha = 1;
  }
}
class GroundQuake extends Ent {
  constructor(o) { super(Object.assign({ life: 22, front: true, R: 196, H: { d: 11.5, b: 50, g: 82, ang: 74, heavy: true } }, o)); for (const s of [-1, 1]) for (let i = 0; i < 5; i++) FX.chips(this.x + s * i * 30, this.y - 4, 2, ['#fff3df', '#d9cbbd', GOLD], 8); FX.puffs(this.x, this.y, 16, { w: 120, size: 1.7 }); }
  get r() { return lerp(46, this.R, easeOut(Math.min(1, this.f / 11))); }
  step() {}
  box() { return this.f < 12 ? { x: this.x - this.r, y: this.y - 58, w: this.r * 2, h: 62 } : null; }
  data(t) { return Object.assign({ dir: Math.abs(t.x - this.x) < 5 ? this.owner.dir : sgn(t.x - this.x) }, this.H); }
  draw(c, x, y) {
    const p = this.f / this.life, k = 1 - p; X = c; glow(c, '#ffb02e', x, y - 10, this.r * 1.3, 0.6 * k);
    for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { const q = (i + 1) / 5, d = this.r * q, h = (70 - i * 7) * Math.sin(Math.min(1, p * 1.6 + 0.12) * Math.PI) * (0.6 + 0.4 * q); if (h < 2) continue; poly('#e0791b', x + s * (d - 17), y + 3, x + s * (d + 6), y - h, x + s * (d + 15), y + 3); flat('#ffd35a', x + s * (d - 11), y + 3, x + s * (d + 4), y - h * 0.74, x + s * (d + 6), y + 3); }
    X.globalAlpha = k; X.beginPath(); X.ellipse(x, y, this.r, 15, 0, 0, TAU); X.lineWidth = 9 * k + 1; X.strokeStyle = '#fff0c0'; X.stroke(); X.globalAlpha = 1;
  }
}
class VajraStrike extends Ent {
  constructor(o) { super(Object.assign({ life: 24, tall: 900, wide: 1, pal: ['#ffffff', '#6ff0ff', '#ffd24a'], H: { d: 12, b: 48, g: 79, ang: 80, heavy: true, shock: 20 } }, o)); FX.arcs(this.x, this.y - 6, 8, 110, [this.pal[0], this.pal[1]], 14); FX.sparks(this.x, this.y - 4, 18, this.pal, 14, { ang: -Math.PI / 2, spread: 1.4 }); FX.ring(this.x, this.y - 4, this.pal[1], 14, 9, 16, 8); FX.chips(this.x, this.y - 4, 6, ['#fff3df', GOLD], 7); }
  step() {}
  box() { return this.f < 10 ? { x: this.x - 38 * this.wide, y: this.y - this.tall, w: 76 * this.wide, h: this.tall + 4 } : null; }
  data(t) { return Object.assign({ dir: Math.abs(t.x - this.x) < 8 ? this.owner.dir : sgn(t.x - this.x) }, this.H); }
  draw(c, x, y) {
    const k = 1 - this.f / this.life, T = this.tall, w = 52 * this.wide, [p0, p1, p2] = this.pal; X = c; X.save(); X.globalCompositeOperation = 'lighter'; const g = X.createLinearGradient(x - w, 0, x + w, 0); g.addColorStop(0, rgba(p1, 0)); g.addColorStop(0.5, rgba(lt(p1, 0.6), 0.6 * k)); g.addColorStop(1, rgba(p1, 0)); X.fillStyle = g; X.fillRect(x - w, y - T, w * 2, T + 2); X.restore();
    X.globalAlpha = Math.min(1, k * 1.8); const n = Math.max(5, Math.round(T / 62)); boltLine(zigzag(x + rnd(-18, 18), y - T, x, y, 34, n), (8 * k + 2) * this.wide, p0, p1); boltLine(zigzag(x + rnd(-30, 30), y - T, x + rnd(-8, 8), y, 48, n), 3.4, '#fff6d0', p2); glow(c, '#ffffff', x, y - 6, 92 * k, 1); glow(c, p1, x, y - 6, 150 * k, 0.9); X.globalAlpha = 1;
  }
}

/* ============================================================================
   12. SIGNATURE MOVES
   len total frames, lift upward nudge in the air, tick runs every frame,
   live returns a body hitbox, ai tells the CPU when the move is worth using.
   ========================================================================== */
const SP = {
  throwW: mkPose({ t: -16, a1: 214, a2: 30, w: 250, b1: 70, b2: 10, l1: 34, l2: 30, k1: -20, k2: 16 }), throwH: mkPose({ t: 26, a1: 84, a2: 4, w: 88, b1: -60, b2: 30, l1: 46, l2: 40, k1: -40, k2: 6 }),
  raise: mkPose({ t: -10, h: -10, a1: 176, a2: 4, w: 178, b1: 150, b2: 20, l1: 18, l2: 10, k1: -22, k2: 6 }), plant: mkPose({ t: 24, a1: 52, a2: 4, w: 20, b1: 70, b2: 8, l1: 44, l2: 52, k1: -34, k2: 20 }),
  ram: mkPose({ t: 44, h: 6, a1: -30, a2: 100, w: 60, b1: -46, b2: 90, v: 40, l1: 62, l2: 66, k1: -52, k2: 20 }), ramW: mkPose({ t: 10, a1: -50, a2: 110, w: 60, b1: 30, b2: 100, v: 100, l1: 40, l2: 66, k1: -30, k2: 40 }),
  guard: mkPose({ t: 6, a1: -20, a2: 60, w: 60, b1: 86, b2: 6, v: 90, l1: 34, l2: 40, k1: -30, k2: 14 }), burst: mkPose({ t: -8, h: -8, a1: 120, a2: 10, w: 130, b1: 110, b2: 6, l1: 26, l2: 10, k1: -28, k2: 6 }),
  danceW: mkPose({ t: 14, tw: -30, a1: -60, a2: 40, w: -70, b1: 60, b2: 60, l1: 46, l2: 80, k1: -14, k2: 40 }), danceH: mkPose({ t: 34, a1: 96, a2: 2, w: 92, b1: -80, b2: 6, l1: 74, l2: 40, k1: -62, k2: 14 }),
  discW: mkPose({ t: -10, a1: -20, a2: 40, w: 10, b1: 196, b2: 20, l1: 24, l2: 16, k1: -20, k2: 10 }), discH: mkPose({ t: 16, a1: -40, a2: 40, w: 0, b1: 88, b2: 2, l1: 34, l2: 26, k1: -34, k2: 6 }),
  roarW: mkPose({ t: 34, h: 20, a1: 40, a2: 100, w: 150, b1: 60, b2: 90, l1: 40, l2: 70, k1: -30, k2: 50 }), roarH: mkPose({ t: -20, h: -24, a1: -76, a2: -10, w: -110, b1: 104, b2: 14, l1: 28, l2: 14, k1: -32, k2: 8 }),
  leapW: mkPose({ t: 26, a1: -30, a2: 60, w: 210, b1: -40, b2: 40, l1: 58, l2: 112, k1: -14, k2: 96 }), leapU: mkPose({ t: 4, a1: 176, a2: 4, w: 184, b1: -30, b2: 20, l1: 34, l2: 80, k1: -10, k2: 20 }), leapD: mkPose({ t: 28, a1: 40, a2: -10, w: 14, b1: 60, b2: 0, l1: 70, l2: 116, k1: 30, k2: 110 })
};
const SPECIALS = {
  zeus: {
    len: 34, lift: 5, pose: (m, f) => (f < 12 ? ['w', SP.throwW, 10] : ['h', SP.throwH, 3]),
    tick(m, f) {
      const hx = m.x - m.dir * 12, hy = m.y - m.h * 1.1;
      if (f === 1) Sound.play('charge', m.pan);
      if (f < 13 && f % 2 === 0) { FX.arcs(hx, hy, 2, 36, ['#ffffff', '#4fb7ff'], 5); FX.add({ kind: 'glow', x: hx, y: hy, life: 8, size: 14 + f * 2, col: '#ffe66b' }); }
      if (f === 14) { new ZeusBolt({ owner: m, x: m.x + m.dir * 56, y: m.y - m.h * 0.62, vx: m.dir * 23 }); m.vx = -m.dir * 4; Sound.play('zap', m.pan); G.shake = Math.max(G.shake, 4); FX.arcs(m.x + m.dir * 50, m.y - m.h * 0.62, 5, 60, ['#ffffff', '#4fb7ff'], 9); }
    },
    ai: { min: 150, max: 720, dy: 46 }
  },
  poseidon: {
    len: 46, lift: 6, pose: (m, f) => (f < 14 ? ['w', SP.raise, 10] : ['h', SP.plant, 3]),
    tick(m, f) {
      if (f < 14) for (let i = 0; i < 2; i++) { const a = rnd(TAU); FX.add({ kind: 'drop', x: m.x + Math.cos(a) * 52, y: m.y - 20 + Math.sin(a) * 20, vx: -Math.cos(a) * 3, vy: rnd(-4, -1), life: 14, size: rnd(1.5, 4), col: pick(['#eafffb', '#46e6d6']) }); }
      if (f === 15) { new TidalWave({ owner: m, x: m.x + m.dir * 48, y: m.y, vx: m.dir * 8 }); Sound.play('wave', m.pan); G.shake = Math.max(G.shake, 5); FX.ring(m.x + m.dir * 30, m.y, '#46e6d6', 14, 6, 16, 6); }
    },
    ai: { min: 60, max: 430, dy: 90 }
  },
  hades: {
    len: 58, lift: 5, gravK: 0.2, pose: (m, f) => (f < 20 ? ['w', SP.raise, 14] : ['h', SP.plant, 3]),
    tick(m, f) {
      if (f === 1) { m.sp.x = m.x + m.dir * 104; m.sp.y = m.y; Sound.play('charge', m.pan); }
      if (f < 22) { m.sp.x = m.x + m.dir * 104; m.sp.y = m.ground ? m.y : m.y + 12; FX.ember(m.sp.x, m.sp.y - 4, ['#ff6a2b', '#ffd35a', '#c21f2a'], { w: 40, h: 4, size: 0.7 + f * 0.05 }); if (f % 6 === 0) FX.ring(m.sp.x, m.sp.y, '#ff6a2b', 46, -5, 8, 3); }
      if (f === 22) { new HellPillar({ owner: m, x: m.sp.x, y: m.sp.y, dir: m.dir }); Sound.play('pillar', m.pan); G.shake = Math.max(G.shake, 11); }
    },
    mark: true, ai: { min: 40, max: 165, dy: 60, up: 190 }
  },
  ares: {
    len: 50, lift: 3, pose: (m, f) => (f < 10 ? ['w', SP.ramW, 7] : f < 32 ? ['h', SP.ram, 3] : ['r', m.stance, 12]),
    tick(m, f) {
      m.armor = f >= 4 && f < 32; m.edgeHold = !!m.ground;
      if (f < 10) { m.gravK = 0.2; m.vx *= 0.8; if (f % 2) FX.ember(m.x - m.dir * 20, m.cy, ['#ff5a40', '#ffb35a'], { size: 1.1 }); }
      if (f === 10) { Sound.play('dash', m.pan); FX.puffs(m.x - m.dir * 20, m.y, 7, { dir: -m.dir, size: 1.2 }); G.shake = Math.max(G.shake, 4); }
      if (f >= 10 && f < 31) {
        m.noGrav = true; m.vy = 0; m.vx = m.dir * (f < 26 ? 16.5 : 9); m.ghost(); FX.sparks(m.x + m.dir * 30, m.cy + rnd(-26, 26), 2, ['#ffffff', '#ffb35a', '#ff5a40'], 9, { ang: m.dir > 0 ? Math.PI : 0, spread: 0.4, g: 0 });
        const b = { x: m.x - 34, y: m.y - m.h, w: 68 + 24, h: m.h }; if (m.dir < 0) b.x -= 24;
        for (const e of G.ents) if (e.light && e.owner !== m && !e.dead && e.box() && overlaps(b, e.box())) e.shatter(m);
      }
      if (f === 31) { m.noGrav = false; m.gravK = 1; m.vx *= 0.35; } if (f > 14) m.sp.grab = true;
    },
    live(m, f) { return f >= 10 && f < 31 && !m.sp.hit ? { box: { x: m.dir > 0 ? m.x - 6 : m.x - 56, y: m.y - m.h + 6, w: 62, h: m.h - 10 }, win: 0, H: { d: 11.5, b: 47, g: 84, ang: 40, heavy: true, melee: true } } : null; },
    onHit(m) { m.sp.hit = true; m.f = 31; m.noGrav = false; m.gravK = 1; m.vx = -m.dir * 3.5; if (!m.ground) m.vy = -4; },
    ai: { min: 90, max: 330, dy: 44, dash: true }
  },
  athena: {
    len: 58, lift: 5, gravK: 0.3,
    pose: (m, f) => (f < 100 ? ['g', SP.guard, 4] : ['b', SP.burst, 3]),
    guard: m => m.f >= 4 && m.f <= 40 && !m.sp.fired,
    tick(m, f) {
      if (f === 3) { Sound.play('aegis', m.pan); FX.ring(m.x, m.cy, '#ffe9a8', 16, 5, 12, 6); }
      if (f < 45 && f % 6 === 0) FX.ember(m.x, m.cy, ['#ffe9a8', '#ffffff'], { w: 56, h: 56, size: 0.8 });
      if (f === 102) {
        for (const t of G.f) if (t !== m && t.hittable() && hyp(t.x - m.x, t.cy - m.cy) < 160) strike(m, t, { d: m.sp.pay, b: 52, g: 82, ang: 46, heavy: true, dir: Math.abs(t.x - m.x) < 4 ? m.dir : sgn(t.x - m.x) }, (t.x + m.x) / 2, t.cy);
        FX.ring(m.x, m.cy, '#ffffff', 30, 13, 14, 12); FX.ring(m.x, m.cy, '#ffe9a8', 20, 10, 18, 9); FX.sparks(m.x, m.cy, 30, ['#ffffff', '#ffe9a8', '#7fb4ff'], 16, { g: 0 }); FX.add({ kind: 'glow', x: m.x, y: m.cy, life: 14, size: 170, col: '#ffe9a8' }); G.shake = Math.max(G.shake, 9);
      }
    },
    counter(m, att, H) { m.sp.fired = true; m.sp.pay = Math.min(18, Math.max(8, H.d * 1.1) + 2); m.f = 100; m.spLen = 126; m.inv = 18; if (H.melee && att) m.dir = sgn(att.x - m.x || m.dir); m.key = ''; G.freeze = Math.max(G.freeze, 5); Sound.play('reflect', m.pan); FX.word(m.x, m.y - m.h - 16, 'Countered', '#ffe9a8'); },
    reflect(m, e) {
      e.owner = m; e.seen.clear(); e.power *= 1.3; e.vx = -e.vx * 1.15; e.vy = 0; e.dir = sgn(e.vx); if (Math.abs(e.vx) < 9) e.vx = m.dir * 12; e.f = Math.min(e.f, 14); e.count = 0;
      if (e.back !== undefined) { e.loose = e.f; e.back = false; }
      Sound.play('reflect', m.pan); G.freeze = Math.max(G.freeze, 3); FX.word(m.x, m.y - m.h - 16, 'Reflected', '#ffe9a8'); FX.ring(e.x, e.y, '#ffffff', 10, 7, 14, 7); FX.sparks(e.x, e.y, 14, ['#ffffff', '#ffe9a8'], 12);
    },
    ai: { min: 0, max: 0, dy: -1 }, over: drawAegis
  },
  shiva: {
    len: 46, lift: 3, pose: (m, f) => (f < 8 ? ['w', SP.danceW, 6] : f < 25 ? ['h', SP.danceH, 3] : ['r', m.ground ? m.stance : mkPose(POSES.fall), 12]),
    tick(m, f) {
      m.edgeHold = !!m.ground;
      if (f < 8) { m.gravK = 0.15; m.vx *= 0.7; for (let i = 0; i < 2; i++) FX.ember(m.x, m.cy, ['#ffd35a', '#ff8a2a', '#3f86ff'], { w: 30, h: 36, size: 1.2 }); }
      if (f === 8) { Sound.play('fire', m.pan); Sound.play('dash', m.pan); m.sp.up = !m.ground && m.pad.h.up; m.sp.group = { n: 0, t: 0 }; G.shake = Math.max(G.shake, 4); FX.swipes.push({ owner: m, f: 0, cols: m.god.fx, r: 96, th: 30, cy: -52, len: 18, a0: 226, a1: 30 }); }
      if (f >= 8 && f < 24) {
        m.noGrav = true; m.vx = m.dir * (m.sp.up ? 14 : 19); m.vy = m.sp.up ? -11.5 : 0; m.ghost();
        for (let i = 0; i < 3; i++) FX.ember(m.x - m.dir * rnd(0, 40), m.cy + rnd(-30, 34), ['#ffd35a', '#ff8a2a', '#e0491b', '#3f86ff'], { size: 1.7, vx: -m.dir * 2 });
        if (f % 3 === 0) new TandavaFlame({ owner: m, x: m.x - m.dir * 26, y: m.ground ? m.y : m.y - 14, group: m.sp.group, dir: m.dir });
      }
      if (f === 24) { m.noGrav = false; m.gravK = 1; m.vx *= 0.36; m.vy *= 0.4; } if (f > 12) m.sp.grab = true;
    },
    live(m, f) { return f >= 8 && f < 24 ? { box: { x: m.dir > 0 ? m.x - 34 : m.x - 62, y: m.y - m.h - 2, w: 96, h: m.h }, win: 0, H: { d: 9, b: 46, g: 80, ang: 72, heavy: true, melee: true } } : null; },
    ai: { min: 80, max: 330, dy: 50, dash: true }
  },
  vishnu: {
    len: 36, lift: 4, gravK: 0.35, can: m => !G.ents.some(e => e instanceof SudarshanaChakra && e.owner === m && !e.dead),
    pose: (m, f) => (f < 9 ? ['w', SP.discW, 7] : ['h', SP.discH, 3]),
    tick(m, f) {
      if (f < 9 && f % 2 === 0) FX.ember(m.x - m.dir * 8, m.y - m.h * 1.1, ['#ffcf3a', '#fffbe0'], { w: 16, h: 16 });
      if (f === 10) { const p = m.pad; new SudarshanaChakra({ owner: m, x: m.x + m.dir * 44, y: m.y - m.h * 0.62, vx: m.dir * 20, vy: p.h.up ? -8 : p.h.down && !m.ground ? 7 : -2.4 }); Sound.play('chakra', m.pan); }
    },
    ai: { min: 110, max: 420, dy: 80 }
  },
  kali: {
    len: 62, lift: 6.5, gravK: 0.25, pose: (m, f) => (f < 20 ? ['w', SP.roarW, 14] : ['h', SP.roarH, 3]),
    tick(m, f) {
      if (f === 1) Sound.play('charge', m.pan);
      if (f < 20) for (let i = 0; i < 2; i++) { const a = rnd(TAU), r = rnd(70, 120); FX.add({ kind: 'spark', x: m.x + Math.cos(a) * r, y: m.cy + Math.sin(a) * r, vx: -Math.cos(a) * 7, vy: -Math.sin(a) * 7, g: 0, life: 12, size: 3, col: pick(['#ff3350', '#ffe6e6']), drag: 1 }); }
      if (f === 21) { new CrimsonRoar({ owner: m, x: m.x, y: m.cy }); Sound.play('roar', m.pan); G.shake = Math.max(G.shake, 13); }
      if (f > 20 && f < 34 && f % 2) G.shake = Math.max(G.shake, 5);
    },
    ai: { min: 0, max: 165, dy: 140 }
  },
  indra: {
    len: 46, lift: 6, pose: (m, f) => (f < 16 ? ['w', SP.raise, 11] : ['h', SP.throwH, 3]),
    tick(m, f) {
      if (f === 1) Sound.play('charge', m.pan);
      if (f < 17) {
        m.sp.x = m.x + m.dir * 158; const s = floorBelow(m.sp.x, -40); m.sp.y = s ? 0 : 330; if (m.sp.y > 0 && m.y < 0) m.sp.y = 330;
        FX.sparks(m.sp.x, Math.min(m.sp.y, 30) - rnd(0, 420), 1, ['#6ff0ff', '#ffd24a'], 3, { g: 0 }); if (f % 5 === 0) { FX.arcs(m.sp.x, m.sp.y > 0 ? m.y : 0, 2, 30, ['#ffffff', '#6ff0ff'], 5); FX.ring(m.sp.x, m.sp.y > 0 ? m.y : 0, '#6ff0ff', 40, -4, 8, 3); }
      }
      if (f === 17) { new VajraStrike({ owner: m, x: m.sp.x, y: m.sp.y }); Sound.play('thunder', m.sp.x / 900); G.shake = Math.max(G.shake, 10); G.boltFlash = 5; }
    },
    mark: true, ai: { min: 95, max: 225, dy: 60, up: 420 }
  }
};
