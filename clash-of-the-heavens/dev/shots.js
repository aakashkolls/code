// match screenshots: node shots.js out.jpg — a contact sheet of six moments at 1280x720
const { chromium } = require('playwright');
(async () => { const [, , out = 'shots.jpg', which = ''] = process.argv, b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1280, height: 720 } }); p.on('pageerror', e => console.log('ERR', e.message)); await p.goto('file://' + __dirname + '/index.html'); await p.waitForTimeout(600);
  const url = await p.evaluate(async which => { UI.show ? 0 : 0; UI.tick = () => {}; const cv = newCanvas(1920, 1080), o = cv.getContext('2d'); let n = 0; const snap = () => { render(0.5); o.drawImage(canvas, (n % 2) * 960, Math.floor(n / 2) * 540, 960, 540); n++; };
    UI.screen = 'game'; resize(); Sound.play = () => {}; Sound.music = () => {}; UI.results = () => {}; const run = k => { for (let i = 0; i < k; i++) step(); };
    startMatch({ gods: which ? which.split(',') : ['zeus', 'kali'], cpu: ['hard', 'hard'] }); paused = true; run(28); snap(); run(140); snap(); run(120); snap(); const f = G.f[0]; f.ult = 100; for (let i = 0; i < 400 && G.cut !== 24; i++) { f.ult = 100; if (f.state === 'ground' || f.state === 'idle' || f.free) f.pad.press('spc'); step(); } snap();
    return cv.toDataURL('image/jpeg', 0.85); }, which);
  require('fs').writeFileSync(out, Buffer.from(url.split(',')[1], 'base64')); await b.close(); })();
