/* ============================================================================
   8. THE ARENAS
   The floor and the blast lines are the same everywhere. An arena brings its
   own platforms, its own light, its own pictures and its own weather.
   ========================================================================== */
const STAGE = { x1: -430, x2: 430, bottom: 64, floor: { x1: -430, x2: 430, y: 0, pass: false }, plats: [], blast: { l: -980, r: 980, t: -790, b: 430 } };
const SURFACES = [STAGE.floor];

/* ---- brushes for places. Like the rig, they draw on X. ---- */
const frac = v => v - Math.floor(v);
const dice = s => () => (s = (s * 48271) % 2147483647) / 2147483647;
/* Evenly scattered points for snow, sparks and bubbles. Their paths follow from the time alone. */
const SPECKS = Array.from({ length: 96 }, (_, i) => [frac(i * 0.61803399 + 0.13), frac(i * 0.75487767 + 0.41), frac(i * 0.5698403 + 0.77)]);
const fade = (y0, y1, ...s) => { const g = X.createLinearGradient(0, y0, 0, y1); for (const [p, col] of s) g.addColorStop(p, col); return g; };
const fadeX = (x0, x1, ...s) => { const g = X.createLinearGradient(x0, 0, x1, 0); for (const [p, col] of s) g.addColorStop(p, col); return g; };
/* Carved work: the same drawing in shade, in light and then in its own colours. */
const carve = fn => { X.save(); X.translate(0.5, 1.5); fn('rgba(40,14,50,.55)'); X.translate(-1, -2.5); fn('rgba(255,255,255,.6)'); X.restore(); fn(''); };
/* A rock face: a closed outline broken into lit and shaded facets. cols run from shade to light. */
function crag(p, cols, seed, n = 60, edge = 3) {
  const [lo, mid, hi] = cols, r = dice(seed), [x0, y0, x1, y1] = boxOf(p), w = x1 - x0, h = y1 - y0, k = Math.sqrt((w * h) / n) * 0.92;
  X.save(); pathPoly(p); if (edge) { X.lineWidth = edge; X.strokeStyle = INK; X.stroke(); }
  const g = X.createLinearGradient(x0 + w * 0.3, y0, x0 + w * 0.6, y1); g.addColorStop(0, hi); g.addColorStop(0.34, mid); g.addColorStop(1, lo); X.fillStyle = g; X.fill(); X.clip();
  for (let i = 0; i < n; i++) {
    const x = x0 + r() * w, y = y0 + r() * h, s = k * (0.55 + r()), a = [x - s * 0.55, y - s * r() * 0.3], b = [x + s * r() * 0.3, y - s * 0.6], q = [x + s * 0.6, y + s * 0.12], e = [x + s * (r() - 0.5) * 0.5, y + s * 0.75], m = [x + s * 0.08, y + s * 0.04];
    X.globalAlpha = 0.14 + r() * 0.24; flat(hi, ...a, ...b, ...m); X.globalAlpha *= 0.45; flat(hi, ...a, ...m, ...e); X.globalAlpha = 0.14 + r() * 0.22; flat(lo, ...b, ...q, ...m); X.globalAlpha *= 1.4; flat(lo, ...m, ...q, ...e);
  }
  X.globalAlpha = 0.5; for (let i = 0; i < n / 7; i++) { let x = x0 + r() * w, y = y0 + r() * h * 0.7; const q = [x, y]; for (let j = 0; j < 4; j++) q.push((x += (r() - 0.45) * k * 0.8), (y += r() * k * 0.6)); line(dk(lo, 0.55), 1.3, ...q); }
  X.globalAlpha = 1; const v = X.createLinearGradient(x0 + w * 0.42, y0, x1, y1); v.addColorStop(0, 'rgba(20,8,40,0)'); v.addColorStop(1, 'rgba(20,8,40,.5)'); X.fillStyle = v; X.fillRect(x0, y0, w, h); X.restore();
}
/* A row of mountains, lit from the left and sinking into the haze at its foot. */
function ridge(x0, x1, y, h, step, [lit, shade, mist, snow], seed) {
  const r = dice(seed);
  for (let x = x0; x < x1; x += step * (0.6 + r() * 0.7)) {
    const H = h * (0.5 + r() * 0.5), L = H * (0.8 + r() * 0.4), R = H * (0.8 + r() * 0.4), t = y - H, cut = [x + H * 0.05, t + H * 0.24, x - H * 0.07, t + H * 0.46, x + H * 0.08, t + H * 0.72, x, y];
    flat(shade, x, t, x + R * 0.2, t + H * 0.26, x + R * 0.36, t + H * 0.36, x + R * 0.6, t + H * 0.66, x + R, y, x, y); flat(lit, x, t, ...cut, x - L, y, x - L * 0.62, t + H * 0.6, x - L * 0.4, t + H * 0.42, x - L * 0.2, t + H * 0.24);
    if (snow) { flat(mix(snow, shade, 0.45), x, t, x + R * 0.2, t + H * 0.26, x + R * 0.26, t + H * 0.34, x + R * 0.14, t + H * 0.36, x + R * 0.1, t + H * 0.5, x + H * 0.03, t + H * 0.36); flat(snow, x, t, ...cut.slice(0, 4), x - L * 0.12, t + H * 0.36, x - L * 0.2, t + H * 0.5, x - L * 0.26, t + H * 0.36, x - L * 0.32, t + H * 0.4, x - L * 0.2, t + H * 0.24); }
  }
  X.globalCompositeOperation = 'source-atop'; X.fillStyle = fade(y - h * 0.9, y, [0, rgba(mist, 0)], [0.5, rgba(mist, 0.3)], [1, rgba(mist, 0.95)]); X.fillRect(x0 - h * 1.3, y - h, x1 - x0 + h * 2.6, h + 1); X.globalCompositeOperation = 'source-over';
}
/* A fluted column standing on y; a broken one ends in a jagged edge. */
function column(x, y, w, h, [lo, mid, hi], broken) {
  const t = y - h; X.fillStyle = fadeX(x - w, x + w, [0, mid], [0.28, hi], [0.62, mid], [1, lo]);
  X.beginPath(); X.moveTo(x - w, y); X.lineTo(x - w * 0.86, t); if (broken) { X.lineTo(x - w * 0.4, t - w * 0.5); X.lineTo(x - w * 0.1, t + w * 0.3); X.lineTo(x + w * 0.4, t - w * 0.2); X.lineTo(x + w * 0.86, t + w); } else X.lineTo(x + w * 0.86, t); X.lineTo(x + w, y); X.fill();
  for (const q of [-0.55, -0.15, 0.25, 0.6]) line(rgba(lo, 0.55), w * 0.12, x + w * q * 0.86, t + (broken ? w * 0.8 : 0), x + w * q, y);
  X.fillStyle = fadeX(x - w * 1.4, x + w * 1.4, [0, mid], [0.3, hi], [1, lo]); X.fillRect(x - w * 1.35, y - w * 0.5, w * 2.7, w * 0.5); if (!broken) { X.fillRect(x - w * 1.4, t - w * 0.7, w * 2.8, w * 0.7); X.fillStyle = rgba(lo, 0.5); X.fillRect(x - w * 1.1, t, w * 2.2, w * 0.24); }
}
/* An onion dome with a gilded tip. */
function dome(x, y, r, [lo, mid, hi], tip = GOLD) {
  X.fillStyle = fadeX(x - r, x + r, [0, mid], [0.3, hi], [0.6, mid], [1, lo]); X.beginPath(); X.moveTo(x - r * 0.84, y); X.bezierCurveTo(x - r * 1.36, y - r * 0.8, x - r * 0.5, y - r * 1.3, x, y - r * 1.95); X.bezierCurveTo(x + r * 0.5, y - r * 1.3, x + r * 1.36, y - r * 0.8, x + r * 0.84, y); X.fill();
  for (const q of [-0.5, 0, 0.5]) { X.beginPath(); X.moveTo(x + r * q * 0.8, y); X.quadraticCurveTo(x + r * q * 1.5, y - r * 0.9, x, y - r * 1.9); X.lineWidth = r * 0.04; X.strokeStyle = rgba(lo, 0.5); X.stroke(); }
  X.fillStyle = tip; X.fillRect(x - r * 0.9, y - r * 0.06, r * 1.8, r * 0.14); dot(tip, x, y - r * 2, r * 0.13); dot(tip, x, y - r * 2.24, r * 0.09); flat(tip, x - r * 0.05, y - r * 2.26, x, y - r * 2.7, x + r * 0.05, y - r * 2.26);
}
/* A god carved out of one block: the figure gives up its colours for those of the stone, and fades with distance. */
function statue(id, x, y, h, dir, pose, stone, mist, veil) {
  const k = 1.5, W = h * 2.2 * k, H = h * 1.9 * k, cv = newCanvas(W, H), c = cv.getContext('2d'), was = X; figure(c, id, W / 2, H * 0.93, h * k, dir, pose, { whole: true, t: 0, sway: 0.1, lift: 0 });
  const m = newCanvas(W, H); m.getContext('2d').drawImage(cv, 0, 0); c.globalCompositeOperation = 'color'; c.fillStyle = stone; c.fillRect(0, 0, W, H); c.globalCompositeOperation = 'soft-light'; c.fillStyle = stone; c.fillRect(0, 0, W, H); c.globalCompositeOperation = 'source-over'; c.fillStyle = rgba(stone, 0.26); c.fillRect(0, 0, W, H);
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, rgba(mist, veil * 0.7)); g.addColorStop(1, rgba(mist, Math.min(1, veil * 1.5))); c.fillStyle = g; c.fillRect(0, 0, W, H); c.globalCompositeOperation = 'destination-in'; c.drawImage(m, 0, 0); X = was; X.drawImage(cv, x - W / 2 / k, y - (H * 0.93) / k, W / k, H / k);
}
/* Coral: a trunk that keeps splitting, drawn in shade, in colour and with a line of light. */
function coral(x, y, s, col, seed, deg = 180, spread = 26) {
  const rolls = Array.from({ length: 48 }, dice(seed));
  for (const [tint, k, shift] of [[dk(col, 0.66), 1, 0], [col, 0, 0], [lt(col, 0.5), -1, -0.2]]) {
    let i = 0; const next = () => rolls[i++ % 48];
    const grow = (p, a, l, w, n) => { const q = seg(p, a, l); X.beginPath(); X.moveTo(p[0] + w * shift, p[1]); X.lineTo(q[0] + w * shift, q[1]); X.lineWidth = k > 0 ? w + 2.6 : k < 0 ? w * 0.34 : w; X.strokeStyle = tint; X.stroke(); if (n) for (const d of [-1, 1]) grow(q, a + d * spread * (0.6 + next() * 0.7), l * (0.66 + next() * 0.2), w * 0.74, n - 1); };
    grow([x, y], deg, s, s * 0.36, 3);
  }
}
/* A living flame at x, y. */
function fire(c, x, y, s, col, t) {
  glow(c, col, x, y - 10 * s, (44 + Math.sin(t * 0.3 + x) * 4) * s, 0.6);
  for (const [k, w, h, q] of [[0, 8, 32, col], [1, 5.4, 22, lt(col, 0.55)], [2, 2.8, 12, '#fffbe6']]) { const a = Math.sin(t * 0.21 + x + k) * 3, b = Math.sin(t * 0.34 + x * 2 + k * 2) * 2.4; c.beginPath(); c.moveTo(x - w * s, y); c.quadraticCurveTo(x - w * 1.15 * s, y - h * 0.5 * s, x + a * s, y + (b - h) * s); c.quadraticCurveTo(x + w * 1.15 * s, y - h * 0.5 * s, x + w * s, y); c.quadraticCurveTo(x, y + 6 * s, x - w * s, y); c.fillStyle = q; c.fill(); }
}

const c0 = (x, y, deg, len, col) => { X.save(); X.translate(x, y); X.rotate(deg * D2R); X.beginPath(); X.moveTo(0, 0); X.quadraticCurveTo(len * 0.5, -4, len, 0); X.quadraticCurveTo(len * 0.5, 4, 0, 0); X.fillStyle = col; X.fill(); X.restore(); };

const Scene = {
  t: 0, at: -1, D: 2, sharp: 0, A: null, P: {}, stars: [], clouds: [], shoot: null,
  /* Sets up arena i. Its pictures are painted when they are first needed and kept until the next arena. */
  use(i) {
    const A = ARENAS[i]; Object.assign(LIGHT, A.light); STAGE.plats = A.plats; SURFACES.length = 1; SURFACES.push(...A.plats); if (this.at === i && this.sharp > this.D * 0.8) return;
    this.at = i; this.A = A; this.sharp = this.D; this.stars = []; this.clouds = []; this.shoot = null; this.drop(this.P); const P = (this.P = {}), was = OW; OW = 1.05;
    A.make(this, P); P.floor = this.paint(1040, 460, 520, 60, () => this.paintFloor(A.skin)); P.plats = A.plats.map((p, n) => this.paint(p.x2 - p.x1 + 70, 130, (p.x2 - p.x1) / 2 + 35, 34, () => this.paintPlat((p.x2 - p.x1) / 2, A.skin, n))); OW = was;
  },
  /* Phones only have room for the pictures of one arena, so the old ones are emptied at once. */
  drop(set) { for (const k in set) { const v = set[k], cv = v && (v.cv || v); if (cv instanceof HTMLCanvasElement) cv.width = cv.height = 0; else if (Array.isArray(v)) this.drop(v); } },
  paint(w, h, ox, oy, fn, d = this.D) { const cv = newCanvas(w * d, h * d), c = cv.getContext('2d'), was = X; c.scale(d, d); c.translate(ox, oy); c.lineJoin = c.lineCap = 'round'; X = c; fn(c); X = was; return { cv, w, h, ox, oy }; },
  sky(stops, fn) { const cv = newCanvas(960, 540), c = cv.getContext('2d'), g = c.createLinearGradient(0, 0, 0, 540), was = X; for (const [p, col] of stops) g.addColorStop(p, col); c.fillStyle = g; c.fillRect(0, 0, 960, 540); X = c; if (fn) fn(c); X = was; return cv; },
  tick() {
    this.t++;
    for (const c of this.clouds) { c.x += c.v; const lim = c.sea ? 1650 : 1300; if (c.x > lim) c.x -= lim * 2; }
    if (this.stars.length) { if (!this.shoot && Math.random() < 0.004) this.shoot = { x: rnd(-600, 500), y: rnd(-420, -200), f: 0, d: pick([-1, 1]) }; if (this.shoot && ++this.shoot.f > 44) this.shoot = null; }
  },
  put(c, s, x, y, k = 1) { c.drawImage(s.cv, x - s.ox * k, y - s.oy * k, s.w * k, s.h * k); },
  /* Parallax depth: 0 is fixed to the sky, 1 moves with the stage. */
  layer(c, cam, w, h, d, fn) { const s = lerp(1, cam.z, d) * (h / 720); c.save(); c.translate(w / 2, h / 2); c.scale(s, s); c.translate(-cam.x * d, -(cam.y + 130) * d); fn(); c.restore(); },
  drawBack(c, cam, w, h) { c.drawImage(this.P.sky, 0, 0, w, h); this.A.back(this, this.P, c, (d, fn) => this.layer(c, cam, w, h, d, fn), this.t); },
  /* Called with the world transform already applied. */
  drawStage(c) { this.put(c, this.P.floor, 0, 0); STAGE.plats.forEach((p, i) => this.put(c, this.P.plats[i], (p.x1 + p.x2) / 2, p.y)); if (this.A.near) this.A.near(this, this.P, c, this.t); },
  drawFront(c, cam, w, h) { if (this.A.front) this.A.front(this, this.P, c, (d, fn) => this.layer(c, cam, w, h, d, fn), this.t); },

  /* ---- things several arenas share ---- */
  starfield(n = 150) { for (let i = 0; i < n; i++) this.stars.push({ x: rnd(-1000, 1000), y: -560 + Math.pow(Math.random(), 1.35) * 620, r: rnd(0.8, 2.3), p: rnd(TAU), s: rnd(0.02, 0.07), big: i < 13, col: pick(['#ffffff', '#ffffff', '#ffe9c0', '#bfe6ff']) }); },
  drawStars(c, t) {
    for (const s of this.stars) {
      const a = clamp(1.25 - (s.y + 330) / 330, 0, 1) * (0.55 + 0.45 * Math.sin(t * s.s + s.p)); if (a <= 0.02) continue;
      c.globalAlpha = a; c.fillStyle = s.col;
      if (s.big) { const r = s.r * 3.6 + 2; c.beginPath(); c.moveTo(s.x, s.y - r); c.quadraticCurveTo(s.x, s.y, s.x + r, s.y); c.quadraticCurveTo(s.x, s.y, s.x, s.y + r); c.quadraticCurveTo(s.x, s.y, s.x - r, s.y); c.quadraticCurveTo(s.x, s.y, s.x, s.y - r); c.fill(); }
      else c.fillRect(s.x - s.r, s.y - s.r, s.r * 2, s.r * 2);
    }
    const q = this.shoot; if (q) { const p = q.f / 44, x = q.x + q.d * p * 420, y = q.y + p * 150, g = c.createLinearGradient(x, y, x - q.d * 120, y - 43); g.addColorStop(0, 'rgba(255,255,255,.95)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.globalAlpha = Math.sin(p * Math.PI); c.strokeStyle = g; c.lineWidth = 2.6; c.beginPath(); c.moveTo(x, y); c.lineTo(x - q.d * 120, y - 43); c.stroke(); }
    c.globalAlpha = 1;
  },
  /* Banks of cloud: a few high up, two seas of them below the floor. */
  cloudBanks(P, a, b, high = 9) {
    P.puffsA = [0, 1, 2].map(i => this.paint(420, 170, 210, 120, c => this.paintCloud(c, i, a), 1.2)); P.puffsB = [3, 4, 5].map(i => this.paint(420, 170, 210, 120, c => this.paintCloud(c, i, b), 1.2));
    for (let i = 0; i < high; i++) this.clouds.push({ i: i % 3, x: rnd(-1100, 1100), y: rnd(-330, 60), v: rnd(0.1, 0.28), s: rnd(0.45, 0.85), d: 0.34 });
    for (let i = 0; i < 13; i++) this.clouds.push({ i: i % 3, x: -1500 + i * 235 + rnd(-40, 40), y: rnd(330, 375), v: 0.22, s: rnd(1.25, 1.7), warm: i % 2 === 0, d: 0.5, sea: true });
    for (let i = 0; i < 11; i++) this.clouds.push({ i: i % 3, x: -1600 + i * 300 + rnd(-40, 40), y: rnd(470, 505), v: 0.42, s: rnd(1.7, 2.2), warm: true, d: 0.86, sea: true });
  },
  drawClouds(P, c, d, a = 1) { c.globalAlpha = a; for (const q of this.clouds) if (q.d === d) this.put(c, (q.warm ? P.puffsB : P.puffsA)[q.i], q.x, q.y, q.s); c.globalAlpha = 1; },
  paintCloud(c, seed, cols) {
    const sets = [[[-130, 0, 34], [-84, -24, 46], [-28, -48, 60], [40, -36, 54], [96, -14, 42], [140, 2, 28]], [[-120, -4, 38], [-64, -34, 52], [4, -30, 48], [60, -50, 54], [118, -12, 40]], [[-140, 4, 26], [-94, -14, 40], [-40, -30, 46], [14, -58, 54], [74, -26, 46], [128, -2, 34]]][seed % 3];
    c.save(); c.beginPath(); c.rect(-210, -120, 420, 136); c.clip();
    cols.forEach((col, i) => { c.fillStyle = col; for (const [x, y, r] of sets) { c.beginPath(); c.arc(x - i * 5, y - i * 7 + 4, r * (1 - i * 0.13), 0, TAU); c.fill(); } });
    for (const [x, y, r] of sets) { tone('#ffffff', 0.5, x - r * 0.3, y - r * 0.45, r * 0.7); tone(cols[0], 0.6, x + r * 0.4, y + r * 0.6, r * 0.8); }
    c.restore();
    c.globalCompositeOperation = 'destination-out'; const g = c.createLinearGradient(0, -16, 0, 17); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,1)'); c.fillStyle = g; c.fillRect(-210, -16, 420, 70); c.globalCompositeOperation = 'source-over';
  },
  /* Falling water or lava: a strip that fits onto itself and keeps sliding down. */
  paintFall(w, h, [lo, mid, hi], seed) { return this.paint(w, h, 0, 0, () => { X.fillStyle = fadeX(0, w, [0, rgba(lo, 0)], [0.14, lo], [0.5, mid], [0.86, lo], [1, rgba(lo, 0)]); X.fillRect(0, 0, w, h); const r = dice(seed); for (let i = 0; i < w * 0.7; i++) { const x = w * (0.1 + r() * 0.8), y = r() * h, l = h * (0.12 + r() * 0.3), k = 0.8 + r() * 2.2; X.globalAlpha = 0.25 + r() * 0.5; for (const o of [0, -h]) line(r() < 0.7 ? hi : lo, k, x, y + o, x + (r() - 0.5) * 3, y + l + o); } X.globalAlpha = 1; }, 1.3); },
  drawFall(c, s, x, y, h, v, t) { c.save(); c.beginPath(); c.rect(x - 4, y, s.w + 8, h); c.clip(); for (let q = y - s.h + ((t * v) % s.h); q < y + h; q += s.h) c.drawImage(s.cv, x, q, s.w, s.h); c.restore(); },

  /* ---- the floor and the platforms. K says what they are made of. ---- */
  paintFloor(K) {
    if (K.under) K.under();
    crag([-404, 56, 404, 56, 384, 88, 322, 104, 284, 148, 204, 170, 156, 214, 88, 234, 42, 292, 0, 330, -38, 290, -82, 236, -150, 216, -196, 172, -276, 150, -316, 106, -380, 88], K.rock, K.seed, 130);
    X.fillStyle = fade(60, 104, [0, 'rgba(16,6,30,.62)'], [1, 'rgba(16,6,30,0)']); X.save(); pathPoly([-404, 58, 404, 58, 384, 88, 322, 104, -316, 104, -380, 88]); X.fill(); X.restore();
    for (let i = -4; i <= 4; i++) {
      const x = i * 74, [glass, light] = K.lamps[i < 0 ? 0 : i ? 2 : 1], arch = (w, h) => { X.beginPath(); X.moveTo(x - w, 63); X.lineTo(x - w, 80); X.quadraticCurveTo(x - w * 0.92, h - 6, x, h); X.quadraticCurveTo(x + w * 0.92, h - 6, x + w, 80); X.lineTo(x + w, 63); X.closePath(); };
      arch(27, 113); X.fillStyle = K.trim; outline(K.trim); paint(K.trim, [x - 27, 63, x + 27, 113]); arch(21, 105); X.fillStyle = fade(62, 106, [0, dk(glass, 0.6)], [1, glass]); X.fill(); X.save(); X.clip(); glow(X, light, x, 88, 30, 0.95); glow(X, '#ffffff', x, 90, 10, 0.7); line(dk(glass, 0.5), 2, x, 62, x, 106); line(dk(glass, 0.5), 1.6, x - 21, 82, x + 21, 82); X.restore(); glow(X, light, x, 96, 46, 0.26);
    }
    if (K.keel) K.keel();
    /* the slab with its carving */
    pathPoly([-430, 4, 430, 4, 430, 50, 414, 64, -414, 64, -430, 50]); X.lineWidth = 3.2; X.strokeStyle = INK; X.stroke(); X.fillStyle = fade(4, 64, [0, K.slab[2]], [0.34, K.slab[1]], [0.76, K.slab[1]], [1, K.slab[0]]); X.fill(); K.band();
    X.fillStyle = fade(12, 28, [0, 'rgba(24,8,40,.6)'], [1, 'rgba(24,8,40,0)']); X.fillRect(-429, 12, 858, 16); X.fillStyle = fadeX(-430, 430, [0, 'rgba(255,255,255,.2)'], [0.4, 'rgba(255,255,255,0)'], [0.7, 'rgba(24,8,40,0)'], [1, 'rgba(24,8,40,.34)']); X.fillRect(-429, 6, 858, 46);
    poly(K.trim, -429, 48, 429, 48, 420, 58, -420, 58);
    /* walking surface, seen slightly from above */
    pathPoly([-418, -9, 418, -9, 434, 7, -434, 7]); X.lineWidth = 2.6; X.strokeStyle = INK; X.stroke(); X.fillStyle = fade(-9, 7, [0, K.top[1]], [0.45, K.top[1]], [1, K.top[0]]); X.fill(); X.save(); X.clip(); K.tiles();
    X.globalAlpha = 0.6; for (const [x, w] of [[-300, 60], [-120, 26], [150, 80], [330, 30]]) { X.fillStyle = fadeX(x - w, x + w, [0, 'rgba(255,255,255,0)'], [0.5, 'rgba(255,255,255,.7)'], [1, 'rgba(255,255,255,0)']); X.fillRect(x - w, -9, w * 2, 16); } X.restore();
    poly(K.trim, -435, 6, 435, 6, 432, 16, -432, 16); if (K.mark) K.mark(); K.end(-1); K.end(1); if (K.over) K.over();
  },
  paintPlat(w, K, n) {
    if (K.hang) K.hang(w, n);
    pathPoly([-w, 2, w, 2, w - 6, 16, -w + 6, 16]); X.lineWidth = 2.8; X.strokeStyle = INK; X.stroke(); X.fillStyle = fade(2, 16, [0, K.slab[2]], [0.5, K.slab[1]], [1, K.slab[0]]); X.fill(); poly(K.trim, -w + 1, 7, w - 1, 7, w - 5, 14, -w + 5, 14);
    pathPoly([-w + 6, -6, w - 6, -6, w + 2, 4, -w - 2, 4]); X.lineWidth = 2.4; X.strokeStyle = INK; X.stroke(); X.fillStyle = fade(-6, 4, [0, K.top[1]], [0.5, K.top[1]], [1, K.top[0]]); X.fill();
    for (let i = -2; i <= 2; i++) line(rgba(dk(K.top[0], 0.4), 0.5), 1, i * w * 0.36, -6, i * w * 0.38, 4); X.fillStyle = fadeX(-w, w, [0.1, 'rgba(255,255,255,0)'], [0.3, 'rgba(255,255,255,.6)'], [0.5, 'rgba(255,255,255,0)']); X.fillRect(-w + 6, -6, w * 2 - 12, 9); if (K.cover) K.cover(w, n);
  }
};

/* ---- 1: the heavens. Olympus on the left, Meru on the right, the sun wheel between them. ---- */
const Heavens = {
  petalRing(c) {
    c.strokeStyle = c.fillStyle = '#ffe2a6';
    for (let i = 0; i < 24; i++) { c.save(); c.rotate((i / 24) * TAU); c.globalAlpha = 0.5; c.beginPath(); c.moveTo(188, -22); c.quadraticCurveTo(222, -26, 246, 0); c.quadraticCurveTo(222, 26, 188, 22); c.quadraticCurveTo(200, 0, 188, -22); c.lineWidth = 2.4; c.stroke(); c.globalAlpha = 0.16; c.fill(); c.globalAlpha = 0.6; c.beginPath(); c.arc(226, 0, 3, 0, TAU); c.fill(); c.restore(); }
    c.globalAlpha = 0.65; c.lineWidth = 3; for (const r of [184, 178]) { c.beginPath(); c.arc(0, 0, r, 0, TAU); c.stroke(); }
  },
  keyRing(c) {
    c.strokeStyle = '#ffe2a6'; c.globalAlpha = 0.62; c.lineWidth = 3;
    for (let i = 0; i < 28; i++) { c.save(); c.rotate((i / 28) * TAU); c.translate(154, 0); const h = 17; c.beginPath(); c.moveTo(-h * 0.7, -h); c.lineTo(h * 0.7, -h); c.lineTo(h * 0.7, h * 0.55); c.lineTo(-h * 0.25, h * 0.55); c.lineTo(-h * 0.25, -h * 0.3); c.lineTo(h * 0.25, -h * 0.3); c.stroke(); c.restore(); }
    for (const r of [136, 173]) { c.beginPath(); c.arc(0, 0, r, 0, TAU); c.stroke(); }
  },
  sun(c) {
    glow(c, '#ffdca0', 0, 0, 148, 0.85); glow(c, '#fff4d8', 0, 0, 100, 0.9);
    c.fillStyle = '#ffeec4'; for (let i = 0; i < 32; i++) { c.save(); c.rotate((i / 32) * TAU); c.globalAlpha = 0.55; c.beginPath(); c.moveTo(80, -3.4); c.lineTo(i % 2 ? 104 : 122, 0); c.lineTo(80, 3.4); c.fill(); c.restore(); }
    c.globalAlpha = 1; const g = c.createLinearGradient(-60, -70, 50, 70); g.addColorStop(0, '#fffaf0'); g.addColorStop(1, '#ffcf8c'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, 74, 0, TAU); c.fill();
  },
  steps(w, n, h, [lo, mid, hi]) { for (let i = 0; i < n; i++) { const q = w - i * 9, y = -i * h; X.fillStyle = fadeX(-q, q, [0, mid], [0.3, hi], [1, lo]); X.fillRect(-q, y - h, q * 2, h); X.fillStyle = rgba(lo, 0.55); X.fillRect(-q, y - h * 0.4, q * 2, h * 0.4); X.fillStyle = 'rgba(255,255,255,.5)'; X.fillRect(-q, y - h, q * 1.5, 1.6); } },
  greek() {
    crag([-236, 0, 236, 0, 206, 40, 150, 74, 122, 128, 56, 166, 14, 226, -34, 164, -96, 136, -124, 78, -200, 46], ['#2c4468', '#5a7ba0', '#a9c4d6'], 71, 54, 0); X.fillStyle = fade(-10, 14, [0, '#a9c98f'], [1, '#4f7f6a']); X.beginPath(); X.ellipse(0, 1, 236, 13, 0, 0, TAU); X.fill();
    const S = ['#8794b6', '#dccfd0', '#fff6e6']; statue('zeus', -204, 2, 104, 1, 'thrustUp', '#e8dccb', '#9fb8c8', 0.12); this.steps(172, 3, 9, S);
    X.fillStyle = fadeX(-138, 138, [0, '#465c86'], [0.5, '#6f82a6'], [1, '#3a4c74']); X.fillRect(-138, -168, 276, 141); X.fillStyle = fade(-124, -27, [0, '#ffb35a'], [1, '#fff0c0']); X.fillRect(-26, -122, 52, 95); glow(X, '#ffdf9c', 0, -72, 84, 0.8);
    for (let i = 0; i < 6; i++) column(-130 + i * 52, -27, 11.5, 134, S);
    X.fillStyle = fadeX(-154, 154, [0, S[1]], [0.3, S[2]], [1, S[0]]); X.fillRect(-154, -194, 308, 25); X.fillStyle = rgba('#8794b6', 0.6); X.fillRect(-154, -175, 308, 6); for (let i = 0; i < 11; i++) { flat('#2f6fa3', -146 + i * 27, -191, -134 + i * 27, -191, -134 + i * 27, -179, -146 + i * 27, -179); line('#fff6e6', 1, -142 + i * 27, -190, -142 + i * 27, -180, -138 + i * 27, -180, -138 + i * 27, -190); }
    X.fillStyle = fadeX(-168, 168, [0, S[1]], [0.4, S[2]], [1, S[0]]); pathPoly([-172, -194, 0, -264, 172, -194]); X.fill(); X.fillStyle = fade(-252, -199, [0, '#3d5482'], [1, '#7f93b6']); pathPoly([-130, -199, 0, -251, 130, -199]); X.fill(); glow(X, '#ffd98a', 0, -214, 44, 0.6); dot('#ffd98a', 0, -216, 13); for (let i = 0; i < 12; i++) line('#ffd98a', 2.6, Math.cos((i * TAU) / 12) * 15, -216 + Math.sin((i * TAU) / 12) * 15, Math.cos((i * TAU) / 12) * 21, -216 + Math.sin((i * TAU) / 12) * 21);
    for (const s of [-1, 1]) for (const [x, k] of [[46, 1], [78, 0.72]]) { X.save(); X.translate(s * x, -200); X.scale(k, k); flat('#e9dccb', -6, 0, -4, -18, 0, -22, 5, -18, 6, 0); dot('#fff6e6', 0, -25, 4); X.restore(); } for (const x of [-168, 0, 168]) flat(GOLD, x - 6, x ? -196 : -264, x, x ? -220 : -290, x + 6, x ? -196 : -264);
    for (const [x, s] of [[204, 1], [226, 0.7], [180, 0.62]]) { X.fillStyle = fadeX(x - 14 * s, x + 14 * s, [0, '#7fb890'], [0.4, '#4a8a70'], [1, '#1f4a48']); X.beginPath(); X.moveTo(x - 13 * s, 2); X.quadraticCurveTo(x - 19 * s, -50 * s, x, -104 * s); X.quadraticCurveTo(x + 19 * s, -50 * s, x + 13 * s, 2); X.fill(); for (let i = 0; i < 7; i++) line('rgba(20,60,56,.5)', 1.6, x - 8 * s + (i % 3) * 7 * s, -12 * s - i * 11 * s, x - 3 * s + (i % 3) * 5 * s, -24 * s - i * 11 * s); }
  },
  hindu() {
    crag([-236, 0, 236, 0, 206, 40, 150, 74, 122, 128, 56, 166, 14, 226, -34, 164, -96, 136, -124, 78, -200, 46], ['#5a3450', '#93596a', '#e0a08c'], 72, 54, 0); X.fillStyle = fade(-10, 14, [0, '#c0b878'], [1, '#6a7a56']); X.beginPath(); X.ellipse(0, 1, 236, 13, 0, 0, TAU); X.fill();
    const S = ['#a2505a', '#f0a874', '#ffdcae']; this.steps(180, 3, 10, S);
    const tower = (x, base, w, h) => {
      const at = q => w * (1 - 0.78 * Math.pow(q, 1.9)), path = k => { X.beginPath(); X.moveTo(x - at(0) * k, base); for (let i = 1; i <= 12; i++) X.lineTo(x - at(i / 12) * k, base - (h * i) / 12); for (let i = 12; i >= 0; i--) X.lineTo(x + at(i / 12) * k, base - (h * i) / 12); X.closePath(); };
      path(1); X.fillStyle = fadeX(x - w, x + w, [0, S[1]], [0.26, S[2]], [0.6, S[1]], [1, S[0]]); X.fill(); X.save(); X.clip();
      for (let i = 0; i < 12; i++) { const y = base - (h * i) / 12, k = at(i / 12); X.fillStyle = fade(y - h / 12, y, [0, 'rgba(255,240,210,.4)'], [0.35, 'rgba(255,240,210,0)'], [0.8, 'rgba(110,36,56,.1)'], [1, 'rgba(110,36,56,.62)']); X.fillRect(x - k, y - h / 12, k * 2, h / 12); for (let j = -2; j <= 2; j++) flat('rgba(110,36,56,.42)', x + j * k * 0.4 - k * 0.09, y - 2, x + j * k * 0.4, y - h / 17, x + j * k * 0.4 + k * 0.09, y - 2); }
      X.fillStyle = 'rgba(255,240,210,.36)'; X.fillRect(x - w * 0.16, base - h, w * 0.32, h); X.restore();
      const t = base - h; for (const [yy, rx, ry, col] of [[-3, 0.38, 0.13, S[1]], [-6, 0.27, 0.09, S[2]]]) { X.fillStyle = col; X.beginPath(); X.ellipse(x, t + yy, w * rx, w * ry + 2.4, 0, 0, TAU); X.fill(); } dot(GOLD, x, t - 16 - w * 0.05, 5 + w * 0.05); dot('#fff0b8', x - 2, t - 18 - w * 0.05, 1.6 + w * 0.02); flat(GOLD, x - 3, t - 20 - w * 0.08, x, t - 40 - w * 0.1, x + 3, t - 20 - w * 0.08); return t - 38 - w * 0.1;
    };
    tower(-116, -92, 40, 118); tower(116, -92, 40, 118); X.fillStyle = fadeX(-152, 152, [0, S[1]], [0.3, S[2]], [1, S[0]]); X.fillRect(-152, -98, 304, 68);
    for (const x of [-122, -80, 80, 122]) for (const [k, col] of [[1, '#7f3a42'], [0.62, '#ffcf8e']]) { X.fillStyle = col; X.beginPath(); X.moveTo(x - 14 * k, -31); X.lineTo(x - 14 * k, -62); X.quadraticCurveTo(x - 11 * k, -66 - 16 * k, x, -68 - 18 * k); X.quadraticCurveTo(x + 11 * k, -66 - 16 * k, x + 14 * k, -62); X.lineTo(x + 14 * k, -31); X.fill(); }
    X.fillStyle = fadeX(-160, 160, [0, S[1]], [0.3, S[2]], [1, S[0]]); X.fillRect(-160, -107, 320, 11); X.fillStyle = 'rgba(110,36,56,.5)'; X.fillRect(-154, -96, 308, 5); const tip = tower(0, -100, 72, 232);
    X.fillStyle = fadeX(-54, 54, [0, S[1]], [0.3, S[2]], [1, S[0]]); X.fillRect(-54, -114, 108, 84); for (const [k, col] of [[1, '#7f3a42'], [0.7, '#ffe0a0']]) { X.fillStyle = col; X.beginPath(); X.moveTo(-27 * k, -30); X.lineTo(-27 * k, -66); X.quadraticCurveTo(-24 * k, -78 - 14 * k, 0, -82 - 24 * k); X.quadraticCurveTo(24 * k, -78 - 14 * k, 27 * k, -66); X.lineTo(27 * k, -30); X.fill(); } glow(X, '#ffd38e', 0, -60, 80, 0.8); line('#7f3a42', 2.2, 0, tip + 6, 0, tip - 30); statue('vishnu', 198, 2, 100, -1, 'thrustUp', '#e8b07a', '#c99a90', 0.12);
  },
  skin: {
    seed: 11, rock: ['#33284a', '#6a5a7c', '#b3a0ba'], slab: ['#b39f95', '#eadccb', '#fffaf0'], trim: GOLD, top: ['#eadccd', '#ffffff'], lamps: [['#22496b', '#5cc6ff'], ['#8a5c1a', '#ffe08a'], ['#7a2c2a', '#ff9a4a']],
    keel() { poly('#7ff0ff', -14, 270, 0, 250, 14, 270, 8, 334, 0, 350, -8, 334); flat('#e8feff', -9, 272, 0, 256, 1, 340, -5, 328); glow(X, '#7ff0ff', 0, 300, 76, 0.75); for (const s of [-1, 1]) { X.setLineDash([5, 4]); line('#e0b050', 2.8, s * 392, 70, s * 392, 128); X.setLineDash([]); poly(GOLD, s * 392 - 11, 128, s * 392 + 11, 128, s * 392 + 7, 140, s * 392 - 7, 140); } },
    band() {
      const key = (x, y, col) => { line(col, 2.6, x, y + 16, x, y, x + 15, y, x + 15, y + 11, x + 6, y + 11, x + 6, y + 6); line(col, 2.6, x, y + 16, x + 20, y + 16); }, bud = (x, y, a, b) => { for (const [d, l] of [[-155, 8], [-25, 8], [-125, 11], [-55, 11], [-90, 13]]) c0(x, y + 15, d, l, d === -90 ? b : a); line(a, 2, x - 13, y + 16.6, x + 13, y + 16.6); };
      carve(f => { for (let i = 0; i < 18; i++) key(-416 + i * 20, 25, f || '#2a6da3'); for (let i = 0; i < 12; i++) bud(68 + i * 30, 24.5, f || '#cf4426', f || '#f39a2c'); });
    },
    tiles() { for (let i = -10; i <= 10; i++) line('#cdbfb4', 1.3, i * 41, -9, i * 42.6, 7); const r = dice(5); X.globalAlpha = 0.5; for (let i = 0; i < 30; i++) { const x = r() * 820 - 410; line('#bdaeac', 0.9, x, r() * 8 - 8, x + 6 + r() * 10, r() * 8 - 4, x + 18 + r() * 16, r() * 9 - 2); } X.globalAlpha = 1; },
    mark() { ball(GOLD, 0, 34, 32); X.save(); X.beginPath(); X.arc(0, 34, 25, 0, TAU); X.clip(); X.fillStyle = fade(8, 60, [0, '#3f8fd0'], [1, '#1c4a78']); X.fillRect(-26, 8, 26, 52); X.fillStyle = fade(8, 60, [0, '#ef6a3a'], [1, '#962414']); X.fillRect(0, 8, 26, 52); for (let i = 0; i < 9; i++) { const a = Math.PI / 2 + (i / 8) * Math.PI; line('#ffe59a', 3, Math.cos(a) * 12, 34 + Math.sin(a) * 12, Math.cos(a) * 21, 34 + Math.sin(a) * 21); } dot('#ffe59a', 0, 34, 8.6); for (const a of [-70, -35, 0, 35, 70]) leaf('#f39a2c', 4, 34, a, 18, 4.6); X.restore(); line('#8a5414', 2, 0, 9, 0, 59); },
    end(s) { ball(GOLD, s * 424, 30, 18); if (s < 0) { X.beginPath(); for (let i = 0; i < 40; i++) { const a = i * 0.33, r = 14.6 - i * 0.34; X.lineTo(-424 + Math.cos(a) * r, 30 + Math.sin(a) * r); } X.lineWidth = 3; X.strokeStyle = '#8a5414'; X.stroke(); } else for (const [a, l] of [[-150, 13], [-30, 13], [-120, 16], [-60, 16], [-90, 19]]) leaf(a === -90 ? '#ffd9e6' : '#ff8fa8', 424, 41, a, l, 6); },
    hang(w, n) {
      if (n === 0) { poly('#d9cbbd', -46, 12, 46, 12, 34, 32, -34, 32); for (const s of [-1, 1]) { ball('#efe4d5', s * 44, 25, 15); X.beginPath(); for (let i = 0; i < 30; i++) { const a = (s > 0 ? Math.PI : 0) + i * 0.4 * s, r = 12 - i * 0.36; X.lineTo(s * 44 + Math.cos(a) * r, 25 + Math.sin(a) * r); } X.lineWidth = 2.6; X.strokeStyle = '#2a6da3'; X.stroke(); } poly('#7ff0ff', -6, 32, 6, 32, 0, 56); glow(X, '#7ff0ff', 0, 42, 32, 0.8); }
      else if (n === 1) { for (const [a, l] of [[166, 58], [14, 58], [146, 50], [34, 50], [120, 44], [60, 44], [90, 42]]) leaf(a === 90 ? '#ffd9e6' : Math.abs(a - 90) < 40 ? '#ff9ab4' : '#f0708f', 0, 10, a, l, 13); glow(X, '#ffb35a', 0, 50, 30, 0.8); ball(GOLD, 0, 52, 4.6); }
      else { for (const s of [-1, 1]) for (let i = 0; i < 4; i++) leaf(i % 2 ? '#ffe08a' : GOLD, s * 12, 14, s > 0 ? 6 + i * 15 : 174 - i * 15, 74 - i * 13, 8); ball(GOLD, 0, 24, 17); dot('#fff3c8', 0, 24, 9.4); for (let i = 0; i < 8; i++) line('#fff3c8', 2.4, Math.cos((i * TAU) / 8) * 11, 24 + Math.sin((i * TAU) / 8) * 11, Math.cos((i * TAU) / 8) * 15, 24 + Math.sin((i * TAU) / 8) * 15); }
    }
  }
};

/* ---- weather ---- */
/* Points that drift past and come back on the other side. */
const drift = (t, n, W, H, vx, vy, fn) => { for (let i = 0; i < n; i++) { const [a, b, q] = SPECKS[i], k = 0.5 + q; fn((((a * W + vx * k * t + Math.sin(t * 0.012 * k + i) * 26) % W) + W) % W - W / 2, (((b * H + vy * k * t) % H) + H) % H - H * 0.62, q, i); } };
const embers = (c, t, n, W, H, s, col) => { c.globalCompositeOperation = 'lighter'; drift(t, n, W, H, 0.3, -1.5, (x, y, q, i) => { const a = 0.35 + 0.65 * Math.abs(Math.sin(t * 0.06 * (1 + q) + i)); glow(c, col, x, y, (5 + q * 6) * s, a * 0.6); c.globalAlpha = a; c.fillStyle = '#ffe9b0'; c.fillRect(x - s, y - s, s * (1.4 + q), s * (1.4 + q)); }); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; };
const snowfall = (c, t, n, W, H, s) => { c.fillStyle = '#ffffff'; drift(t, n, W, H, -0.9 * s, 1.5 * s, (x, y, q) => { c.globalAlpha = 0.45 + q * 0.5; c.beginPath(); c.arc(x, y, (1.1 + q * 1.7) * s, 0, TAU); c.fill(); }); c.globalAlpha = 1; };
const bubbles = (c, t, n, W, H, s) => { c.lineWidth = 1.2 * s; drift(t, n, W, H, 0.1, -1.1 * s, (x, y, q) => { const r = (2 + q * 5) * s; c.globalAlpha = 0.5; c.strokeStyle = '#d8fff8'; c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke(); c.globalAlpha = 0.16; c.fillStyle = '#ffffff'; c.fill(); c.globalAlpha = 0.9; c.beginPath(); c.arc(x - r * 0.35, y - r * 0.4, r * 0.2, 0, TAU); c.fill(); }); c.globalAlpha = 1; };
const petals = (c, t, n, W, H, s) => drift(t, n, W, H, -0.8 * s, 0.9 * s, (x, y, q, i) => { c.save(); c.translate(x, y); c.rotate(t * 0.02 * (q + 0.4) + i); c.scale(s, s * Math.cos(t * 0.03 * (1 + q) + i)); c.beginPath(); c.moveTo(-5, 0); c.quadraticCurveTo(0, -5, 6, 0); c.quadraticCurveTo(0, 4, -5, 0); c.fillStyle = ['#ff9ac0', '#ffd0e2', '#ffb84a'][i % 3]; c.fill(); c.restore(); });
function skull(x, y, s, f) {
  X.save(); X.translate(x, y); X.scale(s, s); const lo = f || '#a8907e'; if (f) X.fillStyle = f; else { const g = X.createRadialGradient(-2.6, -3, 0.5, 0, 0, 10); g.addColorStop(0, '#fff8e6'); g.addColorStop(0.55, '#e2cfb6'); g.addColorStop(1, lo); X.fillStyle = g; }
  X.beginPath(); X.moveTo(-4, 9); X.lineTo(-4.4, 4.6); X.bezierCurveTo(-10, 2, -8.6, -8, 0, -8); X.bezierCurveTo(8.6, -8, 10, 2, 4.4, 4.6); X.lineTo(4, 9); X.closePath(); X.fill();
  if (!f) { const d = '#2a0d18'; X.fillStyle = d; for (const k of [-1, 1]) { X.beginPath(); X.ellipse(k * 3.1, 0.2, 2.3, 2, k * 0.3, 0, TAU); X.fill(); } flat(d, -1.1, 4.4, 0, 2.2, 1.1, 4.4); for (const k of [-2, 0, 2]) line(d, 0.7, k, 6, k, 9); } X.restore();
}
/* A crack with fire in it. */
function vein(p, s = 1) { X.lineJoin = 'round'; aura('#ff5a1e', 11 * s, 0.9, ...p); line('#ff8a2e', 3.4 * s, ...p); line('#fff0b0', 1.4 * s, ...p); }

/* ---- 2: the underworld ---- */
const Hell = {
  veins: [[-300, 100, -262, 118, -250, 140, -214, 148, -196, 164], [-110, 150, -84, 176, -92, 204, -58, 222, -44, 266], [70, 128, 96, 160, 84, 196, 112, 214], [214, 116, 240, 128, 252, 146], [6, 170, 18, 214, -4, 252, 8, 306], [320, 84, 340, 92, 352, 104]],
  palace() {
    const S = ['#0e0614', '#2a1430', '#6a3a50'], win = (x, y, s) => { glow(X, '#4dffa0', x, y - 4 * s, 13 * s, 0.7); X.fillStyle = '#c8ffe0'; X.beginPath(); X.moveTo(x - 2.4 * s, y); X.lineTo(x - 2.4 * s, y - 6 * s); X.quadraticCurveTo(x, y - 12 * s, x + 2.4 * s, y - 6 * s); X.lineTo(x + 2.4 * s, y); X.fill(); };
    for (const [x, w, h] of [[-330, 24, 130], [330, 24, 130], [-276, 30, 200], [276, 30, 200], [-210, 34, 270], [210, 34, 270], [-140, 34, 340], [140, 34, 340], [-64, 26, 392], [64, 26, 392]]) { X.fillStyle = fadeX(x - w, x + w, [0, S[1]], [0.24, S[2]], [0.6, S[1]], [1, S[0]]); pathPoly([x - w, 0, x - w * 0.8, -h * 0.6, x - w * 1.12, -h * 0.66, x - w * 0.5, -h * 0.74, x, -h, x + w * 0.5, -h * 0.74, x + w * 1.12, -h * 0.66, x + w * 0.8, -h * 0.6, x + w, 0]); X.fill(); for (let k = 0; k < 3; k++) win(x, -h * (0.26 + k * 0.13), 1); }
    X.fillStyle = fade(-104, 0, [0, S[2]], [0.2, S[1]], [1, S[0]]); const wall = [-390, 0, -372, -86]; for (let i = 0; i < 18; i++) wall.push(-372 + i * 42, -86, -372 + i * 42, -100, -350 + i * 42, -100, -350 + i * 42, -86); wall.push(390, 0); pathPoly(wall); X.fill(); for (const x of [-300, -240, -180, 180, 240, 300]) win(x, -36, 1.5);
    /* the gate is a crowned skull, its teeth are the columns */
    for (let i = -4; i <= 4; i++) flat('#1a0c20', i * 24 - 12, -220, i * 27, -300 + Math.abs(i) * 14, i * 24 + 12, -220);
    X.beginPath(); X.moveTo(-70, 0); X.lineTo(-74, -84); X.bezierCurveTo(-136, -104, -128, -262, 0, -262); X.bezierCurveTo(128, -262, 136, -104, 74, -84); X.lineTo(70, 0); X.closePath(); const g = X.createRadialGradient(-30, -210, 10, 0, -140, 170); g.addColorStop(0, '#c0a4a4'); g.addColorStop(0.45, '#84646e'); g.addColorStop(1, '#2c1428'); X.lineWidth = 4; X.strokeStyle = '#12061a'; X.stroke(); X.fillStyle = g; X.fill();
    for (const s of [-1, 1]) { X.fillStyle = '#0c0410'; X.beginPath(); X.ellipse(s * 46, -150, 30, 25, s * 0.28, 0, TAU); X.fill(); glow(X, '#2ad080', s * 46, -150, 34, 0.8); X.beginPath(); X.moveTo(s * 10, -176); X.quadraticCurveTo(s * 50, -204, s * 92, -168); X.lineWidth = 9; X.strokeStyle = 'rgba(210,180,176,.5)'; X.stroke(); X.beginPath(); X.moveTo(s * 100, -128); X.quadraticCurveTo(s * 84, -96, s * 62, -92); X.lineWidth = 7; X.strokeStyle = 'rgba(28,8,30,.6)'; X.stroke(); }
    flat('#0c0410', -13, -100, 0, -126, 13, -100, 4, -104, 0, -98, -4, -104); X.fillStyle = fade(-84, 0, [0, '#04100a'], [1, '#1f8a5a']); X.fillRect(-62, -84, 124, 84); glow(X, '#4dffa0', 0, -20, 90, 0.7); for (let i = -3; i <= 3; i++) column(i * 18.5, 0, 6.4, 80, ['#4a2c3c', '#a08a88', '#efdcc8']);
    X.lineWidth = 2; for (const q of [[-20, -258, -8, -232, -22, -214, -12, -196], [60, -240, 48, -222, 62, -208]]) line('rgba(20,6,24,.7)', 2.4, ...q); for (let i = -3; i <= 3; i++) { flat('#b8863a', i * 26 - 13, -232 - (9 - i * i) * 2.6, i * 28, -292 - (9 - i * i) * 4, i * 26 + 13, -232 - (9 - i * i) * 2.6); dot('#ff4a2a', i * 26.5, -246 - (9 - i * i) * 2.8, 4); }
    X.fillStyle = S[0]; for (let i = 0; i < 4; i++) X.fillRect(-90 - i * 16, i * 8 - 4, 180 + i * 32, 9);
  },
  skin: {
    seed: 12, rock: ['#140a1c', '#3c2238', '#7c4a56'], slab: ['#22141f', '#4a3444', '#8a6c78'], trim: '#a8864a', top: ['#5a4654', '#a48c98'], lamps: [['#0f3a28', '#4dffa0'], ['#5a1410', '#ff6a2a'], ['#0f3a28', '#4dffa0']],
    keel() { for (const p of Hell.veins) vein(p); for (const s of [-1, 1]) { X.setLineDash([9, 4]); line('#6a5a60', 5, s * 392, 70, s * 392, 118); X.setLineDash([]); skull(s * 392, 132, 1.8); } },
    band() { for (let i = 0; i < 20; i++) { const x = -409 + i * 43; if (Math.abs(x) < 40) continue; skull(x, 33.5, 1.24, 'rgba(12,4,16,.6)'); skull(x, 32, 1.2); } for (let i = 0; i < 19; i++) { const x = -387.5 + i * 43; if (Math.abs(x) < 40) continue; vein([x - 4, 24, x + 2, 31, x - 3, 36, x + 3, 44], 0.5); } },
    tiles() { const r = dice(6); for (let i = -9; i <= 9; i++) line('#1c0e1c', 1.6, i * 45 + r() * 8, -9, i * 47 + r() * 8, 7); for (let i = 0; i < 9; i++) { const x = r() * 800 - 400; vein([x, -8, x + 8, -3, x + 3, 1, x + 13, 7], 0.42); } },
    mark() { ball('#a8864a', 0, 34, 32); dot('#160818', 0, 34, 25.5); glow(X, '#4dffa0', 0, 32, 30, 0.7); skull(0, 33, 2.4); for (const s of [-1, 1]) { glow(X, '#4dffa0', s * 7.4, 33.4, 8, 1); dot('#eafff0', s * 7.4, 33.4, 1.6); } },
    end(s) { for (const k of [-1, 1]) { X.beginPath(); X.moveTo(s * 424 + k * 9, 20); X.bezierCurveTo(s * 424 + k * 30, 10, s * 424 + k * 32, 40, s * 424 + k * 20, 48); X.bezierCurveTo(s * 424 + k * 24, 34, s * 424 + k * 18, 26, s * 424 + k * 7, 30); X.closePath(); X.lineWidth = 2.4; X.strokeStyle = INK; X.stroke(); X.fillStyle = fade(10, 48, [0, '#f0dcc0'], [1, '#6a4a48']); X.fill(); } skull(s * 424, 32, 2.5, INK); skull(s * 424, 32, 2.25); },
    hang(w) { for (let i = -2; i <= 2; i++) { const l = 44 - Math.abs(i) * 9; X.beginPath(); X.moveTo(i * w * 0.32 - 8, 12); X.quadraticCurveTo(i * w * 0.32 - 3, l * 0.7, i * w * 0.3, 12 + l); X.quadraticCurveTo(i * w * 0.32 + 6, l * 0.6, i * w * 0.32 + 8, 12); X.closePath(); X.lineWidth = 2.6; X.strokeStyle = INK; X.stroke(); X.fillStyle = fade(12, 12 + l, [0, '#6a4a50'], [0.4, '#e2cfb6'], [1, '#fff4dc']); X.fill(); } glow(X, '#4dffa0', 0, 40, 60, 0.35); }
  }
};

/* ---- 3: Mount Kailash ---- */
const Snow = {
  peak() {
    const lit = [0, -430, -24, -392, 8, -346, -28, -286, 4, -222, -34, -140, -6, -60, 0, 40], left = [-560, 40, -430, -56, -352, -140, -268, -206, -204, -286, -122, -350, -64, -404], right = [54, -408, 104, -358, 190, -312, 246, -236, 344, -170, 424, -84, 560, 40], back = lit.slice(2).reduce((o, v, i, l) => (i % 2 ? o : [l[i], l[i + 1], ...o]), []);
    X.fillStyle = fade(-430, 40, [0, '#ffffff'], [0.4, '#d6e6fa'], [1, '#a9c2e6']); pathPoly([...lit, ...left]); X.fill(); X.fillStyle = fade(-430, 40, [0, '#8fb0e0'], [0.5, '#6a8bc6'], [1, '#8aa6d6']); pathPoly([0, -430, ...right, ...back]); X.fill();
    X.save(); pathPoly([...left, 0, -430, ...right]); X.clip(); const r = dice(14);
    /* the layers of rock that make the real mountain look like steps */
    for (let i = 0; i < 15; i++) { const y = -372 + i * 27; for (let x = -560; x < 560; x += 24 + r() * 60) { const w = 14 + r() * 58, h = 2 + r() * 5, s = x * 0.1; if (r() < 0.34) continue; X.globalAlpha = x < 0 ? 0.5 : 0.62; flat(x < 0 ? '#7f97c2' : '#3c5796', x, y + s * 0.4 + r() * 6, x + w, y + (x < 0 ? -h : h) * 0.8 + s * 0.4, x + w * 0.9, y + h + s * 0.4, x + w * 0.1, y + h * 1.3 + s * 0.4); } }
    for (let i = 0; i < 26; i++) { const x = r() * 900 - 450, y = -300 + r() * 320, h = 20 + r() * 60; X.globalAlpha = 0.35; flat(x < 0 ? '#ffffff' : '#a9c4ee', x, y, x + 6 + r() * 14, y + h * 0.4, x + 2, y + h, x - 8 - r() * 10, y + h * 0.5); } X.globalAlpha = 1; X.restore();
    line('rgba(255,255,255,.9)', 3, -122, -350, -64, -404, 0, -430, 54, -408); glow(X, '#ffe6d8', -40, -400, 190, 0.5);
  },
  /* An uneven blanket of snow between x0 and x1. */
  drift(x0, x1, y, h, seed) {
    const r = dice(seed), n = Math.round((x1 - x0) / 17), p = []; for (let i = 0; i <= n; i++) p.push([lerp(x0, x1, i / n), y + h * (0.35 + r() * 0.75)]);
    const path = d => { X.beginPath(); X.moveTo(x0, y - h * 0.3); X.quadraticCurveTo((x0 + x1) / 2, y - h * 0.75, x1, y - h * 0.3); X.lineTo(p[n][0], p[n][1] + d); for (let i = n - 1; i >= 0; i--) X.quadraticCurveTo((p[i][0] + p[i + 1][0]) / 2 + 3, Math.max(p[i][1], p[i + 1][1]) + h * 0.42 + d, p[i][0], p[i][1] + d); X.closePath(); };
    path(1.6); X.fillStyle = 'rgba(40,64,130,.5)'; X.fill(); path(0); X.fillStyle = fade(y - h * 0.7, y + h * 1.4, [0, '#ffffff'], [0.55, '#eef6ff'], [1, '#a9c6ee']); X.fill();
  },
  pine(x, y, h) {
    X.fillStyle = '#4a3436'; X.fillRect(x - h * 0.035, y - h * 0.14, h * 0.07, h * 0.16);
    for (let k = 0; k < 5; k++) { const t = y - h * (0.36 + k * 0.16), w = h * (0.3 - k * 0.05), b = y - h * (0.08 + k * 0.165); X.fillStyle = fadeX(x - w, x + w, [0, '#4f8a86'], [0.4, '#2f6670'], [1, '#183a52']); X.beginPath(); X.moveTo(x, t - h * 0.04); X.quadraticCurveTo(x - w * 0.4, b - h * 0.07, x - w, b); X.lineTo(x - w * 0.5, b + h * 0.012); X.lineTo(x - w * 0.2, b + h * 0.034); X.lineTo(x + w * 0.2, b + h * 0.02); X.lineTo(x + w * 0.6, b + h * 0.03); X.lineTo(x + w, b); X.quadraticCurveTo(x + w * 0.4, b - h * 0.07, x, t - h * 0.04); X.fill(); X.fillStyle = 'rgba(255,255,255,.92)'; X.beginPath(); X.moveTo(x + w * 0.05, t - h * 0.045); X.quadraticCurveTo(x - w * 0.42, b - h * 0.07, x - w, b); X.quadraticCurveTo(x - w * 0.66, b - h * 0.036, x - w * 0.5, b - h * 0.03); X.quadraticCurveTo(x - w * 0.3, b - h * 0.02, x - w * 0.14, b - h * 0.066); X.quadraticCurveTo(x + w * 0.1, b - h * 0.05, x + w * 0.24, b - h * 0.074); X.closePath(); X.fill(); }
  },
  pagoda(x) {
    const W = ['#5a3a48', '#a8584a', '#f0a070'], R = ['#28406e', '#46689e', '#8fb0dc']; X.save(); X.translate(x, 0); Heavens.steps(128, 2, 10, ['#5a6c94', '#9db4d6', '#e6f0fa']);
    for (let k = 0; k < 3; k++) {
      const y = -20 - k * 74, w = 78 - k * 21, e = w * 1.62; X.fillStyle = fadeX(-w, w, [0, W[1]], [0.3, W[2]], [1, W[0]]); X.fillRect(-w, y - 46, w * 2, 46); for (let i = -1; i <= 1; i++) { X.fillStyle = '#4a2030'; X.fillRect(i * w * 0.58 - 9, y - 38, 18, 38); X.fillStyle = fade(y - 34, y, [0, '#ffb84a'], [1, '#fff0b0']); X.fillRect(i * w * 0.58 - 6.4, y - 34, 12.8, 34); glow(X, '#ffcf6a', i * w * 0.58, y - 16, 24, 0.5); } X.fillStyle = 'rgba(30,10,40,.4)'; X.fillRect(-w, y - 46, w * 2, 8);
      X.fillStyle = fadeX(-e, e, [0, R[1]], [0.3, R[2]], [1, R[0]]); X.beginPath(); X.moveTo(-e, y - 50); X.quadraticCurveTo(-e * 0.6, y - 46, -w * 0.62, y - 78); X.lineTo(w * 0.62, y - 78); X.quadraticCurveTo(e * 0.6, y - 46, e, y - 50); X.lineTo(e * 0.96, y - 41); X.lineTo(-e * 0.96, y - 41); X.closePath(); X.fill(); X.fillStyle = fade(y - 80, y - 46, [0, '#ffffff'], [1, '#dcebfb']); X.beginPath(); X.moveTo(-e, y - 51); X.quadraticCurveTo(-e * 0.6, y - 49, -w * 0.62, y - 81); X.lineTo(w * 0.62, y - 81); X.quadraticCurveTo(e * 0.5, y - 54, e * 0.7, y - 54); X.quadraticCurveTo(e * 0.4, y - 48, e * 0.2, y - 62); X.quadraticCurveTo(0, y - 48, -e * 0.24, y - 60); X.quadraticCurveTo(-e * 0.5, y - 44, -e, y - 51); X.fill(); line(GOLD, 3, -e * 0.98, y - 43, e * 0.98, y - 43);
    }
    flat(GOLD, -6, -246, 0, -290, 6, -246); dot(GOLD, 0, -254, 9); dot('#fff0b8', -3, -257, 3); X.restore();
  },
  flags(x0, y0, x1, y1) { const at = q => [lerp(x0, x1, q), lerp(y0, y1, q) + Math.sin(q * Math.PI) * 26]; X.beginPath(); for (let i = 0; i <= 12; i++) X.lineTo(...at(i / 12)); X.lineWidth = 1.2; X.strokeStyle = '#6a6a90'; X.stroke(); for (let i = 1; i < 13; i++) { const [x, y] = at(i / 13); flat(['#3f7fe0', '#ffffff', '#e8483a', '#3fb070', '#ffc83a'][i % 5], x - 5, y, x + 6, y + 1, x + 5, y + 13, x - 7, y + 12); } },
  skin: {
    seed: 13, rock: ['#24406e', '#5c84b6', '#d4e8f8'], slab: ['#6d8db8', '#b2cae2', '#f6fbff'], trim: '#c8d6e6', top: ['#cfe2f4', '#ffffff'], lamps: [['#14406e', '#8fe0ff'], ['#7a4414', '#ffc46a'], ['#14406e', '#8fe0ff']],
    keel() { const r = dice(33); poly('#bfeaff', -17, 262, 0, 240, 17, 262, 10, 338, 0, 360, -10, 338); flat('#ffffff', -11, 264, 0, 247, 2, 346, -6, 332); glow(X, '#a8e6ff', 0, 300, 80, 0.7); for (let i = 0; i < 46; i++) { const x = -412 + i * 18.3 + r() * 6, l = 10 + r() * r() * 62, w = 2.4 + l * 0.07; X.fillStyle = fade(58, 58 + l, [0, 'rgba(236,250,255,.95)'], [0.6, 'rgba(160,216,246,.85)'], [1, 'rgba(210,242,255,.7)']); X.beginPath(); X.moveTo(x - w, 58); X.quadraticCurveTo(x - w * 0.4, 58 + l * 0.6, x, 58 + l); X.quadraticCurveTo(x + w * 0.5, 58 + l * 0.5, x + w, 58); X.fill(); line('rgba(255,255,255,.8)', 0.9, x - w * 0.4, 60, x - w * 0.1, 58 + l * 0.7); } },
    band() { carve(f => { for (let i = 0; i < 21; i++) { const x = -410 + i * 41, a = f || '#2a5fa8', b = f || '#d08a34'; if (Math.abs(x) < 36) continue; if (i % 2) { line(a, 2.8, x, 45, x, 24); X.beginPath(); X.moveTo(x - 7, 24); X.quadraticCurveTo(x - 7, 33, x, 33); X.quadraticCurveTo(x + 7, 33, x + 7, 24); X.lineWidth = 2.8; X.strokeStyle = a; X.stroke(); flat(a, x - 9.6, 27, x - 7, 20, x - 4.4, 27); flat(a, x + 9.6, 27, x + 7, 20, x + 4.4, 27); flat(a, x - 2.8, 26, x, 18, x + 2.8, 26); } else { flat(b, x - 9, 23, x + 9, 23, x + 1.6, 33, x + 9, 43, x - 9, 43, x - 1.6, 33); line(f || '#8a4a1a', 1.8, x - 9, 27, x + 9, 27, x + 9, 39, x - 9, 39); } } }); },
    tiles() { const r = dice(7); for (let i = 0; i < 60; i++) { X.globalAlpha = 0.3; X.fillStyle = r() < 0.6 ? '#ffffff' : '#9fc0e6'; X.beginPath(); X.ellipse(r() * 840 - 420, r() * 15 - 8, 10 + r() * 26, 1.4 + r() * 1.8, 0, 0, TAU); X.fill(); } X.globalAlpha = 1; },
    mark() { ball('#c8d6e6', 0, 34, 32); X.save(); X.beginPath(); X.arc(0, 34, 25, 0, TAU); X.clip(); X.fillStyle = fade(8, 60, [0, '#3f7fd0'], [1, '#142a66']); X.fillRect(-26, 8, 52, 52); for (const y of [21, 28, 35]) line('rgba(255,255,255,.85)', 3, -20, y + 3, 0, y, 20, y + 3); X.restore(); glow(X, '#ff9a3a', 0, 32, 26, 0.8); X.beginPath(); X.moveTo(0, 14); X.quadraticCurveTo(13, 32, 0, 50); X.quadraticCurveTo(-13, 32, 0, 14); X.fillStyle = '#fff6e6'; X.fill(); X.lineWidth = 1.8; X.strokeStyle = '#8a2a1a'; X.stroke(); dot('#e8481e', 0, 32, 6); dot('#ffd23f', 0, 32, 3); dot('#2a0d18', 0, 32, 1.5); },
    end(s) { ball('#c8d6e6', s * 424, 30, 18); X.save(); X.translate(s * 424, 30); X.beginPath(); X.arc(0, 0, 12, 0.6, 2.54); X.quadraticCurveTo(0, 11, Math.cos(0.6) * 12, Math.sin(0.6) * 12); X.fillStyle = '#2a5fa8'; X.fill(); X.restore(); },
    over() { Snow.drift(-437, -36, 7, 11, 91); Snow.drift(36, 437, 7, 11, 92); Snow.drift(-50, 50, 6, 7, 93); }
  }
};

/* ---- 4: Atlantis ---- */
const Sea = {
  city() {
    const W = ['#1d6a8a', '#3a98ac', '#8fe0d4'], b = (x, w, h) => { X.fillStyle = fadeX(x - w, x + w, [0, W[1]], [0.3, W[2]], [1, W[0]]); X.fillRect(x - w, -h, w * 2, h + 40); }, arcs = (x, w, y, n) => { for (let i = 0; i < n; i++) { const q = x - w + ((i + 0.5) * 2 * w) / n; X.fillStyle = 'rgba(10,70,104,.75)'; X.beginPath(); X.moveTo(q - (w / n) * 0.55, y); X.lineTo(q - (w / n) * 0.55, y - 26); X.quadraticCurveTo(q, y - 44, q + (w / n) * 0.55, y - 26); X.lineTo(q + (w / n) * 0.55, y); X.fill(); glow(X, '#b8fff0', q, y - 14, 15, 0.5); } };
    for (const [x, w, h, d] of [[-700, 40, 120, 38], [-600, 58, 170, 54], [-480, 44, 230, 42], [-370, 60, 150, 0], [-270, 40, 190, 40], [700, 40, 130, 38], [610, 60, 180, 56], [490, 42, 240, 40], [380, 60, 150, 0], [280, 42, 196, 40]]) { b(x, w, h); arcs(x, w, 10, 3); if (h > 160) arcs(x, w, -h + 60, 3); if (d) dome(x, -h, d, W, '#e8d088'); else { pathPoly([x - w - 10, -h, x, -h - 44, x + w + 10, -h]); X.fill(); } }
    X.fillStyle = fadeX(-190, 190, [0, W[1]], [0.3, W[2]], [1, W[0]]); for (let i = 0; i < 5; i++) X.fillRect(-190 + i * 22, 20 - i * 26, 380 - i * 44, 28); statue('poseidon', 0, -84, 330, 1, 'thrustUp', '#8fe0d0', '#2f98b0', 0.34); for (const s of [-1, 1]) for (let i = 0; i < 2; i++) column(s * (128 + i * 40), -30 + i * 40, 9, 150 - i * 30, W);
    X.globalCompositeOperation = 'source-atop'; X.fillStyle = fade(-460, 60, [0, 'rgba(60,176,190,.3)'], [1, 'rgba(16,96,140,.72)']); X.fillRect(-950, -520, 1900, 660); X.globalCompositeOperation = 'source-over';
  },
  fish(c, t) {
    for (const [n, y0, v, col, s] of [[9, -150, 0.9, '#ffd45c', 1], [7, 40, -0.7, '#ff8a6a', 1.2], [6, -40, 0.55, '#d8f4ff', 0.8]]) for (let i = 0; i < n; i++) {
      const [a, b, q] = SPECKS[i + (n === 9 ? 0 : 20)], x = (((t * v * (0.9 + q * 0.12) + a * 190 + 400) % 1700) + 1700) % 1700 - 850, y = y0 + (b - 0.5) * 90 + Math.sin(t * 0.03 + i) * 7, w = Math.sin(t * 0.24 + i * 2) * 3; c.save(); c.translate(x, y); c.scale((v < 0 ? -1 : 1) * s, s); c.fillStyle = 'rgba(10,50,90,.45)'; c.beginPath(); c.ellipse(0, 1.4, 11, 5.6, 0, 0, TAU); c.fill(); c.fillStyle = col; c.beginPath(); c.ellipse(0, 0, 10.4, 4.8, 0, 0, TAU); c.fill(); c.beginPath(); c.moveTo(-8, 0); c.lineTo(-16, -5.4 + w); c.lineTo(-14, w * 0.6); c.lineTo(-16, 5.4 + w); c.fill(); c.fillStyle = 'rgba(255,255,255,.65)'; c.beginPath(); c.ellipse(1, -2, 6.4, 1.3, 0, 0, TAU); c.fill(); c.fillStyle = '#10203a'; c.beginPath(); c.arc(6.4, -0.8, 1.2, 0, TAU); c.fill(); c.restore();
    }
  },
  kelp(c, t) {
    for (let i = 0; i < 22; i++) {
      const [a, b, q] = SPECKS[i + 40], x = (i % 2 ? 1 : -1) * (470 + a * 420), h = 110 + b * 170, y = 480, at = k => [x + Math.sin(t * 0.016 + i + k * 2.4) * 34 * k * (0.7 + q), y - h * k], L = [], R = []; for (let k = 0; k <= 8; k++) { const [u, v] = at(k / 8), w = 9 * (1 - k / 8.4) * (k % 2 ? 1.35 : 0.8); L.push([u - w, v]); R.unshift([u + w, v]); }
      c.beginPath(); for (const p of L.concat(R)) c.lineTo(p[0], p[1]); c.closePath(); c.fillStyle = ['#0f5a52', '#17705a', '#0c4a58'][i % 3]; c.fill(); c.beginPath(); for (let k = 0; k <= 8; k++) c.lineTo(...at(k / 8)); c.lineWidth = 1.6; c.strokeStyle = 'rgba(150,240,190,.35)'; c.stroke();
    }
  },
  skin: {
    seed: 14, rock: ['#0b3246', '#2c7482', '#b4e6c8'], slab: ['#4c9698', '#a6ddcd', '#f4fff8'], trim: '#dcbc72', top: ['#dcc890', '#fff6d2'], lamps: [['#0a4a5c', '#7ff0ff'], ['#6a2a5c', '#ffb0e8'], ['#0a4a5c', '#7ff0ff']],
    keel() { for (const [x, y, s, col, d] of [[-318, 104, 20, '#ff7a8a', 40], [-190, 170, 17, '#f0a040', 24], [-84, 232, 14, '#c86ad8', 14], [314, 104, 20, '#ff9ac0', -40], [196, 170, 18, '#ff8a5a', -22], [92, 230, 13, '#f0a040', -12]]) coral(x, y, s, col, 60 + Math.abs(x), d); ball('#ffe6f4', 0, 318, 16); glow(X, '#bffff4', 0, 318, 70, 0.7); for (const [x, y, r] of [[-250, 126, 5], [-236, 132, 3.6], [246, 130, 5], [262, 122, 3.4], [-60, 200, 4], [66, 196, 4.6]]) ball('#f4ece0', x, y, r); },
    band() { carve(f => { X.lineWidth = 3.4; X.strokeStyle = f || '#1f6f9a'; for (let i = 0; i < 31; i++) { const x = -424 + i * 27.4; if (x > -52 && x < 32) continue; X.beginPath(); X.moveTo(x, 43); X.bezierCurveTo(x + 9, 43, x + 5, 24, x + 17, 24); X.bezierCurveTo(x + 28, 25, x + 26, 38, x + 18, 37); X.bezierCurveTo(x + 13, 36, x + 14, 31, x + 18, 31); X.stroke(); } }); },
    tiles() { const r = dice(9); for (let i = 0; i < 26; i++) { X.globalAlpha = 0.45; const x = r() * 840 - 420, y = r() * 13 - 7; line('#b89a5c', 1, x, y, x + 12 + r() * 20, y + r() * 1.6); } X.globalAlpha = 1; for (let i = 0; i < 40; i++) dot(r() < 0.5 ? '#ffffff' : '#c0a468', r() * 840 - 420, r() * 14 - 8, 0.9); },
    mark() { ball('#dcbc72', 0, 34, 32); X.save(); X.beginPath(); X.arc(0, 34, 25, 0, TAU); X.clip(); X.fillStyle = fade(8, 60, [0, '#2fb0b8'], [1, '#0a4a6c']); X.fillRect(-26, 8, 52, 52); X.restore(); const T = '#ffe08a'; carve(f => { const q = f || T; line(q, 3.6, 0, 55, 0, 22); X.beginPath(); X.moveTo(-12, 20); X.quadraticCurveTo(-12, 36, 0, 36); X.quadraticCurveTo(12, 36, 12, 20); X.lineWidth = 3.6; X.strokeStyle = q; X.stroke(); for (const x of [-12, 0, 12]) flat(q, x - 4, x ? 24 : 22, x, x ? 13 : 10, x + 4, x ? 24 : 22); }); },
    end(s) { ball('#dcbc72', s * 424, 30, 18); X.save(); X.translate(s * 424, 41); for (let i = -4; i <= 4; i++) leaf(i % 2 ? '#ffc0d0' : '#fff0ea', 0, 0, -90 + i * 21, 22, 5); X.restore(); ball('#ffffff', s * 424, 38, 4.4); coral(s * 438, 60, 11, s < 0 ? '#ff7a8a' : '#f0a040', 77 + s, s * -70, 24); },
    hang(w) { for (const [x, s, col, d] of [[-0.62, 13, '#ff7a8a', 24], [-0.24, 11, '#f0a040', 8], [0.2, 12, '#c86ad8', -6], [0.6, 14, '#ff9ac0', -22]]) coral(x * w, 13, s, col, 80 + s, d); glow(X, '#7ff0ff', 0, 34, 60, 0.3); }
  }
};

/* ---- 5: Amaravati, the garden city of Indra ---- */
const Garden = {
  skyline() { const W = ['#8fb4d4', '#c4def0', '#ffffff']; for (const [x, w, h, d] of [[-560, 44, 110, 40], [-470, 34, 170, 32], [-390, 50, 90, 46], [420, 48, 100, 44], [510, 34, 180, 32], [590, 46, 120, 42], [-40, 60, 120, 56], [-130, 30, 160, 28], [50, 30, 160, 28]]) { X.fillStyle = fadeX(x - w, x + w, [0, W[1]], [0.3, W[2]], [1, W[0]]); X.fillRect(x - w, -h, w * 2, h + 60); for (let i = -1; i <= 1; i++) { X.fillStyle = 'rgba(90,130,180,.4)'; X.beginPath(); X.moveTo(x + i * w * 0.6 - 6, -h + 50); X.lineTo(x + i * w * 0.6 - 6, -h + 26); X.quadraticCurveTo(x + i * w * 0.6, -h + 12, x + i * w * 0.6 + 6, -h + 26); X.lineTo(x + i * w * 0.6 + 6, -h + 50); X.fill(); } dome(x, -h, d, ['#c8a86a', '#f0d490', '#fffbe0'], '#f0d490'); } X.globalCompositeOperation = 'source-atop'; X.fillStyle = fade(-300, 60, [0, 'rgba(170,216,246,.34)'], [1, 'rgba(236,246,250,.7)']); X.fillRect(-950, -440, 1900, 560); X.globalCompositeOperation = 'source-over'; },
  turf(x0, x1, y, n, seed, hang = 17) {
    const r = dice(seed); X.fillStyle = fade(y - 6, y + 12, [0, '#c0ea7a'], [0.5, '#6fb046'], [1, '#3a7a3c']); X.beginPath(); X.moveTo(x0, y - 3); X.lineTo(x1, y - 3); let x = x1; while (x > x0) { const q = 7 + r() * 9; X.quadraticCurveTo(x - q * 0.5, y + 5 + r() * hang, x - q, y + 4); x -= q; } X.closePath(); X.fill();
    for (let i = 0; i < n; i++) { const q = lerp(x0, x1, r()), up = r() < 0.4, l = 4 + r() * 8; line(['#3f8a3c', '#8fd05a', '#d0f08a'][i % 3], 1.3, q, y + 1, q + (r() - 0.5) * 6, up ? y - 3 - l * 0.6 : y + 1 + l); }
    for (let i = 0; i < n / 7; i++) { const q = lerp(x0, x1, r()), z = y + r() * 6 - 2, col = ['#ff7ab0', '#ffffff', '#ffd23f', '#ff8a4a'][i % 4]; for (let k = 0; k < 5; k++) dot(col, q + Math.cos((k * TAU) / 5) * 2, z + Math.sin((k * TAU) / 5) * 2, 1.5); dot('#ffb020', q, z, 1.1); }
  },
  vine(x, y, l, seed) { const r = dice(seed), p = q => [x + Math.sin(q * 5 + seed) * 7, y + q * l]; X.beginPath(); for (let i = 0; i <= 10; i++) X.lineTo(...p(i / 10)); X.lineWidth = 2.2; X.strokeStyle = '#2f6a34'; X.stroke(); for (let i = 1; i < l / 7; i++) { const [a, b] = p((i * 7) / l), s = i % 2 ? 1 : -1; leaf(r() < 0.5 ? '#6fbf4c' : '#9ade66', a, b, 90 - s * (40 + r() * 30), 9 + r() * 4, 3); if (i % 4 === 2) { for (let k = 0; k < 5; k++) dot('#ff9ac8', a + s * 3 + Math.cos((k * TAU) / 5) * 2.6, b + Math.sin((k * TAU) / 5) * 2.6, 2); dot('#ffe08a', a + s * 3, b, 1.5); } } },
  palace(x) {
    const W = ['#b89a98', '#f0dccb', '#ffffff'], G = ['#a8681e', '#f0b43c', '#fff2b8'], arch = (q, y, w, h) => { X.fillStyle = '#7a4a6a'; X.beginPath(); X.moveTo(q - w, y); X.lineTo(q - w, y - h * 0.6); X.quadraticCurveTo(q - w * 0.8, y - h * 0.86, q, y - h); X.quadraticCurveTo(q + w * 0.8, y - h * 0.86, q + w, y - h * 0.6); X.lineTo(q + w, y); X.fill(); X.save(); X.clip(); glow(X, '#ffcf7a', q, y - h * 0.2, h * 0.8, 0.95); X.restore(); X.lineWidth = 2; X.strokeStyle = '#d89a3a'; X.stroke(); };
    X.save(); X.translate(x, 0); Heavens.steps(214, 2, 10, W); const box = (q, y, w, h) => { X.fillStyle = fadeX(q - w, q + w, [0, W[1]], [0.3, W[2]], [1, W[0]]); X.fillRect(q - w, y - h, w * 2, h); X.fillStyle = fade(y - h, y, [0, 'rgba(120,60,100,0)'], [1, 'rgba(120,60,100,.2)']); X.fillRect(q - w, y - h, w * 2, h); X.fillStyle = '#e8a83a'; X.fillRect(q - w - 3, y - h - 5, w * 2 + 6, 6); X.fillStyle = '#d0586a'; X.fillRect(q - w, y - h + 5, w * 2, 5); };
    box(-150, -20, 34, 168); box(150, -20, 34, 168); dome(-150, -193, 33, G); dome(150, -193, 33, G); box(0, -20, 118, 104); box(0, -124, 82, 66); box(0, -190, 50, 40); dome(0, -235, 56, G); for (const s of [-1, 1]) { dome(s * 66, -195, 17, G); dome(s * 100, -129, 17, G); arch(s * 150, -20, 13, 56); arch(s * 150, -112, 11, 44); arch(s * 78, -20, 15, 62); arch(s * 44, -130, 11, 40); } arch(0, -20, 27, 86); arch(0, -130, 13, 44); arch(0, -194, 10, 28);
    for (const [q, y] of [[0, -386], [-150, -282], [150, -282]]) { line('#a8681e', 2, q, y + 8, q, y - 22); flat('#ff5a7a', q, y - 22, q + 34, y - 16, q + 20, y - 11, q + 33, y - 5, q, y - 8); } X.restore();
  },
  tree(x, y, h) {
    X.save(); X.translate(x, y); X.beginPath(); X.moveTo(-26, 0); X.bezierCurveTo(-8, -h * 0.2, -22, -h * 0.3, -h * 0.26, -h * 0.5); X.lineTo(-h * 0.2, -h * 0.54); X.quadraticCurveTo(-8, -h * 0.4, 0, -h * 0.42); X.quadraticCurveTo(14, -h * 0.46, h * 0.2, -h * 0.6); X.lineTo(h * 0.25, -h * 0.55); X.bezierCurveTo(20, -h * 0.3, 10, -h * 0.2, 28, 0); X.closePath(); X.fillStyle = fadeX(-30, 30, [0, '#a87a5a'], [0.4, '#7a4e40'], [1, '#3e2430']); X.fill(); for (const q of [-8, 0, 9]) line('rgba(40,16,30,.4)', 2, q, -4, q * 0.6, -h * 0.34);
    const r = dice(23), P = []; for (let i = 0; i < 26; i++) { const a = r() * TAU, d = Math.sqrt(r()); P.push([Math.cos(a) * d * h * 0.42, -h * 0.7 + Math.sin(a) * d * h * 0.27, h * (0.1 + r() * 0.07)]); }
    for (const [k, col] of [[0, '#a8406e'], [1, '#e8709c'], [2, '#ffa6c6'], [3, '#ffe0ec']]) for (const [a, b, q] of P) dot(col, a - k * q * 0.16, b - k * q * 0.2, q * (1 - k * 0.24)); for (let i = 0; i < 170; i++) { const [a, b, q] = P[i % 26], z = r() * TAU, d = r() * q; X.globalAlpha = 0.9; dot(i % 3 ? '#fff0f6' : '#ff84ae', a + Math.cos(z) * d, b + Math.sin(z) * d, 1.8 + r() * 1.6); } X.globalAlpha = 1; X.restore();
  },
  skin: {
    seed: 15, rock: ['#4a3230', '#94704e', '#e8cc9a'], slab: ['#c8b2a4', '#f4e8da', '#ffffff'], trim: GOLD, top: ['#79b84a', '#c8ee8a'], lamps: [['#8a2a5a', '#ffb0e0'], ['#8a5c1a', '#ffe08a'], ['#2a5a8a', '#a8e0ff']],
    keel() { for (const [x, l] of [[-396, 62], [-350, 40], [-262, 52], [-188, 34], [-112, 46], [116, 40], [192, 52], [266, 36], [352, 56], [398, 44]]) Garden.vine(x, 60, l, 40 + Math.abs(x) % 37); poly('#ffb0e0', -13, 268, 0, 250, 13, 268, 8, 332, 0, 348, -8, 332); flat('#fff0fa', -8, 270, 0, 256, 1, 338, -5, 326); glow(X, '#ffb0e0', 0, 300, 72, 0.7); },
    band() { carve(f => { for (let i = 0; i < 24; i++) { const x = -402 + i * 35; if (Math.abs(x) < 38) continue; if (i % 2) { for (const [d, l] of [[-155, 8], [-25, 8], [-125, 11], [-55, 11], [-90, 13]]) c0(x, 40, d, l, f || (d === -90 ? '#ffd0e2' : '#e8547e')); line(f || '#e8547e', 2, x - 12, 41.6, x + 12, 41.6); } else { for (const [rx, ry, col] of [[10, 12, '#2f9a6a'], [7.6, 9.4, '#f0c04a'], [5.4, 6.6, '#2a5fc0'], [2.8, 3.4, '#141040']]) { X.fillStyle = f || col; X.beginPath(); X.ellipse(x, 33 + (12 - ry) * 0.3, rx, ry, 0, 0, TAU); X.fill(); if (f) break; } } } }); },
    tiles() { const r = dice(10); for (let i = 0; i < 260; i++) { const x = r() * 850 - 425, y = r() * 15 - 7; line(['#5f9e3c', '#dcf8a0', '#8fd05a'][i % 3], 1, x, y, x + r() * 4 - 2, y - 3 - r() * 2); } },
    mark() { ball(GOLD, 0, 34, 32); X.save(); X.beginPath(); X.arc(0, 34, 25, 0, TAU); X.clip(); X.fillStyle = fade(8, 60, [0, '#5ab4ff'], [1, '#2a4a9c']); X.fillRect(-26, 8, 52, 52); X.restore(); glow(X, '#fff0a0', 0, 34, 26, 0.7); X.save(); X.translate(0, 34); X.rotate(0.7); for (const s of [-1, 1]) { X.save(); X.scale(1, s); for (const a of [-9, 9]) { X.beginPath(); X.moveTo(0, 5); X.quadraticCurveTo(a * 1.3, 9, a * 0.9, 17); X.quadraticCurveTo(a * 0.3, 20, 0, 22); X.lineWidth = 3.4; X.strokeStyle = '#8a5414'; X.stroke(); X.lineWidth = 1.9; X.strokeStyle = '#ffe9a0'; X.stroke(); } flat('#fff3c0', -2.4, 4, 0, 24, 2.4, 4); X.restore(); } ball(GOLD, 0, 0, 5.4); X.restore(); },
    end(s) { ball(GOLD, s * 424, 30, 18); for (const [a, l] of [[-150, 13], [-30, 13], [-120, 16], [-60, 16], [-90, 19]]) leaf(a === -90 ? '#fff0c8' : s < 0 ? '#ffb84a' : '#ff8fa8', s * 424, 41, a, l, 6); },
    over() { Garden.turf(-436, 436, 6, 330, 24, 9); },
    hang(w, n) { for (let i = -2; i <= 2; i++) Garden.vine(i * w * 0.38, 14, 34 - Math.abs(i) * 7 + (n + i) % 3 * 5, 50 + i + n * 7); }, cover(w, n) { Garden.turf(-w - 1, w + 1, 4, 70, 60 + n, 7); }
  }
};

const ARENAS = [
  { id: 'heavens', name: 'The heavens', skin: Heavens.skin, light: { rim: '#ffdf9e', rimA: 0.8, x: 0.8, y: -0.6, top: 'rgba(255,232,190,.14)', low: 'rgba(52,16,96,.2)' },
    plats: [{ x1: -356, x2: -146, y: -150, pass: true }, { x1: 146, x2: 356, y: -150, pass: true }, { x1: -108, x2: 108, y: -300, pass: true }],
    make(S, P) {
      P.sky = S.sky([[0, '#071022'], [0.22, '#0d2444'], [0.44, '#1d5474'], [0.6, '#4f8c98'], [0.72, '#e7a283'], [0.84, '#ffcf9c'], [1, '#fff0d2']], c => {
        c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 34; i++) { const s = i / 33, x = lerp(-40, 1000, s), y = lerp(270, -10, s) + Math.sin(s * 9) * 26; glow(c, pick(['#2a6f9e', '#1f8f9a', '#b8657a', '#d9895f']), x + rnd(-30, 30), y + rnd(-34, 34), rnd(60, 130), rnd(0.06, 0.16)); }
        for (let i = 0; i < 620; i++) { const s = Math.random(), x = s * 960, y = lerp(262, -4, s) + Math.sin(s * 9) * 26 + (rnd() + rnd() + rnd() - 1.5) * 76; c.fillStyle = `rgba(255,${Math.round(rnd(225, 255))},${Math.round(rnd(205, 255))},${rnd(0.08, 0.6).toFixed(2)})`; const r = rnd(0.4, 1.15); c.fillRect(x, y, r, r); }
      });
      P.ringA = S.paint(520, 520, 260, 260, c => Heavens.petalRing(c), 1.5); P.ringB = S.paint(400, 400, 200, 200, c => Heavens.keyRing(c), 1.5); P.core = S.paint(300, 300, 150, 150, c => Heavens.sun(c), 1.5);
      const mist = q => S.paint(620, 760, 310, 500, c => { Heavens[q](); c.globalCompositeOperation = 'source-atop'; c.fillStyle = fade(-420, 200, [0, 'rgba(110,160,190,.2)'], [1, 'rgba(180,170,190,.34)']); c.fillRect(-620, -800, 1300, 1500); }, 1.7); P.left = mist('greek'); P.right = mist('hindu');
      S.starfield(); S.cloudBanks(P, ['#7f9fc0', '#c9cfe0', '#fbe6da'], ['#c98a86', '#f6c3a8', '#fff0df']);
    },
    back(S, P, c, at, t) {
      at(0.05, () => S.drawStars(c, t));
      at(0.12, () => { c.save(); c.translate(0, -70); c.globalCompositeOperation = 'lighter'; c.globalAlpha = 0.5; c.drawImage(glowSprite('#ffb27a'), -470, -470, 940, 940); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; for (const [s, v] of [[P.ringA, 0.0011], [P.ringB, -0.0017], [P.core, 0.0006]]) { c.save(); c.rotate(t * v); S.put(c, s, 0, 0, 1.16); c.restore(); } c.restore(); });
      at(0.34, () => S.drawClouds(P, c, 0.34, 0.8)); at(0.4, () => { S.put(c, P.left, -470, 78 + Math.sin(t * 0.011) * 6); S.put(c, P.right, 470, 84 + Math.sin(t * 0.0095 + 2) * 6); }); at(0.5, () => S.drawClouds(P, c, 0.5));
    },
    near(S, P, c, t) { for (const s of [-1, 1]) fire(c, s * 392, 128, 0.72, '#ff8a2e', t); },
    front(S, P, c, at) { at(0.86, () => S.drawClouds(P, c, 0.86, 0.93)); }
  },
  { id: 'underworld', name: 'The underworld', skin: Hell.skin, light: { rim: '#ff9a52', rimA: 0.8, x: 0.7, y: 0.5, top: 'rgba(110,60,170,.2)', low: 'rgba(255,84,24,.26)' },
    plats: [{ x1: -392, x2: -172, y: -165, pass: true }, { x1: 172, x2: 392, y: -165, pass: true }],
    make(S, P) {
      P.sky = S.sky([[0, '#06030d'], [0.3, '#170a28'], [0.5, '#3a0f30'], [0.64, '#86281f'], [0.75, '#f07a30'], [0.84, '#b23314'], [1, '#22060c']], c => { const r = dice(3); for (let i = 0; i < 46; i++) glow(c, ['#2c123c', '#5a1a30', '#100618', '#3a1040'][i % 4], r() * 960, r() * 330, 70 + r() * 110, 0.34); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 9; i++) glow(c, '#ff6a24', 60 + i * 105 + r() * 40, 400 + r() * 30, 90 + r() * 60, 0.3); });
      P.far = S.paint(1800, 620, 900, 470, () => { ridge(-900, 900, 60, 250, 120, ['#4a2036', '#1c0c22', '#c2441c'], 21); Hell.palace(); X.globalCompositeOperation = 'source-atop'; X.fillStyle = fade(-330, 60, [0, 'rgba(60,20,60,.18)'], [0.6, 'rgba(140,40,30,.2)'], [1, 'rgba(255,110,40,.62)']); X.fillRect(-900, -470, 1800, 620); }, 1.5);
      const isle = (fn, seed) => S.paint(660, 640, 330, 420, () => { fn(); crag([-250, 0, 250, 0, 214, 38, 160, 70, 130, 122, 60, 158, 12, 214, -40, 160, -104, 128, -130, 74, -212, 42], ['#12081a', '#33192e', '#6d3d48'], seed, 60, 0); X.globalCompositeOperation = 'source-atop'; X.fillStyle = fade(-260, 214, [0, 'rgba(70,20,70,.2)'], [0.5, 'rgba(90,20,30,.1)'], [1, 'rgba(255,90,30,.5)']); X.fillRect(-330, -420, 660, 640); }, 1.7), D = ['#1a0c20', '#4a2c44', '#a07a86'];
      P.left = isle(() => { statue('hades', 96, 3, 250, -1, 'slam', '#8a7890', '#5a1c2a', 0.24); column(-196, 2, 17, 190, D); column(-128, 2, 17, 118, D, true); column(-66, 2, 17, 62, D, true); X.save(); X.translate(-20, -8); X.rotate(1.4); column(0, 0, 14, 84, D, true); X.restore(); X.fillStyle = fadeX(-224, -94, [0, D[1]], [0.4, D[2]], [1, D[0]]); pathPoly([-224, -216, -100, -216, -112, -204, -128, -196, -150, -192, -224, -192]); X.fill(); }, 31);
      P.right = isle(() => { statue('mahishasura', -90, 3, 250, 1, 'slashSide', '#8a6a70', '#6a1c1c', 0.24); for (const s of [0, 1]) column(76 + s * 124, 2, 16, 206, D); X.fillStyle = fadeX(40, 236, [0, D[1]], [0.3, D[2]], [1, D[0]]); X.beginPath(); X.moveTo(34, -238); X.quadraticCurveTo(138, -214, 242, -238); X.lineTo(232, -206); X.quadraticCurveTo(138, -190, 44, -206); X.fill(); X.fillRect(52, -190, 172, 13); for (let i = 0; i < 6; i++) { const x = 68 + i * 28; line('#7a5a3a', 2, x, -178, x, -166); dot('#c98a3a', x, -160, 6); dot('#ffd890', x - 2, -162, 2); } skull(138, -218, 2.1); }, 32);
      P.lava = S.paint(1000, 230, 0, 0, () => { X.fillStyle = fade(0, 230, [0, '#ffe08a'], [0.05, '#ff9a34'], [0.3, '#e84a16'], [1, '#5a0c0e']); X.fillRect(0, 0, 1000, 230); const r = dice(9); for (let i = 0; i < 90; i++) { const q = r(), y = 6 + q * q * 210, k = 0.3 + (y / 210) * 1.5, x = r() * 1000, w = (30 + r() * 50) * k, h = (4 + r() * 6) * k; for (const o of [-1000, 0, 1000]) { flat('#3a0a10', x + o - w, y, x + o - w * 0.5, y - h, x + o + w * 0.4, y - h * 0.8, x + o + w, y + h * 0.1, x + o + w * 0.5, y + h, x + o - w * 0.6, y + h * 0.8); flat('#7a2018', x + o - w, y, x + o - w * 0.5, y - h, x + o + w * 0.4, y - h * 0.8, x + o + w, y + h * 0.1, x + o + w * 0.2, y - h * 0.3, x + o - w * 0.5, y - h * 0.2); } } }, 1.2);
      P.fall = S.paintFall(66, 300, ['#a01c10', '#ff8a26', '#fff0a0'], 5); P.roof = S.paint(2000, 330, 1000, 0, () => { const r = dice(17); for (let k = 0; k < 2; k++) for (let x = -1000; x < 1000; x += 34 + r() * 40) { const w = 26 + r() * 46, h = (k ? 60 : 120) + r() * (k ? 90 : 200); flat(k ? '#0b0512' : '#1d0c26', x - w, 0, x - w * 0.4, h * 0.5, x, h, x + w * 0.3, h * 0.46, x + w, 0); if (!k) flat('#38182e', x - w * 0.9, 0, x - w * 0.4, h * 0.5, x, h, x - w * 0.1, h * 0.4, x - w * 0.3, 0); } }, 1.2);
      P.smoke = [0, 1, 2].map(i => S.paint(420, 170, 210, 120, c => S.paintCloud(c, i, ['#1c0a1c', '#3a1424', '#6a2424']), 1));
    },
    back(S, P, c, at, t) {
      at(0.12, () => { for (const [x, y, h, v] of [[-452, -150, 330, 1.5], [404, -110, 300, 1.7], [690, -190, 400, 1.4]]) { glow(c, '#ff6a24', x + 33, y + h * 0.7, 190, 0.35); S.drawFall(c, P.fall, x, y, h, v, t); } S.put(c, P.far, 0, 84); for (const s of [-1, 1]) { glow(c, '#4dffa0', s * 46, 84 - 152, 40 + Math.sin(t * 0.05) * 5, 0.9); glow(c, '#eafff0', s * 46, 84 - 152, 9, 1); } });
      at(0.3, () => S.put(c, P.roof, 0, -620)); at(0.32, () => { for (let k = -2; k < 2; k++) c.drawImage(P.lava.cv, k * 1000 + ((t * 0.35) % 1000), 172, 1001, 230); });
      at(0.4, () => { S.put(c, P.left, -500, 92 + Math.sin(t * 0.01) * 4); S.put(c, P.right, 500, 96 + Math.sin(t * 0.009 + 2) * 4); });
      at(0.5, () => { c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 7; i++) { const [a, b, q] = SPECKS[i], x = Math.sin(t * 0.004 * (0.6 + q) + a * TAU) * 620, y = -60 + b * 260 + Math.sin(t * 0.013 + i) * 34, k = 0.55 + 0.3 * Math.sin(t * 0.03 + i); glow(c, '#4dffb0', x, y, 34, k * 0.7); glow(c, '#4dffb0', x - Math.cos(t * 0.004 * (0.6 + q) + a * TAU) * 22, y + 8, 20, k * 0.5); glow(c, '#f0fff6', x, y, 9, k); } c.globalCompositeOperation = 'source-over'; });
      at(0.7, () => { for (let k = -2; k < 2; k++) c.drawImage(P.lava.cv, k * 1000 + 300 + ((t * 0.7) % 1000), 372, 1001, 260); });
    },
    near(S, P, c, t) { for (const p of STAGE.plats) for (const x of [p.x1 + 22, p.x2 - 22]) { c.lineCap = 'butt'; c.strokeStyle = INK; c.lineWidth = 9; c.setLineDash([]); c.beginPath(); c.moveTo(x, p.y - 4); c.lineTo(x, -900); c.stroke(); c.setLineDash([13, 5]); c.strokeStyle = '#8a7a78'; c.lineWidth = 6; c.stroke(); c.setLineDash([5, 13]); c.lineDashOffset = -13; c.strokeStyle = '#4c3e48'; c.lineWidth = 3.4; c.stroke(); c.setLineDash([]); c.lineDashOffset = 0; c.lineCap = 'round'; } embers(c, t, 34, 1300, 1000, 1, '#ff9a3a'); },
    front(S, P, c, at, t) { at(0.86, () => { for (let i = 0; i < 9; i++) { c.globalAlpha = 0.5; S.put(c, P.smoke[i % 3], ((i * 330 + t * 0.5) % 2970) - 1480, 505 + (i % 3) * 14, 2.1); } c.globalAlpha = 1; }); at(1.15, () => embers(c, t, 16, 1500, 1000, 1.7, '#ffb35a')); }
  },
  { id: 'kailash', name: 'Mount Kailash', skin: Snow.skin, light: { rim: '#e6f4ff', rimA: 0.85, x: 0.8, y: -0.6, top: 'rgba(214,234,255,.2)', low: 'rgba(44,60,140,.28)' }, plats: [],
    make(S, P) {
      P.sky = S.sky([[0, '#0a1236'], [0.24, '#1b3676'], [0.44, '#4877ba'], [0.6, '#9dbfe4'], [0.72, '#f3c3c6'], [0.84, '#ffe2cf'], [1, '#fff6ee']], c => { c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 150; i++) { const q = i / 149, x = q * 1000 - 20, y = 96 + Math.sin(q * 7) * 40 + Math.sin(q * 17) * 14, h = 90 + Math.sin(q * 11 + 2) * 50; c.fillStyle = fade(y - h, y + 26, [0, 'rgba(150,90,255,0)'], [0.4, 'rgba(110,120,255,.10)'], [0.8, 'rgba(70,255,190,.26)'], [1, 'rgba(70,255,190,0)']); c.fillRect(x, y - h, 7.5, h + 26); } });
      P.far = S.paint(1900, 640, 950, 520, () => { ridge(-940, 940, 40, 250, 150, ['#8fb0dc', '#5a7ab4', '#bcd2ee', '#eef6ff'], 41); Snow.peak(); ridge(-940, 940, 70, 150, 110, ['#a9c4e6', '#6d8cc2', '#dbe6f4', '#ffffff'], 42); }, 1.5);
      const isle = (fn, seed) => S.paint(660, 640, 330, 420, () => { fn(); crag([-250, 0, 250, 0, 214, 38, 160, 70, 130, 122, 60, 158, 12, 214, -40, 160, -104, 128, -130, 74, -212, 42], ['#2c4676', '#6385b6', '#d2e4f4'], seed, 60, 0); Snow.drift(-256, 256, 0, 15, seed); X.globalCompositeOperation = 'source-atop'; X.fillStyle = fade(-300, 214, [0, 'rgba(150,180,226,.1)'], [0.6, 'rgba(170,196,234,.12)'], [1, 'rgba(226,228,244,.6)']); X.fillRect(-330, -420, 660, 640); }, 1.7);
      P.left = isle(() => { Snow.pagoda(-30); Snow.pine(-208, 2, 128); Snow.pine(-168, 4, 84); Snow.pine(130, 4, 150); Snow.pine(182, 4, 104); Snow.flags(-104, -232, -226, -20); Snow.flags(46, -232, 226, -30); }, 51); P.right = isle(() => { Snow.pine(120, 2, 170); Snow.pine(190, 4, 120); Snow.pine(72, 4, 96); statue('shiva', -70, 4, 262, 1, 'slashUp', '#c4d2e4', '#b4c8e6', 0.2); Snow.pine(-214, 4, 110); }, 52);
      S.starfield(110); S.cloudBanks(P, ['#8fa9d0', '#cfdcf0', '#ffffff'], ['#b4a9cc', '#f0d6dc', '#ffffff'], 6);
    },
    back(S, P, c, at, t) {
      at(0.05, () => { S.drawStars(c, t); c.save(); c.translate(262, -232); c.rotate(-0.5); glow(c, '#e6f2ff', 0, 0, 190, 0.5); c.beginPath(); c.arc(0, 0, 56, 0.35 * Math.PI, 1.65 * Math.PI, false); c.quadraticCurveTo(-26, 0, Math.cos(0.35 * Math.PI) * 56, Math.sin(0.35 * Math.PI) * 56); c.fillStyle = '#fffdf2'; c.fill(); c.restore(); });
      at(0.14, () => S.put(c, P.far, 0, 150)); at(0.34, () => S.drawClouds(P, c, 0.34, 0.75)); at(0.4, () => { S.put(c, P.left, -500, 92); S.put(c, P.right, 500, 96); }); at(0.5, () => { S.drawClouds(P, c, 0.5); snowfall(c, t, 40, 1500, 900, 0.8); });
    },
    front(S, P, c, at, t) { at(0.86, () => S.drawClouds(P, c, 0.86, 0.95)); at(1.1, () => snowfall(c, t + 400, 44, 1700, 1000, 1.7)); }
  },
  { id: 'atlantis', name: 'Atlantis', skin: Sea.skin, light: { rim: '#a6fff0', rimA: 0.75, x: 0.35, y: -0.94, top: 'rgba(150,250,240,.24)', low: 'rgba(4,40,96,.4)' },
    plats: [{ x1: -132, x2: 132, y: -170, pass: true }],
    make(S, P) {
      P.sky = S.sky([[0, '#c8fff2'], [0.1, '#7fe6de'], [0.32, '#2cabbc'], [0.58, '#14709a'], [0.8, '#0b4472'], [1, '#062a50']], c => { c.globalCompositeOperation = 'lighter'; const r = dice(4); for (let i = 0; i < 60; i++) { c.globalAlpha = 0.1 + r() * 0.2; c.fillStyle = '#ffffff'; c.beginPath(); c.ellipse(r() * 960, r() * r() * 90, 30 + r() * 90, 2 + r() * 5, 0, 0, TAU); c.fill(); } c.globalAlpha = 1; glow(c, '#d8fff4', 480, -40, 420, 0.7); });
      P.far = S.paint(1900, 660, 950, 520, () => { ridge(-940, 940, 70, 190, 130, ['#3a9ab0', '#1f6f92', '#1a6a90'], 61); Sea.city(); }, 1.4);
      const isle = (fn, seed, q) => S.paint(700, 660, 350, 440, () => { fn(); crag([-250, 0, 250, 0, 214, 38, 160, 70, 130, 122, 60, 158, 12, 214, -40, 160, -104, 128, -130, 74, -212, 42], ['#0a3048', '#2a7080', '#9ad0b4'], seed, 60, 0); for (const [x, y, s, col, d] of q) coral(x, y, s, col, seed + Math.abs(x), d); X.globalCompositeOperation = 'source-atop'; X.fillStyle = fade(-320, 214, [0, 'rgba(60,190,200,.26)'], [0.6, 'rgba(24,120,160,.2)'], [1, 'rgba(8,60,110,.6)']); X.fillRect(-350, -440, 700, 660); }, 1.7), W = ['#1f6478', '#7fc0b8', '#eafff4'];
      P.left = isle(() => { column(-190, 3, 17, 214, W); column(-118, 3, 17, 214, W); column(-46, 3, 17, 214, W); column(26, 3, 17, 120, W, true); X.fillStyle = fadeX(-216, 0, [0, W[1]], [0.3, W[2]], [1, W[0]]); pathPoly([-222, -254, -20, -254, -34, -240, -26, -226, -222, -226]); X.fill(); X.save(); X.translate(150, -12); X.rotate(1.42); column(0, 0, 15, 108, W, true); X.restore(); }, 71, [[-236, 6, 30, '#ff7a8a', 170], [-150, 10, 22, '#f0a040', 180], [66, 8, 34, '#c86ad8', 186], [208, 6, 30, '#ff8a5a', 195], [120, 60, 20, '#ff9ac0', 150]]);
      P.right = isle(() => { dome(130, -110, 66, ['#1f6478', '#58b0b0', '#d6fff0'], '#e0c060'); X.fillStyle = fadeX(62, 198, [0, W[1]], [0.3, W[2]], [1, W[0]]); X.fillRect(62, -112, 136, 114); for (const x of [92, 130, 168]) { X.fillStyle = '#0f4a68'; X.beginPath(); X.moveTo(x - 12, 2); X.lineTo(x - 12, -56); X.quadraticCurveTo(x, -88, x + 12, -56); X.lineTo(x + 12, 2); X.fill(); glow(X, '#7ff0ff', x, -34, 26, 0.6); } statue('medusa', -96, 4, 196, 1, 'slashDown', '#a4d8c8', '#2a8aa4', 0.26); }, 72, [[-226, 6, 32, '#f0a040', 172], [-20, 10, 26, '#ff7a8a', 184], [40, 8, 20, '#c86ad8', 178], [226, 6, 34, '#ff9ac0', 194]]);
      P.bed = S.paint(1200, 260, 0, 40, () => { X.beginPath(); X.moveTo(0, 220); X.lineTo(0, 20); for (let x = 0; x <= 1200; x += 30) X.lineTo(x, 20 + Math.sin((x / 1200) * TAU * 3) * 9 + Math.sin((x / 1200) * TAU * 7) * 4); X.lineTo(1200, 220); X.closePath(); X.fillStyle = fade(0, 220, [0, '#8fc8a8'], [0.16, '#3f8f98'], [1, '#0a3a60']); X.fill(); const r = dice(8); for (let i = 0; i < 40; i++) { const y = 34 + r() * 150; X.globalAlpha = 0.3; line('#c8f0d0', 1.6, r() * 1140, y, r() * 60 + r() * 1080, y + r() * 4); } X.globalAlpha = 1; for (let i = 0; i < 13; i++) coral(50 + i * 92 + r() * 20, 26 + r() * 26, 14 + r() * 16, ['#e0708a', '#d89050', '#a868c0', '#e8a0b8'][i % 4], 90 + i); X.globalCompositeOperation = 'source-atop'; X.fillStyle = 'rgba(16,100,140,.42)'; X.fillRect(0, -40, 1200, 260); }, 1.2);
      P.whale = S.paint(420, 170, 210, 85, () => { X.fillStyle = fade(-60, 60, [0, '#2f8fb0'], [1, '#125a86']); X.beginPath(); X.moveTo(190, 2); X.bezierCurveTo(180, -46, 90, -58, 10, -44); X.bezierCurveTo(-60, -30, -120, -14, -160, -10); X.quadraticCurveTo(-188, -34, -206, -30); X.quadraticCurveTo(-196, -8, -182, 0); X.quadraticCurveTo(-200, 14, -204, 34); X.quadraticCurveTo(-176, 24, -156, 6); X.bezierCurveTo(-90, 30, -10, 52, 70, 50); X.bezierCurveTo(140, 48, 186, 36, 190, 2); X.fill(); X.beginPath(); X.moveTo(70, 40); X.quadraticCurveTo(40, 80, 4, 78); X.quadraticCurveTo(26, 60, 34, 38); X.fill(); for (let i = 0; i < 6; i++) line('rgba(200,255,244,.35)', 1.6, 180 - i * 4, 14 + i * 5, 80 - i * 6, 24 + i * 5); dot('#083a5c', 142, 2, 3.4); }, 1.2);
    },
    back(S, P, c, at, t) {
      at(0.1, () => { c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 8; i++) { const x = -640 + i * 180 + Math.sin(t * 0.004 + i * 1.7) * 60, w = 34 + (i % 3) * 22, g = c.createLinearGradient(0, -400, 0, 330); g.addColorStop(0, `rgba(210,255,240,${(0.2 + 0.1 * Math.sin(t * 0.011 + i * 2.1)).toFixed(3)})`); g.addColorStop(1, 'rgba(120,240,230,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(x - w * 0.5, -420); c.lineTo(x + w * 0.5, -420); c.lineTo(x + w * 1.7 - 150, 340); c.lineTo(x - w * 1.7 - 150, 340); c.fill(); } c.globalCompositeOperation = 'source-over'; });
      at(0.12, () => { const x = ((t * 0.32 + 900) % 2200) - 1100; c.globalAlpha = 0.75; S.put(c, P.whale, x, -190 + Math.sin(t * 0.006) * 22, 0.9); c.globalAlpha = 1; }); at(0.16, () => S.put(c, P.far, 0, 160)); at(0.3, () => Sea.fish(c, t));
      at(0.4, () => { S.put(c, P.left, -510, 96); S.put(c, P.right, 510, 100); }); at(0.5, () => { for (let k = -2; k < 2; k++) S.put(c, P.bed, k * 1200, 320); bubbles(c, t, 26, 1500, 900, 1); });
    },
    front(S, P, c, at, t) { at(0.9, () => { Sea.kelp(c, t); }); at(1.12, () => bubbles(c, t + 300, 18, 1700, 1000, 1.7)); }
  },
  { id: 'amaravati', name: 'Amaravati', skin: Garden.skin, light: { rim: '#fff6d0', rimA: 0.85, x: 0.8, y: -0.6, top: 'rgba(255,255,226,.2)', low: 'rgba(50,70,130,.2)' },
    plats: [{ x1: -112, x2: 112, y: -145, pass: true }, { x1: -396, x2: -214, y: -285, pass: true }, { x1: 214, x2: 396, y: -285, pass: true }],
    make(S, P) {
      P.sky = S.sky([[0, '#2470d4'], [0.34, '#62b4f2'], [0.6, '#bfe7fb'], [0.8, '#fff2d2'], [1, '#ffe2b2']], c => { glow(c, '#fffbe0', 700, 60, 330, 0.9); glow(c, '#ffffff', 700, 60, 90, 1); const r = dice(6); for (let i = 0; i < 40; i++) glow(c, '#ffffff', r() * 960, 120 + r() * 220, 40 + r() * 80, 0.16); });
      P.bow = S.paint(1200, 640, 600, 600, () => { ['#ff5a5a', '#ffa04a', '#ffe45a', '#6ae08a', '#5ab4ff', '#6a7aff', '#c07aff'].forEach((col, i) => { X.globalAlpha = 0.34; arcLine(col, 13, 0, 0, 560 - i * 12, Math.PI, TAU); }); X.globalAlpha = 1; X.globalCompositeOperation = 'destination-out'; X.fillStyle = fade(-420, 0, [0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,1)']); X.fillRect(-600, -600, 1200, 640); }, 1);
      P.far = S.paint(1900, 560, 950, 440, () => { ridge(-940, 940, 70, 170, 150, ['#b4dcf0', '#8abfe0', '#e8f4f4'], 81); Garden.skyline(); }, 1.4);
      const isle = (fn, seed) => S.paint(700, 680, 350, 460, () => { fn(0); crag([-250, 0, 250, 0, 214, 38, 160, 70, 130, 122, 60, 158, 12, 214, -40, 160, -104, 128, -130, 74, -212, 42], ['#5a4038', '#a07a5a', '#e8c89c'], seed, 60, 0); Garden.turf(-254, 254, 0, 200, seed); X.globalCompositeOperation = 'source-atop'; X.fillStyle = fade(-320, 214, [0, 'rgba(150,210,250,.16)'], [0.6, 'rgba(190,226,250,.12)'], [1, 'rgba(240,244,250,.55)']); X.fillRect(-350, -460, 700, 680); }, 1.7);
      P.left = isle(() => Garden.palace(-10), 91); P.right = isle(() => { statue('indra', -110, 3, 250, 1, 'thrustUp', '#e0b04a', '#ffe8b0', 0.14); Garden.tree(110, 4, 250); }, 92); P.fall = S.paintFall(40, 300, ['#8fd0f0', '#d6f2ff', '#ffffff'], 15);
      S.cloudBanks(P, ['#a4c8e6', '#e2f0fa', '#ffffff'], ['#c4d4ea', '#f6f0f2', '#ffffff'], 9);
    },
    back(S, P, c, at, t) {
      at(0.06, () => S.put(c, P.bow, -60, 190)); at(0.16, () => S.put(c, P.far, 0, 160)); at(0.34, () => S.drawClouds(P, c, 0.34, 0.9));
      at(0.4, () => { const a = 92 + Math.sin(t * 0.011) * 5, b = 96 + Math.sin(t * 0.0095 + 2) * 5; S.drawFall(c, P.fall, -500 - 206, a + 8, 330, 2.4, t); S.drawFall(c, P.fall, 500 + 150, b + 8, 330, 2.6, t); S.put(c, P.left, -500, a); S.put(c, P.right, 500, b); });
      at(0.5, () => { S.drawClouds(P, c, 0.5); petals(c, t, 22, 1500, 900, 1); });
    },
    front(S, P, c, at, t) { at(0.86, () => S.drawClouds(P, c, 0.86, 0.95)); at(1.1, () => petals(c, t + 500, 18, 1700, 1000, 1.7)); }
  }
];
