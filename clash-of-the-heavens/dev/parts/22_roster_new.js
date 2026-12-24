/* The gods of the north, the Nile, the rising sun and their cousins. BUILD holds four kinds of body, FORMS the way each
   kind of weapon is swung; every god changes single numbers from there. */
const BUILD = {
  lithe: { scale: 0.99, hw: 17.5, h: 92, weight: 86, run: 8.3, air: 6.9, jump: 214, jump2: 202, grav: 0.53, fall: 9.3, fast: 14.9, acc: 1.18, fric: 0.96, body: { leg: 20.4, torso: 27.6, arm: 14.9, sh: 9.2, bulk: 0.88, head: 10.8 }, stance: { a1: 24, a2: 58, w: 112, b1: -30, b2: 66, l1: 30, l2: 30, k1: -18, k2: 20 } },
  light: { scale: 0.99, hw: 18, h: 92, weight: 88, run: 8.6, air: 6.9, jump: 212, jump2: 200, grav: 0.54, fall: 9.5, fast: 15, acc: 1.2, fric: 0.97, body: { leg: 20.2, torso: 28, arm: 15, sh: 10.2, bulk: 0.94, head: 10.9 }, stance: { t: 6, a1: 28, a2: 62, w: 114, b1: -34, b2: 70, l1: 34, l2: 34, k1: -18, k2: 22 } },
  mid: { scale: 1.02, hw: 19.5, h: 95, weight: 101, run: 7.7, air: 6.3, jump: 204, jump2: 190, grav: 0.555, fall: 9.8, fast: 15.3, acc: 1.08, fric: 0.94, body: { leg: 19.7, torso: 29, arm: 15.1, sh: 11.4, bulk: 1.08, head: 11 }, stance: { a1: 32, a2: 54, w: 120, b1: -24, b2: 70, l1: 28, l2: 26, k1: -16, k2: 16 } },
  heavy: { scale: 1.12, tall: 0.93, hw: 24.5, h: 105, weight: 124, run: 6.7, air: 5.75, jump: 188, jump2: 185, grav: 0.6, fall: 10.7, fast: 16.7, acc: 0.86, fric: 0.87, body: { leg: 19, torso: 30, arm: 15.7, sh: 13.5, bulk: 1.3, head: 11.1 }, stance: { t: 8, a1: 40, a2: 40, w: 140, b1: -28, b2: 74, l1: 32, l2: 32, k1: -18, k2: 20 } }
};
const CLAWS = { side: ['claw', 'dual'], up: ['slashUp', 'upper'], down: ['sweep', 'slam'], dash: 'dashRam', f: 'airDual' };
const TWIN = { side: ['slashFar', 'dual'], up: ['slashUp', 'upper'], down: ['sweep', 'slam'], dash: 'dashKick', f: 'airDual' };
const KICKS = { side: ['spinKick', 'slashSide'], up: ['kickUp', 'upper'], down: ['sweep', 'slam'], dash: 'dashKick', f: 'airKick' };
/* Three quick blows for each kind of weapon; r is its reach, p its strength. */
const FORMS = {
  sword: (r, p) => [mv('slashDown', 4, 3, 16, 3.1 * p, 20, 8, 60, [2, -84, 66 + r, 60]), mv('slashUp', 4, 3, 17, 3.2 * p, 20, 8, 65, [2, -92, 66 + r, 74]), FINISH('slashSide', 7, 4, 30, 7 * p, 37, 72, 42, [2, -90, 80 + r, 62], { lu: 6 })],
  pole: (r, p) => [mv('thrust', 5, 3, 18, 3.4 * p, 20, 8, 50, [6, -76, 74 + r, 36]), mv('slashSide', 5, 3, 20, 3.8 * p, 21, 8, 60, [0, -88, 70 + r, 66]), FINISH('thrust', 8, 4, 33, 7.2 * p, 37, 71, 40, [6, -80, 86 + r, 46], { lu: 7 })],
  maul: (r, p) => [mv('slashSide', 7, 4, 24, 5 * p, 23, 9, 58, [0, -96, 68 + r, 74]), mv('slashUp', 7, 4, 26, 5.2 * p, 23, 9, 64, [0, -112, 68 + r, 96]), FINISH('overhead', 12, 5, 43, 10 * p, 40, 77, 44, [0, -118, 82 + r, 120], { lu: 5 })],
  claw: (r, p) => [mv('claw', 3, 3, 14, 2.8 * p, 19, 8, 58, [0, -86, 64 + r, 62]), mv('dual', 4, 3, 16, 3.2 * p, 20, 8, 62, [0, -90, 66 + r, 70]), FINISH('flurry', 6, 5, 29, 6.8 * p, 37, 72, 46, [0, -92, 76 + r, 78], { lu: 7 })],
  twin: (r, p) => [mv('slashFar', 3, 3, 14, 2.6 * p, 19, 8, 58, [0, -84, 64 + r, 60]), mv('slashUp', 4, 3, 15, 2.8 * p, 20, 8, 64, [0, -92, 64 + r, 74]), FINISH('dual', 6, 4, 28, 6.6 * p, 37, 72, 44, [0, -90, 78 + r, 74], { lu: 6 })],
  kick: (r, p) => [mv('slashUp', 4, 3, 15, 2.8 * p, 20, 8, 60, [2, -84, 62 + r, 62]), mv('slashDown', 4, 3, 16, 2.9 * p, 20, 8, 62, [2, -88, 62 + r, 66]), FINISH('spinKick', 6, 4, 29, 6.6 * p, 38, 71, 42, [0, -82, 70 + r, 60], { lu: 7 })]
};
const WIELD = { sword: SWORD, pole: POLE, maul: MAUL, claw: CLAWS, twin: TWIN, kick: KICKS };
/* form: weapon, strength, slowness, reach. num: changed numbers, body: changed proportions, over: changed moves. */
function newGod(id, name, native, from, side, role, color, fx, build, form, o = {}) {
  const B = BUILD[build], [w, pow, slow, reach] = form, body = Object.assign({}, B.body, o.body); body.leg *= 1.15; body.torso *= 1.05; body.arm *= 1.08;
  const g = Object.assign({ id, name, native, from, side, role, color, fx, aura: o.aura }, B, o.num, { body, stance: Object.assign({}, B.stance, o.stance), combo: FORMS[w](reach, pow), moves: moveset(pow, slow, reach, Object.assign({}, WIELD[w], o.poses), o.over || {}) }); if (o.evil) g.evil = true; if (o.headK) g.headK = o.headK; GODS.push(g);
}
const WEST = 'greek', EAST = 'hindu';
newGod('thor', 'Thor', 'ᚦᚢᚱ', 'Norse', WEST, 'Thunder bruiser', '#3f6c9c', ['#ffffff', '#9fe6ff', '#3a7ad6'], 'heavy', ['maul', 1.08, 2, 14], { aura: 'volt', num: { scale: 1.08, h: 102, weight: 120, run: 7, jump: 194, jump2: 188 }, over: { sideBig: { shock: 16 }, downBig: { quake: true, shock: 12 } } });
newGod('odin', 'Odin', 'ᚢᚦᛁᚾ', 'Norse', WEST, 'Wise tactician', '#44548c', ['#ffffff', '#8fb8ff', '#3a4a9c'], 'mid', ['pole', 0.98, 1, 32], { aura: 'rune', num: { scale: 1.05, h: 98, weight: 108, run: 7.1 }, stance: { a1: 36, a2: 44, w: 158, b1: -18, b2: 60 } });
newGod('loki', 'Loki', 'ᛚᚢᚴᛁ', 'Norse', WEST, 'Trickster', '#2f7a4a', ['#f0ffd8', '#7fe86a', '#1f7a4a'], 'light', ['twin', 0.96, 0, 10], { aura: 'smoke', evil: true, num: { weight: 85, run: 8.7 }, stance: { t: 10, a1: 10, a2: 80, w: 96, b1: 44, b2: 66, v: 88 } });
newGod('artemis', 'Artemis', 'ΑΡΤΕΜΙΣ', 'Greek', WEST, 'Moon archer', '#6f8fd0', ['#ffffff', '#bfe4ff', '#5a7ad6'], 'lithe', ['kick', 1.0, 0, 8], { aura: 'star', num: { weight: 84, run: 8.5, jump: 222 }, stance: { t: 3, a1: 2, a2: 38, w: 104, b1: -16, b2: 84 } });
newGod('hermes', 'Hermes', 'ΕΡΜΗΣ', 'Greek', WEST, 'Fastest of all', '#e0862e', ['#ffffff', '#ffe08a', '#2fb8a8'], 'light', ['kick', 1.1, 0, 14], { aura: 'feather', num: { weight: 86, run: 9.4, air: 7.5, jump: 220, jump2: 208, acc: 1.35 }, body: { sh: 9.8 } });
newGod('amaterasu', 'Amaterasu', '天照', 'Japanese', EAST, 'Radiant sun', '#e0562e', ['#fffbe0', '#ffcf4a', '#ff5a3a'], 'lithe', ['sword', 1.04, 0, 20], { aura: 'ember', num: { weight: 91, run: 7.6, scale: 1.01 }, stance: { a1: 30, a2: 50, w: 118, b1: 26, b2: 74, v: 90, l1: 24, l2: 20, k1: -15, k2: 14 } });
newGod('susanoo', 'Susanoo', '須佐之男', 'Japanese', EAST, 'Storm samurai', '#2a7a90', ['#f0ffff', '#6fe0e6', '#2a6ab0'], 'mid', ['sword', 1.12, 0, 26], { aura: 'gale', num: { weight: 103, run: 8 }, stance: { t: 12, a1: -34, a2: 40, w: 62, b1: 24, b2: 70 } });
newGod('raijin', 'Raijin', '雷神', 'Japanese', EAST, 'Drums of thunder', '#7a4fc0', ['#ffffff', '#fff06a', '#8a5aff'], 'heavy', ['twin', 1.14, 1, 10], { aura: 'volt', num: { scale: 1.05, h: 99, weight: 113, run: 7.4, jump: 200 }, stance: { t: 4, a1: 60, a2: 70, w: 120, b1: 50, b2: 80, v: 110, l1: 36, l2: 38, k1: -22, k2: 24 }, over: { sideBig: { shock: 14 }, downBig: { shock: 14 } } });
newGod('anubis', 'Anubis', '𓇋𓈖𓊪𓅱', 'Egyptian', EAST, 'Judge of souls', '#43406c', ['#fff0b8', '#e8b840', '#3a9ad0'], 'mid', ['pole', 0.97, 0, 28], { aura: 'sand', num: { weight: 98, run: 8 }, stance: { a1: 40, a2: 40, w: 160, b1: -24, b2: 66 } });
newGod('ra', 'Ra', '𓇳𓂝', 'Egyptian', EAST, 'Solar mage', '#e08a1e', ['#fffbe0', '#ffc83a', '#ff6a1e'], 'mid', ['pole', 0.9, 1, 22], { aura: 'ember', num: { weight: 100, run: 7.2 }, stance: { a1: 38, a2: 42, w: 164, b1: 20, b2: 80, l1: 24, l2: 20, k1: -15, k2: 14 } });
/* The two sides of the character screen, each in the order in which its gods were added. */
GODS.sort((a, b) => (a.side === EAST) - (b.side === EAST));
