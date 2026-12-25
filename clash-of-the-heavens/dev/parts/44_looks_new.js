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

/* ---- Tyr to Thoth ---- */
/* A small viper that grows out of a shoulder or a crown. */
const viperNeck = (c, d, p, w = 6) => { const q = p.slice(-4), a = Math.atan2(q[3] - q[1], q[2] - q[0]); rope(c, w, w * 0.8, p); frame([q[2], q[3]], a, () => { blob(c, -5, -5, 4, -8, 15, -4, 17, 1, 10, 6, -4, 5); flat(d, 0, 2, 14, 1.6, 9, 5, -2, 4); dot('#ffd23a', 6, -3, 2.2); dot(INK, 6.8, -3, 1); line('#e8304a', 1.4, 16, 0, 22, -1, 25, -4); }); };
dress('tyr', [46, 36, 22, 50], [24, 74, 12], {
  col: { skin: '#f0c09a', hair: '#a8662e', hair2: '#7a4420', cloth: '#7a2430', main: '#8a2a38', trim: '#e0b04a', armor: '#8fa0b8', sleeve: '#d8d0c0', fur: '#6a5a50' }, alt: { cloth: '#2a4a6a', main: '#2a5a7a', hair: '#e8d090', hair2: '#b89a50', armor: '#c08a4a' },
  back(J, C) { cloak(J, C, C.main, { w0: 16, w1: 40, len: 62, hem: C.trim }); mane(J, C.hair2, 26, { w: 8, a0: 160, a1: 106 }); },
  torso(J, C, B) { mailTop(C.armor, C.trim, B); furCollar(C.fur, B, 1); rimmed('#5a3a28', 3, -10, -28, 9, -4); gem('#e8343a', -1, -17, 3.4); },
  skirt(J, C, B) { skirt(J, B, C.cloth, 1.12, { hem: C.trim, flare: 6, w: 8.6 }); belt(J, B, '#5a3a28', 8, C.trim); hang(J, '#5a3a28', 26, 6, 3.4); },
  leg: { shoe: '#5a4034', greave: '#8fa0b8' }, arm: { cuff: '#8fa0b8', cuff0: 0.15 }, pauldron(J, C, side) { guards('plate', C.armor, '#e6edf5')(J, C, side); },
  over(J, C) { along(J.hB, J.P.b1 + J.P.b2, () => { poly('#8fa0b8', -12, -9, 5, -8, 9, 0, 5, 8, -12, 9); band('#e0b04a', [-11, 0], [-7, 0], 0, 1, 9.6); ball('#e6edf5', 6, 0, 4.6); }); },
  head(J, C) { face(C.skin, 0, { brow: C.hair2, chin: 11.6, iris: '#4a7ab0' }); beard(J, C.hair, 0.46, { skin: C.skin }); helm(C.armor, '#e6edf5', {}); poly(C.trim, -2, -24, 3, -24, 6, -11, 1, -11); blob('#e8343a', -13, -7, -19, -17, -14, -29, -1, -34, 9, -29, 11, -21, 3, -24, -6, -20, -10, -12); crease('#7a1a24', 1, 1.4, -14, -20, -5, -28, 4, -28); braid(J, -7, 5, C.hair, C.trim, 4, 90, 3.4); },
  held(J, C, side) { if (side === 'A' && !J.o.empty) along(J.hA, J.P.w, () => Arms.norseSword(J, '#e8f0fa', 66)); }
});
dress('surtr', [44, 56, 30, 38], [30, 96, 24], {
  col: { skin: '#4a3440', crack: '#ff7a1e', hair: '#ff9a2e', hair2: '#e8431b', cloth: '#2a1c26', main: '#6a2420', trim: '#c2503a', horn: '#2a2028' }, alt: { skin: '#e0d0c0', crack: '#4fb7ff', hair: '#8fe0ff', hair2: '#3a7ae0', cloth: '#2a3450', main: '#2a4a7a', trim: '#6a9ae0', horn: '#4a5470' },
  back(J, C) { const s = swayOf(J), f = Math.sin(J.t * 0.3) * 4; cloak(J, C, C.main, { w0: 14, w1: 38, len: 50, ragged: 5 }); atHead(J, () => { for (let i = 0; i < 6; i++) tress(i % 2 ? C.hair : C.hair2, [-3 - i, -12 + i * 4, 236 - i * 20 + s + (i % 2 ? f : -f), 34 - Math.abs(i - 2) * 3, 11, i % 2 ? 4 : -4]); }); },
  torso(J, C, B) { bareChest(C, B, 10); const T = B.torso, g = 0.6 + 0.4 * Math.sin(J.t * 0.1), k = mix(C.crack, '#ffe27a', g); for (const p of [[-8, -T * 0.86, -3, -T * 0.7, -6, -T * 0.5, 0, -T * 0.34], [-3, -T * 0.7, 5, -T * 0.62, 8, -T * 0.4], [0, -T * 0.34, 6, -T * 0.2, 3, -2]]) crease(k, 1, 2.4, ...p); },
  skirt(J, C, B) { skirt(J, B, C.cloth, 1.06, { hem: C.trim, flare: 6, w: 9.8 }); belt(J, B, '#3a2a34', 10, C.crack); hang(J, C.main, 30, 2, 6, -2); },
  leg: { shoe: '#2a2028', greave: '#5a3438' }, arm: { cuff: '#5a3438', cuff0: 0.2 }, pauldron(J, C, side) { guards('spike', '#3a2a34', C.crack)(J, C, side); },
  head(J, C) { face(C.skin, '#ffd23a', { brow: '#1c1218', chin: 12, glow: true }); beard(J, C.hair2, 1.05, { skin: C.skin, w: 1.2 }); const f = Math.sin(J.t * 0.34) * 3; tress(C.hair, [1, 17, 98 + f, 13, 6, 2], [7, 17, 80 - f, 12, 6, -2]); crease(C.crack, 1, 1.8, -6, -3, -2, 0, -5, 4); hornOut(C.horn, 8, -10, [16, -16, 19, -28, 14, -37], 5.4); hornOut(C.horn, -5, -11, [-14, -18, -18, -30, -13, -40], 6); tress(C.hair, [-2, -12, 262 + f, 20, 9, 3], [4, -12, 284 - f, 17, 8, -3], [8, -10, 300 + f, 12, 6, 2]); rimmed(C.trim, 3, -9, -7, 1, -11, 12, -8); },
  held(J, C, side) { if (side === 'A' && !J.o.empty) along(J.hA, J.P.w, () => Arms.flamesword(J)); }
});
dress('skadi', [56, 40, 26, 50], [50, 96, 14], { round: 70,
  col: { skin: '#f4d8c8', hair: '#e8f0fa', hair2: '#a8bcd8', cloth: '#3f78b0', main: '#dfeaf6', trim: '#8fd0f0', fur: '#f4f8ff', sleeve: '#3f78b0', legs: '#2f4a72' }, alt: { cloth: '#7a3a5a', sleeve: '#7a3a5a', legs: '#4a2a42', hair: '#5a3a2a', hair2: '#3a241a', trim: '#e0a0b8' },
  back(J, C) { cloak(J, C, C.main, { w0: 12, w1: 32, len: 44, hem: C.trim }); atHead(J, () => braid(J, -8, 6, C.hair2, C.trim, 8, 112, 4.4)); shaft && frame([J.neck[0] - 10, J.neck[1] + 6], -0.5, () => { line(INK, 7, 0, 24, 0, -30, 6, -37); line('#b8743a', 4, 0, 24, 0, -30, 6, -37); }); },
  torso(J, C, B) { bodice(C, B, C.cloth, C.trim, '#8fe8ff', { lace: true }); furCollar(C.fur, B, 1.1); },
  skirt(J, C, B) { skirt(J, B, C.cloth, 0.98, { flare: 9, w: 8 }); hair(C.fur, J.hip[0] - 15, J.hip[1] + 24, J.hip[0] - 6, J.hip[1] + 21, J.hip[0] + 6, J.hip[1] + 22, J.hip[0] + 15, J.hip[1] + 20, J.hip[0] + 14, J.hip[1] + 28, J.hip[0] + 5, J.hip[1] + 31, J.hip[0] - 5, J.hip[1] + 30, J.hip[0] - 15, J.hip[1] + 31); belt(J, B, '#6a4a3a', 7, C.trim); },
  leg: { shoe: '#e6eefa', greave: '#8fb0d8' }, arm: { cuff: '#f4f8ff', cuff0: 0.35, glove: '#6a4a3a' },
  head(J, C) { face(C.skin, 0, { lash: true, brow: C.hair2, iris: '#3fa8e0', lips: '#c86a80' }); crop(J, C.hair, 'bangs'); hair(C.fur, -14, -4, -13, -14, -4, -19, 7, -18, 14, -11, 13, -6, 6, -11, -4, -12, -9, -5, -10, 6, -14, 5); hornOut('#d8c8b0', -8, -15, [-16, -22, -17, -32], 3.6); hornOut('#d8c8b0', 6, -17, [11, -25, 9, -34], 3.2); gem('#8fe8ff', 4, -14, 3.2); },
  held(J, C, side) { if (side === 'A' && !J.o.empty) along(J.hA, J.P.w, () => Arms.icespear(J)); }
});
dress('hecate', [54, 50, 24, 62], [20, 50, 22], { dual: 48,
  col: { skin: '#e4d0e0', hair: '#2e2148', hair2: '#5a3f8a', cloth: '#4a2f7a', main: '#7a4fc0', trim: '#d8dcf0', sleeve: '#4a2f7a', mask: '#efe8f8' }, alt: { cloth: '#1f5a4a', main: '#2f9a72', sleeve: '#1f5a4a', hair: '#c8d0e0', hair2: '#8a98b8' },
  back(J, C) { cloak(J, C, C.main, { w0: 14, w1: 46, len: 68, hem: C.trim, ragged: 4 }); mane(J, C.hair, 44, { w: 9, a0: 158, a1: 102, two: C.hair2 }); atHead(J, () => { for (const [x, y, s] of [[-15, -3, -1]]) frame([x, y], -0.1, () => { X.scale(s, 1); blob(C.mask, -5, -9, 4, -11, 8, -3, 11, 0, 7, 3, 6, 10, -3, 10, -7, 2); line(INK, 1.8, 2, -3, 6, -3); line('#7a4fc0', 1.8, 3, 6, 7, 5); }); }); },
  torso(J, C, B) { bodice(C, B, C.cloth, C.trim, '#a04aff', { lace: true }); rimmed(C.trim, 2.2, -7, -26, -1, -16, 6, -25); X.save(); X.translate(-1, -13); X.beginPath(); X.arc(0, 0, 5.4, 0.7, 5.6); X.quadraticCurveTo(-1.6, 0, Math.cos(0.7) * 5.4, Math.sin(0.7) * 5.4); X.closePath(); inked('#ffffff'); X.restore(); },
  skirt(J, C, B) { skirt(J, B, C.cloth, 1.78, { hem: C.trim, flare: 9, w: 7.8 }); hang(J, C.main, 44, 3, 5.6, -2); belt(J, B, C.trim, 6.4, '#a04aff'); frame([J.hip[0] - 7, J.hip[1] + 6], J.sway * 0.4, () => { for (const a of [-0.3, 0.2]) { line(INK, 4.4, 0, 0, a * 20, 15); line(GOLD, 2.2, 0, 0, a * 20, 15); line(GOLD, 2.2, a * 20, 13, a * 20 + 4, 13); } }); },
  leg: { shoe: '#2e2148' }, arm: { cuff: '#d8dcf0', cuff0: 0.3 },
  head(J, C) { face(C.skin, 0, { lash: true, brow: C.hair, iris: '#a04aff', lips: '#8a3a9a' }); crop(J, C.hair, 'part'); circlet(C.trim, '#a04aff', -8.4); X.save(); X.translate(2, -23); X.rotate(-Math.PI / 2); X.beginPath(); X.arc(0, 0, 11, 0.85, 5.43); X.quadraticCurveTo(-5, 0, Math.cos(0.85) * 11, Math.sin(0.85) * 11); X.closePath(); inked('#f4f0ff'); X.restore(); ball('#c9a0ff', 2, -23, 4); },
  held(J, C, side) { if (side === 'A' && !J.o.empty) along(J.hA, J.P.w, () => Arms.torch(J)); if (side === 'B') along(J.hB, J.P.v, () => Arms.torch(J)); }
});
dress('typhon', [66, 62, 58, 46], [18, 28, 16], { dual: 26, round: 74, tail: [-78, 48, 28],
  col: { skin: '#5a8a6a', light: '#c8d89a', scale: '#3a6450', cloth: '#4a2a3a', main: '#7a3a4a', trim: '#d0a040', hair: '#2a2434', wing: '#8a3a3a' }, alt: { skin: '#8a5a8a', light: '#e8c0d8', scale: '#5a3a6a', cloth: '#22384a', main: '#2a5a6a', wing: '#2f7a8a' },
  back(J, C) { const n = J.neck, w = Math.sin(J.t * 0.08), s = J.sway * 14; for (const q of [0, 1]) { const x = n[0] - 6, y = n[1] + 10, a = (q ? 206 : 238) + w * 6 + s, l = 62 - q * 8; const tip = [x + Math.cos(a * D2R) * l, y + Math.sin(a * D2R) * l], low = [x - 34 + q * 4, y + 24]; X.beginPath(); X.moveTo(x, y); X.quadraticCurveTo(x - 18, y - 34, tip[0], tip[1]); X.quadraticCurveTo(tip[0] + 6, tip[1] + 22, tip[0] - 2, tip[1] + 34); X.quadraticCurveTo(low[0] - 8, low[1] - 8, low[0], low[1]); X.quadraticCurveTo(x - 12, y + 12, x, y); X.closePath(); inked(q ? C.wing : shadeOf(C.wing), [x - 60, y - 60, x, y + 30]); crease(shadeOf(C.wing), 2, 3, x - 4, y, (x + tip[0]) / 2 - 6, (y + tip[1]) / 2 + 4, tip[0], tip[1] + 14); } tailOf(J, C.scale, 74, 10, 3, 14, 22, C.light); const t = J.t * 0.07; viperNeck(C.scale, C.light, [n[0] - 8, n[1] + 8, n[0] - 24, n[1] - 10, n[0] - 32 + Math.sin(t) * 3, n[1] - 28, n[0] - 22 + Math.sin(t) * 5, n[1] - 42], 7); viperNeck(C.skin, C.light, [n[0] - 6, n[1] + 6, n[0] - 24, n[1] + 2, n[0] - 40, n[1] - 8 + Math.cos(t) * 3, n[0] - 38, n[1] - 22 + Math.cos(t) * 5], 6); },
  torso(J, C, B) { bareChest(C, B, 10.4); const T = B.torso; for (const q of [0.3, 0.46, 0.62, 0.78]) rimmed(C.light, 3, -1, -T * q, 8, -T * q + 1); },
  skirt(J, C, B) { skirt(J, B, C.cloth, 1, { flare: 6, w: 10, hem: C.trim }); belt(J, B, C.main, 9, C.trim); hang(J, C.main, 30, 2, 6, -2); },
  leg: { shoe: '#3a6450' }, arm: { cuff: '#a8803a', cuff0: 0.4 }, pauldron(J, C, side) { guards('spike', C.scale, C.light)(J, C, side); },
  over(J, C) { claws(J.hA, J.P.a1 + J.P.a2, '#f0ead0'); claws(J.hB, J.P.b1 + J.P.b2, '#d8d0b0'); },
  head(J, C) { face(C.skin, '#ffd23a', { brow: '#1c2a24', chin: 12.4, glow: true, mouth: false }); X.beginPath(); X.moveTo(0, 5.6); X.quadraticCurveTo(7, 8, 13, 4.6); X.quadraticCurveTo(12, 12, 6, 12); X.quadraticCurveTo(1, 11, 0, 5.6); X.closePath(); inked('#5a1424'); for (const x of [2.4, 6.4, 10.8]) poly('#ffffff', x - 1.4, 6.4, x + 1.4, 6.4, x, 9.8); for (const x of [4.2, 8.8]) poly('#ffffff', x - 1.3, 11.4, x + 1.3, 11.4, x, 8.6); tress(C.hair, [-4, -12, 226, 20, 9, 3], [-9, -6, 196, 22, 9, -3], [-9, 2, 166, 20, 8, 3]); const t = J.t * 0.07; for (const [x, a, k] of [[-6, -22, 0], [2, 4, 2], [9, 24, 4]]) { const s = Math.sin(t + k) * 4; viperNeck(k === 2 ? C.skin : C.scale, C.light, [x, -10, x + a * 0.2 - 3, -20, x + a * 0.6 + s, -30, x + a + 7 + s, -34], 4.6); } hornOut('#e8dcc0', 11, -8, [19, -12, 23, -20], 3.8); },
  held() {}
});
dress('krishna', [50, 58, 26, 40], [30, 40, 16], {
  col: { skin: '#5a9ae0', hair: '#221a34', hair2: '#4a3a6a', cloth: '#ffcf2e', main: '#e8762a', trim: GOLD, flower: '#ff7aa0' }, alt: { skin: '#8a7ad0', cloth: '#f4f0e6', main: '#d8342e', flower: '#ffd23a' },
  back(J, C) { airScarf(J, C.main, C.trim); mane(J, C.hair, 30, { w: 9, a0: 162, a1: 104, two: C.hair2 }); },
  torso(J, C, B) { bareChest(C, B, 7.4); usekh(C.trim, C.main, '#35c5e0', B); const p = []; for (let i = 0; i <= 8; i++) { const a = lerp(Math.PI * 0.98, 0.02, i / 8); p.push([Math.cos(a) * 10 - 1, -B.torso * 0.9 + Math.sin(a) * 22]); } for (const [i, q] of p.entries()) { ball(i % 2 ? C.flower : '#ffffff', q[0], q[1], 3); dot('#ffd23a', q[0], q[1], 1.2); } },
  skirt(J, C, B) { skirt(J, B, C.cloth, 1.3, { hem: C.main, hemW: 4, flare: 7, w: 8 }); belt(J, B, C.trim, 7, '#35c5e0'); hang(J, C.main, 34, 3, 5.6, -2); },
  leg: { anklet: GOLD }, arm: { cuff: GOLD, band: GOLD, cuff0: 0.3 },
  head(J, C) { face(C.skin, 0, { brow: C.hair, calm: true, iris: '#3a2a6a' }); poly('#fdf6e6', 5.2, -12, 7.6, -12, 7, -5, 5.8, -5); crop(J, C.hair, 'swept'); crown(C.trim, '#e8342e', 3, 11, -11); frame([-3, -18], -0.34 + J.sway * 0.2, () => { X.scale(0.78, 0.78); line(INK, 4, 0, 4, 0, -16); line('#2f8a4a', 2, 0, 4, 0, -16); blob('#3fae5a', -9, -20, -7, -34, 0, -40, 8, -33, 9, -20, 0, -10); oval('#ffc83a', 0, -24, 6, 7.4, 0, false); oval('#2f6fe0', 0, -23, 4.4, 5.6, 0, false); oval('#1c1040', 0, -21.6, 2.6, 3.4, 0, false); }); ball(C.trim, -8.4, 5, 2.6); },
  held(J, C, side) { if (side === 'A' && !J.o.empty) along(J.hA, J.P.w, () => Arms.flute(J)); }
});
dress('agni', [46, 60, 28, 40], [52, 96, 18], { round: 46,
  col: { skin: '#e0603a', hair: '#ffb03a', hair2: '#ff6a1e', cloth: '#3a2030', main: '#ffcf4a', trim: GOLD, legs: '#3a2030' }, alt: { skin: '#5a6ad0', hair: '#8fe0ff', hair2: '#4f8aff', cloth: '#f0ece0', main: '#e84a6a', legs: '#c8c0d8' },
  back(J, C) { const f = Math.sin(J.t * 0.28) * 4, s = swayOf(J); airScarf(J, C.main, C.trim); atHead(J, () => { for (let i = 0; i < 7; i++) tress(i % 2 ? C.hair : C.hair2, [-1 - i, -13 + i * 3.4, 252 - i * 19 + s + (i % 2 ? f : -f), 36 - Math.abs(i - 1) * 3, 11, i % 2 ? 4 : -4]); }); moreArms(J, C, () => { shaft(10, 12, '#8a3a1e', 2.2); blob('#e8431b', 8, -6, 16, -13, 24, -5, 34, -8 + f, 28, 3, 20, 9, 9, 6); flat('#ffe27a', 11, -3, 18, -6, 22, 0, 16, 5); }, null, { a: 124, b: 168 }); },
  torso(J, C, B) { bareChest(C, B, 8.2); usekh(C.trim, '#c2301a', '#35c5e0', B); rope('#fdf6e6', 1.6, 1.6, [-9, -26, 0, -12, 7, -3]); },
  skirt(J, C, B) { skirt(J, B, C.cloth, 1.22, { hem: C.trim, hemW: 4, flare: 7, w: 8.6 }); belt(J, B, C.trim, 8, '#ff5a2e'); hang(J, C.main, 36, 3, 6, -2); },
  leg: { shoe: '#c98a2c', anklet: GOLD }, arm: { cuff: GOLD, band: GOLD, cuff0: 0.25 },
  head(J, C) { const f = Math.sin(J.t * 0.3) * 4; face(C.skin, 0, { brow: '#5a1c14', iris: '#ffb01e', chin: 11 }); beard(J, C.hair2, 0.4, { skin: C.skin }); tress(C.hair, [0, -12, 268 + f, 25, 10, 4], [7, -12, 292 - f, 18, 8, -3], [-6, -10, 246 - f, 26, 10, -4]); tress('#ffe9a8', [2, -11, 274 - f, 14, 6, 3]); crown(C.trim, '#e8342e', 3, 9, -9); ball(C.trim, -8.4, 5, 2.6); },
  held(J, C, side) { if (side === 'A' && !J.o.empty) along(J.hA, J.P.w, () => Arms.flameSpear(J)); }
});
dress('izanami', [62, 38, 30, 66], [52, 92, 22], {
  col: { skin: '#ece4ea', dead: '#8a6a9a', hair: '#1a1424', hair2: '#3a2a52', cloth: '#efe8f0', main: '#6a2a5a', trim: '#b04a7a', bone: '#efe9d6', sleeve: '#efe8f0' }, alt: { cloth: '#3a2a4a', sleeve: '#3a2a4a', main: '#c23a4a', hair: '#e8e4ee', hair2: '#b0a4c4', dead: '#6a8a8a' },
  back(J, C) { mane(J, C.hair, 74, { w: 11, a0: 146, a1: 94, two: C.hair2 }); const n = J.neck; for (const [i, a] of [[0, 214], [1, 186], [2, 158]]) { const t = J.t * 0.06 + i * 2, x = n[0] - 6 + Math.cos(a * D2R) * 44, y = n[1] + Math.sin(a * D2R) * 34 + Math.sin(t) * 4; leaf('#8a4ab8', x, y, 268 + Math.sin(t) * 12, 17, 9); dot('#d8a0ff', x, y - 2, 4.4); dot('#ffffff', x, y - 1, 2); } },
  torso(J, C, B) { kimonoTop(C.cloth, C.main, B, 6.4); },
  skirt(J, C, B) { skirt(J, B, C.cloth, 1.8, { flare: 8, w: 8, hem: C.main, hemW: 5 }); belt(J, B, C.main, 12, C.trim); hang(J, C.trim, 34, -3, 5, 4); hang(J, C.main, 42, 5, 5, -3); },
  leg: { shoe: '#3a2a42' }, arm: { }, pauldron(J, C, side) { wideSleeve(C.cloth, C.main)(J, C, side); },
  head(J, C) { face(C.skin, 0, { lash: true, brow: C.hair, iris: '#b04ae0', lips: '#8a2a4a' }); X.save(); pathPoly([-3, -18, -1, -6, -4, 0, 0, 4, -2, 14, -16, 14, -16, -18]); X.clip(); X.beginPath(); X.moveTo(-9, 3); X.quadraticCurveTo(-10, -13, 3, -13); X.lineTo(4, 11); X.quadraticCurveTo(-4, 12, -9, 3); X.closePath(); X.fillStyle = C.dead; X.fill(); X.restore(); crease(C.dead, 1, 1.6, -1, -5, 2, -2, 1, 2, 4, 5); crease(C.dead, 0.8, 1.2, 0, 2, 3, 3, 4, 8); crop(J, C.hair, 'bangs'); for (const [x, a] of [[-6, 236], [0, 262], [6, 288]]) leaf(C.bone, x, -13, a, 15, 4); ball('#b04ae0', 1, -13, 3.4); },
  held(J, C, side) { if (side === 'A' && !J.o.empty) along(J.hA, J.P.w, () => Arms.naginata(J)); }
});
dress('sekhmet', [48, 62, 28, 54], [18, 26, 16], { dual: 26, tail: [-56, -30, 18],
  col: { skin: '#d8954a', face: '#e0a254', light: '#fbe4bc', hair: '#2a4a8a', hair2: GOLD, cloth: '#d8302e', main: '#8a1a2a', trim: GOLD }, alt: { skin: '#8a5a3a', face: '#94623e', light: '#e8c8a0', cloth: '#f4efe2', main: '#2f9a8a', hair: '#8a1a2a' },
  back(J, C) { const p = tailOf(J, C.face, 48, 3.6, 2.6, -16, -56), e = p.slice(-2); tress(C.main, [e[0], e[1], 256, 13, 8, 3]); atHead(J, () => { ball(C.trim, -1, -25, 18); dot('#ff5a2e', -1, -25, 14); dot('#ff8a4a', 1, -28, 7); }); },
  torso(J, C, B) { bodice(C, B, C.cloth, C.trim, '#35c5e0', {}); usekh(C.trim, C.hair, '#35c5e0', B); },
  skirt(J, C, B) { skirt(J, B, C.cloth, 1.5, { hem: C.trim, flare: 7, w: 8 }); belt(J, B, C.trim, 7, '#35c5e0'); hang(J, C.main, 42, 3, 5.6, -2); },
  leg: { shoe: '#c98a2c', anklet: GOLD }, arm: { cuff: GOLD, band: GOLD, cuff0: 0.2 }, maw: false,
  over(J, C) { claws(J.hA, J.P.a1 + J.P.a2, '#fff0d0'); claws(J.hB, J.P.b1 + J.P.b2, '#e8d8b0'); },
  head(J, C) { nemes(C.hair, C.hair2, C.trim); BEAST.cat(J, C.face, C.light, '#ffb01e', { ear: 11, fang: true, nose: '#7a2a2a', kohl: '#1c0f1a' }); rope(C.trim, 2.4, 1.8, [6, -12, 8, -20, 13, -24, 15, -20]); dot('#ff5a2e', 14, -21, 1.4); },
  held() {}
});
dress('thoth', [44, 64, 40, 42], [36, 78, 18], {
  col: { skin: '#a8703e', face: '#f4f2ec', bill: '#2a3444', hair: '#2f6a9a', hair2: '#f0ece0', cloth: '#fdf8ea', main: '#2f8a9a', trim: GOLD }, alt: { skin: '#6a4430', face: '#2f3648', bill: '#d9a43a', hair: '#7a3a8a', main: '#8a3a9a' },
  back(J, C) { backWings(J, '#e8eef4', C.bill, 34, 5); },
  torso(J, C, B) { bareChest(C, B, 7); usekh(C.trim, C.main, '#e8604a', B); rimmed('#e8d8b0', 2.6, -8, -25, 8, -5); },
  skirt(J, C, B) { kilt(J, C, B, C.cloth, C.trim, C.main, '#35c5e0'); frame([J.hip[0] - 10, J.hip[1] + 4], 0.2 + J.sway * 0.3, () => { poly('#f2e2b8', -4.6, -2, 4.6, -2, 4.6, 17, -4.6, 17); ball('#c9a05a', -4.6, -2, 2.6); ball('#c9a05a', 4.6, -2, 2.6); for (const y of [4, 8, 12]) line('#7a5a3a', 1.2, -2.6, y, 2.6, y); }); },
  leg: { shoe: '#c98a2c' }, arm: { cuff: GOLD, band: GOLD, cuff0: 0.2 }, maw: false,
  head(J, C) { nemes(C.hair, C.hair2, C.trim); BEAST.ibis(J, C.face, C.bill, '#ffb01e'); ball('#fdf6dc', 0, -29, 9.6); X.save(); X.translate(0, -26); X.rotate(Math.PI / 2); X.beginPath(); X.arc(0, 0, 14, -1.45, 1.45); X.quadraticCurveTo(9, 0, Math.cos(-1.45) * 14, Math.sin(-1.45) * 14); X.closePath(); inked(C.trim); X.restore(); },
  held(J, C, side) { if (side === 'A' && !J.o.empty) along(J.hA, J.P.w, () => Arms.quill(J)); }
});

/* ---- Baldur to Sobek ---- */
dress('baldur', [46, 50, 34, 48], [24, 84, 14], { round: 44,
  col: { skin: '#fbdcb8', hair: '#ffe48a', hair2: '#e0b04a', cloth: '#fdfaf0', main: '#6ab0f0', trim: GOLD, armor: '#fdfaf0', sleeve: '#fdfaf0', leaf: '#6ac05a' }, alt: { cloth: '#3a3f6a', sleeve: '#3a3f6a', armor: '#5a629a', main: '#e8a03a', hair: '#e8e4f4', hair2: '#b0a8cc' },
  back(J, C) { frame([J.neck[0] + 1, J.neck[1] - 10], 0, () => { sunHalo(C.trim, '#fff6c0', 24, 12, 9); }); cloak(J, C, C.main, { w0: 14, w1: 38, len: 60, hem: C.trim }); mane(J, C.hair2, 38, { w: 9, a0: 160, a1: 104, two: C.hair }); },
  torso(J, C, B) { cuirass(C.armor, C.trim, B, '#ffcf4a', 8); },
  skirt(J, C, B) { skirt(J, B, C.cloth, 1.2, { hem: C.trim, flare: 6, w: 8.2 }); belt(J, B, C.trim, 7.4, '#6ab0f0'); hang(J, C.main, 32, 3, 5.6, -2); },
  leg: { shoe: '#c98a3a', greave: '#fdfaf0' }, arm: { cuff: GOLD, cuff0: 0.2 }, pauldron(J, C, side) { guards('plate', C.armor, C.trim)(J, C, side); },
  head(J, C) { face(C.skin, 0, { brow: C.hair2, calm: true, iris: '#3a8ae0' }); crop(J, C.hair, 'part'); for (const [x, y, a] of [[-9, -6, 200], [-6, -11, 236], [0, -14, 262], [7, -13, 290], [12, -9, 320]]) { leaf(C.leaf, x, y, a, 11, 4.4); leaf('#4a9a44', x, y, a + 34, 9, 3.6); } ball('#ffffff', 3, -13, 2.6); ball('#ffffff', -5, -11, 2.2); },
  held(J, C, side) { if (side === 'A' && !J.o.empty) along(J.hA, J.P.w, () => Arms.norseSword(J, '#fff6c8', 64)); }
});
dress('brynhildr', [68, 46, 26, 50], [54, 92, 16], {
  col: { skin: '#f2c8a4', hair: '#c8502a', hair2: '#8f3218', cloth: '#3a5a9a', main: '#e8eef6', trim: GOLD, armor: '#c2cede', feather: '#ffffff', tip: '#a8c0e8' }, alt: { cloth: '#8a2a3a', armor: '#d8a83a', hair: '#2f2436', hair2: '#524468', feather: '#3a3448', tip: '#8a4a6a', main: '#3a3448' },
  back(J, C) { backWings(J, C.feather, C.tip, 58, 6); mane(J, C.hair2, 36, { w: 9, a0: 158, a1: 106, two: C.hair }); },
  torso(J, C, B) { cuirass(C.armor, C.trim, B, '#4fb7ff', 7); },
  skirt(J, C, B) { skirt(J, B, C.cloth, 1.16, { hem: C.trim, flare: 9, w: 7.8 }); for (const q of [-8, 0, 8]) frame([J.hip[0] + q, J.hip[1] + 2], J.sway * 0.4 + q * 0.03, () => { blob(C.armor, -6, -2, 6, -2, 6, 14, 0, 20, -6, 14); crease(shadeOf(C.armor), 1, 1.4, 0, 1, 0, 16); }); belt(J, B, '#6a4a34', 7, C.trim); },
  leg: { shoe: '#8fa0b8', greave: '#c2cede' }, arm: { cuff: '#c2cede', cuff0: 0.15 }, pauldron(J, C, side) { guards('plate', C.armor, C.trim)(J, C, side); },
  head(J, C) { face(C.skin, 0, { lash: true, brow: C.hair2, iris: '#3a7ad0', lips: '#b84a4a' }); braid(J, -7, 4, C.hair, C.trim, 6, 92, 3.8); helm(C.armor, C.trim, {}); headWing(C.feather, C.tip, -4, -12, 24, 216, 5, 14); headWing(C.feather, C.tip, 8, -13, 17, 292, 3, -10); gem('#4fb7ff', 6, -10, 2.8); },
  held(J, C, side) { if (side === 'A' && !J.o.empty) along(J.hA, J.P.w, () => Arms.wingSpear(J)); }
});
dress('dionysus', [50, 42, 28, 50], [46, 74, 18], {
  col: { skin: '#f0bc94', hair: '#5a2a4a', hair2: '#8a4a7a', cloth: '#7a3aa0', main: '#e8c46a', trim: GOLD, leaf: '#5aa84a', leaf2: '#3f8a3a', grape: '#8a4ad0' }, alt: { cloth: '#a82a4a', hair: '#e0a83a', hair2: '#b87a24', main: '#2f2a3a', grape: '#c23a5a' },
  back(J, C) { cloak(J, C, C.main, { w0: 14, w1: 36, len: 52 }); mane(J, C.hair, 34, { w: 9, a0: 162, a1: 104, two: C.hair2 }); },
  torso(J, C, B) { bareChest(C, B, 7.8); X.beginPath(); X.moveTo(-B.sh, -B.torso * 0.96); X.quadraticCurveTo(0, -B.torso * 0.7, 9, -B.torso * 0.22); X.lineTo(8, 3); X.lineTo(-8, 3); X.closePath(); inked(C.main, [-12, -28, 10, 3]); for (const [x, y] of [[-6, -19], [-1, -13], [4, -7], [-5, -8], [0, -3], [-7, -2]]) { dot('#5a3420', x, y, 2); dot(C.main, x + 0.3, y, 0.8); } },
  skirt(J, C, B) { skirt(J, B, C.cloth, 1.34, { hem: C.trim, flare: 7, w: 8.2 }); belt(J, B, '#6a4a2a', 7, C.trim); frame([J.hip[0] + 7, J.hip[1] + 7], J.sway * 0.4, () => { for (const [x, y] of [[-4, 0], [2, 0], [-1, 5], [5, 4], [2, 9], [-3, 9], [0, 14]]) ball(C.grape, x, y, 3.6); leaf(C.leaf, 0, -2, 200, 9, 4); }); },
  leg: { shoe: '#8a5a2a', straps: '#8a5a2a' }, arm: { cuff: '#5aa84a', cuff0: 0.45, band: GOLD },
  head(J, C) { face(C.skin, 0, { brow: C.hair, calm: true, iris: '#8a4ad0', lips: '#b84a5a' }); dot('#e88a7a', 10, 3.6, 2); crop(J, C.hair, 'swept'); for (const [x, y, a] of [[-10, -4, 190], [-8, -10, 226], [-2, -13, 256], [5, -14, 284], [11, -10, 318]]) { leaf(C.leaf2, x, y, a - 24, 11, 5); leaf(C.leaf, x, y, a + 14, 12, 5); } for (const [x, y] of [[-10, 1], [-13, 5], [-8, 6], [-11, 10], [3, -13], [7, -12], [5, -9]]) ball(C.grape, x, y, 3.3); },
  held(J, C, side) { if (side === 'A' && !J.o.empty) along(J.hA, J.P.w, () => Arms.thyrsus(J)); }
});
dress('persephone', [54, 40, 26, 62], [44, 72, 20], {
  col: { skin: '#f8d8c4', hair: '#e8788a', hair2: '#b84a6a', cloth: '#5ab06a', main: '#3a2a4a', trim: '#ffe08a', leaf: '#4a9a4a', petal: '#ff9ac0', petal2: '#ffffff' }, alt: { cloth: '#6a3a9a', hair: '#3a2a4a', hair2: '#6a4a8a', petal: '#ff5a5a', trim: '#c9d0e0' },
  back(J, C) { cloak(J, C, C.main, { w0: 12, w1: 36, len: 58, hem: C.trim }); mane(J, C.hair2, 52, { w: 10, a0: 154, a1: 100, two: C.hair }); atHead(J, () => { const s = swayOf(J); for (const [x, y, q] of [[-17, 12, 0], [-25, 28, 1], [-20, 42, 0]]) { const u = x - s * 0.1; for (let i = 0; i < 5; i++) leaf(q ? C.petal2 : C.petal, u, y, i * 72, 6, 3.4); dot('#ffd23a', u, y, 2); } }); },
  torso(J, C, B) { bodice(C, B, C.cloth, C.trim, '#ff5a8a', { lace: true }); },
  skirt(J, C, B) { const top = J.hip; skirt(J, B, C.cloth, 1.72, { hem: C.petal, hemW: 5, flare: 12, w: 7.8 }); for (let i = 0; i < 5; i++) leaf(i % 2 ? C.leaf : '#6ac06a', top[0] - 8 + i * 4.4, top[1] + 3, 118 - i * 14 - J.sway * 14, 25, 7); belt(J, B, C.trim, 5.4, '#ff5a8a'); },
  leg: { shoe: '#8a5a7a', straps: '#8a5a7a' }, arm: { band: '#ffe08a', cuff: '#4a9a4a', cuff0: 0.5 },
  head(J, C) { face(C.skin, 0, { lash: true, brow: C.hair2, iris: '#4aa85a', lips: '#d84a6a' }); crop(J, C.hair, 'bangs'); tress(C.hair, [-7, 4, 96, 20, 6, 3]); for (const [x, y, q] of [[-9, -6, 0], [-3, -12, 1], [4, -13.4, 0], [11, -10, 1]]) { for (let i = 0; i < 5; i++) leaf(q ? C.petal2 : C.petal, x, y, i * 72 - 90, 6.4, 3.8); ball('#ffd23a', x, y, 1.9); } },
  held(J, C, side) { if (side === 'A' && !J.o.empty) along(J.hA, J.P.w, () => Arms.flowerStaff(J)); }
});
dress('nyx', [70, 58, 30, 64], [52, 82, 48], {
  col: { skin: '#b0a0dc', hair: '#1c1a48', hair2: '#4a3fa8', cloth: '#241f5a', main: '#3a2f8a', trim: '#e8ecff', wing: '#2a2468', wing2: '#6a5ae0', star: '#fff2b0' }, alt: { skin: '#e8dcf0', cloth: '#4a1a4a', main: '#7a2a6a', wing: '#4a1a4a', wing2: '#d85aa0', hair: '#f0ecff', hair2: '#b8a8e0' },
  back(J, C) { backWings(J, C.wing, C.wing2, 60, 6); mane(J, C.hair, 62, { w: 11, a0: 150, a1: 96, two: C.hair2 }); atHead(J, () => { const s = swayOf(J); for (const [x, y, r] of [[-20, 8, 2.4], [-30, 22, 1.8], [-22, 34, 2.6], [-34, 42, 1.6], [-14, 24, 1.6]]) star(C.star, x - s * 0.12, y, 4, r * 0.6, r * 1.8, J.t * 0.02); }); },
  torso(J, C, B) { bodice(C, B, C.cloth, C.trim, '#fff2b0', {}); for (const [x, y] of [[-4, -8], [3, -13], [5, -5]]) star(C.star, x, y, 4, 0.7, 2.2, 0.4); },
  skirt(J, C, B) { skirt(J, B, C.cloth, 1.84, { flare: 11, w: 7.8, deco: d => { for (const [x, y, r] of [[-7, 9, 2], [4, 14, 2.6], [-3, 22, 1.8], [8, 27, 2.2], [-9, 32, 2.4], [2, 37, 1.8]]) star(C.star, d.h[0] + x, d.top + y, 4, r * 0.4, r * 1.3, 0.3); } }); hang(J, C.main, 46, 3, 5.4, -2); belt(J, B, C.trim, 6, '#fff2b0'); },
  leg: { shoe: '#1c1a48' }, arm: { cuff: '#e8ecff', cuff0: 0.35, band: '#e8ecff' },
  head(J, C) { face(C.skin, 0, { lash: true, brow: C.hair, iris: '#c0b0ff', lips: '#4a3a9a' }); crop(J, C.hair, 'part'); circlet(C.trim, '#fff2b0', -8.4); for (const [x, y, r] of [[-7, -14, 4], [1, -18, 5.6], [9, -15, 4]]) { star(INK, x, y, 4, r * 0.62, r * 1.9, 0); star('#ffffff', x, y, 4, r * 0.36, r * 1.3, 0); } },
  held(J, C, side) { if (side === 'A' && !J.o.empty) along(J.hA, J.P.w, () => Arms.starScythe(J)); }
});
dress('yama', [50, 52, 40, 46], [46, 82, 22], {
  col: { skin: '#4f8a6a', hair: '#1f2430', hair2: '#3a4458', cloth: '#b8302e', main: '#2f3a5a', trim: GOLD, horn: '#d8c8a0' }, alt: { skin: '#5a6ab0', cloth: '#d8a02e', main: '#7a2430', horn: '#3a3448' },
  back(J, C) { cloak(J, C, C.main, { w0: 18, w1: 44, len: 60, hem: C.trim }); mane(J, C.hair, 32, { w: 9, a0: 164, a1: 110, two: C.hair2 }); const q = J.hip, s = Math.sin(J.t * 0.07) * 2; rope('#d8b06a', 3.4, 3.4, [q[0] - 10, q[1] + 2, q[0] - 24, q[1] - 6 + s, q[0] - 30, q[1] + 14, q[0] - 18, q[1] + 24, q[0] - 10, q[1] + 10]); },
  torso(J, C, B) { bareChest(C, B, 10); usekh(C.trim, '#b8302e', '#35c5e0', B); rimmed(C.trim, 3, -10, -B.torso * 0.62, 9, -5); },
  skirt(J, C, B) { skirt(J, B, C.cloth, 1.2, { hem: C.trim, hemW: 4, flare: 7, w: 9.6 }); belt(J, B, C.trim, 10, '#35c5e0'); hang(J, C.main, 34, 3, 6.4, -2); },
  leg: { shoe: '#8a5a24', anklet: GOLD }, arm: { cuff: GOLD, band: GOLD, cuff0: 0.2 }, pauldron(J, C, side) { guards('plate', C.trim, '#fff0b8')(J, C, side); },
  head(J, C) { face(C.skin, 0, { brow: C.hair, chin: 12, iris: '#ffb01e' }); rope(C.hair, 5, 2, [10, 6.4, 4, 9, -2, 8, -7, 13]); rope(C.hair, 5, 2, [10.4, 6.4, 13, 8, 15, 6, 18, 10]); beard(J, C.hair, 0.36, { skin: C.skin }); for (const s of [0, 1]) hornOut(s ? C.horn : shadeOf(C.horn), s ? -6 : 9, -9, s ? [-19, -12, -24, -26, -13, -36] : [21, -13, 25, -26, 16, -35], s ? 6.6 : 5.6); crown(C.trim, '#e8342e', 5, 15, -10); ball(C.trim, -8.6, 5.4, 3); },
  held(J, C, side) { if (side === 'A' && !J.o.empty) along(J.hA, J.P.w, () => Arms.danda(J)); }
});
dress('tsukuyomi', [48, 58, 38, 58], [26, 82, 14], { round: 52,
  col: { skin: '#f2e8f0', hair: '#e8ecfa', hair2: '#a8b4dc', cloth: '#2a3a7a', main: '#e8ecfa', trim: '#c8d4f8', hakama: '#1c2450', sleeve: '#2a3a7a', legs: '#1c2450' }, alt: { cloth: '#f0ecf6', sleeve: '#f0ecf6', main: '#8a3a5a', hakama: '#5a2440', legs: '#5a2440', hair: '#2a2440', hair2: '#4a4070' },
  back(J, C) { atHead(J, () => { X.save(); X.translate(-3, -6); X.rotate(0.5 * Math.PI + 0.5); X.beginPath(); X.arc(0, 0, 31, -2.2, 2.2); X.quadraticCurveTo(15, 0, Math.cos(-2.2) * 31, Math.sin(-2.2) * 31); X.closePath(); inked('#fff8dc', [-31, -31, 31, 31]); X.restore(); }); mane(J, C.hair2, 48, { w: 9, a0: 152, a1: 100, two: C.hair }); },
  torso(J, C, B) { kimonoTop(C.cloth, C.main, B, 7); },
  skirt(J, C, B) { skirt(J, B, C.hakama, 1.66, { flare: 9, w: 8.4 }); belt(J, B, C.main, 9, C.trim); hang(J, C.trim, 28, 4, 3.6); hang(J, C.trim, 22, -2, 3.2, 5); },
  leg: { shoe: '#c8d4f8' }, arm: { }, pauldron(J, C, side) { wideSleeve(C.cloth, C.trim)(J, C, side); },
  head(J, C) { face(C.skin, 0, { brow: C.hair2, calm: true, iris: '#6a7ae0' }); crop(J, C.hair, 'bangs'); poly('#1c2450', -7, -12, -9, -24, 2, -27, 6, -13); line(C.trim, 2, -7, -13, 6, -13.6); X.save(); X.translate(6.4, -8.4); X.beginPath(); X.arc(0, 0, 3, 0.7, 5.6); X.quadraticCurveTo(-0.8, 0, Math.cos(0.7) * 3, Math.sin(0.7) * 3); X.closePath(); X.fillStyle = '#ffd86a'; X.fill(); X.restore(); },
  held(J, C, side) { if (side === 'A' && !J.o.empty) along(J.hA, J.P.w, () => Arms.katana(J, '#2a3a7a', '#e8f0ff')); }
});
dress('inari', [48, 44, 40, 48], [40, 66, 18], { tail: [-70, -24, 48],
  col: { skin: '#fdfaf6', face: '#ffffff', light: '#ffffff', fur: '#ffffff', tip: '#e8503a', cloth: '#d8402e', main: '#fdfaf0', trim: GOLD, sleeve: '#fdfaf0' }, alt: { skin: '#e8a04a', face: '#f0a84a', light: '#fff2dc', fur: '#e8963a', tip: '#ffffff', cloth: '#2f5a9a' },
  back(J, C) { const h = J.hip, s = swayOf(J) * 0.7; for (const [a, l] of [[152, 46], [178, 56], [204, 60], [230, 56]]) { const q = a + s + Math.sin(J.t * 0.06 + a) * 4, x = h[0] - 6, y = h[1] + 2, c = Math.cos(q * D2R), n = Math.sin(q * D2R), m = [x + c * l * 0.6, y + n * l * 0.6]; blob(C.fur, x + n * 3, y - c * 3, m[0] + n * 11, m[1] - c * 11, x + c * l, y + n * l, m[0] - n * 11, m[1] + c * 11, x - n * 3, y + c * 3); flat(C.tip, x + c * l * 0.98, y + n * l * 0.98, x + c * l * 0.74 + n * 7, y + n * l * 0.74 - c * 7, x + c * l * 0.7, y + n * l * 0.7, x + c * l * 0.74 - n * 7, y + n * l * 0.74 + c * 7); } },
  torso(J, C, B) { kimonoTop(C.main, C.cloth, B, 6.6); rope('#d8402e', 2.2, 2.2, [-6, -26, 0, -13, 7, -25]); ball(C.trim, 0, -12, 3.6); },
  skirt(J, C, B) { skirt(J, B, C.cloth, 1.4, { flare: 9, w: 8 }); belt(J, B, C.main, 8, C.trim); hang(J, C.main, 26, 4, 3.4); },
  leg: { shoe: '#fdf6ec' }, arm: { }, maw: false, pauldron(J, C, side) { wideSleeve(C.main, C.cloth)(J, C, side); },
  head(J, C) { BEAST.canine(J, C.face, C.light, '#ffb01e', { ear: 17, inner: C.tip }); for (const [x0, y0, x1, y1] of [[-3, 4, 4, 5.4], [-3, 7.6, 3, 7.8]]) line(C.tip, 1.8, x0, y0, x1, y1); poly(C.tip, 5.4, -11, 8.4, -11, 7, -5); ball(C.trim, -8, 7, 3); rope(C.tip, 2, 1.4, [-8, 9, -10, 15, -8, 20]); },
  held(J, C, side) { if (side === 'A' && !J.o.empty) along(J.hA, J.P.w, () => Arms.jewelStaff(J)); }
});
dress('bastet', [46, 44, 28, 50], [18, 38, 16], { dual: 26, tail: [-60, -34, 18],
  col: { skin: '#3a3450', face: '#2f2a44', light: '#5a5278', hair: '#1f8a8a', hair2: GOLD, cloth: '#2fa89a', main: '#e8b030', trim: GOLD }, alt: { skin: '#e0c8a0', face: '#e8d4b0', light: '#ffffff', cloth: '#c2305a', hair: '#7a2a5a' },
  back(J, C) { const p = tailOf(J, C.face, 56, 3.4, 2.8, -26, -66); void p; },
  torso(J, C, B) { bodice(C, B, C.cloth, C.trim, '#ff5a5a', { crop: true }); usekh(C.trim, C.hair, '#ff7a4a', B); },
  skirt(J, C, B) { skirt(J, B, C.cloth, 1.1, { hem: C.trim, flare: 8, w: 7.6 }); belt(J, B, C.trim, 7, '#ff5a5a'); hang(J, C.main, 32, 3, 5, -2); },
  leg: { anklet: GOLD }, arm: { cuff: GOLD, band: GOLD, cuff0: 0.3 }, maw: false,
  over(J, C) { claws(J.hA, J.P.a1 + J.P.a2, '#fff0d0'); claws(J.hB, J.P.b1 + J.P.b2, '#e8d8b0'); },
  head(J, C) { BEAST.cat(J, C.face, C.light, '#5affc0', { ear: 17, nose: '#8a5a7a', kohl: '#0f0c1a' }); rimmed(C.trim, 2.8, -9.4, -7, -2, -12, 6, -13, 12, -9); gem('#ff5a5a', 5, -12.6, 3); ball(C.trim, -8, 7, 2.6); arcLine(INK, 4.6, -7, -19, 3.4, 0, TAU); arcLine(C.trim, 2.4, -7, -19, 3.4, 0, TAU); },
  held(J, C, side) { if (side === 'A' && !J.o.empty) along(J.hA, J.P.w, () => Arms.sistrum(J)); }
});
dress('sobek', [48, 50, 44, 54], [34, 68, 24], { tail: [-80, 40, 40],
  col: { skin: '#5a9a5a', face: '#4f8a52', light: '#dfe8b0', scale: '#3a6e44', cloth: '#fdf3dc', main: '#2f7ab8', trim: GOLD, feather: '#3f9ae0' }, alt: { skin: '#a88a5a', face: '#98794a', light: '#f8ecc8', scale: '#6a5230', main: '#b8302e', feather: '#e8503a' },
  back(J, C) { const p = tailOf(J, C.scale, 76, 11, 3, 12, 16); for (let i = 2; i < p.length / 2 - 1; i++) { const x = p[i * 2], y = p[i * 2 + 1], w = 9 - i * 0.8; poly(C.light, x - w * 0.7, y - w + 3, x - w * 0.3, y - w * 1.9, x + w * 0.7, y - w + 3); } },
  torso(J, C, B) { bareChest(C, B, 10); const T = B.torso; for (const q of [0.24, 0.4, 0.56]) rimmed(C.light, 3, -2, -T * q, 8, -T * q + 1); usekh(C.trim, C.main, '#e8604a', B); },
  skirt(J, C, B) { kilt(J, C, B, C.cloth, C.trim, C.main, '#35c5e0'); },
  leg: { shoe: '#3a6e44', anklet: GOLD }, arm: { cuff: GOLD, band: GOLD, cuff0: 0.2 }, maw: false, pauldron(J, C, side) { guards('spike', C.scale, C.light)(J, C, side); },
  head(J, C) { for (const [x, a] of [[-5, 254], [2, 278]]) { leaf(C.feather, x, -12, a, 27, 8); line(C.trim, 1.6, x, -13, x + Math.cos(a * D2R) * 21, -12 + Math.sin(a * D2R) * 21); } BEAST.croc(J, C.face, C.light, '#ffb01e'); ball(C.trim, -1, -17, 5.6); dot('#ff7a3a', -1, -17, 3.4); rimmed(C.trim, 3, -10, -6, -3, -12, 7, -12); },
  held(J, C, side) { if (side === 'A' && !J.o.empty) along(J.hA, J.P.w, () => Arms.crocClub(J)); }
});
/* ---- the special guest ---- */
Object.assign(Arms, {
  /* a thick book, held by its lower edge */
  tome() { poly('#fdf6e0', 1, -11, 35, -11, 35, 12.4, 1, 12.4); for (const q of [5, 8, 11]) line('#cdbf98', 0.8, 2, q, 34, q); poly('#c2303a', -2, -14, 38, -14, 38, 5.4, -2, 5.4); poly('#8a1c2c', -2, -14, 38, -14, 38, -10, -2, -10); rimmed(GOLD, 1.5, 3, -7, 33, -7, 33, 2.4, 3, 2.4, 3, -7); star(GOLD, 18, -2.4, 5, 2, 4.8, -Math.PI / 2); },
  gavel() { shaft(24, 24, '#8a5230', 3); band(GOLD, [-24, 0], [-16, 0], 0, 1, 4); poly('#a5653a', 22, -19, 48, -19, 48, 19, 22, 19); poly('#7a4526', 20, -25, 50, -25, 50, -17, 20, -17); poly('#7a4526', 20, 17, 50, 17, 50, 25, 20, 25); for (const q of [-13, 9]) poly(GOLD, 21, q, 49, q, 49, q + 4, 21, q + 4); }
});
/* One leg of a pair of shorts, down to just above the knee. */
function shortsLeg(J, side, fill, streak, dark) {
  const h = J['h' + side], n = J['n' + side], col = side === 'K' ? shadeOf(fill) : fill; frame(h, Math.atan2(n[1] - h[1], n[0] - h[0]), () => {
    const L = Math.hypot(n[0] - h[0], n[1] - h[1]) * 1.02, shape = () => { X.beginPath(); X.moveTo(1, -8.6); X.lineTo(L, -9.4); X.quadraticCurveTo(L + 2.4, 0, L, 9); X.lineTo(1, 8.6); X.closePath(); };
    shape(); outline(col); X.fillStyle = col; X.fill(); if (FLATART) return; X.save(); shape(); X.clip(); for (const [x, y, l, c] of [[2, -5, 7, 0], [9, -1, 6, 1], [4, 3, 8, 0], [13, 5, 6, 1], [12, -6, 7, 0], [1, 6.6, 6, 1]]) line(c ? dark : streak, 1.7, x, y, x + 1.6, y + l * 0.6 - 2); X.restore(); rimmed(streak, 1.4, L - 0.8, -8.6, L + 0.6, 0, L - 0.8, 8.4);
  });
}
/* Letters on a shirt. They stay readable when the wearer faces the other way. */
function shirtText(lines, x, y, w, step) {
  if (FLATART) return; const m = X.getTransform(), k = m.a * m.d - m.b * m.c < 0 ? -1 : 1; X.save(); X.translate(x, y); X.scale(k * 0.1, 0.1); X.font = '700 100px Teko, "Arial Narrow", sans-serif'; X.textAlign = 'center'; X.textBaseline = 'middle'; X.fillStyle = '#ffffff';
  lines.forEach((t, i) => { const [s, q, dx] = t, z = (w * q * 10) / Math.max(40, X.measureText(s).width); X.save(); X.translate(dx * 10, i * step * 10); X.scale(z, z); X.fillText(s, 0, 8); X.restore(); }); X.restore();
}
/* Dark square frames, a glint on the glass and one arm that runs back to the ear. */
function glasses(col) {
  const f = (a, b, c, d) => { X.beginPath(); X.moveTo(a, b + 0.4); X.quadraticCurveTo(a, b, a + 0.8, b); X.lineTo(c - 0.8, b); X.quadraticCurveTo(c, b, c, b + 0.8); X.lineTo(c - 0.4, d - 1); X.quadraticCurveTo(c - 0.7, d, c - 1.8, d); X.lineTo(a + 1.6, d); X.quadraticCurveTo(a + 0.4, d, a + 0.2, d - 1); X.closePath(); };
  for (const [a, b, c, d] of [[-2.4, -3.6, 6.4, 3.4], [8.1, -3.6, 13.1, 3.2]]) { f(a, b, c, d); X.fillStyle = 'rgba(214,238,255,.12)'; X.fill(); X.lineWidth = 1.5; X.strokeStyle = col; X.stroke(); line(col, 2.1, a + 0.4, b, c - 0.4, b); if (!FLATART) line('rgba(255,255,255,.75)', 0.8, c - 1.9, b + 1.2, c - 3, b + 1.2); }
  line(col, 1.7, 6.4, -1.6, 8.1, -1.6); line(col, 1.7, -2.4, -2, -7, -1.2);
}
dress('saaketh', [44, 28, 24, 44], [12, 42, 20], {
  col: { skin: '#cf956a', hair: '#1e1a26', hair2: '#3a3448', cloth: '#2a5fe0', main: '#1c3274', trim: '#f4f7ff', streak: '#6f9cf0', scarf: '#d8342e' }, alt: { cloth: '#d8342e', main: '#2a2a38', streak: '#8a8aa0', scarf: '#ffc83a' },
  back(J, C) {
    frame([J.neck[0], J.neck[1] + 2], J.lean + J.sway * 0.06, () => { for (const [x, y, q, c] of [[-15, -5, -0.16, '#fdf6e0'], [-20, -3, -0.3, '#ffd23a']]) frame([x, y], q, () => { poly(c, -3, -9, 3, -9, 3, 10, -3, 10); if (!FLATART) line(shadeOf(c), 1.2, 0.8, -8, 0.8, 8); }); blob(C.scarf, -8, 0, -18, -2, -27, 6, -28, 24, -22, 32, -8, 31); poly(shadeOf(C.scarf), -27.4, 13, -8, 11, -8, 15, -27.6, 17); blob(C.scarf, -11, 18, -23, 19, -24, 28, -12, 29); ball(GOLD, -17.6, 19, 1.8); });
  },
  torso(J, C, B) {
    const T = B.torso; chest(C.cloth, T, B.sh, 9.4); crease(shadeOf(C.cloth), 1, 1.4, 9, -T * 0.24, 5, -T * 0.14, 7, -1);
    flat(C.skin, -4.4, -T * 1.06, 1.4, -T * 0.86, 6.6, -T * 1.06); rimmed(shadeOf(C.cloth), 2, -5, -T * 1.05, -2.2, -T * 0.92, 1.4, -T * 0.86, 5, -T * 0.92, 7.2, -T * 1.04); shirtText([['BILL OF', 0.84, 1.9], ['RIGHTS', 1, 0]], 3.3, -T * 0.625, 17.4, 7.2);
  },
  skirt(J, C, B) {
    shortsLeg(J, 'K', C.main, C.streak, '#0f1c48'); shortsLeg(J, 'L', C.main, C.streak, '#0f1c48');
    frame(J.hip, J.lean, () => { const w = 9.6, s = Math.sin(J.t * 0.08) * 0.5; X.beginPath(); X.moveTo(-w, -4); X.lineTo(w, -4); X.lineTo(w + 1.6, 5.4 + s); X.quadraticCurveTo(4, 8, 0, 6.6 - s); X.quadraticCurveTo(-5, 8, -w - 1.8, 5.6 - s); X.closePath(); outline(C.cloth); X.fillStyle = C.cloth; X.fill(); if (FLATART) return; flat(C.cloth, -w + 1.6, -7.4, w - 1.4, -7.4, w - 0.4, -1.8, -w + 0.4, -1.8); flat(shadeOf(C.cloth), -w - 1.2, 5, -w, -6, -5.4, -6, -5, 6.4); crease(shadeOf(C.cloth), 1, 1.3, 4, -4, 5, 1, 4.4, 5.6); });
  },
  leg: { shoe: '#f2f4fb', anklet: '#ffffff' }, arm: {},
  pauldron(J, C, side) {
    const s = J['s' + side], e = J['e' + side], c = side === 'B' ? shadeOf(C.cloth) : C.cloth; frame(s, Math.atan2(e[1] - s[1], e[0] - s[0]), () => { const L = Math.hypot(e[0] - s[0], e[1] - s[1]) * 0.74, shape = () => { X.beginPath(); X.moveTo(-1, -6.4); X.lineTo(L, -6.8); X.quadraticCurveTo(L + 2, 0, L, 6.6); X.lineTo(-1, 6.2); X.quadraticCurveTo(-7.4, 5, -7, 0); X.quadraticCurveTo(-7, -5.4, -1, -6.6); X.closePath(); }; shape(); outline(c); X.fillStyle = c; X.fill(); if (FLATART) return; X.save(); shape(); X.clip(); flat(shadeOf(c), -8, 2, L + 3, 3, L + 3, 9, -8, 9); X.restore(); crease(shadeOf(shadeOf(c)), 1, 1, L - 2.4, -6.6, L - 0.6, 0, L - 2.4, 6.4); });
  },
  maw: [7.2, 8.4, 0.95],
  head(J, C) {
    face(C.skin, 0, { round: true, brow: C.hair, calm: true, iris: '#5a3420', chin: 13.4, mouth: false });
    if (!MOOD || MOOD === 'blink') { const grin = () => { X.beginPath(); X.moveTo(2.6, 6.7); X.quadraticCurveTo(7, 8.6, 10.9, 6.2); X.quadraticCurveTo(10.6, 11, 7.2, 11.5); X.quadraticCurveTo(3.6, 11.4, 2.6, 6.7); X.closePath(); }; grin(); X.lineWidth = 1.5; X.strokeStyle = INK; X.stroke(); X.fillStyle = '#6a1626'; X.fill(); X.save(); grin(); X.clip(); flat('#ffffff', 1, 4, 12, 4, 12, 8, 7, 9.2, 1, 8.4); soft('#e0606a', 4, 12, 6, 10, 9, 10, 10, 12); X.restore(); }
    glasses('#8a2740');
    /* a thick wavy mop, brushed forward over the forehead */
    const w = swayOf(J, 8);
    tress(C.hair, [-8.4, -2, 108 + w, 9, 6.4, 2], [-8, -9, 128 + w, 10, 7, 2]);
    hair(C.hair, -10.2, 6, -12.4, -4, -10.8, -13.4, -3, -19, 6.4, -19, 13.4, -13.4, 14.4, -6.4, 11.8, -8.6, 9.6, -5.2, 7, -8.4, 3.4, -4.6, 0.8, -7.8, -2.8, -3.8, -4.8, -4.4, -5.6, 2, -7.4, 5.4);
    tress(C.hair, [-7.6, -13.6, 52 + w, 13, 6.6, -4], [-2.4, -16.8, 46 + w, 14, 7, -4], [3.4, -17.6, 40 + w, 13, 6.6, -4], [8.4, -16, 52 + w, 9.6, 5, -3]);
    if (!FLATART) for (const p of [[-8.8, -9, -7.4, -14, -2, -16.8], [-3, -11.6, 0.4, -15.6, 5, -16.6], [3, -11.4, 6, -14.6, 10, -14]]) crease(C.hair2, 1, 1.5, ...p);
  },
  held(J, C, side) { if (side === 'A' && !J.o.empty) along(J.hA, J.P.w, () => { X.scale(0.88, 0.88); Arms.tome(); }); }
});
