(function () {
  const F = window.FOREST = window.FOREST || {};
  const { rng } = F.noise;
  const TAU = Math.PI * 2;
  F.TREE_TYPES = [
    { k: 'spruce', H: 24, seed: 11, crownR: 2.88, crownOp: .85 },
    { k: 'spruce', H: 29, seed: 23, crownR: 3.24, crownOp: .85 },
    { k: 'spruce', H: 35, seed: 37, crownR: 3.60, crownOp: .85 },
    { k: 'spruce', H: 41, seed: 41, crownR: 3.84, crownOp: .85 },
    { k: 'pine', H: 22, seed: 53, crownR: 2.99, crownOp: .7 },
    { k: 'pine', H: 27, seed: 61, crownR: 3.33, crownOp: .7 },
    { k: 'pine', H: 32, seed: 79, crownR: 3.56, crownOp: .7 },
    { k: 'snag', H: 17, seed: 83, crownR: 0, crownOp: 0 },
    { k: 'snag', H: 25, seed: 97, crownR: 0, crownOp: 0 },
    { k: 'young', H: 3.6, seed: 101, crownR: 0, crownOp: 0 },
    { k: 'young', H: 7.2, seed: 113, crownR: 0, crownOp: 0 },
    { k: 'spruce', H: 19, seed: 127, crownR: 2.9, crownOp: .85, cb: .02 },
    { k: 'spruce', H: 25, seed: 131, crownR: 3.2, crownOp: .85, cb: .03 },
    { k: 'pine', H: 20, seed: 211, crownR: 3.1, crownOp: .7, cyl: 1 }
  ];
  const slotUV = (i, u, v) => { const ins = 4 / 512; u = ins + u * (1 - 2 * ins); v = ins + v * (1 - 2 * ins); return [((i & 3) + u) * .25, ((i >> 2) + v) * .5]; };
  F.slotUV = slotUV;
  function B() { return { v: [], io: [], ic: [], n: 0 }; }
  function vert(b, p, nx, ny, nz, u, v, kind, sway) { b.v.push(p[0], p[1], p[2], nx, ny, nz, u, v, kind, sway); return b.n++; }
  const add = (a, b, s) => [a[0] + b[0] * s, a[1] + b[1] * s, a[2] + b[2] * s];
  const norm = a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  function trunkFn(H, r0, R, flare) {
    const lx = (R() - .5) * .025, lz = (R() - .5) * .025, w1 = R() * TAU, w2 = R() * TAU, bul = [R() * TAU, R() * TAU, R() * TAU];
    const c = h => [lx * h + .06 * Math.sin(h * .21 + w1), h, lz * h + .06 * Math.sin(h * .17 + w2)];
    const r = h => { const t = Math.max(0, Math.min(1, h / H)); return r0 * Math.pow(1 - t, .72) * (1 + flare * Math.exp(-Math.max(0, h) / .45)) + .012; };
    const ra = (h, a) => { const s1 = Math.max(0, Math.sin(4 * a + bul[0])), s2 = Math.max(0, Math.sin(7 * a + bul[1]));
      return r(h) * (1 + (.75 * s1 * s1 + .4 * s2 * s2) * Math.exp(-Math.max(0, h) / .55) + .25 * Math.exp(-Math.max(0, h + .1) / .25)); };
    return { c, r, ra };
  }
  F.trunkOf = tt => { const R = rng(tt.seed * 7 + 1), H = tt.H; return trunkFn(H, H * .007 + .05, R, tt.cyl ? .3 : .4); };
  function trunk(b, T, H, sides, rings, top, kind) {
    const idx = [];
    for (let i = 0; i <= rings; i++) {
      const h = -.6 + (top + .6) * Math.pow(i / rings, 1.7), c = T.c(h), row = [];
      for (let j = 0; j <= sides; j++) {
        const a = j / sides * TAU, rr = T.ra(h, a);
        row.push(vert(b, [c[0] + Math.cos(a) * rr, h, c[2] + Math.sin(a) * rr], Math.cos(a), .12, Math.sin(a), j / sides * Math.max(1, Math.round(T.r(0) * TAU / .5)), h / 1.4, kind, 0));
      }
      idx.push(row);
    }
    for (let i = 0; i < rings; i++) for (let j = 0; j < sides; j++) { const a = idx[i][j], bb = idx[i][j + 1], c = idx[i + 1][j], d = idx[i + 1][j + 1]; b.io.push(a, c, bb, bb, c, d); }
  }
  function roots(b, T, R, n, lod) {
    const r0 = T.r(0);
    for (let i = 0; i < n; i++) {
      const a = (i + R() * .6) / n * TAU, len = Math.min(2.2, r0 * (3 + R() * 3)), dir = norm([Math.cos(a), -.16 - R() * .1, Math.sin(a)]);
      stick(b, [Math.cos(a) * r0 * .8, .12, Math.sin(a) * r0 * .8], dir, len, r0 * (.42 + R() * .2), .15, lod === 0 ? 3 : 2, 0);
    }
  }
  function stick(b, p0, dir, len, rb, droop, segs, sway, kind) {
    const pts = [];
    for (let s = 0; s <= segs; s++) { const t = s / segs; pts.push(add(add(p0, dir, len * t), [0, -1, 0], droop * len * t * t)); }
    let prev = null;
    for (let s = 0; s <= segs; s++) {
      const t = s / segs, tg = norm(s < segs ? [pts[s + 1][0] - pts[s][0], pts[s + 1][1] - pts[s][1], pts[s + 1][2] - pts[s][2]] : [pts[s][0] - pts[s - 1][0], pts[s][1] - pts[s - 1][1], pts[s][2] - pts[s - 1][2]]);
      const up = Math.abs(tg[1]) > .9 ? [1, 0, 0] : [0, 1, 0], e1 = norm(cross(tg, up)), e2 = cross(e1, tg);
      const r = s === segs ? rb * .08 : rb * (1 - .8 * t), row = [];
      for (let j = 0; j < 3; j++) { const a = j / 3 * TAU, n = add([e1[0] * Math.cos(a), e1[1] * Math.cos(a), e1[2] * Math.cos(a)], e2, Math.sin(a)); row.push(vert(b, add(pts[s], n, r), n[0], n[1], n[2], j / 3, t * len, kind || 1, sway * t)); }
      if (prev) for (let j = 0; j < 3; j++) { const k = (j + 1) % 3; b.io.push(prev[j], row[j], prev[k], prev[k], row[j], row[k]); }
      prev = row;
    }
    return pts;
  }
  function card(b, p0, a, d, slot, sway0, sway1, ny, kind) {
    const n = norm(cross(a, d)); const k = kind || 2;
    const p1 = add(p0, a, 1), p2 = add(p1, d, 1), p3 = add(p0, d, 1);
    const q = [[p0, 0, 0, sway0], [p1, 1, 0, sway1], [p2, 1, 1, sway1], [p3, 0, 1, sway0]].map(([p, u, v, sw]) => { const uv = slotUV(slot, u, v); return vert(b, p, n[0] * .5, (ny === undefined ? .6 : ny), n[2] * .5, uv[0], uv[1], k, sw); });
    b.ic.push(q[0], q[1], q[2], q[0], q[2], q[3]);
  }
  function cardUV(b, p0, p1, p2, p3, slot, u0, u1, v0, v1, ny) {
    const n = norm(cross([p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]], [p3[0] - p0[0], p3[1] - p0[1], p3[2] - p0[2]]));
    const q = [[p0, u0, v0], [p1, u1, v0], [p2, u1, v1], [p3, u0, v1]].map(([p, u, v]) => { const uv = slotUV(slot, Math.min(1, u), v); return vert(b, p, n[0] * .5, ny, n[2] * .5, uv[0], uv[1], 2, 0); });
    b.ic.push(q[0], q[1], q[2], q[0], q[2], q[3]);
  }
  function youngSpruce(tt, lod) {
    const R = rng(tt.seed * 7 + 1), b = B(), H = tt.H, r0 = .045 + H * .011, T = trunkFn(H, r0, R, .2), Lmax = H * .33, cb = .1 + H * .02;
    trunk(b, T, H, lod === 0 ? 6 : 5, lod === 0 ? 6 : 3, H, 0);
    if (lod < 2) roots(b, T, R, 3, lod);
    if (lod === 2) { const cw = Lmax * 2.15, c0 = T.c(cb), h = H - cb + .4; for (let i = 0; i < 3; i++) { const a = i / 3 * Math.PI + R() * .3, s = [Math.cos(a), 0, Math.sin(a)]; card(b, add(add(c0, s, -cw / 2), [0, h, 0], 1), add([0, 0, 0], s, cw), [0, -h, 0], 3, 0, 0, .5, 3); } return b; }
    let y = cb; const step = lod === 0 ? .19 + H * .012 : .3 + H * .02;
    while (y < H - .2) {
      const t = (y - cb) / (H - cb), n = lod === 0 ? 6 + (R() * 2 | 0) : 5, az0 = R() * TAU;
      for (let k = 0; k < n; k++) {
        const r1 = R(), r2 = R(), r3 = R(), r4 = R(), az = az0 + k / n * TAU + (r1 - .5) * .7;
        const L = Lmax * Math.pow(1 - t, .85) * (.72 + .36 * r2) + .12;
        const el0 = (-8 - 26 * (1 - t) - 8 * r3) * Math.PI / 180 + (t > .8 ? 2.6 * (t - .8) : 0), lift = .15 + .13 * r4;
        const hx = [Math.cos(az), 0, Math.sin(az)], side = [-Math.sin(az), 0, Math.cos(az)], p0 = add(T.c(y), hx, T.r(y) * .6), ce = Math.cos(el0), se = Math.sin(el0);
        const pt = u => [p0[0] + hx[0] * L * u * ce, p0[1] + L * u * se + lift * L * u * u * u - .05 * L * Math.sin(u * Math.PI), p0[2] + hx[2] * L * u * ce];
        const us = lod === 0 ? [0, .3, .62, 1.03] : [0, .5, 1.03];
        if (lod === 0) stick(b, p0, dirAt(az, el0), L * .85, .007 + .012 * L, .04, 2, 0);
        for (let i = 0; i < us.length - 1; i++) { const a = pt(us[i]), c = pt(us[i + 1]), wa = L * (.46 - .3 * us[i]), wc = L * (.46 - .3 * Math.min(1, us[i + 1])), dr = .42;
          for (const sg of [-1, 1]) cardUV(b, a, c, add(add(c, side, sg * wc), [0, -1, 0], wc * dr), add(add(a, side, sg * wa), [0, -1, 0], wa * dr), 1, us[i], us[i + 1], .5, sg < 0 ? 0 : 1, .8); }
        if (lod === 0 || k % 2 === 0) { const a = pt(.1), c = pt(.82); card(b, add(a, [0, .02, 0], 1), [c[0] - a[0], c[1] - a[1], c[2] - a[2]], [0, -.3 * L, 0], 0, 0, 0, .5); }
      }
      y += step * (.8 + .5 * R());
    }
    { const lw = Math.max(.25, Lmax * .3), lh = Math.min(1.3, H * .25); card(b, add(T.c(H - lh + .25), [-lw / 2, lh, 0], 1), [lw, 0, 0], [0, -lh, 0], 3, 0, 0, .7); }
    return b;
  }
  const dirAt = (az, el) => [Math.cos(az) * Math.cos(el), Math.sin(el), Math.sin(az) * Math.cos(el)];
  function deadZone(b, T, R, y0, y1, lod, maxLen, pine) {
    let y = y0;
    while (y < y1) {
      const n = pine ? 1 + (R() * 2 | 0) : 3 + (R() * 3 | 0), az0 = R() * TAU, t = (y - y0) / Math.max(1, y1 - y0);
      for (let k = 0; k < n; k++) {
        const az = az0 + k / n * TAU + (R() - .5) * .9, br = R(), r2 = R(), r3 = R(), r4 = R();
        const broken = br < (pine ? .75 : .5) - .3 * t;
        const len = broken ? .1 + r2 * .35 : (.3 + r2 * 1.1) * (.35 + .65 * t) * maxLen;
        const hang = !broken && R() < .12;
        const el = -(hang ? 50 + r3 * 28 : pine ? 5 + r3 * 20 : 12 + r3 * 38) * Math.PI / 180;
        if (lod === 1 && (broken || len < .45 || r4 < .2)) continue;
        if (lod === 2 && (len < 1.1 || r4 < .6)) continue;
        const dir = dirAt(az, el), c = T.c(y), p0 = add(c, [Math.cos(az), 0, Math.sin(az)], T.r(y) * .85);
        const rb = .009 + .012 * Math.min(1.6, len);
        const pts = stick(b, p0, dir, len, rb, broken ? 0 : .08 + r4 * .12, lod === 0 && !broken ? 2 : 1, 0);
        if (lod === 0 && !broken && len > .6) {
          const m = 1 + (R() * 3 | 0);
          for (let s = 0; s < m; s++) {
            const f = .3 + R() * .5, q = pts[0].map((v, i) => v + (pts[pts.length - 1][i] - v) * f), a2 = az + (R() < .5 ? -1 : 1) * (.5 + R() * .6);
            stick(b, q, dirAt(a2, el - .2 - R() * .3), len * (.2 + R() * .25), rb * .45, .05, 1, 0);
          }
        }
      }
      if (y > 1.4 && y < Math.min(y1, 10) && R() < (pine ? .1 : .2) && lod < 2) {
        const az = R() * TAU, len = 1.2 + R() * 1.6, el = -(4 + R() * 22) * Math.PI / 180, c = T.c(y);
        const p0 = add(c, [Math.cos(az), 0, Math.sin(az)], T.r(y) * .85), rb = .013 + .006 * len;
        const pts = stick(b, p0, dirAt(az, el), len, rb, .1 + R() * .22, lod === 0 ? 3 : 1, 0);
        if (lod === 0) for (let s = 0, m = 2 + (R() * 3 | 0); s < m; s++) {
          const f = .25 + R() * .65, q = pts[0].map((v, i) => v + (pts[pts.length - 1][i] - v) * f), a2 = az + (R() < .5 ? -1 : 1) * (.4 + R() * .7);
          stick(b, q, dirAt(a2, el - .15 - R() * .5), len * (.15 + R() * .25), rb * .45, .06, 1, 0);
        }
      }
      y += pine ? .8 + R() * 1.0 : .4 + R() * .4;
    }
  }
  function spruce(tt, lod, young, snag) {
    const R = rng(tt.seed * 7 + 1), b = B(), H = tt.H;
    const r0 = young ? .045 + H * .011 : H * .0075 + .05;
    const T = trunkFn(H, r0, R, young ? .2 : .25);
    const cb = young ? .05 : snag ? H : tt.cb ? H * tt.cb : H * (.6 + R() * .1);
    const sides = lod === 0 ? (young ? 6 : 10) : lod === 1 ? 6 : 5, rings = lod === 0 ? (young ? 5 : 16) : lod === 1 ? 7 : 3;
    let top = H;
    if (snag) top = H * (.86 + R() * .1);
    trunk(b, T, H, sides, rings, top, 0);
    if (lod < 2) roots(b, T, R, young ? 3 : 4 + (R() * 2 | 0), lod);
    if (!young) deadZone(b, T, R, .5, Math.min(cb, top - .5), lod, snag ? 1.3 : 1, false);
    if (snag) {
      for (let i = 0; i < (lod === 2 ? 3 : 9); i++) { const y = top * (.55 + R() * .4), az = R() * TAU; stick(b, add(T.c(y), [Math.cos(az), 0, Math.sin(az)], T.r(y)), dirAt(az, -.3 - R() * .5), 1 + R() * 2.2, .03, .15, lod ? 1 : 2, 0); }
      return b;
    }
    const Lmax = young ? H * .33 : 1.6 + H * .045;
    let y = cb, wh = 0;
    const step = young ? .23 : .42;
    const lodT = lod, hiCrown = !young && !tt.cb; if (hiCrown && lod === 0) lod = 1;
    while (y < H - .25) {
      const t = (y - cb) / (H - cb), n = young ? 5 : 4 + (R() * 3 | 0), az0 = R() * TAU;
      const thin = !young && t < .18 ? .45 : 0;
      const skip = lod === 1 ? wh % 2 === 1 : lod === 2;
      if (!skip) for (let k = 0; k < n; k++) {
        const r1 = R(), r2 = R(), r3 = R(), r4 = R();
        if (R() < thin) continue;
        if (lod === 1 && k % 2 === 1 && !young) continue;
        const az = az0 + k / n * TAU + (r1 - .5) * .8;
        let L = Lmax * Math.pow(1 - t, .92) * (.7 + .4 * r2) + .2;
        if (!young && t < .1) L *= .75;
        const el = (young ? -26 + 30 * t + 8 * r3 : -4 - 14 * r3) * Math.PI / 180 + (t > .85 ? .35 : 0);
        const dir = dirAt(az, el), p0 = add(T.c(y), [Math.cos(az), 0, Math.sin(az)], T.r(y) * .8);
        const sag = .18 + .2 * r4, rb = .012 + .02 * L / 3;
        const sw = Math.min(1, L / 3) * (young ? .3 : 1);
        if (lod === 0) stick(b, p0, dir, L, rb, sag, 2, sw);
        const side = norm(cross(dir, [0, 1, 0]));
        const secs = lod === 0 ? (young ? [[.06, .4], [.36, .7], [.66, 1.02]] : [[.08, .58], [.5, 1.02]]) : [[.05, 1.02]];
        const wMul = lod === 0 ? 1 : 1.45;
        for (const [s0, s1] of secs) {
          const q0 = add(add(p0, dir, L * s0), [0, -1, 0], sag * L * s0 * s0), q1 = add(add(p0, dir, L * s1), [0, -1, 0], sag * L * s1 * s1);
          const a = [q1[0] - q0[0], q1[1] - q0[1], q1[2] - q0[2]], hang = (young ? .3 : .55) * L * (1.05 - s0 * .5) * wMul;
          card(b, add(q0, [0, 1, 0], .06), a, [0, -hang, 0], 0, sw * s0, sw * s1, .5);
          const w = (young ? .38 : .7) * L * (1 - s0 * .6) * wMul;
          if (young) {
            card(b, add(q0, [0, .03, 0], 1), a, add([0, -.42 * w, 0], side, w * .5), 1, sw * s0, sw * s1, .8); card(b, add(q0, [0, .03, 0], 1), a, add([0, -.42 * w, 0], side, -w * .5), 1, sw * s0, sw * s1, .8);
          } else card(b, add(q0, side, -w * .5), a, add([0, -.08 * w, 0], side, w), 1, sw * s0, sw * s1, .9);
        }
      }
      y += step + R() * step * .55; wh++;
    }
    lod = lodT;
    if (lod === 2 || (lod === 1 && !young)) {
      const cw = Lmax * 2.15, c0 = T.c(cb), h = H - cb + .4;
      if (lod === 2 || young) for (let i = 0; i < 3; i++) { const a = i / 3 * Math.PI + R() * .3, s = [Math.cos(a), 0, Math.sin(a)]; card(b, add(add(c0, s, -cw / 2), [0, h, 0], 1), add([0, 0, 0], s, cw), [0, -h, 0], 3, 0, 0, .5, 3); }
    }
    if (lod < 2 && !young) { const lw = Math.max(.7, Lmax * .45), lh = 2.2; card(b, add(T.c(H - lh + .5), [-lw / 2, lh, 0], 1), [lw, 0, 0], [0, -lh, 0], 3, 0, 0, .7); }
    return b;
  }
  function pine(tt, lod) {
    const R = rng(tt.seed * 7 + 1), b = B(), H = tt.H, r0 = H * .007 + .05;
    const T = trunkFn(H, r0, R, tt.cyl ? .3 : .4); if (tt.cyl) T.ra = (h, a) => T.r(h);
    const cb = tt.cyl ? H * .42 : H * (.68 + R() * .1);
    trunk(b, T, H, lod === 0 ? 9 : lod === 1 ? 6 : 5, lod === 0 ? 14 : lod === 1 ? 6 : 3, H, 0);
    if (lod < 2 && !tt.cyl) roots(b, T, R, 3 + (R() * 2 | 0), lod);
    deadZone(b, T, R, 2.5, cb, lod, .8, true);
    const crownH = H - cb;
    if (lod === 2) {
      const cw = 6.2;
      for (let i = 0; i < 3; i++) { const a = i / 3 * Math.PI + R() * .3, s = [Math.cos(a), 0, Math.sin(a)], c0 = T.c(cb - .5); card(b, add(add(c0, s, -cw / 2), [0, crownH + 1.2, 0], 1), add([0, 0, 0], s, cw), [0, -(crownH + 1.2), 0], 4, 0, 0, .5, 3); }
      return b;
    }
    let y = cb;
    while (y < H - .6) {
      const t = (y - cb) / crownH, n = 2 + (R() * 3 | 0), az0 = R() * TAU;
      for (let k = 0; k < n; k++) {
        const az = az0 + k / n * TAU + (R() - .5) * 1.2;
        const L = (1.4 + 2.4 * R()) * (1 - .55 * t) + .3, el = (12 + R() * 30) * Math.PI / 180 + t * .3;
        const p0 = add(T.c(y), [Math.cos(az), 0, Math.sin(az)], T.r(y) * .8);
        const d1 = dirAt(az, el), m = add(p0, d1, L * .55), d2 = dirAt(az + (R() - .5) * .9, el * .4 + (R() - .3) * .4);
        if (lod === 0) { stick(b, p0, d1, L * .55, .035 + L * .012, 0, 1, .3); stick(b, m, d2, L * .5, .022, -.05, 1, .8); }
        else if (L > 2.2) stick(b, p0, d1, L * .9, .04, 0, 1, .5);
        const tip = add(m, d2, L * .5), cs = (lod === 0 ? 1.15 : 1.6) * (.8 + .4 * R());
        for (const [pp, sc] of lod === 0 ? [[tip, 1], [add(m, d2, L * .15), .7]] : [[tip, 1]]) {
          const s = cs * sc, a1 = az + .7, a2 = az - .7;
          card(b, add(pp, [Math.cos(a1) * -s / 2, s * .55, Math.sin(a1) * -s / 2], 1), [Math.cos(a1) * s, 0, Math.sin(a1) * s], [0, -s, 0], 2, .8, .8, .7);
          card(b, add(pp, [Math.cos(a2) * -s / 2, s * .55, Math.sin(a2) * -s / 2], 1), [Math.cos(a2) * s, 0, Math.sin(a2) * s], [0, -s, 0], 2, .8, .8, .7);
          card(b, add(pp, [-s / 2, s * .15, -s / 2], 1), [s, 0, 0], [0, .1, s], 2, .8, .8, .95);
        }
      }
      y += .55 + R() * .6;
    }
    return b;
  }
  function clutterMesh(ty) {
    const b = B(), R = rng(500 + ty);
    if (ty === 0) for (let i = 0; i < 3; i++) { const a = i / 3 * Math.PI, s = [Math.cos(a) * .9, 0, Math.sin(a) * .9]; card(b, add([-s[0] / 2, .55, -s[2] / 2], [0, 0, 0], 1), s, [0, -.6, 0], 5, .2, .2, .8); }
    if (ty === 1) for (let i = 0; i < 4; i++) { const a = i / 4 * Math.PI, s = [Math.cos(a) * 1.2, 0, Math.sin(a) * 1.2]; card(b, [-s[0] / 2, .75, -s[2] / 2], s, [0, -.8, 0], 6, .3, .3, .8); }
    if (ty === 2) { stick(b, [0, .03, 0], norm([1, .02, .1]), 1.8, .025, 0, 2, 0); stick(b, [.7, .04, .02], norm([.6, .1, .8]), .5, .012, 0, 1, 0); stick(b, [1.2, .04, 0], norm([.7, .05, -.7]), .4, .01, 0, 1, 0); }
    if (ty === 3) { const T = { c: h => [0, h, 0], r: h => .2 - h * .02, ra: h => .2 - h * .02 }; const t0 = b.n; trunk(b, T, 9, 7, 3, 6, 1); for (let i = t0 * 10; i < b.v.length; i += 10) { const y = b.v[i + 1], x = b.v[i], ny = b.v[i + 4], nx = b.v[i + 3]; b.v[i] = y; b.v[i + 1] = x + .14; b.v[i + 3] = ny; b.v[i + 4] = nx; } for (let k = 0; k < 6; k++) stick(b, [.8 + k, .2, 0], dirAt(R() * TAU, .3), .6 + R(), .03, 0, 1, 0); }
    if (ty === 4) { const T = { c: h => [0, h, 0], r: h => .32 - h * .1, ra: (h, a) => (.32 - h * .1) * (1 + .1 * Math.sin(a * 5)) }; trunk(b, T, 1, 8, 2, .45, 1); }
    if (ty === 5) {
      const n = 7; const top = vert(b, [0, .55, 0], 0, 1, 0, .5, .5, 1, 0), ring = [], ring2 = [];
      for (let i = 0; i < n; i++) { const a = i / n * TAU, r = .7 + R() * .4; ring.push(vert(b, [Math.cos(a) * r, .25 + R() * .15, Math.sin(a) * r], Math.cos(a), .5, Math.sin(a), 0, 0, 1, 0)); ring2.push(vert(b, [Math.cos(a) * r * 1.1, -.2, Math.sin(a) * r * 1.1], Math.cos(a), 0, Math.sin(a), 0, 1, 1, 0)); }
      for (let i = 0; i < n; i++) { const j = (i + 1) % n; b.io.push(top, ring[j], ring[i], ring[i], ring[j], ring2[i], ring2[i], ring[j], ring2[j]); }
    }
    if (ty === 11 || ty === 12) {
      const t = (1 + Math.sqrt(5)) / 2, P = [[-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0], [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t], [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1]].map(norm);
      let Fc = [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]];
      const mid = {}, mp = (i, j) => { const k = i < j ? i + '_' + j : j + '_' + i; if (mid[k] === undefined) { mid[k] = P.length; P.push(norm([P[i][0] + P[j][0], P[i][1] + P[j][1], P[i][2] + P[j][2]])); } return mid[k]; };
      { const G = []; for (const [a, c, d] of Fc) { const ab = mp(a, c), bc = mp(c, d), ca = mp(d, a); G.push([a, ab, ca], [c, bc, ab], [d, ca, bc], [ab, bc, ca]); } Fc = G; }
      const cuts = []; for (let i = 0; i < (ty === 11 ? 9 : 7); i++) cuts.push([dirAt(R() * TAU, (R() - .5) * 2.2), .6 + R() * .33]); if (ty === 12) { cuts.push([[0, 1, 0], .5], [[0, -1, 0], .5]); } cuts.push([[0, -1, 0], .62]);
      const sc = ty === 11 ? [1, .82, .88] : [1.2, .62, .85];
      const Q = P.map(p => { let q = p.slice(); for (let it = 0; it < 2; it++) for (const [d, k] of cuts) { const u = q[0] * d[0] + q[1] * d[1] + q[2] * d[2]; if (u > k) q = [q[0] - d[0] * (u - k), q[1] - d[1] * (u - k), q[2] - d[2] * (u - k)]; } return [q[0] * sc[0], q[1] * sc[1] + .2, q[2] * sc[2]]; });
      for (const [a, c, d] of Fc) { const A = Q[a], Bq = Q[c], C = Q[d]; let n = norm([(Bq[1] - A[1]) * (C[2] - A[2]) - (Bq[2] - A[2]) * (C[1] - A[1]), (Bq[2] - A[2]) * (C[0] - A[0]) - (Bq[0] - A[0]) * (C[2] - A[2]), (Bq[0] - A[0]) * (C[1] - A[1]) - (Bq[1] - A[1]) * (C[0] - A[0])]);
        if (n[0] * A[0] + n[1] * (A[1] - .2) + n[2] * A[2] < 0) n = [-n[0], -n[1], -n[2]]; if (!(n[0] === n[0])) continue;
        b.io.push(vert(b, A, n[0], n[1], n[2], A[0], A[2], 1, 0), vert(b, Bq, n[0], n[1], n[2], Bq[0], Bq[2], 1, 0), vert(b, C, n[0], n[1], n[2], C[0], C[2], 1, 0)); }
    }
    if (ty === 6) for (let i = 0; i < 3; i++) { const a = i / 3 * Math.PI + .4, s = [Math.cos(a) * 1.3, 0, Math.sin(a) * 1.3]; card(b, [-s[0] / 2, .6, -s[2] / 2], s, [0, -.64, 0], 7, .5, .5, .9); }
    if (ty === 7) {
      const L = 19, lift = x => .62 * Math.exp(-Math.max(0, x) / 3.2), cy = .32 + lift(0), rT = h => .27 * Math.pow(1 - h / L, .75) + .03;
      const T = { c: h => [0, h, 0], r: rT, ra: (h, a) => rT(h) * (1 + .45 * Math.max(0, Math.sin(3 * a + 1)) * Math.exp(-Math.max(0, h) / .5) + .5 * Math.exp(-Math.max(0, h + .3) / .3)) };
      const t0 = b.n; trunk(b, T, L, 9, 12, L * .92, 0);
      for (let i = t0 * 10; i < b.v.length; i += 10) { const y = b.v[i + 1], x = b.v[i], ny = b.v[i + 4], nx = b.v[i + 3]; b.v[i] = y; b.v[i + 1] = x + rT(Math.max(0, y)) + .05 + lift(y); b.v[i + 3] = ny; b.v[i + 4] = nx; }
      { const NA = 18, soil = 1.3, xc = -.3, rr = [];
        for (let i = 0; i < NA; i++) { const a = i / NA * TAU; rr.push((.74 + R() * .34) * (Math.sin(a) < -.6 ? .92 : 1) * (R() < .2 ? .78 : 1)); }
        const ring = (k, x, nx) => { const o = []; for (let i = 0; i <= NA; i++) { const j = i % NA, a = j / NA * TAU, r = rr[j] * k * (1 + (k < 1 ? (hashf(j * 7 + k * 31) - .5) * .12 : 0)), px = x + (hashf(j * 13 + k * 57) - .5) * .16;
            o.push(vert(b, [px, cy + Math.sin(a) * r, Math.cos(a) * r], nx, Math.sin(a) * (1 - Math.abs(nx) * .7), Math.cos(a) * (1 - Math.abs(nx) * .7), i / NA * 5, k * 1.4 + (nx > 0 ? 3 : 0), soil, 0)); } return o; };
        const hashf = n => { const s = Math.sin(n * 12.9898) * 43758.5453; return s - Math.floor(s); };
        const fr = [ring(.22, xc - .3, -.95), ring(.5, xc - .26, -.85), ring(.78, xc - .16, -.6), ring(1, xc, -.1), ring(.8, xc + .13, .6), ring(.5, xc + .2, .85)];
        const cF = vert(b, [xc - .34, cy, 0], -1, 0, 0, 2.5, 0, soil, 0);
        for (let i = 0; i < NA; i++) { b.io.push(cF, fr[0][i], fr[0][i + 1]); for (let q = 0; q < fr.length - 1; q++) b.io.push(fr[q][i], fr[q + 1][i], fr[q][i + 1], fr[q][i + 1], fr[q + 1][i], fr[q + 1][i + 1]); }
        for (let i = 0; i < 10; i++) { const a = (i + R() * .7) / 10 * TAU, len = .6 + R() * .65, rb = .075 + R() * .055, d = norm([-.3 - R() * .35, Math.sin(a), Math.cos(a)]), p0 = [xc - .1, cy + Math.sin(a) * .2, Math.cos(a) * .2];
          const pts = stick(b, p0, d, len, rb, .22 + .2 * R(), 4, 0, 1.3);
          for (let f = 0; f < 2; f++) { const q = pts[1 + f], a2 = a + (R() < .5 ? -1 : 1) * (.4 + R() * .5); stick(b, q, norm([-.2 - R() * .4, Math.sin(a2), Math.cos(a2)]), len * (.4 + R() * .35), rb * (.5 - f * .15), .3, 3, 0, f ? 1 : 1.3); } }
        for (let i = 0; i < 34; i++) { const a = R() * TAU, r = .15 + R() * .85, k = i % NA; stick(b, [xc - .28 + .12 * r, cy + Math.sin(a) * r * rr[k], Math.cos(a) * r * rr[k]], norm([-.5 - R() * .5, -.5 - R() * .8 + Math.sin(a) * .5, Math.cos(a) * .7 + (R() - .5) * .5]), .15 + R() * .35, .008 + R() * .01, .35, 2, 0); }
      }
      for (let i = 0; i < 24; i++) { const x = 2.5 + R() * 14.5, a = R() * TAU, yc = rT(x) + .05 + lift(x); stick(b, [x, yc + Math.sin(a) * rT(x) * .8, Math.cos(a) * rT(x) * .8], norm([.2 + R() * .5, Math.sin(a), Math.cos(a)]), (.25 + R() * 1.1 * (1 - x / 24)) * (Math.sin(a) < -.3 ? .35 : 1), .022, .05, 1, 0); }
      for (let i = 0; i < 16; i++) { const x = 8.5 + R() * 9.3, a = R() * TAU, up = Math.sin(a), len = (.7 + R() * 1.5) * (up < -.2 ? .3 : 1), d = norm([.35 + R() * .5, up, Math.cos(a)]);
        const pts = stick(b, [x, rT(x) + .05 + up * rT(x) * .8, Math.cos(a) * rT(x) * .8], d, len, .016 + .008 * len, .1 + R() * .15, 2, 0);
        if (len > .9) for (let s = 0; s < 2; s++) { const q = pts[1 + s], a2 = a + (R() < .5 ? -1 : 1) * (.5 + R() * .5); stick(b, q, norm([.4 + R() * .4, Math.sin(a2) * .8 - .2, Math.cos(a2)]), len * (.3 + R() * .25), .009, .08, 1, 0); } }
    }
    if (ty === 8) {
      const n = 9, top = vert(b, [0, .38, 0], 0, 1, 0, .5, .5, 1, 0), ring = [], ring2 = [];
      for (let i = 0; i < n; i++) { const a = i / n * TAU, r = .55 + R() * .35; ring.push(vert(b, [Math.cos(a) * r, .22 + R() * .1, Math.sin(a) * r], Math.cos(a) * .6, .8, Math.sin(a) * .6, 0, 0, 1, 0)); ring2.push(vert(b, [Math.cos(a) * r * 1.5, -.08, Math.sin(a) * r * 1.5], Math.cos(a) * .4, .9, Math.sin(a) * .4, 0, 1, 1, 0)); }
      for (let i = 0; i < n; i++) { const j = (i + 1) % n; b.io.push(top, ring[j], ring[i], ring[i], ring[j], ring2[i], ring2[i], ring[j], ring2[j]); }
    }
    if (ty === 9) for (let i = 0; i < 3; i++) { const a = i / 3 * Math.PI + .2, s = [Math.cos(a) * .64, 0, Math.sin(a) * .64]; card(b, [-s[0] / 2, .3, -s[2] / 2], s, [0, -.34, 0], 5, .2, .2, .85); }
    if (ty === 10) for (let i = 0; i < 2; i++) { const a = i / 2 * Math.PI + .7, s = [Math.cos(a) * .7, 0, Math.sin(a) * .7]; card(b, [-s[0] / 2, .33, -s[2] / 2], s, [0, -.36, 0], 7, .5, .5, .9); }
    return b;
  }
  F.buildMeshes = function () {
    const out = { trees: [], clutter: [] };
    F.TREE_TYPES.forEach(tt => {
      const lods = [0, 1, 2].map(l => tt.k === 'pine' ? pine(tt, l) : tt.k === 'young' ? youngSpruce(tt, l) : spruce(tt, l, false, tt.k === 'snag'));
      out.trees.push(lods);
    });
    for (let ty = 0; ty < 13; ty++) out.clutter.push(clutterMesh(ty));
    return out;
  };
  F.bakeBark = function () {
    const N = 256, G = 13, R = rng(4242), pts = [];
    for (let j = 0; j < G; j++) for (let i = 0; i < G; i++) { const el = .75 + R() * .9, a = (R() - .5) * 1.2;
      pts.push({ x: (i + .5 + (R() - .5) * .95) / G, y: (j + .5 + (R() - .5) * .95) / G, h: .45 + R() * .55, tx: (R() - .5) * .6, ty: -(.2 + R() * .7), tint: R(), c: Math.cos(a), s: Math.sin(a), el }); }
    const Hh = new Float32Array(N * N), Ti = new Float32Array(N * N), { vnoise } = F.noise;
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const wob = .012 * vnoise(x / 9 + 3, y / 9), wob2 = .012 * vnoise(x / 9, y / 9 + 7), u = (x + .5) / N + wob, v = (y + .5) / N + wob2, ci = Math.floor(u * G), cj = Math.floor(v * G); let f1 = 9, f2 = 9, best = null, bx = 0, by = 0;
      for (let b = -2; b <= 2; b++) for (let a = -2; a <= 2; a++) {
        const p = pts[((cj + b) % G + G) % G * G + ((ci + a) % G + G) % G]; let dx = u - p.x, dy = v - p.y; dx -= Math.round(dx); dy -= Math.round(dy);
        const rx = (p.c * dx + p.s * dy) * G * p.el, ry = (-p.s * dx + p.c * dy) * G / p.el, d = Math.hypot(rx, ry); if (d < f1) { f2 = f1; f1 = d; best = p; bx = dx * G; by = dy * G; } else if (d < f2) f2 = d;
      }
      const e = Math.min(1, (f2 - f1) / .34), crack = e * e * (3 - 2 * e);
      const top = Math.max(0, Math.min(1, best.h + best.tx * bx + best.ty * by));
      Hh[y * N + x] = crack * (.5 + .5 * top) + .06 * vnoise(x / 2.3, y / 2.3) + (R() - .5) * .03; Ti[y * N + x] = best.tint;
    }
    const d = new Uint8Array(N * N * 4), at = (x, y) => Hh[((y + N) % N) * N + (x + N) % N];
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const k = (y * N + x) * 4, gx = (at(x + 1, y) - at(x - 1, y)) * .5 + (at(x + 2, y) - at(x - 2, y)) * .25, gy = (at(x, y + 1) - at(x, y - 1)) * .5 + (at(x, y + 2) - at(x, y - 2)) * .25;
      d[k] = Math.max(0, Math.min(255, at(x, y) * 255)); d[k + 1] = Math.max(0, Math.min(255, 128 + gx * 2.2 * 127)); d[k + 2] = Math.max(0, Math.min(255, 128 - gy * 2.2 * 127)); d[k + 3] = Ti[y * N + x] * 255; }
    return { n: N, d };
  };
  F.paintFloor = function () {
    const N = 512, R = rng(909), mk = () => { const c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d'); g.lineCap = 'round'; return g; };
    const wrap = (g, x, y, r, fn) => { for (const ox of [0, x < r ? N : x > N - r ? -N : null]) for (const oy of [0, y < r ? N : y > N - r ? -N : null]) { if (ox === null || oy === null) continue; g.save(); g.translate(ox, oy); fn(); g.restore(); } };
    const gy = v => { v = Math.max(0, Math.min(255, v | 0)); return `rgb(${v},${v},${v})`; };
    const gn = mk(); gn.fillStyle = gy(92); gn.fillRect(0, 0, N, N);
    for (let i = 0; i < 300; i++) { const x = R() * N, y = R() * N, r = 20 + R() * 50, v = R() < .5 ? 20 : 190; wrap(gn, x, y, r, () => { const q = gn.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(${v},${v},${v},.5)`); q.addColorStop(1, `rgba(${v},${v},${v},0)`); gn.fillStyle = q; gn.fillRect(x - r, y - r, 2 * r, 2 * r); }); }
    for (let i = 0; i < 9000; i++) { const x = R() * N, y = R() * N, a = R() * 6.283, l = 8 + R() * 16, t = R(), v = t < .3 ? 5 + R() * 40 : t < .7 ? 70 + R() * 80 : 190 + R() * 65;
      gn.strokeStyle = gy(v); gn.lineWidth = 1.3 + R() * 1.8; wrap(gn, x, y, 16, () => { gn.beginPath(); gn.moveTo(x, y); gn.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); gn.stroke(); }); }
    const gm = mk(); gm.fillStyle = gy(100); gm.fillRect(0, 0, N, N);
    for (let i = 0; i < 700; i++) { const x = R() * N, y = R() * N, r = 6 + R() * 24, v = R() < .45 ? 20 : 235; wrap(gm, x, y, r, () => { const q = gm.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(${v},${v},${v},.55)`); q.addColorStop(1, `rgba(${v},${v},${v},0)`); gm.fillStyle = q; gm.fillRect(x - r, y - r, 2 * r, 2 * r); }); }
    for (let i = 0; i < 9000; i++) { const x = R() * N, y = R() * N, v = R() < .5 ? 30 + R() * 50 : 160 + R() * 95; gm.fillStyle = gy(v); gm.fillRect(x, y, 1.5 + R() * 2, 1.5 + R() * 2); }
    const gt = mk(); gt.fillStyle = gy(0); gt.fillRect(0, 0, N, N);
    for (let i = 0; i < 30; i++) { let x = R() * N, y = R() * N, a = R() * 6.283; const L = 40 + R() * 190, w = 1.4 + R() * 2.4, v = 140 + R() * 115, x0 = x, y0 = y, segs = [];
      for (let s = 0; s < 6; s++) { a += (R() - .5) * .35; const nx = x + Math.cos(a) * L / 6, ny = y + Math.sin(a) * L / 6; segs.push([x, y, nx, ny, w * (1 - s * .1)]); if (R() < .5) { const a2 = a + (R() < .5 ? -1 : 1) * (.5 + R() * .5), l2 = L * (.1 + R() * .2); segs.push([nx, ny, nx + Math.cos(a2) * l2, ny + Math.sin(a2) * l2, w * .5]); } x = nx; y = ny; }
      gt.strokeStyle = gy(v); wrap(gt, x0, y0, 250, () => { for (const q of segs) { gt.lineWidth = q[4]; gt.beginPath(); gt.moveTo(q[0], q[1]); gt.lineTo(q[2], q[3]); gt.stroke(); } }); }
    for (let i = 0; i < 46; i++) { const x = R() * N, y = R() * N, rx = 2.5 + R() * 6, ry = rx * (.5 + R() * .5), a = R() * 3.14; gt.fillStyle = gy(110 + R() * 130); wrap(gt, x, y, 12, () => { gt.beginPath(); gt.ellipse(x, y, rx, ry, a, 0, TAU); gt.fill(); }); }
    const a = gn.getImageData(0, 0, N, N).data, b = gm.getImageData(0, 0, N, N).data, c = gt.getImageData(0, 0, N, N).data, d = new Uint8Array(N * N * 4);
    for (let i = 0; i < N * N; i++) { d[i * 4] = a[i * 4]; d[i * 4 + 1] = b[i * 4]; d[i * 4 + 2] = c[i * 4]; d[i * 4 + 3] = 255; }
    return { n: N, d };
  };
  F.paintAtlas = function () {
    const cv = document.createElement('canvas'); cv.width = 2048; cv.height = 1024;
    const g = cv.getContext('2d'), R = rng(77);
    const col = (l, a) => { const v = l + (R() - .5) * 12; return `rgba(${v * .8 | 0},${v | 0},${v * .82 | 0},${a || 1})`; };
    const needle = (x, y, ang, len, w) => { g.lineWidth = w; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len); g.stroke(); };
    const slot = (i, fn) => { g.save(); g.translate((i & 3) * 512, (i >> 2) * 512); g.beginPath(); g.rect(0, 0, 512, 512); g.clip(); fn(); g.restore(); };
    g.lineCap = 'round';
    slot(0, () => {
      g.strokeStyle = col(40); g.lineWidth = 6; g.beginPath(); g.moveTo(0, 18); g.quadraticCurveTo(256, 30, 512, 22); g.stroke();
      for (let k = 0; k < 26; k++) {
        const x0 = 10 + k * 19 + R() * 10, len = (130 + R() * 330) * (1 - Math.abs(x0 - 256) / 700), sway = (R() - .5) * 60;
        let px = x0, py = 22; const steps = 22;
        for (let s = 1; s <= steps; s++) {
          const t = s / steps, nx = x0 + sway * t * t + (R() - .5) * 4, ny = 22 + len * t;
          g.strokeStyle = col(34); g.lineWidth = 2.6 - t * 1.4; g.beginPath(); g.moveTo(px, py); g.lineTo(nx, ny); g.stroke();
          g.strokeStyle = col(30 + R() * 14);
          for (let m = 0; m < 4; m++) { const f = m / 4, qx = px + (nx - px) * f, qy = py + (ny - py) * f, nl = (11 + R() * 7) * (1 - t * .4); needle(qx, qy, Math.PI / 2 - 1.1 - R() * .5, nl, 1.6); needle(qx, qy, Math.PI / 2 + 1.1 + R() * .5, nl, 1.6); }
          px = nx; py = ny;
        }
      }
    });
    slot(1, () => {
      const axis = (x0, y0, ang, len, w, depth) => {
        let px = x0, py = y0;
        for (let s = 1; s <= 16; s++) {
          const t = s / 16, nx = x0 + Math.cos(ang) * len * t, ny = y0 + Math.sin(ang) * len * t + (R() - .5) * 2;
          g.strokeStyle = col(36); g.lineWidth = w * (1 - t * .6); g.beginPath(); g.moveTo(px, py); g.lineTo(nx, ny); g.stroke();
          g.strokeStyle = col(28 + R() * 16);
          for (let m = 0; m < 3; m++) { const qx = px + (nx - px) * m / 3, qy = py + (ny - py) * m / 3, nl = 9 + R() * 6; needle(qx, qy, ang - 1 - R() * .6, nl, 1.5); needle(qx, qy, ang + 1 + R() * .6, nl, 1.5); }
          if (depth > 0 && s % 3 === 1 && t < .85) { const l2 = len * (.42 - t * .3) * (.7 + R() * .5); axis(nx, ny, ang - .75 - R() * .3, l2, w * .55, depth - 1); axis(nx, ny, ang + .75 + R() * .3, l2, w * .55, depth - 1); }
          px = nx; py = ny;
        }
      };
      axis(4, 256, 0, 500, 6, 2);
    });
    slot(2, () => {
      for (let k = 0; k < 9; k++) {
        const a = -Math.PI / 2 + (R() - .5) * 2.6, len = 90 + R() * 120, x0 = 256 + (R() - .5) * 60, y0 = 360 + R() * 60;
        const x1 = x0 + Math.cos(a) * len, y1 = y0 + Math.sin(a) * len;
        g.strokeStyle = col(40); g.lineWidth = 4; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke();
        for (let m = 0; m < 70; m++) { const f = .45 + R() * .55, qx = x0 + (x1 - x0) * f, qy = y0 + (y1 - y0) * f; g.strokeStyle = col(32 + R() * 14); needle(qx, qy, a + (R() - .5) * 2.4, 30 + R() * 34, 1.7); }
      }
    });
    slot(3, () => {
      g.strokeStyle = col(30); g.lineWidth = 5; g.beginPath(); g.moveTo(256, 0); g.lineTo(256, 512); g.stroke();
      for (let y = 6; y < 508; y += 7 + R() * 6) {
        const t = y / 512, w = 250 * Math.pow(t, .95) * (.75 + R() * .35);
        for (const sgn of [-1, 1]) {
          const ex = 256 + sgn * w, ey = y + 10 + 50 * t * R();
          g.strokeStyle = col(28 + R() * 10); g.lineWidth = 2.5; g.beginPath(); g.moveTo(256, y); g.quadraticCurveTo(256 + sgn * w * .5, y + 2, ex, ey); g.stroke();
          for (let m = 0; m < w / 7; m++) { const f = R(), qx = 256 + sgn * w * f, qy = y + (ey - y) * f * f; needle(qx, qy, Math.PI / 2 + (R() - .5) * .6, 6 + R() * 24 * t, 2.2); }
        }
      }
    });
    slot(4, () => {
      g.strokeStyle = col(32); g.lineWidth = 7; g.beginPath(); g.moveTo(256, 512); g.lineTo(250, 40); g.stroke();
      for (let k = 0; k < 12; k++) {
        const y0 = 80 + R() * 330, a = (R() < .5 ? Math.PI : 0) + (R() < .5 ? -1 : 1) * (.25 + R() * .5) * (R() < .5 ? 1 : -1) - .5 * Math.sign(Math.cos(0));
        const sgn = R() < .5 ? -1 : 1, len = 70 + R() * 150, x1 = 256 + sgn * len, y1 = y0 - len * (.3 + R() * .5);
        g.strokeStyle = col(30); g.lineWidth = 3; g.beginPath(); g.moveTo(253, y0); g.lineTo(x1, y1); g.stroke();
        const cr = 30 + R() * 35;
        for (let m = 0; m < 220; m++) { const ang = R() * TAU, rr = Math.sqrt(R()) * cr; g.strokeStyle = col(28 + R() * 12); needle(x1 + Math.cos(ang) * rr, y1 + Math.sin(ang) * rr * .6, R() * TAU, 8 + R() * 10, 2); }
      }
    });
    slot(5, () => {
      for (let k = 0; k < 40; k++) {
        const x0 = 40 + R() * 432, h = 120 + R() * 360, lean = (R() - .5) * 120;
        let px = x0, py = 512;
        for (let s = 1; s <= 10; s++) {
          const t = s / 10, nx = x0 + lean * t + (R() - .5) * 10, ny = 512 - h * t;
          g.strokeStyle = col(34); g.lineWidth = 3 - t * 2; g.beginPath(); g.moveTo(px, py); g.lineTo(nx, ny); g.stroke();
          for (let m = 0; m < 3; m++) { g.fillStyle = col(38 + R() * 20); g.beginPath(); g.ellipse(nx + (R() - .5) * 26, ny + (R() - .5) * 16, 6 + R() * 4, 3 + R() * 2, R() * 3, 0, TAU); g.fill(); }
          px = nx; py = ny;
        }
      }
    });
    slot(6, () => {
      for (let k = 0; k < 9; k++) {
        const a = -Math.PI / 2 + (k / 8 - .5) * 2.4 + (R() - .5) * .2, len = 280 + R() * 180;
        let px = 256, py = 510;
        for (let s = 1; s <= 24; s++) {
          const t = s / 24, ang = a + (a + Math.PI / 2) * t * .9, nx = px + Math.cos(ang) * len / 24, ny = py + Math.sin(ang) * len / 24 + t * 6;
          g.strokeStyle = col(40); g.lineWidth = 3 - t * 2; g.beginPath(); g.moveTo(px, py); g.lineTo(nx, ny); g.stroke();
          const pl = 38 * Math.sin(Math.PI * Math.min(1, t * 1.2)); g.strokeStyle = col(38 + R() * 16);
          needle(nx, ny, ang - 1.2, pl, 3.5); needle(nx, ny, ang + 1.2, pl, 3.5);
          px = nx; py = ny;
        }
      }
    });
    slot(7, () => {
      for (let k = 0; k < 110; k++) {
        const x0 = 60 + R() * 392, h = 200 + R() * 300, lean = (R() - .5) * 200;
        const v = 120 + R() * 70; g.strokeStyle = `rgba(${v | 0},${v * .86 | 0},${v * .55 | 0},1)`; g.lineWidth = 2 + R() * 2.5;
        g.beginPath(); g.moveTo(x0, 512); g.quadraticCurveTo(x0 + lean * .3, 512 - h * .6, x0 + lean, 512 - h); g.stroke();
        if (R() < .3) { g.fillStyle = `rgba(${v * .9 | 0},${v * .78 | 0},${v * .5 | 0},1)`; g.beginPath(); g.ellipse(x0 + lean, 512 - h, 3, 11, lean * .004, 0, TAU); g.fill(); }
      }
    });
    return cv;
  };
})();
