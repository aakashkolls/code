const part = process.argv[2] || 'fx';
require('./t_lib')('audio ' + part, async t => {
  const { p, ok, ev } = t;
  await ev(() => { const old = AudioNode.prototype.connect; AudioNode.prototype.connect = function (n, ...r) { if (n instanceof AudioDestinationNode && !window.tapNode) { window.tapNode = n.context.createAnalyser(); tapNode.fftSize = 32768; old.call(this, tapNode); } return old.call(this, n, ...r); }; window.level = () => { const b = new Float32Array(32768); tapNode.getFloatTimeDomainData(b); let pk = 0, e = 0; for (const v of b) { pk = Math.max(pk, Math.abs(v)); e += v * v; } return [+pk.toFixed(2), +Math.sqrt(e / b.length).toFixed(3)]; }; window.nap = ms => new Promise(r => setTimeout(r, ms)); });
  await p.mouse.click(480, 270); await p.waitForTimeout(300); ok(await ev(() => !!window.tapNode && tapNode.context.state === 'running'), 'audio unlocks on the first click'); const out = [];
  if (part === 'fx') {
    const names = await ev(() => { if (Sound.on.music) Sound.toggle('music'); return Object.keys(Sound.bank); }); await p.waitForTimeout(700);
    for (const n of names) { const r = await ev(async n => { Sound.play(n, 0.2); await nap(420); const v = level(); await nap(160); return v; }, n); out.push(n + ' ' + r.join('/')); ok(r[0] > 0.02, n + ' is audible ' + r[0]); ok(r[0] <= 1, n + ' does not clip ' + r[0]); }
    ok(await ev(() => { Sound.toggle('sfx'); const off = !Sound.on.sfx; Sound.toggle('sfx'); return off && Sound.on.sfx; }), 'sound toggle');
  } else {
    /* the songs of the menus, then every battle song once before any comes back */
    ok(await ev(() => Sound.on.music), 'music is on'); const hear = async (tag, place) => { const r = await ev(async w => { if (w) Sound.music(w); await nap(3300); return [Sound.song, ...level()]; }, place); out.push(`${tag}=${r.join('/')}`); ok(r[1] > 0.02 && r[1] <= 1 && r[2] > 0.004, `${tag} ${r}`); return r[0]; };
    const set = []; for (const m of ['title', 'menu', 'select', 'results']) set.push(await hear(m, m)); ok(new Set(set).size === 4, 'four different menu songs ' + set); const fights = []; for (let i = 0; i < 5; i++) fights.push(await hear('battle ' + (i + 1), 'battle')); ok(new Set(fights).size === 5, 'five battle songs before one repeats ' + fights); const next = await ev(() => { Sound.music('battle'); return Sound.song; }); ok(next !== fights[4], 'never the same twice in a row');
    await ev(() => Sound.edge(true)); await p.waitForTimeout(3500); ok(await ev(() => Sound.song === 'last'), 'the last life has its own song'); await hear('last life'); await ev(() => Sound.edge(false)); 
    /* and in a match: a new song each fight, the last-life song when someone has one life left, the song changes by itself during a long fight */
    await t.fight('zeus', 'kali'); const s1 = await ev(() => Sound.song); await t.fight('shiva', 'ares'); const s2 = await ev(() => Sound.song); ok(s1 !== s2 && fights.includes(s1) && fights.includes(s2), `new song each fight ${s1} ${s2}`); await ev(() => { G.f[1].stocks = 1; }); ok(await t.until("Sound.song==='last'", 5000), 'last life in a match');
    ok(await ev(() => { Sound.toggle('music'); const off = !Sound.on.music; Sound.toggle('music'); return off && Sound.on.music; }), 'music toggle'); await ev(() => { UI.toMenu(); }); ok(await ev(() => Sound.song === 'menu'), 'menu song after the fight');
  }
  console.log(out.join(', '));
});
