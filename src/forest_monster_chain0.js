(function () {
  const F = window.FOREST, M = F && F.monsters, K = F && F.monsterKit; if (!M || M.off || !K) return;
  const X = M.ctx, PI = Math.PI, cl = K.cl, ss = K.ss, rnd = K.rnd, wrap = K.wrap, { rx, ry, rz, m3, mv, sub } = K.mat, ID = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  const R0 = { catch: 2.2, giveUp: 100, walkLet: 40, seeTorch: 40, seeDark: 26, seeDay: 75, hear: 95, engage: 70, leash: 85, drop: 115, side: [15, 17.5], aft: 1.85, shy: .5, coverR: 7, uncover: 2, near: 6, slip: 9.5,
    lungeAfter: [10, 16], lungeV: 5.2, lungeStop: 8, stareT: 1.6, heard: 60, sprintT: .6, rushT: 1.25, rushV: 6.6, rushOff: .3, fore: [13.5, 27], lat: [.85, 6], out: 12, flashD: 9.5, seen: .26, mid: .13, high: .4, beam: .34, aim: .2, calm: 1.1,
    hold: 1.1, holdMax: 2.2, clearT: .9, face: 3.4, faceMax: 4.2, endD: 1.9, follow: 1.1, wayW: 3.2, walkCatch: 1.5, standCatch: 1.6, loose: 2.6, open: 3.2, fog: [21, 25]  , stand: .8, vBurst: 11.5, zoom: .62, backAway: .7, backD: 6.5, backStop: 5.4, backV: 5.8, backT: 1.3, vWalkK: .5, vStand: .4, standWait: 1.6, gain: [.4, .45, 2.4], accel: 3, brake: 6, grabT: .5, grabD: [.85, 1.45] };
  const len = v => Math.hypot(v[0], v[1], v[2]), nrm = v => { const l = len(v) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }, mix3 = (a, b, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];
  const SN = { log: [], n: 0 }, AC = () => { const A = F.audio; return A && A.on && !A.off && A.ctxObj ? A.ctxObj : null; };
  const tbuf = f => { const T = F.monsterSounds, r = T && T.rows && T.rows.chain0; return r && r.ready && T.bufs ? T.bufs[f] : null; };
  function piece(o) { const c = AC(), b = tbuf(o.f); if (!c || !b) return false;
    try { const s = c.createBufferSource(), g = c.createGain(), p = c.createPanner(), t = c.currentTime + .005 + (o.when || 0), rate = o.rate || 1, off = cl(o.off, 0, Math.max(0, b.duration - .05)), d = Math.min(o.dur, b.duration - off), real = d / rate; s.buffer = b; s.playbackRate.value = rate;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(o.gain, t + Math.min(.004, real * .1)); g.gain.setValueAtTime(o.gain, t + real * .6); g.gain.linearRampToValueAtTime(0, t + real);
      p.panningModel = 'equalpower'; p.distanceModel = 'inverse'; p.refDistance = o.ref || 12; p.rolloffFactor = 1; p.maxDistance = 300; p.positionX.value = o.at[0]; p.positionY.value = o.at[1]; p.positionZ.value = o.at[2];
      s.connect(g); g.connect(p); p.connect(F.audio.out); s.start(t, off, d); SN.n++; return true; } catch (e) { return false;   } }
  function chains(m, S, what, k, at, n) { k = cl(k === undefined ? .5 : k, 0, 1.5); at = at || [m.x, m.y + .7, m.z]; let heard = 0; const hit = (g, when, rate, soft) => piece({ f: 'h_chain0.mp3', off: (2 * (Math.random() * 7 | 0) + (soft ? 1 : 0)) * .375 - .008, dur: soft ? .16 : .3, at, gain: g, rate, when, ref: 14 }), scr = (g, when, d, rate) => piece({ f: 'p44.mp3', off: rnd(.22, 1.3), dur: d, at, gain: g * 2.6, rate, when, ref: 14 });
    if (what === 'link') { for (let i = 0; i < (n || 1); i++) if (hit((.35 + .5 * k) * (i ? .7 : 1), i * rnd(.07, .13), rnd(.92, 1.1) + .25 * k, k < .45)) heard++; }
    else if (what === 'drag') { if (scr(.2 + .4 * k, 0, rnd(.28, .5), rnd(.62, .8) + .2 * k)) heard++; if (Math.random() < .6 && hit(.2 + .3 * k, rnd(.1, .25), rnd(.9, 1.05), true)) heard++; }
    else if (what === 'whip') { if (scr(.9, 0, .5, 1.1)) heard++; for (let i = 0; i < 4; i++) if (hit(1.1 - i * .15, .03 + i * .085, 1.15 + i * .06)) heard++; }
    else if (what === 'settle') { if (hit(.22 + .2 * k, 0, .85, true)) heard++; }
    if (!heard && AC()) { if (K.say(m, 'knock', { at, gain: what === 'whip' ? 1 : .2 + .45 * k, rate: what === 'drag' ? rnd(1.3, 1.6) : rnd(1.7, 2.3), ref: 14 })) heard = 1; }
    SN.log.push({ t: +M.t.toFixed(2), what, k: +k.toFixed(2), d: S ? +Math.hypot(at[0] - S.x, at[2] - S.z).toFixed(1) : 0, w: K.W.cls, s: m.state + ':' + m.phase, heard }); if (SN.log.length > 400) SN.log.shift(); }
  function footfall(m, S, s, v) { const at = [m.kFt[s].x, m.y + .1, m.kFt[s].z]; m.steps = (m.steps || 0) + 1; if (F.audio && F.audio.stepAt) F.audio.stepAt(at, { weight: .85, hits: 1, gain: .7 + .12 * v, ref: 9 });
    if (v > 3.4) chains(m, S, 'link', .7, null, 2); else if (v > .25) { if (s) chains(m, S, 'drag', v / 2.6); else chains(m, S, 'link', .2 + v / 5); } }
  function jointRT(BM, c, p, R, t) { p *= 12; c *= 12; const A = BM.subarray(p, p + 12); for (let i = 0; i < 3; i++) { const a = A[i * 3], b = A[i * 3 + 1], d = A[i * 3 + 2]; BM[c + 9 + i] = a * t[0] + b * t[1] + d * t[2] + A[9 + i]; BM[c + i * 3] = a * R[0] + b * R[3] + d * R[6]; BM[c + i * 3 + 1] = a * R[1] + b * R[4] + d * R[7]; BM[c + i * 3 + 2] = a * R[2] + b * R[5] + d * R[8]; } }
  const joint = (BM, c, p, v, R) => jointRT(BM, c, p, R, [v[0] - (R[0] * v[0] + R[1] * v[1] + R[2] * v[2]), v[1] - (R[3] * v[0] + R[4] * v[1] + R[5] * v[2]), v[2] - (R[6] * v[0] + R[7] * v[1] + R[8] * v[2])]);
  function bones(bd, p, x, y, z, yaw, sc, BM) { const W = ry(yaw + PI), o = 19 * 12; for (let i = 0; i < 9; i++) BM[o + i] = W[i] * sc; BM[o + 9] = x; BM[o + 10] = y - (p.bob || 0) * sc; BM[o + 11] = z;
    const T = p.thigh || [0, 0], Kn = p.knee || [0, 0], A = p.arm || [0, 0], SP = p.spread || [0, 0], E = p.elbow || [0, 0], R = m3(ry(p.twist || 0), rx(p.lean || 0)), lk = p.legLock || 0, AB = p.abd;
    joint(BM, 0, 19, bd[0], p.roll ? m3(R, rz(p.roll)) : R); joint(BM, 1, 0, bd[1], p.cYaw || p.cRoll ? m3(ry(p.cYaw || 0), m3(rx(p.chest || 0), rz(p.cRoll || 0))) : rx(p.chest || 0));
    joint(BM, 2, 1, bd[2], m3(ry(p.headYaw || 0), m3(rx(p.headPitch || 0), rz(p.tilt || 0))));
    for (let s = 0; s < 2; s++) { joint(BM, 3 + s, 1, bd[3 + s], m3(rx(A[s]), rz((s ? -1 : 1) * SP[s]))); joint(BM, 5 + s, 3 + s, bd[5 + s], rx(E[s])); joint(BM, 7 + s, 5 + s, bd[7 + s], p.wrist ? rx(p.wrist[s]) : ID);
      joint(BM, 9 + s, 0, bd[9 + s], lk ? m3(m3(rz(-(p.roll || 0) * lk), rx(-(p.lean || 0))), m3(ry(-(p.twist || 0) * lk), AB ? m3(rz(AB[s]), rx((p.lean || 0) + T[s])) : rx((p.lean || 0) + T[s]))) : rx(T[s]));
      joint(BM, 11 + s, 9 + s, bd[11 + s], rx(Kn[s])); joint(BM, 13 + s, 11 + s, bd[13 + s], !p.ankle ? rx(-(T[s] + Kn[s]) * .6) : AB ? m3(rx(p.ankle[s]), m3(rz(-AB[s]), m3(ry(p.fyaw ? p.fyaw[s] : 0), rx(p.toe ? p.toe[s] : 0)))) : rx(p.ankle[s])); }
    joint(BM, 15, 2, bd[2], ID); for (let i = 16; i < 19; i++) joint(BM, i, 1, bd[1], ID); }
  const boneAt = (BM, b, q) => { const o = b * 12; return [BM[o] * q[0] + BM[o + 1] * q[1] + BM[o + 2] * q[2] + BM[o + 9], BM[o + 3] * q[0] + BM[o + 4] * q[1] + BM[o + 5] * q[2] + BM[o + 10], BM[o + 6] * q[0] + BM[o + 7] * q[1] + BM[o + 8] * q[2] + BM[o + 11]]; };
  const TB = new Float32Array(32 * 12);
  const NJ = 6, LINE = [[[.404, 1.065, -.051], [.421, .89, 0], [.448, .712, .032], [.481, .536, .069], [.535, .369, .12], [.589, .201, .171], [.625, .09, .205], [.647, .049, .232], [.707, .043, .338], [.768, .037, .444], [.828, .031, .55], [.858, .03, .667], [.882, .03, .787], [.908, .125, .915]],
    [[-.364, .99, -.027], [-.388, .817, .017], [-.414, .641, .049], [-.455, .471, .091], [-.511, .307, .144], [-.566, .143, .196], [-.606, .049, .241], [-.666, .043, .345], [-.726, .037, .45], [-.785, .031, .554], [-.831, .03, .665], [-.874, .03, .778], [-.937, .03, .947], [-.962, .06, .995]]];
  const CH = LINE.map((C, s) => { const al = [0]; for (let i = 1; i < C.length; i++) al.push(al[i - 1] + len(sub(C[i], C[i - 1]))); const L = al[al.length - 1], seg = L / NJ, pt = u => { u = cl(u, 0, L); let i = 1; while (i < C.length - 1 && al[i] < u) i++; return mix3(C[i - 1], C[i], (u - al[i - 1]) / (al[i] - al[i - 1])); };
    const rest = []; for (let j = 0; j <= NJ; j++) rest.push(pt(j * seg)); return { C, al, L, seg, rest, tan: rest.map((p, j) => nrm(sub(rest[Math.min(NJ, j + 1)], rest[Math.max(0, j - 1)]))), bone: j => j ? 19 + s * NJ + j : 5 + s, r: rest.map((p, j) => j === NJ ? Math.max(.035, p[1] - .005) : .035) }; });
  function along(c, p) { let best = [0, 1e9]; for (let i = 1; i < c.C.length; i++) { const a = c.C[i - 1], d = sub(c.C[i], a), u = cl(((p[0] - a[0]) * d[0] + (p[1] - a[1]) * d[1] + (p[2] - a[2]) * d[2]) / (d[0] * d[0] + d[1] * d[1] + d[2] * d[2]), 0, 1), e = len(sub(p, mix3(a, c.C[i], u))); if (e < best[1]) best = [c.al[i - 1] + u * (c.al[i] - c.al[i - 1]), e]; } return best; }
  function bind(L) { if (L.kChain !== undefined) return L.kChain; const pick = [], sp = [[9, 0, 0], [9, 0, 0]];
    for (let i = 0; i < L.n; i++) { const a = L.B[i * 2], b = L.B[i * 2 + 1], w = L.W[i], y = L.P[i * 3 + 1], x = L.P[i * 3]; if (y > 1.12 || Math.abs(x) < .3) continue; const s = x > 0 ? 0 : 1, arm = 5 + s;
      if (!((a === 0 && (w === 0 || b === arm || b === 0)) || (a === arm && (w > 0 ? b === 0 : y < 1.07)))) continue; const q = along(CH[s], [x, y, L.P[i * 3 + 2]]); if (q[1] > .26) continue; pick.push([i, s, q[0]]); sp[s][0] = Math.min(sp[s][0], q[0]); sp[s][1] = Math.max(sp[s][1], q[0]); sp[s][2]++; }
    if (sp.some((q, s) => q[2] < 40 || q[0] > .25 * CH[s].L || q[1] < .9 * CH[s].L)) return (L.kChain = 0);
    for (const [i, s, u0] of pick) { const c = CH[s], u = cl(u0 / c.seg, 0, NJ), j = Math.min(NJ - 1, Math.floor(u)); L.B[i * 2] = c.bone(j); L.B[i * 2 + 1] = c.bone(j + 1); L.W[i] = cl(u - j, 0, 1); }
    return (L.kChain = pick.length); }
  function arc(u, v) { const c = u[0] * v[0] + u[1] * v[1] + u[2] * v[2], x = u[1] * v[2] - u[2] * v[1], y = u[2] * v[0] - u[0] * v[2], z = u[0] * v[1] - u[1] * v[0];
    if (c < -.9995) { const a = nrm(Math.abs(u[0]) < .9 ? [0, -u[2], u[1]] : [-u[2], 0, u[0]]); return [2 * a[0] * a[0] - 1, 2 * a[0] * a[1], 2 * a[0] * a[2], 2 * a[1] * a[0], 2 * a[1] * a[1] - 1, 2 * a[1] * a[2], 2 * a[2] * a[0], 2 * a[2] * a[1], 2 * a[2] * a[2] - 1]; }
    const k = 1 / (1 + c); return [c + k * x * x, k * x * y - z, k * x * z + y, k * x * y + z, c + k * y * y, k * y * z - x, k * x * z - y, k * y * z + x, c + k * z * z]; }
  function chainBones(BM, pts, yaw) { const Wr = ry(yaw + PI); for (let s = 0; s < 2; s++) { const c = CH[s], p = pts[s]; for (let j = 1; j <= NJ; j++) { const R = m3(arc(mv(Wr, c.tan[j]), nrm(sub(p[Math.min(NJ, j + 1)], p[j - 1]))), Wr), q = mv(R, c.rest[j]), o = c.bone(j) * 12; for (let i = 0; i < 9; i++) BM[o + i] = R[i]; BM[o + 9] = p[j][0] - q[0]; BM[o + 10] = p[j][1] - q[1]; BM[o + 11] = p[j][2] - q[2]; } } }
  const GC = { g: 9.8, air: .98, rub: .45, stick: .1, it: 5, h: .0125 };
  const world = (m, q) => { const c = Math.cos(m.yaw), s = Math.sin(m.yaw); return [m.x - q[0] * c - q[2] * s, m.y + q[1], m.z + q[0] * s - q[2] * c]; };
  function seed(m, s, a) { const c = CH[s], p = c.rest.map(q => world(m, q)); p[0] = a.slice(); for (let j = 1; j <= NJ; j++) p[j][1] = Math.max(p[j][1], X.groundY(p[j][0], p[j][2]) + c.r[j]); return { p, q: p.map(v => v.slice()), still: 0, asleep: false, hit: 0 }; }
  function swing(st, s, a, dt, near) { const c = CH[s], p = st.p, q = st.q, a0 = p[0], da = len(sub(a, a0)); if (st.asleep) { if (da < .0008) return 0; st.asleep = false; }
    const n = Math.max(1, Math.min(5, Math.ceil(dt / GC.h))), h = dt / n, gy = [0], p0 = p.map(v => v.slice()); for (let j = 1; j <= NJ; j++) gy.push(X.groundY(p[j][0], p[j][2]) + c.r[j]); st.hit = 0; st.calm = da < .0005 ? (st.calm || 0) + dt : 0; const air = st.calm > .15 ? .9 : GC.air;
    for (let k = 1; k <= n; k++) { p[0] = mix3(a0, a, k / n);
      for (let j = 1; j <= NJ; j++) { const P = p[j], Q = q[j], f = P[1] <= gy[j] + .004 ? 1 - GC.rub : air, vx = (P[0] - Q[0]) * f, vy = (P[1] - Q[1]) * air, vz = (P[2] - Q[2]) * f; Q[0] = P[0]; Q[1] = P[1]; Q[2] = P[2]; P[0] += vx; P[1] += vy - GC.g * h * h; P[2] += vz; }
      for (let it = 0; it < GC.it; it++) { for (let j = 0; j < NJ; j++) { const A = p[j], B = p[j + 1], dx = B[0] - A[0], dy = B[1] - A[1], dz = B[2] - A[2], d = Math.hypot(dx, dy, dz) || 1e-6, e = (d - c.seg) / d, wa = j ? .5 : 0, wb = 1 - wa; A[0] += dx * e * wa; A[1] += dy * e * wa; A[2] += dz * e * wa; B[0] -= dx * e * wb; B[1] -= dy * e * wb; B[2] -= dz * e * wb; }
        for (let j = 1; j <= NJ; j++) { const P = p[j]; if (P[1] < gy[j]) { if (!it) st.hit = Math.max(st.hit, (q[j][1] - P[1]) / h); P[1] = gy[j]; } if (near) for (const t of near) { const ex = P[0] - t.x, ez = P[2] - t.z, e = Math.hypot(ex, ez), rr = t.r + .05; if (e < rr && e > 1e-5) { P[0] = t.x + ex / e * rr; P[2] = t.z + ez / e * rr; } } } }
      for (let j = 1; j <= NJ; j++) { const P = p[j], Q = q[j]; if (P[1] <= gy[j] + .004 && Math.hypot(P[0] - Q[0], P[2] - Q[2]) < GC.stick * h) { P[0] = Q[0]; P[2] = Q[2]; } } }
    let mvd = 0; for (let j = 1; j <= NJ; j++) mvd = Math.max(mvd, len(sub(p[j], p0[j]))); if (mvd < .0012 && da < .0005) st.still++; else st.still = 0; if (st.still > 10 || (st.calm > .9 && mvd < .004)) { st.asleep = true; for (let j = 1; j <= NJ; j++) q[j] = p[j].slice(); } return mvd; }
  function rig(bd, p, x, y, z, yaw, sc, BM, m) { bones(bd, p, x, y, z, yaw, sc, BM); const c = p.ch, at = { x, y, z, yaw };
    chainBones(BM, CH.map((q, s) => q.rest.map((r, j) => !j ? boneAt(BM, 5 + s, r) : c ? [x + c[(s * NJ + j - 1) * 3], y + c[(s * NJ + j - 1) * 3 + 1], z + c[(s * NJ + j - 1) * 3 + 2]] : world(at, r))), yaw); }
  const GAIT = [[.34, .12, .3, .38, .44, .52, .07, .02], [.5, .42, .5, .52, .32, .34, .1, .06], [.56, .5, .6, .62, .27, .27, .2, .17]];
  function stepOf(v) { const u = v < 2.8 ? cl((v - 1.3) / 1.5, 0, 1) : 1 + cl((v - 2.8) / 1.8, 0, 1), i = Math.min(1, Math.floor(u)), k = u - i, g = GAIT[i].map((x, j) => x + (GAIT[i + 1][j] - x) * k); return { F: [g[0], g[1]], B: [g[2], g[3]], T: [g[4], g[5]], up: [g[6], g[7]], fly: v > 3 }; }
  const NEUT = [.06, -.05], FX0 = [.11, -.11];
  const base = (m, s, o) => { const c = Math.cos(m.yaw), n = Math.sin(m.yaw); return [m.x - c * FX0[s] + n * o, m.z + n * FX0[s] + c * o]; };
  function feetSeed(m) { m.kFt = [0, 1].map(s => { const q = base(m, s, NEUT[s]); return { x: q[0], z: q[1], yaw: m.yaw, y0: m.yaw, on: true, t: 0, T: .4, x0: 0, z0: 0, up: 0, h: 0, to: [0, 0] }; }); m.kPx = m.x; m.kPz = m.z; m.kIdle = 0; }
  function feet(m, S, dt) { if (!m.kFt || Math.hypot(m.x - m.kPx, m.z - m.kPz) > 1.5) feetSeed(m); const vx = (m.x - m.kPx) / dt, vz = (m.z - m.kPz) / dt, v = Math.hypot(vx, vz), G = stepOf(v), Ft = m.kFt, go = v > .12, ux = go ? vx / v : Math.sin(m.yaw), uz = go ? vz / v : Math.cos(m.yaw); m.kPx = m.x; m.kPz = m.z;
    m.kIdle = go ? 0 : m.kIdle + dt; let pick = -1, over = 0;
    for (let s = 0; s < 2; s++) { const f = Ft[s], o = Ft[1 - s]; if (!f.on) continue; const b0 = base(m, s, 0), rx0 = f.x - b0[0], rz0 = f.z - b0[1], al = rx0 * ux + rz0 * uz, sd = Math.abs(rx0 * uz - rz0 * ux); let ov = go ? Math.max(-G.B[s] - al, sd - .2, Math.abs(wrap(f.yaw - m.yaw)) - .9) : -1;
      if (m.kIdle > .4) { const n = base(m, s, NEUT[s]); ov = Math.max(Math.hypot(f.x - n[0], f.z - n[1]) - .2, Math.abs(wrap(f.yaw - m.yaw)) - .5); }
      if (ov > 0 && (o.on || (G.fly && o.t > o.T * .45) || ov > .3 || Math.hypot(rx0, rz0) > 1) && ov > over) { over = ov; pick = s; }
      if (ov > .12 && !o.on) o.T = Math.max(o.t + dt, o.T - dt * 1.5); }
    if (pick >= 0) { const f = Ft[pick], k = ss(0, .8, v); f.on = false; f.t = 0; f.T = G.T[pick] * (go ? 1 : 1.2); f.x0 = f.x; f.z0 = f.z; f.y0 = f.yaw; f.h = G.up[pick] * (go ? 1 : .6); f.to = go ? [ux * G.F[pick] * k, uz * G.F[pick] * k, NEUT[pick] * (1 - k)] : [0, 0, NEUT[pick]]; }
    for (let s = 0; s < 2; s++) { const f = Ft[s]; if (f.on) { f.up = 0; continue; } f.t += dt; const u = cl(f.t / f.T, 0, 1), e = u - Math.sin(2 * PI * u) / (2 * PI), rem = Math.max(0, f.T - f.t), b0 = base(m, s, f.to[2]), tx = b0[0] + f.to[0] + vx * rem, tz = b0[1] + f.to[1] + vz * rem;
      f.x = f.x0 + (tx - f.x0) * e; f.z = f.z0 + (tz - f.z0) * e; f.yaw = m.yaw + wrap(f.y0 - m.yaw) * (1 - e); f.up = f.h * Math.pow(Math.sin(PI * u), 1.2); if (u >= 1) { f.on = true; f.up = 0; footfall(m, S, s, v); } }
    return v; }
  const hipsOf = (b, p) => { const bd = b.bd, R = m3(m3(ry(p.twist || 0), rx(p.lean || 0)), rz(p.roll || 0)); return [0, 1].map(s => { const v = mv(R, sub(bd[9 + s], bd[0])); return [v[0] + bd[0][0], v[1] + bd[0][1], v[2] + bd[0][2]]; }); };
  function legs(b, tg, p, crouch, toe) { const k = K.body(b), H = hipsOf(b, p); let sE = Math.exp(crouch / .02);
    for (let s = 0; s < 2; s++) { const g = k.legs[s], dx = tg[s][0] - H[s][0], dz = tg[s][2] - H[s][2], Rr = (g.l1 + g.l2) * .985; sE += Math.exp((H[s][1] - (tg[s][1] + Math.sqrt(Math.max(0, Rr * Rr - dx * dx - dz * dz)))) / .02); }
    p.bob = Math.min(.02 * Math.log(sE), crouch + .32); p.thigh = [0, 0]; p.knee = [0, 0]; p.ankle = [0, 0]; p.abd = [0, 0]; p.toe = toe; p.legLock = 1;
    for (let s = 0; s < 2; s++) { const g = k.legs[s], dx = tg[s][0] - H[s][0], dy = tg[s][1] - (H[s][1] - p.bob), dz = tg[s][2] - H[s][2], vy = -Math.hypot(dx, dy), al = Math.atan2(-dz, -vy), D = cl(Math.hypot(vy, dz), Math.abs(g.l1 - g.l2) + .01, (g.l1 + g.l2) * .999);
      const t1 = al + Math.acos(cl((g.l1 * g.l1 + D * D - g.l2 * g.l2) / (2 * g.l1 * D), -1, 1)), ky = -g.l1 * Math.cos(t1), kz = -g.l1 * Math.sin(t1), t2 = Math.atan2(D * Math.sin(al) + kz, D * Math.cos(al) + ky);
      p.thigh[s] = t1 - g.t0 - (p.lean || 0); p.knee[s] = t2 - g.s0 - (t1 - g.t0); p.ankle[s] = -(t2 - g.s0); p.abd[s] = Math.atan2(dx, -dy) - Math.atan2(g.A[0] - g.H[0], g.H[1] - g.A[1]); } }
  const ACT = { stand: [-.05, -.26, .05, .16, .03, -.06, -.1, .07, .1, .12, .08, 0, 0], walk: [-.1, -.34, .06, .12, .06, -.16, -.22, .08, .11, .2, .12, 0, 0], run: [-.36, -.2, 0, .05, .1, 1.15, 1.3, .22, .28, .3, .22, -.25, -.25],
    coil: [-.3, -.5, .1, .2, .22, -.5, -.4, .1, .12, .9, .8, 0, 0], burst: [-.5, -.34, .04, .1, .16, 1.3, 1.38, .62, .68, .38, .3, -.35, -.3], reach: [-.52, -.36, -.07, .16, .16, 2.05, 1.45, .18, .5, .25, .35, -.45, -.35], creep: [-.2, -.32, .08, .2, .1, .85, .7, .28, .34, .5, .42, -.3, -.2],
    grab: [-.42, -.4, 0, 0, .2, 2.0, 2.08, -.16, -.14, .3, .26, -.5, -.5], stare: [-.02, -.18, .1, .28, .02, -.04, -.06, .06, .08, .08, .06, 0, 0] };
  const NK = 15, OM = [9, 9, 9, 11, 9, 11, 11, 11, 11, 12, 12, 12, 12, 12, 12], ZE = [1, 1, 1, .8, 1, .42, .42, .5, .5, .45, .45, .6, .6, .85, .85];
  function snap(m, act, look) { const a = ACT[act]; m.kX = new Float64Array(NK); m.kVv = new Float64Array(NK); for (let i = 0; i < 13; i++) m.kX[i] = a[i]; m.kX[13] = look ? look[0] : 0; m.kX[14] = look ? look[1] : .2; m.kAct = act; }
  function faceOf(m, p) { const J = m.body.J, e = K.body(m.body).eye, q = J && J.mouth ? [(e[0] * 3 + J.mouth[0] * 2) / 5, (e[1] * 3 + J.mouth[1] * 2) / 5, (e[2] * 3 + J.mouth[2] * 2) / 5] : e; return K.fk(m, p || m.kPose || {}, 2, q); }
  function frame(m, S, dt) { const b = m.body; if (!b) return; if (b.near.kChain === undefined) { bind(b.near); bind(b.far); } if (!m.kX) snap(m, m.kAct || 'stand');
    const v = feet(m, S, dt), Ft = m.kFt, A = ACT[m.kAct] || ACT.stand, Xs = m.kX, V = m.kVv, tg = new Array(NK), e = X.eyeOf(S), c = Math.cos(m.yaw), sn = Math.sin(m.yaw);
    for (let i = 0; i < 13; i++) tg[i] = A[i];
    { const lk = m.kLook === undefined ? 0 : m.kLook, hy = m.y + 2.2 - (Xs[4] || 0), bend = -(Xs[0] + Xs[1]), el = Math.atan2(e[1] - hy, Math.max(.6, Math.hypot(S.x - m.x, S.z - m.z) - .5 * bend)); tg[13] = cl(wrap(K.bearing(m.x, m.z, S.x, S.z) - m.yaw), -1.05, 1.05) * lk; tg[14] = cl(bend * .85 + el, -.2, 1.0) * lk + .2 * (1 - lk); }
    const n = dt > .02 ? 2 : 1, h = dt / n; for (let i = 0; i < NK; i++) { const w = OM[i] * (m.kAct === 'burst' && i > 4 && i < 13 ? 1.5 : 1);   for (let k = 0; k < n; k++) { V[i] += (w * w * (tg[i] - Xs[i]) - 2 * ZE[i] * w * V[i]) * h; Xs[i] += V[i] * h; } if (Math.abs(tg[i] - Xs[i]) < .002 && Math.abs(V[i]) < .012) { Xs[i] = tg[i]; V[i] = 0; } }
    const kb = K.body(b), loc = Ft.map((f, i) => { const dx = f.x - m.x, dz = f.z - m.z; return [-dx * c + dz * sn, kb.legs[i].up + f.up + cl(X.groundY(f.x, f.z) - m.y, -.4, .4), -(dx * sn + dz * c)]; }), G = stepOf(v), q = cl((loc[1][2] - loc[0][2]) / (G.F[0] + G.B[0]), -1, 1), run = ss(2.7, 4.6, v);
    const p = { lean: Xs[0], chest: Xs[1], cRoll: Xs[2], tilt: Xs[3], twist: .1 * q, cYaw: -.07 * q, roll: cl(.035 * (Ft[1].up - Ft[0].up) / .08, -.06, .06), headYaw: Xs[13] + .07 * q, headPitch: Xs[14], arm: [Xs[5] - .1 * q * (1 - run), Xs[6] + .1 * q * (1 - run)], spread: [Xs[7], Xs[8]], elbow: [Xs[9], Xs[10]], wrist: [Xs[11], Xs[12]] };
    legs(b, loc, p, Xs[4], [-.5 * Ft[0].up / .08 * (1 - run), -.3 * Ft[1].up / .08 * (1 - run)]); p.fyaw = [wrap(Ft[0].yaw - m.yaw), wrap(Ft[1].yaw - m.yaw)];
    const P2 = K.q(p, .004);
    bones(b.bd, P2, m.x, m.y, m.z, m.yaw, 1, TB); const near = K.trunks(m.x, m.z, 3.4), ch = new Array(NJ * 6); if (!m.kCn || len(sub(boneAt(TB, 5, CH[0].rest[0]), m.kCn[0].p[0])) > 1.5) m.kCn = [0, 1].map(i => seed(m, i, boneAt(TB, 5 + i, CH[i].rest[0])));
    for (let i = 0; i < 2; i++) { swing(m.kCn[i], i, boneAt(TB, 5 + i, CH[i].rest[0]), dt, near); for (let j = 1; j <= NJ; j++) { const o = (i * NJ + j - 1) * 3, v = m.kCn[i].p[j]; ch[o] = Math.round((v[0] - m.x) * 500) / 500; ch[o + 1] = Math.round((v[1] - m.y) * 500) / 500; ch[o + 2] = Math.round((v[2] - m.z) * 500) / 500; } }
    P2.ch = ch; m.kPose = m.kLast = P2; }
  const aimAt = (m, S) => { const e = X.eyeOf(S), g = faceOf(m), a = wrap(Math.atan2(g[0] - e[0], g[2] - e[2]) - S.yaw), l = Math.hypot(g[0] - e[0], g[2] - e[2]), b = S.yaw + cl(a, -R0.aim, R0.aim) * ss(0, .2, m.state === 'scare' ? m.ts : 1); return { p: [e[0] + Math.sin(b) * l, g[1], e[2] + Math.cos(b) * l], off: Math.abs(a), d: Math.hypot(l, g[1] - e[1]) }; };
  const ZOOM0 = 1 - R0.zoom / R0.face, zoomAt = t => { const k = cl(ZOOM0 + .035 * t, .3, .9); return M.zoomK ? M.zoomK(k) : k; };
  function hold(m, S, dt) { const FX = M.fxs, off = aimAt(m, S).off; m.kOffT = off > R0.aim + .06 ? (m.kOffT || 0) + dt : 0; if (m.kOffT > .25) m.kCut = true; if (m.kCut) { FX.push = 0; return; } FX.push = Math.max(FX.push, .9); FX.at = o => aimAt(o, S).p; FX.pushK = m.kZoom = Math.max(m.kZoom || 0, zoomAt(m.ts)); }
  const spot = (name, x, z) => ({ name, note: 'a hollow beside the track. You hear its chains before anything; it walks along with you between the trunks. Do not run', at: () => [x, z], from: 200 });
  function way(m, S, dt) { const jump = m.kWx === undefined || Math.hypot(S.x - m.kWx, S.z - m.kWz) > 3, T = m.kTr && !jump ? m.kTr : (m.kTr = []), n = T.length, k = 1 - Math.exp(-10 * dt), W = m.kWv || (m.kWv = [0, 0]);
    if (jump) W[0] = W[1] = 0; else { W[0] += ((S.x - m.kWx) / dt - W[0]) * k; W[1] += ((S.z - m.kWz) / dt - W[1]) * k; } m.kWx = S.x; m.kWz = S.z; if (!n || Math.hypot(S.x - T[n - 1][0], S.z - T[n - 1][1]) > .15) { T.push([S.x, S.z]); if (n > 80) T.shift(); }
    let acc = 0, px = S.x, pz = S.z; for (let i = T.length - 1; i >= 0 && acc < 5; i--) { acc += Math.hypot(T[i][0] - px, T[i][1] - pz); px = T[i][0]; pz = T[i][1]; } if (acc > 1.2 && Math.hypot(S.x - px, S.z - pz) > .6) m.kFw = Math.atan2(S.x - px, S.z - pz); return m.kFw === undefined ? S.yaw : m.kFw; }
  function trail(m, S, back) { const T = m.kTr; if (!T) return null; let px = S.x, pz = S.z, acc = 0; for (let i = T.length - 1; i >= 0; i--) { const l = Math.hypot(T[i][0] - px, T[i][1] - pz);
      if (acc + l >= back) { const u = (back - acc) / (l || 1), x = px + (T[i][0] - px) * u, z = pz + (T[i][1] - pz) * u, hd = m.kFw === undefined ? S.yaw : m.kFw; return Math.hypot(x - S.x, z - S.z) > .85 * back && (x - S.x) * Math.sin(hd) + (z - S.z) * Math.cos(hd) < 0 ? [x, z] : null; }
      acc += l; px = T[i][0]; pz = T[i][1]; } return null; }
  function go(m, x, z, v, dt, o) { o = o || {}; const d = Math.hypot(x - m.x, z - m.z); if (d < (o.stop === undefined ? .35 : o.stop)) v = 0; m.kV = K.ease(m.kV || 0, v, v > (m.kV || 0) ? (o.up || R0.accel) : (o.down || R0.brake), dt); if (m.kV < .04 && v <= m.kV) { m.kV = 0; return 0; }
    if (m.kDet && M.t < m.kDet[1]) { x = m.x + Math.sin(m.kDet[0]) * 2; z = m.z + Math.cos(m.kDet[0]) * 2; }
    const mvd = K.stepTo(m, x, z, m.kV, dt, { stop: o.stop === undefined ? .05 : o.stop * .5, turn: o.turn || 4, face: o.face }); m.kJam = m.kV > .4 && mvd < .3 * m.kV * dt ? (m.kJam || 0) + dt : Math.max(0, (m.kJam || 0) - 2 * dt);
    if (m.kJam > .3) { m.kJam = 0; m.kDsg = -(m.kDsg || 1); m.kDet = [K.bearing(m.x, m.z, x, z) + m.kDsg * 1.3, M.t + .7]; } return mvd; }
  const halt = (m, dt) => { m.kV = K.ease(m.kV || 0, 0, R0.brake, dt); if (m.kV < .04) m.kV = 0; };
  const turnTo = (m, a, rate, dt) => { m.yaw += cl(wrap(a - m.yaw), -rate * dt, rate * dt); };
  function slip(m, S, hd) { if (m.kS.on && X.viewN(S.x, S.z, m.x, m.z) > 0) return false; let c = null; for (const sg of [m.kSide, -m.kSide]) { c = K.besideTrunk(m, S, { want: 17, dmin: R0.side[0] - 1, dmax: R0.side[1] + 4, dir: hd + sg * R0.aft, spread: 1.1, hidden: true }); if (c) { m.kSide = sg; break; } } if (!c) return false;
    K.put(m, c.x, c.z, S); m.trunk = c.trunk; m.kFt = null; m.kCn = null; m.kV = 0; m.kGaze = 0; K.phase(m, S, 'cover', 'not there when you get to it'); return true; }
  function aheadPlace(m, S, hd, loose) { const fx = Math.sin(hd), fz = Math.cos(hd), far = loose ? R0.fore[1] + 6 : R0.fore[1], wide = loose ? R0.lat[1] + 3 : R0.lat[1], gap = loose ? .12 : .36; let best = null, bs = 1e9;
    for (const q of K.trunks(S.x + fx * 22, S.z + fz * 22, loose ? 14 : 10)) { const ux = q.x - S.x, uz = q.z - S.z, l = Math.hypot(ux, uz) || 1, a = ux * fx + uz * fz, b = ux * fz - uz * fx, R = q.r + .46; if (a < R0.fore[0] || a > far || Math.abs(b) < R0.lat[0] || Math.abs(b) > wide) continue;
      const x = q.x + ux / l * R, z = q.z + uz / l * R; if (!X.walkable(x, z) || X.clearLine(S.x, S.z, x, z) || (loose ? !X.clearLine(S.x, S.z, S.x + fx * a, S.z + fz * a) : X.viewN(S.x, S.z, S.x + fx * a, S.z + fz * a) < 2.01)) continue; let fr = true; for (const t of K.trunks(q.x, q.z, 2.2)) if (t.t !== q.t && t.d < R + t.r + gap) fr = false; if (!fr) continue;
      const sc = a + 2.5 * Math.abs(b); if (sc < bs) { bs = sc; best = { x, z, trunk: q.t, side: b > 0 ? 1 : -1, lat: Math.abs(b) }; } }
    return best; }
  function aside(m, S) { const w = m.kWv, sp = Math.hypot(w[0], w[1]); if (sp < .7 || K.W.cls !== 'walk') return null; const ux = w[0] / sp, uz = w[1] / sp, a = (m.x - S.x) * ux + (m.z - S.z) * uz, b = (m.x - S.x) * uz - (m.z - S.z) * ux; if (a < -.6 || a > 7 || Math.abs(b) >= R0.wayW) return null;
    const sg = Math.abs(b) > .1 ? Math.sign(b) : m.kSide || 1; return [S.x + ux * a + uz * sg * (R0.wayW + .4), S.z + uz * a - ux * sg * (R0.wayW + .4)]; }
  function onLine(S, a) { a = Math.max(a, R0.face + .8);   const fx = Math.sin(S.yaw), fz = Math.cos(S.yaw); for (const o of [0, .5, -.5, 1, -1, 1.5, -1.5]) { const p = [S.x + fx * a + fz * o, S.z + fz * a - fx * o]; if (Math.abs(o) < .17 * a && K.free(p[0], p[1], .3) && X.viewN(S.x, S.z, p[0], p[1]) >= 2.01) return p; } return [S.x + fx * a, S.z + fz * a]; }
  function inView(m, S) { const f = faceOf(m), e = X.eyeOf(S), dx = f[0] - e[0], dy = f[1] - e[1], dz = f[2] - e[2], l = Math.hypot(dx, dz) || 1, g = S.flashDir || K.viewDir(S);
    return { a: Math.abs(wrap(Math.atan2(dx, dz) - S.yaw)), h: Math.abs(Math.atan2(dy, l) - S.pitch), b: K.torchOn(S) ? Math.acos(cl((dx * g[0] + dy * g[1] + dz * g[2]) / Math.hypot(l, dy), -1, 1)) : 0, free: m.kS.vis && X.clearLine(S.x, S.z, f[0], f[2]) }; }
  function before(m, S, why) { if (m.kCalm < .15 || (m.kS.on && X.viewN(S.x, S.z, m.x, m.z) > 0)) return false; const c = aheadPlace(m, S, S.yaw, m.kTry > R0.loose); if (!c) return false;
    K.put(m, c.x, c.z, S); m.trunk = c.trunk; m.kSide = c.side; m.kLat = c.lat; m.kFt = null; m.kCn = null; m.kV = 0; m.kFog = false; snap(m, 'coil', [0, .7]); K.phase(m, S, 'ahead', why); m.kPT = 0; return true; }
  function inFog(m, S) { if (S.day || m.kCalm < .15 || (m.kS.on && X.viewN(S.x, S.z, m.x, m.z) > 0)) return false; for (const r of [R0.fog[0], R0.fog[0] + 2, R0.fog[1]]) for (const o of [0, .08, -.08]) { const p = K.onCircle(S, r, S.yaw + o); if (!X.walkable(p[0], p[1]) || !K.free(p[0], p[1], .4) || X.viewN(S.x, S.z, p[0], p[1]) < 2.01) continue;
      K.put(m, p[0], p[1], S); m.trunk = null; m.kFt = null; m.kCn = null; m.kV = 0; m.kSeen = 0; m.kLost = 0; m.kFog = true; snap(m, 'stand', [0, .5]); K.flicker(.4); K.phase(m, S, 'out', 'a clearing: it stands at the edge of the dark'); return true; } return false; }
  function facePlace(m, S, y0) { const y = y0 === undefined ? m.kY0 + cl(wrap(S.yaw - m.kY0), -R0.follow, R0.follow) : y0; let two = null; for (const r of [R0.face, R0.face - .5, R0.face + .5]) for (const o of y0 === undefined ? [0, .13, -.13, .26, -.26, .42, -.42] : [0, .13, -.13]) { const p = K.onCircle(S, r, y + o); if (!X.walkable(p[0], p[1]) || !K.free(p[0], p[1], .33) || X.viewN(S.x, S.z, p[0], p[1]) < 2.01) continue; if (wide(S, p[0], p[1])) return p; two = two || p; } return two; }
  function wide(S, x, z) { const d = Math.hypot(x - S.x, z - S.z) || 1, px = -(z - S.z) / d * .5, pz = (x - S.x) / d * .5; return X.clearLine(S.x, S.z, x + px, z + pz) && X.clearLine(S.x, S.z, x - px, z - pz); }
  function room(S) { const fx = Math.sin(S.yaw), fz = Math.cos(S.yaw); return !K.trunks(S.x, S.z, 4.5).some(q => { const dx = q.x - S.x, dz = q.z - S.z, f = dx * fx + dz * fz; return f > 0 && f < 4 && Math.abs(dx * fz - dz * fx) < q.r + .3; }); }
  function drive(m, S, x, z, w, v, acc, dt) { const D = m.kDv || (m.kDv = [0, 0]); let ax = w[0] + 10 * (x - m.x), az = w[1] + 10 * (z - m.z); const l = Math.hypot(ax, az); if (l > v) { ax *= v / l; az *= v / l; } const ex = ax - D[0], ez = az - D[1], e = Math.hypot(ex, ez), k = e > acc * dt ? acc * dt / e : 1; D[0] += ex * k; D[1] += ez * k;
    m.kV = Math.hypot(D[0], D[1]); if (m.kV < .06) { m.kV = 0; m.yaw += wrap(K.bearing(m.x, m.z, S.x, S.z) - m.yaw) * Math.min(1, dt * 9); return 0; } return K.stepTo(m, m.x + D[0], m.z + D[1], m.kV, dt, { stop: 0, turn: 9, face: [S.x, S.z] }); }
  function burst(m, S, why) { m.kOutT = m.phase === 'out' ? m.kPT : 0;   m.hidden = false; m.kAct = 'burst'; m.kLook = 1; m.kClr = 0; m.kHid = 0; m.kY0 = S.yaw; m.kDv = [0, 0]; m.kZoom = zoomAt(0); m.kCut = false; m.kOffT = 0; K.phase(m, S, 'burst', why); K.jump(m, S, { k: m.kZoom, at: q => aimAt(q, S).p }); chains(m, S, 'whip', 1); }
  const def = K.define({
    id: 'chain0', name: 'Chained one', look: { body: { des: .45, lay: { eye: 41, glow: .12 } } }, voice: 'chain0', sounds: ['chain0'], speed: 7.6, lodNear: 22, testDist: 40, scareHold: R0.hold, flash: .6, flashT: .35, dread: 1, ranges: R0, rig,
    spots: [spot('the hollow by the track', 1010, 1280)],
    home(m, S) { const p = m.spot.at(), q = K.trunks(p[0], p[1], 9)[0]; m.hx = p[0]; m.hz = p[1]; if (q) { const h = K.trunkBetween(S || { x: p[0] + 40, z: p[1] + 40 }, q.t, .45); K.put(m, h[0], h[1], S || 0); m.trunk = q.t; } else K.put(m, p[0], p[1], S || 0); m.phase = 'wait'; m.hidden = false; },
    reset(m) { m.phase = 'wait'; m.kLungeAt = rnd(R0.lungeAfter[0], R0.lungeAfter[1]); m.kLunged = false; m.kShadowT = 0; m.kV = 0; m.kWalkT = 0; m.kRunT = 0; m.kSide = Math.random() < .5 ? 1 : -1; m.kAct = 'stand'; m.kLook = 0; m.kGaze = 9; m.kFt = null; m.kCn = null; m.kX = null; m.kFw = undefined; m.kWx = undefined; m.kTell = 0; m.kCalm = 0; },
    pose(m) { return m.kPose || {}; },
    states: {
      lurk(m, S, dt, X) { if (S.dead) return frame(m, S, dt); const s = m.kS, d = s.d, W = K.W, hd = way(m, S, dt), dh = Math.hypot(S.x - m.hx, S.z - m.hz), toward = s.on && s.off < .62; m.kGaze = toward ? 0 : m.kGaze + dt;   m.kCalm = Math.abs(W.yawV) < R0.calm ? m.kCalm + dt : 0;
        if (m.phase !== 'rush' && m.phase !== 'ahead' && m.phase !== 'out' && W.sprintT > R0.sprintT && d < R0.heard) { m.kOff = 0; m.kTry = 0; m.kFog = false; K.phase(m, S, 'rush', 'you ran'); chains(m, S, 'link', 1, null, 3); }
        if (m.phase === 'wait') { m.kAct = 'stand'; m.kLook = 0; halt(m, dt);
          if (d < R0.engage) { m.kSide = wrap(K.bearing(S.x, S.z, m.x, m.z) - hd) >= 0 ? 1 : -1; K.phase(m, S, 'shadow', 'you came near'); }
          else if (d < R0.hear && W.cls !== 'stand') { m.kTell += dt; if (m.kTell > .95) { m.kTell = 0; chains(m, S, (m.kTn = (m.kTn || 0) + 1) % 2 ? 'drag' : 'link', .55); } }
          else if (m.kTell > 0 && W.standT > .35) { m.kTell = 0; chains(m, S, 'settle', .5); } }
        else if (m.phase === 'rush') { m.kAct = 'run'; m.kLook = .6; go(m, S.x, S.z, R0.rushV, dt, { stop: 8, turn: 7, up: 5 });
          if (W.cls !== 'sprint' && !(S.stam < m.kSt)) { m.kOff += dt; if (m.kOff > R0.rushOff) K.phase(m, S, 'shadow', 'you stopped running'); }
          else if (W.cls === 'sprint') { m.kOff = 0; m.kTry += dt;
            if (m.kPT >= R0.rushT && !before(m, S, 'before him, behind a trunk') && !(m.kTry > R0.open && inFog(m, S)) && s.vis && s.off < .75) { m.kFog = false; m.kSeen = 0; m.kLost = 0; K.phase(m, S, 'out', 'he runs its way'); } } }
        else if (m.phase === 'ahead') { const t = m.trunk, tx = t[0] - S.x, tz = t[2] - S.z, f = tx * Math.sin(S.yaw) + tz * Math.cos(S.yaw), b = Math.abs(tx * Math.cos(S.yaw) - tz * Math.sin(S.yaw)), p = K.trunkBetween(S, t, .46); m.kAct = 'coil'; m.kLook = 1; m.kOff = W.cls !== 'sprint' && !(S.stam < m.kSt) ? m.kOff + dt : 0; m.kTry += dt;
          if (m.kOff > R0.rushOff) { m.kGaze = 0; K.phase(m, S, 'cover', 'you stopped running'); }
          else if ((f < 6.5 || b > .5 * f || m.kPT > 5) && m.kCalm > .15) { if (!before(m, S, 'he turned off: another trunk')) { K.phase(m, S, 'rush', 'he turned off'); m.kPT = R0.rushT; } }
          else if (f < R0.out + 1.1 * b && b < .4 * f && m.kCalm > .1) { m.kSeen = 0; m.kLost = 0; K.phase(m, S, 'out', 'it steps out before him'); chains(m, S, 'link', 1, null, 3); }
          else go(m, p[0], p[1], 3.5, dt, { stop: .1, turn: 5 }); }
        else if (m.phase === 'out') {
          const a = (m.x - S.x) * Math.sin(S.yaw) + (m.z - S.z) * Math.cos(S.yaw), wait = m.kFog && m.kPT < R0.stand, near = m.kPT < .7 || (W.cls === 'sprint' && !m.kFog) ? a : Math.min(a, R0.flashD - 1.5), q = onLine(S, near), g = inView(m, S); m.kAct = wait ? 'stand' : 'burst'; m.kLook = 1; m.kTry += dt;
          if (m.kFog && !wait && m.kPT - dt < R0.stand) chains(m, S, 'link', 1, null, 3); go(m, q[0], q[1], wait ? 0 : a < 9 ? 8 : 6, dt, { stop: .2, turn: 9, up: 30, down: 12, face: [S.x, S.z] });
          const ok = g.free && m.kCalm > .1   && g.a < R0.mid && g.b < R0.beam && g.h < (m.kTry > 9 ? .7 : R0.high); m.kSeen = ok ? (m.kSeen || 0) + dt : 0; m.kLost = s.off < .9 && (s.vis || m.kPT < .8) ? 0 : (m.kLost || 0) + dt;
          if (ok && d < R0.flashD && m.kSeen > (d < 6 ? .1 : R0.seen) && (wide(S, m.x, m.z) || m.kPT > .9) && room(S) && facePlace(m, S, S.yaw)) burst(m, S, 'before him');
          else if (m.kLost > .12 && W.cls === 'sprint' && !before(m, S, 'he turned off: before him again') && m.kLost > .5 && !s.vis) { K.phase(m, S, 'rush', 'he turned off'); m.kPT = R0.rushT; }
          else if (m.phase === 'out' && W.cls !== 'sprint' && m.kLost > 1.5) K.phase(m, S, 'shadow', 'he did not look'); }
        else if (dh > R0.drop && (!s.on || d > 45)) { m.def.home(m, null); m.kFt = null; m.kCn = null; m.kV = 0; K.phase(m, S, 'wait', 'you went on'); }
        else if (m.phase === 'lunge') { m.kAct = 'run'; m.kLook = 1; go(m, S.x, S.z, R0.lungeV, dt, { stop: R0.lungeStop - 1, turn: 7, up: 4 }); if (d < R0.lungeStop || m.kPT > 2.6) K.phase(m, S, 'stare', 'it stopped short'); }
        else if (m.phase === 'stare') { m.kAct = 'stare'; m.kLook = 1; halt(m, dt); if (!m.kV) turnTo(m, K.bearing(m.x, m.z, S.x, S.z), .8, dt); if (m.kSn > R0.stareT || m.kPT > 4 || d < 5.5) { m.kGaze = 9; K.phase(m, S, 'shadow', 'it falls back'); } }
        else if (m.phase === 'cover') { const t = m.trunk, p = t && K.trunkBetween(S, t, .46), far = p ? Math.hypot(p[0] - m.x, p[1] - m.z) : 0; m.kLook = 1; m.kAct = m.kV > .15 ? 'walk' : 'stand';
          if (d < R0.slip && slip(m, S, hd)) {   }
          else if (!t || d > 32 || d < R0.near || (m.kGaze > R0.uncover && W.cls !== 'stand')) K.phase(m, S, 'shadow', !t ? 'no trunk' : d < R0.near ? 'you came at it' : 'you looked away');
          else if (toward || m.kGaze < .5 || far > 4) go(m, p[0], p[1], far > 1.2 ? 2.5 : .9, dt, { stop: .12, turn: 5 }); else halt(m, dt); }
        else {
          m.kShadowT += W.cls === 'walk' ? dt : 0; const D = cl(d, R0.side[0], R0.side[1]), st = sg => K.onCircle(S, D, hd + sg * R0.aft); let q = st(m.kSide); const q2 = st(-m.kSide);
          if (Math.hypot(q2[0] - m.x, q2[1] - m.z) + 6 < Math.hypot(q[0] - m.x, q[1] - m.z)) { m.kSide = -m.kSide; q = q2; }
          { const lx = q[0] - m.hx, lz = q[1] - m.hz, l = Math.hypot(lx, lz); if (l > R0.leash) q = [m.hx + lx / l * R0.leash, m.hz + lz / l * R0.leash]; }
          const close = d < R0.slip; if (close && slip(m, S, hd)) return frame(m, S, dt); if (close) { const a = K.bearing(S.x, S.z, m.x, m.z); q = [m.x + Math.sin(a) * 6, m.z + Math.cos(a) * 6]; }
          const far = Math.hypot(q[0] - m.x, q[1] - m.z), v = close ? 3.8 : W.cls === 'stand' ? 0 : far > 7 && !s.vis ? 3.6 : cl(W.v * 1.08 + .25, .7, 2.9);
          const was = m.kV > .3; go(m, q[0], q[1], v, dt, { stop: .6, turn: 4 }); if (was && m.kV <= .3) m.kSet = .35; else if (m.kSet > 0 && (m.kSet -= dt) <= 0 && !m.kV) chains(m, S, 'settle', .5);   m.kAct = m.kV > .15 ? 'walk' : 'stand'; m.kLook = W.cls === 'stand' || toward ? 1 : .3;
          if (!close && s.vis && toward && m.kSn > R0.shy) { const c = K.trunks(m.x, m.z, R0.coverR).filter(t => Math.hypot(t.x - S.x, t.z - S.z) > R0.slip + 2)[0]; if (c) { m.trunk = c.t; K.phase(m, S, 'cover', 'you looked at it'); } }
          else if (!m.kLunged && m.kShadowT > m.kLungeAt && d > 13 && d < 24 && W.cls === 'walk' && !s.on && dh < R0.leash - 10) { m.kLunged = true; K.phase(m, S, 'lunge', 'once'); chains(m, S, 'link', 1, null, 3); } }
        m.kSt = S.stam; frame(m, S, dt); },
      scare(m, S, dt, X) { const d = m.kS.d, fc = faceOf(m), t = aimAt(m, S), free = X.viewN(S.x, S.z, m.x, m.z) >= 2.01 && X.clearLine(S.x, S.z, fc[0], fc[2]), gone = Math.abs(wrap(S.yaw - m.kY0)) > R0.follow + .4; way(m, S, dt);
        m.kAct = m.ts < .5 ? 'burst' : 'reach';   m.kLook = 1; if (free && t.off < .3 && d < R0.faceMax) m.kClr += dt;
        const p = gone ? null : facePlace(m, S); if (p) drive(m, S, p[0], p[1], m.kWv, R0.vBurst, 100, dt); else drive(m, S, m.x, m.z, [0, 0], R0.vBurst, 40, dt);
        hold(m, S, dt); if (m.ts > .3 && m.kV > 3 && Math.random() < dt * 6) chains(m, S, 'link', .8);
        if (d >= R0.endD && !(gone && m.ts > .6) && (m.ts < R0.hold || (m.kClr < R0.clearT && m.ts < R0.holdMax))) m.yaw = Math.atan2(S.x - m.x, S.z - m.z);
        else { K.log(m, 'scare', 'chase', S, d < R0.endD ? 'he is upon it' : ''); M.fxs.push = 0;   m.state = 'chase'; m.ts = 0; m.chaseT = 0; m.kAway = 0; m.kRunTo = -9; m.stuck = 0; m.kRunT = 0; m.kWalkT = 0; m.kV = 0; X.play(m.def.voice, { at: [m.x, m.y + 3, m.z], gain: 1.1, ref: 12 }); K.phase(m, S, 'hunt', 'the chase'); }
        frame(m, S, dt); },
      chase(m, S, dt, X) { if (S.dead) return frame(m, S, dt); const d = m.kS.d, W = K.W; m.chaseT += dt; way(m, S, dt);
        if (S.fall) { X.giveUp(m, S); return frame(m, S, dt); }
        if (m.phase === 'grab') { const gd = R0.grabD[m.kS.on ? 1 : 0]; m.kAct = 'grab'; m.kLook = 1; if (d > gd) K.stepTo(m, S.x, S.z, Math.max(3, W.v + 3), dt, { stop: gd, turn: 9 });   M.fxs.fovK = Math.min(M.fxs.fovK, .88); if (m.kPT > R0.grabT || d < gd + .12) { K.log(m, 'chase:grab', 'caught', S, 'its arms round you'); X.catchPlayer(m, S); } return frame(m, S, dt); }
        if (d < (W.cls === 'walk' ? R0.walkCatch : W.cls === 'stand' ? R0.standCatch : R0.catch)) { K.phase(m, S, 'grab', 'in reach'); chains(m, S, 'whip', 1); K.shake(m, S, { k: .3 }); return frame(m, S, dt); }
        m.kRunT = W.cls === 'sprint' ? m.kRunT + dt : 0; if (W.cls === 'walk') m.kWalkT += dt; else if (W.cls === 'sprint') m.kWalkT = 0;
        if (d > R0.giveUp || m.kWalkT > R0.walkLet) { K.log(m, 'chase', 'lets go', S, d > R0.giveUp ? 'far' : 'you walked'); X.giveUp(m, S); m.kAct = 'stand'; return frame(m, S, dt); }
        if (m.kS.vis && m.kAway > R0.backAway && d > R0.backD && W.cls !== 'sprint') { m.kRunTo = M.t + R0.backT; chains(m, S, 'link', 1, null, 3); } m.kAway = m.kS.vis ? 0 : m.kS.on ? m.kAway : m.kAway + dt;   if (d < R0.backStop || W.cls === 'sprint') m.kRunTo = -9;
        const v = M.t < m.kRunTo ? R0.backV : W.cls === 'sprint' ? W.v + Math.min(R0.gain[2], R0.gain[0] + R0.gain[1] * m.kRunT) : W.cls === 'walk' ? W.v * R0.vWalkK : W.standT > R0.standWait ? R0.vStand : 0;
        const sd = aside(m, S), tp = !sd && W.v > 1 && d > 2.6 ? trail(m, S, d - 1.6) : null, mvd = sd ? go(m, sd[0], sd[1], 4.4, dt, { stop: .1, turn: 8, up: 14, face: [S.x, S.z] })   : tp ? go(m, tp[0], tp[1], v, dt, { stop: .05, turn: 7 }) : go(m, S.x, S.z, v, dt, { stop: .3, turn: 6, down: W.cls === 'stand' ? 14 : R0.brake });   m.kAct = m.kV > 3 ? 'run' : 'creep';   m.kLook = 1; if (!mvd && v > 0 && m.stuck > 3) X.giveUp(m, S);
        frame(m, S, dt); },
      caught(m, S, dt, X) { m.kAct = 'grab'; halt(m, dt); frame(m, S, dt); return X.common.caught(m, S, dt); },
      gone(m, S, dt, X) { m.kAct = 'stand'; m.kLook = .6; halt(m, dt); frame(m, S, dt); return X.common.gone(m, S, dt); }
    }
  });
  def.T = { R0, SN, CH, ACT, GC, bones, bind, rig, stepOf, faceOf, aheadPlace, onLine, aside, aimAt, inView, before, inFog, facePlace, frame, go, snap, hold };
})();
