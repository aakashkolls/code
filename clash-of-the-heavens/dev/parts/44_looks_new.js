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
dress('hermes', [58, 40, 24, 28], [34, 48, 17], {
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
