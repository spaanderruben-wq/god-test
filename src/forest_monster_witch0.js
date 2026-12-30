(function () {
  const F = window.FOREST, M = F && F.monsters, K = F && F.monsterKit; if (!M || M.off || !K) return;
  const PI = Math.PI, X = M.ctx, ss = K.ss, cl = K.cl, lerp = K.lerp;
  const R0 = { catch: 1.6, giveUp: 45, tireT: 10, tireD: 11, wake: 6.5, seeTorch: 40, seeDark: 28, seeDay: 80,
    sink: .1, show: 0, snapD: 2.9, signT: .25, mid: .2, turn: 1.9, body: .85, snapT: .17, zoomT: .2, lockT: 1, unT: .45, cutV: .85, cutD: 4, hush: .2, pitch: .1,
    passD: 9, followD: 11, followT: 2.5, behind: [6, 7, 5.2, 7.8], leash: 70, drop: 100,
    vRun: 5, vTired: 3.4, vDash: 8.4, dashT: 7.5, heel: 4.6, lookGap: 3.1, grab: .95, idle: .3, wind: .4, go: .4, lowK: .4, low: [.4, 1.4, 5] };
  const KY = .1, AY = .07, TH0 = .3, TH1 = 1.46, LEAN0 = -1.3, LEAN1 = -.1, CH0 = -.5, CH1 = -.1, HP0 = -.55, UP = [.1, .5], CHS = .4;
  const A0 = { arm: [1.62, 1.62], spread: [-.05, -.05], elbow: [.22, .22], wrist: [0, 0] },
    A2 = { arm: [1.28, 1.36], spread: [.4, .45], elbow: [1.28, 1.2], wrist: [-.6, -.55] }, A3 = { arm: [.55, .6], spread: [1.05, 1.1], elbow: [.6, .55], wrist: [-.5, -.5] },
    A4 = { arm: [1.66, 1.66], spread: [.24, .24], elbow: [.08, .08], wrist: [-.6, -.6] }, A5 = { arm: [1.3, 1.38], spread: [.22, .2], elbow: [.1, .04], wrist: [-.6, -.55] };
  const arms = (a, b, u) => ({ arm: [lerp(a.arm[0], b.arm[0], u), lerp(a.arm[1], b.arm[1], u)], spread: [lerp(a.spread[0], b.spread[0], u), lerp(a.spread[1], b.spread[1], u)], elbow: [lerp(a.elbow[0], b.elbow[0], u), lerp(a.elbow[1], b.elbow[1], u)], wrist: [lerp(a.wrist[0], b.wrist[0], u), lerp(a.wrist[1], b.wrist[1], u)] });
  const spot = (name, x, z, from) => ({ name, note: 'beside the footpath to the hut site: a stone too many. Walk up to it', at: () => [x, z], from });
  function geo(m) { const b = m.body; if (b.wG) return b.wG; const k = K.body(b), g = k.legs[0], bd = b.bd, G = { l1: g.l1, l2c: Math.sqrt(g.l2 * g.l2 - (KY - AY) * (KY - AY)), vy: g.H[1] - bd[0][1], vz: g.H[2] - bd[0][2], by: bd[0][1], bz: bd[0][2], Hz: g.H[2], up: g.up };
    G.e = lean => -(G.bz + G.vy * Math.sin(lean) + G.vz * Math.cos(lean)); G.fa = G.l1 * Math.cos(TH0) + G.e(LEAN0) - G.l2c; return (b.wG = G); }
  function fold(m, th, lean, sink) { const G = geo(m), sh = G.fa + G.l2c - G.e(lean) - G.l1 * Math.cos(th), hy = KY + G.l1 * Math.sin(th), bob = G.by + G.vy * Math.cos(lean) - G.vz * Math.sin(lean) - (hy - sink), t = [G.fa - sh + G.Hz, AY - sink], L = K.legsTo(m.body, [t, t], lean, bob);
    return { p: { thigh: L.thigh, knee: L.knee, ankle: L.ankle, legLock: 1, bob, lean }, sh, bob }; }
  function unfold(m, v, lean0) { const G = geo(m), k = K.body(m.body), f0 = fold(m, TH1, lean0, 0), fk = G.fa - f0.sh, sw = (a, b) => { const q = cl((v - a) / (b - a), 0, 1); return [q - Math.sin(2 * PI * q) / (2 * PI), Math.pow(Math.sin(PI * q), 1.2)]; }, r = sw(0, .42), l = sw(.5, .95);
    const tg = [[G.Hz + lerp(fk, .2, r[0]), lerp(AY, k.legs[0].up, r[0]) + .2 * r[1]], [G.Hz + lerp(fk, -.2, l[0]), lerp(AY, k.legs[1].up, l[0]) + .13 * l[1]]], lean = lerp(lean0, -.06, ss(.15, .9, v)), bob = K.hipDrop(m.body, tg, lean, lerp(f0.bob, .08, ss(.1, .92, v))), L = K.legsTo(m.body, tg, lean, bob);
    return { thigh: L.thigh, knee: L.knee, ankle: L.ankle, legLock: 1, bob, lean }; }
  const tall = m => m.state === 'lurk' || m.state === 'noticed' || !m.body ? .5 : m.state === 'scare' ? m.kV > 0 ? lerp(1.9, K.height(m), m.kV) : 1.6 : K.height(m) * (1 - .45 * (m.kLow || 0));
  const OUT = [[0, .1], [0, .55], [0, .95], [1, .15], [-1, .15], [1, .6], [-1, .6], [1, .9], [-1, .9]];
  const inPic = (m, S, x, z, mg) => { x = x === undefined ? m.x : x; z = z === undefined ? m.z : z; const y = X.groundY(x, z), h = tall(m), dx = x - S.x, dz = z - S.z, l = Math.hypot(dx, dz) || 1, px = -dz / l * .5, pz = dx / l * .5;
    for (const [o, hy] of OUT) if (X.onScreen(S, x + px * o, y + hy * h, z + pz * o, mg || 1.06)) return true; return false; };
  const RY = K.mat.ry, RX = K.mat.rx, RZ = K.mat.rz, M3 = K.mat.m3, BT = new Float32Array(20 * 12);
  function bones(bd, p) { const joint = (c, q, v, R) => { c *= 12; q *= 12; const A = BT.slice(q, q + 12), t = [v[0] - (R[0] * v[0] + R[1] * v[1] + R[2] * v[2]), v[1] - (R[3] * v[0] + R[4] * v[1] + R[5] * v[2]), v[2] - (R[6] * v[0] + R[7] * v[1] + R[8] * v[2])];
      for (let i = 0; i < 3; i++) { const a = A[i * 3], b = A[i * 3 + 1], d = A[i * 3 + 2]; BT[c + 9 + i] = a * t[0] + b * t[1] + d * t[2] + A[9 + i]; for (let j = 0; j < 3; j++) BT[c + i * 3 + j] = a * R[j] + b * R[3 + j] + d * R[6 + j]; } }, I = RX(0), W = RY(PI), o = 19 * 12;
    for (let i = 0; i < 9; i++) BT[o + i] = W[i]; BT[o + 9] = 0; BT[o + 10] = -p.bob; BT[o + 11] = 0; joint(0, 19, bd[0], RX(p.lean)); joint(1, 0, bd[1], RX(p.chest)); joint(2, 1, bd[2], RX(p.headPitch));
    for (let s = 0; s < 2; s++) { joint(3 + s, 1, bd[3 + s], M3(RX(p.arm[s]), RZ((s ? -1 : 1) * p.spread[s]))); joint(5 + s, 3 + s, bd[5 + s], RX(p.elbow[s])); joint(7 + s, 5 + s, bd[7 + s], RX(p.wrist[s])); joint(9 + s, 0, bd[9 + s], RX(p.thigh[s])); joint(11 + s, 9 + s, bd[11 + s], RX(p.knee[s])); joint(13 + s, 11 + s, bd[13 + s], RX(p.ankle[s])); }
    joint(15, 2, bd[2], I); for (let i = 16; i < 19; i++) joint(i, 1, bd[1], I); return BT; }
  const hs = (i, j, k) => { const s = Math.sin(i * 127.1 + j * 311.7 + k * 74.7) * 43758.5453; return s - Math.floor(s); };
  const vn = (x, y, z) => { const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), f = t => t * t * (3 - 2 * t), a = f(x - i), b = f(y - j), c = f(z - k), l = (p, q, t) => p + (q - p) * t; return l(l(l(hs(i, j, k), hs(i + 1, j, k), a), l(hs(i, j + 1, k), hs(i + 1, j + 1, k), a), b), l(l(hs(i, j, k + 1), hs(i + 1, j, k + 1), a), l(hs(i, j + 1, k + 1), hs(i + 1, j + 1, k + 1), a), b), c); };
  function tailor(m, L) { if (L.wT) return; L.wT = true; const bd = m.body.bd, U = [];
    for (let s = 0; s < 2; s++) { const A = bd[3 + s], E = bd[5 + s], H = bd[7 + s], u = [E[0] - A[0], E[1] - A[1], E[2] - A[2]], f = [H[0] - E[0], H[1] - E[1], H[2] - E[2]], lu = Math.hypot(...u), lf = Math.hypot(...f); U.push({ A, E, u: u.map(v => v / lu), f: f.map(v => v / lf), lu, lf }); }
    for (let i = 0; i < L.n; i++) { const a = L.B[i * 2], b = L.B[i * 2 + 1], w = L.W[i], w5 = (a === 5 || a === 6 ? 1 - w : 0) + (w > 0 && (b === 5 || b === 6) ? w : 0), w3 = (a === 3 || a === 4 ? 1 - w : 0) + (w > 0 && (b === 3 || b === 4) ? w : 0); if (w5 + w3 < .6) continue; const i3 = i * 3, q = U[L.P[i3] > 0 ? 0 : 1];
      const lay = (O, d, T) => { const x = L.P[i3] - O[0], y = L.P[i3 + 1] - O[1], z = L.P[i3 + 2] - O[2], t = x * d[0] + y * d[1] + z * d[2], v = [x - d[0] * t, y - d[1] * t, z - d[2] * t], r = Math.hypot(...v); if (r < .055) return; const [t1, r1] = T(t, r); for (let k = 0; k < 3; k++) L.P[i3 + k] = O[k] + d[k] * t1 + v[k] * r1 / r; };
      if (w5 >= w3) lay(q.E, q.f, (t, r) => [t > 0 ? t * SL.len : t, SL.r + SL.k * (r - .055)]);
      else lay(q.A, q.u, (t, r) => { const k = ss(q.lu - .26, q.lu - .02, t); return [t, lerp(r, SL.r + SL.k * (r - .055), k)]; }); } }
  const SL = { r: .055, k: .33, len: 1.28 };
  const ST = { c: [0, -.03, .2], r: [.52, .56, .68], cut: [[[.22, .95, -.2], .43], [[-.62, .62, .48], .45], [[.8, .42, .42], .43], [[-.86, .3, -.4], .44], [[.25, .5, -.83], .5], [[.1, .55, .83], .56], [[.9, .25, -.35], .46], [[-.2, .72, -.66], .47]], soft: 40, gain: .92, rock: [.125, .125, .125], moss: [.05, .1, .042], floor: [.052, .046, .034] };
  ST.cut.forEach(q => { const l = Math.hypot(...q[0]); q[0] = q[0].map(v => v / l); });
  const SA = new Float64Array(4), SQ = new Float64Array(16);
  function stoneAt(x, y, z) { const r = ST.r, C = ST.cut, e = 1 / Math.sqrt(x * x / (r[0] * r[0]) + y * y / (r[1] * r[1]) + z * z / (r[2] * r[2])); let lo = e; for (let i = 0; i < C.length; i++) { const n = C[i][0], c = n[0] * x + n[1] * y + n[2] * z, k = c > .05 ? C[i][1] / c : 99; SQ[i] = k; if (k < lo) lo = k; }
    let nx = x / (r[0] * r[0]), ny = y / (r[1] * r[1]), nz = z / (r[2] * r[2]), l = Math.sqrt(nx * nx + ny * ny + nz * nz), w = Math.exp(-ST.soft * (e - lo)), sm = w; nx *= w / l; ny *= w / l; nz *= w / l;
    for (let i = 0; i < C.length; i++) { if (SQ[i] > lo + .4) continue; w = Math.exp(-ST.soft * (SQ[i] - lo)); const n = C[i][0]; sm += w; nx += w * n[0]; ny += w * n[1]; nz += w * n[2]; } l = Math.sqrt(nx * nx + ny * ny + nz * nz);
    SA[0] = (lo - Math.log(sm) / ST.soft) * (1 + .07 * (vn(x * 3 + 5, y * 3 + 5, z * 3 + 5) - .5)); SA[1] = nx / l; SA[2] = ny / l; SA[3] = nz / l; }
  function stoneSkin(m, L, lim) { if (L.wS) return L.wS; geo(m); tailor(m, L); const b = m.body, B = bones(b.bd, K.q(stonePose({ body: b, kBr: 0 }))), c = ST.c, A = new Float64Array(9), q = [0, 0, 0], S = new Float64Array(9), v = new Float64Array(3), f3 = () => new Float32Array(L.n * 3); let D = 1;
    if (!L.wJ) { L.wJ = { i: 0, n: 0, eye: new Uint8Array(L.n), ix: new Uint16Array(L.n), P0: f3(), N0: f3(), C0: f3(), P1: f3(), N1: f3(), C1: f3(), T1: new Float32Array(L.n), Q1: new Uint8Array(L.n) }; for (const i of L.eyeIdx || []) L.wJ.eye[i] = 1; }
    const J = L.wJ, { eye, ix, P0, N0, C0, P1, N1, C1, T1, Q1 } = J, end = Math.min(L.n, J.i + (lim || L.n)); let n = J.n;
    const inv = (x, y, z) => { const a = A[0] * x + A[3] * y + A[6] * z, d = A[1] * x + A[4] * y + A[7] * z, e = A[2] * x + A[5] * y + A[8] * z; v[0] = ((S[4] * S[8] - S[5] * S[7]) * a + (S[2] * S[7] - S[1] * S[8]) * d + (S[1] * S[5] - S[2] * S[4]) * e) / D; v[1] = ((S[5] * S[6] - S[3] * S[8]) * a + (S[0] * S[8] - S[2] * S[6]) * d + (S[2] * S[3] - S[0] * S[5]) * e) / D; v[2] = ((S[3] * S[7] - S[4] * S[6]) * a + (S[1] * S[6] - S[0] * S[7]) * d + (S[0] * S[4] - S[1] * S[3]) * e) / D; };
    for (let i = J.i; i < end; i++) { const w = L.W[i], a = L.B[i * 2] * 12, e = L.B[i * 2 + 1] * 12, i3 = i * 3, j = n * 3, x = L.P[i3], y = L.P[i3 + 1], z = L.P[i3 + 2]; for (let k = 0; k < 9; k++) A[k] = B[a + k] * (1 - w) + B[e + k] * w; for (let k = 0; k < 3; k++) q[k] = A[k * 3] * x + A[k * 3 + 1] * y + A[k * 3 + 2] * z + B[a + 9 + k] * (1 - w) + B[e + 9 + k] * w;
      if (q[1] < -.95) continue; let dx = q[0] - c[0], dy = Math.max(0, q[1] - c[1]), dz = q[2] - c[2]; const l = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1e-6; dx /= l; dy /= l; dz /= l; stoneAt(dx, dy, dz);
      const deep = q[1] < -.12, bn = w > .5 ? L.B[i * 2 + 1] : L.B[i * 2], R = eye[i] ? .5 * SA[0] : SA[0] * ((deep ? .93 : .955) + .045 * Math.min(1, l / SA[0])), ny = SA[2], gx = c[0] + dx * R, gy = q[1] < c[1] ? q[1] : c[1] + dy * R, gz = c[2] + dz * R;
      for (let k = 0; k < 3; k++) for (let h = 0; h < 3; h++) S[k * 3 + h] = A[k] * A[h] + A[3 + k] * A[3 + h] + A[6 + k] * A[6 + h] + (k === h ? .004 : 0); D = S[0] * (S[4] * S[8] - S[5] * S[7]) - S[1] * (S[3] * S[8] - S[5] * S[6]) + S[2] * (S[3] * S[7] - S[4] * S[6]);
      ix[n] = i; inv(gx - q[0], gy - q[1], gz - q[2]); for (let k = 0; k < 3; k++) { P0[j + k] = L.P[i3 + k]; N0[j + k] = L.N[i3 + k]; P1[j + k] = L.P[i3 + k] + v[k]; }
      inv(SA[1], SA[2], SA[3]); { const u = A[0] * v[0] + A[1] * v[1] + A[2] * v[2], f = A[3] * v[0] + A[4] * v[1] + A[5] * v[2], g = A[6] * v[0] + A[7] * v[1] + A[8] * v[2], k = 1 / Math.max(.2, Math.sqrt(u * u + f * f + g * g)); N1[j] = v[0] * k; N1[j + 1] = v[1] * k; N1[j + 2] = v[2] * k; }
      const n1 = vn(gx * 4 + 9, gy * 4 + 3, gz * 4 + 7), n2 = vn(gx * 13, gy * 13, gz * 13), n3 = vn(gx * 31, gy * 31, gz * 31), n4 = vn(Math.atan2(gx - c[0], gz - c[2]) * 7, gy * 2.2, 3), ms = .95 * ss(.5, .68, ny * .32 + n1 * .5 + n4 * .28 + (n2 - .5) * .25), ft = .6 * (1 - ss(-.3, .06 + .14 * n2 * n2, gy)), rk = (.5 + .45 * n4 + .35 * n1 + .5 * (n3 - .5)) * (.75 + .25 * ss(0, .3, gy)), mo = .6 + .8 * n2, li = .7 + .6 * n3, o = i * 10;
      for (let k = 0; k < 3; k++) { C0[j + k] = L.out[o + (k === 2 ? 9 : 6 + k)]; C1[j + k] = ST.gain * lerp(lerp(ST.rock[k] * rk, ST.moss[k] * mo, ms), ST.floor[k] * li, ft); } if (eye[i]) for (let k = 0; k < 3; k++) C1[j + k] = C0[j + k]; T1[n] = .45 * n1 + .2 * n2; Q1[n++] = deep || (bn > 1 && bn < 9) || bn === 15 || (bn === 1 && y > 2.3) ? 1 : 0; }
    J.i = end; J.n = n; if (end < L.n) return null; L.wJ = null;
    return (L.wS = { ix: ix.slice(0, n), P0: P0.slice(0, n * 3), N0: N0.slice(0, n * 3), C0: C0.slice(0, n * 3), P1: P1.slice(0, n * 3), N1: N1.slice(0, n * 3), C1: C1.slice(0, n * 3), T1: T1.slice(0, n), Q1: Q1.slice(0, n), u: 0, ut: 0 }); }
  function wear(m, u, ut, far) { let done = true; for (const L of [m.body.far, m.body.near]) { if (!L || (L === m.body.far && u + ut > 0 && u + ut < 2)) continue; if (!L.wS && u + ut === 0) continue; const s = done ? stoneSkin(m, L, far ? 500 : 0) : null; if (!s) { done = false; continue; } if (s.u === u && s.ut === ut) continue; s.u = u; s.ut = ut; const { ix, P0, N0, C0, P1, N1, C1, T1, Q1 } = s, P = L.P, N = L.N, out = L.out;
      for (let j = 0; j < ix.length; j++) { const i = ix[j] * 3, o = ix[j] * 10, a = j * 3, v = Q1[j] ? ut : u, c = v >= 1 ? 1 : ss(T1[j], T1[j] + .35, v); for (let k = 0; k < 3; k++) { P[i + k] = P0[a + k] + (P1[a + k] - P0[a + k]) * v; N[i + k] = N0[a + k] + (N1[a + k] - N0[a + k]) * v; } out[o + 6] = C0[a] + (C1[a] - C0[a]) * c; out[o + 7] = C0[a + 1] + (C1[a + 1] - C0[a + 1]) * c; out[o + 9] = C0[a + 2] + (C1[a + 2] - C0[a + 2]) * c; } } return done; }
  function stonePose(m) { const br = m.kBr || 0, f = fold(m, TH0, LEAN0 + .045 * br, R0.sink - .012 * br); return K.merge(f.p, A0, { chest: CH0 + .05 * br, headPitch: HP0 }); }
  const track = (m, k) => { const tw = Math.round((m.kTw || 0) / .02) * .02 * k, a = cl(tw * .28, -.5, .5), b = cl(tw * .3, -.55, .55); return { twist: a, cYaw: b, headYaw: cl(tw - a - b, -1.15, 1.15) }; };
  const snap = m => 1 - Math.pow(1 - cl((m.kSc || 0) / R0.snapT, 0, 1), 2.5);
  function awakePose(m, calm) { const sc = m.kSc || 0, sn = calm ? 1 : snap(m), v = m.kV || 0, a = lerp(UP[0], UP[1], m.kP1 || 0) * sn, q = Math.round(sc * 24), shk = calm ? 0 : ss(.6, 1, sn) * (1 - ss(0, .3, v)), T = track(m, sn);
    const legs = v > 0 ? unfold(m, v, LEAN1) : fold(m, lerp(TH0, TH1, a), lerp(LEAN0, LEAN1, a), R0.sink * (1 - a)).p, ln = legs.lean, chest = (v > 0 ? lerp(CH1, .06, ss(.2, .9, v)) : lerp(CH0, CHS, sn)) + .035 * shk * Math.sin(q * 1.37 + 1);
    const hp = lerp(HP0, cl((m.kPw || 0) + .4 * (1 - ss(0, .8, v)) - ln - chest, -.5, 1.5), sn) + .05 * shk * Math.sin(q * 2.1), A = v > 0 ? arms(A2, A3, ss(.08, .7, v)) : arms(A0, A2, sn);
    return K.merge(legs, A, { chest, cYaw: T.cYaw, twist: T.twist, headYaw: T.headYaw + .04 * shk * Math.sin(q * 2.9), headPitch: hp, tilt: .16 * sn * (m.kSide || 1) + .05 * shk * Math.sin(q * 1.7) }); }
  function runPose(m) { const t = m.chaseT || 0, dn = ss(0, R0.low[0], t), up = ss(R0.low[1], R0.low[2], t), low = dn * (1 - up) * R0.lowK, ph = m.ph || 0, sn = Math.sin(ph), amt = Math.max(m.kAmt0 || 0, ss(.2, 3.2, m.kVs || 0));
    const g = K.gait(m, { amt, duty: lerp(.5, .4, up), lift: lerp(.1, .2, up), lean: lerp(-.06, -.3, dn * up) - .82 * low, crouch: .08 + .62 * low + .04 * up, swing: 0, twist: .09, sway: .035 });
    const A = arms(arms(A3, A4, dn), A5, dn * up), s2 = .22 * amt * low * sn, s3 = .1 * amt * up * sn; A.arm[0] -= s2 + s3; A.arm[1] += s2 + s3;
    return K.merge(g, A, { chest: lerp(.06, -.28, dn) - .12 * low, cYaw: -1.5 * g.twist, cRoll: -.6 * g.roll, headYaw: .5 * g.twist, headPitch: lerp(-.1, .62, dn) + .75 * low, tilt: .14 * (m.kSide || 1) * dn }); }
  const grabPose = m => K.merge(K.stand(m, .3, -.5, [.25, -.2]), { chest: -.32, headPitch: .6, tilt: .2 * (m.kSide || 1), arm: [1.35, 1.4], spread: [.08, .1], elbow: [.6, .65], wrist: [-.3, -.3] });
  const spentPose = m => K.merge(K.stand(m, .62, -.55, [.22, -.2]), { chest: -.4, headPitch: .78, tilt: .2 * (m.kSide || 1), arm: [.75, .7], spread: [.16, .18], elbow: [.2, .25], wrist: [-.2, -.2] });
  const face = (m, S) => { const y = K.bearing(m.x, m.z, S.x, S.z) + R0.show; if (Math.abs(K.wrap(y - m.yaw)) > .08) { m.yaw = y; m.rk = (m.rk || 0) + 1; } };
  const lie = (m, x, z, S) => { K.put(m, x, z, m.yaw); m.kBx = x; m.kBz = z; if (S) face(m, S); };
  function hop(m, S) { for (const dist of R0.behind) { const c = K.behind(S, dist, .7); if (!c || Math.hypot(c[0] - m.hx, c[1] - m.hz) > R0.leash || !K.ok(c[0], c[1], .7) || inPic(m, S, c[0], c[1], 1.25)) continue;
      lie(m, c[0], c[1], S); m.hops = (m.hops || 0) + 1; m.kOff = 0; K.say(m, 'whisper', { gain: .3, rate: 1.3, ref: 5, h: .4, every: 5 }); K.log(m, 'lurk:stone', 'hop', S, +dist.toFixed(1)); return true; } return false; }
  const seat = m => { const a = lerp(UP[0], UP[1], m.kP1 || 0) * snap(m), sh = fold(m, lerp(TH0, TH1, a), lerp(LEAN0, LEAN1, a), 0).sh; m.x = m.kBx + Math.sin(m.yaw) * sh; m.z = m.kBz + Math.cos(m.yaw) * sh; };
  const eyeAt = q => { const e = K.eyeW(q, awakePose(q, true)); return [e[0], e[1] - .03, e[2]]; };
  const solid = (m, S) => { if (S.dead) return; const f = eyeAt(m), dx = S.x - m.x, dz = S.z - m.z, d = Math.hypot(dx, dz) || 1, R = Math.max(0, ((f[0] - m.x) * dx + (f[2] - m.z) * dz) / d) + R0.body; if (d >= R) return; const x = m.x + dx / d * R, z = m.z + dz / d * R; if (X.walkable(x, z) && K.free(x, z, .3)) { S.x = x; S.z = z; S.gy = undefined; } };
  const maskD = (m, S) => { const f = eyeAt(m), e = K.eye(S); return Math.hypot(f[0] - e[0], f[1] - e[1], f[2] - e[2]); };
  function scream(m, S, why) { m.def.dread = 1; const y0 = m.yaw, FX = M.fxs, e = K.eye(S); m.kBx = m.x; m.kBz = m.z; m.kBr = 0; m.kV = 0; m.kSc = 1; m.kTw = cl(K.wrap(K.bearing(m.x, m.z, S.x, S.z) - m.yaw), -2.1, 2.1); m.kPw = 0;
    { let b = 9, p1 = 0; for (let p = 0; p <= 1.0001; p += .05) { m.kP1 = p; const f = eyeAt(m), h = Math.max(R0.body, Math.hypot(f[0] - e[0], f[2] - e[2]) - .35 * Math.max(0, m.kVc || 0)), u = Math.abs(Math.atan2(f[1] - e[1], h) - S.pitch); if (u < b) { b = u; p1 = p; m.kPw = cl(Math.atan2(e[1] - f[1], Math.max(.6, h)), -.5, .9); } } m.kP1 = p1; }
    { const m0 = maskD(m, S); m.kZoom = cl(1 - 2 * Math.atan(.36 / Math.max(R0.body, m0 - .15 * Math.max(0, m.kVc || 0))) * 180 / PI / (S.fov || 62), .28, .9); }
    m.kSc = 0; m.kLockT = 0; m.kY0 = m.kVy = S.yaw; m.kP0 = m.kVp = S.pitch; m.kStam = undefined; m.kDash = true; m.kGap = undefined; m.kIdle = 0; m.kVs = 0; m.kVt = 0; m.kLow = 0; K.phase(m, S, 'shriek', why);
    K.jump(m, S, { k: 0, at: eyeAt }); FX.push = 0; FX.at = null; m.yaw = y0; }
  function lock(m, S, dt) { if (m.kLockT === undefined) return false; const FX = M.fxs, t = (m.kLockT += dt), e = K.eye(S); if (t >= R0.lockT) { m.kLockT = undefined; FX.fovK = 1; FX.push = 0; FX.at = null; return true; }
    const f = eyeAt(m), u = 1 - Math.pow(1 - cl(t / R0.zoomT, 0, 1), 2), vy = m.kVy = m.kY0 + K.wrap(Math.atan2(f[0] - e[0], f[2] - e[2]) - m.kY0) * u, vp = m.kVp = m.kP0 + (Math.atan2(f[1] - e[1], Math.hypot(f[0] - e[0], f[2] - e[2])) - m.kP0) * u;
    FX.fovK = 1 - m.kZoom * u; FX.push = .9; FX.pushK = 0; FX.at = () => [e[0] + Math.sin(vy) * Math.cos(vp) * 60, e[1] + Math.sin(vp) * 60, e[2] + Math.cos(vy) * Math.cos(vp) * 60]; return false; }
  function rise(m, S) { const d = K.dist(m, S), dx = (m.x - S.x) / (d || 1), dz = (m.z - S.z) / (d || 1); for (let D = R0.cutD; D > (d > R0.cutD ? 2 : d); D -= .2) if (K.ok(S.x + dx * D, S.z + dz * D, .5) && X.clearLine(S.x, S.z, S.x + dx * D, S.z + dz * D)) { m.x = S.x + dx * D; m.z = S.z + dz * D; m.y = X.groundY(m.x, m.z); break; }
    m.yaw = K.bearing(m.x, m.z, S.x, S.z); m.kTw = 0; m.kV = R0.cutV; m.kVt = R0.vRun; S.pitch = Math.max(S.pitch, R0.pitch); }
  function tick(m, S, dt) { if (S.dead) return; if (m.hidden) { if (!inPic(m, S, m.x, m.z, 1.1)) m.hidden = false; return; }
    const d = K.dist(m, S), on = inPic(m, S), clr = on && X.clearLine(S.x, S.z, m.x, m.z), b = K.bearing(m.x, m.z, S.x, S.z), yo = Math.abs(K.wrap(b + PI - S.yaw));
    m.kOff = on ? 0 : (m.kOff || 0) + dt; m.kTry = (m.kTry || 0) - dt; m.kVc = K.ease(m.kVc || 0, cl(((m.kD0 === undefined ? d : m.kD0) - d) / Math.max(dt, .001), -8, 8), 6, dt); m.kD0 = d;
    const mid = clr && yo < R0.mid && d < 7 && Math.abs(K.wrap(b - m.yaw)) < R0.turn; if (mid && !(m.kMid > 0)) K.log(m, m.state + ':' + m.phase, 'eyes', S, 'she is in the middle of the view'); m.kMid = mid ? (m.kMid || 0) + dt : 0;
    if (m.state === 'noticed') { m.kBr = Math.round(Math.sin(Math.min(1, m.ts / R0.signT) * PI) * 12) / 12; if (m.ts < R0.signT) return; m.kBr = 0; if (mid) return scream(m, S, 'you almost walked into her'); K.set(m, S, 'lurk', 'you looked away'); return K.phase(m, S, 'stone', 'still'); }
    m.def.dread = lerp(R0.hush, 1, ss(12, 34, d));
    if (d > R0.drop) { if (!on && Math.hypot(m.x - m.hx, m.z - m.hz) > 1) { m.def.home(m, S); m.def.reset(m); } return; }
    if (d < R0.passD) m.kNear = true;
    if (mid && d < R0.snapD + R0.signT * Math.max(0, m.kVc)) { K.set(m, S, 'noticed', 'you are at the stone'); return K.phase(m, S, 'crack', 'it heaves'); }
    if (!on && d > 2.5 && !inPic(m, S, m.x, m.z, 1.2)) { face(m, S); if (m.kNear && d > R0.followD && m.kOff > R0.followT && m.kTry <= 0 && !hop(m, S)) m.kTry = .4; } }
  K.define({
    id: 'witch0', name: 'Grey witch', look: { body: { des: 0, lay: { eye: 60, glow: .22 } } }, voice: 'witch0', sounds: ['witch0', 'whisper'], feet: { weight: .7, hits: 1, ref: 8, gain: .9, rate: 1.15 },
    speed: R0.vRun, stride: 1.02, lodNear: 26, testDist: 12, scareHold: R0.lockT + R0.unT * (1 - R0.cutV), flash: .6, flashT: .3, dread: 1, stand: true, ranges: R0,
    tune: { R0, ST, SL, UP, seat, snap, rise, tailor, wear, stoneSkin, stoneAt, geo, fold, unfold, stonePose, awakePose, runPose, grabPose, spentPose, inPic, tall, TH0, TH1, LEAN0, LEAN1 },
    spots: [spot('the footpath to the hut site', 1716.7, 2309.5, 250)],
    eyeK: m => m.state === 'lurk' || m.state === 'noticed' ? 0 : 1,
    lookY: m => m.y + (m.state === 'lurk' || m.state === 'noticed' ? .35 : tall(m) * .85),
    home(m, S) { const p = m.spot.at(); m.hx = p[0]; m.hz = p[1]; let x = p[0], z = p[1]; if (F.land && !K.ok(x, z, .7)) for (let k = 1; k < 40; k++) { const a = k * 2.4, r = .4 + k * .12, cx = p[0] + Math.sin(a) * r, cz = p[1] + Math.cos(a) * r; if (K.ok(cx, cz, .7)) { x = cx; z = cz; break; } }
      const W = S || { x: x - 30, z: z - 14 }; m.x = m.kBx = x; m.z = m.kBz = z; m.y = F.land ? X.groundY(x, z) : 0; m.yaw = K.bearing(x, z, W.x, W.z) + R0.show; m.phase = 'stone'; m.hidden = !!S && Math.hypot(x - S.x, z - S.z) < 60 && inPic(m, S, x, z, 1.1); },
    onGoto(m) { m.hidden = false; },
    reset(m) { m.phase = 'stone'; for (const k of ['kBr', 'kMid', 'kOff', 'kTry', 'kVc', 'kTw', 'kPw', 'kSc', 'kV', 'kP1', 'kLow', 'kVs', 'kVt', 'kV0', 'kAmt0', 'kFd']) m[k] = 0; m.kD0 = m.kLockT = undefined; m.kNear = m.kDash = false; m.kSide = Math.random() < .5 ? 1 : -1; K.cut(m); },
    pose(m) { const st = m.state === 'lurk' || m.state === 'noticed', sc = m.state === 'scare' ? m.kSc || 0 : 9, q = x => Math.round(25 * cl(x, 0, 1)) / 25, u = st || sc < R0.lockT ? 1 : q(.6 - (sc - R0.lockT) / .3), ut = st ? 1 : q(1 - sc / (.45 * R0.snapT)), ok = wear(m, u, ut, st && m.kS && m.kS.d > 32), k = [ok ? u : .5, ut];
      if (st) return K.mix(m, 'stone', K.merge(stonePose(m), { k }), 0);
      if (m.state === 'scare') return K.mix(m, 'awake', K.merge(awakePose(m), { k }), 0);
      if (m.state === 'caught') return K.mix(m, 'grab', grabPose(m), .15);
      if (m.state === 'chase' || (m.state === 'gone' && m.kV0 > .3)) return K.mix(m, 'run', runPose(m), m.kFd || 0);
      return K.mix(m, 'spent', spentPose(m), .6); },
    states: {
      lurk(m, S, dt) { return tick(m, S, dt); },
      noticed(m, S, dt) { return tick(m, S, dt); },
      scare(m, S, dt) { if (S.dead) return; m.kSc = m.ts; const e = K.eye(S), up = m.kV > 0; if (up) m.kV = Math.min(1, m.kV + dt / R0.unT); else seat(m); solid(m, S); if (lock(m, S, dt)) rise(m, S);
        if (!up) m.kTw = K.ease(m.kTw || 0, cl(K.wrap(K.bearing(m.x, m.z, S.x, S.z) - m.yaw), -2.1, 2.1), 5, dt); else m.kPw = Math.round(K.ease(m.kPw || 0, cl(Math.atan2(e[1] - m.y - lerp(1.9, K.height(m) - .25, m.kV), Math.max(.6, K.dist(m, S))), -.6, .9), 10, dt) / .02) * .02;
        if (m.kV >= 1) { K.set(m, S, 'chase', 'she comes'); K.phase(m, S, 'scuttle', 'low'); m.kFd = 0; m.ph = 0; m.kAmt0 = .2 / (.5 * m.def.stride); m.kTw = 0; X.play(m.def.voice, { at: [m.x, m.y + 2.6, m.z], gain: 1.1, ref: 12 }); } },
      chase(m, S, dt) { if (S.dead) return; const d = m.kS.d, R = m.def.ranges, t = (m.chaseT += dt); if (S.fall) return X.giveUp(m, S);
        m.kLow = R0.lowK * ss(0, R0.low[0], t) * (1 - ss(R0.low[1], R0.low[2], t));
        const spr = S.stam < (m.kStam === undefined ? 9 : m.kStam) - 1e-7, look = inPic(m, S) && Math.abs(K.wrap(K.bearing(S.x, S.z, m.x, m.z) - S.yaw)) < .6; m.kStam = S.stam; m.kIdle = spr ? 0 : (m.kIdle || 0) + dt;
        if (d < R0.grab || (d < R.catch && m.kIdle > R0.idle)) return X.catchPlayer(m, S);
        m.kGap = K.ease(m.kGap === undefined ? R0.heel : m.kGap, look ? R0.lookGap : R0.heel, 4, dt); m.kDash = t < R0.dashT && d > m.kGap + (m.kDash ? .3 : 1);
        const tv = t > R0.dashT ? lerp(R0.vRun, R0.vTired, ss(R0.dashT, R0.dashT + 1.5, t)) : spr ? cl(K.W.v + (d - m.kGap) * 2.5, .5, R0.vDash) : m.kDash ? R0.vDash : R0.vRun;
        m.kVt = K.ease(m.kVt || 0, tv, spr ? 10 : 5, dt); const mv = K.stepTo(m, S.x, S.z, m.kVt * lerp(R0.go, 1, cl(t / R0.wind, 0, 1)), dt, { stop: .6 }); m.kVs = K.ease(m.kVs || 0, mv / Math.max(dt, .001), 10, dt);
        if (d > R.giveUp || (t > R.tireT && d > R.tireD)) { K.log(m, 'chase', 'lets go', S, d > R.giveUp ? 'far' : 'spent'); m.kV0 = m.kVs; return X.giveUp(m, S); }
        if (m.stuck > 2.5 && !inPic(m, S)) { m.kV0 = 0; m.kVs = 0; X.giveUp(m, S); } },
      gone(m, S, dt) { m.kFd = .3;   if (!m.hidden && m.kV0 > .3 && m.ts < .8 && m.kS.d > 3) { const mv = K.stepTo(m, S.x, S.z, m.kV0 * (1 - m.ts / .8), dt, { stop: 2.5 }); m.kVs = mv / Math.max(dt, .001); if (m.kVs < .3) m.kV0 = 0; } else { m.kVs = 0; m.kV0 = 0; }
        return X.common.gone(m, S, dt); }
    }
  });
})();
