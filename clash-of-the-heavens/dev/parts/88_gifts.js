
/* ============================================================================
   14b. GIFTS FROM ABOVE. They drop in now and then; whoever touches one first keeps it.
   ========================================================================== */
const POT = (a, b) => { blob(a, -9, -15, -5, -9, -15, 0, -11, 14, 0, 18, 11, 14, 15, 0, 5, -9, 9, -15); line(INK, 5, -12, 4, 12, 4); line(b, 2.6, -12, 4, 12, 4); poly(b, -11, -20, 11, -20, 9, -14, -9, -14); };
const GIFTS = {
  ambrosia: { name: 'Ambrosia', glow: '#ffc8e8', draw() { poly(GOLD, -7, 18, 7, 18, 3, 12, 3, 4, -3, 4, -3, 12); blob(GOLD, -15, -12, 15, -12, 12, 3, 0, 8, -12, 3); oval(INK, 0, -12, 16, 6, 0, false); oval('#ff7ab8', 0, -12, 13, 3.8, 0, false); for (const [x, y, r] of [[-5, -19, 3], [4, -23, 3.6], [1, -15, 2.4]]) ball('#ffb0d8', x, y, r); }, take(m) { mend(m, 24); } },
  sandals: { name: 'Winged sandals', glow: '#bfe8ff', draw() { for (let i = 0; i < 3; i++) leaf('#ffffff', -9, 2 - i * 3, 205 + i * 24, 23 - i * 3, 7); blob('#c98a3a', -14, 5, 4, 4, 17, 8, 19, 14, -14, 14); line(INK, 6, -10, 5, -8, -9, 3, -10, 6, 5); line('#e8b05a', 3.4, -10, 5, -8, -9, 3, -10, 6, 5); line('#e8b05a', 3, -8, -2, 5, -3); }, take(m) { m.swift = 480; Sound.play('jump2', m.pan); } },
  helm: { name: 'Helm of Ares', glow: '#ff8a6a', draw() { blob('#e0302a', -17, -4, -15, -20, 2, -27, 17, -18, 15, -10, 2, -18, -9, -12, -11, 6); blob('#c9862e', -11, 14, -13, -4, -2, -16, 11, -9, 13, 3, 7, 4, 8, 16, 1, 17, 1, 2, -4, 3, -4, 16); line(INK, 3, 3, -2, 13, -1); }, take(m) { m.rage = 420; Sound.play('roar', m.pan); } },
  aegis: { name: 'Aegis', glow: '#ffe08a', draw() { ball(GOLD, 0, 0, 20); dot(INK, 0, 0, 14.6); dot('#3a6ad0', 0, 0, 12.6); star('#fff6d0', 0, 0, 8, 4, 11, 0.3); dot(GOLD, 0, 0, 3.4); }, take(m) { m.iron = 380; Sound.play('aegis', m.pan); } },
  nectar: { name: 'Divine spark', glow: '#fff06a', draw() { ball('#8fd8ff', 0, 5, 14.5); poly('#8fd8ff', -5, -8, -5, -17, 5, -17, 5, -8); poly('#a8743a', -6, -17, -6, -23, 6, -23, 6, -17); poly('#ffe04a', 3, -6, -7, 7, -1, 7, -4, 17, 8, 3, 1, 3); }, take(m) { m.ult = Math.min(100, m.ult + 45); Sound.play('ready', m.pan); } },
  pandora: { name: 'Pandora\u2019s jar', glow: '#c98aff', draw(t) { POT('#5a3a7a', '#d8b05a'); for (let i = 0; i < 3; i++) { const q = (t * 0.02 + i / 3) % 1; dot(rgba('#c98aff', 0.8 * (1 - q)), Math.sin(t * 0.07 + i * 2) * 6, -22 - q * 16, 5 - q * 3); } dot('#ffe08a', -5, -1, 2); dot('#ffe08a', 5, -1, 2); }, take(m) { new Volley({ owner: m, x: m.x, y: m.cy, count: 6, every: 5, make(e, i) { new Shot({ owner: m, look: 'witchfire', x: m.x, y: m.cy - 10, vx: cosOf(i * 1.05 + 0.5) * 9, vy: -5 - sinOf(i * 1.05 + 0.5) * 4, turn: 0.085, r: 14, life: 110, H: { d: 3.2, b: 26, g: 30, ang: 60, stun: 14 } }); } }); Sound.play('zap', m.pan); } },
  bolt: { name: 'Bolt of Zeus', glow: '#9fe6ff', draw() { poly('#ffe04a', 6, -24, -14, 3, -2, 3, -8, 22, 15, -7, 3, -7, 12, -24); flat('#fff9c8', 5, -20, -8, 0, 1, 0, -3, 12, 8, -4, 0, -4, 7, -20); }, take(m) { const t = m.foe, s = floorBelow(clamp(t.x, STAGE.x1 + 6, STAGE.x2 - 6), t.y - 30) || STAGE.floor; new Omen({ owner: m, x: clamp(t.x, STAGE.x1, STAGE.x2), y: s.y, delay: 44, r: 74, chase: 3, cols: BOLTS, done(o) { new VajraStrike({ owner: m, x: o.x, y: o.y, tall: 760, pal: BOLTS, H: { d: 12, b: 50, g: 74, ang: 78, heavy: true, shock: 20 } }); G.shake = Math.max(G.shake, 10); } }); Sound.play('charge', m.pan); } }
};
class Gift extends Ent {
  constructor(o) { super(Object.assign({ owner: null, life: 900, front: true }, o)); const s = floorBelow(this.x, this.y); this.to = s ? s.y - 26 : -26; }
  step() { if (this.y < this.to) this.y = Math.min(this.to, this.y + 3.6); }
  tryHit(t) {
    if (this.dead || this.f < 20 || t.state === 'dead' || t.state === 'halo' || t.state === 'hit' || t.state === 'bound') return;
    if (!overlaps({ x: this.x - 24, y: this.y - 26, w: 48, h: 52 }, { x: t.x - t.hw - 4, y: t.y - t.h, w: t.hw * 2 + 8, h: t.h + 4 })) return;
    const K = GIFTS[this.kind]; this.dead = true; K.take(t); FX.word(t.x, t.y - t.h - 16, K.name, K.glow); FX.ring(this.x, this.y, K.glow, 14, 7, 18, 8); FX.sparks(this.x, this.y, 16, ['#ffffff', K.glow], 8);
  }
  draw(c, x, y) {
    const K = GIFTS[this.kind], left = this.life - this.f; if (left < 150 && this.f % 12 < 5) return; X = c; const down = this.y < this.to, bob = down ? 0 : Math.sin(this.f * 0.08) * 4;
    glow(c, K.glow, x, y + bob, 58, 0.75); X.save(); X.translate(x, y + bob); X.lineJoin = X.lineCap = 'round';
    if (down) { X.globalAlpha = 0.34; poly(K.glow, -7, -30, 7, -30, 3, -210, -3, -210); X.globalAlpha = 1; } X.rotate(Math.sin(this.f * 0.05) * 0.12); X.scale(1.15, 1.15); K.draw(this.f); X.restore();
  }
}
/* A new gift comes down somewhere over the stage, never more than two at a time. */
function dropGift() {
  G.drop = 520 + Math.floor(luck(0, 340)); if (G.ents.filter(e => e instanceof Gift).length > 1) return;
  const all = Object.keys(GIFTS); new Gift({ kind: all[Math.floor(luck(0, all.length, 1))], x: luck(STAGE.x1 + 70, STAGE.x2 - 70, 2), y: -620 }); Sound.play('ready', 0);
}
