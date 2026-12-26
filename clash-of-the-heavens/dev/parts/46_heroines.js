/* ---- the manga squad: four original heroines, drawn once in high detail and kept as pictures ----
   They have their own pen, apart from the rig of the fighters: large eyes, layered hair with a band of light,
   two tones of shade, a dark contour and a white edge like a sticker. Units: a head is about 120 high. */
let Q = null; const PATHS = new Map(), pathOf = d => { let p = PATHS.get(d); if (!p) PATHS.set(d, (p = new Path2D(d))); return p; };
const qFill = (d, col) => { Q.fillStyle = col; Q.fill(pathOf(d)); }, qLine = (d, col, w = 2) => { Q.strokeStyle = col; Q.lineWidth = w; Q.stroke(pathOf(d)); };
const qShape = (d, col, edge, w = 2.6) => { qLine(d, edge, w * 2); qFill(d, col); };
const qClip = (d, fn) => { Q.save(); Q.clip(pathOf(d)); fn(); Q.restore(); };
const qGrad = (y0, y1, ...cols) => { const g = Q.createLinearGradient(0, y0, 0, y1); cols.forEach((c, i) => g.addColorStop(i / (cols.length - 1), c)); return g; };
const qBlush = (x, y, r, col, a) => { const g = Q.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, rgba(col, a)); g.addColorStop(1, rgba(col, 0)); Q.fillStyle = g; Q.fillRect(x - r, y - r, r * 2, r * 2); };
/* A smooth ribbon through points [x, y, half width]: arms, legs, braids, locks of hair and scarves. */
function qTubePath(pts) {
  const n = pts.length, L = [], R = [], at = (i, k) => pts[clamp(i, 0, n - 1)][k], N = 9;
  for (let i = 0; i < n - 1; i++) for (let s = i ? 1 : 0; s <= N; s++) {
    const t = s / N, cr = k => 0.5 * (2 * at(i, k) + (at(i + 1, k) - at(i - 1, k)) * t + (2 * at(i - 1, k) - 5 * at(i, k) + 4 * at(i + 1, k) - at(i + 2, k)) * t * t + (3 * at(i, k) - at(i - 1, k) - 3 * at(i + 1, k) + at(i + 2, k)) * t * t * t);
    const dv = k => 0.5 * (at(i + 1, k) - at(i - 1, k) + 2 * (2 * at(i - 1, k) - 5 * at(i, k) + 4 * at(i + 1, k) - at(i + 2, k)) * t + 3 * (3 * at(i, k) - at(i - 1, k) - 3 * at(i + 1, k) + at(i + 2, k)) * t * t), q = Math.hypot(dv(0), dv(1)) || 1, w = Math.max(0, cr(2)), nx = -dv(1) / q, ny = dv(0) / q;
    L.push([cr(0) + nx * w, cr(1) + ny * w]); R.push([cr(0) - nx * w, cr(1) - ny * w]);
  }
  const f = v => v[0].toFixed(1) + ',' + v[1].toFixed(1); return 'M' + L.map(f).join('L') + 'L' + R.reverse().map(f).join('L') + 'Z';
}
function qTube(pts, col, shade, edge, o = {}) {
  const d = qTubePath(pts); Q.lineJoin = 'round'; qShape(d, col, edge, o.w || 2.6);
  if (shade) qClip(d, () => { Q.fillStyle = shade; Q.fill(new Path2D(qTubePath(pts.map(([x, y, w]) => [x + (o.dx === undefined ? w * 0.75 : o.dx * w), y + (o.dy === undefined ? w * 0.8 : o.dy * w), w])))); if (o.light) { Q.fillStyle = o.light; Q.fill(new Path2D(qTubePath(pts.map(([x, y, w]) => [x - w * 0.5, y - w * 0.45, w * 0.16])))); } });
}
const SQUAD = [
  { name: 'Yuki', hair: ['#dfe4fb', '#aab2e6', '#ffffff', '#4a4f8c'], eye: ['#1b2a7a', '#3f7bff', '#a8ecff'], skin: ['#ffe9dc', '#f6bfae'], coat: ['#33479c', '#222f70', '#ffd35c'], trim: ['#ffffff', '#c9d2f2'], legs: ['#f4f5ff', '#bfc6ea'], boot: ['#2a3268', '#1b2148'], accent: '#6fd0ff' },
  { name: 'Hana', hair: ['#ff9ec4', '#e0629c', '#ffe3ef', '#8a2558'], eye: ['#0d5a4a', '#1fc08a', '#c6ffd2'], skin: ['#ffe6d6', '#f7b8a4'], coat: ['#ffffff', '#e2cdea', '#ff5f97'], trim: ['#ff6fa3', '#d43f7c'], legs: ['#5b3a6e', '#402650'], boot: ['#ffffff', '#d9c4e4'], accent: '#ffd23a' },
  { name: 'Rin', hair: ['#3a2c56', '#211736', '#a58be0', '#150d24'], eye: ['#5a0d2a', '#e8315a', '#ffc07a'], skin: ['#fde0cc', '#eeb096'], coat: ['#d92f45', '#9c1833', '#ffd35c'], trim: ['#fff6ec', '#e6cfd0'], legs: ['#2c2440', '#1b152c'], boot: ['#5a2a3a', '#3a1826'], accent: '#ff5a6e' },
  { name: 'Sol', hair: ['#ffc94a', '#e8912a', '#fff3b8', '#8a4a12'], eye: ['#3a1a6a', '#8a55e8', '#f2c8ff'], skin: ['#d9a077', '#b5744f'], coat: ['#1fa79a', '#127468', '#fff0b0'], trim: ['#fffaf0', '#dcd5c4'], legs: ['#23384e', '#152536'], boot: ['#e8703a', '#b04c20'], accent: '#ffe066' }
];
const FACE_D = 'M-42,-20 C-44,2 -43,17 -35,28 C-27,38 -12,46 1,50 C5,51.2 9,51 13,48 C25,40 37,29 40.5,15 C43,2 44,-12 42,-24 C32,-62 -34,-62 -42,-20 Z';
/* One eye. s: 1 for the near one, -1 for the far one; the outer corner carries the wing of the lashes. */
function girlEye(x, y, w, h, s, g, mood) {
  const [a, b, d] = g.eye, edge = mix(g.hair[3], '#1a0e1e', 0.6);
  Q.save(); Q.translate(x, y); Q.scale(s * w * 0.5, h * 0.5); const px = 2 / h;
  if (mood === 'wink' && s < 0) { qLine('M-1.05,.2 C-.6,-.42 .5,-.46 1.0,.1', edge, 5 * px); qLine('M-1.02,.2 L-1.42,.02 M-.86,-.02 L-1.2,-.3', edge, 3 * px); Q.restore(); return; }
  const white = 'M-1.02,-.22 C-.82,-.98 .5,-1.12 .98,-.34 C1.0,.12 .82,.68 .46,.9 C.1,1.02 -.34,.99 -.6,.78 C-.86,.5 -.98,.12 -1.02,-.22 Z';
  qFill(white, '#ffffff'); qClip(white, () => {
    Q.save(); Q.translate(s * 0.06 + 0.02, 0.0); Q.beginPath(); Q.ellipse(0, 0, 0.67, 0.98, 0, 0, TAU); Q.fillStyle = a; Q.fill(); Q.beginPath(); Q.ellipse(0, 0.02, 0.61, 0.89, 0, 0, TAU); Q.fillStyle = qGrad(-0.9, 0.95, a, mix(a, b, 0.6), b, mix(b, d, 0.75), d); Q.fill();
    Q.beginPath(); Q.ellipse(0, 0.5, 0.46, 0.38, 0, 0, TAU); Q.fillStyle = rgba(d, 0.75); Q.fill(); Q.beginPath(); Q.ellipse(0, -0.02, 0.27, 0.44, 0, 0, TAU); Q.fillStyle = mix(a, '#0a0410', 0.7); Q.fill();
    Q.strokeStyle = rgba('#ffffff', 0.35); Q.lineWidth = 0.05; for (let i = 0; i < 7; i++) { const q = 0.5 + i * 0.36; Q.beginPath(); Q.moveTo(Math.cos(q) * 0.34, 0.1 + Math.sin(q) * 0.5); Q.lineTo(Math.cos(q) * 0.52, 0.1 + Math.sin(q) * 0.72); Q.stroke(); }
    Q.restore(); Q.fillStyle = 'rgba(60,40,110,.3)'; Q.beginPath(); Q.ellipse(0, -1.02, 1.2, 0.42, 0, 0, TAU); Q.fill();
    Q.fillStyle = '#ffffff'; for (const [hx, hy, rx, ry] of [[-0.2, -0.46, 0.25, 0.27], [0.3, 0.42, 0.13, 0.15], [-0.34, 0.12, 0.07, 0.08]]) { Q.beginPath(); Q.ellipse(hx * s, hy, rx, ry, 0, 0, TAU); Q.fill(); }
  });
  qFill('M-1.3,.12 C-1.16,-.62 -.62,-1.3 .1,-1.29 C.66,-1.26 1.0,-.8 1.08,-.26 C.86,-.66 .5,-.94 .04,-.96 C-.46,-.96 -.82,-.62 -.97,-.18 C-.93,.06 -.9,.22 -.84,.4 C-.98,.26 -1.06,.12 -1.1,.02 C-1.16,.08 -1.24,.12 -1.3,.12 Z', edge); qFill('M-1.08,-.42 C-1.3,-.52 -1.42,-.7 -1.46,-.86 C-1.32,-.74 -1.12,-.72 -.9,-.78 Z', edge);
  qLine('M-.5,.95 C-.2,1.07 .16,1.05 .4,.95', rgba(edge, 0.5), 0.075); qLine('M-.86,-1.3 C-.5,-1.62 .3,-1.66 .74,-1.3', rgba(edge, 0.4), 0.075); Q.restore();
}
/* Hair of each heroine: what falls behind the head, the fringe, the locks beside the face. */
const FRINGE = [
  'M-47,12 C-56,-20 -52,-54 -25,-68 C-4,-78 27,-76 42,-59 C54,-44 54,-14 48,10 C46,-4 44,-12 40,-19 C39,-9 35,-2 29,3 C31,-8 29,-19 25,-28 C22,-13 14,-2 3,4 C8,-8 9,-19 6,-29 C-2,-12 -14,0 -28,5 C-21,-7 -18,-16 -18,-25 C-27,-14 -35,-2 -38,14 C-41,9 -44,8 -47,12 Z',
  'M-47,16 C-57,-18 -53,-55 -26,-69 C-4,-79 28,-77 43,-60 C56,-44 55,-12 48,14 C47,-2 45,-13 40,-22 C36,-10 25,-2 10,-2 C18,-9 22,-18 22,-28 C10,-10 -8,0 -28,2 C-20,-5 -16,-13 -15,-21 C-28,-12 -36,2 -38,18 C-41,12 -44,11 -47,16 Z',
  'M-47,18 C-55,-18 -52,-54 -25,-68 C-4,-78 27,-76 42,-59 C54,-44 54,-12 48,16 L41,16 C42,4 42,-6 40,-13 L34,-3 L29,-12 L22,1 L14,-10 L6,3 L-3,-9 L-12,3 L-20,-9 L-29,2 L-35,-8 C-38,2 -39,10 -39,18 Z',
  'M-47,10 C-56,-20 -53,-55 -26,-69 C-5,-79 27,-78 43,-60 C55,-44 54,-14 48,10 C47,-6 44,-20 36,-31 C35,-18 30,-6 20,1 C22,-10 20,-22 14,-32 C6,-16 -8,-6 -22,-3 C-15,-11 -13,-19 -14,-27 C-26,-18 -36,-4 -38,12 C-41,6 -44,5 -47,10 Z'
];
const LIFT = 7, SHINE = 'M-47,-32 C-34,-52 22,-57 49,-35 L45,-25 L38,-36 L32,-26 L24,-41 L15,-31 L6,-44 L-4,-32 L-13,-43 L-23,-29 L-31,-39 L-40,-24 Z';
function girlBack(k, f) {
  const g = SQUAD[k], [a, b, l, e] = g.hair, t = (pts, o) => qTube(pts, a, b, e, Object.assign({ light: rgba(l, 0.8) }, o)), w = f.wind, up = f.up || 0;
  /* w: how far the hair is blown back, 0 hangs down. */
  const lock = (x, y, len, r, bend, phase) => { const n = 4, p = []; len *= f.len || 1; for (let i = 0; i <= n; i++) { const q = i / n, wave = Math.sin(q * 5 + phase + (f.ph || 0)) * 7 * q; p.push([x - len * q * w + bend * q * (1 - w) + wave * (1 - w), y + len * q * (1 - w * 0.86) - up * len * q + wave * w * 1.4, r * (q < 0.5 ? 0.86 + q * 0.4 : 1.06 - (q - 0.5) * 2) + 0.6]); } t(p); };
  if (k === 0) { for (const [x, y, n, r, d, p] of [[34, 0, 150, 14, 18, 2], [-34, 0, 176, 17, -16, 0], [16, 6, 176, 17, 8, 1], [-10, 8, 190, 19, -4, 3]]) lock(x, y, n, r, d, p); qShape('M-48,-10 C-58,-60 -20,-78 6,-77 C40,-76 58,-48 50,0 C48,30 40,56 30,70 L-34,72 C-46,50 -50,20 -48,-10 Z', b, e); }
  if (k === 1) {
    const tail = (x, y, q, ph) => { for (const [n, r, d, h] of [[128, 15, 34, 0], [150, 19, 14, 1.5], [118, 14, -6, 2.8]]) { const p = []; for (let i = 0; i <= 5; i++) { const z = i / 5, curl = Math.sin(z * 7 + h + ph) * 9 * z; p.push([x + (q * (10 + d * z) + curl) * (1 - w) - n * 1.12 * z * w, y + n * z * (1 - w * 0.86) - 16 * Math.sin(z * 3.1) * (1 - w) + curl * w - up * n * z, r * Math.sin(0.55 + z * 2.5) + 0.8]); } t(p); } };
    tail(46, -40, 1, 0.6); tail(-48, -40, -1, 0); qShape('M-49,-10 C-60,-62 -20,-80 6,-78 C42,-77 60,-48 52,0 C50,22 44,36 34,46 L-34,46 C-46,34 -52,16 -49,-10 Z', b, e);
    for (const [x, q] of [[-49, -1], [50, 1]]) { for (const u of [-1, 1]) qShape(`M${x},-42 C${x + q * 4 + u * 7},${-62} ${x + q * 12 + u * 15},${-60} ${x + q * 9 + u * 15},${-46} C${x + q * 8 + u * 13},${-34} ${x + u * 6},${-34} ${x},-42 Z`, '#ffffff', '#c04a80', 2); }
  }
  if (k === 2) { const s = [-30, -58]; for (const [n, r, d, p] of [[176, 15, -62, 2.6], [206, 18, -40, 0.6], [180, 13, -22, 1.6]]) lock(s[0], s[1], n, r, d, p); qShape('M-46,-8 C-56,-58 -20,-76 6,-75 C38,-74 56,-48 49,-4 C46,14 42,26 36,34 L-32,36 C-42,24 -46,8 -46,-8 Z', b, e); for (const q of [-1, 1]) qShape(`M-30,-60 C${-52 - q * 6},${-84 - q * 14} ${-70 - q * 4},${-76 - q * 16} ${-66},${-60 - q * 14} C-58,-54 -44,-54 -30,-60 Z`, g.coat[0], g.coat[1]); qShape('M-37,-67 L-24,-67 L-23,-53 L-36,-53 Z', g.coat[2], '#7a4a10', 2); }
  if (k === 3) { const p = []; for (let i = 0; i <= 6; i++) { const q = i / 6; p.push([-38 - 150 * q * w - 12 * q * (1 - w) + Math.sin(q * 4) * 6 * (1 - w), 30 + 128 * (f.len || 1) * q * (1 - w * 0.86) - up * 100 * q + Math.sin(q * 4 + (f.ph || 0)) * 10 * w, 15 - q * 3]); } t(p); for (let i = 1; i < 7; i++) { const [x, y] = p[i - 1], [u, v] = p[i], m = [(x + u) / 2, (y + v) / 2], c = Math.atan2(v - y, u - x); Q.save(); Q.translate(m[0], m[1]); Q.rotate(c); qLine('M-9,-13 C-2,-4 4,0 12,0 M-9,13 C-4,8 0,4 4,0', e, 2.4); Q.restore(); } const z = p[6]; Q.save(); Q.translate(z[0], z[1]); Q.rotate(Math.atan2(p[6][1] - p[5][1], p[6][0] - p[5][0])); qShape('M0,-9 C12,-14 26,-10 36,0 C26,8 12,14 0,9 Z', a, e); qShape('M-6,-12 L4,-12 L4,12 L-6,12 Z', g.coat[0], g.coat[1], 2); Q.restore(); qShape('M-48,-10 C-58,-60 -20,-78 6,-77 C40,-76 58,-48 50,0 C48,16 44,28 38,36 L-36,40 C-46,26 -50,8 -48,-10 Z', b, e); }
}
function girlHead(k, f = {}) {
  const g = SQUAD[k], [a, b, l, e] = g.hair, [sk, sh] = g.skin, skE = mix(sh, '#5a2030', 0.55), mood = f.mood || 'smile';
  qShape(FACE_D, sk, skE, 2.2);
  qClip(FACE_D, () => {
    Q.save(); Q.translate(2, 1); qFill(FRINGE[k], sh); Q.restore(); qFill('M42,-10 C42,16 30,38 8,56 L46,56 Z', rgba(sh, 0.75));
    qBlush(-27, 31, 14, '#ff5a70', 0.5); qBlush(32, 30, 11, '#ff5a70', 0.45);
  });
  qLine('M-31,31 L-28.6,35 M-26.4,32 L-24,36 M-21.6,33 L-19.4,37', rgba('#e8405a', 0.4), 1.3); qLine('M27,32 L28.6,36 M31.4,30.6 L33,34.6', rgba('#e8405a', 0.4), 1.3);
  girlEye(-18, 13, 31, 33, 1, g, mood); girlEye(23.5, 13, 26, 32, -1, g, mood);
  qLine('M8,28 C9,29.6 8.8,30.4 7,30.8', rgba(skE, 0.7), 1.5);
  Q.save(); Q.translate(1, 3.4); Q.scale(0.86, 0.86);
  if (mood === 'cry') { const m = 'M-3,35 C3,36.8 10,36.6 15,34.4 C15,42 10,47 5.6,46.8 C0.6,46.6 -3,42 -3,35 Z'; qShape(m, '#8a1f3a', skE, 1.1); qClip(m, () => { qFill('M-4,34 H16 V37.6 C10,39.4 2,39.6 -4,38 Z', '#ffffff'); Q.fillStyle = '#ff8a94'; Q.beginPath(); Q.ellipse(6, 47, 6, 4.4, 0, 0, TAU); Q.fill(); }); }
  else if (mood === 'calm') qLine('M0,38.4 C4,40.4 9,40.2 12.6,37.6', skE, 1.9);
  else { const m = 'M-4,35.6 C2,38.2 10,38 15.4,34.8 C14.4,41 9.6,44.6 5.4,44.4 C1,44.2 -2.6,41 -4,35.6 Z'; qShape(m, '#a32a48', skE, 1.1); qClip(m, () => { qFill('M-4,34 H16 V37.8 C10,39.8 2,40 -4,38.6 Z', '#ffffff'); }); }
  Q.restore();
  /* locks beside the face, then the fringe */
  const side = (pts) => qTube(pts, a, b, e, { light: rgba(l, 0.7) }), w = f.wind || 0;
  side([[-44, -14, 9], [-48 - w * 4, 18, 9], [-45 - w * 16, 52, 7.4], [-41 - w * 44, k === 1 ? 74 : 92 - w * 22, 1]]); if (k !== 3) side([[45, -14, 7.4], [48, 18, 7.4], [45 - w * 6, 50, 6], [43 - w * 24, k === 1 ? 68 : 84 - w * 14, 0.8]]); else side([[45, -14, 7.4], [49, 14, 7.6], [47 - w * 4, 40, 5], [40 - w * 14, 58, 0.8]]);
  if (k === 0) qTube([[4, -58, 4], [-3, -80, 4.4], [6, -93, 3.4], [22, -89, 0.6]], a, null, e, { w: 2.2 });
  Q.save(); Q.translate(0, -LIFT * 0.55); Q.scale(1.0, 0.93); qShape(FRINGE[k], a, e); qClip(FRINGE[k], () => {
    Q.save(); Q.translate(-3, -9); Q.globalCompositeOperation = 'source-over'; const inv = `${FRINGE[k]} M-90,-110 H90 V90 H-90 Z`; Q.fillStyle = b; Q.fill(pathOf(inv), 'evenodd'); Q.restore();
    qFill(SHINE, rgba(l, 0.92)); qFill('M-36,-58 C-20,-70 6,-72 20,-68 C4,-68 -18,-64 -30,-52 Z', rgba(l, 0.55));
    qLine('M-6,-74 C-14,-56 -22,-40 -20,-24 M4,-75 C8,-60 10,-44 8,-28 M14,-74 C24,-60 28,-44 27,-28 M-22,-68 C-36,-50 -40,-24 -40,4 M28,-70 C42,-54 44,-34 43,-14', rgba(e, 0.4), 1.3);
  }); Q.restore();
  if (mood !== 'wink') { Q.save(); Q.globalAlpha *= 0.35; for (const [x, w0, q] of [[-18, 31, 1], [23.5, 26, -1]]) { Q.save(); Q.translate(x, 13); Q.scale(q * w0 * 0.5, 16.5); qFill('M-1.3,.12 C-1.16,-.62 -.62,-1.3 .1,-1.29 C.66,-1.26 1.0,-.8 1.08,-.26 C.86,-.66 .5,-.94 .04,-.96 C-.46,-.96 -.82,-.62 -.97,-.18 C-1.06,.02 -1.2,.12 -1.3,.12 Z', '#1a0e1e'); Q.restore(); } Q.restore(); }
  if (k === 0) { for (const q of [0, 1, 2]) { Q.save(); Q.translate(-39, -40); Q.rotate(q * Math.PI / 3); qLine('M0,-12 V12 M-3.4,-9 L0,-5.4 L3.4,-9 M-3.4,9 L0,5.4 L3.4,9', '#2a57c8', 5); qLine('M0,-12 V12 M-3.4,-9 L0,-5.4 L3.4,-9 M-3.4,9 L0,5.4 L3.4,9', '#d8f6ff', 2.4); Q.restore(); } }
  if (k === 1) { for (let i = 0; i < 5; i++) { Q.save(); Q.translate(-39, -42); Q.rotate(i * TAU / 5); qShape('M0,-2 C-9,-6 -9,-17 0,-19 C9,-17 9,-6 0,-2 Z', '#ffffff', '#c04a80', 1.8); Q.restore(); } Q.fillStyle = '#ffd23a'; Q.beginPath(); Q.arc(-39, -42, 4.6, 0, TAU); Q.fill(); Q.strokeStyle = '#a86a10'; Q.lineWidth = 1.4; Q.stroke(); }
  if (k === 2) { qShape('M42,-6 L48,-6 L49,22 L45,28 L41,22 Z', g.coat[0], g.coat[1], 1.8); Q.fillStyle = g.coat[2]; Q.beginPath(); Q.arc(45, -8, 4.4, 0, TAU); Q.fill(); }
  if (k === 3) { Q.save(); Q.translate(-37, -44); Q.rotate(-0.3); let d = 'M'; for (let i = 0; i < 10; i++) { const r = i % 2 ? 6.4 : 15, q = -Math.PI / 2 + i * Math.PI / 5; d += (i ? 'L' : '') + (Math.cos(q) * r).toFixed(1) + ',' + (Math.sin(q) * r).toFixed(1); } qShape(d + 'Z', '#ff6f9a', '#8a2050', 2); qFill('M-3,-7 L0,-12 L2,-6 Z', '#ffffff'); Q.restore(); }
  /* brows, seen through the fringe */
  const br = mood === 'cry' || f.fierce ? ['M-31,-13 C-25,-14 -16,-12 -7,-8', 'M15,-8 C21,-12 28,-14 33,-13'] : ['M-31,-10 C-25,-15 -16,-16 -8,-13', 'M15,-13 C21,-16 28,-15 33,-11']; for (const d of br) qLine(d, rgba(mix(b, e, 0.6), 0.85), 2.3);
}
/* Shoulders and chest for the big portraits. Everyone wears her uniform, buttoned to the collar. */
function girlBust(k) {
  const g = SQUAD[k], [sk, sh] = g.skin, skE = mix(sh, '#5a2030', 0.55), [a, b, t] = g.coat, e = mix(b, '#150a1e', 0.55);
  qShape('M-15,36 L-16,72 C-8,84 22,84 28,72 L26,34 Z', sk, skE, 2.2); qFill('M-15,40 C-4,56 14,60 27,48 L27,60 C12,70 -6,66 -16,56 Z', sh);
  const body = 'M-17,66 C-36,76 -58,80 -68,98 C-78,120 -82,168 -86,210 L98,210 C94,166 90,120 80,98 C70,80 48,76 31,66 C24,84 -8,86 -17,66 Z'; qShape(body, a, e, 3);
  qClip(body, () => { qFill('M100,84 C72,96 58,130 56,210 H120 Z', b); qFill('M-90,210 C-78,176 -62,146 -52,134 C-50,154 -52,184 -54,210 Z', b); });
  qShape('M-20,66 L-34,80 L0,118 L7,96 Z', g.trim[0], e, 2.2); qShape('M34,66 L50,80 L18,118 L7,96 Z', g.trim[0], e, 2.2); qFill('M34,66 L50,80 L18,118 L14,108 L36,82 Z', g.trim[1]);
  qLine('M7,112 V210', e, 2.6); for (const y of [134, 160, 186]) for (const x of k === 0 ? [-14, 28] : [14]) { Q.fillStyle = t; Q.beginPath(); Q.arc(x, y, 4.6, 0, TAU); Q.fill(); Q.strokeStyle = e; Q.lineWidth = 1.6; Q.stroke(); }
  if (k === 0) { for (const s of [[-66, 98, -38, 82], [78, 98, 52, 82]]) { qLine(`M${s[0]},${s[1]} L${s[2]},${s[3]}`, e, 17); qLine(`M${s[0]},${s[1]} L${s[2]},${s[3]}`, t, 12); } qLine('M-52,92 C-46,122 -30,134 -14,134', t, 3.4); }
  if (k === 1) { for (const s of [-1, 1]) qShape(`M7,108 C${7 + s * 14},92 ${7 + s * 42},90 ${7 + s * 40},106 C${7 + s * 42},124 ${7 + s * 16},122 7,112 Z`, g.trim[0], e, 2.4); qShape('M-2,102 H16 V120 H-2 Z', '#ffd23a', e, 2.2); }
  if (k === 2) { qShape('M-2,110 L16,110 L26,150 L7,166 L-12,150 Z', g.trim[0], e, 2.2); qShape('M-3,104 H17 V120 H-3 Z', g.coat[2], e, 2.2); qLine('M-72,150 L-54,150 M-76,166 L-55,166', t, 3); }
  if (k === 3) { qShape('M-22,64 C-40,74 -46,90 -40,100 C-10,112 34,112 56,98 C60,86 52,74 36,64 C24,82 -10,82 -22,64 Z', '#ffe8b0', e, 2.4); qLine('M-38,96 C-10,106 32,106 54,94', '#e8b45a', 3); qLine('M-42,146 L-24,140 L-24,154 Z', t, 3); }
}
/* Whole figures. Joints per pose, facing right: head, neck, chest, waist, hip, then near and far arms and legs. */
const GIRL_POSES = {
  slash: { head: [84, -262], tilt: 0.06, wind: 0.9, neck: [66, -204], chest: [48, -176], waist: [20, -118], hip: [4, -84], a: [[62, -186], [116, -160], [176, -176]], b: [[34, -186], [-22, -168], [-70, -198]], l: [[14, -80], [92, -62], [104, 26]], r: [[-8, -80], [-84, -38], [-158, -74]], toe: [30, 10, -30, -26], mood: 'cry' },
  cast: { head: [18, -290], tilt: 0.05, wind: 0.4, neck: [10, -232], chest: [4, -200], waist: [-4, -138], hip: [-6, -102], a: [[16, -210], [68, -196], [124, -214]], b: [[-14, -210], [-58, -240], [-44, -296]], l: [[4, -98], [28, -22], [10, 56]], r: [[-16, -98], [-42, -30], [-92, 14]], toe: [22, 14, -26, 16], mood: 'cry' },
  lift: { head: [12, -276], tilt: -0.1, wind: 0.1, neck: [6, -220], chest: [4, -190], waist: [-2, -130], hip: [-6, -94], a: [[20, -204], [84, -232], [122, -300]], b: [[-14, -200], [-58, -174], [-98, -212]], l: [[4, -90], [26, -14], [0, 66]], r: [[-16, -90], [-34, -10], [-54, 70]], toe: [6, 26, -10, 26], mood: 'smile' },
  guard: { head: [10, -286], tilt: 0.04, wind: 0.5, neck: [2, -228], chest: [-4, -198], waist: [-10, -136], hip: [-12, -100], a: [[12, -206], [54, -170], [104, -190]], b: [[-20, -206], [20, -190], [86, -232]], l: [[4, -96], [44, -28], [54, 56]], r: [[-24, -96], [-62, -26], [-92, 56]], toe: [28, 4, -26, 6], mood: 'smile' },
  cheer: { head: [4, -294], tilt: -0.05, wind: 0, neck: [2, -236], chest: [2, -204], waist: [0, -142], hip: [0, -104], a: [[20, -214], [80, -206], [98, -284]], b: [[-18, -214], [-56, -170], [-22, -138]], l: [[14, -100], [22, -22], [18, 56]], r: [[-12, -100], [-18, -22], [-24, 56]], toe: [20, 6, -18, 6], mood: 'wink' }
};
function girlHand(p, col, edge, kind, dir) {
  Q.save(); Q.translate(p[0], p[1]); Q.rotate(dir); qShape('M-4,-9 C4,-12 14,-10 15,-2 C16,6 8,11 -1,10 C-9,8 -10,-6 -4,-9 Z', col, edge, 2.2);
  if (kind === 'peace') { for (const q of [-0.34, 0.26]) { Q.save(); Q.rotate(q); qShape('M8,-4 L27,-4 C31,-4 31,4 27,4 L8,4 Z', col, edge, 2); Q.restore(); } qShape('M-2,-6 C4,-10 12,-8 12,-2 C10,4 0,4 -2,0 Z', col, edge, 1.8); }
  if (kind === 'palm') for (const q of [-0.7, -0.25, 0.15, 0.55]) { Q.save(); Q.rotate(q); qShape('M8,-3.4 L22,-3.4 C26,-3.4 26,3.4 22,3.4 L8,3.4 Z', col, edge, 1.9); Q.restore(); }
  Q.restore();
}
function girlSword(p, ang, len, g) {
  Q.save(); Q.translate(p[0], p[1]); Q.rotate(ang); qShape('M-24,-4 H14 V4 H-24 Z', g.coat[1], '#1a1030', 2.4); qShape('M10,-17 C16,-10 16,10 10,17 L20,17 C24,8 24,-8 20,-17 Z', g.coat[2], '#6a3a08', 2.4); const d = `M20,-9 L${len - 26},-10 L${len},0 L${len - 26},8 L20,8 Z`; qShape(d, '#f4f9ff', '#2a3468', 2.6); qFill(`M20,1 L${len},0 L${len - 26},8 L20,8 Z`, '#a9bde8'); qLine(`M28,-4 L${len - 34},-5`, '#ffffff', 2.4); Q.restore();
}
function girlWings(p, g) {
  for (const s of [-1, 1]) { Q.save(); Q.translate(p[0], p[1]); Q.scale(s, 1); for (let i = 0; i < 6; i++) { Q.save(); Q.rotate(-0.9 + i * 0.27); const L = 190 - i * 22; qShape(`M6,-9 C${L * 0.5},-26 ${L * 0.86},-20 ${L},0 C${L * 0.8},14 ${L * 0.4},14 6,9 Z`, i % 2 ? '#fff2b8' : '#ffffff', '#c98a2a', 2.6); qLine(`M20,0 C${L * 0.4},-8 ${L * 0.7},-6 ${L * 0.88},0`, '#ffdf7a', 2.4); Q.restore(); } Q.restore(); }
}
function girlBook(p, s) {
  Q.save(); Q.translate(p[0], p[1]); Q.scale(s, s); qShape('M-66,-52 L0,-44 L66,-52 L66,50 L0,60 L-66,50 Z', '#d63a55', '#4a0d20', 3); qShape('M-60,-50 C-40,-56 -14,-52 0,-40 L0,50 C-16,40 -42,38 -60,44 Z', '#ffffff', '#2a1830', 2.2); qShape('M60,-50 C40,-56 14,-52 0,-40 L0,50 C16,40 42,38 60,44 Z', '#ffffff', '#2a1830', 2.2);
  for (const [x, y, w, h] of [[-54, -44, 46, 34], [-54, -4, 20, 38], [-29, -4, 21, 38], [8, -44, 20, 40], [33, -44, 21, 40], [8, 2, 46, 32]]) { Q.strokeStyle = '#2a1830'; Q.lineWidth = 2.6; Q.strokeRect(x, y, w, h); } Q.fillStyle = '#2a1830'; Q.fillRect(-54, -4, 20, 38); Q.fillRect(33, -44, 21, 40); Q.lineWidth = 1.8; for (let i = 0; i < 12; i++) { const q = i * TAU / 12; Q.beginPath(); Q.moveTo(-31 + Math.cos(q) * 8, -27 + Math.sin(q) * 6); Q.lineTo(-31 + Math.cos(q) * 21, -27 + Math.sin(q) * 15); Q.stroke(); Q.beginPath(); Q.moveTo(31 + Math.cos(q) * 7, 18 + Math.sin(q) * 5); Q.lineTo(31 + Math.cos(q) * 21, 18 + Math.sin(q) * 14); Q.stroke(); } Q.restore();
}
function girlFigure(k, pose) {
  const g = SQUAD[k], P = GIRL_POSES[pose], [a, b, t] = g.coat, e = mix(b, '#150a1e', 0.55), [sk, sh] = g.skin, skE = mix(sh, '#5a2030', 0.55), w = P.wind;
  if (pose === 'lift') girlWings([P.chest[0] - 6, P.chest[1] + 6], g);
  Q.save(); Q.translate(P.head[0], P.head[1]); Q.rotate(P.tilt); Q.scale(1.08, 1.08); girlBack(k, { wind: w, up: pose === 'lift' ? -0.1 : 0, ph: k }); Q.restore();
  const leg = (j, toe, back) => { const [h, n, f] = j, c = back ? g.legs[1] : g.legs[0], s = back ? mix(g.legs[1], '#120a1c', 0.35) : g.legs[1], bc = back ? g.boot[1] : g.boot[0], bs = back ? mix(g.boot[1], '#120a1c', 0.35) : g.boot[1], be = mix(g.boot[1], '#150a1e', 0.6);
    qTube([[h[0], h[1], 25], [(h[0] + n[0]) / 2, (h[1] + n[1]) / 2, 22], [n[0], n[1], 16], [(n[0] * 0.5 + f[0] * 0.5), (n[1] * 0.5 + f[1] * 0.5), 15.5], [f[0], f[1], 10]], c, s, mix(g.legs[1], '#120a1c', 0.6));
    const u = [lerp(n[0], f[0], 0.3), lerp(n[1], f[1], 0.3)]; qTube([[u[0], u[1], 19], [lerp(u[0], f[0], 0.5), lerp(u[1], f[1], 0.5), 17], [f[0], f[1], 12.5]], bc, bs, be); qTube([[f[0] - toe[0] * 0.3, f[1] - toe[1] * 0.3, 11], [f[0] + toe[0] * 0.5, f[1] + toe[1] * 0.5 + 3, 12], [f[0] + toe[0] * 1.35, f[1] + toe[1] * 1.35 + 5, 6]], bc, bs, be); Q.save(); Q.translate(u[0], u[1]); Q.rotate(Math.atan2(f[1] - u[1], f[0] - u[0])); qShape('M-6,-21 L5,-20 L5,20 L-6,21 Z', t, e, 2.2); Q.restore(); };
  const arm = (j, back) => { const [s, m, h] = j, c = back ? b : a, d = back ? mix(b, '#120a1c', 0.35) : b, wide = k === 2 ? 1.55 : 1; qTube([[s[0] - (m[0] - s[0]) * 0.2, s[1] - (m[1] - s[1]) * 0.2, 7], [s[0], s[1], 17], [m[0], m[1], 14 * (wide > 1 ? 1.25 : 1)], [lerp(m[0], h[0], 0.72), lerp(m[1], h[1], 0.72), 13 * wide]], c, d, e); const u = [lerp(m[0], h[0], 0.74), lerp(m[1], h[1], 0.74)]; Q.save(); Q.translate(u[0], u[1]); Q.rotate(Math.atan2(h[1] - m[1], h[0] - m[0])); const r = 15 * wide; qShape(`M-7,${-r} L5,${-r} L5,${r} L-7,${r} Z`, k === 1 ? g.trim[0] : g.trim[0], e, 2.2); Q.restore(); };
  const ang = j => Math.atan2(j[2][1] - j[1][1], j[2][0] - j[1][0]);
  girlHand(P.b[2], sk, skE, 'fist', ang(P.b)); arm(P.b, true); leg(P.r, [P.toe[2], P.toe[3]], true);
  /* the tail of the coat and the skirt, blown back with the hair */
  const [hx, hy] = P.hip, [wx, wy] = P.waist, back = 66 + 92 * w, d0 = `M${wx - 26},${wy} C${hx - 60 - w * 30},${hy + 10} ${hx - back - 10},${hy + 40 - w * 26} ${hx - back - 26},${hy + 92 - w * 74} C${hx - back * 0.6},${hy + 84 - w * 30} ${hx - 20},${hy + 70 - w * 20} ${hx + 8},${hy + 34} L${wx + 20},${wy} Z`; qShape(d0, b, e, 2.8); qLine(`M${hx - back - 20},${hy + 86 - w * 74} C${hx - back * 0.6},${hy + 76 - w * 30} ${hx - 20},${hy + 62 - w * 20} ${hx + 4},${hy + 30}`, t, 3.6);
  leg(P.l, [P.toe[0], P.toe[1]], false);
  const n = P.l[1], kx = lerp(hx, n[0], 0.8), ky = lerp(hy, n[1], 0.8), sd = `M${wx - 23},${wy + 4} C${hx - 38},${hy} ${hx - 44},${hy + 26} ${hx - 46 - w * 16},${hy + 48 - w * 6} C${hx - 18},${hy + 62} ${lerp(hx, kx, 0.6)},${ky + 34} ${kx + 26},${ky + 16} C${kx + 26},${ky - 18} ${hx + 36},${hy - 12} ${wx + 23},${wy + 4} Z`; qShape(sd, k === 1 ? g.trim[0] : a, k === 1 ? mix(g.trim[1], '#150a1e', 0.5) : e, 2.8);
  qClip(sd, () => { Q.save(); Q.translate(-10, -16); Q.fillStyle = k === 1 ? g.trim[1] : b; Q.fill(new Path2D(sd + ' M-400,-400 H400 V400 H-400 Z'), 'evenodd'); Q.restore(); for (const q of [0.2, 0.45, 0.7]) qLine(`M${lerp(wx - 14, wx + 16, q)},${wy + 10} L${lerp(hx - 46, kx + 20, q)},${lerp(hy + 60, ky + 30, q)}`, k === 1 ? g.trim[1] : b, 3.4); }); qLine(`M${hx - 46 - w * 16},${hy + 44 - w * 6} C${hx - 18},${hy + 57} ${lerp(hx, kx, 0.6)},${ky + 29} ${kx + 26},${ky + 11}`, k === 1 ? '#ffffff' : t, 3.6);
  const [cx, cy] = P.chest, [nx, ny] = P.neck, td = `M${nx - 14},${ny + 4} C${cx - 34},${cy - 24} ${cx - 34},${cy + 4} ${cx - 29},${cy + 18} C${wx - 26},${lerp(cy, wy, 0.6)} ${wx - 21},${wy - 8} ${wx - 25},${wy + 10} L${wx + 25},${wy + 10} C${wx + 21},${wy - 8} ${wx + 26},${lerp(cy, wy, 0.6)} ${cx + 32},${cy + 14} C${cx + 36},${cy - 4} ${cx + 32},${cy - 24} ${nx + 16},${ny + 4} Z`;
  qShape(`M${nx - 10},${ny - 18} L${nx - 11},${ny + 14} L${nx + 14},${ny + 14} L${nx + 12},${ny - 18} Z`, sk, skE, 2); qFill(`M${nx - 10},${ny - 12} L${nx + 12},${ny - 10} L${nx + 13},${ny + 2} L${nx - 10},${ny - 2} Z`, sh);
  qShape(td, a, e, 2.8); qClip(td, () => { Q.save(); Q.translate(-12, -4); Q.fillStyle = b; Q.fill(new Path2D(td + ' M-400,-500 H400 V400 H-400 Z'), 'evenodd'); Q.restore(); }); const mx = nx + 5;
  qShape(`M${nx - 13},${ny + 1} L${nx - 24},${ny + 12} L${mx - 2},${ny + 40} L${mx},${ny + 18} Z`, g.trim[0], e, 2); qShape(`M${nx + 15},${ny + 1} L${nx + 28},${ny + 12} L${mx + 6},${ny + 40} L${mx},${ny + 18} Z`, g.trim[1], e, 2); qLine(`M${mx + 1},${ny + 36} L${wx + 5},${wy - 2}`, e, 2.4);
  for (const q of [0.35, 0.65, 0.92]) { Q.fillStyle = t; Q.beginPath(); Q.arc(lerp(mx + 10, wx + 13, q), lerp(ny + 38, wy - 6, q), 3.6, 0, TAU); Q.fill(); } Q.save(); Q.translate(wx, wy + 2); Q.rotate(Math.atan2(hy - wy, hx - wx) - Math.PI / 2); qShape('M-26,-8 L26,-8 L27,8 L-27,8 Z', k === 1 ? '#ffffff' : '#3a2438', '#150a1e', 2.2); qShape('M-5,-10 H12 V10 H-5 Z', t, '#6a3a08', 2); Q.restore();
  if (k === 1) for (const s of [-1, 1]) qShape(`M${mx},${ny + 26} C${mx + s * 10},${ny + 12} ${mx + s * 32},${ny + 12} ${mx + s * 30},${ny + 26} C${mx + s * 30},${ny + 40} ${mx + s * 10},${ny + 38} ${mx},${ny + 30} Z`, g.trim[0], e, 2);
  if (k === 0 || k === 3) { const s = k === 0 ? g.accent : '#ff7a5a', S2 = k === 0 ? '#2f8fd8' : '#c0432a'; qTube([[nx + 10, ny + 8, 9], [nx - 20, ny + 6, 9], [nx - 52 - 40 * w, ny + 34 - 40 * w, 9], [nx - 64 - 90 * w, ny + 84 - 78 * w, 5]], s, S2, mix(S2, '#150a1e', 0.55)); qTube([[nx - 16, ny + 5, 9], [nx + 2, ny + 14, 10], [nx + 20, ny + 6, 8]], s, S2, mix(S2, '#150a1e', 0.55)); }
  Q.save(); Q.translate(P.head[0], P.head[1]); Q.rotate(P.tilt); Q.scale(1.08, 1.08); girlHead(k, { wind: w * 0.8, mood: P.mood, fierce: pose === 'slash' }); Q.restore();
  if (pose === 'guard') girlBook([112, -196], 1.05); if (pose === 'slash') girlSword(P.a[2], -0.12, 250, g);
  const c = P.a; arm(c, false); girlHand(c[2], sk, skE, pose === 'cheer' ? 'peace' : pose === 'cast' || pose === 'lift' ? 'palm' : 'fist', pose === 'cheer' ? -1.5 : ang(c));
  if (pose === 'cast') for (let i = 0; i < 3; i++) { Q.save(); Q.translate(-56 + i * 13, -322 - i * 3); Q.rotate(-0.5 + i * 0.4); qShape('M-15,-20 H15 V20 H-15 Z', '#ffffff', '#2a1830', 2.4); qLine('M-10,-14 H10 V-2 H-10 Z M-10,3 H-1 V14 H-10 Z M4,3 H10 V14 H4 Z', '#2a1830', 2); Q.restore(); }
}
/* A small one with a big head who sits on a flying manga and keeps him company. */
function girlChibi(k) {
  const g = SQUAD[k], [a, b, t] = g.coat, e = mix(b, '#150a1e', 0.55), [sk, sh] = g.skin, skE = mix(sh, '#5a2030', 0.55); Q.save(); Q.translate(0, 74); Q.scale(1.1, 0.62); qShape('M-78,-6 L0,-22 L78,-6 L78,16 L0,34 L-78,16 Z', '#d63a55', '#4a0d20', 3.4); qShape('M-72,-10 C-46,-22 -18,-20 0,-10 C18,-20 46,-22 72,-10 L72,6 C46,-4 18,0 0,12 C-18,0 -46,-4 -72,6 Z', '#ffffff', '#2a1830', 2.8); Q.restore();
  Q.save(); Q.translate(0, -40); girlBack(k, { wind: 0.12, ph: 1, len: 0.62 }); Q.restore();
  qTube([[-10, 48, 15], [16, 54, 13], [40, 58, 10]], g.legs[1], null, e); qTube([[30, 57, 12], [50, 62, 11], [60, 58, 6]], g.boot[0], g.boot[1], e); qTube([[-20, 50, 15], [2, 60, 13], [24, 66, 10]], g.legs[0], g.legs[1], e); qTube([[14, 65, 12], [34, 70, 12], [46, 66, 6]], g.boot[0], g.boot[1], e);
  const d = 'M-20,6 C-34,20 -36,44 -36,58 C-14,66 16,66 28,56 C28,40 26,20 18,6 Z'; qShape(d, a, e, 2.8); qClip(d, () => qFill('M10,0 C20,20 20,44 16,70 H40 V0 Z', b)); qShape('M-14,8 L-2,30 L2,10 Z', g.trim[0], e, 1.8); qShape('M16,8 L6,30 L2,10 Z', g.trim[0], e, 1.8); qTube([[-24, 18, 9], [-34, 34, 9], [-20, 48, 8]], a, b, e); qTube([[18, 18, 8], [40, 10, 8], [48, -6, 7]], a, b, e); girlHand([50, -14], sk, skE, 'palm', -1.3); girlHand([-14, 50], sk, skE, 'fist', 0.3);
  Q.save(); Q.translate(0, -40); girlHead(k, { wind: 0.08, mood: 'smile' }); Q.restore();
}
/* The pictures. view: a pose, 'face' (portrait) or 'chibi'. Each is painted once, with a dark contour and a white edge. */
const GIRL_VIEWS = { face: [250, 300, 118, 116], chibi: [240, 270, 116, 146], slash: [700, 480, 250, 390], cast: [420, 500, 210, 404], lift: [480, 560, 240, 440], guard: [420, 490, 190, 404], cheer: [360, 490, 180, 404] };
const girlPics = new Map();
function girlPic(k, view) {
  const key = k + view; let v = girlPics.get(key); if (v) return v;
  const [w, h, ox, oy] = GIRL_VIEWS[view], s = view === 'face' ? 2.4 : view === 'chibi' ? 1.1 : 1.15, raw = newCanvas(w * s, h * s), c = raw.getContext('2d'), was = Q; Q = c; c.scale(s, s); c.translate(ox, oy); c.lineJoin = c.lineCap = 'round';
  if (view === 'face') { girlBack(k, { wind: 0.05 }); girlBust(k); girlHead(k, { mood: ['calm', 'smile', 'cry', 'wink'][k], wind: 0 }); } else if (view === 'chibi') girlChibi(k); else girlFigure(k, view);
  Q = was; if (view === 'face') { v = { cv: raw, w, h, ox, oy }; girlPics.set(key, v); return v; }
  const stamp = (src, col, r) => { const o = newCanvas(w * s, h * s), q = o.getContext('2d'); for (let i = 0; i < 14; i++) q.drawImage(src, Math.cos((i / 14) * TAU) * r * s, Math.sin((i / 14) * TAU) * r * s); q.globalCompositeOperation = 'source-in'; q.fillStyle = col; q.fillRect(0, 0, o.width, o.height); q.globalCompositeOperation = 'source-over'; q.drawImage(src, 0, 0); return o; };
  v = { cv: stamp(stamp(raw, '#170c22', view === 'chibi' ? 4 : 3.6), '#ffffff', view === 'chibi' ? 6 : 5.4), w, h, ox, oy }; girlPics.set(key, v); return v;
}
/* Puts a picture on the stage: s is the scale, dir 1 looks right; wave lets everything behind her flutter. */
function drawGirl(c, k, view, x, y, s, dir = 1, o = {}) {
  const v = girlPic(k, view); c.save(); c.globalAlpha *= o.a === undefined ? 1 : o.a; c.translate(x, y); if (o.turn) c.rotate(o.turn); c.scale(dir * s, s);
  if (o.wave) { const n = 14, sw = v.cv.width / n, dw = v.w / n; for (let i = 0; i < n; i++) { const q = 1 - i / (n - 1), far = Math.max(0, q - 0.42) / 0.58; c.drawImage(v.cv, i * sw, 0, sw, v.cv.height, -v.ox + i * dw - 0.4, -v.oy + Math.sin(o.wave + i * 0.8) * 9 * far, dw + 0.8, v.h); } } else c.drawImage(v.cv, -v.ox, -v.oy, v.w, v.h);
  c.restore();
}

/* Paints one missing picture per call, so that nothing stutters when she is needed. */
const GIRL_LIST = []; for (const v of ['chibi', 'cheer', 'face', 'slash']) for (let k = 0; k < 4; k++) GIRL_LIST.push([k, v]); GIRL_LIST.push([1, 'cast'], [2, 'guard'], [3, 'lift']);
function warmGirls() { const v = GIRL_LIST.find(q => !girlPics.has(q[0] + q[1])); if (v) girlPic(v[0], v[1]); }
/* In and out with a little bounce: t frames since she came, left frames until she goes. */
const girlPop = (t, left) => { const q = clamp(t / 7, 0, 1); return Math.max(0.01, (1 + 1.6 * (q - 1) ** 3 + 0.6 * (q - 1) ** 2) * clamp(left / 6, 0, 1)); };
/* All four side by side behind someone, waving and cheering. */
function drawSquad(c, x, y, s, t, gap = 1, left = 99) { for (const [k, dx, dy, d] of [[0, -104, -8, 0], [3, 104, -8, 4], [1, -56, 4, 8], [2, 56, 4, 12]]) { if (t < d) continue; const q = girlPop(t - d, left); drawGirl(c, k, 'cheer', x + dx * gap, y + dy - 56 * s + (1 - q) * 30 - Math.abs(Math.sin(t * 0.09 + k * 1.4)) * 7, s * q, dx > 0 ? -1 : 1); } }
/* The little one on the flying manga. She only watches; every life brings the next of the four. */
const PAL = [{}, {}];
function drawPal(c, f, x, y) {
  const p = PAL[f.idx], tx = x - f.dir * 50, ty = y - 88, off = f.state === 'special' || f.state === 'halo' || G.phase === 'over'; if (p.f !== f || Math.hypot(p.x - tx, p.y - ty) > 420) Object.assign(p, { f, x: tx, y: ty, k: 0 });
  p.x += (tx - p.x) * 0.13; p.y += (ty - p.y) * 0.13; p.k += ((off ? 0 : 1) - p.k) * 0.25; if (p.k < 0.03) return;
  const q = p.k * 0.19, hurt = f.state === 'hit' ? Math.sin(f.clock * 1.4) * 0.16 : 0; drawGirl(c, (f.stocks + 3) % 4, 'chibi', p.x, p.y + Math.sin(f.clock * 0.07) * 5, q, f.dir, { turn: Math.sin(f.clock * 0.05) * 0.05 + hurt });
}
/* Printed dots that grow towards the bottom, kept for each colour until the size changes. */
const dotSheets = new Map();
function dotSheet(col, w, h) {
  let v = dotSheets.get(col); if (v && v.width === w && v.height === h) return v; v = newCanvas(w, h); const c = v.getContext('2d'); c.fillStyle = col;
  for (let y = 0; y < h; y += 13) for (let x = (y / 13) % 2 ? 6.5 : 0; x < w; x += 13) { const r = 5 * clamp((y / h) * 1.5 - 0.62, 0, 1); if (r > 0.5) { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); } } dotSheets.set(col, v); return v;
}
/* The page that fills the screen before his ultimate: four panels, one for each heroine. */
function squadCut(c, w, h, m, p) {
  const out = p > 0.9 ? (1 - p) / 0.1 : 1, tall = w < h, cols = tall ? 2 : 4, rows = 4 / cols, top = h * 0.03, H = (h * 0.74) / rows, pw = w / cols, sl = Math.min(pw * 0.2, H * 0.14); c.save(); c.fillStyle = `rgba(14,6,22,${0.86 * Math.min(1, p * 9) * out})`; c.fillRect(0, 0, w, h); c.globalAlpha = out;
  for (let i = 0; i < 4; i++) {
    const g = SQUAD[i], q = easeOut(clamp((p - i * 0.045) / 0.13, 0, 1)); if (q <= 0) continue; const col = i % cols, row = Math.floor(i / cols), x = col * pw, y = top + row * (H + 10) + (i % 2 ? 1 : -1) * (1 - q) * h, a = col ? sl / 2 : -sl, b = col === cols - 1 ? sl : -sl / 2 + sl;
    const box = () => { c.beginPath(); c.moveTo(x + a + 5, y); c.lineTo(x + pw + b - 5, y); c.lineTo(x + pw + b - (col === cols - 1 ? 0 : sl) - 5, y + H); c.lineTo(x + a - (col ? sl : 0) + 5, y + H); c.closePath(); };
    box(); c.lineWidth = 18; c.strokeStyle = INK; c.stroke(); c.lineWidth = 11; c.strokeStyle = '#ffffff'; c.stroke(); c.save(); box(); c.clip(); c.fillStyle = mix(g.accent, '#ffffff', 0.25); c.fillRect(x - sl * 2, y, pw + sl * 4, H); const cx = x + pw / 2, cy = y + H * 0.42; rays(c, cx, cy, pw + H, 20, 'rgba(255,255,255,.6)', G.frame * 0.006);
    c.drawImage(dotSheet(rgba(g.coat[1], 0.28), Math.ceil(pw + sl * 2), Math.ceil(H)), x - sl, y);
    const s = Math.max((H * 0.6) / 182, Math.min(pw / 176, H / 210)) * (1 + p * 0.08); drawGirl(c, i, 'face', cx - 4 * s, cy, s, 1); c.restore(); const z = Math.min(44, pw * 0.2); label(c, g.name, x + (col ? 0 : 6) + 16, y + H - 16, FONT.big(z), '#ffffff', { w: z * 0.3 });
  }
  const g = m.god, q = easeOut(clamp((p - 0.16) / 0.13, 0, 1)), y = h * 0.885, B = Math.min(76, h * 0.1); c.translate(w / 2 - (1 - q) * w * 1.3, y); c.transform(1, -0.035, 0, 1, 0, 0); c.fillStyle = INK; c.fillRect(-w, -B - 8, w * 2, B * 2 + 16); c.fillStyle = g.color; c.fillRect(-w, -B, w * 2, B * 2); for (let i = 0; i < 16; i++) { c.fillStyle = rgba('#ffffff', 0.12 + (i % 3) * 0.08); c.fillRect(((i * 137 + G.frame * 38) % (w * 1.4)) - w * 0.7, -B + (i * 53) % (B * 2), 210, 3 + (i % 4) * 2); }
  const bs = B / 24; c.save(); c.beginPath(); c.rect(-w, -h, w * 2, h + B); c.clip(); drawBust(c, g, m.alt, -w * 0.33, -B * 0.42, bs, 1, m.form, { whole: true, mood: 'cry', slot: 2, stamp: ['squad', m.idx, m.alt, m.form, G.cut].join() }); c.restore(); const t = KIT[g.id][4].name, size = Math.min(66, (w * 0.6) / (t.length * 0.66)); label(c, t, w * 0.1, size * 0.34, FONT.big(size), '#fff6e0', { align: 'center', w: 14 }); c.restore();
}
