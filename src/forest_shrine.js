(function () { const F = window.FOREST = window.FOREST || {};
F.buildShrine = function (api, opts) {
  const K = (opts && opts.kind) ? 1 : 0, R = api.rng(K ? 7733 : 5521), M = api.math, sub = M.sub, cross = M.cross, loft = api.loft, tri = api.tri, quad = api.quad;
  const rr = (a, b) => a + (b - a) * R(), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], st = (p, m) => p + Math.min(.9, Math.max(0, m));
  const rotp = (p, c, o) => { let x = p[0] - c[0], y = p[1] - c[1], z = p[2] - c[2], s, k, a, b;
    if (o.yaw) { s = Math.sin(o.yaw); k = Math.cos(o.yaw); a = x * k + z * s; b = -x * s + z * k; x = a; z = b; }
    if (o.tx) { s = Math.sin(o.tx); k = Math.cos(o.tx); a = y * k - z * s; b = y * s + z * k; y = a; z = b; }
    if (o.tz) { s = Math.sin(o.tz); k = Math.cos(o.tz); a = x * k - y * s; b = x * s + y * k; x = a; y = b; }
    if (o.yaw2) { s = Math.sin(o.yaw2); k = Math.cos(o.yaw2); a = x * k + z * s; b = -x * s + z * k; x = a; z = b; }
    return [x + c[0] + (o.dx || 0), y + c[1] + (o.dy || 0), z + c[2] + (o.dz || 0)]; };
  const emit = (a, b, c, C, mat, aux) => { let n = cross(sub(b, a), sub(c, a)); const m = [(a[0] + b[0] + c[0]) / 3 - C[0], (a[1] + b[1] + c[1]) / 3 - C[1], (a[2] + b[2] + c[2]) / 3 - C[2]];
    if (dot(n, m) < 0) { const t = b; b = c; c = t; n = [-n[0], -n[1], -n[2]]; }
    const ax = Math.abs(n[0]), ay = Math.abs(n[1]), az = Math.abs(n[2]), f = p => ay >= ax && ay >= az ? [p[0], p[2]] : ax >= az ? [p[2], p[1]] : [p[0], p[1]];
    tri(a, b, c, mat, aux, [f(a), f(b), f(c)]); };
  const lf = (rings, mat, aux) => { const i = rings.length > 2 ? 1 : 0, r = rings[i], cn = [0, 0, 0]; for (const p of r) { cn[0] += p[0]; cn[1] += p[1]; cn[2] += p[2]; } cn[0] /= r.length; cn[1] /= r.length; cn[2] /= r.length;
    const n = cross(sub(r[1], r[0]), sub(rings[i + 1][0], r[0]));
    if (dot(n, sub(r[0], cn)) < 0) rings = rings.map(q => q.slice().reverse()); loft(rings, mat, aux); };
  const fan = (ring, C, aux) => { const n = ring.length - 1, c = [0, 0, 0]; for (let j = 0; j < n; j++) { c[0] += ring[j][0] / n; c[1] += ring[j][1] / n; c[2] += ring[j][2] / n; } for (let j = 0; j < n; j++) emit(c, ring[j], ring[j + 1], C, 10, aux); };
  const meanOf = rings => { const c = [0, 0, 0]; let k = 0; for (const r of rings) for (const p of r) { c[0] += p[0]; c[1] += p[1]; c[2] += p[2]; k++; } return [c[0] / k, c[1] / k, c[2] / k]; };
  const bev = (cx, cy, cz, hx, hy, hz, o) => { o = o || {}; const b = Math.min(o.b == null ? .03 : o.b, hx * .4, hy * .4, hz * .4), j = o.j == null ? .01 : o.j, mat = o.mat || 10, aux = o.aux || 0, tp = o.tp || 1, chips = (o.ch || []).slice(), piv = o.pv || [cx, cy, cz];
    for (let k = 0; k < (o.rc || 0); k++) { const c = rr(.3, .9) * Math.min(hx, hz) * .5; chips.push([R() < .5 ? -1 : 1, R() < .85 ? 1 : -1, R() < .5 ? -1 : 1, c, Math.min(c, hy * .8)]); }
    const P = {}, key = (s, e) => s[0] + ',' + s[1] + ',' + s[2] + ',' + e, S = [-1, 1];
    for (const sx of S) for (const sy of S) for (const sz of S) for (let e = 0; e < 3; e++) { const t = sy > 0 ? tp : 1;
      let p = [sx * (e === 0 ? hx * t : (hx - b) * t), sy * (e === 1 ? hy : hy - b), sz * (e === 2 ? hz * t : (hz - b) * t)];
      p = [p[0] + (R() - .5) * 2 * j, p[1] + (R() - .5) * 2 * j, p[2] + (R() - .5) * 2 * j];
      for (const ch of chips) if (ch[0] === sx && ch[1] === sy && ch[2] === sz) { p[0] -= sx * ch[3]; p[1] -= sy * ch[4]; p[2] -= sz * ch[3]; }
      P[key([sx, sy, sz], e)] = rotp([p[0] + cx, p[1] + cy, p[2] + cz], piv, o); }
    const C = rotp([cx, cy, cz], piv, o), f = q => { emit(q[0], q[1], q[2], C, mat, aux); emit(q[0], q[2], q[3], C, mat, aux); };
    for (let a = 0; a < 3; a++) for (const sa of S) { const q = []; for (const [t, u] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const s = [0, 0, 0]; s[a] = sa; s[(a + 1) % 3] = t; s[(a + 2) % 3] = u; q.push(P[key(s, a)]); } f(q); }
    for (let a = 0; a < 3; a++) for (let c2 = a + 1; c2 < 3; c2++) { const c3 = 3 - a - c2; for (const sa of S) for (const sb of S) { const q = []; for (const sc of S) { const s = [0, 0, 0]; s[a] = sa; s[c2] = sb; s[c3] = sc; q.push([P[key(s, a)], P[key(s, c2)]]); } f([q[0][0], q[0][1], q[1][1], q[1][0]]); } }
    for (const sx of S) for (const sy of S) for (const sz of S) emit(P[key([sx, sy, sz], 0)], P[key([sx, sy, sz], 1)], P[key([sx, sy, sz], 2)], C, mat, aux); };
  const gy = (x, z) => Math.hypot(x, z) > 5 ? -.4 : -.15;
  const blk = (x, z, y0, y1, hx, hz, o) => { if (y0 == null) y0 = gy(x, z); bev(x, (y0 + y1) / 2, z, hx, (y1 - y0) / 2, hz, Object.assign({ pv: [x, y1, z] }, o || {})); };
  const lathe = (prof, n, o) => { o = o || {}; const rings = [];
    for (let i = 0; i < prof.length; i++) { const [r, y, dx, dz, sl] = prof[i], ring = [];
      for (let j = 0; j < n; j++) { let f = 1 + (R() - .5) * 2 * (o.nz || 0); if (o.chips) for (const [ci, cj, am] of o.chips) if ((i === ci || i === ci + 1) && (j === cj || j === (cj + 1) % n)) f -= am;
        const a = j / n * 6.2832 + (o.ph || 0), p = [(dx || 0) + Math.cos(a) * r * f, y + (sl ? sl * Math.cos(a - .6) : 0), (dz || 0) + Math.sin(a) * r * f]; ring.push(o.xf ? o.xf(p) : p); }
      ring.push(ring[0].slice()); rings.push(ring); }
    if (o.rest != null) { let mn = 1e9; for (const r of rings) for (const p of r) mn = Math.min(mn, p[1]); for (const r of rings) for (const p of r) p[1] += o.rest - mn; }
    lf(rings, o.mat || 10, o.aux || 0); const C = meanOf(rings);
    if (o.cap0 != null) fan(rings[0], C, o.cap0); if (o.cap1 != null) fan(rings[rings.length - 1], C, o.cap1); };
  const beamX = (xa, xb, prof, ycv, o) => { const ns = o.ns || Math.max(2, Math.round((xb - xa) / .28)), rings = [];
    for (let i = 0; i <= ns; i++) { const x0 = xa + (xb - xa) * i / ns, ring = [];
      for (const [y, z] of prof) { let x = x0; if (i === 0 && o.ragA) x += (R() - .5) * 2 * o.ragA; if (i === ns && o.ragB) x += (R() - .5) * 2 * o.ragB; const p = [x, y + ycv(x0) + (o.dy || 0), z]; ring.push(o.xf ? o.xf(p) : p); }
      ring.push(ring[0].slice()); rings.push(ring); }
    lf(rings, 10, o.aux); const C = meanOf(rings); fan(rings[0], C, o.ragA ? o.capAux : o.aux); fan(rings[ns], C, o.ragB ? o.capAux : o.aux); };
  const tb = (pts, r0, r1, sides, mat, aux) => { const rings = [];
    for (let i = 0; i < pts.length; i++) { const tg = M.nrm(sub(pts[Math.min(pts.length - 1, i + 1)], pts[Math.max(0, i - 1)])), up = Math.abs(tg[1]) > .9 ? [1, 0, 0] : [0, 1, 0], e1 = M.nrm(cross(tg, up)), e2 = cross(e1, tg), r = r0 + (r1 - r0) * i / (pts.length - 1), ring = [];
      for (let j = 0; j <= sides; j++) { const a = j / sides * 6.2832; ring.push([pts[i][0] + (e1[0] * Math.cos(a) + e2[0] * Math.sin(a)) * r, pts[i][1] + (e1[1] * Math.cos(a) + e2[1] * Math.sin(a)) * r, pts[i][2] + (e1[2] * Math.cos(a) + e2[2] * Math.sin(a)) * r]); } rings.push(ring); }
    lf(rings, mat, aux); };
  const mossm = (x, y, z, r, h) => { const rx = r * rr(.8, 1.4), rz = r * rr(.8, 1.4), ring = (k, y2, s) => { const o = []; for (let j = 0; j < 6; j++) { const a = j / 6 * 6.2832 + k * .5, f = rr(.8, 1.15) * s; o.push([x + Math.cos(a) * rx * f, y2, z + Math.sin(a) * rz * f]); } o.push(o[0].slice()); return o; };
    lf([ring(0, y - .02, 1), ring(1, y + h * .7, .72), ring(2, y + h, .28)], 9, 2); };
  const grass = (x, z, n) => { const y0 = Math.hypot(x, z) > 5 ? -.1 : -.02; for (let k = 0; k < n; k++) { const a = R() * 6.28, d = R() * .14, bx = x + Math.cos(a) * d, bz = z + Math.sin(a) * d, h = rr(.18, .5), w = .016, ln = rr(.04, .2), la = R() * 6.28;
      tri([bx - w, y0, bz], [bx + w, y0, bz], [bx + Math.cos(la) * ln, y0 + h, bz + Math.sin(la) * ln], 9, 2); } };
  const root = (x, z, dx, dz, len, r0) => { const pts = [], hh = rr(.06, .16); for (let i = 0; i <= 5; i++) { const t = i / 5; pts.push([x + dx * len * t + (R() - .5) * .1, r0 * .5 + hh * Math.sin(t * 3.1416) - t * .12, z + dz * len * t + (R() - .5) * .1]); } tb(pts, r0, r0 * .3, 5, 9, 3); };
  const crackTri = (p0, p1, w, s) => tri([p0[0] + s[0] * w, p0[1] + s[1] * w, p0[2] + s[2] * w], [p0[0] - s[0] * w, p0[1] - s[1] * w, p0[2] - s[2] * w], p1, 9, 3);
  const px = (sd, y) => sd * (1.56 - .1 * y / 3.6), rad = y => .25 - .055 * y / 3.6 + .008 * Math.sin(y * .9), LC = x => .24 * Math.pow(Math.abs(x) / 2.45, 2.2), LT = x => 3.94 + LC(x);
  const meta = { clearR: K ? 6 : 8, house: K ? [0, .7, 6.1] : [0, 1.95, 7.6], plaque: [0, 3.12, -.1] };
  for (const sd of [-1, 1]) { const bm = K ? .9 : .5, crack = K && sd < 0;
    lathe([[.36, -.25, sd * 1.56, 0], [.38, .02, sd * 1.56, 0], [.35, .13, sd * 1.56, 0], [.3, .2, sd * 1.56, 0], [.27, .225, sd * 1.56, 0]], 12, { aux: st(0, bm), nz: .035, cap1: st(0, bm), chips: [[1, (sd + 2) * 3, .08], [0, 8, .06]] });
    const seg = (ys, m, o) => lathe(ys.map((y, i) => [rad(y), y, px(sd, y) + ((o && o.dxo) || 0), (o && o.dzo) || 0, o && o.sl && (i === o.sl[0]) ? o.sl[1] : 0]), 12, Object.assign({ aux: st(0, m), nz: .03, chips: [[Math.floor(R() * 2), Math.floor(R() * 12), rr(.04, .08)], [Math.floor(R() * 2), Math.floor(R() * 12), rr(.04, .08)]] }, (o && o.o) || {}));
    if (crack) { seg([.2, .5, .9, 1.3, 1.55], bm + .1, { sl: [4, .13], o: { cap1: st(1, bm) } }); seg([1.55, 1.9, 2.3, 2.7, 3.1, 3.52], bm - .3, { sl: [0, .13], dxo: .1, dzo: -.07, o: { cap0: st(1, bm) } }); }
    else { seg([.2, .5, .9, 1.3], bm + .1); seg([1.3, 1.7, 2.1, 2.5], bm - .15); seg([2.5, 2.9, 3.2, 3.52], bm - .3); }
    for (let c = 0; c < (K ? 4 : 2); c++) { const y0 = rr(.5, 2.4), a = R() * 6.28, y1 = y0 + rr(.3, .8), a1 = a + rr(-.25, .25), r0 = rad(y0) + .005, r1 = rad(y1) + .005;
      crackTri([px(sd, y0) + Math.cos(a) * r0, y0, Math.sin(a) * r0], [px(sd, y1) + Math.cos(a1) * r1, y1, Math.sin(a1) * r1], .012, [-Math.sin(a), 0, Math.cos(a)]); }
    if (K) for (let v = 0; v < 2; v++) { const a = rr(0, 6.28), pts = []; for (let i = 0; i <= 8; i++) { const y = .25 + i * .22, aa = a + i * .45; pts.push([px(sd, y) + Math.cos(aa) * (rad(y) + .02), y, Math.sin(aa) * (rad(y) + .02)]); } tb(pts, .035, .012, 5, 9, 3); }
    for (let m = 0; m < (K ? 6 : 3); m++) { const a = R() * 6.28, d = rr(.1, .3); mossm(sd * 1.56 + Math.cos(a) * d, .22, Math.sin(a) * d, rr(.07, .15), rr(.05, .1)); }
    grass(sd * 1.56 + .4, -.35, 5); grass(sd * 1.56 - .3, .35, 4); }
  const lintP = [[-.18, -.14], [0, -.27], [.16, -.22], [.22, 0], [.16, .22], [0, .27], [-.18, .14], [-.2, 0]].map(p => [p[1] === 0 ? p[0] : p[0], p[1]]);
  const KP = [[-.17, -.12], [-.1, -.27], [.06, -.28], [.2, -.2], [.23, 0], [.2, .2], [.06, .28], [-.1, .27], [-.17, .12], [-.2, 0]];
  const SP = [[-.11, -.16], [-.11, .16], [-.07, .2], [.07, .2], [.11, .16], [.11, -.16], [.07, -.2], [-.07, -.2]];
  const NP = [[-.13, -.06], [-.13, .06], [-.1, .085], [.1, .085], [.13, .06], [.13, -.06], [.1, -.085], [-.1, -.085]];
  const slip = K ? { tz: .035, dx: .05 } : null, lxf = slip ? (p => rotp(p, [0, 3.9, 0], slip)) : null, lm = K ? .85 : .5;
  { const xa = K ? -1.72 : -2.45; beamX(xa, 2.45, KP, x => LC(x), { dy: 3.72, aux: st(0, lm), ragA: K ? .1 : .015, ragB: .015, capAux: st(1, lm), xf: lxf, ns: 16 });
    beamX(K ? -1.6 : -2.15, 2.15, SP, x => LC(x) * .6, { dy: 3.51, aux: st(0, lm - .2), ragA: K ? .1 : .01, ragB: .01, capAux: st(1, lm), xf: lxf, ns: 14 });
    crackTri([.9, LT(.9) + .004, -.05], [1.25, LT(1.25) + .004, .12], .01, [0, 0, 1]); }
  { const xb = K ? .18 : 2.05; beamX(-2.05, xb, NP, () => 0, { dy: 2.7, aux: st(0, K ? .75 : .45), ragB: K ? .12 : .01, ragA: .01, capAux: st(1, .6), ns: K ? 9 : 14 });
    for (const sd of [-1, 1]) for (const up of [-1, 1]) { if (K && sd > 0) continue; bev(sd * 1.76, 2.7 + up * .155, 0, .075, .055, .075, { tz: -up * sd * .4, aux: st(0, K ? .5 : .3), b: .012, rc: 1 }); } }
  { const po = K ? { tz: .32, dx: -.55, dy: -.26, dz: -.02 } : {}, pv = [-.19, 2.85, 0], pm = K ? .5 : .3, pp = p => rotp(p, pv, po);
    bev(0, 3.12, 0, .2, .27, .07, Object.assign({ aux: st(0, pm), pv: pv, b: .03, rc: 2 }, po));
    const xs = .15, y0 = 2.88, y1 = 3.36, q = (z, flip) => { const a = [flip ? xs : -xs, y0, z], b = [flip ? -xs : xs, y0, z], c = [flip ? -xs : xs, y1, z], d = [flip ? xs : -xs, y1, z]; quad(pp(a), pp(b), pp(c), pp(d), 10, 2 + Math.min(.9, pm), [[0, 0], [1, 0], [1, 1], [0, 1]]); };
    q(-.076, true); q(.076, false); if (K) meta.plaque = pp([0, 3.12, -.1]); }
  const stepRow = (zc, y1, hz, half, mo, o) => { o = o || {}; let x = -half; while (x < half - .25) { const w = Math.min(rr(.6, 1.2), half - x), xc = x + w / 2;
      blk(xc, zc + rr(-.04, .04), null, y1 + rr(-.025, .03), w / 2 - .02, hz * rr(.88, 1.08), Object.assign({ aux: st(3, mo + rr(-.1, .15)), b: .05, j: .012, rc: 2, tx: rr(-.03, .03), tz: rr(-.03, .03) }, o)); x += w + rr(.01, .05); } };
  if (!K) { for (let i = 0; i < 3; i++) stepRow(-3.05 + i * .5, .05 + i * .075, .26, 1.35, .45);
    for (let r = 0; r < 9; r++) { let x = -1.15 + rr(-.1, .1); const zc = -1.55 + r * .56 + rr(-.04, .04); while (x < 1.05) { const w = rr(.38, .65), hz = rr(.2, .28); if (R() > .13) blk(x + w / 2, zc, -.3, .17 + rr(-.04, .03), w / 2 - .025, hz, { aux: st(3, rr(.3, .75)), b: .035, rc: 2, tx: rr(-.04, .04), tz: rr(-.04, .04) }); x += w + rr(.01, .04); } } }
  else { for (let i = 0; i < 2; i++) { const zc = -2.7 + i * .6; blk(-.7 + i * .5, zc, null, .1 + i * .06, .6, .27, { aux: st(3, .9), b: .05, rc: 3, ch: [[1, 1, -1, .12, .06]], tx: .12 - i * .06, tz: .1 - i * .15 }); blk(.55 + i * .4, zc + .05, null, .1 + i * .05, .5, .25, { aux: st(3, .85), b: .05, rc: 3, tx: -.08, tz: -.12 + i * .1 }); }
    for (let r = 0; r < 5; r++) blk(rr(-1.1, 1.1), -1 + r * .7, -.3, .06 + rr(0, .08), rr(.25, .4), rr(.2, .28), { aux: st(3, .9), b: .035, rc: 3, tx: rr(-.18, .18), tz: rr(-.18, .18), yaw: rr(-.5, .5) }); }
  const toro = (x0, z0, o) => { o = o || {}; const m = o.mo, a0 = st(0, m);
    blk(x0, z0, null, .2, .32, .32, { aux: a0, b: .045, rc: 2 });
    lathe([[.15, .2, x0, z0], [.115, .32, x0, z0], [.12, .6, x0, z0], [.17, .66, x0, z0], [.17, .75, x0, z0], [.12, .81, x0, z0], [.115, 1.0, x0, z0]], 8, { aux: a0, nz: .015, chips: [[3, 2, .04]] });
    blk(x0, z0, 1.0, 1.1, .33, .33, { aux: a0, b: .03, rc: 1 });
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) blk(x0 + sx * .18, z0 + sz * .18, 1.1, 1.56, .05, .05, { aux: a0, b: .012, j: .004 });
    for (const sx of [-1, 1]) blk(x0 + sx * .18, z0, 1.1, 1.56, .035, .14, { aux: a0, b: .01, j: .004 });
    bev(x0, 1.33, z0, .13, .21, .13, { mat: 6, b: .005, j: 0 });
    blk(x0, z0, 1.56, 1.65, .3, .3, { aux: a0, b: .025, rc: 1 });
    if (o.cap === 1) { lathe([[.56, 1.65], [.6, 1.71], [.47, 1.79], [.29, 1.93], [.14, 2.03]].map(p => [p[0], p[1], x0, z0]), 8, { aux: a0, nz: .01, cap0: a0, cap1: a0 }); lathe([[.1, 2.03], [.07, 2.07], [.1, 2.13], [.055, 2.21], [.005, 2.26]].map(p => [p[0], p[1], x0, z0]), 8, { aux: a0, cap0: a0 }); }
    else if (o.cap === 2) { const xf = p => rotp(p, [x0, 1.9, z0], { tz: 1.2, yaw2: .6, dx: .9, dz: .55 }); lathe([[.56, 1.65], [.6, 1.71], [.47, 1.79], [.29, 1.93], [.14, 2.03], [.08, 2.1], [.06, 2.2], [.005, 2.26]].map(p => [p[0], p[1], x0, z0]), 8, { aux: a0, nz: .01, cap0: a0, xf: xf, rest: .09 }); }
    mossm(x0, .2, z0 + .1, .16, .08); mossm(x0 + .1, 1.65, z0 - .1, .14, .06); grass(x0 + .35, z0 + .2, 5); };
  const drop = (x, z, tilt) => 0;
  if (!K) {
    for (let i = 0; i < 7; i++) stepRow(3.0 + .275 + i * .55, .26 + i * .17, .29, 1.22, .35 + i * .04);
    for (let i = 0; i < 6; i += 2) for (const sd of [-1, 1]) bev(sd * 1.43 + rr(-.03, .03), .26 + (i + .5) * .17 + .02, 3.0 + (i + 1) * .55, .09, .14, .56, { aux: st(3, .6), b: .035, rc: 2, tx: -.3, tz: rr(-.04, .04) });
    blk(0, 7.9, null, 1.44, 1.3, 1.02, { aux: st(3, .5), b: .05, rc: 4 }); blk(0, 8.0, 1.4, 1.54, 1.0, .75, { aux: st(0, .4), b: .035, rc: 2 });
    const zf = 8.05 - .38; blk(0, 8.05, 1.5, 2.55, .45, .38, { aux: st(0, .5), b: .03, rc: 2 });
    for (const sd of [-1, 1]) blk(sd * .335, zf - .05, 1.5, 2.3, .115, .07, { aux: st(0, .5), b: .02 }); blk(0, zf - .05, 2.3, 2.52, .45, .07, { aux: st(0, .5), b: .02, rc: 1 }); blk(0, zf - .16, 1.5, 1.6, .33, .1, { aux: st(3, .5), b: .025, rc: 1 });
    quad([.22, 1.58, zf - .001], [-.22, 1.58, zf - .001], [-.22, 2.3, zf - .001], [.22, 2.3, zf - .001], 6, 0, [[0, 0], [1, 0], [1, 1], [0, 1]]);
    for (const sd of [-1, 1]) bev(sd * .47, 2.89 - .03, 8.05, .56, .06, .56, { tz: -sd * .6, aux: st(0, .75), b: .03, rc: 2, j: .012 });
    bev(0, 3.2, 8.05, .13, .09, .62, { aux: st(0, .6), b: .03, rc: 2 });
    emit([-.47, 2.55, zf], [.47, 2.55, zf], [0, 3.13, zf], [0, 2.7, 8.05], 10, st(0, .5)); emit([-.47, 2.55, 8.43], [.47, 2.55, 8.43], [0, 3.13, 8.43], [0, 2.7, 8.05], 10, st(0, .5));
    for (const [x, z, r] of [[-.3, 7.8, .2], [.4, 8.3, .22], [-.5, 8.25, .16], [.1, 7.5, .14], [.6, 7.95, .12], [-.6, 7.7, .13]]) mossm(x, 3.06 - Math.abs(x) * 1.0, z, r, .1);
    for (let i = 0; i < 9; i++) mossm(rr(-1.1, 1.1), 1.54, 7.4 + rr(0, 1.4), rr(.1, .2), rr(.06, .12));
    toro(-2.15, 4.5, { mo: .6, cap: 2 }); toro(2.15, 4.5, { mo: .45, cap: 1 });
    blk(-.75, 2.35, null, .2, .4, .26, { aux: st(3, .6), b: .04, rc: 2 }); blk(-.75, 2.35, .2, .34, .26, .17, { aux: st(0, .55), b: .03, rc: 1 });
    for (const [x, z, h, t] of [[3.1, -1.3, .62, .06], [-3.25, .9, .5, -.1], [2.9, 3.4, .55, .12]]) blk(x, z, null, h, .1, .1, { aux: st(0, .6), b: .02, tp: .85, tz: t, tx: -t * .5, rc: 1 });
    { const pts = []; for (let i = 0; i <= 22; i++) { const t = i / 22, x = -1.42 + 2.84 * t, sag = .27 * Math.pow(Math.sin(t * 6.2832), 2) * (1 - t * .3) + .03 * Math.sin(t * 19); pts.push([x, 3.28 - sag, -.24 + .04 * Math.sin(t * 12)]); } tb(pts, .045, .045, 6, 9, 0);
      for (let k = 0; k < 7; k++) { const i = 2 + Math.floor(R() * 19), p = pts[i], l = rr(.12, .3); tb([p, [p[0] + rr(-.03, .03), p[1] - l * .5, p[2]], [p[0] + rr(-.06, .06), p[1] - l, p[2] + rr(-.03, .03)]], .022, .006, 4, 9, 0); }
      for (const i of [5, 9, 13, 17, 20]) { const p = pts[i]; let prev = [[p[0] - .045, p[1] - .05, p[2] - .03], [p[0] + .045, p[1] - .05, p[2] - .03]]; for (let s = 1; s <= 3; s++) { const dz = (s % 2 ? .035 : -.035) - .03, cur = [[p[0] - .05, p[1] - .05 - s * .12, p[2] + dz], [p[0] + .05, p[1] - .05 - s * .12, p[2] + dz]]; quad(prev[0], prev[1], cur[1], cur[0], 9, 1, [[0, 0], [1, 0], [1, 1], [0, 1]]); prev = cur; } } } }
  else {
    blk(0, 6.1, null, .28, .9, .75, { aux: st(3, .9), b: .05, rc: 4, tx: .15, tz: -.1 });
    for (let i = 0; i < 16; i++) { const a = R() * 6.28, d = rr(.1, 1.0), s = rr(.12, .34); bev(Math.cos(a) * d, .1 + rr(0, .22) * (1.2 - d * .8), 6.1 + Math.sin(a) * d * .8, s, s * rr(.5, .9), s * rr(.7, 1.2), { aux: st(i % 3 ? 0 : 1, .85), b: .03, rc: 3, tx: rr(-.5, .5), tz: rr(-.5, .5), yaw: rr(0, 3) }); }
    bev(.1, .62, 6.2, .75, .07, .6, { aux: st(0, .88), b: .035, rc: 4, tx: .22, tz: -.28, yaw: .3, ch: [[1, 1, 1, .25, .06]] });
    bev(-.95, .22, 5.6, .55, .06, .45, { aux: st(1, .8), b: .03, rc: 3, tx: .4, tz: .35, yaw: 1.1 });
    bev(.6, .3, 5.4, .1, .35, .1, { aux: st(0, .8), b: .02, rc: 2, tz: -1.1, yaw: .4 }); mossm(.2, .72, 6.1, .35, .15); mossm(-.4, .5, 6.4, .3, .12);
    { const x0 = 2.3, z0 = 3.7; blk(x0, z0, null, .16, .32, .32, { aux: st(0, .9), b: .045, rc: 4, tx: .12, tz: .15 });
      const sh = (pr, o2) => lathe(pr, 8, Object.assign({ aux: st(0, .9), nz: .02, cap0: st(1, .8), cap1: st(1, .8) }, o2));
      sh([[.115, .0, 0, 0], [.12, .3, 0, 0], [.17, .36, 0, 0], [.17, .45, 0, 0]], { xf: p => rotp(p, [0, 0, 0], { tz: 1.5, yaw2: 1.9, dx: x0 - .6, dz: z0 + .9 }), rest: .12 });
      sh([[.12, .45, 0, 0], [.115, .6, 0, 0], [.115, .75, 0, 0]], { xf: p => rotp(p, [0, 0, 0], { tz: 1.45, yaw2: 2.6, dx: x0 - 1.3, dz: z0 + 1.7 }), rest: .115 });
      bev(x0 + 1.0, .24, z0 - .7, .31, .24, .22, { aux: st(0, .9), b: .03, rc: 3, tx: .2, tz: .5, yaw: .4 }); bev(x0 + 1.05, .1, z0 - .65, .13, .2, .13, { mat: 6, b: .004, j: 0, tx: .2, tz: .5, yaw: .4, dy: -.2 });
      lathe([[.56, 1.65], [.6, 1.71], [.47, 1.79], [.29, 1.93], [.14, 2.03], [.005, 2.12]].map(p => [p[0], p[1], 0, 0]), 8, { aux: st(0, .9), nz: .02, cap0: st(1, .85), xf: p => rotp(p, [0, 1.9, 0], { tx: 1.7, yaw2: 2.2, dx: x0 - 1.6, dz: z0 - 1.5 }), rest: .08 }); mossm(x0, .2, z0, .2, .1); }
    for (let i = 0; i < 8; i++) { const a = R() * 6.28, d = rr(1.8, 4.5), s = rr(.06, .17); bev(Math.cos(a) * d, s * .6, Math.sin(a) * d * .9 + 1, s, s * .6, s * rr(.7, 1.2), { aux: st(i % 2, .85), b: .02, rc: 2, tx: rr(-.5, .5), tz: rr(-.5, .5), yaw: R() * 3 }); }
    const piece = (xa, xb, rA, rB, o2) => { const xc = (xa + xb) / 2, yc = 3.72 + LC(xc), ff = p => rotp(p, [xc, yc, 0], o2); beamX(xa, xb, KP, x => LC(x), { dy: 3.72, aux: st(0, .9), ragA: rA, ragB: rB, capAux: st(1, .8), xf: ff, ns: 3 }); };
    piece(-2.45, -2.05, .01, .09, { yaw: .6, tz: .05, dx: -2.9 - (-2.25), dy: .22 - 3.9, dz: -.3 });
    piece(-2.05, -1.72, .09, .1, { yaw: 2.3, tx: .06, dx: -2.1 - (-1.9), dy: .24 - 3.85, dz: -1.6 });
    beamX(.18, .95, NP, () => 0, { dy: 2.7, aux: st(0, .9), ragA: .1, ragB: .1, capAux: st(1, .8), xf: p => rotp(p, [.55, 2.7, 0], { yaw: -.5, tz: .08, dx: 1.9 - .55, dy: .15 - 2.7, dz: -1.9 }), ns: 3 });
    blk(2.9, -.8, null, .5, .1, .1, { aux: st(0, .9), b: .02, tp: .8, tz: .3, tx: .1, rc: 2 }); blk(-3.2, 1.7, null, .4, .1, .1, { aux: st(0, .9), b: .02, tp: .8, tz: -.35, rc: 2 });
    for (let i = 0; i < 9; i++) { const a = R() * 6.28; root((i % 2 ? 1.56 : -1.56) + Math.cos(a) * .3, Math.sin(a) * .3, Math.cos(a), Math.sin(a), rr(.8, 1.6), rr(.04, .08)); }
    for (let i = 0; i < 4; i++) root(rr(-1.2, 1.2), rr(-3.3, -2), rr(-.5, .5), rr(.5, 1), rr(.8, 1.4), rr(.04, .07)); }
  { const n = K ? 14 : 9; for (let i = 0; i < n; i++) { const x = rr(K ? -1.6 : -2.2, 2.3); mossm(x, LT(x) - .02, rr(-.08, .08), rr(.1, .22), rr(.05, .1)); } }
  for (let i = 0; i < (K ? 16 : 9); i++) { const sd = i % 2 ? 1 : -1, y = rr(.4, 3.0); const a = R() * 6.28; mossm(px(sd, y) + Math.cos(a) * rad(y) * .9, y, Math.sin(a) * rad(y) * .9, rr(.04, .09), rr(.03, .06)); }
  for (let i = 0; i < (K ? 22 : 12); i++) { const z = K ? rr(-3.4, 3.8) : rr(-3.4, 6.5), x = rr(-1.9, 1.9); mossm(x, z < 2.9 ? (z < -1.5 ? .12 : .18) : .26 + Math.max(0, z - 3) * .31, z, rr(.1, .24), rr(.05, .11)); }
  for (let i = 0; i < (K ? 26 : 18); i++) { const a = R() * 6.28, d = rr(1.5, K ? 5.2 : 6.2), gx = Math.max(-3.6, Math.min(3.6, Math.cos(a) * d)), gz = Math.sin(a) * d + (K ? 1 : 1.5); grass(gx, gz, 6); }
  return meta;
};
F.buildShrineColor = function (mat, aux, u, v) {
  const part = Math.floor(aux + 1e-6), mo = Math.min(.9, Math.max(0, aux - part)), lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  if (mat === 10) { const base = [[.5, .5, .48], [.82, .8, .72], [.35, .45, .75], [.44, .38, .3]][part] || [.5, .5, .5]; return lerp(base, [.14, .5, .08], mo / .9 * .75); }
  if (mat === 9) return [[.72, .6, .3], [.96, .96, .96], [.14, .46, .1], [.22, .15, .09]][Math.round(aux)] || [.3, .3, .3];
  if (mat === 6) return [.02, .02, .03];
  if (mat === 4) return [.3, .2, .12];
  return [.5, .5, .5];
};
})();
