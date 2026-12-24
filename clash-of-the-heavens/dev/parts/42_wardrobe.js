/* ============================================================================
   8. THE WARDROBE: weapons, hair, headgear and clothes shared by the gods of the north, the Nile and the rising sun
   ========================================================================== */
const swayOf = (J, k = 26) => (J.sway - J.lift) * k + Math.sin(J.t * 0.07) * 2.6;
for (const c of ['#9fb4d6', '#8b97a8', '#c7d2e0', '#6e7686', '#b8894a', '#7f8ba0', '#d9a95a', '#4a4458']) KIND.set(c, 'm');
for (const c of ['#efe6d0', '#f4ead2']) KIND.set(c, 'b');
/* blade along +x: x0 to x1, half width w, point p */
const blade = (fill, x0, x1, w, p = 10) => { poly(fill, x0, -w, x1 - p, -w, x1, 0, x1 - p, w, x0, w); if (FLATART) return; flat(mix(fill, '#ffffff', 0.72), x0 + 0.8, -w + 0.7, x1 - p, -w + 0.7, x1 - 2, -0.4, x0 + 0.8, -0.4); };
const curved = (fill, x0, x1, w, bend) => { X.beginPath(); X.moveTo(x0, -w); X.quadraticCurveTo((x0 + x1) / 2, -w - bend * 0.4, x1, -bend * 1.5); X.quadraticCurveTo((x0 + x1) / 2 + 8, w * 1.2 + bend * 0.2, x0, w); X.closePath(); inked(fill, [x0, -bend * 1.5 - w, x1, w + 2]); if (FLATART) return; X.beginPath(); X.moveTo(x0 + 1, w * 0.1); X.quadraticCurveTo((x0 + x1) / 2 + 2, w * 0.5, x1, -bend * 1.5); X.quadraticCurveTo((x0 + x1) / 2 + 8, w * 1.2 + bend * 0.2, x0 + 1, w); X.closePath(); X.fillStyle = '#ffffff'; X.fill(); };
const grip = (col, back = 10, knob = GOLD) => { poly(col, -back, -2.2, 4, -2.2, 4, 2.2, -back, 2.2); ball(knob, -back - 1.6, 0, 3); };
Object.assign(Arms, {
  hammer(J, k = 1) { X.save(); X.scale(k, k); poly('#7a4a2a', -13, -2.4, 24, -2.4, 24, 2.4, -13, 2.4); for (const q of [-9, -4, 1]) crease('#3a2010', 1, 1.2, q, -2.2, q + 2.4, 2.2); ball(GOLD, -15, 0, 3.4); poly('#8b97a8', 21, -15, 43, -15, 46, -11, 46, 11, 43, 15, 21, 15, 18, 11, 18, -11); band(GOLD, [32, -15.6], [32, 15.6], 0.1, 0.24, 12.4); band(GOLD, [32, -15.6], [32, 15.6], 0.76, 0.9, 12.4); line('#7fe0ff', 2.2, 28, -5, 35, 0, 28, 5); line('#7fe0ff', 2.2, 36, -5, 36, 5); X.restore(); },
  gungnir() { shaft(48, 52, '#8a5a34', 2.2); for (const q of [-30, -6, 30]) band(GOLD, [q, 0], [q + 5, 0], 0, 1, 3); band(GOLD, [48, 0], [56, 0], 0, 1, 3.6); X.beginPath(); X.moveTo(55, -2.6); X.quadraticCurveTo(62, -11, 72, -8); X.lineTo(94, 0); X.lineTo(72, 8); X.quadraticCurveTo(62, 11, 55, 2.6); X.closePath(); inked('#c7d2e0', [55, -11, 94, 11]); flat('#ffffff', 60, -5, 70, -5.6, 86, -0.6, 60, -0.6); line('#4fb7ff', 1.6, 63, 2.4, 67, -2, 71, 2.4, 75, -1); poly(GOLD, -48, -3, -57, 0, -48, 3); },
  dagger(J, col = '#c7d2e0', g = '#3fae5a') { grip('#2a3a2c', 8, g); poly(g, 3, -7, 7, -4, 7, 4, 3, 7); curved(col, 6, 33, 3.4, 5); },
  moonbow(J) { const g = 0.5 + 0.5 * Math.sin((J ? J.t : 0) * 0.16), half = () => { X.beginPath(); X.moveTo(-1, 0); X.quadraticCurveTo(7, -8, 6, -18); X.quadraticCurveTo(4, -32, -13, -44); X.quadraticCurveTo(10, -36, 11.6, -18); X.quadraticCurveTo(12, -7, 4.4, 0); X.closePath(); inked('#c7d2e0', [-13, -44, 12, 0]); gem('#8fd0ff', 8.4, -17, 2.2); }; line('#eaf6ff', 1, -13, -43, -12, 0, -13, 43); if (g > 2) return; half(); flipY(half); band('#5a6aa8', [1, -5.6], [1, 5.6], 0, 1, 3.4); },
  caduceus() { shaft(30, 38, GOLD, 2.1); for (const s of [1, -1]) rope(s > 0 ? '#5ab08a' : '#e8c25a', 1.9, 1.5, [2, 0, 8, -6 * s, 14, 0, 20, 6 * s, 26, 0, 32, -5 * s]); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) leaf('#ffffff', 36, s * 2, s * (62 + i * 20), 15 - i * 2, 4); ball(GOLD, 41, 0, 4.4); },
  norseSword(J, col = STEEL, len = 54) { grip('#5b2a1d', 9); poly(GOLD, 2.4, -7.6, 6.6, -7, 6.6, 7, 2.4, 7.6); blade(col, 6, len, 4.6, 9); line('#8b97a8', 1.6, 10, 0.6, len - 16, 0.6); },
  greatsword(J, col = '#f4d77a') { poly('#3a4a7a', -16, -2.4, 4, -2.4, 4, 2.4, -16, 2.4); ball(GOLD, -18, 0, 3.8); poly(GOLD, 2, -12, 7, -9, 8, 0, 7, 9, 2, 12, 0, 4, 0, -4); blade(col, 7, 74, 6.4, 13); line('#ffffff', 1.5, 12, 0.6, 58, 0.6); gem('#4fb7ff', 4, 0, 2.6); },
  boneStaff() { shaft(44, 40, '#efe6d0', 2.2); for (const q of [-30, -12, 8, 26]) ball('#efe6d0', q, 0, 3.4); blob('#efe6d0', 40, -8, 48, -12, 58, -8, 60, 0, 58, 5, 52, 8, 44, 8, 39, 2); dot(INK, 52, -3, 3); dot('#6fe8e0', 52, -3, 1.6); dot(INK, 57.6, 1.4, 1.2); for (const q of [47, 50.4, 53.8]) line(INK, 0.9, q, 5, q, 8); },
  forgeHammer(J) { const g = 0.6 + 0.4 * Math.sin((J ? J.t : 0) * 0.2); poly('#5a3a26', -16, -2.8, 34, -2.8, 34, 2.8, -16, 2.8); ball('#b8894a', -18, 0, 4); poly('#6e7686', 28, -17, 50, -19, 54, -13, 54, 13, 50, 19, 28, 17, 24, 10, 24, -10); X.save(); X.globalAlpha *= g; for (const [a, b] of [[32, -9], [40, 3], [33, 10], [47, -5]]) line('#ff7a2e', 2.4, a, b, a + 4, b + 3); X.restore(); poly('#ff9a3a', 50, -18, 55, -13, 55, 13, 50, 18); },
  flamesword(J) { const t = J ? J.t : 0; poly('#2a1a1c', -18, -2.8, 4, -2.8, 4, 2.8, -18, 2.8); ball('#6e7686', -20, 0, 4); poly('#4a4458', 2, -13, 8, -8, 8, 8, 2, 13, -1, 5, -1, -5); const w = i => Math.sin(t * 0.35 + i * 1.7) * 2.4; poly('#e8431b', 7, -8, 22, -13 - w(0), 30, -9, 44, -14 - w(1), 54, -8, 70, -12 - w(2), 82, 0, 70, 9 + w(3), 58, 7, 46, 13 + w(4), 34, 8, 20, 12 + w(5), 7, 8); flat('#ffb23a', 9, -4.6, 34, -6 - w(1) * 0.5, 56, -5, 74, 0, 56, 4.6, 34, 5, 9, 4.6); flat('#fff2c0', 9, -2, 50, -2, 64, 0, 50, 2, 9, 2); },
  icespear() { shaft(46, 46, '#8a9cc4', 2); band('#eaf6ff', [42, 0], [50, 0], 0, 1, 3.6); poly('#a8e4ff', 48, -3, 58, -11, 64, -6, 92, 0, 64, 6, 58, 11, 48, 3); flat('#ffffff', 54, -5, 64, -4, 84, -0.6, 54, -0.6); poly('#a8e4ff', -46, -3, -56, 0, -46, 3); },
  torch(J) { const t = J ? J.t : 0, w = Math.sin(t * 0.4) * 2; poly('#6a4030', -14, -2, 14, -3, 14, 3, -14, 2); band(GOLD, [12, 0], [18, 0], 0, 1, 4.6); blob('#a04aff', 17, -6, 27, -8 - w, 42 + w, 0, 27, 8 + w, 17, 6); soft('#ffa6ff', 19, -3.6, 28, -4, 36, 0, 28, 4, 19, 3.6); },
  wingSpear() { shaft(46, 50, '#e8dcc0', 2.1); band(GOLD, [44, 0], [54, 0], 0, 1, 3.4); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) leaf('#ffffff', 50, s * 2.4, s * (150 - i * 24), 15 - i * 2, 4); blade('#c7d2e0', 53, 92, 5.6, 16); poly(GOLD, -46, -3, -56, 0, -46, 3); },
  thyrsus() { shaft(40, 40, '#a8743a', 2.2); rope('#5aa848', 1.8, 1.4, [4, 0, 11, -5, 18, 0, 25, 5, 32, 0, 38, -4]); for (const [x, y, a] of [[12, -5, -70], [26, 5, 70], [34, -3, -50]]) leaf('#5aa848', x, y, a, 9, 3.6); oval('#b8743a', 47, 0, 10, 7.4); for (const q of [42, 47, 52]) crease('#5a3010', 1, 1.2, q - 2, -5, q + 2, 5); },
  flowerStaff(J) { shaft(40, 38, '#4f8a4a', 2.1); for (const [x, y, a] of [[-10, 1, 110], [10, -1, -70], [24, 1, 70]]) leaf('#6fc05a', x, y, a, 10, 3.8); for (let i = 0; i < 6; i++) leaf(i % 2 ? '#ff8ac0' : '#ffb6da', 46, 0, i * 60 + 30, 13, 5.6); ball('#c2264a', 46, 0, 5); },
  starScythe() { shaft(46, 46, '#3a3468', 2.2); for (const q of [-28, 0, 24]) band('#c7d2e0', [q, 0], [q + 4, 0], 0, 1, 3); X.beginPath(); X.moveTo(40, -6); X.quadraticCurveTo(66, -12, 72, 14); X.quadraticCurveTo(72, 34, 52, 48); X.quadraticCurveTo(60, 28, 54, 14); X.quadraticCurveTo(50, 4, 40, 5); X.closePath(); inked('#9a8cff', [40, -12, 72, 48]); X.beginPath(); X.moveTo(46, -4.6); X.quadraticCurveTo(64, -8, 69, 14); X.quadraticCurveTo(69, 28, 58, 41); X.quadraticCurveTo(64, 26, 60, 13); X.quadraticCurveTo(56, 1, 46, -1); X.closePath(); X.fillStyle = '#e6e0ff'; X.fill(); ball('#c7d2e0', 43, 0, 5); gem('#ffe27a', 43, 0, 2.8); },
  tsurugi() { grip('#c2303a', 11); oval(GOLD, 4, 0, 2.6, 7.4); blade('#ffe9b0', 6, 60, 4.8, 12); line('#ff9a3a', 1.5, 10, 0.8, 46, 0.8); },
  katana(J, wrap = '#23407a', col = STEEL) { poly(wrap, -17, -2.3, 3, -2.3, 3, 2.3, -17, 2.3); for (const q of [-14, -9, -4]) poly('#ffffff', q - 1.8, 0, q, -1.7, q + 1.8, 0, q, 1.7); oval(GOLD, 4, 0, 2, 6.4); curved(col, 6, 68, 3.2, 6); },
  drumstick() { poly('#c2303a', -14, -2.4, 12, -2, 12, 2, -14, 2.4); band(GOLD, [-14, 0], [-9, 0], 0, 1, 3.2); ball('#fff1cc', 18, 0, 8); X.save(); X.lineWidth = 1.6; X.strokeStyle = '#c2303a'; X.beginPath(); X.arc(18, 0, 4.4, 0.4, 5); X.stroke(); X.restore(); },
  wasStaff(J, col = '#d9a95a', eye = '#35c5e0') { shaft(46, 44, col, 2.1); for (const q of [-28, -4, 24]) band('#23407a', [q, 0], [q + 5, 0], 0, 1, 3); poly(col, 42, -3, 50, -4, 58, -13, 66, -16, 63, -7, 70, -4, 63, 2, 54, 5, 42, 3); dot(INK, 58, -5, 2.2); dot(eye, 58, -5, 1.3); poly(col, -46, -2, -54, -7, -51, 0, -54, 7, -46, 2); },
  sunStaff(J) { shaft(44, 40, GOLD, 2.1); band('#23407a', [30, 0], [38, 0], 0, 1, 3.4); for (let i = 0; i < 10; i++) leaf(i % 2 ? '#ff8a1e' : '#ffd23a', 52 + Math.cos(i * 0.628) * 9, Math.sin(i * 0.628) * 9, i * 36, 10, 4); ball('#ff9a2e', 52, 0, 10); dot('#fff0b0', 49, -3, 3); },
  khopesh(J, col = '#e8b85a') { grip('#23407a', 10); poly(GOLD, 2, -4.6, 6, -4, 6, 4, 2, 4.6); X.beginPath(); X.moveTo(6, -2.6); X.lineTo(20, -2.6); X.quadraticCurveTo(26, -13, 40, -16); X.quadraticCurveTo(56, -16, 60, -2); X.quadraticCurveTo(52, -8, 42, -7); X.quadraticCurveTo(32, -5, 27, 3); X.lineTo(6, 2.6); X.closePath(); inked(col, [6, -16, 60, 4]); X.beginPath(); X.moveTo(24, -5); X.quadraticCurveTo(30, -13, 41, -14); X.quadraticCurveTo(53, -14, 57, -6); X.quadraticCurveTo(50, -12, 41, -11.4); X.quadraticCurveTo(31, -10, 24, -5); X.closePath(); X.fillStyle = '#fff6da'; X.fill(); },
  warFan(J, a = '#e8f6ee', b = '#3f9a7a') { poly('#5a3a26', -9, -2, 5, -2, 5, 2, -9, 2); for (let i = 0; i < 7; i++) { const q = (-60 + i * 20) * D2R, r = (-60 + (i + 1) * 20) * D2R; if (i < 6) poly(i % 2 ? a : b, 4, 0, 4 + Math.cos(q) * 34, Math.sin(q) * 34, 4 + Math.cos((q + r) / 2) * 37, Math.sin((q + r) / 2) * 37, 4 + Math.cos(r) * 34, Math.sin(r) * 34); } ball(GOLD, 4, 0, 3); },
  flute() { poly('#d9a95a', -26, -2.6, 30, -2.6, 30, 2.6, -26, 2.6); for (const q of [-10, -3, 4, 11, 18]) dot('#5a3410', q, -0.6, 1.2); for (const q of [-22, 26]) band('#23407a', [q, 0], [q + 4, 0], 0, 1, 3.4); rope('#e0427a', 1.4, 2.2, [-24, 2, -28, 9, -25, 16]); },
  flameSpear(J) { const t = J ? J.t : 0, w = Math.sin(t * 0.4) * 2.4; shaft(46, 46, '#8a3a1e', 2.2); band(GOLD, [38, 0], [48, 0], 0, 1, 3.6); poly('#e8431b', 48, -7, 60, -13 - w, 66, -8, 88, 0, 66, 8, 60, 13 + w, 48, 7); flat('#ffb23a', 50, -4, 62, -7, 80, 0, 62, 7, 50, 4); flat('#fff2c0', 52, -2, 70, 0, 52, 2); poly(GOLD, -46, -3, -55, 0, -46, 3); },
  naginata() { shaft(46, 40, '#4a2a4a', 2.2); band('#c7d2e0', [34, 0], [42, 0], 0, 1, 3.6); frame([40, 0], 0, () => curved('#c9c2dc', 0, 48, 4, 9)); poly('#c7d2e0', -46, -3, -54, 0, -46, 3); },
  quill() { shaft(40, 28, '#d9a95a', 2); X.beginPath(); X.moveTo(24, 0); X.quadraticCurveTo(38, -16, 70, -9); X.quadraticCurveTo(58, 8, 34, 6); X.closePath(); inked('#eaf2ff', [24, -14, 70, 8]); crease('#5a78c0', 1, 1.6, 26, 0, 48, -3, 66, -8); for (const q of [38, 46, 54]) crease('#8fa8d8', 1, 1, q, -1.6, q + 5, -8); poly('#23407a', -40, -2.4, -52, 0, -40, 2.4); },
  danda() { shaft(22, 30, '#5a3a26', 2.8); band(GOLD, [-8, 0], [6, 0], 0, 1, 3.4); ball(GOLD, -23, 0, 4); poly('#4a4458', 27, -9, 34, -13, 50, -13, 56, -7, 56, 7, 50, 13, 34, 13, 27, 9); for (const s of [-1, 1]) poly('#efe6d0', 38, s * 12, 42, s * 21, 46, s * 12); poly('#efe6d0', 55, -4, 65, 0, 55, 4); dot('#ff5a3a', 42, 0, 4); },
  sistrum() { poly('#23407a', -10, -2.2, 10, -2.2, 10, 2.2, -10, 2.2); ball(GOLD, -11, 0, 3); X.beginPath(); X.moveTo(10, 0); X.bezierCurveTo(16, -16, 40, -16, 40, 0); X.bezierCurveTo(40, 16, 16, 16, 10, 0); X.closePath(); X.lineWidth = 6; X.strokeStyle = INK; X.stroke(); X.lineWidth = 3.8; X.strokeStyle = GOLD; X.stroke(); for (const q of [20, 27, 34]) { line(INK, 3.2, q, -13, q, 13); line('#ffe9a8', 1.6, q, -13, q, 13); dot('#35c5e0', q, 5, 2.2); } },
  jewelStaff() { shaft(42, 38, '#c2303a', 2.1); for (const q of [-24, 0, 24]) band(GOLD, [q, 0], [q + 4, 0], 0, 1, 3); blob('#ffd23a', 40, -7, 48, -9, 56, -4, 60, 0, 56, 4, 48, 9, 40, 7); for (const [a, b] of [[44, -8], [48, -12], [52, -8]]) leaf('#ff8a3a', a, b * 0.6, -70, 9, 3); dot('#fff6c0', 47, -3, 2.4); },
  crocClub() { shaft(22, 26, '#6a4a2a', 3); band(GOLD, [-10, 0], [4, 0], 0, 1, 3.6); ball(GOLD, -23, 0, 4); poly('#4f8a5a', 22, -7, 36, -12, 58, -9, 62, 0, 58, 9, 36, 12, 22, 7); for (const q of [30, 39, 48, 56]) for (const s of [-1, 1]) poly('#efe6d0', q - 3, s * 9, q, s * 17, q + 3, s * 9); }
});
/* ---- hair ---- */
/* Draws behind the body in the frame of the head. */
const atHead = (J, fn) => frame(J.head, J.headRot * 0.5, () => { X.scale(J.hk, J.hk); fn(); });
/* Long hair behind the head, n locks from the crown to the nape. */
function mane(J, fill, len, o = {}) {
  const s = swayOf(J), n = o.n || 5, w = o.w || 8, a0 = o.a0 || 168, a1 = o.a1 || 100;
  atHead(J, () => { for (let i = 0; i < n; i++) { const q = i / (n - 1); tress(o.two && i % 2 ? o.two : fill, [lerp(-3, -6.4, q), lerp(-12, 9, q), lerp(a0, a1, q) + s * (0.4 + q * 0.6), len * (0.72 + 0.28 * Math.sin(q * Math.PI)), w, (i % 2 ? 1 : -1) * w * 0.45]); } });
}
/* The hair on top: 'swept', 'part' (soft, falling beside the face), 'spiky', 'short' or 'bangs'. */
function crop(J, fill, kind = 'swept') {
  const s = swayOf(J, 10);
  if (kind === 'bangs') { hair(fill, -10.6, 8, -11.6, -6, -7, -15, 3, -17.6, 12.4, -13, 13.4, -4.6, 9.4, -6, 6.6, -4, 3, -6.4, -1, -4, -4.4, -5, -5.4, 4, -5, 11); return; }
  if (kind === 'part') { hair(fill, -10.4, 6, -11, -6, -7, -15, 3, -17.6, 12, -13, 13.2, -6, 8, -10.4, 1, -9.4, -4, -4, -5.4, 3, -5, 9); tress(fill, [-7, -2, 96 + s, 20, 6, -3]); return; }
  hair(fill, -10, -4, -9, -13, 2, -17, 13, -12, 12.6, -6, 5, -8.4, -2, -7, -5, 0, -8, 4); if (kind === 'short') return;
  if (kind === 'spiky') { tress(fill, [-9, -6, 168 + s, 15, 7.6, 2], [-6.4, -11, 196 + s, 17, 7.6, 2], [-1, -14, 226 + s, 18, 7.6, 2], [5, -14.4, 252 + s, 17, 7.4, 2], [10.4, -11.6, 284 + s, 14, 6.4, 2]); return; }
  tress(fill, [-8.6, -7, 134 + s, 13, 5.4, 2.4], [-4.6, -12.6, 160, 14, 5.8, 2.6], [2, -14.4, 184, 14, 5.8, 2.6], [8, -12.6, 202, 13, 5.4, 2.4], [12.4, -8, 218, 9, 4.4, 2]);
}
function beard(J, fill, k = 1, o = {}) {
  const w = Math.sin(J.t * 0.07) * 2.6 + J.sway * 18; hair(fill, -9, -2, -5, 5, 2, 5.4, 6, 7, 10.5, 5.4, 13, 8, 11.5, 11 + 3 * k, 4, 13 + 6 * k, -4, 11 + 4 * k, -9, 8);
  if (k > 0.5) tress(fill, [-6, 7, 110 + w, 13 * k, 5, 3], [10.6, 8.8, 74 + w, 11 * k, 4.4, -3], [-1.6, 11, 101 + w, 16 * k, 5.6, 2.4], [7.4, 11.6, 84 + w, 15 * k, 5.4, -2.6], [3, 12.4, 93 + w, 18 * k, 6, -1.6]); if (!o.bare) { lipsIn(o.skin || '#d9a080'); whiskers(fill, o.w || 1, o.up || 0); }
}
/* A plait: links that follow each other, with a clasp at the end. */
function braid(J, x, y, fill, tie, n = 5, deg = 100, r = 3.6) {
  const s = swayOf(J); let a = deg + s * 0.4, px = x, py = y; const P = []; for (let i = 0; i < n; i++) { P.push([px, py, a]); px += Math.cos(a * D2R) * r * 1.5; py += Math.sin(a * D2R) * r * 1.5; a += s * 0.12; }
  leaf(fill, px, py, a, r * 2.6, r * 0.9); for (let i = n - 1; i >= 0; i--) oval(fill, P[i][0], P[i][1], r * 1.14, r * (1 - i * 0.05), P[i][2] * D2R); ball(tie, px, py, r * 0.72);
}
/* ---- headgear, in the frame of the head ---- */
const sunHalo = (ring, ray, r, n = 12, len = 9) => { for (let i = 0; i < n; i++) leaf(ray, Math.cos((i / n) * TAU) * r, -3 + Math.sin((i / n) * TAU) * r, (i / n) * 360, len, len * 0.36); arcLine(INK, 6.4, 0, -3, r, 0, TAU); arcLine(ring, 4, 0, -3, r, 0, TAU); };
const circlet = (trim, stone, y = -8) => { line(mix(deep(trim, 0.3), INK, 0.5), 4.4, -10.4, y + 4, -4, y - 0.4, 4, y - 1.8, 12.6, y + 1); line(trim, 2.8, -10.4, y + 4, -4, y - 0.4, 4, y - 1.8, 12.6, y + 1); if (stone) gem(stone, 6.4, y - 1.4, 2.8); };
const crown = (fill, stone, n = 3, h = 11, y = -11) => { const p = [-9.6, y + 5, -10.6, y - 3]; for (let i = 0; i < n; i++) { const a = lerp(-10.6, 13, (i + 0.5) / n), b = lerp(-10.6, 13, (i + 1) / n); p.push(a, y - 3 - h * (i === (n >> 1) ? 1.25 : 0.9), b, y - 3); } p.push(12.6, y + 4, 3, y + 1); poly(fill, ...p); if (stone) gem(stone, 3, y - 2.4, 2.8); };
/* A northern helmet: cap, brow band, ridge and nose guard. */
function helm(fill, trim, o = {}) {
  poly(fill, -11, 3, -11.8, -6, -7, -15, 2, -19, 9, -16.4, 13.2, -10, 13.6, -5.4, 5, -7.4, -4, -5.6, -6.4, 3); line(mix(deep(trim, 0.3), INK, 0.5), 2.6 + 1.6, 3, -19, 8, -13, 9.6, -7); line(trim, 2.6, 3, -19, 8, -13, 9.6, -7);
  line(mix(deep(trim, 0.3), INK, 0.5), 5, -10.8, 2, -6, -4.6, 4, -7.4, 13.4, -5.6); line(trim, 3.4, -10.8, 2, -6, -4.6, 4, -7.4, 13.4, -5.6); if (o.nose) poly(trim, 7.4, -7, 11, -6.4, 10.4, 2.4, 8.6, 2.4); if (o.cheek) poly(fill, -8, 1, -3.6, 0, -1.4, 9, -4, 14, -8.4, 9);
}
/* A wing or a horn on the side of a helmet. */
const headWing = (fill, tip, x, y, len = 20, a0 = 205, n = 4, step = 17) => { for (let i = n - 1; i >= 0; i--) leaf(i % 2 ? tip : fill, x, y, a0 + i * step, len * (1 - i * 0.13), 5.4); ball(tip, x, y, 3); };
const hornOut = (fill, x, y, pts, w = 5) => { rope(fill, w, w * 0.62, [x, y, ...pts.slice(0, -2)], pts.slice(-2)); };
/* A hood: call part 0 before the face and part 1 after it. */
function hood(J, fill, trim, part) {
  if (!part) { blob(deep(fill, 0.6), -12, 12, -15, -4, -9, -17, 3, -20, 12, -15, 14, -6, 10, 8, 2, 14); return; }
  X.beginPath(); X.moveTo(-6, 15); X.quadraticCurveTo(-18, 6, -15, -8); X.quadraticCurveTo(-10, -21, 4, -21.6); X.quadraticCurveTo(14, -19, 15, -7); X.quadraticCurveTo(8, -13, 0, -10.4); X.quadraticCurveTo(-6.4, -6, -5.6, 4); X.quadraticCurveTo(-5, 10, -1, 14); X.closePath(); inked(fill, [-16, -22, 15, 15]);
  const go = (w, c) => { X.beginPath(); X.moveTo(15, -7); X.quadraticCurveTo(8, -13, 0, -10.4); X.quadraticCurveTo(-6.4, -6, -5.6, 4); X.quadraticCurveTo(-5, 10, -1, 14); X.lineWidth = w; X.strokeStyle = c; X.stroke(); }; go(4, mix(deep(trim, 0.3), INK, 0.5)); go(2.5, trim);
}
/* The striped cloth of the pharaohs. */
function nemes(fill, stripe, trim) {
  X.beginPath(); X.moveTo(13, -7); X.quadraticCurveTo(11, -17, 1, -17.6); X.quadraticCurveTo(-11, -16, -13, -3); X.quadraticCurveTo(-18, 10, -15, 24); X.lineTo(-3.6, 25); X.quadraticCurveTo(-3, 12, -5, 3); X.quadraticCurveTo(-5, -4, 0, -7.6); X.quadraticCurveTo(7, -9.4, 13, -7); X.closePath(); inked(fill, [-17, -18, 13, 25]);
  X.save(); X.beginPath(); X.moveTo(11, -8); X.quadraticCurveTo(10, -16, 1, -16.6); X.quadraticCurveTo(-10, -15, -12, -3); X.quadraticCurveTo(-17, 10, -14.4, 23.4); X.lineTo(-4.2, 24); X.quadraticCurveTo(-3.6, 12, -5.6, 3); X.quadraticCurveTo(-5.6, -4, 0, -8.4); X.closePath(); X.clip(); for (let i = 0; i < 5; i++) line(stripe, 2.3, -18, 3 + i * 5, -2, 5 + i * 5); for (const [a, b] of [[-11, -7], [-5, -12.6], [2, -14.6]]) line(stripe, 2.2, a - 3, b - 4, a + 3.4, b + 7); X.restore();
  line(mix(deep(trim, 0.3), INK, 0.5), 4.6, -5.6, -1.4, 0, -7.4, 7, -9, 13, -7); line(trim, 3, -5.6, -1.4, 0, -7.4, 7, -9, 13, -7); poly(trim, 9, -9, 10, -16, 14, -17.4, 15.6, -13.4, 13, -12.6, 12.6, -8);
}
/* ---- animal heads ---- */
/* An eye for faces that are not human. */
function beastEye(x, y, k, iris) {
  if (MOOD === 'blink' || MOOD === 'pain') { X.beginPath(); X.moveTo(x - 3 * k, y - 0.8 * k); X.quadraticCurveTo(x, y + (MOOD === 'pain' ? -1.4 : 2) * k, x + 3 * k, y + 0.6 * k); X.lineWidth = 1.7; X.strokeStyle = INK; X.stroke(); return; }
  X.beginPath(); X.moveTo(x - 3.3 * k, y - 1.6 * k); X.quadraticCurveTo(x + 0.2 * k, y - 2.6 * k, x + 3.4 * k, y + 0.9 * k); X.quadraticCurveTo(x - 0.4 * k, y + 2.9 * k, x - 3.3 * k, y - 1.6 * k); X.closePath(); X.lineWidth = 1.8; X.strokeStyle = INK; X.stroke(); X.fillStyle = WRATH || iris; X.fill(); if (FLATART) return;
  if (WRATH) dot(lt(WRATH, 0.65), x + 0.3 * k, y + 0.2 * k, 1.1 * k); else { X.beginPath(); X.ellipse(x + 0.5 * k, y + 0.1 * k, 0.8 * k, 1.7 * k, 0, 0, TAU); X.fillStyle = INK; X.fill(); dot('#ffffff', x - 0.4 * k, y - 0.7 * k, 0.6 * k); } X.beginPath(); X.moveTo(x - 4 * k, y - 2.2 * k); X.quadraticCurveTo(x + 0.4 * k, y - 3.2 * k, x + 3.8 * k, y + 0.8 * k); X.lineWidth = 1.7; X.strokeStyle = INK; X.stroke();
}
const teeth = (x0, y0, x1, y1, n, h) => { for (let i = 0; i < n; i++) { const a = i / n, b = (i + 1) / n; poly('#ffffff', lerp(x0, x1, a), lerp(y0, y1, a), lerp(x0, x1, b), lerp(y0, y1, b), lerp(x0, x1, (a + b) / 2) + 0.6, lerp(y0, y1, (a + b) / 2) + h); } };
/* Snouts look to the right. c: the coat, d: the muzzle or the markings, e: the eye. */
const BEAST = {
  canine(J, c, d, e, o = {}) {
    const open = MOOD === 'cry' ? 5 : MOOD === 'pain' ? 2 : o.snarl ? 1.6 : 0, w = Math.sin(J.t * 0.05) * 1.6, ear = (x, y, a, l, k) => { frame([x, y], (a + w) * D2R, () => { poly(k ? c : deep(c, 0.72), 0, -5, l * 0.6, -5.4, l, 0, l * 0.5, 3.6, 0, 5); if (k) flat(o.inner || d, 3, -2, l * 0.56, -2.6, l * 0.8, -0.4, l * 0.4, 1.4, 3, 2); }); };
    ear(3, -11, -74, o.ear || 17, 0); blob(shadeOf(c), 6, 4 + open, 20, 3 + open * 1.4, 23, 5 + open * 1.4, 18, 8.6 + open * 1.3, 4, 10 + open * 0.6); if (open) { flat('#7a1426', 6, 3, 22, 2.6, 20, 4.6 + open * 1.2, 7, 6 + open * 0.8); teeth(10, 5 + open, 20, 4 + open * 1.4, 3, -3); }
    X.beginPath(); X.moveTo(-10, 4); X.quadraticCurveTo(-12, -9, -2, -14); X.quadraticCurveTo(6, -15, 11, -8.4); X.quadraticCurveTo(18, -6, 25, -3.4); X.quadraticCurveTo(28, -1, 26, 2.4); X.quadraticCurveTo(20, 5.6, 11, 5.4); X.quadraticCurveTo(5, 11, -4, 11.4); X.quadraticCurveTo(-9, 9.6, -10, 4); X.closePath(); inked(c, [-12, -15, 27, 11]);
    if (d) { X.beginPath(); X.moveTo(9, 5); X.quadraticCurveTo(14, -1, 24.6, -1); X.quadraticCurveTo(26.4, 1.4, 24.6, 2.6); X.quadraticCurveTo(18, 5, 9, 5); X.closePath(); X.fillStyle = d; X.fill(); } oval(INK, 25.4, -2, 2.6, 2, 0.3, false); dot('#8a90a8', 25, -2.8, 0.7); if (open || o.snarl) teeth(12, 5, 23, 3, 3, 3.4); else crease(INK, 1, 1.3, 24.6, 2.4, 17, 5, 10, 4.4);
    beastEye(6.4, -4.4, 1.12, e); if (o.kohl) { line(o.kohl, 1.7, 3, -2.6, -1.4, -1, -4.6, 1.4); } ear(-4, -11, -98, (o.ear || 17) + 1, 1);
  },
  falcon(J, c, d, e, o = {}) {
    const open = MOOD === 'cry' ? 4 : MOOD === 'pain' ? 1.6 : 0; if (open) poly('#c98a2c', 9, 2, 18, 3 + open, 15, 6 + open, 8, 6);
    X.beginPath(); X.moveTo(-10, 6); X.quadraticCurveTo(-13, -9, -2, -15); X.quadraticCurveTo(8, -17, 12, -8.6); X.quadraticCurveTo(14, -2, 11, 3); X.quadraticCurveTo(9, 10, 2, 13); X.quadraticCurveTo(-7, 13, -10, 6); X.closePath(); inked(c, [-12, -16, 13, 13]);
    soft(d, 10, -4, 11.4, 3, 8, 9.6, 1, 12, -2, 7, 3, 1); X.beginPath(); X.moveTo(9.6, -8.4); X.quadraticCurveTo(18, -9, 21, -1); X.quadraticCurveTo(21.6, 3, 18.8, 6.4); X.quadraticCurveTo(18.4, 2, 14, 1.8); X.lineTo(9.6, 2); X.closePath(); inked('#f0a83a', [9, -9, 21, 6]); crease(INK, 1, 1.2, 10, -0.6, 15, -0.6, 18.4, 1.4); dot(INK, 12.6, -5, 0.9);
    const m = o.mark || '#23304a'; line(m, 2.4, 5, -1, 4, 4, 5.4, 8); line(m, 2, 1.6, -2, -3, 2.4, -6.6, 1.6); beastEye(5, -4.6, 1.25, e); for (const [a, b] of [[-7, -7], [-8, -1], [-6.4, 5]]) crease(shadeOf(c), 1, 1.5, a, b, a + 2.4, b + 2.6, a + 5, b + 2);
  },
  cat(J, c, d, e, o = {}) {
    const open = MOOD === 'cry' ? 4.6 : MOOD === 'pain' ? 2 : 0, ear = (x, y, a, l, k) => frame([x, y], a * D2R, () => { poly(k ? c : deep(c, 0.72), 0, -5.6, l, -1, 0, 5.6); if (k) flat('#e89a9a', 2, -2.6, l * 0.72, -0.8, 2, 3); }); ear(6, -11.4, -66, o.ear || 11, 0);
    blob(shadeOf(d), 5, 7 + open, 14, 6 + open, 15, 9 + open, 9, 13 + open * 0.8, 2, 11 + open * 0.5); if (open) { flat('#7a1426', 5, 6, 15, 6, 14, 8 + open, 6, 9.6 + open * 0.6); teeth(7, 9 + open, 13.4, 8 + open, 2, -3); }
    X.beginPath(); X.moveTo(-10, 5); X.quadraticCurveTo(-12, -10, -1, -14.6); X.quadraticCurveTo(9, -16, 12.6, -8); X.quadraticCurveTo(14.4, -3, 17, 0); X.quadraticCurveTo(19.4, 4, 15.6, 7.6); X.quadraticCurveTo(9, 10, 5, 9.6); X.quadraticCurveTo(-1, 13, -7, 10.4); X.closePath(); inked(c, [-12, -15, 18, 12]);
    X.beginPath(); X.moveTo(8, 9.4); X.quadraticCurveTo(5.6, 4, 9.6, 1); X.quadraticCurveTo(14, -1, 17, 0.8); X.quadraticCurveTo(18.6, 4.4, 15.4, 7); X.quadraticCurveTo(12, 9, 8, 9.4); X.closePath(); X.fillStyle = d; X.fill(); poly(o.nose || '#7a3a3a', 13.4, -0.6, 18, 0.2, 16, 3); crease(INK, 1, 1.2, 16, 3, 14.6, 6, 9.6, 6.6); if (open || o.fang) teeth(11.4, 6.4, 15, 6, 2, 3.2); else for (const q of [2.6, 4.6]) dot(shadeOf(d), 11 + (q - 2.6), q, 0.6);
    beastEye(5.8, -3.6, 1.2, e); if (o.kohl) line(o.kohl, 1.8, 2.4, -3, -2, -3, -4.6, -5); { X.save(); X.globalAlpha *= 0.9; beastEye(13.4, -4, 0.62, e); X.restore(); } ear(-3.4, -12, -104, (o.ear || 11) + 1, 1);
  },
  croc(J, c, d, e) {
    const open = MOOD === 'cry' ? 7 : MOOD === 'pain' ? 3 : 1; blob(d, 0, 6, 14, 5 + open, 31, 3 + open * 1.4, 33, 6 + open * 1.4, 18, 10 + open, 2, 12); if (open > 2) flat('#8a1f30', 6, 3, 30, 1.6, 29, 3.6 + open * 1.2, 10, 6 + open * 0.6); teeth(12, 6 + open, 30, 4 + open * 1.4, 5, -3.4);
    X.beginPath(); X.moveTo(-11, 4); X.quadraticCurveTo(-13, -8, -3, -12); X.quadraticCurveTo(2, -17, 7.6, -13.4); X.quadraticCurveTo(10, -9, 16, -7); X.lineTo(28, -5.6); X.quadraticCurveTo(35, -6.6, 36, -1); X.quadraticCurveTo(35, 3, 29, 3); X.quadraticCurveTo(16, 3.6, 8, 5.6); X.quadraticCurveTo(0, 12, -8, 10); X.closePath(); inked(c, [-13, -16, 36, 11]); teeth(12, 3.4, 33, 2, 6, 3.6); dot(INK, 32.6, -4, 1.2);
    for (const [a, b] of [[-9, -6], [-10.6, 0], [-9, 6]]) poly(d, a, b - 2.6, a - 6, b, a, b + 2.6); for (const q of [13, 18, 23]) crease(shadeOf(c), 1, 1.4, q, -5.4, q + 1, -2.4); beastEye(4.6, -8.6, 1.1, e);
  },
  ibis(J, c, d, e) {
    const open = MOOD === 'cry' ? 3 : 0; X.beginPath(); X.moveTo(8, -7); X.quadraticCurveTo(26, -6, 33, 15); X.quadraticCurveTo(22, 2, 8, 1.6); X.closePath(); if (open) frame([8, 1], 0.2, () => { X.beginPath(); X.moveTo(0, -2); X.quadraticCurveTo(15, 0, 21, 13); X.quadraticCurveTo(12, 4, 0, 2.6); X.closePath(); inked(d); }); X.beginPath(); X.moveTo(8, -7.4); X.quadraticCurveTo(27, -7, 34, 16); X.quadraticCurveTo(22, 3, 8, 2); X.closePath(); inked(d, [8, -8, 34, 16]); crease(shadeOf(d), 1, 1.2, 10, -2, 21, 0.6, 30, 9.6);
    X.beginPath(); X.moveTo(-8, 8); X.quadraticCurveTo(-12, -6, -3, -13); X.quadraticCurveTo(6, -16, 11, -8); X.quadraticCurveTo(12.4, -1, 8, 4); X.quadraticCurveTo(5, 12, 0, 14); X.quadraticCurveTo(-6, 13, -8, 8); X.closePath(); inked(c, [-11, -15, 12, 14]); beastEye(4.4, -4.6, 1.2, e); line('#23407a', 1.8, 1, -3.4, -4, -2, -6.4, 0.6);
  }
};
/* ---- the body, in the frame of the hips ---- */
const bareChest = (C, B, wa = 7.6) => { chest(C.skin, B.torso, B.sh, wa); muscles(dk(C.skin, 0.55), B.torso, B.sh); };
const rimmed = (col, w, ...p) => { line(mix(deep(col, 0.3), INK, 0.5), w + 1.6, ...p); line(col, w, ...p); };
/* A fitted top for the goddesses. o.crop leaves the waist free, o.scales covers it with scales. */
function bodice(C, B, fill, trim, stone, o = {}) {
  chest(o.under || C.skin, B.torso, B.sh, 5.6); const p = o.crop ? [-9.8, -25, -3, -21.4, 3, -21.4, 9.8, -25, 9.2, -14.4, 0, -12, -9.2, -14.4] : [-9.8, -25, -3, -21.4, 3, -21.4, 9.8, -25, 9.2, -14.4, 5.8, -6, 6.6, 2, -6.6, 2, -5.8, -6, -9.2, -14.4]; poly(fill, ...p);
  if (o.scales) { X.save(); pathPoly(p); X.clip(); scales(fill, -9, -18, 10, 2, 2.4); X.restore(); } if (o.lace) for (const q of [-13, -9, -5]) crease(trim, 1, 1.4, -1.6, q, 3.2, q + 2.4); rimmed(trim, 2, -9.4, -24.4, -3, -20.8, 3, -20.8, 9.4, -24.4); if (stone) gem(stone, 0.6, -20.8, 2.6);
}
const cuirass = (fill, trim, B, stone, wa = 8.4) => { chest(fill, B.torso, B.sh, wa); const T = B.torso; crease(shadeOf(fill), 1, 1.6, -9, -T * 0.6, -2, -T * 0.5, 1.8, -T * 0.6, 6, -T * 0.52, 10, -T * 0.6); crease(shadeOf(fill), 1, 1.6, 1.8, -T * 0.6, 1.8, -2); rimmed(trim, 2.4, -B.sh, -T * 0.92, -2, -T * 0.82, 3, -T * 0.82, B.sh, -T * 0.92); if (stone) gem(stone, 1.4, -T * 0.72, 3.4); };
const mailTop = (fill, trim, B, wa = 7.8) => { chest(fill, B.torso, B.sh, wa); X.save(); pathPoly([-13, -28, 13, -28, 9, 3, -9, 3]); X.clip(); scales(fill, -13, -26, 13, 2, 2.7); X.restore(); rimmed(trim, 2.6, -B.sh - 1, -B.torso * 0.94, 0, -B.torso * 0.84, B.sh + 1, -B.torso * 0.94); };
/* Two sides of a robe crossing in front. */
const kimonoTop = (fill, lining, B, wa = 7.6) => { const T = B.torso; chest(fill, T, B.sh, wa); flat(lining, -4, -T * 1.03, 5.6, -T * 1.03, 2.6, -T * 0.56); rimmed(lining, 2.6, -5, -T * 1.0, 3, -T * 0.52, 7.4, -T * 0.16); rimmed(lining, 2.6, 6.6, -T * 1.0, 2.2, -T * 0.56); };
const tunic = (fill, trim, B, wa = 7.6) => { const T = B.torso; chest(fill, T, B.sh, wa); crease(shadeOf(fill), 1, 1.4, -8, -T * 0.7, -3, -T * 0.36, -5, -2); crease(shadeOf(fill), 1, 1.4, 7, -T * 0.66, 4, -T * 0.34, 5, -2); rimmed(trim, 2.6, -5, -T, 1.6, -T * 0.78, 7, -T); line(trim, 2.2, 1.6, -T * 0.78, 1.6, -T * 0.56); };
/* The broad collar of the Nile. */
const usekh = (a, b, c, B) => { const T = B.torso, r = B.sh; blob(a, -r - 1, -T * 0.9, -5, -T * 1.05, 6, -T * 1.05, r + 1.4, -T * 0.9, r * 0.8, -T * 0.62, 1, -T * 0.5, -r * 0.8, -T * 0.62); if (FLATART) return; line(b, 2.6, -r * 0.9, -T * 0.84, -r * 0.5, -T * 0.64, 1, -T * 0.57, r * 0.55, -T * 0.64, r, -T * 0.84); line(c, 2.2, -r * 0.6, -T * 0.92, -r * 0.3, -T * 0.77, 1, -T * 0.7, r * 0.4, -T * 0.77, r * 0.7, -T * 0.92); };
const furCollar = (fill, B, k = 1) => { const T = B.torso, r = B.sh + 4; hair(fill, -r, -T * 0.72, -r + 1, -T * 0.96, -5, -T * 1.12, 6, -T * 1.12, r - 1, -T * 0.96, r, -T * 0.72, r * 0.5, -T * 0.76, 2, -T * (0.6 - 0.08 * k), -r * 0.5, -T * 0.74); for (const [x, a] of [[-r + 2, 120], [-r * 0.45, 100], [2, 90], [r * 0.5, 78], [r - 2, 62]]) tress(fill, [x, -T * 0.78, a, 8 * k + 2, 5, 1]); };
const straps = (fill, stud, B) => { const T = B.torso; for (const s of [1, -1]) { rimmed(fill, 3, -9 * s, -T * 0.9, 1.6, -T * 0.5, 7 * s, -3); } if (stud) ball(stud, 1.6, -T * 0.5, 3.6); };
/* A sash or loincloth hanging from the belt. */
const hang = (J, fill, len, dx = -2, w = 4.4, deg = 4) => rope(fill, w * 0.72, w, strand(J, J.hip[0] + dx, J.hip[1] - 2, len, deg, 0, dx, 4));
const kilt = (J, C, B, fill, trim, stripe, stone) => { skirt(J, B, fill, 0.98, { hem: trim, hemW: 3, flare: 5, deco: d => { for (let i = 0; i < 5; i++) { const a = mid(d.b0, d.f0, i / 5 + 0.05), x0 = d.h[0] - d.w + (2 * d.w * i) / 5; line(stripe, 1.8, x0 + 2, d.top, a[0] + 2, a[1]); } } }); const h = J.hip, s = J.sway * -9; poly(stripe, h[0] - 2, h[1], h[0] + 8, h[1], h[0] + 9 + s, h[1] + 23, h[0] + 3 + s, h[1] + 27, h[0] - 4 + s, h[1] + 23); line(trim, 2, h[0] - 2.4 + s, h[1] + 20, h[0] + 3 + s, h[1] + 23.6, h[0] + 7.6 + s, h[1] + 20); belt(J, B, trim, 7.8 * (B.bulk * 0.4 + 0.6), stone); };
/* Shoulder pieces, drawn over the arm. */
const guards = (kind, fill, trim) => (J, C, side) => { const k = side === 'B' ? shadeOf(fill) : fill; frame(J['s' + side], J.lean, () => {
  if (kind === 'fur') { hair(k, -9, 4, -10, -6, -3, -11, 6, -9, 9, 0, 5, 6, -3, 8); tress(k, [-7, 3, 112, 9, 5, 1], [-1, 6, 94, 10, 5, 1], [5, 4, 74, 9, 5, -1]); return; }
  if (kind === 'sode') { for (let i = 2; i >= 0; i--) poly(i % 2 ? mix(k, trim, 0.35) : k, -7 - i * 0.7, -4 + i * 5, 7 + i * 0.6, -4 + i * 5, 8 + i * 0.6, 3 + i * 5, -8 - i * 0.7, 3 + i * 5); line(trim, 1.8, -7, -4, 7, -4); return; }
  if (kind === 'feather') { for (let i = 3; i >= 0; i--) leaf(i % 2 ? trim : k, 2 - i * 3, -4, 100 + i * 14, 16 - i, 5); ball(trim, -1, -5, 3.6); return; }
  lames(k, 8.6); blob(k, -10, 4, -11, -5, -3, -10.6, 7, -7.4, 8.6, 3, -1, 6); rimmed(trim, 1.8, -9.6, 4, -1, 6, 8.2, 3); if (kind === 'spike') { poly('#efe6d0', -7, -7, -9, -18, -1, -9.6); poly('#efe6d0', 0, -9.6, 3, -19, 6, -7.6); } else if (side === 'A') dot(trim, -1.6, -2.4, 1.8); }); };
/* A wide sleeve that hangs from the forearm. */
const wideSleeve = (fill, trim) => (J, C, side) => { const k = side === 'B' ? shadeOf(fill) : fill, s = J['s' + side], e = J['e' + side], h = J['h' + side], m = mid(e, h, 0.62), dx = -J.sway * 12, dy = 12 - J.lift * 10; limb(k, s, 6.6, e, 6.4); X.beginPath(); X.moveTo(e[0] - 5, e[1] - 4); X.lineTo(m[0], m[1] - 5.4); X.lineTo(m[0] + 2 + dx * 0.4, m[1] + 6 + dy * 0.4); X.quadraticCurveTo((e[0] + m[0]) / 2 + dx, Math.max(e[1], m[1]) + 10 + dy, e[0] - 5 + dx, e[1] + 6 + dy * 0.7); X.closePath(); inked(k); rimmed(side === 'B' ? shadeOf(trim) : trim, 2.2, m[0], m[1] - 5, m[0] + 2 + dx * 0.4, m[1] + 6 + dy * 0.4); };
/* ---- behind the body ---- */
const cloak = (J, C, fill, o = {}) => cape(J, fill, J.sA[0] + (o.x || 3), J.neck[1] + (o.y || 2), o.w0 || 14, o.w1 || 36, o.len || 52, o);
/* Folded wings that open with the wind. */
const backWings = (J, a, b, len = 52, n = 5) => { const s = (J.sway + J.lift) * 16 + Math.sin(J.t * 0.06) * 3; for (const [k, q] of [[0.86, 1], [1, 0]]) for (let i = n - 1; i >= 0; i--) leaf(q ? shadeOf(i % 2 ? b : a) : i % 2 ? b : a, J.sA[0] + 2 + q * 5, J.neck[1] + 4, 222 - i * 23 + s * (0.4 + i * 0.2) + q * 14, len * k * (1 - i * 0.07), 8.4 - i * 0.5); };
/* A scarf that floats behind the shoulders in one long loop. */
const airScarf = (J, fill, trim) => { const n = J.neck, w = Math.sin(J.t * 0.06) * 4, s = J.sway * 14; rope(fill, 4, 3.4, [J.hB[0] - 4, J.hB[1] + 10, n[0] + 26 - s * 0.4, n[1] + 2 + w, n[0] + 14 - s, n[1] - 26 - w, n[0] - 10 - s, n[1] - 30 + w, n[0] - 30 - s * 1.4, n[1] - 10, n[0] - 32 - s * 2, n[1] + 16 - w, n[0] - 42 - s * 2.4, n[1] + 40 + w]); if (trim) line(trim, 1.2, n[0] + 14 - s, n[1] - 26 - w, n[0] - 10 - s, n[1] - 30 + w, n[0] - 28 - s * 1.4, n[1] - 10); };
const tailOf = (J, fill, len = 60, w0 = 5, w1 = 3, deg = -50, curl = -50, tip) => { const p = strand(J, J.hip[0] - 4, J.hip[1] + 3, len, deg, curl, 0, 8), e = p.slice(-2); rope(fill, w0, w1, p); if (tip) tress(tip, [e[0], e[1], 210, 15, 8, 3]); return p; };
/* Two more arms from the shoulders. up: things held high, by hand A and B. */
function moreArms(J, C, heldA, heldB, o = {}) {
  const s = { sA: [J.sA[0] - 1, J.sA[1] + 2], sB: [J.sB[0] + 1, J.sB[1] + 2] }, k = Math.sin(J.t * 0.07) * 5, q = Object.assign({}, J, s), a = o.a || 112, b = o.b || 165; q.eA = seg(s.sA, -a + k, 15); q.hA = seg(q.eA, -b + k, 15); q.eB = seg(s.sB, a + 6 - k, 15); q.hB = seg(q.eB, b + 3 - k, 15); const cuff = { cuff: C.trim, band: C.trim };
  if (heldB) along(q.hB, b + 7, () => { X.scale(0.7, 0.7); heldB(); }); if (heldA) along(q.hA, -b - 4, () => { X.scale(0.7, 0.7); heldA(); }); arm(q, J.B, 'B', C.sleeve || C.skin, cuff); arm(q, J.B, 'A', shadeOf(C.sleeve || C.skin), cuff);
}
/* Adds a god's drawing. span: how far the head-dress reaches from the head [left, up, right, down]; reach: the weapon from the hand
   [behind, ahead, to the side]; o.dual: the reach of the thing in the other hand; o.round: the radius of what is on the back. */
const DUAL = { ares: 40 }, ROUND = {};
function dress(id, span, reach, o) { LOOK[id] = o; SPAN[id] = span; REACH[id] = reach; if (o.dual) DUAL[id] = o.dual; if (o.round) ROUND[id] = o.round; if (o.tail) TAIL[id] = o.tail; }
