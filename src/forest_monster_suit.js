(function () {
  const F = window.FOREST, M = F && F.monsters; if (!M || M.off || !F.roads || !F.roads.info) return;
  const cl = (x, a, b) => x < a ? a : x > b ? b : x, rnd = (a, b) => a + Math.random() * (b - a);
  const RI = F.roads.info, P = (t, q) => RI.P('V', t, q || 0, 0), BR = RI.BR, MID = (BR[0] + BR[1]) / 2;
  function tq(x, z) { const V = RI.PIECES.find(p => p.name === 'V'); let t = (x - V.x0) * V.DX + (z - V.z0) * V.DZ, p, l, tx, tz;
    for (let i = 0; i < 4; i++) { p = P(t, 0); const p1 = P(t + 1, 0); tx = p1[0] - p[0]; tz = p1[2] - p[2]; l = Math.hypot(tx, tz) || 1; t += ((x - p[0]) * tx + (z - p[2]) * tz) / (l * l); }
    p = P(t, 0); const p1 = P(t + 1, 0); tx = p1[0] - p[0]; tz = p1[2] - p[2]; l = Math.hypot(tx, tz) || 1; return { t, q: ((x - p[0]) * -tz + (z - p[2]) * tx) / l }; }
  const place = m => { const p = P(m.t, m.q); m.x = p[0]; m.y = p[1]; m.z = p[2]; };
  const eye = S => [S.x, (S.gy === undefined ? F.land.Hw(S.x, S.z) : S.gy) + S.eh, S.z];
  function look(S, m, X) { const h = m.body ? m.body.height : 3.9;
    const on = X.onScreen(S, m.x, m.y + h * .5, m.z) || X.onScreen(S, m.x, m.y + h * .9, m.z) || X.onScreen(S, m.x, m.y + .3, m.z);
    return { on, d: Math.hypot(m.x - S.x, m.z - S.z) }; }
  function boo(m, S, X) { const R = m.def.ranges, W = tq(S.x, S.z), gap = Math.abs(m.t - W.t); X.scare(m, S);
    if (gap > R.lunge + 1) { m.t = W.t - m.go * R.lunge; m.q = cl(W.q * .5, -2.4, 2.4); place(m); } m.yaw = Math.atan2(S.x - m.x, S.z - m.z); m.lookW = eye(S); }
  const step = (m, S, X, gain, w) => { const at = [m.x, m.y + .2, m.z]; X.play('knock', { at, gain, ref: 6 }); X.play('thud', { at, gain: gain * .8, rate: .8, ref: 6 }); if (F.audio && F.audio.stepAt) F.audio.stepAt(at, { weight: w, hits: 1, ref: 8, gain: gain * 1.6 }); };
  function echo(m, S, dt, X) { const mv = Math.hypot(S.x - (m.wx === undefined ? S.x : m.wx), S.z - (m.wx === undefined ? S.z : m.wz)); m.wx = S.x; m.wz = S.z; if (mv > 2) return;
    m.wv += (mv / Math.max(dt, 1e-3) - m.wv) * Math.min(1, dt * 8); const sl = m.wv > 4 ? 1.94 : 1.04, foot = g => { m.echoN++; if (F.audio && F.audio.stepAt) F.audio.stepAt([m.x, m.y + .1, m.z], { weight: 1.25, hits: 1, ref: 7, gain: g }); };
    if (m.wv > .5) { m.acc += mv; m.stillT = 0; m.moved = true; if (m.acc >= sl) { m.acc -= sl; m.echoT = m.wv > 4 ? .1 : .17; } }
    else { m.stillT += dt; if (m.moved && m.stillT > .45) { m.moved = false; m.acc = 0; foot(1.1); }
      if (m.stillT > 1.4 && M.t - m.breathAt > 6) { m.breathAt = M.t; X.play('breath', { at: [m.x, m.y + 2.1, m.z], gain: 1, ref: 3.5 }); } }
    if (m.echoT > 0 && (m.echoT -= dt) <= 0) foot(1.5 + .3 * Math.min(4, m.bt)); }
  const spotOf = (name, go) => ({ name, note: 'you start on the deck, about 30 m before the middle, walking on. Pass the middle and listen', go,
    tEntry: go > 0 ? BR[0] : BR[1], tStart: MID - go * 30, at: () => { const p = P(go > 0 ? BR[0] : BR[1]); return [p[0], p[2]]; } });
  const ID3 = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  const rX = a => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }, rY = a => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }, rZ = a => { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; };
  const mm = (a, b) => { const o = new Array(9); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) o[i * 3 + j] = a[i * 3] * b[j] + a[i * 3 + 1] * b[3 + j] + a[i * 3 + 2] * b[6 + j]; return o; };
  const mv = (R, v) => [R[0] * v[0] + R[1] * v[1] + R[2] * v[2], R[3] * v[0] + R[4] * v[1] + R[5] * v[2], R[6] * v[0] + R[7] * v[1] + R[8] * v[2]];
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], scl = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], crs = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], nrm = a => scl(a, 1 / (Math.hypot(a[0], a[1], a[2]) || 1));
  function frameRot(a, s, a2, s2) { const f = (u, v) => { u = nrm(u); v = nrm(sub(v, scl(u, dot(v, u)))); const w = crs(u, v); return [u, v, w]; }, A = f(a, s), B = f(a2, s2), R = new Array(9);
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) R[i * 3 + j] = B[0][i] * A[0][j] + B[1][i] * A[1][j] + B[2][i] * A[2][j]; return R; }
  const ss1 = (a, b, x) => { const t = cl((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  function rigK(body) { if (body.rigK) return body.rigK; const bd = body.bd, L = body.near, K = { feet: [] };
    for (let s = 0; s < 2; s++) { const b = 13 + s, A = bd[b]; let lo = 1e9, hz = -1e9, tz = 1e9; for (let i = 0; i < L.n; i++) if (L.B[i * 2] === b && L.W[i] < .5) lo = Math.min(lo, L.P[i * 3 + 1]);
      for (let i = 0; i < L.n; i++) if (L.B[i * 2] === b && L.W[i] < .5 && L.P[i * 3 + 1] < lo + .03) { const z = L.P[i * 3 + 2]; hz = Math.max(hz, z); tz = Math.min(tz, z); }
      const fv = []; for (let i = 0; i < L.n; i++) if (L.B[i * 2] === b && L.W[i] < .5 && L.P[i * 3 + 1] < A[1]) fv.push(L.P[i * 3 + 1] - A[1], L.P[i * 3 + 2] - A[2]);
      K.feet.push({ fv, up: A[1] - lo, heel: hz - A[2], toe: tz - A[2], l1: Math.hypot(...sub(bd[11 + s], bd[9 + s])), l2: Math.hypot(...sub(bd[13 + s], bd[11 + s])) }); }
    const J = body.J, eyeM = scl(add(J.eyeR, J.eyeL), .5); K.eyeM = eyeM; K.face = [0, .045, -.999];
    return (body.rigK = K); }
  const G = { duty: .55, front: .46, lift: .16, toeUp: .3, heelOff: .72, crouch: .1, sway: .032, twist: .14, roll: .05, lean: .05, chest: .02, armBack: -.03, armSwing: .3, lag: .5, narrow: .45, shRoll: .045, elbow: .2, wrist: .22 };
  function rig(bd, p, x, y, z, yaw, sc, BM, m) {
    const K = rigK(m.body), GM = {}, walk = p.g || 0, Ls = m.def.stride, ph = p.ph || 0;
    const ft = [0, 1].map(s => { const f = K.feet[s], u = (((ph / (2 * Math.PI) + s * .5) % 1) + 1) % 1, D = G.duty, ex = D * 2 * Ls, F0 = ex * G.front;
      let off, lift = 0, pit = 0, piv = 'flat';
      if (u < D) { off = F0 - u * 2 * Ls; const a = u / D; if (a < .12) { pit = G.toeUp * (1 - ss1(0, .12, a)); piv = 'heel'; } else if (a > G.heelOff) { pit = -.55 * ss1(G.heelOff, 1, a); piv = 'toe'; } }
      else { const q = (u - D) / (1 - D), cyc = q - Math.sin(2 * Math.PI * q) / (2 * Math.PI); off = F0 - ex + 2 * Ls * cyc - (u - D) * 2 * Ls; lift = G.lift * Math.pow(Math.sin(Math.PI * Math.min(1, q * 1.08)), 1.3); pit = -.55 * (1 - ss1(0, .45, q)) + G.toeUp * ss1(.55, 1, q); }
      off *= walk; lift *= walk; pit *= walk; const x0 = bd[13 + s][0] * (1 - G.narrow * walk);
      let ay = f.up + lift, az = -off; if (piv !== 'flat' || lift > 0) { const pz = piv === 'toe' || (u >= D && pit < 0) ? f.toe : f.heel, c = Math.cos(pit), si = Math.sin(pit), vy = f.up, vz = -pz;
        const ry = vy * c - vz * si, rz = vy * si + vz * c; az = -off + pz + rz; let lo = 1e9; for (let i = 0; i < f.fv.length; i += 2) lo = Math.min(lo, f.fv[i] * c - f.fv[i + 1] * si); ay = lift - lo + 0 * ry; }
      return { s, u, x: x0, y: ay, z: az, pit, stance: u < D }; });
    const dyMax = -G.crouch * walk - (p.sink || 0); let dy = dyMax;
    const kS = .018 * walk + 1e-4; let sE = 1;
    for (const f of ft) { const k = K.feet[f.s], H = bd[9 + f.s], need = Math.hypot(f.x - H[0], f.z - H[2]), Lr = (k.l1 + k.l2) * .995, hy = f.y + Math.sqrt(Math.max(0, Lr * Lr - need * need)); if (f.stance || walk < .01) sE += Math.exp(-Math.max(-40, (hy - H[1] - dyMax) / kS)); }
    dy = dyMax - kS * Math.log(sE);
    m.hipDy = dy; const sw = Math.sin(ph) * walk, cw = Math.cos(ph) * walk;
    const R0 = mm(rY(G.twist * cw + (p.twist || 0)), mm(rX(-(G.lean * walk + (p.lean || 0))), rZ(-G.roll * sw))), P0 = add(bd[0], [G.sway * sw, dy, 0]);
    const g0 = v => add(mv(R0, sub(v, bd[0])), P0); GM[0] = [R0, P0, bd[0]];
    const R1 = mm(R0, mm(rY(-G.twist * 1.6 * cw), mm(rX(-(G.chest * walk + (p.chest || 0))), rZ(G.roll * sw + G.shRoll * Math.sin(ph) * walk)))), P1 = g0(bd[1]);   const g1 = v => add(mv(R1, sub(v, bd[1])), P1); GM[1] = [R1, P1, bd[1]]; for (let i = 16; i < 19; i++) GM[i] = GM[1];
    const P2 = g1(bd[2]); let R2 = mm(R1, rZ(p.tilt || 0));
    if (m.lookW && p.look) { const Wr = rY(yaw + Math.PI), wl = sub(add(m.lookW, [0, .05, 0]), [x, y, z]),   loc = scl([Wr[0] * wl[0] + Wr[3] * wl[1] + Wr[6] * wl[2], Wr[1] * wl[0] + Wr[4] * wl[1] + Wr[7] * wl[2], Wr[2] * wl[0] + Wr[5] * wl[1] + Wr[8] * wl[2]], 1 / sc);
      const eyeP = add(mv(R1, sub(K.eyeM, bd[2])), P2), want = nrm(sub(loc, eyeP)), aim = mm(frameRot(K.face, [1, 0, 0], want, [1, 0, 0]), rZ(p.tilt || 0)); R2 = aim; }
    GM[2] = GM[15] = [R2, P2, bd[2]];
    for (let s = 0; s < 2; s++) { const sg = s ? -1 : 1, ps = ph + (s ? 0 : Math.PI), sw2 = Math.sin(ps - G.lag) * walk, sw3 = Math.sin(ps - G.lag * 1.9) * walk, A = G.armBack + G.armSwing * sw2 + (p.arm ? p.arm[s] : 0), E = .1 + G.elbow * (.5 + .5 * sw3) * walk + (p.elbow ? p.elbow[s] : 0);
      const R3 = mm(R1, mm(rX(A), rZ(sg * (.015 + .02 * walk + (p.spread || 0))))), P3 = g1(bd[3 + s]); GM[3 + s] = [R3, P3, bd[3 + s]];
      const R5 = mm(R3, rX(E)), P5 = add(mv(R3, sub(bd[5 + s], bd[3 + s])), P3); GM[5 + s] = [R5, P5, bd[5 + s]];
      const R7 = mm(R5, rX(.06 - G.wrist * Math.sin(ps - G.lag * 2.6) * walk)); GM[7 + s] = [R7, add(mv(R5, sub(bd[7 + s], bd[5 + s])), P5), bd[7 + s]]; }
    const fwd = mv(R0, [0, 0, -1]), side = [1, 0, 0];
    for (const f of ft) { const s = f.s, k = K.feet[s], H = g0(bd[9 + s]), A0 = [f.x, f.y, f.z]; let d = sub(A0, H), dl = Math.hypot(...d); const mx = (k.l1 + k.l2) * .999; if (dl > mx) { d = scl(d, mx / dl); dl = mx; }
      const A = add(H, d), dn = scl(d, 1 / dl), ca = cl((k.l1 * k.l1 + dl * dl - k.l2 * k.l2) / (2 * k.l1 * dl), -1, 1), pp = nrm(sub(fwd, scl(dn, dot(fwd, dn)))), Kn = add(H, add(scl(dn, ca * k.l1), scl(pp, Math.sqrt(1 - ca * ca) * k.l1)));
      const R9 = frameRot(sub(bd[11 + s], bd[9 + s]), side, sub(Kn, H), side), R11 = frameRot(sub(bd[13 + s], bd[11 + s]), side, sub(A, Kn), side), R13 = rX(f.pit);
      GM[9 + s] = [R9, H, bd[9 + s]]; GM[11 + s] = [R11, Kn, bd[11 + s]]; GM[13 + s] = [R13, A, bd[13 + s]]; }
    const Wr = rY(yaw + Math.PI), T = [x, y, z];
    for (let b = 0; b < 19; b++) { const g = GM[b] || GM[1], R = mm(Wr, g[0]).map(v => v * sc), t = add(scl(mv(Wr, sub(g[1], mv(g[0], g[2]))), sc), T), o = b * 12; for (let i = 0; i < 9; i++) BM[o + i] = R[i]; BM[o + 9] = t[0]; BM[o + 10] = t[1]; BM[o + 11] = t[2]; }
    for (let i = 0; i < 9; i++) BM[19 * 12 + i] = Wr[i] * sc; BM[19 * 12 + 9] = x; BM[19 * 12 + 10] = y; BM[19 * 12 + 11] = z;
    m.feetW = ft.map(f => { const q = mv(Wr, [f.x, 0, f.z]); return [x + q[0] * sc, y, z + q[2] * sc, f.stance ? 1 : 0]; }); }
  M.define({
    id: 'suit0', name: 'Tall man', body: { file: 'c_suit0f.bin', tint: [1, 1, 1], des: .15, lift: 0 }    , voice: 'suit0', sounds: ['suit0', 'breath'],
    feet: { weight: 1.2, hits: 1, ref: 14, gain: 2 }  , grime: false  ,
    scale: 1, lodNear: 14  , speed: 4.8, stride: 1.5  , dread: 1, testDist: 45, scareHold: 1.1  , lunge: 5.5, flash: .3,
    ranges: { trigger: 8, behind: [5, 6], again: 4, grab: 8, seeMax: 50, lunge: 5.5, catch: 1.5, giveUp: 45, tireT: 10, tireD: 11  , seeTorch: 52, seeDark: 52, seeDay: 70 },
    spots: [spotOf('viaduct \u2014 from the west', 1), Object.assign(spotOf('viaduct \u2014 from the east', -1), { menu: false })  ],
    home(m, S) { m.go = m.spot.go; m.t = MID; m.q = 0; place(m); const p = m.spot.at(); m.hx = p[0]; m.hz = p[1]; m.trunk = null; m.phase = 'wait'; m.bt = 0; m.hidden = true; m.again = false; m.yaw = 0; m.lookW = null; },
    reset(m) { m.phase = 'wait'; m.bt = 0; m.again = false; m.hidden = true; m.lookW = null; m.walked = 0; m.acc = 0; m.echoT = 0; m.stillT = 0; m.moved = false; m.wx = undefined; m.wv = 0; m.breathAt = -99; m.echoN = 0; m.cut = false; },
    rig,
    pose(m) {
      if (m.state === 'chase') return { g: cl((m.walked || 0) / (m.def.stride * .6), 0, 1), ph: m.ph, tilt: .1, look: m.lookW ? m.lookW.map(v => Math.round(v * 20) / 20) : 0 };
      if (m.state === 'scare') { const k = ss1(0, .5, m.ts), c = m.cut && m.ts > .68; return { g: 0, tilt: (c ? -.3 : .22) * k, chest: (c ? .09 : .05) * k, lean: .03 * k,   look: m.lookW ? m.lookW.map(v => Math.round(v * 20) / 20) : 0 }; }
      return { g: 0, tilt: .12, look: m.lookW ? m.lookW.map(v => Math.round(v * 2) / 2) : 0 };
    },
    states: {
      lurk(m, S, dt, X) { if (S.dead) return; const R = m.def.ranges, W = tq(S.x, S.z);
        if (m.phase === 'wait') {
          if (Math.abs(W.q) < 6 && W.t > BR[0] + 8 && W.t < BR[1] - 8 && (W.t - MID) * m.go > 1) { m.gap = rnd(R.behind[0], R.behind[1]); m.t = W.t - m.go * m.gap; m.q = cl(W.q * .4, -2, 2); place(m); m.yaw = Math.atan2(S.x - m.x, S.z - m.z); m.hidden = false; m.phase = 'behind'; m.bt = 0; m.hops = 1;
            step(m, S, X, 1.3, 1.2); } return; }
        m.bt += dt; m.lookW = eye(S);
        const L = look(S, m, X); if (L.on && L.d < R.seeMax) return boo(m, S, X);
        m.t = W.t - m.go * m.gap; m.q += cl(cl(W.q * .4, -2, 2) - m.q, -2 * dt, 2 * dt); place(m); m.yaw = Math.atan2(S.x - m.x, S.z - m.z); echo(m, S, dt, X);
        if (m.bt > R.again && !m.again) { m.again = true; m.gap = Math.min(m.gap, 3); m.t = W.t - m.go * m.gap; place(m); step(m, S, X, 2.4, 1.6); }
        if (m.bt > R.again + R.grab) { m.t = W.t - m.go * 1; m.q = cl(W.q, -2.4, 2.4); place(m); m.yaw = Math.atan2(S.x - m.x, S.z - m.z); X.catchPlayer(m, S); }   },
      scare(m, S, dt, X) { const FX = M.fxs; m.lookW = eye(S); if (FX) { FX.fovK = Math.min(FX.fovK, 1 - .15 * ss1(.1, .95, m.ts)); if (m.ts > .6 && !m.cut) { m.cut = true; FX.dark = .15; } } return X.common.scare(m, S, dt); },
      chase(m, S, dt, X) { const R = m.def.ranges, d = Math.hypot(m.x - S.x, m.z - S.z); m.chaseT += dt; m.lookW = eye(S); if (S.fall) return X.giveUp(m, S); if (d < R.catch) return X.catchPlayer(m, S);
        if (m.chaseT < dt * 1.5) { m.walked = 0; m.ph = 0; m.lastStep = 0; }
        const v = m.def.speed * ss1(0, .9, m.chaseT);
        const W = tq(S.x, S.z), lo = BR[0] - 20, hi = BR[1] + 20, t0 = m.t, q0 = m.q, stp = Math.min(Math.abs(W.t - m.t), v * dt) * Math.sign(W.t - m.t);
        m.t = cl(m.t + stp, lo, hi); m.q = cl(m.q + cl(W.q - m.q, -1.2 * dt, 1.2 * dt), -4.2, 4.2); place(m);
        let a = Math.atan2(S.x - m.x, S.z - m.z) - m.yaw; a = Math.atan2(Math.sin(a), Math.cos(a)); m.yaw += a * Math.min(1, dt * 3);
        const moved = Math.hypot(m.t - t0, m.q - q0); m.walked = (m.walked || 0) + moved; m.ph += moved / m.def.stride * Math.PI;
        if (Math.floor(m.ph / Math.PI) !== m.lastStep) { m.lastStep = Math.floor(m.ph / Math.PI); if (d < 80) { const ft = m.def.feet, fw = m.feetW && m.feetW[m.lastStep & 1], at = fw ? [fw[0], m.y + .05, fw[2]] : [m.x, m.y + .1, m.z]; if (F.audio && F.audio.stepAt) F.audio.stepAt(at, { weight: ft.weight, hits: ft.hits, ref: ft.ref, gain: ft.gain }); m.steps = (m.steps || 0) + 1; } }
        const atEnd = (m.t <= lo || m.t >= hi) && Math.abs(W.t - m.t) > 3;
        if (atEnd || d > R.giveUp || (m.chaseT > R.tireT && d > R.tireD)) X.giveUp(m, S); }
    }
  });
  const goto0 = M.goto;
  M.goto = function (i, mode) { const m = M.list[i], r = goto0.call(M, i, mode); if (!m || m.def.id !== 'suit0') return r; const S = F.state, L = F.land, w = L.win, sp = m.spot, e = sp.at(); let p, yaw = 0;
    if (mode === 'find') { const tt = sp.tEntry - sp.go * 60; p = null;
      for (const q of [16, -16, 24, -24, 34, -34, 10, -10]) { const c = P(tt, q), x = c[0], z = c[2]; if (!M.ctx.walkable(x, z) || F.roads.blocked(x, z, 0) || F.edge.out(x, z, 3)) continue; const k = F.findClear(x, z, 0, 1.6, 4); if (M.ctx.walkable(k[0], k[1])) { p = [k[0], k[1]]; break; } }
      if (!p) { const c = P(tt, 16); p = [c[0], c[2]]; } yaw = Math.atan2(e[0] - p[0], e[1] - p[1]) + (Math.random() < .5 ? -1 : 1) * rnd(1.5, 2.8); }
    else { const c = P(sp.tStart, 0), n = P(sp.tStart + sp.go * 20, 0); p = [c[0], c[2]]; yaw = Math.atan2(n[0] - c[0], n[2] - c[2]); }
    S.x = p[0]; S.z = p[1]; S.gy = undefined; S.yaw = yaw; S.pitch = .04; S.prefer = false; S.fall = null; S.flash = !!(F.torchOK && F.torchOK());
    if (S.x < w.x0 + 150 || S.x > w.x0 + L.WIN - 150 || S.z < w.z0 + 150 || S.z > w.z0 + L.WIN - 150) L.buildNow(S.x, S.z);
    if (S.safe) { S.safe[0] = S.x; S.safe[1] = S.z; S.safe[2] = S.yaw; } M.respawn = [S.x, S.z, S.yaw]; return { x: S.x, z: S.z, mx: m.x, mz: m.z, d: Math.hypot(m.x - S.x, m.z - S.z) }; };
  M.suit = { tq, P, place, MID };
})();
