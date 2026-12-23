/* ============================================================================
   4. CHARACTER RIG
   Angles are in degrees: 0 points down, 90 points forward, 180 points up.
   t torso lean, h head tilt, a/b near and far arm (shoulder, elbow), l/k near and
   far leg (hip, knee), w/v near and far weapon, r whole-body roll, tw twist.
   ========================================================================== */
const POSE0 = { t: 4, h: 0, a1: 18, a2: 55, b1: -12, b2: 48, l1: 15, l2: 14, k1: -17, k2: 10, w: 120, v: 120, r: 0, tw: 0, hx: 0, hy: 0, sx: 1, sy: 1 };
const POSE_KEYS = Object.keys(POSE0);
const mkPose = o => Object.assign({}, POSE0, o);
function blendPose(a, b, t) {
  const o = {};
  for (const k of POSE_KEYS) o[k] = a[k] + (b[k] - a[k]) * t;
  return o;
}
const seg = (p, deg, len) => [p[0] + Math.sin(deg * D2R) * len, p[1] + Math.cos(deg * D2R) * len];
const mid = (p, q, t = 0.5) => [lerp(p[0], q[0], t), lerp(p[1], q[1], t)];

/* Heads are drawn a good deal smaller than they are modelled, which makes the bodies long and heroic. */
const headScale = god => god.headK || 0.74;
/* Turns a pose into joint positions. Grounded poses are shifted so the lowest foot touches y = 0. */
function solve(B, P, grounded, hk = 0.74) {
  const a = P.t * D2R, U = [Math.sin(a), -Math.cos(a)], F = [Math.cos(a), Math.sin(a)];
  const legs = hy => {
    const hip = [P.hx, hy], hL = [hip[0] - 2.6, hy], hK = [hip[0] + 2.6, hy];
    const nL = seg(hL, P.l1, B.leg), nK = seg(hK, P.k1, B.leg);
    return { hip, hL, hK, nL, nK, fL: seg(nL, P.l1 - P.l2, B.leg), fK: seg(nK, P.k1 - P.k2, B.leg) };
  };
  let J = legs(-2 * B.leg - 3);
  const low = Math.max(J.fL[1], J.fK[1]);
  J = legs(-2 * B.leg - 3 + (grounded ? -3 - low : 0) + P.hy);
  J.neck = [J.hip[0] + U[0] * B.torso, J.hip[1] + U[1] * B.torso];
  J.sA = [J.neck[0] - U[0] * 5 - F[0] * B.sh * 0.62, J.neck[1] - U[1] * 5 - F[1] * B.sh * 0.62];
  J.sB = [J.neck[0] - U[0] * 4.5 + F[0] * B.sh * 0.66, J.neck[1] - U[1] * 4.5 + F[1] * B.sh * 0.66];
  J.eA = seg(J.sA, P.a1, B.arm); J.hA = seg(J.eA, P.a1 + P.a2, B.arm);
  J.eB = seg(J.sB, P.b1, B.arm); J.hB = seg(J.eB, P.b1 + P.b2, B.arm);
  const ha = P.t * 0.4 + P.h;
  const up = (B.head + 3) * hk; J.head = [J.neck[0] + Math.sin(ha * D2R) * up + 0.8, J.neck[1] - Math.cos(ha * D2R) * up]; J.hk = hk; if (grounded) for (const q of ['hK', 'nK', 'fK']) J[q] = [J[q][0], J[q][1] - 2.4];
  J.headRot = ha * D2R; J.lean = a; J.grounded = grounded;
  return J;
}

/* ---- Light and material. X is the canvas being drawn on; FLATART draws plain shapes for after-images; FINE switches
   on the small details once a figure is large enough to show them.
   One key light shines from the upper left of the screen. Every frame keeps track of its own turn, so a swung sword,
   a tilted head or a god facing the other way is still lit from that same side. ---- */
let X = null, FLATART = false, FINE = true;
const INK = '#170c20', LAMP = -2.24;
let OW = 0.62, TURN = 0, FLIP = 1;
const lampAngle = () => (FLIP > 0 ? LAMP : Math.PI - LAMP) - TURN;
const deepCache = new Map();
/* Shade as paint does it: darker, richer and leaning towards violet. */
function deep(col, k) {
  const key = col + k; let v = deepCache.get(key); if (v) return v;
  const c = rgb(col), hi = Math.max(c[0], c[1], c[2], 1), q = '#' + c.map(n => Math.round(clamp(hi * k * Math.pow(n / hi, 1.5 - k * 0.45), 0, 255)).toString(16).padStart(2, '0')).join('');
  v = kin(col, mix(q, '#32135a', (1 - k) * 0.32)); if (deepCache.size > 3000) deepCache.clear(); deepCache.set(key, v); return v;
}
/* Colours nobody has described are cloth, unless they look like gold. */
function kindOf(col) {
  let k = KIND.get(col); if (k) return k; const [r, g, b] = rgb(col); k = r > 150 && r - g > 12 && r - g < 96 && g - b > 44 ? 'm' : 'c'; KIND.set(col, k); return k;
}
/* The tones of a material from its brightest point to its darkest: cloth, skin, hair, horn and metal. */
const TONES = {
  c: f => [[0, lt(f, 0.3)], [0.26, lt(f, 0.1)], [0.52, f], [0.78, deep(f, 0.68)], [1, deep(f, 0.46)]],
  s: f => [[0, lt(f, 0.56)], [0.18, lt(f, 0.24)], [0.46, f], [0.7, deep(f, 0.76)], [0.9, deep(f, 0.5)], [1, deep(f, 0.6)]],
  h: f => [[0, lt(f, 0.34)], [0.3, lt(f, 0.08)], [0.56, f], [0.82, deep(f, 0.6)], [1, deep(f, 0.44)]],
  b: f => [[0, mix(f, '#ffffff', 0.7)], [0.28, lt(f, 0.16)], [0.54, f], [0.8, deep(f, 0.7)], [1, deep(f, 0.48)]],
  m: f => { const c = rgb(f), q = 0.4 + 0.5 * Math.max(c[0], c[1], c[2]) / 255; return [[0, mix(f, '#ffffff', q)], [0.13, mix(f, '#fff8e0', q * 0.7)], [0.27, lt(f, 0.12)], [0.41, f], [0.53, deep(f, 0.64)], [0.64, deep(f, 0.4)], [0.77, deep(f, 0.66)], [0.87, lt(f, 0.14)], [1, deep(f, 0.5)]]; }
};
const toneList = new Map(), tonesOf = f => { let v = toneList.get(f); if (!v) toneList.set(f, (v = TONES[kindOf(f)](f))); return v; };
function sample(list, p) { for (let i = 1; i < list.length; i++) if (p <= list[i][0]) return mix(list[i - 1][1], list[i][1], Math.round(((p - list[i - 1][0]) / (list[i][0] - list[i - 1][0])) * 16) / 16); return list[list.length - 1][1]; }
/* Two kinds of shading, made once per colour and light direction and then only scaled: a rounded form in the box from
   -1 to 1, and a round bar along x. `d` says how far the light comes from the bar's +y side. */
const forms = new Map(), bars = new Map();
function sheen(fill, a) {
  let i = Math.round((a / TAU) * 24) % 24; if (i < 0) i += 24; let set = forms.get(fill); if (!set) forms.set(fill, (set = [])); if (set[i]) return set[i];
  const x = Math.cos((i / 24) * TAU) * 0.6, y = Math.sin((i / 24) * TAU) * 0.6, g = X.createRadialGradient(x, y, 0, x, y, 1.78); for (const [p, c] of tonesOf(fill)) g.addColorStop(p, c); return (set[i] = g);
}
function barrel(fill, d) {
  const i = Math.round(d * 4) + 4; let set = bars.get(fill); if (!set) bars.set(fill, (set = [])); if (set[i]) return set[i];
  const D = ((i - 4) / 4) * 0.84, list = tonesOf(fill), g = X.createLinearGradient(0, -1, 0, 1);
  for (let n = 0; n <= 12; n++) { const u = n / 6 - 1, I = D * u + 0.62 * Math.sqrt(Math.max(0, 1 - u * u)); g.addColorStop(n / 12, sample(list, clamp(0.98 - I * 0.98, 0, 1))); }
  return (set[i] = g);
}

function pathPoly(p) { X.beginPath(); X.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) X.lineTo(p[i], p[i + 1]); X.closePath(); }
function pathBlob(p) {
  const n = p.length;
  X.beginPath(); X.moveTo((p[n - 2] + p[0]) / 2, (p[n - 1] + p[1]) / 2);
  for (let i = 0; i < n; i += 2) X.quadraticCurveTo(p[i], p[i + 1], (p[i] + p[(i + 2) % n]) / 2, (p[i + 1] + p[(i + 3) % n]) / 2);
  X.closePath();
}
function boxOf(p) { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (let i = 0; i < p.length; i += 2) { if (p[i] < a) a = p[i]; if (p[i] > c) c = p[i]; if (p[i + 1] < b) b = p[i + 1]; if (p[i + 1] > d) d = p[i + 1]; } return [a, b, c, d]; }
/* The line around a shape is a dark version of its own colour. */
function outline(fill) { X.lineWidth = OW * 2; X.strokeStyle = FLATART || typeof fill !== 'string' ? INK : mix(deep(fill, 0.34), INK, 0.6); X.stroke(); }
/* Fills the current path, shaded for the box around it. */
function paint(fill, q) {
  if (FLATART || typeof fill !== 'string') { X.fillStyle = fill; X.fill(); return; }
  const rx = Math.max(0.5, (q[2] - q[0]) / 2), ry = Math.max(0.5, (q[3] - q[1]) / 2), a = lampAngle(); X.save(); X.translate((q[0] + q[2]) / 2, (q[1] + q[3]) / 2);
  if (rx > ry * 3.2) { X.scale(rx, ry); X.fillStyle = barrel(fill, Math.sin(a)); } else if (ry > rx * 3.2) { X.rotate(Math.PI / 2); X.scale(ry, rx); X.fillStyle = barrel(fill, -Math.cos(a)); } else { X.scale(rx, ry); X.fillStyle = sheen(fill, a); }
  X.fill(); X.restore(); if (FINE && kindOf(fill) === 'm' && rx + ry > 5) bevel(q, Math.min(2.4, 0.9 + Math.min(rx, ry) * 0.16));
}
/* Metal has an edge: bright where it faces the light and dark where it turns away. */
function bevel(q, w) {
  const a = lampAngle(), cx = (q[0] + q[2]) / 2, cy = (q[1] + q[3]) / 2, r = Math.min(26, Math.hypot(q[2] - q[0], q[3] - q[1]) / 2), x = Math.cos(a) * r, y = Math.sin(a) * r, g = X.createLinearGradient(cx + x, cy + y, cx - x, cy - y);
  g.addColorStop(0, 'rgba(255,253,240,.92)'); g.addColorStop(0.42, 'rgba(255,240,205,.3)'); g.addColorStop(0.56, 'rgba(60,20,40,.1)'); g.addColorStop(1, 'rgba(40,10,40,.62)'); X.save(); X.clip(); X.lineWidth = w; X.strokeStyle = g; X.stroke(); X.restore();
}
function inked(fill, box) { outline(fill); if (box) paint(fill, box); else { X.fillStyle = fill; X.fill(); } }
const poly = (fill, ...p) => { pathPoly(p); outline(fill); paint(fill, boxOf(p)); };
const blob = (fill, ...p) => { pathBlob(p); outline(fill); paint(fill, boxOf(p)); };
const flat = (fill, ...p) => { pathPoly(p); X.fillStyle = fill; X.fill(); };
const soft = (fill, ...p) => { pathBlob(p); X.fillStyle = fill; X.fill(); };
/* A soft tone laid over what is already there. */
const wash = (fill, al, ...p) => { if (FLATART) return; const was = X.globalAlpha; X.globalAlpha = was * al; pathBlob(p); X.fillStyle = fill; X.fill(); X.globalAlpha = was; };
/* The airbrush: a soft spot that only lands on what has been drawn before. */
const brushes = new Map();
function airbrush(col) {
  let s = brushes.get(col); if (s) return s; if (brushes.size > 500) brushes.clear(); s = newCanvas(48, 48); const c = s.getContext('2d'), g = c.createRadialGradient(24, 24, 0, 24, 24, 24);
  for (const [p, a] of [[0, 1], [0.25, 0.86], [0.5, 0.5], [0.75, 0.16], [1, 0]]) g.addColorStop(p, rgba(col, a)); c.fillStyle = g; c.fillRect(0, 0, 48, 48); brushes.set(col, s); return s;
}
function tone(col, al, x, y, rx, ry = rx, rot = 0) {
  if (FLATART || al <= 0) return; X.save(); X.globalCompositeOperation = 'source-atop'; X.globalAlpha *= al; X.translate(x, y); if (rot) X.rotate(rot); X.scale(rx, ry); X.drawImage(airbrush(col), -1, -1, 2, 2); X.restore();
}
/* A soft glow around the current origin, painted before whatever stands in it. */
function haze(col, r, al) { if (FLATART) return; const was = X.globalAlpha; X.globalAlpha = was * al; X.drawImage(airbrush(col), -r, -r, r * 2, r * 2); X.globalAlpha = was; }
/* A raised patch such as a muscle: light on the side of the lamp, shade on the other. */
function bump(col, x, y, rx, ry, al = 1, rot = 0) {
  if (FLATART) return; const a = lampAngle(), c = Math.cos(a), s = Math.sin(a); tone(deep(col, 0.42), 0.62 * al, x - c * rx * 0.42, y - s * ry * 0.5, rx * 1.12, ry * 1.12, rot); tone(lt(col, 0.5), 0.72 * al, x + c * rx * 0.24, y + s * ry * 0.3, rx * 0.86, ry * 0.8, rot);
}
/* The shadow that a part in front throws on whatever is behind it. */
function shadeOn(pts, r, al = 0.5) {
  if (FLATART) return; const a = lampAngle(), x = -Math.cos(a) * 2.1, y = -Math.sin(a) * 2.1; X.save(); X.globalCompositeOperation = 'source-atop'; X.strokeStyle = '#1c0a30'; X.lineCap = X.lineJoin = 'round'; const was = X.globalAlpha;
  X.beginPath(); pts.forEach((p, i) => (i ? X.lineTo(p[0] + x, p[1] + y) : X.moveTo(p[0] + x, p[1] + y))); if (pts.length === 1) X.lineTo(pts[0][0] + x + 0.01, pts[0][1] + y);
  for (const [w, q] of [[3.4, 0.2], [1.9, 0.26], [0.7, 0.3]]) { X.globalAlpha = was * al * q * 2; X.lineWidth = (r + w) * 2; X.stroke(); } X.restore();
}
function line(col, w, ...p) {
  X.beginPath(); X.moveTo(p[0], p[1]);
  for (let i = 2; i < p.length; i += 2) X.lineTo(p[i], p[i + 1]);
  X.lineWidth = w; X.strokeStyle = col; if (FLATART || w < 1.5 || kindOf(col) !== 'm') { X.stroke(); return; }
  const a = lampAngle(); X.lineWidth = w + 1; X.strokeStyle = deep(col, 0.34); X.stroke(); X.lineWidth = w; X.strokeStyle = deep(col, 0.82); X.stroke(); X.save(); X.translate(Math.cos(a) * w * 0.2, Math.sin(a) * w * 0.2); X.lineWidth = w * 0.4; X.strokeStyle = lt(col, 0.6); X.stroke(); X.restore();
}
/* Light around a blade or a bolt: a few wide, faint strokes. */
function aura(col, w, al, ...p) { if (FLATART) return; const was = X.globalAlpha; X.beginPath(); X.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) X.lineTo(p[i], p[i + 1]); X.strokeStyle = col; for (const [q, k] of [[1.5, 0.18], [1.1, 0.24], [0.75, 0.32], [0.4, 0.5]]) { X.globalAlpha = was * al * k; X.lineWidth = w * q; X.stroke(); } X.globalAlpha = was; }
const crease = (col, al, w, ...p) => { if (FLATART) return; const was = X.globalAlpha; X.globalAlpha = was * al; X.beginPath(); X.moveTo(p[0], p[1]); if (p.length === 6) X.quadraticCurveTo(p[2], p[3], p[4], p[5]); else for (let i = 2; i < p.length; i += 2) X.lineTo(p[i], p[i + 1]); X.lineWidth = w; X.strokeStyle = col; X.stroke(); X.globalAlpha = was; };
function arcLine(col, w, x, y, r, a0, a1) { X.beginPath(); X.arc(x, y, r, a0, a1); X.lineWidth = w; X.strokeStyle = col; X.stroke(); }
const dot = (fill, x, y, r) => { X.beginPath(); X.arc(x, y, r, 0, TAU); X.fillStyle = fill; X.fill(); };
const ball = (fill, x, y, r) => { X.beginPath(); X.arc(x, y, r, 0, TAU); outline(fill); paint(fill, [x - r, y - r, x + r, y + r]); if (!FLATART && r > 1.4) { const a = lampAngle(); dot('rgba(255,255,255,.85)', x + Math.cos(a) * r * 0.46, y + Math.sin(a) * r * 0.46, r * 0.17); } };
/* A cut stone: dark rim, glowing far side, facets and one hard glint. */
const gem = (fill, x, y, r) => {
  X.beginPath(); X.arc(x, y, r * 1.16, 0, TAU); X.fillStyle = INK; X.fill(); dot(deep(fill, 0.62), x, y, r); if (FLATART) return; const a = lampAngle(), c = Math.cos(a), s = Math.sin(a);
  dot(fill, x - c * r * 0.14, y - s * r * 0.14, r * 0.78); dot(lt(fill, 0.5), x - c * r * 0.42, y - s * r * 0.42, r * 0.36); if (r > 2) { crease('#ffffff', 0.5, r * 0.12, x - r * 0.55, y - r * 0.1, x, y - r * 0.5, x + r * 0.55, y - r * 0.1, x, y + r * 0.62, x - r * 0.55, y - r * 0.1); } dot('#ffffff', x + c * r * 0.44, y + s * r * 0.44, r * 0.25);
};
function oval(fill, x, y, rx, ry, rot = 0, edge = true) { X.beginPath(); X.ellipse(x, y, rx, ry, rot, 0, TAU); if (edge) { outline(fill); paint(fill, [x - rx, y - ry, x + rx, y + ry]); } else { X.fillStyle = fill; X.fill(); } }
/* Mirrored drawing that keeps the light on its proper side. */
function flipX(fn) { X.save(); X.scale(-1, 1); const t = TURN; FLIP = -FLIP; TURN = -t; fn(); FLIP = -FLIP; TURN = t; X.restore(); }
function flipY(fn) { X.save(); X.scale(1, -1); const t = TURN; FLIP = -FLIP; TURN = Math.PI - t; fn(); FLIP = -FLIP; TURN = t; X.restore(); }
function frame(p, rot, fn) { X.save(); X.translate(p[0], p[1]); X.rotate(rot); TURN += rot; fn(); TURN -= rot; X.restore(); }
/* Runs fn with +x along the given pose angle, e.g. along a spear shaft. */
function along(p, deg, fn) { frame(p, (90 - deg) * D2R, fn); }
/* Hair, beards and manes: a lit mass combed into locks, with a band of shine. */
function hair(fill, ...p) {
  pathBlob(p); outline(fill); const q = boxOf(p), was = KIND.get(fill); if (!was || was === 'c') KIND.set(fill, 'h'); paint(fill, q); if (FLATART) return;
  const [a, b, c, d] = q, w = c - a, h = d - b, hi = lt(fill, 0.42), lo = deep(fill, 0.42), n = FINE ? 11 : 6; X.save(); pathBlob(p); X.clip(); const al = X.globalAlpha;
  for (let i = 1; i < n; i++) { const u = i / n, x = a + w * u, k = ((i * 7) % 5) / 5; X.globalAlpha = al * (0.34 + k * 0.3); X.beginPath(); X.moveTo(x + w * 0.17, b - 1); X.bezierCurveTo(x - w * 0.1, b + h * 0.3, x + (u - 0.4) * w * 0.12, b + h * 0.62, x + (u - 0.5) * w * 0.3 + k * 2, d + 1); X.lineWidth = i % 2 ? 0.7 + k * 0.8 : 0.5 + k * 0.7; X.strokeStyle = i % 2 ? lo : hi; X.stroke(); }
  X.globalAlpha = al; tone('#ffffff', 0.3, a + w * (FLIP > 0 ? 0.36 : 0.6), b + h * 0.24, w * 0.34, h * 0.16, -0.2); X.restore();
}

/* Single locks of hair or beard, each a tapered curl: [x, y, direction in degrees (90 = down, 180 = back), length, width, curl]. */
function tress(fill, ...list) {
  const edge = deep(fill, 0.3), hi = lt(fill, 0.5); if (!KIND.has(fill)) KIND.set(fill, 'h');
  for (const [x, y, deg, len, w, c = 0] of list) frame([x, y], deg * D2R, () => {
    X.beginPath(); X.moveTo(0, -w * 0.5); X.bezierCurveTo(len * 0.35, -w * 0.8 + c, len * 0.7, -w * 0.3 - c * 0.5, len, c * 0.3); X.bezierCurveTo(len * 0.66, w * 0.4 - c * 0.5, len * 0.32, w * 0.76 + c, 0, w * 0.5); X.closePath();
    if (FLATART) { X.fillStyle = fill; X.fill(); return; }
    X.lineWidth = OW * 1.5; X.strokeStyle = edge; X.stroke(); X.save(); X.scale(1, w * 0.74); X.fillStyle = barrel(fill, Math.sin(lampAngle())); X.fill(); X.restore(); if (!FINE) return;
    const was = X.globalAlpha; X.globalAlpha = was * 0.55; X.beginPath(); X.moveTo(len * 0.06, 0); X.bezierCurveTo(len * 0.36, c - w * 0.08, len * 0.68, -c * 0.5, len * 0.92, c * 0.26); X.lineWidth = Math.max(0.4, w * 0.1); X.strokeStyle = hi; X.stroke(); X.beginPath(); X.moveTo(len * 0.05, w * 0.24); X.bezierCurveTo(len * 0.36, c + w * 0.34, len * 0.66, w * 0.14 - c * 0.5, len * 0.88, c * 0.26); X.strokeStyle = edge; X.stroke(); X.globalAlpha = was;
  });
}
/* A fold in cloth: a shaded valley with a lit ridge beside it. */
function fold(fill, w, ...p) { crease(deep(fill, 0.52), 0.62, w, ...p); if (FINE) crease(lt(fill, 0.45), 0.6, w * 0.6, ...p.map((v, i) => (i % 2 ? v - w * 0.2 : v - w * 0.85 * FLIP))); }
/* Overlapping scales between two corners. */
function scales(fill, x0, y0, x1, y1, r) {
  if (FLATART) return; const lo = deep(fill, 0.42), hi = lt(fill, 0.42); let n = 0;
  for (let y = y0; y < y1; y += r * 1.15, n++) for (let x = x0 + (n % 2) * r; x < x1; x += r * 2) { X.beginPath(); X.arc(x, y, r, 0.05, Math.PI - 0.05); X.lineWidth = r * 0.34; X.strokeStyle = lo; X.stroke(); if (FINE) { X.beginPath(); X.arc(x, y - r * 0.24, r * 0.84, FLIP > 0 ? 1.7 : 0.3, FLIP > 0 ? 2.8 : 1.4); X.lineWidth = r * 0.2; X.strokeStyle = hi; X.stroke(); } }
}

function addCapsule(p, r1, q, r2) {
  const a = Math.atan2(q[1] - p[1], q[0] - p[0]);
  X.moveTo(p[0] + Math.cos(a + Math.PI / 2) * r1, p[1] + Math.sin(a + Math.PI / 2) * r1);
  X.arc(p[0], p[1], r1, a + Math.PI / 2, a - Math.PI / 2);
  X.arc(q[0], q[1], r2, a - Math.PI / 2, a + Math.PI / 2);
  X.closePath();
}
/* A muscle belly part-way along a bone. side pushes it to one side of the bone. */
function addSwell(p, q, t, r, side) {
  const dx = q[0] - p[0], dy = q[1] - p[1], n = Math.hypot(dx, dy) || 1, a = Math.atan2(dy, dx), x = p[0] + dx * t - (dy / n) * side, y = p[1] + dy * t + (dx / n) * side;
  X.moveTo(x + Math.cos(a) * n * 0.4, y + Math.sin(a) * n * 0.4); X.ellipse(x, y, n * 0.4, r, a, 0, TAU); X.closePath();
}
/* One bone of a limb, shaded across like the round form it is. */
function bone(fill, p, r1, q, r2, m, t) {
  const a = Math.atan2(q[1] - p[1], q[0] - p[0]); X.beginPath(); addCapsule(p, r1, q, r2); if (m) addSwell(p, q, t, m[0], m[1]);
  X.save(); X.translate(p[0], p[1]); X.rotate(a); X.scale(1, Math.max((r1 + r2) / 2, m ? m[0] : 0)); X.fillStyle = barrel(fill, Math.sin(lampAngle() - a)); X.fill(); X.restore();
}
/* Two bones drawn as one limb. m adds muscle: [upper, its side, lower, its side]. */
function limb(fill, p, r1, q, r2, s, r3, m) {
  X.beginPath(); addCapsule(p, r1, q, r2); if (s) addCapsule(q, r2, s, r3);
  if (m) { addSwell(p, q, 0.4, m[0], m[1]); if (s) addSwell(q, s, 0.3, m[2], m[3]); }
  outline(fill); if (FLATART) { X.fillStyle = fill; X.fill(); return; }
  if (s) bone(fill, q, r2, s, r3, m && [m[2], m[3]], 0.3); bone(fill, p, r1, q, r2, m && [m[0], m[1]], 0.4);
}
/* Fills the current path like a round bar of radius r along the frame's x axis. */
function tube(fill, r) { if (FLATART) { X.fillStyle = fill; X.fill(); return; } X.save(); X.scale(1, r); X.fillStyle = barrel(fill, Math.sin(lampAngle())); X.fill(); X.restore(); }
/* A cuff, greave or armlet: a sleeve that visibly wraps around the limb, with raised rims and engraving. */
function band(fill, p, q, t0, t1, r) {
  const a = mid(p, q, t0), b = mid(p, q, t1), m = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, e = Math.min(r * 0.36, 2.4);
  frame(a, Math.atan2(b[1] - a[1], b[0] - a[0]), () => {
    const ring = (x0, x1, k) => { X.beginPath(); X.moveTo(x0, -r * k); X.lineTo(x1, -r * k * 0.97); X.quadraticCurveTo(x1 + e * 2, 0, x1, r * k * 0.97); X.lineTo(x0, r * k); X.quadraticCurveTo(x0 + e * 2, 0, x0, -r * k); X.closePath(); };
    ring(0, m, 1.02); outline(fill); tube(fill, r); if (FLATART) return;
    const w = Math.min(1.8, m * 0.24), edge = deep(fill, 0.36); for (const x of [0, m - w]) { ring(x, x + w, 1.12); X.lineWidth = 0.7; X.strokeStyle = edge; X.stroke(); tube(lt(fill, 0.16), r * 1.12); }
    if (FINE && m > 5) { const x = m / 2, n = m > 11 ? 3 : 1; for (let k = 0; k < n; k++) { const u = n > 1 ? m * (0.27 + k * 0.23) : x; for (const y of [-0.62, 0, 0.62]) { const v = u + e * (1 - y * y); dot(edge, v, y * r, Math.min(1.05, m * 0.11)); dot(lt(fill, 0.62), v - 0.2, y * r - 0.24, Math.min(0.55, m * 0.06)); } if (k) { const v = u - m * 0.115; X.beginPath(); X.moveTo(v, -r * 0.96); X.quadraticCurveTo(v + e * 2, 0, v, r * 0.96); X.lineWidth = 0.5; X.strokeStyle = edge; X.stroke(); } } }
  });
}

/* ---- Shared body parts ---- */
/* A closed hand with +x along the forearm: four fingers and a thumb around whatever it holds. */
function fist(col, h, deg, k) {
  along(h, deg, () => {
    X.scale(k * 0.84, k * 0.84); blob(col, -4.4, -3.4, 0, -4.8, 4.2, -4.6, 5.6, -0.4, 4.6, 4.2, 0.6, 4.8, -4, 3.4); if (FLATART) return;
    const d = deep(col, 0.38), up = Math.sin(lampAngle()) < 0; for (let i = 0; i < 4; i++) { const y = -3.5 + i * 2.3, x = 5.9 - Math.abs(i - 1.2) * 0.5; X.beginPath(); addCapsule([1.8, y], 1.34, [x, y * 0.94], 1.26); X.lineWidth = 0.9; X.strokeStyle = d; X.stroke(); X.save(); X.translate(0, y); X.scale(1, 1.36); X.fillStyle = barrel(col, up ? -0.75 : 0.75); X.fill(); X.restore(); if (FINE) dot(lt(col, 0.45), x - 0.4, y * 0.94 - (up ? 0.45 : -0.45), 0.5); }
    X.beginPath(); addCapsule([-2, -2.6], 1.7, [3.4, -1.4], 1.25); X.lineWidth = 0.9; X.strokeStyle = d; X.stroke(); X.save(); X.translate(0, -2); X.scale(1, 1.7); X.fillStyle = barrel(col, up ? -0.75 : 0.75); X.fill(); X.restore(); if (FINE) { crease(d, 0.5, 0.5, 1, -3, 1.3, -1.2); soft(lt(col, 0.5), 2.6, -2.1, 4, -1.9, 4, -1, 2.8, -1); }
  });
}
function arm(J, B, side, skin, o = {}) {
  const s = J['s' + side], e = J['e' + side], h = J['h' + side], k = B.bulk * 0.87, far = side === 'B', shade = c => (far ? deep(c, 0.8) : c), col = shade(skin);
  if (!far) shadeOn([s, e, h], 4.2 * k, 0.55);
  limb(col, s, 5.7 * k, e, 3.8 * k, h, 2.6 * k, [5.4 * k, 0.5, 4.5 * k, 0.5]);
  if (!FLATART && FINE) {
    const d = deep(col, 0.4), part = (p, q, fn) => { const L = Math.hypot(q[0] - p[0], q[1] - p[1]); frame(p, Math.atan2(q[1] - p[1], q[0] - p[0]), () => fn(L)); };
    part(s, e, L => { bump(col, L * 0.12, -0.6 * k, L * 0.32, 4.4 * k, 0.75); bump(col, L * 0.66, -1.7 * k, L * 0.27, 2.5 * k, 0.8); crease(d, 0.42, 0.6, L * 0.38, -3.6 * k, L * 0.47, -1.8 * k, L * 0.42, 0.2 * k); crease(d, 0.3, 0.6, L * 0.56, 2.4 * k, L * 0.75, 2.5 * k, L * 0.92, 1.6 * k); });
    part(e, h, L => { bump(col, L * 0.27, -1.1 * k, L * 0.3, 2.6 * k, 0.75); crease(d, 0.3, 0.6, L * 0.14, 1.4 * k, L * 0.4, 1.7 * k, L * 0.7, 0.6 * k); });
  }
  if (o.band) band(shade(o.band), s, e, 0.42, 0.64, 5.7 * k);
  if (o.cuff) band(shade(o.cuff), e, h, o.cuff0 || 0.3, 0.88, 4.5 * k);
  fist(shade(o.glove || skin), h, J.P ? (far ? J.P.b1 + J.P.b2 : J.P.a1 + J.P.a2) : 90, k * 1.02);
}
function leg(J, B, side, skin, o = {}) {
  const h = J['h' + side], n = J['n' + side], f = J['f' + side], k = B.bulk * 0.88, far = side === 'K', shade = c => (far ? deep(c, 0.78) : c), col = shade(skin);
  const P = J.P, shin = side === 'L' ? P.l1 - P.l2 : P.k1 - P.k2, rot = J.grounded && f[1] > -7 ? 0 : clamp(-shin * 0.75 + 12, -30, 80) * D2R, shoe = o.shoe ? shade(o.shoe) : col, d = deep(shoe, 0.36);
  if (!far) shadeOn([h, n, f], 4.6 * k, 0.45);
  limb(col, h, 6.9 * k, n, 4.5 * k, f, 2.8 * k, [7.1 * k, 0.2, 5 * k, 1.2]);
  if (!FLATART && FINE) {
    const q = deep(col, 0.4), part = (a, b, fn) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]); frame(a, Math.atan2(b[1] - a[1], b[0] - a[0]), () => fn(L)); };
    part(h, n, L => { bump(col, L * 0.52, -2.2 * k, L * 0.36, 3.4 * k, 0.7); bump(col, L * 0.78, -0.8 * k, L * 0.15, 2.2 * k, 0.7); crease(q, 0.3, 0.7, L * 0.3, 2 * k, L * 0.6, 2.6 * k, L * 0.86, 1.4 * k); });
    if (!o.greave) part(n, f, L => { bump(col, L * 0.02, -1.6 * k, 3 * k, 2.6 * k, 0.8); bump(col, L * 0.32, 1.9 * k, L * 0.26, 2.7 * k, 0.75); crease(lt(col, 0.5), 0.5, 0.9, L * 0.16, -2.9 * k, L * 0.5, -2.6 * k, L * 0.9, -1.4 * k); });
  }
  frame(f, rot, () => {
    X.scale(0.84, 0.84);
    if (o.hoof) { poly(shoe, -4.6, -5.4, 3.4, -5.4, 8.6, 3.9, -6, 3.9); crease(d, 0.9, 1, 1, -3.6, 2.8, 3.6); crease(lt(shoe, 0.5), 0.6, 0.9, -3.6, -4, 2.4, -4); return; }
    const bare = c => { blob(c, -5, -4, -6, 2.6, -2, 4.2, 5, 3.4, 11.4, 4.2, 12.6, 2, 8.4, -1, 3.6, -4.8, -1.4, -5.6); if (FLATART) return; bump(c, -0.6, -2.4, 2.2, 1.9, 0.7); crease(deep(c, 0.4), 0.4, 0.6, 2, -2.6, 6, -0.6, 9.4, 0.6); if (FINE) for (let i = 0; i < 4; i++) { const x = 12.2 - i * 1.5; oval(c, x, 2.4 + i * 0.18, 1.15 - i * 0.12, 1.4, 0.2); soft(lt(c, 0.5), x + 0.1, 1.4, x + 0.9, 1.6, x + 0.8, 2.3, x, 2.2); } };
    if (!o.shoe) return bare(shoe);
    if (o.straps) { bare(col); const c = shade(o.straps); blob(shoe, -6.8, 2.9, -6.4, 5, 3, 5, 13.4, 5, 13.8, 3.2, 4, 3.8); if (!FLATART) for (const [a, b, u, v] of [[0.2, -5, 4.4, 3.8], [4.4, -3, 6.8, 3.6], [8.2, -0.8, 8.6, 3.8], [-3.4, -4.4, -5.8, 3]]) { line(deep(c, 0.34), 2.7, a, b, u, v); line(c, 1.7, a, b, u, v); crease(lt(c, 0.5), 0.7, 0.5, a - 0.4, b, u - 0.4, v); } return; }
    const steel = o.greave && kindOf(o.greave) === 'm'; KIND.has(shoe) || KIND.set(shoe, 'c');
    if (steel) { const g = shade(o.greave); poly(g, -5.4, -6, 3.4, -6, 6, -3.2, 10, -1, 14.4, 3.6, -6, 3.6, -6.6, -1); if (FLATART) return; const q = deep(g, 0.34); for (const [x, y] of [[2.6, -5.2], [5.6, -3], [8.8, -1.2]]) { crease(q, 0.95, 0.9, x, y, x - 3, 0, x - 2, 3.4); crease(lt(g, 0.6), 0.8, 0.6, x + 0.9, y + 0.5, x - 2, 0.4, x - 1, 3.4); } poly(deep(o.shoe, 0.5), -6.4, 3, 14.6, 3, 13.8, 4.8, -6.2, 4.8); return; }
    blob(shoe, -5, -7, -6.4, 0, -5.8, 3.4, 3, 3.8, 12.4, 3.8, 13, 1.4, 9, -1.4, 4.6, -5, 3.4, -8); if (FLATART) return;
    poly(deep(o.shoe, 0.42), -6.2, 2.9, 13, 2.9, 12.5, 4.7, -6, 4.7); tone('#ffffff', 0.4, 9, 0.4, 2.8, 1.5, 0.3); crease(d, 0.7, 0.7, 4, -4.6, 5.4, -1.4, 4.6, 2.8); crease(d, 0.6, 0.7, -5.4, -2, -2.6, 0.2, -3, 2.8); crease(lt(shoe, 0.5), 0.6, 0.6, -5, 1.9, 4, 2.4, 12, 1.9); crease(d, 0.6, 0.8, -5, -4.6, -0.6, -3.4, 3.8, -5);
  });
  if (o.greave) { band(shade(o.greave), n, f, 0.1, 0.86, 5 * k); if (FINE && !FLATART) { const a = mid(n, f, 0.2), b = mid(n, f, 0.74); crease(lt(shade(o.greave), 0.6), 0.8, 1.1, a[0] + 2.6 * k, a[1], b[0] + 2 * k, b[1]); } ball(shade(o.greave), n[0] + 1.2, n[1], 4.1 * k); if (FINE) arcLine(deep(o.greave, 0.4), 0.7, n[0] + 1.2, n[1], 2.5 * k, 0, TAU); }
  if (o.anklet) band(shade(o.anklet), n, f, 0.72, 0.92, 3.9 * k);
  if (o.straps) for (let i = 0; i < 4; i++) { const t0 = 0.2 + i * 0.17, a = mid(n, f, t0), b = mid(n, f, t0 + 0.14), r = lerp(5, 3, t0) * k, s = i % 2 ? 1 : -1, c = shade(o.straps); line(deep(c, 0.34), 2.5, a[0] - r * s, a[1], b[0] + r * s, b[1]); line(c, 1.5, a[0] - r * s, a[1], b[0] + r * s, b[1]); }
}
/* Torso in its own frame: hip at the origin, neck at (0, -T). */
function chest(fill, T, sh, wa) {
  const p = [-wa + 0.4, 3, -wa - 0.2, -T * 0.16, -wa - 1, -T * 0.36, -sh - 1.4, -T * 0.62, -sh - 2.8, -T * 0.82, -sh + 1.2, -T * 1.01, -2, -T * 1.07, 3, -T * 1.06, sh - 1.2, -T, sh + 2.6, -T * 0.82, sh + 1.4, -T * 0.62, wa + 1.2, -T * 0.36, wa + 0.4, -T * 0.16, wa, 3];
  pathBlob(p); outline(fill); paint(fill, boxOf(p)); if (FLATART) return; const f = FLIP * Math.cos(TURN) > 0 ? 1 : -1; tone(deep(fill, 0.4), 0.55, f * (sh * 0.95), -T * 0.42, sh * 0.62, T * 0.62); tone(deep(fill, 0.36), 0.5, 0, 1, wa + 3, T * 0.2);
}
/* Collar bones, chest, ribs and stomach, modelled with the airbrush. The body is turned three quarters, so its middle line sits at x = 1.6. */
function muscles(col, T, sh) {
  if (FLATART) return; const y = q => -T * q, skin = lt(col, 0.3);
  const up = (x, q, rx, ry, al, r = 0) => { const a = lampAngle(); tone(col, 0.55 * al, x - Math.cos(a) * rx * 0.4, y(q) - Math.sin(a) * ry * 0.55, rx * 1.1, ry * 1.1, r); tone('#fff0d4', 0.42 * al, x + Math.cos(a) * rx * 0.22, y(q) + Math.sin(a) * ry * 0.32, rx * 0.84, ry * 0.76, r); };
  up(-sh * 0.48, 0.77, sh * 0.6, T * 0.155, 1, 0.12); up(sh * 0.56, 0.775, sh * 0.48, T * 0.15, 1, -0.12);
  crease(col, 0.62, 1.1, -sh * 0.98, y(0.68), -sh * 0.4, y(0.555), 1.4, y(0.655)); crease(col, 0.62, 1.1, 2, y(0.655), sh * 0.62, y(0.56), sh * 1.02, y(0.69)); crease(col, 0.55, 0.9, 1.6, y(0.9), 1.9, y(0.78), 1.7, y(0.64));
  for (let r = 0; r < 3; r++) { const q = 0.5 - r * 0.142; up(-2.2, q, 3.3, T * 0.066, 0.86); up(5, q, 2.7, T * 0.064, 0.8); if (FINE) crease(col, 0.42, 0.7, -5.4, y(q - 0.07), 1.6, y(q - 0.088), 7, y(q - 0.07)); }
  crease(col, 0.5, 0.9, 1.7, y(0.57), 1.5, y(0.3), 1.4, y(0.05)); dot(col, 1.5, y(0.15), 0.6);
  if (FINE) { for (const q of [0.53, 0.45, 0.37]) { crease(col, 0.42, 0.8, -sh * 0.92, y(q), -sh * 0.76, y(q - 0.045), -sh * 0.56, y(q - 0.03)); crease(col, 0.36, 0.8, sh * 0.94, y(q), sh * 0.8, y(q - 0.045), sh * 0.68, y(q - 0.03)); } crease(col, 0.4, 0.9, -sh * 0.62, y(0.25), -sh * 0.45, y(0.1), -2.2, y(0)); crease(col, 0.36, 0.9, sh * 0.66, y(0.25), sh * 0.5, y(0.1), 5, y(0)); }
  crease(col, 0.5, 0.9, -sh * 0.78, y(0.985), -sh * 0.3, y(0.9), 0.8, y(0.925)); crease(col, 0.5, 0.9, 2.6, y(0.925), sh * 0.36, y(0.9), sh * 0.8, y(0.985)); crease(skin, 0.5, 0.7, -sh * 0.7, y(1.0), -sh * 0.3, y(0.925), 0.4, y(0.945));
}
/* Three-quarter face looking forward, modelled in planes: brow, socket, cheekbone, nose, lips and jaw.
   o: brow, calm, chin, iris, glow (burning eyes), lips, mouth, lash, stubble */
let MOOD = '';
function face(skin, eye, o = {}) {
  const d = deep(skin, 0.36), m = deep(skin, 0.6), hi = lt(skin, 0.5), ch = o.chin || 13.2;
  blob(skin, -9.4, -7, -4.6, -12.6, 3, -14, 9.8, -11.4, 12.3, -5.4, 11.7, -1.4, 12.4, 2.4, 11, 7, 8.8, ch - 0.7, 5.2, ch + 0.4, 1, ch - 1.4, -4, ch - 4.6, -8, 5.6, -9.9, 0);
  tone(m, 0.75, -6.4, 3, 5.4, 9); tone(d, 0.6, 1, ch, 8.4, 3.2); tone(m, 0.75, -1.6, 7.6, 4.6, 4.4, 0.5); tone(hi, 0.6, 3.6, -9.2, 7, 3.4); tone(hi, 0.7, 1.6, 3.4, 3.8, 1.9, 0.2); tone(hi, 0.5, 6.6, ch - 2, 2.4, 1.5); tone(mix(skin, '#e0503c', 0.5), 0.3, 1.4, 5, 4, 2.4);
  tone(d, 0.62, 3, -1.4, 4.4, 2.7); tone(d, 0.62, 9.8, -1.5, 2.9, 2.6); if (o.stubble) tone(o.stubble, 0.5, 4, 9, 9, 5);
  oval(skin, -7.4, 1, 2.3, 3.6, 0.12); crease(d, 0.9, 0.8, -7.9, -1.2, -5.8, 0.2, -7.4, 3); tone(d, 0.7, -7, 1.2, 1, 1.6);
  /* nose: lit bridge, shaded side, wing and nostril */
  flat(hi, 7.1, -2.4, 7.9, -2.2, 9.9, 3.5, 8.2, 3.9); tone(m, 0.85, 10.2, 2.6, 1.5, 3.4, -0.3); crease(d, 0.95, 0.9, 8.6, -1.4, 10.8, 3.7, 8.2, 4.9); crease(d, 0.85, 0.7, 7.1, 3.3, 6.1, 4.5, 7.4, 4.9); oval(d, 8.4, 4.7, 0.8, 0.42, 0.2, false); dot('#ffffff', 9.4, 3, 0.4);
  if (o.mouth !== false) {
    const lip = o.lips || deep(mix(skin, '#c0504a', 0.42), 0.86); soft(deep(lip, 0.82), 3.6, 8.1, 5.4, 7, 6.5, 7.4, 7.6, 6.9, 9.4, 7.9, 6.6, 8.5); soft(lip, 4, 8.2, 6.6, 8.5, 9, 8, 7.8, 10, 5.4, 10); crease(deep(lip, 0.3), 1, 0.8, 3.6, 8, 6.5, 8.7, 9.4, 7.8); tone('#ffffff', o.lips ? 0.7 : 0.35, 6.4, 9.2, 1.5, 0.6);
    crease(d, 0.5, 0.7, 2.2, 5.6, 3, 7, 2.8, 8.4);
  }
  eyes(eye, o.brow || INK, o.calm, o);
}
/* An open mouth for a battle cry, clenched teeth for a blow. */
function maw(x, y, k) {
  frame([x, y], 0, () => { X.scale(k, k); if (MOOD === 'cry') { blob('#3a0a18', -2.9, -1.6, 0, -2.4, 2.9, -1.8, 2.6, 1.6, 0.6, 3.2, -2, 2.2); flat('#fbf6ea', -2.2, -1.5, 2.3, -1.7, 1.9, -0.5, -1.8, -0.4); soft('#d8505a', -1.4, 1.4, 0.4, 0.7, 1.9, 1.3, 0.6, 2.5); } else { blob('#2c0a18', -2.8, -1.3, 0, -1.6, 2.8, -1.5, 2.7, 1.2, 0, 1.6, -2.6, 1.3); flat('#fbf6ea', -2.2, -0.9, 2.3, -1.1, 2.2, 0.8, -2, 0.9); for (const q of [-1.1, 0, 1.1]) line('#8a7a7a', 0.35, q, -1, q, 0.85); } });
}
function eyes(eye, brow, calm, o = {}) {
  if (WRATH) { eye = WRATH; calm = false; if (!o.glow) o = Object.assign({}, o, { glow: true }); }
  const k = calm ? 0 : 1, shut = MOOD === 'blink' || MOOD === 'pain', PAIR = [[3.2, -0.3, 3, 1.55], [9.8, -0.4, 2.05, 1.45]];
  for (const [x, y, w, h] of PAIR) {
    const almond = () => { X.beginPath(); X.moveTo(x - w, y + 0.5); X.quadraticCurveTo(x - w * 0.3, y - h * 1.5 + k * 0.5, x + w, y - 0.3 + k * 0.5); X.quadraticCurveTo(x + w * 0.2, y + h * 1.45, x - w, y + 0.5); X.closePath(); };
    if (shut) { crease(INK, 0.95, 1.05, x - w, y - (MOOD === 'pain' ? 0.6 : -0.2), x, y + 1.7, x + w, y - (MOOD === 'pain' ? 0.6 : -0.1)); continue; }
    if (o.glow) {
      if (!FLATART) { X.save(); X.globalCompositeOperation = 'lighter'; X.globalAlpha *= 0.55; X.drawImage(airbrush(eye), x - w * 1.9, y - w * 1.6, w * 3.8, w * 3.2); X.restore(); }
      almond(); X.lineWidth = 1.5; X.strokeStyle = INK; X.stroke(); X.fillStyle = eye; X.fill(); soft('#fffce6', x - w * 0.5, y, x, y - h * 0.5, x + w * 0.55, y, x, y + h * 0.5); continue;
    }
    const iris = o.iris || '#5a3420', r = Math.min(1.5, w * 0.56); almond(); X.fillStyle = '#f8f4ee'; X.fill(); if (FLATART) continue; X.save(); X.clip(); dot(deep(iris, 0.5), x + 0.5, y + 0.05, r); dot(iris, x + 0.5, y + 0.25, r * 0.8); dot(lt(iris, 0.45), x + 0.6, y + 0.8, r * 0.42); dot('#120812', x + 0.5, y + 0.1, r * 0.46); crease('#2a1430', 0.5, 1, x - w, y - h * 0.8, x, y - h * 1.2, x + w, y - h * 0.6); X.restore(); dot('#ffffff', x + 0.05, y - 0.45, 0.42);
    X.beginPath(); X.moveTo(x - w - 0.2, y + 0.6); X.quadraticCurveTo(x - w * 0.3, y - h * 1.55 + k * 0.5, x + w + 0.2, y - 0.4 + k * 0.5); X.lineWidth = 0.95; X.strokeStyle = INK; X.stroke(); crease(INK, 0.4, 0.5, x - w * 0.7, y + 1.3, x + w * 0.1, y + h * 1.2, x + w * 0.9, y + 0.5);
    if (o.lash) { line(INK, 0.8, x - w, y + 0.4, x - w - 1.6, y - 0.8); line(INK, 0.7, x - w * 0.6, y - h * 0.5, x - w * 1.2, y - h * 1.3); }
  }
  /* brows are drawn as hair, thick near the nose; anger pulls them down */
  const b = calm ? [-1.4, -4, 2, -5.7, 6.4, -4.4, 6.2, -3.4, 2.2, -4.5] : [-1.8, -5.6, 2.2, -5.5, 6.7, -2.9, 6.3, -1.5, 2, -3.9, -1.2, -4.3], c = calm ? [7.8, -4.4, 10.2, -5.5, 12.4, -4.2, 12.1, -3.5, 10.2, -4.4, 8, -3.4] : [7.7, -2.9, 10.3, -5, 12.8, -5.4, 12.6, -4.2, 10.4, -3.5, 8, -1.5];
  flat(brow, ...b); flat(brow, ...c); if (FINE && !FLATART) { const q = lt(brow, 0.35); crease(q, 0.6, 0.45, b[0] + 1, b[1] + 0.6, 2.2, b[3] + 0.8, b[4] - 1, b[5] + 0.4); }
}
/* A path through points whose stretch from a to b (the hem) is drawn in soft waves. */
function drape(p, a, b) { X.beginPath(); X.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) { if (i >= a && i < b) X.quadraticCurveTo(p[i], p[i + 1], (p[i] + p[i + 2]) / 2, (p[i + 1] + p[i + 3]) / 2); else X.lineTo(p[i], p[i + 1]); } X.closePath(); }
/* Cloth that hangs from (x, y) in folds. sway > 0 trails backwards, lift > 0 floats upwards. */
function cape(J, fill, x, y, w0, w1, len, o = {}) {
  const n = 7, Lp = [], Rp = [], sw = J.sway, up = J.lift; len *= 1.12;
  for (let i = 0; i <= n; i++) {
    const s = i / n, wv = Math.sin(J.t * 0.09 - s * 4.2 + (o.ph || 0)) * 3.6 * s * (o.wv || 1);
    const cx = x - (sw * 0.92 + 0.1) * len * Math.pow(s, 1.25) + wv, cy = y + len * s * (1 - Math.min(0.75, Math.abs(sw) * 0.42)) - up * len * 0.85 * s * s;
    const w = lerp(w0, w1, Math.pow(s, 0.8)) / 2, tilt = sw * 0.55 * s;
    Lp.push(cx - w, cy + w * tilt * 0.9); Rp.push(cx + w * (1 - Math.min(0.5, Math.abs(sw) * 0.4)), cy - w * tilt * 0.5);
  }
  const pts = Lp.slice(), bl = [Lp[2 * n], Lp[2 * n + 1]], br = [Rp[2 * n], Rp[2 * n + 1]], teeth = o.ragged || 0, F = 6, wob = f => Math.sin(J.t * 0.05 + f * 1.9) * 0.02;
  if (teeth) for (let i = 1; i < teeth * 2; i++) { const p = mid(bl, br, i / (teeth * 2)); pts.push(p[0], p[1] + (i % 2 ? -5.5 : 3.5)); } else for (let i = 1; i < F * 2; i++) { const p = mid(bl, br, i / (F * 2) + wob(i >> 1)); pts.push(p[0], p[1] + (i % 2 ? 1.9 : -1.2)); }
  for (let i = n; i >= 0; i--) pts.push(Rp[2 * i], Rp[2 * i + 1]);
  const shape = () => (teeth ? pathPoly(pts) : drape(pts, 2 * n + 2, 2 * n + 2 + (F * 2 - 1) * 2)); shape(); outline(fill); if (FLATART) { X.fillStyle = fill; X.fill(); return; }
  const e = mid(bl, br), g = X.createLinearGradient(x, y, e[0], e[1]); g.addColorStop(0, deep(fill, 0.5)); g.addColorStop(0.35, deep(fill, 0.86)); g.addColorStop(0.75, fill); g.addColorStop(1, deep(fill, 0.8)); X.fillStyle = g; X.fill();
  X.save(); shape(); X.clip(); const was = X.globalAlpha, at = (i, q) => [lerp(Lp[2 * i], Rp[2 * i], q), lerp(Lp[2 * i + 1], Rp[2 * i + 1], q)];
  const strip = (q0, q1, col, al, top = 0.35) => { X.beginPath(); for (let i = 0; i <= n; i++) { const p = at(i, lerp(lerp(q0, q1, 0.5), q0, top + ((1 - top) * i) / n)); X.lineTo(p[0], p[1] + (i === n ? 6 : 0)); } for (let i = n; i >= 0; i--) { const p = at(i, lerp(lerp(q0, q1, 0.5), q1, top + ((1 - top) * i) / n)); X.lineTo(p[0], p[1] + (i === n ? 6 : 0)); } X.closePath(); X.globalAlpha = was * al; X.fillStyle = col; X.fill(); };
  if (o.bands) o.bands.forEach((c, i, l) => strip(i / l.length - 0.004, (i + 1) / l.length + 0.004, c, 1, 1));
  const lo = deep(fill, 0.44), md = deep(fill, 0.64), hi = lt(fill, 0.34), s = FLIP > 0 ? 1 : -1; for (let f = 0; f < F; f++) { const q = (f + 0.5) / F + wob(f); strip(q - 0.03, q + 0.075, md, 0.55); strip(q - 0.008, q + 0.045, lo, 0.72); strip(q - 0.03 - 0.07 * s - 0.018, q - 0.03 - 0.07 * s + 0.03, hi, 0.44); } strip(0.93, 1.02, deep(fill, 0.34), 0.8);
  X.globalAlpha = was;
  if (o.hem) { const row = (d, q) => { const p = at(n, q), r = at(n - 1, q), m = Math.hypot(r[0] - p[0], r[1] - p[1]) || 1; return [p[0] + ((r[0] - p[0]) / m) * d, p[1] + ((r[1] - p[1]) / m) * d]; }, run = (d, w, col) => { X.beginPath(); for (let i = 0; i <= 8; i++) { const p = row(d, i / 8); X.lineTo(p[0], p[1]); } X.lineWidth = w; X.strokeStyle = col; X.stroke(); };
    run(1.4, 5.4, o.hem); run(4.4, 0.7, deep(o.hem, 0.5)); run(3.5, 0.6, lt(o.hem, 0.6)); if (FINE) for (let i = 0; i < 13; i++) { const p = row(1.9, (i + 0.5) / 13); dot(deep(o.hem, 0.44), p[0], p[1], 0.8); } for (let f = 0; f < F; f++) strip((f + 0.5) / F - 0.008 + wob(f), (f + 0.5) / F + 0.05 + wob(f), '#2a1030', 0.34); X.globalAlpha = was; }
  X.restore();
}
/* Pleated skirt or robe that follows both legs. k is how far down the leg it reaches (1 = knee, 2 = ankle). */
function skirt(J, B, fill, k, o = {}) {
  const w = (o.w || 8) * (B.bulk * 0.35 + 0.65), h = J.hip, pt = (hp, kn, ft) => (k <= 1 ? mid(hp, kn, k) : mid(kn, ft, k - 1));
  const a = pt(J.hL, J.nL, J.fL), b = pt(J.hK, J.nK, J.fK);
  const fr = a[0] > b[0] ? a : b, bk = a[0] > b[0] ? b : a, fl = (o.flare || 6) + Math.abs(J.sway) * 2;
  const wv = Math.sin(J.t * 0.1) * 1.2, top = h[1] - 4;
  const f0 = [fr[0] + fl, fr[1] + 1], b0 = [bk[0] - fl - J.sway * 9 * k + wv, bk[1] + 1 - J.lift * 6];
  const nf = mid(J.hK, J.nL[0] > J.nK[0] ? J.nL : J.nK, 0.7), nb = mid(J.hL, J.nL[0] > J.nK[0] ? J.nK : J.nL, 0.7);
  const m1 = mid(f0, b0, 0.33), m2 = mid(f0, b0, 0.67), PL = 7, sag = q => 3.6 * Math.sin(q * Math.PI), low = q => [lerp(b0[0], f0[0], q), lerp(b0[1], f0[1], q) + sag(q)], high = q => [h[0] - w + 2 * w * q, top];
  const pts = [h[0] - w, top, h[0] + w, top]; if (k > 1) pts.push(nf[0] + fl * 0.75, nf[1]); const h0 = pts.length + 2, shape = () => drape(pts, h0, h0 + (PL * 2 - 1) * 2); for (let i = PL * 2; i >= 0; i--) { const p = low(i / (PL * 2)); pts.push(p[0], p[1] + (i % 2 ? 1.1 : -0.8)); } if (k > 1) pts.push(nb[0] - fl * 0.75, nb[1]);
  const hem = []; for (let i = 0; i <= 8; i++) hem.push(low(i / 8)); shadeOn(hem, 2.4, 0.7);
  shape(); outline(fill); if (FLATART) { X.fillStyle = fill; X.fill(); } else { const L = FLIP > 0, g = X.createLinearGradient(L ? b0[0] : f0[0], top, L ? f0[0] : b0[0], f0[1]); g.addColorStop(0, lt(fill, 0.2)); g.addColorStop(0.4, fill); g.addColorStop(1, deep(fill, 0.6)); X.fillStyle = g; X.fill(); }
  X.save(); shape(); X.clip();
  if (o.deco) o.deco({ f0, b0, top, h, w, m1, m2 });
  if (!FLATART) {
    const was = X.globalAlpha, strip = (q0, q1, col, al) => { const t0 = high(q0), t1 = high(q1), l0 = low(q0), l1 = low(q1); X.beginPath(); X.moveTo(lerp(t0[0], t1[0], 0.4), top); X.lineTo(lerp(t0[0], t1[0], 0.6), top); X.lineTo(l1[0], l1[1] + 3); X.lineTo(l0[0], l0[1] + 3); X.closePath(); X.globalAlpha = was * al; X.fillStyle = col; X.fill(); }, dim = o.deco ? 0.62 : 1, s = FLIP > 0 ? 1 : -1;
    for (let i = 0; i < PL; i++) { const q = (i + 0.55) / PL; strip(q - 0.03, q + 0.075, deep(fill, 0.62), 0.55 * dim); strip(q - 0.004, q + 0.04, deep(fill, 0.42), 0.66 * dim); strip(q - 0.03 - 0.05 * s, q - 0.03 - 0.05 * s + 0.045, lt(fill, 0.42), 0.5 * dim); }
    X.globalAlpha = was; tone(deep(fill, 0.34), 0.7, h[0], top + 4, w + 5, 7);
  }
  if (o.hem) {
    const W = (o.hemW || 3.6) + 0.6, run = (d, lw, col) => { X.beginPath(); for (let i = 0; i <= 8; i++) { const p = low(i / 8); X.lineTo(p[0], p[1] - d); } X.lineWidth = lw; X.strokeStyle = col; X.stroke(); };
    run(1.2, W + 1.4, o.hem); if (!FLATART) { run(W * 0.5 + 1.9, 0.8, deep(o.hem, 0.45)); run(W * 0.5 + 1, 0.6, lt(o.hem, 0.6)); if (FINE) for (let i = 0; i < 13; i++) { const p = low((i + 0.5) / 13); dot(deep(o.hem, 0.44), p[0], p[1] - 1.5, 0.7); } for (let i = 0; i < PL; i++) { const p = low((i + 0.57) / PL); crease('#2a1030', 0.34, 1.5, p[0], p[1] + 2, p[0] - 0.4, p[1] - W); } }
  }
  X.restore();
}
/* Wide belt with a raised border, studs and a medallion. */
const belt = (J, B, fill, w = 8, stone) => frame(J.hip, J.lean, () => {
  const k = w * (B.bulk * 0.35 + 0.65) + 1, ring = (y0, y1, g) => { X.beginPath(); X.moveTo(-k - g, y0); X.quadraticCurveTo(0, y0 + 2.6, k + g, y0); X.lineTo(k + g + 0.4, y1); X.quadraticCurveTo(0, y1 + 2.8, -k - g - 0.4, y1); X.closePath(); };
  ring(-7.4, -0.8, 1); outline(fill); paint(fill, [-k - 1, -7.4, k + 1, 1.6]); if (FLATART) return; const d = deep(fill, 0.4);
  for (const y of [-7.4, -1.9]) { ring(y, y + 1.3, 1.5); X.lineWidth = 0.6; X.strokeStyle = d; X.stroke(); paint(lt(fill, 0.14), [-k - 1, y, k + 1, y + 3]); } if (FINE) for (let i = -4; i <= 4; i++) { const u = i / 4.6, x = u * k, y = -3.9 + 1.4 * (1 - u * u); dot(d, x, y, 1.05); dot(lt(fill, 0.55), x - 0.2, y - 0.25, 0.6); }
  if (stone) { X.beginPath(); X.arc(3.4, -2.8, 4.7, 0, TAU); outline(fill); paint(fill, [-1.3, -7.5, 8.1, 1.9]); for (let i = 0; i < 8; i++) dot(d, 3.4 + Math.cos(i * TAU / 8) * 3.8, -2.8 + Math.sin(i * TAU / 8) * 3.8, 0.42); gem(stone, 3.4, -2.8, 2.6); }
});
/* A pointed leaf or petal with a rib and a lit half. */
const leaf = (fill, x, y, deg, len, w) => frame([x, y], deg * D2R, () => {
  X.beginPath(); X.moveTo(0, 0); X.quadraticCurveTo(len * 0.5, -w, len, 0); X.quadraticCurveTo(len * 0.5, w, 0, 0); outline(fill); X.fillStyle = FLATART ? fill : deep(fill, 0.84); X.fill(); if (FLATART) return; const u = Math.sin(lampAngle()) < 0 ? -1 : 1;
  X.beginPath(); X.moveTo(0, 0); X.quadraticCurveTo(len * 0.5, w * u, len, 0); X.closePath(); X.fillStyle = lt(fill, 0.24); X.fill(); if (len > 6) crease(deep(fill, 0.45), 0.8, 0.5, len * 0.1, 0, len * 0.9, 0);
});
/* A lock of hair, a tail or a sash: a tapered round curve through a list of points. */
function rope(fill, r0, r1, pts, tip) {
  const n = pts.length / 2, L = [], R = [], side = q => { const o = []; for (let i = 0; i < n; i++) o.push(pts[2 * i] + nx[i] * q * rad[i], pts[2 * i + 1] + ny[i] * q * rad[i]); return o; }, nx = [], ny = [], rad = [];
  for (let i = 0; i < n; i++) {
    const p = Math.max(0, i - 1), q = Math.min(n - 1, i + 1), dx = pts[2 * q] - pts[2 * p], dy = pts[2 * q + 1] - pts[2 * p + 1], m = Math.hypot(dx, dy) || 1, r = lerp(r0, r1, i / (n - 1));
    nx.push(-dy / m); ny.push(dx / m); rad.push(r); L.push(pts[2 * i] - (dy / m) * r, pts[2 * i + 1] + (dx / m) * r); R.unshift(pts[2 * i] + (dy / m) * r, pts[2 * i + 1] - (dx / m) * r);
  }
  const RR = []; for (let i = 0; i < R.length; i += 2) RR.push(R[i], R[i + 1]); if (tip) L.push(tip[0], tip[1]);
  const all = L.concat(RR); pathBlob(all); outline(fill); X.fillStyle = fill; X.fill(); if (FLATART || fill === INK) return;
  const kind = kindOf(fill), was = X.globalAlpha, run = (q, w, col, al) => { const o = side(q); X.beginPath(); X.moveTo(o[0], o[1]); for (let i = 1; i < n - 1; i++) X.quadraticCurveTo(o[2 * i], o[2 * i + 1], (o[2 * i] + o[2 * i + 2]) / 2, (o[2 * i + 1] + o[2 * i + 3]) / 2); X.lineTo(o[2 * n - 2], o[2 * n - 1]); X.lineWidth = w; X.strokeStyle = col; X.globalAlpha = was * al; X.stroke(); };
  X.save(); pathBlob(all); X.clip(); X.lineCap = 'butt';
  if (kind === 'c' && r1 > r0) {
    /* a sash: long folds and an embroidered end */
    const r = (r0 + r1) / 2, lo = deep(fill, 0.5), hi = lt(fill, 0.4), s = FLIP > 0 ? 1 : -1; run(0.98 * s, r * 0.7, lo, 0.7); run(0.42 * s, r * 0.3, lo, 0.75); run(0.18 * s, r * 0.24, hi, 0.6); run(-0.22 * s, r * 0.26, lo, 0.6); run(-0.5 * s, r * 0.34, hi, 0.7); X.globalAlpha = was;
    const k = n - 1, ux = -ny[k], uy = nx[k], ex = pts[2 * k], ey = pts[2 * k + 1], at = (d, w, col) => { X.beginPath(); X.moveTo(ex + ux * d + nx[k] * r1 * 1.3, ey + uy * d + ny[k] * r1 * 1.3); X.lineTo(ex + ux * d - nx[k] * r1 * 1.3, ey + uy * d - ny[k] * r1 * 1.3); X.lineWidth = w; X.strokeStyle = col; X.stroke(); }, dir = (pts[2 * k] - pts[2 * k - 2]) * ux + (pts[2 * k + 1] - pts[2 * k - 1]) * uy > 0 ? -1 : 1;
    at(dir * 2.6, 1.5, '#e9b84a'); at(dir * 2.2, 0.5, '#fff0b8'); at(dir * 4.6, 0.7, '#e9b84a');
  } else {
    const a = lampAngle(), lx = Math.cos(a), ly = Math.sin(a), hair = kind === 'h', k = n >> 1;
    for (const s of [-1, 1]) { const d = (nx[k] * lx + ny[k] * ly) * s, col = d > 0 ? lt(fill, 0.42) : deep(fill, 0.46); run(s * 0.84, (r0 + r1) * 0.36, col, 0.62 * Math.min(1, Math.abs(d) + 0.3)); run(s * 0.5, (r0 + r1) * 0.2, col, 0.42 * Math.min(1, Math.abs(d) + 0.3)); if (hair) run(s * 0.24, 0.6, d > 0 ? lt(fill, 0.5) : deep(fill, 0.34), 0.6); }
  }
  X.globalAlpha = was; X.restore();
}
/* A plain light-to-dark gradient for shapes with their own outline. */
function lit(fill, p) { if (FLATART) return fill; const [a, b, c, d] = boxOf(p), g = X.createLinearGradient(a, b, a + (c - a) * 0.7, d); for (const [q, col] of tonesOf(fill)) g.addColorStop(q, col); return g; }
/* Points for a trailing strand, used by hair, tails and scarves. */
function strand(J, x, y, len, deg, curl, ph = 0, n = 6) {
  const pts = [x, y]; let a = deg, px = x, py = y;
  for (let i = 1; i <= n; i++) {
    a += curl / n + Math.sin(J.t * 0.085 + ph - i * 0.9) * 5;
    const d = a - J.sway * 30 * (i / n) - J.lift * 38 * (i / n);
    px += (Math.sin(d * D2R) * len) / n; py += (Math.cos(d * D2R) * len) / n; pts.push(px, py);
  }
  return pts;
}
/* Jagged lightning polyline from p to q. */
function zigzag(x1, y1, x2, y2, amp, n) {
  const pts = [x1, y1], dx = x2 - x1, dy = y2 - y1, m = Math.hypot(dx, dy) || 1;
  for (let i = 1; i < n; i++) { const s = i / n, d = rnd(-amp, amp) * (1 - Math.abs(s - 0.5) * 0.6); pts.push(x1 + dx * s - (dy / m) * d, y1 + dy * s + (dx / m) * d); }
  pts.push(x2, y2); return pts;
}
function boltLine(pts, w, core, glow) {
  X.save(); X.globalCompositeOperation = 'lighter'; X.lineJoin = 'round'; X.lineCap = 'round';
  X.globalAlpha *= 0.28; line(glow, w * 4.2, ...pts); X.globalAlpha *= 2.2; line(glow, w * 1.9, ...pts); X.globalAlpha /= 0.616; line(core, w * 0.8, ...pts);
  X.restore();
}
