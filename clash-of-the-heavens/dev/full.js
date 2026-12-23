// node full.js out.jpg ids scale cols cellheight feetOffset [form] [mood] [alt] : whole figures in their stance
const { chromium } = require('playwright');
(async () => { const [, , out, ids = '', sc = '5', cols = '4', chh = '540', fo = '26', form = '0', mood = '', alt = '0'] = process.argv;
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1920, height: 1080 } }); p.on('pageerror', e => console.log('ERR', e.message)); await p.goto('file://' + __dirname + '/index.html'); await p.waitForTimeout(400);
  const url = await p.evaluate(async ([ids, sc, cols, ch, fo, form, mood, alt]) => { const list = GODS.filter(g => !ids || ids.split(',').includes(g.id)), rows = Math.ceil(list.length / cols), cw = Math.round(1920 / cols); const cv = document.createElement('canvas'); cv.width = 1920; cv.height = rows * ch; const c = cv.getContext('2d'); c.fillStyle = '#5b7fa6'; c.fillRect(0, 0, cv.width, cv.height);
    list.forEach((g, i) => { const f = poser(0, g, false, 0); for (let k = 0; k < 43; k++) f.animate(); const x = (i % cols + 0.44) * cw, y = Math.floor(i / cols) * ch + ch - fo; c.save(); c.beginPath(); c.rect(x - 0.44 * cw, y - ch + fo, cw, ch); c.clip(); c.translate(x, y); c.scale(sc, sc); try { drawGod(c, g, f.pose, { t: 40, sway: 0.1, lift: 0, grounded: true, alt: !!alt, form: +form, mood }); } catch (e) { console.log(e.message); } c.restore(); });
    return cv.toDataURL('image/jpeg', 0.86); }, [ids, +sc, +cols, +chh, +fo, form, mood, +alt]);
  require('fs').writeFileSync(out, Buffer.from(url.split(',')[1], 'base64')); await b.close(); })();
