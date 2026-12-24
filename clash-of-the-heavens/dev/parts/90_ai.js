/* ============================================================================
   15. CPU OPPONENT
   It plays through the same Pad object as a person: it only presses buttons.
   react is how many frames late it sees the other fighter.
   ========================================================================== */
const LEVELS = {
  practice: { react: 26, think: [18, 38], aggr: 0, guard: 0, spc: 0, chain: 0, di: 0, edge: 0, slip: 0, idle: 1, wit: 0, dummy: true },
  easy: { react: 26, think: [18, 38], aggr: 0.32, guard: 0.08, spc: 0.12, chain: 0.4, di: 0, edge: 0, slip: 0.3, idle: 0.36, wit: 0.15 },
  medium: { react: 14, think: [10, 23], aggr: 0.6, guard: 0.34, spc: 0.36, chain: 0.85, di: 0.5, edge: 0.3, slip: 0.06, idle: 0.1, wit: 0.5 },
  hard: { react: 7, think: [4, 9], aggr: 0.95, guard: 0.66, spc: 0.62, chain: 1, di: 1, edge: 0.75, slip: 0, idle: 0, wit: 1 }
};
const chance = p => Math.random() < p;

class Brain {
  constructor(me, foe, level) { this.me = me; this.foe = foe; this.L = LEVELS[level] || LEVELS.medium; this.hist = []; this.hold = {}; for (const a of ACTIONS) this.hold[a] = 0; this.plan = 'engage'; this.t = 0; this.guardT = 0; this.judged = 0; this.seenEnt = new WeakSet(); this.eyed = new WeakMap(); this.offT = 0; this.lag = 0; this.dive = false; this.chainId = 0; this.chainOk = false; this.wait = rnd(10, 40); this.kit = KIT[me.god.id]; }
  tap(a, frames = 3) { const p = this.me.pad; p.h[a] = 0; p.press(a); this.hold[a] = frames; }
  keep(a, frames = 4) { this.me.pad.h[a] = 1; this.hold[a] = frames; }
  go(d) { const p = this.me.pad; p.h.left = d < 0 ? 1 : 0; p.h.right = d > 0 ? 1 : 0; if (d) p.lastX = d; }
  /* Special with a direction. 0 alone (turns round first if needed), 1 side, 2 up, 3 down. */
  cast(slot, d, frames = 3) {
    const p = this.me.pad; p.h.up = p.h.down = 0; this.hold.up = this.hold.down = 0;
    if (slot === 0) { if (this.me.dir !== d) { this.go(d); return false; } this.go(0); } else this.go(d);
    if (slot === 2) this.keep('up', 14); if (slot === 3) this.keep('down', 4); this.tap('spc', frames); return true;
  }
  /* A directional attack; more frames on the button make it a charged one. */
  swing(way, d, frames = 2) { const p = this.me.pad; p.h.up = p.h.down = 0; this.hold.up = this.hold.down = 0; if (way === 'up') { this.go(d); this.keep('up', 3); } else if (way === 'down') { this.go(d); this.keep('down', 3); } else this.go(way === 'none' ? 0 : d); this.tap('atk', frames); }
  think() {
    const { me, foe, L } = this, p = me.pad;
    for (const a of ACTIONS) if (this.hold[a] > 0 && --this.hold[a] === 0) p.release(a);
    for (const a of ACTIONS) if (!this.hold[a] && a !== 'atk' && a !== 'spc') p.h[a] = 0;
    this.hist.push({ x: foe.x, y: foe.y, vx: foe.vx + foe.kx, st: foe.state, f: foe.f, id: foe.atkId, ground: !!foe.ground });
    if (this.hist.length > L.react + 1) this.hist.shift();
    const s = this.hist[0], st = me.state;
    if (st === 'dead' || st === 'climb' || st === 'toss' || st === 'turn' || st === 'grab') return;
    if (st === 'halo') { if (me.f > 55 + this.wait) { this.go(sgn(foe.x - me.x)); this.tap('down', 2); this.wait = rnd(5, 60); } return; }
    if (st === 'ledge') { if (me.f > 10 + this.wait * (1.4 - L.aggr)) { this.wait = rnd(4, 46); const r = rnd(); if (r < 0.5) this.tap('up', 16); else if (r < 0.85) this.tap(me.ledge > 0 ? 'left' : 'right', 3); else this.tap('atk'); } return; }
    if (st === 'dizzy' || st === 'bound' || st === 'held') { if (chance(0.06 + L.aggr * 0.18)) this.tap(pick(['left', 'right', 'atk', 'up'])); return; }
    if (st === 'hold') return this.toss();
    if (st === 'hit') { if (chance(L.di)) { this.go(me.x > 0 ? -1 : 1); if (Math.abs(me.kx) > Math.abs(me.ky)) p.h.up = 1; } this.offT = 0; this.lag = chance(L.slip) ? rnd(16, 44) : 0; return; }
    const off = !me.ground && (Math.abs(me.x) > STAGE.x2 + 6 || me.y > 24);
    if (off && !(this.dive && me.jumps > 0 && me.y < 60 && Math.abs(me.x) < 640)) return this.recover();
    this.offT = 0;
    /* the practice partner only comes back to the middle and waits there */
    if (L.dummy) { if (st === 'ground' && Math.abs(me.x) > 240) this.dive = true; else if (Math.abs(me.x) < 120) this.dive = false; if (this.dive) this.go(-sgn(me.x)); return; }
    if (st === 'special') return this.steer();
    if (this.defend(s)) return;
    if (st === 'attack') return this.chain();
    if (st !== 'ground' && st !== 'air') return;
    if (this.fetch()) return;
    if (--this.t <= 0) this.choose(s);
    this.act(s);
  }
  /* Go and get a gift that lies nearby, unless the other one is on top of us. */
  fetch() {
    const { me, foe, L } = this; if (hyp(foe.x - me.x, foe.y - me.y) < 120) return false;
    for (const e of G.ents) {
      if (!(e instanceof Gift) || e.dead || e.y < e.to - 60) continue; if (!this.eyed.has(e)) this.eyed.set(e, chance(0.35 + L.wit * 0.5) ? 170 : 0); const left = this.eyed.get(e), dx = e.x - me.x, dy = e.y - me.y; if (left <= 0 || Math.abs(dx) > 460 || dy < -330) continue;
      this.eyed.set(e, left - 1); if (Math.abs(dx) > 10) this.go(sgn(dx)); if (dy < -70 && Math.abs(dx) < 130 && (me.ground || (me.jumps > 0 && me.vy > 1))) this.tap('up', 16); else if (dy > 20 && me.ground && me.ground.pass && Math.abs(dx) < 60) this.tap('down', 4); return true;
    }
    return false;
  }
  /* Flying and charging powers still listen to the keys. */
  steer() { const { me, foe } = this, p = me.pad, S = me.spec, dx = foe.x - me.x; if (S.kind === 'glide') { this.go(Math.abs(me.x) > 330 ? -sgn(me.x) : sgn(dx)); if (me.f > 24 && me.ground === null && me.y < -40 && chance(0.12)) this.tap(Math.abs(dx) < 80 ? 'atk' : 'up', 2); } else if (me.slot !== 0 && me.slot !== 4) this.go(sgn(dx)); if (me.slot === 1 && me.sp.over === 0) this.go(me.x * me.dir < 0 && Math.abs(me.x) > 220 ? -me.dir : me.dir); if (p.h.down && !this.hold.down) p.h.down = 0; }
  /* Which way to throw: out over the near edge when it can kill, otherwise up or down for more. */
  toss() {
    const { me, foe, L } = this; if (me.f < 12) return; if (me.f < 34 && foe.dmg < 90 && chance(0.12 * L.aggr)) return this.tap('atk', 2);
    const near = sgn(me.x || 1), kill = foe.dmg > 75; if (chance(0.3) || me.f > 40) { if (kill || chance(0.4)) this.tap(near > 0 ? 'right' : 'left', 3); else this.tap(chance(0.5) ? 'up' : 'down', 3); }
  }
  /* Where will I be after n frames of falling? */
  fallTo(n) { const g = this.me.god; let y = this.me.y, v = this.me.vy + this.me.ky; for (let i = 0; i < n; i++) { v = Math.min(v + g.grav, g.fall); y += v; } return y; }
  /* Off the stage, only swing if there is still time to get back afterwards. */
  safeSwing(a) { const me = this.me; return Math.abs(me.x) < STAGE.x2 - 30 || this.fallTo(a.t) < (me.jumps > 0 ? 120 : 20); }
  recover() {
    const me = this.me, p = me.pad, g = me.god, side = sgn(me.x), dist = Math.abs(me.x) - STAGE.x2, v = me.vy + me.ky, S = this.kit[2];
    this.dive = false; this.offT++;
    const under = me.y - me.h > STAGE.bottom - 30 && dist < me.hw + 4;
    this.go(under ? side : -side);
    if (this.offT < this.lag) return;
    if (me.state === 'special') { if (me.slot === 2) { if (S.kind === 'glide') { if (me.y > -60) p.h.up = 1; } else { p.h.up = 1; if (dist < 74 && me.y > 40 && dist > 0) this.go(0); } } return; }
    if (me.state !== 'air') return;
    if (v < -1.5) return;
    const y = this.fallTo(Math.max(3, Math.min(60, dist / g.air))), low = me.y > 74;
    if (me.jumps > 0) { if (y > 88 || low || dist > 260) this.tap('up', 18); return; }
    if (y < 96 && dist < 200 && !low) return;
    if (dist > 190 && me.y < 30 && this.kit[1].ai.dash && me.ready(1)) { this.cast(1, -side); return; }
    if (me.ready(2)) { if (me.y > 20 || dist > 170) this.cast(2, under ? side : -side); return; }
    if (!me.dodged && me.y > 60) { p.h.up = 1; this.tap('shd'); }
  }
  defend(s) {
    const { me, foe, L } = this, p = me.pad, dx = foe.x - me.x, adx = Math.abs(dx), wall = this.kit[3].guard && me.ready(3);
    if (this.guardT > 0) {
      this.guardT--;
      if (me.shield > 26 && (me.state === 'ground' || me.state === 'shield' || me.state === 'land')) {
        p.h.shd = 1; if (me.state === 'shield') { if (adx < 74 && foe.state === 'land' && chance(L.wit * 0.3)) { this.go(sgn(dx)); this.tap('atk', 2); } else if (this.guardT < 4 && chance(0.05 + L.guard * 0.12)) this.tap(chance(0.5) ? 'left' : 'right', 2); } return true;
      }
      this.guardT = 0;
    }
    if (me.state !== 'ground' && me.state !== 'air') return false;
    /* a grab ignores shields, so get off the ground */
    if (s.st === 'grab' && adx < 110 && me.ground && s.id !== this.judged) { this.judged = s.id; if (chance(L.guard)) { this.tap('up', 6); return true; } }
    /* judge each incoming attack once */
    if ((s.st === 'attack' || s.st === 'special') && s.id !== this.judged && foe.atkId === s.id) {
      const reach = s.st === 'attack' && foe.atk ? (Math.max(foe.atk.x + foe.atk.w, -foe.atk.x)) * foe.god.scale + 46 : 210;
      if (adx < reach && Math.abs(foe.y - me.y) < 150) {
        this.judged = s.id;
        if (chance(L.guard)) {
          if (wall && chance(0.5)) { this.cast(3, sgn(dx)); return true; }
          if (me.ground) { this.guardT = s.st === 'special' ? 34 : foe.charge ? 40 : 17; return true; }
          if (!me.dodged && chance(0.5)) { this.go(-sgn(dx)); this.tap('shd'); return true; }
        }
      }
    }
    /* targeted hazards: step out of the marked spot */
    if (foe.state === 'special' && foe.spec.mark && foe.f > L.react && foe.f < 26 && Math.abs(me.x - foe.sp.x) < 84) {
      if (this.spotId !== foe.atkId) { this.spotId = foe.atkId; this.spotRun = chance(L.guard * 0.75); }
      if (this.spotRun) { this.go(sgn(me.x - foe.sp.x) || 1); return true; }
    }
    for (const e of G.ents) {
      if (e.owner === me || e.dead || !e.vx || this.seenEnt.has(e)) continue;
      const ahead = (me.x - e.x) * sgn(e.vx), tti = ahead / Math.abs(e.vx); if (ahead < 0 || tti > 15 || Math.abs(me.cy - e.y) > 110) continue;
      this.seenEnt.add(e); if (!chance(L.guard + 0.08)) continue;
      if (wall && e.reflects) { this.cast(3, -sgn(e.vx)); return true; }
      if (e.light && this.kit[1].ai.dash && me.god.id === 'ares' && me.ready(1)) { this.cast(1, -sgn(e.vx)); return true; }
      if (me.ground && (chance(0.5) || e instanceof TidalWave)) { this.guardT = 24; return true; }
      if (me.ground || me.jumps > 0) this.tap('up', 14);
      return true;
    }
    return false;
  }
  chain() {
    const me = this.me, a = me.atk; if (!a) return;
    if (this.chainId !== me.atkId) { this.chainId = me.atkId; this.chainOk = chance(this.L.chain); }
    const landed = me.seen.size > 0, dx = this.foe.x - me.x;
    if (me.step >= 0 && me.step < 2 && this.chainOk && me.f >= a.c - 1 && (landed || (Math.abs(dx) < 120 && chance(0.2)))) { this.go(sgn(dx)); this.tap('atk', 2); }
    /* let a charged blow go once the other one is close */
    if (me.charge && this.hold.atk > 2 && Math.abs(dx) < (a.x + a.w) * me.god.scale && Math.abs(this.foe.y - me.y) < 90 && this.foe.state !== 'shield' && this.foe.state !== 'bound' && chance(0.3)) { me.pad.release('atk'); this.hold.atk = 0; }
    if (a.air) this.go(Math.abs(dx) > 26 ? sgn(dx) : 0);
    this.edgeCare();
  }
  choose(s) {
    const { me, foe, L } = this; this.t = rnd(L.think[0], L.think[1]); this.fresh = true;
    if (foe.state === 'dead' || foe.state === 'halo' || foe.inv > 30) { this.plan = 'centre'; return; }
    const out = Math.abs(s.x) > STAGE.x2 + 12 && !s.ground;
    if (out) { if (this.plan !== 'guard') this.dive = chance(L.edge * 0.6); this.plan = 'guard'; return; }
    this.dive = false;
    if (foe.state === 'bound' || foe.state === 'dizzy' || (foe.state === 'hit' && foe.shock > 10)) { this.plan = 'engage'; return; }
    if (chance(L.idle)) { this.plan = 'idle'; return; }
    const far = Math.abs(foe.x - me.x), shoot = this.kit[0].ai.max > 300 && me.ready(0);
    if (shoot && far > 130 && chance(0.5)) this.plan = 'space';
    else if (far < 120 && chance(0.12)) this.plan = 'back';
    else this.plan = 'engage';
  }
  /* Does this power make sense from here? */
  fits(slot, dx, dy) {
    const me = this.me, a = this.kit[slot].ai, adx = Math.abs(dx), d = sgn(dx); if (!me.ready(slot) || a.max === undefined || adx < a.min || adx > a.max || dy > a.dy || dy < -(a.up || a.dy)) return false;
    return !(a.dash && Math.abs(me.x + d * Math.min(a.max, adx + 110)) > STAGE.x2 - 6);
  }
  special(dx, dy) {
    const { me, foe, L } = this, d = sgn(dx), adx = Math.abs(dx), st = foe.state; if (!this.fresh || !chance(L.spc)) return false;
    const full = me.ready(4), down = st === 'dead' || st === 'halo' || foe.inv > 20;
    if (full && !down && this.fits(4, dx, dy) && chance(0.25 + L.wit * 0.5)) return this.cast(0, d);
    if (this.upkeep(adx, down)) return true; if (down) return false;
    const from = Math.floor(rnd(3)), order = [0, 1, 3]; for (let i = 0; i < 3; i++) { const q = order[(from + i) % 3]; if ((q === 0 && full) || this.kit[q].ai.self || !this.fits(q, dx, dy)) continue; if (this.kit[q].guard) continue; const c = this.kit[q].ai.charge; return this.cast(q, d, c ? Math.round(rnd(3, adx > 320 ? c : c * 0.5)) : 3) || q === 0; }
    if (dy < -70 && this.fits(2, dx, dy) && chance(0.35)) return this.cast(2, d);
    return false;
  }
  /* Healing, strengthening, laying traps, switching sides: things to do while there is room. */
  upkeep(adx, down) {
    const { me, foe, L } = this, a = this.kit[3].ai, room = down || adx > 300; if (!me.ground) return false;
    if (me.formCd <= 0 && room && chance(0.1 * L.wit)) { const want = foe.dmg > 70 && me.dmg < 80; if (want !== me.dark) { this.keep('shd', 3); this.tap('spc', 2); return true; } }
    if (a.self && me.ready(3)) {
      if (a.self === 'heal' && me.dmg > 35 && room && chance(0.5)) return this.cast(3, sgn(foe.x - me.x));
      if (a.self === 'buff' && adx > 170 && chance(0.4)) return this.cast(3, sgn(foe.x - me.x));
      if (a.self === 'trap' && adx > a.min && adx < a.max && chance(0.35)) return this.cast(3, sgn(foe.x - me.x));
      if (a.self === 'rewind' && (me.at > 0 ? me.dmg > me.ad + 13 : adx > 140 && chance(0.3))) return this.cast(3, sgn(foe.x - me.x));
    }
    return false;
  }
  act(s) {
    const { me, foe, L } = this, p = me.pad, dx = s.x - me.x, adx = Math.abs(dx), dy = s.y - me.y, d = sgn(dx), k = me.god.scale, M = me.god.moves;
    const jab = me.god.combo[0], reach = (jab.x + jab.w) * k * 0.92 + foe.hw * 0.4;
    if (this.plan === 'idle') { this.edgeCare(); return; }
    if (this.plan === 'centre') { if (this.fresh && chance(L.spc) && this.upkeep(adx, true)) { this.fresh = false; return; } if (Math.abs(me.x) > 70) this.go(-sgn(me.x)); if (me.ground && me.ground.pass && chance(0.03)) this.tap('down', 2); this.fresh = false; return this.edgeCare(); }
    if (this.plan === 'guard') {
      const side = sgn(foe.x), post = side * (STAGE.x2 - 74);
      if (this.dive && me.ground && Math.abs(foe.x) < 640 && foe.y > -190 && foe.y < 120 && Math.abs(me.x - side * STAGE.x2) < 110) { this.go(side); this.tap('up', 9); return; }
      if (!me.ground && this.dive) { const q = foe.x - me.x; this.go(Math.abs(q) > 20 ? sgn(q) : 0); if (Math.abs(q) < 82 && Math.abs(foe.y - me.y) < 95 && this.safeSwing(M.d)) { this.swing(foe.y - me.y > 34 ? 'down' : foe.y - me.y < -50 ? 'up' : 'side', sgn(q)); this.dive = false; } return; }
      this.go(Math.abs(me.x - post) > 16 ? sgn(post - me.x) : 0);
      if (me.ground && Math.abs(me.x - post) < 30) { if (this.special(foe.x - me.x, foe.y - me.y)) { this.fresh = false; return; } if (foe.state === 'climb' || (Math.abs(foe.x - me.x) < reach && Math.abs(foe.y - me.y) < 70 && chance(L.aggr * 0.3))) this.swing(chance(0.5) ? 'down' : 'side', sgn(foe.x - me.x), chance(0.4) ? 18 : 2); }
      this.fresh = false; return this.edgeCare();
    }
    if (this.special(dx, dy)) { this.fresh = false; return; }
    if (this.plan === 'space') { this.go(adx < 210 ? -d : adx > 430 ? d : 0); if (adx < 210 && Math.abs(me.x) > 330) this.plan = 'engage'; if (adx < reach && Math.abs(dy) < 70) this.plan = 'engage'; this.fresh = false; return this.edgeCare(); }
    if (this.plan === 'back') { this.go(-d); if (Math.abs(me.x) > 350) this.plan = 'engage'; this.fresh = false; return this.edgeCare(); }

    /* engage */
    const eager = L.aggr * (this.fresh ? 1 : 0.16), helpless = s.st === 'dizzy' || s.st === 'bound';
    if (me.ground) {
      this.go(adx > reach * 0.72 ? d : me.dir !== d ? d : 0);
      if (Math.abs(dy) < 72 && adx < reach && chance(eager)) this.close(d, adx, helpless, s);
      else if (dy < -60 && dy > -150 && adx < 60 && chance(eager * 0.7)) this.swing('up', d, chance(L.wit * 0.3) ? 14 : 2);
      else if (dy < -80 && adx < 170 && chance(eager * 0.5)) { this.tap('up', Math.round(rnd(10, 20))); }
      else if (dy > 70 && me.ground.pass && chance(eager * 0.6)) { this.tap('down', 2); }
      else if (Math.abs(dy) < 50 && adx > reach && adx < reach + 80 && me.vx * d > me.god.run * 0.8 && chance(L.aggr * 0.09)) this.swing('side', d);
      else if (Math.abs(dy) < 60 && adx > 130 && adx < 260 && chance(L.aggr * 0.02)) this.tap('up', 7);
    } else {
      this.go(adx > 18 ? d : 0);
      if (!this.safeSwing(M.n)) { this.fresh = false; return this.edgeCare(); }
      const near = adx < reach * 0.9 + 14;
      if (dy < -58 && dy > -190 && adx < 62) { if (chance(eager)) this.swing('up', 0); }
      else if (dy > 48 && dy < 180 && adx < 44 && me.vy > -4) { if (chance(eager * 0.8)) this.swing('down', 0); }
      else if (near && Math.abs(dy) < 78) { if (chance(eager)) this.swing(chance(0.3) ? 'none' : 'side', d); }
      else if (dy < -110 && me.jumps > 0 && me.vy > -1.5 && adx < 200 && chance(eager * 0.6)) this.tap('up', 16);
      else if (dy > 150 && me.vy > 1 && chance(L.aggr * 0.1)) p.h.down = 1;
    }
    this.fresh = false; this.edgeCare();
  }
  /* Point blank: combo, single blow, charged blow or grab. */
  close(d, adx, helpless, s) {
    const { me, foe, L } = this, r = rnd(), smash = helpless ? 0.9 : foe.dmg > 70 ? 0.3 * L.wit + 0.06 : 0.06, grab = s.st === 'shield' ? 0.7 : 0.13;
    if (r < smash) return this.swing(pick(['side', 'side', 'up', 'down']), d, Math.round(helpless ? rnd(20, 44) : rnd(9, 20)));
    if (r < smash + grab && adx < 84) { if (me.dir !== d) return this.go(d); this.go(0); this.keep('shd', 3); this.tap('atk', 2); return; }
    if (r < smash + grab + 0.32) return this.swing(pick(['side', 'down', 'up', 'side']), d);
    if (me.dir !== d) return this.go(d); this.go(0); this.tap('atk', 2);
  }
  /* Do not walk or drift off the stage by accident. */
  edgeCare() {
    const me = this.me, p = me.pad, s = sgn(me.x), out = p.x === s;
    if (!out || this.dive) return;
    if (me.ground === STAGE.floor && Math.abs(me.x) + Math.abs(me.vx) * 6 > STAGE.x2 - 12) this.go(0);
    else if (!me.ground && Math.abs(me.x) > STAGE.x2 - 44) this.go(-s);
  }
}
