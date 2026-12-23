(async () => {
const $ = id => document.getElementById(id);
let T;
try {
  T = await import('https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js');
} catch (e) { $('start').textContent = 'Could not load. Refresh to retry'; return; }
const { Vector3: V3, Quaternion: Q, Matrix4: M4, Color } = T;
const v3 = (x, y, z) => new V3(x, y, z);
const clamp = (x, a, b) => Math.min(b, Math.max(a, x)), lerp = (a, b, t) => a + (b - a) * t;
const ease = t => 1 - (1 - t) ** 3, smooth = t => t * t * (3 - 2 * t), rnd = (a, b) => a + Math.random() * (b - a);
const pick = a => a[Math.random() * a.length | 0];
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;

/* ---------- Rules ---------- */
const QUICK = 3.5, REACH = .1; let ROUND = 120, STAGE = 30; // seconds; the quick game is 60 and 15
const STAGES = [ // speed m/s, rest s, radius m, chance to hide behind an object, wobble, juke interval s
  { v: .62, rest: .62, r: .046, hide: .08, wob: .2,  juke: 1.9 },
  { v: .82, rest: .48, r: .043, hide: .16, wob: .38, juke: 1.4 },
  { v: 1.04, rest: .38, r: .041, hide: .22, wob: .58, juke: 1.05 },
  { v: 1.28, rest: .3, r: .039, hide: .27, wob: .8,  juke: .8 }];
const multOf = streak => Math.min(5, 1 + Math.floor(streak / 3));

/* ---------- Renderer ---------- */
let renderer;
try { renderer = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' }); }
catch (e) { $('start').textContent = 'This game needs WebGL'; return; }
let ratio = Math.min(devicePixelRatio, 1.75);
renderer.setPixelRatio(ratio);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap;
renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.12;
$('stage').append(renderer.domElement);
const scene = new T.Scene(); scene.background = new Color('#7fb4d2');
const EYE = v3(0, 1.46, 0), PITCH = -.17;
const cam = new T.PerspectiveCamera(50, 1, .05, 60); cam.position.copy(EYE); cam.rotation.order = 'YXZ';
const std = (color, roughness = .6, more) => new T.MeshStandardMaterial({ color, roughness, ...more });
const mesh = (geo, mat, x = 0, y = 0, z = 0, parent = scene) => {
  const m = new T.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; parent.add(m); return m;
};
const canvasTex = (w, h, draw, rx = 1, ry = 1, srgb = true) => {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 8;
  if (srgb) t.colorSpace = T.SRGBColorSpace; return t;
};

/* Reflections: a tiny lit room rendered once into an environment map */
{
  const s = new T.Scene(), box = (c, i, w, h, d, x, y, z, side) => {
    const m = new T.Mesh(new T.BoxGeometry(w, h, d), new T.MeshBasicMaterial({ color: new Color(c).multiplyScalar(i), side: side ?? T.FrontSide })); m.position.set(x, y, z); s.add(m);
  };
  box('#9fb9c6', .55, 6, 4, 6, 0, 0, 0, T.BackSide);
  box('#fff3dc', 9, .1, 1.6, 1.4, -2.8, .6, -1.2); box('#ffffff', 3, 2, .1, 2, 0, 1.9, 1); box('#c69a68', .5, 6, .1, 6, 0, -1.5, 0);
  const p = new T.PMREMGenerator(renderer); scene.environment = p.fromScene(s, .03).texture; scene.environmentIntensity = .62; p.dispose();
}
const sun = new T.DirectionalLight('#ffe9c8', 2.7);
sun.position.set(-1.7, 3.1, .75); sun.target.position.set(.1, .95, -.9); scene.add(sun, sun.target);
sun.castShadow = true; sun.shadow.mapSize.set(1536, 1536); sun.shadow.bias = -.0004; sun.shadow.normalBias = .006; sun.shadow.radius = 5;
Object.assign(sun.shadow.camera, { left: -1.4, right: 1.4, top: 1.3, bottom: -1.3, near: .5, far: 6 });

/* ---------- The street: everything scrolls towards you while the camera stays put ---------- */
const TOP = .98, props = []; // TOP is the ground; you run bent low behind the dog
scene.background = new Color('#a5d2ea'); scene.fog = new T.Fog('#bcdcea', 12, 46);
const fabric = (rib) => canvasTex(256, 256, (g, w) => {
  g.fillStyle = '#777'; g.fillRect(0, 0, w, w);
  if (rib) for (let x = 0; x < w; x += 16) { const k = g.createLinearGradient(x, 0, x + 16, 0); k.addColorStop(0, '#111'); k.addColorStop(.5, '#eee'); k.addColorStop(1, '#111'); g.fillStyle = k; g.fillRect(x, 0, 16, w); }
  for (let i = 0; i < (rib ? 2500 : 9000); i++) { g.fillStyle = `rgba(${Math.random() < .5 ? '255,255,255' : '0,0,0'},.28)`; g.fillRect(Math.random() * w, Math.random() * w, 2, rnd(2, 6)); }
}, 1, 1, false);
const terry = fabric(), knit = fabric(1);
const rbox = (w, h, d, r) => {
  const s = new T.Shape(), a = w / 2 - r, b = h / 2 - r;
  s.absarc(a, b, r, 0, Math.PI / 2); s.absarc(-a, b, r, Math.PI / 2, Math.PI); s.absarc(-a, -b, r, Math.PI, Math.PI * 1.5); s.absarc(a, -b, r, Math.PI * 1.5, Math.PI * 2);
  const g = new T.ExtrudeGeometry(s, { depth: d - r, bevelEnabled: true, bevelSize: r * .5, bevelThickness: r * .5, bevelSegments: 4, curveSegments: 10 }); g.translate(0, 0, -(d - r) / 2); return g;
};
const ZONES = [ // one per stage: sky, haze, sun colour, sun power, reflections, tint on fur, frost, leaf glow, window glow
  { name: 'Maple Street', sky: '#a5d2ea', fog: '#bcdcea', sun: '#ffe9c8', p: 2.7, env: .62, lum: '#ffffff', snow: 0, glow: '#000000', win: 0, orb: '#fff4cf', oy: 26 },
  { name: 'Sunset sprint', sky: '#f29a63', fog: '#f7bd8a', sun: '#ff9a4a', p: 2.9, env: .5, lum: '#ffcfa6', snow: 0, glow: '#3a1500', win: .5, orb: '#ffdf8a', oy: 6.6 },
  { name: 'Midnight zoomies', sky: '#1d2d5c', fog: '#2b3f73', sun: '#a9c0ff', p: 1.5, env: .32, lum: '#8d9fd6', snow: 0, glow: '#c9e04a', win: 1.6, orb: '#fbf6dc', oy: 8.4 },
  { name: 'Snow day', sky: '#cfe2ee', fog: '#e3eef4', sun: '#fff6ea', p: 2.3, env: .7, lum: '#f2f7ff', snow: .62, glow: '#ffffff', win: .3, orb: '#ffffff', oy: 26 }];
const LUM = { value: new Color('#fff') }, frosty = [], glass = std('#bfe0ee', .15, { emissive: '#ffc65a', emissiveIntensity: 0 });
const PACE = [3.6, 4.4, 5.2, 6.2], run = { v: 0, dist: 0, ph: 0, burst: 5, gap: 0, want: 0, hold: 0, step: 0 }; // metres per second for each stage
const LEAF = ['#d9762b', '#e5a531', '#b8432a', '#c98d3b', '#8c4a25'];
const world = new T.Group(); scene.add(world); // slides sideways when you swerve
const strips = [], strip = (w, x, y, tile, tex, rough = .95) => { tex.repeat.set(w / tile, 70 / tile); const m = mesh(new T.PlaneGeometry(w, 70), std('#fff', rough, { map: tex, emissive: '#e9f2fa', emissiveIntensity: 0 }), x, y, -32); frosty.push([m.material, w < 5 ? .45 : w < 10 ? .25 : 1]); m.rotation.x = -Math.PI / 2; m.castShadow = false; world.add(m); strips.push([tex, tile]); };
const speck = (g, w, n, cols, a, b) => { for (let i = 0; i < n; i++) { g.fillStyle = pick(cols); g.beginPath(); g.ellipse(Math.random() * w, Math.random() * w, rnd(a, b), rnd(a, b) * .6, Math.random() * 6, 0, 7); g.fill(); } };
strip(60, -8, TOP - .012, 3, canvasTex(512, 512, (g, w) => { g.fillStyle = '#8fa04a'; g.fillRect(0, 0, w, w); for (let i = 0; i < 9000; i++) { g.strokeStyle = `hsla(${rnd(52, 88)}, 42%, ${rnd(28, 56)}%, .7)`; const x = Math.random() * w, y = Math.random() * w; g.beginPath(); g.moveTo(x, y); g.lineTo(x + rnd(-4, 4), y - rnd(4, 12)); g.stroke(); } speck(g, w, 60, LEAF, 4, 9); }));
strip(2.3, 0, TOP, 1.6, canvasTex(512, 512, (g, w) => { g.fillStyle = '#d9cdb8'; g.fillRect(0, 0, w, w); speck(g, w, 5000, ['rgba(120,105,85,.18)', 'rgba(255,255,255,.2)'], 1, 2.5); speck(g, w, 9, LEAF, 6, 10); g.fillStyle = '#9c8f7a'; g.fillRect(0, 0, w, 7); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(0, 7, w, 4); }));
strip(6, 5.4, TOP + .004, 4, canvasTex(512, 512, (g, w) => { g.fillStyle = '#6c6a72'; g.fillRect(0, 0, w, w); speck(g, w, 7000, ['rgba(30,30,36,.3)', 'rgba(220,215,225,.16)'], 1, 2.2); g.fillStyle = '#f0e2b0'; g.fillRect(w * .485, 0, 14, w * .55); g.fillStyle = '#cfc7b8'; g.fillRect(0, 0, 26, w); }));
const rolls = [], roll = (g, x, z, span) => { g.position.set(x, TOP, z); g.traverse(o => o.castShadow = false); world.add(g); rolls.push({ g, z, span }); return g; };
const blobGeo = (() => { const g = new T.IcosahedronGeometry(1, 3), p = g.attributes.position, v = v3(); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); v.multiplyScalar(1 + .13 * Math.sin(v.x * 7 + v.y * 5) * Math.sin(v.z * 6 + v.y * 4)); p.setXYZ(i, v.x, v.y, v.z); g.attributes.normal.setXYZ(i, ...v.normalize().toArray()); } return g; })(); // round normals, soft foliage
const leafMats = LEAF.slice(0, 4).map(c => { const m = std(c, .9, { emissive: '#e9f2fa', emissiveIntensity: 0 }); frosty.push([m, .75]); return m; }), bark = std('#5d4433', .95), white = std('#fbf7ee', .7);
for (let i = 0; i < 14; i++) { // maples either side
  const g = new T.Group(), k = rnd(.85, 1.25), left = i % 2; mesh(new T.CylinderGeometry(.09 * k, .17 * k, 2.3 * k, 10), bark, 0, 1.15 * k, 0, g);
  [[0, 3, 0, 1.15], [-.75, 2.55, .2, .8], [.75, 2.6, -.2, .85], [.1, 2.5, .7, .75]].forEach(([x, y, z, q]) => mesh(blobGeo, leafMats[(i + (q > 1 ? 1 : 0)) % 4], x * k, y * k, z * k, g).scale.setScalar(q * k));
  roll(g, left ? rnd(-3.2, -2.7) : rnd(9.2, 10.5), -i * 3.4, 47.6);
}
['#c9705a', '#e9d9a8', '#7fa3b8', '#d8b48a', '#a9b98f'].forEach((c, i) => { // houses behind the fence
  const g = new T.Group(); mesh(new T.BoxGeometry(5.2, 3.2, 5), std(c, .85), 0, 1.6, 0, g);
  const rf = mesh(new T.CylinderGeometry(.01, 3.9, 1.9, 4, 1), std('#59484a', .9), 0, 4.1, 0, g); rf.rotation.y = Math.PI / 4;
  for (const z of [-1.4, 1.4]) { mesh(new T.BoxGeometry(.06, 1.2, 1.1), white, 2.6, 1.9, z, g); mesh(new T.BoxGeometry(.06, 1, .9), glass, 2.63, 1.9, z, g); } mesh(new T.BoxGeometry(.08, 1.9, .95), std('#b8432a', .5), 2.62, .95, 0, g);
  roll(g, -9.2, -i * 9.4, 47);
});
for (let i = 0; i < 4; i++) { // parked cars across the road
  const g = new T.Group(), m = std(['#2b7fb0', '#d8402f', '#f4f1ea', '#e5a531'][i], .25, { metalness: .2 }); mesh(rbox(1.6, .55, 3.7, .16), m, 0, .55, 0, g); mesh(rbox(1.4, .5, 1.9, .16), std('#27333c', .1), 0, .98, .1, g);
  for (const x of [-.75, .75]) for (const z of [-1.15, 1.15]) mesh(new T.CylinderGeometry(.31, .31, .2, 20), std('#1b1b1e', .8), x, .31, z, g).rotation.z = Math.PI / 2; roll(g, 7.3, -4 - i * 11.5, 46);
}
for (let i = 0; i < 5; i++) { // hydrants and mailboxes at the kerb
  const g = new T.Group(); if (i % 2) { const m = std('#d8402f', .4); mesh(new T.CylinderGeometry(.1, .12, .5, 16), m, 0, .25, 0, g); mesh(new T.SphereGeometry(.11, 16, 10), m, 0, .5, 0, g); mesh(new T.CylinderGeometry(.05, .05, .34, 12), m, 0, .34, 0, g).rotation.z = Math.PI / 2; }
  else { mesh(new T.BoxGeometry(.07, .95, .07), white, 0, .47, 0, g); mesh(rbox(.2, .22, .4, .08), std('#2b7fb0', .35), 0, 1.04, 0, g); } roll(g, 1.7, -3 - i * 9.3, 46.5);
}
['CAUTION:|ZOOMIES', 'SLOW DOWN|BLACKY', 'LOST:|ONE DINGLEBERRY', 'BLACKY|FOR MAYOR', 'BUTT|CROSSING', 'NO DINGLES|PAST HERE'].forEach((t, i) => { // yard signs
  const g = new T.Group(), y = i % 2, tex = canvasTex(512, 320, (c, w, h) => { c.fillStyle = y ? '#fffdf6' : '#ffc92e'; c.fillRect(0, 0, w, h); c.strokeStyle = c.fillStyle = '#14283a'; c.lineWidth = 14; c.strokeRect(16, 16, w - 32, h - 32); c.textAlign = 'center'; t.split('|').forEach((l, k) => { let f = 100; do c.font = `${f -= 4}px "Lilita One",Impact,sans-serif`; while (c.measureText(l).width > w - 80); c.fillText(l, w / 2, 142 + k * 108); }); });
  mesh(new T.BoxGeometry(.05, .8, .04), white, 0, .4, -.03, g); mesh(new T.BoxGeometry(.95, .6, .03), [white, white, white, white, std('#fff', .6, { map: tex }), white], 0, .85, 0, g); roll(g, -2.35, -6 - i * 7.7, 46.2); g.rotation.y = .22;
});
const gloveU = { value: 0 }, gloveC = { value: v3(.95, .11, .36) };
const orb = new T.Mesh(new T.CircleGeometry(2.6, 48), new T.MeshBasicMaterial({ fog: false })); orb.position.set(9, 26, -44); scene.add(orb);
const squirrel = new T.Group(); { // tiny agent of chaos
  const f = std('#a8562a', .9), c = std('#f3dcc0', .9), k = std('#0d0b0b', .15), e = (m, x, y, z, a, b, d) => { const o = mesh(blobGeo, m, x, y, z, squirrel); o.scale.set(a, b, d); return o; };
  e(f, 0, .15, 0, .075, .12, .08); e(c, 0, .14, .035, .05, .09, .06); e(f, 0, .3, .03, .062, .06, .068); e(f, 0, .22, -.12, .055, .16, .06); e(f, 0, .37, -.16, .07, .09, .08);
  for (const x of [-1, 1]) { e(f, x * .04, .365, .02, .016, .034, .014); e(k, x * .03, .315, .085, .012, .014, .01); e(f, x * .035, .17, .085, .018, .02, .04); } e(k, 0, .29, .098, .01, .008, .008); e(std('#7a4a26', .6), 0, .185, .125, .028, .032, .028); squirrel.visible = false; squirrel.scale.setScalar(1.35); scene.add(squirrel);
}
const gasTex = canvasTex(128, 128, g => { const k = g.createRadialGradient(64, 64, 4, 64, 64, 62); k.addColorStop(0, 'rgba(255,255,255,.75)'); k.addColorStop(.5, 'rgba(255,255,255,.34)'); k.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = k; g.fillRect(0, 0, 128, 128); });
const chase = { next: 13, on: 0 };
/* ---------- Dodging: three lanes, things to swerve round or jump ---------- */
const LANE = .8, me = { lane: 0, x: 0, v: 0, jump: 0, jv: 0, slide: 0, duck: 0, moved: 9 }, road = { next: 9, list: [] };
const OBST = { can: { say: 'Trash can!', low: 0, hit: 'Clang!' }, puddle: { say: 'Puddle!', low: 1, hit: 'Splash!' }, sprinkler: { say: 'Sprinkler!', low: 0, hit: 'Soaked!' }, cone: { say: 'Traffic cone!', low: 1, hit: 'Bonk!' }, line: { say: 'Laundry line!', all: 1, hit: 'Face full of undies!' } };
const water = new T.MeshPhysicalMaterial({ color: '#7fc4ea', roughness: .03, transparent: true, opacity: .75 });
const build = {
  can(g) { const m = std('#7d8a90', .35, { metalness: .7 }); mesh(new T.CylinderGeometry(.24, .2, .6, 22), m, 0, .3, 0, g); for (const y of [.12, .3, .48]) mesh(new T.TorusGeometry(.215 + y * .05, .012, 8, 28), m, 0, y, 0, g).rotation.x = Math.PI / 2; const l = mesh(new T.SphereGeometry(.26, 22, 8, 0, 7, 0, 1.2), m, .05, .5, 0, g); l.rotation.z = -.25; mesh(blobGeo, std('#d9ab74', .8), -.1, .62, .05, g).scale.setScalar(.08); mesh(blobGeo, std('#d8402f', .8), .03, .64, -.06, g).scale.setScalar(.07); },
  puddle(g) { for (const [x, z, q] of [[0, 0, .36], [.2, .16, .2], [-.22, -.1, .22]]) { const c = mesh(new T.CircleGeometry(q, 32), water, x, .012 + q * .01, z, g); c.rotation.x = -Math.PI / 2; c.scale.y = .8; } },
  sprinkler(g) { mesh(new T.CylinderGeometry(.03, .04, .14, 12), std('#2f7d4f', .5), 0, .07, 0, g); g.jets = new T.Group(); g.add(g.jets); for (let i = 0; i < 5; i++) { const c = new T.QuadraticBezierCurve3(v3(0, .14, 0), v3(.18, .95, 0), v3(.46, .05, 0)), j = mesh(new T.TubeGeometry(c, 16, .012, 6), water, 0, 0, 0, g.jets); j.rotation.y = i * 1.257; } },
  line(g) { // stretches across every lane, so the only way is under
    for (const x of [-1.75, 1.75]) mesh(new T.CylinderGeometry(.03, .035, 1.1, 10), white, x, .55, 0, g); const c = new T.QuadraticBezierCurve3(v3(-1.75, 1.05, 0), v3(0, .8, 0), v3(1.75, 1.05, 0)); mesh(new T.TubeGeometry(c, 24, .008, 6), white, 0, 0, 0, g);
    const u = new T.Shape(); u.moveTo(-.24, 0); u.lineTo(.24, 0); u.lineTo(.23, -.16); u.quadraticCurveTo(.09, -.18, .06, -.36); u.lineTo(-.06, -.36); u.quadraticCurveTo(-.09, -.18, -.23, -.16); u.closePath(); const ug = new T.ExtrudeGeometry(u, { depth: .012, bevelEnabled: true, bevelSize: .008, bevelThickness: .008, bevelSegments: 2 });
    ['#fffdf6', '#ff8fbf', '#ffc92e', '#7fa3b8', '#fffdf6'].forEach((k, i) => { const t = .14 + i * .18, p = c.getPoint(t), m = mesh(ug, std(k, .9, { side: T.DoubleSide }), p.x, p.y, -.006, g); for (let q = 0; q < 5; q++) { const h = mesh(new T.CircleGeometry(.022, 12), std(['#d8402f', '#fffdf6', '#d8402f', '#ffc92e', '#2b7fb0'][i], .8), -.13 + q * .065, -.06 - (q % 2) * .05, .024, m); h.castShadow = false; } });
  },
  cone(g) { const o = std('#f0702a', .6); mesh(new T.BoxGeometry(.3, .03, .3), o, 0, .015, 0, g); mesh(new T.CylinderGeometry(.022, .11, .34, 20), o, 0, .2, 0, g); mesh(new T.CylinderGeometry(.056, .082, .09, 20), white, 0, .21, 0, g).scale.setScalar(1.03); }
};
const obstacles = Object.keys(build).flatMap(type => [0, 1].map(() => { const g = new T.Group(); build[type](g); g.visible = false; world.add(g); return { g, type, on: false, lane: 0 }; }));
const place = (type, lane) => { const o = obstacles.find(q => q.type === type && !q.on); if (!o) return; o.on = true; o.past = o.leapt = false; o.lane = lane; o.g.position.set(OBST[type].all ? 0 : lane * LANE, TOP, -Math.max(9, run.v * 2.7)); road.list.push(o); };
const wipeRoad = () => { obstacles.forEach(o => { o.on = false; o.g.visible = false; }); road.list = []; };
const swerve = n => { if (mode === 'play') { if (law === 'mirror') n = -n; me.lane = clamp(me.lane + n, -1, 1); me.moved = 0; S.swish([n * .4, -.2, -.2]); } };
const jump = () => { if (mode === 'play' && me.jump <= 0) { me.jv = 2.35; me.slide = 0; me.moved = 0; S.hop(); } };
const slide = () => { if (mode === 'play') { me.slide = .75; me.jv = Math.min(me.jv, -2); me.moved = 0; S.swish([0, -.4, -.2]); } };
const dodge = (dt, d) => {
  const was = me.x; me.x += (me.lane * LANE - me.x) * (1 - Math.exp(-9 * dt)); me.v = dt > 0 ? (me.x - was) / dt : 0; world.position.x = -me.x;
  me.jv -= 6.6 * dt; me.jump = Math.max(0, me.jump + me.jv * dt); if (!me.jump) me.jv = Math.max(0, me.jv); me.slide -= dt; me.moved += dt; me.duck += ((me.slide > 0 ? .2 : 0) - me.duck) * (1 - Math.exp(-14 * dt)); EYE.y = 1.46 + me.jump - me.duck;
  for (const o of road.list) {
    const p = o.g.position, rule = OBST[o.type]; p.z += d; o.g.visible = p.z < .1; if (o.g.jets) o.g.jets.rotation.y += dt * 3;
    if (!o.leapt && p.z > DOG.z - .75) { o.leapt = true; if (rule.all || Math.abs(p.x - me.x - DOG.x) < .55) { dog.leapV = rule.all ? 3.1 : rule.low ? 1.7 : 2.6; if (o.type === 'puddle') S.splash(relPos(DOG)); } } // Blacky clears everything, naturally
    if (!o.past && p.z > -.32) {
      o.past = true; if (mode !== 'play') continue; const at = v3(p.x - me.x, TOP + .3, -.45);
      if (rule.all ? me.duck < .09 : Math.abs(p.x - me.x) < .42 && !(rule.low && me.jump > .1)) {
        G.crashes++; G.streak = 0; trauma = 1; run.hold = .85; run.want = .85; pop(at, rule.hit, 1); say(pick(['Look where you run!', 'I meant for you to do that.', 'Graceful.', 'Even I dodged that.'])); o.type === 'line' ? S.swish([0, 0, -.3]) : o.type === 'can' ? S.clang() : o.type === 'cone' ? S.knock([0, -.3, -.4]) : S.splash([0, -.3, -.4]); shed(at, 24, 1.5);
        if (o.type === 'puddle' || o.type === 'sprinkler') { const e = $('wet'); e.classList.remove('go'); void e.offsetWidth; e.classList.add('go'); }
      } else if (rule.all || Math.abs(p.x - me.x) < 1.2) { const near = me.moved < .5; G.dodged++; G.score += near ? 3 : 1; pop(at, near ? 'Close one! +3' : 'Dodged! +1', 1); if (near) S.shine([0, 0, -.5]); }
    }
    if (p.z > 1) { o.on = false; o.g.visible = false; }
  }
  road.list = road.list.filter(o => o.on);
  road.next -= dt; // keeps counting through other events, so obstacles never dry up
  if (mode === 'play' && road.next < 0 && !road.list.length && chase.on <= 0 && zoom.on <= 0 && evo.on <= 0 && fx.ball <= 0 && G.king !== 1 && run.gap < .3) {
    road.next = [8, 7, 6.2, 5.6][G.stage] * rnd(.8, 1.25); place(pick(Object.keys(OBST)), me.lane); // always aimed at the lane you are in
    if (G.stage > 1 && Math.random() < .5 && road.list[0]?.type !== 'line') place(pick(['can', 'puddle', 'sprinkler', 'cone']), me.lane ? 0 : pick([-1, 1]));
  }
};
/* ---------- Treat trails fill the zoomies meter ---------- */
const trail = { next: 5, left: 0, got: 0, list: [] }, zoom = { m: 0, on: 0, fly: 0 }, FULL = 20;
{ const m = std('#efc48a', .5, { emissive: '#ffb040', emissiveIntensity: .25 }), a = new T.CylinderGeometry(.026, .026, .15, 12).rotateZ(Math.PI / 2), b = new T.SphereGeometry(.042, 14, 10); for (let i = 0; i < 7; i++) { const g = new T.Group(); mesh(a, m, 0, 0, 0, g); for (const x of [-1, 1]) for (const y of [-1, 1]) mesh(b, m, x * .085, y * .03, 0, g); g.visible = false; world.add(g); trail.list.push(g); } }
const treats = (dt, d) => {
  trail.list.forEach((g, i) => {
    if (!g.visible) return; g.position.z += d; g.position.y = TOP + .24 + Math.sin(clock * 5 + i) * .03; g.rotation.y = clock * 3 + i * .4;
    if (g.position.z > -.55 && Math.abs(g.position.x - me.x) < .4) { g.visible = false; trail.got++; G.treats++; addZoom(.4); S.nom(trail.got); if (trail.got === 7) { G.score += 3; pop(v3(0, EYE.y - .1, -.6), 'Full trail! +3'); } } else if (g.position.z > .2) g.visible = false;
  });
  if (mode === 'play' && G.king !== 1 && chase.on <= 0 && fx.ball <= 0 && (trail.next -= dt) < 0) { trail.next = rnd(7, 11); trail.got = 0; const l = pick([-1, 0, 1].filter(q => q !== me.lane)); trail.list.forEach((g, i) => { g.visible = true; g.position.set(l * LANE, TOP + .24, -11 - i * .95); }); }
};
const addZoom = n => { if (zoom.on > 0 || evo.on > 0 || G.king === 1) return; zoom.m += n; if (zoom.m >= FULL) { zoom.m = 0; zoom.on = 8; zoom.fly = .3; G.zooms++; wipeRoad(); toast('Zoomies! Catch them all!'); say('ZOOOOOMIES!'); S.power([0, 0, -1]); S.bark([-.4, 0, -1.4]); } };
const zoomies = dt => { // he shakes, they fly; snatch them out of the air for +2 each and misses are free
  if (zoom.on > 0) {
    zoom.on -= dt; if (mode !== 'play') zoom.on = 0; zoom.fly -= dt; if (zoom.fly < 0 && zoom.on > .5) { const f = flies.find(b => b.state === 'off'); zoom.fly = rnd(.38, .6); if (f) { const w = Math.min(.55, halfW(.8) * .7); f.state = 'fly'; f.dress(0); f.age = 0; f.goal = 1; f.size = .3; f.r = .046; f.pos.set(DOG.x + rnd(-.15, .15), TOP + .55, DOG.z + .28); f.vel.set(rnd(-w, w) * .85, rnd(1.35, 1.75), rnd(.02, .16)); f.u.tips.value.forEach(t => t.set(9, 9, 9)); const h = Math.random(); f.u.tint.value.set(...(h < .25 ? [1.5, .4, .3, .7] : h < .5 ? [.3, .7, 1.5, .7] : h < .75 ? [1.5, 1, .2, .7] : [0, 0, 0, 0])); S.squeak(relPos(f.pos)); } }
  }
  for (const f of flies) if (f.state === 'fly') { f.vel.y -= 2.1 * dt; f.pos.addScaledVector(f.vel, dt); if (f.pos.y < TOP + .12) { f.state = 'gone'; f.goal = 0; shed(f.pos, 5, .5); } }
};
const flyAt = () => { let best = null, q = Math.max(44, innerHeight * .095); for (const f of flies) if (f.state === 'fly' || f.state === 'strike') { const p = project(f.pos), l = Math.hypot(p.x - (look.x + 1) / 2 * innerWidth, p.y - (1 - look.y) / 2 * innerHeight); if (l < q) { q = l; best = f; } } return best; };
/* ---------- Power-ups: float beside Blacky, grab them like a dingleberry ---------- */
const fx = { treat: 0, ball: 0, glove: 0 }, FX = { treat: [6, 'Treat', 'Treat! He slows right down'], ball: [4.5, 'Tennis ball', 'Ball! He stops to wiggle'], glove: [13, 'Gloves', 'Gloves on! Stinky pays +3'] };
const busy = () => evo.on > 0 || zoom.on > 0 || fx.treat > 0 || fx.ball > 0 || G.king === 1, item = { on: 0, next: 7, kind: 'treat', g: {}, pos: v3() };
{
  const mk = k => { const g = new T.Group(), gl = new T.Sprite(new T.SpriteMaterial({ map: gasTex, color: '#fff2a0', transparent: true, depthWrite: false, opacity: .8 })); gl.scale.setScalar(.25); gl.position.z = -.05; g.add(gl); g.visible = false; scene.add(g); item.g[k] = g; return g; };
  let g = mk('treat'), m = std('#e9c08a', .6); mesh(new T.CylinderGeometry(.013, .013, .07, 14), m, 0, 0, 0, g).rotation.z = Math.PI / 2; for (const x of [-1, 1]) for (const y of [-1, 1]) mesh(new T.SphereGeometry(.02, 16, 12), m, x * .04, y * .014, 0, g);
  g = mk('ball'); mesh(new T.SphereGeometry(.04, 28, 20), std('#cfe03a', .9), 0, 0, 0, g); for (const x of [-1, 1]) { const t = mesh(new T.TorusGeometry(.03, .0028, 8, 32), white, x * .025, 0, .008, g); t.rotation.y = x * 1.1; }
  g = mk('glove'); m = std('#ff5fa2', .3); mesh(rbox(.05, .05, .02, .01), m, 0, 0, 0, g); mesh(rbox(.056, .02, .024, .006), m, 0, -.036, 0, g); for (let i = 0; i < 4; i++) mesh(new T.CapsuleGeometry(.0062, .028, 4, 10), m, -.019 + i * .0127, .042 - Math.abs(i - 1.5) * .003, 0, g); const th = mesh(new T.CapsuleGeometry(.0068, .022, 4, 10), m, -.034, .006, 0, g); th.rotation.z = .75;
}
const items = dt => {
  for (const k in fx) fx[k] = Math.max(0, fx[k] - dt); if (law === 'scoop' && mode === 'play' && G.king !== 1) fx.glove = Math.max(.01, ROUND - 15 - G.time); gloveC.value.set(...(fx.glove > 0 ? [.95, .11, .36] : [1, .66, .1])); gloveU.value += ((fx.glove > 0 || (law === 'butter' && mode === 'play') ? 1 : 0) - gloveU.value) * (1 - Math.exp(-10 * dt));
  if (item.on > 0) {
    item.on -= dt; const w = Math.min(.5, halfW(.75) * .74); item.pos.set(item.side * w, EYE.y + .02 + Math.sin(clock * 3) * .02, -.75); const g = item.g[item.kind], q = Math.min(1, item.on * 4, (item.life - item.on) * 5); g.visible = item.on > 0; g.position.copy(item.pos); g.scale.setScalar(Math.max(.01, q * (1.15 + Math.sin(clock * 6) * .07))); g.rotation.y = Math.sin(clock * 2) * .5;
    if (mode !== 'play') { item.on = 0; g.visible = false; }
  } else if (mode === 'play' && G.king !== 1 && !busy() && chase.on <= 0 && (item.next -= dt) < 0) { item.next = rnd(11, 16); item.kind = pick(Object.keys(fx)); item.side = pick([-1, 1]); item.on = item.life = 4.5; S.shine([item.side * .5, 0, -.75]); }
};
const overItem = () => { if (item.on <= .1) return false; const q = project(item.pos); return Math.hypot(q.x - (look.x + 1) / 2 * innerWidth, q.y - (1 - look.y) / 2 * innerHeight) < Math.max(38, innerHeight * .085); };
const take = p => { const k = item.kind; item.on = 0; item.g[k].visible = false; fx[k] = FX[k][0]; toast(FX[k][2]); S.power(relPos(p)); shed(p, 20, 1); if (k === 'ball') S.bark(relPos(dog.head.getWorldPosition(v3()))); say({ treat: pick(['Ooh, snack.', 'Nom.']), ball: pick(['BALL! BALL! BALL!', 'Throw it!']), glove: pick(['Oh no. Gloves.', 'That seems serious.']) }[k]); };
const gas = Array.from({ length: 20 }, () => { const o = new T.Sprite(new T.SpriteMaterial({ map: gasTex, color: '#b9cf4e', transparent: true, depthWrite: false, opacity: 0 })); o.v = v3(); o.life = 0; o.visible = false; scene.add(o); return o; }); let gi = 0;
const toot = (p, n = 11) => { for (let i = 0; i < n; i++) { const o = gas[gi++ % 20]; o.position.copy(p); o.v.set(rnd(-.45, .45), rnd(-.1, .5), rnd(.3, 1.1)); o.life = o.max = rnd(.6, 1.15); o.visible = true; } S.toot(relPos(p)); };
const tmpC = new Color(), zone = dt => {
  const z = ZONES[G.stage], k = 1 - Math.exp(-1.7 * dt), to = (c, h) => c.lerp(tmpC.set(h), k);
  to(scene.background, z.sky); to(scene.fog.color, z.fog); to(sun.color, z.sun); to(LUM.value, z.lum); to(orb.material.color, z.orb); to(leafIM.material.emissive, z.glow);
  sun.intensity += (z.p - sun.intensity) * k; scene.environmentIntensity += (z.env - scene.environmentIntensity) * k; glass.emissiveIntensity += (z.win - glass.emissiveIntensity) * k; orb.position.y += (z.oy - orb.position.y) * k;
  for (const [m, q] of frosty) m.emissiveIntensity += (z.snow * q - m.emissiveIntensity) * k;
};
const gags = dt => {
  for (const o of gas) if (o.life > 0) { o.life -= dt; o.v.multiplyScalar(Math.exp(-1.8 * dt)); o.position.addScaledVector(o.v, dt); const u = 1 - o.life / o.max; o.scale.setScalar(.1 + u * .5); o.material.opacity = Math.max(0, (1 - u) * .55); o.visible = o.life > 0; }
  if (mode !== 'play') { squirrel.visible = false; chase.on = 0; return; }
  if (chase.on > 0) {
    chase.on -= dt; const u = 3.4 - chase.on, home = -Math.min(1.45, halfW(2.7) * .82); squirrel.visible = true;
    const inn = smooth(clamp(u / .5, 0, 1)), out = smooth(clamp((u - 2.9) / .5, 0, 1)); squirrel.position.set(lerp(-3.1, home, inn) - out * 1.8, TOP + Math.abs(Math.sin(u * 9)) * (u < .5 || out ? .16 : .035), -2.7); squirrel.rotation.y = out ? -1.5 : u < .5 ? 1.5 : .45 + Math.sin(u * 7) * .2;
    if (chase.on <= 0) { squirrel.visible = false; run.burst = Math.min(run.burst, 1.2); say(pick(['He got away.', 'I had him.', 'Where was I?'])); }
  } else if (!busy() && !road.list.length && (chase.next -= dt) < 0 && run.gap < .1) { chase.on = 3.4; chase.next = rnd(17, 25); toast('Squirrel! Double points'); say('SQUIRREL!'); S.bark(relPos(dog.head.getWorldPosition(v3()))); S.squeak([-1, -.3, -2]); }
};
const fence = new T.Group(); { // picket fence repeats exactly, so it only ever slides one gap
  const s = new T.Shape(); s.moveTo(-.045, 0); s.lineTo(.045, 0); s.lineTo(.045, .8); s.lineTo(0, .88); s.lineTo(-.045, .8); s.closePath();
  const im = new T.InstancedMesh(new T.ExtrudeGeometry(s, { depth: .02, bevelEnabled: false }).rotateY(Math.PI / 2), white, 260), m = new M4(); for (let i = 0; i < 260; i++) im.setMatrixAt(i, m.makeTranslation(0, 0, 3 - i * .18)); im.frustumCulled = false; fence.add(im);
  for (const y of [.25, .62]) mesh(new T.BoxGeometry(.03, .06, 48), white, -.02, y, -21, fence).castShadow = false; fence.position.set(-3.7, TOP, 0); world.add(fence);
}
// loose leaves: some drift past, the rest are kicked up from piles Blacky jumps through
const NL = 170, leafIM = new T.InstancedMesh(new T.CircleGeometry(1, 5), std('#fff', .85, { side: T.DoubleSide }), NL), leaves = Array.from({ length: NL }, () => ({ p: v3(rnd(-3, 3), TOP + rnd(0, 1.6), rnd(-14, 0)), v: v3(), r: rnd(0, 6), s: rnd(.018, .036) }));
leafIM.frustumCulled = false; world.add(leafIM); leaves.forEach((_, i) => leafIM.setColorAt(i, new Color(pick(LEAF)))); let li = 0;
const pile = new T.Group(); for (let i = 0; i < 90; i++) { const a = Math.random() * 7, q = Math.sqrt(Math.random()) * .4, m = new T.Mesh(leafIM.geometry, pick(leafMats)); m.position.set(Math.cos(a) * q, .015 + (.4 - q) * rnd(.05, .4), Math.sin(a) * q * .7); m.rotation.set(rnd(-1.9, -1.2), rnd(-.5, .5), rnd(0, 6)); m.scale.setScalar(rnd(.03, .05)); m.material.side = T.DoubleSide; m.receiveShadow = true; pile.add(m); }
pile.position.set(0, TOP, -30); world.add(pile);
const kick = (p, n) => { for (let i = 0; i < n; i++) { const l = leaves[li++ % NL]; l.p.copy(p); l.p.x += rnd(-.3, .3); l.p.y += rnd(0, .1); l.v.set(rnd(-1.3, 1.3), rnd(.9, 2.6), rnd(-2, .5)); } };
const street = dt => {
  zone(dt); gags(dt);
  const goal = mode === 'play' && (chase.on > 0 || fx.ball > 0) ? 0 : mode === 'play' ? PACE[G.stage] * (fx.treat > 0 ? .7 : 1) + run.gap * 1.2 : mode === 'end' ? 0 : 2.8; run.v += (goal - run.v) * (1 - Math.exp(-(chase.on > 0 ? 7 : 2.5) * dt)); const d = run.v * dt; run.dist += d; run.ph += d * 1.75; dodge(dt, d); treats(dt, d); items(dt); zoomies(dt); // one stride every ~3.6 m
  strips.forEach(([t, k]) => t.offset.y = (run.dist / k) % 1);
  for (const o of rolls) { let z = (o.z + run.dist) % o.span; if (z > 4) z -= o.span; o.g.position.z = z; } fence.position.z = run.dist % .18;
  const was = pile.position.z; pile.position.z += d; if (was < DOG.z && pile.position.z >= DOG.z) { kick(pile.position, 55); if (Math.abs(pile.position.x - me.x) < .6) dog.leapV = 1.5; if (ball.state === 'free') brain.hv = .9; S.crunch(relPos(pile.position)); }
  if (pile.position.z > 1) { pile.position.z = -rnd(18, 30); pile.position.x = rnd(-.15, .15); } pile.visible = pile.position.z < DOG.z + .15;
  leaves.forEach((l, i) => { l.v.y -= 2.4 * dt; l.v.multiplyScalar(Math.exp(-1.6 * dt)); l.p.addScaledVector(l.v, dt); l.p.z += d; l.p.x += Math.sin(l.r) * .25 * dt; l.r += dt * 4; if (l.p.y < TOP + .01) { l.p.y = TOP + .01; l.v.set(0, 0, 0); }
    if (l.p.z > .3) { l.p.set(rnd(-3, 3), TOP + rnd(.3, 2.4), rnd(-15, -8)); l.v.set(0, 0, 0); } leafDummy.position.copy(l.p); leafDummy.rotation.set(l.p.y > TOP + .02 ? l.r : -1.5, l.r * .6, l.r * .3); leafDummy.scale.setScalar(l.s); leafDummy.updateMatrix(); leafIM.setMatrixAt(i, leafDummy.matrix); }); leafIM.instanceMatrix.needsUpdate = true;
  const st = Math.floor(run.ph / Math.PI); if (st !== run.step) { run.step = st; if (run.v > .8) S.step(st % 2 ? -.12 : .12, mode === 'play' ? 1 : .5); }
  // Blacky sprints out of reach now and then; you close the gap again
  if (mode === 'play') { if (chase.on <= 0 && !busy()) run.burst -= dt; run.hold -= dt; if (run.burst < 0) { run.burst = [12, 11, 10, 9][G.stage] * rnd(.85, 1.2); run.hold = .7; run.want = .95; if (Math.random() < .6) { if (!G.bolts++) toast('Turbo toot!'); toot(v3(DOG.x, TOP + .42, DOG.z + .3)); say(pick(['Excuse me.', 'Turbo.', 'That was you.', 'Smell ya later!'])); } else { if (!G.bolts++) toast("He's bolting!"); say(pick(['Catch me!', 'Zoomies!', 'Bye!'])); S.bark(relPos(dog.head.getWorldPosition(v3()))); } } } else run.hold = 0;
  if (run.hold <= 0) run.want = 0; run.gap += (run.want - run.gap) * (1 - Math.exp(-(run.want ? 5 : 4.6) * dt));
};
const leafDummy = new T.Object3D(), FAR = .34; // beyond this gap a grab cannot reach

/* ---------- Fuzz: shell-rendered fur with spring lag and finger dents ---------- */
const SHELLS = 22, NOISE = `
float h1(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
vec3 h3(vec3 p){return vec3(h1(p),h1(p+17.3),h1(p+41.7));}
float vn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
return mix(mix(mix(h1(i),h1(i+vec3(1,0,0)),f.x),mix(h1(i+vec3(0,1,0)),h1(i+vec3(1,1,0)),f.x),f.y),mix(mix(h1(i+vec3(0,0,1)),h1(i+vec3(1,0,1)),f.x),mix(h1(i+vec3(0,1,1)),h1(i+vec3(1,1,1)),f.x),f.y),f.z);}`;
const fuzzGeo = new T.IcosahedronGeometry(1, 14), dirs = new Float32Array(SHELLS).map((_, i) => i / (SHELLS - 1));
const kit = { leg: new T.CylinderGeometry(.075, .075, .62, 8).translate(0, -.31, 0), shoe: new T.SphereGeometry(.2, 14, 10), dome: new T.SphereGeometry(1.1, 28, 12, 0, 7, 0, 1.12), brim: new T.CylinderGeometry(1.2, 1.24, .07, 32, 1), rib: new T.TorusGeometry(1.11, .07, 8, 20, 2.1).rotateZ(.52), pole: new T.CylinderGeometry(.06, .06, 1.9, 8), board: new T.BoxGeometry(3.3, 1.75, .08), skin: std('#c98f55', .8), red: std('#e8402f', .5), hat: std('#ffc414', .3), wood: std('#a9743f', .9) };
const hardHat = parent => { const g = new T.Group(); mesh(kit.dome, kit.hat, 0, 0, 0, g); mesh(kit.brim, kit.hat, 0, .49, .1, g); mesh(kit.rib, kit.hat, 0, 0, 0, g).rotation.y = Math.PI / 2; parent.add(g); return g; };
const SIGNS = [['HANDS', 'OFF'], ['FAIR', 'FLUFF'], ['NO PLUCK', 'NO PEACE'], ['WE WANT', 'DENTAL'], ['BUTTS ARE', 'HOMES']].map(([a, b], i) => { const t = canvasTex(330, 175, (c, w, h) => { c.fillStyle = '#fffdf6'; c.fillRect(0, 0, w, h); c.fillStyle = ['#d8402f', '#14283a', '#d8402f', '#2467a8', '#14283a'][i]; c.textAlign = 'center'; c.textBaseline = 'middle'; for (const [q, y] of [[a, .29], [b, .73]]) { let z = 84; do c.font = `900 ${z -= 2}px Arial, sans-serif`; while (c.measureText(q).width > w * .92); c.fillText(q, w / 2, h * y); } }); t.wrapS = t.wrapT = T.ClampToEdgeWrapping; t.repeat.set(1, 1); return std('#fff', .8, { map: t }); });
class Fuzz {
  constructor(shape = fuzzGeo) {
    this.pos = v3(0, 1.3, -.8); this.vel = v3(0, 0, 0); this.lag = v3(0, 0, 0); this.lagV = v3(0, 0, 0); this.r = .04; this.size = 0; this.goal = 1; this.squash = 0; this.sqV = 0; this.state = 'off';
    const geo = new T.InstancedBufferGeometry(); geo.index = shape.index; geo.setAttribute('position', shape.attributes.position); geo.setAttribute('shell', new T.InstancedBufferAttribute(dirs, 1)); geo.instanceCount = SHELLS;
    this.u = { lag: { value: v3(0, 0, 0) }, tips: { value: Array.from({ length: 6 }, () => v3(9, 9, 9)) }, L: { value: v3(-.6, .75, .35).normalize() }, sq: { value: 0 }, lum: LUM, tint: { value: new T.Vector4(0, 0, 0, 0) }, seed: { value: Math.random() * 9 } };
    this.g = new T.Group(); this.spin = new T.Group(); this.g.add(this.spin); scene.add(this.g);
    this.fur = new T.Mesh(geo, new T.ShaderMaterial({
      uniforms: this.u,
      vertexShader: `attribute float shell;uniform vec3 lag,tips[6];uniform float sq,seed;varying vec3 vD,vN;varying float vS;${NOISE}
      void main(){vec3 n=normalize(position);vD=n;vS=shell;float lump=vn(n*2.3+seed)*.5+vn(n*5.+seed)*.25;
      vec3 p=n*(.66+lump*.2+shell*(.34+lump*.34));p+=lag*shell*shell;p.y-=.06*shell*shell;
      p*=vec3(1.+sq*.35,1.-sq*.5,1.+sq*.35);
      for(int i=0;i<6;i++){vec3 d=p-tips[i];float l=length(d);p+=d/max(l,.001)*smoothstep(.62,0.,l)*.34;}
      vN=normalize(mat3(modelMatrix)*(n+lag*shell*.5));gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
      fragmentShader: `varying vec3 vD,vN;varying float vS;uniform vec3 L,lum;uniform vec4 tint;uniform float seed;${NOISE}
      void main(){vec3 n=normalize(vD);vec3 q=n+(vec3(vn(n*4.+3.),vn(n*4.+9.),vn(n*4.+21.))-.5)*vS*.55;q*=15.;
      vec3 c=floor(q);float best=9.;vec3 id=c;
      for(int x=0;x<2;x++)for(int y=0;y<2;y++)for(int z=0;z<2;z++){vec3 k=floor(q-.5)+vec3(x,y,z);vec3 h=h3(k);float d=length(k+.2+h*.6-q);if(d<best){best=d;id=k;}}
      float len=.45+.55*h1(id+5.);
      if(vS>.04&&(vS>len||best>.62*(1.-vS/len*.8)))discard;
      vec3 col=mix(vec3(.17,.075,.026),vec3(.86,.50,.22),pow(vS,.7));float r=h1(id+31.);
      col=mix(col,vec3(1.,.74,.42),step(.8,r)*vS);col=mix(col,vec3(.62,.70,.74),step(.965,r)*vS);col=mix(col,vec3(.75,.16,.1),step(.988,r));
      col=mix(col,tint.rgb*(.25+1.1*vS),tint.a);
      float d=clamp(dot(normalize(vN),L)*.6+.4,0.,1.);
      col*=(mix(vec3(.42,.5,.6),vec3(1.9,1.65,1.3),d*d))*(.35+.75*vS)*mix(lum,vec3(1.),.45);
      gl_FragColor=vec4(col,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }` }));
    this.fur.frustumCulled = false; this.spin.add(this.fur);
    const sh = new T.Mesh(new T.IcosahedronGeometry(.9, 2), new T.MeshBasicMaterial({ colorWrite: false, depthWrite: false })); sh.castShadow = true; this.g.add(sh);
    this.eyes = [-1, 1].map(s => {
      const e = new T.Group(); e.position.set(s * .33, .2, .8); this.g.add(e);
      const w = new T.Mesh(new T.SphereGeometry(.23, 20, 16), std('#fffdf8', .15)), p = new T.Mesh(new T.SphereGeometry(.135, 16, 12), std('#120c08', .08)); p.position.z = .13; e.add(w, p); e.p = p; return e;
    });
    this.crown = new T.Group(); this.crown.position.y = 1.02; this.crown.rotation.x = .12; this.crown.visible = false; this.g.add(this.crown); const gold = std('#ffc21f', .22, { metalness: .85 }); // for the Dingle King
    mesh(new T.CylinderGeometry(.44, .4, .2, 28, 1, true), Object.assign(gold, { side: T.DoubleSide }), 0, 0, 0, this.crown); for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2; mesh(new T.ConeGeometry(.13, .34, 4), gold, Math.sin(a) * .42, .24, Math.cos(a) * .42, this.crown); mesh(new T.SphereGeometry(.05, 10, 8), std('#d8402f', .2), Math.sin(a) * .43, .42, Math.cos(a) * .43, this.crown); }
    this.evo = 0; this.hat = false; this.grow = 0; this.legs = [-1, 1].map(s => { const l = new T.Group(); l.position.set(s * .36, -.72, .5); mesh(kit.leg, kit.skin, 0, 0, 0, l); mesh(kit.shoe, kit.red, 0, -.66, .1, l).scale.set(.95, .7, 1.45); this.g.add(l); return l; });
    this.helmet = hardHat(this.g); this.sign = new T.Group(); this.sign.position.set(.75, .2, .55); mesh(kit.pole, kit.wood, 0, .7, 0, this.sign); this.board = mesh(kit.board, SIGNS[0], -.3, 2.1, .06, this.sign); this.g.add(this.sign); this.sign.visible = false;
    this.blink = rnd(1, 3);
  }
  dress(evo, sign = null) { this.evo = evo; this.hat = evo > 1; this.sign.visible = sign !== null; if (sign !== null) this.board.material = SIGNS[sign]; }
  frame(dt, look) {
    const acc = this.lagV; // spring: fur trails the body
    const want = this.vel.clone().multiplyScalar(-.42).clampLength(0, .75);
    acc.addScaledVector(want.sub(this.lag), 260 * dt).multiplyScalar(Math.exp(-13 * dt)); this.lag.addScaledVector(acc, dt);
    this.sqV += (-this.squash * 420 - this.sqV * 14) * dt; this.squash += this.sqV * dt;
    this.size += (this.goal - this.size) * (1 - Math.exp(-16 * dt));
    this.g.visible = this.size > .02;
    this.g.position.copy(this.pos); this.g.scale.setScalar(this.r * this.size * 1.08);
    this.u.lag.value.copy(this.lag).applyQuaternion(this.spin.quaternion.clone().invert()); this.u.sq.value = clamp(this.squash, -.5, .8);
    this.spin.rotation.z -= this.vel.x * dt * 5; this.spin.rotation.x += this.vel.z * dt * 5;
    this.g.rotation.set(clamp(this.vel.y * -.15, -.3, .3), Math.atan2(cam.position.x - this.pos.x, cam.position.z - this.pos.z) + clamp(this.vel.x * .35, -.6, .6), clamp(-this.vel.x * .2, -.4, .4));
    this.blink -= dt; const b = this.blink < .1 && this.state !== 'held' ? .1 : 1; if (this.blink < 0) this.blink = rnd(.8, 3);
    this.grow += ((this.evo > 0 ? 1 : 0) - this.grow) * (1 - Math.exp(-9 * dt)); this.stride = (this.stride || 0) + dt * (this.state === 'held' ? 38 : 9 + this.vel.length() * 34);
    this.legs.forEach((l, i) => { l.visible = this.grow > .03; l.scale.setScalar(Math.max(.01, this.grow)); l.rotation.set(Math.sin(this.stride + i * Math.PI) * .75, 0, (i ? 1 : -1) * .16); }); this.helmet.visible = this.hat; this.sign.rotation.z = -.1 + Math.sin(this.stride * .5) * .13;
    const wide = this.state === 'held' ? 1.3 : 1;
    for (const e of this.eyes) { e.scale.set(wide, wide * b, wide); e.p.position.x = clamp(look.x, -1, 1) * .07; e.p.position.y = clamp(look.y, -1, 1) * .07; }
  }
}
/* ---------- The dog: Blacky, a black labradoodle seen from behind, built from furry ellipsoids ---------- */
const strands = (() => { const n = 256, d = new Uint8Array(n * n * 4); for (let y = 0; y < n; y += 2) for (let x = 0; x < n; x += 2) { const h = 40 + Math.random() * 215; for (const [a, b, k] of [[0, 0, 1], [1, 0, .8], [0, 1, .8], [1, 1, .5]]) { const i = ((y + b) * n + x + a) * 4; d[i] = h * k; d[i + 1] = Math.random() * 255; d[i + 3] = 255; } }
  const t = new T.DataTexture(d, n, n); t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t; })();
const DOG = v3(0, TOP, -1.08), dog = { leap: 0, leapV: 0, lane: 0, g: new T.Group(), hips: new T.Group(), tail: new T.Group(), head: new T.Group(), off: v3(), last: v3(), ph: 0, hop: 0, hopV: 0, swipe: 0, dir: 1, next: 2 };
dog.g.position.copy(DOG); dog.g.add(dog.hips, dog.head); dog.hips.add(dog.tail); scene.add(dog.g);
const FS = 16, furU = { lum: LUM, lag: { value: v3() }, dent: { value: new T.Vector4(9, 9, 9, .05) }, L: { value: v3(-.6, .75, .35).normalize() }, tex: { value: strands } };
const bigGeo = new T.IcosahedronGeometry(1, 22), smallGeo = new T.IcosahedronGeometry(1, 10), fs = new Float32Array(FS).map((_, i) => i / (FS - 1));
const COAT = '#1b1819', FLUFF = '#241e1d';
// plane [x,y,z,d]: fur turns to the lighter fluff where dot(xyz, part-local direction) + d > 0
const fur = (parent, [x, y, z], [a, b, c], len, plane = [0, 0, 0, -1], small) => {
  const src = small ? smallGeo : bigGeo, geo = new T.InstancedBufferGeometry(); geo.index = src.index; geo.setAttribute('position', src.attributes.position); geo.setAttribute('shell', new T.InstancedBufferAttribute(fs, 1)); geo.instanceCount = FS;
  const m = new T.Mesh(geo, new T.ShaderMaterial({
    uniforms: { ...furU, rad: { value: v3(a, b, c) }, len: { value: len }, plane: { value: new T.Vector4(...plane) }, c1: { value: new Color(COAT) }, c2: { value: new Color(FLUFF) } },
    vertexShader: `attribute float shell;uniform vec3 lag,rad;uniform vec4 dent;uniform float len;varying vec3 vD,vN;varying float vS,vC;${NOISE}
    void main(){vec3 d=position;vD=d;vS=shell;vec3 n=normalize(d/rad);vec3 cp=d*rad*62.+position.yzx*3.;vC=vn(cp)*.65+vn(cp*2.1)*.35;vec4 w=modelMatrix*vec4(d*rad+n*len*(shell*(.45+vC*1.1)+vC*.35),1.);
    w.xyz+=(vec3(0.,-.4,0.)+lag)*len*shell*shell;vec3 q=w.xyz-dent.xyz;float l=length(q);w.xyz+=q/max(l,.001)*smoothstep(dent.w*1.7,0.,l)*dent.w*.5*shell;
    vN=normalize(mat3(modelMatrix)*n);gl_Position=projectionMatrix*viewMatrix*w;}`,
    fragmentShader: `varying vec3 vD,vN;varying float vS,vC;uniform vec3 L,c1,c2,rad,lum;uniform vec4 plane;uniform sampler2D tex;
    void main(){vec3 d=normalize(vD);vec2 uv=d.z>-.2?d.xy/(1.+d.z):d.xy/(1.-d.z)+.37;uv*=max(rad.x,rad.y)*4.2;float a=vC*13.+vS*5.5;uv+=vec2(cos(a),sin(a))*vS*.016;
    vec4 t=texture2D(tex,uv),k=texture2D(tex,uv*.09);if(vS>.02&&t.r<vS*.9+.03)discard;
    float m=smoothstep(-.12,.12,dot(plane.xyz,d)+plane.w+(k.r-.5)*.3);vec3 col=mix(c1,c2,m)*(.82+.3*t.g)*(.42+.62*vS)*(.45+.95*vC);
    float l=clamp(dot(normalize(vN),L)*.62+.38,0.,1.);col*=mix(vec3(.6,.7,.9),vec3(2.1,1.95,1.75),l*l);col+=vec3(.13,.098,.078)*pow(l,3.)*vS*vS*smoothstep(.35,.8,vC)*(.4+.9*t.g);col*=lum;
    gl_FragColor=vec4(col,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    }` }));
  m.position.set(x, y, z); m.frustumCulled = false; m.raycast = () => {}; parent.add(m);
  const core = new T.Mesh(smallGeo, new T.MeshBasicMaterial({ colorWrite: false, depthWrite: false })); core.scale.set(a + len * .5, b + len * .5, c + len * .5); core.position.copy(m.position); core.castShadow = true; parent.add(core); return m;
};
const CHEEKS = [-1, 1].map(s => ({ x: s * .118, y: .385, z: 0, a: .185, b: .225, c: .23 }));
fur(dog.g, [-.06, .43, -.3], [.23, .22, .36], .04);
for (const c of CHEEKS) fur(dog.hips, [c.x, c.y, c.z], [c.a, c.b, c.c], .036, [0, -.75, .8, -.08]);
dog.legs = [];
for (const [z, up] of [[.02, dog.hips], [-.56, dog.g]]) for (const s of [-1, 1]) { // each leg swings from its hip or shoulder
  const l = new T.Group(); l.position.set(s * (z > 0 ? .15 : .12), .33, z); up.add(l); fur(l, [0, -.15, 0], [.068, .17, .08], .032, [0, -.5, .6, .35], 1); fur(l, [0, -.294, .035], [.06, .034, .078], .02, [0, 0, 0, 1], 1); l.phase = (z > 0 ? 0 : 2.4) + s * .35; dog.legs.push(l);
}
{ // tail pivots at its base; rotation.z sweeps it like a wiper
  dog.tail.position.set(0, .575, .15);
  for (let i = 0; i < 7; i++) { const u = i / 6; fur(dog.tail, [0, .03 + u * .235, .045 + Math.sin(u * 2.6) * .045], [.034 + Math.sin(u * 2.7) * .02, .045, .036 + Math.sin(u * 2.7) * .018], .024, [0, 0, 0, u > .7 ? 1 : -1], 1); }
}
{ // head looking back over its shoulder
  const h = dog.head; h.position.set(-.5, .66, -.36); h.rotation.y = .42; h.scale.setScalar(1.1);
  fur(dog.g, [-.3, .52, -.42], [.17, .16, .15], .035, undefined, 1);
  fur(dog.g, [-.4, .59, -.39], [.1, .1, .1], .032, undefined, 1);
  const col = mesh(new T.TorusGeometry(.136, .0125, 12, 56), std('#e8284f', .5), -.4, .59, -.39, dog.g); col.scale.z = 1.7; col.quaternion.setFromUnitVectors(v3(0, 0, 1), v3(-.2, .14, .06).normalize());
  fur(h, [0, 0, 0], [.1, .1, .1], .024, undefined, 1); // skull, then a tousled topknot, long bearded muzzle and brows
  for (const [x, y, z, q] of [[0, .1, .03, .05], [-.045, .09, .045, .034], [.05, .095, .03, .036], [.015, .125, .0, .036]]) fur(h, [x, y, z], [q, q * .7, q], .04, undefined, 1);
  fur(h, [0, -.032, .125], [.05, .044, .1], .017, [0, .5, .5, .15], 1); fur(h, [0, -.075, .135], [.046, .034, .078], .03, [0, 0, .6, -.3], 1);
  for (const s of [-1, 1]) fur(h, [s * .043, .056, .092], [.026, .012, .018], .016, undefined, 1);
  const blk = std('#0d0b0b', .22), nose = mesh(new T.SphereGeometry(.033, 24, 18), blk, 0, -.012, .238, h); nose.scale.set(1.2, .88, .75);
  for (const s of [-1, 1]) mesh(new T.SphereGeometry(.0085, 12, 10), std('#000', .9), s * .015, -.006, .0275, nose);
  for (const s of [-1, 1]) {
    const e = mesh(new T.SphereGeometry(.0195, 20, 16), std('#4a2812', .1), s * .049, .03, .108, h), pu = mesh(new T.SphereGeometry(.0115, 14, 12), blk, 0, 0, .0105, e); mesh(new T.SphereGeometry(.005, 8, 8), new T.MeshBasicMaterial({ color: '#fff' }), -.006, .008, .011, pu);
    const ear = fur(h, [s * .122, -.045, -.005], [.026, .125, .055], .036, [0, 0, 0, 1], 1); ear.rotation.z = s * .16; (dog.ears ||= []).push([ear, s]);
  }
  const tongue = mesh(smallGeo, std('#e2717b', .4), 0, -.118, .185, h); tongue.scale.set(.021, .036, .008); tongue.rotation.x = -.25; dog.tongue = tongue;
}
// height of the fur surface (world z) at dog-local x,y; null when off the rump
const rump = (x, y) => { let z = null; for (const c of CHEEKS) { const k = 1 - ((x - c.x) / c.a) ** 2 - ((y - c.y) / c.b) ** 2; if (k > 0) z = Math.max(z ?? -9, c.z + c.c * Math.sqrt(k)); } return z; };
const WIG = [[.01, 1.2], [.024, 1.6], [.038, 2.1], [.05, 2.7]]; // hip wiggle metres, Hz per stage
const dogFrame = dt => {
  const st = G.stage, d = dog, live = mode === 'play', [amp, hz] = !live ? [.012, 1] : zoom.on > 0 ? [.06, 4.2] : fx.ball > 0 ? [.05, 3] : fx.treat > 0 ? [.008, 1] : WIG[st]; d.ph += dt * hz * Math.PI * 2;
  const old = DOG.clone(), pace = clamp(run.v / 3.6, 0, 1.4), gal = run.ph * 1.0; // gallop
  d.leapV -= 5.5 * dt; d.leap = Math.max(0, d.leap + d.leapV * dt); if (!d.leap) d.leapV = Math.max(0, d.leapV); d.lane += dt * [.7, 1, 1.35, 1.75][st];
  DOG.x = (Math.sin(d.lane) * .7 + Math.sin(d.lane * 2.3) * .3) * Math.min(.17, halfW(.86) * .2) * (live ? 1 : .4) - clamp(me.v * .07, -.2, .2); DOG.y = TOP + Math.max(0, Math.sin(gal * 2)) * .035 * pace + d.leap; DOG.z = -1.08 - run.gap;
  d.g.position.copy(DOG); d.g.rotation.x = Math.sin(gal * 2 + .8) * .045 * pace; if (ball.state === 'free') ball.pos.add(DOG).sub(old);
  d.legs.forEach(l => l.rotation.x = Math.sin(gal * 2 + l.phase) * .75 * Math.min(1, pace) - (d.leap > .02 ? .35 : 0));
  d.hopV += (-d.hop * 260 - d.hopV * 9) * dt; d.hop += d.hopV * dt;
  d.off.set(Math.sin(d.ph) * amp, Math.abs(Math.sin(d.ph)) * amp * .35 + d.hop, 0); d.hips.position.copy(d.off); d.hips.rotation.z = 0;
  const vx = d.off.x - d.last.x; if (dt > 0) furU.lag.value.lerp(v3(-vx / dt * 2.2, -(d.off.y - d.last.y) / dt * 1.6, 0).clampLength(0, 1.3), 1 - Math.exp(-14 * dt));
  if (ball.state === 'free') { ball.pos.x += vx; ball.pos.y += d.off.y - d.last.y; } d.last.copy(d.off);
  // tail: wags upright, then sweeps down across the target zone
  if (chase.on > 0 || fx.treat > 0 || fx.ball > 0 || zoom.on > 0) d.next = Math.max(d.next, .6); // too busy staring to use the tail
  d.next -= dt; if (d.next < 0) { d.swipe = 1; d.dir = Math.random() < .5 ? -1 : 1; d.next = [3.6, 2.5, 1.8, 1.3][st] * rnd(.8, 1.3); if (live) S.swish(relPos(ball.pos)); }
  d.swipe = Math.max(0, d.swipe - dt / [.95, .85, .75, .65][st]);
  d.tail.rotation.z = Math.sin(d.ph * 2) * .42 * (1 - d.swipe) + d.dir * 3.7 * Math.sin(Math.PI * smooth(d.swipe)) ** 1.0; d.tail.rotation.x = .12 - .42 * Math.sin(Math.PI * d.swipe);
  // head: glances between you, the road and the sky, tilts, and bobs with the gallop; [turn, nod, tilt]
  const m = d.mood ||= { t: 0, to: [.42, 0, 0], v: [0, 0, 0] }; m.t -= dt;
  if (m.t < 0) { m.t = rnd(.6, 1.7); m.to = pick([[.42, .05, 0], [.5, .12, .38], [.35, .1, -.36], [-.75, 0, .05], [-1.25, .08, 0], [.95, .1, -.12], [.2, -.38, .1], [.45, .3, 0]]); }
  const hands = arms.find(a => a.state === 'lunge' || a.state === 'close'), aimAt = chase.on > 0 ? [-.55 + Math.sin(clock * 5) * .12, -.05, Math.sin(clock * 11) * .1] : hands ? [.62, .2, hands.side * -.2] : m.to; // whips round when you grab
  const R = ['y', 'x', 'z']; R.forEach((ax, k) => { m.v[k] += ((aimAt[k] - d.head.rotation[ax]) * 120 - m.v[k] * 13) * dt; d.head.rotation[ax] += m.v[k] * dt; });
  d.head.position.set(-.5 + Math.sin(gal) * .018 * pace, .66 + d.hop * .5 + Math.sin(gal * 2 + 1.2) * .03 * pace + Math.sin(clock * 9) * .002, -.36 + Math.cos(gal * 2) * .02 * pace);
  d.ears.forEach(([e, s]) => { e.rotation.z = s * (.16 + Math.max(0, Math.sin(gal * 2 + 2.4)) * .55 * pace + Math.abs(m.v[0]) * .06 + d.leap * 3); e.rotation.x = clamp(m.v[1] * -.08, -.4, .4); });
  d.tongue.rotation.z = Math.sin(gal * 2) * .35 * pace; d.tongue.scale.y = .034 + Math.sin(clock * 9) * .004;
  const b = furU.dent.value; if (ball.state === 'free') b.set(ball.pos.x, ball.pos.y, ball.pos.z, ball.r * 1.15); else b.w = Math.max(.001, b.w * Math.exp(-9 * dt));
};
const balls = [new Fuzz(), new Fuzz(), new Fuzz()]; let ball = balls[0];
const liteGeo = new T.IcosahedronGeometry(1, 7), flies = Array.from({ length: 5 }, () => new Fuzz(liteGeo));

/* ---------- Hands ---------- */
// One MIT-licensed rigged hand, re-expressed in its wrist frame (-Z fingers, +Y back of hand),
// subdivided twice for smooth silhouettes, then shaded with a procedural skin material.
const hand = (() => {
  const raw = Uint8Array.from(atob(window.HAND_GLB), c => c.charCodeAt(0)), dv = new DataView(raw.buffer), jl = dv.getUint32(12, true);
  const j = JSON.parse(new TextDecoder().decode(raw.subarray(20, 20 + jl))), bin = 28 + jl;
  const read = i => {
    const a = j.accessors[i], b = j.bufferViews[a.bufferView], n = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT4: 16 }[a.type], C = { 5121: Uint8Array, 5123: Uint16Array, 5125: Uint32Array, 5126: Float32Array }[a.componentType];
    const o = bin + (b.byteOffset || 0) + (a.byteOffset || 0), st = b.byteStride || n * C.BYTES_PER_ELEMENT, r = new C(a.count * n);
    for (let k = 0; k < a.count; k++) r.set(new C(raw.buffer.slice(o + k * st, o + k * st + n * C.BYTES_PER_ELEMENT)), k * n);
    if (C !== Float32Array && a.normalized) return Float32Array.from(r, x => x / (C === Uint8Array ? 255 : 65535)); return r;
  };
  const pr = j.meshes[0].primitives[0], at = pr.attributes, sk = j.skins[0], bi = read(sk.inverseBindMatrices);
  const names = sk.joints.map(i => j.nodes[i].name), bind = names.map((_, i) => new M4().fromArray(bi, i * 16).invert());
  const w0 = names.indexOf('wrist'), inv = bind[w0].clone().invert(); bind.forEach(m => m.premultiply(inv));
  const P = read(at.POSITION), N = read(at.NORMAL), J = read(at.JOINTS_0), W = read(at.WEIGHTS_0), nm = new T.Matrix3().getNormalMatrix(inv);
  // weld seams so subdivision stays closed
  let verts = [], map = new Map(), idx = [];
  const remap = Array.from({ length: P.length / 3 }, (_, i) => {
    const p = v3(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]), key = [p.x, p.y, p.z].map(x => Math.round(x * 5e4)).join(), n = v3(N[i * 3], N[i * 3 + 1], N[i * 3 + 2]).applyMatrix3(nm).normalize();
    if (map.has(key)) { verts[map.get(key)].n.add(n); return map.get(key); }
    const w = {}; for (let k = 0; k < 4; k++) if (W[i * 4 + k] > 0) w[J[i * 4 + k]] = (w[J[i * 4 + k]] || 0) + W[i * 4 + k];
    map.set(key, verts.length); verts.push({ p: p.applyMatrix4(inv), n, w }); return verts.length - 1;
  });
  verts.forEach(v => v.n.normalize());
  read(pr.indices).forEach(i => idx.push(remap[i]));
  for (let pass = 0; pass < 2; pass++) { // Phong tessellation: midpoints are pulled onto the neighbours' tangent planes
    const mids = new Map(), out = [], mid = (a, b) => {
      const k = a < b ? a * 1e6 + b : b * 1e6 + a; if (mids.has(k)) return mids.get(k);
      const A = verts[a], B = verts[b], m = A.p.clone().add(B.p).multiplyScalar(.5);
      const pa = m.clone().addScaledVector(A.n, A.p.clone().sub(m).dot(A.n)), pb = m.clone().addScaledVector(B.n, B.p.clone().sub(m).dot(B.n));
      const p = m.lerp(pa.add(pb).multiplyScalar(.5), .7), w = {}; for (const s of [A, B]) for (const q in s.w) w[q] = (w[q] || 0) + s.w[q] / 2;
      verts.push({ p, n: A.n.clone().add(B.n).normalize(), w }); mids.set(k, verts.length - 1); return verts.length - 1;
    };
    for (let i = 0; i < idx.length; i += 3) { const [a, b, c] = [idx[i], idx[i + 1], idx[i + 2]], x = mid(a, b), y = mid(b, c), z = mid(c, a); out.push(a, x, z, x, b, y, z, y, c, x, y, z); }
    idx = out;
  }
  const n = verts.length, pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), si = new Uint16Array(n * 4), sw = new Float32Array(n * 4), nail = new Float32Array(n * 3), skin = new Float32Array(n * 3);
  const fing = ['thumb', 'index-finger', 'middle-finger', 'ring-finger', 'pinky-finger'];
  const chains = fing.map((f, i) => (i ? ['metacarpal', 'phalanx-proximal', 'phalanx-intermediate', 'phalanx-distal', 'tip'] : ['metacarpal', 'phalanx-proximal', 'phalanx-distal', 'tip']).map(s => names.indexOf(f + '-' + s)));
  const ib = bind.map(m => m.clone().invert()), t = v3(), fingerOf = {}; chains.forEach((c, f) => c.forEach(b => fingerOf[b] = f));
  verts.forEach((v, i) => {
    const e = Object.entries(v.w).sort((a, b) => b[1] - a[1]).slice(0, 4), s = e.reduce((q, x) => q + x[1], 0);
    e.forEach((x, k) => { si[i * 4 + k] = +x[0]; sw[i * 4 + k] = x[1] / s; });
    const f = fingerOf[e[0][0]]; let red = 0, cr = 0, cz = 0;
    nail.set([1, 1, 1], i * 3);
    if (f !== undefined) {
      const c = chains[f], tip = c[c.length - 1], dist = c[c.length - 2];
      if (+e[0][0] === dist || +e[0][0] === tip) { t.copy(v.p).applyMatrix4(ib[tip]); t.toArray(nail, i * 3); red += .75 * smooth(clamp((.014 - t.z) / .022, 0, 1)); }
      c.slice(1, -1).forEach((b, k) => {
        t.copy(v.p).applyMatrix4(ib[b]); if (Math.abs(t.x) > .016 || Math.abs(t.y) > .02) return;
        red = Math.max(red, .7 * Math.exp(-((t.z / .009) ** 2)) * (t.y > -.002 ? 1 : .5));
        const m = Math.exp(-((t.z / .0065) ** 2)) * (k || f === 0 ? 1 : .35); if (m > cr) { cr = m; cz = t.z; }
      });
    }
    // extensor tendons fanning across the back of the hand
    let lift = 0; for (const c of chains.slice(1)) { t.copy(v.p).applyMatrix4(ib[c[0]]); const L = -v3().setFromMatrixPosition(bind[c[1]]).applyMatrix4(ib[c[0]]).z, a = clamp(-t.z / L, 0, 1); if (v.n.y > .3 && t.z < 0 && -t.z < L) lift = Math.max(lift, Math.exp(-((t.x / .0032) ** 2)) * Math.sin(a * Math.PI) * v.n.y); }
    v.p.addScaledVector(v.n, lift * .0011);
    skin.set([red, cr, cz], i * 3); v.p.toArray(pos, i * 3); v.n.toArray(nor, i * 3);
  });
  const g = new T.BufferGeometry(), A = (k, a, s) => g.setAttribute(k, new T.BufferAttribute(a, s));
  A('position', pos, 3); A('normal', nor, 3); A('skinIndex', si, 4); A('skinWeight', sw, 4); A('aNail', nail, 3); A('aSkin', skin, 3); g.setIndex(idx);
  const nb = g.attributes.normal.array.slice(); g.computeVertexNormals(); // keep authored look, add tendon relief
  for (let i = 0; i < nb.length; i++) g.attributes.normal.array[i] = lerp(nb[i], g.attributes.normal.array[i], .6);
  return { g, bind, names, chains, w0 };
})();
const skinMat = new T.MeshPhysicalMaterial({ color: '#fff', roughness: .5, sheen: .35, sheenRoughness: .5, sheenColor: new Color('#ff9a7a') });
skinMat.onBeforeCompile = s => {
  s.uniforms.glove = gloveU; s.uniforms.gloveC = gloveC;
  s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aNail,aSkin;varying vec3 vP,vNl,vSk;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvP=position;vNl=aNail;vSk=aSkin;');
  s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
  varying vec3 vP,vNl,vSk;uniform float glove;uniform vec3 gloveC;${NOISE}
  float gNail,gH;
  vec3 bumpN(vec3 p,vec3 N,float h){vec3 a=dFdx(p),b=dFdy(p),r=cross(b,N),q=cross(N,a);float d=dot(a,r);vec3 g=sign(d)*(dFdx(h)*r+dFdy(h)*q);return normalize(abs(d)*N-g);}
  float cells(vec3 p){vec3 i=floor(p),f=fract(p);float a=9.,b=9.;for(int x=-1;x<2;x++)for(int y=-1;y<2;y++)for(int z=-1;z<2;z++){vec3 g=vec3(x,y,z);float d=length(g+h3(i+g)-f);if(d<a){b=a;a=d;}else if(d<b)b=d;}return b-a;}`)
  .replace('#include <color_fragment>', `
  float blot=vn(vP*55.)*.6+vn(vP*140.)*.4,fine=vn(vP*900.),px=length(fwidth(vP));
  vec3 base=mix(vec3(.60,.335,.205),vec3(.70,.43,.285),blot);
  base=mix(base,vec3(.70,.27,.185),clamp(vSk.x*.62,0.,.7));
  float vein=1.-smoothstep(.0,.09,abs(vn(vP*vec3(75.,30.,34.)+4.)-.5));base=mix(base,vec3(.43,.33,.29),vein*.13*step(.01,-vP.z)*(1.-vSk.x));
  base*=.94+.1*fine;base=mix(base,vec3(.42,.2,.11),smoothstep(.77,.86,vn(vP*330.+7.))*.22);
  float wr=vSk.y*(.5+.5*cos(vSk.z*2300.+vn(vP*260.)*3.2));base*=1.-.2*wr;
  float hw=.0062,el=pow(abs(vNl.x)/hw,2.6)+pow(abs(vNl.z-.0005)/.0082,2.6);
  float on=step(.0012,vNl.y)*step(vNl.y,.03);gNail=on*(1.-smoothstep(.88,1.,el));float rim=on*smoothstep(.6,.95,el)*(1.-smoothstep(1.,1.5,el));
  vec3 nc=mix(vec3(.80,.50,.40),vec3(.86,.68,.58),smoothstep(.0035,.006,vNl.z));nc=mix(nc,vec3(.9,.82,.72),smoothstep(-.0052,-.0064,vNl.z));
  base=mix(base,base*.72,rim);base=mix(base,nc,gNail);
  float lines=smoothstep(.02,.22,cells(vP*620.))*smoothstep(.0009,.0002,px);
  gH=(1.-gNail)*(lines*.00006+vn(vP*210.)*.00012-wr*.00032+vein*.00016)+gNail*.00055-rim*.0002;
  gNail*=1.-glove;gH*=1.-glove*.75;diffuseColor.rgb=mix(base,gloveC,glove);`)
  .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mix(.47+.16*vn(vP*420.),.2,max(gNail,glove*.8));')
  .replace('#include <normal_fragment_maps>', 'normal=bumpN(-vViewPosition,normal,gH);')
  .replace('#include <opaque_fragment>', `float fr=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),2.6);
  outgoingLight+=diffuseColor.rgb*vec3(1.,.30,.17)*fr*.55+diffuseColor.rgb*vec3(.10,.028,.016); // cheap light bleed through skin
  #include <opaque_fragment>`);
};
const watch = (() => {
  const c = document.createElement('canvas'); c.width = 288; c.height = 216; const g = c.getContext('2d'), tex = new T.CanvasTexture(c); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 8;
  let last = '';
  const seg = { 0: 'abcdef', 1: 'bc', 2: 'abged', 3: 'abgcd', 4: 'fgbc', 5: 'afgcd', 6: 'afgedc', 7: 'abc', 8: 'abcdefg', 9: 'abfgcd' };
  const digit = (d, x, y, w, h, col) => {
    const t = w * .19, H = h / 2, R = { a: [t * .6, 0, w - t * 1.2, t], g: [t * .6, H - t / 2, w - t * 1.2, t], d: [t * .6, h - t, w - t * 1.2, t], f: [0, t * .6, t, H - t * .9], b: [w - t, t * .6, t, H - t * .9], e: [0, H + t * .3, t, H - t * .9], c: [w - t, H + t * .3, t, H - t * .9] };
    for (const k in R) { g.fillStyle = seg[d].includes(k) ? col : 'rgba(20,30,20,.06)'; const [a, b, q, r] = R[k]; g.fillRect(x + a, y + b, q, r); }
  };
  return {
    tex, draw(sec, stage, flash) {
      const s = Math.floor(sec / 60) + String(sec % 60).padStart(2, '0'), key = s + stage + flash; if (key === last) return; last = key;
      g.fillStyle = flash ? '#ffd34a' : '#b9c7a6'; g.fillRect(0, 0, 288, 216); const col = '#141d16';
      digit(s[0], 6, 22, 76, 140, col); digit(s[1], 112, 22, 76, 140, col); digit(s[2], 202, 22, 76, 140, col); g.fillRect(90, 60, 13, 15); g.fillStyle = col; g.fillRect(90, 60, 13, 15); g.fillRect(90, 110, 13, 15);
      for (let i = 0; i < 4; i++) { g.fillStyle = i <= stage ? col : 'rgba(20,30,20,.12)'; g.fillRect(34 + i * 57, 182, 49, 16); }
      tex.needsUpdate = true;
    }
  };
})();
// [spread, joint1, joint2, joint3] in radians per finger; thumb first
const POSE = {
  rest:  [[.1, .1, .25, 0], [-.05, .42, .5, .3], [0, .5, .56, .32], [.04, .56, .6, .35], [.1, .6, .6, .35]],
  reach: [[.5, -.25, -.05, 0], [-.14, .06, .2, .12], [-.02, .02, .2, .12], [.1, .06, .22, .14], [.24, .1, .25, .16]],
  grip:  [[-.1, .5, .55, 0], [-.05, .82, .8, .5], [0, .88, .84, .5], [.03, .95, .86, .5], [.06, 1.0, .85, .5]],
  empty: [[-.1, .55, .7, 0], [-.03, 1.1, 1.25, .75], [0, 1.2, 1.3, .8], [.02, 1.25, 1.3, .8], [.04, 1.25, 1.25, .8]]
};
const GRIP = v3(-.016, -.05, -.088);
class Arm {
  constructor(side) {
    this.side = side; this.mirror = new T.Group(); this.mirror.scale.x = side; scene.add(this.mirror); // left hand = mirrored right
    this.g = new T.Group(); this.mirror.add(this.g); this.wristG = new T.Group(); this.g.add(this.wristG);
    this.bones = hand.names.map(() => new T.Bone()); const root = this.bones[hand.w0]; this.wristG.add(root);
    this.base = {};
    for (const c of hand.chains) c.forEach((b, k) => {
      const p = k ? c[k - 1] : hand.w0; this.bones[p].add(this.bones[b]);
      const m = hand.bind[p].clone().invert().multiply(hand.bind[b]); m.decompose(this.bones[b].position, this.bones[b].quaternion, this.bones[b].scale); this.base[b] = this.bones[b].quaternion.clone();
    });
    this.skin = new T.SkinnedMesh(hand.g, skinMat); this.skin.castShadow = this.skin.receiveShadow = true; this.skin.frustumCulled = false; this.wristG.add(this.skin);
    this.skin.bind(new T.Skeleton(this.bones, hand.bind.map(m => m.clone().invert())), new M4());
    this.tube([[.012, .0265, .0185], [.03, .0275, .0195], [.06, .029, .022], [.12, .034, .029]], skinMat, true);
    const cloth = new T.MeshStandardMaterial({ color: '#e9b23c', roughness: .95, bumpMap: terry, bumpScale: 2 }), rib = new T.MeshStandardMaterial({ color: '#d99f2b', roughness: .95, bumpMap: knit, bumpScale: 6 });
    const c0 = side < 0 ? .062 : .016;
    this.tube([[c0, .029, .0225], [c0 - .003, .032, .0255], [c0 + .002, .0355, .029], [c0 + .025, .0365, .030], [c0 + .05, .036, .030], [c0 + .056, .038, .032]], rib, false, 5);
    this.tube([[c0 + .05, .036, .030], [c0 + .056, .045, .038], [c0 + .075, .049, .042], [c0 + .15, .050, .045], [c0 + .3, .058, .055], [c0 + .6, .07, .068], [c0 + 1.5, .09, .09]], cloth, false, 3, .004);
    if (side < 0) this.addWatch();
    this.pos = v3(.2, 1.2, -.4); this.vel = v3(0, 0, 0); this.elbow = v3(.3, 1, 0); this.roll = 0; this.bend = 0;
    this.cur = POSE.rest.map(f => f.slice()); this.curV = POSE.rest.map(() => [0, 0, 0, 0]);
    this.state = 'idle'; this.t = 0; this.seed = Math.random() * 99; this.q = new Q();
  }
  tube(rings, mat, skin, rep = 1, wrinkle = 0) {
    const S = 48, p = [], uv = [], id = []; const pts = [];
    if (wrinkle) for (let i = 0; i < rings.length - 1; i++) for (let k = 0; k < 7; k++) pts.push(rings[i].map((v, q) => lerp(v, rings[i + 1][q], k / 7))); else pts.push(...rings);
    pts.forEach(([z, a, b], i) => { for (let k = 0; k <= S; k++) { const t = k / S * Math.PI * 2, w = 1 + (wrinkle && i > 4 ? wrinkle * 9 * Math.sin(z * 150 + Math.sin(t * 2) * 2.2) + wrinkle * 6 * Math.sin(z * 63 + t * 3) : 0); p.push(Math.cos(t) * a * w, Math.sin(t) * b * w - .002, z); uv.push(k / S * rep, z * 7); } });
    for (let i = 0; i < pts.length - 1; i++) for (let k = 0; k < S; k++) { const a = i * (S + 1) + k, b = a + S + 1; id.push(a, a + 1, b, b, a + 1, b + 1); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(id); g.computeVertexNormals();
    if (skin) { const n = p.length; g.setAttribute('aNail', new T.Float32BufferAttribute(new Float32Array(n).fill(1), 3)); g.setAttribute('aSkin', new T.Float32BufferAttribute(new Float32Array(n), 3)); }
    mat.side = skin ? T.FrontSide : T.DoubleSide; return mesh(g, mat, 0, 0, 0, this.g);
  }
  addWatch() {
    const w = new T.Group(); w.position.set(0, .0235, .036); w.scale.x = -1; this.g.add(w);
    const black = std('#1b1d20', .42), steel = std('#aeb4b8', .25, { metalness: .9 });
    const flat = (geo, m, y) => { const o = mesh(geo, m, 0, y, 0, w); o.rotation.x = -Math.PI / 2; return o; };
    flat(rbox(.047, .042, .009, .008), black, .002); flat(rbox(.041, .035, .004, .006), steel, .0068); flat(rbox(.0385, .0325, .004, .005), black, .0074);
    const face = new T.Mesh(new T.PlaneGeometry(.033, .0248), new T.MeshStandardMaterial({ map: watch.tex, emissiveMap: watch.tex, emissive: '#fff', emissiveIntensity: .45, roughness: .25 })); face.rotation.x = -Math.PI / 2; face.position.y = .0108; w.add(face);
    for (const s of [-1, 1]) for (const z of [-.009, .009]) { const b = mesh(new T.CylinderGeometry(.0022, .0022, .004, 10), steel, s * .025, .002, z, w); b.rotation.z = Math.PI / 2; }
    const strap = this.tube([[.024, .0285, .0205], [.0245, .0305, .0225], [.0475, .031, .023], [.048, .029, .021]], std('#1b1d20', .6)); strap.position.y = .0015;
  }
  // orient from elbow to wrist, all in mirrored (right-hand) space
  solve(wrist) {
    const z = this.elbow.clone().sub(wrist).normalize(), y = v3(0, 1, 0); y.addScaledVector(z, -y.dot(z)).normalize(); const x = v3().crossVectors(y, z);
    return new Q().setFromRotationMatrix(new M4().makeBasis(x, y, z)).multiply(new Q().setFromAxisAngle(v3(0, 0, 1), this.roll));
  }
  gripFor(target) { // wrist position that puts the grip point on the target
    const g = GRIP.clone().applyAxisAngle(v3(1, 0, 0), this.bend), w = target.clone(); w.z += .1;
    for (let i = 0; i < 4; i++) w.copy(target).sub(g.clone().applyQuaternion(this.solve(w))); return w;
  }
  gripWorld() { return this.wristG.localToWorld(GRIP.clone()); }
  lunge(target) { this.state = 'lunge'; this.t = 0; this.from = this.pos.clone(); this.target = target.clone(); this.target.x *= this.side; }
  frame(dt, time, nerves) {
    this.t += dt; const s = this.state, W = halfW(.46), wide = Math.min(.215, W * (this.side < 0 ? .5 : .62));
    const rest = v3(wide, cam.aspect < 1 ? -.18 : -.135, -.43).applyAxisAngle(v3(1, 0, 0), PITCH).add(EYE);
    rest.x += look.yaw * -.06 * this.side; rest.y += look.pitch * .05;
    const n = .0011 + nerves * .0022, a = time + this.seed; // breathing sway plus adrenaline tremor
    rest.y += Math.sin(a * 1.9) * .004 + Math.sin(a * 53) * n * .5; rest.x += Math.sin(a * 1.3) * .003 + Math.sin(a * 61) * n * .5;
    const pump = Math.sin(run.ph + (this.side < 0 ? 0 : Math.PI)) * Math.min(1, run.v / 4) * (calm ? .3 : 1); rest.y += pump * .02; rest.z -= pump * .035; // arms pump as you run
  let pose = POSE.rest, roll = this.side < 0 ? -.12 : -.4, bend = this.side < 0 ? .18 : .3, elbow = v3(this.side < 0 ? wide + .035 : wide + .13, -.4, -.12).add(EYE), stiff = 95, damp = 15, k = 420;
    if (s === 'lunge' || s === 'close') {
      const tx = this.target.x, ty = this.target.y; roll = -.45; bend = .12; pose = s === 'lunge' ? POSE.reach : this.hit ? POSE.grip : POSE.empty; k = s === 'lunge' ? 900 : this.hit ? 2600 : 1100;
      elbow = v3(clamp(tx + .16, .1, .6), lerp(EYE.y - .42, ty - .28, .6), -.32);
    }
    if (s === 'hold') { pose = POSE.grip; k = 1600; roll = -.5; bend = .15; }
    if (s === 'back') { pose = this.t < .1 ? POSE.empty : this.t < .22 ? POSE.reach : POSE.rest; stiff = 130; damp = 14; }
    const f = 1 - Math.exp(-(s === 'lunge' ? 42 : 13) * dt); this.roll += (roll - this.roll) * f; this.bend += (bend - this.bend) * f; this.elbow.lerp(elbow, f);
    if (s === 'lunge') {
      const u = clamp(this.t / REACH, 0, 1), to = this.gripFor(this.target), old = this.pos.clone();
      this.pos.lerpVectors(this.from, to, u * u * (2.2 - 1.2 * u)); this.pos.y += Math.sin(u * Math.PI) * .018; if (dt > 0) this.vel.copy(this.pos).sub(old).divideScalar(dt).clampLength(0, 5);
    } else if (s === 'close' && this.hit) this.pos.lerp(this.gripFor(this.target), 1 - Math.exp(-30 * dt));
    else { // spring home; a miss keeps its momentum so the arm swings through before recovering
      const goal = s === 'hold' ? rest.clone().add(v3(-wide * .42, .075, -.05)) : rest; if (s === 'close') { stiff = 0; damp = 9; }
      this.vel.addScaledVector(goal.sub(this.pos), stiff * dt).multiplyScalar(Math.exp(-damp * dt)); this.pos.addScaledVector(this.vel, dt);
    }
    if (s === 'close' && this.t > (this.hit ? .09 : .12)) { this.state = this.hit ? 'hold' : 'back'; this.t = 0; }
    if (s === 'hold' && this.t > .34) { this.state = 'back'; this.t = 0; }
    if (s === 'back' && this.t > .2) { this.state = 'idle'; this.t = 0; }
    this.g.position.copy(this.pos); this.g.quaternion.copy(this.solve(this.pos)); this.wristG.rotation.x = this.bend;
    hand.chains.forEach((c, i) => {
      const P = pose[i], C = this.cur[i], V = this.curV[i], kk = k * (1 - i * .07), d = 2 * Math.sqrt(kk) * .8;
      for (let q = 0; q < 4; q++) { V[q] += ((P[q] - C[q]) * kk - V[q] * d) * dt; C[q] += V[q] * dt; }
      const tw = Math.sin(a * (1.1 + i * .37) + i) * .035 + Math.sin(a * 47 + i * 2) * nerves * .012;
      c.slice(i ? 1 : 0, -1).forEach((b, q) => this.bones[b].quaternion.copy(this.base[b]).multiply(new Q().setFromEuler(new T.Euler(-(C[q + 1] + tw), q ? 0 : -C[0], 0))));
    });
    this.mirror.updateMatrixWorld(true);
  }
  tips() { return [...hand.chains.map(c => this.bones[c[c.length - 1]].getWorldPosition(v3())), this.wristG.localToWorld(v3(0, -.012, -.075))]; }
}

/* ---------- Colonel Mittens: the rival who rides Blacky and steals with a stretchy arm ---------- */
const cat = { g: new T.Group(), head: new T.Group(), arm: new T.Group(), state: 'away', t: 0, next: 9, loot: null, paw: v3(), y: 0, spin: 0, tail: [] };
{
  const g = cat.g, h = cat.head, tint = (m, a, b) => { m.material.uniforms.c1.value.set(a); m.material.uniforms.c2.value.set(b); return m; }, O = '#d9782a', C = '#fbe6c8', blk = std('#120e0c', .15), cream = std(C, .8), felt = std('#8a5a33', .85);
  dog.hips.add(g); g.add(h); g.visible = false;
  tint(fur(g, [.045, -.045, -.07], [.068, .075, .09], .014, undefined, 1), O, C); tint(fur(h, [0, 0, 0], [.066, .057, .055], .011, [0, -.7, .7, -.35], 1), O, C);
  for (const x of [-1, 1]) {
    const ear = mesh(new T.ConeGeometry(.024, .05, 4), std(O, .9), x * .042, .055, 0, h); ear.rotation.z = -x * .35; const e = mesh(new T.SphereGeometry(.0165, 18, 14), std('#b8dc3c', .1), x * .026, .01, .05, h); mesh(new T.SphereGeometry(.0105, 12, 10), blk, 0, 0, .0085, e).scale.set(.42, 1.1, .8);
    const lid = mesh(new T.SphereGeometry(.0185, 16, 8, 0, 7, 0, 1.15), std(O, .9), x * .026, .012, .0495, h); lid.rotation.set(.25, 0, x * .3); // permanently unimpressed
    mesh(new T.SphereGeometry(.0145, 14, 10), cream, x * .011, -.018, .062, h); for (const k of [-1, 0, 1]) { const w = mesh(new T.CylinderGeometry(.0007, .0007, .06, 4), cream, x * .045, -.016 + k * .007, .064, h); w.rotation.z = Math.PI / 2 + x * k * .2; }
    mesh(smallGeo, cream, x * .05, -.06, .045, g).scale.set(.02, .015, .024);
  }
  mesh(new T.SphereGeometry(.0065, 10, 8), std('#e2717b', .3), 0, -.006, .074, h);
  const hat = cat.hat = new T.Group(); hat.position.set(0, .05, 0); hat.rotation.set(-.08, 0, -.14); h.add(hat); const brim = mesh(new T.CylinderGeometry(.088, .088, .005, 32), felt, 0, 0, 0, hat), bp = brim.geometry.attributes.position; for (let i = 0; i < bp.count; i++) bp.setY(i, bp.getY(i) + (bp.getX(i) / .088) ** 2 * .024); brim.geometry.computeVertexNormals();
  mesh(new T.CylinderGeometry(.034, .046, .05, 24), felt, 0, .026, 0, hat); mesh(new T.CylinderGeometry(.0465, .047, .011, 24), std('#d8402f', .6), 0, .008, 0, hat); mesh(new T.CylinderGeometry(.012, .012, .005, 5), std('#ffc92e', .2, { metalness: .8 }), 0, .022, .043, hat).rotation.x = Math.PI / 2;
  for (let i = 0; i < 7; i++) { const t = mesh(smallGeo, i % 2 ? std('#b85c1c', .9) : std(O, .9), 0, 0, 0, g); t.scale.setScalar(.019 - i * .0008); cat.tail.push(t); }
  const sleeve = canvasTex(8, 128, (c, w, q) => { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? O : '#b85c1c'; c.fillRect(0, i * q / 8, w, q / 8); } }); cat.limb = mesh(new T.CylinderGeometry(.013, .016, 1, 14), std('#fff', .85, { map: sleeve }), 0, 0, 0, cat.arm); cat.mitt = mesh(smallGeo, cream, 0, 0, 0, cat.arm); cat.mitt.scale.set(.03, .026, .03); cat.arm.visible = false; scene.add(cat.arm);
}
const catHead = () => cat.head.getWorldPosition(v3()), DUEL = 15;
const catSay = m => { say(m, 1.9); cat.talk = 1.9; };
const overCat = () => { if (!['idle', 'reach', 'carry'].includes(cat.state)) return false; const q = project(catHead()); return Math.hypot(q.x - (look.x + 1) / 2 * innerWidth, q.y - (1 - look.y) / 2 * innerHeight) < Math.max(40, innerHeight * .085); };
const boop = a => { // he can only be knocked off while his arm is out
  G.tries--; const p = catHead(); if (cat.state === 'idle') { pop(p, 'Blocked!', 1); catSay(pick(['Pathetic.', 'I have nine of these.', 'Touch the hat again. I dare you.'])); cat.duck = .5; S.meow(relPos(p), .7); return; }
  const back = cat.state === 'carry'; a.hit = true; G.duel++; const m = back ? 4 : 2; G.score += m; if (back) { G.stolen = Math.max(0, G.stolen - 1); if (cat.loot) { cat.loot.state = 'gone'; cat.loot.goal = 0; } }
  cat.loot = null; cat.state = 'fall'; cat.t = 0; cat.next = rnd(6, 9); trauma = Math.max(trauma, .5); pop(p, (back ? 'Stolen back! +' : 'Boop! +') + m); shed(p, 20, 1.1); S.meow(relPos(p), 1.7); S.knock(relPos(p)); catSay(pick(['MRROWW!', 'My hat!', 'You have made an enemy.', 'I meant to do that.'])); addZoom(1);
};
const catFrame = dt => {
  const c = cat, live = mode === 'play'; c.t += dt; c.next -= dt; c.talk = Math.max(0, (c.talk || 0) - dt); c.duck = Math.max(0, (c.duck || 0) - dt);
  const x = Math.min(.29, halfW(.95) * (cam.aspect < 1 ? .6 : .68)), y = .51, z = (rump(x * .92, y) ?? .02) + .06, hold = zoom.on > 0 || evo.on > 0 || fx.ball > 0 || G.king === 1 || run.gap > .3;
  if (!live || G.king === 1) { if (c.state !== 'away' && c.state !== 'fall') { c.state = 'fall'; c.t = 0; if (c.loot) { c.loot.state = 'gone'; c.loot.goal = 0; c.loot = null; } if (live) catSay('A king? I know when to leave.'); } }
  else if (c.state === 'away' && c.next < 0 && !hold) { c.state = 'drop'; c.t = 0; S.meow([.3, .3, -1], 1); if (!c.met) { c.met = 1; toast('Colonel Mittens joins the chase!'); } catSay(pick(['Giddy up, hound.', 'This is my butt now.', 'Yeehaw, or whatever.', 'I require the dingles.'])); }
  else if (c.state === 'drop' && c.t > .45) { c.state = 'idle'; c.next = rnd(2, 3.5); dog.hopV = .8; shed(catHead(), 10, .7); S.bounce(relPos(DOG)); }
  else if (c.state === 'idle' && c.next < 0 && !hold && ball.state === 'free' && ball.size > .8) { c.state = 'reach'; c.t = 0; c.prey = ball; S.meow(relPos(catHead()), .8); if (Math.random() < .7) catSay(pick(['Mine.', 'Yoink incoming.', "Don't mind the arm.", 'Observe a professional.'])); }
  else if (c.state === 'reach') {
    if (c.prey.state !== 'free') { c.state = 'idle'; c.next = rnd(3.5, 6); if (c.prey.state === 'held' && !(c.prey.kind === 'stink' && fx.glove <= 0)) { G.duel++; G.score += 2; pop(catHead(), 'Denied! +2'); catSay(pick(['Hisss!', 'I was reaching for that.', 'Unacceptable.'])); } }
    else if (hold) { c.state = 'idle'; c.next = 2; }
    else if (c.t > [1.6, 1.4, 1.2, 1.05][G.stage]) {
      const b = c.prey; nextBall = .35;
      if (b.kind === 'stink') { b.state = 'gone'; b.goal = 0; toot(b.pos.clone(), 14); c.state = 'fall'; c.t = 0; c.next = rnd(8, 11); G.duel++; G.score += 3; pop(catHead(), 'He grabbed a stinky! +3'); catSay('THE SMELL. THE SMELL!'); S.meow(relPos(catHead()), 1.8); }
      else { b.state = 'loot'; b.squash = .6; c.loot = b; c.state = 'carry'; c.t = 0; G.stolen++; learn(1); S.miss(relPos(b.pos)); pop(b.pos, 'Stolen! Boop him!', 1); catSay(pick(['Exquisite.', 'Too easy.', 'Add it to the collection.', 'Thank you for your service.'])); }
    }
  } else if (c.state === 'carry' && c.t > 2.6) { if (c.loot) { c.loot.state = 'gone'; c.loot.goal = 0; c.loot = null; } c.state = 'idle'; c.next = [6, 5, 4.2, 3.6][G.stage] * rnd(.85, 1.3); }
  else if (c.state === 'fall' && c.t > 1.1) { c.state = 'away'; }
  // body
  const fall = c.state === 'fall' ? c.t : 0, drop = c.state === 'drop' ? 1 - smooth(clamp(c.t / .45, 0, 1)) : 0; c.g.visible = c.state !== 'away';
  c.g.position.set(x + fall * .75, y + drop * .7 + fall * 1.5 - fall * fall * 3.4 - (c.duck > 0 ? .05 : 0), z + fall * .15); c.g.rotation.z = -fall * 9; c.g.scale.setScalar(cam.aspect < 1 ? .85 : 1.2);
  c.hat.position.y = .05 + (c.state === 'fall' ? fall * .3 : Math.max(0, Math.sin(run.ph * 2)) * .007); c.head.rotation.set(Math.sin(run.ph * 2) * .06, c.state === 'reach' ? -.45 : Math.sin(clock * 1.7) * .22, c.state === 'carry' ? Math.sin(clock * 12) * .14 : -.1 + Math.sin(clock * 2.3) * .06);
  c.tail.forEach((t, i) => { const u = i / 6; t.position.set(.1 + u * .08, -.05 + u * .16, -.1 + Math.sin(clock * 5 - u * 3) * .035 * u); });
  // arm: wriggles towards the prey, then snaps back with it
  const out = c.state === 'reach' || c.state === 'carry'; c.arm.visible = out; if (out) {
    c.g.updateWorldMatrix(true, true); const from = c.g.localToWorld(v3(-.045, -.055, .035)), mouth = c.g.localToWorld(v3(-.085, .035, .08)); if (c.state === 'reach') { const u = clamp(c.t / [1.6, 1.4, 1.2, 1.05][G.stage], 0, 1); c.paw.lerpVectors(from, c.prey.pos, smooth(u) * .96); c.paw.z += Math.sin(u * Math.PI) * .07 + .03; c.paw.y += Math.sin(c.t * 14) * .012 * (1 - u); } else c.paw.lerp(mouth, 1 - Math.exp(-11 * dt));
    if (c.loot) { c.loot.pos.copy(c.paw); c.loot.pos.z += .015; c.loot.vel.set(0, 0, 0); c.loot.r += (.032 - c.loot.r) * (1 - Math.exp(-9 * dt)); }
    const d = c.paw.clone().sub(from), l = d.length() || .001; c.limb.position.copy(from).addScaledVector(d, .5); c.limb.scale.set(1, l, 1); c.limb.quaternion.setFromUnitVectors(v3(0, 1, 0), d.divideScalar(l)); c.mitt.position.copy(c.paw);
  }
};

/* ---------- Evolution: misses, thefts and time teach them. Legs, then helmets, then a union ---------- */
const evo = { xp: 0, lvl: 0, on: 0, left: 0, talk: 0, who: null, line: 0, step: 0 }, NEED = [4, 9, 15], STRIKE = 15;
const loose = { g: hardHat(scene), v: v3(), t: 9 }; loose.g.visible = false; // a helmet that has just been knocked off
const dropHat = f => { f.hat = false; loose.g.position.copy(f.pos); loose.g.scale.setScalar(f.r * 1.08); loose.v.set(rnd(-.5, .5), 1.5, .35); loose.t = 0; };
const learn = n => { if (mode === 'play' && !G.king && evo.on <= 0) evo.xp += n; };
const speak = (f, m, sec = 1.5) => { say(m, sec); evo.talk = sec; evo.who = f; };
const endStrike = won => {
  evo.on = 0; flies.forEach(f => { if (f.state === 'strike') { f.state = 'gone'; f.goal = 0; shed(f.pos, 8, .8); } }); if (won === undefined) return;
  if (won) { evo.xp = 0; evo.lvl = 0; G.score += 15; G.broke++; nextBall = .9; toast('Strike broken! +15'); S.power([0, 0, -1]); say('Finally. They were in my fur for weeks.'); } else { evo.xp = NEED[1]; nextBall = 2.6; toast('Union wins! Coffee break!'); S.horn(); say('They get dental now. Thanks.'); }
};
const evolve = dt => {
  evo.talk = Math.max(0, evo.talk - dt); loose.t += dt; loose.g.visible = loose.t < 1.2; if (loose.g.visible) { loose.v.y -= 4.5 * dt; loose.g.position.addScaledVector(loose.v, dt); loose.g.rotation.x += dt * 9; loose.g.rotation.z += dt * 6; }
  if (mode !== 'play') return;
  if (evo.on > 0) { // the picket line marches round and round his rump
    evo.on -= dt; evo.step += dt * (.85 + G.stage * .1); const w = Math.min(.23, halfW(.86) * .62);
    flies.forEach((f, i) => { if (f.state !== 'strike') return; const a = evo.step + i * Math.PI * .4, x = Math.cos(a) * w, y = .36 + Math.sin(a) * .115, to = v3(DOG.x + dog.off.x + x, DOG.y + dog.off.y + y + Math.abs(Math.sin(f.stride * .5)) * .012, DOG.z + (rump(x, y) ?? .1) + .075 + f.r * .55); f.vel.copy(to).sub(f.pos).divideScalar(Math.max(dt, .001)).clampLength(0, .5); f.pos.lerp(to, 1 - Math.exp(-16 * dt)); });
    if (evo.talk <= 0 && (evo.line -= dt) < 0) { const f = pick(flies.filter(q => q.state === 'strike')); evo.line = .5; if (f) { speak(f, ['What do we want?', 'FLUFF!', 'When do we want it?', 'LATER!'][evo.verse++ % 4], 1.1); S.squeak(relPos(f.pos)); } }
    if (evo.on <= 0) endStrike(false); return;
  }
  if (G.king) return; if (zoom.on <= 0) learn(dt * (ROUND > 60 ? 16 : 36) / ROUND);
  if (ball.state === 'free' && ball.age > 6 && !ball.kind && !ball.told) { ball.told = 1; learn(1); } // slipping away for that long counts as a lesson
  const l = evo.xp >= NEED[1] ? 2 : evo.xp >= NEED[0] ? 1 : 0;
  if (l > evo.lvl) { evo.lvl = l; toast(l > 1 ? 'They found helmets!' : 'They grew legs!'); S.shine([0, 0, -.8]); if (ball.state === 'free' && ball.kind !== 'stink') { ball.dress(l); ball.squash = .8; shed(ball.pos, 12, .8); speak(ball, l > 1 ? 'Safety first.' : 'I remember you.'); } }
  if (evo.xp >= NEED[2] && ROUND - 15 - G.time > STRIKE + 1 && zoom.on <= 0 && chase.on <= 0 && fx.ball <= 0 && !road.list.length && run.gap < .3 && cat.state !== 'reach' && flies.every(f => f.state === 'off')) {
    evo.on = STRIKE; evo.left = flies.length; evo.line = .4; evo.verse = 0; G.strikes++; if (ball.state === 'free') { ball.state = 'gone'; ball.goal = 0; } toast('Dingle union on strike!'); S.horn();
    flies.forEach((f, i) => { f.state = 'strike'; f.goal = 1; f.size = 0; f.r = .038; f.age = 0; f.dress(2, i); f.pos.set(DOG.x + dog.off.x, TOP + .5, DOG.z + .25); f.u.tint.value.set(0, 0, 0, 0); f.u.tips.value.forEach(t => t.set(9, 9, 9)); });
  }
};

/* ---------- Lint particles and the catch ring ---------- */
const LINT = 150, lint = new T.InstancedMesh(new T.TetrahedronGeometry(1, 0), std('#fff', 1), LINT), bits = Array.from({ length: LINT }, () => ({ p: v3(), v: v3(), life: 0, s: 1, r: Math.random() * 6 }));
lint.frustumCulled = false; scene.add(lint); bits.forEach((_, i) => lint.setColorAt(i, new Color(pick(['#7a4a26', '#a6713f', '#4c2a14', '#c39363', '#b9c4c9']))));
let bi = 0; const shed = (p, n, force) => { for (let i = 0; i < n; i++) { const b = bits[bi++ % LINT]; b.p.copy(p); b.v.set(rnd(-1, 1), rnd(-.5, 1.2), rnd(-1, 1)).multiplyScalar(force); b.life = rnd(.4, .9); b.s = rnd(.0015, .0045); } };
const dummy = new T.Object3D();
const lintFrame = dt => { bits.forEach((b, i) => { b.life -= dt; if (b.life > 0) { b.v.multiplyScalar(Math.exp(-4.5 * dt)); b.v.y -= .7 * dt; b.p.addScaledVector(b.v, dt); b.r += dt * 7; } dummy.position.copy(b.p); dummy.rotation.set(b.r, b.r * .7, 0); dummy.scale.setScalar(b.life > 0 ? b.s * Math.min(1, b.life * 4) : 0); dummy.updateMatrix(); lint.setMatrixAt(i, dummy.matrix); }); lint.instanceMatrix.needsUpdate = true; };
const burst = new T.Mesh(new T.RingGeometry(.86, 1, 48), new T.MeshBasicMaterial({ color: '#ffd34a', transparent: true, depthTest: false })); burst.visible = false; burst.renderOrder = 5; scene.add(burst); let burstT = 1;

/* ---------- State ---------- */
const look = { x: 0, y: 0, yaw: 0, pitch: 0, sx: 0, sy: 0 }; // aim in NDC
let mode = 'intro', clock = 0, G, trauma = 0, shakeT = 0, nextBall = 0, beat = 0, holder = null, slow = 0;
const KING = 12, fresh = () => ({ time: 0, score: 0, tries: 0, hits: 0, streak: 0, top: 0, since: 99, stage: 0, per: [0, 0, 0, 0], sec: ROUND, golds: 0, stinks: 0, dodged: 0, crashes: 0, king: 0, hp: KING, bolts: 0, treats: 0, zooms: 0, duel: 0, stolen: 0, strikes: 0, broke: 0, photo: '' });
G = fresh();
const arms = [new Arm(-1), new Arm(1)];
const halfH = d => Math.tan(cam.fov * Math.PI / 360) * d, halfW = d => halfH(d) * cam.aspect;
const relPos = p => [p.x - EYE.x, p.y - EYE.y, p.z - EYE.z];
const S = window.Sound, ray = new T.Raycaster(), cam0 = cam.clone();
const project = p => { const q = p.clone().project(cam0); return { x: (q.x + 1) / 2 * innerWidth, y: (1 - q.y) / 2 * innerHeight }; };
const text = (id, v) => { const e = $(id); if (e.textContent !== v) e.textContent = v; };
const pop = (p, msg, no) => { const e = document.createElement('div'), s = project(p); e.className = 'big pop' + (no ? ' no' : ''); e.textContent = msg; e.style.left = clamp(s.x, 50, innerWidth - 60) + 'px'; e.style.top = clamp(s.y, 70, innerHeight - 40) + 'px'; $('hud').append(e); setTimeout(() => e.remove(), 760); };
const toast = m => { const e = $('toast'); e.classList.remove('go'); e.textContent = m; void e.offsetWidth; e.classList.add('go'); };
const say = (m, sec = 1.7) => { cat.talk = evo.talk = 0; evo.who = null; const e = $('bubble'); e.textContent = m; e.hidden = false; bubbleT = sec; };
let bubbleT = 0, snap = 0; const film = document.createElement('canvas'); film.width = 480; film.height = 320;
const touch = matchMedia('(pointer:coarse)').matches;
const hud = () => {
  text('score', String(G.score)); const m = multOf(G.streak); text('mult', 'x' + m); $('mult').className = 'big' + (m > 1 ? '' : ' off');
  $('fuse').firstElementChild.style.transform = `scaleX(${G.streak ? clamp(1 - G.since / QUICK, 0, 1) : 0})`;
  const live = Object.keys(fx).filter(k => fx[k] > 0); text('fx', [...(law ? [LAWS[law].name] : []), ...live.map(k => `${FX[k][1]} ${Math.ceil(fx[k])}`)].join(', ')); $('fx').hidden = !live.length && !law;
  $('king').hidden = G.king !== 1 && evo.on <= 0; $('king').classList.toggle('side', evo.on > 0); text('kingt', evo.on > 0 ? `Strike! ${evo.left} left` : 'Dingle King'); $('king').lastElementChild.firstElementChild.style.width = (evo.on > 0 ? evo.on / STRIKE * 100 : G.hp / KING * 100) + '%';
  $('duel').hidden = !cat.met; text('duel', `You ${G.duel}, Mittens ${G.stolen}`); $('zoom').firstElementChild.style.transform = `scaleX(${zoom.on > 0 ? zoom.on / 8 : zoom.m / FULL})`; $('fever').hidden = zoom.on <= 0;
  const soon = road.list.filter(o => !o.past); $('warn').hidden = !soon.length;
  if (soon.length) { [...$('warn').firstElementChild.children].forEach((e, i) => e.className = (soon.some(o => OBST[o.type].all || o.lane === i - 1) ? 'bad' : '') + (me.lane === i - 1 ? ' me' : '')); const o = soon.find(q => OBST[q.type].all || q.lane === me.lane); text('warnt', o && OBST[o.type].all ? 'Laundry line! Slide' + (touch ? '' : ' (S)') : o ? OBST[o.type].say + (OBST[o.type].low ? ' Jump or swerve' : ' Swerve') + (touch ? '' : OBST[o.type].low ? ' (W, A, D)' : ' (A, D)') : 'Clear, stay there'); }
  text('time', Math.floor(G.sec / 60) + ':' + String(G.sec % 60).padStart(2, '0'));
  text('clock', G.sec > 59 ? Math.floor(G.sec / 60) + ':' + String(G.sec % 60).padStart(2, '0') : String(G.sec)); $('clock').className = 'big' + (G.sec <= 10 ? ' on hot' : '');
};

/* ---------- Target brain ---------- */
const brain = { to: v3(0, .4, 0), kind: 'dash', t: 0, juke: 1, near: 0, cool: 0, ph: 0, h: 0, hv: 0 }; // positions here are relative to the dog's hips
const spot = () => { for (;;) { const w = Math.min(.27, halfW(.86) * .8), x = rnd(-w, w), y = rnd(.2, ball.kind === 'king' ? .43 : .57); if (rump(x * 1.1, .385 + (y - .385) * 1.1) !== null) return v3(x, y, 0); } };
const local = () => v3(ball.pos.x - DOG.x - dog.off.x, ball.pos.y - DOG.y - dog.off.y, 0);
const think = st => {
  const b = brain, p = local(); b.t = 0; b.juke = st.juke * rnd(.6, 1.4);
  if (ball.kind !== 'king' && Math.random() < st.hide) { b.kind = 'hide'; b.to.set(rnd(-.03, .03), rnd(.36, .5), 0); dog.next = Math.min(dog.next, .15); } // run under the tail as it sweeps
  else { b.kind = 'dash'; do b.to.copy(spot()); while (b.to.distanceTo(p) < .16); if (Math.random() < .35) { b.hv = rnd(.7, 1.1); S.bounce(relPos(ball.pos)); } }
  if (Math.random() < .5) S.squeak(relPos(ball.pos));
};
const spawn = () => { // wriggles out from under the tail
  const ball0 = ball.kind; ball = balls.find(b => b.state === 'off') || ball; const st = STAGES[G.stage];
  const luck = Math.random(); ball.kind = G.king === 1 ? 'king' : chase.on > 0 || luck > (fx.glove > 0 ? .6 : ball0 === 'stink' ? .11 : .24) ? '' : luck < .11 ? 'gold' : mode === 'play' && G.time > 8 ? 'stink' : ''; ball.age = 0; ball.told = 0; ball.dress(mode !== 'play' || ball.kind === 'king' ? 0 : ball.kind === 'stink' ? Math.min(1, evo.lvl) : law === 'hats' ? 2 : evo.lvl);
  ball.u.tint.value.set(...(ball.kind === 'gold' ? [1.5, .95, .12, .9] : ball.kind === 'stink' ? [.34, .8, .1, .88] : [0, 0, 0, 0])); if (ball.kind === 'gold') { S.shine(relPos(DOG)); say(pick(['Not the good one!', 'My golden dingle!'])); }
  ball.crown.visible = ball.kind === 'king'; ball.state = 'free'; ball.r = ball.kind === 'king' ? .08 : st.r; ball.goal = 1; ball.size = 0; ball.pos.set(DOG.x + dog.off.x + rnd(-.03, .03), DOG.y + dog.off.y + .47, DOG.z + .2); ball.vel.set(0, -.3, 0);
  ball.u.tips.value.forEach(t => t.set(9, 9, 9)); Object.assign(brain, { kind: 'dash', t: 0, near: 0, cool: .5, juke: 1, h: 0, hv: .5 }); brain.to.copy(spot());
};
const drive = dt => {
  const st = STAGES[G.stage], b = brain, B = ball; if (B.state !== 'free') return;
  B.age += dt; if (B.kind === 'stink' && B.age > 1.5) { B.state = 'gone'; B.goal = 0; nextBall = .1; toot(B.pos.clone(), 3); return; } // leave stinky ones alone and they go away
  if (B.kind && Math.random() < dt * 14) shed(B.pos, 1, .25);
  b.t += dt; b.juke -= dt; b.cool -= dt; b.ph += dt; const p = local(), lazy = chase.on > 0 || fx.ball > 0 ? .45 : fx.treat > 0 ? .5 : B.kind === 'king' ? 1.05 - G.hp / KING * .3 : cat.state === 'reach' && cat.prey === B ? .75 : 1;
  if (b.kind === 'rest') {
    B.vel.multiplyScalar(Math.exp(-14 * dt)); B.vel.x += Math.sin(b.ph * 31) * 4 * dt; B.vel.y += Math.cos(b.ph * 27) * 5 * dt; if (b.t > b.wait) think(st);
  } else {
    const d = b.to.clone().sub(p), l = d.length(); d.divideScalar(l || 1);
    const side = v3(-d.y, d.x, 0).multiplyScalar(Math.sin(b.ph * 17) * st.wob * .7 + Math.sin(b.ph * 7.3) * st.wob * .5);
    B.vel.lerp(d.add(side).multiplyScalar(st.v * .85 * lazy * (1.25 + .35 * Math.sin(b.ph * 5))), 1 - Math.exp(-11 * dt)); if (B.evo) B.vel.multiplyScalar(1 + .35 * dt);
    if (l < .04 || b.t > 1.4) { const hid = b.kind === 'hide'; if (hid || Math.random() < .75) { b.kind = 'rest'; b.t = 0; b.wait = st.rest * rnd(.6, 1.5) + (hid ? .12 : 0); } else think(st); }
    else if (b.juke < 0 && b.kind === 'dash') think(st);
  }
  // it notices when you hover on it for too long
  const s = project(B.pos), m = { x: (look.x + 1) / 2 * innerWidth, y: (1 - look.y) / 2 * innerHeight };
  b.near = Math.hypot(s.x - m.x, s.y - m.y) < innerHeight * .09 ? b.near + dt : 0;
  if (mode === 'play' && b.near > .8 - G.stage * .12 && b.cool < 0) { think(st); b.cool = 1.1 - G.stage * .15; b.near = 0; }
  B.vel.z = 0; B.pos.addScaledVector(B.vel, dt);
  const q = local(); let z = rump(q.x, q.y);
  for (let i = 0; (z === null || q.y < .18) && i < 40; i++) { q.x *= .96; q.y += (.385 - q.y) * .05; z = rump(q.x, q.y); B.vel.multiplyScalar(.9); } // stay on the fluff
  const edge = halfW(.86) * .86; if (Math.abs(q.x) > edge) { q.x = Math.sign(q.x) * edge; B.vel.x *= -.5; z = rump(q.x, q.y) ?? z; }
  B.pos.x = DOG.x + dog.off.x + q.x; B.pos.y = DOG.y + dog.off.y + q.y;
  b.hv -= 5 * dt; b.h += b.hv * dt; if (b.h < 0) { if (b.hv < -.4) B.squash = .5; b.h = 0; b.hv = 0; } // little hops off the fur
  B.pos.z += (DOG.z + z + .02 + B.grow * .022 + B.r * .55 + b.h - B.pos.z) * (1 - Math.exp(-30 * dt));
};

/* ---------- Grabbing ---------- */
const sightBlocked = () => { // hidden only if the centre and both sides are covered
  const c = cam0.position, right = v3(1, 0, 0).applyQuaternion(cam0.quaternion);
  let hit = null;
  for (const o of [0, -.8, .8]) {
    const p = ball.pos.clone().addScaledVector(right, o * ball.r), d = p.sub(c), l = d.length(); ray.set(c, d.divideScalar(l)); ray.far = l; let h = null;
    for (const q of [...props, { g: dog.tail, tail: 1 }]) if (ray.intersectObject(q.g, true).length) h = q; if (!h) return null; hit = h;
  } return hit;
};
const onTarget = () => {
  if (ball.state !== 'free') return false; const s = project(ball.pos), x = (look.x + 1) / 2 * innerWidth, y = (1 - look.y) / 2 * innerHeight, pxm = innerHeight / 2 / halfH(-ball.pos.z);
  return Math.hypot(s.x - x, s.y - y) < ball.r * 1.6 * pxm + Math.max(20, innerHeight * .035);
};
const grab = () => {
  if (mode !== 'play') return; look.sx = look.x; look.sy = look.y;
  const want = look.x < 0 ? 0 : 1, free = a => a.state === 'idle' || (a.state === 'back' && a.t > .08), a = free(arms[want]) ? arms[want] : free(arms[1 - want]) ? arms[1 - want] : null;
  if (!a) return;
  ray.setFromCamera({ x: look.x, y: look.y }, cam0); ray.far = 9;
  const s = project(ball.pos), close = ball.state === 'free' && Math.hypot(s.x - (look.x + 1) / 2 * innerWidth, s.y - (1 - look.y) / 2 * innerHeight) < innerHeight * .2;
  const hasItem = overItem(); a.fly = flyAt(); a.cat = !a.fly && !hasItem && !onTarget() && overCat(); const depth = a.cat ? clamp(-catHead().z, .5, 1.1) : a.fly ? clamp(-a.fly.pos.z, .45, 1.1) : hasItem ? .75 : close ? Math.min(1.12, -ball.pos.z) : .8, p = ray.ray.origin.clone().addScaledVector(ray.ray.direction, depth / -ray.ray.direction.z); p.y = Math.max(p.y, TOP + .02);
  G.tries++; a.item = hasItem; a.early = !hasItem && !a.fly && !a.cat && onTarget() && !sightBlocked(); a.lunge(p); a.hit = false; S.whoosh(relPos(p));
};
const contact = a => {
  const p = v3(a.target.x * a.side, a.target.y, a.target.z), wall = ball.state === 'free' ? sightBlocked() : null, on = onTarget();
  const far = on && run.gap > FAR; a.hit = !far && ball.state === 'free' && (a.early || (on && !wall)); a.state = 'close'; a.t = 0; trauma = Math.max(trauma, a.hit ? .55 : .2);
  if (a.fly && (a.fly.state === 'fly' || a.fly.state === 'strike')) { const f = a.fly, boss = f.state === 'strike'; if (boss && f.hat) { a.hit = false; G.hits++; G.streak++; G.top = Math.max(G.top, G.streak); G.since = 0; G.per[G.stage]++; const m = multOf(G.streak); G.score += m; dropHat(f); f.squash = .9; S.knock(relPos(f.pos)); pop(f.pos, 'Bonk! +' + m); hud(); return; } a.fly = null; a.hit = true; G.hits++; G.streak++; G.top = Math.max(G.top, G.streak); G.since = 0; G.per[G.stage]++; const m = (boss ? 3 : 2) * multOf(G.streak); G.score += m; a.target.copy(f.pos); a.target.x *= a.side; f.state = 'held'; f.arm = a; f.t = 0; f.squash = .8; shed(f.pos, 14, 1); S.grab(relPos(f.pos), G.streak); pop(f.pos, pick(boss ? ["You're fired! ", 'Overruled! ', 'Laid off! '] : ['Air dingle! ', 'Snagged! ', '']) + '+' + m); snap = .05; if (boss) { if (--evo.left <= 0) endStrike(true); } hud(); return; }
  if (a.cat) { a.cat = false; if (cat.state !== 'away' && cat.state !== 'fall' && cat.state !== 'drop') { boop(a); hud(); return; } }
  if (a.item && item.on > 0) { a.item = false; G.tries--; a.hit = true; take(item.pos.clone()); hud(); return; } a.item = false;
  if (a.hit && ball.kind === 'king' && --G.hp > 0) { // he only comes loose on the last tug
    G.hits++; G.streak++; G.top = Math.max(G.top, G.streak); G.since = 0; G.per[G.stage]++; const m = multOf(G.streak); G.score += m; a.hit = false; ball.squash = 1; dog.hopV = .7; shed(ball.pos, 16, 1.2); S.grab(relPos(ball.pos), KING + 1 - G.hp); pop(ball.pos, pick(['Tug! ', 'Heave! ', 'Yank! ']) + '+' + m);
    if (G.hp === 6) say('Ow ow ow. Keep going.'); think(STAGES[G.stage]); brain.kind = 'dash'; brain.to.copy(spot()); if (G.hp === 7) snap = .05; hud(); return;
  }
  if (a.hit && ball.kind === 'stink' && fx.glove <= 0) {
    G.score = Math.max(0, G.score - 3); G.streak = 0; G.stinks++; ball.state = 'held'; ball.arm = a; ball.t = 0; nextBall = .5; toot(ball.pos.clone(), 14); pop(ball.pos, pick(['Eww! -3', 'Too fresh! -3', 'Squishy! -3'])); say(pick(['Ha! Gotcha.', 'That one was ripe.', 'Wash your hands.']));
    const e = $('stink'); e.classList.remove('go'); void e.offsetWidth; e.classList.add('go'); hud(); return;
  }
  if (a.hit && ball.hat) { // the helmet takes the first grab
    G.hits++; G.streak++; G.top = Math.max(G.top, G.streak); G.since = 0; G.per[G.stage]++; const m = multOf(G.streak); G.score += m; a.hit = false; dropHat(ball); ball.squash = .9; S.knock(relPos(ball.pos)); pop(ball.pos, pick(['Bonk! +', 'Hat trick! +', 'Helmet off! +']) + m); if (Math.random() < .5) speak(ball, pick(['My hard hat!', 'OSHA will hear of this.', 'That was a rental!'])); think(STAGES[G.stage]); hud(); return;
  }
  if (a.hit && law === 'butter' && ball.kind !== 'king' && Math.random() < .25) { // buttered fingers
    G.hits++; G.since = 0; G.score++; a.hit = false; ball.squash = 1; S.squeak(relPos(ball.pos)); shed(ball.pos, 6, .6); pop(ball.pos, 'Slipped! +1', 1); think(STAGES[G.stage]); hud(); return;
  }
  if (a.hit) {
    G.hits++; G.streak++; G.top = Math.max(G.top, G.streak); G.since = 0; G.per[G.stage]++; const m = multOf(G.streak) * (ball.kind === 'gold' ? 5 : ball.kind === 'stink' ? 3 : 1 + ball.evo + (law === 'butter' ? 1 : 0)) * (ball.kind === 'king' ? 0 : 1) * (chase.on > 0 ? 2 : 1); G.score += m; if (ball.kind === 'gold') { G.golds++; S.shine(relPos(ball.pos)); shed(ball.pos, 30, 1.6); }
    a.target.copy(ball.pos); a.target.x *= a.side; ball.state = 'held'; ball.arm = a; ball.t = 0; ball.goal = .86; ball.squash = .9; shed(ball.pos, 26, 1.1);
    S.grab(relPos(ball.pos), G.streak); if (ball.kind === 'king') { G.king = 2; G.score += 25; S.power(relPos(ball.pos)); shed(ball.pos, 60, 2.2); trauma = 1; pop(ball.pos, 'King plucked! +25'); toast('The Dingle King falls!'); say('I feel ten pounds lighter.'); } else pop(ball.pos, (ball.kind === 'gold' ? 'Jackpot! ' : Math.random() < .3 ? pick(['Yoink! ', 'Plucked! ', 'Snatched! ', 'Fluff yeah! ']) : '') + '+' + m); if (Math.random() < .3) say(pick(['Hey! I was saving that.', 'That tickles!', 'Rude.', 'Buy me dinner first.', 'I grew that myself.', 'Do you mind?', 'My dingle!'])); burst.position.copy(ball.pos); burst.quaternion.copy(cam.quaternion); burstT = 0; nextBall = .17; addZoom(1); if (ball.kind || G.hits % 4 === 1) snap = .05; dog.hopV = .9; if (G.streak % 3 === 0) S.bark(relPos(dog.head.getWorldPosition(v3())));
  } else if (zoom.on > 0) { G.tries--; S.miss(relPos(p)); // free swing during zoomies
  } else {
    G.streak = 0; learn(.2); run.hold = Math.max(run.hold, .45); run.want = Math.max(run.want, .27); // a miss makes you stumble
    if (Math.random() < .35) say(pick(far ? ['Too slow!', 'Catch up, human.'] : ['Missed me!', 'Nice swipe.', 'Was that a wave?', 'Butterfingers.'])); S.miss(relPos(p)); pop(p, far ? 'Too far!' : on && wall ? (wall.tail ? 'Tail!' : 'Hidden') : 'Missed', 1);
    const near = wall && on && !wall.tail ? wall : props.find(q => Math.hypot(q.g.position.x - p.x, q.g.position.z - p.z) < q.r + .05 && p.y < TOP + q.h); if (near) { near.wv += (a.side < 0 ? -1 : 1) * 2.2; S.knock(relPos(p)); }
    if (Math.abs(p.x) < .3) { dog.hopV = .45; if (Math.random() < .5) S.bark(relPos(dog.head.getWorldPosition(v3()))); }
    if (ball.state === 'free') think(STAGES[G.stage]);
  }
  hud();
};

/* ---------- Dingle court: Blacky sues, Judge Mittens rules, and the sentence changes the next round ---------- */
const LAWS = {
  butter: { name: 'Butter hands', pay: 20, text: 'Your hands get buttered. Some dingleberries will slip out, but every catch pays 1 extra.' },
  mirror: { name: 'Backwards shoes', pay: 20, text: 'You wear your shoes backwards. Swerving left goes right, and right goes left.' },
  hats: { name: 'Helmet law', pay: 20, text: 'Every dingleberry gets a hard hat, by order of the court.' },
  scoop: { name: 'Pooper scooper', pay: 10, text: 'Community service. Stinky ones everywhere, but gloves are provided.' },
  head: { name: 'Big head', pay: 10, text: 'Blacky won, and it went straight to his head. You have to look at it.' },
  free: { name: 'Not guilty', pay: 0, text: 'Mittens spends the next round in jail, and zoomies come early.' } };
let law = '', sentence = '', lastLaw = '';
const court = { g: new T.Group(), gavel: new T.Group(), jail: new T.Group(), wig: new T.Group(), who: 'judge', talk: 0, bang: 0, locked: 0, bars: 0, x: 0, kept: [], hop: 0, steps: [] };
{
  const g = court.g, oak = std('#8a5230', .6), dark = std('#5d3420', .65), gold = std('#ffc92e', .25, { metalness: .8 }), cream = std('#fffdf6', .85), steel = std('#59636b', .35, { metalness: .8 }); g.visible = false; scene.add(g);
  mesh(new T.BoxGeometry(9, 4, .1), dark, 0, 2, -2.5, g); mesh(new T.BoxGeometry(9, .1, 5), std('#7e2b2b', .95), 0, TOP - .05, -1, g);
  for (let i = -5; i <= 5; i++) { mesh(new T.BoxGeometry(.5, 1.5, .05), oak, i * .62, 1.95, -2.43, g); mesh(new T.BoxGeometry(.36, 1.3, .05), dark, i * .62, 1.95, -2.41, g); }
  const pad = [[0, -.03, .13, .1], [-.13, .1, .05, .065], [-.045, .16, .05, .07], [.045, .16, .05, .07], [.13, .1, .05, .065]]; for (const [x, y, w, h] of pad) mesh(smallGeo, gold, x * 1.1, 2.02 + y * 1.1, -2.38, g).scale.set(w * .85, h * .92, .03); // the great golden paw
  mesh(new T.BoxGeometry(1.02, .46, .4), oak, 0, 1.2, -1.75, g); mesh(new T.BoxGeometry(1.12, .04, .48), dark, 0, 1.44, -1.75, g);
  const plate = canvasTex(620, 170, (c, w, h) => { c.fillStyle = '#ffc92e'; c.fillRect(0, 0, w, h); c.fillStyle = '#14283a'; c.textAlign = 'center'; c.font = '900 74px Arial, sans-serif'; c.fillText('JUDGE MITTENS', w / 2, 80, w * .94); c.font = '700 44px Arial, sans-serif'; c.fillText('Definitely not biased', w / 2, 140); }); plate.wrapS = plate.wrapT = T.ClampToEdgeWrapping; mesh(new T.BoxGeometry(.62, .17, .015), std('#fff', .6, { map: plate }), 0, 1.31, -1.545, g);
  const box = new T.Group(); box.position.set(-1.02, 0, -1.6); g.add(box); court.box = box; for (const [y, z, h] of [[1.1, .16, .26], [1.18, -.12, .42]]) { mesh(new T.BoxGeometry(.78, h, .04), oak, 0, y, z, box); mesh(new T.BoxGeometry(.82, .03, .07), dark, 0, y + h / 2, z, box); }
  court.gavel.position.set(.44, 1.475, -1.62); g.add(court.gavel); mesh(new T.CylinderGeometry(.012, .014, .26, 12).rotateZ(Math.PI / 2), oak, -.13, .035, 0, court.gavel); mesh(new T.CylinderGeometry(.036, .036, .1, 20), oak, -.27, .035, 0, court.gavel); for (const y of [0, .07]) mesh(new T.CylinderGeometry(.038, .038, .012, 20), gold, -.27, y, 0, court.gavel); mesh(new T.CylinderGeometry(.06, .065, .02, 24), dark, .17, 1.47, -1.62, g);
  for (let i = 0; i < 9; i++) mesh(new T.CylinderGeometry(.013, .013, .72, 10), steel, -.36 + i * .09, 0, 0, court.jail); for (const y of [-.34, .34]) mesh(new T.BoxGeometry(.78, .035, .035), steel, 0, y, 0, court.jail); court.jail.position.set(0, 3.4, -1.6); g.add(court.jail);
  for (const x of [-1, 1]) for (let i = 0; i < 5; i++) { const c = mesh(new T.TorusGeometry(.013, .0085, 8, 16), cream, x * (.062 + Math.sin(i * .8) * .008), .038 - i * .024, .022, court.wig); c.rotation.y = Math.PI / 2 - x * .5; } for (let i = 0; i < 7; i++) { const a = -1.2 + i * .4; mesh(smallGeo, cream, Math.sin(a) * .056, .05 + Math.cos(a) * .017, .012, court.wig).scale.set(.018, .018, .034); } court.wig.visible = false; cat.head.add(court.wig);
  const aid = court.aid = new T.Group(); dog.hips.add(aid); aid.visible = false; aid.position.set(-.13, .42, .272); for (const z of [.8, -.8]) mesh(new T.BoxGeometry(.17, .05, .012), std('#f0b48c', .8), 0, 0, 0, aid).rotation.z = z; mesh(new T.BoxGeometry(.05, .05, .016), cream, 0, 0, 0, aid);
}
const SEAT = { judge: 0, blacky: .72, jury: -1.02 }, NAMES = { judge: 'Judge Mittens', blacky: 'Blacky', jury: 'The jury' };
const bang = () => { court.bang = 1; trauma = Math.max(trauma, .5); S.knock([.1, 0, -1.5]); setTimeout(() => mode === 'court' && S.knock([.1, 0, -1.5]), 170); };
const voice = who => who === 'judge' ? S.meow([0, .2, -1.7], .8) : who === 'blacky' ? S.bark([.7, 0, -1.2]) : [0, 90, 180].forEach(t => setTimeout(() => S.squeak([-.9, 0, -1.4]), t));
const evidence = () => { // built from what really happened
  const miss = G.tries - G.hits, one = (n, a, b) => n + ' ' + (n === 1 ? a : b), acc = Math.round(G.hits / Math.max(1, G.tries) * 100), out = [];
  if (!G.hits) out.push('Zero dingleberries caught. Then what WERE you doing back there?');
  if (miss > 2) out.push(`${miss} missed grabs. That is not grooming. That is slapping a dog.`);
  if (acc > 79 && G.hits > 7) out.push(`${acc}% accuracy. Nobody should be this good at this.`);
  if (G.crashes) out.push(`${one(G.crashes, 'crash', 'crashes')}. A trash can is pressing charges.`);
  if (G.stinks) out.push(`${one(G.stinks, 'stinky one', 'stinky ones')}, touched with bare hands. The court needs a moment.`);
  if (G.golds) out.push(`${one(G.golds, 'golden dingleberry', 'golden dingleberries')}, gone. Grand theft fluff.`);
  if (G.king === 2) out.push('The Dingle King, plucked off his throne. That is treason.');
  if (G.broke) out.push('A union strike, broken by hand. Five workers. They had families.');
  if (G.duel) out.push(`The defendant got the better of this very judge ${one(G.duel, 'time', 'times')}. I remember all of it.`);
  if (G.stolen) out.push(`${one(G.stolen, 'dingleberry', 'dingleberries')} went missing on a cat's watch. We will not be looking into that.`);
  if (G.hits) out.push(`${one(G.hits, 'dingleberry', 'dingleberries')} taken. He grew those himself.`);
  return out.sort(() => Math.random() - .5);
};
const rule = plea => {
  const acc = G.hits / Math.max(1, G.tries), mild = ['scoop', 'head'], harsh = G.crashes > 2 && lastLaw !== 'mirror' ? ['mirror'] : acc < .6 && lastLaw !== 'butter' ? ['butter'] : ['butter', 'mirror', 'hats'], from = l => pick(l.filter(k => k !== lastLaw));
  if (plea === 'guilty') return [from(mild), [['judge', 'Honesty? In my courtroom? Disgusting. Light sentence.']]];
  if (plea === 'not') return G.hits > 5 && (acc >= .7 || G.top >= 12) ? ['free', [['jury', 'We checked the numbers. This human is an artist.'], ['judge', 'Fine. Not guilty. I hate it here.']]] : [from(harsh), [['jury', 'Hahahaha!'], ['judge', 'You heard them. Guilty.']]];
  return cat.met && G.duel > G.stolen ? ['free', [['blacky', 'Actually, your honor, you WERE riding me like a pony.'], ['jury', 'GASP!'], ['judge', 'I am placing myself under arrest.']]] : [from(harsh), [['judge', 'Blaming the judge? In his own courtroom? Bold. Guilty.']]];
};
const line = (who, msg, more) => ({ who, msg, ...more });
const nextLine = () => {
  const s = court.steps.shift(); if (!s) return adjourn(); court.who = s.who; court.talk = 1.1; court.hop = s.who === 'jury' ? 1 : court.hop; if (s.bang) bang(); if (s.jail) { court.bars = 1; S.clang([0, 0, -1.6]); } voice(s.who);
  text('who', s.head || NAMES[s.who]); text('line', s.msg); $('line').className = s.head ? 'big' : ''; text('fine', s.fine || ''); $('exhibit').hidden = !s.photo; if (s.photo) $('exhibit').src = G.photo;
  $('flee').hidden = !!s.head; const box = $('pleas'); box.replaceChildren(...(s.pleas || [[s.button || 'Next', nextLine]]).map(([t, f], i) => { const b = document.createElement('button'); b.textContent = t; b.className = 'main' + (s.pleas && i ? ' alt' : ''); b.onclick = () => { if (court.locked <= 0) f(); }; return b; })); court.locked = .35; if (!s.pleas) box.firstChild.focus({ preventScroll: true });
};
const plead = p => {
  const [k, lines] = rule(p); sentence = lastLaw = k; const L = LAWS[k];
  court.steps = [...lines.map(([w, m], i) => line(w, m, { bang: i === lines.length - 1 })), line('judge', L.name, { head: k === 'free' ? 'The verdict' : 'Your sentence', fine: L.text + (L.pay ? ` Survive the round for ${L.pay} extra points.` : ''), jail: k === 'free', button: k === 'free' ? 'Walk free' : 'Accept it' })]; nextLine();
};
const trial = () => {
  setMode('court'); show(); bubbleT = 0; $('court').hidden = false; court.kept = scene.children.filter(o => o.visible && !o.isLight && o !== sun.target && o !== dog.g && o !== lint && o !== court.g); court.kept.forEach(o => o.visible = false); court.g.visible = court.wig.visible = court.aid.visible = true; cat.hat.visible = false; court.g.add(cat.g); cat.g.rotation.set(0, 0, 0);
  sun.color.set('#fff0d6'); sun.intensity = 3.6; scene.environmentIntensity = 1.05; LUM.value.set(1, 1, 1); // warm courtroom light; the street fades back to its own
  court.bars = 0; court.jail.position.y = 3.4; court.x = 0; court.locked = .9; run.v = run.gap = 0; dog.swipe = 0; balls.forEach(b => { b.state = 'off'; b.g.visible = false; }); flies.forEach((f, i) => { f.state = 'jury'; f.goal = 1; f.r = .062; f.dress(i % 2 ? 1 : 0); f.vel.set(0, 0, 0); f.u.tint.value.set(0, 0, 0, 0); f.u.tips.value.forEach(t => t.set(9, 9, 9)); });
  const ev = evidence(), first = law ? pick(['You again. The paperwork alone!', 'Back so soon? I had plans.']) : pick(['Order! Blacky versus You. Everybody sit. Not you, Blacky.', 'Order! We are here about the butt incident.']);
  court.steps = [line('judge', first, { bang: true }), line('blacky', pick(['They chased me, your honor. By the butt.', 'I was just standing there. Running. At full speed.', 'I had so many. Now I am basically a poodle.', 'I need this many treats for my pain and suffering: all of them.'])), line('judge', 'Exhibit A. ' + ev[0]), line('judge', 'Exhibit B. ' + (ev[1] || (G.photo ? 'This photo. Look at it. Look what you did.' : 'There is no exhibit B. Suspicious.')), { photo: !!G.photo }), line('judge', 'How does the defendant plead?', { pleas: [['Guilty', () => plead('guilty')], ['Not guilty', () => plead('not')], ['Blame the cat', () => plead('cat')]] })]; nextLine(); court.locked = .9;
};
const adjourn = () => { // back to the street and the score card
  if (mode !== 'court') return; court.steps = []; court.g.visible = court.wig.visible = court.aid.visible = false; cat.hat.visible = true; dog.hips.add(cat.g); cat.g.visible = false; court.kept.forEach(o => o.visible = true); dog.g.scale.setScalar(1); flies.forEach(f => { f.state = 'off'; f.goal = f.size = 0; f.g.visible = false; }); $('court').hidden = true; setMode('end'); reveal();
};
const courtStep = dt => {
  const c = court, talk = who => c.who === who && c.talk > 0 ? Math.abs(Math.sin(clock * 15)) : 0; c.talk -= dt; c.locked -= dt; c.hop = Math.max(0, c.hop - dt * .8); c.bang = Math.max(0, c.bang - dt * 3.2);
  run.v = run.gap = 0; dogFrame(dt); dog.g.position.set(1.02, TOP - .02 + talk('blacky') * .015, -1.42); dog.g.rotation.x = 0; dog.g.scale.setScalar(.85);
  cat.g.visible = true; cat.arm.visible = false; cat.g.scale.setScalar(2.1); cat.g.position.set(0, 1.56 + talk('judge') * .012, -1.78); cat.head.rotation.set(-.05 + talk('judge') * .16, Math.sin(clock * .9) * .2, Math.sin(clock * 1.3) * .05); cat.tail.forEach((t, i) => { const u = i / 6; t.position.set(.1 + u * .08, -.05 + u * .16, -.1 + Math.sin(clock * 3 - u * 3) * .03 * u); });
  c.gavel.rotation.z = -.02 - .9 * Math.sin(Math.min(1, c.bang) * Math.PI * 2) ** 2; c.jail.position.y += ((c.bars ? 1.8 : 3.4) - c.jail.position.y) * (1 - Math.exp(-13 * dt));
  flies.forEach((f, i) => { const back = i > 2, x = back ? (i - 3.5) * .3 : (i - 1) * .24; f.pos.set(c.box.position.x + x, (back ? 1.45 : 1.29) + Math.abs(Math.sin(clock * 9 + i * 1.7)) * .07 * c.hop + Math.sin(clock * 2 + i) * .004, c.box.position.z + (back ? -.1 : .18)); f.frame(dt, { x: 1, y: .2 }); });
  lintFrame(dt);
};

/* ---------- Flow ---------- */
const show = id => { ['intro', 'hold', 'end'].forEach(k => $(k).hidden = k !== id); if (id !== 'end') $('photo').hidden = true; };
const setMode = m => { mode = m; document.body.className = m === 'play' ? 'playing live' : m === 'pause' ? 'live' : ''; };
const start = n => { law = sentence; sentence = ''; dog.head.scale.setScalar(law === 'head' ? 2.1 : 1.1); ROUND = n; STAGE = n / 4; const slow0 = n > 60 ? 1 : .62; chase.next = 26 * slow0; chase.on = 0; road.next = 13 * slow0; wipeRoad(); me.lane = me.jump = me.jv = me.slide = 0; evo.xp = evo.lvl = evo.on = evo.talk = 0; evo.who = null; cat.state = 'away'; cat.next = 19 * slow0; cat.met = 0; cat.loot = null; cat.g.visible = cat.arm.visible = false; trail.next = 6; trail.list.forEach(g => g.visible = false); zoom.m = zoom.on = 0; flies.forEach(f => { f.state = 'off'; f.goal = f.size = 0; }); snap = 0; item.on = 0; item.next = 9 * slow0; for (const k in fx) fx[k] = 0; for (const k in item.g) item.g[k].visible = false; S.init(); G = fresh(); balls.forEach(b => { b.state = 'off'; b.goal = 0; b.size = 0; }); arms.forEach(a => a.state = 'idle'); spawn(); setMode('play'); show(); hud(); toast(law ? LAWS[law].name + '!' : 'Chase him!'); beat = 0; if (law === 'free') { cat.next = 999; zoom.m = FULL * .7; } run.gap = run.want = 0; run.hold = 0; run.burst = 11; };
const pause = () => { if (mode !== 'play') return; setMode('pause'); show('hold'); S.sleep(true); $('resume').focus(); };
const resume = () => { setMode('play'); show(); S.sleep(false); };
const finish = () => {
  G.time = ROUND; G.sec = 0; watch.draw(0, 3, false); setMode('end'); endStrike(); S.over(); S.beep(3);
  if (law) G.score += LAWS[law].pay;
  const won = G.duel > G.stolen; if (won) G.score += DUEL; text('versus', !cat.met ? 'Never met' : `${G.duel} to ${G.stolen}, ` + (won ? `won +${DUEL}` : G.duel === G.stolen ? 'a draw' : 'he won'));
  const key = 'dingleberry-best' + (ROUND > 60 ? '-long' : ''); let best = 0; try { best = +localStorage.getItem(key) || 0; if (G.score > best) localStorage.setItem(key, G.score); } catch (e) {}
  const rate = G.hits / (ROUND / 60); text('verdict', rate < 12 ? 'Blacky remains dingly' : rate < 28 ? 'Junior fluff inspector' : rate < 46 ? 'Certified dingle wrangler' : 'Grand groomer of the haven'); text('final', String(G.score)); text('extras', `${G.golds} golden, ${G.stinks} stinky`); text('dodges', `${G.dodged} dodged, ${G.crashes} hit`); if (G.photo) { $('shot').src = G.photo; text('cap', pick(['Moments before the yoink', 'Blacky, mildly offended', 'Exhibit A', 'Fetch, but backwards', 'Employee of the month'])); } text('kingres', (G.king === 2 ? 'King plucked' : 'King got away') + (G.strikes ? `, ${G.broke}/${G.strikes} strikes` : '')); wipeRoad();
  text('acc', G.tries ? `${Math.round(G.hits / G.tries * 100)}%, ${G.hits} of ${G.tries} grabs` : 'No grabs'); text('streak', String(G.top)); text('best', Math.max(best, G.score) + (G.score > best ? ' (new!)' : '')); say(pick(['Same time tomorrow?', 'I need a nap.', 'Is it treat time?', "I'll grow more."]), 6);
  const mx = Math.max(1, ...G.per); $('bars').innerHTML = G.per.map((n, i) => `<div><b>${n}</b><i style="height:${n / mx * 38}px"></i>${['Maple', 'Sunset', 'Midnight', 'Snow'][i]}</div>`).join('');
  if (G.tries) trial(); else reveal();
};
const reveal = () => {
  text('ruling', sentence ? LAWS[sentence].name : 'Fled the court'); show('end'); $('photo').hidden = !G.photo; $('again').disabled = true; setTimeout(() => { $('again').disabled = false; $('again').focus(); }, 700); // so a stray grab doesn't restart
};
$('flee').onclick = () => adjourn(); $('start').onclick = () => start(120); $('quick').onclick = () => start(60); $('again').onclick = () => start(ROUND); $('menu').onclick = () => { G = fresh(); setMode('intro'); show('intro'); }; $('resume').onclick = resume; $('pause').onclick = pause;
$('sound').onclick = e => { const on = S.toggle(); e.target.textContent = on ? 'Sound on' : 'Sound off'; e.target.setAttribute('aria-pressed', on); e.target.blur(); };
const aim = e => { look.x = e.clientX / innerWidth * 2 - 1; look.y = 1 - e.clientY / innerHeight * 2; };
addEventListener('pointermove', aim);
$('stage').addEventListener('pointerdown', e => { if (e.button) return; aim(e); grab(); });
$('stage').addEventListener('contextmenu', e => e.preventDefault());
[['goL', () => swerve(-1)], ['goR', () => swerve(1)], ['goJ', jump], ['goS', slide]].forEach(([id, f]) => $(id).addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); f(); }));
const keys = {};
addEventListener('keydown', e => {
  if (e.key === 'Escape' || e.key === 'p') return mode === 'pause' ? resume() : pause();
  if (mode !== 'play' || e.target.tagName === 'BUTTON') return; keys[e.key] = 1; if (e.key === ' ' && !e.repeat) grab(); if (!e.repeat) { const k = e.key.toLowerCase(); if (k === 'a') swerve(-1); if (k === 'd') swerve(1); if (k === 'w') jump(); if (k === 's') slide(); } if (e.key === ' ' || e.key.startsWith('Arrow')) e.preventDefault();
});
addEventListener('keyup', e => delete keys[e.key]);
document.addEventListener('visibilitychange', () => document.hidden && pause());
const size = () => { const w = innerWidth, h = innerHeight; renderer.setSize(w, h, false); cam.aspect = w / h; cam.fov = w < h ? 62 : 50; cam.updateProjectionMatrix(); };
addEventListener('resize', size); size();

/* ---------- Frame ---------- */
const step = dt => {
  if (mode === 'court') return courtStep(dt);
  street(dt);   dogFrame(dt); drive(dt); catFrame(dt); evolve(dt); props.forEach(p => { p.wv += (-p.w * 190 - p.wv * 7) * dt; p.w += p.wv * dt; p.g.rotation.z = p.w * .12; });
  for (const a of arms) { a.frame(dt, clock, mode === 'play' ? .25 + G.time / ROUND * .75 : .1); if (a.state === 'lunge' && a.t >= REACH) contact(a); }
  for (const b of [...balls, ...flies]) {
    if (b.state === 'off') { b.g.visible = false; continue; }
    if (b.state === 'held') {
      b.t += dt; const h = b.arm.gripWorld(); b.vel.copy(h).sub(b.pos).multiplyScalar(4); b.pos.lerp(h, 1 - Math.exp(-38 * dt));
      if (b.t < .3) b.squash = Math.max(b.squash, .28);
      if (b.t > .36) { b.state = 'gone'; b.goal = 0; shed(b.pos, 14, .7); }
    }
    if (b.state === 'gone' && b.size < .03) b.state = 'off';
    b.frame(dt, b === ball ? { x: (look.x * halfW(.8) - b.pos.x) * 4, y: (look.y * halfH(.8) - (b.pos.y - EYE.y)) * 4 } : { x: 0, y: 0 });
    if (b.state === 'held') { b.g.updateMatrixWorld(true); b.arm.tips().forEach((t, i) => b.fur.worldToLocal(b.u.tips.value[i].copy(t))); }
  }
  lintFrame(dt);
};
let prev = performance.now(), avg = 16;
const tick = (real, now) => { // everything except drawing, so whole rounds can be simulated
  const dt = Math.min(real, .1); clock += dt;
  if (mode === 'play') {
    G.time += real; if (run.gap < FAR) G.since += real; // the streak fuse waits while he is out of reach
    // the round runs on the wall clock, never on frame count
    if (G.since > QUICK && G.streak) G.streak = 0;
    const sec = Math.max(0, Math.ceil(ROUND - G.time)), stage = Math.min(3, Math.floor(G.time / STAGE));
    if (stage > G.stage) { G.stage = stage; toast(ZONES[stage].name + '!'); S.beep(2); if (ball.state === 'free' && ball.kind !== 'king') ball.r = STAGES[stage].r; }
    if (sec !== G.sec) { G.sec = sec; if (sec <= 10 && sec) { S.beep(); S.heart(); } }
    if (!G.king && G.time > ROUND - 15) { // finale
      G.king = 1; endStrike(); chase.on = 0; squirrel.visible = false; item.on = 0; zoom.on = 0; trail.list.forEach(g => g.visible = false); run.hold = 0; wipeRoad(); if (ball.state === 'free') { ball.state = 'gone'; ball.goal = 0; } nextBall = .5; toast(`The Dingle King! ${KING} grabs!`); say('Not him. Anyone but him.'); S.horn();
    }
    if (G.time >= ROUND) finish();
    const kx = (keys.ArrowRight || 0) - (keys.ArrowLeft || 0), ky = (keys.ArrowUp || 0) - (keys.ArrowDown || 0); if (kx || ky) { look.x = clamp(look.x + kx * 1.5 * dt, -1, 1); look.y = clamp(look.y + ky * 1.9 * dt, -1, 1); }
    if (mode === 'play' && ball.state !== 'free') { if (evo.on <= 0) nextBall -= dt; if (nextBall <= 0 && evo.on <= 0) spawn(); }
    hud();
  } else if (mode === 'intro' && ball.state !== 'free') spawn();
  watch.draw(mode === 'intro' ? 120 : G.sec, G.stage, mode === 'play' && G.sec <= 10 && now % 500 < 250);
  const n = Math.max(1, Math.ceil(dt / .009)); for (let i = 0; i < n; i++) step(dt / n);
  if (ball.state === 'free' && Math.random() < ball.vel.length() * dt * 9) shed(ball.pos, 1, .12);
  look.yaw += (-look.x * .075 - look.yaw) * (1 - Math.exp(-7 * dt)); look.pitch += (look.y * .045 - look.pitch) * (1 - Math.exp(-7 * dt));
  cam.position.copy(EYE); const jog = calm ? 0 : Math.min(1, run.v / 4); cam.position.y += Math.abs(Math.sin(run.ph)) * .016 * jog; cam.position.x += Math.sin(run.ph) * .009 * jog; cam.rotation.set(PITCH + look.pitch, look.yaw, Math.sin(run.ph) * .007 * jog - clamp(me.v * .02, -.07, .07)); if (mode === 'court') { const tall = cam.aspect < 1, want = SEAT[court.who] * (tall ? 1 : .22); court.x += (want - court.x) * (1 - Math.exp(-5 * dt)); cam.position.set(court.x, tall ? 1.5 : 1.55, tall ? .25 : .1); cam.rotation.set(tall ? -.14 : -.1, 0, 0); } cam.updateMatrixWorld();
  cam0.copy(cam); cam0.updateMatrixWorld(); // unshaken camera used for aiming
  return dt;
};
const frame = now => {
  requestAnimationFrame(frame); const real = Math.max(0, (now - prev) / 1000); prev = now; if (mode === 'pause') return renderer.render(scene, cam);
  const dt = tick(real, now);
  trauma = Math.max(0, trauma - dt * 2.4); shakeT += dt * 34; if (!calm) { const k = trauma * trauma * .05; cam.rotation.x += Math.sin(shakeT * 1.3) * k; cam.rotation.y += Math.sin(shakeT * 1.7 + 1) * k; cam.rotation.z += Math.sin(shakeT * 1.1 + 2) * k * 1.4; }
  burstT += dt * 3.2; burst.visible = burstT < 1; if (burst.visible) { burst.scale.setScalar(.03 + ease(burstT) * .13); burst.material.opacity = 1 - burstT; }
  if ((bubbleT -= dt) > 0) { const q = project(cat.talk > 0 ? cat.head.getWorldPosition(v3()) : evo.who ? evo.who.pos : dog.head.getWorldPosition(v3())), e = $('bubble'), w = e.offsetWidth; e.style.transform = `translate(${clamp(q.x - w * .3, 12, innerWidth - w - 12)}px,${evo.who && cat.talk <= 0 ? (evo.on > 0 ? innerHeight * .66 : q.y + innerHeight * .1) : clamp(q.y + innerHeight * .13, 120, innerHeight * (mode === 'end' && innerWidth < 641 ? .16 : .5))}px)`; } else $('bubble').hidden = true;
  $('ring').style.transform = `translate(${(look.x + 1) / 2 * innerWidth}px,${(1 - look.y) / 2 * innerHeight}px)`;
  S.frame(relPos(ball.pos), ball.vel.length(), clamp(G.time / ROUND * .7 + G.streak * .04, 0, 1), mode === 'play' && ball.state === 'free', mode === 'play' ? G.stage + (G.king === 1 || zoom.on > 0 ? 3 : 0) : -1, chase.on > 0);
  // drop resolution on slow machines; resizing clears the canvas, so it happens before drawing
  avg = lerp(avg, Math.min(real * 1000, 100), .04); if (avg > 23 && ++slow > 45 && ratio > .8) { ratio *= .82; renderer.setPixelRatio(ratio); size(); slow = 0; } else if (avg < 20) slow = 0;
  renderer.render(scene, cam);
  if (snap > 0 && (snap -= dt) <= 0) { // souvenir photo, copied straight after drawing
    const c = renderer.domElement, k = Math.min(c.width / 480, c.height / 320), w = 480 * k, h = 320 * k; film.getContext('2d').drawImage(c, (c.width - w) / 2, (c.height - h) * .45, w, h, 0, 0, 480, 320); G.photo = film.toDataURL('image/jpeg', .8);
  }
};
document.fonts?.load('40px "Lilita One"').catch(() => {});
spawn();
$('start').disabled = false; $('start').textContent = 'Full chase, 2 min'; $('quick').disabled = false;
window.dingleberry = { get g() { return G; }, get ball() { return ball; }, get mode() { return mode; }, arms, look, project, STAGES, step, dog, brain, run, chase, toot, fx, item, take, road, place, swerve, jump, slide, spawn, zoom, addZoom, flies, trail, evo, learn, tick, grab, busy, me, sightBlocked, onTarget, start, court, plead, nextLine, adjourn, LAWS, get law() { return law; }, set sentence(k) { sentence = k; }, cat, catHead, boop }; // for tests and tinkering
requestAnimationFrame(t => { prev = t; frame(t); });
})();
