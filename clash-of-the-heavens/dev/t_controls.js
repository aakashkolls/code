const K = [{ l: 'a', r: 'd', u: 'w', dn: 's', at: 'f', sp: 'g', sh: 'h' }, { l: 'ArrowLeft', r: 'ArrowRight', u: 'ArrowUp', dn: 'ArrowDown', at: 'k', sp: 'l', sh: ';' }];
const who = +process.argv[2] || 0;
require('./t_lib')('controls P' + (who + 1), async t => {
  const { p, ok, ev, until, tap, put } = t, k = K[who], me = `G.f[${who}]`, o = 1 - who, foe = `G.f[${o}]`, held = async (key, f) => { await p.keyboard.down(key); await p.waitForTimeout(35); await f(); await p.keyboard.up(key); }, idle = () => until(`${me}.state==='ground'`);
  await t.fight('zeus', 'indra'); await put(o, { x: -400 }); await put(who, { x: 0 });
  await p.keyboard.down(k.r); ok(await until(`${me}.x>40&&${me}.dir===1`), 'moves right'); await p.keyboard.up(k.r);
  await p.keyboard.down(k.l); ok(await until(`${me}.x<0&&${me}.dir===-1`), 'moves left'); await p.keyboard.up(k.l); ok(await until(`Math.abs(${me}.vx)<0.01`), 'stops');
  await put(who, { x: 400 }); await tap(k.u, 200); ok(await ev(m => { const f = G.f[m]; return !f.ground && f.y < -20; }, who), 'jumps'); ok(await until(`${me}.vy>-2`), 'rise ends');
  await tap(k.u, 120); ok(await ev(m => G.f[m].jumps === 0 && G.f[m].vy < 0, who), 'double jumps'); ok(await until(`${me}.vy>1`), 'falls again');
  await tap(k.u, 40); ok(await ev(m => G.f[m].vy > 0, who), 'no third jump');
  await p.keyboard.down(k.dn); ok(await until(`${me}.fast===true||${me}.ground`, 1500), 'fast-falls'); await p.keyboard.up(k.dn); ok(await until(`${me}.ground`), 'lands');
  /* a short tap jumps lower than a held key */
  const top = async ms => { await put(who, { x: 400 }); await ev(m => { window.hi = 0; clearInterval(window.w); window.w = setInterval(() => { hi = Math.min(hi, G.f[m].y); }, 8); }, who); await tap(k.u, ms); await until(`${me}.vy>0&&!${me}.ground`); return ev(() => hi); }; const a = await top(25), b = await top(400); ok(a > b + 40, `short and full hop ${Math.round(a)} ${Math.round(b)}`); await until(`${me}.ground`);
  /* land on a platform and drop through it */
  await put(who, { x: -265, y: -260, air: true, vy: 0 }); ok(await until(`${me}.ground&&${me}.ground.pass`), 'stands on a platform'); await tap(k.dn, 60); ok(await until(`${me}.y>-140`), 'drops through'); ok(await until(`${me}.ground===STAGE.floor`), 'reaches the floor');
  await put(who, { x: -265 }); await tap(k.u, 260); ok(await until(`${me}.y<-152`, 2500), 'jumps up through a platform'); await until(`${me}.ground`);
  /* three hit combo, then every aimed attack by its name */
  await put(who, { x: 0, dir: 1 }); await ev(m => { window.steps = []; const f = G.f[m], old = f.startAttack.bind(f), M = f.god.moves; f.startAttack = (a, s) => { steps.push(s >= 0 ? 'combo' + s : Object.keys(M).find(q => M[q] === a) || '?'); old(a, s); }; }, who);
  for (let i = 0; i < 9; i++) { await tap(k.at, 30); await p.waitForTimeout(45); } const st = await ev(() => steps.slice(0, 3).join()); ok(st === 'combo0,combo1,combo2', 'three-hit combo ' + st); await idle();
  const first = async (name, m) => { ok(await until('steps.length>0', 1500) && await ev(n => steps[0] === n, name), `${m} -> ` + await ev(() => steps[0])); };
  await idle(); await put(who, { x: 0, dir: 1 }); await ev(() => { steps.length = 0; }); await p.keyboard.down(k.dn); await p.waitForTimeout(35); await tap(k.at, 30); await p.keyboard.up(k.dn); await first('down', 'down attack'); await idle();
  await put(who, { x: 0, dir: 1 }); await ev(() => { steps.length = 0; }); await p.keyboard.down(k.u); await tap(k.at, 30); await p.keyboard.up(k.u); ok(await until('steps.length>0', 1500) && await ev(() => steps[0] === 'up' || steps[0] === 'u'), 'up attack -> ' + await ev(() => steps[0])); await until(`${me}.ground`); await idle();
  await put(who, { x: 0, dir: -1 }); await ev(() => { steps.length = 0; }); await p.keyboard.down(k.r); await tap(k.at, 30); await p.keyboard.up(k.r); await first('side', 'side attack'); await idle();
  await put(who, { x: -300, dir: 1 }); await ev(() => { steps.length = 0; }); await p.keyboard.down(k.r); await until(`${me}.vx>7`); await tap(k.at, 30); await p.keyboard.up(k.r); await first('dash', 'running attack'); await idle();
  /* hold the button: a charged strike */
  await put(who, { x: 0, dir: 1 }); await p.keyboard.down(k.r); await p.keyboard.down(k.at); await until(`${me}.state==='attack'`, 1500); await p.keyboard.up(k.r); ok(await until(`${me}.atk&&${me}.atk.smash&&${me}.charge>8`, 2500), 'holding attack charges a heavy strike'); await p.keyboard.up(k.at); ok(await until(`!${me}.atk`, 2500), 'and lets go'); await idle();
  for (const [key, name] of [[null, 'n'], [k.r, 'f'], [k.l, 'b'], [k.u, 'u'], [k.dn, 'd']]) { await put(who, { x: 200, y: -330, air: true, vy: -4, vx: 0, dir: 1 }); await ev(m => { steps.length = 0; G.f[m].jumps = 0; }, who); if (key) await p.keyboard.down(key); await tap(k.at, 40); if (key) await p.keyboard.up(key); await first(name, 'air attack ' + name); await until(`${me}.ground`); await idle(); }
  /* shield, roll, spot dodge, air dodge */
  await put(who, { x: 0 }); await p.keyboard.down(k.sh); ok(await until(`${me}.state==='shield'`), 'shields'); await tap(k.r, 40); ok(await until(`${me}.state==='roll'`, 1500), 'rolls'); await p.keyboard.up(k.sh); await idle();
  await p.keyboard.down(k.sh); await until(`${me}.state==='shield'`); await tap(k.dn, 40); ok(await until(`${me}.state==='spot'||${me}.state==='ground'`, 1500), 'spot-dodges'); await p.keyboard.up(k.sh); await idle();
  await put(who, { x: 0, y: -240, air: true, vy: -3 }); await tap(k.sh, 40); ok(await ev(m => G.f[m].dodged, who), 'air-dodges'); ok(await until(`${me}.ground`), 'lands after dodge'); await idle();
  /* grab, pummel, throw */
  await put(o, { x: 60 }); await put(who, { x: 0, dir: 1 }); await p.keyboard.down(k.sh); await tap(k.at, 40); await p.keyboard.up(k.sh); ok(await until(`${me}.state==='hold'&&${foe}.state==='held'`, 1500), 'shield + attack grabs'); await tap(k.at, 30); ok(await until(`${foe}.dmg>1`, 1000), 'pummels'); await tap(k.u, 40); ok(await until(`${me}.state==='toss'`, 1500) && await until(`${foe}.state==='hit'&&${foe}.dmg>5`, 1500), 'throws'); await idle(); await until(`${foe}.ground`); await put(o, { x: -400 });
  /* four specials with their own cooldowns */
  for (const [slot, key] of [[0, null], [1, k.r], [2, k.u], [3, k.dn]]) { await idle(); await put(who, { x: 0, dir: 1, c0: 0, c1: 0, c2: 0, c3: 0 }); if (key) { await p.keyboard.down(key); if (slot !== 2) await p.waitForTimeout(20); } await tap(k.sp, 40); if (key) await p.keyboard.up(key); ok(await until(`${me}.state==='special'&&${me}.slot===${slot}`, 1500), 'special ' + slot); ok(await ev(([m, s]) => G.f[m]['c' + s] > 0, [who, slot]), 'its cooldown runs'); await until(`${me}.state!=='special'`); await until(`${me}.ground`); }
  await idle(); await put(who, { x: 0, ult: 100 }); await tap(k.sp, 40); ok(await until(`${me}.state==='special'&&${me}.slot===4&&${me}.ult===0`, 1500), 'full bar: the ultimate'); await until(`${me}.state!=='special'`, 6000); await until('G.ents.length===0', 6000); await idle();
  /* the other form */
  await p.keyboard.down(k.sh); await tap(k.sp, 40); await p.keyboard.up(k.sh); ok(await until(`${me}.form===1&&${me}.dark`, 2000), 'shield + special switches the form'); await idle(); await p.keyboard.down(k.sh); await tap(k.sp, 40); await p.keyboard.up(k.sh); await p.waitForTimeout(300); ok(await ev(m => G.f[m].form === 1, who), 'not again at once'); await idle();
  /* ledge: fall beside the stage, grab, climb back */
  await put(who, { x: 470, y: 30, air: true, vy: 2, vx: 0, ledgeCd: 0, ledgeN: 0 }); await put(o, { x: -300 }); ok(await until(`${me}.state==='ledge'`, 3000), 'grabs the ledge'); await p.waitForTimeout(260); await tap(k.l, 50); ok(await until(`${me}.state==='ground'&&${me}.x<430`, 3000), 'climbs up');
  /* other player never moved by these keys */
  ok(await ev(o => G.f[o].state === 'ground', o), 'other player idle ' + await ev(o => { const f = G.f[o]; return [f.state, f.f, f.x, f.y, f.dmg, f.stocks, G.ents.map(e => e.constructor.name)].join(); }, o));
});
