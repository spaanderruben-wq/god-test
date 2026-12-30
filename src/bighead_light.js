(function () {
  const F = window.FOREST = window.FOREST || {}, RAD = Math.PI / 180, cl = (x, a, b) => x < a ? a : x > b ? b : x, ss = (a, b, x) => { const t = cl((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
  const SET = {
    k: 1.5, c: [2.6, 3.2, 3.9],
    side: 60, pull: 12, up: 48,
    rim: .03, wet: .8, dull: 9,
    eye: [.34, .10, 14, 45],
    fog: [1, .8, 12, 40],
    lumps: .55,
    head: 1.3,
    withMoon: 2.4, cap: .08, belowMoon: .6,
    below: { up: [4.4, 5.6], from: 22, to: 42, near: 12, far: 20, k: .85, side: 60, rim: .012 } };
  const OFF = { d: [0, 1, 0], k: 0, c: [0, 0, 0], rim: 0, wet: 0, eye: 0, dull: 0, fog: 1, h: [0, -999, 0, 1], b: [0, -999, 0, 0], f: [0, 1, 0, 0], day: 1 };
  const dir = (a, u) => [Math.cos(u) * Math.sin(a), Math.sin(u), Math.cos(u) * Math.cos(a)];
  function from(x, y, z, yaw, s, k) { const c = Math.cos(s), n = Math.sin(s), a = x * c - Math.cos(yaw) * n, b = y * c - .12, e = z * c + Math.sin(yaw) * n, l = Math.hypot(a, b, e) || 1; return [a / l, b / l, e / l, k]; }
  function groundAt(x, z, or) { const X = F.monsters && F.monsters.ctx, g = X && X.groundY ? X.groundY(x, z) : or; return isFinite(g) ? g : or; }
  function places(L) { const m = L.m, q = L.lit; if (q && q.head && q.bar) return q; const p = L.p, gy = L.gy === undefined ? m.y : L.gy, w = v => [-v[0], v[2] + gy, v[1]];
    if (!p || !p.head || !p.bar) return { head: [m.x, m.y + 4.5, m.z], bar: [m.x, m.y + 3.5, m.z], ground: m.y }; const b = w(p.bar.p); return { head: w(p.head.p), bar: b, ground: groundAt(b[0], b[2], m.y) }; }
  const QB = new Float32Array(12); function turn(L) { const D = L.B && L.B.D; if (!D || D.length < 36 || !isFinite(D[33])) return null; for (let j = 0; j < 3; j++) { const a = D[24 + j], b = D[27 + j], c = D[30 + j]; QB[j * 4] = a; QB[j * 4 + 1] = b; QB[j * 4 + 2] = c; QB[j * 4 + 3] = -(a * D[33] + b * D[34] + c * D[35]); } return QB; }
  function moon(st, L, S) { try { if (st.day) return OFF; const o = SET, q = places(L), h = q.head, e = st.eye, dx = e[0] - h[0], dy = e[1] - h[1], dz = e[2] - h[2], fl = Math.hypot(dx, dz), d = Math.max(.1, Math.hypot(fl, dy)), gr = q.ground === undefined ? L.m.y : q.ground, yw = st.yaw || 0, w = 2 * ss(4, 1, fl), a = Math.atan2(dx - Math.sin(yw) * w, dz - Math.cos(yw) * w)  , mo = st.moonDir || F.MOON, am = Math.atan2(mo[0], mo[2]);
      const b = a + o.side * RAD + cl(wrap(am - a - o.side * RAD) * .3, -o.pull * RAD, o.pull * RAD) * Math.abs(Math.cos(wrap(am - a - o.side * RAD) / 2)), sc = st.sc ? 1 - .75 * Math.min(1, st.sc.k) : 1, mk = window.FOREST_MOON, on = typeof mk === 'number' && mk >= 0 && mk !== 1, K = (S && S.light !== undefined ? +S.light : 1) * sc;
      const B = o.below, el = Math.atan2(-dy, fl) / RAD, Q = turn(L), un = ss(B.from, B.to, el) * ss(B.far, B.near, d) * ss(B.up[0], B.up[1], q.bar[1] - gr), E = o.eye, G = o.fog;
      return { d: dir(b, o.up * RAD), k: o.k * K * (on ? Math.min(1, mk * o.withMoon) : 1), cap: on ? o.cap : 0, c: o.c, rim: o.rim, wet: o.wet, dull: o.dull, eye: (E[0] + (E[1] - E[0]) * ss(E[2], E[3], d)) * (st.sc ? .5 : 1), fog: G[0] + (G[1] - G[0]) * ss(G[2], G[3], d),
        h: [h[0], h[1], h[2], o.head], b: [gr, q.bar[1], B.rim * un * K, Q ? o.lumps * ss(26, 12, d) : 0], q: Q, f: from(dx / d, dy / d, dz / d, yw, B.side * RAD, B.k * un * K * (on ? o.belowMoon : 1)) };
    } catch (err) { F.bigheadLight.err = String(err && err.stack || err); return OFF; } }
  function open(x, y, z, g) { const w = F.land && F.land.win; if (!w) return 0; const m = F.MOON, cy = g + 22, li = Math.max(0, cy - y), W = F.land.WIN, u = x + m[0] / m[1] * li - w.x0 - .5, v = z + m[2] / m[1] * li - w.z0 - .5, i = cl(Math.floor(u), 0, W - 2), j = cl(Math.floor(v), 0, W - 2), a = cl(u - i, 0, 1), b = cl(v - j, 0, 1), M = w.map, p = (s, t) => M[(t * W + s) * 4 + 3] / 255;
    let T = (p(i, j) * (1 - a) + p(i + 1, j) * a) * (1 - b) + (p(i, j + 1) * (1 - a) + p(i + 1, j + 1) * a) * b; T += (1 - T) * ss(cy - 8, cy + 6, y); return T * T; }
  F.bigheadLight = { SET, moon, open, places, err: '' };
})();
