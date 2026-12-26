/* ============================================================================
   6. THE GODS: palettes, costumes, weapons and hair, all drawn in code
   ========================================================================== */
const GOLD = '#f4bf3f', GOLD_D = '#b77a1f', STEEL = '#dde6ee';

/* ---- Weapons. Drawn along +x with the grip at the origin. ---- */
function shaft(back, front, fill, r = 1.9) { poly(fill, -back, -r, front, -r, front, r, -back, r); line(lt(fill, 0.45), 0.9, -back + 1, -r * 0.35, front, -r * 0.35); }
const Arms = {
  bolt(J, big = 1) {
    const g = 0.5 + 0.5 * Math.sin(J.t * 0.5);
    X.save(); X.scale(big, big);
    aura('#4fb7ff', 11, 0.3 + 0.2 * g, -17, 1, 34, 0);
    poly('#ffe04a', -22, 1, -3, -6.5, -1, -1.5, 13, -8, 14, -2.5, 38, -1, 11, 7.5, 9.5, 2, -5, 7.5, -6.5, 2.5);
    flat('#fffbe0', -14, 0.2, -2, -4, 0, 0.6, 14, -5, 14.5, -0.6, 28, 0, 11.5, 4, 10, -0.6, -4, 4.6, -5.5, 0.4);
    X.restore();
  },
  trident() {
    shaft(46, 46, '#d9a441');
    ball('#2fb3c4', 44, 0, 3.4);
    poly(GOLD, 45, -2.2, 50, -3, 51, -11.5, 74, -10.5, 60, -6.8, 58, -2.4, 82, 0, 58, 2.4, 60, 6.8, 74, 10.5, 51, 11.5, 50, 3, 45, 2.2);
    line(lt(GOLD, 0.55), 1.1, 50, -0.6, 76, -0.2); line(lt(GOLD, 0.5), 1, 53, -9.6, 68, -9.6);
    poly(GOLD, -46, -3, -53, 0, -46, 3);
  },
  bident(J) {
    const g = 0.6 + 0.4 * Math.sin(J.t * 0.13);
    shaft(48, 48, '#3a3444', 2.4);
    for (const q of [-30, -8, 22]) line('#8c6a42', 2, q, -2.6, q + 3, 2.6);
    ball('#ff6a24', 47, 0, 4.6);
    poly('#4d4658', 48, -4, 55, -12.5, 86, -9.5, 63, -6, 59, 0, 63, 6, 86, 9.5, 55, 12.5, 48, 4);
    X.save(); X.globalCompositeOperation = 'lighter'; X.globalAlpha *= g; line('#ff6a24', 1.7, 57, -9.4, 80, -8.6); line('#ff6a24', 1.7, 57, 9.4, 80, 8.6); X.restore();
    poly('#4d4658', -48, -3.4, -58, 0, -48, 3.4);
  },
  xiphos() {
    poly('#5b2a1d', -9, -2, 3, -2, 3, 2, -9, 2); ball('#e0a94f', -10.5, 0, 2.8);
    poly('#e0a94f', 2, -6.5, 6.4, -6, 6.4, 6, 2, 6.5);
    poly(STEEL, 6, -3.2, 20, -2.8, 32, -5, 46, 0, 32, 5, 20, 2.8, 6, 3.2); flat('#ffffff', 7, -2.2, 20, -1.9, 32, -3.7, 42, -0.6, 7, -0.2);
  },
  spear() {
    shaft(48, 56, '#8a5a34'); band(GOLD, [48, 0], [58, 0], 0, 1, 2.9);
    poly(STEEL, 58, -2, 66, -6.4, 88, 0, 66, 6.4, 58, 2); flat('#ffffff', 60, -1.4, 67, -4.8, 82, -0.4, 60, -0.2);
    poly(GOLD, -48, -2.8, -58, 0, -48, 2.8);
  },
  trishula(J) {
    shaft(44, 46, '#c9d3e2', 1.8);
    X.beginPath(); X.moveTo(45, -2.4); X.quadraticCurveTo(51, -4, 51, -9); X.quadraticCurveTo(52, -16, 62, -15.4); X.quadraticCurveTo(72, -14, 80, -16); X.quadraticCurveTo(72, -8.6, 62, -9); X.quadraticCurveTo(57.6, -8.6, 58.6, -3.4); X.lineTo(72, -4.4); X.lineTo(90, 0); X.lineTo(72, 4.4); X.lineTo(58.6, 3.4); X.quadraticCurveTo(57.6, 8.6, 62, 9); X.quadraticCurveTo(72, 8.6, 80, 16); X.quadraticCurveTo(72, 14, 62, 15.4); X.quadraticCurveTo(52, 16, 51, 9); X.quadraticCurveTo(51, 4, 45, 2.4); X.closePath(); inked(STEEL, [45, -16, 90, 16]);
    line('#ffffff', 1.1, 51, -0.6, 80, -0.2);
    frame([34, 3], 0.2 + Math.sin((J ? J.t : 0) * 0.12) * 0.18, () => { line('#d8232f', 1.6, 0, -2, 0, 5); poly('#8a4a22', -6, 5, 6, 5, 1.6, 10, 6, 15, -6, 15, -1.6, 10); line('#ffe6b8', 1.8, -6, 5, 6, 5); line('#ffe6b8', 1.8, -6, 15, 6, 15); });
  },
  gadaSlim() {
    shaft(14, 24, '#d9a441', 2); ball(GOLD, -15, 0, 3);
    band(GOLD, [22, 0], [27, 0], 0, 1, 4); ball(GOLD, 35, 0, 9.4);
    for (const y of [-5.4, 0, 5.4]) line(GOLD_D, 1.1, 29, y * 0.7, 41.5, y * 0.7); poly(GOLD, 43, -2.6, 51, 0, 43, 2.6);
  },
  gada() {
    shaft(18, 30, '#c98a2c', 2.7); ball(GOLD, -19, 0, 4.2); band('#d8481b', [-10, 0], [8, 0], 0, 1, 3.2);
    band(GOLD, [27, 0], [32, 0], 0, 1, 6); ball(GOLD, 46, 0, 15.5);
    X.save(); X.beginPath(); X.arc(46, 0, 15, 0, TAU); X.clip();
    for (const k of [-0.95, -0.42, 0.12, 0.66]) { X.beginPath(); X.ellipse(46, 0, 15.5, Math.abs(k) * 15.5, 0, k < 0 ? Math.PI : 0, k < 0 ? TAU : Math.PI); X.lineWidth = 1.3; X.strokeStyle = GOLD_D; X.stroke(); }
    X.restore(); poly(GOLD, 60, -3.6, 71, 0, 60, 3.6); ball('#d8481b', 61, 0, 2.6);
  },
  khadga() {
    poly('#5b1a24', -9, -2.2, 4, -2.2, 4, 2.2, -9, 2.2); ball(GOLD, -11, 0, 3); poly(GOLD, 2.5, -7, 7, -6, 7, 6, 2.5, 7);
    X.beginPath(); X.moveTo(6, -3); X.quadraticCurveTo(24, -3, 36, -12); X.quadraticCurveTo(45, -19, 60, -20); X.quadraticCurveTo(54, -13, 56, -5); X.quadraticCurveTo(46, 4, 32, 5.4); X.quadraticCurveTo(18, 6, 6, 3.4); X.closePath(); inked(STEEL, [6, -20, 60, 6]);
    X.beginPath(); X.moveTo(8, 1.6); X.quadraticCurveTo(24, 2.6, 36, -1); X.quadraticCurveTo(46, -5, 53, -8); X.quadraticCurveTo(45, 1.8, 32, 4); X.quadraticCurveTo(18, 4.6, 8, 2.6); X.closePath(); X.fillStyle = '#ffffff'; X.fill();
    oval('#c21f3a', 45, -9.4, 3.4, 2.1, -0.55); dot(INK, 45.4, -9.4, 1.1);
  },
  vajraSpear(J) {
    const g = 0.6 + 0.4 * Math.sin(J.t * 0.4);
    shaft(46, 48, '#e8dcc0', 1.9); for (const q of [-34, -12, 20]) band(GOLD, [q, 0], [q + 4, 0], 0, 1, 2.7);
    aura('#3fe0ff', 13, 0.45 * g, 54, 0, 78, 0);
    ball(GOLD, 51, 0, 4.4);
    poly('#bff6ff', 54, -3, 60, -10.5, 73, -8.5, 80, -2.4, 72, -4.5, 64, -5.4, 62, -1.6, 90, 0, 62, 1.6, 64, 5.4, 72, 4.5, 80, 2.4, 73, 8.5, 60, 10.5, 54, 3);
    line('#ffffff', 1.4, 60, 0, 84, 0); poly(GOLD, -46, -3, -54, 0, -46, 3);
  },
  bow(J) {
    const g = 0.5 + 0.5 * Math.sin((J ? J.t : 0) * 0.16), half = () => {
      X.beginPath(); X.moveTo(-2, 0.4); X.bezierCurveTo(2, -8, 7.4, -11, 6, -19); X.bezierCurveTo(4.4, -26.6, -4, -30, -9.4, -34); X.quadraticCurveTo(-14, -37.4, -12.4, -43); X.quadraticCurveTo(-9.6, -38.4, -5, -35); X.bezierCurveTo(4, -29.8, 10.4, -26, 11.2, -18); X.bezierCurveTo(11.8, -11, 6.6, -7, 4.2, 0.4); X.closePath(); inked(GOLD, [-14, -43, 11.8, 0]);
      crease(dk(GOLD_D, 0.4), 0.9, 0.8, 1.4, -3, 9, -13, 8.6, -19.6); crease(dk(GOLD_D, 0.4), 0.9, 0.8, 8.4, -20.6, 5.6, -28, -3.4, -33); leaf('#ffe27a', 7, -10.6, -28, 8, 2.8); leaf('#ffe27a', 7.8, -23.4, -62, 6.6, 2.3); gem('#ff7a1e', 8.6, -16.8, 1.9);
    };
    line('#fffbe0', 0.9, -12.2, -40, -11.4, 0, -12.2, 40); aura('#ffb03a', 12, 0.4 * g, -8, -34, 9, -18, 1, 0, 9, 18, -8, 34); half(); flipY(half); band('#a8481c', [1, -5.6], [1, 5.6], 0, 1, 3.3);
  },
  scythe() {
    shaft(48, 50, '#5a4634', 2.3); for (const q of [-32, -6, 24]) band(GOLD, [q, 0], [q + 4, 0], 0, 1, 3.1);
    X.beginPath(); X.moveTo(44, -7); X.quadraticCurveTo(70, -10, 71, 16); X.quadraticCurveTo(68, 42, 40, 55); X.quadraticCurveTo(56, 34, 54, 18); X.quadraticCurveTo(52, 6, 42, 5); X.closePath(); inked('#c9d6e8', [40, -10, 71, 55]);
    X.beginPath(); X.moveTo(48, -5); X.quadraticCurveTo(67, -7, 68, 16); X.quadraticCurveTo(65, 36, 47, 49); X.quadraticCurveTo(62, 32, 60, 15); X.quadraticCurveTo(58, 2, 48, -1); X.closePath(); X.fillStyle = '#ffffff'; X.fill();
    ball(GOLD, 47, 0, 5); gem('#7fd0ff', 47, 0, 2.6); poly('#5a4634', -48, -3, -56, 0, -48, 3);
  },
  parashu() {
    shaft(22, 36, '#8a4a22', 2.4); band(GOLD, [-16, 0], [-11, 0], 0, 1, 3.3); ball(GOLD, -23, 0, 3.4);
    X.beginPath(); X.moveTo(18, 2); X.quadraticCurveTo(17, 11, 8, 20); X.quadraticCurveTo(26, 31, 46, 20); X.quadraticCurveTo(36, 11, 34, 2); X.closePath(); inked(STEEL, [8, 2, 46, 28]);
    X.beginPath(); X.moveTo(10, 19.4); X.quadraticCurveTo(26, 28.6, 44, 19.4); X.quadraticCurveTo(27, 23, 10, 19.4); X.closePath(); X.fillStyle = '#ffffff'; X.fill();
    band(GOLD, [18, 0], [34, 0], 0, 1, 4.4); poly(GOLD, 35, -3, 43, 0, 35, 3); poly(STEEL, 20, -3, 26, -13, 32, -3); gem('#e5304a', 26, 0, 2.6);
  },
  moonblade(J) {
    const g = 0.6 + 0.4 * Math.sin((J ? J.t : 0) * 0.2);
    poly('#3a1230', -10, -2.3, 3, -2.3, 3, 2.3, -10, 2.3); ball(GOLD, -12, 0, 3.2); poly(GOLD, 2, -8, 7, -7, 7, 7, 2, 8);
    aura('#d65aff', 12, 0.4 * g, 10, -2, 38, -8, 62, -22);
    X.beginPath(); X.moveTo(6, -4); X.quadraticCurveTo(28, -4, 44, -14); X.quadraticCurveTo(56, -22, 66, -34); X.quadraticCurveTo(67, -10, 48, 2); X.quadraticCurveTo(28, 12, 6, 4.6); X.closePath(); inked('#d9d2f0', [6, -34, 67, 8]);
    X.beginPath(); X.moveTo(8, 2.6); X.quadraticCurveTo(28, 8, 46, 0); X.quadraticCurveTo(61, -8, 65, -27); X.quadraticCurveTo(58, -8, 44, -3.4); X.quadraticCurveTo(26, 4, 8, 1); X.closePath(); X.fillStyle = '#ffffff'; X.fill();
    frame([30, -1], 0.2, () => { X.beginPath(); X.arc(0, 0, 4.6, 0.6, 5.2); X.arc(1.8, -0.6, 3.6, 4.9, 0.9, true); X.closePath(); X.fillStyle = '#8a2aa8'; X.fill(); });
  },
  hornMace() {
    shaft(20, 32, '#4a2a1c', 2.9); band('#c9a04a', [-9, 0], [7, 0], 0, 1, 3.4); ball('#c9a04a', -21, 0, 4.2);
    for (const [x, y, a, l] of [[46, -11, -90, 13], [57, -7, -32, 13], [60, 2, 6, 13], [55, 10, 46, 13], [44, 11, 96, 13], [35, -8, -128, 9]]) leaf('#efe2c4', x, y, a, l, 5);
    ball('#5c4a50', 46, 0, 14); wash('#ffffff', 0.25, 38, -9, 46, -12, 50, -5, 42, -1); band('#c9a04a', [29, 0], [35, 0], 0, 1, 6.4); X.save(); X.globalCompositeOperation = 'lighter'; X.globalAlpha *= 0.7; line('#ff7a2e', 1.8, 40, 4, 47, -2, 45, -8); line('#ff7a2e', 1.6, 47, -2, 54, 3); X.restore();
  },
  modak(r = 1) { X.save(); X.scale(r, r); blob('#ffe2b0', -7, 5, -8, -1, -2, -5, 0, -12, 2, -5, 8, -1, 7, 5, 0, 7.4); for (const a of [-4.4, -1.4, 1.6, 4.6]) crease('#b5702c', 0.8, 1, 0.2, -8, a * 0.8, -2, a, 5.4); dot('#ffffff', -3, -0.6, 1); X.restore(); },
  aegisShield() {
    oval('#b8832a', 0, 0, 15, 19); oval(GOLD, 0, 0, 13, 17); for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU; dot(GOLD_D, Math.cos(a) * 13.9, Math.sin(a) * 17.9, 0.75); dot('#fff0b8', Math.cos(a) * 13.9 - 0.25, Math.sin(a) * 17.9 - 0.3, 0.4); }
    oval('#2b6f9e', 0, 0, 10.6, 14.2); if (!FLATART) { for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; crease('#7fc0e8', 0.4, 0.7, Math.cos(a) * 6.6, Math.sin(a) * 8.6, Math.cos(a) * 9.8, Math.sin(a) * 13.2); } tone('#ffffff', 0.3, -3, -7, 6, 5); }
    X.save(); X.scale(0.86, 1.06); poly('#fff2cf', -7, -8.6, -3, -5.8, 3, -5.8, 7, -8.6, 6.6, 3, 0, 9.6, -6.6, 3); if (!FLATART) for (const y of [2.6, 5]) for (const x of [-2.4, 0, 2.4]) arcLine('#b98f56', 0.6, x, y - Math.abs(x) * 0.5, 1.3, 0.3, 2.8); ball('#e8b23a', -2.9, -1.8, 2.7); ball('#e8b23a', 2.9, -1.8, 2.7); dot(INK, -2.7, -1.7, 1.3); dot(INK, 3.1, -1.7, 1.3); dot('#ffffff', -3.2, -2.3, 0.5); dot('#ffffff', 2.6, -2.3, 0.5); poly('#e07b28', -1.2, 0.4, 1.2, 0.4, 0, 3.6); X.restore();
  },
  chakra(r = 11) {
    X.beginPath(); for (let i = 0; i < 24; i++) { const a = (i / 24) * TAU, q = i % 2 ? r : r * 1.28; X.lineTo(Math.cos(a) * q, Math.sin(a) * q); } X.closePath(); inked(GOLD, [-r * 1.28, -r * 1.28, r * 1.28, r * 1.28]);
    X.lineWidth = r * 0.2; X.strokeStyle = '#fff3c0'; X.beginPath(); X.arc(0, 0, r * 0.72, 0, TAU); X.stroke();
    dot('#7a4a12', 0, 0, r * 0.5); for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; line('#ffe9a0', r * 0.13, 0, 0, Math.cos(a) * r * 0.62, Math.sin(a) * r * 0.62); } dot('#fff8dc', 0, 0, r * 0.17);
  },
  conch() { blob('#fff4e4', -8, -2, -2, -8, 7, -6, 12, 1, 7, 6, -1, 6.4); line('#e0a98a', 1.4, -4, -4, 1, 5); line('#e0a98a', 1.4, 1, -6, 6, 5); line('#e0a98a', 1.4, 6, -5, 9.6, 3); poly(GOLD, -8, -3, -13, -1, -8, 2.4); },
  lotus() { line('#3f8f5a', 2.2, 0, 10, 0, 1); for (const [a, l] of [[-150, 9], [-30, 9], [-125, 11], [-55, 11], [-90, 12.5]]) leaf(a === -90 ? '#ffd0e2' : '#ff8fb8', 0, 1, a, l, 4.4); }
};

/* Lips that show between a moustache and a beard, the moustache itself, and the plates under a shoulder piece. */
const lipsIn = (skin, y = 9.4) => { soft('#3a0f18', 4.4, y - 0.4, 7, y - 1, 9.8, y - 0.7, 7, y + 0.7); soft(deep(mix(skin, '#c0504a', 0.45), 0.9), 4.8, y + 0.2, 7, y + 0.5, 9.4, y, 7.2, y + 1.8); };
const whiskers = (fill, k = 1, up = 0) => tress(fill, [7.6, 6.5, 160 + up, 9.4 * k, 3.5, -1.8], [8.4, 6.4, 24 - up, 6.6 * k, 3.1, 1.6]);
const lames = (fill, w, n = 2) => { for (let i = n - 1; i >= 0; i--) { const y = 1.4 + i * 3.1, q = w - 0.4 - i * 0.9; poly(deep(fill, 0.86), -q, y, q, y, q - 0.9, y + 5, 0, y + 6.2, -q + 0.9, y + 5); } };

/* ---- Costumes. col is the default palette; alt is worn when both players pick the same god. ---- */
const LOOK = {
  zeus: {
    col: { skin: '#dba277', hair: '#f8f4ea', hair2: '#c6d0e8', cloth: '#f6f0e0', main: '#2a5fc4', trim: GOLD },
    alt: { cloth: '#40507e', main: '#d9862a', hair: '#e8d9c0', hair2: '#b79f86' },
    back(J, C) { cape(J, C.main, J.sA[0] + 3, J.neck[1] + 1, 15, 34, 48, { hem: C.trim }); },
    torso(J, C, B) {
      chest(C.skin, B.torso, B.sh, 7.6); muscles(dk(C.skin, 0.55), B.torso, B.sh);
      poly(C.cloth, -11, -27, -5, -30.5, 9.4, -7, 8.6, 2, -8.6, 2, -10, -9); line(C.trim, 2.2, -4.6, -29.6, 9.4, -7.4); fold(C.cloth, 1.3, -7.6, -26, -3, -13, 5, -4); fold(C.cloth, 1.3, -9, -22, -7, -10, 0, -2); fold(C.cloth, 1.2, -10, -15, -9.4, -7, -5, -1); ball(C.trim, -8, -27.6, 3.2); gem(C.main, -8, -27.6, 1.7);
    },
    skirt(J, C, B) { skirt(J, B, C.cloth, 1.02, { hem: C.trim, flare: 6 }); belt(J, B, C.main, 7.6, C.trim); rope(C.main, 3.2, 4.4, strand(J, J.hip[0] - 2, J.hip[1] - 2, 24, 4, 0, 1, 4)); },
    leg: { shoe: '#8a5a2c', straps: '#8a5a2c' }, arm: { cuff: GOLD, band: GOLD },
    head(J, C) {
      const s = (J.sway - J.lift) * 26, w = Math.sin(J.t * 0.07) * 2.6 + J.sway * 18;
      hair(C.hair2, -8, -13, 6, -17, 12, -10, 2, -5, -6, 4, -9, 12, -14, 10, -15, 0, -13, -8);
      tress(C.hair2, [-8, 6, 100 + s + w, 19, 7, 3], [-10, 0, 118 + s + w, 23, 7.6, 4], [-10.6, -6, 138 + s, 21, 7.4, 4], [-6, -12, 160 + s * 0.6, 16, 6.6, 3.6]);
      face(C.skin, 0, { brow: '#ffffff', chin: 11, iris: '#2f8fe8' });
      hair(C.hair, -9, -2, -5, 5, 2, 5.4, 6, 7, 10.5, 5.4, 13, 8, 11.5, 14, 4, 19, -4, 15, -9, 8);
      tress(C.hair, [-7, 6, 112 + w, 15, 5, 3], [-3, 10, 102 + w, 17, 5.2, 2.6], [10.8, 8.4, 74 + w, 12, 4.4, -3], [2.4, 12.4, 94 + w, 18, 5.6, -2.2], [7.2, 11.6, 84 + w, 16, 5, -2.8], [-7.4, 1.4, 106, 10, 4.4, 2]);
      lipsIn(C.skin); whiskers(C.hair);
      hair(C.hair, -10, -4, -9, -13, 2, -17, 13, -12, 12.6, -6, 5, -8.4, -2, -7, -5, 0, -8, 4);
      tress(C.hair, [-8.6, -7, 128 + s * 0.4, 12, 5, 2.4], [-4.6, -12.6, 158, 13, 5.4, 2.6], [2, -14.4, 184, 13, 5.4, 2.6], [8, -12.6, 202, 12, 5, 2.4], [12.4, -8, 218, 9, 4.2, 2]);
      for (const [x, y, a] of [[-9, -5, -125], [-7, -9.5, -100], [-2, -12, -78], [4, -12.4, -58], [9.5, -10.4, -34]]) leaf(C.trim, x, y, a, 7.4, 2.7);
      line(C.trim, 2.3, -10, -4, -5, -8.6, 3, -10.4, 11.6, -8.6);
    },
    held(J, C, side) { if (side === 'A' && !J.o.empty) along(J.hA, J.P.w, () => Arms.bolt(J)); }
  },

  poseidon: {
    col: { skin: '#5cc0ac', hair: '#14577c', hair2: '#2b8fb4', cloth: '#0f4c78', main: '#23a9bd', trim: '#f3ca62', coral: '#ff7a63' },
    alt: { skin: '#8a9fd8', hair: '#5a2350', hair2: '#8a3b78', cloth: '#5e1f45', main: '#c2527e', coral: '#ffd36b' },
    back(J, C) { cape(J, C.main, J.sA[0] + 4, J.neck[1] + 2, 13, 38, 52, { hem: '#e6fff8', wv: 1.7, ragged: 3 }); },
    torso(J, C, B) {
      chest(C.skin, B.torso, B.sh, 7.8); muscles(dk(C.skin, 0.55), B.torso, B.sh);
      line(INK, 5, -9.5, -25, 8.6, -5); line(C.trim, 3, -9.5, -25, 8.6, -5); for (const q of [0.15, 0.4, 0.65, 0.9]) dot('#ffffff', lerp(-9.5, 8.6, q), lerp(-25, -5, q), 1.25);
      blob(C.main, -16, -23, -13, -31, -4, -30, -3, -24, -9, -20);
    },
    skirt(J, C, B) {
      skirt(J, B, C.cloth, 1.05, { hem: '#e6fff8', flare: 7, deco: d => scales(C.main, d.b0[0] - 6, d.top + 5, d.f0[0] + 6, d.f0[1] + 2, 3) });
      belt(J, B, C.trim, 7.8, C.coral);
    },
    leg: { greave: '#2fb0c2', shoe: '#0f4c78' }, arm: { cuff: '#f3ca62', band: '#ff7a63' },
    mid(J, C) { const m = mid(J.eA, J.hA, 0.3), d = J.P.a1 + J.P.a2; along(m, d, () => poly(C.main, -6, -3, -7, -13, 2, -9, 4, -14, 9, -6, 10, -3)); },
    head(J, C) {
      const s = (J.sway - J.lift) * 26, w = Math.sin(J.t * 0.07) * 4 + J.sway * 18;
      hair(C.hair, -8, -13, 6, -16, 11, -9, 0, -4, -5, 6, -8, 14, -15, 12, -16, 2, -14, -8);
      tress(C.hair2, [-7, 9, 98 + s + w, 23, 7.6, 5], [-11, 0, 124 + s + w, 27, 8, 6], [-7, -11, 158 + s, 19, 7, 5]); tress(C.hair, [-9.4, 5, 110 + s + w, 27, 8, -5], [-10.6, -6, 142 + s, 24, 7.6, -5]);
      face(C.skin, 0, { brow: C.hair, chin: 11, iris: '#0f9a86' });
      hair(C.hair, -9, -2, -5, 5.5, 2, 5.4, 6, 7, 11, 5.4, 14, 9, 11, 15, 4, 20, -4, 16, -9, 9);
      tress(C.hair, [-7, 6, 114 + w, 17, 5.6, 4], [10.8, 8.4, 70 + w, 15, 5, -4], [-7.4, 1.4, 106, 10, 4.6, 2]); tress(C.hair2, [-3, 10, 102 + w, 20, 5.8, -3.4], [7.2, 11.6, 82 + w, 19, 5.6, 3.4]); tress(C.hair, [2.4, 12, 93 + w, 21, 6, 3]);
      lipsIn(C.skin); whiskers(C.hair2, 1.1);
      hair(C.hair, -10, -3, -9, -12, 2, -15, 12, -11, 12, -6, 4, -8, -3, -6.4, -6, 1, -8.4, 5); tress(C.hair, [-8.4, -6, 112 + s * 0.4, 14, 5.4, 3]);
      poly(C.trim, -10.6, -6, -13.5, -18, -7, -12.4, -5, -23, 0, -13.6, 4, -25, 7, -13, 13, -20, 13, -7.4, 3, -10.6);
      dot(C.coral, -13.4, -18.4, 2.1); dot(C.coral, -5, -23.4, 2.3); dot(C.coral, 4, -25.4, 2.5); dot(C.coral, 13, -20.4, 2.1); gem('#23d0c9', 3.4, -13.6, 2.4);
    },
    held(J, C, side) { if (side === 'A' && !J.o.empty) along(J.hA, J.P.w, () => Arms.trident(J)); }
  },

  hades: {
    col: { skin: '#bdb8cc', hair: '#17131f', cloth: '#2c2636', main: '#8f1a24', armor: '#514a60', armorL: '#7c7390', trim: '#b08a55', ember: '#ff6a24', horn: '#e6d9bd' },
    alt: { cloth: '#1d3038', main: '#0f7f78', armor: '#3f5f66', armorL: '#6d9096', ember: '#4dffc8' },
    back(J, C) {
      cape(J, C.main, J.sA[0] + 7, J.neck[1] + 1, 24, 60, 72, { ragged: 5, ph: 0.6 });
      cape(J, C.cloth, J.sA[0] + 2, J.neck[1] + 1, 22, 50, 70, { ragged: 5 });
    },
    torso(J, C, B) {
      chest(C.armor, B.torso, B.sh, 9);
      flat(C.armorL, -11, -23, -3, -25, 1.6, -21, 1, -15, -8, -13.4); flat(dk(C.armor, 0.3), 2.8, -21, 10, -24, 12, -17, 8, -13.6, 3, -15);
      const g = 0.65 + 0.35 * Math.sin(J.t * 0.09); X.save(); X.globalAlpha *= g; aura(C.ember, 5, 0.8, 2, -26, 2, -12, -2, -8, 2, -3); line(C.ember, 1.4, 2, -26, 2, -12, -2, -8, 2, -3); line(C.ember, 1.2, 2, -12, 7, -8.6); line('#ffe0a0', 0.5, 2, -25, 2, -12, -2, -8); X.restore();
      line(C.trim, 2.4, -12.6, -26, 0, -29, 12.6, -26);
    },
    skirt(J, C, B) { skirt(J, B, C.cloth, 1.72, { flare: 9, hem: C.trim, w: 9, deco: d => { flat(C.main, d.h[0] + 1, d.top, d.h[0] + 7, d.top, lerp(d.b0[0], d.f0[0], 0.86), d.f0[1] + 4, lerp(d.b0[0], d.f0[0], 0.5), d.f0[1] + 6); line(dk(C.cloth, 0.5), 1.4, d.h[0] - 5, d.top + 6, lerp(d.b0[0], d.f0[0], 0.2), d.b0[1]); } }); belt(J, B, C.trim, 9, C.ember); },
    leg: { shoe: '#3a3344', greave: '#514a60' }, arm: { cuff: '#514a60', cuff0: 0.2, glove: '#3a3344' },
    pauldron(J, C, side) { const p = J['s' + side], k = side === 'B' ? dk(C.armor, 0.25) : C.armor; frame(p, J.lean, () => { lames(k, 9); poly(C.horn, -8, -7, -17, -19, -2, -11); blob(k, -12, 3, -13, -7, -3, -12, 8, -8, 9, 3, -1, 5.6); if (side === 'A') { soft(C.armorL, -9, -1, -9, -7, -3, -9, 2, -7, -2, -2); line(C.trim, 1.8, -11, 3.4, -1, 5.4, 8.4, 3); } }); },
    head(J, C) {
      const s = (J.sway - J.lift) * 26, w = Math.sin(J.t * 0.06) * 2 + J.sway * 16;
      tress(C.hair, [-7, 8, 98 + s + w, 22, 7, 3], [-10, 2, 114 + s + w, 24, 7.4, 4], [-10, -3, 130 + s, 20, 7, 4]);
      face(C.skin, C.ember, { chin: 11.5, glow: true });
      hair(C.hair, -8.4, 1, -5, 7, 3, 6.4, 6.4, 7.4, 10.4, 6, 11.4, 9, 8, 15, 4, 18, -3, 13);
      tress(C.hair, [-5.6, 5, 106 + w, 14, 4.6, 2.4], [10, 8.4, 84 + w, 13, 4, -2.4], [-1.4, 9.6, 98 + w, 18, 4.8, 2], [6.6, 11, 88 + w, 18, 4.6, -1.8], [2.8, 11.6, 93 + w, 23, 5, 0.8]); lipsIn(C.skin); whiskers(C.hair);
      X.save(); X.lineCap = 'butt';
      blob(C.horn, -8, -10, -15, -13, -19, -22, -16, -33, -13, -24, -7, -17); blob(dk(C.horn, 0.18), 8, -11, 15, -14, 19, -23, 17, -33, 13, -25, 6, -18);
      X.restore();
      poly(C.armor, -11.4, 2, -12, -9, -5, -16.4, 4, -17.4, 12, -12, 13.4, -5, 7.2, -5.4, 6.6, 0.5, 4.6, -5.2, -3, -4.6, -6, 6);
      flat(C.armorL, -10, -1, -10.4, -8.4, -4.4, -14.6, 2, -15.4, 0, -7, -5, -6); poly(C.trim, 0, -16, 3.6, -27, 7, -15.6, 4.6, -8); gem(C.ember, 3.8, -14.6, 2.3);
    },
    held(J, C, side) { if (side === 'A') along(J.hA, J.P.w, () => Arms.bident(J)); }
  },

  ares: {
    maw: false,
    col: { skin: '#cb8d62', bronze: '#d08a3a', bronzeL: '#f7c878', main: '#c61f2d', cloth: '#8f1420', leather: '#7a3420', trim: '#f7c878' },
    alt: { main: '#1f7a54', cloth: '#12503a', bronze: '#8f97a6', bronzeL: '#dfe6ef', leather: '#2f3a4a', trim: '#dfe6ef' },
    back(J, C) { cape(J, C.main, J.sA[0] + 4, J.neck[1] + 1, 16, 38, 54, { ragged: 2 }); },
    torso(J, C, B) {
      chest(C.bronze, B.torso, B.sh, 7.6); muscles(dk(C.bronze, 0.7), B.torso, B.sh);
      line(C.bronzeL, 2, -11, -26.6, 0, -29.4, 11, -26.6); dot(C.main, 2, -24.4, 2);
    },
    skirt(J, C, B) {
      skirt(J, B, C.cloth, 1.02, { flare: 6, deco: d => { for (let i = 0; i < 6; i++) { const q = i / 6, a = mid(d.b0, d.f0, q + 0.02), b = mid(d.b0, d.f0, q + 0.14), x0 = d.h[0] - d.w + 2 * d.w * q; flat(C.leather, x0, d.top, x0 + 2.3, d.top, b[0], b[1] - 1, a[0], a[1] - 1); const e = mid(a, b); dot(C.bronzeL, e[0], e[1] - 4, 1.3); } } });
      belt(J, B, C.bronze, 7.8, C.main);
    },
    leg: { shoe: '#7a3420', greave: '#d08a3a' }, arm: { cuff: '#d08a3a', cuff0: 0.3 },
    pauldron(J, C, side) { const k = side === 'B' ? dk(C.bronze, 0.25) : C.bronze; frame(J['s' + side], J.lean, () => { lames(k, 7.6); blob(k, -8.6, 4, -9.4, -5, -1, -8.6, 7, -5, 7, 4, -1, 6); if (side === 'A') { crease(dk(C.bronze, 0.6), 0.8, 0.9, -7.6, 2.4, -1, 4.6, 6, 2); crease(C.bronzeL, 0.8, 0.6, -7.4, 1.4, -1, 3.6, 6, 1); for (const q of [-5.6, -1, 3.8]) dot(C.bronzeL, q, 3 + (q + 1 ? -0.9 : 0), 0.7); } }); },
    head(J, C) {
      const w = J.sway * 8, l = J.lift * 6;
      blob(C.main, 13, -14, 12, -25, 2, -31, -10, -29, -20 - w, -20 - l, -25 - w, -6 - l, -24 - w, 9 - l, -16 - w * 0.5, 4, -15, -5, -9, -15, 0, -18);
      X.globalAlpha *= 0.55; for (let i = 0; i < 6; i++) { const a = -1.15 - i * 0.38; line(dk(C.main, 0.55), 1.4, Math.cos(a) * 15, Math.sin(a) * 18 - 1, Math.cos(a) * 21 - 1 - w * i * 0.12, Math.sin(a) * 25 - 1 - l * i * 0.1); } X.globalAlpha /= 0.55;
      blob(dk(C.skin, 0.62), -4, -6, 13, -6, 12, 10, 4, 13, -4, 9);
      X.save(); X.globalCompositeOperation = 'lighter'; X.globalAlpha *= 0.5; dot('#ff3a20', 3.6, -0.6, 4.4); dot('#ff3a20', 10, -0.6, 3.4); X.restore();
      flat('#ffd9a8', 0.8, -2.4, 6, -0.6, 5.2, 1.6, 1.4, 0.8); flat('#ffd9a8', 8, -0.6, 12, -2.2, 11.4, 0.8, 8.4, 1.6);
      X.beginPath();
      X.moveTo(-11, -4); X.quadraticCurveTo(-12, -17, 2, -18.4); X.quadraticCurveTo(14.6, -17.6, 14.4, -5); X.lineTo(8.6, -3.8); X.lineTo(8.4, 6.4); X.lineTo(6.6, 6.4); X.lineTo(6.2, -3.4); X.lineTo(-0.6, -5); X.lineTo(-0.4, 2.4); X.lineTo(4.6, 4.8); X.lineTo(4.2, 15.6); X.lineTo(-2.4, 12); X.quadraticCurveTo(-5, 8, -8.6, 13.6); X.quadraticCurveTo(-12, 6, -11, -4); X.closePath(); inked(C.bronze, [-12, -18.4, 14.6, 15.6]);
      wash(C.bronzeL, 0.35, -8, -6, -7, -13, 1, -15.6, 4, -14, -2, -11, -5, -5, -5, 4, -7, 5); line(dk(C.bronze, 0.55), 1, -10, -6.8, 3, -8.6, 13.6, -7.4); crease(C.bronzeL, 0.8, 0.6, -9.8, -7.8, 3, -9.6, 13.4, -8.4); crease(dk(C.bronze, 0.6), 0.8, 0.8, -8.4, -5, -8, -11, -3, -14); for (const [x, y] of [[-7.6, 9.6], [-1.6, 9.6], [2.6, 11.6]]) dot(C.bronzeL, x, y, 0.7); line(C.bronzeL, 1.1, 7.5, -4, 7.5, 5);
    },
    held(J, C, side) { along(J['h' + side], side === 'A' ? J.P.w : J.P.v, () => Arms.xiphos(J)); }
  },

  athena: {
    col: { skin: '#e6b68c', hair: '#5e3524', cloth: '#f6efdf', main: '#2a72a8', trim: GOLD, crest: '#fbf8f0' },
    alt: { cloth: '#ead9f0', main: '#7a2f5e', trim: '#dfe3ea', crest: '#ff9c7a', hair: '#c98f3e' },
    back(J, C) { cape(J, C.main, J.sA[0] + 3, J.neck[1] + 2, 12, 34, 56, { hem: C.trim }); const s = (J.sway - J.lift) * 34 + Math.sin(J.t * 0.07) * 3, x = J.head[0] - 5, y = J.head[1] + 1; tress(C.hair, [x + 2, y + 3, 92 + s, 30, 8, -5], [x, y, 112 + s, 36, 8.4, 6], [x + 1, y + 2, 101 + s, 38, 8.4, 5]); },
    torso(J, C, B) {
      chest(C.cloth, B.torso, B.sh, 5.8);
      poly(C.trim, -10.4, -25, -3, -28.4, 5, -28.2, 10, -24.6, 9.4, -15, 5, -11, 0, -13, -5, -10.4, -9.6, -14.6);
      for (let r = 0; r < 3; r++) for (let i = 0; i < 4; i++) arcLine(dk(C.trim, 0.42), 1, -6.4 + i * 4.4 + (r % 2) * 2, -23 + r * 3.6, 2.4, 0.2, Math.PI - 0.2);
      gem(C.main, 2.4, -21.4, 2.7); line(C.main, 2.6, -7, -4.4, 7, -4.4);
    },
    skirt(J, C, B) { skirt(J, B, C.cloth, 1.66, { hem: C.main, hemW: 4.6, flare: 6, w: 7.4 }); belt(J, B, C.trim, 7, C.main); },
    leg: { shoe: '#a5763a', straps: '#a5763a' }, arm: { cuff: GOLD },
    head(J, C) {
      const w = J.sway * 6, l = J.lift * 6;
      face(C.skin, 0, { brow: C.hair, calm: true, chin: 12, iris: '#5f8fb8', lash: true, lips: '#c2504e' });
      hair(C.hair, -9.6, -4, -5, -7, -3.4, 0, -5.4, 7, -9, 9, -12, 6); tress(C.hair, [-6, 0, 98, 13, 3.6, 2], [-8, 1, 108, 15, 4.4, 2.6]);
      blob(C.crest, 12, -16, 9, -27, -2, -31, -14, -27, -21 - w, -16 - l, -23 - w, -3 - l, -17 - w * 0.6, 2 - l, -14, -7, -8, -15, 2, -19); line(C.main, 3.4, 10.4, -18, 3, -23, -7, -22, -14, -14, -17 - w * 0.6, -4 - l);
      poly(C.trim, -11, 1, -12.4, -9, -7, -16.6, 2, -18.8, 11.4, -15, 14.8, -7.4, 8, -9.4, 0, -8, -5, -4.4, -4.6, 6.4, -8.6, 7);
      wash('#ffffff', 0.22, -10.2, -4, -10.4, -9.6, -5.6, -14.8, 1.4, -16.6, -1, -10.6, -6, -7); line(dk(C.trim, 0.5), 1.1, -8, -6.4, 0, -10.4, 11, -11); leaf(C.main, -7.4, -1, -100, 7, 2.3);
      ball(C.trim, -6.6, 8.6, 1.7);
    },
    held(J, C, side) { if (side === 'A') along(J.hA, J.P.w, () => Arms.spear(J)); },
    over(J, C) { frame([J.hB[0] + 3, J.hB[1]], (J.P.v - 90) * D2R * 0.3, () => Arms.aegisShield()); }
  },

  shiva: {
    col: { skin: '#94bbe2', hair: '#3d2a2c', hair2: '#735044', cloth: '#f29a35', stripe: '#3a1a10', main: '#e2571f', trim: GOLD, bead: '#8a3f1e', snake: '#3f9a5e' },
    alt: { skin: '#d9d3cf', cloth: '#e9e2d2', stripe: '#2f3540', main: '#7b2fa0', snake: '#d9a02f', bead: '#3f2a55' },
    back(J, C) {
      for (const [x, y, len, d, q, ph] of [[-6, 2, 40, -26, 34, 0], [-7, -2, 44, -44, 40, 1.2], [-4, 5, 36, -10, 20, 2.1], [-7, -5, 34, -64, 44, 3]]) rope(ph % 2 ? C.hair : C.hair2, 3.2, 1.4, strand(J, J.head[0] + x, J.head[1] + y, len, d, q, ph));
      const s = (J.sway - J.lift) * 30 + Math.sin(J.t * 0.06) * 3; tress(C.hair, [J.head[0] - 5, J.head[1] + 3, 104 + s, 34, 5.6, 5], [J.head[0] - 6, J.head[1], 122 + s, 32, 5.6, -5], [J.head[0] - 5, J.head[1] - 3, 144 + s, 28, 5, 5]);
    },
    torso(J, C, B) {
      chest(C.skin, B.torso, B.sh, 6.8); muscles(dk(C.skin, 0.5), B.torso, B.sh);
      line(C.stripe, 5.6, -8.6, -26, 6.6, -5); line(C.cloth, 3.6, -8.6, -26, 6.6, -5); for (const q of [0.2, 0.45, 0.7]) line(C.stripe, 1.3, lerp(-10, 5, q), lerp(-24, -4, q), lerp(-7, 8, q), lerp(-26, -7, q));
      for (let i = 0; i < 9; i++) { const a = 0.35 + (i / 8) * 2.4; ball(C.bead, 1 + Math.cos(a) * 8.4, -27 + Math.sin(a) * 9.4, 1.55); }
    },
    skirt(J, C, B) {
      skirt(J, B, C.cloth, 0.98, { flare: 5, w: 7.4, deco: d => { for (let i = 0; i < 7; i++) { const q = 0.06 + i * 0.145, a = mid(d.b0, d.f0, q), x0 = d.h[0] - d.w + 2 * d.w * q; flat(C.stripe, lerp(x0, a[0], 0.2 + (i % 2) * 0.22), lerp(d.top, a[1], 0.2 + (i % 2) * 0.22), lerp(x0, a[0], 0.62) + 2.2, lerp(d.top, a[1], 0.62), lerp(x0, a[0], 0.95), a[1]); } } });
      belt(J, B, C.main, 7, C.trim); rope(C.main, 2.6, 3.6, strand(J, J.hip[0] + 3, J.hip[1] - 2, 21, -6, 0, 2, 4));
    },
    leg: { anklet: GOLD }, arm: { cuff: '#8a3f1e', cuff0: 0.66, band: '#8a3f1e' },
    mid(J, C) { const n = J.neck, b = Math.sin(J.t * 0.06) * 1.2; rope(C.snake, 2.9, 2.2, [n[0] - 9, n[1] + 5, n[0] - 4, n[1] + 2.4, n[0] + 4, n[1] + 3.4, n[0] + 10, n[1] + 5, n[0] + 16, n[1] + 1 + b]); blob(C.snake, n[0] + 12, n[1] + 1 + b, n[0] + 14, n[1] - 6 + b, n[0] + 22, n[1] - 5 + b, n[0] + 23, n[1] + b, n[0] + 17, n[1] + 3 + b); dot('#ffe66b', n[0] + 19, n[1] - 2 + b, 1.05); line('#ff4b4b', 0.9, n[0] + 22, n[1] + b, n[0] + 26, n[1] + 0.8 + b); },
    head(J, C) {
      hair(C.hair, -9, 2, -12, -8, -4, -17, 8, -15, 6, -8, -4, -3);
      face(C.skin, 0, { brow: C.hair, iris: '#3a2418' });
      hair(C.hair, -10, 5, -11, -8, -2, -16.6, 9, -14.4, 13, -7.6, 5, -9.6, -3, -7, -6, 0);
      for (const y of [-8.8, -7, -5.2]) line('#ffffff', 0.95, 2.4, y - 0.3, 10.4, y);
      oval('#fff2c8', 6.6, -7.2, 1.6, 3.1, 0.06); dot('#ff5a1e', 6.7, -7, 1.35);
      ball(C.hair, -1, -20, 7.6); hair(C.hair2, -8, -18, -4, -25, 3, -26, 5, -20, 0, -15.6, -6, -14.6); line(C.hair, 1.4, -6, -19, 0, -23); line(C.hair, 1.4, -5, -16.6, 3, -20.4); line(C.trim, 2.6, -8, -13.6, 6, -14.8);
      frame([8.6, -21], 0.5, () => { X.beginPath(); X.arc(0, 0, 6.4, -1.9, 1.9); X.arc(-3.4, 0, 6.4, 1.45, -1.45, true); X.closePath(); inked('#fff8de', [-6, -6.4, 6.4, 6.4]); });
      ball(C.trim, -7, 5.4, 1.8);
    },
    held(J, C, side) { if (side === 'A') along(J.hA, J.P.w, () => Arms.trishula(J)); }
  },

  vishnu: {
    col: { skin: '#3f7ad6', cloth: '#f9b92f', main: '#d93a2f', trim: '#ffd45c', hair: '#1a1430', shawl: '#ffd98a' },
    alt: { skin: '#2f9a8f', cloth: '#f4efe4', main: '#2f55b8', shawl: '#cfe4ff' },
    back(J, C) {
      frame([J.head[0], J.head[1] - 6], J.t * 0.006, () => { haze('#ffcf3a', 44, 0.5); for (let i = 0; i < 16; i++) leaf(C.trim, Math.cos((i / 16) * TAU) * 21, Math.sin((i / 16) * TAU) * 21, (i / 16) * 360, 8, 2.5); X.beginPath(); X.arc(0, 0, 21, 0, TAU); X.lineWidth = 5; X.strokeStyle = INK; X.stroke(); X.lineWidth = 2.6; X.strokeStyle = C.trim; X.stroke(); });
      rope(C.shawl, 4, 6, strand(J, J.sA[0] - 3, J.sA[1] + 4, 56, -34, 26, 0.3)); rope(C.main, 1.4, 2, strand(J, J.sA[0] - 3, J.sA[1] + 7, 54, -34, 26, 0.3));
      const s = { sA: [J.sA[0] - 1, J.sA[1] + 3], sB: [J.sB[0] + 1, J.sB[1] + 3] }, k = Math.sin(J.t * 0.05) * 4, d = (J.P.a1 - 18) * 0.12;
      const q = Object.assign({}, J, s); q.eA = seg(s.sA, -122 + k + d, 15); q.hA = seg(q.eA, -172 + k, 15); q.eB = seg(s.sB, 122 - k + d, 15); q.hB = seg(q.eB, 172 - k, 15);
      arm(q, J.B, 'B', C.skin, { cuff: C.trim, band: C.trim }); if (!J.o.empty) frame([q.hB[0] + 1, q.hB[1] - 13], J.t * 0.14, () => Arms.chakra(9.4));
      const sk = dk(C.skin, 0.12); arm(q, J.B, 'A', sk, { cuff: C.trim, band: C.trim }); frame([q.hA[0] - 2, q.hA[1] - 8], -0.9, () => Arms.conch());
    },
    torso(J, C, B) {
      chest(C.skin, B.torso, B.sh, 6.6); muscles(dk(C.skin, 0.55), B.torso, B.sh);
      blob(C.trim, -10, -26, 0, -30, 10, -26, 7, -20, 1.4, -17.6, -6, -20.6); line(dk(C.trim, 0.45), 1.1, -7, -24, 1, -21, 7.6, -24); gem('#e5304a', 1.6, -21, 2.4);
    },
    skirt(J, C, B) {
      skirt(J, B, C.cloth, 1.78, { hem: C.main, flare: 4.5, w: 7.4 }); belt(J, B, C.trim, 7.2, '#e5304a'); rope(C.main, 3, 4.2, strand(J, J.hip[0] + 3, J.hip[1] - 3, 31, 2, 0, 1.4, 4));
      const n = J.neck, h = J.hip; for (let i = 0; i <= 12; i++) { const a = (i / 12) * Math.PI, x = lerp(n[0], h[0], Math.sin(a) * 0.9) + Math.cos(a) * 8.6 + 1, y = lerp(n[1] + 5, h[1] + 13, Math.sin(a)); ball(['#ff6f59', '#ffffff', '#5fbf6a'][i % 3], x, y, 2.15); }
    },
    leg: { anklet: '#ffd45c' }, arm: { cuff: '#ffd45c', band: '#ffd45c' },
    head(J, C) {
      { const s = (J.sway - J.lift) * 26 + Math.sin(J.t * 0.06) * 2; hair(C.hair, -8, -8, -12, 2, -12, 10, -7, 12, -3, 6, 0, -6); tress(C.hair, [-10, 1, 118 + s, 20, 6.6, 4], [-6, 8, 94 + s, 17, 6, -3], [-9, 5, 106 + s, 21, 6.6, 3.6]); }
      face(C.skin, 0, { calm: true, brow: C.hair, iris: '#4a2414', lips: '#c0303e' });
      hair(C.hair, -9.4, 5, -10, -6, -4, -8, -4.4, 1); ball(C.trim, -6.4, 7, 2.6);
      poly(C.trim, -11, -6, -11.4, -12, -8, -14, -8.6, -21, -4.6, -23, -3.6, -30, 1.6, -38, 6.6, -30, 7.4, -23, 11, -21, 10.4, -14, 13.6, -12, 13.2, -6.4, 4, -8.6);
      wash('#ffffff', 0.22, -9.6, -8, -9.8, -11.4, -6.4, -13.4, -7, -19.8, -3.4, -22, -2.2, -29, 1.4, -34, 0, -22, -2, -14, -3, -8.6);
      line(dk(C.trim, 0.5), 1.2, -8, -14, 1.6, -15.6, 10.4, -14); line(dk(C.trim, 0.5), 1.2, -4.6, -23, 1.6, -24, 7.4, -23); gem('#e5304a', 2.8, -18.6, 2.7); gem('#35c5e0', 2, -27.6, 1.8);
      line('#ffffff', 1.3, 5.2, -7, 6.2, -3.4, 7.6, -7); line('#e5304a', 1.3, 6.3, -7, 6.4, -4.6);
    },
    held(J, C, side) { if (side === 'A') along(J.hA, J.P.w, () => Arms.gadaSlim(J)); else frame([J.hB[0] + 1, J.hB[1] - 7], 0.12, () => Arms.lotus()); }
  },

  kali: {
    maw: false,
    col: { skin: '#4a4f96', hair: '#150e22', hair2: '#33264d', cloth: '#d42340', main: '#8a0f2c', trim: '#f7c64e', flower: '#ff3550' },
    alt: { skin: '#7a3f5a', cloth: '#2f2a5a', main: '#17133a', flower: '#ffb52e', hair2: '#5a2a3a' },
    back(J, C) {
      const h = J.head, q0 = (J.sway - J.lift) * 34, m = i => q0 + Math.sin(J.t * 0.08 + i) * 5, at = (dx, dy, deg, len, wd, c, i) => [h[0] + dx, h[1] + dy, deg + m(i), len, wd, c];
      tress(C.hair2, at(0, -6, 186, 34, 11, 7, 0), at(-4, -3, 160, 48, 13, 8, 1), at(-5, 2, 138, 60, 14, 9, 2), at(-4, 6, 116, 66, 14, 9, 3), at(-1, 8, 96, 60, 13, 7, 4), at(4, 7, 78, 44, 11, -6, 5));
      tress(C.hair, at(-2, -5, 173, 42, 12, -7, 6), at(-5, -1, 149, 56, 13, -8, 7), at(-5, 4, 127, 66, 14, -8, 8), at(-3, 7, 106, 66, 14, -7, 9), at(2, 8, 87, 52, 12, 6, 10));
      const s = { sA: [J.sA[0] - 1, J.sA[1] + 2], sB: [J.sB[0] + 1, J.sB[1] + 2] }, k = Math.sin(J.t * 0.07) * 5, e = J.o.rage || 0;
      const q = Object.assign({}, J, s); q.eA = seg(s.sA, -112 + k - e * 20, 15); q.hA = seg(q.eA, -165 + k, 15); q.eB = seg(s.sB, 118 - k + e * 16, 15); q.hB = seg(q.eB, 168 - k, 15);
      along(q.hB, 172, () => { X.scale(0.72, 0.72); Arms.trishula(J); });
      arm(q, J.B, 'B', C.skin, { cuff: C.trim, band: C.trim }); arm(q, J.B, 'A', dk(C.skin, 0.1), { cuff: C.trim, band: C.trim }); claws(q.hA, -165, C.flower);
    },
    torso(J, C, B) {
      chest(C.skin, B.torso, B.sh, 5.6); poly(C.cloth, -9.6, -25, -3, -21.4, 3, -21.4, 9.6, -25, 9, -14.6, 0, -12, -9, -14); line(C.trim, 1.8, -9, -24.4, -3, -20.8, 3, -20.8, 9, -24.4); line(C.trim, 1.8, -8.4, -13.8, 0, -11.8, 8.4, -14.2); line(dk(C.skin, 0.5), 1, 1.6, -9.6, 1.6, -4);
    },
    skirt(J, C, B) {
      skirt(J, B, C.cloth, 1.5, { hem: C.trim, flare: 8, w: 7 }); belt(J, B, C.trim, 7, C.flower); rope(C.main, 3, 5, strand(J, J.hip[0] - 3, J.hip[1] - 2, 32, -10, 0, 0.6, 5));
      const n = J.neck, h = J.hip; for (let i = 0; i <= 9; i++) { const a = (i / 9) * Math.PI, x = lerp(n[0], h[0], Math.sin(a) * 0.8) + Math.cos(a) * 8 + 1, y = lerp(n[1] + 5, h[1] + 3, Math.sin(a)); ball(C.flower, x, y, 2.7); dot('#ffd35a', x, y, 0.8); }
    },
    leg: { anklet: GOLD }, arm: { cuff: GOLD, band: GOLD },
    head(J, C) {
      hair(C.hair, -10, 9, -13, -5, -6, -17, 7, -16, 6, -7, -4, -2);
      face(C.skin, '#ff4a3a', { brow: C.hair, mouth: false, glow: true, lash: true });
      blob('#7a0f22', 3, 6.8, 6, 6, 9.8, 6.2, 8.6, 9.6, 5, 10); flat('#ffffff', 3.8, 7, 9.2, 6.6, 8.8, 7.8, 4.2, 8.2); blob('#ff5a72', 4.8, 8.6, 8, 8.4, 8, 14, 6.4, 15.4, 5, 13.6);
      hair(C.hair, -10, 7, -11.4, -8, -2, -15.4, 9, -13.4, 12.6, -7.4, 5, -9, -4, -6, -6.4, 2);
      oval('#ffe9d6', 6.6, -6.2, 1.5, 2.9, 0.06); dot('#ff2b2b', 6.7, -6, 1.25);
      poly(C.trim, -11, -8, -13.4, -17.4, -7.4, -14.6, -5.4, -25, 0, -17, 4, -30, 7.4, -17, 12.6, -23, 13.4, -9.4, 4, -12.6); wash('#ffffff', 0.22, -9.6, -10, -11, -14.6, -6, -12.4, -4.6, -19.6, -1, -13.6); gem(C.flower, 4.4, -17.6, 2.7); gem(C.flower, -6, -15.8, 1.6); gem(C.flower, 11, -15.4, 1.6);
      ball(C.trim, -6.6, 6.6, 2.7); arcLine(C.trim, 1.3, 8.8, 5.2, 2.1, 0.4, 4);
    },
    held(J, C, side) { if (side === 'A') along(J.hA, J.P.w, () => Arms.khadga(J)); },
    over(J, C) { claws(J.hB, J.P.b1 + J.P.b2, '#ff3550'); }
  },

  hanuman: {
    maw: [10, 9.4, 1.2],
    col: { skin: '#d9883c', face: '#f7c592', cloth: '#e0392b', main: '#ffb02e', trim: '#ffd24d', hair: '#9a4f1c' },
    alt: { skin: '#e6e2d8', face: '#f2b7a0', cloth: '#2c6fb0', main: '#7fd0e0', hair: '#a9a394' },
    back(J, C) {
      const pts = strand(J, J.hip[0] - 5, J.hip[1] + 2, 92, -58, -238, 0, 9), e = pts.slice(-2); rope(C.skin, 3.9, 2.5, pts); ball(C.hair, e[0], e[1], 5.4);
      rope(C.main, 3, 5, strand(J, J.sA[0] - 2, J.sA[1] + 3, 46, -30, 18, 0.8));
    },
    torso(J, C, B) {
      chest(C.skin, B.torso, B.sh, 8.6); muscles(dk(C.skin, 0.6), B.torso, B.sh); wash(lt(C.skin, 0.4), 0.34, 0, -23, 7, -24, 9, -17, 6, -5, 0, -4, -2, -14);
      line(INK, 4.6, -11, -26, 1, -18.6, 11, -26); line(C.trim, 2.8, -11, -26, 1, -18.6, 11, -26); gem('#e5304a', 1, -18, 3); line('#fff4dc', 1.3, -8, -26, 7, -2);
    },
    skirt(J, C, B) { skirt(J, B, C.cloth, 0.98, { hem: C.trim, flare: 7, w: 8.6 }); belt(J, B, C.trim, 8.4, '#e5304a'); rope(C.main, 3.4, 5, strand(J, J.hip[0] + 3, J.hip[1] - 2, 27, 0, 0, 1.7, 4)); },
    leg: { anklet: '#ffd24d' }, arm: { cuff: '#ffd24d', band: '#ffd24d' },
    head(J, C) {
      hair(C.hair, -10, 11, -17, 3, -14, -8, -4, -14, 4, -9, -3, 6, -4, 14); ball(C.face, -11, 1, 4.2); dot(dk(C.face, 0.3), -11, 1.4, 1.8);
      tress(C.skin, [-9, -4, 150, 10, 5, 2.4], [-9, 1, 136, 11, 5, 2.4], [-8, 6, 122, 11, 5, 2.4], [-4, 10, 108, 10, 5, 2], [1, 11.6, 96, 8, 4.4, 1.6]);
      blob(dk(C.skin, 0.25), -9, -8, 0, -13.4, 11, -10, 12.6, 0, 9, 9, 0, 12, -8, 7); soft(C.skin, -8, -7.6, 0, -12, 9, -9.4, 11, -1, 7, 7, -1, 10, -7, 6);
      blob(C.face, 0.6, -5.4, 6.4, -4, 12.4, -5.4, 13, 0, 16.4, 4, 15, 10.4, 8, 14, 1.4, 11.4, -0.6, 4);
      eyes(0, C.hair, false, { iris: '#6a3a14' }); tone(dk(C.face, 0.5), 0.5, 3, 7, 5, 5); tone('#ffffff', 0.4, 10, 1.6, 4, 2); soft(dk(C.face, 0.6), 10.6, 3.2, 12, 4.8, 13.8, 3.4, 13, 5.4, 11.4, 5.4); crease(dk(C.face, 0.6), 0.6, 0.7, 12, 5.4, 11.8, 7, 11.4, 8.6); crease('#5a1c18', 1, 1.1, 4.6, 8.4, 9.6, 11, 15, 7.6); crease(dk(C.face, 0.4), 0.7, 0.8, 7.4, 11.6, 10.4, 12.4, 13, 11.2); crease(dk(C.face, 0.5), 0.5, 0.7, 2.4, 4, 3.4, 7, 5, 8.4);
      poly(C.trim, -11, -7.4, -13, -14.6, -6, -14, -5, -21, 1, -20, 4, -32, 7, -20, 12, -21.4, 12, -14, 15, -14, 13.6, -7.4, 4, -10); wash('#ffffff', 0.22, -9.6, -9, -10.6, -13, -4.4, -12.4, -3.6, -18.8, 1.4, -18, 3.4, -25, 2, -11); gem('#e5304a', 4.6, -15, 2.7); line(dk(C.trim, 0.5), 1.1, -10, -11.6, 4, -13.6, 13, -11.6);
      ball(C.trim, -11, 6.4, 1.9);
    },
    held(J, C, side) { if (side === 'A') along(J.hA, J.P.w, () => Arms.gada(J)); }
  },

  indra: {
    col: { skin: '#f0c08a', armor: '#f6c445', armor2: '#c98a22', cloth: '#0f8b93', main: '#f7f1e2', trim: '#ffe08a', hair: '#2a1a1e', gem: '#3fe0ff' },
    alt: { armor: '#cfd9e6', armor2: '#8492a8', cloth: '#7a2f8f', trim: '#f4f8ff', gem: '#ffb84d' },
    back(J, C) {
      cape(J, '#8a6ad0', J.sA[0] + 2, J.neck[1] + 2, 15, 40, 56, { hem: C.trim, bands: ['#8a5ae0', '#3a8bff', '#3fc27a', '#ffdf4d', '#ff9a34', '#e8413c'] });
    },
    torso(J, C, B) {
      chest(C.armor, B.torso, B.sh, 6.8);
      { X.save(); X.beginPath(); X.rect(-9.6, -22, 20.6, 22); X.clip(); scales(C.armor, -9, -20, 12, 0, 2.3); X.restore(); }
      blob(C.trim, -12, -25, 0, -30.4, 12, -25, 7, -20.6, 1.4, -18.4, -6, -20.6); gem(C.gem, 1.6, -23, 2.8);
    },
    skirt(J, C, B) { skirt(J, B, C.cloth, 1.42, { hem: C.trim, flare: 6, w: 7.6, deco: d => { flat(C.main, d.h[0], d.top, d.h[0] + 5, d.top, lerp(d.b0[0], d.f0[0], 0.8), d.f0[1] + 5, lerp(d.b0[0], d.f0[0], 0.52), d.f0[1] + 6); for (const q of [0.15, 0.35]) { const p = mid(d.b0, d.f0, q); line(dk(C.cloth, 0.45), 1.2, d.h[0] - d.w + 2 * d.w * q, d.top + 4, p[0], p[1]); } } }); belt(J, B, C.armor, 7.2, C.gem); },
    leg: { greave: '#f6c445', shoe: '#c98a22' }, arm: { cuff: '#f6c445', band: '#f6c445' },
    pauldron(J, C, side) { const k = side === 'B' ? dk(C.armor, 0.25) : C.armor; frame(J['s' + side], J.lean, () => { lames(k, 7.8); poly(k, -9, 3, -14, -9, -3, -7.6, 7, -5, 6.6, 3, -1, 6); if (side === 'A') { line(C.armor2, 1.2, -8.6, -4, 5, -2.6); gem(C.gem, -1, 0.6, 1.8); } }); },
    head(J, C) {
      { const s = (J.sway - J.lift) * 26 + Math.sin(J.t * 0.06) * 2; hair(C.hair, -8, -8, -12, 2, -12, 10, -7, 12, -3, 6, 0, -6); tress(C.hair, [-10, 1, 116 + s, 19, 6.4, 4], [-6, 8, 94 + s, 15, 6, -3], [-9, 5, 104 + s, 19, 6.4, 3.4]); }
      face(C.skin, 0, { brow: C.hair, mouth: false, iris: '#1f9fc0' }); hair(C.hair, -9.4, 5, -10, -6, -4, -8, -5, 1);
      lipsIn(C.skin); whiskers(C.hair, 1.12, 16);
      ball(C.armor, -6.8, 7, 2.5);
      poly(C.armor, -11.6, -5.4, -19, -17, -9.6, -14.6, -9, -22, -3, -20.6, 2.6, -34, 7.4, -20.6, 12, -22.6, 13, -14, 18.6, -15, 13.6, -5.6, 4, -8.6);
      wash('#ffffff', 0.22, -10, -7.6, -14, -13.6, -8, -12.6, -7.4, -19, -2, -18.4, 1.8, -27, 1, -9.6); line(C.armor2, 1.2, -10, -12, 3, -14.4, 13.4, -12); gem(C.gem, 4.2, -18, 3.2); gem(C.gem, -6.4, -15.6, 1.5); gem(C.gem, 11.6, -16, 1.5);
    },
    held(J, C, side) { if (side === 'A') along(J.hA, J.P.w, () => Arms.vajraSpear(J)); }
  },

  apollo: {
    col: { skin: '#e9b184', hair: '#f3bb3e', hair2: '#c2761d', cloth: '#fff3dc', main: '#e8541e', trim: GOLD },
    alt: { cloth: '#2f3d7c', main: '#3fb0c8', hair: '#efe6da', hair2: '#a79fb8' },
    back(J, C) {
      frame([J.head[0] - 1, J.head[1] - 1], J.t * 0.007, () => { haze('#ffb03a', 45, 0.6); for (let i = 0; i < 14; i++) leaf(i % 2 ? '#ff9a2e' : C.trim, Math.cos((i / 14) * TAU) * 19, Math.sin((i / 14) * TAU) * 19, (i / 14) * 360, i % 2 ? 10 : 15, 3.4); X.beginPath(); X.arc(0, 0, 19.4, 0, TAU); X.lineWidth = 5.4; X.strokeStyle = INK; X.stroke(); X.lineWidth = 3; X.strokeStyle = C.trim; X.stroke(); });
      cape(J, C.main, J.sA[0] + 3, J.neck[1] + 2, 12, 32, 50, { hem: C.trim });
      along([J.neck[0] - 9, J.neck[1] + 13], 206, () => { for (const y of [-3, 0.4, 3.6]) { line('#fff6dc', 1.6, 8, y, 26, y * 1.3); poly('#ff7a1e', 21, y * 1.3 - 3, 29, y * 1.3 - 2.4, 26, y * 1.3, 29, y * 1.3 + 2.4, 21, y * 1.3 + 3); } poly('#9a4f22', -15, -5, 14, -6, 14, 6, -15, 5); band(C.trim, [9, 0], [14, 0], 0, 1, 6.6); band(C.trim, [-15, 0], [-11, 0], 0, 1, 5.6); });
    },
    torso(J, C, B) {
      chest(C.skin, B.torso, B.sh, 6.8); muscles(dk(C.skin, 0.55), B.torso, B.sh);
      poly(C.main, 9.6, -26, 4, -29.6, -9.8, -8, -8.6, 1, -2, -3); fold(C.main, 1.2, 8, -25, 2, -12, -4, -4); fold(C.main, 1.2, 5.6, -28, -1, -17, -7, -5); line(C.trim, 1.6, 4, -29, -9.4, -8.4); line('#8a4a22', 2.4, -10, -26, 8, -6); ball(C.trim, 7.4, -26.8, 3.2); gem('#ff7a1e', 7.4, -26.8, 1.7);
    },
    skirt(J, C, B) { skirt(J, B, C.cloth, 1.06, { hem: C.trim, flare: 7 }); belt(J, B, C.trim, 7.2, '#ff7a1e'); rope(C.main, 3, 4.6, strand(J, J.hip[0] - 1, J.hip[1] - 2, 26, 2, 0, 1.2, 4)); },
    leg: { shoe: '#c98a3a', straps: '#f0c25a' }, arm: { cuff: GOLD, band: GOLD, cuff0: 0.24 },
    head(J, C) {
      const w = J.sway * 4, l = J.lift * 5;
      hair(C.hair2, -7, -13, 6, -16, 11, -9, 0, -3, -4, 7, -8, 12 - l, -15 - w, 9 - l, -16 - w, 0, -14, -8);
      face(C.skin, 0, { brow: C.hair2, calm: true, iris: '#e08a1c', chin: 12.4 });
      hair(C.hair, -10, 4, -12.6, 0, -12.6, -6, -11, -12, -5, -16, 0, -15.6, 5, -17, 10, -14, 13, -11, 13, -6.4, 9.4, -7.6, 7, -10.2, 2, -7.4, -2, -9, -5, -4.4, -6, 1);
      const s = (J.sway - J.lift) * 20 + Math.sin(J.t * 0.07) * 2; tress(C.hair, [-9.6, 3, 98 + s, 10, 4.8, 3.6], [-11.4, -2, 116 + s, 11, 5, 3.8], [-10.4, -8, 142 + s, 11, 5.2, 3.8], [-5, -13.4, 166 + s * 0.6, 11, 5.4, 4], [2, -15.4, 188, 11, 5.4, 4], [8.4, -13.6, 208, 10, 5, 3.6], [13, -9, 228, 8, 4.2, 3]);
      tress(lt(C.hair, 0.2), [-5.6, -4, 112, 9, 3.8, 3], [-6, -9, 150, 9, 4, -3], [0, -11.4, 176, 9, 4.2, 3.2], [6.6, -11.4, 196, 9, 4, 3]);
      for (const [x, y, a] of [[-9.4, -4.6, -120], [-7, -9.4, -98], [-2, -11.6, -74], [4, -11.6, -52], [9.4, -9.4, -30]]) leaf('#ffe27a', x, y, a, 7.6, 2.8);
      line(C.trim, 2.1, -10, -3.6, -5, -8, 3, -9.6, 12, -8);
    },
    held(J, C, side) { if (side === 'A' && !J.o.empty) along(J.hA, J.P.w, () => Arms.bow(J)); }
  },

  medusa: {
    col: { skin: '#a5c983', cloth: '#1d5a4a', main: '#5b2a78', trim: '#e8c25a', snake: '#3f9a4a', snake2: '#1d5a34', scale: '#2f7a4a', eye: '#ffe14a' },
    alt: { skin: '#c9b0d8', cloth: '#6a1f3c', main: '#2a2440', snake: '#c2503a', snake2: '#6a1f1c', scale: '#a8402f' },
    back(J, C) {
      const p = strand(J, J.hip[0] - 3, J.hip[1] + 6, 104, -34, -96, 0.5, 11), e = p.slice(-2); rope(C.scale, 9, 2, p, e); if (!FLATART) for (let i = 1; i < 10; i++) { const r = lerp(8, 2.4, i / 10); crease(C.snake2, 0.7, 1.6, p[2 * i] - r * 0.7, p[2 * i + 1] - r * 0.6, p[2 * i], p[2 * i + 1] + r * 0.5, p[2 * i] + r * 0.7, p[2 * i + 1] - r * 0.6); }
      cape(J, C.main, J.sA[0] + 3, J.neck[1] + 3, 11, 30, 50, { ragged: 3 });
      const h = J.head; for (const [x, y, len, d, q, ph] of [[-7, -5, 27, -118, 120, 0], [-8, 2, 28, -84, 110, 1.4], [-6, 8, 27, -48, 90, 2.6], [-3, -9, 25, -158, 110, 3.4]]) this.viper(J, C, h[0] + x, h[1] + y, len, d, q, ph, dk(C.snake, 0.22));
    },
    viper(J, C, x, y, len, deg, curl, ph, col) {
      const p = strand(J, x, y, len, deg, curl + Math.sin(J.t * 0.07 + ph) * 34, ph, 7), n = p.length; rope(col, 2.9, 2, p);
      frame([p[n - 2], p[n - 1]], Math.atan2(p[n - 1] - p[n - 3], p[n - 2] - p[n - 4]), () => { if (Math.sin(J.t * 0.11 + ph * 3) > 0.3) line('#ff5a72', 0.9, 5, 0.4, 9, 0.2); blob(col, -2.6, -2, 1, -3.7, 6, -2, 6.4, 1.2, 1, 3.5, -2.6, 2.2); wash('#ffffff', 0.35, 0, -2.6, 4, -2.2, 3, -0.6, 0, -0.8); dot(C.eye, 2.7, -1.3, 1.05); dot(INK, 3, -1.3, 0.5); });
    },
    torso(J, C, B) {
      chest(C.skin, B.torso, B.sh, 5.4); poly(C.cloth, -9.8, -24.6, -3, -21, 3, -21, 9.8, -24.6, 9, -14, 5.6, -6, 6.4, 2, -6.4, 2, -5.6, -6, -9, -14);
      { X.save(); pathPoly([-9, -20, 9, -20, 8.6, -14, 5.4, -6, 6.2, 2, -6.2, 2, -5.4, -6, -8.6, -14]); X.clip(); scales(C.cloth, -8, -18, 10, 2, 1.9); X.restore(); }
      line(C.trim, 1.9, -9.4, -24, -3, -20.4, 3, -20.4, 9.4, -24); gem(C.eye, 1, -20.6, 2.5);
    },
    skirt(J, C, B) { skirt(J, B, C.cloth, 1.6, { hem: C.trim, flare: 7, w: 7, deco: d => scales(C.cloth, d.b0[0] - 6, d.top + 5, d.f0[0] + 6, d.f0[1], 3.1) }); belt(J, B, C.trim, 6.8, C.eye); rope(C.main, 2.6, 4, strand(J, J.hip[0] + 3, J.hip[1] - 2, 30, -2, 0, 1.6, 4)); },
    leg: { anklet: '#e8c25a' }, arm: { cuff: '#e8c25a', band: '#e8c25a', cuff0: 0.4 },
    head(J, C) {
      this.viper(J, C, -5, 9, 20, -28, 60, 4.4, C.snake); face(C.skin, C.eye, { glow: true, lash: true, brow: C.snake2, lips: '#6a1f4a', chin: 12.2 });
      flat('#ffffff', 5, 8, 6, 8, 5.5, 10.4); flat('#ffffff', 7.6, 7.9, 8.6, 7.8, 8.1, 10);
      for (const [x, y] of [[-6, 6], [-4.4, 8.6], [-7.2, 9]]) arcLine(dk(C.skin, 0.4), 0.9, x, y, 1.7, 0.2, 2.8);
      soft(C.snake2, -10, 3, -11, -7, -3, -14.6, 8, -13.6, 12.6, -8, 5, -8.4, -3, -7, -6, 0);
      for (const [x, y, len, d, q, ph] of [[-8, -3, 24, -104, 150, 5], [10, -9, 19, 118, 90, 6.1], [-6, -9, 25, -140, 130, 0.7], [6, -12, 21, 140, 84, 2.1], [-1, -12, 24, 188, 96, 3.8]]) this.viper(J, C, x, y, len, d, q, ph, C.snake);
      poly(C.trim, -11, -6, -9.6, -10.6, 3, -13, 13, -9.6, 13, -6.4, 4, -9); gem(C.eye, 5.4, -10.8, 2.2);
    },
    held(J, C, side) { if (side === 'A') along(J.hA, J.P.w, () => { X.scale(0.78, 0.78); Arms.moonblade(J); }); },
    over(J, C) { claws(J.hB, J.P.b1 + J.P.b2, '#d8f0a0'); }
  },

  kronos: {
    col: { skin: '#b9b3a6', hair: '#eee9dd', hair2: '#aeb4c4', cloth: '#38445c', main: '#5e4a7a', trim: '#e4bd5c', sand: '#ffd98a' },
    alt: { cloth: '#6a3222', main: '#a8762c', hair: '#4a3a36', hair2: '#2c2222', trim: '#cfd9e6', sand: '#8fe6ff' },
    back(J, C) {
      frame([J.head[0] - 2, J.head[1] - 2], 0, () => {
        haze(C.sand, 47, 0.5); X.beginPath(); X.arc(0, 0, 27, 0, TAU); X.lineWidth = 7.4; X.strokeStyle = INK; X.stroke(); X.lineWidth = 4.6; X.strokeStyle = C.trim; X.stroke();
        for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; line(INK, i % 3 ? 1.6 : 3, Math.cos(a) * 25, Math.sin(a) * 25, Math.cos(a) * 29, Math.sin(a) * 29); } const h = J.t * 0.03; line(C.trim, 3, 0, 0, Math.cos(h) * 23, Math.sin(h) * 23); line(C.trim, 3.4, 0, 0, Math.cos(h / 12 + 2) * 19, Math.sin(h / 12 + 2) * 19);
      });
      cape(J, C.cloth, J.sA[0] + 4, J.neck[1] + 1, 20, 52, 70, { ragged: 4, ph: 0.4 });
    },
    torso(J, C, B) {
      chest(C.cloth, B.torso, B.sh, 8.4); poly(dk(C.cloth, 0.4), -1, -28, 8, -26, 4, -12, 3, 1, -2, 1, -3, -12); line(C.trim, 2, -2, -28, -3, -12, -2, 1); line(C.trim, 2, 8.4, -26, 4.4, -12, 3.4, 1); blob(C.main, -15, -22, -12, -31, 0, -33, 12, -30, 14, -23, 6, -25, 0, -22, -8, -24); line(C.trim, 1.6, -14, -22.6, -8, -24.4, 0, -22.4, 6, -25.2, 13.4, -23.4);
    },
    skirt(J, C, B) {
      skirt(J, B, C.cloth, 1.78, { flare: 8, hem: C.trim, w: 8.6, deco: d => { flat(C.main, d.h[0] - 1, d.top, d.h[0] + 6, d.top, lerp(d.b0[0], d.f0[0], 0.8), d.f0[1] + 5, lerp(d.b0[0], d.f0[0], 0.46), d.f0[1] + 6); } }); belt(J, B, C.trim, 8.4);
      frame([J.hip[0] + 6, J.hip[1] + 7], 0.08 - J.sway * 0.3, () => { for (const x of [-4.6, 4.6]) line(C.trim, 1.5, x, -7, x, 7); poly('#cfe6fa', -3.9, -6.4, 3.9, -6.4, 0.7, 0, 3.9, 6.4, -3.9, 6.4, -0.7, 0); flat(C.sand, -2.4, -3.4, 2.4, -3.4, 0, -0.2); flat(C.sand, -3.4, 6, 3.4, 6, 0, 2.4); line(C.sand, 0.5, 0, -0.4, 0, 3); crease('#ffffff', 0.9, 0.7, -2.6, -5.4, -1.6, -2.6); for (const y of [-7.4, 7.4]) { poly(C.trim, -5.8, y - 1.5, 5.8, y - 1.5, 5.2, y + 1.5, -5.2, y + 1.5); } });
    },
    leg: { shoe: '#4a3a30' }, arm: { cuff: '#e4bd5c', cuff0: 0.5 },
    pauldron(J, C, side) { const k = side === 'B' ? dk(C.main, 0.25) : C.main; frame(J['s' + side], J.lean, () => { blob(k, -10, 6, -10.4, -4, -2, -9.4, 7, -5, 8, 6, 2, 11, -6, 11); fold(k, 1.4, -4.6, -8, -7, 0, -5.4, 8.6); fold(k, 1.4, 1, -8.4, 0.4, 1, 0.6, 9.4); fold(k, 1.2, 5.6, -4.6, 5.8, 1, 5, 7); line(C.trim, 1.7, -9.6, 6, -5, 10.4, 2, 10.4, 7.6, 6); }); },
    head(J, C) {
      const w = Math.sin(J.t * 0.06) * 2.4 + J.sway * 16;
      blob(dk(C.cloth, 0.3), -9, 14, -16 - J.sway * 3, 4, -16, -10, -6, -20, 6, -20, 12, -13, 6, -8, -3, -6, -5, 8);
      face(C.skin, C.sand, { brow: C.hair, chin: 11, glow: true }); crease(dk(C.skin, 0.6), 0.7, 1, 1, 4.6, 4.4, 6.4); crease(dk(C.skin, 0.6), 0.7, 1, -1, -8.6, 9.6, -8.4);
      hair(C.hair, -8.6, 0, -5, 6, 2, 5.4, 6, 7, 10.6, 5.4, 13, 8, 11.6, 16, 5, 24, -3, 19, -8, 11);
      tress(C.hair2, [-6, 7, 108 + w, 22, 5.4, 3.4], [10.4, 9, 78 + w, 20, 4.8, -3.4]); tress(C.hair, [-2.6, 10, 101 + w, 29, 5.8, 3], [7.2, 11.6, 85 + w, 29, 5.6, -3], [2.6, 12.4, 93 + w, 34, 6.2, -2], [-7, 2, 104, 12, 4.4, 2]); lipsIn(C.skin); whiskers(C.hair, 1.15);
      X.beginPath(); X.moveTo(-12, 13); X.quadraticCurveTo(-17, -4, -9, -16); X.quadraticCurveTo(0, -25, 10, -17); X.quadraticCurveTo(15, -12, 13.4, -4); X.quadraticCurveTo(9, -11.6, 1, -10.4); X.quadraticCurveTo(-7, -8, -6, 2); X.quadraticCurveTo(-6, 8, -12, 13); X.closePath(); inked(C.cloth, [-17, -25, 15, 13]); wash(lt(C.cloth, 0.4), 0.7, -11, -4, -8, -14, 1, -19, 6, -16, -2, -12, -8, -5);
      line(C.trim, 1.9, 13, -5, 8, -10.6, 1, -10.4, -5.4, -7, -6, 2, -8, 8); poly(C.trim, -1, -17, 3.4, -27, 7.6, -17, 3.6, -12.4); gem('#7fd0ff', 3.5, -17, 2.4);
    },
    held(J, C, side) { if (side === 'A' && !J.o.empty) along(J.hA, J.P.w, () => Arms.scythe(J)); }
  },

  ganesha: {
    maw: false,
    col: { skin: '#ef9c86', ear: '#ffc2ac', cloth: '#ffb52e', main: '#c41f4e', trim: '#ffd45c', tusk: '#fff8e6', shawl: '#3fa66a' },
    alt: { skin: '#9db4cf', ear: '#ccd9ea', cloth: '#e8e0f4', main: '#6a3fb0', shawl: '#e8712e' },
    back(J, C) {
      frame([J.head[0] - 1, J.head[1] - 4], J.t * 0.005, () => { haze('#ffcf3a', 48, 0.5); for (let i = 0; i < 12; i++) leaf(i % 2 ? '#ff8fb0' : C.trim, Math.cos((i / 12) * TAU) * 24, Math.sin((i / 12) * TAU) * 24, (i / 12) * 360, 9, 4); X.beginPath(); X.arc(0, 0, 24, 0, TAU); X.lineWidth = 5; X.strokeStyle = INK; X.stroke(); X.lineWidth = 2.6; X.strokeStyle = C.trim; X.stroke(); });
      rope(C.shawl, 4.4, 6, strand(J, J.sA[0] - 3, J.sA[1] + 5, 50, -30, 20, 0.4));
      const s = { sA: [J.sA[0] - 1, J.sA[1] + 3], sB: [J.sB[0] + 1, J.sB[1] + 3] }, k = Math.sin(J.t * 0.05) * 4, q = Object.assign({}, J, s);
      q.eA = seg(s.sA, -118 + k, 14); q.hA = seg(q.eA, -168 + k, 13); q.eB = seg(s.sB, 118 - k, 14); q.hB = seg(q.eB, 168 - k, 13);
      arm(q, J.B, 'B', C.skin, { cuff: C.trim, band: C.trim }); frame([q.hB[0], q.hB[1] - 9], 0.1, () => Arms.lotus()); arm(q, J.B, 'A', dk(C.skin, 0.1), { cuff: C.trim, band: C.trim }); frame([q.hA[0] - 1, q.hA[1] - 8], -0.2, () => { X.beginPath(); X.ellipse(0, 0, 4.6, 7, 0.3, 0.6, 5.9); X.lineWidth = 4.6; X.strokeStyle = INK; X.stroke(); X.lineWidth = 2.4; X.strokeStyle = '#e8d2a0'; X.stroke(); });
    },
    torso(J, C, B) {
      chest(C.skin, B.torso, B.sh, 11); blob(C.skin, -11, -14, -4, -20, 8, -19, 16.4, -11, 16, -1, 9, 4.4, -7, 4, -12.4, -4); wash('#fff4dc', 0.4, 1, -16, 9, -15, 11, -8, 3, -8); dot(dk(C.skin, 0.5), 8.4, -4, 1.2); crease(dk(C.skin, 0.5), 0.6, 1.3, -6, 1, 5, 4, 14, 0.4);
      blob(C.shawl, -13, -25, -10, -31, 0, -28, 8, -18, 15.6, -8, 13, -5, 4, -14, -4, -21); line(C.trim, 1.6, -11.6, -26, -3, -22, 5, -14.6, 13.4, -6); for (let i = 0; i < 9; i++) { const a = 0.3 + (i / 8) * 2.5; ball(i % 2 ? C.trim : C.main, 1 + Math.cos(a) * 10.4, -27 + Math.sin(a) * 9, 1.8); }
    },
    skirt(J, C, B) { skirt(J, B, C.cloth, 1.34, { hem: C.main, flare: 6, w: 9.4 }); belt(J, B, C.trim, 10, C.main); rope(C.main, 3.4, 5.2, strand(J, J.hip[0] + 4, J.hip[1] - 2, 27, 0, 0, 1.4, 4)); },
    leg: { anklet: '#ffd45c' }, arm: { cuff: '#ffd45c', band: '#ffd45c' },
    head(J, C) {
      const e = Math.sin(J.t * 0.06) * 2.4 + J.sway * 5, d = dk(C.skin, 0.45);
      blob(dk(C.skin, 0.2), 8, -9, 17 + e * 0.3, -14, 21 + e * 0.4, -5, 18, 6, 11, 7); soft(dk(C.ear, 0.16), 10, -7, 16.4, -10.6, 18.6, -4, 15.8, 3.6, 11, 4);
      blob(C.skin, -5, -9, -13, -16, -23 - e, -12, -26 - e, 1, -20 - e, 12, -11, 13, -6, 7); soft(C.ear, -8, -7, -13, -12.4, -20.6 - e, -8.6, -22.4 - e, 1, -17.6 - e, 8.6, -11, 9); crease(d, 0.6, 1.1, -12, -8, -18 - e, -3, -17 - e, 5);
      blob(C.skin, -10, -4, -8, -13, 1, -16, 9, -13.4, 13, -6, 12, 4, 6, 10, -4, 10, -9.4, 4); wash('#fff4dc', 0.42, -3, -13, 5, -13.6, 9, -8, 3, -7, -3, -8.4);
      const p = strand(J, 7.4, 3, 34, 34, 92 + Math.sin(J.t * 0.05) * 16, 1, 8); rope(C.skin, 6, 2.6, p); if (!FLATART) for (let i = 1; i < 8; i++) { const r = lerp(5, 2.2, i / 8), a = Math.atan2(p[2 * i + 1] - p[2 * i - 1], p[2 * i] - p[2 * i - 2]) + 1.57; crease(d, 0.55, 1, p[2 * i] - Math.cos(a) * r, p[2 * i + 1] - Math.sin(a) * r, p[2 * i] + Math.cos(a) * r, p[2 * i + 1] + Math.sin(a) * r); }
      poly(C.tusk, 1.4, 5, 5.4, 4.4, 9.6, 11, 14.6, 13.6, 8, 14.6, 3, 10.6); band(C.trim, [3, 6], [6, 9.6], 0.1, 0.6, 3); poly(C.tusk, 11.4, 4.6, 14, 4, 16.4, 7.6, 13.6, 9);
      eyes(0, dk(C.skin, 0.6), true, { iris: '#6a3a14' }); line('#e5304a', 2.2, 5, -12.4, 6.4, -6.6, 8, -12.4); line('#ffe9a0', 1, 6.5, -12, 6.6, -8);
      poly(C.trim, -9.6, -9, -12.4, -17, -5.6, -16, -5.4, -23, 0, -22, 3.6, -34, 7, -22, 11.6, -23, 11, -15.6, 14.6, -14.6, 12.4, -8.6, 3, -12.4); wash('#ffffff', 0.22, -8.4, -10.6, -10, -15.4, -4.2, -14.4, -4, -20.6, 0.4, -20, 3, -27, 1.4, -13); gem('#e5304a', 3.6, -17, 3); gem('#35c5e0', -5, -14.6, 1.6); gem('#35c5e0', 10, -14, 1.6); line(dk(C.trim, 0.5), 1.1, -9, -12.6, 3, -15, 12, -12);
    },
    held(J, C, side) { if (side === 'A') along(J.hA, J.P.w, () => Arms.parashu(J)); else if (!J.o.empty) frame([J.hB[0] + 2, J.hB[1] - 7], 0, () => Arms.modak(0.95)); }
  },

  ravana: {
    col: { skin: '#b0687e', hair: '#1c1020', armor: '#7a2a86', armor2: '#4a1254', cloth: '#a8203a', main: '#3a1048', trim: '#f2bf4a', gem: '#59f0c2' },
    alt: { skin: '#7f8fae', armor: '#2f6a5a', armor2: '#173a34', cloth: '#d08a2a', main: '#1f3a34', gem: '#ff6a5a' },
    back(J, C) { cape(J, C.cloth, J.sA[0] + 4, J.neck[1] + 1, 20, 48, 64, { hem: C.trim, ragged: 3 }); },
    torso(J, C, B) {
      chest(C.armor, B.torso, B.sh, 8); muscles(dk(C.armor, 0.6), B.torso, B.sh); blob(C.trim, -13, -25, 0, -31, 13, -25, 8, -19.6, 1.4, -16.6, -7, -20); line(dk(C.trim, 0.5), 1.1, -10, -24, 1, -19.6, 10, -24); gem(C.gem, 1.4, -22.6, 3); line(C.trim, 1.8, 1.4, -16, 1.4, -4);
    },
    skirt(J, C, B) { skirt(J, B, C.main, 1.5, { hem: C.trim, flare: 7, w: 8.4, deco: d => { flat(C.cloth, d.h[0], d.top, d.h[0] + 6, d.top, lerp(d.b0[0], d.f0[0], 0.84), d.f0[1] + 5, lerp(d.b0[0], d.f0[0], 0.5), d.f0[1] + 6); for (let i = 0; i < 4; i++) { const p = mid(d.b0, d.f0, 0.1 + i * 0.12); dot(C.trim, p[0], p[1] - 7, 1.3); } } }); belt(J, B, C.trim, 8.4, C.gem); },
    leg: { greave: '#d9a441', shoe: '#4a1254' }, arm: { cuff: '#f2bf4a', band: '#f2bf4a' },
    pauldron(J, C, side) { const k = side === 'B' ? dk(C.trim, 0.25) : C.trim; frame(J['s' + side], J.lean, () => { lames(k, 8.2); poly(k, -10, 4, -17, -8, -9, -7, -7, -14, -1, -8, 8, -5, 7.4, 4, -1, 7); if (side === 'A') { line(dk(C.trim, 0.5), 1.2, -10, -3, 6, -1); gem(C.gem, -1, 1.4, 2.2); } }); },
    /* one of the nine lesser heads */
    mini(C, x, y, s, dir, t) {
      X.save(); X.translate(x, y); X.scale(s * dir, s); const sk = dk(C.skin, 0.16);
      blob(sk, -8, -8, 1, -12, 10, -9, 11.4, 0, 9, 9, 2, 12, -6, 8, -9, 0); flat(INK, 0, -3, 6, -1.4, 5.4, 2, 1, 1.8); flat(INK, 7.2, -1.4, 11, -3, 10.4, 1.8, 7.6, 2); const g = 0.6 + 0.4 * Math.sin(t); flat(mix('#7a1230', '#ffdf5a', Math.round(g * 10) / 10), 1.4, -1.6, 5, -0.6, 4.6, 1, 2, 0.9); flat('#ffdf5a', 8, -0.6, 10.2, -1.8, 9.8, 0.8, 8.2, 1);
      poly(C.hair, 0, 5, 4, 5.6, 7, 6, 10.4, 5.4, 13.4, 2.4, 11.4, 8.4, 6.6, 8, 1.6, 8.6); poly(dk(C.trim, 0.14), -9, -7, -10, -14, -4, -13, 0, -22, 5, -13.4, 11, -15, 11.6, -7, 3, -10); gem('#e5304a', 1.6, -12.4, 2); X.restore();
    },
    head(J, C) {
      const b = Math.sin(J.t * 0.05), P = [[-49, 9, 0.6, -1], [44, 8, 0.58, 1], [-40, 5, 0.68, -1], [36, 4.6, 0.66, 1], [-31, 2, 0.75, -1], [27.6, 2, 0.74, 1], [-21.6, 0.4, 0.83, -1], [18.4, 0.6, 0.82, 1], [-12, -0.6, 0.9, -1]];
      P.forEach((p, i) => this.mini(C, p[0], p[1] + b * (1 + (i % 3)) * 0.7, p[2], p[3], J.t * 0.08 + i));
      { const s = (J.sway - J.lift) * 26 + Math.sin(J.t * 0.06) * 2; hair(C.hair, -9, -6, -12, 4, -12, 11, -6, 13, -4, 4); tress(C.hair, [-10, 2, 114 + s, 20, 6.6, 4], [-6, 8, 94 + s, 17, 6.4, -3], [-9, 6, 104 + s, 21, 6.6, 3.4]); } face(C.skin, 0, { brow: C.hair, mouth: false, iris: '#d6361c', chin: 12.6 });
      hair(C.hair, -7, 6, -2, 9, 3, 11, 7, 11, 10.6, 9.4, 9.4, 13, 5, 16, -3, 13); tress(C.hair, [-5, 7, 108, 12, 4.6, 2.4], [9.8, 10, 82, 9, 3.8, -2], [-0.6, 10.6, 98, 14, 4.8, 2], [6.4, 12, 88, 13, 4.6, -1.6], [2.8, 12.4, 93, 16, 4.8, 0.6]); lipsIn(C.skin); whiskers(C.hair, 1.3, 20);
      hair(C.hair, -9.4, 5, -10, -6, -4, -8, -5, 1); ball(C.trim, -7, 7, 2.7); line('#ffffff', 1.1, 3, -7.4, 10, -7); line('#ffffff', 1.1, 3.2, -5.8, 9.6, -5.4); dot('#e5304a', 6.6, -6.4, 1.3);
      poly(C.trim, -11.6, -6, -14.6, -16, -8, -14.6, -8.4, -23, -2.6, -21, 1, -36, 6.4, -21, 11.4, -24, 12, -15, 17, -16.4, 13.4, -6, 4, -9); wash('#ffffff', 0.22, -10, -7.8, -12, -13.6, -6.4, -12.4, -6.4, -19.6, -1.6, -18.6, 1, -28, 1, -10); gem('#e5304a', 3.4, -17.6, 3.2); gem(C.gem, -6.4, -15.4, 1.7); gem(C.gem, 10.6, -15.8, 1.7); line(dk(C.trim, 0.5), 1.2, -10, -11.6, 3, -14, 13, -11.6);
    },
    held(J, C, side) { if (side === 'A') along(J.hA, J.P.w, () => Arms.moonblade(J)); }
  },

  mahishasura: {
    maw: false,
    col: { skin: '#7a5a4c', hide: '#4a332e', horn: '#efe0c0', cloth: '#8f1c22', main: '#c9782a', trim: '#d9a84a', armor: '#6a4a40', ember: '#ff7a2e' },
    alt: { skin: '#5f6f7c', hide: '#2f3c46', cloth: '#2f5a4a', main: '#8fb0a0', armor: '#4a5a64', trim: '#d8dfe6', ember: '#4dffb0' },
    back(J, C) {
      const p = strand(J, J.hip[0] - 5, J.hip[1] + 2, 58, -44, -40, 0, 7), e = p.slice(-2); rope(C.hide, 3, 1.8, p); hair(C.hide, e[0] - 5, e[1] - 2, e[0], e[1] - 5, e[0] + 5, e[1], e[0] + 3, e[1] + 9, e[0] - 3, e[1] + 12, e[0] - 6, e[1] + 6);
      cape(J, C.cloth, J.sA[0] + 3, J.neck[1] + 3, 20, 44, 54, { ragged: 5 });
    },
    torso(J, C, B) {
      chest(C.skin, B.torso, B.sh, 10); muscles(dk(C.skin, 0.62), B.torso, B.sh); hair(C.hide, -14, -22, -10, -31, 0, -30, 12, -30, 14, -23, 8, -20, 5, -14, 1, -20, -5, -13, -8, -20);
      line(INK, 5.4, -11, -25, 9, -5); line(C.armor, 3.6, -11, -25, 9, -5); for (const q of [0.2, 0.5, 0.8]) ball(C.trim, lerp(-11, 9, q), lerp(-25, -5, q), 1.8); poly(C.horn, -2, -21, 1, -14, 4, -20.6);
    },
    skirt(J, C, B) { skirt(J, B, C.cloth, 1.12, { hem: C.trim, flare: 7, w: 9.4, deco: d => { for (let i = 0; i < 6; i++) { const a = mid(d.b0, d.f0, i / 6 + 0.02), b = mid(d.b0, d.f0, i / 6 + 0.13), x0 = d.h[0] - d.w + (2 * d.w * i) / 6; flat(C.armor, x0, d.top, x0 + 2.8, d.top, b[0], b[1] - 5, a[0], a[1] - 5); } } }); belt(J, B, C.trim, 9.6, C.ember); },
    leg: { hoof: true, shoe: '#2c1d1a', greave: '#6a4a40' }, arm: { cuff: '#6a4a40', cuff0: 0.2, band: '#d9a84a' },
    pauldron(J, C, side) { const k = side === 'B' ? dk(C.armor, 0.25) : C.armor; frame(J['s' + side], J.lean, () => { lames(k, 9); poly(C.horn, -8, -6, -15, -17, -2, -10); poly(C.horn, 0, -8, -1, -18, 6, -8); blob(k, -12, 4, -12.6, -6, -3, -11.4, 8, -7.6, 9, 3, -1, 6.4); if (side === 'A') { line(C.trim, 1.9, -11, 4, -1, 6, 8.6, 3); dot(C.trim, -5, -1.6, 1.6); dot(C.trim, 3, -2.4, 1.6); } }); },
    head(J, C) {
      const e = Math.sin(J.t * 0.07) * 1.4, d = dk(C.skin, 0.5);
      { const s = (J.sway - J.lift) * 26 + Math.sin(J.t * 0.06) * 2; hair(C.hide, -6, -13, -14, -8, -16, 4, -12, 14, -6, 13, -3, 4); tress(C.hide, [-9, -9, 152 + s, 17, 7.4, 4], [-12, -3, 134 + s, 20, 7.8, 4], [-11, 4, 118 + s, 21, 7.8, 4], [-8, 10, 103 + s, 20, 7, 3.4], [-3, 12, 92 + s, 16, 6, -3]); }
      const horn = (s, k, col) => { const go = () => { X.beginPath(); X.moveTo(-3, -3.6); X.quadraticCurveTo(13 * k, -9, 23 * k, -13); X.quadraticCurveTo(30 * k, -20, 23 * k, -36); X.quadraticCurveTo(40 * k, -20, 31 * k, -4); X.quadraticCurveTo(19 * k, 6, -2, 6); X.closePath(); inked(col, [-3, -36, 34 * k, 6]); for (const q of [0.2, 0.42, 0.62]) crease(dk(col, 0.5), 0.8, 1.4, 25 * k * q + 1, -7 - q * 5, 26 * k * q + 3, 4 - q * 6); }; frame([s > 0 ? 7 : -6, -9], 0, () => (s > 0 ? go() : flipX(go))); };
      horn(1, 0.72, dk(C.horn, 0.16)); blob(dk(C.skin, 0.2), 9, -6, 16, -8 + e, 20, -2 + e, 13, 0);
      blob(C.skin, -9, -9, 0, -15, 9, -12.6, 13, -5, 17.6, 1, 20, 8, 17, 13, 9, 14.6, 1, 12, -7, 7, -10, -1); wash('#fff4dc', 0.3, -2, -13, 6, -12, 10, -6, 3, -5.4, -3, -7); wash(d, 0.5, 0, 6, 8, 8, 12, 14, 6, 14, -2, 10);
      blob(dk(C.skin, 0.3), 9, 3, 15, 1, 20.6, 6, 19.6, 12.6, 12, 14.6, 7.6, 10); oval(INK, 13, 6.4, 1.3, 2, 0.5, false); oval(INK, 18, 6.6, 1.1, 1.8, -0.3, false); arcLine(INK, 3.4, 16, 10.6, 3.4, 0.1, 3); arcLine(C.trim, 1.9, 16, 10.6, 3.4, 0.1, 3); crease(d, 0.9, 1.4, 6, 11.4, 12, 14, 18, 12.6); poly(C.horn, 7.6, 11, 9, 7, 10.6, 12);
      eyes(C.ember, C.hide, false, { glow: true }); horn(-1, 1, C.horn); blob(C.skin, -7, -5, -15, -8 - e, -20, -2 - e, -13, 2, -7, 0); soft(dk(C.skin, 0.4), -9, -3.4, -14.6, -5 - e, -17, -2 - e, -12, 0);
      hair(C.hide, -8, -8, -7, -16, 1, -19, 9, -16, 11, -11, 3, -10, -4, -8); tress(C.hide, [-5, -12, 112, 9, 4, 2], [8, -14, 62, 7, 3.6, -1.6], [-0.6, -13, 98, 9, 4.2, 1.6], [4, -13.6, 82, 9, 4.2, -1.6]); poly(C.trim, -5, -13.4, -6, -18, 1, -17.6, 4, -26, 7, -17.4, 12, -17, 10.4, -12.4, 3, -14.6); gem(C.ember, 4, -17.6, 2.4);
    },
    held(J, C, side) { if (side === 'A') along(J.hA, J.P.w, () => Arms.hornMace(J)); }
  }
};
function claws(p, deg, col) { along(p, deg, () => { for (const y of [-3.4, 0, 3.4]) poly(col, 2.4, y - 1.2, 10.4, y * 1.35 - 0.6, 2.4, y + 1.2); }); }

/* What each palette entry is made of. */
const MADE_OF = { skin: 's', face: 's', ear: 's', snake: 's', snake2: 's', scale: 's', hair: 'h', hair2: 'h', hide: 'h', crest: 'h', fur: 'h', feather: 'h', trim: 'm', armor: 'm', armorL: 'm', armor2: 'm', bronze: 'm', bronzeL: 'm', horn: 'b', tusk: 'b', bead: 'b', coral: 'b' };
for (const c of [STEEL, '#2fb0c2', '#c9d3e2', '#c9d6e8', '#d9d2f0', '#4d4658', '#514a60', '#3a3444', '#d9a441', '#c98a2c', '#c9a04a', '#e0a94f', '#5c4a50']) KIND.set(c, 'm');
const palettes = {};
let WRATH = '';   /* colour of the burning eyes while a switched god is drawn */
const FORM_KEEP = { gem: 1, ember: 1, eye: 1, sand: 1, tusk: 1, horn: 1 };
function paletteOf(id, alt, form) {
  const k = id + (alt ? 1 : 0) + (form ? 'f' : ''); if (palettes[k]) return palettes[k];
  const base = Object.assign({}, LOOK[id].col, alt ? LOOK[id].alt : null), out = palettes[k] = {}, bad = godById(id).evil;
  for (const c in base) { out[c] = !form || FORM_KEEP[c] ? base[c] : bad ? mix(base[c], c === 'skin' ? '#ffe0c0' : '#fff6e4', c === 'skin' ? 0.3 : 0.52) : c === 'skin' ? mix(base[c], '#54406e', 0.42) : mix(base[c], c === 'trim' ? '#b3182c' : '#1d0a22', c === 'trim' ? 0.5 : 0.58); KIND.set(out[c], MADE_OF[c] || 'c'); }
  return out;
}

/* ---- The finished figure. A god is painted on a clear sheet first, so that light and shadow can fall on the whole
   body at once, and the sheet is then laid into the scene. ---- */
const sheets = [];
function sheet(i, w, h) {
  let c = sheets[i]; if (c && i > 1 && c.width > w * 2.5 + 200 && c.height > h * 2.5 + 200) c = null;   /* a big sheet from the menus would slow every picture of the fight down */
  if (!c || c.width < w || c.height < h) c = sheets[i] = newCanvas(Math.max(w + 24, c ? c.width : 0), Math.max(h + 24, c ? c.height : 0)); const q = c.getContext('2d'); q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = 'source-over'; q.globalAlpha = 1; q.clearRect(0, 0, w + 1, h + 1); return q;
}
/* The light of the current arena: back light on the edges, warmth from above, colour thrown up from the ground. */
const LIGHT = { rim: '#ffdf9e', rimA: 0.8, x: 0.8, y: -0.6, top: 'rgba(255,232,190,.14)', low: 'rgba(52,16,96,.2)' }, STUDIO = Object.assign({}, LIGHT);
/* Pictures for the menus and the score bar are always lit the same way, whatever the arena looks like. */
function studio(fn) { const was = Object.assign({}, LIGHT); Object.assign(LIGHT, STUDIO); fn(); Object.assign(LIGHT, was); }
/* How far each god's head-dress reaches from the head (left, up, right, down), and the weapon from the hand (behind, ahead, to the side). */
const SPAN = { zeus: [36, 24, 20, 32], poseidon: [42, 26, 20, 38], athena: [46, 30, 18, 44], apollo: [46, 46, 46, 40], hades: [36, 32, 24, 34], ares: [30, 32, 18, 16], medusa: [46, 44, 42, 40], kronos: [46, 46, 46, 42], shiva: [56, 28, 28, 52], vishnu: [46, 50, 46, 42], hanuman: [28, 34, 22, 20], indra: [30, 34, 22, 28], kali: [78, 72, 56, 78], ganesha: [48, 52, 58, 46], ravana: [54, 34, 54, 24], mahishasura: [48, 48, 48, 34] };
const REACH = { zeus: [26, 42, 12], poseidon: [56, 84, 14], athena: [60, 90, 9], apollo: [16, 18, 45], hades: [60, 88, 15], ares: [15, 48, 9], medusa: [14, 54, 29], kronos: [58, 74, 57], shiva: [48, 92, 19], vishnu: [20, 53, 12], hanuman: [25, 73, 18], indra: [56, 92, 13], kali: [16, 62, 23], ganesha: [28, 48, 32], ravana: [17, 69, 36], mahishasura: [27, 75, 29] };
const TAIL = { hanuman: [-112, -62, 24], medusa: [-122, 28, 26], mahishasura: [-72, 34, 18] };
/* The box a figure can fill in the given pose, in its own units. */
function spanOf(god, J, P, o) {
  let a = 1e9, b = 1e9, c = -1e9, d = -1e9; const add = (x, y, r) => { a = Math.min(a, x - r); b = Math.min(b, y - r); c = Math.max(c, x + r); d = Math.max(d, y + r); }, sw = o.sway || 0, up = o.lift || 0, h = J.head, s = SPAN[god.id], g = REACH[god.id], n = 80;
  for (const k of ['hL', 'hK', 'nL', 'nK', 'eA', 'eB', 'sA', 'sB']) add(J[k][0], J[k][1], 21); for (const k of ['fL', 'fK', 'hA', 'hB']) add(J[k][0], J[k][1], 18); add(J.hip[0], J.hip[1] + 26, 16 + Math.abs(sw) * 22);
  add(h[0] - s[0], h[1] - s[1], 0); add(h[0] + s[2], h[1] + s[3], 0); const w = (90 - P.w) * D2R, v = (90 - P.v) * D2R, x = Math.cos(w), y = Math.sin(w); add(J.hA[0] - x * g[0], J.hA[1] - y * g[0], g[2]); add(J.hA[0] + x * g[1], J.hA[1] + y * g[1], g[2]);
  if (DUAL[god.id]) { const l = DUAL[god.id]; add(J.hB[0], J.hB[1], 20); add(J.hB[0] + Math.cos(v) * l, J.hB[1] + Math.sin(v) * l, l > 44 ? 20 : 12); add(J.hB[0] - Math.cos(v) * 14, J.hB[1] - Math.sin(v) * 14, 6); } else add(J.hB[0], J.hB[1], 27);
  add(J.sA[0] - (sw * 0.92 + 0.1) * n, J.neck[1] + n * (1 - Math.min(0.75, Math.abs(sw) * 0.42)) - up * n * 0.85, 40); if (god.id === 'kali' || god.id === 'vishnu' || god.id === 'ganesha') { add(J.sA[0] - 36, J.sA[1] - 48, 16); add(J.sB[0] + 36, J.sB[1] - (god.id === 'kali' ? 112 : 48), 16); }
  if (ROUND[god.id]) add(J.neck[0], J.neck[1], ROUND[god.id]);
  if (TAIL[god.id]) { const q = TAIL[god.id]; add(J.hip[0] + q[0] - sw * 24, J.hip[1] + q[1], q[2]); add(J.hip[0] + q[0] * 0.8, J.hip[1] - up * 60, q[2] + Math.abs(sw) * 24); } return [a, b, c, d];
}
/* Fighters keep their last sheet, so a screen that refreshes faster than the game runs does not paint them twice. */
const KEPT = [];
/* Draws a god with its feet at the current origin, facing +x.
   o: t (frame clock), sway, lift, grounded, alt (alternate colours), form (1 after switching sides), empty (weapon
   thrown), rage, mood (blink, cry, pain), tint and amount (a colour over the whole figure), alpha, slot and stamp (reuse) */
function drawGod(ctx, god, P, o = {}) {
  if (FLATART) return paintGod(ctx, god, P, o);
  const m = ctx.getTransform(), S = Math.hypot(m.a, m.b), k = god.scale, u = S * k, old = KEPT[o.slot];
  const lay = (c, w, h, x, y, z = 1) => { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); if (o.alpha !== undefined) ctx.globalAlpha *= o.alpha; ctx.drawImage(c, 0, 0, w, h, x, y, w * z, h * z); ctx.restore(); };
  if (old && old.stamp === o.stamp && old.god === god && old.a * m.a > 0 && Math.abs(S / old.S - 1) < 0.04) { const z = S / old.S; lay(old.c, old.w, old.h, m.e + old.x * z, m.f + old.y * z, z); return old.J; }
  const J0 = solve(god.body, P, o.grounded !== false, headScale(god)), q = spanOf(god, J0, P, o), tw = Math.cos(P.tw * D2R), r = P.r * D2R, xs = [], ys = [], cs = Math.cos(r), sn = Math.sin(r);
  for (const [x0, y0] of [[q[0], q[1]], [q[2], q[1]], [q[0], q[3]], [q[2], q[3]]]) { const x1 = x0 * cs - (y0 + 44) * sn, y1 = x0 * sn + (y0 + 44) * cs - 44, x = x1 * k * P.sx * tw, y = y1 * k * P.sy; xs.push(m.a * x + m.c * y + m.e); ys.push(m.b * x + m.d * y + m.f); }
  const pad = o.whole ? 4000 : Math.ceil(u * 5) + 2, W = ctx.canvas.width, H = ctx.canvas.height, x0 = Math.max(-pad, Math.floor(Math.min(...xs))), y0 = Math.max(-pad, Math.floor(Math.min(...ys))), w = Math.min(W + pad, Math.ceil(Math.max(...xs))) - x0, h = Math.min(H + pad, Math.ceil(Math.max(...ys))) - y0; if (w < 2 || h < 2) return null;
  const a = sheet(o.slot === undefined ? 0 : 2 + o.slot, w, h); a.setTransform(m.a, m.b, m.c, m.d, m.e - x0, m.f - y0); FINE = u / VIEW.k > 2.4; const J = paintGod(a, god, P, o); FINE = true;
  a.setTransform(1, 0, 0, 1, 0, 0); a.globalAlpha = 1; a.globalCompositeOperation = 'source-atop';
  if (o.tint) { a.globalAlpha = o.amount; a.fillStyle = o.tint; a.fillRect(0, 0, w, h); a.globalAlpha = 1; }
  a.globalCompositeOperation = 'source-over';
  /* one heavy line around the whole figure, so that it stands out from any background */
  const R = clamp(u * 1.35, 1, 9), b = sheet(o.slot === undefined ? 1 : 8 + o.slot, w, h); for (let i = 0; i < 8; i++) b.drawImage(a.canvas, 0, 0, w, h, Math.cos(i * TAU / 8) * R, Math.sin(i * TAU / 8) * R, w, h);
  b.globalCompositeOperation = 'source-in'; b.fillStyle = INK; b.fillRect(0, 0, w, h); b.globalCompositeOperation = 'source-over'; b.drawImage(a.canvas, 0, 0, w, h, 0, 0, w, h);
  lay(b.canvas, w, h, x0, y0); if (o.slot !== undefined) KEPT[o.slot] = { c: b.canvas, w, h, x: x0 - m.e, y: y0 - m.f, S, a: m.a, god, stamp: o.stamp, J };
  return J;
}
/* Runs fn with the cartoon shading switched on. */
function inked2d(fn) { const a = CEL, b = LAMP, d = OW; CEL = true; LAMP = -0.86; OW = 0.8; fn(); CEL = a; LAMP = b; OW = d; }
function paintGod(ctx, god, P, o) {
  const was = X, wasCel = CEL, wasLamp = LAMP, wasLine = OW; X = ctx; CEL = true; LAMP = -0.86; OW = 0.8; WRATH = o.form ? (god.evil ? '#8fe6ff' : '#ff3a2e') : ''; MOOD = o.mood || '';
  const L = LOOK[god.id], C = paletteOf(god.id, o.alt, o.form), B = god.body, hk = headScale(god), J = solve(B, P, o.grounded !== false, hk), m = ctx.getTransform();
  J.P = P; J.B = B; J.o = o; J.t = o.t || 0; J.sway = o.sway || 0; J.lift = o.lift || 0;
  const tw = Math.cos(P.tw * D2R), s = god.scale; FLIP = m.a * m.d - m.b * m.c < 0 ? -1 : 1; TURN = P.r * D2R; FLIP = 1;
  X.save();
  X.lineJoin = 'round'; X.lineCap = 'round';
  X.scale(s * P.sx * (Math.abs(tw) < 0.16 ? 0.16 * sgn(tw) : tw), s * P.sy);
  if (P.r) { X.translate(0, -44); X.rotate(P.r * D2R); X.translate(0, 44); }
  const armOpt = L.arm || {}, legOpt = L.leg || {};
  L.back(J, C);
  L.held(J, C, 'B'); arm(J, B, 'B', C.sleeve || C.skin, armOpt, C.skin); if (L.pauldron) { shadeOn([J.sB], 6 * B.bulk, 0.5); L.pauldron(J, C, 'B'); }
  if (L.over) L.over(J, C);
  shadeOn([mid(J.neck, J.hip, 0.2), J.hip], B.sh * 0.9, 0.5);
  leg(J, B, 'K', C.legs || C.skin, legOpt); leg(J, B, 'L', C.legs || C.skin, legOpt);
  frame(J.hip, J.lean, () => L.torso(J, C, B));
  shadeOn([J.neck], 4.4, 0.6); limb(deep(C.skin, 0.9), mid(J.neck, J.hip, 0.06), 4 * B.bulk, mid(J.neck, J.head, 0.66), 3.7 * Math.sqrt(B.bulk));
  L.skirt(J, C, B);
  shadeOn([[J.head[0], J.head[1] + 3]], 8.4 * hk, 0.8); frame(J.head, J.headRot, () => { X.scale(hk, hk); L.head(J, C); if ((MOOD === 'cry' || MOOD === 'pain') && L.maw !== false) maw(...(L.maw || [6.6, 8.8, 1])); });
  if (!o.empty) shadeOn([seg(J.hA, P.w, -34), seg(J.hA, P.w, 44)], 1.8, 0.5); L.held(J, C, 'A');
  if (L.mid) L.mid(J, C);
  arm(J, B, 'A', C.sleeve || C.skin, armOpt, C.skin); if (L.pauldron) { shadeOn([J.sA], 6.6 * B.bulk, 0.6); L.pauldron(J, C, 'A'); }
  X.restore();
  X = was; CEL = wasCel; LAMP = wasLamp; OW = wasLine; WRATH = MOOD = ''; TURN = 0; FLIP = 1;
  return J;
}
