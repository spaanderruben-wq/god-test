(function () {
  const F = window.FOREST, M = F && F.monsters, K = F && F.monsterKit, PL = window.SMILE_PLAYER, R = window.SMILE_RIG;
  if (!M || M.off || !K || !PL || !R || !M.suit || !F.roads || !F.roads.info) return;
  const X = M.ctx, cl = K.cl, ss = K.ss, wrap = K.wrap, DEG = Math.PI / 180, SU = M.suit, BR = F.roads.info.BR, MID = SU.MID;
  const BASE = (document.currentScript && document.currentScript.src ? document.currentScript.src.replace(/(src|__scene)\/forest_monster_smile_scene\.js.*$/, '') : '../');
  const FPS = 29.97, LAST = PL.N - 1;
  const T = {
    past: 1, gap: [5.4, 6.2], q: 1.3,
    view: .4, away: .3,
    near: 2.8, fogT: 1.15,
    again: 6.5, walked: 13, close: 3.2, last: 3.2,
    next: 5,
    cool: M.test ? 12 : 170, duck: .7,
    breath: .23, up: .0034, lean: .0045,
    nod: 1,
    lens: .52, lensIn: 3.6, lensOut: .13
  };
  const L = { k: .28, side: 44, up: 10, col: [15, 17, 19.5], fog: .5, tint: [1.6, 1.55, 1.5], suit: .012, skin: .05, eye: .22     };
  if (window.SMILE2_TUNE) Object.assign(L, window.SMILE2_TUNE);
  const SM = F.smile2 = { T, L, next: null  ,
    log: [], cough: null, coughState: 'none', said: [], runs: 0, last: null, yield: false };
  const note = (...a) => { SM.log.push(M.t.toFixed(2) + ' ' + a.join(' ')); if (SM.log.length > 80) SM.log.shift(); };
  const ac = () => { const A = F.audio; return A && A.on && !A.off && A.ctxObj && A.out ? A.ctxObj : null; };
  function loadCough() { if (SM.coughState !== 'none') return; const c = ac(); if (!c) return; SM.coughState = 'q';
    fetch(BASE + 'assets/forest_audio/smile_cough.mp3').then(r => { if (!r.ok) throw new Error('smile_cough.mp3 ' + r.status); return r.arrayBuffer(); }).then(b => c.decodeAudioData(b))
      .then(b => { SM.cough = b; SM.coughState = 'ok'; }, e => { SM.coughState = 'err'; note('cough: ' + e.message); }); }
  function cough(at, gain, rate) { SM.said.push({ t: +M.t.toFixed(2), at: at.map(v => +v.toFixed(2)), gain }); if (SM.said.length > 20) SM.said.shift(); const c = ac(); if (!c || !SM.cough) return;
    try { const s = c.createBufferSource(), g = c.createGain(), p = c.createPanner(), dl = c.createDelay(1), lp = c.createBiquadFilter(), fb = c.createGain(), wet = c.createGain();
      s.buffer = SM.cough; s.playbackRate.value = rate || 1; g.gain.value = gain * (SM.ducked ? 1 / T.duck : 1);
      p.panningModel = 'equalpower'; p.distanceModel = 'inverse'; p.refDistance = 8; p.rolloffFactor = 1; p.maxDistance = 300; p.positionX.value = at[0]; p.positionY.value = at[1]; p.positionZ.value = at[2];
      dl.delayTime.value = .21; lp.type = 'lowpass'; lp.frequency.value = 1500; fb.gain.value = .34; wet.gain.value = .26;
      s.connect(g); g.connect(p); p.connect(F.audio.out); p.connect(dl); dl.connect(lp); lp.connect(fb); fb.connect(dl); lp.connect(wet); wet.connect(F.audio.out); s.start();
      s.onended = () => setTimeout(() => { try { p.disconnect(); dl.disconnect(); lp.disconnect(); fb.disconnect(); wet.disconnect(); } catch (e) {   } }, 3000);
    } catch (e) { note('cough: ' + e.message);   } }
  function duck(on) { if (!!SM.ducked === on) return; SM.ducked = on; const A = F.audio, c = ac(); if (!c) return;
    try { A.out.gain.cancelScheduledValues(c.currentTime); A.out.gain.setTargetAtTime(A.muted ? 0 : A.vol * (on ? T.duck : 1), c.currentTime, on ? 1.2 : .9); } catch (e) {   } }
  const mon = () => M.list.find(q => q.def === def), eye = S => X.eyeOf(S), dist = (m, S) => Math.hypot(m.x - S.x, m.z - S.z);
  const onDeck = W => Math.abs(W.q) < 6 && W.t > BR[0] + 1 && W.t < BR[1] - 1;
  const zone = S => { if (Math.abs(S.x - 2750) > 260 || Math.abs(S.z - 2025) > 260) return null; const W = SU.tq(S.x, S.z); return Math.abs(W.q) < 30 && W.t > BR[0] - 35 && W.t < BR[1] + 35 ? W : null; };
  const spotP = (t, q) => SU.P(cl(t, BR[0] + 3, BR[1] - 3), q);
  const inPic = (S, p, margin) => { const h = K.height(mon()); return X.onScreen(S, p[0], p[1] + h * .93, p[2], margin) || X.onScreen(S, p[0], p[1] + h * .5, p[2], margin) || X.onScreen(S, p[0], p[1] + .2, p[2], margin); };
  const headIn = (S, m, margin) => X.onScreen(S, m.x, m.y + K.height(m) * .93, m.z, margin);
  const put = (m, t, q, S) => { const p = spotP(t, q); m.x = p[0]; m.y = p[1]; m.z = p[2]; m.t = t; m.q = q; if (S) m.yaw = K.bearing(m.x, m.z, S.x, S.z); };
  const park = m => { const p = SU.P(MID, 0); m.x = m.hx = p[0]; m.y = p[1]; m.z = m.hz = p[2]; m.hidden = true; };
  function clear(m) { m.phase = 'wait'; m.side = 0; m.go = 0; m.q2 = null; m.mf = 0; m.fk = 0; m.u = 0; m.br = 0; m.bt = 0; m.hAdd = 0; m.nod = 0; m.gz = null; duck(false); }
  const GY = .45, GP = .32, P0 = 3.5 * DEG;
  function gazeSign(body) { if (body.smGy) return body.smGy; const N = body.near, FC = window.SMILE_FACE; let best = -1, bz = 1e9, s = 1; FC.apply({ near: N }, { blink: .004 }); FC.apply({ near: N }, {}); const P1 = N.P.slice();
    FC.apply({ near: N }, { gazeX: 1 }); for (let i = 0; i < N.n; i++) { const o = i * 3; if (P1[o] > 0 && Math.hypot(N.P[o] - P1[o], N.P[o + 1] - P1[o + 1], N.P[o + 2] - P1[o + 2]) > 1e-4 && P1[o + 2] < bz) { bz = P1[o + 2]; best = o; } }
    if (best >= 0) { FC.apply({ near: N }, { gazeY: 1 }); s = N.P[best + 1] < P1[best + 1] ? -1 : 1; } FC.apply({ near: N }, {}); return (body.smGy = s); }
  const lowest = body => { const N = body.near; let lo = 1e9; for (let i = 0; i < N.n; i++) if (N.B[i * 2] === 13 || N.B[i * 2] === 14) lo = Math.min(lo, N.P[i * 3 + 1]); return lo; };
  const turnAbout = (BM, b, A, c) => { const o = b * 12, r = BM.slice(o, o + 9), t = [BM[o + 9] - c[0], BM[o + 10] - c[1], BM[o + 11] - c[2]];
    for (let i = 0; i < 3; i++) { for (let j = 0; j < 3; j++) BM[o + i * 3 + j] = A[i * 3] * r[j] + A[i * 3 + 1] * r[3 + j] + A[i * 3 + 2] * r[6 + j]; BM[o + 9 + i] = A[i * 3] * t[0] + A[i * 3 + 1] * t[1] + A[i * 3 + 2] * t[2] + c[i]; } };
  const UPPER = [1, 2, 3, 4, 5, 6, 7, 8, 15, 16, 17, 18];
  function rig(bd, p, x, y, z, yaw, sc, BM, m) {
    PL.rig(bd, p, 0, 0, 0, yaw, 1, BM, m); const Q = R.rotY(yaw), up = (bd[13][1] - (m.body.smSole || (m.body.smSole = lowest(m.body)))) * sc; for (let b = 0; b < 20; b++) { const o = b * 12, w = b === 19; for (let i = 0; i < 9; i++) BM[o + i] *= sc; BM[o + 9] = BM[o + 9] * sc + x; BM[o + 10] = BM[o + 10] * sc + y + (w ? 0 : up); BM[o + 11] = BM[o + 11] * sc + z; }
    if (p.br) { const c = R.pt(BM, 0, bd[1]), a = R.mm(Q, R.mm(R.rotX(-T.lean * p.br), R.tr(Q))); for (const b of UPPER) { turnAbout(BM, b, a, c); BM[b * 12 + 10] += T.up * p.br * (b > 2 && b < 9 ? 1.35 : 1); } }
    const HF = R.rotOf(BM, 2, sc), hc = R.pt(BM, 2, bd[2]);
    if (p.hy) { const a = R.rotY(p.hy); turnAbout(BM, 2, a, hc); turnAbout(BM, 15, a, hc); }
    if (p.hp) { const V = R.rotY(yaw + p.gy), a = R.mm(V, R.mm(R.rotX(p.hp), R.tr(V))); turnAbout(BM, 2, a, hc); turnAbout(BM, 15, a, hc); }
    const FC = window.SMILE_FACE; if (!FC || !m.body) return; const v = PL.face(p.mf || 0), gs = gazeSign(m.body);
    const H0 = R.rotOf(BM, 2, sc), ya = v.gazeX * GY, pa = v.gazeY * GP, w = R.mv(R.tr(Q), R.mv(HF, [-Math.sin(ya) * Math.cos(pa), Math.sin(pa), -Math.cos(ya) * Math.cos(pa)]));
    let E = Math.atan2(w[0], w[2]), P = Math.asin(cl(w[1], -1, 1)) - P0; E *= 1 - p.u; P *= .5 * (1 - p.u)  ; E += p.gy; P += p.gp;
    const l = R.mv(R.tr(H0), R.mv(Q, [Math.sin(E) * Math.cos(P), Math.sin(P), Math.cos(E) * Math.cos(P)]));
    v.gazeX = cl(Math.atan2(-l[0], -l[2]) / GY, -1, 1); v.gazeY = gs * cl(Math.asin(cl(l[1], -1, 1)) / GP, -1, 1); if (p.u) v.blink *= 1 - p.u;
    m.eyesAt = [v.gazeX, v.gazeY]; if (p.near) FC.apply({ near: m.body.near }, v); else FC.apply({ far: m.body.far }, v); }
  function openEyes(body) { if (body.smOpen) return; body.smOpen = true; for (const N of [body.near, body.far]) for (let i = 0; i < N.n; i++) if (N.out[i * 10 + 8] > 12) N.out[i * 10 + 8] = 12; paint(body); }
  const SKIN = [0, 0, 1, 0, 0, 0, 0, 1, 1], mid = a => { a.sort((x, y) => x - y); return a[a.length >> 1] || .02; };
  function balls(N) { const FC = window.SMILE_FACE, o = []; if (!FC) return o; FC.apply({ near: N }, { blink: .004 }); FC.apply({ near: N }, {}); const P1 = N.P.slice(); FC.apply({ near: N }, { gazeX: 1 }); for (let i = 0; i < N.n; i++) { const q = i * 3; if (Math.hypot(N.P[q] - P1[q], N.P[q + 1] - P1[q + 1], N.P[q + 2] - P1[q + 2]) > 1e-4) o.push(i); } FC.apply({ near: N }, {}); return o; }
  function paint(body) { for (const N of [body.near, body.far]) { if (!N) continue; const C = N.smC || (N.smC = N.out.slice()), av = i => (C[i * 10 + 6] + C[i * 10 + 7] + C[i * 10 + 9]) / 3, s = [], f = []; for (let i = 0; i < N.n; i++) (SKIN[N.B[i * 2]] ? f : s).push(av(i));
      const ms = mid(s), mf = mid(f); for (let i = 0; i < N.n; i++) { const o = i * 10, b = N.B[i * 2], a = Math.max(.001, av(i)); let to; if (SKIN[b]) to = L.skin * a / mf; else { let r = a / ms; if (b > 8 && b < 15 && r > 1) r = 1 + (r - 1) * .2; to = L.suit * Math.pow(r, r > 1 ? 1.6 : 1); }
        for (const c of [6, 7, 9]) N.out[o + c] = Math.min(.9, C[o + c] * to / a); } if (N === body.near) for (const i of N.smE || (N.smE = balls(N))) { const o = i * 10, a = av(i); if (a > .015) for (const c of [6, 7, 9]) N.out[o + c] = L.eye * Math.pow(C[o + c] / a, .5); }   N.key = ''; } }
  const def = K.define({
    id: 'smile2', name: 'Smiling man', look: { body: { file: 'c_smile1f.bin', tint: L.tint, des: 0, lift: 0 } }, voice: 'smiler', sounds: [], feet: { weight: 1, hits: 1, ref: 8, gain: 1 },
    scale: .9  , lodNear: 30, dread: .001  , chaseFeel: false, speed: 0, testDist: 8, ranges: { seeTorch: 60, seeDark: 60, seeDay: 80, catch: 0, giveUp: 45 }, rig,
    spots: [{ name: 'viaduct \u2014 he coughs behind you', note: 'you start on the deck, about 14 m before the middle, walking on. Pass the middle, listen, turn round', at: () => { const p = SU.P(MID, 0); return [p[0], p[2]]; } }],
    home(m) { park(m); clear(m); },
    reset(m) { if (m.q2) note('put back by the framework'); park(m); clear(m); },
    pose(m) { const z = m.gz || [0, -.05], r = (v, n) => Math.round((v || 0) * n) / n; return { mf: m.mf || 0, br: r(m.br, 14), u: r(m.u, 50), hy: r(m.hAdd, 200), hp: r(m.nod, 200), gy: r(z[0], 100), gp: r(z[1], 100), near: (m.dE || 0) < 30 ? 1 : 0, bob: 0 }; },
    states: {
      lurk(m, S, dt) { openEyes(m.body); loadCough(); const W = SU.tq(S.x, S.z), q = m.q2, d = dist(m, S); m.dE = d;
        if (m.phase === 'wait' || !q) return wait(m, S, W);
        q.t += dt; q.moved += K.W.moved; if (S.dead || S.fall) return finish(m, S, 'you died'); if (d > 45 || !zone(S)) return finish(m, S, 'you went away');
        look(m, S, dt); (PH[m.phase] || PH.behind)(m, S, dt, W, q, d); },
      gone(m, S) { m.hidden = true; const W = zone(S), off = !W || W.t < BR[0] - 25 || W.t > BR[1] + 25; if ((off || S.dead) && M.active === m) M.active = null; }
    } });
  function wait(m, S, W) { m.hidden = true; m.phase = 'wait'; if (S.dead || !onDeck(W)) { m.side = 0; return; } if (!m.side) m.side = W.t < MID ? -1 : 1; const go = -m.side, over = (W.t - MID) * go; if (over < T.past) return;
    if (over > BR[1] - MID - 16) { m.side = go; return; }
    const gap = K.rnd(T.gap[0], T.gap[1]), qq = cl(W.q * .4, -T.q, T.q); if (inPic(S, spotP(W.t - go * gap, qq), 1.35)) return;
    if (ac() && SM.coughState === 'q') return;
    m.go = go; m.q2 = { t: 0, moved: 0, gap, view: 0, off: 0, seen: false, mt: 0, t2: 0 }; m.mf = 0; m.gz = null; m.hidden = false; put(m, W.t - go * gap, qq, S); SM.runs++; duck(true);
    SM.last = { gap: +gap.toFixed(2), go, coughs: 1, started: false, why: null, height: +K.height(m).toFixed(2) }; cough([m.x, m.y + 1.95, m.z], 1.15); K.phase(m, S, 'behind', 'past the middle'); note('cough, ' + gap.toFixed(1) + ' m behind'); }
  function look(m, S, dt) { const e = eye(S), hy = m.y + 2.3 * m.def.scale, h = Math.hypot(e[0] - m.x, e[2] - m.z), a = wrap(Math.atan2(e[0] - m.x, e[2] - m.z) - m.yaw), b = Math.atan2(e[1] - hy, Math.max(.5, h)), z = m.gz;
    if (!z) m.gz = [a, b]; else { const k = 1 - Math.exp(-dt * 9); z[0] += wrap(a - z[0]) * k; z[1] += (b - z[1]) * k; }
    const w = m.phase === 'stay' || m.phase === 'fog' ? cl(m.gz[0] - cl(m.gz[0], -.2, .2), -.6, .6) : 0; m.hAdd = K.ease(m.hAdd || 0, w, 1.6, dt); if (Math.abs(m.hAdd) < .002) m.hAdd = 0;
      m.nod = T.nod * ss(2, 26, m.mf || 0) * cl(P0 - m.gz[1], 0, .24); }
  const lookedAway = (m, S, dt, q) => { if (inPic(S, [m.x, m.y, m.z], 1.1)) q.off = 0; else q.off += dt; return q.off > T.away; };
  function finish(m, S, why) { if (SM.last) Object.assign(SM.last, { why, phase: m.phase, mf: +(m.mf || 0).toFixed(1) }); note('gone: ' + why + ' (' + m.phase + ', frame ' + (m.mf || 0).toFixed(0) + ')'); park(m); clear(m); m.until = M.t + T.cool; K.set(m, S, 'gone', why); }
  const toFog = (m, S) => { m.fk = Math.max(m.fk, .001); K.phase(m, S, 'fog', 'too near'); };
  const play = (m, dt, q) => { q.mt += dt; m.mf = Math.min(LAST, q.mt * FPS); if (q.dy) m.yaw = q.y0 + q.dy * ss(0, .8, q.mt); };
  const still = (m, dt) => { m.bt += dt; const f = (m.bt * T.breath) % 1; m.br = f < .42 ? ss(0, .42, f) : 1 - ss(.42, 1, f); };
  const PH = {
    behind(m, S, dt, W, q, d) { if (inPic(S, [m.x, m.y, m.z], 1.25)) { K.phase(m, S, 'stand', 'you turn round'); return PH.stand(m, S, dt, W, q, d); }
      const t = W.t - m.go * q.gap, qq = m.q + cl(cl(W.q * .4, -T.q, T.q) - m.q, -dt, dt); if (!inPic(S, spotP(t, qq), 1.25)) put(m, t, qq, S); m.gz = null;
      if (d < 2.5 || d > 16) return finish(m, S, 'never looked back');
      if (!q.t2 && ((q.t > T.again && q.moved > T.walked) || q.t > 11)) { q.t2 = q.t; SM.last.coughs = 2; const k = T.close / (d || 1); cough([S.x + (m.x - S.x) * k, m.y + 1.9, S.z + (m.z - S.z) * k], 1.5, .97); note('the second cough'); }
      if (q.t2 && q.t - q.t2 > T.last) return finish(m, S, 'never looked back'); },
    stand(m, S, dt, W, q, d) { if (d < T.near) return toFog(m, S); q.view = headIn(S, m, .93) ? q.view + dt : 0;
      if (q.view >= T.view) { q.seen = true; q.off = 0; q.mt = 0; m.mf = 0; q.y0 = m.yaw; q.dy = wrap(K.bearing(m.x, m.z, S.x, S.z) - m.yaw); SM.last.started = true; SM.last.d = +d.toFixed(2); K.phase(m, S, 'act', 'seen'); note('the motion starts, ' + d.toFixed(1) + ' m'); return; }
      if (lookedAway(m, S, dt, q)) { q.off = 0; q.view = 0; K.phase(m, S, 'behind', 'only a glance'); } },
    act(m, S, dt, W, q, d) { play(m, dt, q); if (lookedAway(m, S, dt, q)) return finish(m, S, 'you looked away'); if (d < T.near) return toFog(m, S); if (m.mf >= LAST) { m.bt = 0; K.phase(m, S, 'stay', 'the film is over'); } },
    stay(m, S, dt, W, q, d) { m.u = Math.min(1, m.u + dt / 1.4); still(m, dt); if (lookedAway(m, S, dt, q)) return finish(m, S, 'you looked away'); if (d < T.near) return toFog(m, S);
      if (typeof SM.next === 'function' && m.kPT > T.next && SM.next(m, S, dt, q)) K.phase(m, S, 'next', 'the hook'); },
    next(m, S, dt, W, q) { still(m, dt); if (typeof SM.next !== 'function' || !SM.next(m, S, dt, q)) K.phase(m, S, 'stay', 'the hook is done'); },
    fog(m, S, dt, W, q, d) { if (q.seen && m.mf < LAST) play(m, dt, q); m.fk = Math.max(m.fk + dt / T.fogT, ss(T.near, 1.7, d)); if (m.fk >= 1 || lookedAway(m, S, dt, q)) finish(m, S, 'the fog took him'); }
  };
  if (typeof M.fx === 'function') { const fx0 = M.fx; M.fx = function (st, S) { const r = fx0.call(M, st, S), m = M.active, mine = !!(m && m.def === def && !m.hidden), dt = cl(M.t - (SM.lnT || 0), 0, .1); SM.lnT = M.t;
      { const want = mine && m.q2 && m.phase !== 'behind' && T.lens < 1 ? 1 - ss(.16, .5, Math.abs(wrap(K.bearing(S.x, S.z, m.x, m.z) - S.yaw))) : 0, c = SM.ln || 0; SM.ln = want > c ? Math.min(want, c + dt / T.lensIn) : Math.max(want, c - dt / T.lensOut); if (SM.ln > 0) st.fov *= 1 - (1 - T.lens) * ss(0, 1, SM.ln); }
      if (!mine || st.sc || st.day) return r;
      const k = m.fk || 0, b = Math.atan2(st.eye[0] - m.x, st.eye[2] - m.z) + L.side * DEG, u = L.up * DEG, kk = Math.pow(k, 5), f = L.fog + (130 / Math.max(1.5, dist(m, S)) - L.fog) * kk;
      st.sc = { d: [Math.cos(u) * Math.sin(b), Math.sin(u), Math.cos(u) * Math.cos(b)], k: L.k, c: L.col.map(v => v * (1 - k)), fog: 1 + (f - 1) / L.k }; return r; }; }
  function claim(S) { const m = mon(); if (!m || M.off || !M.ready || !S) return; if (m.state === 'gone' && M.active !== m && M.t > (m.until || 0)) { m.state = 'lurk'; m.ts = 0; m.placed = false; park(m); clear(m); }
    if (m.q2 && (M.active !== m || dist(m, S) > 45)) finish(m, S, 'you went away');
    const W = zone(S); if (!W) { SM.yield = false; return; } if (SM.yield || S.dead || m.state !== 'lurk' || M.active === m) return; const a = M.active;
    if (a) { if (a.state !== 'lurk' || a.hold || a.def.id === 'smile0' || a.def.id === 'smile1') return; if (a.def.id === 'suit0' ? a.phase !== 'wait' : !onDeck(W) || (!a.hidden && dist(a, S) < 40)) return; }
    M.need(def); M.active = m; if (!m.placed) { park(m); clear(m); m.placed = true; if (!a && (!M.test || !M.respawn)) M.respawn = [S.x, S.z, S.yaw + Math.PI]; } }
  { const step0 = M.step; M.step = function (S, dt) { try { claim(S); } catch (e) { note('claim: ' + e.message); } return step0.apply(this, arguments); }; }
  { const goto0 = M.goto; M.goto = function (i, mode) { const r = goto0.apply(this, arguments), m = M.list[i]; if (!m) return r; SM.yield = m.def.id === 'suit0'; if (m.def !== def) return r;
      const S = F.state, go = mode === 'find' ? -1 : 1, a = SU.P(MID - go * 14, 0), b = SU.P(MID, 0), LN = F.land, w = LN.win; S.x = a[0]; S.z = a[2]; S.gy = undefined; S.yaw = Math.atan2(b[0] - a[0], b[2] - a[2]); S.pitch = .02; S.prefer = false; S.fall = null;
      if (S.x < w.x0 + 150 || S.x > w.x0 + LN.WIN - 150 || S.z < w.z0 + 150 || S.z > w.z0 + LN.WIN - 150) LN.buildNow(S.x, S.z);
      if (S.safe) { S.safe[0] = S.x; S.safe[1] = S.z; S.safe[2] = S.yaw; } M.respawn = [S.x, S.z, S.yaw]; return { x: S.x, z: S.z, mx: m.x, mz: m.z, d: dist(m, S) }; }; }
  SM.mon = mon; SM.def = def; SM.paint = () => { const m = mon(); if (m && m.body) paint(m.body); }; SM.ready = () => { const m = mon(); return !!(m && m.body && M.ready); };
  SM.state = () => { const m = mon(), S = F.state; return m ? { state: m.state, phase: m.phase, active: M.active === m, hidden: !!m.hidden, body: !!m.body, mf: +(m.mf || 0).toFixed(2), d: +dist(m, S).toFixed(2), yaw: m.yaw, fk: m.fk, u: m.u, br: m.br, eyes: m.eyesAt, runs: SM.runs, last: SM.last,
    cough: SM.coughState, ducked: !!SM.ducked, inPic: !m.hidden && inPic(S, [m.x, m.y, m.z], 1), log: SM.log.slice(-10) } : null; };
})();
