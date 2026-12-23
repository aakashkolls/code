// game controllers: a pretend pad drives every screen
require('./t_lib')('controllers', async t => {
  await t.ev(() => { window.mk = () => ({ connected: true, axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })) }); window.P = [mk()]; navigator.getGamepads = () => P; });
  const btn = async (k, n = 0, hold = 70) => { await t.ev(([k, n]) => { P[n].buttons[k].pressed = true; }, [k, n]); await t.p.waitForTimeout(hold); await t.ev(([k, n]) => { P[n].buttons[k].pressed = false; }, [k, n]); await t.p.waitForTimeout(60); };
  const axis = async (a, v, n = 0) => { await t.ev(([a, v, n]) => { P[n].axes[a] = v; }, [a, v, n]); await t.p.waitForTimeout(70); };
  await btn(0); t.ok(await t.until("UI.screen==='menu'"), 'A leaves the title'); await t.p.waitForTimeout(320);
  await t.ev(() => document.getElementById('goCpu').focus()); await btn(0); t.ok(await t.until("UI.screen==='select'&&UI.mode==='cpu'"), 'A opens a menu tile'); await t.p.waitForTimeout(320);
  const c0 = await t.ev(() => UI.cursor[0]); await axis(0, 1); await axis(0, 0); t.ok(await t.ev(c => UI.cursor[0] !== c, c0), 'stick moves the choice');
  const ar = await t.ev(() => UI.arena); await btn(3); t.ok(await t.ev(a => UI.arena === (a + 1) % (ARENAS.length + 1), ar), 'Y changes the arena');
  await btn(0); t.ok(await t.ev(() => UI.locked[0]), 'A picks'); await btn(1); t.ok(await t.ev(() => !UI.locked[0] && UI.screen === 'select'), 'B takes it back');
  await btn(0); await btn(0); t.ok(await t.ev(() => UI.locked[0] && UI.locked[1]), 'A picks the rival too'); await t.p.waitForTimeout(320); await btn(0); t.ok(await t.until("UI.screen==='game'"), 'A starts the fight');
  await t.ev(() => { G.pt = 90; G.f[1].cpu = null; }); await t.until("G.phase==='fight'"); await t.ev(() => { G.f[0].x = -200; G.f[1].x = 300; });
  t.ok(await t.ev(() => JSON.stringify(keysOf(0)) === JSON.stringify(['A', '← →', '↑', '↓', 'B'])), 'hints name the buttons');
  await axis(0, 1); await t.p.waitForTimeout(150); t.ok(await t.ev(() => G.f[0].vx > 2), 'stick runs'); await axis(0, 0); await t.p.waitForTimeout(200);
  await btn(2); t.ok(await t.until("G.f[0].y<-20", 800), 'X jumps'); await t.until("G.f[0].state==='ground'", 2500);
  await t.ev(() => { P[0].buttons[0].pressed = true; }); t.ok(await t.until("G.f[0].state==='attack'", 600), 'A attacks'); await t.ev(() => { P[0].buttons[0].pressed = false; }); await t.until("G.f[0].state==='ground'", 2500);
  await t.ev(() => { P[0].buttons[5].pressed = true; }); t.ok(await t.until("G.f[0].state==='shield'", 600), 'shoulder shields'); await t.ev(() => { P[0].buttons[5].pressed = false; }); await t.until("G.f[0].state==='ground'", 2500);
  await t.ev(() => { P[0].buttons[1].pressed = true; }); t.ok(await t.until("G.f[0].state==='special'", 600), 'B casts'); await t.ev(() => { P[0].buttons[1].pressed = false; }); await t.p.waitForTimeout(100);
  await btn(9); t.ok(await t.until('paused', 600), 'Start pauses'); await btn(9); t.ok(await t.until('!paused', 600), 'Start goes on'); await btn(9); await btn(1); t.ok(await t.until('!paused', 600), 'B closes the pause');
  await t.p.keyboard.press('a'); t.ok(await t.ev(() => keysOf(0)[0] === 'F'), 'back to the keyboard hints');
  await t.ev(() => { P[0].buttons[0].pressed = true; }); await t.p.waitForTimeout(60); await t.ev(() => { P = []; }); await t.p.waitForTimeout(80); t.ok(await t.ev(() => !G.f[0].pad.h.atk), 'pulling the plug lets go');
  /* one pad in a local match is player 2, two pads are both */
  await t.ev(() => { P = [mk()]; UI.toMenu(); UI.mode = 'local'; UI.cursor = [2, 5]; UI.begin(); G.pt = 90; }); await t.until("G.phase==='fight'"); await axis(0, 1); await t.p.waitForTimeout(120); t.ok(await t.ev(() => G.f[1].vx > 2 && Math.abs(G.f[0].vx) < 1), 'one pad is player 2'); await axis(0, 0);
  await t.ev(() => { P = [mk(), mk()]; }); await t.p.waitForTimeout(60); await axis(0, 1, 0); await axis(0, -1, 1); await t.p.waitForTimeout(120); t.ok(await t.ev(() => G.f[0].vx > 2 && G.f[1].vx < -2), 'two pads are both players'); await axis(0, 0, 0); await axis(0, 0, 1);
});
