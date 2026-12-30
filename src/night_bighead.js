(function () {
  const F = window.FOREST, M = F && F.monsters, K = F && F.monsterKit, BE = F && F.bigheadEncounter, BH = M && M.bighead, BS = F && F.bigheadSound; if (!M || M.off || !K || !BE || !BH || !BS || !M.defs || !M.defs.bighead0) return;
  const def = M.defs.bighead0, st = def.states, SB = BH.SB, D = F.death, X = M.ctx, qs = new URLSearchParams(location.search), hyp = Math.hypot, PI = Math.PI, RAD = PI / 180, cl = (x, a, b) => x < a ? a : x > b ? b : x, wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), ss = (a, b, x) => { const u = cl((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
  const KILL = BE.KILL, OLDSCARE = qs.get('scare') === 'a', N = BH.night = { log: [], stumble: 0, px: 0, pz: 0, ambK: 1, ambL: 1, ambT: .3, tone: null, edge: null, duck: 0, top: 0, hole: 0, kd: null, quietT: 0 };
  const headAt = m => m.headW || [m.x, m.y + 4, m.z], AC = () => { const A = F.audio; return A && A.on && !A.off && A.ctxObj && A.out ? A.ctxObj : null; }, mark = (k, ...a) => { (BH.marks = BH.marks || []).push([k, performance.now(), ...a]); N.log.push([+M.t.toFixed(2), k, ...a]); if (N.log.length > 300) N.log.splice(0, 100); };
  const lookOf = S => { const e = K.eye(S), c = Math.cos(S.pitch); return { eye: [-e[0], e[2], e[1]], dir: [-Math.sin(S.yaw) * c, Math.cos(S.yaw) * c, Math.sin(S.pitch)], half: [F.halfView ? F.halfView() : .88, S.fov * RAD / 2], lit: false }; };
  const snd = (kind, at, gain, late) => { try { if (!AC() || BS.muted) return; const f = BS.core.take(kind); if (!f) return; const S = F.state; BS.play({ file: f, gain, ref: BS.SET.ref[kind], at, d: hyp(at[0] - S.x, at[2] - S.z), late: late || 0 }, 0); } catch (e) {   } };
  const gains = (his, game, T) => { const c = AC(), x = BS.X; if (!c || !x) return; try { const t = c.currentTime, A = F.audio, v = BS.muted || A.muted ? 0 : A.vol; for (const [n, k] of [[x.his, his], [x.game, game]]) { n.gain.cancelScheduledValues(t); if (T) n.gain.setTargetAtTime(v * k, t, T); else n.gain.setValueAtTime(v * k, t); } } catch (e) {   } };
  const amb = (k, T) => { N.ambK = k; N.ambT = T || .3; }, ambStep = () => { const c = AC(), x = BS.X; if (!c || !x || (N.ambK === 1 && N.ambL === 1)) return; try { x.amb.gain.setTargetAtTime((x.on ? BS.MIX.duck : 1) * N.ambK, c.currentTime, N.ambT); } catch (e) {   } N.ambL = N.ambK; };
  try { if (KILL && !localStorage.getItem('hollow.grazed') && qs.get('graze') !== '0') KILL.graze = true; } catch (e) {   } if (KILL && qs.get('graze') === '1') KILL.graze = true;
  { const G = window.GAME || {}, iv = setInterval(() => { if (G.state !== 'play' || !AC()) return; clearInterval(iv); setTimeout(() => { try { SB.music = SB.music && BH.SET.music; SB.want(); BS.load(); mark('sounds asked for early'); } catch (e) {   } }, 5000); }, 1000); }
  def.dreadLurk = true;
  if (!OLDSCARE) { BH.B.scare1.H = 2.1; BH.B.scare2.H = 2; def.flash = .67; }
  const frame0 = BS.frame; BS.frame = function (p, ev, m, S, dt, o) { return frame0.call(this, p, ev, m, S, dt, N.quietT > M.t ? { quiet: true } : o); };
  const beat0 = st.chase;
  const VOICE = BS.MIX.voice, MUSIC = SB.set.music, HUNT = { voice: .18, body: .4, music: .3   };
  function beat(m, S, dt) { const y0 = S.yaw, p0 = S.pitch, L0 = BH.L, sc0 = L0 && L0.E ? L0.E.scares : 0, stage0 = L0 && L0.E ? L0.E.stage : '';
    if (!OLDSCARE) { const pre = !!(L0 && L0.E && !L0.E.scares); BS.MIX.voice = VOICE * (pre ? HUNT.voice : 1); BS.core.set.vol = pre ? HUNT.body : 1; SB.set.music = MUSIC * (pre ? HUNT.music : 1); }
    beat0(m, S, dt); const L = BH.L, fx = M.fxs; if (!L || !L.E || L.m !== m) return; const E = L.E, Kk = E.S.kill, c = AC(); if (SB.ch) N.tone = SB.ch;
    if (N.stumble > 0) { N.stumble -= dt; if (Math.hypot(S.x - N.px, S.z - N.pz) < 1.5 && M.t - N.pt < .3) { S.x = N.px + (S.x - N.px) * .3; S.z = N.pz + (S.z - N.pz) * .3; } else N.stumble = 0;   } N.px = S.x; N.pz = S.z; N.pt = M.t;
    if (!OLDSCARE && E.stage === 'edge' && stage0 !== 'edge' && !E.scares) { N.edge = { t: M.t, thin: Math.random() < .67, crack: M.t + 2.2 + Math.random() * 1.6 }; if (N.edge.thin) { N.quietT = M.t + 15; SB.hush(L.vh, .5); amb(.28, .5); } mark('edge', N.edge.thin ? 'thin' : 'plain'); }
    if (N.edge) { if (N.edge.thin) L.vo = Math.max(L.vo || 0, 1); if (N.edge.crack && M.t > N.edge.crack) { N.edge.crack = 0; const b = [S.x - Math.sin(S.yaw) * 10, S.gy || 0, S.z - Math.cos(S.yaw) * 10]; if (BS.farCrack) BS.farCrack(b); mark('lure'); }
      if (E.scares || M.t - N.edge.t > 15 || (E.stage !== 'edge' && E.stage !== 'show')) { if (N.edge.thin && !E.scares) amb(1, .7); N.quietT = 0; N.edge = null; } }
    if (E.scares > sc0 && E.show && !OLDSCARE) { N.quietT = 0; N.duck = M.t + 1.2; amb(.06, .004); BS.MIX.voice = VOICE; BS.core.set.vol = 1; SB.set.music = MUSIC; SB.place(headAt(m), S, 3, true); SB.musicOn();   const h = headAt(m); snd('landing', h, 2.6); snd('branch_big', h, 2.2); snd('crown', [h[0], h[1] + 2, h[2]], 1.4, .25); fx.shake = Math.max(fx.shake, .8); if (F.sharp && D && D.sharp > 1) F.sharp(D.sharp);
      if (c && BS.X && BS.X.top) { try { const t = c.currentTime, th = BS.X.top.threshold; th.cancelScheduledValues(t); th.setValueAtTime(-6, t); th.setValueAtTime(-6, t + 1.5); th.linearRampToValueAtTime(-13, t + 2.2); } catch (e) {   } } mark('face', +E.show.d); }
    if (N.duck && M.t > N.duck) { N.duck = 0; amb(1, .4); } ambStep(); if (F.SHARP > 1 && !E.show && F.sharp) F.sharp(1);
    if (!Kk) return;
    if (E.show && !E.show.grab) { S.yaw = y0; S.pitch = p0; }
    if (E.over || m.state === 'gone' || m.state === 'caught') { E.ncues = []; return; }
    for (const q of E.ncues || []) cue(q, m, S, L, E, fx); E.ncues = [];
    if (!E.k) return; const k = E.k, d = E.dist;
    if (N.hole && M.t > N.hole) { N.hole = 0; gains(1, 1, .01); }
    if (k.st === 'run' || k.st === 'warn' || k.st === 'dash' || k.st === 'climb') { fx.vigTo = Math.max(fx.vigTo, .9 * ss(8, 2.6, k.st === 'climb' ? hyp(d, Math.max(0, E.h.M.bar[2] - 2.8)) : d));   if (c && SB.ch && E.t - E.tS > 3.5 && !N.hole) { try { SB.ch.g.gain.setTargetAtTime(.42 + .55 * ss(16, 4, d), c.currentTime, .3); } catch (e) {   } } }
  }
  function cue(q, m, S, L, E, fx) { const h = headAt(m), at = [m.x, m.y + .3, m.z], kk = q.k; mark(kk, +(E.dist || 0).toFixed(1));
    if (kk === 'grace') { if (F.sharp) F.sharp(1); fx.sl = 0; K.set(m, S, 'chase', 'the face lets go: he stands there'); L.vo = Math.max(L.vo || 0, 3.2); }
    else if (kk === 'come') { snd('stomp', at, 2); snd('body_move', h, 1.6); }
    else if (kk === 'warn') { SB.hush(L.vh, .012); L.vo = Math.max(L.vo || 0, 2.4); gains(0, .12, 0); N.hole = M.t + KILL.hush; fx.vig = Math.max(fx.vig, 1.1); }
    else if (kk === 'windup') { gains(1, 1, .008); N.hole = 0; L.vn = (L.vn || 0) + 1; L.vh = SB.say(L.vn, SB.set.roar * 1.35, 'windup'); snd('body_move', h, 2.2); snd('groan', at, 1.8); fx.shake = Math.max(fx.shake, .18); }
    else if (kk === 'over') { snd('body_move', h, 2.2); snd('groan', at, 1.6); snd('branch_big', h, 2.2, .3); snd('crown', [h[0], h[1] + 4, h[2]], 1.6, .8); }
    else if (kk === 'drop') { snd('crown', h, 2); snd('branch_big', h, 2.4, .12); L.vo = Math.max(L.vo || 0, 2.5); }
    else if (kk === 'block') { snd('landing', at, 2.8); snd('stomp', at, 2.4); snd('branch_medium', at, 1.6, .12); fx.shake = Math.max(fx.shake, .5 * ss(22, 4, E.dist || 9)); SB.hush(L.vh, .03); L.vn = (L.vn || 0) + 1; L.vh = SB.say(L.vn, SB.set.roar * 1.2, 'block'); L.vo = 2.6; }
    else if (kk === 'fell') { snd('landing', at, 1.8); snd('branch_medium', at, 1.4, .1); }
    else if (kk === 'dash') { snd('stomp', at, 2.4); snd('landing', at, 1.8, .1); fx.shake = Math.max(fx.shake, .35); }
    else if (kk === 'crash') { const w = q.x || [-m.x, m.z], p = [-w[0], m.y + 2, w[1]]; SB.hush(L.vh, .05); snd('branch_big', p, 2.8); snd('branch_big', p, 2.2, .14); snd('landing', at, 2.2); snd('crown', [p[0], p[1] + 4, p[2]], 1.8, .35); fx.shake = Math.max(fx.shake, .6); L.vo = 2.2; }
    else if (kk === 'miss') { snd('landing', at, 2); snd('meat_slap', at, 1.8); snd('branch_medium', at, 1.5, .1); L.vo = 2.2; }
    else if (kk === 'graze') { const p = [S.x, (S.gy || m.y) + 1.2, S.z]; snd('meat_slap', p, 2.8); snd('landing', p, 2.2); fx.shake = Math.max(fx.shake, .9); fx.vig = Math.max(fx.vig, 1.3); fx.dark = Math.max(fx.dark, .1); N.stumble = .45; KILL.graze = false; try { localStorage.setItem('hollow.grazed', '1'); } catch (e) {   } }
    else if (kk === 'again') { L.vn = (L.vn || 0) + 1; L.vh = SB.say(L.vn, SB.set.voice * 1.3); L.vo = 3; snd('stomp', at, 2); }
    else if (kk === 'search') { SB.musicOff(6); SB.chase(false, 2.5); } }
  st.lurk = st.noticed = st.scare = st.chase = beat;
  const away0 = st.gone; st.gone = function (m, S, dt) { if (!m.nRest) { m.nRest = true; for (const q of M.list) if (q !== m) q.rest = Math.max(q.rest || 0, M.t + (D ? D.T.calm : 90)); unduck(1.2); mark('gone'); } away0(m, S, dt); if (m.state !== 'gone') m.nRest = false; };
  function unduck(T) { const c = AC(), x = BS.X; if (!c || !x) return; try { x.on = false; x.amb.gain.cancelScheduledValues(c.currentTime); x.amb.gain.setTargetAtTime(1, c.currentTime, T || 1); x.v = -1; } catch (e) {   } }
  setInterval(() => { const a = M.active; if (a && a.def === def) return; const x = BS.X, c = AC(); if (N.ambK === 1 && N.ambL === 1 && !N.hole && !N.duck && !N.edge && !(x && x.on)) return; N.ambK = N.ambL = 1; N.hole = N.duck = N.quietT = N.stumble = 0; N.edge = null; N.kd = null; unduck(1); if (!(D && D.on)) gains(1, 1, .3); if (c && x && x.top) { try { x.top.threshold.cancelScheduledValues(c.currentTime); x.top.threshold.setValueAtTime(-13, c.currentTime); } catch (e) {   } } BS.MIX.voice = VOICE; BS.core.set.vol = 1; SB.set.music = MUSIC; mark('put in order'); }, 1000);
  const caught0 = st.caught;
  st.caught = function (m, S, dt) { if (!D || D.off || !D.on) return caught0(m, S, dt); SB.tick(); D.step(m, S, dt); };
  def.death = { R: 1.95  , aim: .32  ,
    show(m, S, dt, t) { const L = BH.L, fx = M.fxs; if (!L || L.m !== m) return; const E = L.E, c = AC(); let kd = N.kd;
      if (!kd) { kd = N.kd = { t: 0, v: [S.yaw, S.pitch], lit: false, roar: false }; m.nRest = false; E.setView(E.pl || [-S.x, S.z, 0], lookOf(S)); E.grab(def.death.R, .14, D.T.cut + .2); E.jumps++;
        if (c) { try { const tn = N.tone; if (tn) { tn.g.gain.cancelScheduledValues(c.currentTime); tn.g.gain.setTargetAtTime(0, c.currentTime, .008); } const mh = SB.mus && SB.mus.h; if (mh) { mh.g.gain.cancelScheduledValues(c.currentTime); mh.g.gain.setTargetAtTime(0, c.currentTime, .01); } } catch (e) {   } }
        SB.hush(L.vh, .01); gains(1, 1, 0); amb(.05, .004); const p = [S.x, (S.gy || m.y) + 1.3, S.z]; snd('landing', p, 3); snd('meat_slap', p, 2.6); snd('stomp', p, 2.4); if (KILL && (D.by.bighead0 || 0) >= 2) KILL.top = Math.min(KILL.top, 1.1); mark('his last second', +(E.show.d || 0)); }
      kd.t = t; const w = E.show; if (w) { w.t = Math.min(w.t + dt, w.len - .001); E.setView(E.pl || [-S.x, S.z, 0], lookOf(S)); E.place(); } BH.run(L, dt); m.hidden = false; SB.place(headAt(m), S, 2, true); ambStep();
      const h = headAt(m), e = K.eye(S), fl = hyp(h[0] - e[0], h[2] - e[2]), k = ss(.08, .32, t); if (fl > .2) { S.yaw = kd.v[0] + wrap(Math.atan2(h[0] - e[0], h[2] - e[2]) - kd.v[0]) * k; S.pitch = kd.v[1] + (cl(Math.atan2(h[1] + def.death.aim - e[1], fl), -1.4, 1.45) - kd.v[1]) * k; }
      if (t >= .1 && !kd.lit) { kd.lit = true; fx.sl = 1; fx.slT = M.t; } if (t >= .14 && !kd.roar) { kd.roar = true; L.vn = (L.vn || 0) + 2; L.vh = SB.say(L.vn, SB.set.roar * 1.5, 'death'); if (c && BS.X && BS.X.top) { try { BS.X.top.threshold.setValueAtTime(-5, c.currentTime); } catch (e) {   } } } },
    hush(m, S) { const L = BH.L, c = AC(); N.kd = null; N.ambK = N.ambL = 1; N.duck = 0; N.edge = null; N.quietT = 0; if (L && L.E) L.E.show = null; if (L) { SB.hush(L.vh, .004); L.roar = null; } gains(0, 0, 0); unduck(.01); if (c && BS.X && BS.X.top) { try { BS.X.top.threshold.setValueAtTime(-13, c.currentTime + .2); } catch (e) {   } } },
    far(m, S) { gains(0, .3, 0); const a = S.yaw + PI + .6; if (BS.farCrack) BS.farCrack([S.x + Math.sin(a) * 20, (S.gy || 0) + 3, S.z + Math.cos(a) * 20]); setTimeout(() => { if (BS.X) BS.X.v = -1; gains(1, 1, .5); }, 2500); } };
  const fx0 = def.fx; def.fx = function (m, stt, S) { if (fx0) fx0(m, stt, S); const kd = N.kd; if (!kd || m.state !== 'caught') return; const t = kd.t, a = ss(0, .09, t) * (1 - ss(.12, .34, t)); stt.pitch -= .44 * a; stt.roll = (stt.roll || 0) + .17 * a; stt.fov *= 1 - .1 * ss(.24, .5, t); const sh = .035 * ss(.3, .45, t); stt.yaw += sh * Math.sin(t * 75.4); stt.pitch += sh * .8 * Math.cos(t * 69.1); };
})();
