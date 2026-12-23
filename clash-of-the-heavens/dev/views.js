// node views.js out.jpg names… : contact sheet of screens in chosen states
const { chromium } = require('playwright');
const V = {
  local: [1280, 720, 0, () => { UI.toSelect('local'); UI.arena = 2; UI.setCursor(0, 14, true); UI.setCursor(1, 6, true); UI.lock(0); }],
  cpu: [1280, 720, 0, () => { UI.arena = 0; UI.toSelect('cpu'); UI.setCursor(0, 3, true); UI.setCursor(1, 11, true); UI.lock(0); }],
  ready: [1280, 720, 0, () => { UI.arena = 4; UI.toSelect('local'); UI.setCursor(0, 7, true); UI.setCursor(1, 9, true); UI.lock(0); UI.lock(1); }],
  tall: [390, 780, 1, () => { UI.arena = 3; UI.toSelect('cpu'); UI.setCursor(0, 1, true); UI.setCursor(1, 12, true); UI.lock(0); }],
  land: [844, 390, 1, () => { UI.arena = 5; UI.toSelect('local'); UI.setCursor(0, 2, true); UI.setCursor(1, 13, true); UI.lock(0); }],
  practice: [1280, 720, 0, () => { UI.arena = 1; UI.level = 'practice'; UI.mode = 'cpu'; UI.cursor = [8, 5]; UI.begin(); for (let i = 0; i < 460; i++) step(); }],
  results: [1280, 720, 0, () => { UI.arena = 3; UI.mode = 'local'; UI.cursor = [1, 8]; UI.begin(); G.phase = 'over'; G.pt = 150; G.winner = G.f[0]; Object.assign(G.f[0].stats, { dealt: 241.4, kos: 3, best: 9 }); UI.results(); }],
  netres: [1280, 720, 0, () => { Online.on = true; Online.score = [2, 1]; UI.arena = 2; UI.mode = 'online'; UI.cursor = [6, 12]; startMatch({ gods: ['medusa', 'kali'], cpu: [null, null], arena: 1 }); G.phase = 'over'; G.pt = 150; G.winner = G.f[1]; UI.results(); UI.countdown(12000); document.getElementById('resNote').textContent = 'Your rival wants a rematch.'; }],
  resland: [844, 390, 1, () => { UI.arena = 5; UI.mode = 'local'; UI.cursor = [4, 10]; UI.begin(); G.phase = 'over'; G.pt = 150; G.winner = G.f[1]; UI.results(); }],
  restall: [390, 780, 1, () => { Online.on = true; UI.arena = 4; UI.mode = 'online'; startMatch({ gods: ['athena', 'ganesha'], cpu: [null, null], arena: 3 }); G.phase = 'over'; G.pt = 150; G.winner = G.f[0]; UI.results(); }],
  title: [1280, 720, 0, () => { UI.show('title'); }], menu: [1280, 720, 0, () => { UI.show('menu'); }], guide: [1280, 720, 0, () => { UI.toGuide(); }],
  touch: [844, 390, 1, () => { UI.arena = 2; UI.mode = 'cpu'; UI.level = 'practice'; UI.cursor = [0, 13]; UI.begin(); for (let i = 0; i < 460; i++) step(); }]
};
(async () => { const [, , out, ...names] = process.argv, b = await chromium.launch(), pics = []; await Promise.all(names.map(async (n, i) => { const [w, h, touch, fn] = V[n], x = await b.newContext({ viewport: { width: w, height: h }, hasTouch: !!touch, isMobile: !!touch }), p = await x.newPage(); p.on('pageerror', e => console.log('ERR', n, (e.stack || e.message).split('\n').slice(0, 3).join(' | '))); await p.goto('file://' + __dirname + '/index.html'); await p.waitForTimeout(500); await p.evaluate(fn); await p.waitForTimeout(1200); pics[i] = [w, h, (await p.screenshot({ type: 'jpeg', quality: 86 })).toString('base64')]; await x.close(); }));
  const cols = names.length > 1 ? 2 : 1, q = await b.newPage({ viewport: { width: 1000 * cols, height: 100 } }); await q.setContent('<body style="margin:0;background:#444;display:grid;grid-template-columns:repeat(' + cols + ',1000px)">' + pics.map(o => `<img style="${o[0] > o[1] ? 'width:996px' : 'height:760px'}" src="data:image/jpeg;base64,${o[2]}">`).join('')); await q.waitForTimeout(300); await q.screenshot({ path: out, type: 'jpeg', quality: 84, fullPage: true }); await b.close(); })();
