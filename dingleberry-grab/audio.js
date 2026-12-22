/* All sound is synthesised here. Positions are metres relative to the player's head;
   PannerNode HRTF gives the binaural placement, a generated impulse response gives the room. */
window.Sound = (() => {
  let ac, out, room, noise, rustle, on = true, breathAt = 0, beatAt = 0, beat = 0;
  const init = () => {
    if (ac) { ac.resume(); return; }
    const C = window.AudioContext || window.webkitAudioContext;
    if (!C) return;
    ac = new C();
    out = ac.createGain(); out.gain.value = on ? .9 : 0;
    const comp = ac.createDynamicsCompressor(); comp.threshold.value = -14;
    out.connect(comp).connect(ac.destination);
    noise = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
    const d = noise.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    // Open street: faint reflections off the houses and a thin tail.
    const n = ac.sampleRate * .7 | 0, ir = ac.createBuffer(2, n, ac.sampleRate);
    for (let c = 0; c < 2; c++) {
      const x = ir.getChannelData(c); let lp = 0;
      for (let i = 0; i < n; i++) {
        const t = i / ac.sampleRate, a = Math.min(.95, .25 + t * 1.6);
        lp = lp * a + (Math.random() * 2 - 1) * (1 - a);
        x[i] = lp * Math.exp(-t * 9) * .8;
      }
      [.0061, .0094, .0137, .0192, .0271].forEach((t, k) => { x[(t + c * .0011 * (k + 1)) * ac.sampleRate | 0] += .55 / (k + 1); });
    }
    room = ac.createConvolver(); room.buffer = ir;
    const wet = ac.createGain(); wet.gain.value = .13; room.connect(wet).connect(out);

    // The target's continuous rustle: two noise bands whose level follows its speed.
    const p = pan(0, 0, -1), g = ac.createGain(), bp = filt('bandpass', 3400, .8), hp = filt('highpass', 1500, .5);
    g.gain.value = 0; loop().connect(bp).connect(hp).connect(g).connect(p);
    rustle = { p, g, bp };
    // Wind past both ears.
    for (const x of [-1, 1]) { const w = ac.createGain(), lf = ac.createOscillator(), lg = ac.createGain(); w.gain.value = .05; lf.frequency.value = .23 + x * .06; lg.gain.value = .025; lf.connect(lg).connect(w.gain); lf.start(); loop().connect(filt('lowpass', 620, .6)).connect(w).connect(pan(x * .4, 0, -.1)); }
  };
  const loop = () => { const s = ac.createBufferSource(); s.buffer = noise; s.loop = true; s.start(0, Math.random()); return s; };
  const filt = (type, f, q) => { const b = ac.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; return b; };
  const place = (p, x, y, z) => { const t = ac.currentTime; if (p.positionX) { p.positionX.setTargetAtTime(x, t, .015); p.positionY.setTargetAtTime(y, t, .015); p.positionZ.setTargetAtTime(z, t, .015); } else p.setPosition(x, y, z); };
  const pan = (x, y, z) => {
    const p = ac.createPanner(); p.panningModel = 'HRTF'; p.distanceModel = 'inverse'; p.refDistance = .6; p.rolloffFactor = .9;
    if (p.positionX) { p.positionX.value = x; p.positionY.value = y; p.positionZ.value = z; } else p.setPosition(x, y, z);
    p.connect(out); p.connect(room); return p;
  };
  const puff = ({ at = 0, dur = .2, f0, f1, q = 1, vol = .5, pos = [0, 0, -.5], attack = .3, type = 'bandpass' }) => {
    if (!ac) return;
    const t = ac.currentTime + at, s = ac.createBufferSource(), b = filt(type, f0, q), g = ac.createGain(), p = pan(...pos);
    s.buffer = noise; s.loop = true;
    b.frequency.setValueAtTime(f0, t); b.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + dur * attack); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    s.connect(b).connect(g).connect(p); s.start(t, Math.random()); s.stop(t + dur + .02);
    s.onended = () => p.disconnect();
  };
  const tone = ({ at = 0, dur = .15, f0, f1 = f0, vol = .3, pos = [0, 0, -.5], type = 'sine' }) => {
    if (!ac) return;
    const t = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain(), p = pan(...pos);
    o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol, t + .006); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    o.connect(g).connect(p); o.start(t); o.stop(t + dur + .02); o.onended = () => p.disconnect();
  };
  // Bouncy chase tune: oom-pah bass, off-beat plucks and a silly lead that climbs with each stage.
  const note = (at, midi, dur, vol, type) => { const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.value = 440 * 2 ** ((midi - 69) / 12); g.gain.setValueAtTime(.0001, at); g.gain.linearRampToValueAtTime(vol, at + .008); g.gain.exponentialRampToValueAtTime(.0001, at + dur); o.connect(g).connect(out); o.start(at); o.stop(at + dur + .02); };
  const ROOT = [0, 0, 5, 7], LEAD = [12, 0, 16, 12, 19, 0, 16, 0, 21, 19, 16, 0, 12, 14, 16, 0, 17, 0, 21, 17, 24, 0, 21, 0, 23, 19, 14, 0, 19, 17, 14, 11];
  const music = (stage, hush) => {
    const t = ac.currentTime; if (beatAt < t - .2) { beatAt = t + .05; beat = 0; }
    while (beatAt < t + .15) {
      const i = beat % 32, r = 43 + stage + ROOT[i >> 3];
      if (hush) { if (i % 2 === 0) note(beatAt, 79 + (i % 4), .05, .03, 'triangle'); } // tiptoe while the squirrel is out
      else { if (i % 4 === 0) note(beatAt, r - (i % 8 ? 5 : 0), .16, .17, 'triangle'); if (i % 4 === 2) for (const k of [12, 16, 19]) note(beatAt, r + k, .07, .022, 'square'); if (LEAD[i]) note(beatAt, 55 + stage + LEAD[i], .11, .035, 'square'); }
      beatAt += 60 / (150 + stage * 12) / 2; beat++;
    }
  };
  return {
    init,
    toggle() { on = !on; if (ac) out.gain.setTargetAtTime(on ? .9 : 0, ac.currentTime, .02); return on; },
    sleep(v) { if (ac) v ? ac.suspend() : ac.resume(); },
    // Called every frame. effort 0..1 speeds the breathing up.
    frame(pos, speed, effort, active, stage = -1, hush) {
      if (!ac || ac.state !== 'running') return;
      const t = ac.currentTime;
      place(rustle.p, ...pos);
      if (stage >= 0) music(stage, hush); else beatAt = 0;
      const flutter = .6 + .4 * Math.sin(t * 47) * Math.sin(t * 31);
      rustle.g.gain.setTargetAtTime(active ? Math.min(.5, speed * .26) * flutter : 0, t, .02);
      rustle.bp.frequency.setTargetAtTime(2400 + speed * 1300, t, .03);
      if (active && t > breathAt) {
        const len = 1.9 - effort * .95, v = .05 + effort * .11, mouth = [0, -.1, -.07];
        puff({ dur: len * .4, f0: 1100, f1: 1900, q: .9, vol: v * .8, pos: mouth, attack: .7 });
        puff({ dur: len * .4, f0: 1700, f1: 2600, q: 2, vol: v * .25, pos: mouth, attack: .6 });
        puff({ at: len * .47, dur: len * .5, f0: 900, f1: 380, q: .8, vol: v * 1.25, pos: mouth, attack: .22 });
        breathAt = t + len * (.96 + Math.random() * .1);
      }
    },
    whoosh(pos) { puff({ dur: .2, f0: 420, f1: 2300, q: 1.1, vol: .85, pos, attack: .55 }); puff({ at: .02, dur: .16, f0: 2600, f1: 5200, q: .7, vol: .16, pos }); },
    miss(pos) { puff({ dur: .26, f0: 1500, f1: 260, q: 1, vol: .5, pos, attack: .15 }); },
    grab(pos, streak) {
      puff({ dur: .07, f0: 900, f1: 300, q: .7, vol: 1, pos, attack: .05 });
      for (let i = 0; i < 4; i++) puff({ at: .03 + i * .035, dur: .05, f0: 3800 - i * 400, f1: 2200, q: 1.4, vol: .3, pos, attack: .2 });
      tone({ f0: 190, f1: 70, dur: .11, vol: .7, pos });
      const n = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24][Math.min(10, streak - 1)];
      tone({ at: .02, f0: 523 * 2 ** (n / 12), dur: .22, vol: .24, pos, type: 'triangle' });
    },
    squeak(pos) { tone({ f0: 1100 + Math.random() * 500, f1: 1900 + Math.random() * 500, dur: .06, vol: .07, pos }); },
    bounce(pos) { tone({ f0: 160, f1: 90, dur: .07, vol: .25, pos }); puff({ dur: .05, f0: 1800, f1: 700, vol: .2, pos, attack: .1 }); },
    bark(pos) { for (const at of [0, .2]) { tone({ at, f0: 560, f1: 230, dur: .13, vol: .32, pos, type: 'sawtooth' }); puff({ at, dur: .12, f0: 1300, f1: 600, q: 1.5, vol: .7, pos, attack: .1 }); } },
    swish(pos) { puff({ dur: .4, f0: 700, f1: 1500, q: .8, vol: .3, pos, attack: .5 }); },
    step(x, v) { puff({ dur: .09, f0: 420, f1: 130, q: .7, vol: .4 * v, pos: [x, -.48, -.1], attack: .06 }); puff({ at: .015, dur: .07, f0: 3200, f1: 1800, q: .8, vol: .09 * v, pos: [x, -.48, -.1] }); for (const at of [.05, .12]) puff({ at, dur: .04, f0: 700, f1: 260, vol: .16 * v, pos: [x, -.45, -1.1], attack: .1 }); },
    crunch(pos) { for (let i = 0; i < 9; i++) puff({ at: i * .028, dur: .06, f0: 2600 + Math.random() * 2600, f1: 1700, q: 1.2, vol: .3, pos, attack: .15 }); },
    toot(pos) { // flappy sawtooth with a wobbling pitch
      if (!ac) return; const t = ac.currentTime, d = .45 + Math.random() * .35, o = ac.createOscillator(), l = ac.createOscillator(), lg = ac.createGain(), am = ac.createGain(), g = ac.createGain(), f = filt('lowpass', 750, 3), p = pan(...pos), b = 85 + Math.random() * 45;
      o.type = 'sawtooth'; o.frequency.setValueAtTime(b * 1.25, t); o.frequency.linearRampToValueAtTime(b * .8, t + d * .7); o.frequency.linearRampToValueAtTime(b * 1.5, t + d); l.type = 'square'; l.frequency.setValueAtTime(34, t); l.frequency.linearRampToValueAtTime(17, t + d); lg.gain.value = .5; am.gain.value = .5; l.connect(lg).connect(am.gain);
      g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(.6, t + .03); g.gain.setValueAtTime(.6, t + d * .8); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(am).connect(f).connect(g).connect(p); o.start(t); l.start(t); o.stop(t + d); l.stop(t + d); o.onended = () => p.disconnect();
    },
    shine(pos) { [0, 4, 7, 12].forEach((n, i) => tone({ at: i * .055, f0: 1319 * 2 ** (n / 12), dur: .25, vol: .12, pos, type: 'triangle' })); },
    splash(pos) { puff({ dur: .4, f0: 900, f1: 3600, q: .6, vol: .7, pos, attack: .08 }); for (let i = 0; i < 5; i++) tone({ at: .08 + i * .05, f0: 500 + Math.random() * 700, f1: 1100, dur: .05, vol: .09, pos }); },
    clang() { [413, 587, 951, 1370].forEach((f, i) => tone({ f0: f, f1: f * .985, dur: .5 - i * .08, vol: .2, pos: [0, -.3, -.4], type: 'triangle' })); puff({ dur: .12, f0: 2600, f1: 900, vol: .6, pos: [0, -.3, -.4], attack: .05 }); },
    nom(n) { tone({ f0: 660 * 2 ** (n * 2 / 12), dur: .1, vol: .13, pos: [0, -.3, -.3], type: 'triangle' }); puff({ dur: .05, f0: 2400, f1: 1200, vol: .2, pos: [0, -.3, -.4], attack: .1 }); },
    meow(pos, k) { // k stretches and raises it: .7 grumble, 1.8 outrage
      if (!ac) return; const t = ac.currentTime, d = .34 * k, o = ac.createOscillator(), f = filt('bandpass', 900, 2.2), g = ac.createGain(), p = pan(...pos), b = 330 + 170 * k;
      o.type = 'sawtooth'; o.frequency.setValueAtTime(b, t); o.frequency.linearRampToValueAtTime(b * 1.55, t + d * .35); o.frequency.linearRampToValueAtTime(b * .8, t + d); f.frequency.setValueAtTime(700, t); f.frequency.linearRampToValueAtTime(2100, t + d * .4); f.frequency.linearRampToValueAtTime(750, t + d);
      g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(.6, t + d * .15); g.gain.linearRampToValueAtTime(.4, t + d * .7); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(f).connect(g).connect(p); o.start(t); o.stop(t + d + .02); o.onended = () => p.disconnect();
    },
    hop() { tone({ f0: 210, f1: 520, dur: .16, vol: .16, pos: [0, -.4, -.1] }); },
    power(pos) { [0, 4, 7, 12, 16].forEach((n, i) => tone({ at: i * .06, f0: 523 * 2 ** (n / 12), dur: .2, vol: .16, pos, type: 'square' })); },
    horn() { [[0, 48], [.18, 48], [.36, 48], [.54, 53]].forEach(([at, n]) => { for (const k of [0, 7, 12]) tone({ at, f0: 440 * 2 ** ((n + k - 69) / 12), dur: n > 50 ? .7 : .15, vol: .2, type: 'sawtooth', pos: [0, .1, -1] }); }); },
    knock(pos) { tone({ f0: 310, f1: 210, dur: .09, vol: .4, pos, type: 'triangle' }); },
    beep(n = 1) { for (let i = 0; i < n; i++) tone({ at: i * .13, f0: 2050, dur: .07, vol: .13, pos: [-.25, -.25, -.4], type: 'square' }); },
    heart() { tone({ f0: 62, f1: 42, dur: .13, vol: .7, pos: [0, -.3, 0] }); tone({ at: .17, f0: 54, f1: 38, dur: .15, vol: .5, pos: [0, -.3, 0] }); },
    over() { tone({ f0: 784, dur: .25, vol: .25, type: 'triangle' }); tone({ at: .16, f0: 587, dur: .25, vol: .25, type: 'triangle' }); tone({ at: .32, f0: 392, dur: .6, vol: .3, type: 'triangle' }); }
  };
})();
