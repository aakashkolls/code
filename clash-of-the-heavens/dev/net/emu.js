// starts the emulator for a file or folder and hands back pages opened in it
const { spawn } = require('child_process'); const { chromium } = require('/opt/node-tools/node_modules/playwright-core');
process.env.NO_PROXY = process.env.no_proxy = '127.0.0.1,localhost'; for (const n of ['NODE_OPTIONS', 'NODE_PATH', 'NODE_COMPILE_CACHE']) delete process.env[n];
module.exports = async (src, extra = []) => {
  const cfg = { shell: '/opt/frame-emulator/cache/shell/from-fad1c211dce9b5a8/2d2c931ff28257e6d216bdf0365360a235978c56', rt: '/opt/frame-emulator/cache/runtime-checked-8c27e07157be02c7' };
  const p = spawn('/usr/local/bin/frame-emulator', ['serve', src, '--shell-dir', cfg.shell, '--runtime-dir', cfg.rt, ...extra], { stdio: ['ignore', 'pipe', 'inherit'] });
  const ready = await new Promise((ok, no) => { let s = ''; p.stdout.on('data', d => { s += d; if (s.includes('\n')) ok(JSON.parse(s.split('\n')[0])); }); p.on('exit', c => no(new Error('serve exited ' + c))); });
  const b = await chromium.connectOverCDP(ready.cdp);
  const open = async (o = {}) => { const ctx = b.contexts()[0]; let page; if (o.win) { const got = ctx.waitForEvent('page'), c = await b.newBrowserCDPSession(); await c.send('Target.createTarget', { url: 'about:blank', newWindow: true, width: 1000, height: 700 }); page = await got; await c.detach(); } else page = await ctx.newPage(); if (o.size) await page.setViewportSize(o.size); page.errs = []; page.on('pageerror', e => page.errs.push(e.message)); await page.goto(ready.shellUrl + (o.hash || '')); const until = Date.now() + 15000; let f; while (Date.now() < until && !(f = page.frames().find(f => f.url().startsWith(ready.contentOrigin + '/_f/')))) await page.waitForTimeout(100); return { page, f }; };
  return { ready, b, open, stop: async () => { await b.close().catch(() => {}); p.kill('SIGTERM'); await new Promise(r => p.on('exit', r)); } };
};
