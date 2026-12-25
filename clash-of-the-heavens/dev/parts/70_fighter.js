/* ============================================================================
   9. FIGHTERS: movement, states, damage and knockback
   ========================================================================== */
const PLAYER_COL = ['#ff4d4d', '#38a4ff'];
const STOCKS = 3, MOST = 5;
/* Chance that decides something in the match. Unlike rnd, which also feeds the sparks, it is the same on both computers of an online match. */
const luck = (a, b, salt = 0) => a + seeded(Math.imul(G.seed + salt * 977, 2654435) + G.t)() * (b - a);
/* Everything about the running match. */
/* How long the picture before an ultimate stays. */
const cutTime = f => (f.god.special ? 86 : 46);
const G = { on: false, f: [], ents: [], cpu: [], t: 0, frame: 0, freeze: 0, shake: 0, slow: 1, phase: 'off', pt: 0, cam: { x: 0, y: -130, z: 1 }, focus: null, cut: 0, cutI: 0 };
let atkSerial = 1;

/* Smash-style knockback with an exponential damage term, so high percentages launch dramatically further.
   p damage after the hit, d hit damage, w weight, b base, g growth. */
function knockback(p, d, w, b, g) {
  const core = ((p / 10 + (p * d) / 20) * (200 / (w + 100)) * 1.4 + 18) * (g / 100);
  return core * expOf(p * 0.0021) + b;
}
const CEILING = -690;
const LAUNCH = 0.17, KB_DECAY = 0.3;
/* Direction plus attack on the ground: a tap is the quick version, holding on past frame TAP winds up the big one,
   which waits at frame WIND and gains power for up to FULL frames. */
const TAP = 7, WIND = 11, FULL = 50;
/* What a grabbed fighter can suffer: 1 forward, 2 backward, 3 up, 4 down. */
const TOSS = {
  1: { d: 8, b: 58, g: 54, ang: 38, heavy: true, grab: true }, 2: { d: 9, b: 54, g: 62, ang: 42, heavy: true, grab: true },
  3: { d: 7, b: 64, g: 52, ang: 88, heavy: true, grab: true }, 4: { d: 5.5, b: 62, g: 24, ang: 68, heavy: true, grab: true }
};
/* Kinds of being held in place. */
const STONE = 0, SNARED = 1, FROZEN = 2, SEIZED = 3, STATUE = 4;

const POSES = {
  rise: { t: 8, l1: 46, l2: 82, k1: -12, k2: 38, b1: -48, b2: 34 },
  fall: { t: 2, l1: 26, l2: 48, k1: -22, k2: 54, b1: -96, b2: -8 },
  shield: { t: 14, a1: 58, a2: 88, b1: 52, b2: 98, w: 168, v: 150, l1: 36, l2: 62, k1: -26, k2: 48 },
  hurt: { t: -26, h: -16, a1: 74, a2: 18, w: 150, b1: -72, b2: 16, v: 30, l1: 36, l2: 24, k1: -36, k2: 30 },
  tumble: { t: 18, h: 10, a1: 120, a2: 30, w: 170, b1: -110, b2: -20, v: 40, l1: 50, l2: 70, k1: -30, k2: 50 },
  curl: { t: 40, h: 14, a1: 60, a2: 90, w: 140, b1: 50, b2: 90, v: 140, l1: 88, l2: 128, k1: 70, k2: 124 },
  spot: { t: -4, a1: 30, a2: 100, w: 175, b1: 20, b2: 100, v: 170, l1: 10, l2: 12, k1: -10, k2: 12 },
  ledge: { t: -8, h: -10, a1: 168, a2: 8, w: 226, b1: 164, b2: 14, v: 200, l1: 10, l2: 22, k1: -8, k2: 30 },
  climb: { t: 30, a1: 110, a2: 20, w: 130, b1: 100, b2: 20, l1: 80, l2: 96, k1: -16, k2: 40 },
  crouch: { t: 22, l1: 56, l2: 98, k1: -18, k2: 74 },
  land: { t: 20, l1: 50, l2: 88, k1: -26, k2: 66 },
  squat: { t: 18, a1: -30, a2: 40, b1: -40, b2: 30, l1: 56, l2: 104, k1: -10, k2: 88 },
  grabW: { t: -6, a1: 20, a2: 96, w: 150, b1: 14, b2: 96, v: 130, l1: 26, l2: 36, k1: -26, k2: 22 },
  grab: { t: 26, a1: 84, a2: 6, w: 128, b1: 78, b2: 8, v: 100, l1: 48, l2: 42, k1: -40, k2: 8 },
  hold: { t: 8, a1: 74, a2: 30, w: 140, b1: 66, b2: 34, v: 110, l1: 26, l2: 22, k1: -26, k2: 12 },
  held: { t: -14, h: -18, a1: -34, a2: 24, w: 20, b1: -20, b2: 34, v: 20, l1: 24, l2: 44, k1: -8, k2: 52 },
  tossF: { t: 30, a1: 92, a2: 2, w: 100, b1: 84, b2: 4, v: 90, l1: 56, l2: 48, k1: -48, k2: 6 },
  tossB: { t: -34, a1: 196, a2: 10, w: 230, b1: 188, b2: 10, v: 220, l1: 30, l2: 14, k1: -20, k2: 20 },
  tossU: { t: -10, h: -14, a1: 172, a2: 4, w: 180, b1: 162, b2: 6, v: 170, l1: 18, l2: 4, k1: -22, k2: 4 },
  tossD: { t: 46, a1: 40, a2: 4, w: 30, b1: 36, b2: 6, v: 30, l1: 66, l2: 100, k1: -24, k2: 70 },
  turn: { t: -8, h: -14, a1: 128, a2: 14, w: 160, b1: 120, b2: 10, v: 130, l1: 26, l2: 10, k1: -28, k2: 8 },
  win: { t: -6, h: -8, a1: 172, a2: 6, w: 176, b1: -34, b2: 92, v: 40, l1: 16, l2: 6, k1: -20, k2: 6 }
};

class Fighter {
  constructor(idx, god, pad, alt) {
    this.idx = idx; this.god = god; this.pad = pad; this.alt = alt; this.cpu = false;
    this.hw = god.hw; this.h = god.h; this.stocks = (G.cfg && G.cfg.lives) || STOCKS;
    this.stats = { dealt: 0, kos: 0, best: 0, falls: 0 };
    this.crouching = this.climbHit = this.dizzy = false; this.rollDir = 1; this.haloX = this.winNow = this.hitN = 0;
    this.ult = 0; this.ultT = 0; this.form = 0; this.formCd = 0;
    this.clock = rnd(0, 200) | 0; this.stance = mkPose(god.stance); this.pose = this.stance;
    this.place(idx ? 250 : -250, 0, idx ? -1 : 1);
  }
  place(x, y, dir) {
    this.x = this.px = this.rx = x; this.y = this.py = this.ry = y; this.dir = dir;
    this.vx = this.vy = this.kx = this.ky = 0;
    this.dmg = 0; this.state = 'ground'; this.f = 0; this.ground = STAGE.floor; this.jumps = 1; this.fast = false; this.jumping = false;
    this.atk = null; this.step = 0; this.comboI = 0; this.comboT = 0; this.atkId = 0; this.seen = new Set(); this.charge = 0;
    this.inv = 0; this.c0 = this.c1 = this.c2 = this.c3 = 0; this.slot = 0; this.shield = 100; this.shStun = 0; this.stun = 0; this.tumble = false; this.bounced = false; this.shock = 0;
    this.dropS = null; this.dropT = 0; this.downT = 0; this.coyote = 0; this.ledge = 0; this.ledgeCd = 0; this.ledgeN = 0; this.dodged = false; this.lifted = false; this.rose = false;
    this.armor = false; this.wall = false; this.noGrav = false; this.gravK = 1; this.edgeHold = false; this.sp = {}; this.spLen = 0; this.fizz = 0; this.lag = 0;
    this.poison = 0; this.slowed = 0; this.swift = 0; this.rage = 0; this.iron = 0; this.veil = 0; this.bind = 0; this.bindK = 0; this.grip = 0; this.pum = 0; this.toss = 0;
    this.ax = 0; this.ay = 0; this.ad = 0; this.at = 0;
    this.lastHit = null; this.chain = 0; this.chainT = 0; this.flash = 0; this.flashCol = '#ffffff'; this.hudKick = 0;
    this.sq = 0; this.spinR = 0; this.flip = 0; this.sway = 0; this.sv = 0; this.lift = 0; this.lv = 0; this.runPh = 0; this.key = ''; this.from = this.pose; this.bf = 0; this.ghosts = []; this.jit = 0; this.shPulse = 0;
  }
  get pan() { return this.x / 900; }
  get cx() { return this.x; }
  get cy() { return this.y - this.h * 0.52; }
  get spec() { return KIT[this.god.id][this.slot]; }
  /* Every god has a good and a wrathful side. The wrathful one hits harder and is hurt more. */
  get dark() { return !this.god.evil === !!this.form; }
  pow() { return (this.dark ? 1.1 : 1) * (this.rage > 0 ? 1.25 : 1); }
  frail() { return this.dark ? 1.08 : 1; }
  pace() { return (this.slowed > 0 ? 0.6 : 1) * (this.swift > 0 ? 1.32 : 1) * (this.rage > 0 ? 1.14 : 1) * (this.dark ? 1.03 : 1); }
  gain(n) {
    if (this.ult >= 100 || this.ultT > 0 || G.phase !== 'fight') return; this.ult = Math.min(100, this.ult + n);
    if (this.ult >= 100) { Sound.play('ready', this.pan); FX.word(this.x, this.y - this.h - 26, 'Ultimate ready', this.god.fx[1]); FX.ring(this.x, this.cy, this.god.fx[1], 16, 8, 20, 8); FX.sparks(this.x, this.cy, 18, this.god.fx, 11); }
  }
  enter(s) { this.state = s; this.f = 0; this.downT = 0; this.edgeHold = s === 'attack' || s === 'shield' || s === 'roll' || s === 'land' || s === 'spot' || s === 'grab' || s === 'hold' || s === 'toss' || s === 'turn' || s === 'bound'; this.noGrav = false; this.gravK = 1; this.armor = false; this.wall = false; }
  neutral() { this.atk = null; this.enter(this.ground ? 'ground' : 'air'); }
  hurt() { const low = this.state === 'roll' || (this.state === 'ground' && this.crouching) ? 0.66 : 1; return { x: this.x - this.hw, y: this.y - this.h * low, w: this.hw * 2, h: this.h * low }; }
  hittable() { return this.state !== 'dead' && this.state !== 'halo' && this.inv <= 0; }

  tick() {
    this.px = this.x; this.py = this.y; this.f++; this.clock++;
    if (this.inv > 0) this.inv--;
    if (this.c0 > 0) this.c0--; if (this.c1 > 0) this.c1--; if (this.c2 > 0) this.c2--; if (this.c3 > 0) this.c3--;
    if (this.formCd > 0) this.formCd--;
    if (this.ultT > 0) this.ultT--;
    if (this.fizz > 0) this.fizz--;
    if (this.dropT > 0) this.dropT--;
    if (this.ledgeCd > 0) this.ledgeCd--;
    if (this.coyote > 0) this.coyote--;
    if (this.at > 0) this.at--;
    if (this.veil > 0) this.veil--;
    if (this.comboT > 0 && --this.comboT === 0) this.comboI = 0;
    if (this.chainT > 0 && --this.chainT === 0) this.chain = 0;
    if (this.flash > 0) this.flash--;
    if (this.hudKick > 0) this.hudKick--;
    if (this.shock > 0) { this.shock--; if (this.shock % 4 === 0) FX.arcs(this.x + rnd(-12, 12), this.cy + rnd(-24, 24), 1, 34, ['#ffffff', '#6fd6ff'], 6); }
    if (this.poison > 0) { this.poison--; if (this.poison % 24 === 0) { this.dmg = Math.min(999, this.dmg + 1); this.hudKick = 6; for (let i = 0; i < 3; i++) FX.add({ kind: 'drop', x: this.x + rnd(-16, 16), y: this.cy + rnd(-30, 20), vy: rnd(-2, -0.6), life: 26, size: rnd(2, 4.4), col: pick(['#94e64a', '#2f7a3a', '#c8ff8a']) }); } }
    if (this.swift > 0) { this.swift--; if (this.swift % 6 === 0) FX.add({ kind: 'leaf', x: this.x - this.dir * 14, y: this.y - rnd(2, 16), vx: -this.dir * rnd(0.6, 1.8), vy: rnd(-0.8, 0.3), life: 26, size: rnd(4, 7), rot: rnd(TAU), vr: 0.1, col: '#ffffff' }); }
    if (this.slowed > 0) { this.slowed--; if (this.slowed % 9 === 0) FX.add({ kind: 'glow', x: this.x + rnd(-20, 20), y: this.y - rnd(0, this.h), vy: 0.6, life: 26, size: rnd(4, 8), col: '#ffd98a' }); }
    if (this.rage > 0) { this.rage--; if (this.rage % 3 === 0) FX.ember(this.x, this.cy, ['#ff3a2e', '#ffb35a'], { w: 26, h: 40, size: 1.3, vy: -1.4 }); }
    if (this.iron > 0) { this.iron--; if (this.iron % 10 === 0) FX.sparks(this.x + rnd(-20, 20), this.cy + rnd(-34, 34), 1, ['#ffd9a0', '#ff7a2e'], 4); }
    if (this.state !== 'shield' && this.state !== 'dizzy') this.shield = Math.min(100, this.shield + (this.dark ? 0.2 : 0.26));
    this['s_' + this.state]();
    if (this.state !== 'ledge' && this.state !== 'climb' && this.state !== 'halo' && this.state !== 'dead' && this.state !== 'held') { this.physics(); this.tryLedge(); }
    this.animate();
  }

  /* ---- states ---- */
  s_ground() {
    const g = this.god, p = this.pad;
    if (!this.ground) { this.enter('air'); return this.s_air(); }
    this.crouching = false;
    if (p.h.shd) {
      if (p.b.spc > 0 && this.changeForm()) return;
      if (p.take('atk')) return this.startGrab();
      if (this.shield > 14) { this.enter('shield'); p.b.left = p.b.right = p.b.down = p.b.shd = 0; Sound.play('shield', this.pan); return; }
    }
    if (p.b.spc > 0 && this.special(p.h.up ? 2 : p.h.down ? 3 : p.x ? 1 : 0)) return;
    if (p.take('atk')) return this.groundAttack();
    if (p.take('up')) return this.enter('squat');
    /* a tap on down, or holding it a moment, lets go of a platform; until then it can still aim an attack */
    if (this.ground.pass && (p.h.down || this.downT > 0)) { p.b.down = 0; if (!p.h.down || ++this.downT > 7) return this.dropThrough(); }
    const x = p.x, k = this.pace(), run = g.run * k;
    if (x) {
      if (x !== this.dir && Math.abs(this.vx) > 4) FX.puffs(this.x, this.y, 2, { dir: -x, size: 0.7 });
      this.dir = x; this.vx = approach(this.vx, x * run, g.acc * (this.vx * x < 0 ? 2 : 1));
      if (Math.abs(this.vx) > run * 0.8 && this.clock % 9 === 0) FX.puffs(this.x - x * 10, this.y, 1, { dir: -x, size: 0.6, v: 0.6 });
    } else { this.vx = approach(this.vx, 0, g.fric); this.crouching = !!p.h.down; }
  }
  groundAttack() {
    const p = this.pad, g = this.god, M = g.moves;
    if (p.h.down) return this.startAttack(M.down, -1);
    if (p.h.up) return this.startAttack(M.up, -1);
    if (p.x) return this.startAttack(p.x === this.dir && Math.abs(this.vx) > g.run * this.pace() * 0.76 ? M.dash : M.side, -1);
    this.startAttack(g.combo[this.comboI], this.comboI);
  }
  /* Three frames of bent knees before a jump. An attack or special pressed now goes upward from the ground. */
  s_squat() {
    const p = this.pad; if (!this.ground) return this.enter('air');
    if (p.b.spc > 0 && this.special(2)) return;
    if (p.take('atk')) return this.startAttack(this.god.moves.up, -1);
    if (this.f >= 3) this.jump();
  }
  s_air() {
    const p = this.pad;
    if (this.ground) { this.enter('ground'); return; }
    if (p.b.spc > 0 && this.special(p.h.up ? 2 : p.h.down ? 3 : p.x ? 1 : 0)) return;
    if (p.b.up > 0) {
      if (this.coyote > 0) { p.take('up'); return this.jump(); }
      if (this.jumps > 0) { p.take('up'); return this.airJump(); }
    }
    if (p.take('atk')) { const M = this.god.moves, x = p.x; return this.startAttack(p.h.up ? M.u : p.h.down ? M.d : x ? (x === this.dir ? M.f : M.b) : M.n, -1); }
    if (p.b.shd > 0 && !this.dodged) { p.take('shd'); return this.airDodge(); }
    this.drift(0.5);
  }
  drift(acc) {
    const g = this.god, p = this.pad, x = p.x;
    if (x) this.vx = approach(this.vx, x * g.air * this.pace(), acc); else this.vx = approach(this.vx, 0, 0.09);
    if (this.jumping && !p.h.up) { if (this.vy < -6) this.vy = lerp(this.vy, -6, 0.6); this.jumping = false; }
    if (this.vy >= 0) this.jumping = false;
    if (p.h.down && this.vy > 0 && !this.fast) { this.fast = true; this.vy = g.fast; Sound.play('fastfall', this.pan); FX.sparks(this.x, this.cy, 4, '#ffffff', 5, { ang: -Math.PI / 2, spread: 0.5, g: 0 }); }
  }
  s_attack() {
    const g = this.god, p = this.pad, f = this.f; let a = this.atk;
    if (this.ground) this.vx = approach(this.vx, 0, a.dash && f < a.s + a.a ? 0.1 : g.fric * 0.75); else this.drift(0.3);
    if (a.big && f === TAP && p.h.atk) { a = this.atk = a.big; this.key = ''; Sound.play('charge', this.pan); }
    if (a.smash && f === WIND && p.h.atk && this.charge < FULL) {
      this.charge++; this.f--; const q = this.charge / FULL;
      if (this.charge % 4 === 0) FX.sparks(this.x + rnd(-24, 24), this.cy + rnd(-34, 34), 1, ['#ffffff', g.fx[1]], 3 + q * 5, { g: 0 });
      if (this.charge === FULL) { FX.ring(this.x, this.cy, '#ffffff', 60, -5, 10, 6); Sound.play('ready', this.pan); this.flash = 4; this.flashCol = g.fx[1]; }
      return;
    }
    if (f === a.s) {
      if (this.ground && a.lu) this.vx = this.dir * a.lu;
      this.swipe(a);
      Sound.play(a.heavy ? 'swingBig' : 'swing', this.pan);
    }
    if (a.dash && f < a.s + a.a) { this.vx = this.dir * g.run * this.pace() * (f < a.s ? 1 : 1.2); if (f % 3 === 0) this.ghost(); if (f % 4 === 0) FX.puffs(this.x - this.dir * 16, this.y, 1, { dir: -this.dir, size: 0.8 }); }
    if (a.n > 1 && f > a.s && f < a.s + a.a) { const w = a.a / a.n, i = Math.floor((f - a.s) / w); if (i !== this.winNow) { this.winNow = i; if (STRIKES[a.pose].cycle) { this.swipe(a, i % 2 === 1); if (this.ground) this.vx = this.dir * a.lu * 0.7; } Sound.play('swing', this.pan); } }
    if (a.quake && f === a.s + 1 && this.ground) { const q = a.out ? [-1, 1] : [this.dir]; for (const s of q) { FX.puffs(this.x + s * 60, this.y, 8, { w: 26, size: 1.2 }); FX.chips(this.x + s * 60, this.y - 4, 5, ['#efe4d5', '#d9cbbd', GOLD], 5); } G.shake = Math.max(G.shake, 4); }
    if (this.step >= 0 && this.step < 2 && f >= a.c && this.ground && p.b.atk > 0) { p.take('atk'); if (p.x) this.dir = p.x; return this.startAttack(g.combo[this.step + 1], this.step + 1); }
    if (f >= a.t) { if (this.step >= 0 && this.step < 2) { this.comboI = this.step + 1; this.comboT = 14; } else this.comboI = 0; this.neutral(); }
  }
  s_special() {
    const S = this.spec;
    if (this.ground) this.vx = approach(this.vx, 0, this.god.fric * 0.8); else if (!this.noGrav) this.vx = approach(this.vx, this.pad.x * this.god.air * 0.6, 0.16);
    /* late in the move a special may still catch the ledge, so nobody is punished for using it to recover */
    if (this.f > 26) this.sp.grab = true;
    if (this.slot === 4) this.inv = Math.max(this.inv, 3);
    S.tick(this, this.f);
    if (this.state === 'special' && this.f >= this.spLen) this.neutral();
  }
  s_shield() {
    const p = this.pad;
    this.vx = approach(this.vx, 0, this.god.fric * 0.8);
    if (!this.ground) return this.enter('air');
    if (this.shStun > 0) { this.shStun--; return; }
    this.shield -= 0.3;
    if (this.shield <= 0) return this.breakShield();
    if (p.take('atk')) return this.startGrab();
    if (p.b.spc > 0 && this.changeForm()) return;
    if (p.take('up')) return this.enter('squat');
    if (p.take('left')) return this.roll(-1);
    if (p.take('right')) return this.roll(1);
    if (p.take('down')) { if (this.ground.pass) return this.dropThrough(); this.enter('spot'); Sound.play('dodge', this.pan); return; }
    if (!p.h.shd && this.f >= 6) { this.enter('land'); this.lag = 4; }
  }
  s_roll() {
    const f = this.f;
    if (f === 2) this.inv = Math.max(this.inv, 17);
    this.vx = f > 1 && f < 19 ? this.rollDir * 9.4 * (1 - f / 40) : approach(this.vx, 0, 1.4);
    if (f % 3 === 0 && f < 18) this.ghost();
    if (f >= 25) { const o = this.foe; if (o && o.state !== 'dead') this.dir = sgn(o.x - this.x); this.neutral(); }
  }
  s_spot() { if (this.f === 2) this.inv = Math.max(this.inv, 16); this.vx = approach(this.vx, 0, 1.2); if (this.f >= 24) this.neutral(); }
  s_dodge() {
    const f = this.f;
    if (f === 2) this.inv = Math.max(this.inv, 20);
    if (f < 17) { this.noGrav = true; this.vx *= 0.935; this.vy *= 0.935; if (f % 3 === 0) this.ghost(); } else { this.noGrav = false; this.drift(0.3); }
    if (f >= 30) this.neutral();
  }
  s_land() { this.vx = approach(this.vx, 0, this.god.fric); if (!this.ground) return this.enter('air'); if (this.f >= this.lag) this.neutral(); }
  s_hit() {
    this.vx = approach(this.vx, this.ground ? 0 : this.pad.x * this.god.air * 0.5, 0.11);
    if (this.ground) this.kx = approach(this.kx, 0, 0.35);
    const sp = hyp(this.kx, this.ky);
    if (this.tumble && this.f % 2 === 0 && sp > 5) FX.add({ kind: 'puff', x: this.x + rnd(-8, 8), y: this.cy + rnd(-12, 12), life: 20, size: clamp(sp * 0.75, 5, 15), col: this.f % 4 ? '#fff6e6' : PLAYER_COL[this.idx], a: 0.75, back: true });
    if (--this.stun <= 0) { this.tumble = false; this.spinR = ((this.spinR % 360) + 540) % 360 - 180; this.neutral(); }
  }
  s_dizzy() {
    this.vx = approach(this.vx, 0, 0.5);
    for (const a of ['left', 'right', 'atk', 'up']) if (this.pad.take(a)) this.f += 5;
    if (this.f % 12 === 0) FX.add({ kind: 'glow', x: this.x + Math.cos(this.f * 0.2) * 22, y: this.y - this.h - 8 + Math.sin(this.f * 0.2) * 6, life: 26, size: 8, col: '#ffe66b' });
    if (this.f >= 165) { this.shield = 45; this.neutral(); }
  }
  /* Turned to stone, snared, or caught in stopped time. Mashing buttons shortens the first two. */
  s_bound() {
    const p = this.pad; this.vx = approach(this.vx, 0, 0.6);
    if (this.bindK >= FROZEN) { this.noGrav = true; this.vx = this.vy = this.kx = this.ky = 0; } else for (const a of ACTIONS) if (p.take(a)) { this.bind -= 5; this.jit = 3; }
    if (--this.bind <= 0) { const stone = this.bindK === STONE || this.bindK === STATUE; this.neutral(); this.inv = Math.max(this.inv, 8); if (stone) { Sound.play('crack', this.pan); FX.chips(this.x, this.cy, 14, ['#b9b6b0', '#8f8c88', '#dedbd4'], 8); } }
  }
  holdStill(kind, n) { if (this.state === 'dead' || this.state === 'halo') return; this.enter('bound'); this.bindK = kind; this.bind = n; this.atk = null; this.tumble = false; this.spinR = 0; this.flip = 0; this.ledge = 0; this.stun = 0; if (kind >= FROZEN) this.ground = null; if (this.ground === null && kind !== STONE) this.noGrav = true; }

  /* ---- grabs and throws ---- */
  startGrab() { if (this.pad.x) this.dir = this.pad.x; this.enter('grab'); this.atkId = atkSerial++; this.vx = this.dir * Math.max(3.4, Math.abs(this.vx) * 0.9); Sound.play('swing', this.pan); }
  s_grab() { this.vx = approach(this.vx, 0, 0.45); if (!this.ground) return this.enter('air'); if (this.f >= 34) this.neutral(); }
  /* Called once both fighters have moved. A grab goes straight through a shield. */
  tryGrab() {
    const o = this.foe, st = o.state; if (this.state !== 'grab' || this.f < 6 || this.f > 9 || !o.hittable() || st === 'held' || st === 'bound' || st === 'ledge' || st === 'climb' || o.armor) return;
    const d = (o.x - this.x) * this.dir; if (d < -14 || d > this.hw + o.hw + 40 * this.god.scale || Math.abs(o.y - this.y) > 48) return;
    this.enter('hold'); this.pum = 0; this.vx = 0; o.enter('held'); o.atk = null; o.ground = null; o.tumble = false; o.spinR = 0; o.flip = 0; o.grip = 74 + Math.min(70, o.dmg * 0.4); o.veil = 0; for (const a of ACTIONS) o.pad.b[a] = 0;
    Sound.play('grab', this.pan); FX.ring(o.x, o.cy, '#ffffff', 12, 5, 10, 5); G.freeze = Math.max(G.freeze, 3);
  }
  s_hold() {
    const o = this.foe, p = this.pad; this.vx = approach(this.vx, 0, 1); if (!this.ground) { this.enter('air'); return; }
    if (o.state !== 'held') { this.enter('land'); this.lag = 8; return; }
    if (this.pum > 0) this.pum--;
    if (this.f < 7) return;
    const late = this.f > 15, way = p.take('up') || (late && p.h.up) ? 3 : p.take('down') || (late && p.h.down) ? 4 : p.take('left') || (late && p.x < 0) ? (this.dir < 0 ? 1 : 2) : p.take('right') || (late && p.x > 0) ? (this.dir > 0 ? 1 : 2) : 0;
    if (way) { this.enter('toss'); this.toss = way; Sound.play('swingBig', this.pan); return; }
    if (this.pum <= 0 && p.take('atk')) { this.pum = 15; const d = 1.8 * this.pow(); o.dmg = Math.min(999, o.dmg + d * o.frail()); o.hudKick = 10; o.grip -= 3; o.flash = 4; o.flashCol = '#ffffff'; this.stats.dealt += d; this.gain(d * 0.45); FX.hit(o.x - this.dir * 6, o.cy, this.dir > 0 ? 0 : Math.PI, this.god, 10, false); Sound.play('hit', this.pan); G.freeze = Math.max(G.freeze, 2); }
  }
  s_toss() {
    const o = this.foe, w = this.toss; this.vx = approach(this.vx, 0, 1);
    if (this.f === 10 && o.state === 'held') { o.neutral(); strike(this, o, Object.assign({ dir: w === 2 ? -this.dir : this.dir }, TOSS[w]), o.x, o.cy); if (w === 2) this.dir = -this.dir; if (w === 4) { FX.puffs(this.x + this.dir * 30, this.y, 8, { w: 20 }); G.shake = Math.max(G.shake, 5); } }
    if (this.f >= 27) this.neutral();
  }
  s_held() {
    const o = this.foe, st = o.state;
    if (st !== 'hold' && st !== 'toss') { this.neutral(); return; }
    const q = st === 'toss' ? Math.min(1, o.f / 10) : 0, w = o.toss, gap = (o.hw + this.hw) * 0.86; let dx = gap, up = 4;
    if (q) { if (w === 2) { dx = gap * (1 - 2 * q); up = 4 + 60 * q * (2 - q); } else if (w === 3) { dx = gap * (1 - q * 0.8); up = 4 + 74 * q; } else if (w === 4) up = q < 0.6 ? 4 + 60 * q : 4 + 36 * (1 - q) * 2.4; else dx = gap * (1 + 0.2 * q); }
    this.x = o.x + o.dir * dx; this.y = o.y - up; this.dir = -o.dir; this.vx = this.vy = this.kx = this.ky = 0; this.ground = null;
    if (st === 'hold') { for (const a of ACTIONS) if (this.pad.take(a)) { this.grip -= 6; this.jit = 3; } if (--this.grip <= 0) { this.y = o.y - 2; this.enter('air'); this.vx = o.dir * 5; this.vy = -5; o.enter('land'); o.lag = 12; o.vx = -o.dir * 4; Sound.play('dodge', this.pan); FX.ring(this.x, this.cy, '#ffffff', 10, 5, 12, 5); } }
  }

  /* ---- switching sides ---- */
  changeForm() {
    this.pad.take('spc'); if (this.formCd > 0) { this.dud(); return false; }
    this.enter('turn'); this.vx = 0; Sound.play('turn', this.pan); return true;
  }
  s_turn() {
    this.vx = 0; const f = this.f, c = !this.dark ? ['#ff3a2e', '#7a0a2a', '#2a0a2e'] : ['#ffffff', '#ffe9a8', '#8fe6ff'];
    if (f < 12) for (let i = 0; i < 2; i++) { const a = rnd(TAU); FX.add({ kind: 'spark', x: this.x + Math.cos(a) * 90, y: this.cy + Math.sin(a) * 90, vx: -Math.cos(a) * 8, vy: -Math.sin(a) * 8, g: 0, life: 11, size: 3, col: pick(c), drag: 1 }); }
    if (f === 12) { this.form ^= 1; this.formCd = 240; this.inv = Math.max(this.inv, 10); const d = this.dark; Sound.play(d ? 'wrath' : 'grace', this.pan); this.flash = 6; this.flashCol = d ? '#ff3a2e' : '#ffffff'; FX.ring(this.x, this.cy, d ? '#ff3a2e' : '#ffe9a8', 14, 11, 20, 12); FX.ring(this.x, this.cy, '#ffffff', 10, 8, 16, 6); FX.sparks(this.x, this.cy, 26, d ? ['#ff3a2e', '#7a0a2a'] : ['#ffffff', '#ffe9a8', '#8fe6ff'], 14, { g: 0 }); FX.word(this.x, this.y - this.h - 18, d ? 'Wrathful form' : 'Merciful form', d ? '#ff6a5a' : '#ffe9a8'); G.shake = Math.max(G.shake, 6); }
    if (f >= 24) this.neutral();
  }

  s_ledge() {
    const p = this.pad, s = this.ledge, to = s > 0 ? 'left' : 'right', away = s > 0 ? 'right' : 'left';
    if (this.f < 8) return;
    if (p.take('up')) { this.leaveLedge(30); this.inv = Math.max(this.inv, 10); this.vy = -Math.sqrt(2 * this.god.grav * this.god.jump * 1.04); this.jumping = true; this.sq = -0.16; Sound.play('jump', this.pan); return; }
    const hit = p.take('atk') || p.take('spc');
    if (hit || p.take('shd') || p.take(to) || (this.f > 20 && p.x === -s)) { this.enter('climb'); this.climbHit = hit; return; }
    if (p.take('down') || p.take(away) || this.f > 300) { this.leaveLedge(26); this.vy = 1.5; }
  }
  leaveLedge(cd) { this.enter('air'); this.ledgeCd = cd; this.x = this.px = this.ledge * STAGE.x2 + this.ledge * (this.hw + 1.5); this.ledge = 0; this.vx = 0; }
  s_climb() {
    const q = this.f / 17, s = this.ledge, x0 = s * (STAGE.x2 + this.hw + 1), x1 = s * (STAGE.x2 - this.hw - 22), y0 = this.h + 6;
    this.inv = Math.max(this.inv, 3);
    if (q < 0.55) { this.x = x0; this.y = lerp(y0, 0, easeOut(q / 0.55)); } else { this.y = 0; this.x = lerp(x0, x1, Math.min(1, (q - 0.55) / 0.45)); }
    if (q >= 1) { this.x = x1; this.y = 0; this.ground = STAGE.floor; this.ledge = 0; this.ledgeN = 0; this.refresh(); this.enter('ground'); if (this.climbHit) { this.climbHit = false; this.startAttack(this.god.moves.side, -1); } }
  }
  s_halo() {
    const p = this.pad, f = this.f;
    this.x = this.haloX; this.y = lerp(-860, -395, easeOut(Math.min(1, f / 40))); this.inv = 5;
    if (f > 42 && f % 5 === 0) FX.ember(this.x, this.y + 10, ['#ffe9a8', '#ffffff'], { w: 46, h: 4, size: 0.8 });
    if (f < 42) { for (const a of ACTIONS) p.b[a] = 0; return; }
    if (f > 300 || p.x || p.b.up || p.b.down || p.b.atk || p.b.spc || p.b.shd) {
      this.enter('air'); this.inv = 110; this.jumps = 1; this.coyote = 6; this.dir = this.x > 0 ? -1 : 1; if (p.x) this.dir = p.x;
      FX.ring(this.x, this.y, '#ffe9a8', 10, 6, 18, 6); FX.sparks(this.x, this.y, 12, ['#ffe9a8', '#ffffff'], 7);
    }
  }
  s_dead() { if (this.f >= 62 && this.stocks > 0) this.respawn(); }

  /* ---- actions ---- */
  refresh() { this.jumps = 1; this.dodged = false; this.lifted = false; this.rose = false; this.fast = false; this.jumping = false; }
  jump() {
    this.ground = null; this.coyote = 0; this.enter('air'); this.vy = -Math.sqrt(2 * this.god.grav * this.god.jump); this.jumping = true; this.fast = false; this.sq = -0.2;
    if (this.pad.x) this.vx = clamp(this.vx, -this.god.air * 1.15, this.god.air * 1.15);
    Sound.play('jump', this.pan); FX.puffs(this.x, this.y, 5, { w: 16 });
  }
  airJump() {
    this.jumps--; this.enter('air'); this.vy = -Math.sqrt(2 * this.god.grav * this.god.jump2); this.jumping = true; this.fast = false; this.sq = -0.16; this.flip = 24;
    if (this.pad.x) { this.dir = this.pad.x; this.vx = this.pad.x * this.god.air * 0.95; } else this.vx *= 0.5;
    Sound.play('jump2', this.pan); FX.ring(this.x, this.y - 4, this.god.fx[1], 8, 3.6, 14, 5); FX.sparks(this.x, this.y, 7, this.god.fx, 6, { ang: Math.PI / 2, spread: 0.9 });
  }
  dropThrough() { this.dropS = this.ground; this.dropT = 14; this.ground = null; this.enter('air'); this.vy = 3; this.y += 1; this.coyote = 0; }
  airDodge() {
    const p = this.pad, dx = p.x, dy = p.h.down - p.h.up, m = hyp(dx, dy);
    this.enter('dodge'); this.dodged = true; this.fast = false; this.jumping = false;
    if (m) { this.vx = (dx / m) * 12.5; this.vy = (dy / m) * 12.5; if (dx) this.dir = dx; } else { this.vx *= 0.5; this.vy = Math.min(this.vy * 0.25, 1); }
    Sound.play('dodge', this.pan); FX.ring(this.x, this.cy, '#ffffff', 12, 3, 12, 4);
  }
  roll(d) { this.enter('roll'); this.rollDir = d; Sound.play('dodge', this.pan); FX.puffs(this.x, this.y, 4, { dir: -d }); }
  startAttack(a, step) {
    if (this.pad.x && !a.air && this.state !== 'attack') this.dir = this.pad.x;
    this.enter('attack'); this.atk = a; this.step = step; this.atkId = atkSerial++; this.seen.clear(); this.winNow = 0; this.comboT = 0; this.charge = 0; this.veil = 0;
  }
  dud() { if (this.fizz) return; this.fizz = 18; Sound.play('fizzle', this.pan); FX.puffs(this.x + this.dir * 24, this.cy, 2, { size: 0.6, col: '#cfc6d8' }); }
  /* 0 neutral, 1 side, 2 up, 3 down. With a full meter the neutral one becomes the ultimate, 4. */
  ready(slot) { const S = KIT[this.god.id][slot]; return (slot === 4 ? this.ult >= 100 : this['c' + slot] <= 0) && !(S.can && !S.can(this)) && !(slot === 2 && this.rose); }
  special(slot) {
    this.pad.take('spc'); if (slot === 0 && this.ready(4)) slot = 4;
    if (!this.ready(slot)) { this.dud(); return false; }
    const S = KIT[this.god.id][slot]; if (this.pad.x) this.dir = this.pad.x;
    this.enter('special'); this.slot = slot; this.sp = { x: this.x }; this.spLen = S.len; this.atkId = atkSerial++; this.seen.clear(); this.jumping = false; this.fast = false; this.veil = 0;
    if (slot === 4) { this.ult = 0; this.ultT = 260; G.cut = G.freeze = cutTime(this); G.cutI = this.idx; G.shake = Math.max(G.shake, 6); this.inv = 60; Sound.play('ultimate', this.pan); }
    else this['c' + slot] = S.cd;
    if (slot === 2) this.rose = true;
    if (!this.ground) { this.gravK = S.gravK === undefined ? 0.4 : S.gravK; if (!this.lifted) { this.lifted = true; this.vy = Math.min(this.vy, 0) * 0.3 - (S.lift === undefined ? 4 : S.lift); } }
    return true;
  }
  swipe(a, back) {
    const S = STRIKES[a.pose], k = this.god.scale, r = (a.tall ? this.h * 0.55 + (-a.y - this.h) * 0.82 : a.back ? -a.x * 0.98 : Math.max(a.x + a.w, 44) * 0.98) * k;
    const o = { owner: this, f: 0, cols: this.dark && !this.god.evil ? ['#ffe6e6', '#ff4a3a', '#5a0a2a'] : this.god.fx, r, th: a.heavy ? 26 * k : 17 * k, cy: a.low ? (S.ring ? -12 : -34) * k : -(this.h * (a.tall ? 0.62 : 0.56)), len: a.heavy ? 13 : 9, a0: S.arc ? S.arc[0] : 0, a1: S.arc ? S.arc[1] : 0, ring: S.ring, stab: S.stab, triple: S.triple, way: this.dir };
    if (a.smash) { o.th *= 1.3 + this.charge / 90; o.len = 16; }
    if (back) { o.a0 = S.arc[1] + 6; o.a1 = S.arc[0] - 30; }
    if (S.ring) { o.len = a.a + 6; o.th *= 1.2; }
    if (S.stab !== undefined) { o.th = (a.heavy ? 15 : 10) * k; if (a.air === 'd') { o.r = (a.h + 26) * k; o.cy = -38 * k; } }
    FX.swipes.push(o);
    if (ELEMENT[this.god.id] === 'fire' && a.heavy) for (let i = 0; i < 6; i++) FX.ember(this.x + this.dir * rnd(20, r), this.cy + rnd(-30, 30), this.god.fx, { size: 1.2 });
  }
  /* The hitbox that is live on this frame, if any. */
  live() {
    if (this.state === 'special') { const S = this.spec; return S.live ? S.live(this, this.f) : null; }
    if (this.state !== 'attack') return null;
    const a = this.atk, i = this.f - a.s; if (i < 0 || i >= a.a) return null;
    const k = this.god.scale, w = a.w * k, win = a.n > 1 ? Math.min(a.n - 1, Math.floor(i / (a.a / a.n))) : 0, last = win === a.n - 1, q = 1 + 0.45 * (this.charge / FULL);
    const box = { x: this.dir > 0 ? this.x + a.x * k : this.x - a.x * k - w, y: this.y + a.y * k, w, h: a.h * k }, dir = a.back ? -this.dir : a.out || a.air === 'n' ? sgn((this.foe.x - this.x) || this.dir) : this.dir;
    if (!last) return { box, win, H: { d: a.d * q, b: 14, ang: 62, set: true, stun: Math.ceil(a.a / a.n) + 8, multi: true, melee: true, dir } };
    return { box, win, H: { d: (a.last || a.d) * q, b: a.b, g: a.g, ang: a.ang, heavy: a.heavy, melee: true, stun: a.heavy ? 0 : 15, spike: a.air === 'd', dir, venom: a.venom || 0, shock: a.shock || 0 } };
  }
  ghost() { this.ghosts.push({ x: this.x, y: this.y, dir: this.dir, pose: this.pose, r: this.spinR + this.flipR(), f: 0 }); if (this.ghosts.length > 6) this.ghosts.shift(); }
  breakShield() {
    this.enter('dizzy'); this.shield = 0; this.vx = 0; this.dizzy = true; Sound.play('shieldBreak', this.pan); G.shake = Math.max(G.shake, 9); G.freeze = Math.max(G.freeze, 5);
    FX.word(this.x, this.y - this.h - 16, 'Shield break', '#ffe66b'); FX.ring(this.x, this.cy, '#ffffff', 20, 9, 20, 9); FX.sparks(this.x, this.cy, 26, ['#ffffff', PLAYER_COL[this.idx], '#ffe66b'], 13);
  }
  respawn() {
    this.place(this.idx ? 120 : -120, -860, this.idx ? -1 : 1);
    this.ground = null; this.enter('halo'); this.haloX = this.idx ? 120 : -120; this.inv = 5; Sound.play('respawn', this.pan);
  }

  /* ---- physics ---- */
  physics() {
    const g = this.god, k = hyp(this.kx, this.ky);
    if (k > 0) { const n = Math.max(0, k - KB_DECAY) / k; this.kx *= n; this.ky *= n; }
    const total = this.vx + this.kx;
    if (this.ground) {
      const s = this.ground; let nx = this.x + total;
      if (this.edgeHold) { const c = clamp(nx, s.x1 + 5, s.x2 - 5); if (c !== nx && Math.abs(this.x) <= s.x2 + 500) { nx = c; this.vx = 0; this.kx = 0; } }
      this.x = nx; this.y = s.y; this.vy = 0; this.ky = 0;
      if (nx < s.x1 - 3 || nx > s.x2 + 3) { this.ground = null; this.coyote = 6; if (this.state === 'ground' || this.state === 'land') this.enter('air'); }
      return;
    }
    if (!this.noGrav) { const cap = this.fast ? g.fast : g.fall; this.vy = this.vy <= cap ? Math.min(this.vy + g.grav * this.gravK, cap) : approach(this.vy, cap, 0.9); }
    const ox = this.x, oy = this.y, dy = this.vy + this.ky; let nx = ox + total, ny = oy + dy;
    if (dy >= 0) {
      let hit = null;
      for (const s of SURFACES) {
        if (nx < s.x1 - 6 || nx > s.x2 + 6 || oy > s.y + (s.pass ? 0.01 : 5) || ny < s.y) continue;   /* skimming in over the edge of the main stage counts as standing on it */
        if (s.pass && ((this.dropT > 0 && this.dropS === s) || (this.pad.h.down && this.state !== 'hit' && this.state !== 'dizzy'))) continue;
        if (!hit || s.y < hit.y) hit = s;
      }
      if (hit) { this.x = nx; return this.land(hit, dy); }
    }
    /* the main stage is solid from every side */
    if (nx + this.hw > STAGE.x1 && nx - this.hw < STAGE.x2 && ny > 5 && ny - this.h < STAGE.bottom) {
      if (oy - this.h >= STAGE.bottom - 1) { ny = STAGE.bottom + this.h; this.vy = Math.max(this.vy, 0); this.ky = Math.abs(this.ky) * 0.35; if (this.state === 'hit' && dy < -9) FX.land(nx, ny - this.h, true); }
      else {
        const s = ox < 0 ? -1 : 1, wall = s * (STAGE.x2 + this.hw);
        if (this.state === 'hit' && Math.abs(this.kx) > 6 && this.kx * s < 0) { this.kx *= -0.6; Sound.play('land', this.pan); FX.land(wall, ny - this.h * 0.5, true); G.shake = Math.max(G.shake, 5); }
        else if (this.kx * s < 0) this.kx = 0;
        if (this.vx * s < 0) this.vx = 0;
        nx = (nx - wall) * s < 0 ? approach(nx, wall, 9 + Math.abs(total)) : nx;
      }
    }
    /* nobody climbs out of sight by their own power */
    if (ny < CEILING && dy < 0 && this.state !== 'hit') { ny = Math.min(oy, CEILING); if (this.vy < 0) this.vy = 0; }
    this.x = nx; this.y = ny;
  }
  land(s, speed) {
    this.x = clamp(this.x, s.x1, s.x2); this.y = s.y;
    if (this.state === 'hit' && this.stun > 5 && speed > 8.5 && !this.bounced) {
      this.bounced = true; this.ky = -Math.abs(this.ky) * 0.6 - 2; this.vy = 0; this.kx *= 0.85; Sound.play('land', this.pan); FX.land(this.x, this.y, true); G.shake = Math.max(G.shake, 4); return;
    }
    this.ground = s; this.vy = 0; this.ky = 0; const st = this.state;
    this.refresh(); this.ledgeN = 0; this.dropS = null; this.sq = Math.min(0.26, 0.08 + speed * 0.012);
    FX.land(this.x, this.y, speed > 11); Sound.play('land', this.pan);
    if (st === 'air') this.enter('ground');
    else if (st === 'attack' && this.atk.air) { const late = this.f > this.atk.t - 8; this.enter(late ? 'ground' : 'land'); this.lag = 8; this.atk = null; }
    else if (st === 'dodge') { this.enter('land'); this.lag = 9; }
    else if (st === 'special') { const S = this.spec; if (S.land) S.land(this, s); }
    else if (st === 'hit') { this.tumble = false; this.spinR = 0; this.kx += this.vx; this.vx = 0; }
  }
  tryLedge() {
    if (this.ground || this.ledgeCd > 0 || this.ledgeN >= 5 || this.pad.h.down || this.vy + this.ky < -1.5) return;
    const st = this.state; if (!(st === 'air' || (st === 'dodge' && this.f > 14) || (st === 'special' && this.sp.grab))) return;
    const top = this.y - this.h;
    for (const s of [-1, 1]) {
      const d = this.x * s - STAGE.x2;
      if (d > -4 && d < 50 && top > -36 && top < 54) {
        const o = this.foe; if (o && o.state === 'ledge' && o.ledge === s) { o.leaveLedge(34); o.vx = s * 5; o.vy = -6; }
        this.enter('ledge'); this.ledge = s; this.x = this.px = s * (STAGE.x2 + this.hw + 1); this.y = this.py = this.h + 6; this.dir = -s;
        this.vx = this.vy = this.kx = this.ky = 0; this.inv = this.ledgeN ? 6 : 46; this.ledgeN++; this.refresh(); this.spinR = 0; this.flip = 0; for (const a of ACTIONS) this.pad.b[a] = 0;
        Sound.play('ledge', this.pan); FX.sparks(s * STAGE.x2, 2, 5, ['#ffe9a8', '#ffffff'], 5); return;
      }
    }
  }

  /* ---- animation ---- */
  flipR() { return this.flip > 0 ? 360 * easeOut(1 - this.flip / 24) : 0; }
  show(key, target, len, linear) {
    if (key !== this.key) { this.from = Object.assign({}, this.pose, { tw: this.pose.tw % 360, r: this.pose.r % 360 }); this.key = key; this.bf = 0; }
    const q = Math.min(1, ++this.bf / Math.max(1, len)); this.pose = q >= 1 ? target : blendPose(this.from, target, linear ? q : easeOut(q));
  }
  mixStance(o) { return Object.assign({}, this.stance, o); }
  animate() {
    const S = this.stance, t = this.clock, f = this.f, st = this.state;
    if (this.flip > 0) this.flip--;
    this.sq *= 0.8;
    const b = Math.sin(t * 0.075);
    if (st === 'ground' || st === 'halo') {
      if (G.phase === 'over' && G.winner === this && st === 'ground') this.show('win', mkPose(Object.assign({}, POSES.win, { a1: 172 + b * 5, hy: -Math.abs(Math.sin(t * 0.12)) * 5 })), 12);
      else if (this.crouching) this.show('crouch', this.mixStance(POSES.crouch), 4);
      else if (Math.abs(this.vx) > 0.9 && st === 'ground') {
        this.runPh += Math.abs(this.vx) * 0.036 + 0.06; const s = Math.sin(this.runPh), c = Math.cos(this.runPh), q = Math.min(1, Math.abs(this.vx) / 7);
        this.show('run', this.mixStance({ t: 8 + 12 * q, l1: 6 + 46 * q * s, l2: 14 + 68 * q * Math.max(0, c), k1: 6 - 46 * q * s, k2: 14 + 68 * q * Math.max(0, -c), a1: S.a1 * 0.6 - 24 * s, a2: Math.max(50, S.a2 * 0.8), b1: 34 * s, b2: 70, w: S.w + 8 * s, v: S.v + 8 * s, hy: -Math.abs(c) * 3.4 * q }), 5);
      } else this.show('idle', this.mixStance({ t: S.t + b * 1.4, a1: S.a1 + b * 3.4, a2: S.a2 - b * 2.4, b1: S.b1 - b * 3, w: S.w + b * 2.4, v: S.v - b * 2, l2: S.l2 + 3 + b * 3, k2: S.k2 + 3 + b * 3, l1: S.l1 + 1.6 + b * 1.6, k1: S.k1 + 1.6 + b * 1.6 }), 7);
    } else if (st === 'air') {
      const q = clamp((this.vy + 6) / 12, 0, 1), A = POSES.rise, B = POSES.fall, o = {}; for (const k in A) o[k] = lerp(A[k], B[k], q);
      o.a1 = S.a1 + lerp(34, 66, q); o.a2 = S.a2 * 0.7; this.show('air', this.mixStance(o), 6);
    } else if (st === 'attack') {
      const a = this.atk, K = STRIKES[a.pose], id = this.atkId, end = a.s + a.a;
      if (f < a.s) { this.show(id + 'w', K.w, Math.min(a.s - 1, 9)); if (this.charge) this.pose = Object.assign({}, this.pose, { hx: this.pose.hx + Math.sin(t * 1.9) * (0.4 + this.charge / 40) }); }
      else if (f < end + (a.t - end) * 0.3) {
        if (K.cycle && f < end) { const i = this.winNow; this.show(id + 'h' + i, i % 2 ? K.w : K.h, 3); }
        else this.show(id + 'h', K.h, K.h.tw ? a.a + 3 : 3, !!K.h.tw);
      } else this.show(id + 'r', this.ground ? S : this.mixStance(POSES.fall), Math.max(6, (a.t - end) * 0.6));
    } else if (st === 'special') { const r = this.spec.pose(this, f); this.show(this.atkId + r[0], r[1], r[2], r[3]); }
    else if (st === 'shield') this.show('shield', mkPose(POSES.shield), 4);
    else if (st === 'roll') { this.show('roll', mkPose(POSES.curl), 4); this.spinR = (f < 21 ? f / 21 : 1) * 360 * this.rollDir * this.dir; if (f >= 21) this.spinR = 0; }
    else if (st === 'spot') { this.show('spot', mkPose(Object.assign({}, POSES.spot, { tw: 360 })), 20, true); }
    else if (st === 'dodge') this.show('dodge', mkPose(POSES.curl), 5);
    else if (st === 'land') this.show('land', this.mixStance(POSES.land), 3);
    else if (st === 'hit') { this.show('hit' + (this.tumble ? 't' : '') + this.hitN, mkPose(this.tumble ? POSES.tumble : POSES.hurt), 2); if (this.tumble) this.spinR -= clamp(Math.hypot(this.kx, this.ky), 6, 20) * 0.9; }
    else if (st === 'dizzy') this.show('dizzy', mkPose({ t: 12 + Math.sin(t * 0.1) * 9, h: Math.sin(t * 0.1 + 1) * 14, a1: 8, a2: 12, w: 34, b1: -6, b2: 10, v: 20, l1: 22, l2: 34, k1: -18, k2: 26 }), 6);
    else if (st === 'squat') this.show('squat', this.mixStance(POSES.squat), 3);
    else if (st === 'grab') { if (f < 5) this.show('grabW', mkPose(POSES.grabW), 4); else if (f < 14) this.show('grab', mkPose(POSES.grab), 2); else this.show('grabR', S, 16); }
    else if (st === 'hold') this.show(this.pum > 8 ? 'pum' : 'hold', mkPose(this.pum > 8 ? POSES.tossF : POSES.hold), 4);
    else if (st === 'toss') { if (f < 10) this.show('tossW', mkPose(this.toss === 4 ? POSES.tossU : POSES.grabW), 8); else if (f < 18) this.show('tossH', mkPose(POSES[['', 'tossF', 'tossB', 'tossU', 'tossD'][this.toss]]), 3); else this.show('tossR', S, 9); }
    else if (st === 'held') this.show('held', mkPose(Object.assign({}, POSES.held, { l1: 24 + Math.sin(t * 0.5) * 12, k1: -8 - Math.sin(t * 0.5) * 12 })), 4);
    else if (st === 'turn') this.show('turn' + (f < 12 ? 0 : 1), mkPose(f < 12 ? SP.roarW : POSES.turn), f < 12 ? 9 : 3);
    else if (st === 'bound') { if (this.bindK >= SNARED && f < 3) this.show('bound', mkPose(POSES.hurt), 2); }
    else if (st === 'ledge') this.show('ledge', mkPose(Object.assign({}, POSES.ledge, { l1: 10 + b * 6, k1: -8 + b * 5 })), 5);
    else if (st === 'climb') this.show('climb', mkPose(POSES.climb), 5);
    if (st !== 'hit' && st !== 'roll' && this.spinR) this.spinR = Math.abs(this.spinR) < 9 ? 0 : this.spinR * 0.72;
    /* cloth and hair trail behind on two damped springs */
    const tx = clamp(((this.vx + this.kx) * this.dir) / 10, -1.05, 1.15) + 0.12, ty = this.ground ? 0 : clamp((this.vy + this.ky) / 13, -0.45, 0.95);
    this.sv = (this.sv + (tx - this.sway) * 0.11) * 0.79; this.sway += this.sv; this.lv = (this.lv + (ty - this.lift) * 0.12) * 0.78; this.lift += this.lv;
    for (const q of this.ghosts) q.f++; if (this.ghosts.length && this.ghosts[0].f > 14) this.ghosts.shift();
  }
}

/* ============================================================================
   10. HIT RESOLUTION
   H: d damage, b/g/ang knockback, set fixed knockback, stun minimum hit-stun,
   heavy, melee, dir (defaults to the attacker's facing), spike, grab (ignores shields),
   venom and slow (frames), last (the closing blow of an ultimate).
   ========================================================================== */
let hitSerial = 0;
function strike(att, tgt, H, x, y) {
  const dir = H.dir || att.dir, S = tgt.state === 'special' ? tgt.spec : null, d = H.d * att.pow();
  if (S && S.guard && S.guard(tgt) && !H.grab) { S.counter(tgt, att, H); return 'counter'; }
  if (tgt.state === 'shield' && !H.grab) {
    if (tgt.f <= 4) {
      Sound.play('parry', tgt.pan); FX.word(tgt.x, tgt.y - tgt.h - 14, 'Parry', '#ffffff'); FX.ring(tgt.x, tgt.cy, '#ffffff', 26, 7, 16, 8); FX.sparks(x, y, 12, '#ffffff', 11);
      G.freeze = Math.max(G.freeze, 5); tgt.shStun = 0; tgt.gain(4); if (H.melee) { att.vx = -dir * 6; } return 'shield';
    }
    tgt.shield -= d * 2.5 + (H.heavy ? 5 : 1); tgt.shStun = Math.round(d * 0.6 + 3); tgt.vx += dir * (1.6 + d * 0.34); tgt.shPulse = 8;
    if (H.melee) att.vx -= dir * 2.6;
    Sound.play('shieldHit', tgt.pan); FX.sparks(x, y, 7, ['#ffffff', PLAYER_COL[tgt.idx]], 8); FX.ring(x, y, '#ffffff', 6, 4, 9, 4); G.freeze = Math.max(G.freeze, H.heavy ? 3 : 1);
    if (tgt.shield <= 0) tgt.breakShield();
    return 'shield';
  }
  const hurt = d * tgt.frail(); tgt.dmg = Math.min(999, tgt.dmg + hurt); tgt.hudKick = 14; att.stats.dealt += hurt; att.gain(hurt * 0.42); tgt.gain(hurt * 0.32); tgt.veil = 0;
  tgt.lastHit = { by: att, t: G.t };
  if (H.venom) tgt.poison = Math.max(tgt.poison, H.venom);
  if (H.slow) tgt.slowed = Math.max(tgt.slowed, H.slow);
  /* in stopped time the blows add up and only the last one sends the target flying */
  if (tgt.state === 'bound' && tgt.bindK >= FROZEN && !H.last) { tgt.flash = 3; tgt.flashCol = '#ffffff'; FX.hit(x, y, dir > 0 ? 0 : Math.PI, att.god, 26, false); Sound.play('hit', tgt.pan); G.freeze = Math.max(G.freeze, 1); return 'hit'; }
  /* charges ignore everything, iron skin and the heavyweights' swings ignore light hits only */
  if (!H.grab && !H.last && (tgt.armor || (tgt.iron > 0 && d < 11) || (tgt.state === 'attack' && tgt.atk.tough && !H.heavy && tgt.f > 2 && tgt.f < tgt.atk.s + tgt.atk.a))) {
    tgt.flash = 5; tgt.flashCol = '#ffb35a'; Sound.play('hit', tgt.pan); FX.hit(x, y, dir > 0 ? 0 : Math.PI, att.god, 20, false); G.freeze = Math.max(G.freeze, 2); return 'armor';
  }
  att.chain = (tgt.state === 'hit' || tgt.state === 'bound') && att.chain ? att.chain + 1 : 1; att.chainT = 90; att.stats.best = Math.max(att.stats.best, att.chain);
  const KB = H.set ? H.b : knockback(tgt.dmg, d, tgt.god.weight, H.b, H.g);
  let a = H.ang * D2R, vx = cosOf(a) * dir, vy = -sinOf(a);
  /* directional influence: holding across the launch path bends it a little */
  const p = tgt.pad, di = clamp(p.x * -vy + (p.h.down - p.h.up) * vx, -1, 1) * 0.2, c = cosOf(di), s = sinOf(di);
  if (!H.set) { const nx = vx * c - vy * s; vy = vx * s + vy * c; vx = nx; }
  let sp = KB * LAUNCH;
  if (tgt.ledge) { tgt.ledge = 0; tgt.ledgeCd = 24; }
  if (tgt.ground) {
    if (KB < 46 && !H.lift) { vy = 0; vx = dir * Math.max(0.55, Math.abs(vx)) * 1.15; }
    else { if (vy > -0.12) vy = -Math.max(0.35, Math.abs(vy) * 0.8); tgt.ground = null; }
  }
  tgt.enter('hit'); tgt.hitN = ++hitSerial; tgt.atk = null; tgt.vx = 0; tgt.vy = 0; tgt.kx = vx * sp; tgt.ky = vy * sp; tgt.fast = false; tgt.jumping = false; tgt.flip = 0;
  tgt.stun = Math.max(H.stun || 0, Math.floor(KB * 0.4)); tgt.tumble = KB >= 82; tgt.bounced = false; tgt.jumps = Math.max(tgt.jumps, 1); tgt.dodged = false; tgt.lifted = false; tgt.rose = false; tgt.comboI = 0; tgt.shock = H.shock || 0;
  if (Math.abs(vx) > 0.15) tgt.dir = vx > 0 ? -1 : 1;
  const big = H.heavy || KB > 95;
  tgt.flash = big ? 5 : 3; tgt.flashCol = '#ffffff'; tgt.jit = big ? 7 : 3;
  G.freeze = Math.max(G.freeze, H.multi ? 1 : big ? Math.round(clamp(2.6 + KB / 60, 3, H.last ? 9 : 6)) : 2);
  G.shake = Math.max(G.shake, H.multi ? 1.5 : big ? clamp(3 + KB * 0.085, 4, 22) : 2);
  FX.hit(x, y, Math.atan2(vy, vx), att.god, KB, big);
  Sound.play(big ? 'smash' : 'hit', tgt.pan);
  if (H.spike && !tgt.ground && KB > 60) FX.word(tgt.x, tgt.y - tgt.h - 14, 'Meteor', att.god.fx[1]);
  return 'hit';
}
/* Someone who is being carried must not end up inside the rock. */
function clearRock(t) {
  if (t.x + t.hw <= STAGE.x1 || t.x - t.hw >= STAGE.x2 || t.y <= 0 || t.y - t.h >= STAGE.bottom) return;
  const s = t.x < 0 ? -1 : 1; if (t.y < STAGE.x2 + t.hw - t.x * s) t.y = 0; else t.x = s * (STAGE.x2 + t.hw);
}
/* Centre of the overlap between two boxes: where the spark goes. */
function contact(a, b) { return [(Math.max(a.x, b.x) + Math.min(a.x + a.w, b.x + b.w)) / 2, (Math.max(a.y, b.y) + Math.min(a.y + a.h, b.y + b.h)) / 2]; }
