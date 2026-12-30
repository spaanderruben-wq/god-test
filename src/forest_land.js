(function () {
  const F = window.FOREST = window.FOREST || {};
  const S = 4096, CELL = 32, NC = S / CELL, WIN = 1024;
  function hash2(x, z) { let h = (x * 374761393 + z * 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
  function vnoise(x, z) {
    const xi = Math.floor(x), zi = Math.floor(z), xf = x - xi, zf = z - zi;
    const u = xf * xf * (3 - 2 * xf), v = zf * zf * (3 - 2 * zf);
    const a = hash2(xi, zi), b = hash2(xi + 1, zi), c = hash2(xi, zi + 1), d = hash2(xi + 1, zi + 1);
    return (a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v) * 2 - 1;
  }
  function fbm(x, z, o) { let s = 0, a = 1, n = 0; for (let i = 0; i < o; i++) { s += a * vnoise(x, z); n += a; a *= .5; x = x * 2.03 + 17.1; z = z * 2.03 - 9.3; } return s / n; }
  function rng(seed) { let s = seed >>> 0 || 1; return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  F.noise = { hash2, vnoise, fbm, rng, smooth };
  const unit = v => { const l = Math.hypot(...v); return v.map(a => a / l); };
  const MOON = unit([.62, .6, .2]);
  F.MOON = MOON; F.MOON_DAY = unit([.5, .85, .12]);
  const EDGE = (() => {
    const SIDES = {
      N: { base: 64, sin: [[9, 47, 1.0], [5, 19.3, 2.1], [2, 7.1, .4]], spurs: [[1180, 15, 40], [2950, 18, 44], [1105, 55, -36], [2872, 60, -38]]  , taper: [290, 460], grow: null, kinds: [[0, S, 'cliff']] },
      W: { base: 62, sin: [[10, 53, 4.0], [5, 17.9, .7], [2, 6.7, 2.2]], spurs: [[1480, 16, 42], [1405, 55, -36]], taper: [290, 460], grow: null, kinds: [[0, 3402, 'cliff'], [3402, S, 'wall']] },
      E: { base: 66, sin: [[7, 61, .3], [4, 23, 1.7], [1.6, 8.3, 3.1]], spurs: [], taper: null, grow: [2700, 3400, 95], kinds: [[0, 2700, 'wall'], [2700, S, 'high']] },
      S: { base: 66, sin: [[7, 57, 2.6], [4, 21, .9], [1.6, 7.9, 1.3]], spurs: [], taper: null, grow: [2700, 3400, 95], kinds: [[0, 2700, 'wall'], [2700, S, 'high']] }
    };
    const B = 380;
    const PASS = { a: [S - 352, S - 338], m: [S - 215, S - 190], b: [S - 66, S - 66], exit: [S - 66, S - 66], exitR: 34, block: 330 };
    const DOOR = { side: 'S', a: 2210 };
    const WR = { E: [30, 2704, a => smooth(2704, 2640, a), 13.1], S: [30, 2704, a => smooth(2704, 2640, a), 21.9], W: [3402, S - 30, a => smooth(3398, 3452, a), 7.7] }, WB = {}, WI = {}, NR = 18;
    const n01 = (u, v) => .5 + .5 * vnoise(u, v);
    for (const side in WR) { const [lo, hi, , sd] = WR[side], L = WB[side] = [], R = rng(77001 + Math.round(sd * 10)), env = a => Math.min(smooth(lo + 62, lo + 120, a), smooth(hi - 74, hi - 134, a));
      let a = lo + .25; while (a < hi) { const r = []; for (let k = 0; k < 16; k++) r.push(R()); let w = Math.round((2.5 + 7 * r[0] * r[0]) * 2) / 2, door = false;
        if (side === DOOR.side) { const d0 = DOOR.a - 11.75; if (Math.abs(a - d0) < .01) { w = 20.5; door = true; } else if (a < d0 && a + w > d0 - 1.4) w = d0 - a; }
        const ac = a + w / 2, e = env(ac), big = smooth(.3, .7, n01(ac / 43 + sd, sd));
        const b = { a0: a, a1: a + w, ac, door, e, out: door ? 2.4 : e * Math.max(.9, 1.3 + 4.2 * big + 1.9 * (r[1] - .5)), lean: door ? .09 : .03 + .05 * r[2], rough: door ? 0 : 1, skew: door ? 0 : (r[3] - .5) * .22 };
        b.top = door ? 30 : Math.min(40, Math.max(12, 12 + 28 * smooth(.22, .78, n01(ac / 85 + sd * 2, 3.3)) + 9 * (r[4] - .5)));
        b.L1 = door ? 5.7 : 2.2 + 2.8 * r[5]; b.d1 = door ? .7 : r[6] < .35 ? .12 : .4 + 1.3 * r[7];
        b.L2 = b.L1 + 3.5 + 3.5 * r[8]; b.d2 = door ? .5 : r[9] < .22 ? -(.5 + .7 * r[10]) : .2 + 1.2 * r[10];
        b.L3 = b.L2 + 3 + 5 * r[11]; b.d3 = .3 + 1.5 * r[12];
        if (b.L3 > b.top - 2.5) { const k = (b.top - 2.5 - b.L1) / (b.L3 - b.L1); b.L2 = b.L1 + (b.L2 - b.L1) * k; b.L3 = b.L1 + (b.L3 - b.L1) * k; }
        const gap = b.L2 - b.L1; b.nd = !door && r[13] < .28 && gap > 3 ? .7 + .9 * r[14] : 0; b.n0 = b.nd ? b.L1 + .55 + (gap - 2.9) * r[15] * .6 : b.L1 + gap * .33; b.n1 = b.nd ? Math.min(b.L2 - .55, b.n0 + 1.2 + .9 * r[14]) : b.L1 + gap * .66;
        b.crk = door || r[13] > .58 ? 0 : (.5 + .8 * r[15]) * Math.max(e, .25);
        L.push(b); a += w; }
      for (let i = 1; i < L.length; i++) if (L[i].door) { L[i - 1].out = Math.max(L[i - 1].out, 3.6); L[i - 1].crk = 0; if (L[i + 1]) { const n = L[i + 1]; n.out = Math.max(n.out, 3.5); n.nd = 0; n.d1 = Math.min(n.d1, .8); if (n.d2 < .3) n.d2 = .4;   } }
      const T = WI[side] = new Uint16Array(Math.ceil((hi - lo) * 2) + 4); let bi = 0; for (let i = 0; i < T.length; i++) { const a2 = lo + i * .5; while (bi < L.length - 1 && a2 >= L[bi].a1) bi++; T[i] = bi; } }
    const blockI = (side, a) => { const w = WR[side], T = WI[side]; return T[Math.max(0, Math.min(T.length - 1, Math.floor((a - w[0]) * 2 + 1e-6)))]; };
    const wallOut = (k, a) => { const w = WR[k]; if (!w || a < w[0] + .25 || a >= w[1]) return 0; return WB[k][blockI(k, a)].out; };
    for (const k in SIDES) SIDES[k].key = k;
    const lineF = (s, a) => { let v = s.base + wallOut(s.key, a); for (const q of s.sin) v += q[0] * Math.sin(a / q[1] + q[2]); for (const p of s.spurs) { const u = Math.abs(a - p[0]) / p[1]; if (u < 1) v -= p[2] * smooth(1, .45, u); } if (s.grow) v += s.grow[2] * smooth(s.grow[0], s.grow[1], a); return s.taper ? v * smooth(s.taper[0], s.taper[1], a) : v; };
    for (const k in SIDES) { const s = SIDES[k], t = s.tab = new Float32Array(2 * S + 3); for (let i = 0; i < t.length; i++) t[i] = lineF(s, i * .5); }
    const line = (s, a) => { if (!(a >= 0 && a <= S)) return lineF(s, a); const u = a * 2, i = u | 0, f = u - i, t = s.tab; return t[i] + (t[i + 1] - t[i]) * f; };
    const inner = (x, z, b) => { b = b || B; return x > b && z > b && x < S - b && z < S - b; };
    const dN = (x, z) => z - line(SIDES.N, x), dW = (x, z) => x - line(SIDES.W, z), dE = (x, z) => S - x - line(SIDES.E, z), dS = (x, z) => S - z - line(SIDES.S, x);
    const cliffD = (x, z) => Math.min(x > 290 ? dN(x, z) : 1e9, z > 290 && z < 3402 ? dW(x, z) : 1e9);
    const wallD = (x, z) => Math.min(z >= 3402 ? dW(x, z) : 1e9, z < 2700 ? dE(x, z) : 1e9, x < 2700 ? dS(x, z) : 1e9);
    const segD = (x, z, a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1]; let t = ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz); t = t < 0 ? 0 : t > 1 ? 1 : t; return Math.hypot(x - a[0] - t * dx, z - a[1] - t * dz); };
    const passD = (x, z) => Math.min(segD(x, z, PASS.a, PASS.m), segD(x, z, PASS.m, PASS.b));
    const prof = p => p <= 0 ? 0 : 150 * smooth(0, 110, p) + .3 * p;
    const rise = (x, z) => { if (x < S - B && z < S - B) return 0; const wE = smooth(2640, 2700, z), wS = smooth(2640, 2700, x); if (wE + wS <= 0) return 0;
      const r = Math.max(wE > 0 ? prof(-dE(x, z)) * wE : 0, wS > 0 ? prof(-dS(x, z)) * wS : 0, prof(Math.min(PASS.block - S + x, PASS.block - S + z) + 14 * Math.sin((x - z) / 37))); if (r <= 0) return 0;
      const open = Math.min(smooth(7, 36, passD(x, z) + 3 * vnoise(x / 9, z / 9)), smooth(PASS.exitR + 4, PASS.exitR + 44, Math.hypot(x - PASS.exit[0], z - PASS.exit[1])));
      return r * open * (.86 + .28 * vnoise(x / 31 + 7, z / 31)) + open * 2.2 * vnoise(x / 6.3, z / 6.3 + 3) * smooth(0, 12, r); };
    const delta = (x, z, h) => { if (inner(x, z)) return h;
      const c = cliffD(x, z); if (c < 125) { const k = smooth(125, 0, Math.max(c, 0)), tp = z < x ? smooth(290, 460, x) : smooth(290, 460, z); h -= 8 * k * k * tp; }
      const w = wallD(x, z); if (w < 24) { const wp = Math.max(w, 0), dk = smooth(5, 16, Math.hypot(x - DOORP[0], z - DOORP[1])), A = 1.8 + (.9 + 2.3 * n01((x + z) / 31, 5.5)) * dk;
        const o9 = w < 10 ? 1.8 * smooth(10, 0, wp) : 0, ck = smooth(30, 90, c) * (x < 300 ? smooth(3457, 3522, z) : 1);
        h += o9 + (A * Math.pow(smooth(24, 0, wp), 1.6) + .5 * vnoise(x / 2.7, z / 2.7 + 9) * smooth(22, 7, wp) * smooth(-1, 3, w) * dk - o9) * ck; }
      return h + rise(x, z); };
    const out = (x, z, m) => { if (inner(x, z)) return false; m = m || 0; if (Math.abs(x - DOORP[0]) < 9 && Math.abs(z - DOORP[1]) < 9 && Math.hypot(x - DOORP[0], z - DOORP[1]) < 7 + m) return true; return cliffD(x, z) < 1.1 + m || wallD(x, z) < 2.2 + m || rise(x, z) > 78; };
    const treeK = (x, z) => { let k = 1; const c = cliffD(x, z); if (c < 110) k *= .42 + .58 * smooth(12, 110, c);
      const w = wallD(x, z); if (w < 30) k *= .25 + .75 * smooth(5, 30, w);
      const r = rise(x, z); if (r > 0) k *= smooth(80, 25, r);
      const e = Math.hypot(x - PASS.exit[0], z - PASS.exit[1]); if (e < 70) k *= smooth(PASS.exitR - 6, 66, e); return k; };
    const pen = (x, z) => Math.max(.9 - wallD(x, z), (rise(x, z) - 3) * .5), penH = (x, z) => (rise(x, z) - 3) * .5;
    const block = P => { if (inner(P.x, P.z)) return false; let hit = false;
      const push = d => .9 - d <= .7 ? .9 - d : .5;
      const cham = (k, a) => { const w = WR[k]; if (a < w[0] + 1 || a > w[1] - 1) return 0; const L = WB[k]; let bi = blockI(k, a); if (a >= L[bi].a1 && L[bi + 1]) bi++; const b = L[bi]; let e = 0;
        for (let j = bi - 1, dl = a - b.a0; j >= 0 && dl < 7; dl += L[j].a1 - L[j].a0, j--) e = Math.max(e, L[j].out - dl - b.out); for (let j = bi + 1, dh = b.a1 - a; j < L.length && dh < 7; dh += L[j].a1 - L[j].a0, j++) e = Math.max(e, L[j].out - dh - b.out); const i0 = Math.floor(a * 2) / 2, f = (a - i0) * 2, lo = wallOut(k, i0); return Math.max(0, b.out + e - (lo + (wallOut(k, i0 + .5) - lo) * f)); };
      if (P.z >= 3402) { const d = dW(P.x, P.z) - cham('W', P.z); if (d < .9) { P.x += push(d); hit = true; } } if (P.z < 2700) { const d = dE(P.x, P.z) - cham('E', P.z); if (d < .9) { P.x -= push(d); hit = true; } } if (P.x < 2700) { const d = dS(P.x, P.z) - cham('S', P.x); if (d < .9) { P.z -= push(d); hit = true; } }
      for (let i = 0; i < 4; i++) { const pen = penH, p = pen(P.x, P.z); if (p <= 0) break; hit = true;
        let gx = pen(P.x + .5, P.z) - pen(P.x - .5, P.z), gz = pen(P.x, P.z + .5) - pen(P.x, P.z - .5); const g = Math.hypot(gx, gz); if (g < 1e-6) break; const st = Math.min(.6, p / g + .02); P.x -= gx / g * st; P.z -= gz / g * st; } return hit; };
    const pt = (side, a, off) => { const l = line(SIDES[side], a); off = off || 0; return side === 'N' ? [a, l - off] : side === 'W' ? [l - off, a] : side === 'E' ? [S - l + off, a] : [a, S - l + off]; };
    const kindAt = (side, a) => { for (const k of SIDES[side].kinds) if (a >= k[0] && a < k[1]) return k[2]; return SIDES[side].kinds[SIDES[side].kinds.length - 1][2]; };
    const DOORP = pt(DOOR.side, DOOR.a, -5);
    const pt0 = (side, a, off) => pt(side, a, (off || 0) + wallOut(side, a));
    const WCOLS = {};
    const wcols = side => { if (WCOLS[side]) return WCOLS[side]; const L = WB[side], C = []; C.push({ a: L[0].a0 - .25, b: 0, crk: 0 });
      for (let i = 0; i < L.length; i++) { const b = L[i], x0 = b.a0 + .25, x1 = b.a1 - .25, n = Math.max(1, Math.ceil((x1 - x0) / 2.4)); for (let k = 0; k <= n; k++) C.push({ a: x0 + (x1 - x0) * k / n, b: i, crk: 0 }); if (b.crk > 0 && i < L.length - 1) C.push({ a: b.a1, b: i, crk: b.crk }); }
      return (WCOLS[side] = C); };
    const wrows = (side, c) => { const b = WB[side][c.b], sd = WR[side][3], k = WR[side][2](c.a), a = c.a, hs = [-.9, .6, b.L1 - .12, b.L1 + .12, b.n0, (b.n0 + b.n1) / 2, b.n1 - .06, b.n1 + .06, b.L2 - .12, b.L2 + .12, (b.L2 + b.L3) / 2, b.L3 - .12, b.L3 + .12, (b.L3 + b.top) / 2, b.top - .35, b.top, b.top + .7, b.top + 1.5], R = [];
      const tilt = (a - b.ac) * (hash2(Math.round(b.a0 * 4), 91) - .5) * .16 + .3 * (n01(a / 1.7 + sd, 9.1) - .5), tilt2 = (a - b.ac) * (hash2(Math.round(b.a0 * 4), 47) - .5) * .2 + .7 * (n01(a / 2.3 + sd, 4.7) - .5);
      for (let j = 0; j < NR; j++) { let h = hs[j] + (j >= 2 ? (b.door ? 0 : tilt) + (j >= 13 ? tilt2 : 0) : 0), o = b.lean * Math.min(h, b.top) + (j >= 3 ? b.d1 : 0) + (j >= 9 ? b.d2 : 0) + (j >= 12 ? b.d3 : 0) + (j === 5 ? b.nd * .55 : j === 6 ? b.nd : 0) + (j === 15 ? .5 : j === 16 ? 3 : j === 17 ? 9 : 0);
        o += ((a - b.ac) * b.skew + .7 * b.rough * (n01(a / 2.1 + sd, h / 1.7) - .5) * (j < 15 ? 1 : 0)) * smooth(.3, 2.6, h) + c.crk * smooth(.3, 2.5, h) * (j < 16 ? 1 : 0);
        if (j >= 2 && k < 1) { h = Math.max(h * k, .8 + j * .01); o *= k; } R.push([h, o]); } return R; };
    const wcol = (side, c, Hf) => { const q0 = pt(side, c.a, 0), y0 = Hf(q0[0], q0[1]); return wrows(side, c).map(r => { const q = pt(side, c.a, r[1]); return [q[0], y0 + r[0], q[1]]; }); };
    const perchA = (side, a) => { const L = WB[side], i0 = blockI(side, a); for (let d = 0; d < 12; d++) for (const i of [i0 + d, i0 - d]) { const b = L[i]; if (b && !b.door && b.a1 - b.a0 >= 3.5 && !b.nd && b.d2 >= 0 && b.d1 <= 1.1 && b.d2 <= 1.1) return +b.ac.toFixed(2); } return a; };
    const CLIMB = [['E', 900, 9.6], ['E', 2300, 0], ['E', 1600, 0], ['S', 800, 0], ['S', 1500, 4.6], ['S', 2500, 0], ['W', 3702, 0], ['S', 2226, 7.2]].map(c => { const a = perchA(c[0], c[1]); return { side: c[0], a0: c[1], a, up: c[2] || +(4 + 6.6 * hash2(c[1], 77)).toFixed(1) }; });
    const INW = { N: [0, 1], W: [1, 0], E: [-1, 0], S: [0, -1] };
    const KEEP = CLIMB.map(c => ({ p: pt(c.side, c.a, 0), n: INW[c.side], hw: 3, len: 31 })).concat([{ p: pt(DOOR.side, DOOR.a, 0), n: INW[DOOR.side], hw: 5, len: 28 }]);
    const keepClear = (x, z) => { for (const k of KEEP) { const dx = x - k.p[0], dz = z - k.p[1], dep = dx * k.n[0] + dz * k.n[1], lat = Math.abs(dx * k.n[1] - dz * k.n[0]); if (dep > -8 && dep < k.len && lat < k.hw) return true; } return false; };
    const wall = { NR, R: WR, blocks: WB, blockI, cols: wcols, rows: wrows, col: wcol, CLIMB, keepClear, INW };
    const f = v => (Math.round(v * 1000) / 1000).toFixed(3), gl = (n, s) => 'float ' + n + '(float a){ float v = ' + f(s.base) + s.sin.map(q => ' + ' + f(q[0]) + ' * sin(a / ' + f(q[1]) + ' + ' + f(q[2]) + ')').join('') + s.spurs.map(p => ' - ' + f(p[2]) + ' * smoothstep(1., .45, min(abs(a - ' + f(p[0]) + ') / ' + f(p[1]) + ', 1.))').join('') + (s.grow ? ' + ' + f(s.grow[2]) + ' * smoothstep(' + f(s.grow[0]) + ', ' + f(s.grow[1]) + ', a)' : '') + '; return v' + (s.taper ? ' * smoothstep(' + f(s.taper[0]) + ', ' + f(s.taper[1]) + ', a)' : '') + '; }\n';
    const glsl = gl('edLN', SIDES.N) + gl('edLW', SIDES.W) + gl('edLE', SIDES.E) + gl('edLS', SIDES.S) +
      '/* true beyond the rim of a cliff or behind the foot of a rock wall: no ground is drawn there */\n' +
      'float edD(vec2 q){ return q.y < q.x ? (q.x > 290. ? q.y - edLN(q.x) : 1e4) : ((q.y > 290. && q.y < 3402.) ? q.x - edLW(q.y) : 1e4); } /* distance in from a cliff rim, below 0 = over the gorge */\n' +
      'bool edgeGone(vec2 p){ if (p.y < 130. && p.x > 290.) { if (p.y < edLN(p.x)) return true; } if (p.x < 130. && p.y > 290.) { if (p.x < edLW(p.y)) return true; } if (p.x > ' + f(S - 90) + ' && p.y < 2560.) { if (' + f(S) + ' - p.x < edLE(p.y)) return true; } if (p.y > ' + f(S - 90) + ' && p.x < 2560.) { if (' + f(S) + ' - p.y < edLS(p.x)) return true; } return false; }\n';
    return { SIDES, B, PASS, DOOR, S, line, inner, dN, dW, dE, dS, cliffD, wallD, passD, rise, delta, out, treeK, pen, block, pt, pt0, wall, kindAt, glsl };
  })();
  F.edge = EDGE;
  const HILL = [128, 58], HILL_R = 52, HILL_H = 30;
  function edgeR(x, z) { const th = Math.atan2(z, x); return 205 + 26 * vnoise(th * 5.1, 3.7) + 10 * vnoise(th * 17.3, 8.1); }
  function edgeDist(x, z) { return Math.hypot(x, z) - edgeR(x, z); }
  function valley(x, z) {
    const wx = x + 260 * vnoise(x / 1700 + 5, z / 1700), wz = z + 260 * vnoise(x / 1700, z / 1700 + 9);
    return vnoise(wx / 1100 + 31, wz / 1100 - 7);
  }
  function Hs(x, z) {
    const ramp = smooth(330, 900, Math.hypot(x, z));
    const v = Math.abs(valley(x, z));
    const steep = smooth(700, 1300, Math.hypot(x, z)) * smooth(.05, .5, vnoise(x / 900 + 50, z / 900));
    return ramp * (72 * Math.pow(v, .8) + 20 * fbm(x / 390 + 3, z / 390, 2)) + steep * 40 * smooth(.22, .6, v);
  }
  const STREAMS = false;
  function streamK(x, z) { if (!STREAMS) return 0; const r = smooth(500, 900, Math.hypot(x, z)); return r * smooth(.014, .004, Math.abs(valley(x, z))); }
  const START_ROAD = [[150, 178], [205, 240], [250, 300], [320, 340], [400, 352], [470, 400], [520, 480], [560, 560], [640, 610], [720, 640], [800, 700]];
  const segs = [], sWt = s => Math.min(1, smooth(420, 330, s) + smooth(520, 585, s)) * smooth(868, 800, s) * smooth(28, 118, s);
  { let prev = null, ps = 0, cum = 0; for (let i = 0; i < START_ROAD.length - 1; i++) { const a = START_ROAD[i], b = START_ROAD[i + 1], len = Math.hypot(b[0] - a[0], b[1] - a[1]); for (let k = 0; k < 8; k++) { const t = k / 8, x = a[0] + (b[0] - a[0]) * t, z = a[1] + (b[1] - a[1]) * t, p = [x + 6 * vnoise(x / 40, z / 40 + 50), z + 6 * vnoise(x / 40 + 30, z / 40)], sn = cum + len * t; if (prev) segs.push([prev[0], prev[1], p[0], p[1], sWt(ps), sWt(sn)]); prev = p; ps = sn; } cum += len; } segs.push([prev[0], prev[1], 800, 700, sWt(ps), 0]); }
  function startRoadDist(x, z) {
    if (x > 860 || z > 760) return 99; let best = 99;
    for (const [ax, az, bx, bz, wa, wb] of segs) { if (wa + wb <= 0) continue; const dx = bx - ax, dz = bz - az, L2 = dx * dx + dz * dz || 1; let t = ((x - ax) * dx + (z - az) * dz) / L2; t = t < 0 ? 0 : t > 1 ? 1 : t; const ex = x - ax - t * dx, ez = z - az - t * dz, d = Math.hypot(ex, ez), w = wa + (wb - wa) * t, e = d + (1 - w) * 7; if (e < best) { best = e; sQ = dx * ez - dz * ex < 0 ? -d : d; sW = w; } }
    return best;
  }
  let sQ = 0, sW = 1, cQ = 0, cW = 1, rQ = 0, rW = 0, rK = 0;
  const CONTOUR_KEEP = [[615, 583], [700, 420], [1750, 800], [2400, 2600]];
  const CI = 38;
  function contourRoadDist(x, z) {
    if (Math.hypot(x, z) < 650) return 99;
    let km = 0; for (const k of CONTOUR_KEEP) km = Math.max(km, Math.min(340 - Math.abs(x - k[0]), 340 - Math.abs(z - k[1]))); if (km <= 0) return 99;
    if (vnoise(x / 1400 + 70, z / 1400) < -.15) return 99;
    if (F.roads.keepClear(x, z)) return 99;
    const h = Hs(x, z), gx = (Hs(x + 2, z) - Hs(x - 2, z)) / 4, gz = (Hs(x, z + 2) - Hs(x, z - 2)) / 4, g = Math.hypot(gx, gz);
    if (g < .035 || g > .5) return 99;
    const off = 11 * vnoise(x / 600, z / 600 + 2);
    const dv = h + off - CI * Math.round((h + off) / CI);
    cQ = dv / g; cW = smooth(-.14, .26, vnoise(x / 230 + 5.5, z / 230 + 41)) * smooth(0, 60, km);
    return Math.abs(dv) / g;
  }
  function roadDist(x, z) {
    let best = startRoadDist(x, z); rQ = sQ; rW = sW; rK = 0;
    const c = contourRoadDist(x, z); if (c < 30) { const e = c + (1 - cW) * 7; if (e < best) { best = e; rQ = cQ; rW = cW; rK = 0; } }
    const RD = F.roads, t = RD.trackD(x, z); if (t < best) { best = t; rQ = RD.tq; rW = RD.tw; rK = RD.tk; }
    return best;
  }
  function cover(x, z, rd) { const v = .46 + .62 * fbm(x / 26 + 7, z / 26, 2) + .22 * vnoise(x / 7.3, z / 7.3 + 2) + (rd > 1.3 && rd < 6 ? .3 * (1 - Math.abs(rd - 3) / 3) : 0); return v < 0 ? 0 : v > 1 ? 1 : v; }
  function H(x, z) { return F.roads.landDelta(x, z, H0(x, z)); }
  function H0(x, z) {
    let h = 11 * fbm(x / 230, z / 230, 3) + 3.2 * vnoise(x / 61 + 11, z / 61) + .7 * vnoise(x / 13.7, z / 13.7 + 5) + .18 * vnoise(x / 3.1, z / 3.1);
    const e = edgeDist(x, z), fk = smooth(30, -40, e);
    h *= 1 - .55 * fk;
    const dx = x - HILL[0], dz = z - HILL[1]; h += HILL_H * Math.exp(-(dx * dx + dz * dz) / (2 * HILL_R * HILL_R));
    const r = Math.hypot(x, z);
    if (r > 330) {
      h += Hs(x, z);
      const k = smooth(330, 700, r);
      h += k * (1.6 * vnoise(x / 23 + 4, z / 23) * Math.max(0, vnoise(x / 90, z / 90 + 3) + .3));
      const sk = streamK(x, z); if (sk > 0) h -= sk * 1.6;
    }
    return h;
  }
  function Hroad(x, z, rd) {
    const h = H(x, z); if (rd > 7) return h;
    const fine = .7 * vnoise(x / 13.7, z / 13.7 + 5) + .18 * vnoise(x / 3.1, z / 3.1);
    return h - fine * (1 - rd / 7) * .85;
  }
  const E0 = 36;
  function legacyStart() {
    const LS = 1024, pd = new Float32Array(LS * LS).fill(24);
    const PATHS = [[[150, 178], [205, 240], [250, 300], [320, 340], [400, 352], [470, 400], [520, 480], [560, 560], [640, 610], [720, 640], [820, 700], [900, 780], [1000, 820]],
      [[1010, 140], [900, 180], [800, 210], [700, 260], [620, 330], [560, 420], [540, 480], [500, 600], [470, 700], [430, 800], [400, 900], [380, 1010]],
      [[40, 1010], [120, 900], [180, 800], [260, 720], [360, 660], [470, 640], [560, 560]]];
    const catmull = (pts, step) => { const out = [];
      for (let i = 0; i < pts.length - 1; i++) { const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
        const len = Math.hypot(p2[0] - p1[0], p2[1] - p1[1]), n = Math.max(2, Math.ceil(len / step));
        for (let k = 0; k < n; k++) { const t = k / n, t2 = t * t, t3 = t2 * t, f = (a, b, c, d) => .5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3);
          let x = f(p0[0], p1[0], p2[0], p3[0]), z = f(p0[1], p1[1], p2[1], p3[1]); x += 6 * vnoise(x / 40, z / 40 + 50); z += 6 * vnoise(x / 40 + 30, z / 40); out.push([x, z]); } }
      out.push(pts[pts.length - 1]); return out; };
    for (const pl of PATHS.map(p => catmull(p, 6))) for (let i = 0; i < pl.length - 1; i++) {
      const [ax, az] = pl[i], [bx, bz] = pl[i + 1], dx = bx - ax, dz = bz - az, L2 = dx * dx + dz * dz || 1;
      const xa = Math.max(0, Math.floor(Math.min(ax, bx) - 24)), xb = Math.min(LS - 1, Math.ceil(Math.max(ax, bx) + 24)), za = Math.max(0, Math.floor(Math.min(az, bz) - 24)), zb = Math.min(LS - 1, Math.ceil(Math.max(az, bz) + 24));
      for (let z = za; z <= zb; z++) for (let x = xa; x <= xb; x++) { const px = x + .5, pz = z + .5; let t = ((px - ax) * dx + (pz - az) * dz) / L2; t = t < 0 ? 0 : t > 1 ? 1 : t;
        const d = Math.hypot(px - ax - t * dx, pz - az - t * dz), k = z * LS + x; if (d < pd[k]) pd[k] = d; } }
    const pathAt = (x, z) => { const xi = Math.min(LS - 1, Math.max(0, x | 0)), zi = Math.min(LS - 1, Math.max(0, z | 0)); return pd[zi * LS + xi]; };
    const trees = [], R = rng(1234), SP = 3.05, keep = (x, z, e, rot, s, ty) => { if (e < E0 && roadDist(x, z) > 2.6 && !F.roads.blocked(x, z, 0)) trees.push([x, 0, z, rot, s, ty, 0, 0, 1]); };
    for (let gz = 0; gz < LS / SP; gz++) for (let gx = 0; gx < LS / SP; gx++) {
      const x = (gx + .5 + (R() - .5) * .78) * SP, z = (gz + .5 + (R() - .5) * .78) * SP, r1 = R(), r2 = R(), r3 = R(), r4 = R();
      if (x < 1 || z < 1 || x > LS - 1 || z > LS - 1) continue;
      const far = x > 420 || z > 420 || x + z > 560, e = far ? 99 : edgeDist(x, z); if (e < 0) continue;
      const p = pathAt(x, z); if (p < 3.2 + r4 * 1.5) continue;
      const dens = .62 + .5 * fbm(x / 70 + 3, z / 70, 2) + .25 * vnoise(x / 19, z / 19 + 7);
      if (r1 > dens) { if (r1 < dens + .05) keep(x, z, e, r2 * 6.283, .7 + r3 * .7, r4 < .5 ? 9 : 10); continue; }
      let type;
      if (r2 < .045) type = r3 < .5 ? 7 : 8;
      else if (e >= 25 && r2 < .045 + .7 * smooth(-.15, .35, fbm(x / 160 + 40, z / 160, 2))) type = 4 + (r3 * 3 | 0);
      else type = r3 * 4 | 0;
      if (e < 9 && type < 7 && R() < .8 - e * .04) type = r3 < .5 ? 11 : 12;
      keep(x, z, e, r4 * 6.283, .86 + R() * .3, type);
    }
    const SM = 1.25;
    for (let gz = 0; gz < 300 / SM; gz++) for (let gx = 0; gx < 300 / SM; gx++) {
      const x = (gx + .5 + (R() - .5) * .9) * SM, z = (gz + .5 + (R() - .5) * .9) * SM, r1 = R(), r2 = R(), r3 = R();
      const e = edgeDist(x, z); if (e < -2.4 || e > .4) continue;
      if (pathAt(x, z) < 2.6) continue;
      if (r1 > .75) continue;
      keep(x, z, e, r2 * 6.283, .85 + r3 * .75, r3 < .8 ? 9 : 10);
    }
    for (let i = 0; i < 260; i++) {
      const x = R() * 240, z = R() * 240, e = edgeDist(x, z), s = R();
      if (e > -3 || pathAt(x, z) < 2) continue;
      const k = e > -40 ? .9 : .25; if (R() > k) continue;
      keep(x, z, e, R() * 6.283, .22 + s * s * .55, 9);
    }
    trees.push([158, 0, 102, 1.1, 1.0, 7, 0, 0, 1]);
    if (F.roads.crashTree && F.roads.crashTree[0] < 100) { const ct = F.roads.crashTree; if (ct && F.trunkOf) { const q = F.trunkOf(F.TREE_TYPES[13]).c(.75); trees.push([ct[0] - q[0], 0, ct[1] - q[2], 0, 1, 13, 0, 0, 1]); } }
    if (F.roads.crashTree && F.roads.crashTree[0] < 100) for (const t of [[26.6, 107.0, 2.1, .85, 4], [25.4, 93.2, 4.0, .98, 5], [29.8, 98.5, 1.2, 1.25, 10], [23.8, 111.5, 5.1, 1.6, 9], [31.5, 103.0, 3.3, .75, 11], [22.8, 86.0, 0.7, .66, 6], [28.5, 116.0, 2.6, .7, 7]]) trees.push([t[0], 0, t[1], t[2], t[3], t[4], 0, 0, 1]);
    const by = new Map(); for (const t of trees) { const k = (t[2] / CELL | 0) * NC + (t[0] / CELL | 0); if (!by.has(k)) by.set(k, []); by.get(k).push(t); }
    return by;
  }
  let LEG = null, LAND = null;
  F.natH = H0;
  const TT = () => F.TREE_TYPES;
  const cache = new Map();
  function genCell(cx, cz) {
    const R = rng(cx * 73856093 ^ cz * 19349663 ^ 0x5bd1e995), trees = [];
    const x0 = cx * CELL, z0 = cz * CELL, SP = 3.05;
    const near = Math.hypot(x0 + 16, z0 + 16) < 330, band = !EDGE.inner(x0 + 16, z0 + 16, EDGE.B + 24);
    const push = (x, z, rot, s, ty) => {
      const lean = R() < .12 ? .02 + R() * .06 : R() * .02, la = R() * 6.283;
      trees.push([x, 0, z, rot, s, ty, Math.cos(la) * lean, Math.sin(la) * lean, .72 + R() * .6]);
    };
    for (let gz = 0; gz < CELL / SP + 1; gz++) for (let gx = 0; gx < CELL / SP + 1; gx++) {
      const x = x0 + (gx + .5 + (R() - .5) * .9) * SP, z = z0 + (gz + .5 + (R() - .5) * .9) * SP, r1 = R(), r2 = R(), r3 = R(), r4 = R();
      if (x < x0 || z < z0 || x >= x0 + CELL || z >= z0 + CELL || x < 1 || z < 1 || x > S - 1 || z > S - 1) continue;
      const e = near ? edgeDist(x, z) : 99; if (e < E0) continue;
      const rd = roadDist(x, z); if (rd < 3.2 + r4 * 1.5) continue;
      if (F.roads.blocked(x, z, 0)) continue;
      if (band && hash2(x * 7.13 | 0, z * 7.13 | 0) > EDGE.treeK(x, z)) continue;
      if (streamK(x, z) > .3) continue;
      let dens = .62 + .55 * fbm(x / 70 + 3, z / 70, 2) + .3 * vnoise(x / 19, z / 19 + 7) - .45 * smooth(.35, .7, vnoise(x / 230 + 8, z / 230));
      if (r1 > dens) {
        const openK = Math.max(smooth(.4, .7, vnoise(x / 230 + 8, z / 230)), rd < 10 ? 1 - rd / 10 : 0, e < 12 ? 1 : 0, smooth(.55, .3, dens));
        if (r1 < dens + .06 * openK + .004) push(x, z, r2 * 6.283, .7 + r3 * .7, r4 < .5 ? 9 : 10); continue; }
      const pineK = smooth(-.15, .35, fbm(x / 160 + 40, z / 160, 2));
      let type;
      if (r2 < .045) type = r3 < .5 ? 7 : 8;
      else if (r2 < .045 + .7 * pineK) type = 4 + (r3 * 3 | 0);
      else type = r3 * 4 | 0;
      if (e < 25 && type >= 4 && type <= 6) type = r3 * 4 | 0;
      const sc = R(); push(x, z, r4 * 6.283, .78 + sc * .45, type);
    }
    if (near) {
      if (!LEG) LEG = legacyStart();
      const lg = LEG.get(cz * NC + cx); if (lg) for (const t of lg) trees.push(t.slice());
      const RB = rng(cx * 83492791 ^ cz * 2971215073 ^ 0x1234567), SB = 1.9, n0 = trees.length;
      for (let gz = 0; gz < CELL / SB; gz++) for (let gx = 0; gx < CELL / SB; gx++) {
        const x = x0 + (gx + .5 + (RB() - .5) * .9) * SB, z = z0 + (gz + .5 + (RB() - .5) * .9) * SB, r1 = RB(), r2 = RB(), r3 = RB(), r4 = RB(), r5 = RB();
        if (x >= x0 + CELL || z >= z0 + CELL) continue;
        const e = edgeDist(x, z); if (e < 1.6 || e > 75) continue;
        if (r1 > .66 * smooth(75, 14, e) * smooth(1.2, 3.5, e) || roadDist(x, z) < 3.6 || F.roads.blocked(x, z, 0)) continue;
        let ok = true; for (let i = 0; i < n0 && ok; i++) { const t = trees[i]; if (Math.abs(t[0] - x) < .8 && Math.abs(t[2] - z) < .8) ok = false; } if (!ok) continue;
        const la = r5 * 6.283, lean = .01 + .05 * r4 * r4;
        if (e < 15 && r2 < .5 * smooth(15, 5, e) + .12) trees.push([x, 0, z, r3 * 6.283, .8 + r4 * .7, r3 < .45 ? 9 : 10, 0, 0, 1]);
        else trees.push([x, 0, z, r3 * 6.283, .42 + r2 * .3, r4 < .6 ? 0 : 1, Math.cos(la) * lean, Math.sin(la) * lean, .62 + r3 * .4]);
      }
    }
    if (F.startPlant) F.startPlant(trees, x0, z0, CELL);
    for (const t of trees) { t[1] = H(t[0], t[2]) - .15; t[9] = near ? edgeDist(t[0], t[2]) : 99; }
    const cl = [[], [], [], [], [], [], [], [], [], [], [], [], []];
    const put = (ty, n, test) => { for (let i = 0; i < n; i++) {
      const x = x0 + R() * CELL, z = z0 + R() * CELL, a = R() * 6.283, s = R();
      if (!test(x, z, s) || F.roads.blocked(x, z, -.6) || (ty === 7 && F.roads.nearPortal(x, z))) continue; cl[ty].push(x, H(x, z), z, a, s); } };
    const ed = (x, z) => near ? edgeDist(x, z) : 99;
    const fz = (x, z) => ed(x, z) > 2;
    const wet = (x, z) => streamK(x, z) > .2;
    put(0, 150, (x, z, s) => fz(x, z) && roadDist(x, z) > 1.6 && !wet(x, z) && vnoise(x / 9, z / 9 + 3) > -.25 + s * .5);
    put(1, 40, (x, z) => fz(x, z) && roadDist(x, z) > 2 && (vnoise(x / 14 + 9, z / 14) > .15 || streamK(x, z) > .05));
    if (near) { put(0, 260, (x, z) => { const e = ed(x, z); return e > -3.5 && e < 1.5 && roadDist(x, z) > 2; }); put(1, 120, (x, z) => { const e = ed(x, z); return e > -2.5 && e < 2 && roadDist(x, z) > 2; }); }
    put(2, 60, (x, z) => ed(x, z) > 0 && !wet(x, z));
    put(3, 3, (x, z) => fz(x, z) && roadDist(x, z) > 3);
    put(4, 6, (x, z) => fz(x, z) && roadDist(x, z) > 2);
    put(5, 6, (x, z) => ed(x, z) > 1 && roadDist(x, z) > 2.3);
    if (near) { put(6, 1700, (x, z) => ed(x, z) < -3.5); }
    put(6, 260, (x, z) => { const r = roadDist(x, z); return r < 2.8 && r > .3 && Math.abs(r - 1) > .45; });
    put(6, 70, (x, z, s) => fz(x, z) && roadDist(x, z) > 2.8 && vnoise(x / 11 + 5, z / 11) > .1 - s * .5);
    put(1, 14, (x, z) => fz(x, z) && roadDist(x, z) > 2);
    put(7, R() < .55 ? 1 : 0, (x, z) => fz(x, z) && roadDist(x, z) > 8);
    put(8, 10, (x, z) => fz(x, z) && roadDist(x, z) > 2.5 && vnoise(x / 30 + 2, z / 30) > -.1);
    {
      const RD = rng(cx * 15485863 ^ cz * 32452843 ^ 0x9e3779b9);
      for (const t of trees) { const tt = TT()[t[5]], a = RD() * 6.283, d = RD(), r = RD(), q = RD(), w = RD(); if (tt.k === 'young' || ed(t[0], t[2]) < 2) continue;
        if (r < .45) { const dd = .45 + d * 1.3, x = t[0] + Math.cos(a) * dd, z = t[2] + Math.sin(a) * dd; cl[2].push(x, H(x, z), z, a + 1.57 + (q - .5) * 1.6, q); }
        if (r > .9) { const dd = .5 + d * .5, x = t[0] + Math.cos(a) * dd, z = t[2] + Math.sin(a) * dd; cl[8].push(x, H(x, z), z, w * 6.283, q * .6); }
        else if (r > .8) { const dd = .6 + d * 1.6, x = t[0] + Math.cos(a) * dd, z = t[2] + Math.sin(a) * dd; cl[1].push(x, H(x, z), z, w * 6.283, q * .7); } }
    }
    {
      const RC = rng(cx * 49979687 ^ cz * 86028121 ^ 0x51ed27);
      for (let i = 0; i < 760; i++) { const x = x0 + RC() * CELL, z = z0 + RC() * CELL, a = RC() * 6.283, s = RC(), pk = RC(), ty = 9 + (i & 1);
        if (!fz(x, z)) continue; const rd = roadDist(x, z); if (rd < (rK ? .5 : 1.25) && !(rd < .42 && !rK)) continue;
        const cv = cover(x, z, rd); if (pk > .16 + .84 * cv * cv || F.roads.blocked(x, z, -.6)) continue;
        cl[ty].push(x, H(x, z), z, a, (.3 + .7 * cv) * (.45 + .55 * s)); }
    }
    {
      for (const ty of [3, 7]) { const L = cl[ty]; for (let i = 0; i < L.length; i += 5) { const x = L[i], z = L[i + 2], gx = (H(x + 3, z) - H(x - 3, z)) / 6, gz = (H(x, z + 3) - H(x, z - 3)) / 6, g = Math.hypot(gx, gz);
          if (g > .09) { const down = Math.atan2(-gz, -gx), fr = L[i + 3] / 6.283; L[i + 3] = fr % .25 > .19 ? down + (fr < .5 ? 1.45 : -1.45) : down + (L[i + 4] - .5) * 1.1; } } }
    }
    const rocks = [];
    if (!EDGE.inner(x0 + 16, z0 + 16, 200) && EDGE.wallD(x0 + 16, z0 + 16) < 80) { const RK = rng(cx * 73856093 ^ cz * 19349663 ^ 0xb01de5);
      for (let i = 0; i < 530; i++) { const x = x0 + RK() * CELL, z = z0 + RK() * CELL, r1 = RK(), r2 = RK(), r3 = RK(), r4 = RK(), w = EDGE.wallD(x, z); if (w < .7 || w > 54) continue;
        const k = smooth(54, 4, w), pile = i >= 110; if (pile ? w > 12.5 || r1 > smooth(13, 6, w) : r1 > .05 + .22 * k + .45 * k * k * k) continue;
        const rad = pile ? .24 + 1.15 * r2 * r2 : .25 + Math.pow(r2, 2.5 - 1.3 * k) * (.5 + 2.6 * k);
        if (roadDist(x, z) < 2.2 + rad || F.roads.blocked(x, z, rad) || (rad > .42 && EDGE.wall.keepClear(x, z))) continue;
        cl[r3 < .55 ? 11 : 12].push(x, H(x, z), z, r4 * 6.283, Math.min(1, (rad - .25) / 3.2)); if (rad > .55) rocks.push(x, z, rad * (r3 < .55 ? .8 : .86)); } }
    const lt = [];
    if (rocks !== null && !EDGE.inner(x0 + 16, z0 + 16, 150) && EDGE.wallD(x0 + 16, z0 + 16) < 42) { const W = EDGE.wall;
      for (const side in W.R) { const L = W.blocks[side], hk = W.R[side][2], inw = W.INW[side], am = side === 'S' ? x0 : z0; if (am + CELL + 12 < W.R[side][0] || am - 12 > W.R[side][1]) continue;
        const q = EDGE.pt(side, Math.max(W.R[side][0] + 1, Math.min(W.R[side][1] - 1, am + 16)), 0); if (Math.abs(side === 'S' ? q[1] - (z0 + 16) : q[0] - (x0 + 16)) > 40) continue;
        for (let bi = W.blockI(side, am - 12), b1 = W.blockI(side, am + CELL + 12); bi <= b1; bi++) { const b = L[bi], w = b.a1 - b.a0; if (b.door || w < 1.6 || hk(b.ac) < 1) continue; const RT = rng(90017 + bi * 613 + side.charCodeAt(0) * 7919);
          const put = (p, ty, s, lean) => { if (p[0] < x0 || p[0] >= x0 + CELL || p[2] < z0 || p[2] >= z0 + CELL) return; lt.push([p[0], p[1] - .12, p[2], RT() * 6.283, s, ty, inw[0] * lean, inw[1] * lean, .7 + RT() * .5, 99]); };
          const perch = W.CLIMB.some(c => c.side === side && c.a > b.a0 - 3 && c.a < b.a1 + 3);
          for (const [j, d] of [[2, b.d1], [8, b.d2], [11, b.d3]]) { const r1 = RT(), r2 = RT(), r3 = RT(), r4 = RT(); if (d < .7 || r1 > .6 || perch) continue; const c = W.col(side, { a: b.a0 + .7 + r2 * (w - 1.4), b: bi, crk: 0 }, H), A = c[j], B = c[j + 1]; put([A[0] * .4 + B[0] * .6, B[1], A[2] * .4 + B[2] * .6], r3 < .5 ? 9 : 10, .4 + r4 * .55, .05 + .12 * r3); }
          const nt = 1 + (RT() * 2.6 | 0); for (let k = 0; k < nt; k++) { const r1 = RT(), r2 = RT(), r3 = RT(), r4 = RT(), c = W.col(side, { a: b.a0 + .3 + r1 * (w - .6), b: bi, crk: 0 }, H), u = .08 + r2 * .8, A = c[16], B = c[17];
            put([A[0] + (B[0] - A[0]) * u, A[1] + (B[1] - A[1]) * u, A[2] + (B[2] - A[2]) * u], r3 < .4 ? (r4 < .5 ? 9 : 10) : r3 < .8 ? (r4 < .6 ? 0 : 1) : (r4 * 4 | 0), r3 < .4 ? .7 + r4 * .8 : r3 < .8 ? .42 + r4 * .3 : .8 + r4 * .3, .02 * r2); } } } }
    if (F.startClear) F.startClear(cl);
    return { trees, cl: cl.map(a => new Float32Array(a)), rocks, lt, ed: near ? edgeDist(x0 + 16, z0 + 16) : 999, gy: H(x0 + 16, z0 + 16) };
  }
  function cell(cx, cz) {
    if (cx < 0 || cz < 0 || cx >= NC || cz >= NC) return null;
    const k = cz * NC + cx; let c = cache.get(k);
    if (!c) { c = genCell(cx, cz); cache.set(k, c); if (cache.size > 2600) { const it = cache.keys(); for (let i = 0; i < 400; i++) cache.delete(it.next().value); } }
    return c;
  }
  function* windowJob(x0, z0, out) {
    const N1 = WIN + 1, hgt = out.hgt, map = out.map, map2 = out.map2;
    const G = 4, GN = WIN / G + 2, cA = new Float32Array(GN * GN), cF = new Float32Array(GN * GN), cK = new Float32Array(GN * GN), cR = new Float32Array(GN * GN), cS = new Float32Array(GN * GN), cP = new Float32Array(GN * GN);
    const coarse = j => {
      for (let i = 0; i < GN; i++) {
        const x = x0 + i * G, z = z0 + j * G, k = j * GN + i, r = Math.hypot(x, z);
        const fkMul = 1 - .55 * smooth(30, -40, r < 330 ? edgeDist(x, z) : 99);
        const dx = x - HILL[0], dz = z - HILL[1];
        let A = (11 * fbm(x / 230, z / 230, 3) + 3.2 * vnoise(x / 61 + 11, z / 61)) * fkMul + HILL_H * Math.exp(-(dx * dx + dz * dz) / (2 * HILL_R * HILL_R));
        let kh = 0, sk = 0;
        if (r > 330) { sk = streamK(x, z); A += Hs(x, z) - sk * 1.6; kh = smooth(330, 700, r) * 1.6 * Math.max(0, vnoise(x / 90, z / 90 + 3) + .3); }
        cA[k] = A; cF[k] = fkMul; cK[k] = kh; cR[k] = roadDist(x, z); cS[k] = sk; cP[k] = .5 + .5 * fbm(x / 55 + 90, z / 55, 3);
      }
    };
    for (let j = 0; j < GN; j++) { coarse(j); yield; }
    const bil = (arr, x, z) => { const gx = x / G, gz = z / G, i = Math.min(GN - 2, gx | 0), j = Math.min(GN - 2, gz | 0), fx = gx - i, fz = gz - j, k = j * GN + i;
      return (arr[k] * (1 - fx) + arr[k + 1] * fx) * (1 - fz) + (arr[k + GN] * (1 - fx) + arr[k + GN + 1] * fx) * fz; };
    out.bil = bil; out.cR = cR; out.cS = cS; out.cP = cP;
    const heights = z => {
      for (let x = 0; x < N1; x++) {
        const wx = x0 + x, wz = z0 + z, fine = .7 * vnoise(wx / 13.7, wz / 13.7 + 5) + .18 * vnoise(wx / 3.1, wz / 3.1);
        let h = bil(cA, x, z) + fine * bil(cF, x, z);
        const kh = bil(cK, x, z); if (kh > 0) h += kh * vnoise(wx / 23 + 4, wz / 23);
        const rd = bil(cR, x, z); if (rd < 7) h -= fine * (1 - rd / 7) * .85;
        hgt[z * N1 + x] = F.roads.landDelta(wx, wz, h);
      }
    };
    for (let z = 0; z < N1; z++) { heights(z); if (z & 1) yield; }
    const can = new Float32Array(WIN * WIN).fill(1), MOX = MOON[0] / MOON[1] * 22, MOZ = MOON[2] / MOON[1] * 22;
    yield; new Uint32Array(map2.buffer).fill(0xff0000ff);   yield;
    const ml = Math.hypot(MOON[0], MOON[2]), mdx = -MOON[0] / ml, mdz = -MOON[2] / ml, tanE = MOON[1] / ml;
    const cx0 = Math.max(0, Math.floor((x0 - 8) / CELL)), cx1 = Math.min(NC - 1, Math.floor((x0 + WIN + 8) / CELL));
    const cz0 = Math.max(0, Math.floor((z0 - 8) / CELL)), cz1 = Math.min(NC - 1, Math.floor((z0 + WIN + 8) / CELL));
    const crowns = c => {
        for (const t of c.trees) {
          const tt = TT()[t[5]], lx = t[0] - x0, lz = t[2] - z0;
          if (tt.crownR) {
            const r = tt.crownR * t[4], op = tt.crownOp, r2 = r * r;
            const a0 = Math.max(0, Math.floor(lx - r)), a1 = Math.min(WIN - 1, Math.ceil(lx + r)), b0 = Math.max(0, Math.floor(lz - r)), b1 = Math.min(WIN - 1, Math.ceil(lz + r));
            for (let z = b0; z <= b1; z++) for (let x = a0; x <= a1; x++) { const dx = x + .5 - lx, dz = z + .5 - lz, d2 = dx * dx + dz * dz; if (d2 < r2) can[z * WIN + x] *= 1 - op * (1 - d2 / r2); }
          }
          {
            const rr = (tt.k === 'young' ? .6 : (tt.H * .0075 + .05) * t[4] * t[8] * 7 + .8), a0 = Math.max(0, Math.floor(lx - rr)), a1 = Math.min(WIN - 1, Math.ceil(lx + rr)), b0 = Math.max(0, Math.floor(lz - rr)), b1 = Math.min(WIN - 1, Math.ceil(lz + rr));
            for (let z = b0; z <= b1; z++) for (let x = a0; x <= a1; x++) { const d = Math.hypot(x + .5 - lx, z + .5 - lz) / rr; if (d < 1) { const k = (z * WIN + x) * 4, v = 255 - 150 * (1 - d) * (1 - d); if (v < map2[k + 3]) map2[k + 3] = v; } }
          }
          if (tt.H * t[4] > 8 && tt.k !== 'young') {
            const rad = (tt.H * .0075 + .05) * t[4] * t[8], len = Math.min(22, (tt.k === 'snag' ? tt.H * .8 : tt.H * .62) * t[4] / tanE);
            for (let s = .3; s < len; s += .5) for (const o of [-.5, 0, .5]) {
              const px = lx + mdx * s - mdz * o * rad * 2, pz = lz + mdz * s + mdx * o * rad * 2, xi = px | 0, zi = pz | 0; if (xi < 0 || zi < 0 || xi >= WIN || zi >= WIN) continue;
              const dark = 255 - 215 * (1 - s / len * .55);
              const k = (zi * WIN + xi) * 4; if (dark < map2[k]) map2[k] = dark;
            }
          }
        }
    };
    for (let cz = cz0; cz <= cz1; cz++) for (let cx = cx0; cx <= cx1; cx++) { const c = cell(cx, cz); yield;   crowns(c); yield; }
    const maps = z => {
      for (let x = 0; x < WIN; x++) {
        const wx = x0 + x + .5, wz = z0 + z + .5, k = z * WIN + x, e = Math.hypot(wx, wz) < 330 ? edgeDist(wx, wz) : 99;
        const rd = out.bil(out.cR, x + .5, z + .5);
        const gap = smooth(.3, .75, vnoise(wx / 8 + 3, wz / 8));
        let T = can[k] * (.18 + .82 * gap);
        T = Math.max(T, smooth(.32, .6, vnoise(wx / 6.5 + 13, wz / 6.5)) * smooth(-.25, .2, vnoise(wx / 60 + 21, wz / 60)));
        {
          const sx = Math.max(0, Math.min(WIN - 1, x + .5 - MOX)), sz = Math.max(0, Math.min(WIN - 1, z + .5 - MOZ)), rs = out.bil(out.cR, sx, sz);
          if (rs < 5.8) T = Math.max(T, (1 - rs / 5.8) * (.22 + .73 * smooth(-.05, .5, vnoise(wx / 7.5, wz / 7.5 + 4)))); }
        if (e < 1.5) T = Math.max(T, smooth(1.5, -1.5, e));
        T = Math.max(T, F.roads.openT(wx - MOX, wz - MOZ));
        let tq = 8, tg = 128;
        if (rd < 13) { const ef = roadDist(wx, wz); if (ef < 12) { tq = rQ; tg = rK ? 128 - 128 * rW : 128 + 127 * rW; } }
        map[k * 4] = Math.min(255, Math.max(0, (.5 + tq / 16) * 255));
        map[k * 4 + 1] = smooth(1.5, -1.5, e) * 255;
        map[k * 4 + 2] = out.bil(out.cP, x + .5, z + .5) * 255;
        T = Math.min(1, Math.max(0, T)); T = T * 1.5 - .4 + .4 * vnoise(wx / 11.8 + 40, wz / 11.8) * T + .2 * vnoise(wx / 3.2, wz / 3.2 + 60) * T;
        map[k * 4 + 3] = Math.min(1, Math.max(0, T)) * 255;
        const sk = out.bil(out.cS, x + .5, z + .5); map2[k * 4 + 1] = tg; map2[k * 4 + 2] = Math.min(1, sk * 3 + .2 * Math.max(0, vnoise(wx / 25, wz / 25))) * 255;
      }
    };
    for (let z = 0; z < WIN; z++) { maps(z); yield; }
  }
  const NEAR = 512, NEAR_M = 128, NS = NEAR / NEAR_M;
  function nearMap(cx, cz, out) {
    const x0 = cx - NEAR_M / 2, z0 = cz - NEAR_M / 2;
    for (let i = 0; i < NEAR * NEAR; i++) { out[i * 4] = 255; out[i * 4 + 1] = 255; out[i * 4 + 2] = 0; out[i * 4 + 3] = 255; }
    {
      const w = LAND && LAND.win, G = NEAR_M + 1, cv = new Float32Array(G * G);
      for (let j = 0; j < G; j++) for (let i = 0; i < G; i++) { const x = x0 + i, z = z0 + j, gx = w ? x - w.x0 : -1, gz = w ? z - w.z0 : -1; cv[j * G + i] = cover(x, z, w && w.bil && gx >= 0 && gz >= 0 && gx < WIN && gz < WIN ? w.bil(w.cR, gx, gz) : 99); }
      for (let z = 0; z < NEAR; z++) { const fz = (z + .5) / NS - .5, j = Math.max(0, Math.min(G - 2, Math.floor(fz))), tz = Math.max(0, Math.min(1, fz - j));
        for (let x = 0; x < NEAR; x++) { const fx = (x + .5) / NS - .5, i = Math.max(0, Math.min(G - 2, Math.floor(fx))), tx = Math.max(0, Math.min(1, fx - i)), k = j * G + i;
          out[(z * NEAR + x) * 4 + 3] = ((cv[k] * (1 - tx) + cv[k + 1] * tx) * (1 - tz) + (cv[k + G] * (1 - tx) + cv[k + G + 1] * tx) * tz) * 255; } }
    }
    const ml = Math.hypot(MOON[0], MOON[2]), mdx = -MOON[0] / ml, mdz = -MOON[2] / ml, tanE = MOON[1] / ml, REACH = 34;
    const disc = (wx, wz, r0, r1, str, ch) => {
      const a0 = Math.max(0, Math.floor((wx - r1 - x0) * NS)), a1 = Math.min(NEAR - 1, Math.ceil((wx + r1 - x0) * NS)), b0 = Math.max(0, Math.floor((wz - r1 - z0) * NS)), b1 = Math.min(NEAR - 1, Math.ceil((wz + r1 - z0) * NS));
      for (let z = b0; z <= b1; z++) for (let x = a0; x <= a1; x++) { const d = (Math.hypot((x + .5) / NS + x0 - wx, (z + .5) / NS + z0 - wz) - r0) / (r1 - r0); if (d >= 1) continue; const q = d <= 0 ? 1 : Math.pow(1 - d, 1.7), k = (z * NEAR + x) * 4 + ch; out[k] = out[k] * (1 - str * q); } };
    const blob = (wx, wz, r1, str, sx, sz) => {
      const a0 = Math.max(0, Math.floor((wx - r1 * 1.5 - x0) * NS)), a1 = Math.min(NEAR - 1, Math.ceil((wx + r1 * 1.5 - x0) * NS)), b0 = Math.max(0, Math.floor((wz - r1 * 1.5 - z0) * NS)), b1 = Math.min(NEAR - 1, Math.ceil((wz + r1 * 1.5 - z0) * NS));
      for (let z = b0; z <= b1; z++) for (let x = a0; x <= a1; x++) { const px = (x + .5) / NS + x0, pz = (z + .5) / NS + z0, dx = px - wx - sx, dz = pz - wz - sz, d = Math.hypot(dx, dz) / (r1 * (1 + .35 * vnoise(px * 1.3, pz * 1.3))); if (d >= 1) continue; const k = (z * NEAR + x) * 4 + 2, v = 255 * str * (1 - d * d); if (v > out[k]) out[k] = v; } };
    const streak = (wx, wz, dx, dz, len, w0, w1, s0, s1, ch) => {
      for (let s = 0; s < len; s += .17) { const t = s / len, w = w0 + (w1 - w0) * t, pen = .06 + s * .028, str = s0 + (s1 - s0) * t, cxs = wx + dx * s, czs = wz + dz * s, W = w + pen;
        if (cxs < x0 - 2 || czs < z0 - 2 || cxs > x0 + NEAR_M + 2 || czs > z0 + NEAR_M + 2) continue;
        for (let o = -W; o <= W; o += .17) { const xi = Math.floor((cxs - dz * o - x0) * NS), zi = Math.floor((czs + dx * o - z0) * NS); if (xi < 0 || zi < 0 || xi >= NEAR || zi >= NEAR) continue;
          const a = Math.abs(o), cov = a < w - pen ? 1 : 1 - (a - (w - pen)) / (2 * pen), v = 255 * (1 - str * Math.max(0, Math.min(1, cov))), k = (zi * NEAR + xi) * 4 + ch; if (v < out[k]) out[k] = v; } } };
    const c0x = Math.max(0, Math.floor((x0 - REACH) / CELL)), c1x = Math.min(NC - 1, Math.floor((x0 + NEAR_M + REACH) / CELL)), c0z = Math.max(0, Math.floor((z0 - REACH) / CELL)), c1z = Math.min(NC - 1, Math.floor((z0 + NEAR_M + REACH) / CELL));
    for (let cj = c0z; cj <= c1z; cj++) for (let ci = c0x; ci <= c1x; ci++) {
      const c = cell(ci, cj);
      for (const t of c.trees) {
        const tt = TT()[t[5]], wx = t[0], wz = t[2], hv = hash2(wx * 7.3 | 0, wz * 7.3 | 0);
        if (tt.k === 'young') { const r = .25 + .5 * t[4]; if (wx > x0 - 2 && wz > z0 - 2 && wx < x0 + NEAR_M + 2 && wz < z0 + NEAR_M + 2) disc(wx, wz, .05, r, .55, 1); continue; }
        const rad = (tt.H * .0075 + .05) * t[4] * t[8], rb = rad * 1.35;
        if (wx > x0 - 4 && wz > z0 - 4 && wx < x0 + NEAR_M + 4 && wz < z0 + NEAR_M + 4) {
          disc(wx, wz, rb, rb + 2 * rad * (1.6 + 1.4 * hv) + .25, .93, 1);
          const a = hv * 40; blob(wx, wz, rb + .5 + 1.1 * hash2(wz * 3.1 | 0, wx * 3.1 | 0), .55 + .45 * hv, Math.cos(a) * .3, Math.sin(a) * .3);
        }
        const len = Math.min(REACH, (tt.k === 'snag' ? tt.H * .85 : tt.H * .62) * t[4] / tanE);
        streak(wx, wz, mdx, mdz, len, rad * 1.15, rad * .8, .97, .6, 0);
      }
      const L = c.cl;
      for (let i = 0; i < L[3].length; i += 5) { const a = L[3][i + 3], s = 1 + .2 * L[3][i + 4], dx = Math.cos(a), dz = Math.sin(a); streak(L[3][i], L[3][i + 2], dx, dz, 6 * s, .55, .5, .75, .75, 1); streak(L[3][i] + mdx * .3, L[3][i + 2] + mdz * .3, dx, dz, 6 * s, .3, .3, .8, .8, 0); }
      for (let i = 0; i < L[7].length; i += 5) { const a = L[7][i + 3], s = .75 + .45 * L[7][i + 4], dx = Math.cos(a), dz = Math.sin(a); streak(L[7][i] - dx * .6, L[7][i + 2] - dz * .6, dx, dz, 18 * s, .8, .4, .8, .6, 1); streak(L[7][i] + mdx * .5, L[7][i + 2] + mdz * .5, dx, dz, 17 * s, .45, .2, .85, .7, 0); disc(L[7][i] - dx * .9 * s, L[7][i + 2] - dz * .9 * s, .5, 2.0 * s, .85, 1); disc(L[7][i] + mdx * 1.2, L[7][i + 2] + mdz * 1.2, .6, 1.9 * s, .7, 0); blob(L[7][i] - dx * 1.1 * s, L[7][i + 2] - dz * 1.1 * s, 1.5 * s, 1, 0, 0); }
      for (let i = 0; i < L[4].length; i += 5) disc(L[4][i], L[4][i + 2], .25, 1.0, .8, 1);
      for (let i = 0; i < L[5].length; i += 5) disc(L[5][i], L[5][i + 2], .3, 1.2, .75, 1);
      for (let i = 0; i < L[8].length; i += 5) disc(L[8][i], L[8][i + 2], .3, 1.3, .5, 1);
    }
  }
  F.landCore = { H, H0, Hs, valley, cell, roadDist, contourRoadDist, startRoadDist, edgeDist, cover, get rW() { return rW; }, get rK() { return rK; }, get cW() { return cW; } };
  F.buildLand = function () {
    const t0 = performance.now();
    const mk = () => ({ hgt: new Float32Array((WIN + 1) * (WIN + 1)), map: new Uint8Array(WIN * WIN * 4), map2: new Uint8Array(WIN * WIN * 4), x0: 0, z0: 0 });
    const land = { S, CELL, NC, WIN, NEAR, nearMap, N1: WIN + 1, H, edgeDist, roadDist, cover, pathAt: roadDist, streamK, cell, HILL, MOON, win: mk(), next: null, job: null, version: 0 };
    LAND = land; land.forget = (x, z, r) => { for (let i = (x - r) / CELL | 0; i <= ((x + r) / CELL | 0); i++) for (let j = (z - r) / CELL | 0; j <= ((z + r) / CELL | 0); j++) cache.delete(j * NC + i); };
    land.Hw = (x, z) => { const w = land.win, gx = x - w.x0, gz = z - w.z0; if (gx < 0 || gz < 0 || gx >= WIN || gz >= WIN) return H(x, z);
      const i = gx | 0, j = gz | 0, fx = gx - i, fz = gz - j, k = j * (WIN + 1) + i, h = w.hgt;
      return (h[k] * (1 - fx) + h[k + 1] * fx) * (1 - fz) + (h[k + WIN + 1] * (1 - fx) + h[k + WIN + 2] * fx) * fz; };
    land.originFor = (x, z) => [Math.max(0, Math.min(S - WIN, Math.round((x - WIN / 2) / 64) * 64)), Math.max(0, Math.min(S - WIN, Math.round((z - WIN / 2) / 64) * 64))];
    land.buildNow = (x, z) => { const [x0, z0] = land.originFor(x, z); const w = land.win; w.x0 = x0; w.z0 = z0; const g = windowJob(x0, z0, w); while (!g.next().done); land.version++; land.job = null; };
    land.prep = (x, z, ms) => { if (land.job) return false; const P = land.pre; if (!P || P.x !== x || P.z !== z) { land.next = land.next || mk(); const [x0, z0] = land.originFor(x, z); land.next.x0 = x0; land.next.z0 = z0; land.pre = { x, z, g: windowJob(x0, z0, land.next), done: false }; return false; } const t = performance.now(); while (!P.done && performance.now() - t < ms) P.done = !!P.g.next().done; return P.done; };
    land.covers = (x, z, r) => { const w = land.win; return (x - r > w.x0 || w.x0 <= 0) && (z - r > w.z0 || w.z0 <= 0) && (x + r < w.x0 + WIN || w.x0 >= S - WIN) && (z + r < w.z0 + WIN || w.z0 >= S - WIN); };
    land.jump = (x, z) => { const P = land.pre; if (P && P.done && P.x === x && P.z === z) { const o = land.win; land.win = land.next; land.next = o; land.version++; } else land.buildNow(x, z); land.pre = null; land.job = null; };
    land.update = (x, z, budgetMs) => { if (land.pre) return;
      const w = land.win, cxw = w.x0 + WIN / 2, czw = w.z0 + WIN / 2;
      const [x0, z0] = land.originFor(x, z), dx = x0 !== w.x0 ? Math.abs(x - cxw) : 0, dz = z0 !== w.z0 ? Math.abs(z - czw) : 0;
      if (!land.job && (dx > 200 || dz > 200)) { land.next = land.next || mk(); land.next.x0 = x0; land.next.z0 = z0; land.job = windowJob(x0, z0, land.next); }
      if (land.job) { const t = performance.now(); while (performance.now() - t < (budgetMs || 4)) { if (land.job.next().done) { const o = land.win; land.win = land.next; land.next = o; land.job = null; land.version++; break; } } }
      if (land.job && (dx > 430 || dz > 430)) { while (!land.job.next().done); const o = land.win; land.win = land.next; land.next = o; land.job = null; land.version++; }
    };
    land.job0 = () => { const [x0, z0] = land.originFor(40, 70), w = land.win; w.x0 = x0; w.z0 = z0; return windowJob(x0, z0, w); };
    if (!F.SLICE) land.buildNow(40, 70);
    land.ms = performance.now() - t0;
    return land;
  };
})();
