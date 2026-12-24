/* ---- the wardrobe in use: Thor to Ra ---- */
dress('thor', [38, 38, 24, 48], [20, 54, 19], {
  col: { skin: '#e3a980', hair: '#d9541e', hair2: '#a83a18', cloth: '#4a5c7c', main: '#8a5a34', trim: '#c7d2e0', fur: '#b08a62', legs: '#5a4636' }, alt: { cloth: '#6a3a34', main: '#3f4a5c', hair: '#e8b04a', hair2: '#b87a26', fur: '#e6ddd0' },
  back(J, C) { cloak(J, C, C.fur, { w0: 20, w1: 40, len: 44, ragged: 4 }); mane(J, C.hair2, 27, { w: 9 }); },
  torso(J, C, B) { mailTop(C.cloth, C.trim, B, 9.4); straps(C.main, C.trim, B); furCollar(C.fur, B, 0.7); },
  skirt(J, C, B) { skirt(J, B, C.cloth, 0.96, { hem: C.trim, flare: 4 }); belt(J, B, C.main, 11, C.trim); hang(J, C.main, 26, 3, 6); },
  leg: { shoe: '#6a4228', greave: '#7a5236' }, arm: { cuff: '#8b97a8', cuff0: 0.1, glove: '#8b97a8' },
  head(J, C) { face(C.skin, 0, { brow: C.hair, chin: 12, iris: '#3f8fe0' }); beard(J, C.hair, 1.15, { skin: C.skin, w: 1.25 }); braid(J, 1, 20, C.hair, C.trim, 3, 96, 3.4); braid(J, 8, 18.6, C.hair, C.trim, 3, 84, 3.2); crop(J, C.hair, 'spiky'); circlet(C.trim, '#4fb7ff', -7.6); braid(J, -7, 2, C.hair, C.trim, 4, 98, 3); },
  held(J, C, side) { if (side === 'A' && !J.o.empty) along(J.hA, J.P.w, () => Arms.hammer(J)); }
});
dress('odin', [44, 40, 24, 50], [60, 98, 14], {
  col: { skin: '#dfae8c', hair: '#dfe3ea', hair2: '#a9b1c2', cloth: '#3a4568', main: '#26304e', trim: GOLD, armor: '#8b97a8', feather: '#2c3148', sleeve: '#4a5884' }, alt: { cloth: '#5a2f38', sleeve: '#7a4450', main: '#33202e', armor: '#b8894a', feather: '#e8e4dc' },
  back(J, C) { cloak(J, C, C.main, { x: 5, w0: 20, w1: 46, len: 66, hem: C.trim }); mane(J, C.hair2, 30, { w: 8 }); },
  torso(J, C, B) { cuirass(C.armor, C.trim, B, '#4fb7ff', 8.6); furCollar(C.feather, B, 0.8); },
  skirt(J, C, B) { skirt(J, B, C.cloth, 1.6, { hem: C.trim, flare: 7, w: 8.4 }); belt(J, B, '#6a4a30', 8, C.trim); hang(J, C.main, 34, 4, 6.4); },
  leg: { shoe: '#4a3a34', greave: '#8b97a8' }, arm: { cuff: GOLD, cuff0: 0.2 },
  pauldron(J, C, side) { if (side === 'B') guards('feather', '#2c3148', '#5a6488')(J, C, side); },
  over(J) { const s = J.sA, b = Math.sin(J.t * 0.11) * 1.4; frame([s[0] - 13, s[1] - 10 + b * 0.4], 0, () => { X.scale(-1.35, 1.35); leaf('#3a4266', -3, 2, 160, 13, 4); blob('#4a5480', -7, 2, -6, -5, 0, -8, 6, -5, 6, 2, 1, 6); ball('#4a5480', 5, -7, 4.6); poly('#e0a83e', 8.4, -8.6, 15.4, -5.6, 8.4, -4.6); dot('#ffd23a', 6.2, -7.8, 1.3); }); },
  head(J, C) { face(C.skin, 0, { brow: C.hair, chin: 11, iris: '#4fa8ff' }); poly('#241c28', -1.4, -4.4, 5.8, -3.6, 5.4, 3, 1.4, 4, -1, 2); line('#241c28', 1.8, -8, -5, 0, -3); line('#241c28', 1.8, 5, -2, 12, -4.8); beard(J, C.hair, 1.25, { skin: C.skin, w: 1.2, up: -14 }); helm(C.trim, C.armor, {}); headWing(C.feather, '#5a6488', -7, -8, 25, 216, 4, 15); },
  held(J, C, side) { if (side === 'A' && !J.o.empty) along(J.hA, J.P.w, () => Arms.gungnir(J)); }
});
dress('loki', [44, 36, 24, 34], [14, 38, 12], { dual: 38,
  col: { skin: '#eebf9a', hair: '#f07a26', hair2: '#b8481a', cloth: '#2e6a45', main: '#24303a', trim: '#e0b84a', snake: '#5ac07a', sleeve: '#3a8458', legs: '#2c3844' }, alt: { cloth: '#5a2f78', sleeve: '#7444a0', main: '#2a2236', hair: '#2a2430', hair2: '#4a3a5a', snake: '#c07ae0' },
  back(J, C) { cloak(J, C, C.main, { w0: 13, w1: 40, len: 54, ragged: 5 }); atHead(J, () => tress(C.hair2, [-8, -6, 158 + swayOf(J), 32, 9, 7], [-7, -2, 140 + swayOf(J), 28, 8, -6], [-6, 3, 122 + swayOf(J), 21, 7, 5])); },
  torso(J, C, B) { tunic(C.cloth, C.trim, B, 6.6); straps(C.main, C.trim, B); rope(C.snake, 2.6, 2, [-12, -23, -6, -30, 4, -31, 11, -27, 9, -21, 13, -17]); ball(C.snake, 13.4, -16.4, 3); dot('#ffe27a', 14.2, -17, 1); },
  skirt(J, C, B) { skirt(J, B, C.cloth, 1.28, { hem: C.trim, flare: 8, w: 7 }); belt(J, B, C.main, 7, C.trim); hang(J, C.main, 26, 4, 4.6, -4); },
  leg: { shoe: '#2a2a30', greave: '#3a4450' }, arm: { cuff: '#24303a', cuff0: 0.15 },
  maw: [7, 8.6, 1.05],
  head(J, C) { face(C.skin, 0, { brow: C.hair2, iris: '#5ae05a', mouth: false, chin: 10.4 }); X.beginPath(); X.moveTo(2, 6.4); X.quadraticCurveTo(6.6, 11.4, 12, 4.8); X.quadraticCurveTo(7, 8.2, 2, 6.4); X.closePath(); X.lineWidth = 1.7; X.strokeStyle = INK; X.stroke(); X.fillStyle = '#ffffff'; X.fill(); crop(J, C.hair, 'spiky'); tress(C.hair, [-8, -3, 118, 15, 5, 3], [10.8, -9, 58, 12, 4.4, -4]); },
  held(J, C, side) { if (J.o.empty) return; along(J['h' + side], side === 'A' ? J.P.w : J.P.v, () => Arms.dagger(J, '#c7d2e0', '#3fae5a')); }
});
dress('artemis', [54, 39, 22, 52], [16, 18, 48], {
  col: { skin: '#f0c6a4', hair: '#cfd6f2', hair2: '#93a0d6', cloth: '#f2f4fb', main: '#4f8a78', trim: '#c7d2e0' }, alt: { cloth: '#3a4676', main: '#8a4a8a', hair: '#5a3a30', hair2: '#8a5a42' },
  back(J, C) { const q = J.lean * 0.6; frame([J.neck[0] - 7, J.neck[1] + 10], q - 0.5, () => { for (const [x, y] of [[-3, -20], [1, -22], [4.6, -19]]) { line(INK, 2.6, x, y, x * 0.6, -6); line('#e8dcc0', 1.4, x, y, x * 0.6, -6); leaf('#8fd0ff', x, y + 2, -90, 8, 3); } poly('#8a5a34', -5, -12, 6, -12, 4.6, 14, -3.4, 14); line(GOLD, 2.4, -5, -9, 5.8, -9); }); cloak(J, C, C.main, { w0: 10, w1: 26, len: 32, hem: C.trim }); const s = swayOf(J); atHead(J, () => tress(C.hair2, [-7, -13, 160 + s, 46, 10, 9], [-6, -12, 142 + s, 50, 10, -9], [-6, -11, 124 + s, 44, 9, 8])); },
  torso(J, C, B) { bodice(C, B, C.cloth, C.trim, '#8fd0ff'); rimmed('#8a5a34', 2.6, -8.6, -25, 7.6, -4); },
  skirt(J, C, B) { skirt(J, B, C.cloth, 0.86, { hem: C.main, flare: 9, w: 7.4 }); belt(J, B, C.main, 6.4, C.trim); },
  leg: { shoe: '#8a5a34', straps: '#8a5a34' }, arm: { cuff: '#8a5a34', band: '#c7d2e0', cuff0: 0.3 },
  head(J, C) { face(C.skin, 0, { lash: true, brow: C.hair2, iris: '#5a9ae8', lips: '#d8606a' }); crop(J, C.hair, 'part'); ball(C.hair, -8.6, -13, 5); band(C.trim, [-9.6, -10], [-5, -14.6], 0, 1, 3); circlet(C.trim, null, -8.6); X.beginPath(); X.arc(5.4, -14.6, 6, 0.3, 2.84); X.quadraticCurveTo(5.4, -9.4, 11.1, -12.8); X.closePath(); inked('#e6f2ff'); },
  held(J, C, side) { if (side === 'A' && !J.o.empty) along(J.hA, J.P.w, () => Arms.moonbow(J)); }
});
dress('hermes', [64, 40, 24, 28], [34, 48, 17], {
  col: { skin: '#e8b48a', hair: '#8a4f26', hair2: '#6a3818', cloth: '#fbf6ea', main: '#e8762a', trim: GOLD, feather: '#ffffff' }, alt: { cloth: '#2f6a78', main: '#f0c23a', hair: '#e8c26a', hair2: '#b8893a' },
  back(J, C) { const s = swayOf(J, 34), n = J.neck; rope(C.main, 5, 5.4, strand(J, n[0] - 5, n[1] + 1, 46, -60 + s * 0.2, -18, 0.4, 6)); rope(shadeOf(C.main), 4.4, 5, strand(J, n[0] - 4, n[1] + 3, 36, -40, -22, 1.6, 6)); },
  torso(J, C, B) { bareChest(C, B, 6.8); const T = B.torso; poly(C.cloth, -10.8, -T * 0.94, -4, -T, 8.4, -T * 0.24, 8, 2, -8, 2, -9, -T * 0.4); rimmed(C.trim, 2, -4, -T * 0.98, 8.6, -T * 0.26); blob(C.main, -11, -T * 0.86, -7, -T * 1.12, 3, -T * 1.14, 11, -T * 0.94, 7, -T * 0.78, -3, -T * 0.76); ball(C.trim, 7, -T * 0.88, 3); },
  skirt(J, C, B) { skirt(J, B, C.cloth, 0.84, { hem: C.trim, flare: 8, w: 7.4 }); belt(J, B, '#8a5a34', 6.4, C.trim); poly('#8a5a34', J.hip[0] - 11, J.hip[1] - 1, J.hip[0] - 4, J.hip[1] - 1, J.hip[0] - 4, J.hip[1] + 8, J.hip[0] - 12, J.hip[1] + 8); },
  leg: { shoe: '#c98a2c', straps: '#c98a2c' }, arm: { cuff: GOLD },
  over(J) { const f = Math.sin(J.t * 0.3) * 12 * Math.min(1, Math.abs(J.lift) + 0.3); for (const k of ['K', 'L']) { const p = J['f' + k]; for (let i = 0; i < 3; i++) leaf(k === 'K' ? '#cfd8ee' : '#ffffff', p[0] - 4, p[1] - 8, 206 - i * 22 + f, 15 - i * 2.4, 4.4); } },
  head(J, C) { face(C.skin, 0, { brow: C.hair, iris: '#2fae9a', chin: 10 }); tress(C.hair, [-8, 0, 122, 10, 5, 3], [-7.4, 4, 104, 8, 4.6, 2]); hair(C.hair, -10, 5, -10.6, -7, 0, -10, 12.4, -8, 12.4, -4, 8, -6.6, 2, -5, -4, -5.4, -6, 1); poly(C.trim, -13, -5, -10, -8, -9.4, -14, -3, -19, 5, -18.4, 10, -13.6, 11, -9, 18, -7, 12, -5.4, 0, -8); line(C.main, 2.6, -9.8, -8.6, 0, -11.4, 10.8, -9.6); headWing(C.feather, '#cfe0f4', -4, -11, 21, 214, 4, 16); },
  held(J, C, side) { if (side === 'A' && !J.o.empty) along(J.hA, J.P.w, () => Arms.caduceus(J)); }
});
dress('amaterasu', [58, 42, 40, 66], [16, 62, 12], { dual: 14, round: 48,
  col: { skin: '#f6d2b4', hair: '#2a1c30', hair2: '#4a3050', cloth: '#fdf6ec', main: '#d8342a', trim: GOLD, sleeve: '#fdf6ec' }, alt: { sleeve: '#f7d9e4', cloth: '#f7d9e4', main: '#7a3aa8', hair: '#f4ead0', hair2: '#cdb890' },
  back(J, C) { frame([J.neck[0] - 3, J.neck[1] - 2], J.t * 0.004, () => { X.translate(0, 3); sunHalo(C.trim, '#ff9a3a', 32, 16, 13); }); cloak(J, C, C.main, { w0: 12, w1: 40, len: 60, hem: C.trim }); mane(J, C.hair, 58, { w: 10, a0: 150, a1: 96, two: C.hair2 }); },
  torso(J, C, B) { kimonoTop(C.cloth, C.main, B, 6.4); },
  skirt(J, C, B) { skirt(J, B, C.main, 1.76, { hem: C.trim, flare: 8, w: 8 }); belt(J, B, C.trim, 9, '#ff5a3a'); hang(J, C.cloth, 40, 4, 5.4, -2); },
  leg: { shoe: '#fdf6ec' }, arm: { cuff: GOLD }, pauldron(J, C, side) { wideSleeve(C.cloth, C.main)(J, C, side); },
  head(J, C) { face(C.skin, 0, { lash: true, brow: C.hair, iris: '#ff8a1e', lips: '#d8342a' }); dot('#d8342a', 6.6, -7, 1.5); crop(J, C.hair, 'bangs'); tress(C.hair, [-7.6, 6, 92 + swayOf(J, 8), 24, 6, 2]); crown(C.trim, '#ff5a3a', 5, 12, -12); line(C.trim, 1.6, -8, -9, -8, 3); dot('#d8342a', -8, 3.4, 1.8); },
  held(J, C, side) { if (J.o.empty) return; if (side === 'A') along(J.hA, J.P.w, () => Arms.tsurugi(J)); else frame([J.hB[0] + 4, J.hB[1] - 3], 0, () => { ball(C.trim, 0, 0, 11); for (let i = 0; i < 8; i++) dot('#ff9a3a', Math.cos(i * 0.785) * 9, Math.sin(i * 0.785) * 9, 1.3); dot('#bfeaff', 0, 0, 7); flat('#ffffff', -4, -3, 0, -6, 4, -4, -3, 4); }); }
});
dress('susanoo', [60, 57, 24, 56], [22, 72, 14], {
  col: { skin: '#dda273', hair: '#1f2436', hair2: '#3a4666', cloth: '#26536e', main: '#e8eef0', trim: '#5ad0d6', bead: '#4fc08a' }, alt: { cloth: '#5a2334', main: '#f2d9a0', trim: '#f0a03a', hair: '#dfe3ea', hair2: '#9aa6bc' },
  back(J, C) { const s = swayOf(J, 34); mane(J, C.hair2, 38, { w: 9, a0: 172, a1: 116 }); atHead(J, () => tress(C.hair, [-6, -14, 196 + s, 40, 10, -9], [-5, -13, 176 + s, 50, 11, 9], [-6, -11, 156 + s, 46, 10, -8])); const n = J.neck; rope(C.main, 5, 5.4, strand(J, n[0] - 5, n[1] + 6, 50, -52 + s * 0.2, -16, 0.4, 6)); },
  torso(J, C, B) { bareChest(C, B, 8); const T = B.torso; poly(C.cloth, -B.sh - 1, -T * 0.96, -5, -T * 1.04, 8.4, -T * 0.2, 8, 2, -8.4, 2, -9.4, -T * 0.5); rimmed(C.main, 2.6, -5, -T * 1.02, 8.8, -T * 0.2); for (let i = 0; i < 7; i++) { const a = 0.35 + (i / 6) * 2.4; ball(i === 3 ? '#e8504a' : C.bead, 1.6 + Math.cos(a) * 9.6, -T * 0.96 + Math.sin(a) * 11, i === 3 ? 3.2 : 2.3); } },
  skirt(J, C, B) { skirt(J, B, C.cloth, 1.52, { hem: C.main, flare: 11, w: 9 }); belt(J, B, C.main, 9, C.trim); for (const q of [-6, 1, 8]) poly('#ffffff', J.hip[0] + q, J.hip[1] + 2, J.hip[0] + q + 5, J.hip[1] + 6, J.hip[0] + q + 1, J.hip[1] + 9, J.hip[0] + q + 6, J.hip[1] + 15, J.hip[0] + q - 2, J.hip[1] + 9); },
  leg: { shoe: '#4a3a34' }, arm: { cuff: '#e8eef0', cuff0: 0.2 }, pauldron(J, C, side) { if (side === 'A') guards('sode', C.cloth, C.trim)(J, C, side); },
  head(J, C) { face(C.skin, 0, { brow: C.hair, iris: '#4fe0e6', chin: 11.4, stubble: C.hair }); tress(C.hair, [4, 9.6, 92, 9, 4.6, 2], [7.4, 9.4, 78, 7, 3.8, -2]); crop(J, C.hair, 'spiky'); ball(C.hair, -5, -16, 5); band(C.main, [-8.6, -13], [-2, -17.6], 0, 1, 3.4); rimmed(C.main, 2.6, -10.4, -4.6, 0, -9.4, 12.6, -7.6); tress(C.hair, [9.8, -9, 62, 13, 4, -4]); },
  held(J, C, side) { if (side === 'A' && !J.o.empty) along(J.hA, J.P.w, () => Arms.katana(J, '#23407a', '#cfe8f4')); }
});
dress('raijin', [48, 44, 26, 30], [18, 30, 12], { dual: 30, round: 74,
  col: { skin: '#e0563c', hair: '#fdf6e6', hair2: '#d8c6b0', hide: '#f2b13a', main: '#5a3ab0', trim: GOLD, horn: '#ffe9a8' }, alt: { skin: '#6a7ad0', hide: '#eef0f6', main: '#c23a5a', hair: '#ffd23a', hair2: '#e0902a' },
  back(J, C) { const n = J.neck, x = n[0] - 6, y = n[1] + 2, q = J.t * 0.006; frame([x, y], 0, () => { arcLine(INK, 7, 0, 0, 48, 0, TAU); arcLine('#b8442e', 4.4, 0, 0, 48, 0, TAU); for (let i = 0; i < 8; i++) { const a = q + (i / 8) * TAU, b = [Math.cos(a) * 48, Math.sin(a) * 48]; ball('#8a2a22', b[0], b[1], 13); ball(C.trim, b[0], b[1], 10.6); dot('#fdf1d6', b[0], b[1], 8); X.save(); X.translate(b[0], b[1]); X.rotate(-J.t * 0.02); for (let k = 0; k < 3; k++) { X.rotate(TAU / 3); X.beginPath(); X.arc(2.4, 0, 2.2, 0, TAU); X.moveTo(4.6, 0); X.quadraticCurveTo(5, 4.4, 0.6, 5.4); X.lineWidth = 1.5; X.strokeStyle = C.main; X.stroke(); X.fillStyle = C.main; X.fill(); } X.restore(); } }); const s = swayOf(J); atHead(J, () => tress(C.hair2, [-8, -10, 200 + s, 26, 9, -5], [-9, -4, 178 + s, 30, 9, 5], [-8, 2, 156 + s, 28, 9, -5], [-7, 7, 136 + s, 22, 8, 4])); },
  torso(J, C, B) { bareChest(C, B, 9); rope(C.main, 3.4, 3.4, [-B.sh, -B.torso * 0.9, -2, -B.torso * 0.62, B.sh, -B.torso * 0.94]); },
  skirt(J, C, B) { skirt(J, B, C.hide, 0.86, { flare: 7, w: 9.4, deco: d => { for (const [x, y] of [[-6, 7], [1, 11], [7, 8], [-3, 17], [5, 19]]) poly('#3a2430', d.h[0] + x - 3, d.top + y, d.h[0] + x + 3, d.top + y - 1.6, d.h[0] + x + 1, d.top + y + 3); } }); belt(J, B, C.main, 8, C.trim); hang(J, C.main, 26, 2, 5.4); },
  leg: { anklet: GOLD }, arm: { cuff: GOLD, band: GOLD },
  maw: [7, 8.4, 1.25],
  head(J, C) { face(C.skin, '#fff06a', { brow: C.hair, chin: 12, glow: true, mouth: false }); X.beginPath(); X.moveTo(0.4, 6.4); X.quadraticCurveTo(7, 5, 12.4, 5.6); X.quadraticCurveTo(12, 11.6, 6.4, 12); X.quadraticCurveTo(1.6, 11, 0.4, 6.4); X.closePath(); inked('#7a1426'); teeth(1.4, 6.6, 12, 6, 4, 2.4); for (const x of [2.4, 10.4]) poly('#ffffff', x - 1.4, 11, x + 1.4, 11, x, 5.4); crop(J, C.hair, 'spiky'); tress(C.hair, [3, -14, 268, 16, 7, 2]); hornOut(C.horn, 9, -12, [12, -18, 11, -24, 8, -28], 3.4); hornOut(C.horn, -4, -13, [-7, -20, -7, -26, -4, -31], 3.8); },
  held(J, C, side) { if (J.o.empty) return; along(J['h' + side], side === 'A' ? J.P.w : J.P.v, () => Arms.drumstick(J)); }
});
dress('anubis', [30, 34, 36, 36], [56, 72, 16], {
  col: { skin: '#3a3a56', face: '#2c2c44', ear: '#e8b84a', cloth: '#f8f0dc', main: '#2f7ab8', trim: GOLD, stripe: '#23407a' }, alt: { skin: '#8a6248', face: '#e8dcc8', ear: '#c2303a', main: '#a8303a', cloth: '#2e2a40' },
  back(J, C) { cloak(J, C, C.main, { w0: 9, w1: 24, len: 40, hem: C.trim }); },
  torso(J, C, B) { bareChest(C, B, 7.4); usekh(C.trim, C.main, '#d8483a', B); },
  skirt(J, C, B) { kilt(J, C, B, C.cloth, C.trim, C.main, '#d8483a'); },
  leg: { shoe: '#c98a2c', straps: '#c98a2c' }, arm: { cuff: GOLD, band: GOLD, cuff0: 0.3 }, maw: false,
  head(J, C) { nemes(C.trim, C.stripe, C.trim); BEAST.canine(J, C.face, null, '#ffd23a', { ear: 21, inner: C.ear, kohl: C.ear }); rimmed(C.trim, 2.4, -9, -6, -3, -12.4, 5, -14, 11, -9); gem('#35c5e0', 5, -13, 2.6); line(C.trim, 2.2, -9.4, 6, -3, 9.4, 4, 9.6); },
  held(J, C, side) { if (side === 'A' && !J.o.empty) along(J.hA, J.P.w, () => Arms.wasStaff(J)); }
});
dress('ra', [48, 58, 30, 40], [54, 72, 24], {
  col: { skin: '#c47a44', feather: '#2f7ab8', face: '#f4e6c8', cloth: '#fdf6e6', main: '#e8582a', trim: GOLD, stripe: '#e8582a' }, alt: { skin: '#8a5636', feather: '#7a2f3a', main: '#2fa09a', stripe: '#2fa09a', cloth: '#f7dfa8' },
  back(J, C) { backWings(J, C.trim, C.feather, 44, 5); },
  torso(J, C, B) { bareChest(C, B, 7.8); usekh(C.trim, C.feather, C.main, B); },
  skirt(J, C, B) { skirt(J, B, C.cloth, 1.5, { hem: C.trim, hemW: 4, flare: 7, w: 8 }); belt(J, B, C.trim, 8.6, C.main); hang(J, C.main, 36, 4, 6.4, -2); hang(J, C.trim, 30, 4, 2.4, -2); },
  leg: { shoe: '#c98a2c', straps: '#c98a2c' }, arm: { cuff: GOLD, band: GOLD, cuff0: 0.3 }, maw: false,
  head(J, C) { arcLine(INK, 5.4, 1, -30, 13.4, 0, TAU); arcLine(C.trim, 3.4, 1, -30, 13.4, 0, TAU); ball('#ff6a2a', 1, -30, 12); dot('#ffd07a', 4, -34, 3.4); nemes(C.trim, C.stripe, C.trim); BEAST.falcon(J, C.feather, C.face, '#ffb01e', { mark: '#1f2a44' }); rimmed(C.trim, 2.4, -10, -5, -4, -12.6, 5, -14.4, 11, -9); },
  held(J, C, side) { if (side === 'A' && !J.o.empty) along(J.hA, J.P.w, () => Arms.sunStaff(J)); }
});

/* ---- Freya to Narasimha ---- */
dress('freya', [56, 40, 24, 62], [22, 70, 14], {
  col: { skin: '#f7d0b0', hair: '#f4c850', hair2: '#cf9430', cloth: '#c23a6a', main: '#7a4f38', trim: GOLD, feather: '#a87a52', tip: '#f0dcc0' }, alt: { cloth: '#2f7a8a', feather: '#e8eef6', tip: '#8fb0d8', hair: '#d8602e', hair2: '#a83c1a' },
  back(J, C) { cloak(J, C, C.main, { w0: 12, w1: 34, len: 50 }); const s = (J.sway + J.lift) * 14, x = J.neck[0] - 3, y = J.neck[1] + 6; for (let r = 2; r >= 0; r--) for (let i = 0; i < 5; i++) leaf(r % 2 ? C.tip : C.feather, x - r * 4 - i * 2.4, y + r * 12 + i * 2, 142 - i * 13 + s + r * 3, 24 + r * 3, 6.4); mane(J, C.hair2, 52, { w: 9, a0: 156, a1: 100, two: C.hair }); },
  torso(J, C, B) { bodice(C, B, C.cloth, C.trim, '#ff9a3a', { scales: true }); furCollar(C.feather, B, 0.72); gem('#ffb03a', 5, -B.torso * 0.9, 3.4); },
  skirt(J, C, B) { skirt(J, B, C.cloth, 1.24, { hem: C.trim, flare: 9, w: 7.6 }); belt(J, B, C.main, 7, C.trim); hang(J, C.tip, 24, 3, 4.6); },
  leg: { shoe: '#6a4632', greave: '#c98a4a' }, arm: { cuff: GOLD, cuff0: 0.25, band: GOLD },
  head(J, C) { face(C.skin, 0, { lash: true, brow: C.hair2, iris: '#3fae7a', lips: '#c8405a' }); crop(J, C.hair, 'part'); braid(J, -7.4, 4, C.hair, C.trim, 6, 92, 3.8); circlet(C.trim, '#ff9a3a', -8.4); headWing(C.tip, C.feather, -7, -8, 21, 208, 4, 16); },
  held(J, C, side) { if (side === 'A' && !J.o.empty) along(J.hA, J.P.w, () => Arms.norseSword(J, '#fbe9c8', 56)); }
});
dress('heimdall', [46, 40, 28, 56], [28, 88, 18], {
  col: { skin: '#e8b48c', hair: '#fbf0d0', hair2: '#d8c08a', cloth: '#fbf7ee', main: '#4f6fb8', trim: GOLD, armor: '#f0c14a', sleeve: '#fbf7ee', horn: '#e6c27e' }, alt: { cloth: '#38406a', sleeve: '#4a5488', main: '#c2502e', armor: '#cfd8e6', hair: '#6a4a34', hair2: '#4a3224' },
  back(J, C) { cloak(J, C, C.main, { x: 4, w0: 18, w1: 44, len: 62, hem: C.trim }); mane(J, C.hair2, 24, { w: 8 }); },
  torso(J, C, B) { cuirass(C.armor, '#fff6dc', B, '#5ad0ff', 9); rimmed('#7a4f38', 2.8, -11, -26, 9, -3); },
  skirt(J, C, B) { skirt(J, B, C.cloth, 1.3, { hem: C.trim, flare: 6, w: 8.8 }); ['#ff5a5a', '#ffb03a', '#ffe66b', '#5ae07a', '#4fb7ff', '#b07aff'].forEach((c, i) => hang(J, c, 33 - i * 1.4, 8 - i * 2.1, 1.5, 2 + i)); belt(J, B, '#7a4f38', 9, C.trim); const h = J.hip; frame([h[0] - 10, h[1] + 7], 0.5, () => { X.beginPath(); X.moveTo(-8, -2); X.quadraticCurveTo(2, 6, 10, -7); X.lineTo(15, -1); X.quadraticCurveTo(5, 12, -8, 2); X.closePath(); inked('#fff0cc'); line(GOLD, 2.4, 9.6, -7, 15, -1); }); },
  leg: { shoe: '#d9a43a', greave: '#f0c14a' }, arm: { cuff: GOLD, cuff0: 0.1 }, pauldron(J, C, side) { guards('plate', C.armor, '#fff6dc')(J, C, side); },
  head(J, C) { face(C.skin, 0, { brow: C.hair2, chin: 11.4, iris: '#ffb01e' }); beard(J, C.hair, 0.5, { skin: C.skin }); helm(C.armor, '#fff6dc', {}); for (const s of [0, 1]) { const x = s ? -5 : 6, k = s ? 1 : 0.8; if (!s) hornOut(shadeOf(C.horn), x, -12, [12, -21, 21, -20, 24, -13, 19, -9], 4); else { rope(C.horn, 5.6 * k, 3.2, [x, -11, -11, -22, -21, -20, -23, -10, -16, -4, -10, -7]); for (const [a, b] of [[-11, -21], [-19, -20], [-23, -12], [-17, -5]]) crease(shadeOf(C.horn), 1, 1.4, a - 2, b + 2, a + 2, b - 2); } } },
  held(J, C, side) { if (side === 'A' && !J.o.empty) along(J.hA, J.P.w, () => Arms.greatsword(J, '#ffe9a8')); }
});
dress('hel', [56, 46, 26, 60], [58, 70, 28], {
  col: { skin: '#dfe6ea', dead: '#6f9aa6', hair: '#1f2a34', hair2: '#3a5866', cloth: '#22404e', main: '#4fa09a', trim: '#c9d8d0', bone: '#efe9d6', sleeve: '#2a4c5a' }, alt: { cloth: '#40284e', sleeve: '#523262', main: '#b05a9a', hair: '#e8ecf2', hair2: '#a8b4c8', dead: '#8a6aa0' },
  back(J, C) { cloak(J, C, C.cloth, { w0: 12, w1: 44, len: 66, ragged: 6 }); mane(J, C.hair, 56, { w: 10, a0: 152, a1: 98, two: C.hair2 }); },
  torso(J, C, B) { bodice(C, B, C.cloth, C.trim, '#7fe8d8', { lace: true }); for (const q of [0.34, 0.5, 0.66]) rimmed(C.bone, 1.7, -7, -B.torso * q, 1, -B.torso * q - 1.8, 6.4, -B.torso * q + 0.4); },
  skirt(J, C, B) { skirt(J, B, C.cloth, 1.78, { flare: 8, w: 7.6 }); hang(J, C.main, 46, 3, 5, -2); hang(J, C.main, 38, -4, 4, 6); belt(J, B, C.trim, 6.4, '#7fe8d8'); ball(C.bone, J.hip[0] + 2, J.hip[1] + 1, 4.4); dot(INK, J.hip[0] + 0.6, J.hip[1] + 1, 1.2); dot(INK, J.hip[0] + 3.8, J.hip[1] + 1, 1.2); },
  leg: { shoe: '#1c2c38' }, arm: { cuff: '#c9d8d0', cuff0: 0.35 }, pauldron(J, C, side) { guards('spike', C.bone, C.main)(J, C, side); },
  head(J, C) { face(C.skin, 0, { lash: true, brow: C.hair, iris: '#4fd8c8', lips: '#3f6f7a' }); X.save(); pathPoly([3.4, -18, 1.8, -8, 3.6, -3, 1.6, 3, 3.2, 14, -14, 14, -14, -18]); X.clip(); X.beginPath(); X.moveTo(-9, 3); X.quadraticCurveTo(-10, -13, 3, -13); X.lineTo(4, 11); X.quadraticCurveTo(-4, 12, -9, 3); X.closePath(); X.fillStyle = C.dead; X.fill(); oval(INK, 0.6, -2, 3.8, 3.6, 0, false); dot('#8fffe8', 1, -2, 1.5); X.restore(); crease(INK, 0.9, 1.2, 3.4, -12, 1.8, -8, 3.6, -3, 1.6, 3, 3.2, 11); for (const q of [-3.4, -1, 1.2]) line(INK, 1, q, 6, q + 0.2, 9); crop(J, C.hair, 'part'); for (const [x, l, a] of [[-8, 13, 238], [-4, 19, 254], [1, 23, 268], [6, 19, 282], [10, 13, 298]]) leaf(C.bone, x, -11, a, l, 3.4); line(C.trim, 3, -10, -8, 0, -11.6, 12, -9); gem('#7fe8d8', 2, -11.4, 2.8); },
  held(J, C, side) { if (side === 'A' && !J.o.empty) along(J.hA, J.P.w, () => Arms.boneStaff(J)); }
});
dress('fenrir', [48, 34, 38, 34], [18, 26, 16], { dual: 26, tail: [-62, -40, 26],
  col: { skin: '#7a879e', face: '#66738c', light: '#c4cedd', fur: '#4a5570', cloth: '#5a4436', main: '#8b97a8', trim: '#c7d2e0' }, alt: { skin: '#3c3a4c', face: '#2f2d40', light: '#8a86a0', fur: '#c23a3a', cloth: '#6a5a48' },
  back(J, C) { const p = tailOf(J, C.fur, 50, 7, 9, -24, -64), e = p.slice(-2); leaf(C.fur, e[0], e[1], 230, 22, 9); leaf(C.light, e[0] - 4, e[1] - 6, 232, 15, 5); const s = swayOf(J); atHead(J, () => tress(C.fur, [-4, -12, 204 + s, 22, 9, 3], [-8, -7, 184 + s, 26, 10, -3], [-9, 0, 164 + s, 27, 10, 3], [-9, 7, 146 + s, 26, 10, -3], [-7, 13, 126 + s, 22, 9, 3])); },
  torso(J, C, B) { bareChest(C, B, 9.4); const T = B.torso; hair(C.light, -7, -T * 0.94, 0, -T * 1.04, 8, -T * 0.94, 6, -T * 0.7, 3.4, -T * 0.56, 1, -T * 0.34, -2, -T * 0.58, -5, -T * 0.72); furCollar(C.fur, B, 0.9); },
  skirt(J, C, B) { skirt(J, B, C.cloth, 0.86, { flare: 6, w: 9.6 }); hair(C.fur, J.hip[0] - 12, J.hip[1] - 4, J.hip[0], J.hip[1] - 7, J.hip[0] + 12, J.hip[1] - 4, J.hip[0] + 9, J.hip[1] + 6, J.hip[0] + 4, J.hip[1] + 10, J.hip[0] - 2, J.hip[1] + 5, J.hip[0] - 8, J.hip[1] + 9); },
  leg: { shoe: '#4a5570', anklet: '#8b97a8' }, arm: { cuff: '#8b97a8', cuff0: 0.35 }, maw: false,
  over(J, C) { for (const [k, n] of [['A', 4], ['B', 3]]) { const e = J['e' + k], h = J['h' + k], q = mid(e, h, 0.72); let a = 96 + J.sway * 26 - J.lift * 20, x = q[0], y = q[1] + 4; for (let i = 0; i < n; i++) { oval(i % 2 ? C.main : C.trim, x, y, 2.4, 3.6, (a - 90) * D2R); dot(INK, x, y, 1); x += Math.cos(a * D2R) * 5.4; y += Math.sin(a * D2R) * 5.4; a += 4; } } claws(J.hA, J.P.a1 + J.P.a2, '#f4f0e6'); claws(J.hB, J.P.b1 + J.P.b2, '#d8d4cc'); },
  head(J, C) { BEAST.canine(J, C.face, C.light, '#7fe8ff', { ear: 18, inner: '#3a3548', snarl: true }); line('#3a3548', 1.8, 8.6, -12.6, 11.4, -2.4); tress(C.fur, [-6, -11, 214, 12, 6, 2], [-9, 6, 130, 13, 6, 2], [-3, 10, 108, 12, 6, 2]); },
  held() {}
});
dress('hephaestus', [30, 34, 24, 44], [26, 62, 22], { round: 30,
  col: { skin: '#cf9068', hair: '#5a3424', hair2: '#e8622a', cloth: '#7a3a26', main: '#8a5a34', trim: '#d99a4a', armor: '#c07a3a', legs: '#5a4438' }, alt: { cloth: '#2f4a5a', main: '#4a4a58', armor: '#8b97a8', trim: '#d8dfe6', hair: '#c9cdd6', hair2: '#4fb7ff' },
  back(J, C) { const n = J.neck, g = 0.6 + 0.4 * Math.sin(J.t * 0.12); frame([n[0] - 13, n[1] + 14], J.lean, () => { poly('#4a4458', -9, -14, -4, -14, -4, -27, -9, -27); poly('#6e7686', -11, -31, -2, -31, -3, -26, -10, -26); blob(C.armor, -13, -8, -6, -16, 9, -14, 12, 2, 8, 16, -8, 16, -14, 6); band('#6e7686', [-13, 9], [11, 9], 0, 1, 3); oval(INK, -3, -1, 7.4, 7.4, 0, false); dot('#c2301a', -3, -1, 6); dot(mix('#ff7a1e', '#ffd23a', g), -3, 0, 4.4); for (const q of [-6, -3, 0]) line(INK, 1.5, q, -7, q, 6); }); },
  torso(J, C, B) { bareChest(C, B, 9.8); const T = B.torso; poly(C.main, -5, -T * 0.92, 6.4, -T * 0.92, 10, -T * 0.2, 9, 3, -8, 3, -9, -T * 0.2); rimmed(C.main, 3, -5, -T * 0.9, -9, -T); rimmed(C.main, 3, 6, -T * 0.9, 10, -T); for (const [x, y] of [[-3, 0.8], [4.6, 0.8]]) ball(C.trim, x, -T * y, 1.7); crease(shadeOf(C.main), 1, 1.5, -5, -T * 0.42, 6, -T * 0.42); },
  skirt(J, C, B) { skirt(J, B, C.main, 1.12, { flare: 4, w: 9.6, hem: C.trim }); belt(J, B, '#4a3428', 10, C.trim); frame([J.hip[0] - 9, J.hip[1] + 3], 0.1 + J.sway * 0.4, () => { line(INK, 4.6, 0, 0, -1, 17); line('#8b97a8', 2.6, 0, 0, -1, 17); poly('#6e7686', -5, 14, 3, 14, 4, 20, -6, 20); }); },
  leg: { shoe: '#4a3428', greave: '#c07a3a' }, arm: { cuff: '#8a5a34', cuff0: 0, glove: '#8a5a34', band: '#c07a3a' }, pauldron(J, C, side) { if (side === 'A') guards('plate', C.armor, C.trim)(J, C, side); },
  head(J, C) { face(C.skin, 0, { brow: C.hair, chin: 12, iris: '#e8822e' }); dot('#8a5444', 2, 3.4, 1.5); beard(J, C.hair, 0.95, { skin: C.skin, w: 1.25 }); tress(C.hair2, [2.4, 20, 94, 8, 4, 1], [7.6, 19, 82, 7, 3.4, -1]); crop(J, C.hair, 'short'); rimmed('#4a3428', 3.4, -10.4, -5, 0, -10, 12.6, -8); for (const x of [2, 9.4]) { ball(C.trim, x, -11.4, 4.6); dot('#ff9a3a', x, -11.4, 2.8); dot('#ffe9a8', x + 1, -12.4, 1); } },
  held(J, C, side) { if (side === 'A' && !J.o.empty) along(J.hA, J.P.w, () => Arms.forgeHammer(J)); }
});
dress('horus', [57, 60, 30, 40], [18, 56, 18], {
  col: { skin: '#b06e40', feather: '#2f6fc0', face: '#8a5a36', cream: '#fbf0d8', cloth: '#fdf6e6', main: '#2f6fc0', trim: GOLD, crown: '#d8342a' }, alt: { skin: '#7a4a30', feather: '#c2502e', face: '#3a3a56', cream: '#e8dcc8', main: '#c2502e', crown: '#2f9a8a' },
  back(J, C) { backWings(J, C.feather, C.trim, 50, 6); },
  torso(J, C, B) { bareChest(C, B, 7.4); usekh(C.trim, C.main, C.crown, B); rimmed(C.trim, 2.4, -8, -B.torso * 0.6, 7, -B.torso * 0.1); },
  skirt(J, C, B) { kilt(J, C, B, C.cloth, C.trim, C.main, '#35c5e0'); },
  leg: { shoe: '#c98a2c', greave: GOLD }, arm: { cuff: GOLD, band: GOLD, cuff0: 0.2 }, maw: false,
  head(J, C) { BEAST.falcon(J, C.face, C.cream, '#ffd23a', { mark: '#2a1a14' }); X.beginPath(); X.moveTo(-5, -13); X.bezierCurveTo(-7, -26, -8, -38, -1, -41); X.bezierCurveTo(6, -40, 7, -28, 10, -13); X.closePath(); inked('#fbf7ee', [-8, -42, 10, -13]); ball('#fbf7ee', -1, -42, 3); poly(C.crown, -11, -5, -12.6, -31, -5, -22, 3, -18, 12.6, -14, 11.4, -8, 2, -11); line(C.trim, 2.4, -10.6, -6, 1, -11.6, 11.6, -8.4); rope(C.trim, 1.8, 1.4, [4, -19, 12, -26, 16, -22, 13, -19]); },
  held(J, C, side) { if (side === 'A' && !J.o.empty) along(J.hA, J.P.w, () => Arms.khopesh(J)); }
});
dress('set', [44, 46, 38, 38], [58, 74, 18], { tail: [-60, 32, 24],
  col: { skin: '#c2503a', face: '#a83a30', ear: '#3a1f2c', cloth: '#3a2436', main: '#6a2438', trim: '#e0a23a', stripe: '#6a2438', mane: '#e0542e' }, alt: { skin: '#6a5a78', face: '#544666', mane: '#2fb8a8', main: '#1f4a54', stripe: '#1f4a54', cloth: '#2a2436' },
  back(J, C) { const p = tailOf(J, C.face, 54, 3.4, 2, -10, 40), e = p.slice(-2); leaf(C.trim, e[0], e[1], 150, 11, 4); leaf(C.trim, e[0], e[1], 100, 11, 4); cloak(J, C, C.main, { w0: 14, w1: 44, len: 58, ragged: 5 }); const s = swayOf(J); atHead(J, () => tress(C.mane, [-3, -13, 214 + s, 19, 8, 3], [-8, -8, 194 + s, 22, 8, -3], [-9, -1, 172 + s, 23, 8, 3], [-8, 6, 150 + s, 21, 8, -3])); },
  torso(J, C, B) { bareChest(C, B, 8.8); usekh(C.trim, C.main, '#e0a23a', B); },
  skirt(J, C, B) { kilt(J, C, B, C.cloth, C.trim, C.main, '#ff5a3a'); },
  leg: { shoe: '#3a2430', greave: '#c98a2c' }, arm: { cuff: '#c98a2c', band: '#c98a2c', cuff0: 0.15 }, maw: false, pauldron(J, C, side) { guards('spike', '#c98a2c', '#ffe08a')(J, C, side); },
  head(J, C) { BEAST.canine(J, C.face, null, '#ffd23a', { ear: 20, inner: C.ear, kohl: '#1c0f1a', snarl: true }); for (const [x, y, a] of [[8.4, -31, 14], [-7, -32.4, -8]]) frame([x, y], a * D2R, () => poly(C.face, -4.4, 6, -5.4, -6, 5.4, -6, 4.4, 6)); X.beginPath(); X.moveTo(11, -8); X.quadraticCurveTo(21, -9, 28, 3); X.quadraticCurveTo(28, 8, 24, 7); X.quadraticCurveTo(22, 1, 11, 1); X.closePath(); inked(C.face, [11, -9, 28, 8]); dot(INK, 25.6, 3.4, 1.3); rimmed(C.trim, 2.6, -9, -7, -2, -12.6, 6, -13.6, 11, -8.6); gem('#ff5a3a', 5, -13, 3); },
  held(J, C, side) { if (side === 'A' && !J.o.empty) along(J.hA, J.P.w, () => Arms.wasStaff(J, '#8a4a3a', '#ff5a3a')); }
});
dress('fujin', [48, 66, 26, 34], [16, 44, 40], { round: 62,
  col: { skin: '#6fc09a', hair: '#e8622e', hair2: '#b8401e', hide: '#e8c46a', main: '#3f6fb0', trim: GOLD, sack: '#f0f4fa', horn: '#fff2d0' }, alt: { skin: '#b08ad8', hair: '#fbf6ea', hair2: '#c8c0d8', hide: '#d8dfe8', main: '#c2303a', sack: '#ffe0a8' },
  back(J, C) { const n = J.neck, w = Math.sin(J.t * 0.06) * 3, s = J.sway * 12, P = [n[0] - 32, n[1] + 22, n[0] - 44 - s, n[1] - 8 + w, n[0] - 34 - s, n[1] - 42 + w, n[0] - 4 - s, n[1] - 58 + w, n[0] + 27 - s, n[1] - 42 - w, n[0] + 38, n[1] - 10, n[0] + 28, n[1] + 14]; rope(C.sack, 6, 6, P); for (const [i, r] of [[1, 9.4], [2, 12], [3, 12.6], [4, 11.4], [5, 8.6]]) ball(C.sack, P[i * 2], P[i * 2 + 1], r); rope(C.sack, 8, 8, P.slice(2, 12)); for (const i of [0, 6]) { band(C.main, [P[i * 2] - 5, P[i * 2 + 1] - (i ? 4 : 4)], [P[i * 2] + 5, P[i * 2 + 1] - 4], 0, 1, 3); } mane(J, C.hair2, 30, { w: 9, a0: 196, a1: 120 }); },
  torso(J, C, B) { bareChest(C, B, 8); rope(C.main, 3.4, 3.4, [-B.sh, -B.torso * 0.94, 0, -B.torso * 0.6, 8, -4]); },
  skirt(J, C, B) { skirt(J, B, C.hide, 0.9, { flare: 7, w: 8.6, deco: d => { for (const [x, y] of [[-6, 6], [1, 10], [7, 7], [-3, 16], [5, 18], [-8, 20]]) { dot('#7a4a2a', d.h[0] + x, d.top + y, 2); dot(C.hide, d.h[0] + x, d.top + y, 0.8); } } }); belt(J, B, C.main, 8, C.trim); hang(J, C.main, 26, 2, 5); },
  leg: { anklet: GOLD }, arm: { cuff: GOLD, band: GOLD }, maw: [7, 8.4, 1.1],
  head(J, C) { face(C.skin, 0, { brow: C.hair, chin: 11.6, iris: '#ffd23a', mouth: false }); X.beginPath(); X.moveTo(1, 6.6); X.quadraticCurveTo(7, 9.4, 12.2, 5.6); X.quadraticCurveTo(11, 11.4, 6.4, 11.4); X.quadraticCurveTo(2, 10.6, 1, 6.6); X.closePath(); inked('#7a1426'); for (const x of [2.8, 10.4]) poly('#ffffff', x - 1.3, 10, x + 1.3, 10, x, 4.8); crop(J, C.hair, 'spiky'); hornOut(C.horn, 7.6, -13, [10, -20, 9.4, -27], 3.2); hornOut(C.horn, -3.4, -14, [-5.6, -22, -5, -29], 3.6); },
  held(J, C, side) { if (side === 'A' && !J.o.empty) along(J.hA, J.P.w, () => Arms.warFan(J)); }
});
dress('durga', [54, 52, 42, 60], [52, 80, 20], { dual: 34, round: 58,
  col: { skin: '#f0b888', hair: '#241826', hair2: '#4a2c44', cloth: '#d8342e', main: '#e88a2a', trim: GOLD, flower: '#ff6a8a' }, alt: { cloth: '#2f8a5a', main: '#d8b02e', skin: '#c9885c', flower: '#ffd23a' },
  back(J, C) { frame([J.neck[0] - 2, J.neck[1] - 6], 0, () => { sunHalo(C.trim, C.main, 27, 14, 11); }); mane(J, C.hair, 54, { w: 10, a0: 152, a1: 98, two: C.hair2 }); moreArms(J, C, () => Arms.norseSword(J, '#e8eef6', 50), () => { ball(C.trim, 14, 0, 11); dot('#fff2b0', 14, 0, 6); for (let i = 0; i < 8; i++) leaf(C.trim, 14 + Math.cos(i * 0.785) * 10, Math.sin(i * 0.785) * 10, i * 45, 7, 3); }, { a: 128, b: 172 }); moreArms(J, C, () => { shaft(16, 22, '#8a5a34', 2.4); ball(C.trim, 28, 0, 9); for (const q of [0, 72, 144, 216, 288]) leaf(C.trim, 28 + Math.cos(q * D2R) * 8, Math.sin(q * D2R) * 8, q, 6, 3.4); }, () => { for (const a of [-40, 0, 40]) leaf(C.flower, 8, 0, a, 17, 7); }, { a: 92, b: 140 }); },
  torso(J, C, B) { bodice(C, B, C.cloth, C.trim, '#35c5e0', { crop: true }); rope(C.flower, 2.6, 2.6, [-7, -26, -3, -12, 3, -8, 8, -14, 9, -25]); },
  skirt(J, C, B) { skirt(J, B, C.cloth, 1.62, { hem: C.trim, hemW: 4, flare: 10, w: 8 }); belt(J, B, C.trim, 7.4, '#35c5e0'); hang(J, C.main, 38, 3, 6, -2); },
  leg: { shoe: '#c98a2c', anklet: GOLD }, arm: { cuff: GOLD, band: GOLD, cuff0: 0.2 },
  head(J, C) { face(C.skin, 0, { lash: true, brow: C.hair, iris: '#b8622a', lips: '#c2283a' }); oval('#d8342e', 6.6, -7.4, 1.3, 2.4, 0, false); crop(J, C.hair, 'part'); crown(C.trim, '#d8342e', 5, 17, -11); ball(C.trim, -8.4, 5, 2.6); dot(C.trim, 9.6, 3.2, 1.2); },
  held(J, C, side) { if (side === 'A' && !J.o.empty) along(J.hA, J.P.w, () => Arms.trishula(J)); }
});
dress('narasimha', [46, 48, 32, 40], [18, 26, 16], { dual: 26, round: 20, tail: [-64, -40, 18],
  col: { skin: '#e8ac5a', face: '#efb964', light: '#fdeccb', fur: '#c2561e', fur2: '#e8822a', cloth: '#f4c62e', main: '#d8342e', trim: GOLD }, alt: { skin: '#e8e0d4', face: '#f4eee4', light: '#ffffff', fur: '#5a78b8', fur2: '#8fb0e8', cloth: '#7a3aa8', main: '#2f9a8a' },
  back(J, C) { const p = tailOf(J, C.face, 54, 4, 3, -20, -60), e = p.slice(-2); tress(C.fur, [e[0], e[1], 250, 17, 9, 3]); cloak(J, C, C.main, { w0: 10, w1: 28, len: 44, hem: C.trim }); const s = swayOf(J); atHead(J, () => { for (let i = 0; i < 9; i++) tress(i % 2 ? C.fur2 : C.fur, [-2 - Math.sin(i * 0.4) * 6, -14 + i * 3.6, 250 - i * 18 + s * 0.6, 27 - Math.abs(i - 5), 10, i % 2 ? 3 : -3]); }); },
  torso(J, C, B) { bareChest(C, B, 9); usekh(C.trim, C.main, '#35c5e0', B); rope('#fdf6e6', 1.6, 1.6, [-10, -26, 0, -12, 8, -3]); },
  skirt(J, C, B) { skirt(J, B, C.cloth, 1.2, { hem: C.main, hemW: 4, flare: 7, w: 9 }); belt(J, B, C.trim, 9, C.main); hang(J, C.main, 34, 3, 6, -2); },
  leg: { shoe: '#c98a2c', anklet: GOLD }, arm: { cuff: GOLD, band: GOLD, cuff0: 0.3 }, maw: false,
  over(J, C) { claws(J.hA, J.P.a1 + J.P.a2, '#fff6e0'); claws(J.hB, J.P.b1 + J.P.b2, '#e8dcc0'); },
  head(J, C) { tress(C.fur, [-3, 9, 118, 17, 9, 2], [4, 11, 92, 15, 8, -2], [10, 11, 70, 11, 6, -2]); BEAST.cat(J, C.face, C.light, '#ff8a1e', { ear: 9, fang: true, nose: '#8a3a2a' }); tress(C.fur, [-5, -12, 206, 14, 7, 2], [-8, -5, 184, 14, 7, 2], [-9, 2, 160, 14, 7, 2], [-8, 8, 136, 13, 7, 2]); rimmed('#fdf6e6', 1.5, 5.4, -13, 7, -7.6, 9.4, -13); line('#d8342e', 1.5, 7.2, -13, 7.2, -8.6); crown(C.trim, '#d8342e', 3, 13, -13); },
  held() {}
});
