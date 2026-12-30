(function () {
  'use strict';
  const W = typeof window !== 'undefined' ? window : null, hyp = Math.hypot, cl = (x, a, b) => x < a ? a : x > b ? b : x;
  const LEAD = {"meat_slap_1":16,"meat_slap_2":23,"meat_slap_3":25,"meat_slap_5":16,"meat_slap_6":35,"meat_slap_7":30,"meat_slap_8":47,"hand_grip_1":33,"hand_grip_2":52,"hand_grip_3":30,"hand_grip_4":31,"hand_grip_5":37,"hand_grip_6":21,"hand_grip_7":20,"body_move_1":5373,"body_move_2":9065,"body_move_3":2472,"body_move_5":3418,"body_move_7":13256,"bone_step_1":21,"bone_step_2":25,"bone_step_3":23,"bone_step_4":21,"bone_step_5":23,"bone_step_6":17,"bone_step_7":30,"bone_step_8":21,"slime_drip_1":22,"slime_drip_2":20,"slime_drip_3":28,"slime_drip_4":23,"slime_drip_5":18,"slime_drip_6":27,"slime_drip_7":28,"slime_drip_8":22};
  const TREE = {"stomp_1":27,"stomp_2":32,"stomp_3":33,"stomp_4":31,"stomp_5":30,"stomp_6":47,"stomp_7":34,"stomp_8":30,"landing_1":38,"landing_2":42,"landing_3":31,"landing_4":31,"landing_5":30,"branch_big_1":5356,"branch_big_2":3276,"branch_big_3":15499,"branch_big_4":5332,"branch_big_5":4955,"branch_big_6":3738,"branch_big_7":14245,"branch_big_8":2876,"branch_medium_1":4219,"branch_medium_2":1064,"branch_medium_3":2657,"branch_medium_4":950,"branch_medium_5":1281,"branch_medium_6":2427,"branch_medium_7":1586,"branch_medium_8":6707,"branch_small_1":270,"branch_small_2":254,"branch_small_3":2332,"branch_small_4":260,"branch_small_5":260,"branch_small_6":2812,"branch_small_7":271,"branch_small_8":280,"groan_1":735,"groan_2":1444,"groan_3":401,"groan_4":371,"groan_5":1532,"groan_6":715,"groan_7":1151,"groan_8":879,"crown_1":1131,"crown_2":962,"crown_3":1051,"crown_4":2502,"crown_5":1233,"crown_6":1634,"crown_7":4610,"crown_8":1478}; Object.assign(LEAD, TREE);
  const KINDS = {}; for (const n in LEAD) { const k = n.slice(0, n.lastIndexOf('_')); (KINDS[k] = KINDS[k] || []).push(n); }
  const SET = {
    cap: 6, guard: 3, vol: 1,
    db: { hand_grip: 0, meat_slap: 0, bone_step: 2, slime_drip: 1, body_move: 3, stomp: 4, landing: 3, branch_big: 2, branch_medium: 1, branch_small: 0, groan: 0, crown: 1 },
    ref: { hand_grip: 6, meat_slap: 7, bone_step: 8, slime_drip: 3, body_move: 8, stomp: 14, landing: 16, branch_big: 16, branch_medium: 11, branch_small: 7, groan: 9, crown: 9 },
    gap: { hand_grip: .08, meat_slap: .09, bone_step: 0, slime_drip: .5, body_move: 1.25, stomp: 0, landing: 2, branch_big: .95, branch_medium: .38, branch_small: .8, groan: 2.6, crown: 1.1 },
    file_db: { hand_grip: -20, meat_slap: -17, bone_step: -17, slime_drip: -20, body_move: -17, stomp: -14.0, landing: -12.0, branch_big: -14.5, branch_medium: -17.0, branch_small: -20.0, groan: -18.0, crown: -20.0 },
    drip_m: 6, hear_m: 120,
    ground_other: 3, tree_other: 4,
    surge: { least: .8, over: 1.1, gap: 1.25, fast: 1.5, every: 2.7 } };
  const STEPS = { bone_step: 1, stomp: 1 }, CROWN = { body_move: 1, branch_big: 1, crown: 1 };
  const dull = d => { const far = cl((d - 14) / 25, 0, .75); return far > 0 ? 9000 * (1 - far) + 900 : 0; };
  const TREES = { trees: 1, over: 1, land: 1 }, GROUND = { run: 1, walk: 1 };
  function create(o) {
    o = o || {}; const set = Object.assign({}, SET, o.set || {}), rnd = o.random || Math.random;
    const bag = {}, used = {}, lastKind = {}, win = [], stat = { events: {}, played: {}, dropped: {} };
    let src = null, last = null, lastT = 0, prev = null, fast = 0, slow = 0, under = true, lastBody = -9, lastBig = -9, phase = null, now = 0;
    const count = (t, k) => { t[k] = (t[k] || 0) + 1; };
    function pick(kind) {
      const all = KINDS[kind], free = n => !(now - used[n] < set.guard); let b = bag[kind] || (bag[kind] = []);
      let i = b.findIndex(free);
      if (i < 0) { const more = all.filter(n => b.indexOf(n) < 0); for (let j = more.length - 1; j > 0; j--) { const k = rnd() * (j + 1) | 0, x = more[j]; more[j] = more[k]; more[k] = x; } for (const n of more) b.push(n); i = b.findIndex(free); }
      return i < 0 ? null : b.splice(i, 1)[0];
    }
    function frame(p, ev, place, ear, dt) {
      now += dt || 0; const out = []; if (!p) return out;
      const gy = p.ground === undefined ? (place && place.y || 0) : p.ground, world = q => [-q[0], q[2] + gy, q[1]], C = [], mode = p.mode;
      const bp = p.bar && p.bar.p, bar = bp ? world(bp) : [place.x, gy + 3, place.z];
      const add = (kind, at, db, ev_) => C.push({ kind, at, db: set.db[kind] + db, ev: ev_ });
      if (ev !== src) { src = ev; last = null; lastT = p.t - (dt || 0) - .001; prev = null; fast = slow = 0; phase = null; lastBody = lastBig = -9; }
      if (ev) { let i = ev.length; while (i > 0 && ev[i - 1] !== last && ev[i - 1].t >= lastT) i--;
        for (; i < ev.length; i++) { const e = ev[i], k = e.kind; if (e.t < p.t - .25) continue;   const arm = p.arms && p.arms[e.arm], a = arm && arm.kind, q = e.p || (arm && arm.wrist), at = q ? world(q) : bar;
          if (k === 'grip') { add('hand_grip', at, a === 'brute' ? 2 : a === 'short' ? -3 : 0, e); if (a !== 'short' && TREES[mode]) add('branch_medium', at, a === 'brute' ? 2 : 0, e); if (a === 'brute' || (slow < 1.2 && a === 'long')) add('groan', at, 0, e); }
          else if (k === 'slap') { add('meat_slap', at, a === 'short' ? -5 : 0, e); if (TREES[mode]) add('branch_small', at, 0, e); }
          else if (k === 'step') { add('bone_step', at, GROUND[e.mode] ? 0 : -3, e); if (GROUND[mode]) add('stomp', at, mode === 'run' ? 0 : -5, e); }
          else if (k === 'drip') { if (hyp(at[0] - ear[0], at[2] - ear[2]) < set.drip_m) add('slime_drip', at, 0, e); } }
        if (ev.length) { last = ev[ev.length - 1]; lastT = last.t; } }
      if (bp && prev && p.t > prev.t) { const d = p.t - prev.t, v = hyp(bp[0] - prev.p[0], bp[1] - prev.p[1], bp[2] - prev.p[2]) / d;
        fast += (Math.min(v, 15) - fast) * (1 - Math.exp(-d / .12)); slow += (Math.min(v, 15) - slow) * (1 - Math.exp(-d / .9));
        const G = set.surge, high = fast > Math.max(G.least, slow * G.over), since = p.t - lastBody;
        if (TREES[mode] && ((high && under && since >= G.gap) || (fast > G.fast && since >= G.every))) { lastBody = p.t; const e = { t: p.t, kind: 'surge' }, big = mode === 'over' || fast > 5.5; add('body_move', bar, 0, e); add(big ? 'branch_big' : 'branch_medium', bar, mode === 'over' ? 2 : 0, e); add('crown', [bar[0], bar[1] + 2, bar[2]], big ? 2 : 0, e); C[C.length - 1].late = .3; }
        if (mode === 'over' && p.t - (lastBig || -9) > 1.05 && fast > 2.5) { lastBig = p.t; const e = { t: p.t, kind: 'through' }; add('branch_big', bar, 2, e); add('crown', [bar[0], bar[1] + 1, bar[2]], 2, e); C[C.length - 1].late = .35; }
        under = !high; }
      if (bp) prev = { t: p.t, p: [bp[0], bp[1], bp[2]] };
      if (p.phase === 'block' && phase === 'land') { const at = [bar[0], gy, bar[2]], e = { t: p.t, kind: 'landing' }; add('landing', at, 2, e); add('meat_slap', at, 0, e); add('body_move', bar, 0, e); add('crown', [at[0], gy + 5, at[2]], 2, e); C[C.length - 1].late = .5; for (const c of C.slice(-4)) c.must = true;   lastBody = p.t; }
      if (p.phase !== undefined) phase = p.phase;
      for (const c of C) { count(stat.events, c.kind); c.d = hyp(c.at[0] - ear[0], c.at[1] - ear[1], c.at[2] - ear[2]); c.heard = c.db - 20 * Math.log10(Math.max(1, c.d / set.ref[c.kind])); }
      C.sort((a, b) => (b.must ? 1 : 0) - (a.must ? 1 : 0) || b.heard + set.file_db[b.kind] - a.heard - set.file_db[a.kind]);
      while (win.length && now - win[0].t >= 1) win.shift();
      for (const c of C) {
        const k = c.kind, body = GROUND[mode] ? STEPS : CROWN, others = win.filter(w => !body[w.kind]).length, main = body[k] ? k : '';
        let why = c.d > set.hear_m ? 'far' : c.must ? '' : now - lastKind[k] < set.gap[k] ? 'gap' : win.length >= set.cap || (k !== main && others >= (GROUND[mode] ? set.ground_other : set.tree_other)) ? 'cap' : '', file = null;
        if (!why) { file = pick(k); if (!file) why = '3s'; }
        if (why) { count(stat.dropped, k + ' ' + why); continue; }
        used[file] = now; lastKind[k] = now; win.push({ t: now, kind: k }); count(stat.played, k);
        out.push({ t: now, kind: k, file, at: c.at, d: c.d, late: c.late || 0, gain: set.vol * Math.pow(10, c.db / 20), ref: set.ref[k], lp: dull(c.d), ev: c.ev, mode });
      }
      return out;
    }
    return { frame, stat, set, take: k => { const n = pick(k); if (n) used[n] = now; return n; } };
  }
  const MIX = { voice: 1, echo: 1,
    ref: 10, fall: .7  , near: 2.5  ,
    lp: [16000, 8, 1500, 60]  , wet: [.16, 5, 1, 60]  , low: [6, 4, 0, 16]  ,
    body: [240, 8, 330, 5, .8]  , comp: [-26, 10, 3.2, .004, .22], gain: 1.35  , top: [-13, 0, .1, .88]  ,
    taps: [[.097, .66, 3000, -.65], [.171, .5, 2200, .7], [.254, .38, 1600, -.85], [.343, .28, 1150, .55]]  , tail: [1.5, .55, 1500]  ,
    duck: .42  , wood: .4   };
  function model(d) { const q = MIX, lin = (a, x) => { const u = cl(Math.log(Math.max(x, .5) / a[1]) / Math.log(a[3] / a[1]), 0, 1); return [a[0], a[2], u]; }, L = lin(q.lp, d), E = lin(q.wet, d), B = lin(q.low, d);
    return { g: Math.pow(q.ref / Math.max(q.ref, d), q.fall) * Math.pow(10, q.near * cl((q.ref - d) / 6, 0, 1) / 20), lp: L[0] * Math.pow(L[1] / L[0], L[2]), wet: E[0] * Math.pow(E[1] / E[0], E[2]), low: B[0] + (B[1] - B[0]) * B[2] }; }
  function chain(c, src, dest) {
    const G = v => { const g = c.createGain(); g.gain.value = v; return g; }, F_ = (t, f, q) => { const b = c.createBiquadFilter(); b.type = t; b.frequency.value = f; if (q) b.Q.value = q; return b; }, C = (t, k, r, a, l) => { const q = c.createDynamicsCompressor(); q.threshold.value = t; q.knee.value = k; q.ratio.value = r; q.attack.value = a; q.release.value = l; return q; };
    const X = { amb: G(1), game: G(1), his: G(1), inp: G(1), send: G(0), wood: G(1), dist: G(1), lp: F_('lowpass', 16000, .5), shelf: F_('lowshelf', MIX.body[0]), bell: F_('peaking', MIX.body[2], MIX.body[4]), near: F_('lowshelf', 200), pan: c.createStereoPanner() };
    const comp = C(-10, 12, 4, .003, .25), lim = X.lim = C(-.4, 0, 20, .001, .06), trim = G(.83); if (src) { try { src.disconnect(); } catch (e) {   } src.connect(X.amb); } X.amb.connect(comp); X.game.connect(comp); comp.connect(trim); trim.connect(lim);   const half = G(.5), end = c.createWaveShaper(), cu = new Float32Array(4097); for (let i = 0; i < 4097; i++) { const x = (i / 2048 - 1) * 2, a = Math.abs(x); cu[i] = a < .94 ? x : Math.sign(x) * (.94 + .05 * Math.tanh((a - .94) / .05)); } end.curve = cu; lim.connect(half); half.connect(end); end.connect(dest);
    X.shelf.gain.value = MIX.body[1]; X.bell.gain.value = MIX.body[3]; const own = C(...MIX.comp), lid = C(MIX.top[0], 0, 20, MIX.top[1], MIX.top[2]), top = G(MIX.top[3]), up = X.up = G(MIX.gain), hp = F_('highpass', 55, .7); X.own = own; X.top = lid;
    X.inp.connect(hp); hp.connect(X.shelf); X.shelf.connect(X.bell); X.bell.connect(own); own.connect(up); up.connect(X.near); X.near.connect(lid); lid.connect(top); top.connect(X.lp); X.lp.connect(X.dist); X.dist.connect(X.pan); X.pan.connect(X.his); X.his.connect(lim);
    top.connect(X.send); const all = G(1), T = MIX.tail; X.echo = G(1); X.echo.connect(X.his); X.send.connect(all); X.wood.connect(all);
    for (const [t, g, hz, side] of MIX.taps) { const d = c.createDelay(.5), f = F_('lowpass', hz, .5), k = G(g), p = c.createStereoPanner(); d.delayTime.value = t; p.pan.value = side; all.connect(d); d.connect(f); f.connect(k); k.connect(p); p.connect(X.echo); }
    const r = c.sampleRate, n = r * T[0] | 0, I = c.createBuffer(2, n, r), cv = c.createConvolver(), tl = G(T[1]), pre = F_('lowpass', T[2], .5), hp2 = F_('highpass', 140, .7); let sd = 7; for (let k = 0; k < 2; k++) { const x = I.getChannelData(k); let y = 0, e = 0; for (let i = 0; i < n; i++) { sd = sd * 48271 % 2147483647; const t = i / r, w = t < .06 ? 0 : (1 - Math.exp(-(t - .06) / .05)) * Math.exp(-(t - .06) / (T[0] / 5.5)); y += (sd / 1073741824 - 1 - y) * (.5 - .38 * Math.min(1, t / T[0])); x[i] = y * w; e += x[i] * x[i]; } e = 1 / Math.sqrt(e); for (let i = 0; i < n; i++) x[i] *= e; }
    cv.normalize = false; cv.buffer = I; all.connect(hp2); hp2.connect(pre); pre.connect(cv); cv.connect(tl); tl.connect(X.echo); return X; }
  function put(X, c, d, side, snap) { const m = model(d), t = c.currentTime, T = snap ? .004 : .09, a = (p, v) => p.setTargetAtTime(v, t, T), v = MIX.voice; a(X.dist.gain, m.g * 1.414 * v); a(X.lp.frequency, m.lp); a(X.near.gain, m.low); a(X.send.gain, m.g * m.wet * v * MIX.echo); a(X.pan.pan, side * cl((d - 2) / 14, .12, .85)); X.d = d; return m; }
  const API = { create, SET, KINDS, LEAD, MIX, model, chain, put };
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
  if (!W) return;
  const F = W.FOREST = W.FOREST || {}, qs = new URLSearchParams(W.location.search);
  const BASE = (W.document.currentScript && W.document.currentScript.src || '').replace(/src\/bighead_sound\.js.*$/, '') || '../';
  const core = create(), buf = {}, SB = F.bigheadSound = Object.assign({ core, log: [], err: '', muted: qs.get('bhsnd') === '0', loaded: 0, ms: 0, n: 0, max: 0 }, API);
  let asked = false, live = [], clock = null, X = null;
  Object.assign(MIX, W.FOREST_BIGVOICE || {}); { const v = parseFloat(qs.get('bhvoice')), e = parseFloat(qs.get('bhecho')); if (v >= 0) MIX.voice = v; if (e >= 0) MIX.echo = e; }
  const AC = () => { const A = F.audio; return A && A.on && !A.off && A.ctxObj && A.out ? A.ctxObj : null; };
  const mix = () => { const c = AC(); if (!c) return null; if (!X) { X = SB.X = chain(c, F.audio.out, c.destination); X.v = -1; vol(); } return X; };
  function vol() { const A = F.audio, v = SB.muted ? 0 : A.out.gain.value; if (X && Math.abs(v - X.v) > .002) { X.v = v; X.game.gain.setTargetAtTime(v, AC().currentTime, .03); X.his.gain.setTargetAtTime(v, AC().currentTime, .03); } }
  function load(c) { asked = true; for (const n in LEAD) fetch(BASE + 'assets/forest_audio/bighead/' + (TREE[n] ? 'trees/' : 'body/') + n + '.mp3').then(r => { if (!r.ok) throw new Error(n + ' ' + r.status); return r.arrayBuffer(); }).then(b => c.decodeAudioData(b)).then(b => {
    const x = b.getChannelData(0); let i = 0; while (i < x.length - 1 && Math.abs(x[i]) <= .02) i++; buf[n] = { b, off: Math.max(0, i / b.sampleRate - LEAD[n] / 48000) }; SB.loaded++; }).catch(e => { SB.err = String(e && e.message || e); }); }
  function play(c, q, dy) {
    const f = buf[q.file]; if (!f) return;
    const s = c.createBufferSource(), g = c.createGain(), p = c.createPanner(); s.buffer = f.b; g.gain.value = q.gain; s.connect(g); let n = g;
    if (q.lp) { const l = c.createBiquadFilter(); l.type = 'lowpass'; l.frequency.value = q.lp; l.Q.value = .5; n.connect(l); n = l; }
    p.panningModel = 'equalpower'; p.distanceModel = 'inverse'; p.refDistance = q.ref; p.rolloffFactor = 1; p.maxDistance = 400; p.positionX.value = q.at[0]; p.positionY.value = q.at[1] - dy; p.positionZ.value = q.at[2];
    n.connect(p); p.connect(mix().game); if (TREE[q.file]) { const w = c.createGain(); w.gain.value = MIX.wood * MIX.echo * model(q.d || 24).wet; p.connect(w); w.connect(X.wood); } s.start(q.late ? c.currentTime + q.late : 0, f.off); live.push(s); s.onended = () => { const i = live.indexOf(s); if (i >= 0) live.splice(i, 1); p.disconnect(); };
  }
  SB.mute = on => { SB.muted = !!on; if (on) { for (const s of live) try { s.stop(); } catch (e) {   } live = []; } };
  SB.load = () => { const c = AC(); if (c && !asked) load(c); }; SB.play = (q, dy) => { const c = AC(); if (c) play(c, q, dy || 0); };
  SB.one = (k, at, d) => { const f = core.take(k); if (f) SB.play({ file: f, gain: SET.vol * Math.pow(10, SET.db[k] / 20), ref: SET.ref[k], lp: dull(d), at, d }); return f; };
  SB.stop = () => { const c = AC(), m = SB.muted; if (!c) return; SB.mute(true); SB.muted = m; V.hush(V.h, .03); V.chase(false, .05); V.musicOff(.15); if (X) { const e = X.echo.gain; e.cancelScheduledValues(c.currentTime); e.setTargetAtTime(0, c.currentTime, .05); e.setTargetAtTime(1, c.currentTime + 2, .05); } };
  const V = SB.voice = { st: 0, buf: {}, log: [], ch: null, err: '', now: () => 0, tone: 1, music: 1, set: { voice: 1.4, roar: 1, chase: [.9, .42], glimpse: .7, music: 2  , musicIn: .03, musicOut: 5, sing: 1 },
    PIECES: [[.4, 4.6], [6.2, 4.2], [12, 4.8], [30.5, 5], [36, 4.6], [47.8, 5.2]], mark: () => {} };
  const say_ = (k, x) => { V.log.push([+V.now().toFixed(2), k, x || 0]); if (V.log.length > 600) V.log.splice(0, 300); };
  V.want = () => { const c = AC(); if (1 || !c || V.st) return; V.st = 1; mix(); for (const k of ['voice', 'chaseA', 'chaseA_loop', 'chase_music']) if (k !== 'chase_music' || V.music) fetch(BASE + 'assets/forest_audio/bighead/' + k + (k === 'chase_music' ? '.mp3' : '.wav')).then(r => { if (!r.ok) throw new Error(k + ' ' + r.status); return r.arrayBuffer(); }).then(b => c.decodeAudioData(b)).then(b => { V.buf[k] = b; }, e => { V.err = String(e && e.message || e); }); };
  const sounding = () => { const c = AC(); return !!(c && (V.ch || (V.h && c.currentTime < V.h.end))); };
  V.place = (at, S, d, snap) => { const c = AC(); if (!c || !X) return; vol(); const dx = at[0] - S.x, dy = at[1] - ((S.gy !== undefined ? S.gy : F.land ? F.land.Hw(S.x, S.z) : 0) + (S.eh || 1.65)), dz = at[2] - S.z, l = hyp(dx, dz) || 1, on = sounding(), D = d === undefined ? hyp(l, dy) : d; put(X, c, D, d === undefined || !snap ? (-dx * Math.cos(S.yaw) + dz * Math.sin(S.yaw)) / l : 0, snap || !on); if (on !== X.on) { X.on = on; X.amb.gain.setTargetAtTime(on ? MIX.duck : 1, c.currentTime, on ? .08 : 1.2); } };
  V.say = (i, gain, name) => { const c = AC(), b = V.buf.voice, p = V.PIECES[i % V.PIECES.length], off = p[0]; say_(name || 'voice', off); if (!c || !b || !mix()) return null; try { const s = c.createBufferSource(), g = c.createGain(), t = c.currentTime, L = Math.min(p[1], b.duration - off); s.buffer = b; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + .03); g.gain.setValueAtTime(gain, t + Math.max(.04, L - .5)); g.gain.linearRampToValueAtTime(0, t + L); s.connect(g); g.connect(X.inp); s.start(t, off, L); return V.h = { s, g, end: t + L }; } catch (e) { V.err = String(e && e.message || e); return null; } };
  V.hush = (h, T) => { const c = AC(); if (!h || !c) return; try { h.g.gain.cancelScheduledValues(c.currentTime); h.g.gain.setTargetAtTime(0, c.currentTime, T); h.s.stop(c.currentTime + T * 5); h.end = Math.min(h.end, c.currentTime + T * 5); } catch (e) {   } };
  const chaseSnd = V.chase = (on, fade, off) => { off = off || 0;   const c = AC(); if (on && V.ch) { const h = V.ch; V.ch = null; if (c) try { h.g.gain.cancelScheduledValues(c.currentTime); h.g.gain.setTargetAtTime(0, c.currentTime, .02); for (const q of h.all) q.stop(c.currentTime + .15); } catch (e) {   } } if (on && !V.ch) { say_('chase_on'); if (c && V.tone && V.buf.chaseA && mix()) { const g = c.createGain(), t = c.currentTime + .005, a = c.createBufferSource(); g.gain.value = 1; g.connect(X.inp); g.gain.setValueAtTime(V.set.chase[0], t); g.gain.setValueAtTime(V.set.chase[0], t + 2.2); g.gain.linearRampToValueAtTime(V.set.chase[1], t + 3.2); a.buffer = V.buf.chaseA; a.connect(g); a.start(t, off); if (off) { g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(V.set.glimpse, t); g.gain.linearRampToValueAtTime(V.set.chase[1], t + 3); } const h = V.ch = { g, all: [a] }; if (V.buf.chaseA_loop) { const l = c.createBufferSource(); l.buffer = V.buf.chaseA_loop; l.loop = true; l.connect(g); l.start(t + V.buf.chaseA.duration - off); h.all.push(l); } } }
    else if (!on && V.ch) { const h = V.ch; V.ch = null; say_('chase_off'); if (c) try { h.g.gain.cancelScheduledValues(c.currentTime); h.g.gain.setTargetAtTime(0, c.currentTime, fade || 1.2); for (const q of h.all) q.stop(c.currentTime + (fade || 1.2) * 5); } catch (e) {   } } };
  const MUS = V.mus = { from: 35.2, to: 153.089, x: 2  , h: null, st: 'off' };
  function musicOn() { const c = AC(); if (!V.music || !c || !mix()) return; const t = c.currentTime + .005; MUS.st = 'on'; say_('music_on'); V.mark('music_in'); if (MUS.h) { const g = MUS.h.g.gain; clearTimeout(MUS.h.end); g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(V.set.music, t + V.set.musicIn); return; } if (!MUS.loop) { MUS.st = 'late'; return; }
    const g = c.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(V.set.music, t + V.set.musicIn); g.connect(X.game); const l = c.createBufferSource(); l.buffer = MUS.loop; l.loop = true; l.connect(g); l.start(t, 0); MUS.h = { g, l }; }
  function musicOff(T) { const c = AC(), h = MUS.h; if (MUS.st === 'off') return; MUS.st = 'off'; say_('music_off'); V.mark('music_out'); if (!h || !c) return; const t = c.currentTime, g = h.g.gain; T = T || V.set.musicOut; g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(0, t + T); h.end = setTimeout(() => { if (MUS.st !== 'off' || MUS.h !== h) return; try { h.l.stop(); h.g.disconnect(); } catch (e) {   } MUS.h = null; }, T * 1000 + 100); }
  function seam(c, b) { const r = b.sampleRate, i0 = Math.round(MUS.from * r), i1 = Math.round((MUS.to || b.duration) * r), nx = Math.min(i0, Math.round(MUS.x * r)), o = c.createBuffer(b.numberOfChannels, i1 - i0, r); for (let k = 0; k < b.numberOfChannels; k++) { const d = b.getChannelData(k).slice(i0, i1), a = b.getChannelData(k); for (let i = 0; i < nx; i++) { const u = (i + .5) / nx * Math.PI / 2, j = d.length - nx + i; d[j] = d[j] * Math.cos(u) + a[i0 - nx + i] * Math.sin(u); } o.copyToChannel(d, k); } return o; }
  V.musicOn = musicOn; V.musicOff = musicOff; V.tick = () => { if (!MUS.loop && V.buf.chase_music) { MUS.loop = seam(AC(), V.buf.chase_music); V.buf.chase_music = null; } if (MUS.st === 'late' && MUS.loop) musicOn(); };
  V.ready = () => !!(V.buf.voice && V.buf.chaseA && (!V.music || MUS.loop));
  SB.farCrack = function (at) { const A = F.audio, c = A && A.on && !A.off && A.ctxObj; if (!c || !A.out || SB.muted || !SB.loaded) return; try { const S = F.state, dx = at[0] - S.x, dz = at[2] - S.z, l = Math.hypot(dx, dz) || 1, k = Math.random() < .5 ? 'branch_small' : 'branch_medium', n = KINDS[k][Math.random() * KINDS[k].length | 0]; play(c, { file: n, gain: .55, ref: 9, lp: 1500, at: [S.x + dx / l * 24, at[1] + 3, S.z + dz / l * 24] }, 0); SB.log.push([0, 'far_crack', n, 24]); } catch (e) { SB.err = String(e); } };
  SB.breakAt = function (at) { const A = F.audio, c = A && A.on && !A.off && A.ctxObj; if (!c || !A.out || SB.muted || !SB.loaded) return; try { const S = F.state, gy = S.gy !== undefined ? S.gy : F.land ? F.land.Hw(S.x, S.z) : 0, n = core.take('branch_big') || core.take('branch_medium'); if (!n) return; play(c, { file: n, gain: 1.6, ref: 18, at, d: Math.hypot(at[0] - S.x, at[2] - S.z) }, S.gy === undefined ? gy : 0); SB.log.push([0, 'glimpse_break', n, +Math.hypot(at[0] - S.x, at[2] - S.z).toFixed(1)]); } catch (e) { SB.err = String(e); } };
  SB.frame = function (p, ev, m, S, dt, o) {
    const A = F.audio, c = A && A.on && !A.off && A.ctxObj; if (!c || !A.out || SB.muted) return;
    try { const t0 = performance.now(); if (!asked) load(c); if (o && o.quiet) { clock = null; return; }
      const gy = S.gy !== undefined ? S.gy : F.land ? F.land.Hw(S.x, S.z) : 0, step = clock === null ? dt : c.currentTime - clock, list = core.frame(p, ev, m, [S.x, gy + (S.eh || 1.65), S.z], step);
      clock = c.currentTime;
      for (const q of list) { play(c, q, S.gy === undefined ? gy : 0); SB.log.push([+q.t.toFixed(3), q.kind, q.file, +q.d.toFixed(1), q.ev.t, +p.t.toFixed(3)]); if (SB.log.length > 600) SB.log.splice(0, 300); }
      const ms = performance.now() - t0; SB.ms += ms; SB.n++; SB.max = Math.max(SB.max, ms);
    } catch (e) { SB.err = String(e && e.stack || e); } };
})();
