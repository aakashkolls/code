
/* ============================================================================
   9. THE PARTY: Roshni's paddle, her clothes, and the gods who come to dance when she calls
   ========================================================================== */
/* A pickleball: bright plastic with round holes. */
function pickle(x, y, r, turn = 0) {
  ball('#d9f23c', x, y, r); if (FLATART) return;
  X.save(); X.beginPath(); X.arc(x, y, r * 0.94, 0, TAU); X.clip(); X.translate(x, y); X.rotate(turn); for (const [a, q, k] of [[0, 0, 0.19], [0.3, 0.62, 0.17], [1.35, 0.62, 0.17], [2.4, 0.62, 0.17], [3.45, 0.62, 0.17], [4.5, 0.62, 0.17], [5.5, 0.62, 0.17]]) dot('#6f8a14', Math.cos(a) * r * q, Math.sin(a) * r * q, r * k); X.restore(); dot('#ffffff', x - r * 0.4, y - r * 0.46, r * 0.17);
}
/* A rose, seen from the front. */
function rose(x, y, r, col = '#ff4f86') { for (const a of [2.5, 3.6]) leaf('#3f9a4a', x, y, a / D2R, r * 1.7, r * 0.5); for (let i = 0; i < 5; i++) ball(col, x + Math.cos(i * 1.257 + 0.3) * r * 0.55, y + Math.sin(i * 1.257 + 0.3) * r * 0.55, r * 0.6); if (FLATART) return; dot(lt(col, 0.3), x, y, r * 0.56); for (const [q, a] of [[0.42, 0.2], [0.42, 2.3], [0.42, 4.4], [0.16, 1]]) arcLine(shadeOf(col), r * 0.13, x, y, r * q, a, a + 1.5); }
Arms.paddle = () => {
  grip('#2c2436', 9, '#ffffff'); X.beginPath(); X.moveTo(5, -2.6); X.quadraticCurveTo(9, -4, 11, -9); X.quadraticCurveTo(13, -13.4, 18, -13.6); X.lineTo(35, -13.2); X.quadraticCurveTo(42, -12.6, 42.4, -5); X.lineTo(42.4, 5); X.quadraticCurveTo(42, 12.6, 35, 13.2); X.lineTo(18, 13.6); X.quadraticCurveTo(13, 13.4, 11, 9); X.quadraticCurveTo(9, 4, 5, 2.6); X.closePath(); inked('#2fc4c0', [5, -13.6, 42.4, 13.6]); if (FLATART) return;
  X.beginPath(); X.moveTo(17, -10.4); X.lineTo(35, -10); X.quadraticCurveTo(39.2, -9.6, 39.4, -4); X.lineTo(39.4, 4); X.quadraticCurveTo(39.2, 9.6, 35, 10); X.lineTo(17, 10.4); X.closePath(); X.lineWidth = 1.5; X.strokeStyle = '#ffffff'; X.stroke(); star('#ffffff', 27.6, 0, 5, 3.2, 8, 0);
};
/* The wide, open smile she always wears. */
const bigSmile = lips => { if (MOOD && MOOD !== 'blink') return; const g = () => { X.beginPath(); X.moveTo(3, 6.9); X.quadraticCurveTo(7, 8.5, 10.7, 6.5); X.quadraticCurveTo(10.3, 10.7, 7.1, 11.1); X.quadraticCurveTo(3.8, 11, 3, 6.9); X.closePath(); }; g(); X.lineWidth = 1.15; X.strokeStyle = lips; X.stroke(); X.fillStyle = '#6a1626'; X.fill(); X.save(); g(); X.clip(); flat('#ffffff', 1, 5, 12, 5, 12, 8.6, 7, 9.7, 2, 8.8); X.restore(); };
dress('roshni', [50, 30, 24, 64], [14, 46, 17], {
  col: { skin: '#ae7149', hair: '#1a141c', hair2: '#3a2c38', cloth: '#d6245e', main: '#8f1642', trim: '#ffffff', lips: '#8e2a3e', rose: '#ff5a90' }, alt: { cloth: '#2a9ad0', main: '#1a5a8c', rose: '#ffd23a' },
  back(J, C) {
    /* long, soft waves that swing behind her */
    const s = swayOf(J, 30), at = (x, y) => { const q = clamp((y + 4) / 50, 0, 1); return [x - s * 0.95 * q + Math.sin(J.t * 0.06 + y * 0.09) * 1.5 * q, y - Math.abs(s) * 0.5 * q * q]; }, run = (...p) => { const o = []; for (let i = 0; i < p.length; i += 2) o.push(...at(p[i], p[i + 1])); return o; };
    atHead(J, () => {
      blob(C.hair, ...run(0, -15.6, -9, -14, -13.6, -5, -12.6, 6, -17.4, 15, -16.4, 25, -21.6, 34, -19.4, 44, -24.4, 53, -15.4, 51.6, -10.6, 56, -6.4, 49.4, -0.6, 51, -1, 41, 2.6, 32, -0.6, 22, 2, 10, 4, -4)); if (FLATART) return;
      for (const [w, p] of [[2.6, [-8.4, -8, -9.6, 6, -13.2, 18, -12.4, 28, -16.6, 40, -17.4, 48]], [2.2, [-3.4, 8, -7.4, 20, -5.8, 31, -9.4, 42, -10, 50]]]) crease(C.hair2, 1, w, ...run(...p));
    });
  },
  torso(J, C, B) {
    const T = B.torso; chest(C.cloth, T, B.sh, 6.4); crease(shadeOf(C.cloth), 1, 1.3, 6.4, -T * 0.3, 3.6, -T * 0.18, 5, -1);
    flat(C.skin, -5, -T * 1.06, -1.4, -T * 0.88, 1.6, -T * 0.83, 4.6, -T * 0.88, 7, -T * 1.06); rimmed(C.trim, 1.7, -5.4, -T * 1.05, -1.6, -T * 0.87, 1.6, -T * 0.81, 4.8, -T * 0.87, 7.4, -T * 1.05); if (FLATART) return;
    line(GOLD, 0.9, -3.4, -T * 1.03, 0.4, -T * 0.92, 1.8, -T * 0.9, 3.4, -T * 0.92, 5.6, -T * 1.03); dot(GOLD, 1.8, -T * 0.885, 1.2);
  },
  skirt(J, C, B) { for (const s of ['K', 'L']) shortsLeg(J, s, C.main, C.main, C.main); skirt(J, B, C.cloth, 0.8, { hem: C.trim, hemW: 2, flare: 7, w: 7.4 }); belt(J, B, C.main, 4); },
  leg: { shoe: '#ffffff', anklet: '#ffffff' }, arm: { band: GOLD, cuff: '#ffffff', cuff0: 0.64 },
  pauldron(J, C, side) { const s = J['s' + side], e = J['e' + side], c = side === 'B' ? shadeOf(C.cloth) : C.cloth; frame(s, Math.atan2(e[1] - s[1], e[0] - s[0]), () => { const L = Math.hypot(e[0] - s[0], e[1] - s[1]) * 0.36; X.beginPath(); X.moveTo(-1, -5.6); X.lineTo(L, -5.6); X.quadraticCurveTo(L + 1.6, 0, L, 5.4); X.lineTo(-1, 5.2); X.quadraticCurveTo(-6.4, 4, -6, 0); X.quadraticCurveTo(-6, -4.6, -1, -5.6); X.closePath(); outline(c); X.fillStyle = c; X.fill(); if (!FLATART) line(side === 'B' ? shadeOf(C.trim) : C.trim, 1.6, L - 0.4, -5, L + 0.6, 0, L - 0.4, 5); }); },
  maw: [7, 8.6, 0.9],
  head(J, C) {
    const s = swayOf(J, 12); face(C.skin, 0, { lash: true, calm: true, happy: true, brow: C.hair, iris: '#4a2a1c', mouth: false }); bigSmile(C.lips); if (!FLATART) { const a = X.globalAlpha; X.globalAlpha = a * 0.2; dot('#ff6a6a', 1.2, 4.8, 2.4); X.globalAlpha = a; }
    crop(J, C.hair, 'part'); tress(C.hair, [-7.4, -4, 96 + s, 27, 6.4, -5]); if (!FLATART) for (const p of [[-8.6, -7, -5.4, -13, 1, -15.4], [-2, -10.4, 3, -14.4, 9, -13]]) crease(C.hair2, 1, 1.5, ...p);
    ball(GOLD, -5.8, 6.6, 1.7); rose(-6.4, -9.4, 5.2, C.rose);
  },
  held(J, C, side) { if (side === 'A') { if (!J.o.empty) along(J.hA, J.P.w, Arms.paddle); } else frame(J.hB, 0, () => pickle(2, 1.6, 4.8, 0.4)); }
});

/* ---- the guests. Each has two dance steps, painted once and kept. ---- */
const PARTY = ['zeus', 'ganesha', 'thor', 'saaketh', 'bastet', 'hanuman'], partyPics = new Map(), PW = 190, PH = 190;
const DANCE = [{ t: 4, h: -6, a1: 112, a2: 34, w: 90, b1: -108, b2: -40, v: 90, l1: 24, l2: 8, k1: -20, k2: 6 }, { t: -7, h: 8, a1: 58, a2: 62, w: 60, b1: -34, b2: -96, v: 90, l1: 46, l2: 62, k1: -8, k2: 4 }];
function partyPic(i, k) {
  const key = i * 2 + k; let v = partyPics.get(key); if (v) return v; const g = godById(PARTY[i]), was = X; v = newCanvas(PW * 1.5, PH * 1.5); const c = v.getContext('2d'); c.lineJoin = c.lineCap = 'round';
  c.scale(1.5, 1.5); c.translate(PW / 2, PH - 22); studio(() => drawGod(c, g, mkPose(DANCE[k]), { t: 24 + k * 20, sway: k ? 0.24 : -0.1, lift: 0.1, grounded: true, empty: true })); X = was; partyPics.set(key, v); return v;
}
/* One picture per frame, long before the party starts. */
function warmParty() { for (let n = 0; n < PARTY.length * 2; n++) if (!partyPics.has(n)) return void partyPic(n >> 1, n & 1); }
function balloon(col, x, y, s, hx, hy, w = 0) { X.beginPath(); X.moveTo(x, y + 16 * s); X.quadraticCurveTo(x + w, (y + hy) / 2, hx, hy); X.lineWidth = 1.6; X.strokeStyle = INK; X.stroke(); poly(col, x - 3 * s, y + 18 * s, x, y + 13 * s, x + 3 * s, y + 18 * s); oval(col, x, y, 12.5 * s, 15.5 * s, 0); if (!FLATART) oval('rgba(255,255,255,.75)', x - 4.6 * s, y - 6 * s, 2.4 * s, 4.4 * s, 0.5, false); }
const PARTYCOL = ['#ff4f86', '#ffd23a', '#2fc4c0', '#ffffff', '#8a6aff', '#ff8a3a'];
/* They pop up one after the other, jump to the beat and change their step on every second jump. */
function drawParty(c, x, y, t, s = 1, left = 99) {
  X = c; c.save(); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 5; i++) { const a = Math.sin(t * 0.03 + i * 1.7) * 0.5, k = Math.min(1, t / 20, left / 14) * 0.2; c.globalAlpha = k; flat(PARTYCOL[i], x + (i - 2) * 30, y - 430, x + (i - 2) * 90 + a * 260 - 46, y, x + (i - 2) * 90 + a * 260 + 46, y); } c.restore();
  [[-1, 176], [1, 172], [-1, 118], [1, 116], [-1, 62], [1, 62]].forEach(([d, far], i) => { const q = clamp((t - i * 4) / 9, 0, 1) * clamp(left / 10, 0, 1); if (q <= 0) return; const b = t * 0.13 + (i % 2) * 0.5, jump = Math.abs(Math.sin(b)) * 15, k = Math.floor(b / Math.PI) & 1, z = s * 0.8 * (q < 1 ? q * (1.6 - 0.6 * q) : 1);
    c.save(); c.translate(x + d * far * s, y - jump * s); c.scale(-d * z, z); c.drawImage(partyPic(i, k), -PW / 2, 22 - PH, PW, PH); c.restore(); });
  X = c; for (const [i, dx] of [[0, -214], [1, -146], [2, 146], [4, 214]]) balloon(PARTYCOL[i], x + dx * s + Math.sin(t * 0.04 + i) * 8, y - (150 + (i % 2) * 24) * s * Math.min(1, t / 26) - Math.sin(t * 0.05 + i * 2) * 5, 1.15 * s, x + dx * 0.94 * s, y - 40 * s, 6);
}
/* The court behind her on the select screen: lines, and pickleballs flying past. */
function courtArt(c, w, h, t = 0) {
  X = c; c.save(); c.beginPath(); c.rect(0, 0, w, h); c.clip(); const u = Math.min(w, h * 1.6) / 100; c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = Math.max(1.5, u * 1.6); c.beginPath(); c.moveTo(-w * 0.1, h * 0.86); c.lineTo(w * 1.1, h * 0.7); c.moveTo(w * 0.1, h * 1.1); c.lineTo(w * 0.34, h * 0.2); c.moveTo(w * 0.72, h * 1.1); c.lineTo(w * 0.8, h * 0.1); c.stroke();
  for (const [a, b, r, i] of [[0.14, 0.24, 9, 0], [0.88, 0.18, 7, 1], [0.86, 0.62, 10, 2], [0.1, 0.66, 6, 3]]) pickle(w * a, h * b + Math.sin(t * 0.05 + i * 2) * u * 3, r * u, t * 0.02 + i); c.restore();
}
