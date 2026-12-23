'use strict';
/* ============================================================================
   1. CORE HELPERS
   ========================================================================== */
const TAU = Math.PI * 2, D2R = Math.PI / 180;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const lerp = (a, b, t) => a + (b - a) * t;
const sgn = v => (v < 0 ? -1 : 1);
const approach = (v, target, step) => (v < target ? Math.min(v + step, target) : Math.max(v - step, target));
let rand = Math.random;
const rnd = (a = 1, b) => (b === undefined ? rand() * a : a + rand() * (b - a));
const pick = arr => arr[Math.floor(rand() * arr.length)];
const easeOut = t => 1 - (1 - t) * (1 - t) * (1 - t);
const easeIn = t => t * t * t;
const overlaps = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;

/* Online, two computers work out the same match on their own, so every number that moves a fighter must come
   out identical on both. Browsers may round Math.sin, Math.exp and friends differently in the last digit;
   plain arithmetic and square roots are exact everywhere, so the rules of the game use only these. */
const hyp = (a, b) => Math.sqrt(a * a + b * b);
function sinOf(x) {
  x -= TAU * Math.floor(x / TAU + 0.5);
  if (x > TAU / 4) x = TAU / 2 - x; else if (x < -TAU / 4) x = -TAU / 2 - x;
  const q = x * x;
  return x * (1 - (q / 6) * (1 - (q / 20) * (1 - (q / 42) * (1 - (q / 72) * (1 - (q / 110) * (1 - q / 156))))));
}
const cosOf = x => sinOf(x + TAU / 4);
function expOf(x) {
  const t = x / 16; let r = 1 + t * (1 + (t / 2) * (1 + (t / 3) * (1 + (t / 4) * (1 + t / 5))));
  r *= r; r *= r; r *= r; return r * r;
}
/* Angle whose tangent is t, for t >= 0. */
function atanOf(t) {
  const flip = t > 1; if (flip) t = 1 / t;
  t /= 1 + Math.sqrt(1 + t * t); t /= 1 + Math.sqrt(1 + t * t);
  const q = t * t, a = 4 * t * (1 - q * (1 / 3 - q * (1 / 5 - q * (1 / 7 - q / 9))));
  return flip ? TAU / 4 - a : a;
}

/* Colours are written as #rrggbb. Mixing results are cached because the art code asks for them every frame. */
const rgbCache = new Map(), mixCache = new Map();
function rgb(hex) {
  let c = rgbCache.get(hex);
  if (!c) {
    c = [parseInt(hex.slice(1, 3), 16), parseInt(hex.slice(3, 5), 16), parseInt(hex.slice(5, 7), 16)];
    rgbCache.set(hex, c);
  }
  return c;
}
function mix(a, b, t) {
  const key = a + b + t;
  let out = mixCache.get(key);
  if (!out) {
    const p = rgb(a), q = rgb(b);
    out = '#' + [0, 1, 2].map(i => Math.round(lerp(p[i], q[i], t)).toString(16).padStart(2, '0')).join('');
    if (mixCache.size > 4000) mixCache.clear();
    mixCache.set(key, out);
  }
  return out;
}
/* What a colour stands for: m metal, s skin, h hair, b horn or bone, c cloth. Lighter and darker versions inherit it. */
const KIND = new Map();
const kin = (from, to) => { const k = KIND.get(from); if (k && !KIND.has(to)) KIND.set(to, k); return to; };
const dk = (hex, t = 0.32) => kin(hex, mix(hex, '#160a26', t));
const lt = (hex, t = 0.3) => kin(hex, mix(hex, '#fff4dc', t));
const rgba = (hex, a) => { const c = rgb(hex); return `rgba(${c[0]},${c[1]},${c[2]},${a})`; };

const calmMotion = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };

/* Small wrapper: storage can be missing or blocked, and the game must run without it. */
const store = {
  get(key, fallback) { try { const v = localStorage.getItem('coth.' + key); return v === null ? fallback : JSON.parse(v); } catch (e) { return fallback; } },
  set(key, value) { try { localStorage.setItem('coth.' + key, JSON.stringify(value)); } catch (e) { /* not available */ } }
};

/* ============================================================================
   2. AUDIO: every sound is synthesised with the Web Audio API
   ========================================================================== */
const Sound = (() => {
  let ac = null, master, sfxBus, musicBus, noiseBuf, out = null;
  const rnd = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
  const on = { sfx: store.get('sfx', true), music: store.get('music', true) };
  const lastPlayed = {};

  function unlock() {
    if (!ac) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      try { ac = new AC(); } catch (e) { ac = null; return; }
      const comp = ac.createDynamicsCompressor();
      comp.threshold.value = -14; comp.knee.value = 18; comp.ratio.value = 6;
      comp.attack.value = 0.002; comp.release.value = 0.18;
      master = ac.createGain(); master.gain.value = 0.7;
      sfxBus = ac.createGain(); sfxBus.gain.value = on.sfx ? 1 : 0;
      musicBus = ac.createGain(); musicBus.gain.value = on.music ? 0.34 : 0;
      sfxBus.connect(comp); musicBus.connect(comp); comp.connect(master); master.connect(ac.destination);
      noiseBuf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
      const d = noiseBuf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      out = sfxBus;
    }
    if (ac.state !== 'running' && ac.resume) ac.resume().catch(() => {});
  }

  function env(g, t, v, a, d) {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(v, 0.0002), t + a);
    g.gain.exponentialRampToValueAtTime(0.0001, t + a + d);
  }
  /* One oscillator with a pitch sweep, a volume envelope and an optional filter. */
  function tone(o) {
    const t = ac.currentTime + (o.t || 0), a = o.a || 0.003, d = o.d || 0.1;
    const osc = ac.createOscillator(), g = ac.createGain();
    osc.type = o.type || 'square';
    osc.frequency.setValueAtTime(o.f, t);
    if (o.f2) osc.frequency.exponentialRampToValueAtTime(Math.max(o.f2, 1), t + (o.sweep || a + d));
    if (o.steps) for (let i = 1; i <= o.steps; i++) osc.frequency.setValueAtTime(rnd(o.f2 || 200, o.f), t + (d * i) / o.steps);
    if (o.vib) {
      const l = ac.createOscillator(), lg = ac.createGain();
      l.frequency.value = o.vib[0]; lg.gain.value = o.vib[1];
      l.connect(lg); lg.connect(osc.frequency); l.start(t); l.stop(t + a + d + 0.05);
    }
    env(g, t, o.v === undefined ? 0.2 : o.v, a, d);
    let last = osc;
    if (o.lp) { const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = o.lp; f.Q.value = o.q || 0.8; last.connect(f); last = f; }
    last.connect(g); g.connect(o.bus || out);
    osc.start(t); osc.stop(t + a + d + 0.05);
  }
  /* A slice of white noise through a sweeping filter. */
  function noise(o) {
    const t = ac.currentTime + (o.t || 0), a = o.a || 0.003, d = o.d || 0.1;
    const src = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    src.buffer = noiseBuf; src.loop = true;
    f.type = o.type || 'bandpass'; f.Q.value = o.q === undefined ? 1 : o.q;
    f.frequency.setValueAtTime(o.f, t);
    if (o.fm) { f.frequency.exponentialRampToValueAtTime(o.fm, t + (a + d) * 0.4); }
    if (o.f2) f.frequency.exponentialRampToValueAtTime(o.f2, t + a + d);
    env(g, t, o.v === undefined ? 0.2 : o.v, a, d);
    src.connect(f); f.connect(g); g.connect(o.bus || out);
    src.start(t, rnd(1)); src.stop(t + a + d + 0.05);
  }

  const bank = {
    ui() { tone({ type: 'triangle', f: 660, f2: 780, d: 0.05, v: 0.16 }); },
    confirm() { tone({ type: 'triangle', f: 523, d: 0.09, v: 0.2 }); tone({ type: 'triangle', f: 784, d: 0.16, v: 0.2, t: 0.07 }); },
    back() { tone({ type: 'triangle', f: 520, f2: 330, d: 0.12, v: 0.18 }); },
    lock() { tone({ type: 'sine', f: 150, f2: 55, d: 0.25, v: 0.5 }); tone({ type: 'triangle', f: 587, d: 0.3, v: 0.16 }); tone({ type: 'triangle', f: 880, d: 0.4, v: 0.14, t: 0.05 }); },
    fizzle() { noise({ f: 900, f2: 300, d: 0.09, v: 0.28 }); },
    jump() { tone({ type: 'square', f: 210, f2: 520, d: 0.11, v: 0.09 }); tone({ type: 'triangle', f: 210, f2: 560, d: 0.13, v: 0.16 }); },
    jump2() { tone({ type: 'square', f: 330, f2: 820, d: 0.13, v: 0.09 }); tone({ type: 'triangle', f: 480, f2: 1180, d: 0.16, v: 0.13, t: 0.03 }); },
    land() { noise({ type: 'lowpass', f: 480, f2: 120, d: 0.08, v: 0.2 }); tone({ type: 'sine', f: 120, f2: 60, d: 0.08, v: 0.2 }); },
    fastfall() { noise({ f: 2600, f2: 900, d: 0.1, v: 0.3, q: 2 }); },
    swing() { noise({ f: 700, fm: 2600, f2: 900, d: 0.12, v: 0.46, q: 1.4 }); },
    swingBig() { noise({ f: 300, fm: 1500, f2: 350, d: 0.22, v: 0.62, q: 1.1 }); tone({ type: 'sine', f: 180, f2: 80, d: 0.16, v: 0.12 }); },
    hit() {
      noise({ type: 'highpass', f: 1600, d: 0.045, v: 0.3 });
      tone({ type: 'square', f: 340, f2: 130, d: 0.07, v: 0.16 });
      tone({ type: 'sine', f: 190, f2: 70, d: 0.09, v: 0.4 });
    },
    smash() {
      noise({ type: 'highpass', f: 2200, d: 0.05, v: 0.4 });
      noise({ type: 'lowpass', f: 2600, f2: 160, d: 0.28, v: 0.55, q: 0.5 });
      tone({ type: 'sine', f: 170, f2: 36, d: 0.38, v: 0.95 });
      tone({ type: 'sawtooth', f: 130, f2: 38, d: 0.22, v: 0.2, lp: 900 });
    },
    shield() { tone({ type: 'sine', f: 380, f2: 700, d: 0.14, v: 0.16 }); tone({ type: 'triangle', f: 760, f2: 1040, d: 0.12, v: 0.07 }); },
    shieldHit() { tone({ type: 'triangle', f: 980, f2: 520, d: 0.1, v: 0.22 }); noise({ f: 3000, f2: 1200, d: 0.06, v: 0.16 }); tone({ type: 'sine', f: 200, f2: 110, d: 0.1, v: 0.25 }); },
    parry() { tone({ type: 'triangle', f: 1568, d: 0.3, v: 0.22 }); tone({ type: 'sine', f: 2349, d: 0.4, v: 0.14 }); noise({ type: 'highpass', f: 5000, d: 0.06, v: 0.2 }); },
    shieldBreak() { for (let i = 0; i < 6; i++) tone({ type: 'triangle', f: rnd(900, 2600), f2: rnd(300, 700), d: 0.2, v: 0.12, t: i * 0.035 }); noise({ type: 'highpass', f: 2500, d: 0.35, v: 0.35 }); tone({ type: 'sine', f: 240, f2: 40, d: 0.5, v: 0.6 }); },
    dodge() { noise({ f: 1800, fm: 900, f2: 2800, d: 0.15, v: 0.46, q: 2.2 }); },
    ledge() { tone({ type: 'triangle', f: 290, f2: 390, d: 0.07, v: 0.2 }); noise({ f: 1200, d: 0.04, v: 0.14 }); },
    charge() { tone({ type: 'sawtooth', f: 90, f2: 420, d: 0.28, v: 0.19, lp: 1400 }); },
    zap() {
      tone({ type: 'sawtooth', f: 2400, f2: 180, steps: 14, d: 0.24, v: 0.2, lp: 5200 });
      tone({ type: 'square', f: 1200, f2: 90, steps: 10, d: 0.2, v: 0.12 });
      noise({ type: 'highpass', f: 3200, d: 0.2, v: 0.28 });
    },
    thunder() {
      bank.zap();
      noise({ type: 'lowpass', f: 900, f2: 60, d: 0.95, v: 0.75, q: 0.6, t: 0.02 });
      tone({ type: 'sine', f: 95, f2: 30, d: 0.7, v: 0.7 });
    },
    fire() { noise({ f: 420, fm: 1300, f2: 260, d: 0.45, v: 0.4, q: 0.7 }); noise({ type: 'highpass', f: 2600, d: 0.25, v: 0.1 }); tone({ type: 'sawtooth', f: 160, f2: 60, d: 0.35, v: 0.12, lp: 500 }); },
    pillar() { noise({ type: 'lowpass', f: 260, fm: 1500, f2: 120, d: 0.9, v: 0.8, q: 0.7 }); tone({ type: 'sine', f: 70, f2: 34, d: 0.8, v: 0.9 }); tone({ type: 'sawtooth', f: 110, f2: 45, d: 0.6, v: 0.22, lp: 420, vib: [19, 18] }); },
    wave() { noise({ type: 'lowpass', f: 260, fm: 1700, f2: 240, d: 0.95, v: 0.95, q: 1.1 }); for (let i = 0; i < 4; i++) tone({ type: 'sine', f: rnd(260, 420), f2: rnd(500, 800), d: 0.09, v: 0.08, t: 0.1 + i * 0.09 }); },
    dash() { noise({ f: 500, fm: 2000, f2: 500, d: 0.3, v: 0.32, q: 0.9 }); tone({ type: 'sawtooth', f: 110, f2: 240, d: 0.24, v: 0.14, lp: 800 }); },
    aegis() { [523, 784, 1047, 1568].forEach((f, i) => tone({ type: 'sine', f, d: 0.55, v: 0.11, t: i * 0.02 })); },
    reflect() { tone({ type: 'triangle', f: 1760, f2: 2640, d: 0.22, v: 0.22 }); tone({ type: 'sine', f: 880, d: 0.4, v: 0.2 }); noise({ type: 'highpass', f: 4000, d: 0.08, v: 0.2 }); },
    chakra() { [1318, 1975, 2637].forEach((f, i) => tone({ type: 'triangle', f, d: 0.42, v: 0.09 - i * 0.02, vib: [32, 40] })); noise({ f: 2400, fm: 5200, f2: 2400, d: 0.35, v: 0.1, q: 3 }); },
    catch() { tone({ type: 'triangle', f: 1975, d: 0.18, v: 0.14 }); tone({ type: 'sine', f: 988, d: 0.2, v: 0.12 }); },
    roar() {
      tone({ type: 'sawtooth', f: 150, f2: 62, d: 0.85, v: 0.42, lp: 1300, vib: [27, 34] });
      tone({ type: 'sawtooth', f: 226, f2: 90, d: 0.75, v: 0.22, lp: 1900, vib: [31, 48] });
      noise({ f: 900, fm: 1500, f2: 350, d: 0.75, v: 0.45, q: 0.9 });
      tone({ type: 'sine', f: 80, f2: 30, d: 0.7, v: 0.7 });
    },
    leap() { tone({ type: 'triangle', f: 130, f2: 620, d: 0.3, v: 0.25 }); noise({ f: 400, fm: 1800, f2: 700, d: 0.35, v: 0.28 }); },
    quake() { bank.smash(); noise({ type: 'lowpass', f: 420, f2: 50, d: 0.8, v: 0.8, q: 0.6 }); tone({ type: 'sine', f: 62, f2: 26, d: 0.7, v: 0.9 }); },
    ko() {
      tone({ type: 'sine', f: 120, f2: 24, d: 1.25, v: 1 });
      noise({ type: 'lowpass', f: 5200, f2: 70, d: 1.3, v: 0.95, q: 0.5 });
      tone({ type: 'sawtooth', f: 1100, f2: 55, d: 0.8, v: 0.24, lp: 2600 });
      tone({ type: 'square', f: 1760, f2: 110, d: 0.5, v: 0.1, t: 0.03 });
    },
    grab() { noise({ f: 900, f2: 300, d: 0.08, v: 0.4, q: 1.4 }); tone({ type: 'sine', f: 220, f2: 90, d: 0.12, v: 0.4 }); tone({ type: 'square', f: 300, f2: 180, d: 0.05, v: 0.08 }); },
    turn() { tone({ type: 'sine', f: 90, f2: 520, d: 0.3, v: 0.24 }); noise({ f: 300, fm: 2200, f2: 500, d: 0.34, v: 0.24 }); },
    wrath() { [98, 103.8, 146.8].forEach(f => tone({ type: 'sawtooth', f, f2: f * 0.94, d: 0.8, v: 0.16, lp: 1100 })); noise({ type: 'lowpass', f: 1400, f2: 90, d: 0.6, v: 0.5 }); tone({ type: 'sine', f: 90, f2: 30, d: 0.6, v: 0.8 }); },
    grace() { [523, 659, 784, 1047, 1319].forEach((f, i) => tone({ type: 'sine', f, d: 0.7, v: 0.11, t: i * 0.03 })); noise({ type: 'highpass', f: 5200, d: 0.4, v: 0.06 }); },
    ready() { [659, 880, 1319].forEach((f, i) => tone({ type: 'triangle', f, d: 0.24, v: 0.15, t: i * 0.05 })); },
    ultimate() { tone({ type: 'sawtooth', f: 70, f2: 420, d: 0.7, v: 0.26, lp: 1500 }); [147, 220, 294, 440].forEach((f, i) => tone({ type: 'sawtooth', f, d: 0.9, v: 0.09, lp: 2400, t: 0.24 + i * 0.03 })); noise({ f: 500, fm: 4200, f2: 900, d: 0.8, v: 0.3, q: 0.8 }); tone({ type: 'sine', f: 140, f2: 30, d: 0.9, v: 0.9, t: 0.22 }); },
    crack() { for (let i = 0; i < 5; i++) noise({ f: rnd(900, 3400), d: 0.05, v: 0.4, q: 3, t: i * 0.028 }); noise({ type: 'lowpass', f: 1200, f2: 200, d: 0.24, v: 0.45 }); },
    stone() { tone({ type: 'sine', f: 660, f2: 110, d: 0.5, v: 0.24 }); tone({ type: 'triangle', f: 990, f2: 165, d: 0.45, v: 0.1 }); noise({ type: 'lowpass', f: 700, f2: 120, d: 0.4, v: 0.4 }); },
    beam() { tone({ type: 'sawtooth', f: 520, f2: 180, d: 0.42, v: 0.16, lp: 2600, vib: [38, 60] }); tone({ type: 'square', f: 1040, f2: 360, d: 0.36, v: 0.07, vib: [41, 80] }); noise({ f: 2200, f2: 700, d: 0.4, v: 0.26, q: 0.8 }); },
    heal() { [587, 740, 880, 1109, 1175].forEach((f, i) => tone({ type: 'triangle', f, d: 0.4, v: 0.1, t: i * 0.06 })); },
    spit() { noise({ f: 1200, fm: 500, f2: 260, d: 0.16, v: 0.44, q: 2.4 }); tone({ type: 'sine', f: 520, f2: 150, d: 0.16, v: 0.2 }); },
    chain() { for (let i = 0; i < 6; i++) tone({ type: 'square', f: rnd(1400, 2600), d: 0.03, v: 0.07, t: i * 0.036 }); noise({ f: 2600, f2: 1200, d: 0.26, v: 0.24, q: 3 }); },
    tick() { tone({ type: 'square', f: 1900, d: 0.025, v: 0.1 }); tone({ type: 'sine', f: 1240, d: 0.08, v: 0.2 }); tone({ type: 'sine', f: 930, d: 0.08, v: 0.16, t: 0.13 }); },
    horn() { for (const f of [233, 311, 466]) tone({ type: 'sawtooth', f: f * 0.8, f2: f, sweep: 0.12, d: 0.6, v: 0.15, lp: 2200, vib: [13, 14] }); noise({ f: 900, f2: 1500, d: 0.5, v: 0.2, q: 1.2 }); },
    moo() { tone({ type: 'sawtooth', f: 128, f2: 82, d: 0.62, v: 0.36, lp: 760, vib: [9, 7] }); tone({ type: 'sawtooth', f: 192, f2: 121, d: 0.5, v: 0.14, lp: 1100 }); noise({ type: 'lowpass', f: 500, f2: 120, d: 0.5, v: 0.4 }); },
    respawn() { [587, 740, 880, 1175].forEach((f, i) => tone({ type: 'sine', f, d: 0.5, v: 0.13, t: i * 0.08 })); },
    count() { tone({ type: 'triangle', f: 440, d: 0.16, v: 0.3 }); tone({ type: 'sine', f: 110, f2: 60, d: 0.2, v: 0.5 }); },
    go() {
      [294, 440, 587, 740].forEach(f => tone({ type: 'sawtooth', f, d: 0.7, v: 0.1, lp: 2600 }));
      noise({ f: 3800, f2: 1800, d: 1.1, v: 0.16, q: 0.6 }); tone({ type: 'sine', f: 130, f2: 40, d: 0.6, v: 0.8 });
    },
    game() { [587, 440, 294].forEach((f, i) => tone({ type: 'sawtooth', f, d: 0.9, v: 0.13, lp: 2200, t: i * 0.05 })); noise({ f: 4200, f2: 1400, d: 1.6, v: 0.2, q: 0.5 }); tone({ type: 'sine', f: 98, f2: 32, d: 1.2, v: 0.9 }); },
    win() { [[294, 0], [370, 0.14], [440, 0.28], [587, 0.42], [554, 0.66], [587, 0.8], [740, 0.94]].forEach(([f, t]) => { tone({ type: 'sawtooth', f, d: 0.34, v: 0.12, lp: 2400, t }); tone({ type: 'triangle', f: f / 2, d: 0.34, v: 0.16, t }); }); }
  };

  /* pan runs from -1 (left edge of the arena) to 1 (right edge). */
  function play(name, pan = 0) {
    if (Online.live && Roll.silent(name)) return;
    if (!ac || !on.sfx || ac.state !== 'running') return;
    const now = ac.currentTime;
    if (now - (lastPlayed[name] || -1) < 0.035) return;
    lastPlayed[name] = now;
    out = sfxBus;
    if (pan && ac.createStereoPanner) {
      const p = ac.createStereoPanner();
      p.pan.value = clamp(pan, -1, 1) * 0.6; p.connect(sfxBus); out = p;
    }
    bank[name]();
    out = sfxBus;
  }

  /* ---- Music. Every tune is played live from the notes below: no recordings. The menus and the fights have their own
          songs, a long fight moves on to the next one, and the last life brings the last song. ----
     n steps in a bar, chords one root for each bar, order which phrase plays in which bar ("-" rests),
     bass x root, o fifth, ^ octave. Numbers are steps of the scale above the root. ---- */
  const SCALES = { heavens: [0, 1, 4, 5, 7, 8, 11], dorian: [0, 2, 3, 5, 7, 9, 10], minor: [0, 2, 3, 5, 7, 8, 10], harmonic: [0, 2, 3, 5, 7, 8, 11], phrygian: [0, 1, 3, 5, 7, 8, 10], major: [0, 2, 4, 5, 7, 9, 11], lydian: [0, 2, 4, 6, 7, 9, 11] };
  const SONGS = {
    title: { bpm: 76, root: 73.42, scale: 'heavens', n: 16, chords: [0, 0, 1, 0, 3, 0, 1, 0], pad: 'choir', lead: 'flute', order: '--AB--CD', bass: 'x...............', arp: '0.1.2.3.4.3.2.1.', dum: 'x...........x.x.', bell: 'x...............',
      A: '14 . . . 15 . 14 . 11 . . . . . . .', B: '12 . . . 11 . 9 . 11 . . . . . . .', C: '14 . . . 16 . 15 . 18 . . . 16 . 15 .', D: '14 . 15 . 14 . 12 . 11 . . . . . . .' },
    menu: { bpm: 104, root: 98, scale: 'major', n: 16, chords: [0, 5, 3, 4, 0, 5, 1, 4], pad: 'strings', lead: 'brass', order: 'ABACABAD', bass: 'x..x..x.o..o..^.', dum: 'x...x...x...x.x.', tak: '....x.......x...', tik: '..x...x...x...x.', arp: '0.2.1.2.0.2.1.2.',
      A: '7 . . 9 . . 11 . . . 12 . 11 . 9 .', B: '9 . . 7 . . 5 . 7 . . . . . . .', C: '10 . . 12 . . 10 . 11 . . . 8 . . .', D: '8 . 9 . 10 . 9 . 11 . . . . . . .' },
    select: { bpm: 118, root: 110, scale: 'dorian', n: 16, chords: [0, 0, 3, 3, 0, 0, 4, 3], pad: 'none', lead: 'lyre', order: 'AABB AACD'.replace(' ', ''), bass: 'x.x..x.^x.o..o.^', dum: 'x..x..x.x..x..x.', tak: '....x.......x..x', tik: 'x.x.x.x.x.x.x.xx',
      A: '7 . 9 . 11 . . 9 . 8 . 7 . 4 . .', B: '10 . 12 . 13 . . 12 . 10 . 9 . 7 . .', C: '11 . . 13 . . 12 . 11 . 9 . 8 . . .', D: '10 . 9 . 8 . 7 . 6 . 7 . . . . .' },
    results: { bpm: 96, root: 130.81, scale: 'lydian', n: 16, chords: [0, 1, 0, 4, 5, 1, 4, 0], pad: 'strings', lead: 'brass', order: 'AB-CAD-E', bass: 'x.....x.o.....^.', dum: 'x.......x.......', tak: '....x.......x...', arp: '0.1.2.1.0.1.2.1.',
      A: '4 . . 4 5 . 7 . . . 9 . 7 . . .', B: '8 . . 8 9 . 11 . . . 9 . 8 . . .', C: '11 . . 9 . 8 . 7 . . . . . . . .', D: '8 . 9 . 8 . 7 . 6 . . . 8 . . .', E: '7 . . . . . . . . . . . . . . .' },
    olympus: { bpm: 134, root: 110, scale: 'dorian', n: 16, chords: [0, 0, 6, 6, 3, 3, 4, 4], pad: 'brass', lead: 'brass', order: '-ABACDABACDBE', bass: 'x.xx.xx.x.xx.xx^', dum: 'x...x...x...x.x.', tak: '..o.x.oo..o.x.oo', tik: 'x.x.x.x.x.x.x.x.',
      A: '7 . . 7 8 . 9 . 11 . . 9 . 8 . .', B: '9 . . 9 8 . 7 . 5 . 6 . 7 . . .', C: '11 . 12 . 11 . 9 . 11 . 9 8 7 . 8 .', D: '9 . 8 . 7 . 6 . 7 . . . . . 4 6', E: '14 . . 13 . 12 . 11 . . 9 . 11 . . .' },
    raga: { bpm: 126, root: 146.83, scale: 'heavens', n: 16, chords: [0, 0, 0, 0, 1, 1, 0, 0, 0, 0, 3, 3, 1, 1, 0, 0], pad: 'drone', lead: 'sitar', order: '-ABBCCDD-ABBCDCD', bass: '..x...x...x...x.', dum: 'x.....x.x.......', tak: '...x......x.x..x', tik: '.xx.xx.x.x.x.xx.',
      A: '7 . 8 7 . 6 7 . 9 . 8 7 6 . 4 .', B: '4 . 5 4 . 2 4 . 5 . 4 2 1 . 0 .', C: '7 8 9 . 11 . 10 9 . 8 9 . 7 . 6 .', D: '4 5 6 . 7 . 6 5 . 4 5 . 2 1 0 .' },
    tandava: { bpm: 150, root: 82.41, scale: 'phrygian', n: 14, chords: [0, 0, 1, 1, 0, 0, 3, 1], pad: 'drone', lead: 'sitar', order: '--ABABCDABCDCDAB', bass: 'x..x..x.o..o.^', dum: 'x..x..x.x..x..', tak: '..x..x...x..x.', tik: 'xoxoxoxoxoxoxo', tom: '..........o.xx',
      A: '14 . 15 14 . 17 . 16 . 15 . 14 13 .', B: '11 . 12 11 . 14 . 13 . 12 . 11 10 .', C: '18 . 17 16 . 17 . 15 . 16 . 14 15 .', D: '14 15 16 17 . 16 15 . 14 . 13 . 14 .' },
    titans: { bpm: 102, root: 65.41, scale: 'harmonic', n: 16, chords: [0, 0, 5, 4, 0, 0, 1, 4], pad: 'choir', lead: 'horn', order: '-ABAC-DEAB', bass: 'x..x..x.x..x..x.', dum: 'x..x..x.x.......', tak: '....x.......x...', tom: '.o.o.o.o..x.xxxx',
      A: '7 . . . 10 . 9 . 8 . . . 6 . 7 .', B: '7 . . . 11 . 10 . 9 . . . . . . .', C: '12 . . . 11 . 9 . 11 . . . . . . .', D: '14 . . . 13 . 14 . 11 . . . 12 . 11 .', E: '9 . 10 . 9 . 8 . 7 . . . . . . .' },
    sky: { bpm: 158, root: 123.47, scale: 'minor', n: 16, chords: [0, 0, 5, 5, 2, 2, 6, 6], pad: 'strings', lead: 'lyre', order: '-AABBCCDDAABCD', bass: 'x^x^x^x^x^x^x^x^', dum: 'x...x...x...x...', tak: '....x.......x..o', tik: '..x...x...x...xx', arp: '0.2.4.2.0.2.4.2.',
      A: '7 . 9 . 11 . 9 . 14 . . 13 . 11 . .', B: '12 . 11 . 9 . 11 . 12 . . 11 . 9 . .', C: '9 . 11 . 13 . 11 . 16 . . 14 . 13 . .', D: '13 . 11 . 10 . 8 . 10 . 11 . 13 . . .' },
    last: { bpm: 166, root: 73.42, scale: 'harmonic', n: 16, chords: [0, 0, 5, 5, 3, 3, 4, 4], pad: 'brass', lead: 'horn', order: '-ABACDEF', bass: 'xx^xx^xx^xx^x^x^', dum: 'x.x.x.x.x.x.x.xx', tak: '....x..o....x.xo', tik: 'xxxxxxxxxxxxxxxx', tom: '............o.xx',
      A: '14 . . . . . 13 . 14 . . . 11 . . .', B: '12 . . . . . 11 . 12 . . . 9 . . .', C: '10 . . . 11 . 12 . 13 . . . 14 . . .', D: '16 . . 15 . . 14 . 13 . . 14 . . 11 .', E: '13 . . . 11 . . . 13 . 14 . 15 . . .', F: '14 . . . . . . . 18 . . . 14 . . .' }
  };
  const FIGHT = ['olympus', 'raga', 'tandava', 'titans', 'sky'];
  let song = null, name = 'off', where = 'off', step = 0, nextT = 0, timer = null, tense = false, bag = [];
  const pitch = deg => { const c = SCALES[song.scale], n = c.length; return song.root * Math.pow(2, (c[((deg % n) + n) % n] + 12 * Math.floor(deg / n)) / 12); };
  const INSTR = {
    sitar(t, f, d) { tone({ type: 'sawtooth', f: f * 0.944, f2: f, sweep: 0.05, d: 0.42, v: 0.13, lp: 1700, q: 3, t, bus: musicBus }); tone({ type: 'triangle', f: f * 2, d: 0.2, v: 0.07, t, bus: musicBus }); },
    lyre(t, f, d) { tone({ type: 'triangle', f, d: 0.36, v: 0.2, t, bus: musicBus }); tone({ type: 'sine', f: f * 2, d: 0.22, v: 0.09, t, bus: musicBus }); tone({ type: 'square', f, d: 0.05, v: 0.05, lp: 2600, t, bus: musicBus }); },
    flute(t, f, d) { tone({ type: 'sine', f, a: 0.06, d: Math.max(0.3, d), v: 0.17, vib: [5.2, f * 0.008], t, bus: musicBus }); tone({ type: 'triangle', f: f * 2, a: 0.05, d: Math.max(0.2, d * 0.6), v: 0.03, t, bus: musicBus }); },
    brass(t, f, d) { for (const q of [0.996, 1.004]) tone({ type: 'sawtooth', f: f * q, a: 0.018, d: Math.max(0.16, d * 0.9), v: 0.085, lp: 2100, q: 1.2, t, bus: musicBus }); tone({ type: 'square', f: f / 2, a: 0.02, d: Math.max(0.14, d * 0.7), v: 0.04, lp: 900, t, bus: musicBus }); },
    horn(t, f, d) { for (const q of [0.995, 1.005]) tone({ type: 'sawtooth', f: f * q, a: 0.04, d: Math.max(0.26, d), v: 0.1, lp: 1250, q: 1, vib: [4.6, f * 0.004], t, bus: musicBus }); tone({ type: 'triangle', f: f * 2, a: 0.04, d: Math.max(0.2, d * 0.8), v: 0.05, t, bus: musicBus }); }
  };
  const PADS = {
    none() {},
    drone(t, r, len) { tone({ type: 'sawtooth', f: pitch(r) / 2, d: len, a: 0.08, v: 0.11, lp: 330, t, bus: musicBus }); tone({ type: 'sine', f: pitch(r + 4) / 2, d: len, a: 0.2, v: 0.09, t, bus: musicBus }); },
    choir(t, r, len) { for (const q of [0, 2, 4]) for (const k of [0.997, 1.004]) tone({ type: 'sawtooth', f: pitch(r + q) * 2 * k, d: len, a: 0.34, v: 0.034, lp: 760, vib: [4.4, 1.6], t, bus: musicBus }); },
    strings(t, r, len) { for (const q of [0, 2, 4]) tone({ type: 'sawtooth', f: pitch(r + q) * 2, d: len, a: 0.12, v: 0.036, lp: 1300, t, bus: musicBus }); },
    brass(t, r, len) { for (const q of [0, 4, 7]) tone({ type: 'sawtooth', f: pitch(r + q), d: len * 0.55, a: 0.03, v: 0.05, lp: 700, t, bus: musicBus }); }
  };
  const DRUMS = {
    dum(t, v) { tone({ type: 'sine', f: 128, f2: 46, d: 0.24, v: 0.8 * v, t, bus: musicBus }); noise({ type: 'lowpass', f: 600, d: 0.03, v: 0.26 * v, t, bus: musicBus }); },
    tak(t, v) { noise({ f: 1900, d: 0.08, v: 0.32 * v, q: 1.2, t, bus: musicBus }); tone({ type: 'sine', f: 430, f2: 300, d: 0.06, v: 0.2 * v, t, bus: musicBus }); },
    tik(t, v) { noise({ type: 'highpass', f: 6400, d: 0.025, v: 0.08 * v, t, bus: musicBus }); },
    tom(t, v) { tone({ type: 'sine', f: 190, f2: 78, d: 0.26, v: 0.55 * v, t, bus: musicBus }); noise({ type: 'lowpass', f: 900, d: 0.05, v: 0.2 * v, t, bus: musicBus }); },
    bell(t, v) { for (const [f, q] of [[1, 0.06], [2.76, 0.03], [5.4, 0.014]]) tone({ type: 'sine', f: pitch(14) * f, d: 1.6, v: q * v, t, bus: musicBus }); }
  };
  function put(id) { song = SONGS[id]; name = id; step = 0; nextT = 0; for (const k of 'ABCDEF') if (typeof song[k] === 'string') song[k] = song[k].split(' ').map(v => (v === '.' ? null : +v)); }
  /* The next battle song: none comes back before all have been heard. */
  function deal() { if (!bag.length) { bag = FIGHT.filter(k => k !== name); for (let i = bag.length - 1; i > 0; i--) { const j = Math.floor(rnd(i + 1)); [bag[i], bag[j]] = [bag[j], bag[i]]; } } return bag.pop(); }
  function schedule() {
    if (!ac || ac.state !== 'running' || !song || !on.music) { nextT = 0; return; }
    if (nextT < ac.currentTime) nextT = ac.currentTime + 0.06;
    while (nextT < ac.currentTime + 0.25) {
      const s = step % song.n, bar = Math.floor(step / song.n);
      /* a song only changes on the first beat of a bar */
      if (s === 0 && where === 'battle') { const at = nextT; if (tense && name !== 'last') put('last'); else if (!tense && bar >= 2 * Math.round((66 * song.bpm) / (30 * song.n))) put(deal()); if (step === 0 && bar) { nextT = at; swell(at); } if (nextT !== at) nextT = at; if (step === 0 && bar) continue; }
      const t = nextT - ac.currentTime, spb = 15 / song.bpm, root = song.chords[bar % song.chords.length], vol = q => (q === 'x' ? 1 : q === 'o' ? 0.5 : 0);
      if (s === 0) PADS[song.pad](t, root, spb * (song.n - 1));
      const b = song.bass[s]; if (b !== '.') { const f = pitch(root + (b === 'o' ? 4 : b === '^' ? 7 : 0)) * (song.root > 90 ? 0.5 : 1); tone({ type: 'triangle', f, d: spb * 1.5, v: 0.3, t, bus: musicBus }); tone({ type: 'sawtooth', f, d: spb * 1.1, v: 0.09, lp: 420, t, bus: musicBus }); }
      for (const k of ['dum', 'tak', 'tik', 'tom', 'bell']) if (song[k]) { const v = vol(song[k][s]); if (v && !(k === 'tom' && bar % 2 === 0)) DRUMS[k](t, v); }
      if (song.arp && song.arp[s] !== '.') tone({ type: 'triangle', f: pitch(root + +song.arp[s] * 2) * 2, d: 0.24, v: 0.075, t, bus: musicBus });
      const q = song[song.order[bar % song.order.length]];
      if (q && q[s] !== null) { let len = 1; while (s + len < song.n && q[s + len] === null && len < 6) len++; INSTR[song.lead](t, pitch(q[s]) * (song.root < 90 ? 1 : 1), len * spb); }
      step++; nextT += spb;
    }
  }
  /* A rush of wind covers the change from one song to the next. */
  function swell(at) { const t = at - ac.currentTime; noise({ type: 'highpass', f: 900, fm: 5200, f2: 1800, a: 0.05, d: 0.7, v: 0.16, t, bus: musicBus }); tone({ type: 'sine', f: 98, f2: 36, d: 0.7, v: 0.6, t, bus: musicBus }); }
  /* w is the place: title, menu, select, results or battle. Every battle starts with a new song. */
  function music(w) {
    if (w === 'battle') { tense = false; put(deal()); } else if (where !== w) put(w);
    where = w; if (!timer) timer = setInterval(schedule, 60);
  }
  /* Somebody is on the last life. */
  function edge(yes) { tense = yes; }
  function toggle(kind) {
    on[kind] = !on[kind]; store.set(kind, on[kind]);
    if (ac) (kind === 'sfx' ? sfxBus : musicBus).gain.setTargetAtTime(on[kind] ? (kind === 'sfx' ? 1 : 0.34) : 0, ac.currentTime, 0.03);
    return on[kind];
  }
  function duck(yes) { if (ac && on.music) musicBus.gain.setTargetAtTime(yes ? 0.1 : 0.34, ac.currentTime, 0.12); }
  return { unlock, play, music, edge, toggle, duck, on, bank, get song() { return name; } };
})();

/* ============================================================================
   3. INPUT
   ========================================================================== */
const ACTIONS = ['left', 'right', 'up', 'down', 'atk', 'spc', 'shd'];
const KEYMAP = {
  KeyA: [0, 'left'], KeyD: [0, 'right'], KeyW: [0, 'up'], KeyS: [0, 'down'], KeyF: [0, 'atk'], KeyG: [0, 'spc'], KeyH: [0, 'shd'],
  ArrowLeft: [1, 'left'], ArrowRight: [1, 'right'], ArrowUp: [1, 'up'], ArrowDown: [1, 'down'], KeyK: [1, 'atk'], KeyL: [1, 'spc'], Semicolon: [1, 'shd']
};
/* How many frames a press stays valid while the fighter is still busy. */
const BUFFER = { left: 5, right: 5, up: 8, down: 5, atk: 9, spc: 9, shd: 8 };

/* One controller. Keyboard, touch buttons and the CPU all drive the same object. */
class Pad {
  constructor() { this.reset(); }
  reset() {
    this.h = { left: 0, right: 0, up: 0, down: 0, atk: 0, spc: 0, shd: 0 };
    this.b = { left: 0, right: 0, up: 0, down: 0, atk: 0, spc: 0, shd: 0 };
    this.lastX = 0;
  }
  press(a) {
    if (!this.h[a]) this.b[a] = BUFFER[a];
    this.h[a] = 1;
    if (a === 'left') this.lastX = -1; else if (a === 'right') this.lastX = 1;
  }
  release(a) { this.h[a] = 0; }
  tick() { for (const a of ACTIONS) if (this.b[a] > 0) this.b[a]--; }
  take(a) { if (this.b[a] > 0) { this.b[a] = 0; return true; } return false; }
  /* Both directions held: the most recent press wins. */
  get x() { return this.h.left && this.h.right ? this.lastX : this.h.right - this.h.left; }
}
const pads = [new Pad(), new Pad()];

/* e.code gives the physical key, so the layout works on non-QWERTY keyboards too. */
function codeOf(e) {
  if (e.key === ';' || e.key === ':') return 'Semicolon';
  if (e.code) return e.code;
  if (e.key && e.key.length === 1) return e.key === ' ' ? 'Space' : 'Key' + e.key.toUpperCase();
  return e.key || '';
}
