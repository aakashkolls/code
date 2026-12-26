/* ============================================================================
   17. MENUS, CHARACTER SELECT AND THE MAIN LOOP
   ========================================================================== */
const $ = id => document.getElementById(id);
const all = (sel, root = document) => Array.from(root.querySelectorAll(sel));
const PLAIN = { x1: -1e6, x2: 1e6, y: 0, pass: false };
/* Fighters that only pose on the select screen. Each stands on its own patch of ground far from the
   arena so their auras do not mix. */
function poser(idx, god, alt, x) { const f = new Fighter(idx, god, new Pad(), alt); f.homeX = x; f.x = f.px = x; f.ground = PLAIN; f.dir = idx ? -1 : 1; return f; }
function tickPoser(f) { f.tick(); f.x = f.px = f.homeX; f.vx = 0; shedAura(f); f.pad.tick(); }

/* ---- painted pictures ---- */
/* One god in an attack pose. y is the ground, h the height in pixels. */
function figure(c, id, x, y, h, dir, pose, o = {}) { const g = godById(id), s = h / g.h; c.save(); c.translate(x, y); c.rotate((o.turn || 0) * dir); c.scale(s * dir, s); drawGod(c, g, mkPose(STRIKES[pose][o.wind ? 'w' : 'h']), Object.assign({ t: 24, sway: 0.24, lift: 0.1, grounded: false }, o)); c.restore(); }
function rays(c, x, y, R, n, col, from = 0) { c.fillStyle = col; for (let i = 0; i < n; i++) { const a = from + (i / n) * TAU; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * R, y + Math.sin(a) * R); c.lineTo(x + Math.cos(a + Math.PI / n) * R, y + Math.sin(a + Math.PI / n) * R); c.fill(); } }
/* Makes a canvas as sharp as the screen. Gives nothing back when it already shows picture `key` at this size. */
function sheetOf(cv, key = 'one', cap = 2) {
  const w = cv.clientWidth, h = cv.clientHeight, d = Math.min(cap, window.devicePixelRatio || 1), W = Math.round(w * d), H = Math.round(h * d); if (W < 4 || H < 4 || (cv.width === W && cv.height === H && cv.dataset.key === key)) return null;
  cv.width = W; cv.height = H; cv.dataset.key = key; const c = cv.getContext('2d'); c.scale(d, d); return { c, w, h };
}
/* The fresco behind the title: every god in faded violet and cream. */
const Fresco = {
  cv: null, key: '',
  get(w, h, k) {
    const key = [Math.round(w), Math.round(h), k.toFixed(2)].join(); if (this.key === key) return this.cv; this.key = key;
    const W = w + 60, cv = (this.cv = newCanvas(W * k, h * k)), c = cv.getContext('2d'), slim = w < h; c.scale(k, k); c.lineJoin = c.lineCap = 'round';
    const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#f3ecf6'); g.addColorStop(1, '#b7a2cc'); c.fillStyle = g; c.fillRect(0, 0, W, h); rays(c, W / 2, h * 0.52, W, 22, 'rgba(140,110,170,.2)', 0.05);
    const P = { zeus: 'slashDown', kali: 'flurry', hades: 'slam', shiva: 'slashUp', athena: 'thrust', ares: 'dual', vishnu: 'slashFar', poseidon: 'thrust', hanuman: 'slashSide', apollo: 'slashUp', kronos: 'overhead', medusa: 'claw', ravana: 'slashDown', indra: 'thrustUp', mahishasura: 'slashSide', ganesha: 'bash' };
    /* name, across, ground and height as parts of the picture */
    const put = list => { for (const [id, x, y, q] of list) figure(c, id, W * x, h * y, h * q, x < 0.5 ? 1 : -1, P[id]); }, veil = a => { c.fillStyle = `rgba(230,218,240,${a})`; c.fillRect(0, 0, W, h); };
    if (slim) { put([['kronos', 0.12, 0.5, 0.4], ['ravana', 0.9, 0.5, 0.4], ['apollo', 0.5, 0.42, 0.33], ['ganesha', 0.9, 0.78, 0.38], ['medusa', 0.1, 0.78, 0.38]]); veil(0.4); put([['athena', 0.2, 1.02, 0.42], ['shiva', 0.8, 1.02, 0.42], ['zeus', 0.08, 1.12, 0.46], ['kali', 0.93, 1.12, 0.46], ['hades', 0.5, 1.16, 0.44]]); }
    else { put([['apollo', 0.3, 0.86, 0.68], ['kronos', 0.09, 0.92, 0.78], ['medusa', 0.42, 0.86, 0.66], ['indra', 0.58, 0.86, 0.68], ['ganesha', 0.71, 0.88, 0.7], ['ravana', 0.92, 0.92, 0.76]]); veil(0.42); put([['poseidon', -0.01, 1.2, 1.02], ['mahishasura', 1.0, 1.24, 1.04], ['ares', 0.36, 1.2, 0.86], ['vishnu', 0.65, 1.2, 0.88], ['athena', 0.25, 1.22, 1], ['hanuman', 0.77, 1.24, 1.02], ['hades', 0.5, 1.28, 0.9], ['zeus', 0.13, 1.32, 1.16], ['kali', 0.885, 1.3, 1.14]]); }
    c.globalCompositeOperation = 'color'; c.fillStyle = '#8f78ac'; c.fillRect(0, 0, W, h); c.globalCompositeOperation = 'source-over'; c.fillStyle = 'rgba(236,226,242,.34)'; c.fillRect(0, 0, W, h);
    const m = c.createRadialGradient(W / 2, h * 0.47, h * 0.1, W / 2, h * 0.47, Math.max(h * 0.62, W * 0.4)); m.addColorStop(0, 'rgba(255,250,240,.84)'); m.addColorStop(0.6, 'rgba(255,248,240,.44)'); m.addColorStop(1, 'rgba(255,248,240,0)'); c.fillStyle = m; c.fillRect(0, 0, W, h);
    return cv;
  }
};
/* The round emblem: Olympus on one side, the Hindu heavens on the other, a bolt between them, one stud for every god. */
function drawEmblem(c, x, y, r) {
  c.save(); c.translate(x, y); c.scale(r / 100, r / 100); c.lineJoin = c.lineCap = 'round'; const disc = (R, col) => { c.beginPath(); c.arc(0, 0, R, 0, TAU); c.fillStyle = col; c.fill(); }, shape = (col, p, edge) => { c.beginPath(); for (const [a, b] of p) c.lineTo(a, b); c.closePath(); if (edge) { c.lineWidth = edge; c.strokeStyle = INK; c.stroke(); } c.fillStyle = col; c.fill(); };
  disc(100, INK); disc(94, '#f4bf3f'); c.lineWidth = 2.4; c.strokeStyle = '#ffe9a8'; c.beginPath(); c.arc(0, 0, 91, 3.4, 5.2); c.stroke(); for (let i = 0; i < 16; i++) { const a = ((i + 0.5) / 16) * TAU; c.beginPath(); c.arc(Math.cos(a) * 87.4, Math.sin(a) * 87.4, 3, 0, TAU); c.fillStyle = '#8a5414'; c.fill(); } disc(81, INK);
  c.save(); c.beginPath(); c.arc(0, 0, 76, 0, TAU); c.clip(); c.fillStyle = '#1f66ad'; c.fillRect(-80, -80, 160, 160); shape('#d63a26', [[26, -80], [-6, 0], [4, 0], [-26, 80], [80, 80], [80, -80]]);
  /* laurel */
  for (let i = 0; i < 6; i++) for (const s of [-1, 1]) { const a = 2.35 + i * 0.29, q = 58; c.save(); c.translate(Math.cos(a) * q, Math.sin(a) * q); c.rotate(a + Math.PI / 2 + s * 0.62); c.beginPath(); c.ellipse(8.4, 0, 10, 4.3, 0, 0, TAU); c.fillStyle = s < 0 ? '#ffe9a8' : '#f4bf3f'; c.fill(); c.restore(); }
  c.lineWidth = 3; c.strokeStyle = '#ffe9a8'; c.beginPath(); c.arc(0, 0, 58, 2.2, 4); c.stroke();
  /* lotus */
  for (const [a, k, col] of [[-1.05, 0.86, '#f2a03a'], [1.05, 0.86, '#f2a03a'], [-0.55, 0.96, '#ffc765'], [0.55, 0.96, '#ffc765'], [0, 1.06, '#fff0c8']]) { c.save(); c.translate(42, 24); c.rotate(a); c.scale(k, k); c.beginPath(); c.moveTo(0, 6); c.quadraticCurveTo(-15, -16, 0, -42); c.quadraticCurveTo(15, -16, 0, 6); c.lineWidth = 3; c.strokeStyle = '#7a1420'; c.stroke(); c.fillStyle = col; c.fill(); c.restore(); }
  c.restore(); shape('#fff6e6', [[31, -96], [-20, 8], [1, 5], [-31, 96], [23, -13], [2, -10]], 9); c.restore();
}
/* The five little signs next to a god's powers: alone, side, up, down, ultimate. */
function sign(k) { const P = ['M12 7.4a4.6 4.6 0 1 1-.01 0Z', 'M4 9.6h8.4V5.4L20 12l-7.6 6.6v-4.2H4Z', 'M9.6 20v-8.4H5.4L12 4l6.6 7.6h-4.2V20Z', 'M9.6 4v8.4H5.4L12 20l6.6-7.6h-4.2V4Z', 'M12 2.6l2.7 6.2 6.7.6-5.1 4.4 1.6 6.6L12 16.9l-5.9 3.5 1.6-6.6L2.6 9.4l6.7-.6Z'], n = 'http://www.w3.org/2000/svg', v = document.createElementNS(n, 'svg'), b = document.createElementNS(n, 'rect'), p = document.createElementNS(n, 'path'); v.setAttribute('viewBox', '0 0 24 24'); v.setAttribute('role', 'img'); v.setAttribute('aria-label', ['Alone', 'To the side', 'Up', 'Down', 'Ultimate'][k]); b.setAttribute('width', 24); b.setAttribute('height', 24); b.setAttribute('rx', 4); b.setAttribute('fill', k === 4 ? '#ffd23f' : '#fff6e6'); p.setAttribute('d', P[k]); p.setAttribute('fill', INK); v.append(b, p); return v; }
/* Fills a sheet with one god's powers. */
function fillPowers(box, god, title) {
  box.textContent = ''; box.style.setProperty('--c', lt(god.color, 0.6)); const head = document.createElement('header'), h = document.createElement('h3'), ul = document.createElement('ul'); h.textContent = title || god.name; head.append(h); box.append(head, ul);
  KIT[god.id].forEach((S, k) => { const li = document.createElement('li'), t = document.createElement('div'), b = document.createElement('b'); b.textContent = S.name; t.append(b, S.desc); li.append(sign(k), t); ul.append(li); }); return head;
}

const UI = {
  screen: 'title', arena: 0, lives: STOCKS, items: true, thumbs: [], mode: 'cpu', level: 'medium', cursor: [0, GODS.findIndex(g => g.side === EAST)], locked: [false, false], lane: [{}, {}], previews: [], blank: [], entered: 0, covered: false, shown: 0,
  init() {
    this.arena = whole(store.get('arena', 0), 0, ARENAS.length) ? store.get('arena', 0) : 0; this.lives = whole(store.get('lives', STOCKS), 1, MOST) ? store.get('lives', STOCKS) : STOCKS; this.items = store.get('items', true) !== false; this.level = LEVELS[store.get('level', 'medium')] ? store.get('level', 'medium') : 'medium';
    const saved = store.get('picks', []), was = Array.isArray(saved) ? saved.map(id => GODS.findIndex(g => g.id === id)) : []; if (was.length === 2 && was.every(n => n >= 0)) this.cursor = was; this.shown = this.cursor[0];
    /* two blocks of portraits: side by side on a wide screen, one above the other on a tall one */
    const many = Math.max(...[WEST, EAST].map(s => GODS.filter(g => g.side === s).length)), rows = many > 21 ? 4 : many > 8 ? 3 : 2, wide = Math.ceil(many / rows), nth = {}; document.querySelector('.cards').style.setProperty('--n', wide);
    this.seat = GODS.map(g => { const k = nth[g.side] = (nth[g.side] || 0) + 1, x = (k - 1) % wide, y = Math.floor((k - 1) / wide), e = g.side === EAST; if (g.special) { const n = GODS.filter(q => q.special).length, cut = (len, i) => Math.round(len * i / n); return { x: wide, y: cut(rows, k - 1), y1: cut(rows, k) - 1, px: cut(wide, k - 1), px1: cut(wide, k) - 1, py: rows }; } return { x: x + (e ? wide + 1 : 0), y, px: x, py: y + (e ? rows + 1 : 0) }; }); document.querySelector('.cards').style.setProperty('--rows', rows);
    GODS.forEach((god, i) => {
      const b = document.createElement('button'), cv = document.createElement('canvas'), n = document.createElement('span'), a = document.createElement('em'), c = document.createElement('em');
      b.className = god.special ? 'card guest' : 'card'; b.style.setProperty('--c', god.color); const at = this.seat[i]; for (const [k, v] of [['--x', at.x + 1], ['--y', at.y + 1], ['--px', at.px + 1], ['--py', at.py + 1], ['--ys', (at.y1 === undefined ? at.y : at.y1) - at.y + 1], ['--ps', (at.px1 === undefined ? at.px : at.px1) - at.px + 1]]) b.style.setProperty(k, v); b.setAttribute('aria-label', `${god.name}, ${god.role}`); n.textContent = god.name; a.textContent = 'P1'; c.textContent = 'P2';
      b.append(cv, n, a, c); b.tabIndex = -1; b.addEventListener('click', () => this.clickCard(i)); b.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') this.hover(i); });
      document.querySelector('.cards').append(b);
    });
    this.cards = all('.card');
    const on = (id, fn) => $(id).addEventListener('click', () => { Sound.unlock(); fn(); });
    on('title', () => this.toMenu()); on('goLocal', () => this.toSelect('local')); on('goCpu', () => this.toSelect('cpu')); on('goOnline', () => this.toOnline()); on('goGuide', () => this.toGuide()); on('guideBack', () => this.toMenu());
    all('.tile').forEach(b => { b.addEventListener('focus', () => this.tip(b)); b.addEventListener('pointerenter', () => this.tip(b)); });
    on('hostBtn', () => Online.start(true)); on('cancelBtn', () => { Sound.play('back'); Online.forget(); Online.leave(); this.lobby(); }); on('netBack', () => this.toMenu()); on('copyBtn', () => this.copyCode());
    $('joinForm').addEventListener('submit', e => { e.preventDefault(); Sound.unlock(); this.join($('codeIn').value); }); $('codeIn').addEventListener('focus', () => $('codeIn').select());
    all('[data-level]').forEach(b => b.addEventListener('click', () => { Sound.unlock(); this.level = b.dataset.level; store.set('level', this.level); Sound.play('ui'); this.sync(); b.blur(); }));
    all('[data-sound]').forEach(b => b.addEventListener('click', () => { Sound.unlock(); Sound.toggle(b.dataset.sound); Sound.play('ui'); this.sync(); }));
    all('[data-full]').forEach(b => { if (!document.fullscreenEnabled) b.hidden = true; b.addEventListener('click', () => { const p = document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen(); if (p && p.catch) p.catch(() => {}); }); });
    on('backBtn', () => (this.mode === 'online' ? this.toMenu() : this.back())); on('randomBtn', () => this.random()); on('fight', () => this.begin()); on('arenaBtn', () => { this.nextArena(); $('arenaBtn').blur(); }); on('livesBtn', () => { this.nextRule('lives'); $('livesBtn').blur(); }); on('itemsBtn', () => { this.nextRule('items'); $('itemsBtn').blur(); });
    on('chatBtn', () => this.chatter($('chatList').hidden)); CHAT.forEach((t, k) => { const b = document.createElement('button'), n = document.createElement('kbd'); n.textContent = k + 1; b.append(n, t); b.tabIndex = -1; b.addEventListener('click', () => { Online.say(k); this.chatter(false); b.blur(); }); $('chatList').append(b); });
    on('again', () => (Online.on ? this.wish('again') : this.begin())); on('regods', () => (Online.on ? this.wish('gods') : Online.state !== 'off' ? this.reopened('') : this.toSelect(this.mode))); on('home', () => this.toMenu());
    on('resume', () => this.pause(false)); on('restart', () => this.begin(true)); on('pGods', () => { if (!Online.on) return this.toSelect(this.mode); Sound.play('back'); this.wish('gods'); this.pause(false); }); on('pHome', () => this.toMenu()); on('pauseBtn', () => this.pause(true));
    if (document.body.classList.contains('touch')) { $('press').textContent = 'Tap to start'; $('fightKey').textContent = 'Tap here'; }
    this.sync(); this.show('title');
    /* a link that ends in #join-krtv goes straight to that room */
    const link = /^#join-([a-z]{4})$/i.exec(location.hash); if (link) { try { history.replaceState(null, '', location.pathname + location.search); } catch (e) { /* the address stays as it is */ } this.toOnline(); this.join(link[1]); } else Online.resume();
  },
  sync() {
    all('[data-level]').forEach(b => b.setAttribute('aria-checked', String(b.dataset.level === this.level)));
    all('[data-sound]').forEach(b => { const k = b.dataset.sound; b.textContent = `${k === 'sfx' ? 'Sound' : 'Music'} ${Sound.on[k] ? 'on' : 'off'}`; });
  },
  show(name) {
    this.screen = name; this.entered = performance.now(); for (const id of ['title', 'menu', 'guide', 'online', 'select', 'results']) $(id).classList.toggle('on', id === name); $('pause').classList.remove('on'); this.covered = false;
    document.body.classList.toggle('playing', name === 'game'); paused = false; if (name !== 'game' && name !== 'results') Object.assign(LIGHT, STUDIO); resize(); Sound.duck(false); Sound.edge(false); if (name !== 'game') Sound.music({ guide: 'title', online: 'title' }[name] || name);
    const first = { title: 'press', menu: { local: 'goLocal', cpu: 'goCpu', online: 'goOnline', guide: 'goGuide' }[this.mode], guide: 'guideBack', online: 'hostBtn', results: 'again' }[name]; if (first) $(first).focus({ preventScroll: true }); else if (document.activeElement) document.activeElement.blur();
  },
  clear() { G.on = false; G.f = []; G.ents = []; G.phase = 'off'; FX.clear(); pads.forEach(p => p.reset()); },
  toMenu(keep) { if (!keep) Online.forget(); Online.leave(); Sound.play(this.screen === 'title' ? 'confirm' : 'back'); this.clear(); this.show('menu'); },
  toTitle() { Sound.play('back'); this.show('title'); },
  toGuide() { Sound.play('confirm'); this.mode = 'guide'; this.show('guide'); this.flip(0); },
  tip(b) { if ($('tip').textContent !== b.dataset.tip) $('tip').textContent = b.dataset.tip; },
  /* How to play: page through the gods. */
  flip(d) {
    this.shown = (this.shown + d + GODS.length) % GODS.length; const head = fillPowers($('godPowers'), GODS[this.shown]); if (d) Sound.play('ui');
    [-1, 1].forEach(k => { const b = document.createElement('button'); b.className = 'plate small'; b.textContent = k < 0 ? '←' : '→'; b.setAttribute('aria-label', k < 0 ? 'Previous god' : 'Next god'); b.addEventListener('click', () => { this.flip(k); all('#godPowers button')[k < 0 ? 0 : 1].focus({ preventScroll: true }); }); if (k < 0) head.prepend(b); else head.append(b); });
  },
  toSelect(mode) {
    Sound.play('confirm'); this.mode = mode; this.locked = [false, false]; this.clear();
    this.previews = [0, 1].map(i => poser(i, GODS[this.cursor[i]], false, i ? 2000 : -2000)); this.show('select'); this.refresh();
  },
  back() { if (this.mode === 'online') { if (this.locked[Online.me]) this.unlock(Online.me); else { $('backBtn').focus({ preventScroll: true }); this.toast('Press Enter to leave the room.'); } } else if (this.locked[1]) this.unlock(1); else if (this.locked[0]) this.unlock(0); else this.toMenu(); },
  begin(same) { const { arena, lives, items } = same && G.cfg ? G.cfg : { arena: this.pickArena(), lives: this.lives, items: this.items }; Sound.play('go'); store.set('picks', this.cursor.map(i => GODS[i].id)); this.show('game'); startMatch({ gods: this.cursor.map(i => GODS[i].id), cpu: [null, this.mode === 'cpu' ? this.level : null], practice: this.mode === 'cpu' && this.level === 'practice', arena, lives, items }); },
  /* Online the fight cannot stop, so the same sheet only covers it. */
  pause(yes) {
    if (this.screen !== 'game' || (yes && G.phase === 'over')) return; const net = Online.on; paused = yes && !net; this.covered = yes && net;
    $('pauseHead').textContent = net ? 'The fight goes on' : 'Paused'; $('restart').hidden = net; $('pGods').textContent = net ? 'End match' : 'Change gods'; $('resume').textContent = net ? 'Back to the fight' : 'Resume'; $('pHome').textContent = net ? 'Leave room' : 'Main menu';
    if (yes) { const box = $('pauseSheet'), c = $('sheet').cloneNode(true); c.removeAttribute('id'); box.textContent = ''; box.append(c); G.f.forEach((f, i) => { if (net ? i !== Online.me : f.cpu) return; const p = document.createElement('div'); p.className = 'sheet powers'; fillPowers(p, f.god); box.append(p); }); }
    $('pause').classList.toggle('on', yes); document.body.classList.toggle('playing', !yes); if (net) Online.letGo(); else { Sound.duck(yes); pads.forEach(p => p.reset()); }
    if (yes) { $('pause').scrollTop = 0; $('resume').focus({ preventScroll: true }); } else if (document.activeElement) document.activeElement.blur(); this.dirty = true;
  },
  results() {
    const [a, b] = G.f, w = G.winner, net = Online.on; $('winner').textContent = $('winner').dataset.t = net ? (w.idx === Online.me ? 'You win' : 'Rival wins') : `${w.god.name} wins`; const t = $('score'); t.textContent = '';
    const add = (tag, cells) => { const r = t.insertRow(); for (const v of cells) { const c = document.createElement(tag); c.textContent = v; r.append(c); } return r; };
    const top = add('th', ['', a.god.name, b.god.name]); [a, b].forEach((f, i) => { const s = document.createElement('small'); s.textContent = net ? tagOf(i) : f.cpu ? 'CPU' : 'Player ' + (i + 1); top.children[i + 1].append(s); });
    add('td', ['Knock-outs', a.stats.kos, b.stats.kos]); add('td', ['Damage dealt', Math.round(a.stats.dealt) + '%', Math.round(b.stats.dealt) + '%']); add('td', ['Longest combo', a.stats.best, b.stats.best]); add('td', ['Lives left', a.stocks, b.stocks]);
    $('again').hidden = $('regods').hidden = $('again').disabled = false; $('again').textContent = 'Rematch'; $('regods').textContent = 'Change gods'; $('home').textContent = net ? 'Leave room' : 'Main menu'; $('resNote').textContent = ''; $('tally').hidden = !net;
    if (net) { Online.score[w.idx === Online.me ? 0 : 1]++; Online.save(); $('tally').textContent = `You ${Online.score[0]} : ${Online.score[1]} Rival`; }
    this.show('results'); Sound.play(net && w.idx !== Online.me ? 'game' : 'win');
  },

  /* ---- online ---- */
  toOnline() { Sound.play('confirm'); this.mode = 'online'; Online.scout(); $('netMsg').textContent = $('codeIn').value = ''; $('inviteTip').hidden = !window.claude; this.show('online'); this.lobby(); },
  /* Shows either the two ways in, or the room that is being opened. */
  lobby() {
    const O = Online, idle = O.state === 'off'; $('netStart').hidden = !idle; $('netWait').hidden = idle; $('netBack').hidden = !idle; if (idle) return this.listRooms();
    $('netMsg').textContent = ''; $('waitTop').textContent = O.back ? (O.host ? 'Your room is still open' : 'Going back to your room') : O.host ? 'Your room code' : 'Joining room'; $('cancelBtn').textContent = O.back ? 'Leave room' : 'Cancel';
    const box = $('codeOut'); box.textContent = ''; for (const ch of O.code) { const k = document.createElement('kbd'); k.textContent = ch; box.append(k); }
    this.waiting();
    $('copyBtn').hidden = !O.host; $('copyBtn').textContent = this.linkable() ? 'Copy link' : 'Copy code'; $(O.host ? 'copyBtn' : 'cancelBtn').focus({ preventScroll: true });
  },
  /* One line on how far the connection has got. */
  waiting() {
    const O = Online, there = O.link && O.link.open(), slow = performance.now() - O.since > 6000;
    const text = !there ? (slow ? 'Still trying to reach the game servers. Check your internet connection.' : O.host ? 'Opening your room.' : 'Connecting.') : O.back ? (O.mate ? 'Found your rival. Connecting.' : { left: 'Your rival left. They can come back with the same code.', lost: 'The connection dropped. Waiting for your rival to come back.' }[O.back] || 'Waiting for your rival.') : O.host ? `Send ${this.linkable() ? 'the link or this code' : 'this code'} to your friend. You both pick a god as soon as they join.` : O.mate ? 'Found your friend. Connecting.' : 'Looking for your friend.';
    if ($('waitText').textContent !== text) $('waitText').textContent = text;
  },
  linkable: () => /^https?:$/.test(location.protocol) && !window.claude,
  join(text) {
    const m = /(?:^|join-)([a-z]{4})$/i.exec(String(text).replace(/\s/g, '')), code = m ? m[1].toUpperCase() : '';
    if (!CODE.test(code)) { Sound.play('back'); $('netMsg').textContent = TROUBLE.code(); $('codeIn').focus(); return; }
    Sound.play('confirm'); $('codeIn').value = code; Online.start(false, code);
  },
  async copyCode() {
    const b = $('copyBtn'), was = b.textContent, text = this.linkable() ? `${location.href.split('#')[0]}#join-${Online.code.toLowerCase()}` : Online.code; let ok = false;
    try { await navigator.clipboard.writeText(text); ok = true; }
    catch (e) { const t = document.createElement('textarea'); t.value = text; t.style.cssText = 'position:fixed;top:0;opacity:0'; document.body.append(t); t.select(); try { ok = document.execCommand('copy'); } catch (err) { /* the code can still be read out */ } t.remove(); b.focus({ preventScroll: true }); }
    b.textContent = ok ? 'Copied' : 'Could not copy'; setTimeout(() => { b.textContent = was; }, 1500);
  },
  /* On a shared page, rooms that wait for a player can be joined with one click. */
  listRooms() {
    const codes = Online.rooms().slice(0, 6), box = $('roomList'), key = codes.join(); $('rooms').hidden = !codes.length; if (box.dataset.key === key) return; box.dataset.key = key; box.textContent = '';
    for (const code of codes) { const b = document.createElement('button'); b.className = 'plate small'; b.textContent = 'Join ' + code; b.addEventListener('click', () => { Sound.unlock(); this.join(code); }); box.append(b); }
  },
  /* The online session ended by itself: say why, and stay on the result table if that is where we are. */
  trouble(text, onResults) {
    Sound.play('back');
    if (onResults) { $('again').hidden = $('regods').hidden = true; $('resNote').textContent = text; $('home').focus({ preventScroll: true }); return; }
    this.clear(); if (Online.stage.n) $('codeIn').value = ''; this.mode = 'online'; this.show('online'); this.lobby(); $('netMsg').textContent = text;
  },
  /* The rival is gone but the room is not. The result table stays up if that is where we are. */
  reopened(why, quiet) {
    if (why && !quiet) Sound.play('back');
    if (why && this.screen === 'results') { $('again').hidden = true; $('regods').textContent = 'Back to the room'; $('resNote').textContent = `${why === 'left' ? 'Your rival left.' : 'The connection dropped.'} Room ${Online.code} stays open.`; if (!quiet) $('regods').focus({ preventScroll: true }); return; }
    if (this.screen !== 'online') { this.clear(); this.mode = 'online'; this.show('online'); } this.lobby();
  },
  /* A short line at the top of the screen that goes away by itself. */
  toast(text) { this.note(text); clearTimeout(this.toastT); this.toastT = setTimeout(() => { if ($('netNote').textContent === text) this.note(''); }, 3200); },
  /* Seconds until both players are taken back to the gods. */
  countdown(left) { const t = Online.wish === 'gods' ? 'Change gods' : `Change gods (${Math.max(0, Math.ceil(left / 1000))})`; if ($('regods').textContent !== t) $('regods').textContent = t; },
  /* What the rival is looking at on the select screen. */
  mirror(i, n, locked) { if (this.screen !== 'select') return; if (this.cursor[i] !== n) { if (this.locked[i]) this.unlock(i); this.setCursor(i, n, true); } if (locked) this.lock(i); else this.unlock(i); },
  wish(w) { Online.want(w); if (w === 'again') { $('again').textContent = 'Waiting for your rival'; $('again').disabled = true; $('regods').focus({ preventScroll: true }); } },
  rivalWish(w) { const t = w === 'again' && Online.wish !== 'again' ? 'Your rival wants a rematch.' : ''; if ($('resNote').textContent !== t) $('resNote').textContent = t; },
  note(text) { const n = $('netNote'); if (n.textContent !== text) { n.textContent = text; n.hidden = !text; } },

  /* ---- character select ---- */
  active() { if (this.mode === 'online') return this.locked[Online.me] ? -1 : Online.me; return !this.locked[0] ? 0 : !this.locked[1] ? 1 : -1; },
  refresh() {
    const net = this.mode === 'online', me = Online.me, cpu = this.mode === 'cpu', touch = document.body.classList.contains('touch'), go = this.locked[0] && this.locked[1];
    $('backBtn').textContent = net ? 'Leave room' : 'Back'; $('roomLine').hidden = !net; if (net) $('roomLine').textContent = `Room ${Online.code}` + (Online.score[0] + Online.score[1] ? `, you ${Online.score[0]} : ${Online.score[1]} rival` : ''); $('pickHead').textContent = cpu && this.locked[0] && !go ? 'Choose your rival' : 'Choose your god'; $('select').classList.toggle('ready', go && !net); $('levels').hidden = !cpu;
    this.cards.forEach((c, i) => { c.classList.toggle('at0', this.cursor[0] === i); c.classList.toggle('at1', this.cursor[1] === i && (!cpu || this.locked[0])); c.children[2].textContent = net ? tagOf(0) : 'P1'; c.children[3].textContent = net ? tagOf(1) : cpu ? 'CPU' : 'P2'; });
    all('.pick').forEach((el, i) => {
      const g = GODS[this.cursor[i]], q = k => el.querySelector(k), mine = !net || i === me, b = document.createElement('b'); el.classList.toggle('later', cpu && i === 1 && !this.locked[0]);
      q('.who').textContent = (net ? (mine ? 'You' : 'Rival') : i && cpu ? 'CPU' : 'Player ' + (i + 1)) + (this.locked[i] ? (net && mine ? ' are ready' : ' is ready') : ''); q('h3').textContent = g.name; const role = document.createElement('i'); role.textContent = g.role; b.textContent = g.special ? 'Special' : g.evil ? 'Evil' : 'Good'; b.className = g.special ? 'special' : g.evil ? 'bad' : ''; q('.role').replaceChildren(role, b);
      const keys = q('.keys'), say = list => { keys.textContent = ''; for (const v of list) { if (v.length > 1 && v !== '; ') { keys.append(v); continue; } const k = document.createElement('kbd'); k.textContent = v.trim(); keys.append(k); } };
      if (this.screen === 'select') this.fitName(q('h3')); if (touch) say([]); else if (!mine) say([this.locked[i] ? '' : 'Still choosing']); else if (this.locked[i]) say(net ? ['H', ' to change'] : go ? [] : [i && !cpu ? ';' : 'H', ' to change']); else if (cpu && i && !this.locked[0]) say([]); else say(i && !cpu && !net ? ['←', '→', ' look, ', 'K', ' pick'] : ['A', 'D', ' look, ', 'F', ' pick']);
    });
  },
  /* Long names shrink until they fit on their half of the panel. */
  fitName(h) { h.style.fontSize = ''; const box = h.parentElement, s = getComputedStyle(box), room = box.clientWidth - parseFloat(s.paddingLeft) - parseFloat(s.paddingRight), at = h.getBoundingClientRect(), tile = $('arenaBtn').getBoundingClientRect(), free = at.top < tile.bottom - 3 ? Math.min(room, (at.left < tile.left ? tile.left - at.left : at.right - tile.right) - 8) : room, w = h.scrollWidth; if (w > free && free > 0) h.style.fontSize = `${(parseFloat(getComputedStyle(h).fontSize) * free) / w}px`; },
  setCursor(i, n, quiet) {
    if (this.cursor[i] === n && !quiet) return; this.cursor[i] = n; const f = (this.previews[i] = poser(i, GODS[n], this.altFor(i), i ? 2000 : -2000)); f.startAttack(f.god.combo[0], 0); if (this.previews[1 - i]) this.previews[1 - i].alt = this.altFor(1 - i);
    if (!quiet) Sound.play('ui'); this.refresh();
  },
  /* 0 on the arena tile means a surprise, but never the same place twice in a row. Online the host decides. */
  pickArena() { if (this.arena) return this.arena - 1; const last = G.cfg ? G.cfg.arena : -1; let n; do n = Math.floor(Math.random() * ARENAS.length); while (n === last); return n; },
  nextArena() { if ($('arenaBtn').disabled) return; this.arena = (this.arena + 1) % (ARENAS.length + 1); store.set('arena', this.arena); Sound.play('ui'); this.tile(); },
  /* How many lives, and whether gifts fall from the sky. Online the host decides this too. */
  rules() { return [this.lives, this.items ? 1 : 0]; },
  nextRule(k) { if ($('livesBtn').disabled) return; if (k === 'lives') store.set('lives', (this.lives = (this.lives % MOST) + 1)); else store.set('items', (this.items = !this.items)); Sound.play('ui'); this.tile(); },
  chatter(open) { $('chatList').hidden = !open; $('chatBtn').setAttribute('aria-expanded', String(open)); if (document.activeElement === $('chatBtn')) $('chatBtn').blur(); },
  chatShown() { const on = Online.on && ['select', 'game', 'results'].includes(this.screen) && !this.covered, box = $('chat'); if (box.hidden === on) { box.hidden = !on; this.chatter(false); } if (on) box.classList.toggle('low', this.screen === 'select'); },
  ruleTile() {
    const guest = this.mode === 'online' && !Online.host, [n, on] = guest ? (Online.them ? Online.them.ru : [STOCKS, 1]) : this.rules(), key = [n, on, guest].join(), a = $('livesBtn'), b = $('itemsBtn'); if (a.dataset.key === key) return; a.dataset.key = key;
    a.disabled = b.disabled = guest; a.lastElementChild.textContent = n === 1 ? '1 life' : n + ' lives'; b.lastElementChild.textContent = on ? 'Items' : 'No items'; b.classList.toggle('off', !on); b.setAttribute('aria-pressed', String(!!on));
  },
  tile() {
    this.ruleTile();
    const b = $('arenaBtn'), guest = this.mode === 'online' && !Online.host, n = guest ? (Online.them ? Online.them.d : 0) : this.arena, name = n ? ARENAS[n - 1].name : 'Any arena', key = n + '/' + guest; if (b.dataset.key === key) return;
    b.dataset.key = key; b.disabled = guest; b.lastElementChild.textContent = name; b.setAttribute('aria-label', 'Arena: ' + name); b.firstElementChild.getContext('2d').drawImage(this.thumb(n), 0, 0);
  },
  /* A small picture of arena n, taken with the camera of the game. */
  thumb(n) {
    if (this.thumbs[n]) return this.thumbs[n]; const cv = (this.thumbs[n] = newCanvas(448, 252)), c = cv.getContext('2d');
    if (!n) { ['#1d5474', '#a83a20', '#8fb4e0', '#1f9fb4', '#5ab0f0'].forEach((col, i) => { c.fillStyle = col; c.beginPath(); c.moveTo(i * 104 - 30, 0); c.lineTo(i * 104 + 74, 0); c.lineTo(i * 104 + 14, 252); c.lineTo(i * 104 - 90, 252); c.fill(); }); c.fillStyle = 'rgba(26,15,34,.3)'; c.fillRect(0, 0, 448, 252); label(c, '?', 224, 188, FONT.big(180), '#ffffff', { align: 'center', w: 22 }); return cv; }
    const cam = { x: 0, y: -150, z: 0.9 }, d = Scene.D; Scene.D = 0.8; Scene.use(n - 1); Scene.D = d; c.scale(0.35, 0.35); Scene.drawBack(c, cam, 1280, 720); c.save(); c.translate(640, 360); c.scale(cam.z, cam.z); c.translate(0, 150); Scene.drawStage(c); c.restore(); Scene.drawFront(c, cam, 1280, 720); Object.assign(LIGHT, STUDIO); return cv;
  },
  altFor(i) { return i === 1 && this.cursor[0] === this.cursor[1]; },
  lock(i) { if (this.locked[i]) return; this.locked[i] = true; if (this.mode === 'online' && i === Online.me) store.set('mine', GODS[this.cursor[i]].id); const f = this.previews[i]; f.alt = this.altFor(i); f.startAttack(f.god.moves.sideBig, -1); Sound.play('lock', i ? 0.6 : -0.6); this.refresh(); },
  unlock(i) { if (!this.locked[i]) return; this.locked[i] = false; Sound.play('back'); this.refresh(); },
  clickCard(n) { Sound.unlock(); if (this.mode === 'online' && this.cursor[Online.me] !== n) this.unlock(Online.me); const i = this.active(); if (i < 0) return; this.setCursor(i, n, true); this.lock(i); },
  hover(n) { const i = this.active(); if (this.screen === 'select' && i >= 0 && performance.now() - this.entered > 250 && (this.mode === 'cpu' || i === 0)) this.setCursor(i, n); },
  random() { const i = this.active(); if (i < 0) { if (this.mode === 'online') this.locked[Online.me] = false; else this.locked = [false, false]; this.refresh(); return this.random(); } this.setCursor(i, Math.floor(rnd(GODS.length)), true); this.lock(i); },
  moveCursor(i, a) {
    const tall = matchMedia('(max-width: 760px), (max-aspect-ratio: 1/1)').matches, [X, Y] = tall ? ['px', 'py'] : ['x', 'y'], at = this.seat[this.cursor[i]], across = a === 'left' || a === 'right', d = a === 'left' || a === 'up' ? -1 : 1, [k, o] = across ? [X, Y] : [Y, X];
    /* the guest in the middle belongs to every row (or column), so remember the one the cursor came from */
    const lanes = this.lane[i], end = s => (s[o + '1'] === undefined ? s[o] : s[o + '1']), lane = clamp(lanes[o] === undefined ? at[o] : lanes[o], at[o], end(at)); lanes[o] = lane;   /* a wide card remembers the row you came from */
    const line = this.seat.map((s, n) => [s[k], n, s[o] <= lane && lane <= end(s)]).filter(s => s[2]).sort((p, q) => p[0] - q[0]), n = line.findIndex(s => s[1] === this.cursor[i]); this.setCursor(i, line[(n + d + line.length) % line.length][1]);
  },
  selectKey(code, repeat) {
    if (code === 'Escape') return this.back(); if (code === 'KeyE') { if (!repeat) this.nextArena(); return; } if (code === 'KeyR' || code === 'KeyT') { if (!repeat) this.nextRule(code === 'KeyR' ? 'lives' : 'items'); return; }
    const m = KEYMAP[code], go = this.mode !== 'online' && this.locked[0] && this.locked[1];
    if (go && !repeat && (code === 'Enter' || code === 'Space' || (m && m[1] === 'atk'))) return this.begin();
    if (code === 'Enter' || code === 'Space') { const b = document.activeElement; if (b && b.tagName === 'BUTTON' && b.offsetParent) return b.click(); const i = this.active(); if (i >= 0 && !repeat) this.lock(i); return; }
    if (!m) return;
    let [i, a] = m; if (this.mode === 'cpu') i = this.locked[0] ? 1 : 0; else if (this.mode === 'online') i = Online.me;
    if (a === 'atk' || a === 'spc') { if (!repeat) this.lock(i); }
    else if (a === 'shd') { if (this.mode === 'cpu') { if (this.locked[1]) this.unlock(1); else this.unlock(0); } else this.unlock(i); }
    else if (!this.locked[i]) this.moveCursor(i, a);
  },
  /* Arrow keys or WASD walk to the nearest button that way. */
  menuKey(code, repeat) {
    const sheet = paused || this.covered, root = sheet ? $('pause') : $(this.screen); if (!root) return;
    if (this.screen === 'title') { if (!repeat && performance.now() - this.entered > 200) this.toMenu(); return; }
    if (code === 'Escape') { if (repeat) return; if (sheet) this.pause(false); else if (this.screen === 'menu') this.toTitle(); else if (this.screen === 'online' && Online.state !== 'off') $('cancelBtn').click(); else this.toMenu(); return; }
    const list = all('button', root).filter(b => !b.hidden && !b.disabled && b.offsetParent !== null), at = list.indexOf(document.activeElement), a = (KEYMAP[code] || [])[1], step = { left: [-1, 0], right: [1, 0], up: [0, -1], down: [0, 1] }[a];
    if (step) {
      const mid = b => { const r = (b.querySelector('span') || b).getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }; let best = list[0], low = 1e9;
      const tiles = list.filter(b => b.classList.contains('tile')), row = step[0] && tiles.includes(list[at]); if (at >= 0) { best = null; const [x, y] = mid(list[at]); for (const b of row ? tiles : list) { const m = mid(b), dx = m[0] - x, dy = m[1] - y, on = dx * step[0] + dy * step[1], side = Math.abs(dx * step[1]) + Math.abs(dy * step[0]); if (on > 6 && on + side * 1.6 < low && on > side * 0.3) { low = on + side * 1.6; best = b; } } if (!best) best = row ? tiles.filter(b => b !== list[at]).sort((a, b) => Math.abs(mid(a)[1] - y) - Math.abs(mid(b)[1] - y))[0] : list[(at + (step[0] + step[1]) + list.length) % list.length]; }
      best.focus(); Sound.play('ui');
    } else if (!repeat && (code === 'Enter' || code === 'Space' || a === 'atk') && at >= 0 && performance.now() - this.entered > 280) list[at].click();
  },

  /* ---- drawing outside the match ---- */
  tick() { Scene.tick(); FX.tick(); if (this.screen === 'select') for (const f of this.previews) tickPoser(f); if (this.screen === 'online' && Scene.t % 15 === 0) { if (Online.state === 'off') this.listRooms(); else this.waiting(); } },
  /* The title, and in the dark behind the online and how-to-play pages. */
  drawTitle() {
    const c = ctx, w = VIEW.w, h = VIEW.h, dim = this.screen !== 'title', pic = Fresco.get(w, h, VIEW.k), t = Scene.t, bar = h * 0.085;
    c.setTransform(VIEW.k, 0, 0, VIEW.k, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.drawImage(pic, -30 - Math.sin(t * 0.004) * 28, 0, w + 60, h);
    if (dim) { c.fillStyle = 'rgba(38,14,58,.78)'; c.fillRect(0, 0, w, h); return; }
    for (let i = 0; i < 26; i++) { const q = (t * (0.5 + (i % 5) * 0.16) + i * 97) % (h + 60), x = (i * 173.7 + Math.sin(t * 0.011 + i) * 34) % w; c.globalAlpha = 0.7; c.fillStyle = i % 3 ? '#e0a030' : '#d8262c'; c.beginPath(); c.arc(x, h - q + 20, 1.6 + (i % 4), 0, TAU); c.fill(); } c.globalAlpha = 1;
    c.fillStyle = '#140a1a'; c.fillRect(0, 0, w, bar); c.fillRect(0, h - bar, w, bar);
  },
  drawSelect() {
    if (this.blank.length) this.portraits(3);
    this.tile();
    all('.pick').forEach((el, i) => {
      const cv = el.firstElementChild, w = el.clientWidth, h = el.clientHeight, d = Math.min(2, window.devicePixelRatio || 1), W = Math.max(2, Math.round(w * d)), H = Math.max(2, Math.round(h * d)); if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
      const c = cv.getContext('2d'), f = this.previews[i], g = f.god, slim = w < h * 1.25, x = slim ? w * 0.5 : w * (i ? 0.75 : 0.25), s = Math.min((h * 1.42 * (g.tall || 1)) / g.h, w / (slim ? 58 : 124)), base = h * 0.17 + g.h * s / (g.tall || 1), col = i ? '#1b61b5' : '#c1242d';
      c.setTransform(d, 0, 0, d, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.fillStyle = col; c.fillRect(0, 0, w, h);
      c.save(); if (i) { c.translate(w, 0); c.scale(-1, 1); } const X0 = slim ? w * 1.3 : w * 0.54, lean = h * 0.32; c.beginPath(); c.moveTo(0, 0); c.lineTo(X0 + lean / 2, 0); c.lineTo(X0 - lean / 2, h); c.lineTo(0, h); c.closePath(); c.clip(); c.fillStyle = g.evil ? dk(g.color, 0.45) : g.color; c.fillRect(0, 0, w * 1.5, h); rays(c, slim ? w * 0.5 : w * 0.25, h * 0.52, w * 1.4, 14, g.evil ? rgba(g.fx[2], 0.34) : 'rgba(255,255,255,.17)', Scene.t * 0.0014); if (g.party) courtArt(c, slim ? w : w * 0.56, h, Scene.t); if (g.squad) { if (!this.blank.length) warmGirls(); const z = slim ? h / 330 : h / 205; for (const [n, a, b, q] of [[0, slim ? 0.17 : 0.07, 0.4, 1], [1, slim ? 0.84 : 0.445, slim ? 0.42 : 0.29, -1]]) drawGirl(c, i * 2 + n, 'face', w * a, h * b + Math.sin(Scene.t * 0.04 + n * 2) * 3, z, q); } c.restore();
      c.font = '700 100px Native, "Noto Serif Devanagari", "Times New Roman", serif'; c.textAlign = i ? 'left' : 'right'; c.textBaseline = 'middle'; if (!slim) { const tw = Math.max(60, c.measureText(g.native).width), side = $('arenaBtn').offsetWidth / 2 + 14, ts = Math.min((w * 0.43 - side) / tw, (h * 0.36) / 100); c.save(); c.translate(i ? side : w - side, h * 0.2); c.scale(ts, ts); c.globalAlpha = 0.24; c.fillStyle = '#ffffff'; c.fillText(g.native, 0, 0); c.restore(); }
      c.save(); c.translate(x, base); c.scale(s, s); c.translate(-f.homeX, 0); drawParts(c, true); drawFighter(c, f, 1); drawSwipes(c); drawParts(c, false); c.restore();
    });
  },
  /* Pictures that only change with the window: the portraits (a few at a time), the four menu panels, the emblem. */
  paint() {
    if (this.screen === 'select') { this.blank = this.cards.map((el, i) => i); this.portraits(6); }
    if (this.screen === 'menu') this.panels();
  },
  portraits(n) {
    while (n > 0 && this.blank.length) {
      const i = this.blank.shift(), q = sheetOf(this.cards[i].firstElementChild), g = GODS[i]; if (!q) continue; n--; const { c, w, h } = q, high = h > w * 1.6, s = (high ? Math.min(w / 46, h / 128) : g.special ? h / 34 : Math.min(w / 60, h / 52)) * (g.tall || 1), dark = g.evil; c.fillStyle = dark ? dk(g.color, 0.5) : g.color; c.fillRect(0, 0, w, h); rays(c, w / 2, h * 0.55, w * 1.3, 12, dark ? rgba(g.fx[2], 0.42) : rgba('#ffffff', 0.18));
      const v = c.createLinearGradient(0, 0, 0, h); v.addColorStop(0, dark ? 'rgba(10,2,16,.5)' : 'rgba(255,255,255,.16)'); v.addColorStop(1, dark ? rgba(g.fx[1], 0.3) : 'rgba(0,0,0,.16)'); c.fillStyle = v; c.fillRect(0, 0, w, h); if (g.party) courtArt(c, w, h); if (g.squad) { const z = high ? w / 215 : h / 118; for (const [k, a, b] of high ? [[0, 0.24, 0.14], [2, 0.76, 0.14], [1, 0.26, 0.8], [3, 0.76, 0.8]] : [[0, 0.06, 0.62], [1, 0.18, 0.62], [2, 0.3, 0.62], [3, 0.9, 0.62]]) drawGirl(c, k, 'face', w * a, h * b, z, a > 0.5 ? -1 : 1); } drawBust(c, g, false, w * 0.48, h * (high ? 0.28 : g.special ? 0.56 : 0.5), s / g.scale);
    }
  },
  panels() {
    const art = {
      goLocal: (c, w, h) => { figure(c, 'kali', w * 0.79, h * 1.06, h * 0.9, -1, 'flurry', { wind: true }); figure(c, 'zeus', w * 0.4, h * 1.24, h * 1.12, 1, 'slashDown'); },
      goCpu: (c, w, h) => { figure(c, 'mahishasura', w * 0.78, h * 1.26, h * 1.02, -1, 'slashSide'); figure(c, 'hades', w * 0.38, h * 1.42, h * 1.2, 1, 'slashSide'); },
      goGuide: (c, w, h) => { figure(c, 'ganesha', w * 0.52, h * 1.42, h * 1.16, 1, 'bash'); },
      goOnline: (c, w, h) => { figure(c, 'indra', w * 0.84, h * 1.02, h * 0.82, -1, 'thrustUp'); figure(c, 'poseidon', w * 0.38, h * 1.32, h * 1.1, 1, 'thrustUp'); }
    };
    all('.tile').forEach(el => {
      const q = sheetOf(el.querySelector('canvas'), 'tile', 1.5); if (!q) return; const { c, w, h } = q, col = getComputedStyle(el).getPropertyValue('--c').trim(); c.lineJoin = c.lineCap = 'round'; c.fillStyle = col; c.fillRect(0, 0, w, h);
      rays(c, w * 0.5, h * 0.7, Math.hypot(w, h), 18, 'rgba(255,255,255,.13)', 0.1); c.fillStyle = rgba(INK, 0.16); for (let y = 0; y < h; y += 13) for (let x = (y / 13) % 2 ? 6.5 : 0; x < w; x += 13) { const r = 4.6 * clamp((y / h) * 1.5 - 0.5, 0, 1); if (r > 0.4) { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); } }
      const slim = innerWidth < innerHeight; if (slim) { c.save(); c.translate(w * 0.34, 0); art[el.id](c, w * 0.72, h); c.restore(); } else art[el.id](c, w, h);
      const v = c.createLinearGradient(0, h * 0.35, 0, h); v.addColorStop(0, rgba(INK, 0)); v.addColorStop(1, rgba(INK, 0.55)); if (el.id !== 'goCpu' || slim) { c.fillStyle = v; c.fillRect(0, 0, w, h); }
    });
    const e = sheetOf($('emblem')); if (e) drawEmblem(e.c, e.w / 2, e.h / 2, e.w * 0.485);
  }
};

/* ---- canvas size: fills the window, stays between 5:4 and 2.35:1 during a match ---- */
function resize() {
  const W = Math.max(1, innerWidth), H = Math.max(1, innerHeight), game = UI.screen === 'game' || UI.screen === 'results', asp = game ? clamp(W / H, 1.25, 2.35) : W / H;
  let cw = W, ch = W / asp; if (ch > H) { ch = H; cw = H * asp; }
  const want = Math.min(2, window.devicePixelRatio || 1) * VIEW.quality, cap = Math.sqrt(3.4e6 / (cw * ch)), d = Math.max(0.5, Math.min(want, cap));
  canvas.width = Math.round(cw * d); canvas.height = Math.round(ch * d); canvas.style.width = cw + 'px'; canvas.style.height = ch + 'px';
  canvas.style.left = (W - cw) / 2 + 'px'; canvas.style.top = (H > W && (UI.screen === 'results' || document.body.classList.contains('touch')) ? 0 : (H - ch) / 2) + 'px';
  VIEW.w = VIEW.h * asp; VIEW.k = canvas.height / VIEW.h; UI.dirty = true; if (UI.screen === 'select' && UI.previews.length) UI.refresh();
  Scene.D = clamp(VIEW.k * 1.6, 1.4, document.body.classList.contains('touch') ? 2 : 3); if (game && Scene.at >= 0) Scene.use(Scene.at);
  UI.chatShown(); UI.paint();
}

/* ---- keyboard ---- */
/* Online, both sets of keys steer your own god, and the buttons travel through the rollback code. */
const press = (i, a) => (Online.on ? Online.press(a) : pads[UI.mode === 'cpu' ? 0 : i].press(a));
const release = (i, a) => (Online.on ? Online.release(a) : pads[UI.mode === 'cpu' ? 0 : i].release(a));
const isDown = a => !!(Online.on ? Online.holds(a) : pads[0].h[a]);
addEventListener('keydown', e => {
  const code = codeOf(e);
  if (e.target === $('codeIn')) { if (code === 'Escape') UI.toMenu(); return; }
  /* typing a room code works without clicking the box first */
  if (UI.screen === 'online' && Online.state === 'off' && !e.ctrlKey && !e.metaKey && !e.altKey && /^[a-z]$/i.test(e.key)) { $('codeIn').focus(); return; }
  if (/^Arrow|^Space$/.test(code)) e.preventDefault();
  if (e.ctrlKey || e.metaKey || e.altKey || e.key === 'Shift' || e.key === 'Tab') return;
  Sound.unlock();
  if (Online.on && /^Digit[1-6]$/.test(code) && !e.repeat) Online.say(+code[5] - 1);
  if (KEYMAP[code] || code === 'Enter' || code === 'Space' || code === 'Escape' || UI.screen === 'title') e.preventDefault();
  if (KEYMAP[code]) Joy.used[UI.mode === 'local' ? KEYMAP[code][0] : Online.on ? Online.me : 0] = false; keyDown(code, e.repeat);
});
/* One key goes down, or the controller button that stands for it. */
function keyDown(code, repeat) {
  if (UI.screen === 'game' && !paused && !UI.covered) { if (code === 'Escape' || code === 'KeyP') return UI.pause(true); const m = KEYMAP[code]; if (m && !repeat) press(m[0], m[1]); return; }
  if (UI.screen === 'select') UI.selectKey(code, repeat); else UI.menuKey(code, repeat);
}
const keyUp = code => { const m = KEYMAP[code]; if (m && UI.screen === 'game') release(m[0], m[1]); };
addEventListener('keyup', e => {
  const code = codeOf(e); if (/^Arrow|^Space$/.test(code)) e.preventDefault(); keyUp(code);
  /* macOS swallows key releases while Command is held, so let go of everything. */
  if (e.key === 'Meta' && Online.on) Online.letGo(); else if (e.key === 'Meta') pads.forEach((p, i) => { if (!G.cpu[i]) p.reset(); });
});
const leave = () => { if (Online.on) Online.letGo(); else if (UI.screen === 'game' && !paused && G.phase !== 'over') UI.pause(true); };
addEventListener('blur', leave); document.addEventListener('visibilitychange', () => { if (document.hidden) leave(); });
addEventListener('pointerdown', e => { Sound.unlock(); if (e.pointerType === 'touch' && !document.body.classList.contains('touch')) { document.body.classList.add('touch'); resize(); } });
addEventListener('resize', resize); addEventListener('orientationchange', resize); addEventListener('contextmenu', e => { if (UI.screen === 'game') e.preventDefault(); });

/* ---- game controllers ----
   A controller presses the keys of a player. Stick or cross: move. A: attack, B: special, X or Y: jump, shoulders: shield,
   Start: pause. With one controller a match on this computer is keyboard against controller. */
const Joy = {
  used: [false, false], held: [],
  codes: [0, 1].map(i => Object.fromEntries(Object.entries(KEYMAP).filter(q => q[1][0] === i).map(([k, q]) => [q[1], k]))),
  poll(now) {
    if (!navigator.getGamepads) return; let list = []; try { list = Array.from(navigator.getGamepads() || []).filter(p => p && p.connected && p.buttons.length > 3); } catch (e) { return; }
    for (let n = 0; n < Math.max(list.length, this.held.length); n++) {
      const p = list[n], was = this.held[n] || (this.held[n] = {}), i = UI.mode === 'local' && (n > 0 || list.length === 1) ? 1 : 0, b = k => !!(p && p.buttons[k] && (p.buttons[k].pressed || p.buttons[k].value > 0.5)), x = (p && p.axes[0]) || 0, y = (p && p.axes[1]) || 0, playing = UI.screen === 'game' && !paused && !UI.covered;
      const is = { left: x < -0.45 || b(14), right: x > 0.45 || b(15), up: y < -0.55 || b(12) || (playing && (b(2) || b(3))), down: y > 0.55 || b(13), atk: b(0), spc: playing && b(1), shd: playing && (b(4) || b(5) || b(6) || b(7)), back: b(9) || (!playing && b(1)), more: !playing && b(3) };
      for (const a in is) {
        const code = a === 'back' ? 'Escape' : a === 'more' ? 'KeyE' : this.codes[i][a], q = was[a];
        if (is[a] && !q) { was[a] = { code, at: now + 380 }; this.used[Online.on ? Online.me : i] = true; Sound.unlock(); keyDown(code, false); }
        else if (!is[a] && q) { was[a] = null; keyUp(q.code); }
        else if (is[a] && !playing && now > q.at && /left|right|up|down/.test(a)) { q.at = now + 140; keyDown(code, true); }
      }
    }
    this.held.length = list.length;
  }
};
addEventListener('gamepadconnected', () => { if (!Online.live) UI.toast('Controller connected.'); });

/* ---- touch: a thumb stick and four buttons drive player 1 ---- */
(() => {
  const stick = $('stick'), nub = $('nub'); let id = null;
  const set = (a, on) => { if (on !== isDown(a)) (on ? press : release)(0, a); };
  const move = e => { const r = stick.getBoundingClientRect(), dx = e.clientX - (r.left + 90), dy = e.clientY - (r.bottom - 90), m = Math.hypot(dx, dy) || 1, k = Math.min(1, 44 / m); nub.style.transform = `translate(${dx * k}px, ${dy * k}px)`; set('left', dx < -16); set('right', dx > 16); set('down', dy > 30 && dy > Math.abs(dx) * 0.6); set('up', dy < -34 && -dy > Math.abs(dx) * 1.1); };
  const end = e => { if (e.pointerId !== id) return; id = null; nub.style.transform = ''; for (const a of ['left', 'right', 'up', 'down']) set(a, false); };
  stick.addEventListener('pointerdown', e => { e.preventDefault(); id = e.pointerId; try { stick.setPointerCapture(id); } catch (err) { /* pointer already gone */ } move(e); }); stick.addEventListener('pointermove', e => { if (e.pointerId === id) move(e); }); stick.addEventListener('pointerup', end); stick.addEventListener('pointercancel', end);
  all('.tb').forEach(b => { const keys = b.dataset.a.split(' '), up = () => { b.classList.remove('down'); for (const a of keys) release(0, a); }; b.addEventListener('pointerdown', e => { e.preventDefault(); b.classList.add('down'); for (const a of keys) { if (isDown(a)) release(0, a); press(0, a); } }); for (const t of ['pointerup', 'pointercancel', 'pointerleave']) b.addEventListener(t, up); });
})();

/* ---- main loop: fixed 60 Hz simulation, rendering interpolated between steps ---- */
const STEP = 1000 / 60;
let lastTime = 0, acc = 0;
/* If the machine cannot keep up, first draw the background more cheaply, then trade resolution for speed. If that does
   not help (a browser capped at 30 fps to save battery, say) put the better picture back and stop trying. */
const pace = { sum: 0, n: 0, before: 0, q: 1, lite: false, stop: false };
function adapt(ms) {
  if (pace.stop || ms > 200) return;
  pace.sum += ms; if (++pace.n < 45) return;
  const avg = pace.sum / pace.n; pace.sum = pace.n = 0;
  if (pace.before && avg > pace.before * 0.93) { VIEW.quality = pace.q; VIEW.lite = pace.lite; pace.stop = true; return resize(); }
  pace.before = 0;
  if (avg < 20.5 || (VIEW.lite && VIEW.quality <= 0.5)) return;
  pace.before = avg; pace.q = VIEW.quality; pace.lite = VIEW.lite; if (!VIEW.lite) { VIEW.lite = true; return; } VIEW.quality = Math.max(0.5, VIEW.quality * 0.75); resize();
}
function loop(now) {
  requestAnimationFrame(loop);
  const raw = now - lastTime, dt = clamp(raw, 0, 100); lastTime = now; Online.tick(); Joy.poll(now);
  const inMatch = UI.screen === 'game' || UI.screen === 'results';
  if (inMatch && paused && !UI.dirty) { acc = 0; return; }
  if (Online.live) Online.advance(dt, performance.now());
  else if (!(inMatch && paused)) { acc += dt * (inMatch ? G.slow : 1); let n = 0; while (acc >= STEP) { if (inMatch) step(); else UI.tick(); acc -= STEP; if (++n > 5) { acc = 0; break; } } }
  UI.dirty = false; if (UI.screen === 'game') Sound.edge(G.phase === 'fight' && G.f.some(f => f.stocks === 1));
  if (UI.screen === 'game' || UI.screen === 'results') { adapt(raw); render(clamp(acc / STEP, 0, 1)); } else if (UI.screen === 'select') UI.drawSelect(); else if (UI.screen !== 'menu') UI.drawTitle();
}
if (matchMedia('(hover: none) and (pointer: coarse)').matches) document.body.classList.add('touch');
UI.init();
if (document.fonts && document.fonts.load) Promise.all(['900 40px Cinzel', '700 40px Teko', '700 40px Native'].map((f, i) => document.fonts.load(f, i === 2 ? GODS.map(g => g.native).join('') : 'A'))).then(() => { portraits.clear(); UI.dirty = true; UI.sync(); }).catch(() => {});
requestAnimationFrame(t => { lastTime = t; loop(t); });
