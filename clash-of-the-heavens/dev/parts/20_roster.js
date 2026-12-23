/* ============================================================================
   5. ROSTER: stats and frame data
   Distances are pixels, speeds are pixels per frame, times are frames (60 per second).
   A move: s startup, a active, t total, c earliest frame to chain, d damage,
   b base knockback, g knockback growth, ang launch angle (90 is straight up),
   x/y/w/h hitbox measured from the feet, lu forward lunge, n number of hits.
   ========================================================================== */
const mv = (pose, s, a, t, d, b, g, ang, box, o) => Object.assign({ pose, s, a, t, c: s + a + 1, d, b, g, ang, x: box[0], y: box[1], w: box[2], h: box[3], lu: 3.2, n: 1 }, o);
/* Everything besides the three-hit combo, built from how strong, slow and long a god's weapon is:
   a quick and a charged attack to the side, up and down, a running attack and five attacks in the air.
   p names the poses, o changes single numbers for one god. */
function moveset(pow, slow, r, p, o = {}) {
  const q = (key, pose, s, a, t, d, b, g, ang, box, x) => Object.assign(mv(pose, s, a, t, Math.round(d * pow * 10) / 10, b, g, ang, box, Object.assign({ heavy: true }, x)), o[key]);
  const M = {
    side: q('side', p.side[0], 8 + slow, 4, 25 + slow * 2, 7.6, 32, 74, 38, [2, -82, 72 + r, 50], { lu: 5, heavy: false }),
    sideBig: q('sideBig', p.side[1], 15 + slow * 2, 5, 45 + slow * 3, 13.4, 34, 98, 39, [0, -100, 88 + r, 94], { lu: 7, smash: true }),
    up: q('up', p.up[0], 8 + slow, 5, 26 + slow * 2, 6.8, 36, 70, 86, [-34, -130 - r * 0.6, 88, 122 + r * 0.6], { lu: 1, heavy: false, tall: true }),
    upBig: q('upBig', p.up[1], 14 + slow * 2, 6, 44 + slow * 3, 12.6, 36, 96, 88, [-46, -146 - r * 0.7, 104, 136 + r * 0.7], { lu: 0, smash: true, tall: true }),
    down: q('down', p.down[0], 8, 4, 23 + slow * 2, 5.6, 34, 40, 74, [0, -36, 78 + r * 0.7, 38], { lu: 2, low: true, heavy: false }),
    downBig: q('downBig', p.down[1], 14 + slow * 2, 6, 45 + slow * 3, 12, 36, 88, 30, [-(66 + r * 0.55), -48, 132 + r * 1.1, 52], { lu: 0, smash: true, low: true, out: true }),
    dash: q('dash', p.dash, 6 + slow, 9, 36 + slow, 8, 46, 60, 62, [0, -78, 66 + r * 0.4, 74], { lu: 0, dash: true }),
    n: q('n', p.n || 'airSpin', 5 + slow, 12, 31 + slow * 2, 7.4, 28, 74, 50, [-44 - r * 0.35, -90, 92 + r * 0.7, 84], { air: 'n', lu: 0 }),
    f: q('f', p.f, 8 + slow, 5, 33 + slow * 2, 10, 30, 84, 40, [0, -96, 66 + r, 84], { air: 'f', lu: 0 }),
    b: q('b', p.b || 'backKick', 8 + slow, 5, 33 + slow * 2, 11.4, 32, 88, 38, [-(64 + r), -86, 74 + r, 64], { air: 'b', lu: 0, back: true }),
    u: q('u', 'up', 6 + slow, 6, 30 + slow * 2, 8, 32, 82, 84, [-34, -132 - r * 0.75, 74, 78 + r * 0.5], { air: 'u', lu: 0, tall: true }),
    d: q('d', 'down', 10 + slow, 7, 38 + slow * 2, 10.5, 26, 78, -78, [-22, -38, 50, 54 + r * 0.55], { air: 'd', lu: 0 })
  };
  M.side.big = M.sideBig; M.up.big = M.upBig; M.down.big = M.downBig;
  return M;
}
const SWORD = { side: ['slashFar', 'slashSide'], up: ['slashUp', 'upper'], down: ['sweep', 'slam'], dash: 'dashKick', f: 'airSlash' };
const POLE = { side: ['thrust', 'slashSide'], up: ['thrustUp', 'upper'], down: ['sweep', 'slam'], dash: 'dashThrust', f: 'airThrust' };
const MAUL = { side: ['slashSide', 'overhead'], up: ['slashUp', 'upper'], down: ['sweep', 'slam'], dash: 'dashRam', f: 'airSlash' };
const FINISH = (pose, s, a, t, d, b, g, ang, box, o) => mv(pose, s, a, t, d, b, g, ang, box, Object.assign({ heavy: true }, o));

const GODS = [
  {
    id: 'zeus', name: 'Zeus', native: 'ΖΕΥΣ', side: 'greek', role: 'All-rounder', color: '#2f6fd6', fx: ['#ffffff', '#ffe66b', '#4fb7ff'],
    scale: 1, body: { leg: 19.5, torso: 29, arm: 15, sh: 11, bulk: 1.06, head: 11 }, hw: 19, h: 92,
    weight: 99, run: 8.5, air: 6.4, jump: 205, jump2: 188, grav: 0.56, fall: 10, fast: 15.5, acc: 1.15, fric: 0.95,
    stance: { a1: 30, a2: 62, w: 118, b1: -24, b2: 78 },
    combo: [mv('slashDown', 4, 3, 16, 3.2, 20, 8, 60, [2, -84, 70, 60]), mv('slashUp', 4, 3, 17, 3.4, 20, 8, 65, [2, -92, 70, 74]), FINISH('thrust', 7, 4, 30, 7, 38, 72, 44, [4, -82, 92, 50], { lu: 6 })],
    moves: moveset(0.98, 0, 16, SWORD, { sideBig: { shock: 18 }, upBig: { shock: 14 } })
  },
  {
    id: 'poseidon', name: 'Poseidon', native: 'ΠΟΣΕΙΔΩΝ', side: 'greek', role: 'Mid-range control', color: '#128c9c', fx: ['#eafffb', '#46e6d6', '#1573a8'],
    scale: 1.03, body: { leg: 19.5, torso: 29.5, arm: 15, sh: 11.4, bulk: 1.1, head: 11 }, hw: 20, h: 95,
    weight: 109, run: 7.1, air: 5.7, jump: 194, jump2: 182, grav: 0.55, fall: 9.7, fast: 15, acc: 0.95, fric: 0.9,
    stance: { a1: 40, a2: 40, w: 164, b1: -20, b2: 60 },
    combo: [mv('thrust', 5, 3, 20, 4, 21, 8, 50, [6, -78, 114, 38]), mv('slashSide', 5, 3, 21, 4.2, 21, 8, 60, [0, -88, 106, 66]), FINISH('overhead', 10, 4, 38, 7.6, 37, 72, 52, [0, -112, 116, 114], { lu: 4 })],
    moves: moveset(0.96, 1, 36, POLE)
  },
  {
    id: 'athena', name: 'Athena', native: 'ΑΘΗΝΑ', side: 'greek', role: 'Tactician', color: '#6d7fc4', fx: ['#ffffff', '#ffe9a8', '#7fb4ff'],
    scale: 1, body: { leg: 20.0, torso: 28, arm: 14.8, sh: 9.4, bulk: 0.9, head: 10.6 }, hw: 18, h: 93,
    weight: 95, run: 7.4, air: 6.3, jump: 208, jump2: 192, grav: 0.54, fall: 9.6, fast: 15, acc: 1.1, fric: 0.95,
    stance: { a1: -24, a2: 74, w: 104, b1: 40, b2: 58, v: 90 },
    combo: [mv('thrust', 4, 3, 17, 3.2, 20, 8, 48, [6, -72, 92, 32]), mv('bash', 5, 3, 20, 4, 22, 9, 58, [2, -80, 56, 60], { lu: 5 }), FINISH('thrust', 8, 4, 33, 6.6, 36, 70, 38, [6, -76, 104, 40], { lu: 7 })],
    moves: moveset(0.9, 0, 26, Object.assign({}, POLE, { side: ['thrust', 'thrust'], dash: 'dashBash' }))
  },
  {
    id: 'apollo', name: 'Apollo', native: 'ΑΠΟΛΛΩΝ', side: 'greek', role: 'Sun archer', color: '#eda21a', fx: ['#fffbe0', '#ffd23a', '#ff7a1e'],
    scale: 1, body: { leg: 20.2, torso: 28.4, arm: 15, sh: 10.2, bulk: 0.95, head: 10.8 }, hw: 18, h: 93,
    weight: 98, run: 7.9, air: 6.9, jump: 214, jump2: 200, grav: 0.52, fall: 9.2, fast: 14.8, acc: 1.15, fric: 0.95,
    stance: { t: 3, a1: 2, a2: 38, w: 72, b1: -16, b2: 84, l1: 18, k1: -18 },
    combo: [mv('slashUp', 4, 3, 16, 2.8, 20, 8, 60, [2, -84, 66, 62]), mv('slashDown', 4, 3, 17, 2.8, 20, 8, 62, [2, -88, 68, 66]), FINISH('spinKick', 6, 4, 30, 6.4, 38, 70, 42, [0, -82, 74, 60], { lu: 6 })],
    moves: moveset(1.2, 0, 14, Object.assign({}, SWORD, { side: ['spinKick', 'slashSide'], f: 'airKick' }))
  },
  {
    id: 'hades', name: 'Hades', native: 'ΑΙΔΗΣ', side: 'greek', evil: true, role: 'Heavyweight tank', color: '#4b2e63', fx: ['#ffe9b0', '#ff6a2b', '#8a1420'],
    tall: 0.92, scale: 1.14, body: { leg: 19.5, torso: 30, arm: 15.5, sh: 13.4, bulk: 1.28, head: 11 }, hw: 25, h: 107,
    weight: 134, run: 6.5, air: 5.7, jump: 184, jump2: 186, grav: 0.61, fall: 11, fast: 17, acc: 0.8, fric: 0.85,
    stance: { a1: 44, a2: 32, w: 170, b1: -16, b2: 58, l1: 18, k1: -20 },
    combo: [mv('slashSide', 7, 4, 25, 5.4, 23, 9, 58, [0, -98, 100, 74], { tough: true }), mv('slashUp', 7, 4, 27, 5.6, 23, 9, 64, [0, -118, 100, 100], { tough: true }), FINISH('overhead', 13, 5, 46, 11, 40, 78, 42, [0, -124, 114, 126], { lu: 6, tough: true })],
    moves: moveset(1.13, 3, 30, MAUL, { sideBig: { tough: true }, upBig: { tough: true }, downBig: { tough: true, quake: true } })
  },
  {
    id: 'ares', name: 'Ares', native: 'ΑΡΗΣ', side: 'greek', evil: true, role: 'Rushdown brawler', color: '#96161f', fx: ['#fff2e0', '#ff5a40', '#a31018'],
    scale: 1.02, body: { leg: 19.5, torso: 28.5, arm: 15, sh: 11.6, bulk: 1.12, head: 11 }, hw: 20, h: 95,
    weight: 103, run: 7.9, air: 6.1, jump: 200, jump2: 180, grav: 0.62, fall: 11, fast: 16.5, acc: 1.2, fric: 1,
    stance: { t: 9, a1: -14, a2: 96, w: 118, b1: 34, b2: 62, v: 142, l1: 24, l2: 30, k1: -20, k2: 16 },
    combo: [mv('slashDown', 3, 3, 16, 2.9, 20, 8, 58, [2, -84, 64, 62], { lu: 4.5 }), mv('slashFar', 4, 3, 17, 2.9, 20, 8, 62, [2, -86, 68, 64], { lu: 4.5 }), FINISH('dual', 7, 4, 33, 6.6, 35, 70, 40, [0, -92, 80, 76], { lu: 7 })],
    moves: moveset(0.93, 0, 12, { side: ['slashSide', 'dual'], up: ['slashUp', 'upper'], down: ['sweep', 'slam'], dash: 'dashRam', f: 'airDual' })
  },
  {
    id: 'medusa', name: 'Medusa', native: 'ΜΕΔΟΥΣΑ', side: 'greek', evil: true, role: 'Venomous trapper', color: '#2f6b3c', fx: ['#f4ffd8', '#94e64a', '#2f7a3a'],
    tall: 0.92, scale: 1, body: { leg: 20, torso: 28, arm: 15, sh: 9.2, bulk: 0.9, head: 10.8 }, hw: 18, h: 93,
    weight: 94, run: 7.6, air: 6.6, jump: 206, jump2: 196, grav: 0.55, fall: 9.6, fast: 15.4, acc: 1.2, fric: 1,
    stance: { t: 8, a1: -6, a2: 66, w: 84, b1: 58, b2: 54, v: 160, l1: 22, l2: 26, k1: -16, k2: 14 },
    combo: [mv('claw', 3, 4, 16, 2.6, 19, 7, 58, [0, -84, 64, 60], { lu: 4.5 }), mv('slashFar', 4, 3, 17, 2.8, 20, 8, 62, [0, -86, 76, 62], { lu: 4 }), FINISH('flurry', 6, 14, 36, 1.7, 36, 74, 46, [0, -90, 84, 74], { n: 4, last: 4, lu: 5 })],
    moves: moveset(1.2, 0, 20, { side: ['claw', 'flurry'], up: ['slashUp', 'upper'], down: ['sweep', 'slam'], dash: 'dashKick', f: 'airSlash' }, { down: { venom: 90 }, sideBig: { n: 4, last: 8.4, d: 1.9, a: 12, venom: 120 } })
  },
  {
    id: 'kronos', name: 'Kronos', native: 'ΚΡΟΝΟΣ', side: 'greek', evil: true, role: 'Lord of time', color: '#46536b', fx: ['#fff6dc', '#ecc766', '#7f93b8'],
    tall: 0.96, scale: 1.08, body: { leg: 20, torso: 29.5, arm: 15.4, sh: 12, bulk: 1.1, head: 11 }, hw: 21, h: 101,
    weight: 112, run: 6.3, air: 5.7, jump: 196, jump2: 190, grav: 0.52, fall: 9.2, fast: 15, acc: 0.85, fric: 0.85,
    stance: { t: 6, a1: 40, a2: 40, w: 172, b1: 10, b2: 74, l1: 16, k1: -18 },
    combo: [mv('slashSide', 6, 4, 22, 4.4, 21, 8, 58, [0, -92, 104, 70]), mv('slashUp', 6, 4, 24, 4.6, 21, 8, 64, [0, -112, 104, 96]), FINISH('overhead', 11, 5, 42, 9, 38, 76, 48, [0, -120, 116, 122], { lu: 5 })],
    moves: moveset(1.2, 2, 36, Object.assign({}, MAUL, { side: ['slashSide', 'slashSide'], down: ['sweep', 'spin'], dash: 'dashThrust' }))
  },
  {
    id: 'shiva', name: 'Shiva', native: 'शिव', side: 'hindu', role: 'Combo speedster', color: '#4b84c9', fx: ['#fff4d0', '#ff8a2a', '#3f86ff'],
    scale: 1, body: { leg: 20.0, torso: 28.5, arm: 15, sh: 10.4, bulk: 0.96, head: 11 }, hw: 18, h: 93,
    weight: 92, run: 9.5, air: 7.2, jump: 212, jump2: 198, grav: 0.6, fall: 10.8, fast: 16.5, acc: 1.45, fric: 1.15,
    stance: { a1: 36, a2: 44, w: 166, b1: 70, b2: 62, l1: 26, l2: 34, k1: -14, k2: 12 },
    combo: [mv('spinKick', 3, 3, 13, 2.4, 19, 7, 60, [0, -78, 62, 52], { lu: 4.5 }), mv('slashSide', 3, 3, 13, 2.4, 19, 7, 60, [0, -86, 78, 62], { lu: 4.5 }), FINISH('spin', 6, 9, 32, 2.2, 33, 68, 60, [-30, -90, 118, 70], { lu: 5, n: 2, last: 4 })],
    moves: moveset(1.1, 0, 16, { side: ['spinKick', 'slashSide'], up: ['kickUp', 'upper'], down: ['sweep', 'spin'], dash: 'dashKick', f: 'airKick' }, { n: { n: 3, d: 2, last: 4.4 } })
  },
  {
    id: 'vishnu', name: 'Vishnu', native: 'विष्णु', side: 'hindu', role: 'Precision zoner', color: '#d99a16', fx: ['#fffbe0', '#ffcf3a', '#3f8bff'],
    tall: 0.92, scale: 1, body: { leg: 20.0, torso: 28.5, arm: 15, sh: 10.4, bulk: 0.98, head: 11 }, hw: 18, h: 95,
    weight: 99, run: 7.4, air: 7.1, jump: 228, jump2: 220, grav: 0.41, fall: 7.3, fast: 12.5, acc: 1, fric: 0.9,
    stance: { t: 1, a1: 8, a2: 34, w: 24, b1: 18, b2: 92, l1: 8, l2: 6, k1: -10, k2: 6 },
    combo: [mv('slashDown', 4, 3, 17, 3.2, 20, 8, 60, [2, -84, 74, 62]), mv('slashUp', 4, 3, 18, 3.4, 20, 8, 66, [2, -94, 74, 76]), FINISH('spin', 8, 7, 33, 7, 37, 72, 62, [-44, -92, 142, 72], { lu: 3 })],
    moves: moveset(1.04, 0, 16, { side: ['bash', 'slashSide'], up: ['slashUp', 'upper'], down: ['sweep', 'spin'], dash: 'dashThrust', f: 'airSlash' })
  },
  {
    id: 'hanuman', name: 'Hanuman', native: 'हनुमान', side: 'hindu', role: 'Aerial bruiser', color: '#e8661c', fx: ['#fff6da', '#ffb02e', '#e0491b'],
    scale: 1.09, body: { leg: 18.5, torso: 30, arm: 16, sh: 13.2, bulk: 1.3, head: 11 }, hw: 24, h: 101,
    weight: 118, run: 6.7, air: 6.6, jump: 272, jump2: 228, grav: 0.66, fall: 11.6, fast: 17.5, acc: 1, fric: 0.9,
    stance: { t: 7, a1: -30, a2: 150, w: 226, b1: 14, b2: 56, l1: 24, l2: 34, k1: -24, k2: 22 },
    combo: [mv('slashSide', 7, 4, 25, 5.2, 23, 9, 58, [0, -94, 88, 74]), mv('slashUp', 7, 4, 27, 5.4, 23, 9, 66, [0, -110, 86, 94]), FINISH('overhead', 13, 5, 46, 10.4, 38, 76, 68, [0, -118, 102, 122], { lu: 5, quake: true, tough: true })],
    moves: moveset(1.28, 2, 20, Object.assign({}, MAUL, { b: 'tailKick' }), { downBig: { quake: true } })
  },
  {
    id: 'indra', name: 'Indra', native: 'इंद्र', side: 'hindu', role: 'Agile sky king', color: '#1c9bb4', fx: ['#f4ffff', '#6ff0ff', '#ffd24a'],
    scale: 1, body: { leg: 19.5, torso: 28.5, arm: 15, sh: 10.8, bulk: 1, head: 11 }, hw: 18, h: 94,
    weight: 96, run: 7.6, air: 8.4, jump: 222, jump2: 206, grav: 0.52, fall: 9.3, fast: 15, acc: 1.1, fric: 0.95,
    stance: { a1: 34, a2: 46, w: 160, b1: -26, b2: 74 },
    combo: [mv('thrust', 4, 3, 16, 3.3, 20, 8, 50, [6, -74, 98, 36]), mv('thrustUp', 4, 3, 17, 3.4, 20, 8, 66, [4, -102, 94, 62]), FINISH('slashUp', 7, 4, 32, 6.8, 36, 72, 66, [0, -124, 98, 110], { lu: 5 })],
    moves: moveset(0.91, 0, 28, POLE)
  },
  {
    id: 'kali', name: 'Kali', native: 'काली', side: 'hindu', role: 'Glass cannon', color: '#a3123a', fx: ['#ffe6e6', '#ff3350', '#7a0420'],
    scale: 0.99, body: { leg: 20.0, torso: 27.5, arm: 15, sh: 9.4, bulk: 0.9, head: 11 }, hw: 18, h: 91,
    weight: 76, run: 8.8, air: 6.9, jump: 206, jump2: 190, grav: 0.62, fall: 11.2, fast: 17, acc: 1.35, fric: 1.05,
    stance: { t: 12, a1: -8, a2: 92, w: 122, b1: 58, b2: 40, l1: 28, l2: 38, k1: -22, k2: 18 },
    combo: [mv('claw', 3, 6, 17, 1.7, 18, 6, 58, [0, -84, 60, 60], { n: 2, lu: 5 }), mv('slashDown', 3, 6, 18, 1.8, 18, 6, 62, [0, -88, 72, 66], { n: 2, lu: 5 }), FINISH('flurry', 5, 17, 40, 1.2, 36, 76, 44, [0, -92, 76, 74], { n: 5, last: 4.4, lu: 5 })],
    moves: moveset(1.1, 0, 14, { side: ['slashSide', 'flurry'], up: ['slashUp', 'upper'], down: ['sweep', 'spin'], dash: 'dashKick', f: 'airSlash' }, { sideBig: { n: 4, last: 9.6, d: 2, a: 12 } })
  },
  {
    id: 'ganesha', name: 'Ganesha', native: 'गणेश', side: 'hindu', role: 'Mighty trickster', color: '#d8466a', fx: ['#fff4e0', '#ffa64a', '#e0427a'],
    tall: 0.9, scale: 1.08, body: { leg: 17.5, torso: 30.5, arm: 15.4, sh: 13, bulk: 1.34, head: 12 }, hw: 26, h: 99,
    weight: 126, run: 6.7, air: 6.3, jump: 192, jump2: 196, grav: 0.58, fall: 10.4, fast: 16.5, acc: 0.9, fric: 0.85,
    stance: { t: 2, a1: 8, a2: 34, w: 50, b1: 34, b2: 80, l1: 16, l2: 12, k1: -18, k2: 10 },
    combo: [mv('slashSide', 6, 4, 23, 4.8, 22, 9, 58, [0, -92, 84, 72]), mv('slashUp', 6, 4, 25, 5, 22, 9, 64, [0, -108, 84, 92]), FINISH('overhead', 12, 5, 43, 9.8, 38, 76, 50, [0, -116, 98, 118], { lu: 5, tough: true })],
    moves: moveset(1.34, 2, 16, MAUL, { downBig: { quake: true }, dash: { tough: true } })
  },
  {
    id: 'ravana', name: 'Ravana', native: 'रावण', side: 'hindu', evil: true, role: 'Ten-headed sorcerer', color: '#6a1d63', fx: ['#ffeaff', '#d65aff', '#6a1488'],
    tall: 0.86, scale: 1.05, body: { leg: 19.8, torso: 29.5, arm: 15.2, sh: 12.2, bulk: 1.12, head: 11 }, hw: 21, h: 99,
    weight: 108, run: 6.9, air: 6.1, jump: 200, jump2: 192, grav: 0.55, fall: 9.8, fast: 15.4, acc: 1, fric: 0.9,
    stance: { t: 3, a1: 6, a2: 42, w: 62, b1: 26, b2: 84, l1: 16, k1: -18 },
    combo: [mv('slashDown', 5, 3, 18, 3.8, 21, 8, 60, [2, -88, 82, 66]), mv('slashUp', 5, 3, 19, 4, 21, 8, 65, [2, -100, 82, 82]), FINISH('slashSide', 8, 4, 34, 7.6, 38, 74, 44, [0, -96, 98, 80], { lu: 6 })],
    moves: moveset(1.08, 1, 24, SWORD)
  },
  {
    id: 'mahishasura', name: 'Mahisha', native: 'महिषासुर', side: 'hindu', evil: true, role: 'Unstoppable demon', color: '#5f3820', fx: ['#ffe9c0', '#ff7a2e', '#5a1c10'],
    tall: 0.78, scale: 1.14, body: { leg: 18.8, torso: 30.5, arm: 16, sh: 14, bulk: 1.36, head: 11.6 }, hw: 26, h: 106,
    weight: 132, run: 6.6, air: 5.3, jump: 188, jump2: 184, grav: 0.64, fall: 11.4, fast: 17.4, acc: 0.85, fric: 0.85,
    stance: { t: 12, a1: 4, a2: 44, w: 58, b1: 40, b2: 54, l1: 24, l2: 30, k1: -24, k2: 20 },
    combo: [mv('bash', 6, 4, 24, 5.1, 23, 9, 56, [0, -92, 78, 72], { tough: true }), mv('slashSide', 7, 4, 26, 5.3, 23, 9, 60, [0, -100, 92, 80], { tough: true }), FINISH('overhead', 13, 5, 45, 11, 40, 78, 46, [0, -122, 106, 124], { lu: 6, tough: true })],
    moves: moveset(1, 3, 22, MAUL, { sideBig: { tough: true }, upBig: { tough: true }, dash: { tough: true } })
  }
];
/* Heroic proportions for the drawings: long legs under a small head. */
GODS.forEach(g => { g.body.leg *= 1.15; g.body.torso *= 1.05; g.body.arm *= 1.08; });
/* Fighting stances: feet apart, knees bent, weapon ready. */
const WIDE = { l1: 34, l2: 34, k1: -17, k2: 20 }, FIRM = { l1: 28, l2: 26, k1: -16, k2: 16 }, ROBE = { l1: 22, l2: 18, k1: -15, k2: 12 };
for (const [ids, s] of [['ares hanuman kali medusa mahishasura shiva', WIDE], ['zeus poseidon apollo indra ganesha ravana', FIRM], ['athena hades vishnu kronos', ROBE]]) for (const id of ids.split(' ')) Object.assign(GODS.find(g => g.id === id).stance, s);
Object.assign(GODS.find(g => g.id === 'apollo').stance, { t: 5, a1: 52, a2: 22, w: 72, b1: -20, b2: 96 });
for (const [id, k] of [['ganesha', 0.9], ['mahishasura', 0.86], ['hanuman', 0.8]]) GODS.find(g => g.id === id).headK = k;
const godById = id => GODS.find(g => g.id === id);

/* ---- Melee animation: a wind-up pose and a strike pose, plus the swipe it draws. ---- */
const LEGS_FWD = { l1: 38, l2: 34, k1: -36, k2: 6 }, LEGS_BACK = { l1: 18, l2: 24, k1: -24, k2: 14 };
const STRIKES = {
  slashDown: { w: { t: -10, a1: 205, a2: 25, w: 236, b1: 24, b2: 60, ...LEGS_BACK }, h: { t: 20, a1: 62, a2: 6, w: 52, b1: -52, b2: 40, ...LEGS_FWD }, arc: [212, 34] },
  slashUp: { w: { t: 18, a1: -40, a2: 12, w: -46, b1: 40, b2: 50, l1: 32, l2: 46, k1: -22, k2: 28 }, h: { t: -10, a1: 142, a2: 14, w: 160, b1: -40, b2: 30, l1: 24, l2: 8, k1: -24, k2: 4 }, arc: [4, 188] },
  slashSide: { w: { t: -8, tw: -24, a1: 150, a2: 60, w: 226, b1: 30, b2: 70, ...LEGS_BACK }, h: { t: 16, a1: 86, a2: 6, w: 84, b1: -64, b2: 20, ...LEGS_FWD }, arc: [186, 52] },
  slashFar: { w: { t: -4, b1: 200, b2: 30, v: 232, a1: 20, a2: 60, w: 100, ...LEGS_BACK }, h: { t: 20, b1: 68, b2: 6, v: 58, a1: -46, a2: 60, w: 20, ...LEGS_FWD }, arc: [206, 40] },
  dual: { w: { t: -14, a1: 208, a2: 20, w: 240, b1: 214, b2: 20, v: 250, l1: 16, l2: 20, k1: -26, k2: 14 }, h: { t: 28, a1: 74, a2: 4, w: 58, b1: 88, b2: 4, v: 82, l1: 48, l2: 46, k1: -42, k2: 6 }, arc: [222, 26] },
  thrust: { w: { t: -8, a1: -62, a2: 128, w: 90, b1: 74, b2: 14, l1: 12, l2: 24, k1: -26, k2: 24 }, h: { t: 22, a1: 84, a2: 4, w: 90, b1: -62, b2: 20, l1: 50, l2: 48, k1: -44, k2: 4, hx: 5 }, stab: 90 },
  thrustUp: { w: { t: -4, a1: -48, a2: 128, w: 112, b1: 74, b2: 14, l1: 16, l2: 30, k1: -24, k2: 26 }, h: { t: 8, a1: 112, a2: 2, w: 116, b1: -50, b2: 20, ...LEGS_FWD }, stab: 114 },
  overhead: { w: { t: -18, a1: 218, a2: 12, w: 262, b1: 206, b2: 10, l1: 20, l2: 10, k1: -26, k2: 14, hy: -3 }, h: { t: 34, a1: 56, a2: 4, w: 44, b1: 62, b2: 2, l1: 50, l2: 58, k1: -40, k2: 16 }, arc: [250, 16] },
  bash: { w: { t: -8, b1: -20, b2: 120, v: 90, a1: -20, a2: 70, w: 60, ...LEGS_BACK }, h: { t: 20, b1: 92, b2: 2, v: 90, a1: -58, a2: 60, w: 70, ...LEGS_FWD }, arc: [140, 48] },
  claw: { w: { t: -4, b1: 196, b2: 36, a1: 20, a2: 90, w: 150, ...LEGS_BACK }, h: { t: 24, b1: 62, b2: 18, a1: -40, a2: 80, w: 60, ...LEGS_FWD }, arc: [196, 36], triple: true },
  flurry: { w: { t: -10, a1: 200, a2: 30, w: 232, b1: 30, b2: 60, ...LEGS_BACK }, h: { t: 24, a1: 64, a2: 6, w: 48, b1: -30, b2: 40, l1: 46, l2: 44, k1: -40, k2: 6 }, arc: [214, 28], cycle: true, triple: true },
  spinKick: { w: { t: -6, tw: 40, l1: 40, l2: 96, k1: -6, k2: 10, a1: -30, a2: 40, b1: 60, b2: 30, w: 150 }, h: { t: -26, tw: 360, l1: 96, l2: 4, k1: -12, k2: 12, a1: -60, a2: 20, b1: 100, b2: 10, w: 150 }, arc: [150, 62] },
  spin: { w: { t: 4, tw: -50, a1: 60, a2: 40, w: 70, b1: -40, b2: 30, l1: 20, l2: 30, k1: -20, k2: 24 }, h: { t: 6, tw: 360, a1: 92, a2: 2, w: 90, b1: -92, b2: -2, v: -90, l1: 24, l2: 20, k1: -30, k2: 14 }, ring: true },
  airSlash: { w: { t: -10, a1: 210, a2: 24, w: 240, b1: 20, b2: 60, l1: 50, l2: 84, k1: -4, k2: 70 }, h: { t: 26, a1: 58, a2: 4, w: 46, b1: -60, b2: 30, l1: 20, l2: 50, k1: -46, k2: 40 }, arc: [226, 14] },
  airDual: { w: { t: -10, a1: 208, a2: 20, w: 236, b1: 214, b2: 16, v: 246, l1: 50, l2: 84, k1: 0, k2: 70 }, h: { t: 24, a1: 62, a2: 4, w: 44, b1: 84, b2: 4, v: 78, l1: 20, l2: 50, k1: -46, k2: 40 }, arc: [226, 14] },
  airThrust: { w: { t: -6, a1: -60, a2: 126, w: 86, b1: 70, b2: 20, l1: 50, l2: 90, k1: 4, k2: 76 }, h: { t: 20, a1: 82, a2: 4, w: 84, b1: -60, b2: 20, l1: 26, l2: 60, k1: -44, k2: 30 }, stab: 86 },
  airSpin: { w: { t: 6, tw: -40, a1: 70, a2: 40, w: 80, b1: -40, b2: 40, l1: 50, l2: 80, k1: 10, k2: 80 }, h: { t: 8, tw: 360, a1: 92, a2: 2, w: 86, b1: -92, b2: -2, v: -90, l1: 40, l2: 60, k1: -30, k2: 50 }, ring: true },
  up: { w: { t: 14, a1: 40, a2: 30, w: 60, b1: -20, b2: 50, l1: 46, l2: 80, k1: 20, k2: 84 }, h: { t: -14, a1: 184, a2: 4, w: 206, b1: -40, b2: 30, l1: 12, l2: 12, k1: -26, k2: 34 }, arc: [92, 262] },
  upper: { w: { t: 24, a1: -30, a2: 10, w: -40, b1: 40, b2: 40, l1: 48, l2: 86, k1: -14, k2: 66 }, h: { t: -12, a1: 178, a2: 6, w: 196, b1: -50, b2: 20, l1: 22, l2: 6, k1: -26, k2: 4, hy: -2 }, arc: [20, 262] },
  sweep: { w: { t: 26, a1: -20, a2: 40, w: 20, b1: 30, b2: 60, l1: 58, l2: 110, k1: -10, k2: 84 }, h: { t: 30, a1: 48, a2: 10, w: 74, b1: -60, b2: 20, l1: 74, l2: 14, k1: -4, k2: 96 }, ring: true, low: true },
  slam: { w: { t: -14, a1: 210, a2: 14, w: 240, b1: 200, b2: 14, v: 240, l1: 18, l2: 14, k1: -22, k2: 14, hy: -4 }, h: { t: 36, a1: 42, a2: 2, w: 30, b1: 46, b2: 2, v: 30, l1: 58, l2: 96, k1: -30, k2: 66 }, ring: true, low: true },
  kickUp: { w: { t: 6, a1: -40, a2: 30, w: 150, b1: 40, b2: 40, l1: 60, l2: 110, k1: -8, k2: 20 }, h: { t: -30, a1: -70, a2: 10, w: 150, b1: 90, b2: 10, l1: 158, l2: 4, k1: -8, k2: 6 }, arc: [40, 210] },
  dashKick: { w: { t: -6, a1: -30, a2: 40, w: 140, b1: 50, b2: 40, l1: 70, l2: 100, k1: 10, k2: 60 }, h: { t: -40, a1: -60, a2: 20, w: 150, b1: 80, b2: 10, l1: 86, l2: 2, k1: 44, k2: 96, hy: 4 }, stab: 82, low: true },
  dashThrust: { w: { t: 10, a1: -50, a2: 120, w: 86, b1: 70, b2: 14, l1: 40, l2: 60, k1: -30, k2: 40 }, h: { t: 34, a1: 82, a2: 2, w: 86, b1: -60, b2: 10, l1: 60, l2: 54, k1: -54, k2: 10, hx: 5 }, stab: 88 },
  dashRam: { w: { t: 14, a1: -40, a2: 100, w: 60, b1: -30, b2: 90, v: 60, l1: 46, l2: 70, k1: -30, k2: 50 }, h: { t: 46, h: 8, a1: -30, a2: 100, w: 50, b1: -46, b2: 90, v: 40, l1: 62, l2: 60, k1: -54, k2: 18 }, arc: [150, 30] },
  dashBash: { w: { t: 4, b1: 10, b2: 110, v: 90, a1: -30, a2: 70, w: 60, l1: 40, l2: 60, k1: -30, k2: 40 }, h: { t: 32, b1: 90, b2: 2, v: 90, a1: -60, a2: 50, w: 60, l1: 60, l2: 54, k1: -54, k2: 12 }, arc: [140, 40] },
  airKick: { w: { t: 4, a1: -40, a2: 40, w: 150, b1: 40, b2: 50, l1: 40, l2: 110, k1: 10, k2: 90 }, h: { t: -24, a1: -70, a2: 10, w: 150, b1: 90, b2: 10, l1: 94, l2: 2, k1: 6, k2: 86 }, stab: 88 },
  backKick: { w: { t: 6, a1: 40, a2: 60, w: 130, b1: 40, b2: 60, l1: 60, l2: 120, k1: 40, k2: 116 }, h: { t: 44, a1: 60, a2: 20, w: 120, b1: 70, b2: 20, l1: -86, l2: 2, k1: 20, k2: 100 }, stab: -86 },
  tailKick: { w: { t: 6, tw: 30, a1: 40, a2: 60, w: 160, b1: 40, b2: 60, l1: 60, l2: 110, k1: 40, k2: 100 }, h: { t: 30, a1: -80, a2: 4, w: -84, b1: 70, b2: 20, l1: -70, l2: 6, k1: 20, k2: 90 }, arc: [-150, -40] },
  down: { w: { t: 4, a1: 150, a2: 40, w: 24, b1: 140, b2: 40, v: 10, l1: 78, l2: 118, k1: 56, k2: 116 }, h: { t: 14, a1: 20, a2: -2, w: 2, b1: 28, b2: -4, v: 4, l1: 34, l2: 96, k1: -30, k2: 76 }, stab: 0 }
};
for (const k in STRIKES) { STRIKES[k].w = mkPose(STRIKES[k].w); STRIKES[k].h = mkPose(STRIKES[k].h); }
