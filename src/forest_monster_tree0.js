(function () {
  const F = window.FOREST, M = F && F.monsters, K = F && F.monsterKit; if (!M || M.off || !K) return;
  const X = M.ctx, PI = Math.PI, cl = K.cl, ss = K.ss, rnd = K.rnd, wrap = K.wrap, { rx, ry, rz, m3, mv } = K.mat;
  const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], nz = a => mul(a, 1 / (Math.hypot(a[0], a[1], a[2]) || 1e-9));
  const hash = (a, b) => { const v = Math.sin(a * 127.1 + b * 311.7 + 17.3) * 43758.5453; return v - Math.floor(v); }, slow = (a, t) => { const i = Math.floor(t), f = t - i, u = f * f * (3 - 2 * f); return (hash(a, i) + (hash(a, i + 1) - hash(a, i)) * u) * 2 - 1; };
  const BASE = (document.currentScript && document.currentScript.src ? document.currentScript.src.replace(/src\/forest_monster_tree0\.js.*$/, '') : '../');
  const R0 = { seeMid: 58, seeDark: 46, seeDay: 85, engage: 72, drop: 112, leash: 125, sure: 66, firstT: 22, hopT: 1.6, hop: [10, 18], minD: 9.5, near: 12.5, nearT: 2.4, pass: 5, follow: 1.0, stepGap: .45,
    nag: [2.5, 5, 7.5], behindT: 9, overT: 3.2,
    centre: .25, settleT: .25, waitMax: 4, upT: .8, restT: .4, upZoom: .3,
    bendT: .3, face: 3.2, faceMin: 2.7, faceMax: 4.2, zoom: .32, catch: 1.7, giveUp: 24, rad: .8, lane: .85 }, D0 = 9.4;
  const NJ = 6, SLOT = [13, 20, 21, 22, 23, 24, 0], H0 = .6, AXZ = -.09;
  const BONES = [[3, 5], [4, 6]], LOOSE = 31, NB = 160;
  const TIGHT = { pw: 1.25, tb: 1.66, lean: .12, chest: .15, lo: -.85 }, LONG = { pw: .42, tb: 1.38, lean: 0, chest: .05, lo: -.75 }, lerp = (a, b, u) => a + (b - a) * u;
  function measure(b) { if (b.kTree) return b.kTree; const bd = b.bd, hN = bd[0][1], J = b.J, o = { hN, dh: (hN - H0) / NJ, c: [] };
    for (let k = 0; k <= NJ; k++) o.c.push(k === NJ ? bd[0].slice() : [0, H0 + o.dh * k, AXZ]);
    o.eye = [0, 1, 2].map(i => (J.eyeR[i] + J.eyeL[i]) / 2); o.face = o.eye.map((v, i) => v * .55 + J.mouth[i] * .45); o.crown = J.crowns; o.top = J.crowns[4]; o.root = J.roots;
    const pt = J.tips.filter((v, i) => i !== 14 && i !== 15), pick = []; for (const [a, z] of [[0, 4], [4, 8.5], [8.5, 20]]) { const q = pt.filter(v => v[1] >= a && v[1] < z); for (const i of [0, 2]) for (const g of [-1, 1]) { let w = null; for (const v of q) if (!w || v[i] * g > w[i] * g) w = v; if (w && pick.indexOf(w) < 0) pick.push(w); } }
    o.stick = pick; o.stickB = pick.map(v => v[1] > 7 ? 15 : v[1] > 5.4 ? 1 : SLOT[cl(Math.round((v[1] - H0) / o.dh), 0, NJ)]);
    o.arms = J.arms.map((A, i) => { const E = A.j[0], a = sub(E, A.S), t = sub(A.t, E), n = nz(cross(a, t)), d = nz(sub(A.t, A.S)); return { S: A.S, E, K: null, W: A.j[1], t: A.t, n, la: Math.hypot(a[0], a[1], a[2]), pole: nz(sub(a, mul(d, dot(a, d)))), sg: i % 2 ? -1 : 1, bone: BONES[i] }; });
    o.tip = [o.arms[0].t, o.arms[1].t];
    o.limbs = J.limbs.map((q, i) => { const d = nz(sub(q.e, q.o)), out = nz([q.e[0] + .02, 0, q.e[2] + .1]), flat = v => nz(sub(v, mul(d, dot(v, d)))), y = nz(cross(d, flat(out))), up = q.k === 'fo' ? J.limbs.find(u => u.b === q.b && u.n === q.p[0]) : null; let ax = y; if (up) { const c = cross(sub(up.e, up.o), sub(q.e, q.o)); if (Math.hypot(c[0], c[1], c[2]) > .05) ax = nz(c); } return { n: q.n, b: q.b, k: q.k, p: q.p, o: q.o, d, ax, ay: nz(cross(d, ax)), T: 2.3 + 3.1 * hash(i, 1), s: i }; });
    return (b.kTree = o); }
  const bind = L => { L.kTree = true; };
  function joint(BM, child, parent, piv, R) { const p = parent * 12, c = child * 12, tx = piv[0] - (R[0] * piv[0] + R[1] * piv[1] + R[2] * piv[2]), ty = piv[1] - (R[3] * piv[0] + R[4] * piv[1] + R[5] * piv[2]), tz = piv[2] - (R[6] * piv[0] + R[7] * piv[1] + R[8] * piv[2]);
    const A = BM.slice(p, p + 12); for (let i = 0; i < 3; i++) { for (let j = 0; j < 3; j++) BM[c + i * 3 + j] = A[i * 3] * R[j] + A[i * 3 + 1] * R[3 + j] + A[i * 3 + 2] * R[6 + j]; BM[c + 9 + i] = A[i * 3] * tx + A[i * 3 + 1] * ty + A[i * 3 + 2] * tz + A[9 + i]; } }
  const ID = [1, 0, 0, 0, 1, 0, 0, 0, 1], WORLD = 19;
  const turn = (n, a) => { const c = Math.cos(a), i = Math.sin(a), k = 1 - c; return [c + n[0] * n[0] * k, n[0] * n[1] * k - n[2] * i, n[0] * n[2] * k + n[1] * i, n[1] * n[0] * k + n[2] * i, c + n[1] * n[1] * k, n[1] * n[2] * k - n[0] * i, n[2] * n[0] * k - n[1] * i, n[2] * n[1] * k + n[0] * i, c + n[2] * n[2] * k]; };
  const swap = (x, z, x1, z1) => { const y = cross(z, x), y1 = cross(z1, x1), R = []; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) R.push(x1[i] * x[j] + y1[i] * y[j] + z1[i] * z[j]); return R; }, flip = R => [R[0], R[3], R[6], R[1], R[4], R[7], R[2], R[5], R[8]];
  function limb(BM, A, H, pole) { const p = sub(H, A.S), d0 = Math.hypot(p[0], p[1], p[2]) || 1e-6, u = mul(p, 1 / d0), a = sub(A.E, A.S); let kb = 0, f = null, lb = 0, RK = ID;
    for (let r = 0; r < 12; r++) { RK = A.K && kb ? turn(A.n, kb) : ID; f = A.K ? add(sub(A.K, A.E), mv(RK, sub(A.t, A.K))) : sub(A.t, A.E); lb = Math.hypot(f[0], f[1], f[2]); if (!A.K || Math.abs(lb - A.la) + .02 <= d0) break; kb += .16; }
    const d = cl(d0, Math.abs(lb - A.la) + .02, (A.la + lb) * .995); let q = sub(pole, mul(u, dot(pole, u))); q = nz(Math.hypot(q[0], q[1], q[2]) > 1e-3 ? q : cross(u, [0, 0, 1])); const c = cl((A.la * A.la + d * d - lb * lb) / (2 * A.la * d), -1, 1), e = add(mul(u, c * A.la), mul(q, Math.sqrt(1 - c * c) * A.la)), n1 = nz(cross(q, u));
    const R3 = swap(nz(a), A.n, nz(e), n1), R5 = swap(nz(f), nz(sub(A.n, mul(f, dot(A.n, f) / (lb * lb)))), nz(sub(mul(u, d), e)), n1), b = A.bone; joint(BM, b[0], LOOSE, A.S, R3); joint(BM, b[1], b[0], A.E, m3(flip(R3), R5)); if (A.K) { joint(BM, b[2], b[1], A.K, RK); joint(BM, b[3], b[2], A.W, ID); } }
  const GRAB = [[.40, -.22, -.95], [.9, -.5, .3]], HAUL = [.8, .5, .4];
  const local = (BM, b, w) => { const o = b * 12, d = [w[0] - BM[o + 9], w[1] - BM[o + 10], w[2] - BM[o + 11]]; return [0, 1, 2].map(j => BM[o + j] * d[0] + BM[o + 3 + j] * d[1] + BM[o + 6 + j] * d[2]); }, world = (BM, b, v) => { const o = b * 12; return [0, 1, 2].map(i => BM[o + i * 3] * v[0] + BM[o + i * 3 + 1] * v[1] + BM[o + i * 3 + 2] * v[2] + BM[o + 9 + i]); };
  function arms(BM, q, p, tw) { const uf = p.uf || [1, 1], AF = p.arm || [0, 0], SP = p.spread || [0, 0];
    for (let s = 0; s < 2; s++) { const A = q.arms[s], sg = A.sg, u = cl(uf[s], 1, 3), mir = (v, o) => [o[0] + sg * v[0], o[1] + v[1], o[2] + v[2]], Z = [0, 0, 0], w2 = Math.min(1, u - 1), w3 = Math.max(0, u - 2), Hw = s ? p.hL : p.hR, mix = (a, b, w) => w > 0 ? a.map((v, x) => lerp(v, b[x], w)) : a;
      let H = mix(A.t, w2 > 0 ? local(BM, LOOSE, world(BM, 2, mir(GRAB[0], q.eye))) : A.t, w2), P = mix(A.pole, mir(GRAB[1], Z), w2); if (w3 > 0) P = mix(P, mir(HAUL, Z), w3); if (Hw) H = local(BM, LOOSE, Hw); else { H = [H[0] + sg * SP[s], H[1], H[2] - AF[s]]; if (tw) { const a = stir(900 + s, 14, 3.1 + s, tw), k = lerp(1, .35, w2); H = [H[0] + sg * a[1] * .5 * k, H[1] + a[0] * .55 * k, H[2] - Math.abs(a[0]) * .3 * k]; } } limb(BM, A, H, P); } }
  function rig(bd, p, x, y, z, yaw, sc, BM, m) { const b = m.body, q = measure(b); if (b.near && !b.near.kTree) bind(b.near, b); if (b.far && !b.far.kTree) bind(b.far, b);
    const Ry = p.base || p.baseR ? m3(ry(yaw + PI), m3(rz(p.baseR || 0), rx(-(p.base || 0)))) : ry(yaw + PI), w = WORLD * 12; for (let i = 0; i < 9; i++) BM[w + i] = Ry[i] * sc; BM[w + 9] = x; BM[w + 10] = y + (p.lift || 0); BM[w + 11] = z;
    for (const s of [13, 14]) for (let i = 0; i < 12; i++) BM[s * 12 + i] = BM[w + i];
    const tb = p.tb || 0, ts = p.ts || 0, pw = p.pw || 1.7; let px = q.c[0][0], py = q.c[0][1], pz = q.c[0][2], a0 = 0, s0 = 0;
    for (let k = 1; k <= NJ; k++) { const u = k / NJ, g = Math.pow(u, pw), ab = tb * g, a1 = ab + (k === NJ ? -(p.lean || 0) : 0), s1 = ts * u * u, am = (a0 + ab) / 2, sm = (s0 + s1) / 2;
      const Rm = m3(rz(sm), rx(-am)), d = mv(Rm, [q.c[k][0] - q.c[k - 1][0], q.c[k][1] - q.c[k - 1][1], q.c[k][2] - q.c[k - 1][2]]); px += d[0]; py += d[1]; pz += d[2];
      let R = m3(rz(s1), rx(-a1)); if (k === NJ && (p.twist || p.roll)) R = m3(R, m3(ry(p.twist || 0), rz(p.roll || 0)));
      const c = q.c[k], o = SLOT[k] * 12, t = [px - (R[0] * c[0] + R[1] * c[1] + R[2] * c[2]), py - (R[3] * c[0] + R[4] * c[1] + R[5] * c[2]), pz - (R[6] * c[0] + R[7] * c[1] + R[8] * c[2])];
      for (let i = 0; i < 3; i++) { for (let j = 0; j < 3; j++) BM[o + i * 3 + j] = BM[w + i * 3] * R[j] + BM[w + i * 3 + 1] * R[3 + j] + BM[w + i * 3 + 2] * R[6 + j]; BM[o + 9 + i] = BM[w + i * 3] * t[0] + BM[w + i * 3 + 1] * t[1] + BM[w + i * 3 + 2] * t[2] + BM[w + 9 + i]; }
      a0 = ab; s0 = s1; }
    for (const s of [9, 10, 11, 12]) for (let i = 0; i < 12; i++) BM[s * 12 + i] = BM[i];
    joint(BM, 1, 0, bd[1], p.cYaw || p.cRoll ? m3(ry(p.cYaw || 0), m3(rx(p.chest || 0), rz(p.cRoll || 0))) : rx(p.chest || 0));
    const tw = p.tw ? { t: p.tw[1] / p.tw[0], w: p.tw[2], m } : null, h0 = tw ? stir(902, 14, 4.3, tw) : [0, 0], h1 = tw ? stir(903, 14, 3.3, tw) : [0, 0], q1 = tw ? cl(1 - Math.abs(p.lo || 0) * 2, .15, 1) : 0;
    joint(BM, LOOSE, 1, b.J.hip, m3(rx(-(p.lo || 0) - Math.abs(h0[0]) * .30 * q1), rz(h0[1] * .14 * q1)));
    joint(BM, 2, LOOSE, bd[2], m3(ry((p.headYaw || 0) + h1[1] * .5 * q1), m3(rx((p.headPitch || 0) + h1[0] * .4 * q1), p.look ? m3(ry(p.look), rz(p.tilt || 0)) : rz(p.tilt || 0))));
    const cr = p.cr; joint(BM, 15, 1, bd[15], cr ? m3(rx(cr[0] || 0), rz(cr[1] || 0)) : ID); arms(BM, q, p, tw); for (const i of [7, 8, 16, 17, 18]) joint(BM, i, 1, bd[1], ID);
    if (BM === FB) return;
    for (const l of q.limbs) { const o = l.n * 12, a = l.p[0] * 12, c = l.p[1] * 12, w = l.p[2]; for (let i = 0; i < 12; i++) TM[i] = BM[a + i] * (1 - w) + BM[c + i] * w; let R = ID; if (tw) { const v = stir(l.s, l.b, l.T, tw), g = l.k === 'hd' ? .75 : l.k === 'up' ? .62 : l.k === 'fo' ? 1.1 : .7; R = m3(turn(l.ax, v[0] * g), turn(l.ay, v[1] * g * .55)); }
      const P = l.o, tx = P[0] - (R[0] * P[0] + R[1] * P[1] + R[2] * P[2]), ty = P[1] - (R[3] * P[0] + R[4] * P[1] + R[5] * P[2]), tz = P[2] - (R[6] * P[0] + R[7] * P[1] + R[8] * P[2]);
      for (let i = 0; i < 3; i++) { const x = TM[i * 3], y = TM[i * 3 + 1], z = TM[i * 3 + 2]; for (let j = 0; j < 3; j++) BM[o + i * 3 + j] = x * R[j] + y * R[3 + j] + z * R[6 + j]; BM[o + 9 + i] = x * tx + y * ty + z * tz + TM[9 + i]; } }
    m.kMouth = b.J.voice.map(v => world(BM, v.hd, v.m)); }
  const TM = new Float32Array(12);
  function stir(s, b, T, tw) { const t = tw.t, vo = tw.m && tw.m.kVo && tw.m.kVo[b] > M.t ? 1 : 0, wake = Math.max(ss(-.15, .35, slow(b * 7 + 3, t * .16 + b * 5.3)), vo), n = Math.floor(t / T + hash(s, 9)), f = (t / T + hash(s, 9) - n) * T;
    const st = slow(s + 200, t * .33 + s), hard = wake * ss(.1, .8, Math.abs(st)); let a = .24 * st * (.25 + .75 * wake) + .022 * hard * Math.sin(t * (46 + 9 * hash(s, 3)) + s), c = .18 * slow(s + 400, t * .27) * (.25 + .75 * wake);
    const jk = (at, g) => { const q = f - at; return q < 0 ? 0 : g * ss(0, .08, q) * Math.exp(-Math.max(0, q - .08) / .34); };
    if (hash(s, n * 3 + 1) < .28 + .55 * wake) { const at = hash(s, n * 3 + 2) * (T - 1.6), g = (.32 + .5 * hash(s, n * 3 + 3)) * (hash(s, n + 50) < .8 ? 1 : -.6), k = jk(at, g) + (hash(s, n + 70) < .4 ? jk(at + .21, g * .7) : 0); a += k; c += k * (hash(s, n + 90) - .5) * 1.4; }
    return [a * tw.w, c * tw.w]; }
  const FB = new Float32Array(160 * 12), ap = (s, v) => { const o = s * 12; return [FB[o] * v[0] + FB[o + 1] * v[1] + FB[o + 2] * v[2] + FB[o + 9], FB[o + 3] * v[0] + FB[o + 4] * v[1] + FB[o + 5] * v[2] + FB[o + 10], FB[o + 6] * v[0] + FB[o + 7] * v[1] + FB[o + 8] * v[2] + FB[o + 11]]; };
  function fk(m, p, at) { at = at || m; rig(m.body.bd, p || {}, at.x, at.y, at.z, at.yaw, 1, FB, m); const q = measure(m.body), bd = m.body.bd, J = m.body.J, o = { eye: ap(2, q.eye), face: ap(2, q.face), mouth: ap(2, J.mouth), sock: [ap(2, J.eyeR), ap(2, J.eyeL)], top: ap(15, q.top), neck: ap(31, bd[2]), chest: ap(0, bd[1]), hand: [ap(5, q.tip[0]), ap(6, q.tip[1])], wrist: [ap(5, q.arms[0].W), ap(6, q.arms[1].W)], elbow: [ap(3, bd[5]), ap(4, bd[6])], sh: [ap(31, bd[3]), ap(31, bd[4])], crown: q.crown.map(c => ap(15, c)), stick: q.stick.map((c, i) => ap(q.stickB[i], c)), root: q.root.map(c => ap(13, c)), stem: [] };
    for (let k = 0; k <= NJ; k++) o.stem.push(ap(SLOT[k], q.c[k])); const f = 2 * 12; o.fwd = [-FB[f + 2], -FB[f + 5], -FB[f + 8]];   return o; }
  const Z0 = { x: 0, y: 0, z: 0, yaw: 0 };
  const ARM0 = { uf: [1, 1], arm: [0, 0], spread: [0, 0], elbow: [0, 0], wrist: [0, 0] }, AR = (m, a, s) => (m.kArm ? m.kArm[s] * a : 0);
  const TREE = m => ({ tb: (m.kLean || 0) + (m.kWb || 0), pw: 1.7, ts: (m.kSide || 0) + (m.kWs || 0), lean: 0, chest: 0, lo: .5 * (m.kNod || 0), headPitch: -.5 * (m.kNod || 0)  , tilt: m.kTilt || 0, headYaw: m.kTurn || 0, uf: ARM0.uf, arm: [AR(m, .05, 0), AR(m, .05, 1)], spread: ARM0.spread, elbow: ARM0.elbow, wrist: [AR(m, -.1, 0), AR(m, -.1, 1)], cr: [m.kC0 || 0, m.kC1 || 0] });
  const TREE0 = { tb: 0, pw: 1.7, ts: 0, lean: 0, chest: 0, lo: 0, headPitch: 0, tilt: 0, headYaw: 0, uf: ARM0.uf, arm: ARM0.arm, spread: ARM0.spread, elbow: ARM0.elbow, wrist: ARM0.wrist, cr: [0, 0] };
  const BEND = (k, lam, hp) => { const c = (key) => lerp(TIGHT[key], LONG[key], lam), o = { tb: c('tb') * k, pw: c('pw'), ts: 0, lean: -c('lean') * k, chest: -c('chest') * k, headPitch: hp, lo: c('lo') * k, tilt: .05 * k, headYaw: 0, uf: [2, 2], cr: [1.1 * k * (c('tb') + c('lean') + c('chest')), 0] };
    o.arm = [0, 0]; o.spread = [0, 0]; o.elbow = [0, 0]; o.wrist = [.08 * k, -.05 * k]; return o; };
  const levelOf = f => Math.atan2(-f[1], Math.hypot(f[0], f[2]));
  function solve1(m, he, lam) { let hp = 2.2, k = 1, e = null; for (let r = 0; r < 4; r++) { let a = .25, c = 1.45; for (let i = 0; i < 13; i++) { const q = (a + c) / 2; e = fk(m, BEND(q, lam, hp), Z0); if (e.face[1] > he) a = q; else c = q; } k = (a + c) / 2; e = fk(m, BEND(k, lam, hp), Z0); hp += levelOf(e.fwd); }
    e = fk(m, BEND(k, lam, hp), Z0); return { k, hp, lam, f: e.eye[2], y: e.face[1] }; }
  function table(m, he) { const key = Math.round(he * 8),   C = m.body.kTab || (m.body.kTab = new Map()); let t = C.get(key); if (!t) { if (C.size > 24) C.clear(); C.set(key, t = { he, rows: [] }); } return t; }
  function tableStep(m, he) { const t = table(m, he); if (t.rows.length < 5) t.rows.push(solve1(m, he, t.rows.length / 4)); return t; }
  function solveF(m, he, fNeed) { const t = table(m, he); while (t.rows.length < 5) tableStep(m, he); const R = t.rows; let i = 0; while (i < 3 && R[i + 1].f < fNeed) i++; const u = cl((fNeed - R[i].f) / ((R[i + 1].f - R[i].f) || 1), 0, 1), lam = lerp(R[i].lam, R[i + 1].lam, u);
    let k = lerp(R[i].k, R[i + 1].k, u), hp = lerp(R[i].hp, R[i + 1].hp, u), e = fk(m, BEND(k, lam, hp), Z0);
    for (let r = 0; r < 3; r++) { const e2 = fk(m, BEND(k + .01, lam, hp), Z0), dy = (e2.face[1] - e.face[1]) / .01; if (Math.abs(dy) > 1e-3) k = cl(k + (he - e.face[1]) / dy, .25, 1.45); e = fk(m, BEND(k, lam, hp), Z0); hp += levelOf(e.fwd); e = fk(m, BEND(k, lam, hp), Z0); }
    return { k, hp, lam, f: e.eye[2], y: e.face[1], fmin: R[0].f, fmax: R[4].f }; }
  function solveNear(m, he, d, fT) { let a = .2, c = 1.2, hp = 1.6, k = .6, e = null; for (let r = 0; r < 3; r++) { a = .2; c = 1.2; for (let i = 0; i < 12; i++) { k = (a + c) / 2; e = fk(m, BEND(k, 0, hp), Z0); if (e.eye[2] < fT) a = k; else c = k; }
      e = fk(m, BEND(k, 0, hp), Z0); hp += levelOf(e.fwd) - Math.atan2(e.eye[1] - he, Math.max(.3, d - e.eye[2])); }
    e = fk(m, BEND(k, 0, hp), Z0); return { k, hp, lam: 0, f: e.eye[2], y: e.face[1], near: true }; }
  const UP = [.3, 1.7, 3.4, 5.2, 7, 8.8, 10.4, 12.4, 13.8];
  function pointsOf(m) { const key = m.x.toFixed(2) + ',' + m.z.toFixed(2) + ',' + m.yaw.toFixed(2) + ',' + (m.kRev || 0); if (m.kPts && m.kPtsKey === key) return m.kPts; const f = fk(m, m.kPose || TREE(m));
    m.kPtsKey = key; m.kEye = f.eye; m.kFace = f.face; return (m.kPts = ptsOf(f)); }
  const ptsOf = f => f.stem.concat([f.chest, f.neck, f.face, f.top, f.hand[0], f.hand[1], f.elbow[0], f.elbow[1], f.wrist[0], f.wrist[1], f.sh[0], f.sh[1]], f.crown, f.root, f.stick);
  function pointsFor(m, S, x, z, pose) { if (!m.body) return pointsAt(S, x, z); return ptsOf(fk(m, pose || TREE0, { x, y: X.groundY(x, z), z, yaw: Math.atan2(S.x - x, S.z - z) })); }
  function pointsAt(S, x, z) { const y = X.groundY(x, z), o = UP.map(h => [x, y + h, z]), dx = x - S.x, dz = z - S.z, l = Math.hypot(dx, dz) || 1, px = -dz / l, pz = dx / l; for (const sd of [-1, 1]) { o.push([x + px * 1.8 * sd, y + 12.6, z + pz * 1.8 * sd]); o.push([x + px * 1.7 * sd, y + 10, z + pz * 1.7 * sd]); o.push([x + px * 1.7 * sd, y + 4.2, z + pz * 1.7 * sd]); o.push([x + px * 1.7 * sd, y + .1, z + pz * 1.7 * sd]); } return o; }
  const inPic = (S, pts, margin) => { for (const p of pts) if (X.onScreen(S, p[0], p[1], p[2], margin)) return true; return false; };
  function look(m, S) { const pts = pointsOf(m), e = X.eyeOf(S), d = Math.hypot(m.x - S.x, m.z - S.z), fd = K.viewDir(S); let on = false, vis = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i]; if (!X.onScreen(S, p[0], p[1], p[2], 1.06)) continue; on = true; if (vis > 1) continue;
      const vx = p[0] - e[0], vy = p[1] - e[1], vz = p[2] - e[2], l = Math.hypot(vx, vy, vz) || 1, far = S.day ? R0.seeDay : (vx * fd[0] + vy * fd[1] + vz * fd[2]) / l > .76 ? R0.seeMid   : R0.seeDark;
      if (l < far && X.clearLine(S.x, S.z, p[0], p[2]) && !X.rise(e, p)) vis++; }
    return { on, vis, d }; }
  function roomAt(x, z, rad) { if (!X.walkable(x, z) || (F.roads && F.roads.blocked && F.roads.blocked(x, z, 0)) || (F.land.roadDist && F.land.roadDist(x, z) < 2.6)) return false;
    for (const q of K.trunks(x, z, rad + 1.2)) if (q.d < q.r + rad) return false;
    const L = F.land, C = L.CELL, ci = x / C | 0, cj = z / C | 0; for (let j = cj - 1; j <= cj + 1; j++) for (let i = ci - 1; i <= ci + 1; i++) { if (i < 0 || j < 0 || i >= L.NC || j >= L.NC) continue; const rk = L.cell(i, j).rocks; if (rk) for (let k = 0; k < rk.length; k += 3) if (Math.hypot(x - rk[k], z - rk[k + 1]) < rk[k + 2] + rad) return false; }
    return true; }
  function stand(m, S, o) { const n = o.n || 40; let best = null, bs = 1e9;
    for (let j = 0; j < n; j++) { const i = j + (o.ph || 0), u = ((i * .61803) % 1) * 2 - 1, a = o.dir + u * o.spread, d = o.want + (((i * .7549 + .31) % 1) * 2 - 1) * (o.jit === undefined ? 3 : o.jit), x = S.x + Math.sin(a) * d, z = S.z + Math.cos(a) * d;
      if (d < o.dmin || d > o.dmax || !roomAt(x, z, R0.rad)) continue; const tr = K.trunks(x, z, 6); if (!tr.length) continue;
      if (o.off !== false && inPic(S, pointsFor(m, S, x, z, o.pose), o.pose ? 1.42 : 1.3)) continue;   if (o.view && !X.clearLine(S.x, S.z, x, z)) continue;
      const sc = Math.abs(d - o.want) + Math.abs(u * o.spread) * 3 + Math.abs(tr[0].d - 2) * .25; if (sc < bs) { bs = sc; best = { x, z, d, a }; } }
    return best; }
  function lane(x0, z0, x1, z1, half) { const dx = x1 - x0, dz = z1 - z0, l2 = dx * dx + dz * dz || 1; for (const q of K.trunks((x0 + x1) / 2, (z0 + z1) / 2, Math.sqrt(l2) / 2 + half + 1)) { const u = cl(((q.x - x0) * dx + (q.z - z0) * dz) / l2, 0, 1); if (Math.hypot(x0 + dx * u - q.x, z0 + dz * u - q.z) < half + q.r) return false; } return true; }
  function air(x0, z0, x1, z1) { const dx = x1 - x0, dz = z1 - z0, l2 = dx * dx + dz * dz || 1; let g = 9; for (const q of K.trunks((x0 + x1) / 2, (z0 + z1) / 2, Math.sqrt(l2) / 2 + 2)) { const u = cl(((q.x - x0) * dx + (q.z - z0) * dz) / l2, 0, 1); g = Math.min(g, Math.hypot(x0 + dx * u - q.x, z0 + dz * u - q.z) - q.r); } return g; }
  const REACH = [1.5, .8, 2.3, .2, 3.1, 4], OFFS = [0]; for (let i = 1; i <= 11; i++) OFFS.push(i * .125, -i * .125); const WIDE = OFFS.slice(); for (let i = 12; i <= 15; i++) WIDE.push(i * .125, -i * .125);
  function bendPlace(m, S, a0, o) { o = o || {}; const e = X.eyeOf(S), offs = o.offs || (o.hard ? WIDE : OFFS), least = o.lane || (o.hard ? .12 : .3), rad = o.hard ? .58 : R0.rad;   let best = null, bs = 1e9;
    for (let ri = 0; ri < REACH.length; ri++) { const reach = REACH[ri]; if (bs < ri * .12) break;
      for (const da of offs) { let sc = Math.abs(da) * .7 + ri * .12; if (sc >= bs) continue; const a = a0 + da, ux = Math.sin(a), uz = Math.cos(a); let D = m.kD || D0, x = 0, z = 0, he = 1.77, ok = true;
        for (let r = 0; r < 2; r++) { x = S.x + ux * D; z = S.z + uz * D; he = e[1] - X.groundY(x, z); if (he < .9 || he > 4.6) { ok = false; break; } const t = table(m, he); if (t.rows.length >= 5) { const i = Math.min(3, Math.floor(reach)), u = reach - i; D = t.rows[i].f + (t.rows[i + 1].f - t.rows[i].f) * u + R0.face; } else if (t.rows.length >= 3) D = (t.rows[1].f + t.rows[2].f) / 2 + R0.face; }
        if (!ok || !roomAt(x, z, rad)) continue; const g = air(S.x + ux * .9, S.z + uz * .9, x - ux * 1.3, z - uz * 1.3); if (g < least) continue; if (g < R0.lane) sc += (R0.lane - g) * 1.6; if (sc >= bs || !X.walkable(S.x + ux * D * .5, S.z + uz * D * .5)) continue;
        if (o.off !== false && inPic(S, pointsFor(m, S, x, z, o.pose), o.pose ? 1.35 : 1.25)) continue; bs = sc; best = { x, z, a, he, D }; } }
    return best; }
  const SND = { buf: {}, st: {}, log: [], n: 0 }, WOOD = { 208: 3.03, 209: 5.04, 210: .06, 211: .41, 212: .16 };
  const AC = () => { const A = F.audio; return A && A.on && !A.off && A.ctxObj ? A.ctxObj : null; };
  const mono = (c, b) => { if (!b || b.numberOfChannels < 2) return b; try { const n = b.length, o = c.createBuffer(1, n, b.sampleRate), d = o.getChannelData(0), k = b.numberOfChannels === 2 ? .8409 : 1 / b.numberOfChannels; for (let ch = 0; ch < b.numberOfChannels; ch++) { const q = b.getChannelData(ch); for (let i = 0; i < n; i++) d[i] += q[i] * k; } return o; } catch (e) { return b; } };
  function want() { const c = AC(); if (!c) return; for (const id in WOOD) { if (SND.st[id]) continue; SND.st[id] = 'q';
      fetch(BASE + 'assets/forest_audio/atmo/' + id + '.mp3').then(r => { if (!r.ok) throw new Error('atmo ' + id + ' ' + r.status); return r.arrayBuffer(); }).then(b => new Promise((ok, no) => { const p = c.decodeAudioData(b, ok, no); if (p && p.then) p.then(ok, no); }))
        .then(b => { SND.buf[id] = mono(c, b); SND.st[id] = 'ok'; }, e => { SND.st[id] = 'err'; console.warn('forest_monster_tree0: ' + e.message); }); } }
  function shot(o) { const c = AC(), b = SND.buf[o.id]; if (!c || !b) return false;
    try { const s = c.createBufferSource(), g = c.createGain(), p = c.createPanner(), t = c.currentTime + .01 + (o.when || 0), rate = o.rate || 1, off = cl(o.off || 0, 0, Math.max(0, b.duration - .05)), len = Math.min(o.dur || 9, b.duration - off), real = len / rate; s.buffer = b; s.playbackRate.value = rate; let node = s;
      if (o.lp) { const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = o.lp; f.Q.value = .5; node.connect(f); node = f; }
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(o.gain, t + Math.min(.03, real * .2)); g.gain.setValueAtTime(o.gain, t + real * .7); g.gain.linearRampToValueAtTime(0, t + real); node.connect(g);
      p.panningModel = 'equalpower'; p.distanceModel = 'inverse'; p.refDistance = o.ref || 10; p.rolloffFactor = 1; p.maxDistance = 300; p.positionX.value = o.at[0]; p.positionY.value = o.at[1]; p.positionZ.value = o.at[2]; g.connect(p); p.connect(F.audio.out); s.start(t, off, len); SND.n++; return true; }
    catch (e) { return false;   } }
  function wood(m, S, what, k, w) { const d = S ? Math.hypot(m.x - S.x, m.z - S.z) : 0, at = h => w ? [w[0], w[1] + h * .3, w[2]] : [m.x, m.y + h, m.z], parts = [], nf = what === 'move' ? .4 + .6 * ss(8, 26, d) : 1;   k = cl(k === undefined ? .5 : k, 0, 1);
    const snap = (g, h, when, rate) => parts.push({ id: Math.random() < .5 ? '211' : '212', at: at(h), gain: g * nf, rate: rate || rnd(.5, .75), when, ref: 11, off: 0 });
    const creak = (g, when, len, rate, id) => { id = id || '208'; parts.push({ id, at: at(5), gain: g * nf, rate: rate || rnd(.72, .9), off: Math.max(0, WOOD[id] - len * .75), dur: len, when, ref: 11, lp: 5200 }); };
    if (what === 'move') { snap(.75 + .55 * k, 2, 0); if (k > .3) snap(.5 + .4 * k, 6, rnd(.12, .22)); if (k > .65) snap(.5 + .3 * k, 9, rnd(.3, .45), rnd(.42, .55)); creak(.45 + .5 * k, rnd(.2, .35), .7 + .6 * k); K.say(m, 'knock', { gain: (.6 + .35 * k) * nf, rate: rnd(.42, .56), ref: 10, h: 1.4 }); if (F.audio && F.audio.stepAt) F.audio.stepAt([m.x, m.y + .1, m.z], { weight: 2.6, hits: 1, gain: (.8 + .6 * k) * nf, ref: 12 }); }
    else if (what === 'step') { snap(.8 + .3 * k, 1.5, 0, rnd(.55, .7)); creak(.35 + .25 * k, .06, .45, rnd(.8, .95)); K.say(m, 'thud', { gain: .55 + .25 * k, rate: rnd(.5, .62), ref: 9, h: .3 }); if (F.audio && F.audio.stepAt) F.audio.stepAt([m.x, m.y + .1, m.z], { weight: 2.6, hits: 1, gain: 1.3, ref: 12 }); }
    else if (what === 'behind') { creak(.7, 0, 1.3, .7, '209'); snap(.6, 3, .5, .5); K.say(m, 'knock', { gain: .7, rate: .45, ref: 9, h: 2 }); }
    else if (what === 'bend') { parts.push({ id: '210', at: at(4), gain: 1.5, rate: .82, off: 0, dur: 2.6, when: 0, ref: 14 }); creak(1.1, .03, 1.5, .62, '209'); snap(1, 2, .04, .45); snap(.9, 7, .16, .5); snap(.8, 5, .3, .6); }
    else if (what === 'hit') { parts.push({ id: '210', at: at(3), gain: 1.9, rate: .68, off: 0, dur: 1.6, when: 0, ref: 14 }); parts.push({ id: '210', at: at(6), gain: 1.4, rate: 1.05, off: 0, dur: 1.2, when: .07, ref: 14 }); snap(1.3, 2, 0, .42); snap(1.1, 5, .1, .5); creak(1.1, .05, 1.4, .55, '209'); }
    else if (what === 'land') { snap(.9, 1.5, 0, .7); K.say(m, 'thud', { gain: 1, rate: .5, ref: 10, h: .3 }); if (F.audio && F.audio.stepAt) F.audio.stepAt([m.x, m.y + .1, m.z], { weight: 3, hits: 2, spread: .06, gain: 1.6, ref: 12 }); }
    else if (what === 'back') { snap(1.1, 2, 0, .55); creak(.8, .05, .9, .7, '209'); K.say(m, 'breath', { gain: 1.2, ref: 3, at: m.kEye || at(2) }); K.say(m, 'thud', { gain: .7, rate: .55, ref: 9, h: .3 }); }
    else if (what === 'nag') { snap(.6 + .5 * k, 2, 0, rnd(.5, .62)); if (k > .5) { snap(.5 + .4 * k, 5, rnd(.15, .25)); creak(.5 + .4 * k, .05, .9, .68, '209'); } if (k > .9) { parts.push({ id: '210', at: at(4), gain: .9, rate: .9, off: 0, dur: 1.6, when: .1, ref: 12 }); K.say(m, 'breath', { gain: 1, ref: 3, at: at(2) }); } K.say(m, 'thud', { gain: .4 + .4 * k, rate: .55, ref: 9, h: .3 }); }
    else if (what === 'tear') { parts.push({ id: '210', at: at(1), gain: 1, rate: .6, off: 0, dur: 2.2, when: 0, ref: 14 }); creak(.7, .05, 1.6, .5, '209'); snap(.75, 1, .12, .42); snap(.7, 1, .3, .5); snap(.6, 1, .46, .46); K.say(m, 'thud', { gain: .6, rate: .42, ref: 11, h: .3 }); K.say(m, 'breath', { gain: 1.3, ref: 4, at: m.kEye || at(3) }); }
    else if (what === 'pull') { snap(.5 + .3 * k, .5, 0, rnd(.45, .62)); if ((m.kPull = (m.kPull || 0) + 1) % 2) creak(.3 + .15 * k, .05, .42, rnd(.8, 1.05), Math.random() < .5 ? '208' : '209'); K.say(m, 'thud', { gain: .35 + .15 * k, rate: rnd(.48, .58), ref: 11, at: at(.2) }); if (F.audio && F.audio.stepAt) F.audio.stepAt(at(.1), { weight: 3, hits: 2, spread: .05, gain: .5 + .25 * k, ref: 12 }); }
    else if (what === 'scrape') { snap(1, 4, 0, .7); snap(.8, 8, .08, .55); creak(.8, 0, .5, .9); }
    else if (what === 'tire') { creak(1, 0, 2, .48, '209'); snap(.6, 3, .3, .5); }
    else if (what === 'rise') creak(.4 + .4 * k, 0, 1.1, rnd(.5, .7), Math.random() < .5 ? '208' : '209');
    else if (what === 'rest') creak(.2, 0, .6, .8, '208');
    else if (what === 'call') { creak(.5 + .5 * k, 0, 1.6, rnd(.6, .75), '209'); if (Math.random() < .6) snap(.35 + .3 * k, 8, rnd(.9, 1.3), rnd(.7, .9)); }
    else if (what === 'creak') creak(.16 + .3 * k, 0, .8 + .5 * k, rnd(.62, .85), Math.random() < .5 ? '208' : '209');
    else if (what === 'tick') { if (Math.random() < .5) snap(.14 + .1 * k, 9, 0, rnd(.9, 1.2)); else creak(.12 + .1 * k, 0, .35, rnd(.9, 1.1)); }
    let n = 0; for (const p of parts) if (shot(p)) n++;
    SND.log.push({ t: +M.t.toFixed(2), what, k: +k.toFixed(2), d: +d.toFixed(1), state: m.state, phase: m.phase, files: parts.map(p => p.id), heard: n }); if (SND.log.length > 120) SND.log.shift();
    if (M.snd && M.snd.played) { M.snd.played.push('tree0:' + what); if (M.snd.played.length > 60) M.snd.played.shift(); } }
  const MO = { st: 0, buf: null, bag: [], lit: [], next: 0, hi: [], nextHi: 3, lastHi: -1, log: [], last: -1 }, MOANS = [["f1", 0, 7.291], ["f2", 7.441, 6.409], ["f3", 14.0, 7.256], ["f4", 21.406, 4.807], ["f5", 26.363, 7.001], ["f6", 33.513, 5.724], ["f7", 39.387, 5.329], ["f8", 44.866, 4.47], ["f9", 49.486, 5.944], ["f10", 55.58, 6.767], ["m1", 62.497, 4.563], ["m2", 67.21, 5.062], ["m3", 72.422, 4.063], ["m4", 76.635, 3.75], ["m5", 80.535, 3.785], ["m6", 84.47, 3.796], ["m7", 88.417, 4.087], ["m8", 92.653, 3.251], ["m9", 96.054, 3.773], ["m11", 99.977, 5.32], ["m12", 105.447, 3.529], ["f11", 109.126, 5.886], ["f12", 115.163, 4.598], ["f13", 119.91, 5.224], ["f14", 125.285, 4.505], ["f15", 129.939, 4.934], ["m13", 135.024, 2.891], ["m14", 138.064, 2.81], ["m15", 141.024, 2.81], ["m16", 143.984, 3.309], ["b1", 147.442, 2.786], ["b2", 150.379, 3.096], ["b3", 153.625, 2.709], ["h1", 156.484, 4.644], ["h2", 161.278, 5.41], ["h3", 166.839, 5.259], ["h4", 172.248, 4.354], ["h5", 176.752, 5.866], ["h6", 182.767, 5.004], ["h7", 187.921, 4.331], ["h8", 192.402, 6.791], ["h9", 199.343, 3.901], ["h10", 203.394, 4.505], ["h11", 208.048, 4.354], ["h12", 212.552, 6.304]];
  function moan(m, S, dt) { const c = AC(), d = S ? Math.hypot(m.x - S.x, m.z - S.z) : 999; if (!c) return; if (d > 120) { if (MO.buf) { MO.buf = null; MO.st = 0; } return; } if (d > 84 || m.hidden) return;
    if (!MO.st) { MO.st = 1; const OC = window.OfflineAudioContext || window.webkitOfflineAudioContext; let oc = c; try { oc = new OC(1, 1, 16000); } catch (e) {   }
      fetch(BASE + 'assets/forest_audio/mon/d_moans.mp3').then(r => { if (!r.ok) throw new Error('d_moans ' + r.status); return r.arrayBuffer(); }).then(b => new Promise((ok, no) => { const p = oc.decodeAudioData(b, ok, no); if (p && p.then) p.then(ok, no); })).then(b => { MO.buf = mono(c, b); MO.st = 2; }, e => { MO.st = 3; console.warn('forest_monster_tree0: ' + e.message); }); }
    if (!MO.buf) return; if (!MO.g) { MO.g = c.createGain(); MO.g.gain.value = 0; MO.g.connect(F.audio.out); }
    const lvl = S.dead ? 0 : m.state === 'lurk' ? (m.phase === 'bend' ? .12 : m.phase === 'seen' ? .6 : 1) : m.state === 'scare' ? .12 : m.state === 'chase' ? .8 : .7; if (lvl !== MO.lvl) { MO.lvl = lvl; MO.g.gain.setTargetAtTime(lvl, c.currentTime, lvl < .2 ? .04 : .5); }
    for (const q of MO.lit) { const w = m.kMouth && m.kMouth[q.b]; if (w) { q.p.positionX.value = w[0]; q.p.positionY.value = w[1]; q.p.positionZ.value = w[2]; } if (q.f && Math.abs(d - q.d) > 2) { q.d = d; q.f.frequency.setTargetAtTime(dull(d), c.currentTime, .3); } } MO.lit = MO.lit.filter(q => q.end > M.t);
    MO.next -= dt; MO.nextHi -= dt; if (!m.kMouth || d > 70) return;
    if (MO.nextHi <= 0 && !MO.lit.some(q => q.hi)) { if (!MO.hi.length) { MO.hi = MOANS.map((v, i) => i).filter(i => MOANS[i][0][0] === 'h').sort(() => Math.random() - .5); if (MO.hi[MO.hi.length - 1] === MO.lastHi) MO.hi.unshift(MO.hi.pop()); } if (MO.hi.length) { MO.lastHi = MO.hi.pop(); cry(m, c, d, MO.lastHi); } MO.nextHi = rnd(6, 10); }
    if (MO.next > 0 || MO.lit.length >= 5) return; if (!MO.bag.length) { const mix = q => { for (let i = q.length - 1; i > 0; i--) { const k = Math.floor(Math.random() * (i + 1)); [q[i], q[k]] = [q[k], q[i]]; } return q; }, all = MOANS.map((v, i) => i).filter(i => MOANS[i][0][0] !== 'h'), W = mix(all.filter(i => MOANS[i][0][0] === 'f')), G = mix(all.filter(i => MOANS[i][0][0] !== 'f')); while (W.length || G.length) { if (G.length) MO.bag.push(G.pop()); if (W.length) MO.bag.push(W.pop()); }   if (MO.bag[MO.bag.length - 1] === MO.last) MO.bag.unshift(MO.bag.pop()); }
    const i = MO.last = MO.bag.pop(); if (cry(m, c, d, i)) MO.next = MO.lit.length < 2 && Math.random() < .3 ? rnd(.4, 1.2) : rnd(2, 4); else MO.next = .6; }
  function cry(m, c, d, i) { const V = m.body.J.voice, busy = MO.lit.map(q => q.b), [nm, off, dur] = MOANS[i], sex = nm[0], who = V.filter(v => busy.indexOf(v.b) < 0 && (sex === 'b' || !!v.f === (sex !== 'm'))), v = who[Math.floor(Math.random() * who.length)]; if (!v) return false;
    try { const s = c.createBufferSource(), g = c.createGain(), f = c.createBiquadFilter(), p = c.createPanner(), rate = rnd(.90, 1.03), len = dur / rate, w = m.kMouth[V.indexOf(v)], t = c.currentTime + .02; s.buffer = MO.buf; s.playbackRate.value = rate; f.type = 'lowpass'; f.frequency.value = dull(d); f.Q.value = .3; g.gain.value = rnd(.75, 1.1) * (sex === 'h' ? 1.5 : 1);
      p.panningModel = 'equalpower'; p.distanceModel = 'inverse'; p.refDistance = 6; p.rolloffFactor = 1.25; p.maxDistance = 200; p.positionX.value = w[0]; p.positionY.value = w[1]; p.positionZ.value = w[2]; s.connect(f); f.connect(g); g.connect(p); p.connect(MO.g); s.start(t, off, dur); MO.lit.push({ hi: sex === 'h', b: V.indexOf(v), p, f, d, end: M.t + len }); (m.kVo || (m.kVo = {}))[v.b] = M.t + len; MO.log.push([+M.t.toFixed(1), nm, v.b, +d.toFixed(0)]); if (MO.log.length > 200) MO.log.shift(); return true; }
    catch (e) { return false;   } }
  const dull = d => lerp(5200, 900, ss(8, 60, d));
  const setPose = (m, p) => { m.kPose = p; m.kRev = (m.kRev || 0) + 1; };
  function place(m, S, x, z, pose) { K.put(m, x, z, S); m.kLean = Math.round(rnd(-.02, .05) * 100) / 100; m.kSide = Math.round(rnd(-.04, .04) * 100) / 100; m.kTilt = Math.round(rnd(-.12, .12) * 50) / 50; m.kTurn = Math.round(rnd(-.25, .25) * 20) / 20; m.kArm = [Math.round(rnd(-1, 1) * 10) / 10, Math.round(rnd(-1, 1) * 10) / 10]; m.kC0 = m.kC1 = 0; m.kWb = m.kWs = 0;
    setPose(m, pose || null); m.kOut = 0; m.kTick = rnd(3.2, 5); m.hops = (m.hops || 0) + 1; }
  function hop(m, S, want, dmin, dmax, pose) { const dir = K.bearing(S.x, S.z, m.x, m.z); let c = null;
    for (const sp of [.5, 1.1, 2.2]) { c = stand(m, S, { want, dir, spread: sp, dmin, dmax, n: 36, pose }); if (c) break; } if (!c) return false;
    const x0 = m.x, z0 = m.z; place(m, S, c.x, c.z, pose); const moved = Math.hypot(c.x - x0, c.z - z0); wood(m, S, 'move', cl(moved / 20, .15, 1)); K.log(m, m.state + ':' + m.phase, 'hop', S, +c.d.toFixed(1)); return true; }
  function idle(m, S, dt, d) { const W = F.atmo && F.atmo.WIND, k = W && W.k > 0 ? W.k : 0;
    m.kGT = (m.kGT || 0) - dt; if (k > 0 && d < 45 && m.kGT <= 0) { m.kGT = d < 30 ? .2 : .5;   const st = d < 30 ? .002 : .005,   ph = (S.t || 0) * 2 + m.x * .31 + m.z * .17, a = .0105 * k * (.45 + .55 * Math.sin(ph)), c = Math.cos(m.yaw), s = Math.sin(m.yaw), wf = W.d[0] * s + W.d[1] * c, wr = W.d[0] * -c + W.d[1] * s;
      const b = Math.round(a * wf / st) * st, r = Math.round(a * wr / st) * st, c0 = d < 30 ? Math.round(.03 * k * Math.sin(ph * 2.7) / .01) * .01 : 0; if (b !== m.kWb || r !== m.kWs || c0 !== m.kC0) { m.kWb = b; m.kWs = r; m.kC0 = c0; m.kRev = (m.kRev || 0) + 1; }
      if (k > .35 && m.kGust !== W.t0) { m.kGust = W.t0; wood(m, S, 'creak', k); }   } else if (!(k > 0 && d < 45) && (m.kWb || m.kWs)) { m.kWb = m.kWs = 0; m.kRev = (m.kRev || 0) + 1; }
    m.kTick -= dt; if (m.kTick <= 0) { m.kTick = rnd(3.2, 5);   if (d < 45) { m.kC0 = Math.round(rnd(-.012, .012) * 500) / 500; m.kC1 = Math.round(rnd(-.012, .012) * 500) / 500; m.kRev = (m.kRev || 0) + 1; if (d < 30 && Math.random() < .3) wood(m, S, 'tick', rnd(0, 1)); } } }
  function goBehind(m, S, why) { const c = bendPlace(m, S, S.yaw + PI) || ((m.kFail || 0) >= 4 ? bendPlace(m, S, S.yaw + PI, { hard: true }) : null); if (!c) return false; const x0 = m.x, z0 = m.z, first = m.phase !== 'behind'; place(m, S, c.x, c.z, null); m.kHe = c.he; m.kD = c.D; m.kStepT = 0; m.kAx = S.x; m.kAz = S.z;
    m.kFail = 0; if (first) { m.kBT = 0; m.kNag = 0; wood(m, S, 'behind', .6); K.phase(m, S, 'behind', why); } else wood(m, S, 'step', cl(Math.hypot(c.x - x0, c.z - z0) / 4, .2, 1)); return true; }
  function goOver(m, S, why, snd) { const e = X.eyeOf(S), bent = BEND(.9, .4, 2.44), he0 = cl(e[1] - m.y, .9, 4.8), t = table(m, he0); while (t.rows.length < 5) tableStep(m, he0); let d = Math.hypot(m.x - S.x, m.z - S.z);
    const lo = t.rows[0].f + R0.faceMin, hi = t.rows[4].f + R0.faceMax - .4, hid = () => !inPic(S, pointsFor(m, S, m.x, m.z, bent), 1.35);
    if (d >= lo && d <= hi && hid()) m.yaw = Math.atan2(S.x - m.x, S.z - m.z);
    else { const c = bendPlace(m, S, S.yaw + PI, { pose: bent }) || bendPlace(m, S, K.bearing(S.x, S.z, m.x, m.z), { offs: [0, .2, -.2, .45, -.45], pose: bent });
      if (c) { K.put(m, c.x, c.z, S); m.kD = c.D; d = c.D; } else if (d >= lo - .3 && d <= hi + 2.5 && hid()) m.yaw = Math.atan2(S.x - m.x, S.z - m.z);   else return false; }
    const he = cl(e[1] - m.y, .9, 4.8), sol = solveF(m, he, cl(d - R0.face, t.rows[0].f - (R0.face - R0.faceMin), t.rows[4].f + (R0.faceMax - R0.face))), p = BEND(sol.k, sol.lam, sol.hp);
    m.kNod = 0; setPose(m, p); m.kFrom = m.kTo = p; m.kSol = sol; m.kBt = 9; pointsOf(m); m.kOut = 0; m.kOvS = 0; m.kYankT = 0; m.kFin = 0; if (m.phase !== 'over') { m.kOverT = 0; m.kLandT = .4; m.kOvLook = false; }
    wood(m, S, snd || 'bend', .9); K.shake(m, S, { k: .2, near: 9, far: 40 }); K.phase(m, S, 'over', why); return true; }
  function startBend(m, S, why, P) { const e = X.eyeOf(S), d0 = Math.hypot(m.x - S.x, m.z - S.z), d = d0 - cl(P && P.v || 0, 0, 6.5) * R0.bendT * .8,   he = cl(e[1] - m.y, .9, 4.8), y0 = m.yaw; m.yaw = Math.atan2(S.x - m.x, S.z - m.z);
    m.kQ0 = P ? P.q : 0; m.kLp = P && P.up >= 0 ? pitchTo(S, m.kLy, m.kLd || d0) : undefined; m.kSoft = undefined;
    const t = table(m, he); while (t.rows.length < 5) tableStep(m, he); const fNeed = cl(d - R0.face, t.rows[0].f - (R0.face - R0.faceMin), t.rows[4].f + (R0.faceMax - R0.face)), s = d - t.rows[0].f < 1.5 ? solveNear(m, he, d, Math.max(1.2, d - 1.9)) : solveF(m, he, fNeed);
    m.kSol = s; m.kFrom = TREE(m); m.kTo = BEND(s.k, s.lam, s.hp); m.kBt = 0; m.kLand = false; m.kYank = false; m.kY1 = m.yaw; m.kYd = wrap(m.yaw - y0); m.yaw = y0;   wood(m, S, 'bend', 1); K.shake(m, S, { k: .22, near: 9, far: 40 }); K.phase(m, S, 'bend', why);
    K.log(m, 'lurk:bend', 'solve', S, 'k ' + s.k.toFixed(2) + ' lam ' + s.lam.toFixed(2) + ' reach ' + s.f.toFixed(1) + ' of ' + (d - R0.face).toFixed(1)); }
  function bendPose(m, t) { const T = R0.bendT, u = cl(t / T, 0, 1), e = u * u * (3 - 2 * u), fall = Math.pow(e, 1.55), ua = cl(t / (T * .8), 0, 1), arm = Math.pow(ua * ua * (3 - 2 * ua), 1.2), q = Math.max(0, t - T);
    const over = q > 0 ? .06 * Math.exp(-q / .13) * Math.sin(q * 15) : 0, sh = q > 0 ? Math.exp(-q / .28) : 0, sw = q > 0 ? Math.exp(-q / .55) : 0,   A = m.kFrom, B = m.kTo, o = {}, k = fall + over;
    for (const key of ['tb', 'pw', 'ts', 'lean', 'chest', 'lo', 'tilt', 'headYaw']) o[key] = lerp(A[key] || 0, B[key] || 0, key === 'pw' ? e : k);
    o.headPitch = lerp(A.headPitch, B.headPitch, Math.pow(e, 1.1) + over * .6);
    o.uf = [0, 1].map(s => lerp(A.uf[s], B.uf[s], arm)); for (const key of ['arm', 'spread', 'elbow', 'wrist']) o[key] = [0, 1].map(s => lerp(A[key][s], B[key][s], arm) + (key === 'arm' ? .3 * sw * Math.sin(q * (7.5 + s)) - (u < 1 ? .25 * Math.sin(PI * u) * u : 0) : key === 'elbow' ? .1 * sh * Math.abs(Math.sin(q * 23 + s * 2)) : key === 'spread' ? .05 * sh * Math.sin(q * 19 + s) : 0));
    const lag = u < 1 ? .42 * Math.sin(PI * u) * u : 0; o.cr = [lerp(A.cr[0], B.cr[0], k) - lag - .12 * sh * Math.sin(q * 21), .11 * sh * Math.sin(q * 16.5)];   return o; }
  const pullOf = t => .94 * ss(0, R0.bendT * .8, t);
  const AIM = o => o.kFace || [o.x, o.y + 6, o.z];
  const pitchTo = (S, y, dh) => cl(Math.atan2(y - X.eyeOf(S)[1], Math.max(dh, 1.5)), -1.2, 1.25), far = (S, p) => { const e = X.eyeOf(S), c = Math.cos(p); return [e[0] + Math.sin(S.yaw) * c * 300, e[1] + Math.sin(p) * 300, e[2] + Math.cos(S.yaw) * c * 300]; };
  const AIMP = o => { const S = F.state, f = o.kFace || [o.x, o.y + 6, o.z]; let p = pitchTo(S, f[1], Math.hypot(f[0] - S.x, f[2] - S.z)); if (o.kLp !== undefined && o.phase === 'bend') p += (o.kLp - p) * (1 - ss(0, .22, o.kBt));
    if (o.kApT !== undefined && M.t - o.kApT < .2) { const lim = 4.5 * (M.t - o.kApT); p = o.kAp + cl(p - o.kAp, -lim, lim); } o.kAp = p; o.kApT = M.t; return far(S, p); };
  const LEAD = o => { const S = F.state; return far(S, pitchTo(S, o.kLy === undefined ? o.y + 2 : o.kLy, o.kLd || Math.hypot(o.x - S.x, o.z - S.z))); };
  const MINE = f => f === AIM || f === AIMP || f === LEAD;
  function shown(m, S) { const FX = M.fxs; if (!(FX.push > .02 && MINE(FX.at))) return false; const k = FX.push / .9, q = k * k, A = FX.at(m), e = X.eyeOf(S), Sd = Object.create(S); Sd.pitch = S.pitch + (Math.atan2(A[1] - e[1], Math.hypot(A[0] - e[0], A[2] - e[2])) - S.pitch) * q; if (FX.at === AIM) Sd.yaw = S.yaw + wrap(Math.atan2(A[0] - e[0], A[2] - e[2]) - S.yaw) * q; return inPic(Sd, pointsOf(m), 1.02); }
  const front = (m, S, w) => Math.abs(wrap(Math.atan2(m.x - S.x, m.z - S.z) - S.yaw)) < w;
  function lead(m, q) { const FX = M.fxs; FX.push = Math.max(FX.push, .9 * Math.sqrt(q)); FX.pushK = m.kLz || 0; FX.at = LEAD; }
  function pull(m, t) { const FX = M.fxs, q = Math.max(pullOf(t), m.kQ0 || 0); FX.push = Math.max(FX.push, .9 * Math.sqrt(q)); FX.pushK = m.kQ0 ? (m.kLz || 0) * (1 - ss(0, R0.bendT * .75, t)) : 0;   FX.at = m.kYank ? AIM : AIMP; }
  function unpull() { const FX = M.fxs; if (MINE(FX.at)) { FX.push = 0; FX.at = null; } }
  const holdOf = t => t <= .83 ? 1 : 0;
  function hold(m, t) { const FX = M.fxs, q = holdOf(t) * (m.kSoft === undefined ? 1 : ss(0, .22, m.kSoft)); if (q > 0 && FX.at) FX.push = Math.max(FX.push, .9 * Math.sqrt(q)); if (MINE(FX.at)) FX.pushK = (M.zoomK ? M.zoomK(R0.zoom) : R0.zoom)   * ss(.02, .3, t); }
  function jumpNow(m, S, soft) { const y = m.yaw; def.dread = DREAD; K.jump(m, S, { k: 0, at: m.kYank ? AIM : AIMP }); m.kSoft = soft ? 0 : undefined; if (soft) M.fxs.push = .1;   m.yaw = y; m.phase = 'face'; wood(m, S, 'hit', 1); }
  const RUN = { V0: 4.5, V: 5.2, V2: 5.7,   cyc: 3.6,   stance: .56, ahead: 1.0, lat: .75, high: 1.45  , tear: 1, acc: .7, tire: 10, rise: 2.4 };
  const frac = x => x - Math.floor(x), KEYS = ['base', 'baseR', 'lift', 'tb', 'pw', 'ts', 'lean', 'twist', 'roll', 'chest', 'cYaw', 'cRoll', 'lo', 'headYaw', 'headPitch', 'tilt'];
  function runBody(ph) { const a = Math.sin(PI * ph), b = Math.sin(2 * PI * (ph - .08));
    return { base: 1.2, baseR: .05 * a, lift: .3, tb: .16, pw: 1.4, ts: .17 * a, lean: -.04, twist: .05 * b, roll: .04 * a, chest: -.2, cYaw: -.06 * b, cRoll: .05 * b, lo: -.75 + .1 * b, headYaw: 0, headPitch: .8, tilt: -.05 * a, cr: [1.45, .05 * a] }; }
  const haul = ph => { const y = frac(2 * ph - .02); return ss(0, .22, y) * (1 - ss(.22, .95, y)); }, jerk = ph => 1 + .5 * (haul(ph) - .45), PN = (() => { let q = 0; for (let i = 0; i < 200; i++) q += 1 / jerk(i / 400); return q / 200; })();
  const wayY = R => { const n = Math.sin(R.hd), c = Math.cos(R.hd); let q = 0; for (const l of [-2.6, 0, 2.6, 5.2, 7.8]) q += X.groundY(R.G.x + n * l, R.G.z + c * l); return q / 5; };
  const rearY = (x, z, a) => { const n = Math.sin(a), c = Math.cos(a); return (X.groundY(x - n * .8, z - c * .8) + X.groundY(x, z) + X.groundY(x + n * .8, z + c * .8)) / 3; };
  function runInit(m, S) { m.kNod = 0; const p = m.kPose || TREE(m), f = fk(m, p), R = m.kR = { t: 0, ph: 0, v: 0, G: { x: f.face[0], z: f.face[2] }, hd: m.yaw, want: m.yaw, planT: 0, from: p, hp: p.headPitch || 0, hy: 0, stuck: 0, scrT: 0, ax: 0, gap: Math.hypot(f.face[0] - S.x, f.face[2] - S.z), fz: 0, gy: f.face[1], y0: f.face[1]  , bc: 0  ,
      h: [0, 1].map(s => ({ p: f.hand[s].slice(), a: f.hand[s].slice(), on: false })) }; m.kBt = 9; return R; }
  function strike(m, R, s, ahead, choose) { const c = Math.cos(R.hd), n = Math.sin(R.hd), sg = s ? 1 : -1, h = R.h[s]; let x = 0, z = 0; for (const l of choose || !h.lat ? [RUN.lat, .5, 1] : [h.lat]) { h.lat = l; x = R.G.x + n * ahead + sg * c * l; z = R.G.z + c * ahead - sg * n * l; let ok = true; if (choose) for (const q of K.trunks(x, z, 1.2)) if (q.d < q.r + .3) ok = false; if (ok) break; } return [x, X.groundY(x, z) - .03, z]; }
  function plan(m, R, S) { const want = Math.atan2(S.x - R.G.x, S.z - R.G.z), Q = K.trunks(R.G.x, R.G.z, 8), top = Math.min(7, R.gap); let best = want, bs = 1e9; for (let i = -9; i <= 9; i++) { const a = want + i * .155, sn = Math.sin(a), c = Math.cos(a); let free = top; for (const q of Q) { const dx = q.x - R.G.x, dz = q.z - R.G.z, al = dx * sn + dz * c, la = Math.abs(dx * c - dz * sn); if (al > -.2 && la < q.r + .8) free = Math.min(free, Math.max(0, al - q.r)); }
      const sc = Math.abs(i) * .155 + Math.abs(wrap(a - R.hd)) * .3 + (top - free) / Math.max(top, 1) * 2; if (sc < bs) { bs = sc; best = a; } } R.want = best; }
  function runPose(m, R, S, u) { const N = runBody(R.ph), A = R.from, p = {}; for (const k of KEYS) p[k] = lerp(A[k] === undefined ? (k === 'pw' ? 1.4 : 0) : A[k], N[k], u); p.cr = [lerp((A.cr || [0, 0])[0], N.cr[0], u), lerp((A.cr || [0, 0])[1], N.cr[1], u)];
    p.headPitch = R.hp; p.look = R.hy; p.arm = p.spread = p.elbow = [0, 0]; const f = A.uf || [2, 2]; p.uf = [lerp(f[0], 3, u), lerp(f[1], 3, u)]; p.hR = R.h[0].p; p.hL = R.h[1].p; return p; }
  function runStep(m, S, dt) { const R = m.kR, e = X.eyeOf(S); R.t += dt; const u = ss(0, RUN.tear * .9, R.t), go = R.t - RUN.tear;
    const V = lerp(lerp(RUN.V0, RUN.V, ss(3, 6, R.gap)), RUN.V2, ss(8, 11, R.gap)) * (1 - .55 * ss(RUN.tire - .9, RUN.tire, go)),   pulse = .972 * PN * jerk(R.ph),   v = go < 0 ? -.9 * Math.sin(PI * cl(R.t / (RUN.tear * .7), 0, 1)) : V * lerp(.45, 1, ss(0, RUN.acc, go)) * pulse;
    R.planT -= dt; if (R.planT <= 0) { R.planT = .12; plan(m, R, S); } const turn = wrap(R.want - R.hd); R.hd += cl(turn, -3 * dt, 3 * dt);
    const x0 = R.G.x, z0 = R.G.z; let gx = x0 + Math.sin(R.hd) * v * dt, gz = z0 + Math.cos(R.hd) * v * dt; for (const q of K.trunks(gx, gz, 1.4)) { const lim = q.r + .75; if (q.d < lim) { const nx = (gx - q.x) / (q.d || 1), nz = (gz - q.z) / (q.d || 1); gx = q.x + nx * lim; gz = q.z + nz * lim; if (R.t - R.scrT > .7 && go > 0) { R.scrT = R.t; wood(m, S, 'scrape', .7, [q.x, m.y + 2, q.z]); bits([q.x + nx * q.r, X.groundY(q.x, q.z) + 1.8, q.z + nz * q.r], nx, nz, 3); } } }
    if (go < 0 || X.walkable(gx, gz)) { R.G.x = gx; R.G.z = gz; } const adv = Math.hypot(R.G.x - x0, R.G.z - z0); R.stuck = go > .3 && adv < v * dt * .25 ? R.stuck + dt : Math.max(0, R.stuck - dt); R.v = go < 0 ? 0 : adv / Math.max(dt, 1e-4); R.gap = Math.hypot(R.G.x - S.x, R.G.z - S.z);
    if (go >= 0) R.ph += adv / RUN.cyc;
    for (let s = 0; s < 2; s++) { const h = R.h[s]; if (go < 0) { const T0 = s ? .72 : 1, w = cl(R.t / (RUN.tear * T0), 0, 1), g = strike(m, R, s, s ? RUN.ahead - RUN.cyc * .5 : RUN.ahead); fly(h, g, w, 1.1); if (w >= 1 && !h.on) hit(m, S, R, s, g); continue; }
      const q = frac(R.ph + (s ? .5 : 0)); if (q < RUN.stance) { if (!h.on) hit(m, S, R, s, strike(m, R, s, RUN.ahead - q * RUN.cyc)); } else { if (h.on) { h.on = false; h.a = h.p.slice(); strike(m, R, s, RUN.ahead + (1 - RUN.stance) * RUN.cyc, true); } const w = (q - RUN.stance) / (1 - RUN.stance), g = strike(m, R, s, RUN.ahead + (1 - w) * (1 - RUN.stance) * RUN.cyc); fly(h, g, w, 1.3); } }
    let rx0 = m.x, rz0 = m.z; if (R.t > .25 && R.st) { const l = Math.hypot(R.G.x - rx0, R.G.z - rz0) || 1, Q = K.trunks((R.G.x + rx0) / 2, (R.G.z + rz0) / 2, l / 2 + 1.5), a = Math.atan2(R.G.x - rx0, R.G.z - rz0) - R.ax, c = Math.cos(a), n = Math.sin(a); let px = 0, pz = 0;
      for (const w of R.st) { const x = rx0 + w[0] * c + w[1] * n, z = rz0 - w[0] * n + w[1] * c, k = cl(w[1] / l, 0, .8); for (const q of Q) { const ex = x - q.x, ez = z - q.z, d = Math.hypot(ex, ez) || 1e-3, pen = q.r + .46 - d; if (pen > 0) { const t = pen / (1 - k), sx = c * ex / d - n * ez / d >= 0 ? 1 : -1;   if (Math.abs(sx * t) > Math.abs(px * c - pz * n)) { px = sx * t * c; pz = -sx * t * n; } } } }
      const pl = Math.hypot(px, pz), st = Math.min(1, 9 * dt / (pl || 1)); rx0 += px * st; rz0 += pz * st; }
    m.yaw = Math.atan2(R.G.x - rx0, R.G.z - rz0) - R.ax;
    R.hy = K.ease(R.hy, cl(wrap(Math.atan2(S.x - R.G.x, S.z - R.G.z) - m.yaw), -.42, .42) * u, 6, dt);
    const gy = wayY(R); R.gs = R.gs === undefined ? gy : K.ease(R.gs, gy, 2, dt); const ry0 = rearY(rx0, rz0, m.yaw), hr = u < 1 ? 7 : 1.6; let p = runPose(m, R, S, u), f = null, y1 = 0; p.base -= R.bc;
    for (let r = 0; r < 3; r++) { f = fk(m, p, Z0); const y = ry0 + f.face[1]; if (!r) y1 = lerp(R.y0, R.gs + RUN.high + .015 * (1 - Math.cos(4 * PI * (R.ph - .03)))  , u); if (r < 2) { const d = (y1 - y) / Math.max(5, Math.hypot(f.face[0], f.face[2])); R.bc += d; p.base -= d; } const need = levelOf(f.fwd) - Math.atan2(y - e[1], Math.max(3, R.gap)); if (r < 2) p.headPitch += need; }
    R.hp = R.hp + cl(p.headPitch - R.hp, -hr * dt, hr * dt); p.headPitch = R.hp; f = fk(m, p, Z0);
    const c = Math.cos(m.yaw), n = Math.sin(m.yaw), fx = f.face[0], fz = f.face[2]; m.x = R.G.x - (fx * c + fz * n); m.z = R.G.z - (-fx * n + fz * c); m.y = ry0; m.ph = R.ph * PI * 2; R.fz = fz; R.ax = Math.atan2(fx, fz); R.st = f.stem.slice(1).concat([f.chest]).map(v => [v[0], v[2]]); R.gy = m.y + f.face[1]; setPose(m, p); pointsOf(m);
    if (go > 0 && adv > 0) { R.drag = (R.drag || 0) + adv; if (R.drag > .42) { R.drag = 0; scuff(m, R, n, c); } } }
  const fly = (h, g, w, up) => { const k = w * w * (3 - 2 * w); h.p = [lerp(h.a[0], g[0], k), lerp(h.a[1], g[1], k) + up * Math.pow(Math.sin(PI * w), .8), lerp(h.a[2], g[2], k)]; };
  const dust = (p, n, sp) => { if (M.signs && M.signs.dustAt) M.signs.dustAt(p, n, sp); }, bits = (p, nx, nz, n) => { if (M.signs && M.signs.stonesAt) M.signs.stonesAt(p, [nx, 0, nz], [-nz, 0, nx], n); };
  function scuff(m, R, n, c) { const G = M.signs; if (!G || !G.dust || !G.list) return; const l = (R.scn = (R.scn || 0) + 1) % 3 === 0 ? rnd(1.5, 4.5) : rnd(-.6, .8), sd = R.scn % 2 ? 1 : -1, x = m.x + n * l + c * sd * .4, z = m.z + c * l - n * sd * .4, y = X.groundY(x, z);
    if (G.dust.length < 20) G.dust.push({ p: [x, y + .12, z], v: [c * sd * rnd(.25, .7) + n * .5, rnd(.12, .4), -n * sd * rnd(.25, .7) + c * .5], t: 0, life: rnd(1, 1.7), s0: rnd(.18, .3), s1: rnd(.7, 1.15), a: rnd(.2, .34) });
    for (const q of G.list) if (q.kTree && q.rest > .4) q.rest = 9;
    if (G.list.length < 8) G.list.push({ kTree: true, p: [x, y + .1, z], v: [c * sd * rnd(.6, 1.6) + n * rnd(.5, 2), rnd(1, 2.2), -n * sd * rnd(.6, 1.6) + c * rnd(.5, 2)], r: rnd(.025, .06), t: 0, rest: 0, hits: 2  , sp: [rnd(-9, 9), rnd(-9, 9)], c: rnd(.04, .09) }); }
  function hit(m, S, R, s, g) { const h = R.h[s]; h.on = true; h.p = g; const near = ss(16, 4, R.gap); wood(m, S, 'pull', near, g); dust([g[0], g[1] + .15, g[2]], 2, .35); const b = R.hd + PI + (s ? -.5 : .5); bits([g[0], g[1] + .3, g[2]], Math.sin(b), Math.cos(b), 2); M.fxs.shake = Math.max(M.fxs.shake, .12 * near); }
  const spot = (name, x, z, menu) => ({ name, note: 'deep in the trees: one trunk too many. It only moves when it is not in your picture', at: () => [x, z], from: 200, menu });
  const DREAD = 1.15, HUSH = .22;
  const def = K.define({
    id: 'tree0', name: 'Treeline watcher', look: { body: { file: 'c_tree0f.bin'  , des: 0, lay: { eye: 60, glow: .22 } } }, sounds: ['breath'],   feet: { weight: 2.6, hits: 1, ref: 12, gain: 1.5 },
    speed: 5.2, stride: 2.55, lodNear: 60, testDist: 40, scareHold: .88, flash: .32, flashT: .2, dread: DREAD, ranges: R0, rig, chaseFeel: false,
    light: { chase: .55, lurk: [.42, 5, 19], near: [12, 21]  , strike: { gain: .68  , strikes: [[0, 1, .11], [.18, .6, .07, -1], [.41, .9, .12]], dark: .1, rest: .38, thunder: { id: '205', off: .37, gain: 1.5, dur: 3.6, tail: { id: '204', off: 2.6, gain: .8, lp: 260, dur: 5, in: .1 } } }   }, punch: { k: 0, at: AIM }, lookY: m => m.y + 7.4,
    spots: [spot('track woods, the first stand', 430, 520), spot('mid forest', 1900, 1500, false), spot('east woods', 3080, 1315, false)],
    home(m, S, own) { const p = m.spot.at(); m.hx = p[0]; m.hz = p[1]; let c = null; const V = S || { x: p[0] + 28, z: p[1] + 28, yaw: 0, pitch: 0, eh: 1.65, fov: 62 }, dir = Math.atan2(p[0] - V.x, p[1] - V.z), d = Math.hypot(p[0] - V.x, p[1] - V.z);
      const menu = (!own && !!m.placed) || !S || d > 85;
      for (const o of menu ? [{ view: true, jit: 5 }, { view: false, jit: 6 }, { view: false, jit: 9 }] : [{ off: true, jit: 6 }, { off: true, jit: 10 }]) { c = stand(m, V, { want: d, dir, spread: Math.min(.5, 7 / Math.max(d, 8)), dmin: d - 10, dmax: d + 10, off: !!o.off, view: o.view, jit: o.jit, n: 60 }); if (c) break; }
      m.kPend = !c && !menu && !!S;   if (!c) c = { x: p[0], z: p[1] }; m.hops = -1; place(m, V, c.x, c.z, null); if (!S) m.yaw = 0; m.phase = 'wait'; m.hidden = !!m.kPend; m.trunk = null; },
    reset(m) { unpull(); m.kLd = m.kLz = 0;  m.kUn = 0; m.kFin = 0; m.kArm = null; def.dread = DREAD; m.kPa = null; m.kNod = 0; m.kLp = undefined; m.kApT = undefined; m.kSoft = undefined; m.kYankT = 0; m.kOvLook = false; m.kWa = 0; m.kNag = 0; m.kOverT = 0; m.kLandT = 0; m.kOvS = 0; m.kYank = false; m.kQ0 = 0; m.kLy = undefined; m.kSaw = false; m.kR = null; m.kUp = null; m.phase = 'wait'; m.kOut = 0; m.hops = 0; m.kSol = null; m.kFrom = m.kTo = null; m.kLand = false; m.kStepT = 0; m.kPose = null; m.kPts = null; m.kEye = m.kFace = null; m.kBt = 9; m.kBT = 0; m.kPendT = 0; m.kSeenOnce = false; m.kSeenT = 0; m.kEng = 0; m.kCall = undefined; m.kGust = null; m.kFail = 0; m.kLet = false; m.kRev = (m.kRev || 0) + 1; },
    pose(m) { const S = F.state, d = S ? Math.hypot(m.x - S.x, m.z - S.z) : 0, hz = m.state === 'scare' || m.phase === 'bend' ? 30 : m.state === 'lurk' && S && d > 6 && Math.cos(Math.atan2(m.x - S.x, m.z - S.z) - S.yaw) < .2 ? 1   : d < 28 ? 20 : d < 60 ? 10 : 5, wild = m.state === 'chase' ? 1.6 : m.state === 'scare' || m.phase === 'bend' ? 1.9 : 1;
      const p = Object.assign({}, K.q(m.kPose || TREE(m), .002)); p.tw = [hz, Math.floor(M.t * hz), wild]; return p; },
    states: {
      lurk(m, S, dt) { moan(m, S, dt); if (S.dead || S.fall) { if ((m.phase === 'bend' || m.phase === 'seen' || m.phase === 'over') && m.body && !look(m, S).on && !shown(m, S)) { m.kNod = 0; setPose(m, null); m.kOut = 0; K.phase(m, S, 'stalk', 'you fell'); } return; } want();
        if (m.body.height < 10) { m.hidden = true; if (!def.kWarn) { def.kWarn = 1; console.warn('forest_monster_tree0: needs the 14 m pack people/c_tree0f.bin, got one of ' + m.body.height.toFixed(1) + ' m'); } return; } if (m.kPend) { m.kPendT = (m.kPendT || 0) + dt; if (m.kPendT > .5) { m.kPendT = 0; m.def.home(m, S, true); } return; }
        const s = look(m, S), d = s.d; m.kOut = s.vis || (s.on && d < R0.sure) ? 0 : (m.kOut || 0) + dt; m.kUn = m.kOut > 0 ? (m.kUn || 0) + dt : 0;
        def.dread = m.phase === 'behind' || m.phase === 'seen' || m.phase === 'over' || (m.phase === 'stalk' && d < R0.near + 1 && m.kOut > .3) ? HUSH : DREAD;
        if (s.vis) { m.kSeenT = (m.kSeenT || 0) + dt; if (m.kSeenT > .5 && !m.kSeenOnce) { m.kSeenOnce = true; K.log(m, 'lurk:' + m.phase, 'seen', S, 'the far sighting'); } }
        if (m.phase === 'wait') { idle(m, S, dt, d); if (d < R0.engage) K.phase(m, S, 'stalk', 'you came near'); return; }
        if (m.phase === 'stalk') { const dh = Math.hypot(m.hx - S.x, m.hz - S.z);
          if (d > R0.drop || dh > R0.leash) { if (!s.on || d > 95) { m.def.home(m, S, true); K.phase(m, S, 'wait', 'you went away'); } return; }
          tableStep(m, cl(X.eyeOf(S)[1] - m.y, .9, 4.8));
          m.kEng = (m.kEng || 0) + dt;
          if (!m.kSeenOnce && m.kEng < R0.firstT && !(m.revealT && M.t - m.revealT < 60)) { m.kCall = (m.kCall === undefined ? 3 : m.kCall) - dt; if (m.kCall <= 0 && d < 66) { m.kCall = rnd(7, 11); wood(m, S, 'call', ss(66, 30, d)); } idle(m, S, dt, d); return; }
          if ((d < R0.near && m.kOut >= R0.nearT) || (d < R0.near + 2 && m.kUn >= R0.nearT && m.kOut >= 1.4)   || (d < R0.pass && !s.on)) { if (goBehind(m, S, d < R0.pass ? 'you passed it' : 'unseen near you')) return; m.kFail = (m.kFail || 0) + 1; m.kOut = Math.min(m.kOut, R0.nearT - .5);   }
          if (m.kOut >= R0.hopT && d > R0.near) { const wantD = Math.max(R0.minD, d - rnd(R0.hop[0], R0.hop[1])); if (!hop(m, S, wantD, R0.minD - .5, Math.max(R0.minD + 1.5, d - 2))) m.kOut = R0.hopT * .6; return; }
          idle(m, S, dt, d); return; }
        if (m.kNod > 0 && m.phase === 'stalk') { m.kNod = Math.max(0, m.kNod - dt * .6); m.kRev = (m.kRev || 0) + 1; }
        if (m.phase === 'behind') { m.kBT += dt; m.kStepT += dt; const D = m.kD || D0;
          if (s.on) { m.kPa = { t: 0, c: 0, up: -1, y0: 0, q: 0, crk: false, v: 0, d: d }; K.phase(m, S, 'seen', 'you turned to it'); return; }
          if (d > D + 4 && m.kStepT > 1.5) { m.kOut = 0; m.kNag = 0; K.phase(m, S, 'stalk', 'you got out from in front of it'); return; }
          const n = m.kNag || 0; if (n < R0.nag.length && m.kBT > R0.nag[n]) { m.kNag = n + 1; wood(m, S, 'nag', (n + 1) / R0.nag.length); }
          if (m.kBT > R0.behindT) { if (!goOver(m, S, 'you never turned')) m.kBT = R0.behindT - .5; return; }
          const tb = tableStep(m, cl(X.eyeOf(S)[1] - m.y, .9, 4.8)), tooNear = d < (tb.rows.length ? tb.rows[0].f + R0.faceMin - .1 : D - .8);
          if ((tooNear && m.kStepT > .1) || (m.kStepT > R0.stepGap && Math.hypot(S.x - m.kAx, S.z - m.kAz) > R0.follow)) { if (!goBehind(m, S)) m.kStepT = tooNear ? 0 : R0.stepGap * .5; }
          return; }
        if (m.phase === 'seen') { const P = m.kPa, tb = tableStep(m, cl(X.eyeOf(S)[1] - m.y, .9, 4.8)), err = Math.abs(wrap(Math.atan2(m.x - S.x, m.z - S.z) - S.yaw)); P.t += dt; P.v += ((P.d - d) / Math.max(dt, 1e-3) - P.v) * Math.min(1, dt * 6); P.d = d;
          if (!s.on && !shown(m, S)) { if (err < 1) { P.c = 0; return; }
            if (!goOver(m, S, 'you turned your back on it')) { m.kBT = Math.max(m.kBT, R0.behindT - .5); m.kStepT = 0; K.phase(m, S, 'behind', 'no room to come down'); } return; }
          if (tb.rows.length && d < tb.rows[0].f + R0.faceMin - .1) return startBend(m, S, 'you stepped up to it', P);
          if (tb.rows.length >= 5 && d > tb.rows[4].f + R0.faceMax + .6) { m.kOut = 0; m.kNag = 0; K.phase(m, S, 'stalk', 'you backed off out of its reach'); return; }
          if (P.up < 0) { P.c = err < R0.centre ? P.c + dt : 0;
            if (P.c >= R0.settleT || (P.t > R0.waitMax && err < .5)) { P.up = 0; m.kLz = 0; m.kLd = d; P.y0 = cl(X.eyeOf(S)[1] + Math.tan(cl(S.pitch, -1.2, 1.2)) * Math.max(1, d), m.y + .8, m.y + 6.5); m.kLy = P.y0; } return; }
          P.up += dt; const fy = (m.kFace ? m.kFace[1] : m.y + 7.5); m.kLy = P.y0 + (fy - P.y0) * ss(0, R0.upT, P.up); m.kLd = m.kFace ? lerp(d, Math.hypot(m.kFace[0] - S.x, m.kFace[2] - S.z), ss(0, R0.upT, P.up)) : d; m.kLz = R0.upZoom * ss(R0.upT * .5, R0.upT + R0.restT * .7, P.up); P.q = .96 * ss(0, .5, P.up); lead(m, P.q);
          const r = P.up - R0.upT; if (r > .1) { const nod = .5 * ss(.1, R0.restT - .05, r); if (Math.abs(nod - (m.kNod || 0)) > .004) { m.kNod = nod; m.kRev = (m.kRev || 0) + 1; } if (!P.crk) { P.crk = true; wood(m, S, 'rest', .5); } }
          if (r >= R0.restT) return startBend(m, S, 'you looked up at it', P);
          return; }
        if (m.phase === 'over') { const D = m.kD || D0, f = m.kFace; m.kOverT += dt; m.kOvS += dt;
          if (m.kLandT > 0) { m.kLandT -= dt; if (m.kLandT <= 0) { wood(m, S, 'land', 1); K.say(m, 'breath', { gain: 1.1, ref: 3, at: m.kEye || [m.x, m.y + 2, m.z] }); } }
          if (m.kYankT > 0) { const FX = M.fxs; m.kYankT += dt; FX.at = AIM; FX.pushK = 0; FX.push = Math.max(FX.push, .9 * Math.sqrt(ss(0, .4, m.kYankT))); if (m.kYankT >= .4) { m.kYankT = 0; m.kYank = true; m.kBt = R0.bendT; m.kLand = true; jumpNow(m, S); } return; }
          if (f && Math.hypot(f[0] - S.x, f[2] - S.z) < R0.faceMax + 1.3 && X.onScreen(S, f[0], f[1], f[2], .85) && X.clearLine(S.x, S.z, f[0], f[2]) && ((m.kFin = (m.kFin || 0) + dt) > .4 || X.onScreen(S, f[0], f[1], f[2], .45))) { m.kYank = false; m.kBt = R0.bendT; m.kLand = true; return jumpNow(m, S, true); }
          if (s.on || front(m, S, 1)) { m.kOverT = 0; m.kOvLook = true; return; }
          if (m.kOvLook && d > D + 3) { setPose(m, null); m.kOut = 0; m.kNag = 0; K.phase(m, S, 'stalk', 'you saw it down and left'); return; }
          if (m.kOverT > R0.overT && d < D + 4.2) { m.kYankT = dt; return; }
          if (d > D + 3 && m.kOvS > .7) { if (!goOver(m, S, 'it keeps at your back', 'back')) m.kOvS = .35; }
          return; }
        if (m.phase === 'bend') { m.kBt += dt; m.yaw = m.kY1 - m.kYd * (1 - ss(0, R0.bendT * .7, m.kBt)); setPose(m, bendPose(m, m.kBt)); pointsOf(m); pull(m, m.kBt); if (m.kBt >= R0.bendT * .8 && !m.kLand) { m.kLand = true; wood(m, S, 'land', 1); K.shake(m, S, { k: .3, near: 9, far: 30 }); }
          if (m.kBt >= R0.bendT) { m.yaw = m.kY1; jumpNow(m, S); } } },
      scare(m, S, dt, X0) { moan(m, S, dt); if (m.kSoft !== undefined) m.kSoft += dt; if (m.kFrom) { m.kBt += dt; setPose(m, bendPose(m, m.kBt)); pointsOf(m); hold(m, m.kBt - R0.bendT); } const y = m.yaw; X0.common.scare(m, S, dt); m.yaw = y;
        if (m.state === 'chase') { m.phase = 'run'; m.kSaw = true; runInit(m, S); } },
      chase(m, S, dt, X0) { moan(m, S, dt); if (S.dead) return; if (S.fall) return X0.giveUp(m, S); m.chaseT += dt; const FX = M.fxs; if (!m.kR) runInit(m, S); if (m.kSoft !== undefined) m.kSoft += dt; hold(m, m.chaseT + def.scareHold);
        const R = m.kR; if (!R.tore) { R.tore = true; wood(m, S, 'tear', 1); bits([m.x, m.y + .4, m.z], Math.sin(m.yaw), Math.cos(m.yaw), 6); dust([m.x, m.y + .4, m.z], 4, 1); FX.shake = Math.max(FX.shake, .22); }
        runStep(m, S, dt); if (R.gap < R0.catch && R.t > RUN.tear) { K.log(m, 'chase', 'caught', S, 'its face at ' + R.gap.toFixed(1) + ' m'); return X0.catchPlayer(m, S); }
        const why = R.gap > R0.giveUp ? 'far' : m.chaseT > RUN.tear + RUN.tire ? 'tired' : R.stuck > 2 ? 'stuck' : ''; if (why) { K.log(m, 'chase', 'lets go', S, why); wood(m, S, 'tire', 1); m.kUp = { t: 0, n: 0, from: m.kPose, h: [R.h[0].p.slice(), R.h[1].p.slice()] }; return X0.giveUp(m, S); } },
      gone(m, S, dt, X0) { moan(m, S, dt); if (!m.hidden) { const s = look(m, S); m.kOut = s.on || s.vis ? 0 : (m.kOut || 0) + dt; const U = m.kUp;
          if (U) { U.t += dt; const k = U.t / RUN.rise, u = ss(0, 1, k), T = TREE(m), A = U.from, p = {}; if (k * 3 > U.n) { U.n++; wood(m, S, 'rise', 1 - k * .5); } for (const key of KEYS) p[key] = lerp(A[key] || (key === 'pw' ? 1.4 : 0), T[key] === undefined ? (key === 'pw' ? 1.7 : 0) : T[key], u); p.cr = [lerp(A.cr[0], T.cr[0], u), lerp(A.cr[1], T.cr[1], u)]; p.arm = p.spread = p.elbow = [0, 0]; const q = A.uf || [3, 3]; p.uf = [lerp(q[0], T.uf[0], u), lerp(q[1], T.uf[1], u)];
            const g = fk(m, T).hand, w = ss(.1, .9, k); p.hR = U.h[0].map((v, i) => lerp(v, g[0][i], w)); p.hL = U.h[1].map((v, i) => lerp(v, g[1][i], w)); if (k >= 1) { m.kUp = null; m.kR = null; setPose(m, null); } else setPose(m, p); pointsOf(m); m.kOut = 0; m.cool -= dt; return; }
          if (m.kPose) { setPose(m, null); m.kOut = 0; } if (m.kOut > 2.5 || s.d > 80) m.hidden = true; else { m.cool -= dt; return; } } X0.common.gone(m, S, dt); }
    }
  });
  def.T = { goOver, jumpNow, shown, front, AIM, AIMP, LEAD, D0, pullOf, holdOf, rig, fk, bind, measure, limb, arms, stir, MO, MOANS, moan, solve1, solveF, solveNear, startBend, goBehind, hop, place, idle, table, tableStep, TREE, BEND, bendPose, look, stand, roomAt, lane, air, bendPlace, pointsOf, pointsAt, R0, RUN, runInit, runStep, runPose, NJ, SLOT, snd: SND, wood, TIGHT, LONG };
})();
