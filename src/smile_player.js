(function (root) {
  const RIG = root.SMILE_RIG, D = root.SMILE_MOTION; if (!RIG || !D) return;
  const NV = D.nv, NDIR = D.dirs.length, DIRS = D.dirs, FACE = D.face;
  const raw = (function () { const s = atob(D.b64), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return new Int16Array(u.buffer); })();
  const N = D.n, SWAY_K = 1.69, NARROW = .8, FR = new Float32Array(N * NV); for (let i = 0; i < N * NV; i++) FR[i] = raw[i] / (i % NV < NDIR * 3 ? 10000 : (i % NV < NDIR * 3 + 4 ? 100 : 10000));
  function vals(mf) { const f = Math.max(0, Math.min(N - 1, mf)), i = Math.floor(f), j = Math.min(N - 1, i + 1), u = f - i, o = { face: {} }, g = q => FR[i * NV + q] * (1 - u) + FR[j * NV + q] * u;
    for (let k = 0; k < NDIR; k++) { const v = [g(k * 3), g(k * 3 + 1), g(k * 3 + 2)], l = Math.hypot(v[0], v[1], v[2]) || 1; o[DIRS[k]] = [v[0] / l, v[1] / l, v[2] / l]; }
    const q0 = NDIR * 3; o.yaw = g(q0); o.headYaw = g(q0 + 1); o.headPitch = g(q0 + 2); o.headRoll = g(q0 + 3); o.sway = [g(q0 + 4), g(q0 + 5)];
    FACE.forEach((nm, k) => { o.face[nm] = g(q0 + 6 + k); });
    return o; }
  function plantOf(bd, sc, m) { const body = m.body; if (body._smPlant) return body._smPlant;
    const BM = new Float32Array(32 * 12), Ry = RIG.rotY(Math.PI); for (let i = 0; i < 9; i++) BM[228 + i] = Ry[i] * sc;
    const o = vals(0); RIG.setBones(BM, bd, o, 0, sc, null);
    const aR = RIG.pt(BM, 13, bd[13]), aL = RIG.pt(BM, 14, bd[14]), yoff = -Math.min(aR[1], aL[1]);
    const hipW = RIG.len(RIG.sub(bd[9], bd[10])) * sc, ax = aR[0] - aL[0], az = aR[2] - aL[2], aw = Math.hypot(ax, az), q = Math.min(1, hipW * NARROW / aw), cx = (aR[0] + aL[0]) / 2, cz = (aR[2] + aL[2]) / 2; for (const a of [aR, aL]) { a[0] = cx + (a[0] - cx) * q; a[2] = cz + (a[2] - cz) * q; }
    body._smPlant = { yoff, A: [[aR[0], aR[1] + yoff, aR[2]], [aL[0], aL[1] + yoff, aL[2]]], sx0: o.sway[0], k: RIG.len(RIG.sub(bd[9], bd[13])) / 0.714 };
    return body._smPlant; }
  function rig(bd, p, x, y, z, yaw, sc, BM, m) {
    const pl = plantOf(bd, sc, m), o = vals(p.mf || 0), Q = RIG.rotY(yaw), Ry = RIG.rotY(yaw + Math.PI);
    for (let i = 0; i < 9; i++) BM[228 + i] = Ry[i] * sc;
    const dx = pl.k * (o.sway[0] - pl.sx0), rootT = RIG.mv(Q, [dx, pl.yoff, 0]);
    BM[237] = rootT[0]; BM[238] = rootT[1]; BM[239] = rootT[2];
    const A = pl.A.map(a => RIG.mv(Q, a));
    RIG.setBones(BM, bd, o, yaw, sc, A);
    for (let b = 0; b < 19; b++) { BM[b * 12 + 9] += x; BM[b * 12 + 10] += y; BM[b * 12 + 11] += z; }
    BM[228 + 9] = x; BM[228 + 10] = y; BM[228 + 11] = z;
    return BM; }
  const ss = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  function face(mf) { const v = vals(mf).face; v.palmR = ss(208, 215, mf) * (1 - ss(238, 246, mf)); return v; }
  root.SMILE_PLAYER = { rig, face, vals, plantOf, N, FR };
})(typeof window !== 'undefined' ? window : globalThis);
