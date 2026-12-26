/* ============================================================================
   16. ONLINE PLAY
   Both computers run the whole match and send each other nothing but buttons. Your own buttons act at
   once; the rival is guessed to keep holding theirs. When the real buttons arrive and the guess was
   wrong, the match jumps back to that frame and replays up to now before the next picture is drawn.
   ========================================================================== */
const PROTOCOL = 10;   /* raise this whenever a rule of the match changes, so that mixed versions refuse to pair */
const AHEAD = 28;     /* frames a computer may run on guesses before it has to wait: a hiccup of the line stays shorter than this */
const RING = AHEAD + 2;
const STATE = ['t', 'frame', 'freeze', 'shake', 'slow', 'phase', 'pt', 'winner', 'boltFlash', 'sudden', 'cut', 'cutI', 'drop'];
const EFFECTS = ['parts', 'swipes', 'beams', 'words'];
const dup = o => (o ? { ...o } : o);

/* ---- a copy of the whole match, to go back to ----
   Fighters keep their identity because everything points at them; projectiles and particles are rebuilt.
   `share` keeps an object that several owners hold (one Tandava flame trail) shared in the copy too. */
function sharer() { const known = new Map(); return g => { let c = known.get(g); if (!c) known.set(g, (c = { ...g })); return c; }; }
function dupFighter(f, share) {
  const c = { ...f, stats: { ...f.stats }, seen: new Set(f.seen), sp: { ...f.sp }, ghosts: f.ghosts.map(dup) };
  if (c.sp.group) c.sp.group = share(c.sp.group);
  return c;
}
function dupEnt(e, share) {
  const c = Object.assign(Object.create(Object.getPrototypeOf(e)), e); c.seen = new Map(e.seen);
  if (c.group) c.group = share(c.group);
  return c;
}
function saveMatch() {
  const share = sharer(), g = {}; for (const k of STATE) g[k] = G[k];
  return {
    g, f: G.f.map(f => dupFighter(f, share)), ents: G.ents.map(e => dupEnt(e, share)), cam: dup(G.cam), focus: dup(G.focus), word: dup(G.word),
    pads: pads.map(p => ({ h: { ...p.h }, b: { ...p.b }, lastX: p.lastX })), serial: [atkSerial, hitSerial], fx: EFFECTS.map(k => FX[k].map(dup))
  };
}
function loadMatch(s) {
  const share = sharer(); Object.assign(G, s.g);
  G.f.forEach((f, i) => Object.assign(f, dupFighter(s.f[i], share))); G.ents = s.ents.map(e => dupEnt(e, share));
  Object.assign(G.cam, s.cam); G.focus = dup(s.focus); G.word = dup(s.word); [atkSerial, hitSerial] = s.serial;
  pads.forEach((p, i) => { Object.assign(p.h, s.pads[i].h); Object.assign(p.b, s.pads[i].b); p.lastX = s.pads[i].lastX; });
  EFFECTS.forEach((k, i) => { FX[k] = s.fx[i].map(dup); });
}
/* Fingerprint of everything that decides the match. Both computers must get the same one for the same frame. */
const F64 = new Float64Array(1), U32 = new Uint32Array(F64.buffer);
function fingerprint() {
  let h = 2166136261; const add = v => { F64[0] = v; h = Math.imul(h ^ U32[0], 16777619); h = Math.imul(h ^ U32[1], 16777619); };
  add(G.t); add(G.drop); add(G.freeze); add(G.pt); add(G.ents.length);
  for (const f of G.f) { for (const v of [f.x, f.y, f.vx, f.vy, f.kx, f.ky, f.dmg, f.stocks, f.f, f.dir, f.shield, f.c0, f.c1, f.c2, f.c3, f.ult, f.form, f.slot, f.charge, f.poison, f.slowed, f.swift, f.rage, f.iron, f.veil, f.bind, f.grip, f.at, f.inv, f.stun, f.jumps, f.state.length, f.state.charCodeAt(0)]) add(v); }
  for (const e of G.ents) { add(e.x); add(e.y); add(e.f); }
  return h >>> 0;
}
/* Repeatable random numbers: sparks and dust must look the same when their frame is replayed. */
function seeded(n) {
  let a = Math.imul(n + 1, 0x9e3779b1) | 0;
  return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

const Roll = {
  n: 0, got: -1, me: 0, delay: 3, mine: [], theirs: [], used: [], ring: [], sums: new Map(), heard: {}, busy: false, now: 0, undone: 0,
  slip: [{ x: 0, y: 0 }, { x: 0, y: 0 }],
  start(me, delay) {
    this.n = 0; this.got = -1; this.me = me; this.delay = delay; this.mine = new Array(delay).fill(0); this.theirs = []; this.used = []; this.ring = [];
    this.sums.clear(); this.heard = {}; this.busy = false; this.undone = 0; this.level();
  },
  level() { for (const s of this.slip) s.x = s.y = 0; },
  /* Simulates frame n with the best buttons known for it. */
  frame(n, keep) {
    this.now = n; if (keep) this.ring[n % RING] = saveMatch();
    if (n % 60 === 0) this.sums.set(n, fingerprint());
    const guess = n <= this.got ? this.theirs[n] : this.got >= 0 ? this.theirs[this.got] : 0; this.used[n] = guess;
    pads.forEach((p, i) => { const m = i === this.me ? this.mine[n] : guess; ACTIONS.forEach((a, k) => { const on = (m >> k) & 1; if (on && !p.h[a]) p.press(a); else if (!on && p.h[a]) p.release(a); }); });
    rand = seeded(n); step(); rand = Math.random;
  },
  full() { return this.n - this.got > AHEAD; },
  /* The delay may change during a match. A longer one repeats the newest buttons, a shorter one first uses up what is already there. */
  wants() { return this.mine.length <= this.n + this.delay; },
  advance(mask) {
    while (this.wants()) this.mine.push(mask); Scene.tick(); this.frame(this.n, true); this.n++;
    for (const s of this.slip) { s.x *= 0.82; s.y *= 0.82; if (Math.abs(s.x) + Math.abs(s.y) < 0.4) s.x = s.y = 0; }
  },
  /* The rival's real buttons from frame `at` on. A wrong guess sends the match back to the first bad frame. */
  take(at, list) {
    let bad = -1;
    for (let i = 0; i < list.length; i++) { const n = at + i; if (n !== this.got + 1) continue; this.theirs[n] = list[i]; this.got = n; if (bad < 0 && n < this.n && this.used[n] !== list[i]) bad = n; }
    if (bad >= 0) this.replay(bad);
  },
  replay(from) {
    const was = G.f.map(f => [f.x, f.y, f.stocks]); this.busy = true; this.undone = Math.max(this.undone, this.n - from); loadMatch(this.ring[from % RING]);
    for (let k = from; k < this.n; k++) this.frame(k, k > from);
    this.busy = false;
    /* let a corrected fighter glide to the right place instead of jumping there */
    G.f.forEach((f, i) => { const s = this.slip[i], dx = was[i][0] - f.x, dy = was[i][1] - f.y; if (f.stocks !== was[i][2] || Math.abs(dx) + Math.abs(dy) > 160) s.x = s.y = 0; else { s.x = clamp(s.x + dx, -90, 90); s.y = clamp(s.y + dy, -90, 90); } });
  },
  /* During a replay, sounds that were already heard a moment ago stay silent. */
  silent(name) { const last = this.heard[name]; if (this.busy && last !== undefined && Math.abs(last - this.now) <= 4) return true; this.heard[name] = this.now; return false; },
  /* The newest fingerprint that no late button can change any more. */
  proof() { const n = Math.floor(Math.min(this.got + 1, this.n - 1) / 60) * 60; return this.sums.has(n) ? [n, this.sums.get(n)] : null; }
};

/* ---- messages. Each one holds the sender's full current state, so a lost message never matters. ---- */
const CODE = /^[BCDFGHJ-NP-TV-XZ]{4}$/, ID = /^[a-z0-9]{10}$/;   /* no vowels, so a room code never spells anything */
const uid = (n = 10, set = 'abcdefghijklmnopqrstuvwxyz0123456789') => Array.from({ length: n }, () => set[Math.floor(Math.random() * set.length)]).join('');
const whole = (v, lo, hi) => Number.isInteger(v) && v >= lo && v <= hi;
const couple = (a, lo, hi) => Array.isArray(a) && a.length === 2 && a.every(v => typeof v === 'number' && v >= lo && v <= hi);
const CHAT = ['Good luck!', 'Nice one!', 'Whoops!', 'Good game!', 'One more?', 'Haha!'];
const packKeys = list => list.map(v => (v < 16 ? '0' : '') + v.toString(16)).join('');
const unpackKeys = s => (s.match(/../g) || []).map(h => parseInt(h, 16));
/* Nothing that arrives from another computer is used before it has passed these checks. */
function readMessage(m) {
  if (!m || typeof m !== 'object' || typeof m.k !== 'string' || !CODE.test(m.k) || !whole(m.v, 1, 1e6) || (m.r !== 'h' && m.r !== 'g')) return null;
  if (m.v !== PROTOCOL) return { v: m.v, k: m.k, r: m.r };
  const time = v => typeof v === 'number' && v >= 0 && v < 1e13;
  if (typeof m.id !== 'string' || !ID.test(m.id) || typeof m.to !== 'string' || (m.to && !ID.test(m.to)) || typeof m.u !== 'string' || !ID.test(m.u) || !couple(m.t, 0, 999) || !m.t.every(Number.isInteger) || !whole(m.d, 0, ARENAS.length)) return null;
  if (!whole(m.n, 0, 1e6) || !whole(m.c, 0, GODS.length - 1) || !time(m.p) || !time(m.e) || !time(m.h) || !['', 'again', 'gods'].includes(m.w)) return null;
  if (m.r === 'h' && m.n > 0 && m.s !== 'select' && !(m.s === 'play' && couple(m.g, 0, GODS.length - 1) && m.g.every(Number.isInteger) && whole(m.o, 0, ARENAS.length - 1) && (m.y === undefined || (Array.isArray(m.y) && couple(m.y[0], 1, MOST) && m.y[0].every(Number.isInteger) && couple(m.y[1], 0, 999) && couple(m.y[2], 0, 100))))) return null;
  if (m.r === 'h' && !(couple(m.ru, 0, MOST) && whole(m.ru[0], 1, MOST) && whole(m.ru[1], 0, 1))) return null;
  if (m.ch !== undefined && !(Array.isArray(m.ch) && m.ch.length === 2 && whole(m.ch[0], 1, 1e6) && whole(m.ch[1], 0, CHAT.length - 1))) return null;
  if (m.f !== undefined && !(whole(m.f, 0, 1e7) && whole(m.q, -1, 1e7) && whole(m.i, 0, 1e7) && typeof m.b === 'string' && m.b.length < 1000 && /^([0-7][0-9a-f])*$/.test(m.b) && (m.a === null || (typeof m.a === 'number' && Math.abs(m.a) < 1e4)) && (m.z === null || couple(m.z, 0, 4294967295)))) return null;
  return m;
}

/* ---- ways to reach another player ----
   A link offers inbox() for new messages, send(message), open(), alive() and close(). */

/* Inside Claude, everybody who has the page open shares a room, and each page shows the others one small note. */
function roomLink(room, code) {
  const seen = new Map(), stop = room.onPeers(() => Online.nudge()); let missing = 0;
  return {
    open: () => true, via: () => 'shared page',
    inbox() { const out = []; for (const p of room.peers()) { const m = !p.sameTab && p.presence && p.presence.m; if (!m || m.k !== code || seen.get(p.peer) === m) continue; seen.set(p.peer, m); out.push(m); } return out; },
    send(m) { Promise.resolve(room.presence({ m })).catch(() => {}); },
    alive(mate, now) { if (room.peers().some(p => !p.sameTab && p.presence && p.presence.m && p.presence.m.id === mate)) missing = 0; else if (!missing) missing = now; return !missing || now - missing < 5000; },
    close(last, now) { if (typeof stop === 'function') stop(); if (last) this.send(last); setTimeout(() => { if (!Online.link) this.send(null); }, last && !now ? 900 : 0); }
  };
}
/* Anywhere else, five free public services are tried at once, and any single one of them is enough.
   `server` introduces the two browsers, which then talk directly. That is the quickest route, but many networks
   do not allow it. The relays pass small notes between any two web pages, so they work almost everywhere. */
const WIRE = {
  server: 'wss://0.peerjs.com/peerjs',
  ice: [{ urls: ['stun:stun.l.google.com:19302', 'stun:stun.cloudflare.com:3478'] }, { urls: ['turn:eu-0.turn.peerjs.com:3478', 'turn:us-0.turn.peerjs.com:3478', 'turn:us-0.turn.peerjs.com:3478?transport=tcp'], username: 'peerjs', credential: 'peerjsp' }],
  relays: [['wss://broker.emqx.io:8084/mqtt'], ['wss://broker.hivemq.com:8884/mqtt'], ['wss://test.mosquitto.org:8081/mqtt'], ['wss://public.cloud.shiftr.io/', 'public']]
};
/* Route 1: a direct WebRTC line, set up through the PeerJS matchmaking server. */
function directRoute(code, host, taken) {
  const inbox = [], door = 'coth-' + code, name = host ? door : `${door}-${Online.id}`, token = uid();
  let ws = null, pc = null, ch = null, far = host ? '' : door, early = [], ready = false, over = false, opened = false, tries = 0, giveUp = 0, callAt = 0, rings = 0, why = '';
  const tell = (type, payload, dst = far) => { if (ws && ws.readyState === 1) ws.send(JSON.stringify({ type, payload, dst })); };
  const hang = () => { clearInterval(beat); clearTimeout(giveUp); if (ws) { ws.onclose = ws.onerror = ws.onmessage = null; ws.close(); ws = null; } };
  const end = reason => { if (over) return; over = true; why = reason; hang(); if (pc) pc.close(); if (reason === 'taken') taken(); };
  const beat = setInterval(() => tell('HEARTBEAT'), 5000);
  /* a guest who vanished half way must not block the room */
  const drop = () => { if (pc) pc.close(); pc = ch = null; early = []; ready = false; clearTimeout(giveUp); if (host && !opened) far = ''; else end(opened ? 'none' : 'route'); };
  const listen = c => {
    ch = c; c.onopen = () => { if (ch !== c) return; opened = true; Online.sentAt = 0; Online.nudge(); clearTimeout(giveUp); setTimeout(hang, 1500); }; c.onclose = () => { if (ch === c) drop(); };
    c.onmessage = e => { if (typeof e.data === 'string' && e.data.length < 4096 && inbox.length < 200) try { inbox.push(JSON.parse(e.data)); } catch (err) { /* not one of ours */ } Online.nudge(); };
  };
  const call = () => {
    const p = (pc = new RTCPeerConnection({ iceServers: WIRE.ice })); giveUp = setTimeout(drop, 20000); callAt = performance.now();
    p.onicecandidate = e => { if (pc === p && e.candidate) tell('CANDIDATE', { candidate: e.candidate.toJSON() }); };
    p.onconnectionstatechange = () => { if (pc === p && p.connectionState === 'failed') drop(); };
    if (host) p.ondatachannel = e => { if (pc === p) listen(e.channel); }; else listen(p.createDataChannel('match', { ordered: false, maxRetransmits: 0 }));
    return p;
  };
  const ring = async () => { const p = call(); await p.setLocalDescription(await p.createOffer()); if (pc === p) tell('OFFER', { type: 'offer', sdp: p.localDescription.sdp }); };
  /* the host of a room that is being reopened may take a few seconds to answer */
  const again = reason => { if (over || opened || !pc) return; if (!Online.back && !Online.mate) return end(reason); const q = pc; if (q.waits) return; q.waits = true; if (++rings > 14) return end(reason); setTimeout(() => { if (over || opened || pc !== q) return; q.close(); pc = ch = null; early = []; ready = false; clearTimeout(giveUp); ring().catch(() => {}); }, 2000); };
  const settle = async (p, desc) => { await p.setRemoteDescription(desc); ready = true; for (const c of early.splice(0)) await p.addIceCandidate(c).catch(() => {}); };
  const hear = async msg => {
    const d = msg.payload || {};
    if (msg.type === 'OPEN') { tries = 0; if (!host && !pc) await ring(); }
    else if (msg.type === 'ID-TAKEN') end('taken');
    else if (msg.type === 'ERROR' || msg.type === 'INVALID-KEY') end('server');
    else if (msg.type === 'EXPIRE') { if (!host) again('none'); }
    else if (msg.type === 'OFFER' && host && typeof d.sdp === 'string') {
      if (pc && !opened && performance.now() - callAt > 4000) drop();   /* an attempt that got nowhere makes way for the next one */
      if (pc || (Online.mate && msg.src !== `${door}-${Online.mate}`)) return tell('ANSWER', { full: true }, msg.src);
      far = msg.src; const p = call();
      try { await settle(p, { type: 'offer', sdp: d.sdp }); await p.setLocalDescription(await p.createAnswer()); if (pc === p) tell('ANSWER', { type: 'answer', sdp: p.localDescription.sdp }); } catch (err) { if (pc === p && !opened) drop(); }
    }
    else if (msg.type === 'LEAVE' && msg.src === far && !opened) { if (host) drop(); else again('none'); }
    else if (msg.type === 'ANSWER' && !host && pc && msg.src === far) { if (d.full) again('full'); else if (typeof d.sdp === 'string') await settle(pc, { type: 'answer', sdp: d.sdp }); }
    else if (msg.type === 'CANDIDATE' && pc && msg.src === far && d.candidate) { if (ready) await pc.addIceCandidate(d.candidate).catch(() => {}); else early.push(d.candidate); }
  };
  const dial = () => {
    ws = new WebSocket(`${WIRE.server}?key=peerjs&id=${name}&token=${token}&version=1.5.4`);
    ws.onmessage = e => { let m = null; try { m = JSON.parse(e.data); } catch (err) { return; } if (m && typeof m === 'object') hear(m).catch(() => { if (!opened) drop(); }); };
    ws.onclose = () => { if (over || opened) return; if (++tries > 4) end('server'); else setTimeout(() => { if (!over && !opened) dial(); }, 700 * tries); };
  };
  dial();
  return {
    why: () => why, inbox: () => inbox.splice(0), ready: () => !over && !!ch && ch.readyState === 'open', open: () => opened ? !over : !!ws && ws.readyState === 1,
    send(m) { if (ch && ch.readyState === 'open' && ch.bufferedAmount < 60000) ch.send(JSON.stringify(m)); },
    /* a phone may cut the line while its owner is in another app, sending the code */
    wake() { if (host && !pc && !over && ws) { ws.onclose = null; ws.close(); dial(); } },
    close(last, now) { over = true; if (!opened && !host) tell('LEAVE', null); if (last) for (let i = 0; i < 4; i++) this.send(last); hang(); const p = pc; if (p && now) p.close(); else if (p) setTimeout(() => p.close(), last ? 400 : 0); }
  };
}
/* Route 2: another direct line, set up by notes through the relays. It steps in when the matchmaking server does not answer or
   when the first line is cut, and it keeps trying for as long as both players are in the room. */
function secondLine(code, host, post) {
  const inbox = []; let pc = null, ch = null, round = 0, note = null, began = -1e9, told = -1e9, rest = 0, fails = 0, over = false;
  const open = () => !!ch && ch.readyState === 'open';
  const drop = () => { const p = pc; pc = ch = note = null; if (p) p.close(); };
  const listen = c => {
    ch = c; c.onopen = () => { if (ch !== c) return; fails = 0; note = null; Online.sentAt = 0; Online.nudge(); }; c.onclose = () => { if (ch === c) { drop(); rest = performance.now() + 1500; } };
    c.onmessage = e => { if (typeof e.data === 'string' && e.data.length < 4096 && inbox.length < 200) try { inbox.push(JSON.parse(e.data)); } catch (err) { /* not one of ours */ } Online.nudge(); };
  };
  const call = () => { const p = (pc = new RTCPeerConnection({ iceServers: WIRE.ice })); began = performance.now(); if (host) p.ondatachannel = e => { if (pc === p) listen(e.channel); }; else listen(p.createDataChannel('match', { ordered: false, maxRetransmits: 0 })); return p; };
  /* one note holds everything, so it waits a moment until this computer knows its own addresses */
  const pack = async (p, line) => {
    if (p.iceGatheringState !== 'complete') await new Promise(ok => { p.onicegatheringstatechange = () => { if (p.iceGatheringState === 'complete') ok(); }; setTimeout(ok, 1500); });
    if (pc !== p || open()) return; const sdp = p.localDescription.sdp.split('\r\n').filter(l => !/^a=candidate:.* tcptype /.test(l)).join('\r\n');
    note = { line, k: code, id: Online.id, to: Online.mate, s: round, sdp }; told = performance.now(); post(note);
  };
  return {
    inbox: () => inbox.splice(0), ready: open, open, wake() {},
    send(m) { if (open() && ch.bufferedAmount < 60000) ch.send(JSON.stringify(m)); },
    /* The guest calls, again and again if it has to; the host only answers. */
    tick(now) {
      if (over || host || open()) return;
      if (pc && now - began > 12000) { drop(); rest = now + Math.min(30000, 3000 * 2 ** fails++); }
      if (pc) { if (note && now - told > 1500) { told = now; post(note); } return; }
      if (now < rest) return;
      round++; const p = call(); (async () => { await p.setLocalDescription(await p.createOffer()); await pack(p, 'offer'); })().catch(() => { if (pc === p) drop(); rest = performance.now() + 10000; });
    },
    hear(m) {
      if (over || m.k !== code || !Online.mate || m.id !== Online.mate || m.to !== Online.id || !whole(m.s, 1, 1e6) || typeof m.sdp !== 'string' || m.sdp.length > 3800 || m.line !== (host ? 'offer' : 'answer')) return;
      if (!host) { if (pc && m.s === round && pc.signalingState === 'have-local-offer') { note = null; pc.setRemoteDescription({ type: 'answer', sdp: m.sdp }).catch(() => {}); } return; }
      if (m.s < round) return; if (m.s === round) { if (note && performance.now() - told > 700) { told = performance.now(); post(note); } return; }
      drop(); round = m.s; const p = call(); (async () => { await p.setRemoteDescription({ type: 'offer', sdp: m.sdp }); await p.setLocalDescription(await p.createAnswer()); await pack(p, 'answer'); })().catch(() => { if (pc === p) drop(); });
    },
    close(last, now) { over = true; if (last) for (let i = 0; i < 4; i++) this.send(last); const p = pc; if (p && now) p.close(); else if (p) setTimeout(() => p.close(), last ? 400 : 0); }
  };
}
/* Routes 3 to 6: a relay. It speaks MQTT 3.1.1, and this is all of it that the game needs. */
function relayRoute([url, user], code, host) {
  const inbox = [], enc = new TextEncoder(), dec = new TextDecoder(), topic = side => `clash-of-the-heavens/${code}/${side}`;
  let ws = null, rest = new Uint8Array(0), up = false, over = false, tries = 0, timer = 0, wide = false;
  const str = s => { const b = enc.encode(s); return [b.length >> 8, b.length & 255, ...b]; };
  const put = (type, body) => { const head = [type]; let n = body.length; do { head.push((n & 127) | (n > 127 ? 128 : 0)); n >>= 7; } while (n); if (ws && ws.readyState === 1) ws.send(new Uint8Array([...head, ...body])); };
  const take = (type, body) => {
    if (type === 2) { if (body[1] === 0) put(0x82, [0, 1, ...str(topic(host ? 'guest' : 'host')), 0, ...((wide = host && !!Online.back) ? [...str(topic('host')), 0] : [])]); else ws.close(); }   /* a room opened a second time also listens for a second host */
    else if (type === 9) { up = body[2] < 3; tries = 0; Online.sentAt = 0; Online.nudge(); }
    else if (type === 3) { if (body.length < 4096 && inbox.length < 200) try { inbox.push(JSON.parse(dec.decode(body.subarray(2 + ((body[0] << 8) | body[1]))))); } catch (e) { /* not one of ours */ } Online.nudge(); }
  };
  const hang = () => { clearTimeout(timer); up = false; if (ws) { ws.onopen = ws.onclose = ws.onmessage = null; ws.close(); ws = null; } };
  const dial = () => {
    rest = new Uint8Array(0); ws = new WebSocket(url, 'mqtt'); ws.binaryType = 'arraybuffer';
    ws.onopen = () => put(0x10, [...str('MQTT'), 4, user ? 0xc2 : 2, 0, 120, ...str('coth' + uid(16)), ...(user ? [...str(user), ...str(user)] : [])]);
    /* packets may arrive in pieces, or several at once */
    ws.onmessage = e => {
      const all = new Uint8Array(rest.length + e.data.byteLength); all.set(rest); all.set(new Uint8Array(e.data), rest.length); let at = 0;
      while (at < all.length) {
        let size = 0, k = at + 1, shift = 0, more = true; while (more && k < all.length && shift < 28) { size |= (all[k] & 127) << shift; shift += 7; more = all[k++] > 127; }
        if (size > 65536 || (more && shift > 27)) return ws.close();
        if (more || k + size > all.length) break;
        take(all[at] >> 4, all.subarray(k, k + size)); at = k + size;
      }
      rest = all.slice(at);
    };
    ws.onclose = () => { up = false; timer = setTimeout(dial, Math.min(8000, 1000 * 2 ** tries++)); };
  };
  const beat = setInterval(() => put(0xc0, []), 40000);
  dial();
  return {
    inbox: () => inbox.splice(0), ready: () => up, open: () => up,
    send(m) { if (wide && Online.state === 'up') { wide = false; put(0xa2, [0, 2, ...str(topic('host'))]); } if (ws && ws.bufferedAmount < 8000) put(0x30, [...str(topic(host ? 'host' : 'guest')), ...enc.encode(JSON.stringify(m))]); },
    wake() { if (!up && !over) { hang(); dial(); } },
    close(last) { over = true; if (last && up) this.send(last); put(0xe0, []); clearInterval(beat); hang(); }
  };
}
/* All routes together. Every message says when it was sent, so the quickest route is easy to tell. A direct line carries the
   buttons whenever there is one. Without it the two best relays both carry them, so that a hiccup of one does not stop the
   match, and the others only keep in touch, ready to take over. */
function netLink(code, host, taken) {
  const rtc = !!window.RTCPeerConnection, direct = rtc ? directRoute(code, host, taken) : null, relays = WIRE.relays.map(r => relayRoute(r, code, host));
  const second = rtc ? secondLine(code, host, m => { for (const r of relays) if (r.ready()) r.send(m); }) : null, lines = rtc ? [direct, second] : [], routes = [...lines, ...relays];
  for (const r of routes) { r.seen = r.sent = -1e9; r.lag = r.wild = 0; }
  let lead = null, wing = null, listening = 0; const fresh = (r, now, ms) => !!r && r.ready() && now - r.seen < ms, cost = r => r.lag + 2 * r.wild;
  return {
    routes: rtc ? [direct, ...relays] : relays, open: () => routes.some(r => r.open()), alive: () => true, via: () => (lead && lines.includes(lead) ? 'direct' : 'relay'),
    inbox() {
      const now = performance.now(), out = [];
      for (const r of routes) for (const m of r.inbox()) {
        if (m && m.id === Online.id) continue; if (m && typeof m.line === 'string') { if (second) second.hear(m); continue; }
        out.push(m); if (!m || typeof m.p !== 'number') continue; const lag = now - m.p; if (now - r.seen > 5000) { r.lag = lag; r.wild = 0; } else { r.wild = lerp(r.wild, Math.abs(lag - r.lag), 0.1); r.lag = lerp(r.lag, lag, 0.15); } r.seen = now;
      }
      return out;
    },
    send(m) {
      const now = performance.now(), lost = Online.state !== 'up' || now - Online.heardAt > 500, line = lines.find(r => fresh(r, now, Online.live ? 1000 : 2500));
      if (second && Online.state === 'up' && now - Online.metAt > 3000 && !lines.some(r => r.ready())) second.tick(now);
      if (line) { lead = line; wing = null; }
      else {
        const best = relays.filter(r => fresh(r, now, 4000)).sort((a, b) => cost(a) - cost(b)); if (best.length && (!best.includes(lead) || cost(best[0]) < cost(lead) - 20)) lead = best[0];
        if (!best.includes(wing) || wing === lead || cost(best.find(r => r !== lead) || wing) < cost(wing) - 20) wing = best.find(r => r !== lead) || null;
      }
      for (const r of routes) {
        const straight = lines.includes(r), pace = straight ? 0 : r === lead || r === wing || lost ? (Online.live ? 45 : 90) : 1000;
        if (!r.ready() || now - r.sent < pace || (r === wing && !lost && now - lead.sent < 20)) continue;   /* the two relays take turns */
        if (Online.state === 'wait' && !straight && now - r.seen > 5000 && !m.x && !(Online.back && now - Online.since < 60000)) continue;   /* an empty room stays silent until somebody knocks */
        r.sent = now; r.send(m);
      }
    },
    /* For a guest: the reason to stop looking, or nothing while there is still hope. */
    stop(now, since) {
      if (Online.mate) return now - since > 30000 ? 'route' : '';
      if (!relays.some(r => r.ready())) listening = 0; else if (!listening) listening = now;
      const why = direct ? direct.why() : 'server', tired = listening ? now - listening > 8000 : now - since > 12000;
      if (!tired || (!why && now - since < 25000)) return ''; return why && why !== 'server' ? why : listening ? 'none' : 'server';
    },
    wake() { for (const r of routes) r.wake(); },
    close(last, now) { for (const r of routes) r.close(last, now); }
  };
}

const TROUBLE = {
  none: code => `There is no room ${code} right now. Check the code, and that your friend still has it on screen.`,
  full: code => `Room ${code} already has two players.`,
  version: () => 'You and your friend have different versions of the game. Reload the page on both computers.',
  route: () => 'The two computers could not reach each other. Your network may be blocking the game, so try another Wi-Fi or a phone hotspot.',
  server: () => 'None of the game servers answered. Check your internet connection and try again.',
  code: () => 'A room code has 4 letters, like KRTV.',
  inside: () => 'Online play is not available on this page. Sign in to Claude, and ask the owner to share the game with you.',
  old: () => 'This browser cannot play online. Try a current Chrome, Edge, Firefox or Safari.'
};

const REST = 20000;   /* how long the result table stays up online */
const Online = {
  on: false, live: false, state: 'off', host: false, me: 0, code: '', id: '', mate: '', link: null, room: undefined,
  /* who: this browser tab, kept through a reload. rival: the same for the other player. score: rounds won in this room, mine first.
     back: why a room is being opened a second time. openAt: how long a returning player looks for the room before opening it. */
  who: '', rival: '', score: [0, 0], back: '', openAt: 0, overAt: 0,
  stage: { n: 0, kind: '' }, them: null, said: [0, 0], heard: null, says: [null, null], wish: '', hold: 0, ping: 0, ahead: null, rate: 1, acked: -1, gap: 3, tuned: 0, echo: 0, echoAt: 0, heardAt: 0, since: 0, sentAt: 0, metAt: 0, stuckAt: 0, bad: false, ducked: false,

  /* ---- buttons: either set of keys, or the touch controls, steers your own god ---- */
  held: 0, tapped: 0, let: 0, last: 0,
  press(a) { const b = 1 << ACTIONS.indexOf(a); this.held |= b; this.tapped |= b; },
  release(a) { const b = 1 << ACTIONS.indexOf(a); this.held &= ~b; this.let |= b; },
  holds(a) { return (this.held >> ACTIONS.indexOf(a)) & 1; },
  letGo() { this.held = this.tapped = this.let = 0; },
  /* One frame's buttons. A tap shorter than a frame still counts, and so does a second tap right behind it. */
  sample() { const twice = this.tapped & this.let & this.last, m = (this.held | this.tapped) & ~twice; this.tapped = twice; this.let = 0; return (this.last = m); },

  /* ---- opening and closing a room ---- */
  /* Finds out how this page can reach other players. */
  async scout() {
    const c = window.claude; if (this.room !== undefined || !c || typeof c.use !== 'function') return;
    try { this.room = await Promise.race([c.use('room'), new Promise(ok => setTimeout(ok, 20000, null))]); } catch (e) { this.room = null; }
  },
  async start(host, code, o = {}) {
    if (this.state !== 'off') return;
    const id = (this.id = uid()); this.state = host ? 'wait' : 'join'; this.host = host; this.me = host ? 0 : 1; this.code = code || uid(4, 'BCDFGHJKLMNPQRSTVWXZ');
    this.back = o.back || ''; if (!this.who) this.who = this.tab(); this.openAt = o.open ? (this.who < this.rival ? 3000 : 6000) + Math.random() * 1500 : 0; if (!this.back) { this.rival = ''; this.score = [0, 0]; } if (host) this.save();
    const last = GODS.findIndex(g => g.id === store.get('mine', '')); if (last >= 0) UI.cursor[this.me] = last;
    this.mate = ''; this.them = null; this.said = [0, 0]; this.heard = null; this.says = [null, null]; this.stage = { n: 0, kind: '' }; this.wish = ''; this.ping = 0; this.ahead = null; this.echo = this.echoAt = 0; this.sentAt = 0; this.bad = false; this.since = performance.now(); this.letGo(); UI.lobby();
    await this.scout(); if (this.id !== id || this.state === 'off') return;
    this.since = performance.now();
    if (this.room) { if (host && !this.back) while (this.rooms().includes(this.code)) this.code = uid(4, 'BCDFGHJKLMNPQRSTVWXZ'); this.link = roomLink(this.room, this.code); }
    else if (window.claude && window.claude.use) return this.quit('inside');
    else if (!window.WebSocket) return this.quit('old');
    else { const open = () => { const link = (this.link = netLink(this.code, host, () => { if (this.link !== link || this.state !== 'wait') return; if (this.back) return this.reopen(this.back, false, true); link.close(); this.code = uid(4, 'BCDFGHJKLMNPQRSTVWXZ'); this.save(); open(); UI.lobby(); })); }; open(); }
    UI.lobby();
  },
  /* Rooms on this page that still wait for a second player. */
  rooms() { return this.room ? this.room.peers().filter(p => !p.sameTab && p.presence).map(p => readMessage(p.presence.m)).filter(m => m && m.v === PROTOCOL && m.r === 'h' && !m.to).map(m => m.k) : []; },
  shut(bye, now) {
    const link = this.link; this.link = null;
    if (link) link.close(bye && this.mate ? Object.assign(this.compose(performance.now()), { x: 1 }) : null, now);
    this.on = this.live = false; this.state = 'off'; this.mate = ''; this.them = null; this.rate = 1; this.letGo(); Roll.level(); UI.note('');
  },
  leave(now) { this.shut(true, now); },
  /* The room outlives the rival: open it again under the same code. Whoever stays behind is the host from then on. */
  reopen(why, host = this.host, open = false) { const same = this.back === why && this.state !== 'up', code = this.code; this.shut(false); this.start(host, code, { back: why, open }); UI.reopened(why, same); },
  /* Remembered for this tab only, so that reloading the page leads back into the room. */
  tab() { let t = ''; try { t = sessionStorage.getItem('coth-tab') || ''; if (!ID.test(t)) sessionStorage.setItem('coth-tab', (t = uid())); } catch (e) { t = uid(); } return t; },
  save() { try { sessionStorage.setItem('coth-room', JSON.stringify({ c: this.code, r: this.rival, s: this.score, t: Date.now() })); } catch (e) { /* a reload will start at the title then */ } },
  forget() { try { sessionStorage.removeItem('coth-room'); } catch (e) { /* nothing was kept */ } },
  resume() {
    let s = null; try { s = JSON.parse(sessionStorage.getItem('coth-room')); } catch (e) { /* nothing was kept */ }
    if (this.state !== 'off' || !s || !CODE.test(s.c) || !(Date.now() - s.t < 1e7)) return false; const paired = typeof s.r === 'string' && ID.test(s.r);
    UI.toOnline(); this.rival = paired ? s.r : ''; this.score = couple(s.s, 0, 999) && s.s.every(Number.isInteger) ? s.s : [0, 0]; this.start(!paired, s.c, { back: 'reload', open: paired }); return true;
  },
  /* Something ended the session: tell the player why. */
  quit(why) {
    this.forget(); const code = this.code, shown = UI.screen === 'results', all = (this.link && this.link.routes) || [], up = all.filter(r => r.open()).length; this.shut(false);
    UI.trouble(TROUBLE[why](code) + (all.length && (why === 'none' || why === 'route') ? ` (${up} of ${all.length} game servers reached.)` : ''), shown);
  },

  /* ---- one round of talking per picture ---- */
  tick() {
    const link = this.link; if (!link) return;
    const now = performance.now();
    for (const raw of link.inbox()) { this.hear(raw, now); if (this.link !== link) return; }
    if (this.state === 'join' && this.openAt && !this.mate && now - this.since > this.openAt) return this.reopen(this.back, true);
    if (this.state === 'join') { const why = !link.stop ? (now - this.since > (this.mate ? 20000 : 9000) ? 'none' : '') : link.stop(now, this.since); if (why) return this.back ? this.reopen(this.back, false, !!this.openAt) : this.quit(why); }
    if (this.state === 'up') {
      if (UI.screen === 'results') UI.countdown(REST - (now - this.overAt));
      if (now - this.heardAt > 12000 || !link.alive(this.mate, now)) return this.reopen('lost');
      if (this.host) this.direct(now);
    }
    if (this.link === link && now - this.sentAt >= (this.live ? 15 : this.state === 'up' ? 60 : 700)) { this.sentAt = now; link.send(this.compose(now)); }
  },
  compose(now) {
    const s = this.stage, m = { v: PROTOCOL, k: this.code, r: this.host ? 'h' : 'g', id: this.id, to: this.mate, u: this.who, t: this.score, n: s.n, c: UI.cursor[this.me], l: UI.locked[this.me] ? 1 : 0, w: this.wish, d: UI.arena, p: Math.round(now * 10) / 10, e: this.echo, h: this.echo ? Math.round((now - this.echoAt) * 10) / 10 : 0 };
    if (this.host) m.ru = s.kind === 'play' ? s.rules : UI.rules(); if (this.said[0]) m.ch = this.said;
    if (this.host && s.n) { m.s = s.kind; if (s.kind === 'play') { m.g = s.gods; m.o = s.arena; } if (s.carry) m.y = s.carry; }
    if (s.kind === 'play') { const i = this.acked + 1; Object.assign(m, { f: Roll.n, q: Roll.got, i, b: packKeys(Roll.mine.slice(i, i + 480)), a: this.ahead === null ? null : Math.round(this.ahead * 100) / 100, z: Roll.proof() }); if (this.bad) m.j = 1; }
    return m;
  },
  hear(raw, now) {
    const m = readMessage(raw); if (!m || m.k !== this.code) return;
    /* both came back at once and both opened the room: one of them steps back */
    if (!m.x && this.host && m.r === 'h' && this.state === 'wait' && this.back && m.u === this.rival && this.who > m.u) return this.reopen(this.back, false, true);
    if ((m.r === 'h') === this.host) return;
    if (m.v !== PROTOCOL) { if (!this.mate) this.quit('version'); return; }
    /* pairing: the guest answers the host by name, the host answers the first guest, later guests find the room full */
    if (!this.mate) { if (this.host ? m.to !== this.id : m.to && m.to !== this.id) { if (!this.host && !(this.back && now - this.since < 25000)) this.quit('full'); return; } this.mate = m.id; this.echo = this.sentAt = 0; }
    /* the same rival under a new name has reloaded the page: meet again */
    if (m.id !== this.mate) { if (this.state === 'up' && m.u === this.rival && !m.to) this.reopen('back'); return; }
    if (this.state !== 'up') {
      if (m.to !== this.id) { if (m.to) this.quit('full'); return; }
      if (m.u !== this.rival) { this.rival = m.u; this.score = [0, 0]; } if (m.t[0] + m.t[1] > this.score[0] + this.score[1]) this.score = [m.t[1], m.t[0]]; this.save();
      if (this.back) UI.toast(this.back === 'reload' ? 'You are back in the room.' : 'Your rival is back.'); this.back = ''; this.openAt = 0;
      this.state = 'up'; this.on = true; this.heardAt = this.metAt = now; this.sentAt = 0; if (document.hidden) { document.title = 'Your rival is here!'; Sound.play('go'); } if (this.host) this.enter({ n: 1, kind: 'select' });
    }
    if (m.x) return this.reopen('left', true);
    if (m.p <= this.echo) return;   /* a late packet: newer news is already here */
    this.heardAt = now; this.echo = m.p; this.echoAt = now; this.them = m;
    if (m.e) { const trip = now - m.e - m.h; if (trip >= 0 && trip < 5000) this.ping = this.ping ? lerp(this.ping, trip, 0.1) : trip; }
    if (!this.host && m.n > this.stage.n) this.enter({ n: m.n, kind: m.s, gods: m.g, arena: m.o, carry: m.y, rules: m.ru });
    const c = m.ch ? m.ch[0] : 0; if (this.heard !== null && c && c !== this.heard) this.show(1 - this.me, m.ch[1]); this.heard = c;
    if (m.n !== this.stage.n) return;
    if (this.stage.kind === 'select') UI.mirror(1 - this.me, m.c, !!m.l);
    else if (m.f !== undefined) this.follow(m);
    if (UI.screen === 'results') UI.rivalWish(m.w);
  },
  /* A slower connection gets a little more button delay, which means fewer corrections on screen. More than 4 frames would feel like mud. */
  lag() { return clamp(Math.round(this.gap - 5), 2, 4); },
  /* The rival's buttons, how far they have got, and whether both computers still agree. */
  follow(m) {
    if (m.q < Roll.mine.length) this.acked = Math.max(this.acked, m.q);
    if (!this.live) return;
    Roll.take(m.i, unpackKeys(m.b));
    /* gap: frames between pressing a button here and needing it there. The delay follows when the line gets better or worse. */
    this.gap = lerp(this.gap, clamp(m.f - m.q + Roll.delay, 1, 40), 0.03); if (Roll.n - this.tuned > 150) { this.tuned = Roll.n; if (Math.abs(this.gap - 5 - Roll.delay) > 0.8) Roll.delay += Math.sign(this.lag() - Roll.delay); }
    const lead = Roll.n - (m.f + this.ping / 2 / STEP); this.ahead = this.ahead === null ? lead : lerp(this.ahead, lead, 0.08);
    /* the computer that runs ahead slows down a little and the other one catches up; the countdown hides bigger steps */
    const skew = m.a === null ? this.ahead : (this.ahead - m.a) / 2; this.rate = G.phase === 'intro' ? clamp(1 - skew * 0.04, 0.8, 1.2) : clamp(1 - skew * 0.012, 0.93, 1.06);
    if (m.z && Roll.sums.has(m.z[0]) && Roll.got + 1 >= m.z[0] && Roll.n > m.z[0] && Roll.sums.get(m.z[0]) !== m.z[1]) this.bad = true;
  },
  /* The host decides when a round starts and what it is; the guest copies it. */
  direct(now) {
    const t = this.them, s = this.stage; if (!t || t.n !== s.n) { this.hold = 0; return; }
    if (s.kind === 'select') {
      if (!UI.locked[0] || !t.l) this.hold = 0;
      else if (!this.hold) this.hold = now;
      else if (now - this.hold > 800) this.enter({ n: s.n + 1, kind: 'play', gods: [UI.cursor[0], t.c], arena: UI.pickArena(), rules: UI.rules() });
    } else if (this.live) { if (this.wish === 'gods' || t.w === 'gods') this.enter({ n: s.n + 1, kind: 'select' }); else if (this.bad || t.j) this.enter({ n: s.n + 1, kind: 'play', gods: s.gods, arena: s.arena, rules: s.rules, carry: [G.f.map(f => Math.max(1, f.stocks)), G.f.map(f => Math.min(999, f.dmg)), G.f.map(f => f.ult)] }); }
    else if (this.wish === 'again' && t.w === 'again') this.enter({ n: s.n + 1, kind: 'play', gods: s.gods, arena: UI.pickArena(), rules: UI.rules() });
    /* nobody has to press anything to stay: after a while both are back at the gods */
    else if (this.wish === 'gods' || t.w === 'gods' || now - this.overAt > REST) this.enter({ n: s.n + 1, kind: 'select' });
  },
  enter(s) {
    if (s.kind === 'select' && this.live && this.wish !== 'gods') UI.toast('Your rival ended the match.');
    this.stage = s; this.wish = ''; this.hold = 0; this.bad = false; this.live = false; this.letGo(); this.last = 0;
    if (s.kind === 'select') return UI.toSelect('online');
    UI.mode = 'online'; UI.cursor = s.gods.slice(); UI.locked = [true, true]; Sound.play('go'); UI.show('game');
    startMatch({ gods: s.gods.map(i => GODS[i].id), cpu: [null, null], arena: s.arena, carry: s.carry, lives: s.rules[0], items: !!s.rules[1], seed: Array.from(this.code).reduce((a, ch) => (a * 31 + ch.charCodeAt(0)) % 1000003, s.n) });
    this.gap = this.ping / 2 / STEP + 1.5; this.tuned = 0; Roll.start(this.me, this.lag()); this.acked = -1; this.ahead = null; this.rate = 1; this.stuckAt = 0; this.ducked = false; this.live = true; acc = 0;
  },
  /* Pages in the background get no pictures to draw and few timers, but the rival should still hear from them. */
  nudge() { if (document.hidden) this.tick(); },
  /* Quick chat: only the number of a line travels, never any text. */
  say(k) { const now = performance.now(); if (!this.on || !CHAT[k] || (this.says[this.me] && now - this.says[this.me].t < 700)) return; this.said = [this.said[0] + 1, k]; this.sentAt = 0; this.show(this.me, k); },
  show(i, k) { this.says[i] = { text: CHAT[k], t: performance.now() }; Sound.play('ui'); if (UI.screen !== 'game') UI.toast(`${tagOf(i)}: ${CHAT[k]}`); },
  want(wish) { this.wish = wish; this.sentAt = 0; },

  /* Runs the match up to now. Called instead of the plain loop while an online round is on. */
  advance(dt, now) {
    acc += dt * G.slow * this.rate; let k = 0;
    while (acc >= STEP) {
      if (Roll.full()) { acc = STEP; if (!this.stuckAt) this.stuckAt = now; break; }
      this.stuckAt = 0; Roll.advance(Roll.wants() ? this.sample() : 0); acc -= STEP; if (++k > 5) { acc = 0; break; }
      /* by now every button that could change the result has arrived, so both players see the same one */
      if (G.phase === 'over' && G.pt >= 150) { this.live = false; G.slow = 1; pads.forEach(p => p.reset()); Roll.level(); UI.note(''); this.overAt = now; UI.results(); return; }
    }
    const over = G.phase === 'over'; if (over !== this.ducked) Sound.duck((this.ducked = over)); UI.note(this.stuckAt && now - this.stuckAt > 500 ? 'Waiting for your rival' : '');
  }
};
setInterval(() => Online.nudge(), 400);
const TITLE = document.title;
document.addEventListener('visibilitychange', () => { if (document.hidden) return; document.title = TITLE; if (Online.state !== 'off' && Online.link && Online.link.wake) Online.link.wake(); });
/* Closing or leaving the page tells the rival at once. */
addEventListener('pagehide', () => { if (Online.state !== 'off') { Online.leave(true); UI.toMenu(true); } });
addEventListener('pageshow', e => { if (e.persisted) Online.resume(); });
