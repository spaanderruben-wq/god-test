(function (root) {
  const D2R = Math.PI / 180;
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const len = a => Math.hypot(a[0], a[1], a[2]);
  const nrm = a => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const mul = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
  const ID = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  const mm = (a, b) => { const o = new Array(9); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) o[i * 3 + j] = a[i * 3] * b[j] + a[i * 3 + 1] * b[3 + j] + a[i * 3 + 2] * b[6 + j]; return o; };
  const tr = a => [a[0], a[3], a[6], a[1], a[4], a[7], a[2], a[5], a[8]];
  const mv = (a, v) => [a[0] * v[0] + a[1] * v[1] + a[2] * v[2], a[3] * v[0] + a[4] * v[1] + a[5] * v[2], a[6] * v[0] + a[7] * v[1] + a[8] * v[2]];
  const rotX = a => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; };
  const rotY = a => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; };
  const rotZ = a => { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; };
  function axisAng(k, t) { const c = Math.cos(t), s = Math.sin(t), C = 1 - c, x = k[0], y = k[1], z = k[2];
    return [c + x * x * C, x * y * C - z * s, x * z * C + y * s, y * x * C + z * s, c + y * y * C, y * z * C - x * s, z * x * C - y * s, z * y * C + x * s, c + z * z * C]; }
  function minRot(a, b) { const c = cross(a, b), s = len(c), d = dot(a, b);
    if (s < 1e-9) { if (d > 0) return ID; const p = Math.abs(a[0]) < .9 ? cross(a, [1, 0, 0]) : cross(a, [0, 1, 0]); return axisAng(nrm(p), Math.PI); }
    return axisAng(mul(c, 1 / s), Math.atan2(s, d)); }
  function frame(u, v) { const u1 = nrm(u), w = nrm(cross(u1, v)), v1 = cross(w, u1); return [u1[0], v1[0], w[0], u1[1], v1[1], w[1], u1[2], v1[2], w[2]]; }
  function frameRot(su, sv, tu, tv) { if (!sv || !tv || len(cross(su, sv)) < 1e-6 || len(cross(tu, tv)) < 1e-6) return minRot(nrm(su), nrm(tu)); return mm(frame(tu, tv), tr(frame(su, sv))); }
  const proj = (v, a) => { const n = nrm(a); return sub(v, mul(n, dot(v, n))); };
  function joint(BM, child, parent, piv, R) { const p = parent * 12, c = child * 12, tx = piv[0] - (R[0] * piv[0] + R[1] * piv[1] + R[2] * piv[2]), ty = piv[1] - (R[3] * piv[0] + R[4] * piv[1] + R[5] * piv[2]), tz = piv[2] - (R[6] * piv[0] + R[7] * piv[1] + R[8] * piv[2]);
    const A = BM.slice(p, p + 12); for (let i = 0; i < 3; i++) { for (let j = 0; j < 3; j++) BM[c + i * 3 + j] = A[i * 3] * R[j] + A[i * 3 + 1] * R[3 + j] + A[i * 3 + 2] * R[6 + j]; BM[c + 9 + i] = A[i * 3] * tx + A[i * 3 + 1] * ty + A[i * 3 + 2] * tz + A[9 + i]; } }
  const rotOf = (BM, b, sc) => { const o = b * 12; return [0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => BM[o + i] / sc); };
  function place(BM, child, parent, piv, su, sv, tu, tv, sc) { const G = rotOf(BM, parent, sc), Gt = tr(G);
    joint(BM, child, parent, piv, frameRot(su, sv, mv(Gt, tu), tv ? mv(Gt, tv) : null)); }
  const pt = (BM, b, p) => { const o = b * 12; return [BM[o] * p[0] + BM[o + 1] * p[1] + BM[o + 2] * p[2] + BM[o + 9], BM[o + 3] * p[0] + BM[o + 4] * p[1] + BM[o + 5] * p[2] + BM[o + 10], BM[o + 6] * p[0] + BM[o + 7] * p[1] + BM[o + 8] * p[2] + BM[o + 11]]; };
  function ikSolve(H, A, L1, L2, front) { let u = sub(A, H), D = len(u); const lo = Math.abs(L1 - L2) + 1e-4, hi = L1 + L2 - 1e-4; D = Math.min(hi, Math.max(lo, D)); u = nrm(u);
    const a = (L1 * L1 - L2 * L2 + D * D) / (2 * D), b = Math.sqrt(Math.max(L1 * L1 - a * a, 0)); let v = proj(front, u);   if (len(v) < 1e-6) v = cross(u, [1, 0, 0]); v = nrm(v);
    const K = [H[0] + u[0] * a + v[0] * b, H[1] + u[1] * a + v[1] * b, H[2] + u[2] * a + v[2] * b];
    return [nrm(sub(K, H)), nrm(sub(A, K))]; }
  const DIRS = ['spine', 'upperR', 'upperL', 'foreR', 'foreL', 'handR', 'handL', 'thighR', 'thighL', 'shinR', 'shinL', 'footR', 'footL', 'palmR'];
  function setBones(BM, bd, d, yaw, sc, A) {
    const Q = rotY(yaw), qv = v => mv(Q, v), FRONT = [0, 0, -1], UP = [0, 1, 0], RIGHT = [1, 0, 0];
    const yr = d.yaw * D2R, sp = qv(d.spine), chR = [-Math.cos(yr), 0, Math.sin(yr)];
    place(BM, 0, 19, bd[0], nrm(sub(bd[2], bd[0])), RIGHT, sp, qv(chR), sc);
    joint(BM, 1, 0, bd[1], ID);
    const hy = d.headYaw * D2R, hp = d.headPitch * D2R, hr = d.headRoll * D2R, H = mm(rotY(Math.PI + hy), mm(rotX(hp), rotZ(-hr)));
    place(BM, 2, 1, bd[2], FRONT, UP, qv(mv(H, FRONT)), qv(mv(H, UP)), sc);
    for (let s = 0; s < 2; s++) { const nm = s ? 'L' : 'R';
      const KNEE_S = [-1, 0, 0]; const up = qv(d['upper' + nm]), fo = qv(d['fore' + nm]), hd = qv(d['hand' + nm]), th = qv(d['thigh' + nm]), sh = qv(d['shin' + nm]), ft = qv(d['foot' + nm]);
      const ru = nrm(sub(bd[5 + s], bd[3 + s])), rf = nrm(sub(bd[7 + s], bd[5 + s])), bend = nrm(cross(up, fo)), bendS = [1, 0, 0];
      place(BM, 3 + s, 1, bd[3 + s], ru, bendS, up, bend, sc);
      let ft2 = bend; if (s === 0 && d.palmR) {
        const p0 = nrm(proj(qv(d.palmR), fo)), rr = frameRot(rf, bendS, fo, bend), p1 = nrm(proj(mv(rr, [-1, 0, 0]), fo)), an = Math.atan2(dot(cross(p1, p0), fo), dot(p1, p0)); ft2 = mv(axisAng(fo, an * .55), nrm(proj(bend, fo))); }
      place(BM, 5 + s, 3 + s, bd[5 + s], rf, bendS, fo, ft2, sc);
      if (s === 0 && d.palmR) place(BM, 7 + s, 5 + s, bd[7 + s], rf, [-1, 0, 0], hd, proj(qv(d.palmR), hd), sc);
      else place(BM, 7 + s, 5 + s, bd[7 + s], rf, null, hd, null, sc);
      const rth = nrm(sub(bd[11 + s], bd[9 + s])), rsh = nrm(sub(bd[13 + s], bd[11 + s]));
      const fy = Math.atan2(d['foot' + nm][0], d['foot' + nm][2]), dy = Math.atan2(Math.sin(fy - yr), Math.cos(fy - yr)), lft = a => qv([Math.cos(a), 0, -Math.sin(a)]), frt = a => qv([Math.sin(a), 0, Math.cos(a)]), tT = yr + dy * .33, tS = yr + dy * .75;
      let th2 = th, sh2 = sh;
      if (A) { const H = pt(BM, 0, bd[9 + s]), ik = ikSolve(H, A[s], len(sub(bd[11 + s], bd[9 + s])), len(sub(bd[13 + s], bd[11 + s])), frt(tT)); th2 = ik[0]; sh2 = ik[1]; }
      place(BM, 9 + s, 0, bd[9 + s], rth, KNEE_S, th2, proj(lft(tT), th2), sc);
      place(BM, 11 + s, 9 + s, bd[11 + s], rsh, KNEE_S, sh2, proj(lft(tS), sh2), sc);
      place(BM, 13 + s, 11 + s, bd[13 + s], FRONT, UP, nrm([ft[0], -.02, ft[2]]), UP, sc);   }
    joint(BM, 15, 2, bd[2], ID); for (let i = 16; i < 19; i++) joint(BM, i, 1, bd[1], ID);
    return BM; }
  root.SMILE_RIG = { DIRS, setBones, pt, rotY, rotX, rotZ, minRot, frameRot, frame, joint, rotOf, place, nrm, dot, cross, len, sub, mul, mv, mm, tr, ID, D2R, proj };
})(typeof window !== 'undefined' ? window : globalThis);
