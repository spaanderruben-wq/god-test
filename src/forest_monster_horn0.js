(function () {
  const F = window.FOREST, M = F && F.monsters, K = F && F.monsterKit; if (!M || M.off || !K) return;
  const PI = Math.PI, X = M.ctx, cl = K.cl, ss = K.ss, wrap = K.wrap;
  const R0 = { catch: 2.6, giveUp: 45, tireT: 14, tireD: 11, seeTorch: 40, seeDark: 40, seeDay: 85,
    hearRun: 60, hearWalk: 20, hearHunt: 60, near: 8, nudge: .3, wake: 75, leash: 70, drop: 115, ring: [24, 34], keepOff: 12,
    vRoam: 1.5, vCome: 2.8, vPass: 1, vStep: 4, vRun: 5.4, vFeel: 3.2, passOff: 2.6, keepIn: 2.3, passIn: 9, slowD: 5.5, passOut: 8, loomT: 2.4, vOut: 1.4, afterT: 2, harkT: 2, hark2: 1.6, stop2: 12.5, quietT: 3,
    reach: 4.4, mid: .2, viewT: .9, minT: 1.1, blindT: 4, blindD: 14, hold: 1.15, zoomT: .28, lockT: 1.1, turnV: .9, face: .9,
    lostD: 15, lostT: 4, quiet: .35, clr: 1, bark: .9, wail: [20, 40], again: 6 };
  const DUTY = .62, WALK = { duty: DUTY, lift: .2, lean: -.06, sway: .07, twist: .1 }, RUN = { duty: .5, lift: .3, lean: -.3, crouch: .15, sway: .05, twist: .14, swing: .45 };
  const spot = (name, x, z) => ({ name, note: 'deep forest; it is blind and hears you. Running calls it; stand completely still and it walks by', at: () => [x, z], from: 200 });
  const blockedAt = (x, z) => !X.walkable(x, z) || !!(F.roads && F.roads.blocked && F.roads.blocked(x, z, 0));
  function hear(m, S, hunt) { const W = K.W, d = m.kS.d; if (S.dead) return 0; if (W.cls === 'sprint' && d < R0.hearRun) return 2; return W.v > .6 && d < (hunt ? R0.hearHunt : R0.hearWalk) ? 1 : 0; }
  function nudge(m, dt) { const W = K.W; if (W.v > .3) { m.kMv = (m.kMv || 0) + W.moved; m.kStill = 0; } else if ((m.kStill = (m.kStill || 0) + dt) > .6) m.kMv = 0; return m.kMv > R0.nudge; }
  function feetNow(m) { const Ls = m.def.stride, o = []; for (let s = 0; s < 2; s++) { const u = (m.ph || 0) / (2 * PI) + s * .5, f = u - Math.floor(u), q = (f - DUTY) / (1 - DUTY);
      o.push(+(f < DUTY ? DUTY * Ls - f * 2 * Ls : -DUTY * Ls + 2 * DUTY * Ls * (q - Math.sin(2 * PI * q) / (2 * PI))).toFixed(2)); } return o; }
  function head(m, dt, b, rate) { const t = b === null || b === undefined ? 0 : cl(wrap(b - m.yaw), -1.7, 1.7); m.kHy = K.ease(m.kHy || 0, t, rate || 3, dt); if (Math.abs(m.kHy - t) < .02) m.kHy = t; }
  const hq = m => Math.round((m.kHy || 0) / .04) * .04, hy = m => .74 * hq(m), cy = m => .26 * hq(m);
  function roomMap(x, z, r) { const B = new Map(); for (const q of K.trunks(x, z, r)) { const k = Math.floor(q.x / 3) * 100003 + Math.floor(q.z / 3), a = B.get(k); if (a) a.push(q); else B.set(k, [q]); }
    return (px, pz) => { let g = 3; const i = Math.floor(px / 3), j = Math.floor(pz / 3); for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) { const L = B.get((i + a) * 100003 + j + b); if (L) for (const q of L) { const e = Math.hypot(q.x - px, q.z - pz) - q.r; if (e < g) g = e; } } return g; }; }
  const lineFree = (gap, x0, z0, x1, z1, clr, S, keep) => { const d = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.ceil(d / .45)); for (let i = 1; i <= n; i++) { const x = x0 + (x1 - x0) * i / n, z = z0 + (z1 - z0) * i / n; if (gap(x, z) < clr || (keep && Math.hypot(x - S.x, z - S.z) < keep)) return false; } return true; };
  function route(m, S, tx, tz, clr, keep, ahead) { const C = .7, A = ahead || 24, D0 = Math.hypot(tx - m.x, tz - m.z), k0 = D0 > A ? A / D0 : 1, gx = m.x + (tx - m.x) * k0, gz = m.z + (tz - m.z) * k0, D = D0 * k0, gap = roomMap((m.x + gx) / 2, (m.z + gz) / 2, D / 2 + 9); M.hornRoutes = (M.hornRoutes || 0) + 1;
    if (lineFree(gap, m.x, m.z, gx, gz, clr, S, keep)) return { p: [[gx, gz]], full: true };
    const lim = D / 2 + 8, cx = (m.x + gx) / 2, cz = (m.z + gz) / 2, ds = Math.hypot(m.x - S.x, m.z - S.z), g0 = Math.min(clr, gap(m.x, m.z) - .05)  , N = new Map(), H = [], key = (i, j) => (i + 200) * 400 + j + 200;
    const push = n => { let i = H.push(n) - 1; while (i > 0) { const p = (i - 1) >> 1; if (H[p].f <= n.f) break; H[i] = H[p]; i = p; } H[i] = n; }, pop = () => { const t = H[0], n = H.pop(); if (H.length) { let i = 0; for (;;) { let c = 2 * i + 1; if (c >= H.length) break; if (c + 1 < H.length && H[c + 1].f < H[c].f) c++; if (H[c].f >= n.f) break; H[i] = H[c]; i = c; } H[i] = n; } return t; };
    const st = { i: 0, j: 0, g: 0, h: D, f: D, p: null }; N.set(key(0, 0), st); push(st); let best = st, cnt = 0;
    while (H.length && cnt++ < 1500) { const q = pop(); if (q.done) continue; q.done = true; if (q.h < best.h) best = q; if (q.h < C) break;
      for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) { if (!a && !b) continue; const i = q.i + a, j = q.j + b, k = key(i, j); let n = N.get(k); if (n && (n.done || n.no)) continue; const x = m.x + i * C, z = m.z + j * C;
        if (!n) { const g = gap(x, z), dw = Math.hypot(x - S.x, z - S.z), near = Math.hypot(i, j) < 2.5; n = { i, j, g: 1e9, h: Math.hypot(gx - x, gz - z), p: null, no: g < (near ? g0 : Math.hypot(gx - x, gz - z) < 1.1 ? Math.min(clr, .85) : clr) || Math.hypot(x - cx, z - cz) > lim || !!(keep && dw < keep && dw < ds + .1) || blockedAt(x, z), w: 1 + 1.1 * Math.max(0, 1.7 - g) }; N.set(k, n); if (n.no) continue; }
        const g = q.g + Math.hypot(a, b) * C * n.w; if (g < n.g) { n.g = g; n.f = g + n.h * 1.15; n.p = q; push(n.f === undefined ? n : Object.assign(n, { f: n.f })); } } }
    const P = []; for (let q = best; q && q.p; q = q.p) P.push([m.x + q.i * C, m.z + q.j * C]); P.reverse(); if (best.h < C) P.push([gx, gz]); const full = best.h < (k0 < 1 ? 3 : 1.8); if (!P.length) return full ? { p: [[gx, gz]], full } : null;
    const o = []; let x = m.x, z = m.z, i = 0; while (i < P.length) { let j = Math.min(P.length - 1, i + 9); while (j > i && !lineFree(gap, x, z, P[j][0], P[j][1], clr, S, keep)) j--; o.push(P[j]); x = P[j][0]; z = P[j][1]; i = j + 1; } return { p: o, full }; }
  function aim(m, S, tx, tz, dt, o) { let r = m.kRt; const d = Math.hypot(tx - m.x, tz - m.z), clr = o.clr || R0.clr; if (r) r.t += dt; if (m.kNar > 0) m.kNar -= dt;
    if (!r || r.t > (o.fresh || 2.5) || Math.hypot(tx - r.tx, tz - r.tz) > Math.max(.6, d * .12) || r.k !== (o.walker || 0)) { let q = null, c = clr; for (const k of [clr, .75, .55]) { if (k > clr || (m.kNar > 0 && k > .6)) continue; const w = route(m, S, tx, tz, k, o.walker, o.ahead); if (w && (!q || w.full)) { q = w; c = k; } if (w && w.full) break; }
      r = m.kRt = { p: q && q.p, clr: q ? c : .5, i: 0, tx, tz, t: 0, k: o.walker || 0 }; if (!q || !q.full) m.stuck = (m.stuck || 0) + .8; }
    if (!r.p) return [tx, tz]; while (r.i < r.p.length - 1 && Math.hypot(r.p[r.i][0] - m.x, r.p[r.i][1] - m.z) < .8) r.i++; if (r.i === r.p.length - 1 && Math.hypot(r.p[r.i][0] - m.x, r.p[r.i][1] - m.z) < .8 && d > 1.2) r.t = 99; return r.p[r.i]; }
  function go(m, S, tx, tz, v, dt, o) { o = o || {}; const dx = tx - m.x, dz = tz - m.z, d = Math.hypot(dx, dz) || 1; let ax = tx, az = tz;
    const obs = K.trunks(m.x, m.z, 3.4); if (o.walker && v > 0) obs.push({ x: S.x, z: S.z, r: o.walker - .1, w: 1 }); if (v > 0 && d > (o.stop || .3)) [ax, az] = aim(m, S, tx, tz, dt, o);
    const er = wrap(Math.atan2(ax - m.x, az - m.z) - m.yaw), tr = (o.turn || 1.8) * dt; m.yaw += cl(er, -tr, tr);
    const stop = o.stop === undefined ? .3 : o.stop, tv = d <= stop || v <= 0 ? 0 : v * cl(1 - (Math.abs(er) - .25) / 1.3, .22, 1) * cl((d - stop) / 1.5 + .25, 0, 1);
    m.kV = K.ease(m.kV || 0, tv, tv > (m.kV || 0) ? (o.acc || 2.2) : 4.5, dt); if (m.kV < .04 && tv === 0) m.kV = 0; const st = m.kV * dt;
    if (st < 1e-5) { m.kMoved = 0; if (!m.kFt) m.kFt = feetNow(m); return 0; }
    { const hx = m.x + Math.sin(m.yaw) * 1.1, hz = m.z + Math.cos(m.yaw) * 1.1; let g = 2; for (const q of obs) if (!q.w) g = Math.min(g, Math.hypot(q.x - hx, q.z - hz) - q.r); m.kRm = K.ease(m.kRm === undefined ? 1 : m.kRm, cl((g - 1.05) / .6, 0, 1), 5, dt); }
    let nx = m.x + Math.sin(m.yaw) * st, nz = m.z + Math.cos(m.yaw) * st;
    for (const q of obs) { const rr = q.r + (q.w ? 0 : m.kRt && m.kRt.clr < .9 ? m.kRt.clr - .05 : R0.bark), ex = nx - q.x, ez = nz - q.z, e = Math.hypot(ex, ez); if (e < rr && e > 1e-4) { nx = q.x + ex / e * rr; nz = q.z + ez / e * rr; } }
    if (blockedAt(nx, nz)) { m.stuck = (m.stuck || 0) + dt; m.kV = 0; m.kMoved = 0; if (!m.kFt) m.kFt = feetNow(m); return 0; }
    const moved = Math.hypot(nx - m.x, nz - m.z); m.x = nx; m.z = nz; m.y = X.groundY(nx, nz); m.kFt = null; K.advance(m, moved);
    if (m.kStep !== m.kStep0) { m.kStep0 = m.kStep; K.shake(m, S, { k: .1 + .05 * m.kV, near: 4, far: 48 }); }
    m.kPgT = (m.kPgT || 0) + dt; if (m.kPgT >= 1.5) { if (m.kPgX !== undefined && Math.hypot(m.x - m.kPgX, m.z - m.kPgZ) < .3 * v * 1.5 && d > 2.5 && v > .5) { m.stuck = (m.stuck || 0) + 1.5; m.kRt = null; m.kNar = 3;   } else m.stuck = Math.max(0, (m.stuck || 0) - .5); m.kPgT = 0; m.kPgX = m.x; m.kPgZ = m.z; }
    return moved; }
  const halt = (m, S, dt) => go(m, S, m.x + Math.sin(m.yaw) * 4, m.z + Math.cos(m.yaw) * 4, 0, dt);
  function waypoint(m, S) { const dh = Math.hypot(S.x - m.hx, S.z - m.hz); if (Math.random() < .25) m.kSide = -m.kSide;
    for (let i = 0; i < 14; i++) { let x, z; if (dh < R0.leash + 20) { const a = K.bearing(S.x, S.z, m.x, m.z) + m.kSide * K.rnd(.7, 1.5) * (i > 7 ? -1 : 1), r = K.rnd(R0.ring[0], R0.ring[1]); x = S.x + Math.sin(a) * r; z = S.z + Math.cos(a) * r; }
      else { const a = K.rnd(0, 2 * PI), r = K.rnd(8, 40); x = m.hx + Math.sin(a) * r; z = m.hz + Math.cos(a) * r; }
      if (Math.hypot(x - m.hx, z - m.hz) > R0.leash || !K.ok(x, z, 1.3)) continue;
      const sx = x - m.x, sz = z - m.z, l2 = sx * sx + sz * sz || 1, u = cl(((S.x - m.x) * sx + (S.z - m.z) * sz) / l2, 0, 1); if (Math.hypot(m.x + sx * u - S.x, m.z + sz * u - S.z) < Math.min(R0.keepOff, m.kS.d - .5)) continue; return [x, z]; }
    const a = K.bearing(S.x, S.z, m.x, m.z); return [m.x + Math.sin(a) * 20, m.z + Math.cos(a) * 20]; }
  function wail(m, dt) { m.kWail -= dt; if (m.kWail <= 0) { m.kWail = K.rnd(R0.wail[0], R0.wail[1]); K.say(m, m.def.voice, { h: 4.2, gain: 1.2, ref: 40 }); } }
  const stand = (m, v) => { m.kAct = 's_' + v; };
  function toCome(m, S, why) { K.phase(m, S, 'come', why); m.stuck = 0; }
  function toPass(m, S) { const hx = m.kHx, hz = m.kHz, a0 = K.bearing(hx, hz, m.x, m.z), gap = roomMap(hx, hz, 14); let b = null, bs = 1e9, e = null, es = 1e9;
    for (const r of [R0.passOff, R0.passOff + .3, R0.passOff + .7, R0.passOff + 1.1]) { for (let i = 0; i < 20; i++) { const a = a0 + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * .157, x = hx + Math.sin(a) * r, z = hz + Math.cos(a) * r, g = gap(x, z); if (g < R0.clr + .1 || blockedAt(x, z) || !X.clearLine(hx, hz, x, z) || gap(hx + Math.sin(a) * (r - 1.2), hz + Math.cos(a) * (r - 1.2)) < R0.clr) continue;
        const off = Math.abs(wrap(a - a0)), sc = Math.abs(off - 1.35) + Math.max(0, 1.5 - g) + (r - R0.passOff) * 2.2 + [-.65, .65].reduce((n, o) => n + 1.5 * Math.max(0, 1.2 - gap(x - Math.sin(a + o) * 1.3, z - Math.cos(a + o) * 1.3)), 0) - (Math.sign(wrap(a - a0)) === m.kSide ? .15 : 0); if (sc < bs) { bs = sc; b = [x, z, a]; } } if (b && bs < 1) break; }
    if (!b) b = [hx + Math.sin(a0) * R0.passOff, hz + Math.cos(a0) * R0.passOff, a0];
    for (let i = 0; i < 25; i++) { const a = a0 + PI + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * .12, r = R0.passOut + (i % 3) * .7, x = hx + Math.sin(a) * r, z = hz + Math.cos(a) * r, g = gap(x, z); if (g < R0.clr || blockedAt(x, z)) continue; const sc = Math.abs(wrap(a - a0 - PI)) * .6 + Math.max(0, 1.4 - g) + (X.clearLine(hx, hz, x, z) ? 0 : .6) + Math.abs(wrap(a - b[2])) * -.1; if (sc < es) { es = sc; e = [x, z]; } }
    if (!e) e = [hx - Math.sin(a0) * R0.passOut, hz - Math.cos(a0) * R0.passOut];
    m.kPa = { bx: b[0], bz: b[1], ex: e[0], ez: e[1], st: 0, t: 0, clr: 1.2 }; K.phase(m, S, 'pass', 'it comes by where it heard you'); m.stuck = 0; m.kRt = null; }
  function heard(m, S, why) { K.set(m, S, 'noticed', why); K.phase(m, S, 'heard', why); m.kNT = 0; m.kView = 0; m.stuck = 0; }
  const mouthL = (m, p) => K.fk(m, p, 2, m.body.J.mouth, { x: 0, y: 0, z: 0, yaw: PI });
  const mouthW = m => { if (!m.body) return [m.x, m.y + 4, m.z]; const q = K.fk(m, m.kLast || {}, 2, m.body.J.mouth); return q; };
  function faceAt(m, p, rel, d, y, up) { const Q = K.mat, q = K.fk(m, Object.assign({}, p, { headYaw: 0, headPitch: 0, tilt: 0 }), 2, m.body.J.mouth, { x: 0, y: 0, z: 0, yaw: PI }), v = [-Math.sin(rel) * d - q[0], y - q[1], -Math.cos(rel) * d - q[2]], l = Math.hypot(v[0], v[1], v[2]) || 1;
    const R = Q.m3(Q.m3(Q.ry(p.twist || 0), Q.rx(p.lean || 0)), Q.m3(Q.ry(p.cYaw || 0), Q.rx(p.chest || 0))), a = [0, 1, 2].map(i => (R[i] * v[0] + R[3 + i] * v[1] + R[6 + i] * v[2]) / l);
    return Object.assign(p, { headYaw: cl(Math.atan2(-a[0], -a[2]), -1.4, 1.4), headPitch: cl(Math.asin(cl(a[1], -1, 1)) + (up || 0), -1, 1.35) }); }
  const near1 = v => Math.round(v * 10) / 10;
  const stoopRaw = (m, c, k, a) => K.merge(K.stand(m, c, -.95 * k, m.kFt || [.3, -.25]), { chest: -.75 * k, headPitch: cl(1.7 * k + (a || 0), -.5, 1.35) });
  function solveStoop(m, f, y, a) { let best = null, bs = 1e9; for (let c = 0; c <= 1.31; c += .13) for (let k = .1; k <= 1.21; k += .05) { const q = mouthL(m, stoopRaw(m, c, k, a)), e = Math.hypot(-q[2] - f, (q[1] - y) * .8) + .2 * c; if (e < bs) { bs = e; best = { c: +c.toFixed(2), k: +k.toFixed(2), a: a || 0, f: +(-q[2]).toFixed(2), y: +q[1].toFixed(2) }; } } return best; }
  const HORNS = [[.5, 5.43, -.62], [-.31, 5.47, -.61], [.01, 4.88, .35], [-.75, 5.01, -.47], [.87, 4.86, -.56]];
  function hornsIn(m, p) { const T = K.trunks(m.x, m.z, 4); let deep = 0; if (T.length) for (const r of HORNS) { const q = K.fk(m, p, 2, r); for (const t of T) deep = Math.max(deep, t.r + .04 - Math.hypot(q[0] - t.x, q[2] - t.z)); } return deep; }
  function loomFit(m, b) { const h0 = m.kHy; let best = null, bs = 1e9; m.kHy = cl(wrap(b - m.yaw), -1.7, 1.7); for (const v of [[1, -.28], [1, .12], [.8, -.28], [.8, .2], [.6, -.2], [.6, .2], [.35, 0]]) { m.kLv = v; const d = hornsIn(m, standPose(m, 'loom')); if (d < bs) { bs = d; best = v; } if (d <= 0) break; } m.kLv = best; m.kHy = h0; }
  function blast(m, S, why, zoom) { const y0 = m.yaw, d = K.dist(m, S), e = K.eye(S), FX = M.fxs, b = K.bearing(m.x, m.z, S.x, S.z); if (!m.kFt) m.kFt = feetNow(m);
    let f = cl(d - 2, .9, 2.4); for (const c of [f, f - .5, f - 1, .5]) { f = Math.max(.5, c); let fr = true; for (const q of K.trunks(m.x + Math.sin(b) * f, m.z + Math.cos(b) * f, 3)) if (q.d < q.r + .85) fr = false; if (fr) break; }
    const g = Math.max(d - f, .8), y = cl(e[1] - m.y + Math.tan(cl(S.pitch - .1, -.2, .36)) * g, 1.75, 4.3); m.kStoop = solveStoop(m, f, y, +(cl(Math.atan2(e[1] - m.y - y, g), -.6, .2) + .12).toFixed(2)); m.kStoop.d = +d.toFixed(2);
    m.kZoom = cl(1 - 2 * Math.atan(R0.face / Math.max(g, 1)) * 180 / PI / (S.fov || 62), .1, .9);
    m.kSp = false; m.kLockT = zoom ? 0 : undefined; m.kZ = 0; m.kY0 = m.kVy = S.yaw; m.kP0 = m.kVp = S.pitch; m.kRear = .15 + .75 * ss(5.5, 2.8, d);   m.kQuiet = 0; m.kHx = S.x; m.kHz = S.z; m.kV = 0; m.kShk = 0;
    K.phase(m, S, 'hunt', why); K.jump(m, S, { k: 0, at: mouthW }); FX.push = 0; FX.at = null; m.kTurn0 = y0; m.yaw = y0; }
  function lock(m, S, dt) { if (m.kLockT === undefined) return; const FX = M.fxs, t = (m.kLockT += dt), e = K.eye(S), f = mouthW(m);
    if (t > .85 && t < R0.lockT && Math.abs(wrap(S.yaw - m.kY0)) > .5) m.kLockT = R0.lockT;
    if (m.kLockT < R0.lockT) { let dy = wrap(Math.atan2(f[0] - e[0], f[2] - e[2]) - m.kY0), dp = Math.atan2(f[1] - e[1], Math.hypot(f[0] - e[0], f[2] - e[2])) - m.kP0; const n = Math.hypot(dy, dp); if (n > R0.mid) { dy *= R0.mid / n; dp *= R0.mid / n; }
      const u = ss(0, R0.zoomT, t); m.kZ = u; m.kVy = m.kY0 + dy * u; m.kVp = m.kP0 + dp * u; }
    else { m.kZ = Math.max(0, m.kZ - dt / .4); const dy = wrap(S.yaw - m.kVy), dp = S.pitch - m.kVp, n = Math.hypot(dy, dp), st = cl(n * 4, R0.turnV, 5) * dt; if (n <= st) { m.kVy = S.yaw; m.kVp = S.pitch; if (m.kZ <= 0) { m.kLockT = undefined; FX.push = 0; return; } } else { m.kVy += dy / n * st; m.kVp += dp / n * st; } }
    const vy = m.kVy, vp = m.kVp; FX.fovK = 1 - m.kZoom * m.kZ; FX.push = .9; FX.pushK = 0; FX.at = () => [e[0] + Math.sin(vy) * Math.cos(vp) * 60, e[1] + Math.sin(vp) * 60, e[2] + Math.cos(vy) * Math.cos(vp) * 60]; }
  function lurk(m, S, dt) { if (S.dead) return; const d = m.kS.d;
    if (m.hidden) { if (d > 60 || !K.onScreen(m, S, 1.1)) m.hidden = false; return; }
    if (d > R0.drop && m.phase !== 'wait') { m.def.home(m, S); m.def.reset(m); return; }
    const n = hear(m, S, false), mv = nudge(m, dt); if (d < R0.near && mv) return heard(m, S, 'you moved within ' + R0.near + ' m');
    if (n) { m.kHx = S.x; m.kHz = S.z; m.kQuiet = 0; } else m.kQuiet = (m.kQuiet || 0) + dt;
    const hb = K.bearing(m.x, m.z, m.kHx === undefined ? S.x : m.kHx, m.kHz === undefined ? S.z : m.kHz), prowl = m.phase === 'pass' ? 1 : 0; m.kPr = K.ease(m.kPr || 0, prowl, 1.2, dt); if (Math.abs(m.kPr - prowl) < .03) m.kPr = prowl;
    if (m.phase !== 'wait') wail(m, dt);
    if (m.phase === 'wait') { halt(m, S, dt); stand(m, 'hark'); head(m, dt, null); if (m.kPT < .6) return; if (n === 2) toCome(m, S, 'it hears you run'); else if (K.W.v > .6 && d < R0.wake) { m.kWp = null; K.phase(m, S, 'roam', 'you move: it walks'); } return; }
    if (m.phase === 'roam' || m.phase === 'pause') { if (n === 2) return toCome(m, S, 'it hears you run'); if (n === 1) { m.kHearT = 0; m.kN2 = 0; return K.phase(m, S, 'listen', 'it hears you walk'); } }
    if (m.phase === 'roam') { if (!m.kWp || m.stuck > 3) { m.kWp = waypoint(m, S); m.stuck = 0; } head(m, dt, null); go(m, S, m.kWp[0], m.kWp[1], R0.vRoam, dt, { walker: R0.keepOff - 4, stop: 1 }); m.kAct = 'walk';
      if (Math.hypot(m.kWp[0] - m.x, m.kWp[1] - m.z) < 1.6) { m.kWp = null; m.kT = K.rnd(2, 4); m.kTilt = -m.kTilt; K.phase(m, S, 'pause', 'it stands and listens'); } return; }
    if (m.phase === 'pause') { halt(m, S, dt); if (!m.kV) stand(m, 'hark'); head(m, dt, null); if (m.kPT > m.kT) K.phase(m, S, 'roam', 'it walks on'); return; }
    if (m.phase === 'listen') { halt(m, S, dt); if (!m.kV) stand(m, 'hark'); head(m, dt, hb, 9); if (n) m.kHearT += dt;
      if (n === 2 || m.kHearT > (m.kN2 ? R0.hark2 : R0.harkT)) return toCome(m, S, n === 2 ? 'it hears you run' : 'you keep walking'); if (m.kQuiet > (m.kN2 ? 1.5 : R0.quietT)) { if (m.kN2) return toPass(m, S);   m.kWp = null; K.phase(m, S, 'roam', 'silence: it walks on'); } return; }
    if (m.phase === 'come') { head(m, dt, hb, 6); const dH = Math.hypot(m.kHx - m.x, m.kHz - m.z); go(m, S, m.kHx, m.kHz, R0.vCome, dt, { walker: R0.keepIn, stop: 1 }); m.kAct = 'walk';
      if (n === 1 && !m.kN2 && d < R0.stop2 && d > R0.near + 1) { m.kN2 = 1; m.kHearT = 0; m.kQuiet = 0; return K.phase(m, S, 'listen', 'it stops once more: the last warning'); }
      if (!n && dH < R0.passIn) return toPass(m, S); if (m.stuck > 4) { m.kHearT = 0; m.kQuiet = 0; K.phase(m, S, 'listen', 'no way through'); } return; }
    if (m.phase === 'pass') { const q = m.kPa; if (n) return toCome(m, S, 'it hears you again');
      if (q.st === 0) { head(m, dt, null); go(m, S, q.bx, q.bz, R0.vPass * (d > R0.slowD ? 1.6 : 1), dt, { walker: R0.keepIn, stop: 0, clr: q.clr }); m.kAct = 'walk'; const nb = Math.hypot(q.bx - m.x, q.bz - m.z) < .45; if (!nb && m.stuck > 4) { m.stuck = 0; m.kRt = null; if (q.clr > 1) q.clr = .9; else if (d > 4.5) q.st = 2; else q.st = 1; }
        else if (nb) { m.stuck = 0; q.st = 1; q.t = 0; m.kLv = null; K.say(m, 'breath', { h: 3, gain: 1, ref: 4, every: 8 }); m.kLd = near1(Math.hypot(m.kHx - m.x, m.kHz - m.z)); K.log(m, 'lurk:pass', 'loom', S, +d.toFixed(1)); } }
      else if (q.st === 1) { halt(m, S, dt); if (!m.kV) { if (!m.kLv && m.body) loomFit(m, hb); stand(m, 'loom'); } head(m, dt, hb, 5); if ((q.t += dt) > R0.loomT) q.st = 2; }
      else if (q.st === 2) { head(m, dt, null); go(m, S, q.ex, q.ez, R0.vOut, dt, { walker: R0.keepIn, stop: .5, clr: q.clr }); m.kAct = 'walk'; if (Math.hypot(q.ex - m.x, q.ez - m.z) < 1.2 || m.stuck > 4) { q.st = 3; q.t = 0; } }
      else { halt(m, S, dt); if (!m.kV) stand(m, 'hark'); head(m, dt, hb, 2.5); if ((q.t += dt) > R0.afterT) { m.kWp = null; K.phase(m, S, 'roam', 'it loses interest'); } }
      return; } }
  function noticed(m, S, dt) { if (S.dead) return; const d = m.kS.d, b = K.bearing(m.x, m.z, S.x, S.z), er = Math.abs(wrap(b - m.yaw)); m.kNT += dt; nudge(m, dt); head(m, dt, b, 14); m.kPr = K.ease(m.kPr || 0, 0, 3, dt); if (m.kPr < .04) m.kPr = 0;
    if (m.phase !== 'heard') return heard(m, S, 'heard');
    const free = X.clearLine(S.x, S.z, m.x, m.z), rc = free ? R0.reach : 3.4; if (d > rc) go(m, S, S.x, S.z, R0.vStep, dt, { turn: 2.8, stop: rc - .4, acc: 3, fresh: .7 });   else if (er > .3 && d > 3.4) go(m, S, S.x, S.z, .8, dt, { turn: 2.8, stop: 3 }); else halt(m, S, dt);
    if (m.kV > .05) m.kAct = 'walk'; else { m.kLd = near1(d); stand(m, 'over'); }
    const yo = Math.abs(wrap(K.bearing(S.x, S.z, m.x, m.z) - S.yaw)), ok = yo < R0.mid && m.kS.on && free && d <= R0.reach + .8 && (er < .4 || d <= 3.5);
    if (ok) { if (!(m.kView > 0)) K.log(m, 'noticed:heard', 'eyes', S, 'it stands in the middle of the view'); m.kView += dt; } else m.kView = 0;
    if (m.kView >= R0.viewT && m.kNT >= R0.minT && m.kV < .4) return blast(m, S, 'it stood in your view', true);
    if (m.kNT > 1.4 && !m.kS.on) K.say(m, 'breath', { h: 3.5, gain: 1.2, ref: 5, every: 2.4 });
    if ((m.kNT > R0.blindT && !(m.kView > 0)) || m.kNT > R0.blindT + 2 || d > R0.blindD) { const seen = yo < .35 && m.kS.on && free && d < 7; return blast(m, S, d > R0.blindD ? 'you ran' : seen ? 'you kept moving' : 'never looked at', seen); } }
  function scare(m, S, dt) { const b = K.bearing(m.x, m.z, S.x, S.z), y0 = m.kTurn0 === undefined ? b : m.kTurn0, y = y0 + wrap(b - y0) * ss(0, .3, m.ts); m.kShk = Math.round(m.ts * 24); head(m, dt, b, 14); lock(m, S, dt); m.kAct = 'stoop';
    const r = X.common.scare(m, S, dt); if (m.state === 'scare') m.yaw = y; else { m.kQuiet = 0; m.kHx = S.x; m.kHz = S.z; m.kRt = null; } return r; }
  function chase(m, S, dt) { if (S.dead) return; const d = m.kS.d, b = K.bearing(m.x, m.z, S.x, S.z); m.chaseT += dt; lock(m, S, dt); if (S.fall) return X.giveUp(m, S);
    const n = hear(m, S, true);
    if (K.W.moved > .5 * dt) m.kDs = d;
    if (n && !(m.kSp && d > R0.near)) { m.kSp = false; if (m.phase === 'lost') { K.phase(m, S, 'hunt', 'it hears you again'); m.kV = 0; } m.kQuiet = 0; m.kHx = S.x; m.kHz = S.z; }
    else { const q0 = m.kQuiet || 0; m.kQuiet = q0 + dt; if (q0 < R0.quiet && m.kQuiet >= R0.quiet && (m.kDs || 0) > R0.lostD && m.phase !== 'lost') { m.kLi = 0; K.phase(m, S, 'lost', 'your last step at ' + m.kDs.toFixed(1) + ' m: it has lost you'); } }
    if (m.phase === 'lost') { halt(m, S, dt); if (!m.kV) stand(m, 'lost' + m.kLi); const k = Math.min(2, Math.floor(m.kPT / 1.25)); if (k !== m.kLi) m.kLi = k; head(m, dt, m.yaw + [-.95, .8, -.4][m.kLi], 2.2);
      if (m.kQuiet >= R0.lostT || (m.kSp && m.kPT >= R0.lostT)) { K.log(m, 'chase', 'lets go', S, 'silence'); return X.giveUp(m, S); } return; }
    if (n && m.chaseT < m.kRear) m.kRear = Math.max(.12, m.chaseT);   const tw = m.chaseT - m.kRear; if (d < R0.catch && tw > .5) return X.catchPlayer(m, S);
    head(m, dt, n ? b : b + .3 * Math.sin(m.chaseT * 3.2), n ? 10 : 5); go(m, S, S.x, S.z, (n ? R0.vRun : R0.vFeel) * ss(0, .6, tw), dt, { turn: 2.6, stop: .8, acc: 3.4, fresh: .9, ahead: 13, clr: .9 }); m.kAct = m.kV > .05 ? 'run' : 's_over';
    if (m.chaseT > R0.tireT && d > R0.tireD) { m.kSp = true; m.kLi = 0; return K.phase(m, S, 'lost', 'spent: it stops and searches, whatever you do'); }
    if (d > R0.giveUp) { K.log(m, 'chase', 'lets go', S, d > R0.giveUp ? 'far' : 'spent'); return X.giveUp(m, S); }
    if (m.stuck > 4 && !m.kS.on) X.giveUp(m, S); }
  function gone(m, S, dt) { if (m.hidden) return X.common.gone(m, S, dt); if (S.dead) return; const d = m.kS.d; m.cool -= dt; lock(m, S, dt); m.kPr = 0;
    if (m.ts > 2 && d < R0.again && nudge(m, dt)) { K.set(m, S, 'chase', 'you walked into it'); K.phase(m, S, 'hunt', 'again'); m.kRear = .2; m.kQuiet = 0; return; }
    if (!m.kWp || m.stuck > 3 || Math.hypot(m.kWp[0] - m.x, m.kWp[1] - m.z) < 2) { const a = K.bearing(S.x, S.z, m.x, m.z) + (m.stuck > 3 ? m.kSide * 1.2 : 0); m.kWp = [m.x + Math.sin(a) * 30, m.z + Math.cos(a) * 30]; m.stuck = 0; }
    head(m, dt, null); if (m.ts > 1) { go(m, S, m.kWp[0], m.kWp[1], R0.vRoam, dt, { walker: 6 }); m.kAct = m.kV > .05 ? 'walk' : 's_hark'; } else { halt(m, S, dt); if (!m.kV) stand(m, 'hark'); }
    m.kOffT = m.kS.on ? 0 : (m.kOffT || 0) + dt; if (m.kOffT > .6 || d > R0.seeDark + 4) m.hidden = true; }
  function walkPose(m) { const ph = m.ph || 0, rm = m.kRm === undefined ? 1 : m.kRm, k = (m.kPr || 0) * (.12 + .88 * rm), wg = .3 + .7 * rm, sink = .07 * (.5 - .5 * Math.cos(2 * ph - .7)), w = Math.sin(ph * .5);
    const g = K.gait(m, Object.assign({}, WALK, { lift: .2 - .06 * k, lean: -.06 - .3 * k, crouch: .05 + .35 * k + sink, swing: .22 * (1 - k) }));
    return K.merge(g, { chest: -.05 - .45 * k + .03 * Math.cos(2 * ph), headPitch: .02 + .5 * k, cYaw: cy(m) + .12 * k * w * wg, headYaw: hy(m) + (.4 + .4 * k) * w * wg, tilt: .1 * Math.sin(ph * .5 + 1.2), arm: [.35 * k, .35 * k], elbow: [.2 + .5 * k, .2 + .5 * k], spread: [.06 + .08 * k, .06 + .08 * k] }); }
  function runPose(m) { const ph = m.ph || 0, g = K.gait(m, Object.assign({}, RUN, { crouch: .15 + .08 * (.5 - .5 * Math.cos(2 * ph - .7)) })), s = Math.sin(ph);
    return K.merge(g, { chest: -.35 + .04 * Math.cos(2 * ph), headPitch: .55, headYaw: hy(m), cYaw: cy(m), tilt: .06 * s, arm: [.55, .55], elbow: [.5 - .15 * s, .5 + .15 * s], spread: [.16, .16] }); }
  function standPose(m, v) { const ft = m.kFt || [0, 0], t = m.kTilt || 1, h = hy(m), cYaw = cy(m);
    if (v === 'loom') { const r = hq(m), tw = .35 * r, V = m.kLv || [1, -.28], ln = -.42 * V[0], L = K.stand(m, .55 * V[0], ln, ft);
      return faceAt(m, Object.assign({}, L, K.legsTo(m.body, [[ft[0], K.body(m.body).legs[0].up], [ft[1], K.body(m.body).legs[1].up]], ln, L.bob, null, tw), { twist: tw, chest: -.55 * V[0], cYaw: .3 * r, tilt: V[1] * Math.sign(r || 1), arm: [.35, .35], elbow: [.7, .7], spread: [.14, .14] }), r, m.kLd || 2.8, 1.65); }
    if (v === 'over') return faceAt(m, K.merge(K.stand(m, 0, -.05, ft), { chest: -.12, headPitch: -.38, headYaw: h, cYaw, tilt: .18 * t, arm: [.1, .1], elbow: [.55, .5], spread: [.3, .28] }), hq(m), m.kLd || 4.4, 1.65);
    if (v.indexOf('lost') === 0) return K.merge(K.stand(m, .02, -.02, ft), { chest: .05, headPitch: .22, headYaw: h, cYaw, tilt: [.2, -.22, .12][+v.slice(4) || 0], arm: [.05, .05], elbow: [.3, .3], spread: [.1, .1] });
    return K.merge(K.stand(m, .04, -.03, ft), { chest: -.04, headPitch: .14, headYaw: h, cYaw, tilt: .22 * t, arm: [.03, .03], elbow: [.18, .2], spread: [.05, .05] }); }
  function stoopPose(m) { const s = m.kStoop || { c: .6, k: .7 }, q = m.kShk || 0, u = ss(0, 10, q), a = .05 * Math.sin(q * 2.1), b = .03 * Math.sin(q * 1.37 + 1);
    return K.merge(stoopRaw(m, s.c, s.k, s.a), { headYaw: hy(m) + .04 * Math.sin(q * 2.9), tilt: a, cRoll: b, chest: b, arm: [-.5 * u, -.55 * u], spread: [.5 * u, .55 * u], elbow: [.6 + a, .6 - a] }); }
  const grabPose = m => K.merge(stoopRaw(m, .9, .95), { headYaw: hy(m), arm: [1.1, 1.1], elbow: [.6, .6], spread: [.1, .1] });
  K.define({
    id: 'horn0', name: 'Horn giant', look: { body: { des: 0, lay: { eye: 60, glow: .22 } } }, voice: 'antler0', sounds: ['antler0', 'breath'], feet: { weight: 2.4, hits: 1, ref: 22, gain: 2.4 },
    speed: R0.vRun, stride: 2.2, lodNear: 30, testDist: 34, scareHold: R0.hold, flash: .65, flashT: .35, dread: 1.2, chaseFeel: true, ranges: R0,
    tune: { R0, route, roomMap, WALK, RUN, walkPose, runPose, standPose, stoopPose, grabPose, solveStoop, stoopRaw, faceAt, hornsIn, loomFit, mouthL, go, feetNow },
    spots: [spot('the deep forest', 1460, 3475)],
    home(m, S) { const p = m.spot.at(); m.hx = p[0]; m.hz = p[1]; let x = p[0], z = p[1]; for (let i = 0; i < 40; i++) { const a = i * 2.4, r = i * .45; x = p[0] + Math.sin(a) * r; z = p[1] + Math.cos(a) * r; if (K.ok(x, z, 1.3)) break; }
      K.put(m, x, z, S || 0); m.phase = 'wait'; m.hidden = !!S && Math.hypot(x - S.x, z - S.z) < 60 && K.onScreen(m, S, 1.1); },
    onGoto(m) { m.hidden = false; },
    reset(m) { m.phase = 'wait'; m.kPT = 0; m.kAct = 's_hark'; m.kV = 0; m.kHy = 0; m.kPr = 0; m.kFt = [0, 0]; m.kMv = 0; m.kStill = 0; m.kQuiet = 0; m.kHearT = 0; m.kN2 = 0; m.kHx = undefined; m.kHz = undefined; m.kWp = null; m.kPa = null; m.kNT = 0; m.kView = 0; m.kLockT = undefined; m.kZ = 0; m.kShk = 0; m.kStoop = null; m.kTurn0 = undefined;
      m.kWail = K.rnd(6, 20); m.kSide = Math.random() < .5 ? 1 : -1; m.kTilt = Math.random() < .5 ? 1 : -1; m.kRt = null; m.kPgT = 0; m.kPgX = undefined; m.kOffT = 0; m.kDs = 0; m.kSp = false; m.kRm = 1; m.kNar = 0; m.kLv = null; m.kLi = 0; m.kRear = .2; m.stuck = 0; },
    pose(m) { const a = m.kAct || 's_hark'; if (m.state === 'caught') return K.mix(m, 'grab', grabPose(m), .2);
      if (a === 'stoop') return K.mix(m, 'stoop', stoopPose(m), .2);
      if (a === 'run') return K.mix(m, 'run', runPose(m), .35);
      if (a === 'walk') return K.mix(m, 'walk', walkPose(m), .45);
      return K.mix(m, a, standPose(m, a.slice(2)), a === 's_over' ? .35 : a === 's_loom' ? 1.3 : .5); },
    states: { lurk, noticed, scare, chase, gone }
  });
})();
