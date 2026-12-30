(function () {
  const F = window.FOREST, M = F && F.monsters; if (!M || M.off || !F.edge) return;
  const E = F.edge, cl = (x, a, b) => x < a ? a : x > b ? b : x, ss = (a, b, x) => { const t = cl((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, rnd = (a, b) => a + Math.random() * (b - a);
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], scl = (a, k) => [a[0] * k, a[1] * k, a[2] * k], lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], crs = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], len = a => Math.hypot(a[0], a[1], a[2]), nrm = a => scl(a, 1 / (len(a) || 1));
  const rX = a => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }, rY = a => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }, rZ = a => { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; };
  const mm = (a, b) => { const o = new Array(9); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) o[i * 3 + j] = a[i * 3] * b[j] + a[i * 3 + 1] * b[3 + j] + a[i * 3 + 2] * b[6 + j]; return o; };
  const mv = (R, v) => [R[0] * v[0] + R[1] * v[1] + R[2] * v[2], R[3] * v[0] + R[4] * v[1] + R[5] * v[2], R[6] * v[0] + R[7] * v[1] + R[8] * v[2]];
  const mvT = (R, v) => [R[0] * v[0] + R[3] * v[1] + R[6] * v[2], R[1] * v[0] + R[4] * v[1] + R[7] * v[2], R[2] * v[0] + R[5] * v[1] + R[8] * v[2]];
  const wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), frac = x => x - Math.floor(x);
  function frameRot(a, s, a2, s2) { const f = (u, v) => { u = nrm(u); v = nrm(sub(v, scl(u, dot(v, u)))); return [u, v, crs(u, v)]; }, A = f(a, s), B = f(a2, s2), R = new Array(9);
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) R[i * 3 + j] = B[0][i] * A[0][j] + B[1][i] * A[1][j] + B[2][i] * A[2][j]; return R; }
  function ik2(A, T, l1, l2, pole) { const d = sub(T, A), L = len(d) || 1e-6, dir = scl(d, 1 / L), dd = cl(L, Math.abs(l1 - l2) + .01, l1 + l2 - .004), a = (l1 * l1 - l2 * l2 + dd * dd) / (2 * dd), h = Math.sqrt(Math.max(0, l1 * l1 - a * a)), pp = nrm(sub(pole, scl(dir, dot(pole, dir))));
    return [add(add(A, scl(dir, a)), scl(pp, h)), add(A, scl(dir, dd))]; }
  const gy = (x, z) => F.land.Hw(x, z);
  const eye = S => [S.x, (S.gy === undefined ? gy(S.x, S.z) : S.gy) + S.eh, S.z];
  const FX = () => M.fxs || {};
  const OUTW = { N: [0, -1], W: [-1, 0] }, ALONG = { N: [1, 0], W: [0, 1] };
  const alongOf = (side, x, z) => side === 'N' ? x : z;
  function rimAt(side, a) { const p = E.pt(side, a, 0), q0 = E.pt(side, a - .8, 0), q1 = E.pt(side, a + .8, 0), l = Math.hypot(q1[0] - q0[0], q1[1] - q0[1]) || 1, t = [(q1[0] - q0[0]) / l, (q1[1] - q0[1]) / l];
    let o = [t[1], -t[0]]; if (o[0] * OUTW[side][0] + o[1] * OUTW[side][1] < 0) o = [-o[0], -o[1]];
    return { x: p[0], z: p[1], y: gy(p[0], p[1]), o, t, side, a, steep: Math.abs(t[0] * OUTW[side][0] + t[1] * OUTW[side][1])   }; }
  function surf(m, x, z) { const c = E.cliffD(x, z); if (c >= .25) return [x, gy(x, z) + .13 * ss(1.25, .1, c), z];
    const r = m.rim, a = alongOf(r.side, x, z), p = E.pt(r.side, a, 0), y0 = gy(p[0], p[1]), out = -c;
    if (out < -.05) return [x, gy(x, z), z]; const q = E.pt(r.side, a, .12); return [q[0], y0 - .25 - Math.max(0, out) * 1.1, q[1]]; }
  function blackEyes(body) { const J = body.J, fw = J.face, up = J.faceUp, rt = crs(fw, up); for (const L of [body.near, body.far]) { if (!L || !L.out) continue; const O = L.out, gl9 = [null, null], gv = [0, 0];
      for (let i = 0; i < L.n; i++) { const b = L.B[i * 2], b1 = L.B[i * 2 + 1]; if (b !== 2 && b1 !== 2) continue; const p = [L.P[i * 3], L.P[i * 3 + 1], L.P[i * 3 + 2]], o = i * 10;
        [J.eyeR, J.eyeL].forEach((e, k) => { const q = sub(p, e), u = dot(q, rt), v = dot(q, up), w = dot(q, fw), r = Math.hypot(u, v, w - .001); if (w < -.03 || Math.abs(u) > .06 || Math.abs(v) > .06) return;
          if (r < .0145 && O[o + 9] >= 1.9 || r > .0126 && r < .0137 && w > .009 && Math.hypot(u, v) < .006) { O[o + 6] = .0012; O[o + 7] = .0012; O[o + 9] = .0016; { const h = Math.hypot(u, v), q1 = v + .4 * u; if (r > .0125 && r < .0132 && h > .0034 && h < .0056 && q1 > gv[k]) { gv[k] = q1; gl9[k] = o; } } return; }
          const g = Math.exp(-Math.pow(Math.hypot(u / .029, (v - .003) / .026), 2.8)), m1 = 1 - .985 * g, hz = .6 * Math.exp(-Math.pow(Math.hypot(u / .042, (v + .004) / .036), 3));
          O[o + 6] *= m1 * (1 - hz * .94); O[o + 7] *= m1 * (1 - hz); if (O[o + 9] < 1.5) O[o + 9] *= m1 * (1 - hz * .94); }); }
      for (const o of gl9) if (o !== null && L === body.near) { O[o + 6] = .75; O[o + 7] = .8; O[o + 9] = .85; }
      L.eyeIdx = null; } }
  const SK = { k: .9, rear: .62, legs: .72, g: 1.3, ref: .12, spot: .52, vein: .55, streak: .8, stain: .8, joint: .8, hand: .86, blood: .88, bloodC: [.021, .0062, .0045], chin: [-.122, -.17] };
  const h3 = (x, y, z) => { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 1274126177) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  const n3 = (x, y, z) => { const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z); let u = x - X, v = y - Y, w = z - Z; u *= u * (3 - 2 * u); v *= v * (3 - 2 * v); w *= w * (3 - 2 * w);
    const a = h3(X, Y, Z), b = h3(X, Y + 1, Z), c = h3(X, Y, Z + 1), d = h3(X, Y + 1, Z + 1), a1 = a + (h3(X + 1, Y, Z) - a) * u, b1 = b + (h3(X + 1, Y + 1, Z) - b) * u, c1 = c + (h3(X + 1, Y, Z + 1) - c) * u, d1 = d + (h3(X + 1, Y + 1, Z + 1) - d) * u, p = a1 + (b1 - a1) * v; return p + (c1 + (d1 - c1) * v - p) * w; };
  const f3 = (p, k, o) => .65 * n3(p[0] * k + o, p[1] * k, p[2] * k) + .35 * n3(p[0] * k * 2.1, p[1] * k * 2.1 + o, p[2] * k * 2.1);
  function* skinDark(body) { const J = body.J, fw = J.face, up = J.faceUp, e = scl(add(J.eyeR, J.eyeL), .5), h = J.hair;
    const LG = J.legs.map(g => { const f = (a, b) => { const d = nrm(sub(b, a)), s = nrm(crs(d, Math.abs(d[1]) < .8 ? [0, 1, 0] : [1, 0, 0])); return [a, d, s, crs(d, s)]; }; return { g, u: f(g.S, g.E), f: f(g.E, g.W) }; });
    for (let li = 0; li < 2; li++) { const L = li ? body.far : body.near; if (!L || !L.out) continue; const O = L.out, n = h ? (li ? h.far : h.near)[0] - h.cap[li] : L.n;
      const one = i => { const p = [L.P[i * 3], L.P[i * 3 + 1], L.P[i * 3 + 2]], q = sub(p, e), u = Math.abs(q[0]), v = dot(q, up), w = dot(q, fw), o = i * 10, b = Math.max(L.B[i * 2], L.B[i * 2 + 1]), G = b > 2 && b < 19 ? LG[(b - 3) >> 1] : null;
        const k = 1 - ss(SK.chin[1], SK.chin[0], v) * ss(.135, .105, u) * ss(-.25, -.2, w); if (k <= 0) return; const R = O[o + 6], Gr = O[o + 7], B = O[o + 9], l = (R + Gr + B) / 3; if (!(l > 0) || B > 1.5) return;
        const a = f3(p, 6.5, 3.1), c = f3(p, 13, 17.7), d = f3(p, 4.2, 41.3), far = ss(.22, 1.2, len(q));
        let t = SK.k * (1 - SK.rear * far) * (G ? SK.legs : 1) * Math.pow(l / SK.ref, SK.g - 1) * (1 - SK.spot * ss(.4, .64, a)) * (1 - SK.vein * ss(.075, .015, Math.abs(c - .5))), wet, seam = 0;
        if (G) { const A = b % 2 ? G.u : G.f, z = sub(p, A[0]), y = dot(z, A[1]), an = Math.atan2(dot(z, A[2]), dot(z, A[3])); wet = n3(Math.cos(an) * 2.1 + b * 7.3, Math.sin(an) * 2.1, y * 1.6);
          const jE = ss(.13, .03, len(sub(p, G.g.E))), dW = len(sub(p, G.g.W)), jW = b % 2 ? 0 : ss(.17, .05, dW), hd = b % 2 ? 0 : ss(-.02, .07, dot(sub(p, G.g.W), nrm(sub(G.g.C, G.g.W)))); seam = ss(.2, .06, len(sub(p, G.g.S)));
          t *= (1 - SK.joint * Math.max(jE, jW)) * (1 - SK.hand * hd); }
        else { wet = n3(p[0] * 11, p[1] * 1.7, p[2] * 11); t *= 1 - SK.stain * ss(.5, .62, f3(p, 3.4, 9.7)) * ss(.45, .7, p[1]); }
        t *= 1 - SK.streak * ss(.56, .7, wet);
        const rot = ss(.46, .62, d), m = [1.03 + .1 * rot, .94 + .02 * rot, 1.02 - .28 * rot]; let r1 = (R * .45 + l * .55) * t * m[0], g1 = (Gr * .45 + l * .55) * t * m[1], b1 = (B * .45 + l * .55) * t * m[2];
        const front = ss(-.12, -.17, v) * ss(-.62, -.3, v) * ss(.15, .05, u) * ss(-.2, -.06, w), bl = SK.blood * ss(.5, .6, f3(p, 9, 71.9) + .2 * front + .1 * seam - .045);
        r1 += (SK.bloodC[0] - r1) * bl; g1 += (SK.bloodC[1] - g1) * bl; b1 += (SK.bloodC[2] - b1) * bl; O[o + 6] = R + (Math.max(.004, r1) - R) * k; O[o + 7] = Gr + (Math.max(.0036, g1) - Gr) * k; O[o + 9] = B + (Math.max(.0036, b1) - B) * k; }; for (let i = 0; i < n; i++) { one(i); if ((i & 63) === 63) yield; } } }
  function paint(body, ms) { const j = body && body.skinJob; if (!j) return; const t = performance.now(); while (!j.next().done) if (ms && performance.now() - t > ms) return; body.skinJob = null; body.near && (body.near.key = ''); body.far && (body.far.key = ''); }
  const HR = { dark: .5, g: 9.8, kd: 7, bend: [.1, .035]  , fold: .84  , rub: .5    , carry: [.975, .93], h: 1 / 60, cling: 14, ec: [0, -.004, -.068], ea: [.0905, .135, .108], cap: [[0, -.19, -.02, 0, -.02, 0, .062], [-.17, 0, 0, .17, 0, 0, .08], [-.08, .07, .045, .08, .07, .045, .106], [-.07, .17, .06, .07, .17, .06, .111]]   };
  function hairInit(body) { const h = body.J.hair, L = body.near; if (!h || !L || !L.P) return null; const N = h.nodes, n = h.near[1], bd = body.bd, H = { N, NS: h.stuck, n, c: new Float32Array(n * N * 3), o: new Float32Array(n * N * 3), seg: new Float32Array(n), lods: [] };
    const lod = (L, s0, k, map) => { const q = { L, s0, n: k, map, hw: new Float32Array(k * N), hh: new Float32Array(k * N) }; for (let i = 0; i < k * N; i++) { const v = s0 + i * 3, P = L.P, a = v * 3, c = [(P[a] + P[a + 3]) / 2, (P[a + 1] + P[a + 4]) / 2, (P[a + 2] + P[a + 5]) / 2]; q.hw[i] = Math.hypot(P[a] - P[a + 3], P[a + 1] - P[a + 4], P[a + 2] - P[a + 5]) / 2; const r = [P[a + 6] - c[0], P[a + 7] - c[1], P[a + 8] - c[2]], l = len(r) || 1; q.hh[i] = l;
        if (L === body.near) for (let j = 0; j < 3; j++) { H.c[i * 3 + j] = c[j]; H.o[i * 3 + j] = r[j] / l; } for (let j = 0; j < 3; j++) { L.B[(v + j) * 2] = L.B[(v + j) * 2 + 1] = 19; L.W[v + j] = 0; } }
      for (let v = body.near === L ? s0 - h.cap[0] : s0 - h.cap[1]; v < s0 + k * N * 3; v++) for (const o of [6, 7, 9]) L.out[v * 10 + o] *= HR.dark;   H.lods.push(q); };
    lod(L, h.near[0], n, null); if (body.far && body.far.P) lod(body.far, h.far[0], h.far[1], h.farOf);
    for (let i = 0; i < n; i++) { const a = (i * N + N - 2) * 3; H.seg[i] = Math.hypot(H.c[a] - H.c[a + 3], H.c[a + 1] - H.c[a + 4], H.c[a + 2] - H.c[a + 5]); }
    const up = body.J.faceUp, fw = body.J.face; H.fr = [[1, 0, 0], up, fw]; const e = scl(add(body.J.eyeR, body.J.eyeL), .5), rel = add(e, add(scl(up, HR.ec[1]), scl(fw, HR.ec[2]))); H.hc = sub(rel, bd[2]);
    const sh = scl(add(body.J.shR, body.J.shL), .5), ax = nrm(sub(bd[1], sh)), fr = [0, ax[2], -ax[1]], f2 = fr[1] < 0 ? fr : scl(fr, -1); H.cap = HR.cap.map(c => { const at = k => sub(add(sh, add([c[k], 0, 0], add(scl(ax, c[k + 1]), scl(f2, c[k + 2])))), bd[1]); return [at(0), at(3), c[6]]; }); return H; }
  const hy = (a, b, c) => Math.sqrt(a * a + b * b + c * c);
  function hairStep(m, Q, x, y, z, Wr, sc) { const H = m.body.hair; if (!H) return; const N = H.N, NS = H.NS, n = H.n, R2 = Q.R2, bd = m.body.bd, S = m.hr || (m.hr = { p: new Float32Array(n * N * 3), u: new Float32Array(n * N * 3), t: -1 }), p = S.p, u = S.u, dt = M.t - S.t, P2 = Q.P2;
    const fresh = !S.P2 || dt < 0 || dt > .3 || hy(P2[0] - S.P2[0], P2[1] - S.P2[1], P2[2] - S.P2[2]) > 3; S.t = M.t; S.P2 = P2; const c = H.c;
    for (let i = 0; i < n; i++) { const e = (i * N + NS - 1) * 3, ox = p[e], oy = p[e + 1], oz = p[e + 2]; for (let j = 0; j < NS; j++) { const a = (i * N + j) * 3, qx = c[a] - bd[2][0], qy = c[a + 1] - bd[2][1], qz = c[a + 2] - bd[2][2]; p[a] = R2[0] * qx + R2[1] * qy + R2[2] * qz + P2[0]; p[a + 1] = R2[3] * qx + R2[4] * qy + R2[5] * qz + P2[1]; p[a + 2] = R2[6] * qx + R2[7] * qy + R2[8] * qz + P2[2]; }
      const dx = p[e] - ox, dy = p[e + 1] - oy, dz = p[e + 2] - oz; for (let j = NS; j < N; j++) { const a = (i * N + j) * 3; if (fresh) { p[a] = p[e]; p[a + 1] = p[e + 1] - H.seg[i] * (j - NS + 1); p[a + 2] = p[e + 2]; u[a] = u[a + 1] = u[a + 2] = 0; } else { const k = dt < 1e-5 ? 1 : HR.carry[0] + (HR.carry[1] - HR.carry[0]) * (j - NS) / (N - NS - 1); p[a] += dx * k; p[a + 1] += dy * k; p[a + 2] += dz * k; } } }
    const ia0 = 1 / HR.ea[0], ia1 = 1 / HR.ea[1], ia2 = 1 / HR.ea[2], hc = add(mv(R2, H.hc), P2), F3 = H.fr.map(v => mv(R2, v)), h0 = hc[0], h1 = hc[1], h2 = hc[2], CP = H.cap.map(k => { const A = add(mv(Q.R1, k[0]), Q.P1), B = add(mv(Q.R1, k[1]), Q.P1), d = sub(B, A); return [A[0], A[1], A[2], d[0], d[1], d[2], 1 / dot(d, d), k[2]]; });
    const ns = fresh ? 50 : dt < 1e-5 ? 0 : Math.min(4, Math.ceil(dt / HR.h - .01)), h = fresh ? HR.h : ns ? dt / ns : 0, kd = Math.exp(-HR.kd * h), kc = Math.exp(-HR.cling * h);
    for (let it = 0; it < ns; it++) for (let i = 0; i < n; i++) { const sg = H.seg[i]; let a = (i * N + NS - 1) * 3, bx = p[a], by = p[a + 1], bz = p[a + 2], tx = bx - p[a - 3], ty = by - p[a - 2], tz = bz - p[a - 1]; { const l = HR.bend[0] / (hy(tx, ty, tz) || 1); tx *= l; ty *= l; tz *= l; }
        for (let j = NS; j < N; j++) { a += 3; const x0 = p[a], y0 = p[a + 1], z0 = p[a + 2]; let X = x0 + u[a] * kd * h, Y = y0 + (u[a + 1] * kd - HR.g * h) * h, Z = z0 + u[a + 2] * kd * h, hit = false;
          let dx = X - bx, dy = Y - by, dz = Z - bz, l = hy(dx, dy, dz) || 1; dx = dx / l + tx; dy = dy / l + ty; dz = dz / l + tz; l = hy(dx, dy, dz) || 1; { const kb = j === NS ? HR.bend[0] : HR.bend[1], c0 = (dx * tx + dy * ty + dz * tz) / (l * kb); if (c0 < HR.fold) { const k = (HR.fold - c0) * 1.5 * l / kb; dx += tx * k; dy += ty * k; dz += tz * k; l = hy(dx, dy, dz) || 1; } } { const k = HR.bend[1] / l; tx = dx * k; ty = dy * k; tz = dz * k; } l = sg / l; X = bx + dx * l; Y = by + dy * l; Z = bz + dz * l;
          for (let ps = 0; ps < 3; ps++) { let h9 = false; { const ex = X - h0, ey = Y - h1, ez = Z - h2; let q0 = ex * F3[0][0] + ey * F3[0][1] + ez * F3[0][2], q1 = ex * F3[1][0] + ey * F3[1][1] + ez * F3[1][2], q2 = ex * F3[2][0] + ey * F3[2][1] + ez * F3[2][2]; const r = (q0 *= ia0) * q0 + (q1 *= ia1) * q1 + (q2 *= ia2) * q2; if (r < 1 && r > 1e-4) { const k = 1 / Math.sqrt(r); X = h0 + ex * k; Y = h1 + ey * k; Z = h2 + ez * k; h9 = true; } }
          for (let c9 = 0; c9 < 4; c9++) { const C = CP[c9]; const ex = X - C[0], ey = Y - C[1], ez = Z - C[2]; let s = (ex * C[3] + ey * C[4] + ez * C[5]) * C[6]; s = s < 0 ? 0 : s > 1 ? 1 : s; const fx = ex - C[3] * s, fy = ey - C[4] * s, fz = ez - C[5] * s, r = hy(fx, fy, fz); if (r < C[7] && r > 1e-5) { const k = C[7] / r - 1; X += fx * k; Y += fy * k; Z += fz * k; h9 = true; } }
            if (!h9) break; hit = true; const ex = X - bx, ey = Y - by, ez = Z - bz, l9 = hy(ex, ey, ez) || 1; if (l9 > sg * 1.12 || l9 < sg * .9) { const k = sg / l9; X = bx + ex * k; Y = by + ey * k; Z = bz + ez * k; } else break; }
          const kk = (hit ? kc : 1) / h, sp = hy(X - x0, Y - y0, Z - z0) * kk, cl9 = sp > 3 ? 3 / sp * kk : kk; { let vx = (X - x0) * cl9, vy = (Y - y0) * cl9, vz = (Z - z0) * cl9; if (j > NS) { const r9 = HR.rub; vx += (u[a - 3] - vx) * r9; vy += (u[a - 2] - vy) * r9; vz += (u[a - 1] - vz) * r9; } u[a] = vx; u[a + 1] = vy; u[a + 2] = vz; } p[a] = X; p[a + 1] = Y; p[a + 2] = Z; bx = X; by = Y; bz = Z; } }
    const is = 1 / (sc || 1), M0 = add(mv(Q.R1, sub(scl(add(m.body.J.shR, m.body.J.shL), .5), bd[1])), Q.P1), ax = nrm(sub(M0, hc)), w = [0, 0, 0], T = Wr; const put = (P, NN, v, X, Y, Z, nx, ny, nz) => { X = (X - x) * is; Y = (Y - y) * is; Z = (Z - z) * is; v *= 3; P[v] = T[0] * X + T[3] * Y + T[6] * Z; P[v + 1] = T[1] * X + T[4] * Y + T[7] * Z; P[v + 2] = T[2] * X + T[5] * Y + T[8] * Z; NN[v] = T[0] * nx + T[3] * ny + T[6] * nz; NN[v + 1] = T[1] * nx + T[4] * ny + T[7] * nz; NN[v + 2] = T[2] * nx + T[5] * ny + T[8] * nz; };
    for (const q of H.lods) if ((q.map ? m.hairL === 0 : m.hairL === 1)) continue; else for (let k = 0; k < q.n; k++) { const i = q.map ? q.map[k] : k; let ox = 0, oy = 0, oz = 0; for (let j = 0; j < N; j++) { const a = (i * N + j) * 3, a0 = j ? a - 3 : a, a1 = j < N - 1 ? a + 3 : a; let tx = p[a1] - p[a0], ty = p[a1 + 1] - p[a0 + 1], tz = p[a1 + 2] - p[a0 + 2], l = 1 / (hy(tx, ty, tz) || 1); tx *= l; ty *= l; tz *= l;
          if (j < NS) { const r = H.o; ox = R2[0] * r[a] + R2[1] * r[a + 1] + R2[2] * r[a + 2]; oy = R2[3] * r[a] + R2[4] * r[a + 1] + R2[5] * r[a + 2]; oz = R2[6] * r[a] + R2[7] * r[a + 1] + R2[8] * r[a + 2]; } else { const ex = p[a] - hc[0], ey = p[a + 1] - hc[1], ez = p[a + 2] - hc[2], s = ex * ax[0] + ey * ax[1] + ez * ax[2]; w[0] = ex - ax[0] * s; w[1] = ey - ax[1] * s; w[2] = ez - ax[2] * s; l = .7 / (len(w) || 1); ox = ox * .5 + w[0] * l; oy = oy * .5 + w[1] * l; oz = oz * .5 + w[2] * l; }
          const dd = ox * tx + oy * ty + oz * tz; ox -= tx * dd; oy -= ty * dd; oz -= tz * dd; l = 1 / (hy(ox, oy, oz) || 1); ox *= l; oy *= l; oz *= l; const sx = ty * oz - tz * oy, sy = tz * ox - tx * oz, sz = tx * oy - ty * ox, hw = q.hw[k * N + j], hh = q.hh[k * N + j], v = q.s0 + (k * N + j) * 3, X = p[a], Y = p[a + 1], Z = p[a + 2], L = q.L;
          put(L.P, L.N, v, X + sx * hw, Y + sy * hw, Z + sz * hw, sx * .8 + ox * .6, sy * .8 + oy * .6, sz * .8 + oz * .6); put(L.P, L.N, v + 1, X - sx * hw, Y - sy * hw, Z - sz * hw, ox * .6 - sx * .8, oy * .6 - sy * .8, oz * .6 - sz * .8); put(L.P, L.N, v + 2, X + ox * hh, Y + oy * hh, Z + oz * hh, ox, oy, oz); } } }
  function restK(body) { if (body.sk) return body.sk; body.hair = hairInit(body); blackEyes(body); body.skinJob = skinDark(body); const J = body.J, bd = body.bd, K = { legs: [], C0: [0, .72, .25] };
    for (let i = 0; i < 8; i++) { const L = J.legs[i], S0 = bd[3 + 2 * i], E0 = bd[4 + 2 * i];
      K.legs.push({ S0, E0, W0: L.W, C0: L.C, n0: L.n, pole: L.pole, u0: nrm(sub(E0, S0)), f0: nrm(sub(L.W, E0)), l1: len(sub(E0, S0)), l2: len(sub(L.W, E0)), h0: sub(L.C, L.W), l2c: len(sub(L.C, E0)), fc0: nrm(sub(L.C, E0)), nc0: nrm(crs(nrm(sub(E0, S0)), nrm(sub(L.C, E0))))  , grp: (i === 0 || i === 3 || i === 4 || i === 7) ? 0 : 1 }); }
    K.face = J.face; K.faceUp = J.faceUp; K.eyeM = scl(add(J.eyeR, J.eyeL), .5); K.faceC = add(K.eyeM, scl(J.faceUp, -.04));
    K.pf0 = Math.atan2(J.face[1], -J.face[2]);   return (body.sk = K); }
  function bodyR(B, e) { return mm(rY(B.yaw + Math.PI), mm(rX((B.pitch || 0) + .22 * (e || 0)), rZ(B.roll || 0))); }
  function home(m, i, lead, k) { const K = m.body.sk, L = K.legs[i], B = m.B, R = mm(rY(B.yaw + Math.PI), mm(rX(B.sp || 0), rZ(B.sr || 0))); k = k === undefined ? 1 : k;
    const q = add(mv(R, sub([L.S0[0] + (L.C0[0] - L.S0[0]) * k, 0, L.S0[2] + (L.C0[2] - L.S0[2]) * k], K.C0)), [B.c[0], 0, B.c[2]]);
    if (lead) { q[0] += lead[0]; q[2] += lead[2]; } return surf(m, q[0], q[2]); }
  function faceHold(m, i) { const K = m.body.sk, L = K.legs[i], r = m.rim, Rb = bodyR(m.B), S = add(mv(Rb, sub(L.S0, K.C0)), m.B.c), rt = mv(rY(m.B.yaw + Math.PI), [1, 0, 0]), sg = (i & 1) ? -1 : 1;
    const a = alongOf(r.side, S[0], S[2]) + (ALONG[r.side][0] * rt[0] + ALONG[r.side][1] * rt[2]) * sg * (.45 + .1 * (i >> 1)), q = E.pt(r.side, a, .12 + .012 * (i * 5 % 8)); return [q[0], Math.min(S[1] - .35 - .12 * (i >> 1), r.y - .3), q[1]]; }
  function plantAll(m, k) { for (let i = 0; i < 8; i++) { const p = home(m, i, null, k); m.ft[i] = { p, from: p, sw: false }; } }
  function reachR(m, i, p, Rb, dy) { const K = m.body.sk, L = K.legs[i], B = m.B, S = add(mv(Rb, sub(L.S0, K.C0)), [B.c[0], B.c[1] + (B.bob || 0) + (dy || 0), B.c[2]]); return len(sub(p, S)) / (L.l1 + L.l2c); }
  function rider(m, K, Rb, Pc, bd) { const B = m.B, W = q => add(mv(Rb, sub(q, K.C0)), Pc), P1 = W(bd[1]), LW = m.lookS, wh = m.whip || 0  , lk = LW ? (m.lookK || 0) * (1 - .9 * cl(wh, 0, 1)) : 0, pb = (B.pitch || 0) + .22 * (m.rearE || 0);
    const a0 = -pb * (B.upr === undefined ? .85 : B.upr) - (B.lean || 0) - (B.rp || 0) - .62 * wh;
    let al = a0, tw = B.tw || 0, want = null;
    if (lk > .001) for (let it = 0; it < 2; it++) { const R1 = mm(Rb, mm(rX(al), rY(tw))), P2 = add(mv(R1, sub(bd[2], bd[1])), P1), eW = add(mv(R1, sub(K.eyeM, bd[2])), P2), d = nrm(sub(LW, eW)), dh = Math.hypot(d[0], d[2]) || 1e-6, elW = Math.atan2(d[1], dh) - (m.droop || 0);
        want = [d[0] / dh * Math.cos(elW), Math.sin(elW), d[2] / dh * Math.cos(elW)]; const wb = mvT(Rb, want), el = Math.atan2(wb[1], Math.hypot(wb[0], wb[2])), az = Math.atan2(-wb[0], -wb[2]);
        al = a0 + (cl(el - K.pf0 - (m.gape || 0), -1.2, .85) - a0) * lk; tw = (B.tw || 0) + cl(az * .45, -.5, .5) * lk; }
    const R1 = mm(Rb, mm(rX(al), mm(rY(tw), rZ((B.sway || 0) + (m.slump || 0) * .35)))), P2 = add(mv(R1, sub(bd[2], bd[1])), P1); let R2;
    if (want) { const fw0 = mv(R1, K.face); let wv = nrm(add(lerp(fw0, want, lk), [0, -.5 * wh, 0])); const c = dot(wv, fw0); if (c < .2) wv = nrm(add(scl(fw0, .2 - c), wv));
      R2 = mm(frameRot(K.face, K.faceUp, wv, add(mv(R1, K.faceUp), [0, .4, 0])), rZ((B.tilt || 0) + (m.loll || 0))); }
    else R2 = mm(R1, mm(rX(B.nod || 0), rZ(m.loll || 0)));
    return { R1, P1, R2, P2 }; }
  function faceNow(m) { const K = m.body.sk, B = m.B, e = m.rearE || 0, Rb = bodyR(B, e), Q = rider(m, K, Rb, add(B.c, [0, (B.bob || 0) + .12 * e, 0]), m.body.bd);
    m.headW = add(mv(Q.R2, sub(K.eyeM, m.body.bd[2])), Q.P2); m.faceW = add(mv(Q.R2, sub(K.faceC, m.body.bd[2])), Q.P2); m.faceF = mv(Q.R2, K.face); return m.faceW; }
  function rig(bd, p, x, y, z, yaw, sc, BM, m) {
    const K = restK(m.body), B = m.B, e = m.rearE || 0, Rb = bodyR(B, e), C0 = K.C0, Pc = add(B.c, [0, (B.bob || 0) + .12 * e, 0]), air = m.air || 0; m.Rb = Rb;
    const put = (b, R, piv, Pw) => { const t = sub(Pw, mv(R, piv)), o = b * 12; for (let i = 0; i < 9; i++) BM[o + i] = R[i]; BM[o + 9] = t[0]; BM[o + 10] = t[1]; BM[o + 11] = t[2]; };
    const W = q => add(mv(Rb, sub(q, C0)), Pc);
    put(0, Rb, C0, Pc);
    const Q = rider(m, K, Rb, Pc, bd); put(1, Q.R1, bd[1], Q.P1); put(2, Q.R2, bd[2], Q.P2);
    m.headW = add(mv(Q.R2, sub(K.eyeM, bd[2])), Q.P2); m.faceW = add(mv(Q.R2, sub(K.faceC, bd[2])), Q.P2); m.faceF = mv(Q.R2, K.face);
    const fwd = mv(rY(B.yaw + Math.PI), [0, 0, -1]);
    for (let i = 0; i < 8; i++) { const L = K.legs[i], S = W(L.S0), f = m.ft[i], pu = Math.max(B.poleUp || 0, air), dS = nrm([S[0] - Pc[0], 0, S[2] - Pc[2]]);
      const T = e && i < 4 ? add(f.p, scl(add(add(scl(dS, .5), scl(fwd, .3)), [0, 1, 0]), (i < 2 ? .8 : .25) * e)) : f.p;
      const po = i < 4 ? (B.poleOut || 0) * (1 - air) : 0, sd9 = (i & 1) ? -1 : 1, up1 = [dS[0] * .35, 1, dS[2] * .35], pole = add(lerp(add(mv(Rb, L.pole), [0, .3, 0]), po > .001 ? lerp(up1, add(scl(mv(Rb, [1, 0, 0]), sd9 * 1.15), [0, i < 2 ? .28 : .1, 0]), po) : up1, pu), [0, f.sw ? .9 * Math.sin(Math.PI * (f.s || 0)) : 0, 0]);
      const EC = ik2(S, T, L.l1, L.l2c, pole), E2 = EC[0], u = nrm(sub(E2, S)), fc = nrm(sub(EC[1], E2)); let n = crs(u, fc); n = len(n) < 1e-4 ? mv(Rb, L.nc0) : nrm(n);
      put(3 + 2 * i, frameRot(L.u0, L.nc0, u, n), L.S0, S); put(4 + 2 * i, frameRot(L.fc0, L.nc0, fc, n), L.E0, E2); }
    const Wr = rY(yaw + Math.PI); for (let i = 0; i < 9; i++) BM[19 * 12 + i] = Wr[i] * sc; BM[19 * 12 + 9] = x; BM[19 * 12 + 10] = y; BM[19 * 12 + 11] = z; hairStep(m, Q, x, y, z, Wr, sc);
  }
  const GT = { stride: 1.5, lift: .26, turnR: 1.2, ride: .07 };
  const NEAR9 = [.7, .7, .8, .8, .8, .8, .7, .7], JIT = [0, .035, -.03, .02, -.04, .03, .015, -.025], LIFTK = [1, .9, 1.1, .95, 1.05, .85, 1, 1.1];
  function gait(m, moved, dv, dt, o) { const K = m.body.sk, S = GT.stride, sp = moved / Math.max(dt, 1e-3), B = m.B, Rb = bodyR(B); o = o || {};
    m.gph = (m.gph || 0) + moved / S; m.vk = (m.vk || 0) + (cl(sp / 4, 0, 1) - (m.vk || 0)) * Math.min(1, dt * 5); const vk = m.vk, mv2 = moved > 1e-4, dir = mv2 ? nrm([dv[0], 0, dv[2]]) : [0, 0, 0];
    let land = -1, nsw = 0; for (const f of m.ft) if (f.sw) nsw++;
    for (let i = 0; i < 8; i++) { const L = K.legs[i], f = m.ft[i], kk = 1 - (1 - NEAR9[i]) * vk, w = frac(m.gph - L.grp * .5 + JIT[i]), late = w / .5; if (o.skip && o.skip(i)) continue;
      if (!f.sw) { let go = false, share = 1;
        if (mv2 && late < .6) { go = true; share = Math.max(.75, 1 - late); }
        else { const r = reachR(m, i, f.p, Rb), rn = r + (f.rr ? Math.max(0, r - f.rr) : 0)  ; f.rr = r; if (r > .95 && nsw < 6 || Math.max(r, rn) > .985) { go = true; share = .85; m.resteps = (m.resteps || 0) + 1; }
          else if (!mv2 && nsw < 2 && (m.still || 0) > .12) { const hm = home(m, i, null, kk); if (Math.hypot(f.p[0] - hm[0], f.p[2] - hm[2]) > .42) { go = true; share = .6; } } }
        if (go) { f.sw = true; f.from = f.p.slice(); f.s = 0; f.k = Math.max(.3, share); f.to = null; f.rr = 0; nsw++; } }
      if (f.sw) { f.s = Math.min(1, f.s + Math.max(moved / S / (.5 * f.k), dt / .2));
        const rem = (1 - f.s) * S * .5 * f.k; let to = home(m, i, scl(dir, rem + S * .25 * vk), kk); { const sh = add(add(mv(Rb, sub(L.S0, K.C0)), B.c), scl(dir, rem)), lim = (L.l1 + L.l2c) * .93; for (let q = 0; q < 3; q++) { const dq = len(sub(to, sh)); if (dq <= lim) break; const kq = lim / dq * .97; to = surf(m, sh[0] + (to[0] - sh[0]) * kq, sh[2] + (to[2] - sh[2]) * kq); } }
        if (o.land) { const c = E.cliffD(to[0], to[2]); if (c < .3) { const r = m.rim; to = surf(m, to[0] - r.o[0] * (.32 - c), to[2] - r.o[1] * (.32 - c)); } }
        if (f.to) { const hx = to[0] - f.to[0], hz = to[2] - f.to[2], hl = Math.hypot(hx, hz), lim = moved * 1.8 + dt * 2.5; if (f.s > .72) to = f.to; else { if (hl > lim) to = surf(m, f.to[0] + hx / hl * lim, f.to[2] + hz / hl * lim); if (Math.abs(to[1] - f.to[1]) > .1 + lim) to = f.to; } }   const s = f.s, e = s * s * s * (s * (s * 6 - 15) + 10), hop = GT.lift * LIFTK[i] * Math.sin(Math.PI * Math.pow(s, .85)) * (.45 + .55 * vk) * (f.again ? .3 : 1);
        f.to = to; f.p = add(lerp(f.from, to, e), [0, hop, 0]);
        if (f.s >= 1) { const rt = reachR(m, i, to, Rb); if ((f.again || 0) < 3 && (rt > .97 || rt < .15)) { f.again = (f.again || 0) + 1; f.from = to.slice(); f.s = 0; f.k = .8; f.to = null; m.resteps = (m.resteps || 0) + 1; }
          else { f.sw = false; f.p = to; f.again = 0; land = L.grp; } } } }
    m.still = mv2 ? 0 : (m.still || 0) + dt; return land; }
  function slap(m, grp, gain) { if (!F.audio || !F.audio.stepAt) return; const ft = m.def.feet, K = m.body.sk; let n = 0;
    for (let i = 0; i < 8; i++) { if (K.legs[i].grp !== grp || n >= 2) continue; if (i % 4 === 0 || i % 4 === 3 || n === 0) { const p = m.ft[i].p; F.audio.stepAt([p[0], p[1] + .05, p[2]], { weight: ft.weight, hits: ft.hits, spread: ft.spread, rate: ft.rate * rnd(.92, 1.1), gain: ft.gain * (gain || 1), ref: ft.ref }); n++; } } m.steps = (m.steps || 0) + 1; }
  const slap1 = (p, gain, w) => { if (F.audio && F.audio.stepAt) F.audio.stepAt([p[0], p[1] + .05, p[2]], { weight: w || .6, hits: 1, spread: .02, rate: rnd(1, 1.25), gain: gain || 1.6, ref: 10 }); };
  const lie = (x, z, yaw) => { const sy = Math.sin(yaw), cy = Math.cos(yaw); return [Math.atan(cl((gy(x + sy * 1.2, z + cy * 1.2) - gy(x - sy * 1.2, z - cy * 1.2)) / 2.4, -.9, .9)), Math.atan(cl((gy(x - cy * 1.1, z + sy * 1.1) - gy(x + cy * 1.1, z - sy * 1.1)) / 2.2, -.9, .9))]; };
  function rideGround(m, dt) { const B = m.B, K = m.body.sk, x = m.x, z = m.z, vk = m.vk || 0; let h = 0, n = 0; for (let i = 0; i < 8; i++) if (!m.ft[i].sw) { h += m.ft[i].p[1]; n++; } h = n ? h / n : gy(x, z);
    const g = gy(x, z), gp = m.gph || 0, u2 = frac(gp * 2), uneven = 1 + .25 * Math.sin(gp * 1.7), kk = Math.min(1, dt * 8), G = lie(x, z, m.yaw);
    B.sp = (B.sp || 0) + (G[0] - (B.sp || 0)) * kk; B.sr = (B.sr || 0) + (G[1] - (B.sr || 0)) * kk;
    const base = g + cl(h - g, -.2, .25) * .6 + (K.C0[1] - .06 - GT.ride * vk) * Math.cos(Math.max(Math.abs(B.sp), Math.abs(B.sr))); B.c = [x, (B.c && Math.abs(B.c[1] - base) < 1.6 ? B.c[1] + (base - B.c[1]) * Math.min(1, dt * 14) : base), z]; B.c[1] = Math.max(B.c[1], g + .39);
    const wild = m.state === 'chase' || m.state === 'scare' ? 1 : .6, gr = vk * .1 * wild * uneven * Math.sin(2 * Math.PI * gp); B.roll = B.sr + gr; B.pitch = B.sp + vk * .06 * wild * uneven * Math.sin(2 * Math.PI * gp + 1.1);
    B.bob = vk * uneven * (.034 * (.6 + .7 * wild) * Math.cos(2 * Math.PI * (u2 - .12)) - .012); B.yaw = m.yaw + vk * (.075 * Math.sin(gp * Math.PI * 2 + 1.3) + .03 * Math.sin(gp * 7.3)) * (wild === 1 ? 1 : .4);
    const r3 = Math.min(1, dt * 3.2); B.sway = (B.sway || 0) + (-1.4 * gr - (B.sway || 0)) * r3; B.rp = (B.rp || 0) + (-2.2 * B.bob - (B.rp || 0)) * r3; B.tw = (B.tw || 0) + (.07 * vk * Math.sin(2 * Math.PI * gp - 1.2) - (B.tw || 0)) * r3;
    B.lean = (B.lean || 0) + (.18 * vk - (B.lean || 0)) * Math.min(1, dt * 2); B.upr = .85; B.poleUp = 0; m.y = g; }
  const AM = { near: 3.5  , ready: 1.1  , fuse: [.2, .75]  , never: 6  ,
    deep: -2.95, up: -2.1  , close: 6, far: 19, farT: 4  , rearm: 4, scan: .12, crouch: .4   };
  const GL = { first: [1.2, 2], next: [4, 7], up: .38, hold: [.8, 1.4], down: .13, top: -1.74, look: .36, lookP: .5  , side: [.44, .92]  , d: [3, 13], drift: .55 };
  const readyH = (r, S) => { const e = eye(S), px = r.x + r.o[0] * .92, pz = r.z + r.o[1] * .92; let y = r.y + AM.up + 1.76; for (let q = 40; q > 6; q--) { const f = q / 41, x = e[0] + (px - e[0]) * f, z = e[2] + (pz - e[2]) * f; if (E.cliffD(x, z) < .02) continue; y = Math.min(y, e[1] + (gy(x, z) - .2 - e[1]) / f); } return Math.max(-5, y - r.y - 1.76); };
  function tellPlace(m) { const r = m.rim, B = m.B, t = m.ct, K = m.body.sk, g = m.gat || 0, k = m.hang || 0, rd = ss(0, 1, m.rdy || 0), hr = m.rdH === undefined ? AM.up - .3 : m.rdH, hd = Math.min(AM.deep, hr), h0 = hd + (hr - hd) * rd, sl = m.slide || 0,
      h = h0 + (GL.top - h0) * k - AM.crouch * ss(0, .85, g) + .015 * Math.sin(t * 1.9) * (1 - g), o = .62 - .1 * rd - .06 * g;
    B.c = [r.x + r.o[0] * o + r.t[0] * sl, r.y + h + K.C0[1], r.z + r.o[1] * o + r.t[1] * sl]; B.pitch = 1.27 - .08 * k + .06 * g; B.yaw = Math.atan2(-r.o[0], -r.o[1]); B.roll = .05 * Math.sin(t * 1.3 + .5) * (1 - g) + .12 * k * (m.glS || 0); B.bob = 0;
    B.sway = .1 * Math.sin(t * 1.7 - .6) * (1 - g); B.upr = -.4 + .3 * g; B.poleUp = 1; B.poleOut = 0; B.lean = 0; B.rp = 0; B.tw = 0; B.sp = 0; B.sr = 0; m.x = B.c[0]; m.z = B.c[2]; m.yaw = B.yaw; m.y = Math.min(gy(m.x, m.z), r.y + h); }
  const keepLow = (m, S, dt) => { const h = readyH(m.rim, S); m.rdH = m.rdH === undefined ? h : m.rdH + cl(h - m.rdH, -8 * dt, 1.5 * dt); };
  function holdAll(m) { for (let i = 0; i < 8; i++) { const q = faceHold(m, i); m.ft[i] = { p: q, from: q, sw: false }; } }
  function setRim(m, r, S) { if (m.rim && Math.abs(m.rim.a - r.a) < .02) return; m.rim = r; m.rdH = readyH(r, S); tellPlace(m); holdAll(m); }
  function pickGlimpse(m, S, X) { const side = m.rim.side, a = alongOf(side, S.x, S.z), R = m.def.ranges; let best = null; for (let k = 0; k < 26; k++) { const r = rimAt(side, a + (k & 1 ? -1 : 1) * rnd(1, 11)), d = Math.hypot(r.x - S.x, r.z - S.z); if (d < GL.d[0] || d > GL.d[1] || r.steep > .5 || Math.abs(r.a - m.spot.a) > R.along || !lipFree(r)) continue;
      const o = offView(S, [r.x, r.y + .2, r.z]), ao = Math.abs(o[0]); if (ao < GL.side[0] || ao > GL.side[1] || Math.abs(o[1]) > .62) continue; if (X.rise(eye(S), [r.x - r.o[0] * .1, r.y + .3, r.z - r.o[1] * .1]) || !X.clearLine(S.x, S.z, r.x - r.o[0] * .5, r.z - r.o[1] * .5)) continue;
      const c = d + ao * 3; if (!best || c < best.c) best = { r, c }; } return best && best.r; }
  const pebbles = (m, X, p, n) => { const r = m.rim; stones(m, p, [r.o[0], 0, r.o[1]], [r.t[0], 0, r.t[1]], n); X.play('knock', { at: p, gain: .5, rate: rnd(.9, 1.2), ref: 7 }); m.lures = (m.lures || 0) + 1; };
  function glimpse(m, S, X) { const r = pickGlimpse(m, S, X); m.glT = rnd(GL.next[0], GL.next[1]); if (!r) {   const q = m.rim; if (Math.random() < .5) pebbles(m, X, [q.x - q.o[0] * .25, q.y + .05, q.z - q.o[1] * .25], 1); m.glT = rnd(1.1, 1.8); return; }
    setRim(m, r, S); m.phase = 'glimpse'; m.gl = { t: 0, end: GL.up + rnd(GL.hold[0], GL.hold[1]), out: 0, i: Math.random() < .5 ? 0 : 1, lat: rnd(.45, .65) }; m.glS = Math.random() < .5 ? -1 : 1; m.glN = (m.glN || 0) + 1; M.log.push({ t: +M.t.toFixed(2), id: m.id, from: 'climb', to: 'glimpse', d: +Math.hypot(r.x - S.x, r.z - S.z).toFixed(1) }); }
  function glimpseStep(m, S, dt, X, c) { const q = m.gl, r = m.rim; q.t += dt; const o = offView(S, [r.x, r.y + .2, r.z]), seen = Math.abs(o[0]) < GL.look && Math.abs(o[1]) < GL.lookP;
    if (!q.out && (q.t > q.end || seen || c < 1.2)) { q.out = 1e-4; q.seen = seen; M.log.push({ t: +M.t.toFixed(2), id: m.id, from: 'glimpse', to: 'climb', d: +Math.hypot(r.x - S.x, r.z - S.z).toFixed(1), why: seen ? 'you look' : 'enough' }); pebbles(m, X, [r.x - r.o[0] * .25, r.y + .05, r.z - r.o[1] * .25], seen ? 3 : 2); X.play('wet', { at: [r.x, r.y, r.z], gain: .5, rate: 1.3, ref: 8 }); } else if (q.out) q.out += dt;
    m.hang = ss(0, GL.up, q.t) * (1 - ss(0, GL.down, q.out)); m.slide = (q.t - .7) * GL.drift * m.glS; tellPlace(m); holdAll(m);
    { const f = m.ft[q.i], sg = (q.i & 1) ? -1 : 1, rt = mv(rY(m.B.yaw + Math.PI), [1, 0, 0]), u = ss(.08, .34, q.t) * (1 - ss(0, .1, q.out)), g = surf(m, r.x - r.o[0] * .3 + rt[0] * sg * q.lat, r.z - r.o[1] * .3 + rt[2] * sg * q.lat), a = 1 - u, top = [r.x + r.o[0] * .2 + rt[0] * sg * q.lat, r.y + .5, r.z + r.o[1] * .2 + rt[2] * sg * q.lat], p0 = f.p;
      f.p = [a * a * p0[0] + 2 * a * u * top[0] + u * u * g[0], a * a * p0[1] + 2 * a * u * top[1] + u * u * g[1], a * a * p0[2] + 2 * a * u * top[2] + u * u * g[2]]; if (u > .98 && !q.said) { q.said = true; slap1(g, .8, .4); } }
    if (q.out > GL.down) { m.phase = 'climb'; m.hang = 0; m.slide = 0; tellPlace(m); holdAll(m); } }
  function stones(m, p, nn, ax, n) { const SG = M.signs; if (!SG || !SG.stonesAt || !Array.isArray(SG.list)) return; const n0 = SG.list.length; SG.stonesAt([p[0], p[1] - .15, p[2]], nn, ax, n); m.peb = (m.peb || []).concat(SG.list.slice(n0)); m.stonesN = (m.stonesN || 0) + SG.list.length - n0; }
  function cullStones(m) { if (!m.peb || !m.peb.length) return; for (const q of m.peb) if (q && q.p && q.rest < 6 && E.cliffD(q.p[0], q.p[2]) < .04) q.rest = 99; m.peb = m.peb.filter(q => q && q.rest < 6); }
  const dust = (p, n, sp) => { const SG = M.signs; if (SG && SG.dustAt) SG.dustAt(p, n, sp); };
  const LP = { gather: .3  , TV: .21  , g: 9.8, over: 1.2  , touch: 1.15  , stand: .66  , stance: .8, rr: [2.45, 2.3, 2.65, 2.15, 2.9, 3.2]  , lip: .15  , far: 4.4  ,
    hold: 1.4  , lock: .95  , swing: .2  , inView: .6, inViewP: .6  , rimView: .85  , seenMid: .34, seenMidP: .3  ,
    slap: [0, .035, .06, .085]  , reach: .13   };
  const LD = { T: .15, low: .41, v1: -4.2  , w: 10.2, k: 4.4, whip: [.05, .145, .17, .275]   };
  const whipAt = tl => ss(LD.whip[0], LD.whip[1], tl) * (1 - ss(LD.whip[2], LD.whip[3], tl)) - .16 * ss(LD.whip[3] - .03, LD.whip[3] + .05, tl) * (1 - ss(LD.whip[3] + .06, LD.whip[3] + .28, tl));
  function gap(x, z) { const L = F.land, C = L.CELL, cx = x / C | 0, cz = z / C | 0; let best = 9; for (let j = cz - 1; j <= cz + 1; j++) for (let i = cx - 1; i <= cx + 1; i++) { if (i < 0 || j < 0 || i >= L.NC || j >= L.NC) continue; const c = L.cell(i, j); if (!c) continue;
      for (const t of c.trees) { const tt = F.TREE_TYPES[t[5]], r = tt.k === 'young' ? (t[4] < .6 ? 0 : .12 * t[4]) : (tt.H * .0075 + .05) * t[4]; if (!r) continue; const d = Math.hypot(t[0] - x, t[2] - z) - r; if (d < best) best = d; }
      const rk = c.rocks; if (rk) for (let k = 0; k < rk.length; k += 3) { const d = Math.hypot(rk[k] - x, rk[k + 1] - z) - rk[k + 2]; if (d < best) best = d; } } return best; }
  function landOK(x, z, r) { const c = E.cliffD(x, z); if (!(E.inner && E.inner(x, z)) && (c < LP.lip || E.pen(x, z) > 0)) return false; for (const s of [1.3, -1.3]) if (E.cliffD(x + r.t[0] * s, z + r.t[1] * s) < c - .9) return false;
    if (Math.hypot(gy(x + 1, z) - gy(x - 1, z), gy(x, z + 1) - gy(x, z - 1)) > 1.3) return false; if (gap(x, z) < .85) return false; const k = Math.max(0, 4 - c); return !(F.roads && F.roads.blocked && F.roads.blocked(x - r.o[0] * k, z - r.o[1] * k, .8));   }
  function standOK(x, z) { const X = M.ctx; if (!X.walkable(x, z)) return false; if (Math.hypot(gy(x + 1, z) - gy(x - 1, z), gy(x, z + 1) - gy(x, z - 1)) > 1.3) return false;   for (let k = 0; k < 6; k++) if (!X.walkable(x + Math.cos(k * 1.0472) * LP.body, z + Math.sin(k * 1.0472) * LP.body)) return false;
    for (const d of [[1.6, 0], [-1.6, 0], [0, 1.6], [0, -1.6]]) if (E.cliffD(x + d[0], z + d[1]) < 1) return false;
    if (gap(x, z) < .85) return false; return !(F.roads && F.roads.blocked && F.roads.blocked(x, z, .8)); }
  function flightClear(x0, z0, x1, z1) { const X = M.ctx, dx = x1 - x0, dz = z1 - z0, l = Math.hypot(dx, dz) || 1, px = -dz / l * .3, pz = dx / l * .3; return X.clearLine(x0, z0, x1, z1) && X.clearLine(x0 + px, z0 + pz, x1 + px, z1 + pz) && X.clearLine(x0 - px, z0 - pz, x1 - px, z1 - pz); }
  function sightOK(S, x, z) { const X = M.ctx, dx = x - S.x, dz = z - S.z, l = Math.hypot(dx, dz) || 1, px = -dz / l * .18, pz = dx / l * .18; return X.clearLine(S.x, S.z, x, z) && X.clearLine(S.x + px, S.z + pz, x + px, z + pz) && X.clearLine(S.x - px, S.z - pz, x - px, z - pz) && !X.rise(eye(S), [x, gy(x, z) + 1.05, z]); }
  const DAS = (() => { const a = [0]; for (let k = 1; k <= 11; k++) a.push(k * .07, -k * .07); for (const v of [1, 1.3, 1.6, 1.9, 2.2, 2.5, 2.8, 3.1]) a.push(v, -v); return a; })();
  function pickPair(m, S, r1, any) { const side = m.rim.side, R = m.def.ranges; for (const da of DAS) { if (!any && Math.abs(da) > LP.inView) break; for (const rr of LP.rr) { const an = S.yaw + da, x = S.x + Math.sin(an) * rr, z = S.z + Math.cos(an) * rr, r0 = rimAt(side, alongOf(side, x, z)); if (E.cliffD(x, z) > 4.2 || !landOK(x, z, r0) || !sightOK(S, x, z)) continue; let b = null;
        for (const k of r1 ? [0] : [0, .7, -.7, 1.4, -1.4, 2.2, -2.2]) { const r = r1 || (k ? rimAt(side, r0.a + k) : r0), D = Math.hypot(x - r.x, z - r.z), o = Math.abs(offView(S, [r.x, r.y + .2, r.z])[0]); if (D > LP.far + (r1 ? .8 : 0) || (!r1 && (r.steep > .5 || !lipFree(r) || Math.abs(r.a - m.spot.a) > R.along)) || (!any && o > LP.rimView + (r1 ? .2 : 0))) continue;
          const thru = !flightClear(r.x - r.o[0] * .3, r.z - r.o[1] * .3, x, z), c = (any ? 0 : o * .8) + D * .2 + (thru ? .7 : 0); if (!b || c < b.c) b = { r, c, x, z, d: rr, thru, off: da }; }
        if (b) return b; } } return null; }
  function launch(m, S, X) { let sp = pickPair(m, S, m.rim, m.quiet); if (!sp && !m.quiet) { sp = pickPair(m, S, m.rim, true); m.quiet = !!sp; }   if (!sp) return false; const qk = m.quiet ? .4 : 1, r = m.rim, inw = [-r.o[0], -r.o[1]], B = m.B, lx = sp.x - r.x, lz = sp.z - r.z, ll = Math.hypot(lx, lz) || 1, s0 = Math.min(.55, ll * .3), hx = lx / ll, hz = lz / ll, rel = [r.x + hx * s0, 0, r.z + hz * s0];
    const D = Math.hypot(sp.x - rel[0], sp.z - rel[2]); rel[1] = Math.max(r.y, gy(rel[0], rel[2]), gy(rel[0] + hx, rel[2] + hz) - .3) + LP.over;
    m.lp = { t: 0, p0: B.c.slice(), yaw0: B.yaw, pitch0: B.pitch, rel, sp: [sp.x, sp.z], off: [sp.x - S.x, sp.z - S.z], lur: cl(.14 + .05 * D, .16, .3), Tf: cl(.115 + .025 * D, .13, .23), TV: LP.TV, D0: D, thru: !!sp.thru, n: 0, dn: 0, yawEnd: Math.atan2(S.x - sp.x, S.z - sp.z), wx: S.x, wz: S.z, inw };
    { const Rb = bodyR(B), K = m.body.sk; for (let i = 0; i < 8; i++) { const f = m.ft[i]; f.hold = true; f.sw = false; f.tgt = null; f.down = false; f.said = false; const rr = reachR(m, i, f.p, Rb); if (rr > .96 || rr < .17) { f.hold = false; f.q0 = add(mvT(Rb, sub(f.p, B.c)), K.C0); f.tq = 0; } } }
    m.lp.fold = .11; landing(m); m.phase = 'leap'; m.air = 0; m.aimK = 0; m.whip = 0; m.hunt = false; m.leaps = (m.leaps || 0) + 1;
    stones(m, [r.x, r.y, r.z], [r.o[0], 0, r.o[1]], [r.t[0], 0, r.t[1]], m.quiet ? 1 : 2); dust([r.x, r.y + .1, r.z], 3, .5); X.play('wet', { at: [r.x, r.y, r.z], gain: qk, rate: 1.25, ref: 9 }); if (F.audio && F.audio.stepAt) F.audio.stepAt([r.x, r.y, r.z], { weight: 1.1, hits: 2, spread: .04, gain: 1.8 * qk, ref: 10 });
    M.log.push({ t: +M.t.toFixed(2), id: m.id, from: 'gather', to: 'leap', d: +Math.hypot(m.x - S.x, m.z - S.z).toFixed(1), len: +D.toFixed(1), T: +(m.lp.TV + m.lp.Tf).toFixed(2), quiet: !!m.quiet, off: +(sp.off || 0).toFixed(2) }); return true; }
  function landing(m) { const lp = m.lp; let hx = lp.sp[0] - lp.rel[0], hz = lp.sp[1] - lp.rel[2]; const hl = Math.hypot(hx, hz) || 1; lp.dF = hl > .12 ? [hx / hl, hz / hl] : lp.inw;
    const tx = lp.sp[0] - lp.dF[0] * lp.lur, tz = lp.sp[1] - lp.dF[1] * lp.lur; lp.td = [tx, gy(tx, tz) + LP.touch, tz]; lp.D = Math.hypot(tx - lp.rel[0], tz - lp.rel[2]); lp.vh = lp.D / lp.Tf; lp.g = LP.g; for (let k = 3; k < 19; k++) { const u = k / 20, need = 2 * (gy(lp.rel[0] + (tx - lp.rel[0]) * u, lp.rel[2] + (tz - lp.rel[2]) * u) + .9 - lp.rel[1] - (lp.td[1] - lp.rel[1]) * u) / (lp.Tf * lp.Tf * u * (1 - u)); if (need > lp.g) lp.g = Math.min(42, need); }   lp.vy0 = (lp.td[1] - lp.rel[1]) / lp.Tf + lp.g * lp.Tf / 2; lp.vyE = lp.vy0 - lp.g * lp.Tf; lp.pE = cl(.55 * Math.atan2(lp.vyE, lp.vh) - .14, -.45, -.1); lp.yawF = Math.atan2(lp.dF[0], lp.dF[1]); const G = lie(lp.sp[0], lp.sp[1], lp.yawEnd); lp.gp = G[0]; lp.gr = G[1]; }
  function leapAt(m, t) { const lp = m.lp, TV = lp.TV, y0 = lp.rel[1], y1 = lp.td[1], hx = lp.td[0] - lp.rel[0], hz = lp.td[2] - lp.rel[2], el0 = cl(Math.atan2(lp.vy0, lp.vh), -.5, .5), yawA = lp.yaw0 + wrap(lp.yawF - lp.yaw0) * .6, pA = .52 + .4 * el0;
    if (t < TV) { const u = t / TV, h01 = u * u * (3 - 2 * u), h11 = u * u * u - u * u, w = u * u * u * u, g01 = w * w * (3 - 2 * w), g11 = (w * w * w - w * w) * TV / 4;
      return { c: [lp.p0[0] + (lp.rel[0] - lp.p0[0]) * g01 + g11 * hx / lp.Tf, lp.p0[1] + (y0 - lp.p0[1]) * h01 + h11 * TV * lp.vy0, lp.p0[2] + (lp.rel[2] - lp.p0[2]) * g01 + g11 * hz / lp.Tf], yaw: lp.yaw0 + wrap(yawA - lp.yaw0) * ss(.25, 1, u), pitch: lp.pitch0 + (pA - lp.pitch0) * ss(0, 1, u), u: u - 1, air: ss(.4, 1, u) }; }
    const u = Math.min(1, (t - TV) / lp.Tf);
    return { c: [lp.rel[0] + hx * u, y0 + (y1 - y0) * u + .5 * lp.g * lp.Tf * lp.Tf * u * (1 - u), lp.rel[2] + hz * u], yaw: yawA + wrap(lp.yawF - yawA) * ss(0, .3, u) + wrap(lp.yawEnd - lp.yawF) * ss(.45, .95, u), pitch: pA + (lp.pE - pA) * ss(0, 1, Math.pow(u, .8)), u, air: 1 }; }
  function landAt(m, tl) { const lp = m.lp, k = 1 - Math.exp(-tl / .07), x = lp.td[0] + lp.dF[0] * lp.lur * k, z = lp.td[2] + lp.dF[1] * lp.lur * k, g = gy(x, z), T = LD.T, u = tl / T, kS = ss(0, .2, tl), cT = Math.cos(Math.max(Math.abs(lp.gp), Math.abs(lp.gr))), st = LP.stand * cT; let h;
    if (u < 1) { const a = lp.vyE * T, b = LD.v1 * T, d = LD.low - LP.touch; h = LP.touch + a * u + (3 * d - 2 * a - b) * u * u + (a + b - 2 * d) * u * u * u; } else { const s = tl - T; h = st + (LD.low - st) * Math.exp(-LD.k * s) * (Math.cos(LD.w * s) + LD.k / LD.w * Math.sin(LD.w * s)); }
    return { c: [x, g + Math.max(.38, h), z], yaw: lp.yawEnd, pitch: lp.gp * kS + lp.pE * (1 - ss(.02, .24, tl)) - .1 * ss(0, T, tl) * (1 - ss(T, T + .2, tl)), roll: lp.gr * kS + lp.rs * .13 * ss(0, T * .8, tl) * (1 - ss(T, T + .3, tl)), sp: lp.gp * kS, sr: lp.gr * kS, air: 0 }; }
  const FLY = [[.1, .3, -1.35], [.16, .08, -1.12], [.14, -.12, 1.38], [.2, .04, 1.28], [.16, -.2, 1.42], [.12, -.02, 1.36], [.05, -.1, 1.45], [.1, -.22, 1.46]], TUCK = [[.34, .5, -.5], [.38, .42, -.3], [.3, -.5, .7], [.36, -.42, .6], [.26, -.5, .85], [.22, -.46, .8], [.12, -.45, .95], [.14, -.5, .9]];
  const airQ = (K, i, f) => { const S = K.legs[i].S0, sd = (i & 1) ? -1 : 1; return [S[0] + sd * f[0], S[1] + f[1], S[2] + f[2]]; };
  const flyQ = (K, i, q0, s) => { const a = airQ(K, i, TUCK[i]), b = airQ(K, i, FLY[i]), k = 1 - s; return add(add(scl(q0, k * k), scl(a, 2 * k * s)), scl(b, s * s)); };
  function landHold(m, i) { const lp = m.lp, K = m.body.sk, L = K.legs[i], R = mm(rY(lp.yawEnd + Math.PI), mm(rX(lp.gp), rZ(lp.gr))), k = LP.stance, q = add(mv(R, sub([L.S0[0] + (L.C0[0] - L.S0[0]) * k, 0, L.S0[2] + (L.C0[2] - L.S0[2]) * k], K.C0)), [lp.sp[0], 0, lp.sp[1]]), c = E.cliffD(q[0], q[2]), o = m.rim.o, d = c < .14 ? .14 - c + .05 * (i & 1) : 0; return surf(m, q[0] - o[0] * d, q[2] - o[1] * d); }
  function leapHands(m) { const lp = m.lp, K = m.body.sk, B = m.B, Rb = bodyR(B), t = lp.t, TV = lp.TV, td = TV + lp.Tf; let n = 0;
    for (let i = 0; i < 8; i++) { const f = m.ft[i]; if (f.down) continue;
      if (f.hold) { const rr = reachR(m, i, f.p, Rb); if (!(rr > .96 || rr < .17 || t > TV * (i >= 4 ? .4 : .7))) continue; f.hold = false; f.q0 = add(mvT(Rb, sub(f.p, B.c)), K.C0); f.tq = t; }
      const q = flyQ(K, i, f.q0, ss(0, 1, (t - f.tq) / lp.fold)); q[1] += .09 * Math.sin(t * 23 + i * 1.9); q[0] += .05 * Math.sin(t * 19 + i * 2.7); const pw = add(mv(Rb, sub(q, K.C0)), B.c), ta = td + LP.slap[i >> 1] + (i & 1) * .012, s = (t - (ta - LP.reach)) / LP.reach;
      if (s <= 0) { f.p = pw; continue; } if (!f.tgt) f.tgt = landHold(m, i);
      if (s >= 1) { f.p = f.tgt; f.down = true; f.from = f.p; n++; } else f.p = lerp(pw, f.tgt, Math.pow(s, 1.7)); }
    return n; }
  function retarget(m, S, dt) { const r9 = m.rim; const lp = m.lp, wx = S.x + lp.off[0], wz = S.z + lp.off[1], dx = wx - lp.sp[0], dz = wz - lp.sp[1], l = Math.hypot(dx, dz); if (l < .03) return;
    const st = Math.min(l, 8 * dt), x = lp.sp[0] + dx / l * st, z = lp.sp[1] + dz / l * st; if (!landOK(x, z, r9) || !sightOK(S, x, z)) return; lp.sp = [x, z]; lp.yawEnd = Math.atan2(S.x - x, S.z - z); landing(m); lp.n++; }
  function setBody(m, P) { const B = m.B; B.c = P.c; B.yaw = P.yaw; B.pitch = P.pitch; B.roll = P.roll || 0; B.sp = P.sp || 0; B.sr = P.sr || 0; B.bob = 0; B.sway = 0; B.lean = 0; B.rp = 0; B.tw = 0; B.upr = .85; B.poleUp = 0; m.air = P.air; m.x = P.c[0]; m.z = P.c[2]; m.yaw = P.yaw; m.y = gy(m.x, m.z); }
  function leapStep(m, S, dt, X) { const lp = m.lp, TV = lp.TV; lp.t += dt; const tf = lp.t - TV;
    if (tf < lp.Tf - .1) retarget(m, S, dt);
    if (tf >= lp.Tf) return touchdown(m, S, X); if (!m.knew && tf > 0 && inSight(m, S, X, m.headW, .8, .7, 3)) m.knew = true;
    setBody(m, leapAt(m, lp.t)); leapHands(m); m.lookW = eye(S); m.gapeT = m.quiet ? -.2 : .35 + .65 * cl(tf / lp.Tf, 0, 1); m.droopT = 0; lp.apex = Math.max(lp.apex || -1e9, m.B.c[1]); faceNow(m); }
  function touchdown(m, S, X) { const lp = m.lp, tl = lp.t - lp.TV - lp.Tf, R = m.def.ranges; lp.rs = Math.random() < .5 ? -1 : 1; setBody(m, landAt(m, tl)); lp.dn += leapHands(m); m.lookW = eye(S); m.whip = whipAt(tl); faceNow(m);
    const g = gy(lp.td[0], lp.td[2]), at = [lp.td[0], g + .2, lp.td[2]], d = Math.hypot(lp.sp[0] - S.x, lp.sp[1] - S.z), loud = !m.quiet && inSight(m, S, X, m.faceW, LP.inView, LP.inViewP, d); lp.landD = d; lp.landAt = M.t;
    M.log.push({ t: +M.t.toFixed(2), id: m.id, from: 'leap', to: 'land', d: +d.toFixed(1), len: +lp.D.toFixed(1), T: +(lp.TV + lp.Tf).toFixed(2), apex: +((lp.apex || lp.td[1]) - g).toFixed(2), moved: lp.n, quiet: !loud });
    m.giveC = Math.max(R.rimGive, E.cliffD(S.x, S.z) + 30);
    if (S.dead || S.fall) { m.scared = true; m.state = 'back'; m.ts = 0; m.phase = 'up'; return; }
    if (!loud) { if (m.state !== 'lurk') { M.log.push({ t: +M.t.toFixed(2), id: m.id, from: m.state, to: 'lurk', d: +d.toFixed(1), why: 'you do not see it' }); m.state = 'lurk'; m.ts = 0; } m.phase = 'stalk'; m.stT = 0; m.seenT = 0; m.breath = 1.6; m.gapeT = -.2; m.hunt = !m.quiet && !!m.knew;
      const hk = m.hunt ? 2 : 1; X.play('thud', { at, gain: .6 * hk, rate: .8, ref: 7 }); if (F.audio && F.audio.stepAt) F.audio.stepAt(at, { weight: 1.2, hits: 2, spread: .05, rate: .9, gain: 1.2 * hk, ref: 9 }); dust([lp.td[0], g + .1, lp.td[2]], 3, .6); return; }
    m.phase = 'land'; m.gape = Math.max(m.gape || 0, .9); m.gapeT = 1.25; m.scared = true; X.scare(m, S); m.yaw = lp.yawEnd; const fx = FX(); if (fx.flick !== undefined) { fx.flick = .28; fx.shake = Math.max(fx.shake || 0, .6); }   m.aimF = faceThen(m, .5); scareView(m, S);
    X.play('thud', { at, gain: 1.4, rate: .85, ref: 9 }); if (F.audio && F.audio.stepAt) F.audio.stepAt(at, { weight: 1.7, hits: 3, spread: .05, rate: .8, gain: 2.2, ref: 12 });
    dust([lp.td[0], g + .1, lp.td[2]], 6, .9); stones(m, [lp.td[0] + lp.dF[0] * .8, g + .2, lp.td[2] + lp.dF[1] * .8], [lp.dF[0], 0, lp.dF[1]], [-lp.dF[1], 0, lp.dF[0]], 3); }
  function faceThen(m, t) { const B0 = m.B, k = [m.rearE, m.whip, m.gape, m.lookK, m.lookS, m.headW, m.faceW, m.faceF, m.x, m.z, m.y, m.yaw, m.air]; m.B = Object.assign({}, B0); setBody(m, landAt(m, t)); m.rearE = 1; m.whip = 0; m.gape = 1.25; m.lookK = 1; m.lookS = m.lookW; const f = faceNow(m).slice(); m.B = B0;
    [m.rearE, m.whip, m.gape, m.lookK, m.lookS, m.headW, m.faceW, m.faceF, m.x, m.z, m.y, m.yaw, m.air] = k; return f; }
  function slam(m) { const lp = m.lp, q = m.B.c, g = gy(q[0], q[2]), at = [q[0], g + .15, q[2]], fx = FX(); fx.shake = Math.max(fx.shake || 0, 1.05); lp.sh = M.t; M.ctx.play('thud', { at, gain: 2.1, rate: .56, ref: 10 }); if (F.audio && F.audio.stepAt) F.audio.stepAt(at, { weight: 2.3, hits: 2, spread: .03, rate: .62, gain: 2.8, ref: 14 });
    dust([q[0], g + .1, q[2]], 8, 1.3); dust(m.ft[0].p, 2, .7); dust(m.ft[1].p, 2, .7); stones(m, [q[0], g + .2, q[2]], [lp.dF[0], 0, lp.dF[1]], [-lp.dF[1], 0, lp.dF[0]], 4); }
  function landStep(m, S, dt, X) { const lp = m.lp; if (!lp) return; lp.t += dt; const tl = lp.t - lp.TV - lp.Tf, k = m.phase === 'stalk' ? .55 : 1; setBody(m, landAt(m, tl)); m.whip = whipAt(tl); m.B.poleUp = .85 * (1 - ss(LD.T + .1, LD.T + .45, tl));
    if (!lp.hit && tl >= LD.T) { lp.hit = true; if (k === 1) slam(m); } if (lp.sh !== undefined) { const fx = FX(); fx.shake = Math.min(fx.shake || 0, .2 + .85 * Math.exp(-(M.t - lp.sh) / .1)); }
    const n = leapHands(m); if (n) { lp.dn += n; for (let i = 0; i < 8; i++) { const f = m.ft[i]; if (f.down && !f.said) { f.said = true; slap1(f.p, 1.7 * k, .65); if (i % 3 === 0) dust(f.p, 1, .15); } } }
    if (!lp.re && tl > 1.2 && m.phase === 'land') { lp.re = true; slap1(m.ft[0].p, 1.5, .6); slap1(m.ft[1].p, 1.5, .6); } }
  const viewF = m => { const f = m.faceW || m.headW; return m.aimF && m.state === 'scare' && m.phase === 'land' && f ? lerp(m.aimF, f, ss(.36, .6, m.ts)) : f; };
  function aimPoint(m) { const S = F.state, f = viewF(m); if (!S || !f) return [m.x, m.y + 1.1, m.z]; const e = eye(S), o = offView(S, f), k = m.aimK || 0, yw = S.yaw + cl(o[0], -LP.swing, LP.swing) * k, pt = S.pitch + cl(o[1], -LP.swing, LP.swing) * k, d = len(sub(f, e));
    return [e[0] + Math.sin(yw) * Math.cos(pt) * d, e[1] + Math.sin(pt) * d, e[2] + Math.cos(yw) * Math.cos(pt) * d]; }
  function scareView(m, S) { const fx = FX(), pu = m.def.punch; if (fx.push === undefined || !pu) return; if (m.ts <= 0) { m.zoomK = 0; m.zoomOff = false; } if (m.zoomOff) { const u = m.zoomT === undefined ? 1 : (M.t - m.zoomT) / .12; if (u >= 1) { m.zoomK = 0; fx.push = 0; } else { const e = Math.pow(1 - u, 2.2); fx.pushK = m.zoomK * e; m.aimK = e; fx.push = .9; } return; }
    const f = viewF(m), o = f ? offView(S, f) : [0, 0], zr = m.phase === 'land' ? ss(.09, .3, m.ts)   : ss(-.02, .12, m.ts), k = (m.aimK = Math.max(m.aimK || 0, ss(0, .18, m.ts))), cv = document.getElementById('c'), asp = cv && cv.height ? cv.width / cv.height : 1.78;
    const rx = Math.abs(o[0] - cl(o[0], -LP.swing, LP.swing) * k), ry = Math.abs(o[1] - cl(o[1], -LP.swing, LP.swing) * k), need = Math.max(2 * ry / .66  , 2 * Math.atan(Math.tan(Math.min(1.45, rx / .8)) / asp)) * 57.2958;
    if (m.ts >= LP.lock || rx > .8 || ry > .62) { m.zoomOff = true; if (F.monsterKit && F.monsterKit.zoomCut) { m.zoomT = undefined; m.zoomK = 0; fx.push = 0; } else m.zoomT = M.t; return; }
    m.zoomK = Math.max(m.zoomK || 0, cl(Math.min(pu.k, 1 - need / (S.fov || 62)), 0, pu.k) * zr); fx.pushK = m.zoomK; fx.push = .9; fx.at = pu.at; }
  function stalkStep(m, S, dt, X) { const R = m.def.ranges, d = Math.hypot(m.x - S.x, m.z - S.z), lp = m.lp, tl = lp ? lp.t + dt - lp.TV - lp.Tf : 9; m.stT = (m.stT || 0) + dt; m.lookW = eye(S); m.gapeT = -.2; m.droopT = 0;
    if (lp && tl < .6) landStep(m, S, dt, X);
    else { if (lp) { m.lp = null; m.gph = 0; m.vk = 0; m.still = 0; for (const f of m.ft) { f.sw = false; f.hold = false; } }
      if (m.hunt) { m.hunt = false; m.state = 'chase'; m.ts = 0; m.phase = 'up'; m.chaseT = 0; m.stuck = 0; m.seenT = 0; M.log.push({ t: +M.t.toFixed(2), id: m.id, from: 'stalk', to: 'chase', d: +d.toFixed(1), why: 'you saw it and turned away' }); X.play(m.def.voice, { at: [m.x, m.y + 1.2, m.z], gain: 1.15, ref: 12 }); return; }
      const x0 = m.x, z0 = m.z; if (d > 5) { const st = Math.min(d - 4.2, 3.4 * ss(5, 6.5, d) * dt), nx = m.x + (S.x - m.x) / d * st, nz = m.z + (S.z - m.z) / d * st; if (M.ctx.walkable(nx, nz) && gap(nx, nz) > .45) { m.x = nx; m.z = nz; } }
      m.yaw += wrap(Math.atan2(S.x - m.x, S.z - m.z) - m.yaw) * Math.min(1, dt * 3); const dv = [m.x - x0, 0, m.z - z0]; rideGround(m, dt); const land = gait(m, len(dv), dv, dt, { land: 1 }); if (land >= 0) slap(m, land, .5); }
    faceNow(m); m.breath = (m.breath === undefined ? 2 : m.breath) - dt; if (m.breath <= 0) { m.breath = rnd(2.4, 3.6); X.play('wet', { at: [m.x, m.y + 1, m.z], gain: .6, rate: rnd(.7, .9), ref: 7 }); }
    m.seenT = tl >= .25 && inSight(m, S, X, m.faceW, LP.seenMid, LP.seenMidP, d, 1) ? (m.seenT || 0) + dt : 0;
    if (m.seenT >= .12) { m.scared = true; m.phase = 'stand'; M.log.push({ t: +M.t.toFixed(2), id: m.id, from: 'stalk', to: 'seen', d: +d.toFixed(1), after: +m.stT.toFixed(1) }); if (m.lp) { m.lp = null; m.gph = 0; m.vk = 0; m.still = 0; for (const f of m.ft) { f.sw = false; f.hold = false; f.p = f.down || !f.tgt ? f.p : f.tgt; } }
      m.gape = .9; m.gapeT = 1.25; m.aimK = 0; X.scare(m, S); m.yaw = m.B.yaw; const fx = FX(); if (fx.flick !== undefined) { fx.flick = .28; fx.shake = Math.max(fx.shake || 0, .6); } scareView(m, S); return; }
    const cS = E.cliffD(S.x, S.z), gc = m.giveC || R.rimGive, why = S.fall ? 'you fell' : cS > gc && Math.hypot(S.x - m.rim.x, S.z - m.rim.z) > gc ? 'far from the rim' : m.stT > 30 ? 'you never looked' : null;
    if (why) { m.state = 'back'; m.ts = 0; m.phase = 'up'; m.chaseT = 0; if (m.lp) { m.lp = null; m.gph = 0; m.vk = 0; for (const f of m.ft) { f.sw = false; f.hold = false; } } M.log.push({ t: +M.t.toFixed(2), id: m.id, from: 'stalk', to: 'back', d: +d.toFixed(1), why }); } }
  const climbSpot = (name, side, a, menu, so, sd) => ({ name, side, a, menu, so: so || 8, sd: sd || 4, note: 'you start about 6 m from the edge; walk up to it (within 3.5 m) and look out: then it comes', at: () => { const p = E.pt(side, a, 0); return [p[0], p[1]]; },
    stand: (o, D) => { const p = E.pt(side, a + (so || 8) + (o || 0) * .15, -((sd || 4) + ((D || 17) - 17) * .25)); return [p[0], p[1]]; } });
  const CK = [{ t: 0, o: .7, h: -2.3, p: 1.3 }, { t: 1.4, o: .6, h: -1.75, p: 1.3 }, { t: 2.7, o: .55, h: -1.45, p: 1.18 }, { t: 3.6, o: .15, h: -.7, p: .7 }, { t: 4.4, o: -1.3, h: -.05, p: .05 }, { t: 4.9, o: -2.8, h: 0, p: 0 }], CLIMB_T = 4.9;
  function climbKey(t) { let i = 0; while (i < CK.length - 2 && t > CK[i + 1].t) i++; const a = CK[i], b = CK[i + 1], u = ss(0, 1, (t - a.t) / (b.t - a.t)); return { o: a.o + (b.o - a.o) * u, h: a.h + (b.h - a.h) * u, p: a.p + (b.p - a.p) * u }; }
  function climbPlace(m) { const r = m.rim, k = climbKey(m.ct), B = m.B; B.c = [r.x + r.o[0] * k.o, r.y + k.h + m.body.sk.C0[1], r.z + r.o[1] * k.o]; B.pitch = k.p; B.yaw = Math.atan2(-r.o[0], -r.o[1]); B.roll = .06 * Math.sin(m.ct * 2.3); B.bob = 0;
    B.sway = .12 * Math.sin(m.ct * 1.7 - .6) * ss(4.4, 2, m.ct); B.upr = -.4 + 1.25 * ss(1.8, 2.9, m.ct) + .15 * ss(4, 4.9, m.ct); B.poleUp = 1 - ss(3.4, 4.5, m.ct); B.lean = 0; B.rp = 0; B.tw = 0; B.sp = (B.sp || 0) * .9; B.sr = (B.sr || 0) * .9; m.x = B.c[0]; m.z = B.c[2]; m.yaw = B.yaw; m.y = Math.min(gy(m.x, m.z), r.y + k.h); }
  function pickRim(m, S) { const r0 = m.rim, R = m.def.ranges, side = r0.side, a = alongOf(side, S.x, S.z), c = E.cliffD(S.x, S.z), sg = Math.sin(S.yaw) * ALONG[side][0] + Math.cos(S.yaw) * ALONG[side][1] >= 0 ? 1 : -1; let fb = null;
    for (const k of (c < 6 ? [11, 13, 9, 15, 7, 17, 5, 20] : [6, 9, 11, 5, 13, 16, 4, 19, 22])) for (const sn of [sg, -sg]) { const r = rimAt(side, cl(a + sn * k, m.spot.a - R.along, m.spot.a + R.along)), d = Math.hypot(r.x - S.x, r.z - S.z); if (d < 4.5 || d > 25) continue; const bad = r.steep + (lipFree(r) ? 0 : 1); if (!fb || bad < fb.bad) { fb = r; fb.bad = bad; } if (bad < .5) return r; }
    return fb || rimAt(side, cl(a + sg * 6, m.spot.a - R.along, m.spot.a + R.along)); }
  const lipFree = r => gap(r.x - r.o[0] * .6, r.z - r.o[1] * .6) > 1;
  function nearRim(m, S) { const sp = m.spot, sg = sp.a - alongOf(sp.side, S.x, S.z) >= 0 ? 1 : -1; let fb = null; for (const k0 of [4, 3, 5, 2, 6, 1, 0, 7.5, -1.5, -3]) { const k = k0 * sg  , r = rimAt(sp.side, sp.a + k), bad = r.steep + (lipFree(r) ? 0 : 1); if (bad < .5) return r; if (!fb || bad < fb.bad) { fb = r; fb.bad = bad; } } return fb; }
  function offView(S, p) { const e = eye(S), vx = p[0] - e[0], vy = p[1] - e[1], vz = p[2] - e[2]; return [wrap(Math.atan2(vx, vz) - S.yaw), Math.atan2(vy, Math.hypot(vx, vz)) - S.pitch]; }
  function inSight(m, S, X, p, wy, wp, d, face) { const R = m.def.ranges, far = S.day ? R.seeDay : R.seeDark; if (!p || d > Math.min(R.look, far)) return false; const o = offView(S, p); if (Math.abs(o[0]) > wy || Math.abs(o[1]) > wp) return false;
    if (X.rise(eye(S), [p[0], p[1] + .1, p[2]])) return false; const mid = X.clearLine(S.x, S.z, p[0], p[2]); if (mid && !face) return true;
    const vx = p[0] - S.x, vz = p[2] - S.z, l = Math.hypot(vx, vz) || 1, w = face ? .12 : .35, px = -vz / l * w, pz = vx / l * w; if (face) return mid && X.clearLine(S.x + px, S.z + pz, p[0] + px, p[2] + pz) && X.clearLine(S.x - px, S.z - pz, p[0] - px, p[2] - pz);
    return X.clearLine(S.x + px, S.z + pz, p[0] + px, p[2] + pz) || X.clearLine(S.x - px, S.z - pz, p[0] - px, p[2] - pz); }
  function soft(m, dt, d) { m.sprT = (m.sprT || 0) + dt; const st = m.state, alert = st === 'noticed' || st === 'scare' || st === 'caught' || st === 'turn', still = !alert && st !== 'chase' && (m.vk || 0) < .2, pkg = false;
    if (st === 'scare' && (m.phase === 'land' || m.phase === 'stand')) m.rearE = (m.phase === 'land' ? ss(.2, .4, m.ts) : ss(.07, .25, m.ts)) * (1 - ss(.98, 1.2, m.ts)); else if (m.rearE > 0) m.rearE = Math.max(0, m.rearE - dt * 5);
    const far = d === undefined ? 1 : ss(4.5, 9, d), lt = pkg ? .16 * Math.sin(m.pk * 1.9 + .6) : still ? .42 + .1 * Math.sin(m.sprT * .37) : st === 'chase' ? (.06 + .16 * far) * Math.sin((m.gph || 0) * Math.PI) : 0;
    m.loll = (m.loll === undefined ? .5 : m.loll) + (lt - (m.loll || 0)) * (1 - Math.exp(-dt * (alert ? 28 : still ? 1.3 : 5))); m.slump = (m.slump === undefined ? .5 : m.slump) + ((pkg ? .12 : still ? .45 : 0) - (m.slump || 0)) * (1 - Math.exp(-dt * (alert ? 18 : pkg ? 3 : 1.1)));
    m.lookK = (m.lookK || 0) + ((m.lookW ? 1 : 0) - (m.lookK || 0)) * (1 - Math.exp(-dt * (alert ? 30 : pkg && m.pk < 1 ? 2.4 : 5))); if (m.lookW) m.lookS = st === 'noticed' && m.snap && m.lookS ? lerp(m.lookS, m.lookW, 1 - Math.exp(-dt * 42))   : alert || !m.lookS ? m.lookW.slice() : lerp(m.lookS, m.lookW, 1 - Math.exp(-dt * 6));
    const gt = m.gapeT || 0; m.gape = (m.gape || 0) + (gt - (m.gape || 0)) * (1 - Math.exp(-dt * (gt > (m.gape || 0) ? 14 : 3.5))); m.droop = (m.droop || 0) + ((m.droopT || 0) - (m.droop || 0)) * (1 - Math.exp(-dt * 4));
    m.rk = (m.rk || 0) + 1; }
  function notice(m, S, X) { m.noticed = true; m.knew = false; M.log.push({ t: +M.t.toFixed(2), id: m.id, from: m.state, to: 'noticed', d: +Math.hypot(m.x - S.x, m.z - S.z).toFixed(1), rim: +E.cliffD(S.x, S.z).toFixed(1) }); if (M.log.length > 400) M.log.shift(); m.state = 'noticed'; m.ts = 0; m.gat = 0; }
  function quit(m, S, why) { M.log.push({ t: +M.t.toFixed(2), id: m.id, from: m.phase, to: 'below', d: +Math.hypot(m.x - S.x, m.z - S.z).toFixed(1), why }); m.hidden = true; m.phase = 'wait'; m.state = 'lurk'; m.ts = 0; m.ct = 0; m.rearm = AM.rearm; m.lookW = null; m.gat = 0; m.hang = 0; m.slide = 0; m.noticed = false; m.lp = null; m.air = 0; m.quits = (m.quits || 0) + 1; }
  function runStep(m, S, v, dt, X, d, stop) { const x0 = m.x, z0 = m.z, cS = E.cliffD(S.x, S.z), cM = E.cliffD(m.x, m.z); v *= 1 + .12 * Math.sin((m.gph || 0) * Math.PI * 4 + .8); if (stop) v = Math.min(v, Math.max(0, (d - stop) / Math.max(dt, 1e-3)));
    if (cS < 3.4 && d < 9) {
      const dx = S.x - m.x, dz = S.z - m.z, l = Math.hypot(dx, dz) || 1, stp = Math.min(v * dt, Math.max(0, l - .8)); let nx = m.x + dx / l * stp, nz = m.z + dz / l * stp; const c = E.cliffD(nx, nz);
      if (c < 1) { const r = m.rim; nx -= r.o[0] * (1 - c); nz -= r.o[1] * (1 - c); } if (gap(nx, nz) > .3) { m.x = nx; m.z = nz; } m.y = gy(m.x, m.z); m.yaw += wrap(Math.atan2(dx, dz) - m.yaw) * Math.min(1, dt * 7); }
    else if (v > .01 && cM < 3) {
      const dx = S.x - m.x, dz = S.z - m.z, l = Math.hypot(dx, dz) || 1, stp = Math.min(v * dt, Math.max(0, l - .8)), o = m.rim.o; for (const an of [0, .5, -.5, 1, -1, 1.5, -1.5]) { const c = Math.cos(an), sn = Math.sin(an), ux = (dx * c + dz * sn) / l, uz = (dz * c - dx * sn) / l, nx = m.x + ux * stp, nz = m.z + uz * stp; if (ux * o[0] + uz * o[1] > .25 && cM < 1.2) continue; if (gap(nx, nz) < Math.min(.35, gap(m.x, m.z) + .001)) continue; m.x = nx; m.z = nz; break; }
      m.y = gy(m.x, m.z); m.yaw += wrap(Math.atan2(dx, dz) - m.yaw) * Math.min(1, dt * 7); }
    else if (v > .01) X.moveToward(m, S, v, dt);
    const dv = [m.x - x0, 0, m.z - z0]; rideGround(m, dt); const land = gait(m, len(dv), dv, dt, { land: 1 }); if (land >= 0 && d < 70) slap(m, land, 1.15); faceNow(m); }
  function letGo(m, S, why) { const d = Math.hypot(m.x - S.x, m.z - S.z); m.state = 'back'; m.ts = 0; m.gapeT = -.1; M.log.push({ t: +M.t.toFixed(2), id: m.id, from: 'chase', to: 'back', d: +d.toFixed(1), why, chase: +m.chaseT.toFixed(1), rim: +E.cliffD(S.x, S.z).toFixed(0) }); }
  M.define({
    id: 'spider0', name: 'Spider', body: { file: 'c_spider0.bin', tint: [1, 1, 1], des: 0, lift: 0, lay: { eye: 60, glow: 0 }   }, light: { strike: { side: 50, up: 8 }, chase: .6, near: [6, 12] }  , skin: SK, paint: b => { b.skinJob = skinDark(b); paint(b); }    , grime: false,
    voice: 'bride0', sounds: ['bride0', 'wet', 'sudden'], feet: { weight: .55, hits: 2, spread: .03, rate: 1.25, gain: 1.5, ref: 10 }  ,
    scale: 1, lodNear: 22, speed: 5.65, stride: GT.stride / 2, dread: .9, testDist: 25, scareHold: LP.hold, rig, detour: true  ,
    flash: .6, flashT: .35  , punch: { k: .66, at: aimPoint }  ,
    watchD: [17, 19, 15]  ,
    ranges: { trigger: 12, along: 45, look: 30, catch: 2.0, rimGive: 45, tireT: 10, tireD: 11, seeDark: 24  , seeDay: 60 }  ,
    spots: [climbSpot('cliff spur (north rim)', 'N', 2975, true, -6, 5.5), climbSpot('north rim by the old fence', 'N', 2100, true, -6, 5.5), climbSpot('west rim', 'W', 2400, true, 6, 5.5),
      climbSpot('north rim east', 'N', 1195, false), climbSpot('north rim far east', 'N', 3700, false), climbSpot('west rim south', 'W', 1500, false), climbSpot('west rim north', 'W', 3100, false), climbSpot('west rim far north', 'W', 700, false)],
    lookY: m => m.rim ? m.rim.y + .4 : m.y,
    home(m, S) { const p = m.spot.at(); m.hx = p[0]; m.hz = p[1]; m.rim = rimAt(m.spot.side, m.spot.a); m.phase = 'wait'; m.hidden = true; m.ct = 0; m.watch = 0; m.lookW = null; m.trunk = null; m.gat = 0; m.hang = 0; m.slide = 0; m.rdy = 0;
      m.B = { c: [m.rim.x, m.rim.y - 3, m.rim.z], yaw: Math.atan2(-m.rim.o[0], -m.rim.o[1]), pitch: 1.3, roll: 0, bob: 0, sway: 0 }; m.x = m.B.c[0]; m.z = m.B.c[2]; m.y = m.rim.y - 3; m.yaw = m.B.yaw; m.ft = m.ft || [];
      if (m.body) { restK(m.body); tellPlace(m); holdAll(m); } },
    reset(m) { m.hang = 0; m.slide = 0; m.rdy = 0; m.rdH = undefined; m.glT = 1.5; m.gl = null; m.glN = 0; m.inT = 0; m.nvT = 0; m.scanT = 0; m.pair = null; m.whip = 0; m.aimF = null; m.farT = 0; m.watchSet = false; m.rimSet = false; m.phase = 'wait'; m.ct = 0; m.gat = 0; m.landT = 0; m.gph = 0; m.vk = 0; m.watch = 0; m.rearm = 0; m.scared = false; m.noticed = false; m.rearE = 0; m.loll = .5; m.slump = .5; m.lookK = 0; m.lookS = null; m.gape = 0; m.gapeT = 0; m.droop = 0; m.droopT = 0; m.air = 0; m.lp = null; m.peb = []; m.still = 0; m.quiet = false; m.stT = 0; m.seenT = 0; m.zoomK = 0; m.aimK = 0; m.hunt = false; m.knew = false; m.zoomOff = false; },
    pose(m) { if (!m.hidden) paint(m.body); if ((m.state === 'turn' || m.state === 'caught') && m.B && Math.hypot(m.x - m.B.c[0], m.z - m.B.c[2]) > .2) { m.B.yaw = m.yaw; m.B.pitch = 0; m.B.c = [m.x, gy(m.x, m.z) + m.body.sk.C0[1], m.z]; plantAll(m); m.rk = (m.rk || 0) + 1; }
      { const S = F.state, d = S ? Math.hypot(m.x - S.x, m.z - S.z) - m.def.lodNear : 0; m.hairL = d < -1 ? 0 : d > 1 ? 1 : 2; }
      return { k: m.rk || 0 }; },
    states: {
      lurk(m, S, dt, X) { const R = m.def.ranges; let r = m.rim; if (m.hidden) paint(m.body, 1);
        if (m.phase === 'wait') { if (S.dead || S.fall) return; if (m.rearm > 0) { m.rearm -= dt; return; } const c = E.cliffD(S.x, S.z), a = alongOf(r.side, S.x, S.z), go = m.watch > 0 ? ((m.watch -= dt) <= 0) : (c < R.trigger && c > -.5 && Math.abs(a - m.spot.a) < R.along);
          if (!go) return; m.rim = m.watchSet ? (m.rimSet ? m.rim : nearRim(m, S)) : pickRim(m, S); m.watchSet = false; m.rimSet = false; r = m.rim;
          m.ct = 0; m.gat = 0; m.hang = 0; m.slide = 0; m.rdy = 0; m.phase = 'climb'; m.hidden = false; m.quiet = false; m.glT = rnd(GL.first[0], GL.first[1]); m.inT = 0; m.nvT = 0; m.farT = 0; m.scanT = 0; m.pair = null; m.fuse = rnd(AM.fuse[0], AM.fuse[1]); m.lookW = null; m.lookS = null; m.lookK = 0; m.gape = m.gapeT = 0; m.droop = m.droopT = 0; m.air = 0; m.whip = 0; m.lp = null; restK(m.body); m.rdH = readyH(r, S); tellPlace(m); holdAll(m);
          pebbles(m, X, [r.x - r.o[0] * .25, r.y + .05, r.z - r.o[1] * .25], 2); X.play('wet', { at: [r.x, r.y - .5, r.z], gain: .6, ref: 8 }); M.log.push({ t: +M.t.toFixed(2), id: m.id, from: 'wait', to: 'climb', d: +Math.hypot(r.x - S.x, r.z - S.z).toFixed(1) }); return; }
        soft(m, dt); if (m.phase === 'stalk') return stalkStep(m, S, dt, X); if (m.phase === 'leap') return leapStep(m, S, dt, X);
        if (S.dead || S.fall) return quit(m, S, 'you are gone');
        m.ct += dt; const c = E.cliffD(S.x, S.z), dL = Math.hypot(r.x - S.x, r.z - S.z); cullStones(m); m.lookW = null; if (m.phase === 'glimpse') { glimpseStep(m, S, dt, X, c); faceNow(m); return; }
        m.rdy = cl((m.rdy || 0) + dt * (c < AM.close ? 1.6 : -.8), 0, 1); keepLow(m, S, dt);
        if (m.phase === 'gather') { m.gt += dt; m.gat = Math.min(1, m.gt / LP.gather); tellPlace(m); faceNow(m); if (m.gt >= LP.gather && !launch(m, S, X)) { m.phase = 'climb'; m.gat = 0; m.quiet = false; m.landT = M.t + .5; } return; }
        tellPlace(m); if ((m.hkT = (m.hkT || 0) - dt) <= 0) { m.hkT = .25; holdAll(m); } faceNow(m);
        m.farT = c > AM.far || Math.abs(alongOf(r.side, S.x, S.z) - m.spot.a) > R.along + 8 ? m.farT + dt : 0; if (m.farT > AM.farT) return quit(m, S, 'you went away');
        m.scanT -= dt; if (m.scanT <= 0) { m.scanT = AM.scan; const on = c <= AM.near && c > -.3; m.pair = on && m.ct >= AM.ready && M.t >= (m.landT || 0) ? pickPair(m, S) : null; if (m.pair) setRim(m, m.pair.r, S); m.inT = m.pair ? m.inT + AM.scan : Math.max(0, m.inT - AM.scan * .5); m.nvT = on && !m.pair ? m.nvT + AM.scan : 0;
          if (m.pair && m.inT >= m.fuse) { m.rdy = 1; return notice(m, S, X); }
          if (m.nvT > AM.never) { const p = pickPair(m, S, null, true); m.nvT = AM.never - .6; if (p) { setRim(m, p.r, S); m.quiet = true; m.phase = 'gather'; m.gt = 0; M.log.push({ t: +M.t.toFixed(2), id: m.id, from: 'climb', to: 'gather', d: +dL.toFixed(1), why: 'you never look' }); return; } } }
        m.glT -= dt; if (m.glT <= 0 && !m.pair) { if (c > AM.near - .4) glimpse(m, S, X); else { pebbles(m, X, [r.x - r.o[0] * .2, r.y + .05, r.z - r.o[1] * .2], 1); m.glT = rnd(2, 3.5); } } },
      noticed(m, S, dt, X) { soft(m, dt); if (m.phase === 'leap') return leapStep(m, S, dt, X); if (S.dead || S.fall) return quit(m, S, 'you are gone');
        m.ct += dt; m.gat = Math.min(1, m.ts / LP.gather); m.lookW = m.gat > .7 ? eye(S) : null;   m.gapeT = .5 * m.gat; keepLow(m, S, dt); tellPlace(m); cullStones(m); faceNow(m);
        if (m.ts >= LP.gather && !launch(m, S, X)) { m.phase = 'climb'; m.landT = M.t + .3; m.state = 'lurk'; m.ts = 0; m.gat = 0; m.inT = 0; m.lookW = null; m.gapeT = 0; M.log.push({ t: +M.t.toFixed(2), id: m.id, from: 'noticed', to: 'lurk', d: +Math.hypot(m.x - S.x, m.z - S.z).toFixed(1), why: 'nowhere to land' }); } },
      scare(m, S, dt, X) { soft(m, dt); m.lookW = eye(S); m.gapeT = m.ts < 1 ? 1.25 : .5; m.droopT = 0;
        if (m.phase === 'land') landStep(m, S, dt, X); else if (m.phase === 'run') runStep(m, S, m.def.speed, dt, X, Math.hypot(m.x - S.x, m.z - S.z), 2.6); else { rideGround(m, dt); gait(m, 0, [0, 0, 0], dt, { land: 1, skip: i => i < 4 && (m.rearE || 0) > .02 }); }
        faceNow(m); scareView(m, S); cullStones(m);
        if (m.ts > (m.phase === 'run' ? .8 : m.def.scareHold)) { const on = m.phase === 'run'; m.phase = 'up'; m.state = 'chase'; m.ts = 0; m.chaseT = on ? 1 : 0; m.stuck = 0; m.still = 0; if (!on) { m.gph = 0; m.vk = 0; for (const f of m.ft) { f.sw = false; f.hold = false; } }
          M.log.push({ t: +M.t.toFixed(2), id: m.id, from: 'scare', to: 'chase', d: +Math.hypot(m.x - S.x, m.z - S.z).toFixed(1) }); X.play(m.def.voice, { at: [m.x, m.y + 1.2, m.z], gain: 1.15, ref: 12 }); } },
      chase(m, S, dt, X) { const R = m.def.ranges, d = Math.hypot(m.x - S.x, m.z - S.z); soft(m, dt, d); m.chaseT += dt; if (S.fall) return X.giveUp(m, S);
        const e = eye(S), near = ss(8.5, 4.5, d); m.lookW = e; m.droopT = .3 * (1 - near); m.gapeT = -.25 + .3 * near + 1.15 * ss(3.9, 2.5, d);
        if (d < R.catch) { m.gape = m.gapeT = 1.25; m.droop = 0; m.rk++; faceNow(m); return X.catchPlayer(m, S); }
        const cS = E.cliffD(S.x, S.z); runStep(m, S, m.def.speed * ss(0, .7, m.chaseT)  , dt, X, d);
        if (!m.scared) { m.seenT = d < 9 && m.chaseT > .3 && inSight(m, S, X, m.faceW, LP.seenMid, LP.seenMidP, d, 1) ? (m.seenT || 0) + dt : 0;
          if (m.seenT >= .1) { m.scared = true; m.phase = 'run'; m.aimK = 0; m.gape = .9; m.gapeT = 1.25; X.scare(m, S); const fx = FX(); if (fx.flick !== undefined) { fx.flick = .28; fx.shake = Math.max(fx.shake || 0, .6); } scareView(m, S); return; } }
        const gc = m.giveC || R.rimGive, why = cS > gc && Math.hypot(S.x - m.rim.x, S.z - m.rim.z) > gc && m.chaseT > 2.5 ? 'far from the rim' : m.chaseT > R.tireT && d > R.tireD ? 'tired' : m.stuck > 2.5 && (d > 7 || m.chaseT > 14) ? 'cannot reach you' : m.chaseT > 45 ? 'too long' : null; if (why) letGo(m, S, why); },
      back(m, S, dt, X) { const d = Math.hypot(m.x - S.x, m.z - S.z); soft(m, dt, d); m.lookW = eye(S); m.gapeT = -.1; m.droopT = 0; if (S.dead) return;
        if (m.phase !== 'down') { if (d < 6 && m.ts > 1.2 && !S.fall && m.scared) {   m.state = 'chase'; m.ts = 0; m.chaseT = 0; m.stuck = 0; M.log.push({ t: +M.t.toFixed(2), id: m.id, from: 'back', to: 'chase', d: +d.toFixed(1) }); return; }
          const r = m.rim, tx = r.x - r.o[0] * 2.8, tz = r.z - r.o[1] * 2.8, dx = tx - m.x, dz = tz - m.z, l = Math.hypot(dx, dz);
          if (l < .4 || m.ts > 25) { m.phase = 'down'; m.ct = CLIMB_T; m.lastC = null; m.downK = l < .4 ? 0 : 1; m.dn0 = m.B.c.slice(); m.dnT = 0; m.dnP = m.B.pitch || 0; return; }
          const st = Math.min(l, 3.6 * dt), x0 = m.x, z0 = m.z; { let nx = m.x + dx / l * st, nz = m.z + dz / l * st; if (gap(nx, nz) < .4) for (const an of [.9, -.9, 1.5, -1.5]) { const c = Math.cos(an), sn = Math.sin(an), qx = m.x + (dx * c - dz * sn) / l * st, qz = m.z + (dx * sn + dz * c) / l * st; if (gap(qx, qz) >= .4) { nx = qx; nz = qz; break; } } m.x = nx; m.z = nz; }   m.yaw += wrap(Math.atan2(S.x - m.x, S.z - m.z) - m.yaw) * Math.min(1, dt * 4);
          const dv = [m.x - x0, 0, m.z - z0]; rideGround(m, dt); const land = gait(m, len(dv), dv, dt, { land: 1 }); if (land >= 0 && d < 60) slap(m, land, .7); faceNow(m); return; }
        if (m.downK) { m.hidden = true; m.phase = 'wait'; M.log.push({ t: +M.t.toFixed(2), id: m.id, from: 'back', to: 'below', d: +d.toFixed(1) }); return X.giveUp(m, S); }
        const y0 = m.B.yaw, cA = (() => { const c = m.B.c.slice(); climbPlace(m); return sub(c, m.B.c); })(); if (!m.dnT) m.dnO = cA; m.dnT += dt; m.ct -= dt * 1.6 * ss(0, .5, m.dnT); climbPlace(m); const kd = 1 - ss(0, .45, m.dnT); m.B.c = add(m.B.c, scl(m.dnO, kd)); m.B.pitch += (m.dnP - m.B.pitch) * kd; m.x = m.B.c[0]; m.z = m.B.c[2];
        m.B.yaw = y0 + wrap(m.B.yaw - y0) * Math.min(1, dt * 5); m.yaw = m.B.yaw; const c0 = m.lastC || m.B.c, dv = sub(m.B.c, c0); m.lastC = m.B.c.slice();
        const land = gait(m, len([dv[0], 0, dv[2]]) + Math.abs(dv[1]) * .5, dv, dt); if (land >= 0 && d < 50) slap(m, land, .6); faceNow(m);
        if (m.ct <= 1.2) { m.hidden = true; m.phase = 'wait'; M.log.push({ t: +M.t.toFixed(2), id: m.id, from: 'back', to: 'below', d: +d.toFixed(1) }); X.giveUp(m, S); } }
    }
  });
  const goto0 = M.goto;
  M.goto = function (i, mode) { const r = goto0.call(M, i, mode), m = M.list[i]; if (!m || m.def.id !== 'spider0') return r;
    if (mode !== 'find') { m.watch = 2; m.watchSet = true; const S = F.state; if (m.body && S) {
        m.rim = nearRim(m, S); m.rimSet = true; m.ct = 0; m.gat = 0; m.hang = 0; m.rdy = 0; tellPlace(m); const q = m.rim; S.yaw = Math.atan2(q.x - S.x, q.z - S.z); S.pitch = Math.atan2(m.def.lookY(m) - (gy(S.x, S.z) + 1.7), Math.hypot(q.x - S.x, q.z - S.z)); if (S.safe) S.safe[2] = S.yaw; if (M.respawn) M.respawn[2] = S.yaw; } } return r; };
  { const def = M.defs.spider0, ROAM = M.spiderRoam = { on: true, near: 14  , take: AM.close * 2  , moves: 0 };
    const spot = { name: 'any cliff edge', side: 'N', a: 2000, menu: false, so: 8, sd: 4, at() { const p = E.pt(this.side, this.a, 0); return [p[0], p[1]]; }, stand() { const p = E.pt(this.side, this.a + 8, -4); return [p[0], p[1]]; } };
    const R = ROAM.m = { id: 'spider0_any', def, spot, body: null, x: 0, y: 0, z: 0, yaw: 0, state: 'lurk', ts: 0 }; M.list.push(R); def.spots.push(spot);
    for (const q of M.list) if (q.def === def && q !== R) q.rest = 1e12;
    const asleep = q => q.state === 'lurk' && (!q.placed || q.phase === 'wait');
    const sideAt = (x, z) => { const n = x > 290 ? E.dN(x, z) : 1e9, w = z > 290 && z < 3402 ? E.dW(x, z) : 1e9; return n <= w ? 'N' : 'W'; };
    const works = ROAM.works = (side, a) => [0, 5, -5, 9, -9, 13, -13].some(k => { const r = rimAt(side, a + k); return r.steep < .5 && lipFree(r) && !(F.roads && F.roads.blocked && F.roads.blocked(r.x - r.o[0] * 4, r.z - r.o[1] * 4, .8)); });
    const park = () => { R.hx = R.hz = -1e7; if (M.active === R) M.active = null; };
    let scanA = null, scanSide = '', scanOK = false;
    function follow(S) { if (!R.body || !asleep(R)) return; if (!ROAM.on || S.dead || S.fall || R.rest > M.t) return park();
      const c = E.cliffD(S.x, S.z); if (!(c < ROAM.near && c > -.5)) return park();
      const side = sideAt(S.x, S.z), a = alongOf(side, S.x, S.z); if (side !== scanSide || scanA === null || Math.abs(a - scanA) > 3) { scanSide = side; scanA = a; scanOK = works(side, a); }
      if (!scanOK) return park();
      if (!R.placed || spot.side !== side || Math.abs(spot.a - a) > 10 || R.hx < -1e6) { spot.side = side; spot.a = a; def.home(R, S); R.placed = true; ROAM.moves++; }
      const A = M.active; if (c >= ROAM.take) return; if (A && A !== R) { if (A.state !== 'lurk') return;
        if (A.def === def) { if (!asleep(A) || (A.spot.side === side && Math.abs(A.spot.a - a) < def.ranges.along + 8)) return; }
        else if ((A.phase && A.phase !== 'wait') || !(A.hidden || Math.hypot(A.x - S.x, A.z - S.z) > 45)) return;   }
      if (A !== R) { M.active = R; const p = E.pt(side, a, -18); if (!M.test || !M.respawn) { const yaw = side === 'N' ? 0 : Math.PI / 2, q = F.findClear ? F.findClear(p[0], p[1], yaw * 180 / Math.PI, 1.6, 4) : p; M.respawn = [q[0], q[1], yaw]; } } }
    const step0 = M.step; M.step = function (S, dt) { if (!M.off && M.ready) { try { follow(S); } catch (e) { M.err = 'spider roam: ' + e.message; } } return step0.apply(this, arguments); };
  }
  M.spider = { faceHold, rimAt, surf, climbKey, CLIMB_T, GT, AM, GL, LP, LD, whipAt, gait, rideGround, climbPlace, tellPlace, plantAll, restK, home, pickPair, pickGlimpse, landOK, setRim, pickRim, standOK, sightOK, flightClear, gap, hairStep, HR, leapAt, landAt, faceNow, reachR, bodyR, offView, inSight, aimPoint };
})();
