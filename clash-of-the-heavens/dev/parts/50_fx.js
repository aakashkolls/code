/* ============================================================================
   7. EFFECTS: particles, impact bursts, slash arcs and knock-out beams
   ========================================================================== */
const newCanvas = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
const glowCache = new Map();
/* Soft round glow, rendered once per colour and then only scaled. */
function glowSprite(col) {
  let s = glowCache.get(col);
  if (!s) {
    s = newCanvas(64, 64); const c = s.getContext('2d'), g = c.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, rgba(col, 1)); g.addColorStop(0.35, rgba(col, 0.5)); g.addColorStop(1, rgba(col, 0));
    c.fillStyle = g; c.fillRect(0, 0, 64, 64); glowCache.set(col, s);
  }
  return s;
}
function glow(c, col, x, y, r, a = 1) { if (a <= 0 || r <= 0) return; const was = c.globalAlpha; c.globalAlpha = was * Math.min(1, a); c.drawImage(glowSprite(col), x - r, y - r, r * 2, r * 2); c.globalAlpha = was; }

const FX = {
  parts: [], swipes: [], beams: [], words: [],
  clear() { this.parts.length = this.swipes.length = this.beams.length = this.words.length = 0; },
  add(o) {
    if (this.parts.length > 620) this.parts.splice(0, 40);
    o.vx = o.vx || 0; o.vy = o.vy || 0; o.g = o.g || 0; o.drag = o.drag === undefined ? 0.95 : o.drag;
    o.max = o.life; o.size = o.size || 4; o.rot = o.rot || 0; o.vr = o.vr || 0; o.a = o.a === undefined ? 1 : o.a;
    this.parts.push(o); return o;
  },
  tick() {
    const p = this.parts; let n = 0;
    for (let i = 0; i < p.length; i++) {
      const o = p[i];
      if (--o.life <= 0) continue;
      o.vx *= o.drag; o.vy = o.vy * o.drag + o.g; o.x += o.vx; o.y += o.vy; o.rot += o.vr; if (o.grow) o.size += o.grow;
      p[n++] = o;
    }
    p.length = n;
    this.swipes = this.swipes.filter(s => ++s.f < s.len);
    this.beams = this.beams.filter(b => ++b.f < b.len);
    this.words = this.words.filter(w => { w.y -= 0.7; return ++w.f < 46; });
  },
  /* ---- emitters ---- */
  sparks(x, y, n, col, speed, o = {}) {
    for (let i = 0; i < n; i++) { const a = o.ang === undefined ? rnd(TAU) : o.ang + rnd(-1, 1) * (o.spread || 0.6), v = speed * rnd(0.35, 1); this.add({ kind: 'spark', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: o.g === undefined ? 0.12 : o.g, life: rnd(10, 24) * (o.long || 1), size: rnd(1.6, 3.4) * (o.size || 1), col: Array.isArray(col) ? pick(col) : col, drag: 0.92 }); }
  },
  puffs(x, y, n, o = {}) {
    for (let i = 0; i < n; i++) this.add({ kind: 'puff', x: x + rnd(-1, 1) * (o.w || 10), y: y + rnd(-4, 0), vx: (o.dir ? o.dir * rnd(0.6, 3) : rnd(-2.4, 2.4)) * (o.v || 1), vy: rnd(-1.4, -0.1), life: rnd(14, 26), size: rnd(4, 9) * (o.size || 1), col: o.col || pick(['#fff3df', '#f0dcc8', '#e2cdbd']), a: 0.85, drag: 0.9 });
  },
  chips(x, y, n, cols, v = 7) { for (let i = 0; i < n; i++) this.add({ kind: 'chip', x, y, vx: rnd(-v, v), vy: rnd(-v * 1.2, -1), g: 0.42, life: rnd(26, 48), size: rnd(2.5, 6), rot: rnd(TAU), vr: rnd(-0.4, 0.4), col: pick(cols), drag: 0.98 }); },
  ember(x, y, col, o = {}) { this.add({ kind: 'glow', x: x + rnd(-1, 1) * (o.w || 6), y: y + rnd(-1, 1) * (o.h || 6), vx: rnd(-0.7, 0.7) + (o.vx || 0), vy: rnd(-2.4, -0.7) + (o.vy || 0), g: -0.03, life: rnd(14, 32) * (o.long || 1), size: rnd(4, 10) * (o.size || 1), grow: -0.12, col: Array.isArray(col) ? pick(col) : col, drag: 0.96 }); },
  ring(x, y, col, r0, dr, life, w = 5) { this.add({ kind: 'ring', x, y, life, size: r0, grow: dr, col, w, drag: 1 }); },
  burst(x, y, r, cols, spikes = 9) { const pts = []; for (let i = 0; i < spikes * 2; i++) { const a = (i / (spikes * 2)) * TAU, q = i % 2 ? rnd(0.3, 0.42) : rnd(0.72, 1.12); pts.push(Math.cos(a) * q, Math.sin(a) * q); } this.add({ kind: 'burst', x, y, life: 9, size: r, cols, pts, rot: rnd(TAU), drag: 1 }); },
  arcs(x, y, n, r, cols, life = 9) { for (let i = 0; i < n; i++) { const a = rnd(TAU); this.add({ kind: 'volt', x, y, x2: Math.cos(a) * r * rnd(0.6, 1.2), y2: Math.sin(a) * r * rnd(0.6, 1.2), life: rnd(life * 0.5, life), size: rnd(1.4, 2.6), cols, drag: 1 }); } },
  word(x, y, text, col) { this.words.push({ x, y, text, col, f: 0 }); },
  /* ---- composite hit effects ---- */
  hit(x, y, ang, god, power, heavy) {
    const [core, midc, edge] = god.fx, el = ELEMENT[god.id];
    this.burst(x, y, (heavy ? 34 : 17) + power * 0.16, [core, midc], heavy ? 11 : 8);
    this.sparks(x, y, heavy ? 16 : 7, [core, midc, edge], heavy ? 15 : 8, { ang, spread: heavy ? 0.9 : 1.3 });
    this.add({ kind: 'glow', x, y, life: heavy ? 13 : 8, size: heavy ? 90 : 42, col: midc, grow: heavy ? 3 : 1.5 });
    if (heavy) { this.ring(x, y, core, 14, 9, 15, 8); this.sparks(x, y, 8, core, 22, { ang, spread: 0.35, long: 1.2 }); }
    const n = heavy ? 10 : 3;
    if (el === 'volt') this.arcs(x, y, heavy ? 6 : 2, heavy ? 74 : 38, [core, edge]);
    else if (el === 'water') for (let i = 0; i < n * 1.6; i++) this.add({ kind: 'drop', x, y, vx: Math.cos(ang) * rnd(2, 9) + rnd(-3, 3), vy: Math.sin(ang) * rnd(2, 9) + rnd(-5, 1), g: 0.4, life: rnd(18, 34), size: rnd(2.4, 5.6), col: pick([core, midc, edge]), drag: 0.98 });
    else if (el === 'fire') for (let i = 0; i < n * 1.6; i++) this.ember(x, y, [midc, edge, '#ffd35a'], { w: 14, h: 14, vx: Math.cos(ang) * 3, size: 1.7 });
    else if (el === 'venom') for (let i = 0; i < n * 1.4; i++) this.add({ kind: 'drop', x, y, vx: Math.cos(ang) * rnd(1, 7) + rnd(-3, 3), vy: rnd(-6, 1), g: 0.36, life: rnd(18, 34), size: rnd(2.4, 5.4), col: pick([core, midc, edge]), drag: 0.98 });
    else if (el === 'steel') this.sparks(x, y, n, ['#ffffff', '#ffd9a0'], 17, { ang, spread: 0.7 });
    else if (el === 'gold') for (let i = 0; i < n; i++) this.add({ kind: 'leaf', x, y, vx: rnd(-6, 6), vy: rnd(-7, 1), g: 0.2, life: rnd(24, 42), size: rnd(4, 8), rot: rnd(TAU), vr: rnd(-0.3, 0.3), col: pick([midc, edge, '#ff8fb8']), drag: 0.95 });
    else for (let i = 0; i < n; i++) this.ember(x, y, [core, midc, edge], { w: 16, h: 16, size: 1.4 });
  },
  land(x, y, hard) { this.puffs(x - 8, y, hard ? 6 : 3, { dir: -1, size: hard ? 1.2 : 0.8 }); this.puffs(x + 8, y, hard ? 6 : 3, { dir: 1, size: hard ? 1.2 : 0.8 }); }
};
const ELEMENT = { zeus: 'volt', poseidon: 'water', hades: 'fire', ares: 'steel', athena: 'light', shiva: 'fire', vishnu: 'gold', kali: 'light', hanuman: 'gold', indra: 'volt', apollo: 'fire', medusa: 'venom', kronos: 'gold', ganesha: 'gold', ravana: 'light', mahishasura: 'fire', freya: 'gold', heimdall: 'light', hel: 'venom', fenrir: 'light', hephaestus: 'fire', horus: 'gold', set: 'fire', fujin: 'light', durga: 'gold', narasimha: 'fire', tyr: 'steel', surtr: 'fire', skadi: 'light', hecate: 'venom', typhon: 'venom', krishna: 'gold', agni: 'fire', izanami: 'venom', sekhmet: 'fire', thoth: 'gold', baldur: 'light', brynhildr: 'steel', dionysus: 'venom', persephone: 'venom', nyx: 'light', yama: 'fire', tsukuyomi: 'light', inari: 'gold', bastet: 'gold', sobek: 'water',
  saaketh: 'light', roshni: 'gold', thor: 'volt', odin: 'light', loki: 'venom', artemis: 'light', hermes: 'gold', amaterasu: 'fire', susanoo: 'water', raijin: 'volt', anubis: 'gold', ra: 'fire' };

function drawParts(c, back) {
  const was = X; X = c;
  for (const o of FX.parts) {
    if (!!o.back !== back) continue;
    const k = o.life / o.max;
    if (o.kind === 'puff') { X.globalAlpha = o.a * Math.min(1, k * 2.2); dot(o.col, o.x, o.y, o.size * (0.35 + 0.65 * k)); }
    else if (o.kind === 'chip') { X.globalAlpha = Math.min(1, k * 3); X.save(); X.translate(o.x, o.y); X.rotate(o.rot); X.lineWidth = 1.6; X.strokeStyle = INK; pathPoly([-o.size, -o.size * 0.5, o.size * 0.7, -o.size, o.size, o.size * 0.6, -o.size * 0.4, o.size]); X.stroke(); X.fillStyle = o.col; X.fill(); X.restore(); }
    else if (o.kind === 'leaf') { X.globalAlpha = Math.min(1, k * 2.4); X.save(); X.translate(o.x, o.y); X.rotate(o.rot); X.beginPath(); X.ellipse(0, 0, o.size, o.size * 0.42 * Math.abs(Math.cos(o.rot * 1.7)) + 0.6, 0, 0, TAU); X.fillStyle = o.col; X.fill(); X.restore(); }
    else if (o.kind === 'drop') { X.globalAlpha = Math.min(1, k * 2.4); dot(INK, o.x, o.y, o.size + 1.2); dot(o.col, o.x, o.y, o.size); dot('#ffffff', o.x - o.size * 0.3, o.y - o.size * 0.35, o.size * 0.32); }
    else if (o.kind === 'burst') {
      const s = o.size * (0.55 + 0.6 * easeOut(1 - k)); X.globalAlpha = Math.min(1, k * 2.6); X.save(); X.translate(o.x, o.y); X.rotate(o.rot); X.scale(s, s);
      pathPoly(o.pts); X.lineWidth = 5 / s; X.lineJoin = 'round'; X.strokeStyle = INK; X.stroke(); X.fillStyle = o.cols[1]; X.fill(); X.scale(0.62, 0.62); pathPoly(o.pts); X.fillStyle = o.cols[0]; X.fill(); X.restore();
    }
  }
  X.globalCompositeOperation = 'lighter';
  for (const o of FX.parts) {
    if (!!o.back !== back) continue;
    const k = o.life / o.max;
    if (o.kind === 'glow') { X.globalAlpha = Math.min(1, k * 1.6) * o.a; if (o.size > 0) X.drawImage(glowSprite(o.col), o.x - o.size, o.y - o.size, o.size * 2, o.size * 2); }
    else if (o.kind === 'spark') { X.globalAlpha = Math.min(1, k * 2); X.lineCap = 'round'; line(o.col, o.size * (0.4 + k * 0.6), o.x, o.y, o.x - o.vx * 2.1, o.y - o.vy * 2.1); }
    else if (o.kind === 'ring') { X.globalAlpha = k * 0.9; arcLine(o.col, o.w * k + 0.5, o.x, o.y, Math.max(1, o.size), 0, TAU); }
    else if (o.kind === 'volt') { X.globalAlpha = Math.min(1, k * 1.8); boltLine(zigzag(o.x, o.y, o.x + o.x2, o.y + o.y2, 9, 5), o.size, o.cols[0], o.cols[1]); }
  }
  X.globalCompositeOperation = 'source-over'; X.globalAlpha = 1; X = was;
}

/* Swipes follow the attacker. Arc angles use the pose convention (0 down, 90 forward, 180 up). */
function drawSwipes(c) {
  const was = X; X = c;
  for (const s of FX.swipes) {
    const p = s.f / s.len, o = s.owner, [core, midc, edge] = s.cols;
    X.save(); X.translate(o.rx, o.ry + s.cy); X.scale(s.way || o.dir, 1); X.globalCompositeOperation = 'source-over';
    const fade = p < 0.5 ? 1 : 1 - (p - 0.5) * 2;
    if (s.stab !== undefined) {
      const len = s.r * (0.55 + 0.5 * easeOut(Math.min(1, p * 3))), w = s.th * (1 - p * 0.75);
      X.rotate((90 - s.stab) * D2R);
      const tail = len * easeIn(p) * 0.8;
      X.globalAlpha = 0.5 * fade; flat(edge, tail, -w * 0.5, len * 0.72, -w, len * 1.12, 0, len * 0.72, w, tail, w * 0.5);
      X.globalAlpha = 0.9 * fade; flat(midc, tail + 8, -w * 0.28, len * 0.72, -w * 0.58, len * 1.05, 0, len * 0.72, w * 0.58, tail + 8, w * 0.28);
      X.globalAlpha = fade; flat(core, tail + 18, -w * 0.08, len * 0.72, -w * 0.24, len, 0, len * 0.72, w * 0.24, tail + 18, w * 0.08);
    } else {
      const ring = s.ring, a0 = ring ? 0 : s.a0, a1 = ring ? 360 : s.a1;
      const head = lerp(a0, a1, easeOut(Math.min(1, p * 1.9 + 0.12))), tail = lerp(a0, a1, clamp(easeIn(p) * 1.15 + (ring ? -0.1 : 0), 0, 1));
      if (ring) X.scale(1, 0.34);
      const wedge = (r, th, col, al) => {
        const n = 16, pts = [];
        for (let i = 0; i <= n; i++) { const q = lerp(tail, head, i / n) * D2R; pts.push(Math.sin(q) * r, Math.cos(q) * r); }
        for (let i = n; i >= 0; i--) { const q = lerp(tail, head, i / n) * D2R, z = r - th * Math.pow(i / n, 0.8) * (1 - Math.pow(i / n, 9)); pts.push(Math.sin(q) * z, Math.cos(q) * z); }
        X.globalAlpha = al * fade; flat(col, ...pts);
      };
      const reps = s.triple ? [0.72, 0.87, 1] : [1];
      for (const k of reps) { const th = s.th * (s.triple ? 0.42 : 1); wedge(s.r * k * 1.06, th * 1.35, edge, 0.5); wedge(s.r * k, th, midc, 0.92); wedge(s.r * k * 0.985, th * 0.45, core, 1); }
    }
    X.restore();
  }
  X = was;
}

/* Screen-space blast when a fighter crosses a boundary. (x, y) sits on the screen edge, ang points inward. */
function drawBeams(c, w, h) {
  for (const b of FX.beams) {
    const p = b.f / b.len, k = p < 0.12 ? p / 0.12 : 1 - (p - 0.12) / 0.88, L = Math.hypot(w, h) * 0.92 * easeOut(Math.min(1, p * 4));
    c.save(); c.translate(b.x * w, b.y * h); c.rotate(b.ang);
    const cone = (sp, len, col, a) => { c.globalAlpha = a; c.fillStyle = col; c.beginPath(); c.moveTo(-60, -sp * 0.5); c.quadraticCurveTo(len * 0.3, -sp * 0.95, len, 0); c.quadraticCurveTo(len * 0.3, sp * 0.95, -60, sp * 0.5); c.closePath(); c.fill(); };
    const wob = 1 + Math.sin(b.f * 1.3) * 0.06, kk = Math.pow(k, 0.7) * wob;
    cone(300 * kk, L, b.dark, 0.5 * k); cone(210 * kk, L * 0.94, b.col, 0.85 * Math.min(1, k * 1.5)); cone(118 * kk, L * 0.86, '#ffe9a8', Math.min(1, k * 1.8)); cone(52 * kk, L * 0.78, '#ffffff', Math.min(1, k * 2.2));
    c.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 12; i++) {
      const s = b.seeds[i], q = clamp(p * (1.2 + s) * 1.5 - s * 0.25, 0, 1); if (q <= 0 || q >= 1) continue;
      const a = (s - 0.5) * 1.9, d = L * q; c.globalAlpha = (1 - q) * 0.9; c.strokeStyle = i % 2 ? b.col : '#ffffff'; c.lineWidth = 7 * (1 - q) + 1; c.beginPath(); c.moveTo(Math.cos(a) * d * 0.6, Math.sin(a) * d * 0.6); c.lineTo(Math.cos(a) * d, Math.sin(a) * d); c.stroke();
    }
    c.globalAlpha = k; c.drawImage(glowSprite(b.col), -330 * kk, -330 * kk, 660 * kk, 660 * kk); c.drawImage(glowSprite('#ffffff'), -170 * kk, -170 * kk, 340 * kk, 340 * kk);
    c.globalAlpha = k * 0.8; c.strokeStyle = '#ffffff'; for (const q of [1, 1.6]) { c.lineWidth = 16 * k * k + 1; c.beginPath(); c.arc(0, 0, 40 + p * 620 * q, 0, TAU); c.stroke(); }
    c.restore();
  }
}
