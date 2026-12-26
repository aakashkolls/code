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

/* Heads, hands and feet are drawn large, so that faces and blows read from far away. */
const headScale = god => god.headK || 0.92;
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
   The scenery is shaded softly by a light from the upper left. Fighters, weapons and powers are drawn like an inked cartoon
   (CEL): flat colours, one hard shadow, a dark line around every shape. Their light comes from above and in front of them,
   so a face is always lit. Every frame keeps track of its own turn, so a swung sword is still lit from that same side. ---- */
let X = null, FLATART = false, FINE = true, CEL = false;
const INK = '#170c20';
let LAMP = -2.24;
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
/* The one shadow colour of a cartoon surface: richer than the colour itself, warm on skin. */
const shades = new Map();
function shadeOf(f) { let v = shades.get(f); if (!v) { const k = kindOf(f); const [r, g, b] = rgb(f), warm = r > g && g > b && r - b > 60, pale = Math.min(r, g, b) > 175; v = k === 's' ? mix(deep(f, 0.74), '#a8304a', 0.16) : k === 'm' && warm ? mix(deep(f, 0.8), '#a83a10', 0.34) : pale ? mix(deep(f, 0.84), '#6f74c4', 0.34) : deep(f, k === 'm' ? 0.62 : 0.68); KIND.set(v, k); shades.set(f, v); } return v; }
const FLATS = {
  c: f => [[0, f], [0.66, shadeOf(f)]], s: f => [[0, f], [0.66, shadeOf(f)]], h: f => [[0, f], [0.62, shadeOf(f)]],
  b: f => [[0, lt(f, 0.4)], [0.2, f], [0.62, shadeOf(f)]], m: f => [[0, mix(f, '#fffdf2', 0.7)], [0.19, f], [0.6, shadeOf(f)], [0.9, mix(shadeOf(f), f, 0.6)]]
};
const flatList = new Map(), flatsOf = f => { let v = flatList.get(f); if (!v) flatList.set(f, (v = FLATS[kindOf(f)](f))); return v; };
const stepAt = (list, p) => { let c = list[0][1]; for (const q of list) if (p >= q[0]) c = q[1]; return c; };
function sample(list, p) { for (let i = 1; i < list.length; i++) if (p <= list[i][0]) return mix(list[i - 1][1], list[i][1], Math.round(((p - list[i - 1][0]) / (list[i][0] - list[i - 1][0])) * 16) / 16); return list[list.length - 1][1]; }
/* Two kinds of shading, made once per colour and light direction and then only scaled: a rounded form in the box from
   -1 to 1, and a round bar along x. `d` says how far the light comes from the bar's +y side. */
const forms = [new Map(), new Map()], bars = [new Map(), new Map()];
function sheen(fill, a) {
  const all = forms[+CEL]; let i = Math.round((a / TAU) * 24) % 24; if (i < 0) i += 24; let set = all.get(fill); if (!set) all.set(fill, (set = [])); if (set[i]) return set[i];
  const x = Math.cos((i / 24) * TAU) * 0.6, y = Math.sin((i / 24) * TAU) * 0.6, g = X.createRadialGradient(x, y, 0, x, y, 1.78);
  if (CEL) { const lo = shadeOf(fill); for (const [p, c] of [[0, fill], [0.644, fill], [0.656, lo], [1, lo]]) g.addColorStop(p, c); } else for (const [p, c] of tonesOf(fill)) g.addColorStop(p, c); return (set[i] = g);
}
function barrel(fill, d) {
  const all = bars[+CEL], i = Math.round(d * 4) + 4; let set = all.get(fill); if (!set) all.set(fill, (set = [])); if (set[i]) return set[i];
  const g = X.createLinearGradient(0, -1, 0, 1), q = (i - 4) / 4;
  if (CEL) { const D = q < 0 ? Math.min(-0.5, q * 0.84) : Math.max(0.5, q * 0.84), list = flatsOf(fill); let was = null; for (let n = 0; n <= 80; n++) { const u = n / 40 - 1, c = stepAt(list, clamp(0.98 - (D * u + 0.62 * Math.sqrt(Math.max(0, 1 - u * u))) * 0.98, 0, 1)); if (c !== was) { if (was) g.addColorStop(n / 80 - 0.006, was); g.addColorStop(n / 80, c); was = c; } } return (set[i] = g); }
  const D = q * 0.84, list = tonesOf(fill); for (let n = 0; n <= 12; n++) { const u = n / 6 - 1, I = D * u + 0.62 * Math.sqrt(Math.max(0, 1 - u * u)); g.addColorStop(n / 12, sample(list, clamp(0.98 - I * 0.98, 0, 1))); }
  return (set[i] = g);
}

function pathPoly(p) { X.beginPath(); X.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) X.lineTo(p[i], p[i + 1]); X.closePath(); }
function pathBlob(p) {
  const n = p.length;
  X.beginPath(); X.moveTo((p[n - 2] + p[0]) / 2, (p[n - 1] + p[1]) / 2);
  for (let i = 0; i < n; i += 2) X.quadraticCurveTo(p[i], p[i + 1], (p[i] + p[(i + 2) % n]) / 2, (p[i + 1] + p[(i + 3) % n]) / 2);
  X.closePath();
}
const roundPath = pathBlob;
function boxOf(p) { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (let i = 0; i < p.length; i += 2) { if (p[i] < a) a = p[i]; if (p[i] > c) c = p[i]; if (p[i + 1] < b) b = p[i + 1]; if (p[i + 1] > d) d = p[i + 1]; } return [a, b, c, d]; }
/* The line around a shape is a dark version of its own colour. */
function outline(fill) { X.lineWidth = OW * 2; X.strokeStyle = FLATART || typeof fill !== 'string' ? INK : mix(deep(fill, 0.34), INK, 0.6); X.stroke(); }
/* Fills the current path, shaded for the box around it. */
function paint(fill, q) {
  if (FLATART || typeof fill !== 'string') { X.fillStyle = fill; X.fill(); return; }
  const rx = Math.max(0.5, (q[2] - q[0]) / 2), ry = Math.max(0.5, (q[3] - q[1]) / 2), a = lampAngle(); X.save(); X.translate((q[0] + q[2]) / 2, (q[1] + q[3]) / 2);
  if (rx > ry * 3.2) { X.scale(rx, ry); X.fillStyle = barrel(fill, Math.sin(a)); } else if (ry > rx * 3.2) { X.rotate(Math.PI / 2); X.scale(ry, rx); X.fillStyle = barrel(fill, -Math.cos(a)); } else { X.scale(rx, ry); X.fillStyle = sheen(fill, a); }
  X.fill(); X.restore(); if (CEL) { if (rx + ry > 9 && kindOf(fill) === 'm') glint(fill, q); return; } if (FINE && kindOf(fill) === 'm' && rx + ry > 5) bevel(q, Math.min(2.4, 0.9 + Math.min(rx, ry) * 0.16));
}
/* Two slanted streaks of light across a piece of metal. */
function glint(fill, [a, b, c, d]) {
  const w = c - a, h = d - b; X.save(); X.clip(); X.fillStyle = mix(fill, '#fffdf2', 0.62); for (const [q, k] of [[0.52, 0.15], [0.74, 0.05]]) { X.beginPath(); X.moveTo(a + w * q, b - 1); X.lineTo(a + w * (q + k), b - 1); X.lineTo(a + w * (q + k - 0.24), b + h * 0.6); X.lineTo(a + w * (q - 0.2), b + h * 0.6); X.closePath(); X.fill(); } X.restore();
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
const wash = (fill, al, ...p) => { if (FLATART || (CEL && fill === '#ffffff')) return; const was = X.globalAlpha; X.globalAlpha = was * (CEL ? Math.min(0.85, al * 1.7) : al); pathBlob(p); X.fillStyle = fill; X.fill(); X.globalAlpha = was; };
/* The airbrush: a soft spot that only lands on what has been drawn before. */
const brushes = new Map();
function airbrush(col) {
  let s = brushes.get(col); if (s) return s; if (brushes.size > 500) brushes.clear(); s = newCanvas(48, 48); const c = s.getContext('2d'), g = c.createRadialGradient(24, 24, 0, 24, 24, 24);
  for (const [p, a] of [[0, 1], [0.25, 0.86], [0.5, 0.5], [0.75, 0.16], [1, 0]]) g.addColorStop(p, rgba(col, a)); c.fillStyle = g; c.fillRect(0, 0, 48, 48); brushes.set(col, s); return s;
}
function tone(col, al, x, y, rx, ry = rx, rot = 0) {
  if (FLATART || CEL || al <= 0) return; X.save(); X.globalCompositeOperation = 'source-atop'; X.globalAlpha *= al; X.translate(x, y); if (rot) X.rotate(rot); X.scale(rx, ry); X.drawImage(airbrush(col), -1, -1, 2, 2); X.restore();
}
/* A soft glow around the current origin, painted before whatever stands in it. */
function haze(col, r, al) { if (FLATART || CEL) return; const was = X.globalAlpha; X.globalAlpha = was * al; X.drawImage(airbrush(col), -r, -r, r * 2, r * 2); X.globalAlpha = was; }
/* The shadow that a part in front throws on whatever is behind it. */
function shadeOn(pts, r) {
  if (FLATART) return; const a = lampAngle(), x = -Math.cos(a) * 1.5, y = -Math.sin(a) * 1.5; X.save(); X.globalCompositeOperation = 'source-atop'; X.strokeStyle = '#2a0a3a'; X.lineCap = X.lineJoin = 'round'; X.globalAlpha *= 0.3;
  X.beginPath(); pts.forEach((p, i) => (i ? X.lineTo(p[0] + x, p[1] + y) : X.moveTo(p[0] + x, p[1] + y))); if (pts.length === 1) X.lineTo(pts[0][0] + x + 0.01, pts[0][1] + y); X.lineWidth = (r + 1.2) * 2; X.stroke(); X.restore();
}
function line(col, w, ...p) {
  X.beginPath(); X.moveTo(p[0], p[1]);
  for (let i = 2; i < p.length; i += 2) X.lineTo(p[i], p[i + 1]);
  X.lineWidth = w; X.strokeStyle = col; if (FLATART || w < 1.5 || kindOf(col) !== 'm') { X.stroke(); return; }
  const a = lampAngle(); X.lineWidth = w + (CEL ? 1.3 : 1); X.strokeStyle = deep(col, CEL ? 0.26 : 0.34); X.stroke(); X.lineWidth = w; X.strokeStyle = CEL ? col : deep(col, 0.82); if (CEL) { X.stroke(); return; } X.stroke(); X.save(); X.translate(Math.cos(a) * w * 0.2, Math.sin(a) * w * 0.2); X.lineWidth = w * 0.4; X.strokeStyle = lt(col, 0.6); X.stroke(); X.restore();
}
/* Light around a blade or a bolt: a few wide, faint strokes. */
function aura(col, w, al, ...p) { if (FLATART || CEL) return; const was = X.globalAlpha; X.beginPath(); X.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) X.lineTo(p[i], p[i + 1]); X.strokeStyle = col; for (const [q, k] of [[1.5, 0.18], [1.1, 0.24], [0.75, 0.32], [0.4, 0.5]]) { X.globalAlpha = was * al * k; X.lineWidth = w * q; X.stroke(); } X.globalAlpha = was; }
const crease = (col, al, w, ...p) => { if (FLATART || (CEL && !FINE && (al < 0.6 || w < 0.8))) return; const was = X.globalAlpha; X.globalAlpha = was * (CEL ? 0.5 + al * 0.5 : al); X.beginPath(); X.moveTo(p[0], p[1]); if (p.length === 6) X.quadraticCurveTo(p[2], p[3], p[4], p[5]); else for (let i = 2; i < p.length; i += 2) X.lineTo(p[i], p[i + 1]); X.lineWidth = w; X.strokeStyle = col; X.stroke(); X.globalAlpha = was; };
function arcLine(col, w, x, y, r, a0, a1) { X.beginPath(); X.arc(x, y, r, a0, a1); X.lineWidth = w; X.strokeStyle = col; X.stroke(); }
const dot = (fill, x, y, r) => { X.beginPath(); X.arc(x, y, r, 0, TAU); X.fillStyle = fill; X.fill(); };
const ball = (fill, x, y, r) => { X.beginPath(); X.arc(x, y, r, 0, TAU); outline(fill); paint(fill, [x - r, y - r, x + r, y + r]); if (!FLATART && r > (CEL ? 3.4 : 1.4)) { const a = lampAngle(); dot('rgba(255,255,255,.85)', x + Math.cos(a) * r * 0.46, y + Math.sin(a) * r * 0.46, r * 0.17); } };
/* A cut stone: dark rim, glowing far side, facets and one hard glint. */
const gem = (fill, x, y, r) => {
  X.beginPath(); X.arc(x, y, r * 1.16, 0, TAU); X.fillStyle = INK; X.fill(); dot(deep(fill, 0.62), x, y, r); if (FLATART) return; const a = lampAngle(), c = Math.cos(a), s = Math.sin(a);
  dot(fill, x - c * r * 0.14, y - s * r * 0.14, r * 0.78); dot(lt(fill, 0.5), x - c * r * 0.42, y - s * r * 0.42, r * 0.36); if (r > 2 && !CEL) { crease('#ffffff', 0.5, r * 0.12, x - r * 0.55, y - r * 0.1, x, y - r * 0.5, x + r * 0.55, y - r * 0.1, x, y + r * 0.62, x - r * 0.55, y - r * 0.1); } dot('#ffffff', x + c * r * 0.44, y + s * r * 0.44, r * 0.25);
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
  const [a, b, c, d] = q, w = c - a, h = d - b, lo = shadeOf(fill); X.save(); pathBlob(p); X.clip(); X.fillStyle = lo;
  for (let i = 0; i < 4; i++) { const u = (i + 0.35) / 4, x = a + w * u, y = b + h * (0.3 + ((i * 3) % 4) * 0.07); X.beginPath(); X.moveTo(x + w * 0.1, y); X.quadraticCurveTo(x - w * 0.03, b + h * 0.62, x + (u - 0.5) * w * 0.3, d + 2); X.lineTo(x + (u - 0.5) * w * 0.3 + w * 0.09, d + 2); X.quadraticCurveTo(x + w * 0.07, b + h * 0.66, x + w * 0.1, y); X.fill(); }
  X.beginPath(); X.moveTo(a + w * 0.3, b + h * 0.24); X.quadraticCurveTo(a + w * 0.56, b + h * 0.04, a + w * 0.86, b + h * 0.24); X.quadraticCurveTo(a + w * 0.56, b + h * 0.15, a + w * 0.3, b + h * 0.24); X.fillStyle = lt(fill, 0.34); X.fill(); X.restore();
}

/* Single locks of hair or beard, each a tapered curl: [x, y, direction in degrees (90 = down, 180 = back), length, width, curl]. */
function tress(fill, ...list) {
  if (!KIND.has(fill)) KIND.set(fill, 'h'); const edge = mix(deep(fill, 0.3), INK, 0.7), lo = shadeOf(fill);
  for (const [x, y, deg, len, w, c = 0] of list) frame([x, y], deg * D2R, () => {
    X.beginPath(); X.moveTo(0, -w * 0.5); X.bezierCurveTo(len * 0.35, -w * 0.8 + c, len * 0.7, -w * 0.3 - c * 0.5, len, c * 0.3); X.bezierCurveTo(len * 0.66, w * 0.4 - c * 0.5, len * 0.32, w * 0.76 + c, 0, w * 0.5); X.closePath();
    if (FLATART) { X.fillStyle = fill; X.fill(); return; } X.lineWidth = OW * 2; X.strokeStyle = edge; X.stroke(); X.fillStyle = fill; X.fill();
    const s = Math.sin(lampAngle()) < 0 ? 1 : -1; X.beginPath(); X.moveTo(len * 0.06, w * 0.12 * s); X.bezierCurveTo(len * 0.35, c + w * 0.1 * s, len * 0.68, -c * 0.5, len, c * 0.3);
    if (s > 0) X.bezierCurveTo(len * 0.66, w * 0.4 - c * 0.5, len * 0.32, w * 0.76 + c, 0, w * 0.5); else X.bezierCurveTo(len * 0.7, -w * 0.3 - c * 0.5, len * 0.35, -w * 0.8 + c, 0, -w * 0.5); X.closePath(); X.fillStyle = lo; X.fill();
  });
}
/* A fold in cloth: a shaded valley with a lit ridge beside it. */
function fold(fill, w, ...p) { crease(shadeOf(fill), 1, w * 1.3, ...p); }
/* Overlapping scales between two corners. */
function scales(fill, x0, y0, x1, y1, r) {
  if (FLATART) return; const lo = shadeOf(fill); let n = 0;
  for (let y = y0; y < y1; y += r * 1.15, n++) for (let x = x0 + (n % 2) * r; x < x1; x += r * 2) { X.beginPath(); X.arc(x, y, r, 0.05, Math.PI - 0.05); X.lineWidth = r * 0.42; X.strokeStyle = lo; X.stroke(); }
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
    if (m > 4) { const w = Math.min(2, m * 0.26), edge = mix(deep(fill, 0.3), INK, 0.5); for (const x of [0, m - w]) { ring(x, x + w, 1.14); X.lineWidth = 0.9; X.strokeStyle = edge; X.stroke(); tube(lt(fill, 0.2), r * 1.14); } }
  });
}

/* ---- Shared body parts ---- */
/* A closed hand with +x along the forearm: a big fist with a thumb across it. */
function fist(col, h, deg, k) {
  along(h, deg, () => {
    X.scale(k * 1.14, k * 1.14); blob(col, -4.6, -3.2, -1, -5, 3.8, -5, 6, -1.6, 5.8, 2.8, 2.4, 5.2, -4.2, 3.6); if (FLATART) return;
    const d = mix(deep(col, 0.34), INK, 0.4); for (const y of [-2.2, 0.2, 2.5]) crease(d, 1, 0.9, 5.8 - Math.abs(y) * 0.2, y, 2.6, y * 0.94);
    X.beginPath(); addCapsule([-1.4, -2.7], 1.7, [3, -1.1], 1.45); X.lineWidth = OW * 1.7; X.strokeStyle = d; X.stroke(); X.fillStyle = col; X.fill();
  });
}
function arm(J, B, side, skin, o = {}, hand = skin) {
  const s = J['s' + side], e = J['e' + side], h = J['h' + side], k = B.bulk * 0.9, far = side === 'B', shade = c => (far ? shadeOf(c) : c), col = shade(skin);
  if (!far) shadeOn([s, e, h], 3.6 * k);
  limb(col, s, 5.6 * k, e, 3.7 * k, h, 3 * k, [5.8 * k, 0.6, 5 * k, 0.6]);
  if (!FLATART && B.bulk > 0.94) { const d = shadeOf(col); frame(s, Math.atan2(e[1] - s[1], e[0] - s[0]), () => { const L = Math.hypot(e[0] - s[0], e[1] - s[1]); crease(d, 1, 1.3, L * 0.3, -4.2 * k, L * 0.52, -1.6 * k, L * 0.4, 1.6 * k); }); }
  if (o.band) band(shade(o.band), s, e, 0.42, 0.66, 5.9 * k);
  if (o.cuff) band(shade(o.cuff), e, h, o.cuff0 || 0.26, 0.9, 5 * k);
  fist(shade(o.glove || hand), h, J.P ? (far ? J.P.b1 + J.P.b2 : J.P.a1 + J.P.a2) : 90, 0.42 + k * 0.62);
}
function leg(J, B, side, skin, o = {}) {
  const h = J['h' + side], n = J['n' + side], f = J['f' + side], k = B.bulk * 0.9, far = side === 'K', shade = c => (far ? shadeOf(c) : c), col = shade(skin);
  const P = J.P, shin = side === 'L' ? P.l1 - P.l2 : P.k1 - P.k2, rot = J.grounded && f[1] > -7 ? 0 : clamp(-shin * 0.75 + 12, -30, 80) * D2R, shoe = o.shoe ? shade(o.shoe) : col, d = mix(deep(shoe, 0.34), INK, 0.4), z = 0.52 + k * 0.5;
  if (!far) shadeOn([h, n, f], 4 * k);
  limb(col, h, 6.9 * k, n, 4.4 * k, f, 3 * k, [7.3 * k, 0.2, 5.3 * k, 1.3]);
  if (!FLATART && !o.greave) frame(n, Math.atan2(f[1] - n[1], f[0] - n[0]), () => crease(shadeOf(col), 1, 1.2, 1.6 * k, -2.6 * k, -1.4 * k, 0, 1.8 * k, 2.4 * k));
  frame(f, rot, () => {
    X.scale(z, z); X.translate(0, 4.2 - 4.2 / z);
    if (o.hoof) { poly(shoe, -5, -5.4, 3.8, -5.4, 9, 4, -6.4, 4); crease(d, 1, 1.2, 1, -3.6, 2.8, 3.6); return; }
    const foot = c => { blob(c, -5.4, -4.4, -6.6, 2.8, -2, 4.3, 5, 3.8, 11.8, 4.4, 13.4, 1.8, 8.6, -1.4, 3.8, -5, -1.4, -5.8); };
    if (!o.shoe) { foot(shoe); if (!FLATART) for (const x of [10.8, 8.6]) crease(d, 1, 0.9, x + 0.5, 1.2, x, 3.6); return; }
    if (o.straps) { foot(col); const c = shade(o.straps); blob(shoe, -7, 2.8, -6.6, 5, 3, 5, 13.6, 5, 14, 3, 4, 3.8); if (!FLATART) for (const [a, b, u, v] of [[0.6, -5, 5, 3.8], [6, -2, 8, 3.7]]) { line(mix(deep(c, 0.34), INK, 0.4), 3.4, a, b, u, v); line(c, 2.1, a, b, u, v); } return; }
    if (o.greave && kindOf(o.greave) === 'm') { const g = shade(o.greave); poly(g, -5.8, -6, 3.6, -6, 6.4, -3.4, 10.6, -1.4, 15, 3.6, -6.4, 3.6, -7, -1); if (!FLATART) for (const [x, y] of [[4.4, -4.6], [9, -1.8]]) crease(d, 1, 1.1, x, y, x - 3.4, 0, x - 2.4, 3.4); poly(shadeOf(o.shoe), -6.6, 3, 15, 3, 14.2, 5, -6.4, 5); return; }
    KIND.has(shoe) || KIND.set(shoe, 'c'); blob(shoe, -5.6, -7.4, -7, 0, -6.2, 3.4, 3, 3.8, 13, 3.8, 14, 1.2, 9.4, -2, 4.8, -5.2, 3.8, -8.4); if (FLATART) return;
    poly(shadeOf(shadeOf(shoe)), -6.6, 2.7, 13.9, 2.7, 13.3, 4.9, -6.4, 4.9); crease(d, 1, 1, -5.6, -4.8, -0.6, -3.4, 4.2, -5.2);
  });
  if (o.greave) { band(shade(o.greave), n, f, 0.12, 0.86, 5.3 * k); ball(shade(o.greave), n[0] + 1.2, n[1], 4.5 * k); }
  if (o.anklet) band(shade(o.anklet), n, f, 0.72, 0.94, 4.2 * k);
  if (o.straps && !FLATART) for (let i = 0; i < 3; i++) { const t0 = 0.26 + i * 0.2, a = mid(n, f, t0), b = mid(n, f, t0 + 0.15), r = lerp(5.2, 3.4, t0) * k, q = i % 2 ? 1 : -1, c = shade(o.straps); line(mix(deep(c, 0.34), INK, 0.4), 2.9, a[0] - r * q, a[1], b[0] + r * q, b[1]); line(c, 1.7, a[0] - r * q, a[1], b[0] + r * q, b[1]); }
}
/* Torso in its own frame: hip at the origin, neck at (0, -T). Wide shoulders, narrow waist. */
function chest(fill, T, sh, wa) {
  wa *= 0.94; const p = [-wa + 0.4, 3, -wa - 0.1, -T * 0.16, -wa - 0.8, -T * 0.36, -sh - 1.2, -T * 0.62, -sh - 3.2, -T * 0.84, -sh + 1, -T * 1.02, -2, -T * 1.07, 3, -T * 1.06, sh - 1, -T * 1.01, sh + 3, -T * 0.84, sh + 1.4, -T * 0.62, wa + 1, -T * 0.36, wa + 0.4, -T * 0.16, wa, 3];
  pathBlob(p); outline(fill); paint(fill, boxOf(p)); if (FLATART) return;
  X.save(); pathBlob(p); X.clip(); pathBlob([-sh - 6, -T * 0.9, -sh * 0.62, -T * 0.72, -sh * 0.5, -T * 0.5, -wa * 0.4, -T * 0.3, -wa * 0.5, 0, -wa * 0.3, 6, -sh - 8, 8]); X.fillStyle = shadeOf(fill); X.fill(); X.restore();
}
/* Chest and stomach in a few confident strokes. col is the line colour. The body is turned three quarters, so its middle line sits at x = 1.6. */
function muscles(col, T, sh) {
  if (FLATART) return; const y = q => -T * q, was = X.globalAlpha; X.globalAlpha = was * 0.42;
  soft(col, -sh * 0.98, y(0.7), -sh * 0.9, y(0.55), -sh * 0.3, y(0.5), 1.8, y(0.62), -sh * 0.3, y(0.6)); soft(col, 1.8, y(0.62), sh * 0.5, y(0.5), sh * 0.98, y(0.58), sh * 1.02, y(0.7), sh * 0.5, y(0.6)); X.globalAlpha = was;
  crease(col, 1, 1.3, -sh * 0.96, y(0.66), -sh * 0.4, y(0.545), 1.6, y(0.63)); crease(col, 1, 1.3, 1.6, y(0.63), sh * 0.62, y(0.55), sh * 1, y(0.67)); crease(col, 1, 1.2, 1.7, y(0.82), 1.8, y(0.6), 1.6, y(0.14));
  for (const q of [0.42, 0.27]) { crease(col, 0.8, 1, -4, y(q), -1.4, y(q - 0.03), 0.6, y(q)); crease(col, 0.8, 1, 2.9, y(q), 4.6, y(q - 0.03), 6.4, y(q)); }
  crease(col, 0.8, 1.1, -sh * 0.8, y(0.98), -sh * 0.3, y(0.89), 0.4, y(0.92)); crease(col, 0.8, 1.1, 3, y(0.92), sh * 0.4, y(0.89), sh * 0.82, y(0.98));
}
/* Three-quarter face looking forward, built from a few bold shapes: jaw, one shadow plane, wedge nose, strong brows.
   o: brow, calm, chin, iris, glow (burning eyes), lips, mouth, lash (softer jaw, long lashes), stubble */
let MOOD = '';
function face(skin, eye, o = {}) {
  const sh = shadeOf(skin), ln = mix(deep(skin, 0.3), INK, 0.66), ch = o.chin || 13.2, soft1 = !!(o.lash || o.round);
  const shape = () => {
    X.beginPath(); X.moveTo(-9, -3); X.quadraticCurveTo(-10.4, -12, -2.4, -14.4); X.quadraticCurveTo(7, -16, 11.2, -9.8); X.quadraticCurveTo(12.6, -7.4, 12.5, -5.2); X.lineTo(11.3, -2.6); X.quadraticCurveTo(12.7, 0.2, 12, 3);
    if (soft1) { X.quadraticCurveTo(11.4, 7.6, 8.4, ch - 0.6); X.quadraticCurveTo(6.4, ch + 1, 4, ch - 0.4); X.quadraticCurveTo(-2.4, ch - 3.4, -5.6, 6.4); }
    else { X.lineTo(11, 7.8); X.lineTo(9.8, ch - 0.4); X.quadraticCurveTo(9, ch + 1, 7, ch + 1); X.lineTo(3.4, ch + 0.8); X.quadraticCurveTo(1.6, ch + 0.4, 0.2, ch - 1.4); X.lineTo(-5.2, 8.4); }
    X.quadraticCurveTo(-8.4, 4, -9, -3); X.closePath();
  };
  shape(); outline(skin); X.fillStyle = skin; X.fill();
  if (!FLATART) {
    X.save(); shape(); X.clip(); X.fillStyle = sh; X.beginPath(); X.moveTo(-3.6, -16); X.lineTo(-2.2, -6); X.lineTo(-3.4, 1.6); X.lineTo(soft1 ? -0.6 : 0.6, 5.6); X.lineTo(soft1 ? 1 : 2.4, ch - 2.4); X.lineTo(6.4, ch + 0.2); X.lineTo(8, ch + 3); X.lineTo(-14, ch + 3); X.lineTo(-14, -16); X.closePath(); X.fill();
    if (o.stubble) { const was = X.globalAlpha; X.globalAlpha = was * 0.3; pathPoly([-7, 3, 1, 7, 3.4, 6.2, 10.6, 6, 13, 9, 8, ch + 3, -6, ch]); X.fillStyle = o.stubble; X.fill(); X.globalAlpha = was; } X.restore();
  }
  oval(skin, -6.6, 1.2, 2.7, 4, 0.16); if (FLATART) return; crease(ln, 1, 1, -7.8, -0.8, -5.2, 0, -6.4, 3.4);
  /* nose: a wedge of shadow and one line under it */
  flat(sh, 7.7, -2.8, 9, -1.4, 10.9, 4, 8.6, 5.4, 6.4, 5, 7.6, 2); X.beginPath(); X.moveTo(9.1, -1); X.lineTo(11, 3.9); X.quadraticCurveTo(10, 5.6, 7.2, 5.2); X.lineWidth = 1.15; X.strokeStyle = ln; X.stroke();
  if (o.mouth !== false) {
    if (o.lips) { soft(o.lips, 3.8, 8.7, 6, 7.4, 7.2, 7.9, 8.4, 7.3, 10, 8.4, 8.6, 10.6, 6, 10.9); crease(mix(deep(o.lips, 0.4), INK, 0.4), 1, 0.95, 4.2, 8.9, 7, 9.5, 9.8, 8.5); }
    else { X.beginPath(); X.moveTo(3.2, 7.8); X.quadraticCurveTo(4, 9.1, 6.8, 9.1); X.quadraticCurveTo(8.8, 9, 10.2, 8.1); X.lineWidth = 1.25; X.strokeStyle = ln; X.stroke(); crease(sh, 1, 1.2, 5.4, 11.2, 7, 11.6, 8.6, 11); }
  }
  eyes(eye, o.brow || INK, o.calm, o);
}
/* An open mouth for a battle cry, clenched teeth for a blow. */
function maw(x, y, k) {
  frame([x, y], 0.06, () => { X.scale(k * 0.92, k * 0.92); X.lineJoin = 'round'; X.lineWidth = 1.5; X.strokeStyle = INK; X.beginPath();
    if (MOOD === 'cry') { X.moveTo(-3, -0.9); X.quadraticCurveTo(-0.4, -3.4, 3, -1.6); X.quadraticCurveTo(4.4, 1.6, 3, 3.4); X.quadraticCurveTo(-0.6, 4.6, -3.2, 3); X.quadraticCurveTo(-3.9, 1, -3, -0.9); X.closePath(); X.stroke(); X.fillStyle = '#5a0f22'; X.fill(); X.save(); X.clip(); flat('#ffffff', -4, -4, 4.6, -4, 4.2, -0.6, 0.4, -1.1, -4, 0.2); soft('#e0505e', -2.4, 4.6, -0.6, 2.2, 1.6, 2, 3.4, 4.6); X.restore(); }
    else { X.moveTo(-3.2, -0.9); X.quadraticCurveTo(0, -2.4, 3.2, -1.4); X.lineTo(3, 1.6); X.quadraticCurveTo(0, 2.2, -3.2, 1.9); X.closePath(); X.stroke(); X.fillStyle = '#ffffff'; X.fill(); X.save(); X.clip(); line('#8a7a90', 0.6, -3.4, 0.3, 3.4, 0.1); for (const q of [-1.6, 0, 1.6]) line('#8a7a90', 0.5, q, -2.6, q, 2.6); X.restore(); } });
}
/* Big clear eyes: a thick upper lid that thins out at the nose, a white, a dark iris, and brows that do the acting. */
function eyes(eye, brow, calm, o = {}) {
  if (WRATH) { eye = WRATH; calm = false; if (!o.glow) o = Object.assign({}, o, { glow: true }); } if (MOOD === 'cry') calm = false;
  const shut = MOOD === 'blink' || MOOD === 'pain';
  for (const [x, y, w, m] of [[2.3, -0.5, 3.4, 1], [10, -0.7, 2.05, -1]]) {
    const h = calm ? 2.7 : 2.6, u = q => x + w * q * m; X.lineJoin = 'round';
    if (shut) { X.beginPath(); if (MOOD === 'pain') { X.moveTo(u(-1), y - 1.9); X.lineTo(u(0.8), y + 0.2); X.lineTo(u(-1), y + 1.9); } else { X.moveTo(u(-1), y); X.quadraticCurveTo(x, y + 2.4, u(1), y); } X.lineWidth = 1.5; X.strokeStyle = INK; X.stroke(); continue; }
    /* t is how far above the eye the curve runs, for the lid; the outer corner is the one away from the nose */
    const top = (t, back) => { const c = calm ? [[-1, 0.3], [-0.5, -h * 1.1], [0.3, -h * 0.8], [0.85, -h * 0.5], [1, 0.7]] : [[-1, -1], [-0.5, -h * 0.98], [0.2, -h * 0.5], [0.6, -h * 0.16], [1, 0.7]], k = [1, 1.25, 1, 0.6, 0.12], p = c.map(([a, b], i) => [u(a) - (i ? 0 : m * t * 0.7), y + b - t * k[i]]);
      if (back) { X.lineTo(...p[4]); X.quadraticCurveTo(...p[3], ...p[2]); X.quadraticCurveTo(...p[1], ...p[0]); } else { X.moveTo(...p[0]); X.quadraticCurveTo(...p[1], ...p[2]); X.quadraticCurveTo(...p[3], ...p[4]); } };
    const shape = () => { X.beginPath(); top(0); X.quadraticCurveTo(u(0.5), y + h * 0.74, u(-0.1), y + h * 0.7); X.quadraticCurveTo(u(-0.8), y + h * 0.55, u(-1), y + (calm ? 0.3 : -1)); X.closePath(); };
    const lid = t => { X.beginPath(); top(0); top(t, true); X.closePath(); X.fillStyle = INK; X.fill(); };
    shape(); if (o.glow) { X.lineWidth = 1.5; X.strokeStyle = INK; X.stroke(); X.fillStyle = eye; X.fill(); if (FLATART) continue; X.save(); X.clip(); oval(lt(eye, 0.65), x + 0.5, y + 0.4, w * 0.5, h * 0.36, 0, false); X.restore(); lid(1.5); continue; }
    X.lineWidth = 0.7; X.strokeStyle = INK; X.stroke(); X.fillStyle = '#ffffff'; X.fill(); if (FLATART) continue; const iris = o.iris || '#5a3420', r = m > 0 ? 2 : 1.6, ix = x + (m > 0 ? 0.8 : 0.1), iy = y + (calm ? 0 : 0.3);
    X.save(); X.clip(); dot(mix(deep(iris, 0.5), INK, 0.3), ix, iy, r); dot(iris, ix, iy + 0.4, r * 0.76); dot(INK, ix, iy, r * 0.48); X.restore(); dot('#ffffff', ix - r * 0.4, iy - r * 0.35, r * 0.3);
    lid(o.lash ? 1.7 : 1.4); if (o.lash) flat(INK, u(-1) + m * 0.8, y - 1.5, u(-1) - m * 2, y - 2.5, u(-1) - m * 0.2, y + 0.7);
  }
  const b = o.happy && calm ? [-2, -6.4, 1.8, -8.8, 6.2, -7.9, 6, -6.9, 1.9, -7.4] : o.lash ? (calm ? [-2, -5.6, 2.2, -7.6, 6.4, -5.8, 6.2, -4.8, 2.2, -6.2] : [-2, -7, 2.6, -7, 6.8, -4, 6.4, -2.9, 2.2, -5.6]) : calm ? [-2.4, -5, 2, -7.6, 6.8, -5.8, 6.6, -4, 2, -5.6] : [-2.8, -7.4, 2.2, -7.2, 6.7, -4.2, 6.2, -2.1, 1.8, -4.8, -2.4, -5.4];
  const c = o.happy && calm ? [8.6, -7.7, 10.8, -8.3, 12.9, -6.6, 12.5, -5.9, 10.7, -7.1] : o.lash ? (calm ? [8.4, -5.6, 10.6, -6.8, 12.8, -5.4, 10.6, -5.9] : [8, -3.8, 10.8, -6.2, 12.9, -6.6, 10.8, -4.9, 8.2, -2.9]) : calm ? [8.2, -5.6, 10.8, -7, 13, -5.4, 12.6, -4.2, 10.6, -5.3, 8.4, -4] : [8.5, -4, 11.1, -6.6, 13.4, -7.2, 13.1, -5.6, 11.1, -4.7, 8.8, -2.1];
  X.lineWidth = 0.8; X.strokeStyle = INK; for (const q of [b, c]) { pathPoly(q); if (!FLATART && !o.lash) X.stroke(); X.fillStyle = brow; X.fill(); }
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
  X.fillStyle = fill; X.fill();
  X.save(); shape(); X.clip(); const was = X.globalAlpha, at = (i, q) => [lerp(Lp[2 * i], Rp[2 * i], q), lerp(Lp[2 * i + 1], Rp[2 * i + 1], q)];
  const strip = (q0, q1, col, al, top = 0.35) => { X.beginPath(); for (let i = 0; i <= n; i++) { const p = at(i, lerp(lerp(q0, q1, 0.5), q0, top + ((1 - top) * i) / n)); X.lineTo(p[0], p[1] + (i === n ? 6 : 0)); } for (let i = n; i >= 0; i--) { const p = at(i, lerp(lerp(q0, q1, 0.5), q1, top + ((1 - top) * i) / n)); X.lineTo(p[0], p[1] + (i === n ? 6 : 0)); } X.closePath(); X.globalAlpha = was * al; X.fillStyle = col; X.fill(); };
  if (o.bands) o.bands.forEach((c, i, l) => strip(i / l.length - 0.004, (i + 1) / l.length + 0.004, c, 1, 1));
  const lo = shadeOf(fill), dark = shadeOf(lo); for (const [q, w, t] of [[0.1, 0.13, 0.7], [0.36, 0.1, 0.5], [0.6, 0.12, 0.6], [0.84, 0.09, 0.45]]) strip(q - w * 0.3 + wob(q * 6), q + w + wob(q * 6), lo, o.bands ? 0.4 : 1, t); if (!o.bands) { strip(-0.02, 0.05, dark, 1, 0.6); strip(0.42, 0.46, dark, 1, 0.2); }
  X.globalAlpha = was; if (o.hem) { X.beginPath(); for (let i = 0; i <= 8; i++) { const p = at(n, i / 8), r = at(n - 1, i / 8), m = Math.hypot(r[0] - p[0], r[1] - p[1]) || 1; X.lineTo(p[0] + ((r[0] - p[0]) / m) * 1.6, p[1] + ((r[1] - p[1]) / m) * 1.6); } X.lineWidth = 7.4; X.strokeStyle = mix(deep(o.hem, 0.34), INK, 0.4); X.stroke(); X.lineWidth = 5.4; X.strokeStyle = o.hem; X.stroke(); }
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
  shape(); outline(fill); X.fillStyle = fill; X.fill();
  X.save(); shape(); X.clip();
  if (o.deco) o.deco({ f0, b0, top, h, w, m1, m2 });
  if (!FLATART) {
    const strip = (q0, q1, col) => { const t0 = high((q0 + q1) / 2), l0 = low(q0), l1 = low(q1); X.beginPath(); X.moveTo(t0[0], top + 5); X.lineTo(l1[0], l1[1] + 3); X.lineTo(l0[0], l0[1] + 3); X.closePath(); X.fillStyle = col; X.fill(); }, lo = shadeOf(fill), was = X.globalAlpha; if (o.deco) X.globalAlpha = was * 0.5;
    for (const [q, w] of [[0.04, 0.14], [0.3, 0.1], [0.52, 0.11], [0.76, 0.08]]) strip(q, q + w, lo); X.globalAlpha = was; X.beginPath(); X.moveTo(h[0] - w - 2, top); X.lineTo(h[0] + w + 2, top); X.lineTo(h[0] + w + 3, top + 7); X.quadraticCurveTo(h[0], top + 10, h[0] - w - 3, top + 8); X.closePath(); X.fillStyle = lo; X.fill();
  }
  if (o.hem) { const W = (o.hemW || 3.6) + 0.8, run = (d, lw, col) => { X.beginPath(); for (let i = 0; i <= 8; i++) { const p = low(i / 8); X.lineTo(p[0], p[1] - d); } X.lineWidth = lw; X.strokeStyle = col; X.stroke(); }; if (!FLATART) run(1.2, W + 3.2, mix(deep(o.hem, 0.34), INK, 0.4)); run(1.2, W + 1.4, o.hem); }
  X.restore();
}
/* Wide belt with a raised border, studs and a medallion. */
const belt = (J, B, fill, w = 8, stone) => frame(J.hip, J.lean, () => {
  const k = w * (B.bulk * 0.35 + 0.65) + 1, ring = (y0, y1, g) => { X.beginPath(); X.moveTo(-k - g, y0); X.quadraticCurveTo(0, y0 + 2.6, k + g, y0); X.lineTo(k + g + 0.4, y1); X.quadraticCurveTo(0, y1 + 2.8, -k - g - 0.4, y1); X.closePath(); };
  ring(-7.6, -0.6, 1); outline(fill); X.fillStyle = fill; X.fill(); if (FLATART) return; ring(-3, -0.7, 0.9); X.fillStyle = shadeOf(fill); X.fill();
  if (stone) { X.beginPath(); X.arc(3.4, -3, 5.4, 0, TAU); outline(fill); paint(fill, [-2, -8.4, 8.8, 2.4]); gem(stone, 3.4, -3, 3.2); }
});
/* A pointed leaf or petal with a rib and a lit half. */
const leaf = (fill, x, y, deg, len, w) => frame([x, y], deg * D2R, () => {
  X.beginPath(); X.moveTo(0, 0); X.quadraticCurveTo(len * 0.5, -w, len, 0); X.quadraticCurveTo(len * 0.5, w, 0, 0); outline(fill); X.fillStyle = FLATART ? fill : shadeOf(fill); X.fill(); if (FLATART) return; const u = Math.sin(lampAngle()) < 0 ? -1 : 1;
  X.beginPath(); X.moveTo(0, 0); X.quadraticCurveTo(len * 0.5, w * u, len, 0); X.quadraticCurveTo(len * 0.5, -w * u * 0.24, 0, 0); X.closePath(); X.fillStyle = fill; X.fill();
});
/* Down one side of a sash, across its notched end and back up the other side. */
function sashPath(p, n) {
  X.beginPath(); X.moveTo(p[0], p[1]); const run = (a, b) => { for (let i = a; i < b; i++) X.quadraticCurveTo(p[2 * i], p[2 * i + 1], (p[2 * i] + p[2 * i + 2]) / 2, (p[2 * i + 1] + p[2 * i + 3]) / 2); X.lineTo(p[2 * b], p[2 * b + 1]); };
  run(1, n - 1); X.lineTo(p[2 * n], p[2 * n + 1]); X.lineTo(p[2 * n + 2], p[2 * n + 3]); run(n + 2, 2 * n); X.closePath();
}
/* A lock of hair, a tail or a sash: a tapered round curve through a list of points. */
function rope(fill, r0, r1, pts, tip) {
  const n = pts.length / 2, L = [], R = [], side = q => { const o = []; for (let i = 0; i < n; i++) o.push(pts[2 * i] + nx[i] * q * rad[i], pts[2 * i + 1] + ny[i] * q * rad[i]); return o; }, nx = [], ny = [], rad = [];
  for (let i = 0; i < n; i++) {
    const p = Math.max(0, i - 1), q = Math.min(n - 1, i + 1), dx = pts[2 * q] - pts[2 * p], dy = pts[2 * q + 1] - pts[2 * p + 1], m = Math.hypot(dx, dy) || 1, r = lerp(r0, r1, i / (n - 1));
    nx.push(-dy / m); ny.push(dx / m); rad.push(r); L.push(pts[2 * i] - (dy / m) * r, pts[2 * i + 1] + (dx / m) * r); R.unshift(pts[2 * i] + (dy / m) * r, pts[2 * i + 1] - (dx / m) * r);
  }
  /* a sash of cloth ends in a swallow tail, everything else runs out round */
  const cloth = CEL && r1 >= r0 && !tip && kindOf(fill) === 'c', k2 = 2 * n; if (cloth) { const ux = -ny[n - 1] * r1 * 1.1, uy = nx[n - 1] * r1 * 1.1, s = (pts[k2 - 2] - pts[k2 - 4]) * ux + (pts[k2 - 1] - pts[k2 - 3]) * uy > 0 ? 1 : -1; tip = [pts[k2 - 2] - ux * s * 0.7, pts[k2 - 1] - uy * s * 0.7]; }
  const RR = []; for (let i = 0; i < R.length; i += 2) RR.push(R[i], R[i + 1]); if (tip) L.push(tip[0], tip[1]);
  const all = L.concat(RR), pathBlob = p => (cloth ? sashPath(p, n) : roundPath(p)); pathBlob(all); outline(fill); X.fillStyle = fill; X.fill(); if (FLATART || fill === INK) return;
  const lamp = lampAngle(), k = n >> 1, d = nx[k] * Math.cos(lamp) + ny[k] * Math.sin(lamp) > 0 ? -1 : 1, o = side(0.72 * d); X.save(); pathBlob(all); X.clip(); X.lineCap = 'butt';
  X.beginPath(); X.moveTo(o[0], o[1]); for (let i = 1; i < n - 1; i++) X.quadraticCurveTo(o[2 * i], o[2 * i + 1], (o[2 * i] + o[2 * i + 2]) / 2, (o[2 * i + 1] + o[2 * i + 3]) / 2); X.lineTo(o[2 * n - 2], o[2 * n - 1]); X.lineWidth = Math.max(r0, r1) * 0.86; X.strokeStyle = shadeOf(fill); X.stroke(); X.restore();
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
