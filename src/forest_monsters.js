(function () {
  const F = window.FOREST, qs = new URLSearchParams(location.search);
  const M = F.monsters = { defs: {}, list: [], active: null, test: qs.get('test') === '1', off: qs.get('mon') === '0', dread: 0, log: [], ready: false, t: 0, err: null, respawn: null, lastScare: -999, debug: {} };
  const BASE = (document.currentScript && document.currentScript.src ? document.currentScript.src.replace(/src\/forest_monsters\.js.*$/, '') : '../');
  const cl = (x, a, b) => x < a ? a : x > b ? b : x, ss = (a, b, x) => { const t = cl((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, rnd = (a, b) => a + Math.random() * (b - a);
  const TY = { i1: Int8Array, u1: Uint8Array, i2: Int16Array, u2: Uint16Array, u4: Uint32Array, f4: Float32Array };
  async function fetchPack(url) {
    let r = await fetch(url).catch(() => null), b;
    if (r && r.ok) b = await r.arrayBuffer(); else { const t = await fetch(url + '.b64.txt'); if (!t.ok) throw new Error(url + ' ' + (r ? r.status : 'failed')); const s = atob((await t.text()).trim()), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); b = u.buffer; }
    const h = new Uint8Array(b, 0, 2);
    if (h[0] === 31 && h[1] === 139) { if (typeof DecompressionStream !== 'function') throw new Error('this browser cannot unpack the creature data (iOS 16.4 or newer is needed)'); b = await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(); }
    const n = new DataView(b).getUint32(0, true), m = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))), o = { meta: m };
    for (const k in m.arrays) { const [t, at, c] = m.arrays[k]; o[k] = new TY[t](b, 4 + n + at, c); } return o;
  }
  function buildLod(c, m, t, def) {
    const n0 = m.nv, q = c[t + 'p'], col = c[t + 'c'], bw = c[t + 'w'], ii = c[t + 'i'], eyes = def.body.eyes ? [c.meta.J.eyeR, c.meta.J.eyeL] : [], n = n0 + eyes.length * 6;
    const P = new Float32Array(n * 3), N = new Float32Array(n * 3), B = new Uint8Array(n * 2), W = new Float32Array(n), out = new Float32Array(n * 10), I = new Uint16Array(ii.length + eyes.length * 24);
    I.set(ii); const tint = def.body.tint || [1, 1, 1], des = def.body.des === undefined ? .5 : def.body.des, lift = def.body.lift || 0;
    for (let i = 0; i < n0; i++) { for (let k = 0; k < 3; k++) P[i * 3 + k] = m.lo[k] + q[i * 3 + k] * m.sc[k]; B[i * 2] = Math.min(159, bw[i * 3]); B[i * 2 + 1] = Math.min(159, bw[i * 3 + 1]); W[i] = bw[i * 3 + 2] / 255;
      const r = col[i * 4] / 255, g = col[i * 4 + 1] / 255, b = col[i * 4 + 2] / 255, ao = .45 + .55 * col[i * 4 + 3] / 255, l = (r + g + b) / 3, o = i * 10;
      out[o + 6] = Math.min(1, ((r + (l - r) * des) * tint[0] + lift) * ao); out[o + 7] = Math.min(1, ((g + (l - g) * des) * tint[1] + lift) * ao); out[o + 8] = 12; out[o + 9] = Math.min(1, ((b + (l - b) * des) * tint[2] + lift) * ao); }
    for (let i = 0; i < ii.length; i += 3) { const a = ii[i] * 3, b = ii[i + 1] * 3, d = ii[i + 2] * 3, ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[d] - P[a], vy = P[d + 1] - P[a + 1], vz = P[d + 2] - P[a + 2], nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
      for (const k of [a, b, d]) { N[k] += nx; N[k + 1] += ny; N[k + 2] += nz; } }
    for (let i = 0; i < n0; i++) { const a = i * 3, l = Math.hypot(N[a], N[a + 1], N[a + 2]) || 1; N[a] /= l; N[a + 1] /= l; N[a + 2] /= l; }
    const hz = def.hollowEyes && c.meta.J.eyeR ? Object.assign({ depth: .03, rx: .026, ry: .022, brow: .004, r: .014 }, def.hollowEyes === true ? {} : def.hollowEyes) : null, Fr = hz ? eyeFrame(c, P, N, n0) : null, P0 = hz ? P.slice(0, n0 * 3) : null;
    if (hz && t === 'n') { Fr.rim = hollowSink(c, { P }, n0, hz, Fr); normalsOf(P, N, ii, n0); }
    eyes.forEach((e, ei) => { const r = def.body.eyes.r || .03, v0 = n0 + ei * 6, D = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
      D.forEach((d, k) => { const a = (v0 + k) * 3, o = (v0 + k) * 10; P[a] = e[0] + d[0] * r; P[a + 1] = e[1] + d[1] * r; P[a + 2] = e[2] + (def.body.eyes.fwd || 0) + d[2] * r * .6; N[a] = d[0]; N[a + 1] = d[1]; N[a + 2] = d[2]; B[(v0 + k) * 2] = B[(v0 + k) * 2 + 1] = 2; out[o + 6] = .5; out[o + 7] = .5; out[o + 8] = 12; out[o + 9] = 2 + (def.body.eyes.glow || .3); });
      let k = ii.length + ei * 24; for (const [a, b, d] of [[0, 2, 4], [2, 1, 4], [1, 3, 4], [3, 0, 4], [2, 0, 5], [1, 2, 5], [3, 1, 5], [0, 3, 5]]) { I[k++] = v0 + a; I[k++] = v0 + b; I[k++] = v0 + d; } });
    if (hz && t === 'n') eyes.forEach((e, ei) => { const v0 = n0 + ei * 6, D = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]]; const hr = Fr.rim && Fr.rim.has(e) ? Fr.rim.get(e) : .015; D.forEach((d, k) => { const a = (v0 + k) * 3; for (let j = 0; j < 3; j++) P[a + j] = e[j] + Fr.f[j] * (hr - hz.depth + hz.r + .003) + d[j] * hz.r; }); });
    const lay = def.body.lay && c[t + 'l'], eyeIdx = lay ? [] : null; if (lay) for (let i = 0; i < n0; i++) if (lay[i] === def.body.lay.eye) { const o = i * 10; out[o + 6] = out[o + 7] = .5; out[o + 9] = 2; eyeIdx.push(i); }
    const Lb = { n, P, N, B, W, I, out, gl: null, key: '', eyeIdx }; grimePass(c, t, def, Lb, n0, ii, c[t + 'l'], Fr); if (hz) hollowShade(Lb, n0, hz, Fr, P0); if (def.neckChain) neckChain(Lb, n0, def.neckChain); if (def.neckSpline) neckSpline(c, t, Lb, n0, def, Fr);
    socketMark(Lb, c, def, n0); if (t === 'n') hqDet(Lb, c, def, n0, c[t + 'l']); return Lb;
  }
  function socketMark(Lb, c, def, n0) { const J = c.meta.J || {}, P = Lb.P, C = Lb.sockets = [], D = (i, e) => Math.hypot(P[i * 3] - e[0], P[i * 3 + 1] - e[1], P[i * 3 + 2] - e[2]); if (!J.eyeR || !J.eyeL) return;
    const sp = Math.hypot(J.eyeR[0] - J.eyeL[0], J.eyeR[1] - J.eyeL[1], J.eyeR[2] - J.eyeL[2]), r = def.body.eyes ? def.body.eyes.r || .03 : sp > .02 ? sp * .24 : .02; C.push([J.eyeR, r], [J.eyeL, r]);
    if (Lb.eyeIdx) for (const q of C) { let m = q[1]; for (const i of Lb.eyeIdx) { const d = D(i, q[0]); if (d < q[1] * 2.6) m = Math.max(m, d); } q[1] = m; }
    for (const [e, r] of C) for (let i = 0; i < n0; i++) { const s = 1 - ss(r * 1.02, r * 1.75 + .004, D(i, e)); if (s > 0) Lb.out[i * 10 + 8] = Math.max(Lb.out[i * 10 + 8], 12 + .9 * s); } }
  const GRIME0 = { cav: .45, ridge: .15, ao: .4, grime: .2, streak: .12, mud: .75, mudH: 0, mudK: .42, rag: .14, splash: .3, hands: .25, elbows: .15, knees: .25, toes: 0, palm: 0, belly: 0, face: .4, neck: 1,
    feet: [13, 14], legs: [9, 10, 11, 12], arms: [3, 4, 5, 6], handB: [7, 8], skip: [], mudCol: [.07, .066, .06], cakeCol: [.046, .044, .041], grimeCol: [.05, .056, .05], floor: .02 };
  const hash3 = (x, y, z) => { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 1274126177) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  function vnoise(x, y, z) { const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z), u = x - xi, v = y - yi, w = z - zi, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v), c = w * w * (3 - 2 * w);
    const h0 = hash3(xi, yi, zi), h1 = hash3(xi + 1, yi, zi), h2 = hash3(xi, yi + 1, zi), h3 = hash3(xi + 1, yi + 1, zi), h4 = hash3(xi, yi, zi + 1), h5 = hash3(xi + 1, yi, zi + 1), h6 = hash3(xi, yi + 1, zi + 1), h7 = hash3(xi + 1, yi + 1, zi + 1);
    const x0 = h0 + (h1 - h0) * a, x1 = h2 + (h3 - h2) * a, x2 = h4 + (h5 - h4) * a, x3 = h6 + (h7 - h6) * a;
    const y0 = x0 + (x1 - x0) * b, y1 = x2 + (x3 - x2) * b; return y0 + (y1 - y0) * c; }
  const fbm = (x, y, z) => .5 * vnoise(x, y, z) + .3 * vnoise(x * 2.03 + 5.1, y * 2.03, z * 2.03 + 1.7) + .2 * vnoise(x * 4.11 + 2.2, y * 4.11 + 3.3, z * 4.11);
  function weld(c, t, n0, ii, P, N) { const q = c[t + 'p'], id = new Int32Array(n0), HS = 1 << Math.ceil(Math.log2(n0 * 2 + 2)), tab = new Int32Array(HS).fill(-1); let U = 0;
    for (let i = 0; i < n0; i++) { const x = q[i * 3], y = q[i * 3 + 1], z = q[i * 3 + 2]; let hh = (Math.imul(x, 73856093) ^ Math.imul(y, 19349663) ^ Math.imul(z, 83492791)) & (HS - 1), u = -1;
      while (tab[hh] >= 0) { const j = tab[hh]; if (q[j * 3] === x && q[j * 3 + 1] === y && q[j * 3 + 2] === z) { u = id[j]; break; } hh = (hh + 1) & (HS - 1); } if (u < 0) { tab[hh] = i; u = U++; } id[i] = u; }
    const X = new Float32Array(U * 3), Nn = new Float32Array(U * 3), first = new Int32Array(U).fill(-1);
    for (let i = 0; i < n0; i++) { const u = id[i]; if (first[u] < 0) { first[u] = i; X[u * 3] = P[i * 3]; X[u * 3 + 1] = P[i * 3 + 1]; X[u * 3 + 2] = P[i * 3 + 2]; } Nn[u * 3] += N[i * 3]; Nn[u * 3 + 1] += N[i * 3 + 1]; Nn[u * 3 + 2] += N[i * 3 + 2]; }
    for (let u = 0; u < U; u++) { const l = Math.hypot(Nn[u * 3], Nn[u * 3 + 1], Nn[u * 3 + 2]) || 1; Nn[u * 3] /= l; Nn[u * 3 + 1] /= l; Nn[u * 3 + 2] /= l; }
    const off = new Int32Array(U + 1); for (let i = 0; i < ii.length; i += 3) for (let e = 0; e < 3; e++) { const a = id[ii[i + e]], b = id[ii[i + (e + 1) % 3]]; if (a !== b) { off[a + 1]++; off[b + 1]++; } }
    for (let u = 0; u < U; u++) off[u + 1] += off[u]; const adj = new Int32Array(off[U]), fill = off.slice(0, U);
    for (let i = 0; i < ii.length; i += 3) for (let e = 0; e < 3; e++) { const a = id[ii[i + e]], b = id[ii[i + (e + 1) % 3]]; if (a !== b) { adj[fill[a]++] = b; adj[fill[b]++] = a; } }
    const stamp = new Int32Array(U).fill(-1), off2 = new Int32Array(U + 1), adj2 = new Int32Array(adj.length); let w = 0;
    for (let u = 0; u < U; u++) { off2[u] = w; for (let j = off[u]; j < off[u + 1]; j++) { const v = adj[j]; if (stamp[v] !== u) { stamp[v] = u; adj2[w++] = v; } } } off2[U] = w;
    return { U, id, X, N: Nn, first, off: off2, adj: adj2 }; }
  function smoothF(W, A, k, dim) { const { U, off, adj } = W; let a = A.slice(), b = new Float32Array(A.length);
    for (let r = 0; r < k; r++) { if (dim === 3) for (let u = 0; u < U; u++) { const s0 = off[u], s1 = off[u + 1], n = s1 - s0, o = u * 3; if (!n) { b[o] = a[o]; b[o + 1] = a[o + 1]; b[o + 2] = a[o + 2]; continue; } let x = 0, y = 0, z = 0; for (let j = s0; j < s1; j++) { const q = adj[j] * 3; x += a[q]; y += a[q + 1]; z += a[q + 2]; } const h = 1 / n; b[o] = x * h; b[o + 1] = y * h; b[o + 2] = z * h; }
      else for (let u = 0; u < U; u++) { const s0 = off[u], s1 = off[u + 1], n = s1 - s0; if (!n) { b[u] = a[u]; continue; } let x = 0; for (let j = s0; j < s1; j++) x += a[adj[j]]; b[u] = x / n; }
      const tt = a; a = b; b = tt; }
    return a; }
  function pct(A, p) { const k = Math.max(1, A.length >> 11), s = new Float32Array(Math.ceil(A.length / k)); for (let i = 0, j = 0; i < A.length; i += k) s[j++] = Math.abs(A[i]); s.sort(); return s[Math.min(s.length - 1, s.length * p | 0)] || 1e-6; }
  function grimePass(c, t, def, Lb, n0, ii, lay, Fr) {
    const o = def.grime; if (o === false) return null; const T0 = performance.now(), G = Object.assign({}, GRIME0, o || {}), { P, N, B, out } = Lb, bd = c.meta.bd, J = c.meta.J, W = weld(c, t, n0, ii, P, N), { U, X } = W, Nn = W.N;
    const S1 = smoothF(W, X, 2, 3), S2 = smoothF(W, S1, 7, 3), d1 = new Float32Array(U), d2 = new Float32Array(U);
    for (let u = 0; u < U; u++) { const a = u * 3; d1[u] = (S1[a] - X[a]) * Nn[a] + (S1[a + 1] - X[a + 1]) * Nn[a + 1] + (S1[a + 2] - X[a + 2]) * Nn[a + 2]; d2[u] = (S2[a] - X[a]) * Nn[a] + (S2[a + 1] - X[a + 1]) * Nn[a + 1] + (S2[a + 2] - X[a + 2]) * Nn[a + 2]; }
    const m1 = smoothF(W, d1, 3, 1), m2 = smoothF(W, d2, 9, 1); for (let u = 0; u < U; u++) { d1[u] -= m1[u]; d2[u] -= m2[u]; }
    const p1 = pct(d1, .9), p2 = pct(d2, .9), cav = new Float32Array(U), eyeM0 = J.eyeR && J.eyeL ? [(J.eyeR[0] + J.eyeL[0]) / 2, (J.eyeR[1] + J.eyeL[1]) / 2, (J.eyeR[2] + J.eyeL[2]) / 2] : null, shY = Math.max(bd[3][1], bd[4][1]) + .08, NK = new Uint8Array(U);
    for (let u = 0; u < U; u++) { const b = B[W.first[u] * 2], a = u * 3; NK[u] = (b === 2 && eyeM0 && Math.hypot(X[a] - eyeM0[0], X[a + 1] - eyeM0[1], X[a + 2] - eyeM0[2]) > .2) || (b === 1 && X[a + 1] > shY) ? 1 : 0;
      cav[u] = (NK[u] ? G.neck : 1) * (.45 * d1[u] / p1 + .55 * d2[u] / p2); }
    let lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (let u = 0; u < U; u++) for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], X[u * 3 + k]); hi[k] = Math.max(hi[k], X[u * 3 + k]); }
    const cs = Math.max(.02, (hi[1] - lo[1]) / 130), nx = Math.ceil((hi[0] - lo[0]) / cs) + 3, ny = Math.ceil((hi[1] - lo[1]) / cs) + 3, nz = Math.ceil((hi[2] - lo[2]) / cs) + 3, vox = new Uint8Array(nx * ny * nz);
    const cell = (x, y, z) => { const i = Math.floor((x - lo[0]) / cs) + 1, j = Math.floor((y - lo[1]) / cs) + 1, k = Math.floor((z - lo[2]) / cs) + 1; return i < 0 || j < 0 || k < 0 || i >= nx || j >= ny || k >= nz ? -1 : (k * ny + j) * nx + i; };
    const WA = [1, 0, 0, .5, .5, 0, .333], WB = [0, 1, 0, .5, 0, .5, .333]; for (let i = 0; i < ii.length; i += 3) { const a = ii[i] * 3, b = ii[i + 1] * 3, d = ii[i + 2] * 3; for (let k = 0; k < 7; k++) { const wa = WA[k], wb = WB[k], wd = 1 - wa - wb, e = cell(P[a] * wa + P[b] * wb + P[d] * wd, P[a + 1] * wa + P[b + 1] * wb + P[d + 1] * wd, P[a + 2] * wa + P[b + 2] * wb + P[d + 2] * wd); if (e >= 0) vox[e] = 1; } }
    const DIR = []; for (let k = 0; k < 16; k++) { const y = 1 - 2 * (k + .5) / 16, r = Math.sqrt(1 - y * y), ph = k * 2.39996; DIR.push(Math.cos(ph) * r, y, Math.sin(ph) * r); }
    const ao = new Float32Array(U), steps = Math.round(.3 / (cs * .8)), st = cs * .8, ic = 1 / cs;
    for (let u = 0; u < U; u++) { const a = u * 3, n0x = Nn[a], n0y = Nn[a + 1], n0z = Nn[a + 2], sx = (X[a] + n0x * cs * 1.2 - lo[0]) * ic + 1, sy = (X[a + 1] + n0y * cs * 1.2 - lo[1]) * ic + 1, sz = (X[a + 2] + n0z * cs * 1.2 - lo[2]) * ic + 1; let acc = 0, ws = 0;
      for (let q = 0; q < 48; q += 3) { const dx = DIR[q], dy = DIR[q + 1], dz = DIR[q + 2], dd = dx * n0x + dy * n0y + dz * n0z; if (dd < .4) continue; ws += dd; const ex = dx * st * ic, ey = dy * st * ic, ez = dz * st * ic;
        for (let k = 1; k <= steps; k++) { const i = (sx + ex * k) | 0, j = (sy + ey * k) | 0, kk = (sz + ez * k) | 0; if (i < 0 || j < 0 || kk < 0 || i >= nx || j >= ny || kk >= nz) break; if (vox[(kk * ny + j) * nx + i]) { acc += dd * (1 - (k - 1) / steps); break; } } }
      ao[u] = ws ? acc / ws : 0; }
    const kneeY = (bd[11][1] + bd[12][1]) / 2, ankY = (bd[13][1] + bd[14][1]) / 2, mudTop = G.mudH || kneeY * G.mudK, eyeM = J.eyeR && J.eyeL ? [(J.eyeR[0] + J.eyeL[0]) / 2, (J.eyeR[1] + J.eyeL[1]) / 2, (J.eyeR[2] + J.eyeL[2]) / 2] : null;
    const inn = (A, b) => A.indexOf(b) >= 0, dist = (a, p) => Math.hypot(X[a] - p[0], X[a + 1] - p[1], X[a + 2] - p[2]), palm = [J.palmR, J.palmL].map(p => p ? nrm(p) : null);
    const grm = new Float32Array(U), dirt = new Float32Array(U), cake = new Float32Array(U), drip = new Float32Array(U), sv = new Float32Array(U), F13 = new Float32Array(U), FM = new Float32Array(U);
    for (let u = 0; u < U; u++) { const a = u * 3, x = X[a], y = X[a + 1], z = X[a + 2], i0 = W.first[u], b = B[i0 * 2], cp = cl(cav[u], 0, 1.4) / 1.4;
      sv[u] = vnoise(x * 26 + 3.7, y * 1.5, z * 26 - 1.3); drip[u] = cp * cp * (.4 + .6 * ao[u]) * (y > ankY + .3 ? 1 : 0);
      const f4 = fbm(x * 4 + 11, y * 4, z * 4), f13 = fbm(x * 13 + 7, y * 13, z * 13 + 2), v28 = vnoise(x * 28, y * 28 + 9, z * 28), blot = .6 * f4 + .4 * f13; F13[u] = f13; grm[u] = ss(.4, .72, blot + cp * .25 + ao[u] * .35 + NK[u] * (1 - G.neck) * .15);
      const arm = inn(G.arms, b) || inn(G.handB, b), fm = eyeM && b === 2 ? ss(.17, .09, dist(a, eyeM)) : 0; if (fm) grm[u] *= 1 - fm * (1 - G.face); FM[u] = fm;
      let m = 0; if (!arm && b !== 2) { const line = mudTop + (f4 - .5) * 2.4 * G.rag;
        m = ss(line + .05, line - .07, y); const sp = ss(.7, .82, v28) * ss(line + G.splash, line, y) * (1 - m); m = Math.max(m, sp * .85);
        cake[u] = (inn(G.feet, b) || y < ankY + .08) ? ss(ankY + .09, ankY - .02, y) * (.75 + .25 * v28) : 0; }
      for (let s = 0; s < 2; s++) { const sg = s;
        if (b === G.handB[s]) m = Math.max(m, G.hands * (.7 + .3 * f13) / Math.max(G.mud, .01));
        if (b === G.arms[2 + sg]) { const w = bd[G.handB[s]], e = bd[G.arms[2 + sg]], L = Math.hypot(w[0] - e[0], w[1] - e[1], w[2] - e[2]) || .2, d = dist(a, w) + (f13 - .5) * L * .6; m = Math.max(m, G.hands * ss(L * .8, L * .15, d) / Math.max(G.mud, .01)); }
        if (b === G.arms[sg] || b === G.arms[2 + sg]) m = Math.max(m, G.elbows * ss(.09, .035, dist(a, bd[G.arms[2 + sg]]) + (v28 - .5) * .04) / Math.max(G.mud, .01));
        if (inn(G.legs, b)) m = Math.max(m, G.knees * ss(.12, .045, dist(a, bd[G.legs[2 + sg]]) + (v28 - .5) * .05) * cl(.3 - 1.6 * Nn[a + 2], 0, 1) / Math.max(G.mud, .01));
        if (G.toes && J[s ? 'toeL' : 'toeR']) m = Math.max(m, G.toes * ss(.11, .04, dist(a, J[s ? 'toeL' : 'toeR'])) / Math.max(G.mud, .01));
        if (G.palm && b === G.handB[s] && palm[s]) m = Math.max(m, G.palm * ss(.1, .6, Nn[a] * palm[s][0] + Nn[a + 1] * palm[s][1] + Nn[a + 2] * palm[s][2]) / Math.max(G.mud, .01)); }
      if (G.belly && (b === 0 || b === 1)) m = Math.max(m, G.belly * ss(.25, .75, -Nn[a + 2]) * (.5 + .5 * ss(.35, .65, f4)) / Math.max(G.mud, .01));
      dirt[u] = Math.min(1, m); }
    const SL = []; if (G.streak > 0) for (let u = 0; u < U; u++) if (sv[u] >= .52) SL.push(u);
    if (G.streak > 0) for (let r = 0; r < 16; r++) for (let si = 0; si < SL.length; si++) { const u = SL[si]; { const y = X[u * 3 + 1]; let best = 0; for (let j = W.off[u]; j < W.off[u + 1]; j++) { const v = W.adj[j]; if (X[v * 3 + 1] > y + 1e-4 && drip[v] > best) best = drip[v]; } const g = best * (.9 + .08 * ss(.52, .8, sv[u])); if (g > drip[u]) drip[u] = g; } }
    const ridge = G.ridge, mc = G.mudCol, kc = G.cakeCol, gc = G.grimeCol, skip = G.skip.concat(def.body.lay ? [def.body.lay.eye] : []);
    const DD = def.dead ? deadFields(c, t, def, W, B, bd, J, cav, NK, Fr, P, N, n0) : null;
    for (let i = 0; i < n0; i++) { if (lay && skip.indexOf(lay[i]) >= 0) continue; const u = W.id[i], oo = i * 10, x = X[u * 3], y = X[u * 3 + 1], z = X[u * 3 + 2], cp = cl(cav[u], 0, 1.4) / 1.4, rp = cl(-cav[u], 0, 1.2) / 1.2;
      const sh = (1 - G.cav * cp) * (1 + ridge * rp) * (1 - G.ao * ao[u]), gk = Math.min(.85, G.grime * grm[u] + G.streak * Math.min(1, drip[u] * 1.6) * (1 - .5 * Math.abs(Nn[u * 3 + 1])) * (1 - FM[u] * (1 - G.face))), mk = Math.min(1, dirt[u] * G.mud), ck = Math.min(1, cake[u] * G.mud), lm = .65 + .7 * F13[u];
      const C0 = [out[oo + 6], out[oo + 7], out[oo + 9]], C = C0.slice();
      if (DD && (!lay || DD.D.lay.indexOf(lay[i]) >= 0)) { const o3 = u * 3, lv = DD.liv[u], dp = DD.dep[u], vn = DD.vein[u], D = DD.D; for (let k = 0; k < 3; k++) { let v = C0[k] * DD.mu[o3 + k]; v += (C0[k] * (D.livCol[k] + (D.livOld[k] - D.livCol[k]) * dp) - v) * lv; v += (C0[k] * D.veinCol[k] - v) * vn; C[k] = v; } }
      for (let k = 0; k < 3; k++) { let v = C[k] * sh; v += (gc[k] - v) * gk; v += (mc[k] * lm - v) * mk; v += (kc[k] * lm - v) * ck; C[k] = Math.min(1, Math.max(Math.min(G.floor, C0[k]), v)); }
      out[oo + 6] = C[0]; out[oo + 7] = C[1]; out[oo + 9] = C[2]; }
    const ms = performance.now() - T0; (M.debug.grime = M.debug.grime || {})[def.id + '.' + t] = +ms.toFixed(1); return { ms, U }; }
  const DEAD0 = { lay: [40], base: .88, blot: .14, warm: [1.07, 1, .9], cool: [.93, .96, 1.07], limb: .72, face: .46, faceR: [.165, .09], ear: [.3, .26, .34], lip: [.15, .12, .15], nose: [.36, .31, .37], hand: [.5, .45, .56], tip: [.24, .2, .28], tipR: [.02, .2], foot: [.4, .36, .45],
    liv: 1, livArm: .5, livLeg: .1, livCol: [.15, .1, .145], livOld: [.085, .06, .095], vein: .75, veinCol: [.09, .12, .1], bleach: 0, bleachCol: [1.32, 1.3, 1.24], leather: null };
  function deadFields(c, t, def, W, B, bd, J, cav, NK, Fr0, P, N, n0) { const D = Object.assign({}, DEAD0, def.dead), U = W.U, X = W.X, mu = new Float32Array(U * 3), liv = new Float32Array(U), dep = new Float32Array(U), vein = new Float32Array(U);
    const eyeM = J.eyeR && J.eyeL ? [(J.eyeR[0] + J.eyeL[0]) / 2, (J.eyeR[1] + J.eyeL[1]) / 2, (J.eyeR[2] + J.eyeL[2]) / 2] : null, Fr = eyeM ? (Fr0 || eyeFrame(c, P, N, n0)) : null, mouth = J.mouth || null, dist = (a, p) => Math.hypot(X[a] - p[0], X[a + 1] - p[1], X[a + 2] - p[2]);
    let nose = null; if (eyeM) { let best = -1e9; for (let u = 0; u < U; u++) { if (B[W.first[u] * 2] !== 2) continue; const a = u * 3, d = [X[a] - eyeM[0], X[a + 1] - eyeM[1], X[a + 2] - eyeM[2]], dn = -dot(d, Fr.up), fw = dot(d, Fr.f); if (Math.abs(dot(d, Fr.rt)) < .02 && dn > .005 && dn < .075 && fw > best) { best = fw; nose = [X[a], X[a + 1], X[a + 2]]; } } }
    const kneeY = (bd[11][1] + bd[12][1]) / 2, ankY = (bd[13][1] + bd[14][1]) / 2, hipY = (bd[9][1] + bd[10][1]) / 2, shY = Math.max(bd[3][1], bd[4][1]), to = (a, col, k) => { for (let j = 0; j < 3; j++) mu[a + j] += (col[j] - mu[a + j]) * k; };
    for (let u = 0; u < U; u++) { const a = u * 3, x = X[a], y = X[a + 1], z = X[a + 2], b = B[W.first[u] * 2], rp = cl(-cav[u], 0, 1.2) / 1.2, s = b >= 3 && b <= 14 ? (b - 3) & 1 : 0;
      const bl = fbm(x * 1.7 + 3.1, y * 1.3, z * 1.7 + 8.2), hv = fbm(x * 1.1 - 5, y * .9 + 2, z * 1.1), vk = D.base * (1 + D.blot * 3.2 * (bl - .5)), wk = ss(.36, .64, hv); for (let j = 0; j < 3; j++) mu[a + j] = vk * (D.cool[j] + (D.warm[j] - D.cool[j]) * wk) * (D.leather ? D.leather[j] : 1);
      const rag = (vnoise(x * 24 + 1.7, y * 24, z * 24 + 5.3) - .5) * .06;
      if (b >= 3 && b <= 8) { const sh = bd[3 + s], el = bd[5 + s], wr = bd[7 + s], La = Math.hypot(el[0] - sh[0], el[1] - sh[1], el[2] - sh[2]), Lf = Math.hypot(wr[0] - el[0], wr[1] - el[1], wr[2] - el[2]) || .3;
        const al = b < 5 ? Math.min(La, dist(a, sh)) : b < 7 ? La + Math.min(Lf, dist(a, el)) : La + Lf, lk = 1 + (D.limb - 1) * al / (La + Lf); for (let j = 0; j < 3; j++) mu[a + j] *= lk;
        if (b >= 7) { const dw = dist(a, wr); to(a, D.hand.map((v, j) => v + (D.tip[j] - v) * ss(D.tipR[0], D.tipR[1], dw)), 1); liv[u] = D.liv; dep[u] = .45 + .55 * ss(0, .18, dw); }
        else if (b >= 5) { const tt = dist(a, el) / Lf + rag / Lf; liv[u] = D.liv * ss(D.livArm - .03, D.livArm + .03, tt); dep[u] = .45 * ss(D.livArm, 1.05, tt); } }
      else if (b >= 9 && b <= 14) { const lk = 1 + (D.limb - 1) * cl((hipY - y) / (hipY - ankY), 0, 1), ey = kneeY + D.livLeg; for (let j = 0; j < 3; j++) mu[a + j] *= lk; if (b >= 13) to(a, D.foot, 1);
        liv[u] = D.liv * ss(ey + .012, ey - .012, y + rag); dep[u] = cl((ey - y) / (ey - ankY), 0, 1); }
      else if (b === 2 && eyeM) { const d = [x - eyeM[0], y - eyeM[1], z - eyeM[2]], dl = Math.hypot(d[0], d[1], d[2]), fk = ss(D.faceR[0], D.faceR[1], dl), rim = t === 'n' ? ss(.04, .4, rp) : .5  , fm = D.face + (1 - D.face) * rim; for (let j = 0; j < 3; j++) mu[a + j] *= 1 + (fm - 1) * fk;
        const sd = Math.abs(dot(d, Fr.rt)), fw = dot(d, Fr.f), uv = dot(d, Fr.up); if (fw < -.02 && fw > -.17 && Math.abs(uv) < .08) to(a, D.ear, ss(.072, .088, sd));
        if (mouth) to(a, D.lip, ss(.042, .018, dist(a, mouth))); if (nose) to(a, D.nose, ss(.03, .012, dist(a, nose))); }
      if (t === 'n' && D.vein > 0 && liv[u] < .5) {
        const rm = NK[u] ? 1 : (b === 3 || b === 4) ? ss(.36, .2, dist(a, bd[b])) : b === 1 ? ss(shY - .24, shY - .1, y) : (b === 9 || b === 10) ? ss(kneeY + .14, kneeY + .3, y) : 0;
        if (rm > 0) { let ax = null, ln; const LN = def.neckSpline && def.neckSpline.line;
          if (NK[u] && LN) { const k = cl(Math.floor((y - LN[0][0]) / .1 + 1e-9), 0, LN.length - 2), w = (y - LN[k][0]) / .1; ax = [LN[k][1] + (LN[k + 1][1] - LN[k][1]) * w, LN[k][2] + (LN[k + 1][2] - LN[k][2]) * w]; }
          else if (b === 9 || b === 10 || b === 3 || b === 4) { const p0 = bd[b], p1 = bd[b + 2], w = cl((p0[1] - y) / ((p0[1] - p1[1]) || 1), 0, 1); ax = [p0[0] + (p1[0] - p0[0]) * w, p0[2] + (p1[2] - p0[2]) * w]; }
          if (ax) { const th = Math.atan2(z - ax[1], x - ax[0]), w1 = 2.2 * (fbm(y * 1.1 + 3, b * 7.7, 1.5) - .5) + 1.1 * (vnoise(y * 3.7, b * 3.3, 9.1) - .5), w2 = 2.6 * (fbm(y * 1.6 - 4, b * 2.9 + 5, 6.2) - .5);
            ln = Math.max(ss(.9, .985, .5 + .5 * Math.cos(2 * (th - w1))), .7 * ss(.94, .99, .5 + .5 * Math.cos(3 * (th + 2.1 - w2)))) * ss(.28, .46, fbm(x * .9 + 7, y * .7, z * .9 - 3)); }
          else { const n1 = vnoise(x * 5 + 1.3, y * 1.8, z * 5 + 4.1), n2 = vnoise(x * 7.5 - 2, y * 3.1 + 5, z * 7.5); ln = Math.max(ss(.7, .92, 1 - Math.abs(2 * n1 - 1)), .75 * ss(.76, .94, 1 - Math.abs(2 * n2 - 1))) * ss(.4, .58, fbm(x * .9 + 7, y * .7, z * .9 - 3)); }
          vein[u] = ln * rm * D.vein; } }
      if (D.bleach > 0 && b !== 2 && (b < 7 || b > 8)) { const bm = ss(.6, .72, fbm(x * 2.3 + 11, y * 2.3 - 4, z * 2.3 + 2)) * D.bleach; if (bm > 0) { const g = (mu[a] + mu[a + 1] + mu[a + 2]) / 3; for (let j = 0; j < 3; j++) mu[a + j] += ((mu[a + j] * .4 + g * .6) * D.bleachCol[j] - mu[a + j]) * bm; } } }
    { let nv = 0, nl = 0, nk = 0; for (let u = 0; u < U; u++) { if (vein[u] > .2) nv++; if (liv[u] > .5) nl++; if (NK[u]) nk++; } (M.debug.dead = M.debug.dead || {})[def.id + '.' + t] = { points: U, vein: nv, livor: nl, neck: nk }; }
    return { D, mu, liv, dep, vein }; }
  function eyeFrame(c, P, N, n0) { const J = c.meta.J, mid = [(J.eyeR[0] + J.eyeL[0]) / 2, (J.eyeR[1] + J.eyeL[1]) / 2, (J.eyeR[2] + J.eyeL[2]) / 2]; let f = [0, 0, 0];
    for (let i = 0; i < n0; i++) { const a = i * 3; if (Math.hypot(P[a] - mid[0], P[a + 1] - mid[1], P[a + 2] - mid[2]) < .055) { f[0] += N[a]; f[1] += N[a + 1]; f[2] += N[a + 2]; } }
    f = nrm(f); const rt0 = sub(J.eyeR, J.eyeL), rt = nrm(sub(rt0, mul(f, dot(rt0, f)))), up = cross(rt, f); return { f, rt, up, E: [J.eyeR, J.eyeL] }; }
  function socketW(Fr, h, p) { let best = null; for (const E of Fr.E) { const dx = p[0] - E[0], dy = p[1] - E[1], dz = p[2] - E[2]; if (dx * dx + dy * dy + dz * dz > .0036) continue; const f = Fr.f, R = Fr.rt, Q = Fr.up, hh = dx * f[0] + dy * f[1] + dz * f[2]; if (hh < -.035 || hh > .04) continue;
      const vu = dx * Q[0] + dy * Q[1] + dz * Q[2], u = (dx * R[0] + dy * R[1] + dz * R[2]) / h.rx, v = vu / (vu > 0 ? h.ry : h.ry * .9), r = Math.hypot(u, v); if (r < 1.35 && (!best || r < best.r)) best = { r, v, hh, E }; } return best; }
  function hollowSink(c, Lb, n0, h, Fr) { const { P } = Lb, S = [], rim = new Map();
    for (let i = 0; i < n0; i++) { const a = i * 3, s = socketW(Fr, h, [P[a], P[a + 1], P[a + 2]]); if (!s) continue; S.push([i, s]); if (s.r > .95 && s.r < 1.15) { if (!rim.has(s.E)) rim.set(s.E, []); rim.get(s.E).push(s.hh); } }
    for (const [E, A] of rim) { A.sort((x, y) => x - y); rim.set(E, A[A.length >> 1]); }
    for (const [i, s] of S) { const a = i * 3, hr = rim.has(s.E) ? rim.get(s.E) : 0, w = ss(1.02, .72, s.r), tgt = hr - h.depth * Math.pow(Math.max(0, 1 - s.r * s.r), .6);
      let dd = (s.hh - tgt) * w; if (s.r > 1 && s.r < 1.3 && s.v > 0) dd -= h.brow * ss(1, 1.1, s.r) * ss(1.3, 1.12, s.r);
      P[a] -= Fr.f[0] * dd; P[a + 1] -= Fr.f[1] * dd; P[a + 2] -= Fr.f[2] * dd; }
    return rim; }
  function hollowShade(Lb, n0, h, Fr, P0) { const { out } = Lb; for (let i = 0; i < n0; i++) { const a = i * 3, s = socketW(Fr, h, [P0[a], P0[a + 1], P0[a + 2]]); if (!s) continue; const o = i * 10, k = ss(1, .5, s.r), bot = [.01, .011, .012];
      if (k > 0) { out[o + 6] += (bot[0] - out[o + 6]) * k; out[o + 7] += (bot[1] - out[o + 7]) * k; out[o + 9] += (bot[2] - out[o + 9]) * k; } else if (s.r < 1.25) { const l = 1 + .12 * ss(1.25, 1.05, s.r); out[o + 6] = Math.min(1, out[o + 6] * l); out[o + 7] = Math.min(1, out[o + 7] * l); out[o + 9] = Math.min(1, out[o + 9] * l); } } }
  function normalsOf(P, N, ii, n0) { N.fill(0, 0, n0 * 3); for (let i = 0; i < ii.length; i += 3) { const a = ii[i] * 3, b = ii[i + 1] * 3, d = ii[i + 2] * 3, ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[d] - P[a], vy = P[d + 1] - P[a + 1], vz = P[d + 2] - P[a + 2], nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
      for (const k of [a, b, d]) { N[k] += nx; N[k + 1] += ny; N[k + 2] += nz; } }
    for (let i = 0; i < n0; i++) { const a = i * 3, l = Math.hypot(N[a], N[a + 1], N[a + 2]) || 1; N[a] /= l; N[a + 1] /= l; N[a + 2] /= l; } }
  function neckChain(Lb, n0, C) { const { P, B, W } = Lb; let k = 0;
    for (let i = 0; i < n0; i++) { if (B[i * 2] !== 1) continue; const y = P[i * 3 + 1], two = W[i] > 0 && B[i * 2 + 1] === 2; if (y < C.y0 || Math.abs(P[i * 3] - (C.cx + (y - 2) * C.cxk)) > C.r || (W[i] > 0 && !two)) continue;
      if (two) { B[i * 2] = 17; k++; continue; } const w1 = ss(C.y0, C.y1, y), w2 = ss(C.y2, C.y3, y);
      if (w2 > 0) { B[i * 2] = 16; B[i * 2 + 1] = 17; W[i] = w2; } else if (w1 > 0) { B[i * 2] = 1; B[i * 2 + 1] = 16; W[i] = w1; } else continue; k++; }
    for (let i = 0; i < n0; i++) if (B[i * 2] === 2 && W[i] > 0 && B[i * 2 + 1] === 1 && P[i * 3 + 1] > C.y2) { B[i * 2 + 1] = 17; k++; }
    Lb.chain = k; }
  const NSN = 8, NS0 = 20;
  function neckSpline(c, t, Lb, n0, def, Fr) { const o = def.neckSpline, { P, N, B, W } = Lb, bw = c[t + 'w'], B2 = B.slice(), W2 = W.slice(), LN = o.line, yj = [];
    const cen = y => { const k = Math.max(0, Math.min(LN.length - 2, Math.floor((y - LN[0][0]) / .1 + 1e-9))), u = (y - LN[k][0]) / .1; return [LN[k][1] + (LN[k + 1][1] - LN[k][1]) * u, y, LN[k][2] + (LN[k + 1][2] - LN[k][2]) * u]; };
    for (let j = 0; j < NSN; j++) yj.push(o.j0 + j * o.dj); let k = 0;
    for (let i = 0; i < n0; i++) { const b = bw[i * 3], b2 = bw[i * 3 + 1], w = bw[i * 3 + 2], y = P[i * 3 + 1]; if (!(b === 1 || b === 2) || (w && b2 !== 1 && b2 !== 2) || y < o.y0) continue;
      if (y > o.y1) { if (b === 2 || b2 === 2) { B2[i * 2] = 2; B2[i * 2 + 1] = 2; W2[i] = 0; } continue; }
      const q = cen(y); if (Math.hypot(P[i * 3] - q[0], P[i * 3 + 2] - q[2]) > o.r) continue;
      if (y < yj[0]) { B2[i * 2] = 1; B2[i * 2 + 1] = NS0; W2[i] = ss(o.y0, yj[0], y); } else if (y >= yj[NSN - 1]) { B2[i * 2] = NS0 + NSN - 1; B2[i * 2 + 1] = 2; W2[i] = ss(yj[NSN - 1], o.y1, y); }
      else { const j = Math.min(NSN - 2, Math.floor((y - yj[0]) / o.dj)); B2[i * 2] = NS0 + j; B2[i * 2 + 1] = NS0 + j + 1; W2[i] = (y - yj[j]) / o.dj; } k++; }
    Lb.alt = { n: Lb.n, P, N, B: B2, W: W2, out: Lb.out, bound: k };
    if (c.nsK) return;
    const K = c.nsK = { yj, cj: [], F0: [], aj: [] }, fr = y => { const a = cen(y - .08), b = cen(y + .08), tt = nrm(sub(b, a)), u = nrm(sub([1, 0, 0], mul(tt, tt[0]))); return [u, cross(tt, u), tt]; };
    let acc = 0, py = o.yb, pc = cen(py); const arc = y => { while (py < y - 1e-9) { const ny = Math.min(y, py + .02), nc = cen(ny); acc += len(sub(nc, pc)); py = ny; pc = nc; } return acc; };
    K.cB = cen(o.yb); K.FB = fr(o.yb); for (let j = 0; j < NSN; j++) { K.aj.push(arc(yj[j])); K.cj.push(cen(yj[j])); K.F0.push(fr(yj[j])); } K.tot = arc(o.y1); K.cH = cen(o.y1); K.FH = fr(o.y1);
    const J = c.meta.J, Fc = Fr || eyeFrame(c, P, N, n0); K.e0 = [(J.eyeR[0] + J.eyeL[0]) / 2, (J.eyeR[1] + J.eyeL[1]) / 2, (J.eyeR[2] + J.eyeL[2]) / 2]; K.face = [Fc.rt, Fc.up, Fc.f]; }
  function neckReach(BM, m, q) { const K = m.body.nsK, R1 = BM.slice(12, 21), T1 = BM.slice(21, 24), xr = (R, v) => [R[0] * v[0] + R[1] * v[1] + R[2] * v[2], R[3] * v[0] + R[4] * v[1] + R[5] * v[2], R[6] * v[0] + R[7] * v[1] + R[8] * v[2]], xp = (R, T, v) => { const a = xr(R, v); return [a[0] + T[0], a[1] + T[1], a[2] + T[2]]; };
    let f = nrm(sub(q.look, q.e)), rt = cross(f, [0, 1, 0]); if (len(rt) < .05) rt = cross(f, [0, 0, 1]); rt = nrm(rt); let up = cross(rt, f), E = q.e; { const c = Math.cos(q.roll || 0), s = Math.sin(q.roll || 0), a = add(mul(rt, c), mul(up, s)); up = sub(mul(up, c), mul(rt, s)); rt = a; }
    const k = q.k === undefined ? 1 : q.k, w = q.w === undefined ? 1 : q.w;
    if (k < 1) { const r0 = nrm(xr(R1, K.face[0])), f0 = nrm(xr(R1, K.face[2])), E0 = xp(R1, T1, K.e0); f = nrm(add(mul(f0, 1 - k), mul(f, k))); rt = add(mul(r0, 1 - k), mul(rt, k)); rt = nrm(sub(rt, mul(f, dot(rt, f)))); up = cross(rt, f); E = add(mul(E0, 1 - k), mul(E, k)); }
    const RH = new Array(9); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) RH[i * 3 + j] = rt[i] * K.face[0][j] + up[i] * K.face[1][j] + f[i] * K.face[2][j];
    const eR = xr(RH, K.e0), TH = [E[0] - eR[0], E[1] - eR[1], E[2] - eR[2]], CH = xp(RH, TH, K.cH), tH = nrm(xr(RH, K.FH[2])), Cb = xp(R1, T1, K.cB), tB = nrm(xr(R1, K.FB[2])), AR = q.arch || [0, 0, 0];
    const ch = len(sub(CH, Cb)), want = Math.max(K.tot * .96, ch * 1.05), bz = (h, u) => { const a = 1 - u, b0 = a * a * a, b1 = 3 * a * a * u, b2 = 3 * a * u * u, b3 = u * u * u, p = [0, 0, 0]; for (let i = 0; i < 3; i++) p[i] = b0 * Cb[i] + b1 * (Cb[i] + tB[i] * h + AR[i]) + b2 * (CH[i] - tH[i] * h + AR[i]) + b3 * CH[i]; return p; };
    const lenOf = h => { let L = 0, p = Cb; for (let i = 1; i <= 12; i++) { const n = bz(h, i / 12); L += len(sub(n, p)); p = n; } return L; };
    let lo = ch * .2, hi = ch * .2 + 3; for (let i = 0; i < 7; i++) { const mid = (lo + hi) / 2; if (lenOf(mid) < want) lo = mid; else hi = mid; }
    const h = (lo + hi) / 2, NSM = 24, PT = [Cb], AL = [0]; for (let i = 1; i <= NSM; i++) { PT.push(bz(h, i / NSM)); AL.push(AL[i - 1] + len(sub(PT[i], PT[i - 1]))); }
    const s = AL[NSM] / K.tot, th = cl(Math.pow(s, -.4), .7, 1.05), FR = []; let U = nrm(xr(R1, K.FB[0])), seg = 0;
    for (let j = 0; j < NSN; j++) { const a = K.aj[j] * s; while (seg < NSM - 1 && AL[seg + 1] < a) seg++; const u = cl((a - AL[seg]) / ((AL[seg + 1] - AL[seg]) || 1), 0, 1), T = nrm(sub(PT[seg + 1], PT[seg])); U = nrm(sub(U, mul(T, dot(U, T)))); FR.push([add(mul(PT[seg], 1 - u), mul(PT[seg + 1], u)), T, U]); }
    const Ue = nrm(sub(U, mul(tH, dot(U, tH)))), UH = nrm(xr(RH, K.FH[0])), ph = Math.atan2(dot(cross(Ue, UH), tH), dot(Ue, UH));
    for (let j = 0; j < NSN; j++) { const C = FR[j][0], T = FR[j][1], U0 = FR[j][2], a = ph * K.aj[j] / K.tot, V0 = cross(T, U0), c = Math.cos(a), si = Math.sin(a), Uj = add(mul(U0, c), mul(V0, si)), Vj = sub(mul(V0, c), mul(U0, si)), F0 = K.F0[j], o = (NS0 + j) * 12, cj = K.cj[j];
      for (let i = 0; i < 3; i++) for (let jj = 0; jj < 3; jj++) BM[o + i * 3 + jj] = th * (Uj[i] * F0[0][jj] + Vj[i] * F0[1][jj]) + T[i] * F0[2][jj];
      for (let i = 0; i < 3; i++) BM[o + 9 + i] = C[i] - (BM[o + i * 3] * cj[0] + BM[o + i * 3 + 1] * cj[1] + BM[o + i * 3 + 2] * cj[2]);
      if (w < 1) { for (let i = 0; i < 9; i++) BM[o + i] = R1[i] + (BM[o + i] - R1[i]) * w; for (let i = 0; i < 3; i++) BM[o + 9 + i] = T1[i] + (BM[o + 9 + i] - T1[i]) * w; } }
    for (const b of [2, 15]) { const o = b * 12; for (let i = 0; i < 9; i++) BM[o + i] = RH[i]; BM[o + 9] = TH[0]; BM[o + 10] = TH[1]; BM[o + 11] = TH[2]; }
    m.neckS = s; }
  const rotX = a => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }, rotY = a => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }, rotZ = a => { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; };
  const m3 = (a, b) => { const o = new Array(9); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) o[i * 3 + j] = a[i * 3] * b[j] + a[i * 3 + 1] * b[3 + j] + a[i * 3 + 2] * b[6 + j]; return o; };
  function joint(BM, child, parent, piv, R) { const p = parent * 12, c = child * 12, tx = piv[0] - (R[0] * piv[0] + R[1] * piv[1] + R[2] * piv[2]), ty = piv[1] - (R[3] * piv[0] + R[4] * piv[1] + R[5] * piv[2]), tz = piv[2] - (R[6] * piv[0] + R[7] * piv[1] + R[8] * piv[2]);
    const A = BM.slice(p, p + 12); for (let i = 0; i < 3; i++) { for (let j = 0; j < 3; j++) BM[c + i * 3 + j] = A[i * 3] * R[j] + A[i * 3 + 1] * R[3 + j] + A[i * 3 + 2] * R[6 + j]; BM[c + 9 + i] = A[i * 3] * tx + A[i * 3 + 1] * ty + A[i * 3 + 2] * tz + A[9 + i]; } }
  const ID = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  function jointRT(BM, child, parent, R, t) { const p = parent * 12, c = child * 12, A = BM.slice(p, p + 12);
    for (let i = 0; i < 3; i++) { for (let j = 0; j < 3; j++) BM[c + i * 3 + j] = A[i * 3] * R[j] + A[i * 3 + 1] * R[3 + j] + A[i * 3 + 2] * R[6 + j]; BM[c + 9 + i] = A[i * 3] * t[0] + A[i * 3 + 1] * t[1] + A[i * 3 + 2] * t[2] + A[9 + i]; } }
  function joint2(BM, child, parent, pa, Ra, pb, Rb) { const q = [pb[0] - (Rb[0] * pb[0] + Rb[1] * pb[1] + Rb[2] * pb[2]) - pa[0], pb[1] - (Rb[3] * pb[0] + Rb[4] * pb[1] + Rb[5] * pb[2]) - pa[1], pb[2] - (Rb[6] * pb[0] + Rb[7] * pb[1] + Rb[8] * pb[2]) - pa[2]];
    jointRT(BM, child, parent, m3(Ra, Rb), [Ra[0] * q[0] + Ra[1] * q[1] + Ra[2] * q[2] + pa[0], Ra[3] * q[0] + Ra[4] * q[1] + Ra[5] * q[2] + pa[1], Ra[6] * q[0] + Ra[7] * q[1] + Ra[8] * q[2] + pa[2]]); }
  function bonesOf(bd, p, x, y, z, yaw, sc, BM, m) {
    const Ry = rotY(yaw + Math.PI);
    BM[19 * 12 + 0] = Ry[0] * sc; BM[19 * 12 + 1] = Ry[1] * sc; BM[19 * 12 + 2] = Ry[2] * sc; BM[19 * 12 + 3] = Ry[3] * sc; BM[19 * 12 + 4] = Ry[4] * sc; BM[19 * 12 + 5] = Ry[5] * sc; BM[19 * 12 + 6] = Ry[6] * sc; BM[19 * 12 + 7] = Ry[7] * sc; BM[19 * 12 + 8] = Ry[8] * sc;
    BM[19 * 12 + 9] = x; BM[19 * 12 + 10] = y - (p.bob || 0) * sc; BM[19 * 12 + 11] = z;
    const T = p.thigh || [0, 0], K = p.knee || [0, 0], A = p.arm || [0, 0], SP = p.spread || [0, 0], E = p.elbow || [0, 0];
    const R0 = m3(rotY(p.twist || 0), rotX(p.lean || 0)); joint(BM, 0, 19, bd[0], p.roll ? m3(R0, rotZ(p.roll)) : R0);
    joint(BM, 1, 0, bd[1], p.cYaw || p.cRoll ? m3(rotY(p.cYaw || 0), m3(rotX(p.chest || 0), rotZ(p.cRoll || 0))) : rotX(p.chest || 0));
    const RH = m3(rotY(p.headYaw || 0), m3(rotX(p.headPitch || 0), rotZ(p.tilt || 0))), NC = p.nP && m && m.def.neckChain;
    if (NC) { const N = NC.piv, nr = k => m3(rotY(p.nY ? p.nY[k] : 0), m3(rotX(p.nP[k]), rotZ(p.nR ? p.nR[k] : 0))); joint(BM, 16, 1, N[0], nr(0)); joint(BM, 17, 16, N[1], nr(1)); joint2(BM, 2, 17, N[2], nr(2), p.neckAt || bd[2], RH); }
    else joint(BM, 2, 1, p.neckAt || bd[2], RH);
    for (let s = 0; s < 2; s++) { const sg = s ? -1 : 1, RA = m3(rotX(A[s]), rotZ(sg * SP[s])), lk = p.legLock || 0;
      if (p.shrug) joint2(BM, 3 + s, 1, [(bd[3][0] + bd[4][0]) / 2 + sg * .035, bd[3 + s][1] - .03, bd[3 + s][2] - .03], m3(rotY(sg * (p.prot ? p.prot[s] : 0)), rotZ(sg * p.shrug[s])), bd[3 + s], RA); else joint(BM, 3 + s, 1, bd[3 + s], RA);
      joint(BM, 5 + s, 3 + s, bd[5 + s], rotX(E[s])); joint(BM, 7 + s, 5 + s, bd[7 + s], p.wrist ? rotX(p.wrist[s]) : ID);
      joint(BM, 9 + s, 0, bd[9 + s], lk ? m3(m3(rotZ(-(p.roll || 0) * lk), rotX(-(p.lean || 0))), m3(rotY(-(p.twist || 0) * lk), rotX((p.lean || 0) + T[s]))) : rotX(T[s])); joint(BM, 11 + s, 9 + s, bd[11 + s], rotX(K[s])); joint(BM, 13 + s, 11 + s, bd[13 + s], rotX(p.ankle ? p.ankle[s] : -(T[s] + K[s]) * .6)); }
    joint(BM, 15, 2, bd[2], ID); for (let i = NC ? 18 : 16; i < 19; i++) joint(BM, i, 1, bd[1], ID);
    if (p.reach && m && m.body && m.body.nsK) neckReach(BM, m, p.reach);
  }
  function skin(L, BM) { const { n, P, N, B, W, out } = L;
    for (let i = 0; i < n; i++) { const a = B[i * 2] * 12, x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2], nx = N[i * 3], ny = N[i * 3 + 1], nz = N[i * 3 + 2], w1 = W[i], o = i * 10;
      let px = BM[a] * x + BM[a + 1] * y + BM[a + 2] * z + BM[a + 9], py = BM[a + 3] * x + BM[a + 4] * y + BM[a + 5] * z + BM[a + 10], pz = BM[a + 6] * x + BM[a + 7] * y + BM[a + 8] * z + BM[a + 11];
      let qx = BM[a] * nx + BM[a + 1] * ny + BM[a + 2] * nz, qy = BM[a + 3] * nx + BM[a + 4] * ny + BM[a + 5] * nz, qz = BM[a + 6] * nx + BM[a + 7] * ny + BM[a + 8] * nz;
      if (w1 > 0) { const b = B[i * 2 + 1] * 12, w0 = 1 - w1;
        px = px * w0 + (BM[b] * x + BM[b + 1] * y + BM[b + 2] * z + BM[b + 9]) * w1; py = py * w0 + (BM[b + 3] * x + BM[b + 4] * y + BM[b + 5] * z + BM[b + 10]) * w1; pz = pz * w0 + (BM[b + 6] * x + BM[b + 7] * y + BM[b + 8] * z + BM[b + 11]) * w1;
        qx = qx * w0 + (BM[b] * nx + BM[b + 1] * ny + BM[b + 2] * nz) * w1; qy = qy * w0 + (BM[b + 3] * nx + BM[b + 4] * ny + BM[b + 5] * nz) * w1; qz = qz * w0 + (BM[b + 6] * nx + BM[b + 7] * ny + BM[b + 8] * nz) * w1; }
      out[o] = px; out[o + 1] = py; out[o + 2] = pz; out[o + 3] = qx; out[o + 4] = qy; out[o + 5] = qz; } }
  const SK9 = [1, .85, 1], CL9 = [3, .8, 1], BO9 = [4, .8, 1], NO9 = [0, 0, 1], HA9 = [2, .75, 3.2];
  const HQ_DET = { c_antler0f: { 41: [4, 1, .75], def: [1, .9, .7] }, c_spider0: { 40: [1, 1, 1.3], 41: HA9, 61: NO9, 64: [4, .4, 3] }, c_tree0f: { 41: [4, 1, .8], def: [2, 1, 1] }, c_bell0f: { 17: [3, .9, 1.8], 40: [1, .85, 1.8], 41: [4, .4, 3], face: .42 }, c_bride0f: { 11: BO9, 17: CL9, 41: [4, .5, 2], 42: HA9, face: .5 }, c_chain0f: { 4: BO9, 17: CL9, 46: [4, 1, 3], face: .65 },
    c_drowned0f: { 11: BO9, 17: CL9, 41: HA9, 42: HA9 }, c_horn0f: { 17: CL9, def: [1, .9, .7], face: .7 }, c_witch0f: { 11: BO9, 17: CL9, face: .5 }, c_neck0: { 17: CL9, 41: [4, .5, 2], face: .55 }, c_suit0f: { 17: [3, .75, 1.7], 41: [1, .5, 2], 65: NO9 }, c_climb0: { 11: CL9, 63: CL9, 64: [4, .4, 3], face: .7 }, c_bighead0f: { 3: BO9, 7: [3, .7, .6], 9: [4, .5, 1.5], 2: [1, 1, .9], def: [1, 1, .7] } };
  function hqDet(Lb, c, def, n0, lay) { if (/[?&]hq=0(&|$)/.test(location.search)) return; const D = c.meta.det || HQ_DET[(def.body.file || '').replace('.bin', '')] || {}, sc = def.scale || 1, n = Lb.n, b = new ArrayBuffer(n * 20), f = new Float32Array(b), i8 = new Int8Array(b), eye = def.body.lay ? def.body.lay.eye : -1, J = c.meta.J || {}, R = J.eyeR, E = J.eyeL, fr = D.face && R && E ? Math.hypot(R[0] - E[0], R[1] - E[1], R[2] - E[2]) * 1.9 : 0;
    for (let i = 0; i < n0; i++) { const q = (lay && D[lay[i]]) || D.def || [1, .8, 1], k = lay && lay[i] === eye || Lb.out[i * 10 + 9] > 1.5 ? 0 : q[0], s = sc * (q[2] || 1); f[i * 5] = Lb.P[i * 3] * s; f[i * 5 + 1] = Lb.P[i * 3 + 1] * s; f[i * 5 + 2] = Lb.P[i * 3 + 2] * s; f[i * 5 + 3] = k; const o = i * 20 + 16; for (let j = 0; j < 3; j++) i8[o + j] = Lb.N[i * 3 + j] * 127; let st = q[1]; if (fr && k) { const d = Math.hypot(Lb.P[i * 3] - (R[0] + E[0]) / 2, Lb.P[i * 3 + 1] - (R[1] + E[1]) / 2, Lb.P[i * 3 + 2] - (R[2] + E[2]) / 2); st *= D.face + (1 - D.face) * ss(fr, fr * 1.6, d); } i8[o + 3] = 127 * st; }
    Lb.hq = new Uint8Array(b); }
  F.hqBind = function (gl, hq) { const hb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, hb); gl.bufferData(gl.ARRAY_BUFFER, hq, gl.STATIC_DRAW); gl.enableVertexAttribArray(4); gl.vertexAttribPointer(4, 4, gl.FLOAT, false, 20, 0); gl.enableVertexAttribArray(5); gl.vertexAttribPointer(5, 4, gl.BYTE, true, 20, 16); return hb; };
  const BODIES = {};
  function loadBody(def) { const f = def.body.file; if (!BODIES[f]) BODIES[f] = fetchPack(BASE + 'people/' + f).then(c => { const t0 = performance.now(), h = c.meta, b = { near: buildLod(c, h.near, 'n', def), far: buildLod(c, h.far, 'f', def), bd: h.bd, J: h.J, height: h.height, nsK: c.nsK || null }; BMS[f] = performance.now() - t0; return b; }); return BODIES[f]; }
  const BMS = {}, LZ = { n: 0, loads: 0, evicts: 0, ms: {}, loaded: [] }, LU = {}; let lzTick = 0, lzAcc = 0; M.debug.lazy = LZ;
  const lzKey = d => d.group || d.id, lzUnit = d => LU[lzKey(d)] || (LU[lzKey(d)] = { key: lzKey(d), tick: 0, st: 0, pr: null, failAt: -1e9 }), lzDefs = k => Object.keys(M.defs).map(i => M.defs[i]).filter(d => d.lazy && lzKey(d) === k);
  const lzBusy = u => { const a = M.active; return !!(a && a.def.lazy && lzKey(a.def) === u.key); };
  function lzList() { LZ.loaded = []; for (const k in LU) if (LU[k].st === 2) for (const d of lzDefs(k)) LZ.loaded.push(d.id); }
  function lzFree(u) { const ds = lzDefs(u.key), bd = new Map(), gl = F.R && F.R.gl; for (const m of M.list) if (ds.indexOf(m.def) >= 0) { if (m.body) bd.set(m.def.body.file, m.body); m.body = null; }
    bd.forEach((b, f) => { if (M.list.some(m => m.body === b)) return;   delete BODIES[f];
      for (const L of [b.near, b.far]) { if (!L) continue; if (L.gl && gl) { try { gl.deleteVertexArray(L.gl.vao); gl.deleteBuffer(L.gl.vb); gl.deleteBuffer(L.gl.ib); if (L.gl.hb) gl.deleteBuffer(L.gl.hb); } catch (e) {} } for (const k in L) L[k] = null; } b.bd = b.J = b.nsK = null; });
    u.st = 0; u.pr = null; LZ.evicts++; lzList(); }
  function lzRoom(u, keep) { for (;;) { let n = 0, v = null; for (const k in LU) { const o = LU[k]; if (o === u || !o.st) continue; n++; if (o.st === 2 && !lzBusy(o) && !(keep && keep[k]) && (!v || o.tick < v.tick)) v = o; } if (n < (u ? 2 : 3)) return true; if (!v) return false; lzFree(v); } }
  function lzLoad(u) { u.st = 1; LZ.loads++; const ds = lzDefs(u.key);
    return u.pr = (async () => { let ok = true;
      for (const d of ds) { try { const b = await loadBody(d); for (const m of M.list) if (m.def === d) m.body = b; LZ.ms[d.id] = +(BMS[d.body.file] || 0).toFixed(1); } catch (e) { ok = false; delete BODIES[d.body.file]; M.err = 'monsters: ' + d.id + ': ' + e.message; console.warn(M.err); } }
      u.st = 2; if (!ok) { u.failAt = M.t; lzFree(u); LZ.evicts--; } lzList(); lzRoom(null); return ok; })(); }
  M.need = function (x) { const def = typeof x === 'string' ? M.defs[x] : x; if (!def || M.defs[def.id] !== def) return Promise.resolve(null);
    if (!def.lazy) return loadBody(def).then(b => { for (const m of M.list) if (m.def === def) m.body = b; return def; }, e => { delete BODIES[def.body.file]; M.err = 'monsters: ' + def.id + ': ' + e.message; console.warn(M.err); return null; });
    const u = lzUnit(def); u.tick = ++lzTick; if (!u.st) { lzRoom(u); lzLoad(u); } return u.pr.then(ok => ok ? def : null); };
  function lazyTick(S, dt) { const a = M.active; if (a && a.def.lazy && !a.body && !lzUnit(a.def).st) M.active = null;
    lzAcc += dt; if (lzAcc < .5) return; lzAcc = 0; const near = {}, dist = {}; for (const m of M.list) { if (!m.def.lazy) continue; const d = Math.hypot(m.hx - S.x, m.hz - S.z); if (d < 260) { const k = lzKey(m.def); if (!(k in dist) || d < dist[k]) { dist[k] = d; near[k] = 1; } } }
    const ks = Object.keys(near).sort((p, q) => dist[q] - dist[p]); for (const k of ks) { const u = LU[k]; if (u && u.st === 2) u.tick = ++lzTick; }
    lzRoom(null); if (Object.keys(LU).some(k => LU[k].st === 1)) return;
    for (let i = ks.length - 1; i >= 0; i--) { const d0 = lzDefs(ks[i])[0]; if (!d0) continue; const u = lzUnit(d0); if (u.st || M.t - u.failAt < 30) continue; if (!lzRoom(u, near)) continue; u.tick = ++lzTick; lzLoad(u); break; } }
  const BM = new Float32Array(160 * 12);
  function plant(L, BM, p) { const lf = p && p.lift, lf0 = lf ? Math.min(lf[0], lf[1]) : 0;
    if (lf && !L.soleA) { const S = [], P = L.P, B = L.B; for (const b of [13, 14]) { let lo = 1e9; for (let i = 0; i < L.n; i++) if (B[i * 2] === b && P[i * 3 + 1] < lo) lo = P[i * 3 + 1]; for (let i = 0; i < L.n; i++) if (B[i * 2] === b && L.W[i] < .5 && P[i * 3 + 1] < lo + .05 && (i % 5 === 0 || P[i * 3 + 1] < lo + .006)) S.push(i); } L.soleA = S; }
    if (!L.sole) { const S = [], P = L.P, B = L.B; for (const b of [13, 14]) { let lo = 1e9; for (let i = 0; i < L.n; i++) if (B[i * 2] === b && P[i * 3 + 1] < lo) lo = P[i * 3 + 1]; let k = 0; for (let i = 0; i < L.n && k < 14; i++) if (B[i * 2] === b && P[i * 3 + 1] < lo + .012) { S.push(i); k++; } } L.sole = S; }
    let d = 1e9; for (const i of lf ? L.soleA : L.sole) { const a = L.B[i * 2] * 12, x = L.P[i * 3], y = L.P[i * 3 + 1], z = L.P[i * 3 + 2], px = BM[a] * x + BM[a + 1] * y + BM[a + 2] * z + BM[a + 9], py = BM[a + 3] * x + BM[a + 4] * y + BM[a + 5] * z + BM[a + 10], pz = BM[a + 6] * x + BM[a + 7] * y + BM[a + 8] * z + BM[a + 11]; d = Math.min(d, py - groundY(px, pz) - (lf ? lf[L.B[i * 2] - 13] - lf0 : 0)); }
    d -= lf0; if (d < 1e8 && Math.abs(d) < 1.5) for (let b = 0; b < 32; b++) BM[b * 12 + 10] -= d; }
  function glLod(gl, L) { if (L.gl) return L.gl; const vao = gl.createVertexArray(); gl.bindVertexArray(vao); const vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, L.out, gl.DYNAMIC_DRAW);
    [[0, 3, 0], [1, 3, 12], [2, 2, 24], [3, 2, 32]].forEach(([l, n, o]) => { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, n, gl.FLOAT, false, 40, o); });
    const hb = L.hq ? F.hqBind(gl, L.hq) : null; L.hq = null; const ib = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, L.I, gl.STATIC_DRAW); gl.bindVertexArray(null); gl.bindBuffer(gl.ARRAY_BUFFER, vb); return (L.gl = { vao, vb, ib, hb }); }
  M.bonesOf = bonesOf;
  F.dynDraw = function (st) {
    const out = [], gl = F.R && F.R.gl; if (!gl || M.off) return out;
    for (const m of M.list) { if (!m.body || m.hidden || (m !== M.active && !m.always)) continue; const d = Math.hypot(m.x - st.eye[0], m.z - st.eye[2]); if (d > 130) continue;
      const L = d < (m.def.lodNear || 24) ? m.body.near : m.body.far, G = glLod(gl, L), p = m.def.pose(m), sc = m.def.scale || 1;
      const ek = m.def.eyeK ? m.def.eyeK(m, d) : 1;
      const dk = m.def.eyeDark ? m.def.eyeDark(m, d) : 0;
      const key = [m.x, m.y, m.z, m.yaw, sc, ek, dk].map(v => v.toFixed(3)).join() + JSON.stringify(p, (k, v) => typeof v === 'number' ? +v.toFixed(3) : v);
      if (key !== L.key) { L.key = key; (m.def.rig || bonesOf)(m.body.bd, p, m.x, m.y, m.z, m.yaw, sc, BM, m);   if (m.def.plant) plant(L, BM, p); skin(p.reach && L.alt ? L.alt : L, BM); if (m.def.body.eyes) { const g = m.def.body.eyes.glow || .3, hw = [0, 0, 0]; for (let v = L.n - 12; v < L.n; v++) { if (dk) { const c = (v - (L.n - 12)) % 6 === 5 && !m.def.hollowEyes;   L.out[v * 10 + 6] = c ? dk * .12 : .014; L.out[v * 10 + 7] = c ? dk * .13 : .017; L.out[v * 10 + 9] = c ? dk * .14 : .02; } else { L.out[v * 10 + 6] = .5; L.out[v * 10 + 7] = .5; L.out[v * 10 + 9] = 2 + g * ek; } hw[0] += L.out[v * 10] / 12; hw[1] += L.out[v * 10 + 1] / 12; hw[2] += L.out[v * 10 + 2] / 12; } if (dk && m.def.hollowEyes) for (let e = L.n - 12; e < L.n; e += 6) { let x = 0, y = 0, z = 0; for (let v = e; v < e + 6; v++) { x += L.out[v * 10] / 6; y += L.out[v * 10 + 1] / 6; z += L.out[v * 10 + 2] / 6; } for (let v = e; v < e + 6; v++) { L.out[v * 10] = x; L.out[v * 10 + 1] = y; L.out[v * 10 + 2] = z; } }   m.headW = hw;   } else if (L.eyeIdx) { const g = m.def.body.lay.glow || .3; for (const v of L.eyeIdx) L.out[v * 10 + 9] = 2 + g * ek; } if (m.def.pale) paleSkin(L, m.def.pale(m), m.body.J);   gl.bindBuffer(gl.ARRAY_BUFFER, G.vb); gl.bufferSubData(gl.ARRAY_BUFFER, 0, L.out); M.debug.skins = (M.debug.skins || 0) + 1; }
      out.push({ vao: G.vao, count: L.I.length, type: gl.UNSIGNED_SHORT }); }
    if (PEB.list.length || (PEB.pts.length && M.t - PEB.ptsT < .2)) { const d = pebDraw(gl); if (d) out.push(d); }
    return out;
  };
  const trunkR = t => { const tt = F.TREE_TYPES[t[5]]; return tt.k === 'young' ? (t[4] < .6 ? 0 : .12 * t[4]) : (tt.H * .0075 + .05) * t[4]; };
  function eachTree(x0, z0, x1, z1, fn) { const L = F.land, C = L.CELL, a = Math.max(0, (Math.min(x0, x1) - 2) / C | 0), b = Math.min(L.NC - 1, (Math.max(x0, x1) + 2) / C | 0), c = Math.max(0, (Math.min(z0, z1) - 2) / C | 0), d = Math.min(L.NC - 1, (Math.max(z0, z1) + 2) / C | 0);
    for (let j = c; j <= d; j++) for (let i = a; i <= b; i++) for (const t of L.cell(i, j).trees) if (fn(t) === false) return; }
  function clearLine(x0, z0, x1, z1) { const dx = x1 - x0, dz = z1 - z0, l2 = dx * dx + dz * dz || 1; let ok = true;
    eachTree(x0, z0, x1, z1, t => { const tt = F.TREE_TYPES[t[5]]; if (tt.k === 'young') return; const r = trunkR(t), u = cl(((t[0] - x0) * dx + (t[2] - z0) * dz) / l2, 0, 1), ex = x0 + dx * u - t[0], ez = z0 + dz * u - t[2]; if (ex * ex + ez * ez < r * r) { ok = false; return false; } }); return ok; }
  const groundY = (x, z) => F.land.Hw(x, z);
  const eyeOf = S => [S.x, (S.gy === undefined ? groundY(S.x, S.z) : S.gy) + S.eh, S.z];
  function onScreen(S, x, y, z, margin) { const e = eyeOf(S), cp = Math.cos(S.pitch), sp = Math.sin(S.pitch), sy = Math.sin(S.yaw), cy = Math.cos(S.yaw), vx = x - e[0], vy = y - e[1], vz = z - e[2];
    const zc = vx * cp * sy + vy * sp + vz * cp * cy; if (zc <= .05) return false; const xc = vx * -cy + vz * sy, yc = vx * -sp * sy + vy * cp + vz * -sp * cy;
    const cv = document.getElementById('c'), tv = Math.tan(S.fov * Math.PI / 360) * (margin || 1), th = tv * (cv.width / Math.max(1, cv.height)); return Math.abs(xc / zc) < th && Math.abs(yc / zc) < tv; }
  function rise(e, p) { for (let k = 1; k < 9; k++) { const u = k / 9; if (groundY(e[0] + (p[0] - e[0]) * u, e[2] + (p[2] - e[2]) * u) > e[1] + (p[1] - e[1]) * u + .05) return true; } return false; }
  function sight(S, m) { const h = (m.body ? m.body.height : 2) * (m.def.scale || 1), e = eyeOf(S), d = Math.hypot(m.x - S.x, m.z - S.z);
    const on = onScreen(S, m.x, m.y + h * .5, m.z) || onScreen(S, m.x, m.y + h * .92, m.z) || onScreen(S, m.x, m.y + .2, m.z), wide = onScreen(S, m.x, m.y + h * .5, m.z, 1.3) || onScreen(S, m.x, m.y + h * .92, m.z, 1.3) || onScreen(S, m.x, m.y + .2, m.z, 1.3);
    let vis = false; if (on && !m.hidden) { vis = viewN(S.x, S.z, m.x, m.z) >= 2.01;   if (vis && m.def.rise && rise(e, [m.x, m.y + h * .9, m.z])) vis = false;   }
    const fd = S.flashDir || [Math.cos(S.pitch) * Math.sin(S.yaw), Math.sin(S.pitch), Math.cos(S.pitch) * Math.cos(S.yaw)], tx = m.x - e[0], ty = m.y + h * .75 - e[1], tz = m.z - e[2], tl = Math.hypot(tx, ty, tz) || 1, ty2 = m.y + h * .4 - e[1], tl2 = Math.hypot(tx, ty2, tz) || 1;
    const beam = Math.max((tx * fd[0] + ty * fd[1] + tz * fd[2]) / tl, (tx * fd[0] + ty2 * fd[1] + tz * fd[2]) / tl2), lit = vis && S.flash && !S.day && beam > .975;
    const R = m.def.ranges, far = S.day ? R.seeDay : S.flash && beam > .94 ? R.seeTorch : R.seeDark;
    return { d, on, wide, vis: vis && d < far, lit: lit && d < far, beam }; }
  function viewN(fx, fz, x, z) { const d = Math.hypot(x - fx, z - fz) || 1, px = -(z - fz) / d, pz = (x - fx) / d; let n = 0; for (const o of [0, .2, -.2]) if (clearLine(fx, fz, x + px * o, z + pz * o)) n += o ? 1 : 1.01; return n; }
  function hideAt(x, z, fx, fz, reach, needView) { const C = [], R = reach || 7; eachTree(x - R, z - R, x + R, z + R, t => { const tt = F.TREE_TYPES[t[5]]; if (tt.k === 'young') return; const r = trunkR(t); if (r < .14) return; const d = Math.hypot(t[0] - x, t[2] - z); if (d < R) C.push([d, t]); });
    if (!C.length) return { x, z, trunk: null, view: viewN(fx, fz, x, z) }; C.sort((a, b) => a[0] - b[0]); let first = null;
    for (const [, t] of C.slice(0, 10)) { const r = trunkR(t), dx = t[0] - fx, dz = t[2] - fz, l = Math.hypot(dx, dz) || 1, ux = dx / l, uz = dz / l, s0 = (t[0] * 7.3 + t[2] * 3.1) % 2 < 1 ? 1 : -1;
      for (const side of [s0, -s0]) { const q = { x: t[0] + ux * .2 - uz * side * (r + .3), z: t[2] + uz * .2 + ux * side * (r + .3), trunk: t, view: 0 }; if (!first) first = q; if (!needView) return q; q.view = viewN(fx, fz, q.x, q.z); if (q.view >= 2.01 && walkable(q.x, q.z)) return q; } }
    return first; }
  function rockOut(P, rad) { const L = F.land, C = L.CELL, cx = P.x / C | 0, cz = P.z / C | 0; let hit = false; for (let j = cz - 1; j <= cz + 1; j++) for (let i = cx - 1; i <= cx + 1; i++) { const c = L.cell(i, j), rk = c && c.rocks; if (!rk) continue;
      for (let k = 0; k < rk.length; k += 3) { const r = rk[k + 2] + rad, dx = P.x - rk[k], dz = P.z - rk[k + 1], d = Math.hypot(dx, dz); if (d < r && d > 1e-4) { P.x = rk[k] + dx / d * r; P.z = rk[k + 1] + dz / d * r; hit = true; } } } return hit; }
  function rockHides(x0, z0, y0, x1, z1, y1) { const L = F.land, C = L.CELL, dx = x1 - x0, dz = z1 - z0, l2 = dx * dx + dz * dz || 1, seen = new Set(); for (let t = 0; t <= 1.001; t += Math.min(1, 12 / Math.sqrt(l2))) { const cx = (x0 + dx * t) / C | 0, cz = (z0 + dz * t) / C | 0;
      for (let j = cz - 1; j <= cz + 1; j++) for (let i = cx - 1; i <= cx + 1; i++) { const k = j * 4096 + i; if (seen.has(k)) continue; seen.add(k); const c = L.cell(i, j), rk = c && c.rocks; if (!rk) continue;
        for (let q = 0; q < rk.length; q += 3) { const u = cl(((rk[q] - x0) * dx + (rk[q + 1] - z0) * dz) / l2, 0, 1), ex = x0 + dx * u - rk[q], ez = z0 + dz * u - rk[q + 1]; if (ex * ex + ez * ez < (rk[q + 2] + .25) * (rk[q + 2] + .25) && y0 + (y1 - y0) * u < groundY(rk[q], rk[q + 1]) + rk[q + 2] * 1.15 + .2) return true; } } } return false; }
  M.rockHides = rockHides;
  function pushOut(P, rad) { let hit = rockOut(P, rad); eachTree(P.x - 2, P.z - 2, P.x + 2, P.z + 2, t => { const r0 = trunkR(t); if (!r0) return; const r = r0 + rad, dx = P.x - t[0], dz = P.z - t[2], d = Math.hypot(dx, dz); if (d < r && d > 1e-4) { P.x = t[0] + dx / d * r; P.z = t[2] + dz / d * r; hit = true; } }); return hit; }
  const walkable = (x, z) => { const E = F.edge; if (x < 3 || z < 3 || x > F.land.S - 3 || z > F.land.S - 3) return false; if (E.inner(x, z)) return true; return E.cliffD(x, z) > 2.5 && E.pen(x, z) <= 0; };
  const SND = M.snd = { buf: {}, st: {}, loops: {}, played: [], started: 0, errs: 0 }, LOOPLEN = { drone: 24, heart: 146 / 24, chase: 256 / 24 };
  const AC = () => { const A = F.audio; return A && A.on && !A.off && A.ctxObj ? A.ctxObj : null; };
  function want(role) { const c = AC(); if (!c || SND.st[role]) return; SND.st[role] = 'q';
    fetch(BASE + 'people/h_' + role + '.mp3').then(r => { if (!r.ok) throw new Error('h_' + role + ' ' + r.status); return r.arrayBuffer(); }).then(b => new Promise((ok, no) => { const p = c.decodeAudioData(b, ok, no); if (p && p.then) p.then(ok, no); }))
      .then(b => { SND.buf[role] = b; SND.st[role] = 'ok'; }, e => { SND.st[role] = 'err'; console.warn('forest_monsters: ' + e.message); }); }
  function play(role, o) { o = o || {}; SND.played.push(role); if (SND.played.length > 60) SND.played.shift(); const c = AC(), b = SND.buf[role]; if (!c || !b) return false;
    try { const s = c.createBufferSource(), g = c.createGain(); s.buffer = b; s.playbackRate.value = o.rate || 1; g.gain.value = o.gain === undefined ? 1 : o.gain; s.connect(g); let node = g;
      if (o.at) { const p = c.createPanner(); p.panningModel = 'equalpower'; p.distanceModel = 'inverse'; p.refDistance = o.ref || 8; p.rolloffFactor = 1; p.maxDistance = 300; p.positionX.value = o.at[0]; p.positionY.value = o.at[1]; p.positionZ.value = o.at[2]; node.connect(p); node = p; }
      node.connect(F.audio.out); s.start(); SND.started++; } catch (e) { SND.errs++;   } return true; }
  function loop(role, vol, lpHz) { const c = AC(); if (!c) return; let L = SND.loops[role];
    try { if (!L) { const b = SND.buf[role]; if (!b || vol < .004) return; const s = c.createBufferSource(), g = c.createGain(), lp = c.createBiquadFilter(); s.buffer = b; s.loop = true; if (LOOPLEN[role] && LOOPLEN[role] < b.duration) { s.loopStart = 0; s.loopEnd = LOOPLEN[role]; }
        lp.type = 'lowpass'; lp.frequency.value = lpHz || 18000; g.gain.value = 0; s.connect(lp); lp.connect(g); g.connect(F.audio.out); s.start(); L = SND.loops[role] = { s, g, lp }; }
      L.g.gain.setTargetAtTime(vol, c.currentTime, .35); if (lpHz) L.lp.frequency.setTargetAtTime(lpHz, c.currentTime, .5);
      if (vol < .002) { L.idle = (L.idle || 0) + 1; if (L.idle > 240) { L.s.stop(); delete SND.loops[role]; } } else L.idle = 0; } catch (e) { SND.errs++;   } }
  const CORE = ['scare', 'sting', 'drone', 'heart', 'riser', 'chase', 'thud', 'knock', 'attack', 'scare2', 'scare3', 'notice'];
  M.vol = {};
  function dreadStep(S, dt) { const m = M.active; let tgt = 0, d = 1e9;
    if (m && !m.hidden && m.state !== 'gone') { d = Math.hypot(m.x - S.x, m.z - S.z); tgt = ss(52, 12, d) * (m.def.dread || 1);   if (m.state === 'chase' || m.state === 'scare') tgt = Math.max(tgt, .85); }
    M.dread += (tgt - M.dread) * (1 - Math.exp(-dt * (tgt > M.dread ? .5 : .35))); if (M.dread < .003) M.dread = 0; const v = M.dread, chase = m && m.state === 'chase' ? 1 : 0;
    M.chaseK = (M.chaseK || 0) + (chase - (M.chaseK || 0)) * (1 - Math.exp(-dt * (chase ? 1.6 : .5)));
    M.vol = { drone: (.5 * v * v + .1 * v) * .9   * (1 - .5 * M.chaseK), heart: m && m.state !== 'lurk' && d < 30 && tgt > 0 ? .25 + .6 * (1 - d / 30) : 0, chase: .55 * M.chaseK };
    if (!AC()) return; if (m) { for (const r of CORE) want(r); for (const r of m.def.sounds || []) want(r); }
    loop('drone', M.vol.drone, 600 + 3400 * v); loop('heart', M.vol.heart); loop('chase', M.vol.chase);
    if (m && tgt > .28 && v < .5 && M.t - (m.riserAt || -999) > 300 && m.state === 'lurk') { if (play('riser', { gain: .5 })) m.riserAt = M.t; } }
  let flashEl = null, darkEl = null;
  function els() { if (flashEl) return; flashEl = document.createElement('div'); flashEl.style.cssText = 'position:fixed;left:0;top:0;right:0;bottom:0;background:radial-gradient(circle,#dfe8f2 0%,#8fa0b4 70%,#3a4658 100%);opacity:0;pointer-events:none;mix-blend-mode:screen';
    darkEl = document.createElement('div'); darkEl.style.cssText = 'position:fixed;left:0;top:0;right:0;bottom:0;background:#000;opacity:0;pointer-events:none;transition:opacity .35s,background .5s'; document.body.appendChild(flashEl); document.body.appendChild(darkEl); }
  const FXS = M.fxs = { shake: 0, flick: 0, push: 0, pushK: .66, fovK: 1  , at: null, torch: 0, vig: 0, vigTo: 0, dark: 0  , sl: 0, slT: 0, slS: 1, slK: 1, slP: 0, ch: 0, chT: 0   };
  const SL = M.scareLight = { on: true, k: 1, side: 38, up: 12, fog: .5, col: [2.7, 3.2, 3.85], max: 4, chase: .18, near: [5, 12], strike: { side: 68, up: 34, fog: .3, col: [.87, 1, 1.17], top: .74, lim: [1.2, 13], shape: [[0, 1], [.13, 1], [.33, .38], [.37, .38], [.39, .8], [.45, .7], [.6, .38]] } };
  const lightOf = m => { const T = F.monsterLooks && F.monsterLooks[m.def.id], a = T && T.light, b = m.def.light; if (a === false || b === false) return null; const o = Object.assign({}, SL, b || {}, a || {}); o.own = !!((a && a.side !== undefined) || (b && b.side !== undefined)); o.strike = Object.assign({}, SL.strike, b && b.strike, a && a.strike); return o; };
  const levelAt = (A, t) => { let i = 0; while (i < A.length - 1 && t >= A[i + 1][0]) i++; const p = A[i], q = A[i + 1]; return q ? p[1] + (q[1] - p[1]) * Math.max(0, (t - p[0]) / Math.max(1e-4, q[0] - p[0])) : p[1]; };
  function boltAt(Z, t) { let lv = 0, sd = 1, end = 0; for (const q of Z.strikes) { const u = (t - q[0]) / q[2]; end = q[0] + q[2]; if (u < 0) break; sd = q[3] || 1; lv = q[1] * (u < .6 ? 1 : Math.max(0, 1 - (u - .6) / .4)); } const rest = Z.rest * ss(end - .03, end + .06, t); return t > end - .03 ? [Math.max(lv, rest), sd] : [Math.max(lv, Z.dark), sd]; }
  const BOLT = { buf: {} }, boltCtx = () => { const A = F.audio; return A && A.on && !A.off && A.ctxObj ? A.ctxObj : null; };
  function boltPrep(T) { const c = boltCtx(); if (!c) return; for (const p of [T, T.tail]) if (p && !BOLT.buf[p.id]) { BOLT.buf[p.id] = 'q'; fetch(BASE + 'assets/forest_audio/atmo/' + p.id + '.mp3').then(r => { if (!r.ok) throw new Error('atmo ' + p.id + ' ' + r.status); return r.arrayBuffer(); }).then(b => c.decodeAudioData(b)).then(b => { BOLT.buf[p.id] = b; }, e => { BOLT.buf[p.id] = 'err'; console.warn('monsters: ' + e.message); }); } }
  function boltPlay(T) { const c = boltCtx(); if (!c || !F.audio.out) return; for (const p of [T, T.tail]) { const b = p && BOLT.buf[p.id]; if (!b || typeof b === 'string') continue; try { const s = c.createBufferSource(), g = c.createGain(), t = c.currentTime, L = Math.min(p.dur || 9, b.duration - (p.off || 0)); let n = s; s.buffer = b; if (p.lp) { const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = p.lp; s.connect(f); n = f; }
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(p.gain, t + (p.in || .004)); g.gain.setValueAtTime(p.gain, t + L * .4); g.gain.linearRampToValueAtTime(0, t + L); n.connect(g); g.connect(F.audio.out); s.start(t, p.off || 0, L); (M.boltLog = M.boltLog || []).push([+M.t.toFixed(2), p.id]); } catch (e) {   } } }
  function lightestOf(m) { const B = m.body && m.body.near, A = B && B.out; if (!A || !A.length) return .12; const H = new Uint16Array(1024), stp = Math.max(1, Math.ceil(A.length / 10 / 8000)) * 10; let n = 0;
    for (let o = 0; o + 9 < A.length; o += stp) { const r = A[o + 6], g = A[o + 7], b = A[o + 9]; if (b > 1.5 || A[o + 8] > 12.3) continue; const l = (.2126 * r + .7152 * g + .0722 * b) * (.3 + ss(.05, .42, (r + g + b) / 3)); H[Math.min(1023, l * 1024 | 0)]++; n++; }
    let i = 1023; for (let c = 0; i > 0; i--) { c += H[i]; if (c >= n * .01) break; } return (i + 1) / 1024; }
  function scareLight(st, S, f0) { st.sc = null; const m = M.active, s = m && m.state; if (!m || m.hidden || !(s === 'scare' || s === 'caught' || s === 'turn' || st.fov / f0 < .8) || M.t - FXS.slT > SL.max) FXS.sl = 0;
    if (!(FXS.sl > 0) && s === 'chase' && !m.hidden && st.fov / f0 < .8 && !(F.monsterKit && F.monsterKit.zoomCut && F.monsterKit.zoomCut.cut)  ) { FXS.sl = 1; FXS.slT = M.t; }
    const dt = Math.min(.1, Math.max(0, M.t - FXS.chT)); FXS.chT = M.t; const lk = s === 'lurk' && m.def.light && m.def.light.lurk;   const fa = s === 'chase' || s === 'scare' || !!lk;   if (FXS.slO > 0 && !(FXS.sl > 0) && fa) FXS.ch = Math.max(FXS.ch, .7); FXS.slO = FXS.sl;   if (FXS.sl > 0 || !fa) FXS.ch = Math.max(0, FXS.ch - (FXS.sl > 0 ? 9 : dt * 2)); else FXS.ch = Math.min(1, FXS.ch + dt * 2); if (!m || m.hidden || !(FXS.sl > 0 || FXS.ch > 0)) return;
    if (!SL.on || st.day || S.flash || FXS.dark > 0) return; const L = lightOf(m); if (!L) return; const k = FXS.sl > 0 ? 1 : (lk ? lk[0] : L.chase) * FXS.ch * ss(lk ? lk[2] : L.near[1], lk ? lk[1] : L.near[0], Math.hypot(m.x - st.eye[0], m.z - st.eye[2])); if (!(k > 0)) return; const dx = m.x - st.eye[0], dz = m.z - st.eye[2], a = Math.atan2(-dx, -dz); if (FXS.sl > 0 && (FXS.sl === 1 || FXS.slP !== m.pal)) { FXS.slP = m.pal; FXS.slK = Math.max(L.strike.lim[0], Math.min(L.strike.lim[1], L.strike.top / lightestOf(m))) * Math.min(1, L.k) * (L.strike.gain || 1); }   if (FXS.sl === 1) { FXS.sl = 2; const mo = st.moonDir; FXS.slS = mo && mo[0] * -dz + mo[2] * dx < 0 ? -1 : 1; }
    const Z = FXS.sl > 0 ? L.strike : null, bt = !Z ? [1, 1] : Z.strikes ? boltAt(Z, M.t - FXS.slT) : [levelAt(Z.shape, M.t - FXS.slT), 1], si = bt[1] * (L.own ? Math.sign(L.side) || 1 : FXS.slS) * Math.abs(Z ? Z.side : L.side) * Math.PI / 180, u = (Z ? Z.up : L.up) * Math.PI / 180, b = a + si, lv = Z ? FXS.slK * bt[0] : 1;
    st.sc = { d: [Math.cos(u) * Math.sin(b), Math.sin(u), Math.cos(u) * Math.cos(b)], k, c: Z ? Z.col.map(v => v * lv) : L.col, fog: Z ? Z.fog : L.fog }; }
  function scareFx(strength, fk, ft) { els(); FXS.sl = 1; FXS.slT = M.t; FXS.shake = .45 * strength; FXS.flick = .55; flashEl.style.transition = 'none'; flashEl.style.opacity = Math.min(.5, .75 * strength * (fk === undefined ? 1 : fk));   void flashEl.offsetWidth; flashEl.style.transition = 'opacity ' + Math.min(.09, ft || .09) + 's ease-out';   flashEl.style.opacity = 0; }
  M.zoomK = k => cl(1 - (1 - k) * 62 / ((F.state && F.state.fov) || 62), 0, .95);
  let wideAt = 62; function punchWide() { const f = (F.state && F.state.fov) || 62; if (f === wideAt) return; wideAt = f; for (const id in M.defs) { const p = M.defs[id].punch; if (!p || p.k === undefined) continue; if (p.k62 === undefined) p.k62 = p.k; p.k = M.zoomK(p.k62); } }
  M.fx = function (st, S) { const v = M.dread, fov0 = st.fov; if (v > 0) { st.fogK = 1 + .12 * v; st.vig = .55 + .55 * v; } if (FXS.vig > .01) st.vig = (st.vig === undefined ? .55 : st.vig) + FXS.vig;
    if (PEB.dust.length) { const n0 = Math.min(st.nsm || 0, 32), D = PEB.dust, n1 = Math.min(D.length, 32 - n0), B = PEB.smk; if (n1 > 0) { if (n0) B.set(st.smk.subarray(0, n0 * 5));
        for (let i = 0; i < n1; i++) { const q = D[i], u = q.t / q.life, o = (n0 + i) * 5; B[o] = q.p[0]; B[o + 1] = q.p[1]; B[o + 2] = q.p[2]; B[o + 3] = q.s0 + (q.s1 - q.s0) * u; B[o + 4] = q.a * Math.min(1, u * 8) * (1 - u); } st.smk = B; st.nsm = n0 + n1; } }
    if (FXS.push > 0) { const k = FXS.push / .9, q = k * k, m = M.active; st.fov *= 1 - FXS.pushK * q;
      if (m && !m.hidden && m.state !== 'turn'  ) { const A = FXS.at ? FXS.at(m) : null, vx = (A ? A[0] : m.x) - st.eye[0], vy = (A ? A[1] : m.y) - st.eye[1], vz = (A ? A[2] : m.z) - st.eye[2]; let a = Math.atan2(vx, vz) - st.yaw; a = Math.atan2(Math.sin(a), Math.cos(a)); st.yaw += a * q; st.pitch += (Math.atan2(vy, Math.hypot(vx, vz)) - st.pitch) * q;
        if (FXS.torch) { const l = Math.hypot(vx, vy, vz) || 1, f0 = st.flashDir || [Math.cos(S.pitch) * Math.sin(S.yaw), Math.sin(S.pitch), Math.cos(S.pitch) * Math.cos(S.yaw)], kk = Math.min(1, q * 1.7), g = [f0[0] + (vx / l - f0[0]) * kk, f0[1] + (vy / l - f0[1]) * kk, f0[2] + (vz / l - f0[2]) * kk], gl = Math.hypot(g[0], g[1], g[2]) || 1; st.flashDir = [g[0] / gl, g[1] / gl, g[2] / gl]; }   } }
    if (FXS.fovK !== 1) st.fov *= FXS.fovK;
    if (FXS.shake > 0) { const a = FXS.shake * .06; st.yaw += (Math.random() - .5) * a; st.pitch += (Math.random() - .5) * a; }
    if (FXS.flick > 0 && st.flash && Math.sin(FXS.flick * 61) * Math.sin(FXS.flick * 23) > .25) st.flash = false;   if (FXS.dark > 0) { if (!S.flash && !S.day) st.adapt *= .16;   st.flash = false; }
    { const a = M.active, a0 = st.adapt, T = a && a.def.light && a.def.light.strike && a.def.light.strike.thunder; if (T && !T.on && boltCtx()) { T.on = 1; boltPrep(T); } if (a && a.def.fx && !a.hidden) a.def.fx(a, st, S); if (FXS.sl > 0 && st.adapt > a0) st.adapt = a0; } scareLight(st, S, fov0); };
  const PEB = { list: [], dust: [], gl: null, buf: new Float32Array(10 * 6 * 10), smk: new Float32Array(32 * 5), log: [], pts: [], ptsT: -9   };
  M.signs = PEB; PEB.stonesAt = (p, nn, ax, n) => stonesAt(p, nn, ax, n); PEB.dustAt = (p, n, sp) => dustAt(p, n, sp);
  let NZ = null; const noiseBuf = c => NZ || (NZ = (() => { const b = c.createBuffer(1, c.sampleRate, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return b; })());
  function clack(at, gain, n, scrape) { const c = AC(); PEB.log.push({ t: +M.t.toFixed(2), k: scrape ? 'scrape' : 'clack', at: [+at[0].toFixed(1), +at[1].toFixed(1), +at[2].toFixed(1)] }); PEB.n = (PEB.n || 0) + 1; if (PEB.log.length > 80) PEB.log.shift(); if (!c) return;
    try { for (let i = 0; i < (n || 1); i++) { const t = c.currentTime + .005 + i * rnd(.07, .16), s = c.createBufferSource(), bp = c.createBiquadFilter(), g = c.createGain(), p = c.createPanner(), ln = scrape ? rnd(.35, .6) : rnd(.025, .05);
        s.buffer = noiseBuf(c); bp.type = 'bandpass'; bp.frequency.setValueAtTime(scrape ? rnd(500, 800) : rnd(1400, 3200), t); if (scrape) bp.frequency.linearRampToValueAtTime(rnd(1000, 1600), t + ln); bp.Q.value = scrape ? 1.5 : 4;
        g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain * (scrape ? .5 : 1) * rnd(.7, 1.1), t + (scrape ? .08 : .002)); g.gain.exponentialRampToValueAtTime(.0006, t + ln);
        p.panningModel = 'equalpower'; p.distanceModel = 'inverse'; p.refDistance = 7; p.rolloffFactor = 1; p.maxDistance = 200; p.positionX.value = at[0]; p.positionY.value = at[1]; p.positionZ.value = at[2];
        s.connect(bp); bp.connect(g); g.connect(p); p.connect(F.audio.out); s.start(t, Math.random() * .5, ln + .05); } } catch (e) { SND.errs++;   } }
  function dustAt(p, n, sp) { for (let i = 0; i < n && PEB.dust.length < 10; i++) PEB.dust.push({ p: [p[0] + rnd(-sp, sp), p[1] + rnd(-.1, .2), p[2] + rnd(-sp, sp)], v: [rnd(-.25, .25), rnd(-.1, .3), rnd(-.25, .25)], t: 0, life: rnd(1.4, 2.4), s0: rnd(.1, .18), s1: rnd(.45, .8), a: rnd(.22, .36) }); }
  function stonesAt(p, nn, ax, n) { for (let i = 0; i < n && PEB.list.length < 8; i++) { const o = rnd(-1.3, 1.3); PEB.list.push({ p: [p[0] + ax[0] * o + nn[0] * .12, p[1] + rnd(-.5, .8), p[2] + ax[2] * o + nn[2] * .12], v: [nn[0] * rnd(.3, 1.1) + ax[0] * rnd(-.3, .3), rnd(-.2, .5), nn[2] * rnd(.3, 1.1) + ax[2] * rnd(-.3, .3)], r: rnd(.03, .055), t: -i * rnd(.1, .35), rest: 0, hits: 0, sp: [rnd(-9, 9), rnd(-9, 9)], c: rnd(.16, .24) }); }
    clack(p, .5, 1 + (Math.random() * 2 | 0)); dustAt([p[0] + nn[0] * .2, p[1], p[2] + nn[2] * .2], 3, .25); }
  function pebStep(dt) { for (const q of PEB.list) { q.t += dt; if (q.t < 0 || q.rest > 0) { if (q.rest > 0) q.rest += dt; continue; } q.v[1] -= 9.8 * dt; q.p[0] += q.v[0] * dt; q.p[1] += q.v[1] * dt; q.p[2] += q.v[2] * dt; const g = groundY(q.p[0], q.p[2]) + q.r;
      if (q.p[1] <= g) { q.p[1] = g; if (q.hits < 2 && q.v[1] < -1.2) { q.v[1] *= -.3; q.v[0] *= .5; q.v[2] *= .5; q.hits++; clack(q.p, .4 / q.hits, 1); } else { q.rest = .001; q.sp = [0, 0]; if (!q.hits) clack(q.p, .3, 1); } } }
    if (PEB.list.length) PEB.list = PEB.list.filter(q => q.rest < 6);
    for (const q of PEB.dust) { q.t += dt; q.v[1] -= .22 * dt; q.p[0] += q.v[0] * dt; q.p[1] += q.v[1] * dt; q.p[2] += q.v[2] * dt; } if (PEB.dust.length) PEB.dust = PEB.dust.filter(q => q.t < q.life); }
  function pebDraw(gl) { const B = PEB.buf, OC = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]]; let n = 0;
    for (const q of PEB.list) { if (q.t < 0 || n >= 8) continue; const tt = q.rest > 0 ? 1 : q.t, a = q.sp[0] * tt, b = q.sp[1] * tt, ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b);
      for (let k = 0; k < 6; k++) { const d = OC[k], x1 = d[0] * ca - d[1] * sa, y1 = d[0] * sa + d[1] * ca, y2 = y1 * cb - d[2] * sb, z2 = y1 * sb + d[2] * cb, o = (n * 6 + k) * 10, r = q.r * (k < 2 ? 1.3 : k < 4 ? .8 : 1);
        B[o] = q.p[0] + x1 * r; B[o + 1] = q.p[1] + y2 * r; B[o + 2] = q.p[2] + z2 * r; B[o + 3] = x1; B[o + 4] = y2; B[o + 5] = z2; B[o + 6] = q.c; B[o + 7] = q.c; B[o + 8] = 12; B[o + 9] = q.c * 1.06; } n++; }
    if (M.t - PEB.ptsT < .2) for (const q of PEB.pts) { if (n >= 10) break; for (let k = 0; k < 6; k++) { const d = OC[k], o = (n * 6 + k) * 10; B[o] = q.p[0] + d[0] * q.r; B[o + 1] = q.p[1] + d[1] * q.r; B[o + 2] = q.p[2] + d[2] * q.r; B[o + 3] = d[0]; B[o + 4] = d[1]; B[o + 5] = d[2]; B[o + 6] = .5; B[o + 7] = .5; B[o + 8] = 12; B[o + 9] = 2 + q.g; } n++; }
    if (!n) return null;
    if (!PEB.gl) { const vao = gl.createVertexArray(); gl.bindVertexArray(vao); const vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, B, gl.DYNAMIC_DRAW);
      [[0, 3, 0], [1, 3, 12], [2, 2, 24], [3, 2, 32]].forEach(([l, nn, o]) => { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, nn, gl.FLOAT, false, 40, o); });
      const I = new Uint16Array(10 * 24), T = [[0, 2, 4], [2, 1, 4], [1, 3, 4], [3, 0, 4], [2, 0, 5], [1, 2, 5], [3, 1, 5], [0, 3, 5]]; for (let p = 0; p < 10; p++) T.forEach((t, k) => { for (let j = 0; j < 3; j++) I[p * 24 + k * 3 + j] = p * 6 + t[j]; });
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, I, gl.STATIC_DRAW); gl.bindVertexArray(null); PEB.gl = { vao, vb }; }
    gl.bindBuffer(gl.ARRAY_BUFFER, PEB.gl.vb); gl.bufferSubData(gl.ARRAY_BUFFER, 0, B); return { vao: PEB.gl.vao, count: n * 24, type: gl.UNSIGNED_SHORT }; }
  function setState(m, s, S) { if (m.state === s) return; const d = S ? Math.hypot(m.x - S.x, m.z - S.z) : 0; M.log.push({ t: +M.t.toFixed(2), id: m.id, from: m.state, to: s, d: +d.toFixed(1) }); if (M.log.length > 400) M.log.shift(); m.state = s; m.ts = 0; }
  function home(m, S) { if (m.def.home) return m.def.home(m, S);   const p = m.spot.at(), h = hideAt(p[0], p[1], S ? S.x : p[0] + 40, S ? S.z : p[1] + 40, 7, !!S); m.x = h.x; m.z = h.z; m.y = groundY(m.x, m.z); m.trunk = h.trunk; m.hx = p[0]; m.hz = p[1]; if (S) m.yaw = Math.atan2(S.x - m.x, S.z - m.z); }
  function reset(m, S) { m.jumped = false; m.state = 'lurk'; m.ts = 0; m.hidden = false; m.seenT = 0; m.un = 0; m.litT = 0; m.tilt = 0; m.ph = 0; m.hops = 0; m.near = 0; m.cool = 0; m.chaseT = 0; m.stuck = 0; m.headYaw = 0; m.riserAt = -999; m.placed = false; home(m, S); if (m.def.reset) m.def.reset(m); }
  const CTX = { sight, hideAt, clearLine, onScreen, groundY, walkable, play, rnd, cl, ss, rise, eyeOf, viewN,
    moveToward(m, S, speed, dt) { const dx = S.x - m.x, dz = S.z - m.z, d = Math.hypot(dx, dz) || 1, step = Math.min(speed * dt, Math.max(0, d - .8)), P = { x: m.x + dx / d * step, z: m.z + dz / d * step };
      if (pushOut(P, .32)) { const sl = (m.wideT > 0 ? 1.4 : .6) * (m.sideBias || 1); P.x += -dz / d * step * sl; P.z += dx / d * step * sl; pushOut(P, .32); }
      let det = false; F.edge.block(P); if (!walkable(P.x, P.z)) {
        if (m.def.detour) { if (!(m.avT > 0)) m.avS = m.sideBias || 1; m.avT = 1.2; for (const an of [.6, -.6, 1.2, -1.2, 1.9, -1.9]) { const c = Math.cos(an * m.avS), si = Math.sin(an * m.avS), Q = { x: m.x + (dx * c + dz * si) / d * step, z: m.z + (dz * c - dx * si) / d * step }; pushOut(Q, .32); F.edge.block(Q); if (walkable(Q.x, Q.z)) { P.x = Q.x; P.z = Q.z; det = true; if (an < 0) m.avS = -m.avS; break; } } }
        if (!det) { m.stuck += dt; return false; } m.stuck += dt * .3;   } else if (m.def.detour && m.stuck > 0 && !(m.noPg > 0)) m.stuck = Math.max(0, m.stuck - dt * 1.5);
      if (m.avT > 0) m.avT -= dt;
      if (m.def.detour) { m.pgT = (m.pgT || 0) + dt; if (m.noPg > 0) m.noPg -= dt; if (m.wideT > 0) m.wideT -= dt;
        if (m.pgT >= .5) { if (m.pgX !== undefined && Math.hypot(m.x - m.pgX, m.z - m.pgZ) < speed * .12 && d > 2.5 && speed > 1) { m.sideBias = -(m.sideBias || 1); m.wideT = .9; m.noPg = .6; m.stuck += .5; M.unsticks = (M.unsticks || 0) + 1; } m.pgT = 0; m.pgX = m.x; m.pgZ = m.z; } }
      const moved = Math.hypot(P.x - m.x, P.z - m.z), hx = det ? P.x - m.x : dx, hz = det ? P.z - m.z : dz; m.x = P.x; m.z = P.z; m.y = groundY(m.x, m.z); let a = Math.atan2(hx, hz) - m.yaw; a = Math.atan2(Math.sin(a), Math.cos(a)); m.yaw += a * Math.min(1, dt * 7); m.ph += moved / (m.def.stride || 1.6) * Math.PI;
      if (Math.floor(m.ph / Math.PI) !== m.lastStep) { m.lastStep = Math.floor(m.ph / Math.PI); if (d < 80) { const ft = m.def.feet || { weight: 1, hits: 1 };
        if (F.audio && F.audio.stepAt) F.audio.stepAt([m.x, m.y + .1, m.z], { weight: ft.weight, hits: ft.hits, spread: ft.spread, rate: ft.rate, gain: ft.gain, ref: ft.ref }); else play('thud', { at: [m.x, m.y + .3, m.z], gain: .9, rate: rnd(.8, 1.05), ref: 6 }); } } return true; },
    scare(m, S) { m.jumped = true; setState(m, 'scare', S); M.lastScare = M.t; const d = Math.hypot(m.x - S.x, m.z - S.z); scareFx(1, m.def.flash, m.def.flashT); { const T = m.def.light && m.def.light.strike && m.def.light.strike.thunder; if (T) boltPlay(T); } { const pu = m.def.punch; if (pu) { FXS.push = .9; FXS.pushK = pu.k === undefined ? M.zoomK(.66) : pu.k; FXS.at = pu.at || (q => q.headW || [q.x, q.y, q.z]); FXS.torch = pu.torch ? 1 : 0; } }   play(['scare', 'scare2', 'scare3'][Math.random() * 3 | 0], { gain: 1.25 }) || play('scare', { gain: 1.25 }); play('sting', { gain: .9 }); m.sideBias = Math.random() < .5 ? 1 : -1; m.scareD = d;
      const to = m.def.lunge; if (to && d > to + 1) { const ux = (m.x - S.x) / d, uz = (m.z - S.z) / d; for (const o of [0, .8, -.8, 1.6, -1.6, 2.6, -2.6]) { const P = { x: S.x + ux * to - uz * o, z: S.z + uz * to + ux * o }; pushOut(P, .45); if (walkable(P.x, P.z) && clearLine(S.x, S.z, P.x, P.z)) { m.x = P.x; m.z = P.z; m.y = groundY(P.x, P.z); break; } } }
      m.yaw = Math.atan2(S.x - m.x, S.z - m.z); },
    catchPlayer(m, S) { if (m.def.turnOnCatch && m.state !== 'turn' && !(sight(S, m).on && !m.hidden)) { els(); S.dead = true;   const d = Math.hypot(m.x - S.x, m.z - S.z);
        const ux = d > .05 ? (m.x - S.x) / d : -Math.sin(S.yaw), uz = d > .05 ? (m.z - S.z) / d : -Math.cos(S.yaw); { const P = { x: S.x + ux * (m.def.turnDist || 1.2), z: S.z + uz * (m.def.turnDist || 1.2) }; pushOut(P, .3); m.x = P.x; m.z = P.z; } m.y = groundY(m.x, m.z);
        m.hidden = false; m.yaw = Math.atan2(S.x - m.x, S.z - m.z); m.turn = { y0: S.yaw, p0: S.pitch, beat: false, hw0: m.headW }; setState(m, 'turn', S); return; }
      setState(m, 'caught', S); els(); S.dead = true; scareFx(.8, m.def.flash, m.def.flashT); play('attack', { gain: 1.3 }); play('scare2', { gain: 1 }); darkEl.style.background = '#3a0505'; darkEl.style.opacity = .55;
      F.lastDeath = { cause: 'caught_' + m.def.id, by: m.id, x: +S.x.toFixed(1), z: +S.z.toFixed(1), t: S.t }; (F.hookLog = F.hookLog || []).push('caught_' + m.def.id); if (F.onHook) F.onHook('caught_' + m.def.id, F.lastDeath); },
    giveUp(m, S) { setState(m, 'gone', S); m.cool = M.test ? 12 : 150; } };
  CTX.release = (m, S) => { reset(m, S); if (M.active === m) M.active = null; };
  M.ctx = CTX;
  const COMMON = {
    scare(m, S, dt) { m.yaw = Math.atan2(S.x - m.x, S.z - m.z); if (m.ts > (m.def.scareHold || .7)) { setState(m, 'chase', S); m.chaseT = 0; m.stuck = 0; play(m.def.voice, { at: [m.x, m.y + 3, m.z], gain: 1.1, ref: 12 }); } },
    chase(m, S, dt) { const R = m.def.ranges, d = Math.hypot(m.x - S.x, m.z - S.z); m.chaseT += dt;
      if (S.fall) return CTX.giveUp(m, S);
      if (d < R.catch || (m.def.detour && m.stuck > 1.2 && d < R.catch + 1.7)) return CTX.catchPlayer(m, S);
      let sp = m.def.speed; const ez = m.def.easeIn;
      if (ez) { if (m.chaseT <= dt * 1.5) m.owe = 0; if (m.chaseT < ez) { const k = .55 + .45 * ss(0, ez, m.chaseT); m.owe += sp * (1 - k) * dt; sp *= k; } else if (m.owe > 0) { const ex = Math.min(m.owe, sp * .18 * dt); m.owe -= ex; sp += ex / dt; } }
      CTX.moveToward(m, S, sp, dt);
      if (d > R.giveUp || (m.chaseT > R.tireT && d > R.tireD)) return CTX.giveUp(m, S);
      if (m.stuck > 2.5 && (!m.def.detour || d > (R.keep || 8) || !sight(S, m).on)) CTX.giveUp(m, S); },
    turn(m, S, dt) { const T = m.turn, e = eyeOf(S), H = (m.body ? m.body.height : 3) * (m.def.scale || 1), hz = Math.hypot(m.x - e[0], m.z - e[2]), SW = .28, PB = .7;
      let dy = Math.atan2(m.x - e[0], m.z - e[2]) - T.y0; dy = Math.atan2(Math.sin(dy), Math.cos(dy));
      const cp = cl(Math.atan2(m.y + H * .70 - e[1], hz), -1.2, 1.2), fc = m.headW && m.headW !== T.hw0 ? m.headW : [m.x, m.y + H * .88, m.z], fp = cl(Math.atan2(fc[1] - e[1], Math.hypot(fc[0] - e[0], fc[2] - e[2])), -1.25, 1.25);
      const u = Math.min(1, m.ts / SW), k = 1 - Math.pow(1 - u, 3.5), w = cl((m.ts - SW) / PB, 0, 1), sm = w * w * (3 - 2 * w);
      S.yaw = T.y0 + dy * k; S.pitch = T.p0 + (cp - T.p0) * k + (fp - cp) * sm; m.yaw = Math.atan2(S.x - m.x, S.z - m.z);
      FXS.fovK = (1 + .1 * Math.sin(Math.PI * u)) * (1 - M.zoomK(.45) * sm);
      if (u >= 1 && !T.beat && m.jumped) T.beat = true;   else if (u >= 1 && !T.beat) { T.beat = true; M.lastScare = M.t; scareFx(1, m.def.flash, m.def.flashT); play(['scare', 'scare2', 'scare3'][Math.random() * 3 | 0], { gain: 1.25 }) || play('scare', { gain: 1.25 }); play(m.def.voice, { at: [m.x, m.y + 1.5, m.z], gain: 1.2, ref: 12 }); (F.hookLog = F.hookLog || []).push('turned_' + m.def.id); }
      if (m.ts > SW + PB + .12) CTX.catchPlayer(m, S); },
    caught(m, S, dt) { if (m.ts > .3) { darkEl.style.background = '#000'; darkEl.style.opacity = 1; }
      if (m.ts > 2.1) { const r = M.respawn || [S.x, S.z, S.yaw]; S.x = r[0]; S.z = r[1]; S.yaw = r[2]; S.pitch = 0; S.gy = undefined; S.dead = false; S.deaths = (S.deaths || 0) + 1; darkEl.style.opacity = 0; M.dread = 0; setState(m, 'gone', S); m.hidden = true; m.cool = M.test ? 4 : 150; } },
    gone(m, S, dt) { const s = sight(S, m), sd = m.def.stand;
      if (!m.hidden && sd && s.wide && s.d <= (S.day ? m.def.ranges.seeDay : m.def.ranges.seeDark) + 6) { let a = Math.atan2(S.x - m.x, S.z - m.z) - m.yaw; a = Math.atan2(Math.sin(a), Math.cos(a)); m.yaw += a * Math.min(1, dt * 1.5); if (s.d < (m.def.ranges.wake || 6.5) && m.ts > 1.2 && !S.dead) { setState(m, 'chase', S); m.chaseT = 0; m.stuck = 0; return; } }
      else if (!m.hidden && (sd || !s.on || m.ts > 5 || s.d > 45)) m.hidden = true;
      m.cool -= dt; if (m.cool <= 0 && m.hidden) { const p = m.spot.at(), dh = Math.hypot(p[0] - S.x, p[1] - S.z); if (dh > 30 || M.test) { reset(m, S); if (M.active === m) M.active = null; } } }
  };
  CTX.common = COMMON;
  M.step = function (S, dt) {
    if (M.off || !M.ready) return; punchWide(); M.t += dt; FXS.shake = Math.max(0, FXS.shake - dt); FXS.flick = Math.max(0, FXS.flick - dt); FXS.push = Math.max(0, FXS.push - dt); FXS.dark = Math.max(0, FXS.dark - dt); if (FXS.push <= 0) { FXS.at = null; FXS.torch = 0; } FXS.vig += (FXS.vigTo - FXS.vig) * Math.min(1, dt * 4); FXS.vigTo = 0; if (!M.active || M.active.state !== 'turn') FXS.fovK += (1 - FXS.fovK) * Math.min(1, dt * 3);
    if (LZ.n) lazyTick(S, dt);
    if (!M.active || (M.active.state === 'lurk' && Math.hypot(M.active.x - S.x, M.active.z - S.z) > 140)) { let best = null, bd = 110; for (const m of M.list) { if (m.state !== 'lurk' || !m.body || m.rest > M.t) continue; const d = Math.hypot(m.hx - S.x, m.hz - S.z); if (d < bd) { bd = d; best = m; } }
      if (best !== M.active) { M.active = best; if (best && !best.placed) { home(best, S); best.placed = true; if (!M.test || !M.respawn) M.respawn = [S.x, S.z, S.yaw + Math.PI]; } } }
    const m = M.active; if (m && m.hold) { if (Math.hypot(S.x - m.hold[0], S.z - m.hold[1]) > .25 || (m.hold[2] -= dt) <= 0) m.hold = null; }
    if (m && !m.hold && (m.body || !m.def.lazy)) { m.ts += dt; const fn = (m.def.states && m.def.states[m.state]) || COMMON[m.state]; if (fn) fn(m, S, dt, CTX); }
    if (M.active && M.active.state === 'chase' && M.active.def.chaseFeel !== false) chaseFeel(M.active, S, dt);
    if (PEB.list.length || PEB.dust.length) pebStep(dt);
    dreadStep(S, dt); debugLine(S);
  };
  function chaseFeel(m, S, dt) { const d = Math.hypot(m.x - S.x, m.z - S.z), on = !m.hidden && sight(S, m).on; FXS.vigTo = m.hidden ? 0 : ss(7.5, 2.4, d);
    if (!on) m.lookT = (m.lookT || 0) + dt; else { if (m.lookT > 1 && d < 16) { FXS.fovK = Math.min(FXS.fovK, .8); FXS.vig = Math.max(FXS.vig, .5); M.lookBacks = (M.lookBacks || 0) + 1; } m.lookT = 0; } }
  M.reveal = function (o) { o = o || {}; const S = F.state, m = M.active; if (M.off || !M.ready || !S || !m || !m.body || m.hidden || (m.state !== 'lurk' && m.state !== 'noticed')) return null;
    const h = m.body.height * (m.def.scale || 1), e = eyeOf(S), H = m.headP || (m.def.lookY ? [m.x, m.def.lookY(m), m.z] : [m.x, m.y + h * .9, m.z]), d = Math.hypot(H[0] - S.x, H[2] - S.z); if (d > (o.max || 70)) return null;
    if (!clearLine(S.x, S.z, H[0], H[2]) || rise(e, H)) return null; const on = onScreen(S, H[0], H[1], H[2]); if (!o.dry) { m.revealT = M.t; m.revealOn = on; M.reveals = (M.reveals || 0) + 1; }
    return { id: m.id, name: m.def.name, x: m.x, y: m.y, z: m.z, h: Math.max(h, H[1] - m.y + .2), head: H.slice(), d, on, bearing: Math.atan2(H[0] - S.x, H[2] - S.z) }; };
  let menuEl = null, btnEl = null, dbgEl = null;
  function approach(m) {
    const p = m.spot.at(), D = m.def.testDist || 50, a0 = (m.spot.from === undefined ? 200 : m.spot.from) * Math.PI / 180; let fall = null;
    if (m.spot.stand) { const q = m.spot.stand(); let best = null, bv = -1; for (const D of (m.def.watchD || [0])) for (const o of [0, 1.5, -1.5, 3, -3, 4.5, -4.5, 6, -6, 7.5, -7.5, 9, -9, 10.5, -10.5, 12, -12, 14, -14]) { if (bv >= 3) break; const st = m.spot.stand(o, D), c = F.findClear(st[0], st[1], Math.atan2(p[0] - st[0], p[1] - st[1]) * 180 / Math.PI, 1.6, 4); { const Q = { x: c[0], z: c[1] }; rockOut(Q, .35); c[0] = Q.x; c[1] = Q.z; }
        let v = m.def.home ? viewN(c[0], c[1], p[0], p[1])   : hideAt(p[0], p[1], c[0], c[1], 7, true).view; if (m.def.home && m.spot.up && rockHides(c[0], c[1], groundY(c[0], c[1]) + 1.7, p[0], p[1], groundY(p[0], p[1]) + m.spot.up - .8)) v = Math.min(v, .5);   if (v > bv) { bv = v; best = c; } if (v >= 3) break; } return best; }
    for (const da of [0, .35, -.35, .7, -.7, 1.05, -1.05, 1.5, -1.5, 2.2, -2.2, 3.14]) for (const k of [1, .9, 1.12]) { const a = a0 + da, x = p[0] + Math.sin(a) * D * k, z = p[1] + Math.cos(a) * D * k; if (!walkable(x, z) || F.roads.blocked(x, z, 0)) continue;
      const c = F.findClear(x, z, Math.atan2(p[0] - x, p[1] - z) * 180 / Math.PI, 1.6, 4), h = hideAt(p[0], p[1], c[0], c[1], 7, true); if (!fall || h.view > fall.v) { fall = c; fall.v = h.view; }
      if (h.view >= 3) return c; }
    return fall || [p[0] + Math.sin(a0) * D, p[1] + Math.cos(a0) * D]; }
  function findStart(m) { const p = m.spot.at(); for (let k = 0; k < 60; k++) { const a = Math.random() * 6.2832, D = rnd(50, 80), x = p[0] + Math.sin(a) * D, z = p[1] + Math.cos(a) * D; if (!walkable(x, z) || F.roads.blocked(x, z, 0) || F.edge.out(x, z, 3)) continue; const c = F.findClear(x, z, 0, 1.6, 4), d = Math.hypot(c[0] - p[0], c[1] - p[1]); if (walkable(c[0], c[1]) && d > 46 && d < 84) return c; } return approach(m); }
  M.goto = function (i, mode) { const m = M.list[i], S = F.state; if (!m) return null; M.need(m.def);   const find = mode === 'find', c = find ? findStart(m) : approach(m), L = F.land, w = L.win;
    { const Q = { x: c[0], z: c[1] }; rockOut(Q, .35); c[0] = Q.x; c[1] = Q.z; }
    S.x = c[0]; S.z = c[1]; S.gy = undefined; S.prefer = false; S.fall = null; S.dead = false; S.inForest = true; S.day = false; S.flash = !!(F.torchOK && F.torchOK()); S.torchWas = false;   if (!S.flash) S.adapt = 1; S.pitch = .04;
    if (S.x < w.x0 + 150 || S.x > w.x0 + L.WIN - 150 || S.z < w.z0 + 150 || S.z > w.z0 + L.WIN - 150) L.buildNow(S.x, S.z);
    for (const q of M.list) reset(q, S); M.active = m; m.placed = true; home(m, S); M.dread = 0; M.lastScare = -999; if (darkEl) darkEl.style.opacity = 0;
    S.yaw = Math.atan2(m.x - S.x, m.z - S.z) + (find ? (Math.random() < .5 ? -1 : 1) * rnd(1.3, 2.9) : m.def.lookY ? 0 : i % 2 ? -.16 : .16); if (!find && m.def.lookY) S.pitch = Math.atan2(m.def.lookY(m) - (groundY(S.x, S.z) + 1.7), Math.hypot(m.x - S.x, m.z - S.z));   if (S.safe) { S.safe[0] = S.x; S.safe[1] = S.z; S.safe[2] = S.yaw; } M.respawn = [S.x, S.z, S.yaw];
    for (const q of M.list) q.hold = null;
    if (mode === 'behind') {
      const a = S.yaw, P = { x: S.x + Math.sin(a) * 4, z: S.z + Math.cos(a) * 4 }; pushOut(P, .45); m.x = P.x; m.z = P.z; m.y = groundY(m.x, m.z); m.hidden = false; m.trunk = null; m.yaw = Math.atan2(S.x - m.x, S.z - m.z); S.yaw = Math.atan2(S.x - m.x, S.z - m.z); S.pitch = 0;
      setState(m, 'chase', S); m.chaseT = 0; m.stuck = 0; M.lastScare = M.t; m.hold = [S.x, S.z, 2]; if (S.safe) S.safe[2] = S.yaw; M.respawn = [S.x, S.z, S.yaw]; }
    if (m.def.onGoto) m.def.onGoto(m, S, mode);
    M.log.push({ t: +M.t.toFixed(2), id: m.id, from: find ? 'menu-find' : mode === 'behind' ? 'menu-behind' : 'menu', to: m.state, d: +Math.hypot(m.x - S.x, m.z - S.z).toFixed(1) }); showMenu(false); return { x: S.x, z: S.z, mx: m.x, mz: m.z, d: Math.hypot(m.x - S.x, m.z - S.z) }; };
  const SCENES = (() => { const E = () => F.edge, HK = () => F.HOOKS, LM = () => F.LANDMARKS, un = (ax, az, bx, bz) => { const l = Math.hypot(bx - ax, bz - az) || 1; return [(bx - ax) / l, (bz - az) / l]; };
    const around = (h, d, deg) => () => { let best = null; for (const da of [0, .5, -.5, 1, -1, 1.6, -1.6, 2.3, -2.3, 3.14]) { const a = (deg || 0) * Math.PI / 180 + da, x = h.x + Math.sin(a) * d, z = h.z + Math.cos(a) * d; if (!walkable(x, z)) continue; const c = F.findClear(x, z, Math.atan2(h.x - x, h.z - z) * 180 / Math.PI, 1.3, 3); if (!walkable(c[0], c[1])) continue; const v = clearLine(c[0], c[1], h.x, h.z) ? 1 : 0; if (!best || v > best.v) best = { x: c[0], z: c[1], lx: h.x, lz: h.z, v }; if (v) break; } return best || { x: h.x + d, z: h.z, lx: h.x, lz: h.z }; };
    return [
      { name: 'Opening crash', rows: [{ t: 'walk around it', note: 'night, about 10 m from the car', at: () => around(HK().crash_start, 10, 200)() }, { t: 'by day', note: 'the same place in daylight', at: () => around(HK().crash_start, 10, 200)(), day: true }] },
      { name: 'The wreck in the forest', rows: [{ t: 'near it', note: 'night, 8 m from the overgrown car', at: () => around(HK().wreck_deadFriend, 8, 0)() }] },
      { name: 'Repeat road', rows: [{ t: 'on the tarmac near the cardboard', note: 'night', at: () => { const p = LM().tarmac.find(t => /repeat road/.test(t.holds)), u = un(p.from.x, p.from.z, p.to.x, p.to.z), c = HK().hitchhike_cardboard, t = (c.x - p.from.x) * u[0] + (c.z - p.from.z) * u[1] - 6; return { x: p.from.x + u[0] * t, z: p.from.z + u[1] * t, lx: c.x, lz: c.z }; } }] },
      { name: 'Cliff spur', rows: [{ t: 'from the viewing bay (N 2950)', note: 'night; the spur with its pines stands out across open air. Mind the rim', at: () => { const q = E().pt('N', 2880, -7), l = E().pt('N', 2950, -4); return { x: q[0], z: q[1], lx: l[0], lz: l[1] }; } }] },
      { name: 'Rock wall + sealed doorway', rows: [{ t: 'in the boulder approach, 40 m out', note: 'night: walk in through the boulders to the wall', at: () => { const D = E().DOOR, q = E().pt(D.side, D.a + 3, -40), l = E().pt(D.side, D.a, 0), c = F.findClear(q[0], q[1], 180, 1.3, 3); return { x: c[0], z: c[1], lx: l[0], lz: l[1] }; } }] },
      { name: 'Tunnel', rows: [{ t: 'at the south-west portal', note: 'night, 12 m outside the mouth; the torch works inside only', at: () => { const T = LM().tunnel, u = un(T.nePortal.x, T.nePortal.z, T.swPortal.x, T.swPortal.z); return { x: T.swPortal.x + u[0] * 12, z: T.swPortal.z + u[1] * 12, lx: T.swPortal.x, lz: T.swPortal.z }; }, torch: true }] },
      { name: 'Viaduct', rows: [{ t: 'at the west end', note: 'night, looking along the deck', at: () => { const V = LM().viaduct, u = un(V.eastEnd.x, V.eastEnd.z, V.westEnd.x, V.westEnd.z); return { x: V.westEnd.x + u[0] * 4, z: V.westEnd.z + u[1] * 4, lx: V.eastEnd.x, lz: V.eastEnd.z }; } }] },
      { name: 'Shrine 1', rows: [{ t: 'the safe clearing', note: 'night, 9 m from the shrine', at: () => around(HK().shrine1_safe, 9, 200)() }] },
      { name: 'Shrine 2', rows: [{ t: 'where the class waits', note: 'night, 11 m from the shrine', at: () => around(HK().shrine2_class, 11, 200)() }] },
      { name: 'The pass to the exit', rows: [{ t: 'at the mouth of the pass', note: 'night: the one way out, through the high ground', at: () => { const P = E().PASS, u = un(P.a[0], P.a[1], P.m[0], P.m[1]); return { x: P.a[0] - u[0] * 8, z: P.a[1] - u[1] * 8, lx: P.m[0], lz: P.m[1] }; } }] }
    ]; })();
  M.scenes = SCENES;
  M.gotoScene = function (si, ri) { const sc = SCENES[si], row = sc && sc.rows[ri], S = F.state, L = F.land, w = L.win; if (!row) return null; const c = row.at(), Q = { x: c.x, z: c.z }; rockOut(Q, .35);
    S.x = Q.x; S.z = Q.z; S.gy = undefined; S.prefer = false; S.fall = null; S.dead = false; S.inForest = L.edgeDist(S.x, S.z) > 55; S.day = !!row.day; S.flash = !!row.torch; S.torchWas = false; if (!S.flash) S.adapt = 1; S.pitch = 0; S.yaw = Math.atan2(c.lx - S.x, c.lz - S.z);
    if (S.x < w.x0 + 150 || S.x > w.x0 + L.WIN - 150 || S.z < w.z0 + 150 || S.z > w.z0 + L.WIN - 150) L.buildNow(S.x, S.z);
    for (const q of M.list) { reset(q, S); q.placed = false; } M.active = null; M.dread = 0; M.lastScare = -999; if (darkEl) darkEl.style.opacity = 0; if (S.safe) { S.safe[0] = S.x; S.safe[1] = S.z; S.safe[2] = S.yaw; } M.respawn = [S.x, S.z, S.yaw];
    M.log.push({ t: +M.t.toFixed(2), id: 'scene', from: 'menu-scene', to: sc.name, d: 0 }); showMenu(false); return { x: S.x, z: S.z, yaw: S.yaw, day: S.day, flash: S.flash }; };
  function showMenu(on) { if (!menuEl) buildMenu(); menuEl.style.display = on ? 'block' : 'none'; M.menuOpen = on; if (on && document.exitPointerLock) document.exitPointerLock(); }
  const CREDITS = ['Chase music: "Chase Pulse", "Chase Pulse Faster", "Feral Chase", "Zombie Chase", "Impending Boom", "The Dread", "Ossuary 6 - Air" by Kevin MacLeod (incompetech.com), licensed under Creative Commons: By Attribution 4.0, https:/' + '/creativecommons.org/licenses/by/4.0/ (changed: cut to excerpts and looped) ; "Eviscerate (industrial, electronica, experimental)" by Soularflair (Free Music Archive), licensed under Creative Commons: By Attribution 4.0, https:/' + '/creativecommons.org/licenses/by/4.0/ (changed: excerpt, looped) ; "Hunter-class Lifeform" by vitalezzz (OpenGameArt.org), CC0; "Insistent: background loop" by yd and "Ancient caverns (horror ambient loop)" by congusbongus (OpenGameArt.org), CC0.',
    'Sound effects: OpenGameArt.org contributors (CC0), Wikimedia Commons (public domain / CC0), and horror sound packs supplied by the maker of this game.', 'Bull skull of the dead minotaur: shape from the scan "Cow Cranium" by Benjamin (bencva), UNLV Zooarchaeology Lab, sketchfab.com, licensed under Creative Commons: By Attribution 4.0, reshaped.', 'Full list: assets/forest_audio/CREDITS.md'];
  function buildMenu() {
    const css = document.createElement('style'); css.textContent = '#monMenu{position:fixed;left:0;top:0;right:0;bottom:0;background:rgba(4,7,11,.9);z-index:20;overflow-y:auto;-webkit-overflow-scrolling:touch;touch-action:pan-y;padding:14px 12px 40px;box-sizing:border-box;font:16px/1.3 system-ui,sans-serif;color:#cfd8e2}' +
      '#monMenu h1{font-size:19px;margin:4px 4px 4px;font-weight:600}#monMenu p{margin:2px 4px 12px;color:#8492a3;font-size:14px}#monMenu summary{list-style:none;cursor:pointer;display:flex;align-items:center;min-height:54px;padding:0 14px;margin:0 0 10px;border-radius:10px;font-weight:600;-webkit-tap-highlight-color:transparent}#monMenu summary::-webkit-details-marker{display:none}#monMenu summary:before{content:"\\25B8";display:inline-block;width:22px;color:#e2c58a}#monMenu details[open]>summary:before{content:"\\25BE"}' +
      '#monMenu details.top>summary{font-size:15px;letter-spacing:.09em;text-transform:uppercase;color:#e2c58a;background:#131b25;border:1px solid #3a4c63}#monMenu details.mon{margin-left:10px}#monMenu details.mon>summary{font-size:17px;color:#e6edf5;background:#18222e;border:1px solid #33445a}' +
      '#monMenu .row{margin:0 0 12px 10px;padding:8px 10px 10px;border-left:2px solid #2b3a4c}#monMenu .nm{font-size:16px;color:#e6edf5;font-weight:600;margin-bottom:2px}#monMenu .nt{font-size:13px;color:#8ea0b5;margin-bottom:6px}#monMenu .btns{display:flex;flex-wrap:wrap;gap:8px;margin-top:6px}#monMenu .btns button[data-b]{flex-basis:100%;min-height:56px;background:#141c26;color:#b9c6d6}#monMenu .btns button{flex:1 1 0;margin:0;min-height:58px;text-align:center}' +
      '#monMenu button{display:block;width:100%;min-height:60px;margin:0 0 10px;padding:10px 14px;text-align:left;font:inherit;font-size:17px;color:#e6edf5;background:#18222e;border:1px solid #33445a;border-radius:10px}#monMenu button:active{background:#263649}#monMenu button small{display:block;color:#8ea0b5;font-size:13px;margin-top:2px}#monMenu button.x{background:#10161d;color:#9fb0c4;min-height:50px}' +
      '#monBtn{position:fixed;right:8px;top:8px;z-index:19;min-width:64px;height:46px;padding:0 12px;font:600 14px system-ui,sans-serif;color:#dfe7f0;background:rgba(20,30,42,.8);border:1px solid #3a4c63;border-radius:9px}' +
      '#monMenu details.cred p{font-size:12px;line-height:1.45;margin:2px 14px 9px;color:#8492a3}' +
      '#monDbg{position:fixed;left:8px;top:24px;z-index:5;color:#e2c58a;font:13px/1.35 monospace;text-shadow:0 0 3px #000;pointer-events:none;white-space:pre}';
    document.head.appendChild(css);
    menuEl = document.createElement('div'); menuEl.id = 'monMenu'; menuEl.style.display = 'none';
    { const el = (tag, txt, cls) => { const e = document.createElement(tag); if (txt) e.textContent = txt; if (cls) e.className = cls; return e; };
      const group = (title, open, cls) => { const d = el('details', '', cls); d.open = !!open; d.appendChild(el('summary', title)); return d; };
      const btn = (label, note, title, fn) => { const b = el('button', label); if (note) b.appendChild(el('small', note)); b.dataset.t = title; b.onclick = fn; return b; };
      const line = (name, note) => { const r = el('div', '', 'row'); r.appendChild(el('div', name, 'nm')); if (note) r.appendChild(el('div', note, 'nt')); const bs = el('div', '', 'btns'); r.appendChild(bs); r.btns = bs; return r; };
      menuEl.appendChild(el('h1', 'Test menu'));
      const gs = group('Scenes', false, 'top');   gs.appendChild(el('p', 'Places to walk round and look at. Nothing hunts you unless you walk into its place.'));
      SCENES.forEach((sc, si) => { const r = line(sc.name); sc.rows.forEach((row, ri) => { const b = btn(row.t, row.note, sc.name + ' \u2014 ' + row.t, () => M.gotoScene(si, ri)); b.dataset.s = si + '_' + ri; r.btns.appendChild(b); }); gs.appendChild(r); });
      menuEl.appendChild(gs);
      const gm = group('Monsters', true, 'top'); gm.appendChild(el('p', 'FIND IT: you start 50\u201380 m away, looking somewhere else, and have to find it yourself. WATCH IT: you start a fair way off, facing it, with a clear line to it. Night, no torch (it only works in the tunnel). Push the left stick far (or hold Shift) to run.'));
      const by = new Map(); M.list.forEach((m, i) => { if (m.spot.menu === false) return;   if (!by.has(m.def)) by.set(m.def, []); by.get(m.def).push([m, i]); });
      by.forEach((L, def) => { const g = group(def.name, false, 'mon'); for (const [m, i] of L) { const r = line(m.spot.name, m.spot.note), t = def.name + ' \u2014 ' + m.spot.name + ' \u2014 ';
          const bf = btn('Find it', '', t + 'find it', () => M.goto(i, 'find')), bw = btn('Watch it', '', t + 'watch it', () => M.goto(i, 'watch')); bf.dataset.f = i; bw.dataset.i = i; r.btns.appendChild(bf); r.btns.appendChild(bw); if (def.turnOnCatch && def.behindRow) { const bb = btn('Behind you', '', t + 'behind you', () => M.goto(i, 'behind')); bb.dataset.b = i; r.btns.appendChild(bb); }   g.appendChild(r); } gm.appendChild(g); });
      menuEl.appendChild(gm);
      { const gc = group('Credits', false, 'top cred'); for (const t of CREDITS) gc.appendChild(el('p', t)); menuEl.appendChild(gc); }   }
    M.menuExpand = on => { if (!menuEl) buildMenu(); for (const d of menuEl.querySelectorAll('details')) d.open = on === undefined ? true : !!on; };
    const x = document.createElement('button'); x.className = 'x'; x.textContent = 'Close'; x.onclick = () => showMenu(false); menuEl.appendChild(x);
    document.body.appendChild(menuEl);
    for (const ev of ['touchstart', 'touchmove', 'touchend', 'mousedown', 'click']) menuEl.addEventListener(ev, e => e.stopPropagation());
    btnEl = document.createElement('button'); btnEl.id = 'monBtn'; btnEl.textContent = 'TEST'; btnEl.onclick = () => showMenu(!M.menuOpen); document.body.appendChild(btnEl);
    dbgEl = document.createElement('div'); dbgEl.id = 'monDbg'; document.body.appendChild(dbgEl);
  }
  const NAMES = { lurk: 'lurking', noticed: 'noticed (you saw it)', scare: 'JUMP SCARE', chase: 'CHASING', caught: 'caught you', turn: 'BEHIND YOU', gone: 'gone (gave up)' };
  function debugLine(S) { if (!M.test || !dbgEl) return; const m = M.active; if (!m) { dbgEl.textContent = 'no monster near'; return; } const s = sight(S, m);
    const hs = m.headP && !m.hidden && (m.pk || m.sk) ? headSight(S, m, m.headP) : null;
    dbgEl.textContent = m.def.name + ' \u00b7 ' + (NAMES[m.state] || m.state) + (m.phase && (m.state === 'lurk' || m.state === 'noticed') ? ' [' + m.phase + ']' : '') + ' \u00b7 ' + s.d.toFixed(0) + ' m' + (m.hidden ? ' \u00b7 hidden' : hs ? (hs.lit ? ' \u00b7 its head in your torch' : hs.vis ? ' \u00b7 its head in view' : hs.on ? ' \u00b7 behind a trunk / in fog' : ' \u00b7 off screen') : s.lit ? ' \u00b7 in your torch' : s.vis ? ' \u00b7 in view' : s.on ? ' \u00b7 behind trunks / in fog' : ' \u00b7 off screen') + '\ndeaths ' + (S.deaths || 0) + (M.err ? '\n' + M.err : ''); }
  M.openTest = () => { M.test = true; showMenu(true); };
  addEventListener('keydown', e => { if (e.code === 'KeyT' && M.ready) { M.test = true; showMenu(!M.menuOpen); } if (e.code === 'Escape' && M.menuOpen) showMenu(false); });
  M.define = function (def) { wideAt = 0;   M.defs[def.id] = def; if (def.lazy) LZ.n++; def.spots.forEach((spot, i) => { const m = { id: def.id + '_' + (i + 1), def, spot, body: null, x: 0, y: 0, z: 0, yaw: 0, state: 'lurk', ts: 0 }; M.list.push(m); }); };
  M.reset = S => { for (const m of M.list) { if (m.jumped) m.rest = Math.max(m.rest || 0, M.t + (m.def.rest || 150));   reset(m, S || F.state); } M.active = null; M.dread = 0; };
  M.start = async function () { if (M.off) return;
    try { for (const id in M.defs) { if (M.defs[id].lazy) continue; try { const b = await loadBody(M.defs[id]); for (const m of M.list) if (m.def.id === id) m.body = b; } catch (e) { M.err = 'monsters: ' + id + ': ' + e.message; console.warn(M.err); } }
      for (const m of M.list) reset(m, null); M.ready = true; if (M.test) { buildMenu(); showMenu(true); } }
    catch (e) { M.err = 'monsters: ' + e.message; console.warn(M.err); const el = document.getElementById('err'); if (el) el.textContent += '\n' + M.err; } };
  M.define({
    id: 'neck0', name: 'Long neck', body: { file: 'c_neck0.bin', tint: [.46, .5, .56], des: .55, lift: .012, eyes: { r: .036, glow: .22, fwd: -.012 } }, hollowEyes: true  ,
    light: { strike: { gain: 4, shape: [[0, 1], [.13, 1], [.33, .09], [.37, .09], [.39, .75], [.45, .6], [.6, .09]] } }  ,
    behindRow: true  , rise: true, detour: true, stand: true, flash: .5, flashT: .2  , punch: { k: .62, at: q => q.headP || q.headW || [q.x, q.y + 3.4, q.z] },
    neckSpline: { y0: 1.96, yb: 2, j0: 2.06, dj: .19, y1: 3.5, r: .125, line: [[1.9, -.031, -.102], [2, -.027, -.106], [2.1, -.019, -.111], [2.2, -.011, -.087], [2.3, -.003, -.081], [2.4, .005, -.084], [2.5, .025, -.101], [2.6, .051, -.124], [2.7, .075, -.163], [2.8, .087, -.204], [2.9, .095, -.255], [3, .096, -.312], [3.1, .069, -.39], [3.2, .056, -.45], [3.3, .047, -.51], [3.4, .037, -.555], [3.5, .026, -.602], [3.6, .023, -.665]] }  ,
    grime: { cav: .72, ridge: .35, ao: .55, grime: .5, streak: .45, mud: 1, mudH: .5, rag: .16, splash: .4, hands: .45  , elbows: .55, knees: .7, face: .85, neck: .3, mudCol: [.045, .043, .04], cakeCol: [.03, .029, .027] }  ,
    dead: {}  , voice: 'neck0', sounds: ['neck0'], feet: { weight: 1.4, hits: 1, ref: 16, gain: 2.2 }  ,
    scale: 1, lodNear: 24, speed: 5.1, stride: 1.9, dread: 1, testDist: 24, scareHold: 1.0, plant: true, easeIn: .5, neckChain: { y0: 1.95, y1: 2.11, y2: 2.33, y3: 2.53, cx: -.02, cxk: .1375, r: .1, piv: [[-.02, 2.02, -.118], [.015, 2.42, -.09], [.093, 2.82, -.245]] }  , turnOnCatch: true, turnDist: 3.1  ,
    lunge: 9.5, ranges: { seeTorch: 30, seeDark: 33, seeDay: 70, trigger: 16, catch: 1.5, giveUp: 40, tireT: 10, tireD: 11  , hopMin: 10, stalk: 85, leash: 110  , keep: 8, wake: 6.5 }  ,
    spots: [
      { name: 'deep forest, north-east of the viaduct', note: 'far from any path', at: () => [2400, 2600], from: 200 },
      { name: 'beside the end of the old road', note: 'where the marker posts end', at: () => [3199, 2898], from: 200 },
      { name: 'old stand near the first footpath', note: 'ten minutes from the meadow', at: () => [742, 462], from: 215 }
    ],
    reset(m) { m.tilt = 0; m.tiltTo = 0; m.headYaw = 0; m.bF = m.bS = m.bL = null; nkReset(m); },
    onGoto(m, S, mode) { if (mode === 'find' || mode === 'behind') return;
      const a = Math.atan2(m.x - S.x, m.z - S.z); let k = null; for (const D of [9, 8.5, 9.5, 8, 10.5, 11.5]) { k = nkTrunk(m, S, S.x + Math.sin(a) * D, S.z + Math.cos(a) * D, 3, H => { const dd = Math.hypot(H[0] - S.x, H[2] - S.z); return dd > 7.6 && dd < 12; }); if (k) break; }
      if (k) { peekSet(m, k.t, S.x, S.z, k.sd, rnd(3.1, 3.5)); m.pk.k = 1; m.pk.b = m.pk.bT = .5; } else nkHere(m, S); m.grace = 3; const H = m.pk && peekHead(m); if (!H) return;
      S.yaw = Math.atan2(H[0] - S.x, H[2] - S.z) + (m.pk.sd > 0 ? .1 : -.1); S.pitch = .5 * Math.atan2(H[1] - eyeOf(S)[1], Math.hypot(H[0] - S.x, H[2] - S.z)); if (S.safe) S.safe[2] = S.yaw; M.respawn = [S.x, S.z, S.yaw]; },
    eyeDark(m, d) { return d < 6.5 ? 1 : 0; },
    eyeK(m, d) { const nk = Math.pow(ss(6.5, 13, d), 2);
      if (m.state === 'chase' || m.state === 'scare' || m.state === 'turn') return 2.4 * nk;
      const t = performance.now() / 1000 + m.z * .013, per = 3.2 + 1.6 * (.5 + .5 * Math.sin(m.x)), ph = t % per, blink = ph < .15 || (ph > .42 && ph < .52 && Math.sin(t * .21) > .4);
      const far = Math.min(1, Math.max(0, (d - 12) / 28));
      return blink ? 0 : (1.15 + .15 * Math.sin(t * .6)) * (1 + 1.1 * far) * nk * (m.pk ? 1.6 * ss(.25, .85, m.pk.k) : 1); },
    pose(m) { return blendPose(m, m.def.poseRaw(m), m.state === 'turn' || m.state === 'scare' || !!m.pk || !!m.sk); },
    poseRaw(m) {
      if (m.state === 'chase') return neckRun(m);
      if (m.sk && m.state !== 'turn' && m.state !== 'gone') return neckStrikePose(m);
      if (m.pk && (m.state === 'lurk' || m.state === 'noticed')) return neckPeekPose(m);
      if (m.state === 'scare' || m.state === 'turn') { const k = m.state === 'turn' ? 1 : Math.min(1, m.ts / .22); return { lean: -.14 * k, chest: -.1 * k, headPitch: .2 * k, tilt: m.tilt + (.75 - m.tilt) * k, headYaw: 0, arm: [0, 0], spread: [.04, .04], elbow: [.08, .08] }; }
      const t = performance.now() / 1000 + m.x * .01;
      const sw = Math.sin(t * .42);
      return { tilt: m.tilt + .22 * sw + .03 * Math.sin(t * 1.13), headYaw: m.headYaw + .12 * Math.sin(t * .42 - .8), headPitch: .05 * Math.sin(t * .39 + .7), twist: .07 * sw, lean: .03 * Math.sin(t * .23) };
    },
    states: { lurk: neckStalk, noticed: neckStalk,
      scare(m, S, dt, X) { const q = m.sk; if (!q) return COMMON.scare(m, S, dt);
        const e = eyeOf(S), t = m.ts, kk = Math.min(1, dt * 3); m.lookP = m.lookP ? [m.lookP[0] + (e[0] - m.lookP[0]) * kk, m.lookP[1] + (e[1] - m.lookP[1]) * kk, m.lookP[2] + (e[2] - m.lookP[2]) * kk] : e;
        if (t < .45 && !S.dead) { const h = m.headP, kk2 = Math.min(1, dt * 9); let a = Math.atan2(h[0] - S.x, h[2] - S.z) - S.yaw; a = Math.atan2(Math.sin(a), Math.cos(a)); S.yaw += a * kk2; S.pitch += (Math.atan2(h[1] - e[1], Math.hypot(h[0] - S.x, h[2] - S.z)) - S.pitch) * kk2; }
        q.k = t < 1.05 ? 1 : 1 - Math.pow(cl((t - 1.05) / .5, 0, 1), 2); q.roll += (q.sd * .3 - q.roll) * Math.min(1, dt * 1.1);   q.rk = 1 - ss(1.5, 1.9, t); q.w = 1 - ss(1.88, 2.08, t); skHead(m);
        if (t > 2.1) { m.sk = null; m.headP = null; setState(m, 'chase', S); m.chaseT = 0; m.stuck = 0; X.play(m.def.voice, { at: [m.x, m.y + 3, m.z], gain: 1.1, ref: 12 }); } }
    }
  });
  const nkT = (real, test) => M.test ? test : real, r3 = v => Math.round(v * 1000) / 1000, r2 = v => Math.round(v * 100) / 100;
  function nkReset(m) { m.phase = 'far'; m.pk = null; m.sk = null; m.headP = null; m.lookP = null; m.pt = 0; m.watchT = 0; m.still = 0; m.unT = 0; m.sawT = 0; m.reT = 0; m.glimpses = 0; m.fake = false; m.flanked = false; m.tries = 0; m.lull = 0; m.lull2 = 0; m.lastGl = -999; m.revealT = -999; m.setT = 0; m.openAt = 0; m.un = 0; m.near = 0; m.grace = 0; m.wx = undefined; m.wv = 0; }
  function nkLog(m, S, from, to) { M.log.push({ t: +M.t.toFixed(2), id: m.id, from, to, d: +Math.hypot(m.x - S.x, m.z - S.z).toFixed(1), seen: nkSeen(S, m) }); if (M.log.length > 400) M.log.shift(); }
  function headSight(S, m, H) { const e = eyeOf(S), R = m.def.ranges, v = [H[0] - e[0], H[1] - e[1], H[2] - e[2]], l = Math.hypot(v[0], v[1], v[2]) || 1, cp = Math.cos(S.pitch), c = (v[0] * cp * Math.sin(S.yaw) + v[1] * Math.sin(S.pitch) + v[2] * cp * Math.cos(S.yaw)) / l;
    const fd = S.flashDir || [cp * Math.sin(S.yaw), Math.sin(S.pitch), cp * Math.cos(S.yaw)], beam = (v[0] * fd[0] + v[1] * fd[1] + v[2] * fd[2]) / l, d = Math.hypot(H[0] - S.x, H[2] - S.z), on = !m.hidden && onScreen(S, H[0], H[1], H[2]);
    const far = S.day ? R.seeDay : S.flash && beam > .94 ? R.seeTorch : R.seeDark, free = on && clearLine(S.x, S.z, H[0], H[2]) && !rise(e, H), vis = free && d < far; return { d, on, free, vis, c, beam, lit: vis && !S.day && (c > .985 || (S.flash && beam > .975)) }; }
  function nkSeen(S, m) { if (m.hidden) return false; const R = m.def.ranges, far = S.day ? R.seeDay : R.seeDark, H = m.headP, y = m.y; if (Math.hypot(m.x - S.x, m.z - S.z) > far && (!H || Math.hypot(H[0] - S.x, H[2] - S.z) > far)) return false;
    return !!((H && onScreen(S, H[0], H[1], H[2]) && clearLine(S.x, S.z, H[0], H[2])) || ((onScreen(S, m.x, y + 1.2, m.z) || onScreen(S, m.x, y + 2.6, m.z)) && viewN(S.x, S.z, m.x, m.z) >= 1)); }
  function peekSet(m, t, fx, fz, sd, h, keep) { const r = trunkR(t), dx = t[0] - fx, dz = t[2] - fz, l = Math.hypot(dx, dz) || 1, ux = dx / l, uz = dz / l, px = -uz * sd, pz = ux * sd, o = keep && m.pk;
    m.pk = { t, r, sd, h, ux, uz, px, pz, k: o ? o.k : 0, b: o ? o.b : 0, bT: o ? o.bT : l > 20 ? 1 : l > 13.5 ? .45 : 0, b0: o ? o.b0 : 0, roll: o ? o.roll : (l > 17 ? rnd(.25, .6) : rnd(.7, 1.1)) * (Math.random() < .75 ? sd : -sd) }; m.trunk = t; return peekHead(m); }
  function peekHead(m) { const q = m.pk, b = q.b, bk = (q.r + .42) * (1 - .55 * b), sw = b * (q.r + .36), a0 = Math.atan2(q.px, q.pz); let da = Math.atan2(-q.ux, -q.uz) - a0; da = Math.atan2(Math.sin(da), Math.cos(da));
    m.x = q.t[0] + q.ux * bk + q.px * sw; m.z = q.t[2] + q.uz * bk + q.pz * sw; m.y = groundY(m.x, m.z); m.yaw = a0 + da * b; const o = -.04 + q.k * (q.r + .31) + b * .14; return (m.headP = [q.t[0] + q.px * o + q.ux * .06, groundY(q.t[0], q.t[2]) + q.h, q.t[2] + q.pz * o + q.uz * .06]); }
  function neckPeekPose(m) { const q = m.pk, t = performance.now() / 1000 + m.x * .01, sw = 1 - (m.still || 0), H = peekHead(m), L = m.lookP || [H[0] - q.ux * 8, H[1] - 1.4, H[2] - q.uz * 8];
    return { lean: -.04, arm: [.03, .03], spread: [.03, .03], elbow: [.06, .06], reach: { e: [r3(H[0] + q.px * .03 * sw * Math.sin(t * .47)), r3(H[1] + .02 * sw * Math.sin(t * .31 + 1)), r3(H[2] + q.pz * .03 * sw * Math.sin(t * .47))], look: [r2(L[0]), r2(L[1]), r2(L[2])], roll: r3(q.roll + .07 * sw * Math.sin(t * .39)), k: 1, w: 1 } }; }
  function nkTrunk(m, S, x, z, reach, test) { const C = []; eachTree(x - reach, z - reach, x + reach, z + reach, t => { const tt = F.TREE_TYPES[t[5]]; if (tt.k === 'young') return; const r = trunkR(t); if (r < .19) return; const d = Math.hypot(t[0] - x, t[2] - z); if (d < reach) C.push([d - r * 5, t]); });
    C.sort((a, b) => a[0] - b[0]);
    for (const c of C.slice(0, 6)) { const t = c[1], r = trunkR(t), dx = t[0] - S.x, dz = t[2] - S.z, l = Math.hypot(dx, dz) || 1, ux = dx / l, uz = dz / l, s0 = Math.random() < .5 ? 1 : -1, B = { x: t[0] + ux * (r + .42), z: t[2] + uz * (r + .42) };
      if (!walkable(B.x, B.z) || pushOut({ x: B.x, z: B.z }, .2)) continue;
      for (const sd of [s0, -s0]) { const o = r + .27, H = [t[0] - uz * sd * o + ux * .06, 0, t[2] + ux * sd * o + uz * .06]; if (!clearLine(S.x, S.z, H[0], H[2]) || rise(eyeOf(S), [H[0], groundY(t[0], t[2]) + 2.2, H[2]]) || (test && !test(H, B, t))) continue;
        if (l > 13.5 && pushOut({ x: t[0] + ux * (r + .42) * .45 - uz * sd * (r + .36), z: t[2] + uz * (r + .42) * .45 + ux * sd * (r + .36) }, .2)) continue;   return { t, sd }; } }
    return null; }
  function nkEdge(m, S, far) { const hd = m.wv > .8 && m.wa !== undefined ? m.wa : S.yaw, R = m.def.ranges; for (let i = 0; i < 6; i++) { const a = hd + rnd(-.1, .1) * (1 + i)  , D = far + rnd(6, 10)  , x = S.x + Math.sin(a) * D, z = S.z + Math.cos(a) * D; if (Math.hypot(x - m.hx, z - m.hz) > R.leash) continue;
      const k = nkTrunk(m, S, x, z, 5, H => Math.hypot(H[0] - S.x, H[2] - S.z) > far + 5.5); if (k) return k; } return null; }
  function nkSide(m, S, d0, d1, a0, a1) { const R = m.def.ranges; for (let i = 0; i < 8; i++) { const a = S.yaw + rnd(a0, a1) * (Math.random() < .5 ? -1 : 1), D = rnd(d0, d1), x = S.x + Math.sin(a) * D, z = S.z + Math.cos(a) * D; if (Math.hypot(x - m.hx, z - m.hz) > R.leash) continue;
      const k = nkTrunk(m, S, x, z, 4, (H, B) => { const dd = Math.hypot(H[0] - S.x, H[2] - S.z), gy = groundY(B.x, B.z); return dd >= d0 - 1 && dd <= d1 + 2 && !onScreen(S, H[0], gy + 2.4, H[2], 1.3) && !onScreen(S, H[0], gy + 3.6, H[2], 1.3) && !onScreen(S, B.x, gy + 1.2, B.z, 1.3); }); if (k) return k; } return null; }
  function nkGo(m, S, k, h, why) { const was = nkSeen(S, m); peekSet(m, k.t, S.x, S.z, k.sd, h); if (m.pk.bT > .3) m.pk.h = rnd(3.2, 3.6); m.pk.k = 0; peekHead(m); m.hidden = false; m.unT = 0; m.watchT = 0; m.still = 0; m.hops++; m.pt = 0; nkLog(m, S, 'move', why); if (was) M.log[M.log.length - 1].seen = true; }
  function nkHere(m, S) { const t = m.trunk; if (!t || trunkR(t) < .14) { const k = nkTrunk(m, S, m.x, m.z, 12, null); if (!k) return false; peekSet(m, k.t, S.x, S.z, k.sd, rnd(3.2, 3.6)); m.pk.k = 1; m.pk.b = m.pk.bT; peekHead(m); return true; }
    for (const sd of [1, -1]) { peekSet(m, t, S.x, S.z, sd, rnd(3.2, 3.6)); m.pk.k = 1; m.pk.b = m.pk.bT; const H = peekHead(m); if (clearLine(S.x, S.z, H[0], H[2])) break; } return true; }
  function strikeAt(m, S, wide) { const e = eyeOf(S); let best = null, bs = -1e9;
    eachTree(S.x - 3.2, S.z - 3.2, S.x + 3.2, S.z + 3.2, t => { const tt = F.TREE_TYPES[t[5]]; if (tt.k === 'young') return; const r = trunkR(t); if (r < .17) return; const dx = t[0] - S.x, dz = t[2] - S.z, l = Math.hypot(dx, dz); if (l < r + 1 || l > 2.9) return;
      let a = Math.atan2(dx, dz) - S.yaw; a = Math.atan2(Math.sin(a), Math.cos(a)); if (Math.abs(a) > (wide ? 2.3 : 1.15)) return; const ux = dx / l, uz = dz / l;
      for (const sd of [1, -1]) { const px = -uz * sd, pz = ux * sd, rr = r + .26, H = [t[0] + (ux * -.227 + px * .974) * rr, e[1] - .07, t[2] + (uz * -.227 + pz * .974) * rr]; if (!clearLine(S.x, S.z, H[0], H[2])) continue;
        let ha = Math.atan2(H[0] - S.x, H[2] - S.z) - S.yaw; ha = Math.atan2(Math.sin(ha), Math.cos(ha)); const sc = -Math.abs(ha) * 2 - Math.abs(l - 1.9); if (sc <= bs) continue;
        for (const D of [3.1, 2.6, 3.6]) { let ok = null; for (const off of [0, .5 * sd, -.5 * sd]) { const B = { x: t[0] + ux * D - uz * off, z: t[2] + uz * D + ux * off }; pushOut(B, .4); if (!walkable(B.x, B.z) || Math.hypot(B.x - S.x, B.z - S.z) < 4.2 || !clearLine(B.x, B.z, t[0] + px * (r + .5) + ux * .4, t[2] + pz * (r + .5) + uz * .4)) continue; ok = B; break; }
          if (ok) { bs = sc; best = { t, r, sd, ux, uz, px, pz, bx: ok.x, bz: ok.z }; break; } } } });
    return best; }
  function skHead(m) { const q = m.sk, th = 1.8 * q.k, c = Math.cos(th), si = Math.sin(th), rr = q.r + .26; return (m.headP = [q.t[0] + (q.ux * c + q.px * si) * rr, q.ey + .55 * (1 - q.k) * (1 - q.k), q.t[2] + (q.uz * c + q.pz * si) * rr]); }
  function neckStrikePose(m) { const q = m.sk, e = skHead(m), L = m.lookP || e; return { lean: -.22, chest: -.14, arm: [.2, .2], spread: [.05, .05], elbow: [.12, .12], reach: { e: [r3(e[0]), r3(e[1]), r3(e[2])], look: [r2(L[0]), r2(L[1]), r2(L[2])], roll: r3(q.roll), k: r3(q.rk), w: r3(q.w) } }; }
  function nkGlimpse(m, S, X) { if (m.state === 'lurk') { setState(m, 'noticed', S); X.play('notice', { gain: .35 }); } m.glimpses++; if (m.phase === 'flank') m.fake = true; m.lastGl = M.t; m.phase = 'draw'; m.pt = 0; m.watchT = 0; m.still = 1; if (m.pk) m.pk.b0 = m.pk.b; nkLog(m, S, 'peek', 'draw'); }
  M.neck = { headSight, nkSeen, strikeAt, peekHead, nkT };
  function neckStalk(m, S, dt, X) { const R = m.def.ranges, e = eyeOf(S), far = S.day ? R.seeDay : R.seeDark, dH = Math.hypot(m.hx - S.x, m.hz - S.z), kk = Math.min(1, dt * 5); m.pt += dt;
    m.lookP = m.lookP ? [m.lookP[0] + (e[0] - m.lookP[0]) * kk, m.lookP[1] + (e[1] - m.lookP[1]) * kk, m.lookP[2] + (e[2] - m.lookP[2]) * kk] : e;
    { const mx = S.x - (m.wx === undefined ? S.x : m.wx), mz = S.z - (m.wx === undefined ? S.z : m.wz), v = Math.min(9, Math.hypot(mx, mz) / Math.max(dt, 1e-3)); m.wv += (v - m.wv) * Math.min(1, dt * 4); if (v > .8 && v < 8.9) m.wa = Math.atan2(mx, mz); m.wx = S.x; m.wz = S.z; }
    if (m.grace > 0) m.grace -= m.wv > .8 ? dt * 6 : dt;
    if (dH > R.leash + 25 && m.phase !== 'far') { if (m.state !== 'lurk') setState(m, 'lurk', S); nkReset(m); m.hidden = false; home(m, S); nkLog(m, S, 'left', 'home'); return; }
    const ph = m.phase;
    if (ph === 'far' || ph === 'flank') {
      if (!m.pk && !nkHere(m, S)) { const s = X.sight(S, m); neckHead(m, S, dt, s); if (s.d < R.trigger && (s.vis || s.d < 9)) return X.scare(m, S); return; }
      const q = m.pk, hs = headSight(S, m, peekHead(m)), bs = X.sight(S, m), seen = (hs.on && hs.free && hs.d < far + 2) || bs.vis;
      if (!seen) { q.k = Math.min(1, q.k + dt / 1.5); q.b = Math.min(q.bT, q.b + dt / 1.5);
        const dx = q.t[0] - S.x, dz = q.t[2] - S.z, l = Math.hypot(dx, dz) || 1; if ((dx * q.ux + dz * q.uz) / l < .992) peekSet(m, q.t, S.x, S.z, q.sd, q.h, true); }
      m.still += ((seen ? 1 : 0) - m.still) * Math.min(1, dt * 6); m.unT = seen ? 0 : m.unT + dt;
      const rev = M.t - m.revealT < .5 && m.revealOn, gR = S.day ? 45 : hs.lit ? 18 : 13  , watched = (hs.vis && !(m.grace > 0) && ((hs.d < gR && (hs.c > .93 || hs.lit)) || hs.d < 8)) || rev;
      m.watchT = watched ? m.watchT + dt : Math.max(0, m.watchT - dt * .5);
      if (bs.d < 3.6 || (ph === 'flank' && bs.d < 6 && (hs.vis || bs.vis) && m.watchT > .25)) { m.pk = null; m.headP = null; return X.scare(m, S); }
      if (m.watchT > (hs.d < 14 ? .45 : .7) || rev) return nkGlimpse(m, S, X);
      if (seen) return; m.reT -= dt; if (m.reT > 0) return; m.reT = .5;
      if (ph === 'flank') { if (hs.d > 27 || m.pt > nkT(24, 9)) { m.hidden = true; m.phase = 'set'; m.setT = 0; m.pt = 0; nkLog(m, S, 'flank', 'set'); } return; }
      if (dH > R.stalk) { if (Math.hypot(m.x - m.hx, m.z - m.hz) > 12) { home(m, S); m.pk = null; nkLog(m, S, 'move', 'home'); } return; }
      if (hs.d < 32) m.sawT += .5; if (m.sawT > nkT(60, 50)) { m.hidden = true; m.phase = 'set'; m.setT = 0; m.pt = 0; m.lull2 = 0; nkLog(m, S, 'far', 'set'); return; }
      if (hs.d > far + 13 || m.unT > nkT(14, 7) || (hs.d < 9 && !hs.on)) { const k = hs.d > far + 13 ? nkEdge(m, S, far) : nkSide(m, S, 14, 22, 1.05, 1.75); if (k) nkGo(m, S, k, rnd(2.9, 3.5), 'far'); m.unT = Math.min(m.unT, nkT(8, 4)); }
      return; }
    if (ph === 'draw') { const q = m.pk, bd = Math.hypot(m.x - S.x, m.z - S.z); if (bd < 3.2) { m.pk = null; m.headP = null; return X.scare(m, S); } if (bd < 6.5) m.pt += dt * 1.2;
      q.b = q.b0 * (1 - ss(.45, 1.6, m.pt)); q.k = 1 - ss(q.b0 > 0 ? 1 : .45, 2.05, m.pt); peekHead(m);
      if (m.pt > 2.1) { m.phase = 'away'; m.pt = 0; m.reT = 0; m.lull = m.glimpses <= 1 && !m.fake ? nkT(rnd(10, 18), rnd(2.5, 4)) : 0; m.lull2 = nkT(rnd(9, 16), rnd(3, 4.5));   nkLog(m, S, 'draw', 'away'); } return; }
    if (ph === 'away') { if (!m.hidden) { const s = X.sight(S, m); if (!s.on || !s.vis) m.hidden = true; else { if (s.d < 6.5) { m.pk = null; m.headP = null; return X.scare(m, S); } return; } }
      m.lull -= dt; if (m.lull > 0) return; m.reT -= dt; if (m.reT > 0) return; m.reT = .4;
      if (m.glimpses >= 1 && !m.fake && !m.flanked && m.tries < 8) { const k = nkSide(m, S, 8, 12.5, 1.2, 2.5); m.tries++; if (k) { nkGo(m, S, k, rnd(1.9, 2.7), 'flank'); m.flanked = true; m.phase = 'flank'; } return; }
      m.phase = 'set'; m.setT = 0; m.pt = 0; nkLog(m, S, 'away', 'set'); return; }
    if (ph === 'set') { m.hidden = true; m.setT += dt; if (M.t - m.lastGl < m.lull2 || M.t - M.lastScare < nkT(60, 6)) return;
      m.reT -= dt; if (m.reT > 0) return; m.reT = .12;
      if (m.setT > nkT(40, 12)) { m.phase = 'open'; m.pt = 0; m.openAt = 0; m.pk = null; m.headP = null; nkLog(m, S, 'set', 'open'); return; }
      if (m.wv > 4.6 || S.fall || S.dead) return;
      const k = strikeAt(m, S, m.setT > nkT(12, 5) || m.wv < .3); if (!k) return;
      k.k = 0; k.rk = 1; k.w = 1; k.ey = e[1] - .07; k.roll = 1.2 * k.sd;   m.sk = k; m.pk = null; m.x = k.bx; m.z = k.bz; m.y = groundY(m.x, m.z); m.yaw = Math.atan2(k.t[0] - m.x, k.t[2] - m.z); m.hidden = false; m.phase = 'strike'; m.pt = 0; skHead(m); nkLog(m, S, 'set', 'strike'); return; }
    if (ph === 'strike') { const q = m.sk, u = Math.min(1, m.pt / .36); q.k = 1 - Math.pow(1 - u, 3); skHead(m); if (u >= 1) { m.phase = 'hit'; X.scare(m, S); } return; }
    if (ph === 'open') { const s = X.sight(S, m);
      if (!m.openAt) { m.hidden = true; m.reT -= dt; if (m.reT > 0) return; m.reT = .4;
        for (let i = 0; i < 6; i++) { const a = S.yaw + rnd(1.9, 3.14) * (Math.random() < .5 ? -1 : 1), D = rnd(8.8, 11), h = X.hideAt(S.x + Math.sin(a) * D, S.z + Math.cos(a) * D, S.x, S.z, 4, true), y = X.groundY(h.x, h.z), dd = Math.hypot(h.x - S.x, h.z - S.z);
          if (!X.walkable(h.x, h.z) || dd < 7.5 || dd > 12.5 || h.view < 2.01 || X.onScreen(S, h.x, y + 2, h.z, 1.3) || X.onScreen(S, h.x, y + 3.7, h.z, 1.3)) continue;
          m.x = h.x; m.z = h.z; m.y = y; m.yaw = Math.atan2(S.x - m.x, S.z - m.z); m.hidden = false; m.openAt = M.t; m.un = 0; m.near = 0; m.headYaw = 0; m.hops++; nkLog(m, S, 'move', 'open'); break; } return; }
      neckHead(m, S, dt, s); if (s.vis) { m.near += dt; if (m.near > .35) return X.scare(m, S); } else m.near = 0;
      m.un = s.vis ? 0 : m.un + dt; if (m.un > 2.6 || s.d < 5) return X.scare(m, S);
      if (s.d > 20 && !s.wide) { m.openAt = 0; m.hidden = true; } return; }
  }
  const BLEND = .3;
  const autoAnkle = p => [0, 1].map(s => -((p.thigh ? p.thigh[s] : 0) + (p.knee ? p.knee[s] : 0)) * .6);
  function lerpPose(a, b, k) { const o = {}; for (const key in Object.assign({}, a, b)) { let x = a[key], y = b[key]; if (key === 'reach') { if (y) o.reach = y; continue; }   if (key === 'ankle') { x = x || autoAnkle(a); y = y || autoAnkle(b); }
      if (Array.isArray(x) || Array.isArray(y)) { const n = (x || y).length; o[key] = []; for (let i = 0; i < n; i++) { const u = x ? x[i] : 0, v = y ? y[i] : 0; o[key].push(u + (v - u) * k); } } else o[key] = (x || 0) + ((y || 0) - (x || 0)) * k; } return o; }
  function blendPose(m, raw, hard) { if (m.bS !== m.state) { m.bF = hard || !m.bL ? null : m.bL; m.bS = m.state; }
    let out = raw; if (m.bF) { const k = ss(0, BLEND, m.ts); if (k >= 1) m.bF = null; else out = lerpPose(m.bF, raw, k); } m.bL = out; return out; }
  const NR = { D: .32, front: .4, lift: .3, toeUp: .1, toeOff: -.75, kv: 1, kv1: 1, la: .025, qa: .3, p1: 1.3, H0: .94, A: .02, bPh: .22, lean: -.3, lo: .025, co: .03, chest: -.12, tw: .07, roll: .05, cRoll: .05, cYaw: .12, arm: .55, armLag: .35, shrug: .11, sb: .025, prot: .06, np: .03, nPh: .2, nk: -.3, nlag: .6, head: .34 };
  function neckK(body) { if (body.nk) return body.nk; const bd = body.bd, L = body.near, K = { leg: [] };
    for (let s = 0; s < 2; s++) { const b = 13 + s, Aa = bd[b], H = bd[9 + s], Kn = bd[11 + s]; let lo = 1e9, hz = -1e9, tz = 1e9; for (let i = 0; i < L.n; i++) if (L.B[i * 2] === b && L.W[i] < .5) lo = Math.min(lo, L.P[i * 3 + 1]);
      const fv = []; for (let i = 0; i < L.n; i++) if (L.B[i * 2] === b && L.W[i] < .5 && L.P[i * 3 + 1] < Aa[1]) { const y = L.P[i * 3 + 1], z = L.P[i * 3 + 2]; if (y < lo + .03) { hz = Math.max(hz, z); tz = Math.min(tz, z); } if (i % 3 === 0 || y < lo + .03) fv.push(y - Aa[1], z - Aa[2]); }
      K.leg.push({ fv, up: Aa[1] - lo, heel: hz - Aa[2], toe: tz - Aa[2], l1: Math.hypot(Kn[1] - H[1], Kn[2] - H[2]), l2: Math.hypot(Aa[1] - Kn[1], Aa[2] - Kn[2]), t0: Math.atan2(-(Kn[2] - H[2]), -(Kn[1] - H[1])), s0: Math.atan2(-(Aa[2] - Kn[2]), -(Aa[1] - Kn[1])) }); }
    return (body.nk = K); }
  function neckRun(m) { const K = neckK(m.body), bd = m.body.bd, G = NR, ph = m.ph, Ls = m.def.stride, TP = 2 * Math.PI, frac1 = x => x - Math.floor(x);
    const dr = .6 * Math.sin(ph * .29 + 1.3) + .4 * Math.sin(ph * .173 + .4), dr2 = Math.sin(ph * .21 + 2.1);
    const bz = Math.cos(2 * ph - 2 * G.bPh * Math.PI), hj = G.H0 - G.A * (1 + .14 * Math.sin(ph + .5) + .12 * dr) * bz;
    const lean = G.lean - G.lo * Math.cos(2 * ph - .6 * Math.PI), tw = G.tw * Math.cos(ph - .25), roll = G.roll * Math.cos(ph - .7), R0 = m3(rotY(tw), m3(rotX(lean), rotZ(roll)));
    const hip = [0, 1].map(s => mv(R0, sub(bd[9 + s], bd[0]))), bob = bd[0][1] + (hip[0][1] + hip[1][1]) / 2 - hj;
    const o = { lean, bob, twist: tw, roll, legLock: 1, chest: G.chest - G.co * Math.cos(2 * ph - .7 * Math.PI), cYaw: -G.cYaw * Math.cos(ph - .4), cRoll: -G.cRoll * Math.cos(ph - .7), thigh: [0, 0], knee: [0, 0], ankle: [0, 0], lift: [0, 0] };
    const FT = []; for (let s = 0; s < 2; s++) { const f = K.leg[s], u = frac1(ph / TP + s * .5), D = G.D, ex = D * 2 * Ls, F0 = ex * G.front, Ob = F0 - ex; let off, lift = 0, pit = 0, piv = 0;
      if (u < D) { off = F0 - u * 2 * Ls; const a = u / D; if (a < .15) { pit = G.toeUp * (1 - ss(0, .15, a)); piv = 1; } else if (a > .45) { pit = G.toeOff * ss(.45, 1, a); piv = -1; } }
      else { const q = (u - D) / (1 - D), q2 = q * q, q3 = q2 * q, mt = -(1 - D) * 2 * Ls; off = (2 * q3 - 3 * q2 + 1) * Ob + (-2 * q3 + 3 * q2) * F0 + (q3 - 2 * q2 + q) * mt * G.kv + (q3 - q2) * mt * G.kv1;
        lift = G.la * ss(0, .04, q) * (1 - ss(.8, 1, q)) + G.lift * (s ? .9 : 1) * (1 + .1 * dr2) * Math.pow(Math.sin(Math.PI * cl((q - G.qa) / (1 - G.qa), 0, 1)), G.p1);   pit = G.toeOff + .4 * ss(0, .4, q) + (G.toeUp - G.toeOff - .4) * ss(.4, .88, q); piv = pit < 0 ? -1 : 1; }
      let ay = f.up + lift, az = -off; if (piv) { const pz = piv < 0 ? f.toe : f.heel, c = Math.cos(pit), si = Math.sin(pit); az = -off + pz + f.up * si - pz * c; let lo = 1e9; for (let i = 0; i < f.fv.length; i += 2) lo = Math.min(lo, f.fv[i] * c - f.fv[i + 1] * si); ay = lift - lo; }
      let gs; { const c = -Math.cos(m.yaw), si = -Math.sin(m.yaw), xs = bd[13 + s][0]; gs = cl(groundY(m.x + c * xs + si * az, m.z - si * xs + c * az) - m.y, -.4, .4); ay += gs; }
      FT[s] = [ay, az, pit, lift, gs]; }
    let hs = Math.min(0, FT[0][4], FT[1][4]) * .8; { let ov = -1; for (let s = 0; s < 2; s++) { const f = K.leg[s], mx = (f.l1 + f.l2) * .995, dz = FT[s][1] - bd[0][2] - hip[s][2]; ov = Math.max(ov, bd[0][1] + hip[s][1] - bob + hs - (FT[s][0] + Math.sqrt(Math.max(0, mx * mx - dz * dz)))); } hs -= .03 * Math.log(1 + Math.exp(ov / .03)); }
    o.bob = bob - hs;
    for (let s = 0; s < 2; s++) { const f = K.leg[s], [ay, az, pit, lift] = FT[s];
      const Hy = bd[0][1] + hip[s][1] - bob + hs, Hz = bd[0][2] + hip[s][2]; let dz = az - Hz, dy = ay - Hy, Dd = Math.hypot(dz, dy); const mx = (f.l1 + f.l2) * .998; if (Dd > mx) { dz *= mx / Dd; dy *= mx / Dd; Dd = mx; }
      const al = Math.atan2(-dz, -dy) + Math.acos(cl((f.l1 * f.l1 + Dd * Dd - f.l2 * f.l2) / (2 * f.l1 * Dd), -1, 1)), kz = Hz - Math.sin(al) * f.l1, ky = Hy - Math.cos(al) * f.l1, be = Math.atan2(-(Hz + dz - kz), -(Hy + dy - ky)), ft = al - f.t0, fs = be - f.s0;
      o.thigh[s] = ft - lean; o.knee[s] = fs - ft; o.ankle[s] = pit - fs; o.lift[s] = lift; }
    const ap = ph - G.armLag, Aa = G.arm * (1 + .1 * dr); o.arm = []; o.elbow = []; o.wrist = []; o.shrug = []; o.prot = []; o.spread = [];
    for (let s = 0; s < 2; s++) { const sg = s ? 1 : -1, sw = sg * Math.cos(ap - (s ? .12 : 0)), a = Aa * (s ? .86 : 1);
      o.arm.push(.05 + a * sw); o.elbow.push(.45 + .28 * (.5 + .5 * sw) + (s ? .06 : 0)); o.wrist.push(-.24 * sg * Math.sin(ap - .45)); o.spread.push(.08 + .03 * (.5 - .5 * sw));
      o.shrug.push(.02 + G.shrug * (s ? .85 : 1) * (.5 - .5 * sw) - G.sb * Math.cos(2 * ph - .44 * Math.PI - .7)); o.prot.push(G.prot * sw); }
    o.nP = []; o.nR = []; o.nY = []; let sp = 0, sr = 0, sy = 0; const dev = hj - G.H0 + hs;
    for (let k = 0; k < 3; k++) { const a = G.np * (1 + .15 * dr) * Math.cos(2 * ph - 2 * G.bPh * Math.PI - G.nPh - k * G.nlag) + G.nk * dev, r = G.cRoll * .45 * Math.cos(ph - .7 - (k + 1) * .45), y = (G.cYaw - G.tw) * .3 * Math.cos(ph - .4 - (k + 1) * .45);
      o.nP.push(a); o.nR.push(r); o.nY.push(y); sp += a; sr += r; sy += y; }
    o.headPitch = G.head - .85 * ((lean - G.lean) + (o.chest - G.chest) + sp); o.headYaw = -.85 * (tw + o.cYaw + sy); o.tilt = .42 + .14 * Math.sin(ph * .5) - .7 * (roll + o.cRoll + sr);
    return o; }
  function neckHead(m, S, dt, s) { let a = Math.atan2(S.x - m.x, S.z - m.z) - m.yaw; a = Math.atan2(Math.sin(a), Math.cos(a)); const to = cl(a, -.85, .85); m.headYaw += (to - m.headYaw) * Math.min(1, dt * (s.on ? .5 : 4)); }
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
    cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], len = a => Math.hypot(a[0], a[1], a[2]), nrm = a => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; },
    mv = (R, v) => [R[0] * v[0] + R[1] * v[1] + R[2] * v[2], R[3] * v[0] + R[4] * v[1] + R[5] * v[2], R[6] * v[0] + R[7] * v[1] + R[8] * v[2]], tr3 = R => [R[0], R[3], R[6], R[1], R[4], R[7], R[2], R[5], R[8]];
  const rodr = (k, c, s) => { const t = 1 - c; return [c + t * k[0] * k[0], t * k[0] * k[1] - s * k[2], t * k[0] * k[2] + s * k[1], t * k[0] * k[1] + s * k[2], c + t * k[1] * k[1], t * k[1] * k[2] - s * k[0], t * k[0] * k[2] - s * k[1], t * k[1] * k[2] + s * k[0], c + t * k[2] * k[2]]; };
  function arc(a, b) { const c = dot(a, b), ax = cross(a, b), s = len(ax); if (s < 1e-6) return c > 0 ? ID.slice() : rodr(nrm(Math.abs(a[0]) < .9 ? cross(a, [1, 0, 0]) : cross(a, [0, 1, 0])), -1, 0); return rodr([ax[0] / s, ax[1] / s, ax[2] / s], c, s); }
  const basis = (d, up) => { const u = nrm(sub(up, mul(d, dot(up, d)))), w = cross(d, u); return [d[0], u[0], w[0], d[1], u[1], w[1], d[2], u[2], w[2]]; };
  const frameRot = (d0, u0, d1, u1) => m3(basis(d1, u1), tr3(basis(d0, u0)));
  const xf = (A, b, p) => { const o = b * 12; return [A[o] * p[0] + A[o + 1] * p[1] + A[o + 2] * p[2] + A[o + 9], A[o + 3] * p[0] + A[o + 4] * p[1] + A[o + 5] * p[2] + A[o + 10], A[o + 6] * p[0] + A[o + 7] * p[1] + A[o + 8] * p[2] + A[o + 11]]; };
  function ik2(A, T, l1, l2, pole) { const d = sub(T, A), L = len(d) || 1e-6, dir = mul(d, 1 / L), dd = cl(L, Math.abs(l1 - l2) + .01, l1 + l2 - .004), a = (l1 * l1 - l2 * l2 + dd * dd) / (2 * dd), h = Math.sqrt(Math.max(0, l1 * l1 - a * a)), pp = nrm(sub(pole, mul(dir, dot(pole, dir))));
    return [add(add(A, mul(dir, a)), mul(pp, h)), add(A, mul(dir, dd))]; }
  function climbRest(body) { if (body.cr) return body.cr; const bd = body.bd, J = body.J, d = (a, b) => nrm(sub(b, a)), L = (a, b) => len(sub(b, a)), cr = { c0: mul(add(bd[0], bd[1]), .5), arm: [], leg: [] };
    for (let s = 0; s < 2; s++) { const he = s ? J.handEL : J.handER, te = s ? J.toeL : J.toeR, pn = s ? J.palmL : J.palmR;
      cr.arm.push({ u: d(bd[3 + s], bd[5 + s]), l: d(bd[5 + s], bd[7 + s]), l1: L(bd[3 + s], bd[5 + s]), l2: L(bd[5 + s], bd[7 + s]), h: d(bd[7 + s], he), pn: pn || [0, -1, 0] });
      cr.leg.push({ u: d(bd[9 + s], bd[11 + s]), l: d(bd[11 + s], bd[13 + s]), l1: L(bd[9 + s], bd[11 + s]), l2: L(bd[11 + s], bd[13 + s]), h: d(bd[13 + s], te), pn: [0, -1, 0] }); }
    return (body.cr = cr); }
  const LM = new Float32Array(20 * 12), frac = x => x - Math.floor(x);
  const gaitOf = (ph, off, S, liftK, D) => { D = D || .62; const u = frac(ph / (2 * Math.PI) + off); if (u < D) return [S * (.5 - u / D), 0]; const v = (u - D) / (1 - D), v2 = v * v, h = 3 * v2 - 2 * v2 * v - (1 - D) / D * (.5 * (v2 * v - 2 * v2 + v) + (v2 * v - v2));
    return [S * (v + (h - v) * liftK - .5), Math.pow(Math.sin(Math.PI * v), 1 + .3 * liftK) * .12 * liftK]; };
  function climbRig(bd, p, x, y, z, yaw, sc, BM, m) {
    const k = p.pk || 0, su = (p.sg || 0) * Math.sin(2 * p.ph - 3.9), cb = p.cl + .022 * k * Math.cos(2 * p.ph - 3.9), rl = .07 * k * Math.sin(p.ph - .38);
    const cr = climbRest(m.body), f = p.f, n = p.n, X = cross(f, n), R = [X[0], f[0], n[0], X[1], f[1], n[1], X[2], f[2], n[2]], zs = cr.c0[2] - cb, wig = p.wig || 0;
    LM.fill(0); LM[19 * 12] = LM[19 * 12 + 4] = LM[19 * 12 + 8] = 1;
    const Gp = k ? m3(rotZ(wig), rotY(rl)) : rotZ(wig), Rc = m3(k ? m3(rotZ(-1.7 * wig), rotY(-1.8 * rl)) : rotZ(-1.7 * wig), rotX(p.arch || 0)), Gc = m3(Gp, Rc);
    joint(LM, 0, 19, bd[0], Gp); joint(LM, 1, 0, bd[1], Rc);
    for (let s = 0; s < 2; s++) { const sg = s ? -1 : 1, ar = cr.arm[s], lg = cr.leg[s];
      { const Da = .62 - .17 * k, u = frac(p.ph / (2 * Math.PI) + (s ? .5 : 0)), sb = [0, k * (u < Da ? -.012 * Math.sin(Math.PI * u / Da) : .035 * Math.sin(Math.PI * (u - Da) / (1 - Da))), k * (u < Da ? .03 * Math.sin(Math.PI * u / Da) : 0)];
        const A = add(xf(LM, 1, bd[3 + s]), sb), g = gaitOf(p.ph, s ? .5 : 0, p.Sa || p.S, p.liftK, Da),   T = [sg * p.hx, bd[3 + s][1] + p.hy + g[0] - su, zs + .035 + g[1]], q = ik2(A, T, ar.l1, ar.l2, [sg, -.35, .25 + .6 * p.pk]);
        const Gu = m3(arc(mv(Gc, ar.u), nrm(sub(q[0], A))), Gc), Gl = m3(arc(mv(Gu, ar.l), nrm(sub(q[1], q[0]))), Gu), Gh = frameRot(ar.h, ar.pn, nrm([sg * .35, 1, -.25 + 2 * g[1]]), [0, 0, -1]);
        joint(LM, 3 + s, 1, bd[3 + s], m3(tr3(Gc), Gu)); for (let i = 0; i < 3; i++) LM[(3 + s) * 12 + 9 + i] += sb[i]; joint(LM, 5 + s, 3 + s, bd[5 + s], m3(tr3(Gu), Gl)); joint(LM, 7 + s, 5 + s, bd[7 + s], m3(tr3(Gl), Gh)); }
      { const A = xf(LM, 0, bd[9 + s]), g = gaitOf(p.ph, s ? 0 : .5, p.S, p.liftK), T = [sg * p.fx, bd[9 + s][1] + p.fy + g[0] - su, zs + .075 + g[1]], q = ik2(A, T, lg.l1, lg.l2, [sg, .25 + .25 * p.pk, .2 + .45 * p.pk]);
        const Gu = m3(arc(mv(Gp, lg.u), nrm(sub(q[0], A))), Gp), Gl = m3(arc(mv(Gu, lg.l), nrm(sub(q[1], q[0]))), Gu), Gh = frameRot(lg.h, lg.pn, nrm([sg * .8, .6, -.1]), [0, 0, -1]);
        joint(LM, 9 + s, 0, bd[9 + s], m3(tr3(Gp), Gu)); joint(LM, 11 + s, 9 + s, bd[11 + s], m3(tr3(Gu), Gl)); joint(LM, 13 + s, 11 + s, bd[13 + s], m3(tr3(Gl), Gh)); } }
    joint(LM, 2, 1, bd[2], k ? m3(m3(rotZ(.7 * wig * k), rotY(1.8 * rl - rl)), m3(rotY(p.hyaw || 0), rotX(p.hp || 0))) : m3(rotY(p.hyaw || 0), rotX(p.hp || 0)));   joint(LM, 15, 2, bd[2], ID); joint(LM, 18, 2, bd[2], ID);
    if (p.eye > .5) { const c = xf(LM, 2, bd[16]); for (let k = 0; k < 9; k++) LM[16 * 12 + k] = 0; LM[16 * 12 + 9] = c[0]; LM[16 * 12 + 10] = c[1]; LM[16 * 12 + 11] = c[2]; } else joint(LM, 16, 2, bd[2], ID);
    { const g = nrm([-X[1] + .12 * Math.sin(p.ph * .5), -f[1] - .45, Math.max(-n[1], -.22)]); joint(LM, 17, 0, bd[17], m3(tr3(Gp), arc([0, -1, 0], g))); }
    const O = [x + (n[0] * cb + f[0] * su) * sc, y + (n[1] * cb + f[1] * su) * sc, z + (n[2] * cb + f[2] * su) * sc], c0 = cr.c0;
    for (let b = 0; b < 19; b++) { const o = b * 12, t = [LM[o + 9] - c0[0], LM[o + 10] - c0[1], LM[o + 11] - c0[2]];
      for (let i = 0; i < 3; i++) { for (let j = 0; j < 3; j++) BM[o + i * 3 + j] = sc * (R[i * 3] * LM[o + j] + R[i * 3 + 1] * LM[o + 3 + j] + R[i * 3 + 2] * LM[o + 6 + j]); BM[o + 9 + i] = O[i] + sc * (R[i * 3] * t[0] + R[i * 3 + 1] * t[1] + R[i * 3 + 2] * t[2]); } }
  }
  const WIN = { N: [0, 1], W: [1, 0], E: [-1, 0], S: [0, -1] }, WCOL = {};
  function wallCol(side, i) { const key = side + i; return WCOL[key] || (WCOL[key] = F.edge.wall.col(side, F.edge.wall.cols(side)[i], F.land.H)); }
  function wallPt(side, a, v) { const C = F.edge.wall.cols(side); let lo = 0, hi = C.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (C[m].a <= a) lo = m; else hi = m; }
    const u = cl((a - C[lo].a) / ((C[hi].a - C[lo].a) || 1), 0, 1), j = Math.min(F.edge.wall.NR - 2, Math.max(0, Math.floor(v))), w = v - j, A = wallCol(side, lo), B = wallCol(side, hi), o = [0, 0, 0];
    for (let k = 0; k < 3; k++) o[k] = (A[j][k] * (1 - u) + B[j][k] * u) * (1 - w) + (A[j + 1][k] * (1 - u) + B[j + 1][k] * u) * w; return o; }
  function wallN(side, a, v) { const du = sub(wallPt(side, a + .3, v), wallPt(side, a - .3, v)), dv = sub(wallPt(side, a, v + .05), wallPt(side, a, v - .05)), n = nrm(cross(du, dv)), inw = WIN[side]; return n[0] * inw[0] + n[2] * inw[1] < 0 ? mul(n, -1) : n; }
  const groundN = (x, z) => nrm([groundY(x - .6, z) - groundY(x + .6, z), 1.2, groundY(x, z - .6) - groundY(x, z + .6)]);
  function climbPath(spot, up) { const side = spot.side, a = spot.a, inw = WIN[side], y0 = wallPt(side, a, 0)[1] + .9, P = []; let v0 = 1.2; const shelf = v => (v > 1.9 && v < 3.25) || (v > 7.9 && v < 9.25) || (v > 10.9 && v < 12.25);
    while (v0 < 13.4 && (wallPt(side, a, v0)[1] - y0 < up || shelf(v0))) v0 += .02;
    for (let v = v0; v > .75; v -= .06) P.push({ p: wallPt(side, a, v), n: wallN(side, a, v) });
    const q = F.edge.pt(side, a, 0); for (const d of [.55, 1.1, 1.7, 2.4]) { const x = q[0] + inw[0] * d, z = q[1] + inw[1] * d; P.push({ p: [x, groundY(x, z), z], n: groundN(x, z) }); }
    let s = 0; P.forEach((k, i) => { if (i) s += len(sub(k.p, P[i - 1].p)); k.s = s; }); return { P, len: s, end: P[P.length - 1].p, side, yaw: Math.atan2(inw[0], inw[1]) }; }
  function pathAt(path, s) { const P = path.P, at = t => { t = cl(t, 0, path.len); let i = 1; while (i < P.length - 1 && P[i].s < t) i++; const a = P[i - 1], b = P[i], u = (t - a.s) / ((b.s - a.s) || 1); return { p: add(mul(a.p, 1 - u), mul(b.p, u)), n: add(mul(a.n, 1 - u), mul(b.n, u)) }; };
    const c = at(s), a = at(Math.max(0, s - .45)), b = at(Math.min(path.len, s + .45)), f = nrm(sub(b.p, a.p)), n0 = nrm(add(a.n, b.n)), n = nrm(sub(n0, mul(f, dot(n0, f)))); return { p: c.p, f, n }; }
  function climbPlace(m) { const q = pathAt(m.path, m.s); m.x = q.p[0]; m.y = q.p[1]; m.z = q.p[2]; m.f = q.f; m.n = q.n; }
  function climbGround(m) { m.y = groundY(m.x, m.z); const n = groundN(m.x, m.z), h = [Math.sin(m.yaw), 0, Math.cos(m.yaw)]; m.f = nrm(sub(h, mul(n, dot(h, n)))); m.n = n; }
  const climbHead = m => [m.x + m.n[0] * .3 + m.f[0] * .7, m.y + m.n[1] * .3 + m.f[1] * .7, m.z + m.n[2] * .3 + m.f[2] * .7];
  function climbPerch(P) { const y0 = P.end[1], ok = s => { for (let o = -1.1; o <= 1.01; o += .35) if (pathAt(P, cl(s + o, 0, P.len)).n[1] > .45) return false; return true; }; let best = 0;
    for (let s = 0; s <= P.len; s += .1) { if (pathAt(P, s).p[1] - y0 < 3.3) break; if (ok(s)) best = s; } return best; }
  function climbHome(spot) { let u = spot.up, P = climbPath(spot, u); const head = to => { for (let s = 0; s < to; s += .15) if (pathAt(P, s).n[1] > .45) return false; return true; };
    const feet = () => { const y = P.P[0].p[1]; let v = .8; while (v < 14 && wallPt(spot.side, spot.a, v)[1] < y) v += .04; for (let q = v; q < 14 && wallPt(spot.side, spot.a, q)[1] < y + 1.3; q += .06) if (wallN(spot.side, spot.a, q)[1] > .45) return false; return true; };
    if (head(.65)) return P; for (let i = 0; i < 20 && u > 4.6; i++) { P = climbPath(spot, u -= .3); if (head(1.06) && feet()) break; } return P; }
  const FB = new Float32Array(32 * 12);
  function climbFace(m) { const b = m.body; if (!b || !b.J || !b.J.eyeR) return { p: climbHead(m), d: m.n, C: null };
    climbRig(b.bd, m.def.pose(m), m.x, m.y, m.z, m.yaw, m.def.scale || 1, FB, m); const J = b.J;
    return { p: xf(FB, 2, [(J.eyeR[0] + J.eyeL[0]) / 2, (J.eyeR[1] + J.eyeL[1]) / 2, (J.eyeR[2] + J.eyeL[2]) / 2]), d: nrm([FB[26], FB[29], FB[32]])  , C: FB.subarray(12, 21) }; }
  function climbAim(m, S, dt, rate) { const A = climbFace(m), C = A.C; if (!C) return A; const d = nrm(sub(eyeOf(S), A.p)), lx = d[0] * C[0] + d[1] * C[3] + d[2] * C[6], ly = d[0] * C[1] + d[1] * C[4] + d[2] * C[7], lz = d[0] * C[2] + d[1] * C[5] + d[2] * C[8], k = Math.min(1, dt * rate);
    m.hp += (cl(-Math.asin(cl(ly, -1, 1)), -1.35, .35) - m.hp) * k; m.hyaw += (cl(Math.atan2(lx, Math.max(lz, .05)), -.9, .9) - m.hyaw) * k; return A; }
  function climbShine(m, S, ek) { PEB.ptsT = -9;   const b = m.body, e = eyeOf(S), d = Math.hypot(m.x - e[0], m.y - e[1], m.z - e[2]), K = ss(4.5, 9, d) * cl(1 - 1.4 * (FXS.at === climbCamAt ? m.camZ * FXS.push / .9 : 0), 0, 1)  ; if (m.state === 'scare' || (FXS.at === climbCamAt && m.camZ > .15)   || !(K > 0) || !(ek > 0) || !b || !b.J || !b.J.eyeR) return;
    climbRig(b.bd, m.def.pose(m), m.x, m.y, m.z, m.yaw, m.def.scale || 1, FB, m); const p0 = xf(FB, 2, b.J.eyeR), p1 = xf(FB, 2, b.J.eyeL), c = mul(add(p0, p1), .5), to = nrm(sub(e, c)); if (dot(nrm([FB[26], FB[29], FB[32]]), to) < .15) return;
    const u = nrm(sub(p1, p0)), r = Math.max(.0135, .0034 * d), sp = Math.max(len(sub(p1, p0)), .0125 * d) / 2, o = add(c, mul(to, .05 + r)), g = .5 * ek * K; PEB.pts = [{ p: add(o, mul(u, sp)), r, g }, { p: sub(o, mul(u, sp)), r, g }]; PEB.ptsT = M.t; }
  const climbCamAt = m => m.camP;
  function climbCam(m, S, q, H, P, zk) { const e = eyeOf(S), v = sub(P, e), D = len(v) || 1, cp = Math.cos(S.pitch), w = [cp * Math.sin(S.yaw), Math.sin(S.pitch), cp * Math.cos(S.yaw)], th = Math.acos(cl(dot(v, w) / D, -1, 1)), T = m.def.ranges.turn, k = th > T ? T / th : 1;
    const res = th - Math.min(th, T), fv = Math.max(2 * Math.atan(H / 2 / D), 2.5 * res + 2 * Math.atan(.2 / D)) * 180 / Math.PI;
    m.camP = add(e, mul(nrm(add(mul(w, 1 - k), mul(v, k / D))), D)); m.camD = D; m.camOff = th; m.camZ = cl(1 - fv / (S.fov || 62), 0, .985) * (zk === undefined ? 1 : zk); FXS.push = .9 * Math.sqrt(cl(q, .0004, 1)); FXS.pushK = m.camZ; FXS.at = climbCamAt; FXS.torch = 1; }
  function paleSkin(L, f, J) { if (L.palF === undefined ? f === 1 : L.palF === f) return; const n = L.n, o = L.out; if (!L.pal0) { const c = L.pal0 = new Float32Array(n * 3), eye = new Set(L.eyeIdx || []); for (let i = 0; i < n; i++) if (eye.has(i) || o[i * 10 + 9] >= 2) c[i * 3] = -1; else { c[i * 3] = o[i * 10 + 6]; c[i * 3 + 1] = o[i * 10 + 7]; c[i * 3 + 2] = o[i * 10 + 9]; } if (J && J.eyeR) { const s = L.palS = new Float32Array(n), P = L.P; for (let i = 0; i < n; i++) { const d = E => Math.hypot(P[i * 3] - E[0], P[i * 3 + 1] - E[1], P[i * 3 + 2] - E[2]); s[i] = ss(.02, .042, Math.min(d(J.eyeR), d(J.eyeL))); } } }
    const c = L.pal0; for (let i = 0; i < n; i++) { const r = c[i * 3]; if (r < 0) continue; const g = c[i * 3 + 1], b = c[i * 3 + 2], k = 1 + (f - 1) * ss(.004, .018, (r + g + b) / 3) * (L.palS ? L.palS[i] : 1); o[i * 10 + 6] = Math.min(.95, r * k); o[i * 10 + 7] = Math.min(.95, g * k); o[i * 10 + 9] = Math.min(.95, b * k); } L.palF = f; }
  const climbPale = (m, dt) => { const f = m.state === 'lurk' ? 1 : m.def.ranges.pale; m.pal += (f - m.pal) * Math.min(1, dt * (f > 1 ? 5 : 1.5)); if (Math.abs(m.pal - f) < .02) m.pal = f; };
  function climbCut(m) { if (m.zl) return; m.zl = 1; if (FXS.at === climbCamAt) { FXS.push = 0; FXS.at = null; FXS.torch = 0; } m.camZ = 0; }
  const climbOff = (S, P) => { const e = eyeOf(S), v = sub(P, e), cp = Math.cos(S.pitch); return Math.acos(cl((v[0] * cp * Math.sin(S.yaw) + v[1] * Math.sin(S.pitch) + v[2] * cp * Math.cos(S.yaw)) / (len(v) || 1), -1, 1)); };
  function climbCreep(m, S, dt, X, d3, dh, line, aim) { const P = m.path, R = m.def.ranges; m.low = dh < R.creep + (m.low ? 6 : 0); const want = m.low ? Math.max(P.perch, m.s0) : m.s0, ds = want - m.s, h = climbHead(m);
    const e = eyeOf(S), fd = S.flashDir, bm = p => ((p[0] - e[0]) * fd[0] + (p[1] - e[1]) * fd[1] + (p[2] - e[2]) * fd[2]) / (len(sub(p, e)) || 1);
    const seen = line && d3 < (S.day ? R.seeDay : R.seeTorch)   && (S.day || !S.flash || !fd ? X.onScreen(S, m.x, m.y, m.z, 1.15) || X.onScreen(S, h[0], h[1], h[2], 1.15) : aim > .94 || Math.max(bm(h), bm([m.x, m.y, m.z])) > .92);
    if (Math.abs(ds) < .03 || seen) { if (!seen && ds !== 0 && Math.abs(ds) < .03) { m.s = want; climbPlace(m); } if (!seen && m.pk > 0) m.pk = m.pk < .01 ? 0 : m.pk * (1 - Math.min(1, dt * 3));   m.phase = Math.abs(ds) >= .03 ? 'still' : m.s > m.s0 + .03 ? 'perch' : ''; return; }
    const st = Math.sign(ds) * Math.min(Math.abs(ds), (ds > 0 ? 1.7 : 2.2) * dt); m.s += st; m.ph += st / m.def.stride * Math.PI; climbPlace(m); m.pk += (.85 - m.pk) * Math.min(1, dt * 5); m.phase = 'creep';
    m.scr -= dt; if (m.scr <= 0) { m.scr = rnd(1.1, 2.4); clack([m.x, m.y, m.z], .3, 1, true); if (Math.random() < .35) stonesAt([m.x, m.y, m.z], m.n, cross(m.f, m.n), 1); m.signs = (m.signs || 0) + 1; } }
  function climbLandAt(m, S) { const sp = m.spot, inw = WIN[sp.side], al = [inw[1], -inw[0]], q = F.edge.pt(sp.side, sp.a, 0), wo = (S.x - q[0]) * inw[0] + (S.z - q[1]) * inw[1], vx = Math.sin(S.yaw), vz = Math.cos(S.yaw); let best = null, bc = 1e9;
    for (let a = 1.2; a < 5.05; a += .6) for (let b = -4.4; b < 4.45; b += .55) { if (a * a + b * b > 30.3) continue; const Q = { x: q[0] + inw[0] * a + al[0] * b, z: q[1] + inw[1] * a + al[1] * b }; pushOut(Q, .45); F.edge.block(Q); if (!walkable(Q.x, Q.z) || Math.hypot(Q.x - q[0], Q.z - q[1]) > 5.6) continue;
      const dx = Q.x - S.x, dz = Q.z - S.z, dw = Math.hypot(dx, dz), ao = (Q.x - q[0]) * inw[0] + (Q.z - q[1]) * inw[1]; if (dw < 2.6) continue; const an = Math.min(1.3, Math.acos(cl((dx * vx + dz * vz) / dw, -1, 1)));
      const c = 6 * Math.pow(Math.max(0, 3 - dw), 2) + .6 * Math.pow(Math.max(0, dw - 3.3), 2) + 5 * an * an + .06 * (a * a + b * b) + 9 * Math.pow(Math.max(0, ao - wo - .5), 2); if (c < bc) { bc = c; best = Q; } }
    return best ? [best.x, groundY(best.x, best.z), best.z] : m.path.end.slice(); }
  function climbLetGo(m, S) { const L = climbLandAt(m, S), h = Math.max(.3, m.y - L[1]), g = 17, v0 = .4, T = (v0 + Math.sqrt(v0 * v0 + 2 * g * h)) / g; m.mode = 'drop'; m.dropT = 0; m.dropped = true;
    m.drop = { p: [m.x, m.y, m.z], f: m.f, n: m.n, T, L, g, v0, h, yaw: Math.atan2(S.x - L[0], S.z - L[2]) }; clack([m.x, m.y, m.z], .7, 1, true); stonesAt([m.x, m.y, m.z], m.n, cross(m.f, m.n), 2); }
  function climbFall(m, S, dt) { const D = m.drop, t = Math.min(D.T, m.dropT += dt), u = t / D.T, w = ss(.05, .85, u), gf = [Math.sin(D.yaw), 0, Math.cos(D.yaw)], gn = groundN(D.L[0], D.L[2]);
    m.x = D.p[0] + (D.L[0] - D.p[0]) * u; m.z = D.p[2] + (D.L[2] - D.p[2]) * u; m.y = Math.max(D.L[1], D.p[1] + D.v0 * t - .5 * D.g * t * t); m.f = nrm(add(mul(D.f, 1 - w), mul(gf, w))); { const n = add(mul(D.n, 1 - w), mul(gn, w)); m.n = nrm(sub(n, mul(m.f, dot(n, m.f)))); }
    m.clr += (.5 - m.clr) * Math.min(1, dt * 9); m.lift += (0 - m.lift) * Math.min(1, dt * 10); m.pk += (1 - m.pk) * Math.min(1, dt * 9); m.ph += dt * 5;   return u >= 1; }
  function climbLanded(m, S, X, d) { const D = m.drop; m.mode = 'ground'; m.x = D.L[0]; m.z = D.L[2]; m.yaw = D.yaw; climbGround(m); m.land = m.def.ranges.crouch; const at = [m.x, m.y + .1, m.z], hd = [Math.sin(m.yaw), 0, Math.cos(m.yaw)];
    X.play('thud', { at, gain: .7, rate: .7, ref: 10 }); if (F.audio && F.audio.stepAt) F.audio.stepAt(at, { weight: 1.9, hits: 4, spread: .02, ref: 12, gain: 1.2 });
    FXS.shake = Math.max(FXS.shake, .3 * ss(18, 4, d)); dustAt([m.x, m.y + .15, m.z], 7, .7); stonesAt([m.x + hd[0] * .4, m.y + .2, m.z + hd[2] * .4], hd, [hd[2], 0, -hd[0]], 3); M.log.push({ t: +M.t.toFixed(2), id: m.id, from: 'drop', to: 'ground', d: +d.toFixed(1) }); }
  function climbCrouch(m, S, dt) { const u = m.wT / m.def.ranges.crouch; m.clr += ((u < .3 ? .045 : .2) - m.clr) * Math.min(1, dt * (u < .3 ? 20 : 7)); let a = Math.atan2(S.x - m.x, S.z - m.z) - m.yaw; a = Math.atan2(Math.sin(a), Math.cos(a)); m.yaw += a * Math.min(1, dt * 6); climbGround(m); }
  function climbScare(m, S, X, P, zoom) { const y = m.yaw; X.scare(m, S); if (m.mode === 'ground') m.yaw = y;   X.play('sudden', { gain: 1.4 }); FXS.flick = 0; m.fl = 1; m.jz = zoom ? 1 : 0; m.zl = zoom ? 0 : 1;
    if (zoom) { climbCam(m, S, 1, .56, P, .12); FXS.shake *= cl((S.fov || 62) * (1 - m.camZ / .12) / 21, .12, 1);   } else FXS.shake *= .7;
    if (m.jb) { m.sp = 2; m.land = m.def.ranges.hold + m.def.ranges.gather; m.phase = 'face'; } else { m.sp = 0; m.phase = 'hold'; } }
  function climbStep(m, moved) { m.ph += moved / m.def.stride * Math.PI; const k = Math.floor(m.ph / Math.PI); if (k !== m.lastStep) { m.lastStep = k; const ft = m.def.feet; if (F.audio && F.audio.stepAt) F.audio.stepAt([m.x, m.y + .1, m.z], { weight: ft.weight, hits: 2 + (Math.random() * 3 | 0), spread: ft.spread, rate: ft.rate, gain: ft.gain, ref: ft.ref }); } }
  function climbSigns(m, S, dt, X, d3, dh, aim, line) { if (m.cool > 0 || dh > 46) { m.gl = 0; return; } const far = S.day ? m.def.ranges.seeDay : m.def.ranges.seeTorch;
    m.sign -= dt; if (m.sign <= 0) { m.sign = M.test ? rnd(5, 9) : rnd(9, 20); if (dh > 3 && M.t - M.lastScare > 20) { if (Math.random() < .7) stonesAt([m.x, m.y, m.z], m.n, cross(m.f, m.n), 1 + (Math.random() * 3 | 0)); else clack([m.x, m.y + .5, m.z], .7, 1, true); m.signs = (m.signs || 0) + 1; } }
    { const fd = S.flashDir, e = eyeOf(S), h = climbHead(m), bm = S.flash && fd ? ((h[0] - e[0]) * fd[0] + (h[1] - e[1]) * fd[1] + (h[2] - e[2]) * fd[2]) / d3 : S.flash ? aim : -1, hot = d3 > m.def.ranges.look && (bm > .95 || aim > .972), lure = (m.phase === 'perch' || m.phase === 'still') && dh < 13 && !S.day;
      if (lure) { m.gl = Math.max(m.gl, .5); if (!m.lured && dh < 11) { m.lured = 1; m.sign = Math.min(m.sign, .25); } } else if (dh > 14) m.lured = 0;
      if (m.gl > 0) { if (hot || m.phase === 'creep') m.gl = Math.min(m.gl, .1); m.gl = Math.max(0, m.gl - dt); m.glA = Math.min(1, m.glA + dt * 4); if (m.gl <= 0) m.gn = M.test ? rnd(3.5, 6.5) : rnd(7, 15); }
      else { m.glA = 0; m.gn -= dt; if (m.gn <= 0) { if (dh > 11 && m.phase !== 'creep' && line && !hot && !S.day && M.t - M.lastScare > 20) { m.gl = rnd(1.5, 2.8); m.glints = (m.glints || 0) + 1; } else m.gn = 1; } } }
    const on = d3 < far && X.onScreen(S, m.x, m.y, m.z) && line, rev = M.t - (m.revealT || -99) < .5;
    if (on || rev) { m.glT += dt + (rev ? 1 : 0); m.offT = 0; } else { m.offT += dt; if (m.glT > .6 && m.offT > 1.4 && m.shifts < 2 && d3 > 9 && !m.low && !X.onScreen(S, m.x, m.y, m.z, 1.3)) { m.glT = 0; if (Math.random() < .65) climbShift(m, S); } } }
  function climbShift(m, S) { const P = m.path, y0 = P.end[1], ok = s => { if (s < 0 || s > P.len) return false; for (let o = -1.1; o <= 1.01; o += .35) { const q = pathAt(P, cl(s + o, 0, P.len)); if (q.n[1] > .45 || (o > .9 && q.p[1] - y0 < 3.7)) return false; } return true; };
    for (let i = 0; i < 10; i++) { const s = rnd(0, P.len); if (Math.abs(s - m.s) < 1.3 || !ok(s)) continue; m.s = m.s0 = s; climbPlace(m); m.ph += rnd(1, 3); m.shifts++; clack([m.x, m.y, m.z], .35, 1, true); M.log.push({ t: +M.t.toFixed(2), id: m.id, from: 'shift', to: 'wall', d: +Math.hypot(m.x - S.x, m.z - S.z).toFixed(1) }); return true; } return false; }
  function climbDrop(m, S, dt, X, e, d) { const D = m.drop, E = m.path.end, u = Math.min(1, (m.dropT += dt) / D.T), w = ss(.2, 1, u), gf = [Math.sin(m.path.yaw), 0, Math.cos(m.path.yaw)], gn = groundN(E[0], E[2]);
    m.x = D.p[0] + (E[0] - D.p[0]) * u; m.z = D.p[2] + (E[2] - D.p[2]) * u; m.y = D.p[1] + (E[1] - D.p[1]) * u * u; m.f = nrm(add(mul(D.f, 1 - w), mul(gf, w))); { const n = add(mul(D.n, 1 - w), mul(gn, w)); m.n = nrm(sub(n, mul(m.f, dot(n, m.f)))); }
    m.clr += (.45 - m.clr) * Math.min(1, dt * 14); m.hp += (-.9 - m.hp) * Math.min(1, dt * 8); m.ph += dt * 9;
    if (len(sub(climbHead(m), e)) < m.def.ranges.catch) return X.catchPlayer(m, S);
    if (u >= 1) { m.mode = 'ground'; m.x = E[0]; m.z = E[2]; m.yaw = m.path.yaw; climbGround(m); m.land = .3; m.clr = .09; const at = [m.x, m.y + .1, m.z]; X.play('thud', { at, gain: 1.3, rate: .75, ref: 9 }); if (F.audio && F.audio.stepAt) F.audio.stepAt(at, { weight: 1.7, hits: 4, spread: .02, ref: 12, gain: 2.2 });
      FXS.shake = Math.max(FXS.shake, .22 * ss(16, 5, d)); dustAt([m.x, m.y + .15, m.z], 6, .5); M.log.push({ t: +M.t.toFixed(2), id: m.id, from: 'drop', to: 'ground', d: +d.toFixed(1) }); } }
  const climbSpot = (name, note, side, a0, menu) => { const c = F.edge.wall.CLIMB.find(q => q.side === side && q.a0 === a0), a = c.a, up = c.up;   return { name, note: note && note.replace('#', Math.round(up)), side, a, up, menu, from: 0,
    at: () => { const q = F.edge.pt(side, a, 0); return [q[0], q[1]]; },
    stand: (o, D) => { const q = F.edge.pt(side, a, 0), inw = WIN[side], al = [Math.abs(inw[1]), Math.abs(inw[0])]; D = D || 30; o = o || 0; return [q[0] + inw[0] * D + al[0] * o, q[1] + inw[1] * D + al[1] * o]; } }; };
  M.define({
    id: 'climb0', name: 'Rock climber', body: { file: 'c_climb0.bin', tint: [.36, .37, .38]  , des: 0, lift: 0, lay: { eye: 60, glow: .5 } }, voice: 'smiler',
    light: { strike: { gain: 2.4, shape: [[0, 1], [.13, 1], [.33, .14], [.37, .14], [.39, .75], [.45, .6], [.6, .14]] } }  ,
    grime: { cav: .5, ridge: .2, ao: .4, grime: .12, streak: 0, mud: .65, mudH: .14, rag: .05, splash: .12, hands: .5, palm: .75, elbows: .4, knees: .7, toes: .7, belly: .4, face: .5, mudCol: [.064, .062, .058], cakeCol: [.05, .048, .046], skip: [61, 64] }  ,
    dead: { lay: [40, 62], base: 1, blot: .12, warm: [1.05, 1, .93], cool: [.97, .98, 1.03], leather: [1.09, .98, .86], limb: .52, face: .6, ear: [.16, .14, .14], lip: [.2, .17, .17], nose: [.14, .12, .12], hand: [.42, .37, .34], tip: [.09, .08, .08], tipR: [.05, .16], foot: [.4, .36, .34], liv: 0, vein: 0, bleach: 1, bleachCol: [1.4, 1.38, 1.3] }  , sounds: ['smiler', 'sudden'],
    feet: { weight: .7, hits: 3, spread: .045, rate: 1.2, gain: 1.7, ref: 11 }  ,
    scale: 1, lodNear: 20, speed: 5.3, stride: .7, dread: .45, testDist: 40, scareHold: .75, flash: .45, flashT: .3  , rig: climbRig, detour: true  , watchD: [27, 29, 31, 28]  ,
    ranges: { seeTorch: 30, seeDark: 26, seeDay: 70, look: 25, aim: .985, near: 6.5, beat: .5  , catch: 1.5, giveUp: 40, tireT: 9.5, tireD: 8, spentT: 13, spentD: 4.5  , creep: 19  , nearT: .5  , pale: 1.9  , turn: .2  , still: .3  , hold: .9  , crouch: .45  , lookT: 1.8  , face: .5  , gather: .5   },
    spots: [
      climbSpot('east rock wall', 'you start about 30 m from the wall, looking up at it: on the face, # m up, head down. Go nearer, keep looking', 'E', 900),
      climbSpot('south rock wall', 'about 30 m from the south wall, looking up at it: low on the face, # m up', 'S', 1500),
      climbSpot('sealed doorway', 'about 30 m off; it is on the south wall just east of the walled-up doorway, # m up', 'S', 2226),
      climbSpot('east wall 2', '', 'E', 2300, false), climbSpot('east wall 3', '', 'E', 1600, false), climbSpot('south wall 1', '', 'S', 800, false), climbSpot('south wall 3', '', 'S', 2500, false), climbSpot('west wall', '', 'W', 3702, false)
    ],
    home(m, S) { m.path = climbHome(m.spot); m.path.perch = climbPerch(m.path); m.s = 0; m.mode = 'wall'; climbPlace(m); const p = m.spot.at(); m.hx = p[0]; m.hz = p[1]; m.yaw = m.path.yaw; m.trunk = null; },
    reset(m) { m.eye = 0; m.hp = -.1; m.hyaw = 0; m.clr = .13; m.pk = 0; m.ph = 1.9 + (m.spot.a % 7) * .4; m.cool = 0; m.seenT = 0; m.near = 0; m.retT = 0; m.sign = rnd(3, 7); m.glT = 0; m.offT = 0; m.shifts = 0; m.dropped = false; m.land = 0; m.revealT = -99;
      m.s0 = 0; m.low = false; m.phase = ''; m.gl = 0; m.glA = 0; m.gn = rnd(2, 5); m.scr = .6; m.sp = 0; m.lift = 1; m.fl = 0; m.camZ = 0; m.camD = 0; m.thp = 0; m.thy = 0; m.jb = 0; m.jz = 0; m.wT = 0; m.lkT = 0; m.rT = 0; m.lured = 0; m.camOff = 0; m.nb = 0; m.zl = 0; m.pal = 1; m.tq = 0; m.def.lodNear = 20; },
    lookY: m => m.y,
    eyeK(m, d) { const far = 1 + 1.6 * Math.min(1, Math.max(0, (d - 8) / 17)); if (m.eye < .5) return m.gl > 0 ? 2.4 * far * Math.round(Math.min(m.glA, m.gl * 10) * 5) / 5 : 0;   return (m.state === 'chase' ? 3.8 : m.state === 'gone' ? 1.6 : 3.4) * far * (m.state === 'scare' && FXS.at === climbCamAt && m.camZ > .85 ? .55 : 1)  ; },
    pale: m => Math.round(m.pal * 20) / 20,
    pose(m) { const k = m.pk; return { pale: Math.round(m.pal * 20) / 20, f: m.f, n: m.n, ph: m.ph, pk: k, S: .3 + (1.24 * m.def.stride - .3) * k  , liftK: k * m.lift  , cl: m.clr, eye: m.eye > .5 || m.gl > 0 ? 1 : 0, hp: m.hp + m.thp, hyaw: m.hyaw + m.thy, sg: k * (m.mode === 'wall' ? .05 : .022), wig: .05 + k * (.13 * Math.sin(m.ph) - .05), Sa: .3 + (2 * .45 * m.def.stride - .3) * k, hx: .38 - .06 * k, hy: .34 - .22 * k, fx: .42 - .02 * k, fy: -.5 + .2 * k }; },
    fx(m, st, S) { const g = m.fl || 0; if (g > 0) { st.adapt *= 1 + 2.2 * g * g; st.flashI = (st.flashI || 1) * (1 + .9 * g); }
      if (FXS.push > 0 && FXS.at === climbCamAt) { const z = Math.min(1, FXS.push / .75) * m.camZ, k = ss(7, 15, m.camD) * z; st.fogK = (st.fogK || 1) * (1 - .62 * ss(2, 9, m.camD) * z); st.flashI = (st.flashI || 1) * (1 + 2 * k); st.vig = (st.vig === undefined ? .55 : st.vig) + .5 * z;   }
      if (m.tq > .01 && st.flash && FXS.at !== climbCamAt) { const e = st.eye, v = nrm(sub([m.x, m.y + .15, m.z], e)), cp = Math.cos(S.pitch), f0 = st.flashDir || [cp * Math.sin(S.yaw), Math.sin(S.pitch), cp * Math.cos(S.yaw)], k = m.tq * ss(1.25, .75, Math.acos(cl(dot(v, nrm(f0)), -1, 1))); if (k > .01) st.flashDir = nrm(add(mul(f0, 1 - k), mul(v, k))); }
      if (!S.day && (m.state !== 'lurk' || m.gl > 0) && m.state !== 'caught') climbShine(m, S, m.def.eyeK(m, Math.hypot(m.x - S.x, m.z - S.z))); },
    states: {
      lurk(m, S, dt, X) { m.cool = Math.max(0, m.cool - dt); const R = m.def.ranges, e = eyeOf(S), v = sub(climbHead(m), e), d3 = len(v) || 1, cp = Math.cos(S.pitch), aim = (v[0] * cp * Math.sin(S.yaw) + v[1] * Math.sin(S.pitch) + v[2] * cp * Math.cos(S.yaw)) / d3, dh = Math.hypot(m.x - S.x, m.z - S.z), line = viewN(S.x, S.z, m.x, m.z) >= 2.01  ;
        m.aim = aim; m.seenT = d3 < R.look && aim > R.aim && line ? m.seenT + dt : 0; m.near = dh < R.near ? m.near + dt : 0;
        climbSigns(m, S, dt, X, d3, dh, aim, line); if (m.pal !== 1) climbPale(m, dt); if (m.cool <= 0) climbCreep(m, S, dt, X, d3, dh, line, aim);
        if (m.gl > 0) climbAim(m, S, dt, 5);   else if (m.hp !== -.1 || m.hyaw !== 0) { const k = Math.min(1, dt * 2.5); m.hp += (-.1 - m.hp) * k; m.hyaw -= m.hyaw * k; if (Math.abs(m.hp + .1) < .004 && Math.abs(m.hyaw) < .004) { m.hp = -.1; m.hyaw = 0; } }
        if (m.clr !== .13) { m.clr += (.13 - m.clr) * Math.min(1, dt * 4); if (Math.abs(m.clr - .13) < .003) m.clr = .13; } m.nb = Math.max(0, m.nb - dt);
        if (m.cool > 0 || m.nb > 0 || !(m.seenT > .2 || m.near > R.nearT)) return;
        m.jb = m.seenT > .2 ? 0 : 1; setState(m, 'noticed', S); m.eye = 1; m.gl = 0; m.phase = m.jb ? 'jump' : ''; m.sp = 0; m.wT = 0; m.lkT = 0; m.def.lodNear = 34  ; X.play('notice', { gain: .45 }); },
      noticed(m, S, dt, X) { const R = m.def.ranges, P = m.path, d = Math.hypot(m.x - S.x, m.z - S.z); climbPale(m, dt);
        if (!m.jb) { const A = climbAim(m, S, dt, 14); m.pk += (.5 - m.pk) * Math.min(1, dt * 8); m.clr += (.2 - m.clr) * Math.min(1, dt * 8); m.lift += (0 - m.lift) * Math.min(1, dt * 12); climbCam(m, S, ss(0, R.beat, m.ts), .56, A.p, .12 * ss(.55, 1, m.ts / R.beat))  ;
          if (m.ts > R.beat) { if (climbOff(S, A.p) < R.still) climbScare(m, S, X, A.p, 1);
            else if (d < R.near) { m.jb = 1; m.sp = 0; m.ts = 0; m.phase = 'jump'; FXS.push = 0; FXS.at = null; FXS.torch = 0; }
            else { setState(m, 'lurk', S); m.eye = 0; m.seenT = 0; m.nb = .7; m.phase = ''; m.def.lodNear = 20; FXS.push = 0; FXS.at = null; FXS.torch = 0;   } }   return; }
        if (m.sp === 0) { m.pk += (1 - m.pk) * Math.min(1, dt * 9); m.clr += (.3 - m.clr) * Math.min(1, dt * 8); const go = m.s < P.perch - .05 && m.ts < 2.4; m.lift += ((go ? 1 : 0) - m.lift) * Math.min(1, dt * 12); climbAim(m, S, dt, 14);
          if (go) { const st = Math.min(P.perch - m.s, Math.min(7.5, 3 + 16 * m.ts) * dt); m.s += st; climbStep(m, st); climbPlace(m); } else if (m.ts > .15) { climbLetGo(m, S); m.sp = 1; } return; }
        if (m.sp === 1) { const done = climbFall(m, S, dt); climbAim(m, S, dt, 10); if (len(sub([m.x, m.y + .2, m.z], eyeOf(S))) < 1.1) return X.catchPlayer(m, S);   if (done) { climbLanded(m, S, X, d); m.sp = 2; m.phase = 'down'; m.wT = 0; m.lkT = 0; } return; }
        m.wT += dt; climbCrouch(m, S, dt); const A = climbAim(m, S, dt, 10), off = climbOff(S, A.p), on = X.onScreen(S, A.p[0], A.p[1], A.p[2]); m.lkT = off < .25 ? m.lkT + dt : 0;
        if (m.lkT > R.face || (on && m.wT > 1.2 && !(m.lkT > 0)) || m.wT > R.lookT || d > 9 || d < 2) climbScare(m, S, X, A.p, off < .35 ? 1 : 0); },
      scare(m, S, dt, X) { climbPale(m, dt); const R = m.def.ranges, P = m.path, d = Math.hypot(m.x - S.x, m.z - S.z), zk = .12 + .88 * ss(0, .1, m.ts)  , hold = (A, H) => { if (!m.jz || m.zl) return; if (climbOff(S, A.p) > .8) return climbCut(m); climbCam(m, S, 1, H, A.p, zk); }  ; m.tq += ((m.sp >= .5 ? 1 : 0) - m.tq) * Math.min(1, dt * 14); m.fl = Math.max(m.ts < R.hold && m.jz ? .1 : 0, m.fl - dt * 2.4);
        if (m.sp === 0) { const at = m.s >= P.perch - .05; m.pk += (1 - m.pk) * Math.min(1, dt * 9); m.clr += ((at && m.ts > R.hold - .3 ? .44 : .3) - m.clr) * Math.min(1, dt * 8);   m.lift += (0 - m.lift) * Math.min(1, dt * 12);
          m.thp = .028 * Math.sin(M.t * 31); m.thy = .04 * Math.sin(M.t * 43 + 1);   const A = climbAim(m, S, dt, 14); hold(A, .56 - .09 * Math.min(1, m.ts / R.hold));
          if (m.ts >= R.hold) { m.thp = m.thy = 0; m.rT = 0; climbCut(m); if (at) { climbLetGo(m, S); m.sp = 1; m.phase = 'fall'; } else { m.sp = .5; m.phase = 'come'; } } return; }
        if (m.sp === .5) { m.rT += dt; m.lift += (1 - m.lift) * Math.min(1, dt * 12); const st = Math.min(P.perch - m.s, Math.min(8.5, 3 + 18 * m.rT) * dt); m.s += st; climbStep(m, st); climbPlace(m); climbAim(m, S, dt, 14);
          if (m.ts > 3.2) { setState(m, 'chase', S); m.chaseT = 0; m.stuck = 0; m.phase = ''; return; }
          if (m.s >= P.perch - .05) { climbLetGo(m, S); m.sp = 1; m.phase = 'fall'; } return; }
        if (m.sp === 1) { const done = climbFall(m, S, dt); climbAim(m, S, dt, 10); if (len(sub([m.x, m.y + .2, m.z], eyeOf(S))) < 1.1) return X.catchPlayer(m, S);
          if (done) { climbLanded(m, S, X, d); if (d > 10) m.land *= .5;   m.sp = 2; m.phase = 'land'; m.wT = 0; } return; }
        m.land -= dt; m.wT += dt; climbCrouch(m, S, dt); const A = climbAim(m, S, dt, 10); if (m.jb && m.jz && m.ts < R.hold) { m.thp = .028 * Math.sin(M.t * 31); m.thy = .04 * Math.sin(M.t * 43 + 1); hold(A, .56 - .09 * Math.min(1, m.ts / R.hold)); } else { m.thp = m.thy = 0; climbCut(m); }
        if (d < R.catch) return X.catchPlayer(m, S);
        if (m.land <= 0) { m.thp = m.thy = 0; setState(m, 'chase', S); m.chaseT = 0; m.stuck = 0; m.phase = ''; X.play(m.def.voice, { at: [m.x, m.y + .5, m.z], gain: 1.2, ref: 12 }); } },
      chase(m, S, dt, X) { const R = m.def.ranges, e = eyeOf(S), d = Math.hypot(m.x - S.x, m.z - S.z); m.chaseT += dt; m.clr += (.2 - m.clr) * Math.min(1, dt * 6); m.pk += (1 - m.pk) * Math.min(1, dt * 6); m.lift += (1 - m.lift) * Math.min(1, dt * 8); m.fl = 0; m.def.lodNear = 20; if (m.tq > 0) m.tq = m.chaseT < .8 ? 1 : Math.max(0, m.tq - dt * 1.5); if (m.pal !== R.pale) climbPale(m, dt);
        if (S.fall && m.mode !== 'drop') return X.giveUp(m, S);
        if (m.mode === 'drop') return climbDrop(m, S, dt, X, e, d);
        if (m.mode === 'wall') { const hg = m.y - m.path.end[1]; if (!m.dropped && hg < 2.9 && hg > 1.3 && m.chaseT > .15) { m.dropped = true; m.mode = 'drop'; m.dropT = 0; m.drop = { p: [m.x, m.y, m.z], f: m.f, n: m.n, T: Math.sqrt(2 * hg / 15) }; clack([m.x, m.y, m.z], .7, 1, true); return; }
          const st = Math.min(7, 2.5 + 9 * m.chaseT) * dt; m.s += st; climbStep(m, st); m.hp += (-.75 - m.hp) * Math.min(1, dt * 6);
          if (m.s >= m.path.len) { m.mode = 'ground'; m.x = m.path.end[0]; m.z = m.path.end[2]; m.yaw = m.path.yaw; climbGround(m); } else climbPlace(m);
          if (len(sub(climbHead(m), e)) < R.catch) return X.catchPlayer(m, S); if (d > R.giveUp + 15) X.giveUp(m, S); return; }
        if (d < R.catch || (m.stuck > 1.2 && d < R.catch + 1.7)) return X.catchPlayer(m, S);
        if (m.land > 0) { m.land -= dt; return; }
        X.moveToward(m, S, m.def.speed * (.45 + .55 * ss(0, .6, m.chaseT)) * (1 - .15 * ss(3.5, 8, m.chaseT))  , dt); climbGround(m); climbAim(m, S, dt, 6);   let a = Math.atan2(S.x - m.x, S.z - m.z) - m.yaw; a = Math.atan2(Math.sin(a), Math.cos(a)); m.hyaw += (cl(-a, -.5, .5) - m.hyaw) * Math.min(1, dt * 6);
        if (d > R.giveUp || (m.chaseT > R.tireT && d > R.tireD) || (m.chaseT > R.spentT && d > R.spentD) || (m.stuck > 2.5 && (d > 8 || !X.sight(S, m).on))) { X.giveUp(m, S); m.retT = 0; } },
      gone(m, S, dt, X) { if (m.hidden) return COMMON.gone(m, S, dt); if (S.dead) return; const d = Math.hypot(m.x - S.x, m.z - S.z), back = () => { m.s = 0; m.mode = 'wall'; climbPlace(m); m.eye = 0; m.hp = -.1; m.hyaw = 0; m.clr = .13; m.pk = 0; m.cool = M.test ? 6 : 150; m.jumped = false; m.seenT = 0; m.near = 0; m.dropped = false; m.land = 0; m.glT = 0; m.shifts = 0; m.s0 = 0; m.low = false; m.phase = ''; m.gl = 0; m.sp = 0; m.lift = 1; m.fl = 0; m.thp = 0; m.thy = 0; m.jb = 0; m.jz = 0; m.lured = 0; m.nb = 0; m.tq = 0; m.def.lodNear = 20; setState(m, 'lurk', S); };
        m.retT += dt; m.hyaw *= 1 - Math.min(1, dt * 4);
        if (m.mode === 'ground') { const E = m.path.end, dx = E[0] - m.x, dz = E[2] - m.z, l = Math.hypot(dx, dz);
          if (d < 6 && m.ts > 1.5) { setState(m, 'chase', S); m.chaseT = 0; m.stuck = 0; return; }
          if (m.retT > 30 || (d > 55 && !X.sight(S, m).on)) return back();
          if (l < .5) { m.mode = 'wall'; m.s = m.path.len; m.yaw = m.path.yaw; climbPlace(m); return; }
          const st = Math.min(l, 4.4 * dt), Q = { x: m.x + dx / l * st, z: m.z + dz / l * st }; pushOut(Q, .32); m.x = Q.x; m.z = Q.z; let a = Math.atan2(-dx, -dz) - m.yaw; a = Math.atan2(Math.sin(a), Math.cos(a)); m.yaw += a * Math.min(1, dt * 4); climbGround(m); climbStep(m, -st); m.hp += (-.8 - m.hp) * Math.min(1, dt * 4); return; }
        const st = 4.2 * dt; m.s -= st; climbStep(m, -st); m.hp += (-.4 - m.hp) * Math.min(1, dt * 3); if (m.s <= 0) return back(); climbPlace(m); }
    }
  });
  M.climb = { wallPt, face: climbFace, landAt: climbLandAt, perch: climbPerch, head: climbHead };
  if (!M.off) { if (document.readyState === 'complete') M.start(); else addEventListener('load', () => M.start()); }
})();
