(function () {
  const F = window.FOREST, { vnoise, smooth, rng } = F.noise;
  const RD = F.roads = {};
  const rad = Math.PI / 180;
  const HW = 3.25, PIECES = [];
  function piece(name, cx, cz, deg, L, o) {
    const DX = Math.cos(deg * rad), DZ = Math.sin(deg * rad), x0 = cx - DX * L / 2, z0 = cz - DZ * L / 2;
    const p = Object.assign({ name, x0, z0, DX, DZ, NX: -DZ, NZ: DX, L, tun: null, br: null, f0: 55, f1: 55, b0: 0, k0: 0, b1: 0, k1: 0, blend: 32, ditch: 0, dt: [0, 0], knots: 1, Y: [0, 0] }, o || {});
    const m = p.br ? 460 : p.tun ? 170 : 50, xa = x0, xb = x0 + DX * L, za = z0, zb = z0 + DZ * L;
    p.bb = [Math.min(xa, xb) - m, Math.max(xa, xb) + m, Math.min(za, zb) - m, Math.max(za, zb) + m]; p.bn = [Math.min(xa, xb) - 26, Math.max(xa, xb) + 26, Math.min(za, zb) - 26, Math.max(za, zb) + 26];
    PIECES.push(p); return p;
  }
  const PT = piece('T', 950, 2025, 320, 290, { tun: [70, 220], b0: 60, k0: .002, b1: 60, k1: -.002, tar: [64, 226] });
  const PV = piece('V', 2750, 2025, 40, 320, { br: [60, 260], f0: 50, f1: 50, b0: 50, k0: -.002, b1: 50, k1: .002, tar: [100, 222] });
  const C = piece('C', 14, 111.5, 90, 215, { f0: 10, f1: 32, b1: 65, k1: -.0026, blend: 15, ditch: -1, dt: [25, 188], knots: 6 });
  const PM = piece('M', 1630, 1654, 350, 130, { f0: 45, f1: 45, knots: 3, blend: 20, tar: [-99, -98] });
  const PR = piece('R', 764, 872, 335, 520, { rep: true, f0: 24, f1: 6, b0: 160, k0: .0005, blend: 15, knots: 8, tar: [22, 516] });
  const REP = { rep: true, f0: 24, f1: 6, b0: 160, k0: .0005, blend: 15, knots: 8, tar: [22, 516] }; piece('RB', 369, 1087, 173, 520, REP); piece('RC', 1309, 633, 288, 520, REP);
  const tarK = (p, t) => { const k = smooth(0, p.f0, t) * smooth(p.L, p.L - p.f1, t); return p.tar ? k * (.24 + .76 * smooth(p.tar[0] - 10, p.tar[0] + 6, t) * smooth(p.tar[1] + 10, p.tar[1] - 6, t)) : k; };
  const aprK = (p, t) => { const e = p.br || (p.tun ? [p.tun[0] - 1.2, p.tun[1] + 1.2] : null); if (!e) return 0; return smooth(14, 3, t < e[0] ? e[0] - t : t > e[1] ? t - e[1] : 0); };
  const bedDrop = (p, t) => .3 - .26 * aprK(p, t);
  const roadLift = (p, t) => .06 + .26 * smooth(.3, .75, tarK(p, t)) * (1 - aprK(p, t));
  const tarLen = p => { let n = 0; for (let t = .5; t < p.L; t += 1) if (tarK(p, t) >= .5) n++; return n; };
  const HITCH = { card: 150, carStart: 122, crash: 362, end: 506 };
  const off = (p, t) => t < p.b0 ? p.k0 * (p.b0 - t) * (p.b0 - t) : t > p.L - p.b1 ? p.k1 * (t - p.L + p.b1) * (t - p.L + p.b1) : 0;
  const cen = (p, t) => { const o = off(p, t); return [p.x0 + p.DX * t + p.NX * o, p.z0 + p.DZ * t + p.NZ * o]; };
  const OLD = (() => { const pts = [[560, 2362], [700, 2245]], A = 1225, ox = 1843.5, oz = 1922 + A * Math.cos(40 * rad);
    pts.push([843.6, 2123.7], [1056.4, 1926.3]); for (let a = -36; a <= 36; a += 4) pts.push([ox + A * Math.sin(a * rad), oz - A * Math.cos(a * rad)]);
    pts.push([2630.6, 1918.3], [2869.4, 2131.7], [2884, 2170], [2882, 2240], [2880, 2350], [2876, 2480], [2880, 2600], [2905, 2685], [2955, 2716], [3018, 2718], [3110, 2779], [3424, 3042]); return pts; })();
  RD.oldRoad = OLD;
  const SITES = [{ name: 'hut', x: 1742, z: 2322, r: 7.5, y: 0 }];
  let ready = false;
  const deckOf = (p, t) => { const n = p.Y.length - 1, u = Math.max(0, Math.min(n - 1e-6, t / p.L * n)), i = u | 0; return p.Y[i] + (p.Y[i + 1] - p.Y[i]) * (u - i); };
  let ft = 0, fq = 0;
  const frame = (p, x, z) => { const dx = x - p.x0, dz = z - p.z0; ft = dx * p.DX + dz * p.DZ; fq = dx * p.NX + dz * p.NZ - off(p, ft); };
  const PP = (p, t, q, h) => { const o = q + off(p, t); return [p.x0 + p.DX * t + p.NX * o, deckOf(p, t) + h, p.z0 + p.DZ * t + p.NZ * o]; };
  const mkG = (x, z, px, pz) => { const l = Math.hypot(px, pz); return { x, z, px: px / l, pz: pz / l, gx: -pz / l, gz: px / l, y: 0 }; };
  const GUL = [mkG(522.5, 231.5, .857, -.515), mkG(1550, 2250, .9, .44)];
  const SHR = [{ x: 1100, z: 650, yaw: 2.3, r: 8, kind: 0, y: 0 }, { x: 3760, z: 3000, yaw: .7, r: 6, kind: 1, y: 0 }];
  const DITCH = /[?&]crash=ditch/.test((typeof location !== 'undefined' && location && location.search) || ''), CT = DITCH ? null : [474, 636];
  const CARS = [DITCH ? { name: 'crash', x: 0, z: 0, yaw: 1.13, wreck: false, sink: 0, tx: 0, tz: 0, r: 3.4, t: 97, q: -7.45 } : { name: 'crash', x: 0, z: 0, yaw: -.75, wreck: false, crash: true, sink: .05, tx: 0, tz: 0, r: 3.4, t: 97, q: -7.45 }, { name: 'wreck', x: 2280, z: 970, yaw: .36, wreck: true, sink: .2, tx: .03, tz: -.06, r: 3.6 }];
  if (DITCH) { const c = cen(C, CARS[0].t); CARS[0].x = c[0] + C.NX * CARS[0].q; CARS[0].z = c[1] + C.NZ * CARS[0].q; }
  else { const c0 = CARS[0], cy = Math.cos(c0.yaw), sy = Math.sin(c0.yaw); c0.x = CT[0] - (cy * 1.52 - sy * .12); c0.z = CT[1] - (sy * 1.52 + cy * .12); }
  RD.crashTree = CT;
  function init() {
    if (ready) return; ready = true; const nat = F.natH;
    for (const p of PIECES) { p.Y = []; for (let i = 0; i <= p.knots; i++) { const t = p.L * i / p.knots; let s = 0, n = 0; for (const d of p.knots > 1 ? [-12, 0, 12] : [0]) { const c = cen(p, Math.max(0, Math.min(p.L, t + d))); s += nat(c[0], c[1]); n++; } p.Y.push(s / n); } }
    for (const g of GUL) g.y = Math.max(nat(g.x - g.px * 5, g.z - g.pz * 5), nat(g.x + g.px * 5, g.z + g.pz * 5)) + .12;
    for (const s of SHR) s.y = nat(s.x, s.z);
    for (const s of SITES) s.y = nat(s.x, s.z);
  }
  RD.landDelta = function (x, z, h) {
    if (!ready) init();
    h = F.edge.delta(x, z, h);
    for (const p of PIECES) { const b = p.bb; if (x < b[0] || x > b[1] || z < b[2] || z > b[3]) continue;
      frame(p, x, z); const t = ft, a = Math.abs(fq), L = p.L;
      if (t > -40 && t < L + 40 && a < 430) {
        const endK = smooth(0, p.f0 * .9, t) * smooth(L, L - p.f1 * .9, t), dk = deckOf(p, t), dep = p.tun ? Math.min(t - p.tun[0], p.tun[1] - t) : -1e9;
        if (dep < 0) h += (dk - bedDrop(p, t) - h) * smooth(p.blend, p.rep ? 7.2 : 5.5, a) * endK;
        if (p.ditch && fq * p.ditch > 0) h -= .85 * smooth(4.4, 6.5, a) * smooth(11.2, 8.5, a) * smooth(p.dt[0], p.dt[0] + 15, t) * smooth(p.dt[1], p.dt[1] - 15, t);
        if (p.tun && dep > -60 && a < 140) {
          const lat = smooth(125, 45, a), bump = 1.5 * vnoise(x / 17 + 3, z / 17);
          if (dep >= 0) { const top = dk + 9.4 + 8 * smooth(0, 45, dep) + bump * smooth(0, 20, dep); if (top > h) h += (top - h) * lat; }
          else { const wall = dk - .3 + Math.min(9.7, Math.max(0, (a - 5.5) * 1.5)) * smooth(45, 0, -dep); if (wall > h) h += (wall - h) * lat * smooth(60, 45, -dep); }
        }
        if (p.br && t > p.br[0] && t < p.br[1]) h -= 42 * smooth(0, 55, t - p.br[0]) * smooth(0, 55, p.br[1] - t) * smooth(430, 200, a);
      }
    }
    for (const g of GUL) { const dx = x - g.x, dz = z - g.z; if (Math.abs(dx) > 70 || Math.abs(dz) > 70) continue;
      const u = dx * g.gx + dz * g.gz, v = dx * g.px + dz * g.pz, w = v + 2.2 * vnoise(u / 9, 7.7); h -= 2.7 * smooth(62, 28, Math.abs(u)) * smooth(4.6, 1.1, Math.abs(w)); }
    for (const s of SHR) { const dx = x - s.x, dz = z - s.z; if (Math.abs(dx) > 16 || Math.abs(dz) > 16) continue; const d = Math.hypot(dx, dz); if (d < 15) h += (s.y - h) * smooth(15, 7, d) * .9; }
    for (const s of SITES) { const dx = x - s.x, dz = z - s.z; if (Math.abs(dx) > 14 || Math.abs(dz) > 14) continue; const d = Math.hypot(dx, dz); if (d < 13) h += (s.y - h) * smooth(13, 6, d) * .85; }
    return h;
  };
  RD.blocked = function (x, z, m) {
    if (!ready) init(); m = m || 0;
    if (F.edge.out(x, z, m)) return true;
    for (const p of PIECES) { const b = p.bn; if (x < b[0] || x > b[1] || z < b[2] || z > b[3]) continue;
      frame(p, x, z); const t = ft, a = Math.abs(fq), L = p.L;
      if (p.rep && a < 8 + m && t > 15 && t < L) return true;
      if (t > -5 && t < L + 5) {
        const dep = p.tun ? Math.min(t - p.tun[0], p.tun[1] - t) : -1e9;
        if (dep > 4) {   }
        else if (dep > -3) { if (a < 12.5 + m) return true; }
        else if (a < (p.br && t > p.br[0] - 6 && t < p.br[1] + 6 ? 7.4 : 1.2 + 5.6 * smooth(0, p.f0 * 1.3, t) * smooth(L, L - p.f1 * 1.3, t)) + m) return true;
      }
    }
    for (const g of GUL) { const dx = x - g.x, dz = z - g.z; if (Math.abs(dx) > 9 || Math.abs(dz) > 9) continue; if (Math.abs(dx * g.px + dz * g.pz) < 6.1 + m && Math.abs(dx * g.gx + dz * g.gz) < (m < 0 ? 1.5 : 2.2)) return true; }
    for (const s of SHR) { const dx = x - s.x, dz = z - s.z; if (Math.abs(dx) > 14 || Math.abs(dz) > 14) continue; if (Math.hypot(dx, dz) < s.r + m) return true; const c = Math.cos(s.yaw), sn = Math.sin(s.yaw), lz = -dx * sn + dz * c, lx = dx * c + dz * sn; if (lz > 0 && lz < 10.5 + m && Math.abs(lx) < 3.6 + m) return true; }
    for (const c of CARS) if (Math.abs(x - c.x) < 5 && Math.abs(z - c.z) < 5 && Math.hypot(x - c.x, z - c.z) < c.r + m) return true;
    for (const s of SITES) if (Math.abs(x - s.x) < 12 && Math.abs(z - s.z) < 12 && Math.hypot(x - s.x, z - s.z) < s.r + Math.min(m, 4)) return true;
    if (x > 520 && x < 3140 && z > 1560 && z < 2800) for (const q of posts()) if (Math.abs(x - q.x) < 2.2 && Math.abs(z - q.z) < 2.2) return true;
    return false;
  };
  RD.openT = function (x, z) {
    let T = 0;
    for (const p of PIECES) { const b = p.bn; if (x < b[0] || x > b[1] || z < b[2] || z > b[3]) continue;
      frame(p, x, z); const t = ft, a = Math.abs(fq), L = p.L;
      if (t > 0 && t < L && a < 11) { const dep = p.tun ? Math.min(t - p.tun[0], p.tun[1] - t) : -1e9;
        if (p.br && t > p.br[0] - 10 && t < p.br[1] + 10) T = Math.max(T, smooth(11, 7, a));
        else if (dep < 2) T = Math.max(T, .9 * smooth(7.5, 3.2, a) * smooth(0, p.f0 * 1.25, t) * smooth(L, L - p.f1 * 1.25, t) * (.35 + .65 * smooth(-.3, .35, vnoise(x / 11 + 5, z / 11)))); }
    }
    const s = SHR[0], d = Math.hypot(x - s.x, z - s.z); if (d < 9) T = Math.max(T, .92 * smooth(8.5, 4, d + 1.5 * vnoise(x / 3, z / 3)));
    for (const h of SITES) { const dh = Math.hypot(x - h.x, z - h.z); if (dh < 10) T = Math.max(T, .8 * smooth(9.5, 4.5, dh + 1.5 * vnoise(x / 3, z / 3))); }
    return T;
  };
  RD.keepClear = function (x, z) {
    for (const p of PIECES) { const b = p.bn; if (x > b[0] - 110 && x < b[1] + 110 && z > b[2] - 110 && z < b[3] + 110) return true; }
    for (const s of SHR) if (Math.abs(x - s.x) < 90 && Math.abs(z - s.z) < 90) return true;
    for (const c of CARS) { if (c.kx === undefined) { c.kx = c.x; c.kz = c.z; } if (Math.abs(x - c.kx) < 70 && Math.abs(z - c.kz) < 70) return true; }
    for (const g of GUL) if (Math.abs(x - g.x) < 110 && Math.abs(z - g.z) < 110) return true;
    for (const s of SITES) if (Math.abs(x - s.x) < 70 && Math.abs(z - s.z) < 70) return true;
    return false;
  };
  const TR = [];
  function track(pts, kind, fin, fout, wob) {
    const out = []; let px = null;
    for (let i = 0; i < pts.length - 1; i++) { const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
      const n = Math.max(2, Math.ceil(Math.hypot(p2[0] - p1[0], p2[1] - p1[1]) / 6));
      for (let k = 0; k < n; k++) { const t = k / n, t2 = t * t, t3 = t2 * t, f = (a, b, c, d) => .5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3);
        out.push([f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1])]); } }
    out.push(pts[pts.length - 1].slice());
    let L = 0; const cum = [0]; for (let i = 1; i < out.length; i++) { L += Math.hypot(out[i][0] - out[i - 1][0], out[i][1] - out[i - 1][1]); cum.push(L); }
    out.forEach((p, i) => { const e = Math.min(1, cum[i] / 25, (L - cum[i]) / 25), w = wob === undefined ? 4 : wob; p[0] += w * e * vnoise(p[0] / 40, p[1] / 40 + 50); p[1] += w * e * vnoise(p[0] / 40 + 30, p[1] / 40); });
    const seg = []; let bb = [1e9, -1e9, 1e9, -1e9];
    for (let i = 0; i < out.length - 1; i++) { const wa = Math.min(1, fin ? cum[i] / fin : 1, fout ? (L - cum[i]) / fout : 1), wb = Math.min(1, fin ? cum[i + 1] / fin : 1, fout ? (L - cum[i + 1]) / fout : 1);
      seg.push([out[i][0], out[i][1], out[i + 1][0], out[i + 1][1], Math.max(0, wa), Math.max(0, wb)]); bb = [Math.min(bb[0], out[i][0], out[i + 1][0]), Math.max(bb[1], out[i][0], out[i + 1][0]), Math.min(bb[2], out[i][1], out[i + 1][1]), Math.max(bb[3], out[i][1], out[i + 1][1])]; }
    TR.push({ seg, bb, kind, len: L, a: out[0], b: out[out.length - 1] });
  }
  { const g = GUL[0]; track([[402, 348], [440, 292], [486, 255], [g.x - g.px * 5.2, g.z - g.pz * 5.2]], 1, 30, 0, 2.5); track([[g.x + g.px * 5.2, g.z + g.pz * 5.2], [560, 211], [606, 192], [660, 186]], 1, 0, 60, 2.5); }
  track([[640, 2296], [700, 2245], [765, 2190]], 0, 70, 70, 2);
  track([[1308, 1757], [1232, 1798], [1160, 1845]], 0, 60, 70, 2);
  track([[2418, 1778], [2492, 1821], [2552, 1861]], 0, 70, 70, 2);
  track([[2883, 2232], [2881, 2300], [2879, 2385]], 0, 60, 80, 2);
  track([[1235, 1797], [1200, 1730], [1150, 1650], [1118, 1590]], 0, 0, 80);
  track([[1040, 1345], [1030, 1250], [1048, 1150]], 0, 70, 80);
  track([[1066, 1000], [1075, 905], [1100, 815], [1150, 748]], 0, 70, 40);
  track([[1150, 748], [1136, 700], [1118, 668], [1106.5, 656]], 1, 0, 6, 2);
  track([[1640, 1640], [1600, 1565], [1568, 1480]], 0, 0, 80);
  track([[1545, 1235], [1575, 1120], [1640, 1010], [1700, 950]], 0, 70, 80);
  track([[1935, 742], [2010, 790], [2085, 850]], 0, 70, 70);
  track([[2160, 910], [2240, 958], [2272, 967]], 0, 80, 14);
  { const g = GUL[1], h = SITES[0]; track([[1612, 1672], [1585, 1760], [1548, 1850]], 1, 0, 60, 2.5);
    track([[1495, 2050], [1470, 2140], [g.x - g.px * 95, g.z - g.pz * 95 + 22], [g.x - g.px * 50, g.z - g.pz * 50 + 8], [g.x - g.px * 5.2, g.z - g.pz * 5.2]], 1, 50, 0, 2.5);
    track([[g.x + g.px * 5.2, g.z + g.pz * 5.2], [g.x + g.px * 45, g.z + g.pz * 45 - 6], [g.x + g.px * 90, g.z + g.pz * 90 - 20], [1690, 2296], [h.x - 6, h.z - 2]], 1, 0, 5, 2.5); }
  track([[226, 364], [300, 452], [385, 545], [452, 616]], 1, 40, 4, 2.5); track([[500, 668], [560, 745], [620, 828], [668, 890]], 1, 40, 8, 2); track([[1017, 750], [1050, 712], [1086, 676]], 1, 0, 20, 2);
  track([[3432, 3044], [3490, 3050], [3548, 3040]], 1, 0, 50, 2.5);
  track([[3640, 3024], [3700, 3008], [3738, 2996], [3754, 2990]], 1, 50, 6, 2.5);
  { const E = F.edge, along = (side, a0, a1, off) => { const pts = []; for (let a = a0; a <= a1 + 1; a += 30) pts.push(E.pt0(side, a, off)); track(pts, 1, 40, 40, 1.2); TR[TR.length - 1].edge = true; };
    along('N', 600, 840, -7); along('N', 1330, 1570, -6.5); along('N', 2560, 2860, -7); along('N', 3400, 3700, -7); along('W', 700, 970, -7); along('W', 1640, 1910, -6.5); along('W', 2900, 3200, -7);
    along('E', 600, 900, -13); along('E', 2000, 2360, -13); along('E', 1300, 1600, -13); along('S', 500, 800, -13); along('S', 1960, 2440, -12.5);
    const Pm = E.PASS; track([[Pm.a[0] - 150, Pm.a[1] - 120], [Pm.a[0] - 70, Pm.a[1] - 60], Pm.a, [(Pm.a[0] + Pm.m[0]) / 2, (Pm.a[1] + Pm.m[1]) / 2], Pm.m, [(Pm.m[0] + Pm.b[0]) / 2, (Pm.m[1] + Pm.b[1]) / 2], [Pm.b[0] - 20, Pm.b[1] - 20]], 0, 90, 12, 0); TR[TR.length - 1].edge = true; }
  let POSTS = null;
  function posts() { if (POSTS) return POSTS; if (!ready) init(); const RP = rng(8128), out = []; let carry = 20; const onPiece = (x, z) => PIECES.some(p => { frame(p, x, z); return ft > -8 && ft < p.L + 8 && Math.abs(fq) < 14; });
    for (let i = 0; i < OLD.length - 1; i++) { const a = OLD[i], b = OLD[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]), dx = (b[0] - a[0]) / L, dz = (b[1] - a[1]) / L;
      for (; carry < L; carry += 25 + RP() * 11) { const side = RP() < .5 ? -1 : 1, x = a[0] + dx * carry - dz * side * (4.3 + RP() * .6), z = a[1] + dz * carry + dx * side * (4.3 + RP() * .6), u = RP(), l1 = RP() - .5, l2 = RP() - .5;
        if (u < .25 || onPiece(x, z) || RD.trackD(x, z) < 2.5) continue; out.push({ x, z, dx, dz, l1, l2, down: u > .84 }); }
      carry -= L; }
    POSTS = out; return out; }
  RD.posts = posts;
  RD.tq = 0; RD.tw = 0; RD.tk = 0;
  RD.trackD = function (x, z) {
    let best = 99;
    for (const T of TR) { const b = T.bb; if (x < b[0] - 16 || x > b[1] + 16 || z < b[2] - 16 || z > b[3] + 16) continue;
      for (const s of T.seg) { const dx = s[2] - s[0], dz = s[3] - s[1], L2 = dx * dx + dz * dz || 1; let t = ((x - s[0]) * dx + (z - s[1]) * dz) / L2; t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ex = x - s[0] - t * dx, ez = z - s[1] - t * dz, d = Math.hypot(ex, ez), w = s[4] + (s[5] - s[4]) * t, e = d + (1 - w) * 7 + (T.kind ? 1.8 : 0);
        if (e < best) { best = e; RD.tq = (dx * ez - dz * ex) < 0 ? -d : d; RD.tw = w; RD.tk = T.kind; } } }
    return best;
  };
  const DECKS = [], TUN = PT.tun, BR = PV.br, slT = () => (PT.Y[1] - PT.Y[0]) / PT.L, slV = () => (PV.Y[1] - PV.Y[0]) / PV.L;
  function initDecks() { if (DECKS.length) return; init();
    const a = PP(PT, TUN[0] - 1.2, 0, 0), b = PP(PV, BR[0], 0, 0);
    DECKS.push({ x: a[0], z: a[2], dx: PT.DX, dz: PT.DZ, L: TUN[1] - TUN[0] + 2.4, hw: 3.9, y0: a[1], sl: slT(), over: false, name: 'tunnel' });
    DECKS.push({ x: b[0], z: b[2], dx: PV.DX, dz: PV.DZ, L: BR[1] - BR[0], hw: 4.85, y0: b[1], sl: slV(), over: true, name: 'viaduct' });
    for (const g of GUL) DECKS.push({ x: g.x - g.px * 5, z: g.z - g.pz * 5, dx: g.px, dz: g.pz, L: 10, hw: .78, y0: g.y, sl: 0, over: true, name: 'footbridge' });
  }
  RD.walk = function (x, z, yPrev, prefer, terrainY) {
    initDecks(); RD.onDeck = null;
    for (const d of DECKS) { const ex = x - d.x, ez = z - d.z, s = ex * d.dx + ez * d.dz; if (s < 0 || s > d.L) continue; const q = ex * -d.dz + ez * d.dx; if (Math.abs(q) > d.hw + .5) continue;
      const y = d.y0 + d.sl * s; if (yPrev === undefined ? (d.over || prefer) : Math.abs(yPrev - y) < 2.2) { RD.onDeck = d; RD.deckQ = q; return y; } }
    return terrainY;
  };
  RD.clamp = function (S) { const d = RD.onDeck; if (!d) return; const ex = S.x - d.x, ez = S.z - d.z, q = ex * -d.dz + ez * d.dx, lim = d.hw - .35; if (Math.abs(q) > lim) { const k = (q > 0 ? lim : -lim) - q; S.x += -d.dz * k; S.z += d.dx * k; } };
  RD.tunDepth = function (x, y, z) { if (!ready) init(); if (Math.abs(x - 950) > 200 || Math.abs(z - 2025) > 200) return 0; frame(PT, x, z); const dep = Math.min(ft - (TUN[0] - 1.2), TUN[1] + 1.2 - ft); return dep > 0 && Math.abs(fq) < 4.7 && y < deckOf(PT, ft) + 7.3 && y > deckOf(PT, ft) - 1.5 ? dep : 0; };
  RD.bridgeK = function (x, z) { if (!ready) init(); if (Math.abs(x - 2750) > 260 || Math.abs(z - 2025) > 260) return 0; frame(PV, x, z); return Math.abs(fq) < 40 ? smooth(BR[0] - 40, BR[0] + 30, ft) * smooth(BR[1] + 40, BR[1] - 30, ft) : 0; };
  RD.tunSees = function (ct, cq, x, z) { frame(PT, x, z); const a0 = TUN[0] - 1.2, a1 = TUN[1] + 1.2; if (ft > a0 - 1 && ft < a1 + 1) return false;
    const beyond = ft < a0 ? a0 - ft : ft - a1, inside = ft < a0 ? ct - a0 : a1 - ct; return Math.abs(fq) < 6 + 9.5 * beyond / Math.max(inside, 2); };
  RD.nearPortal = (x, z) => { if (!ready) init(); if (Math.abs(x - 950) > 220 || Math.abs(z - 2025) > 220) return false; frame(PT, x, z); const dep = Math.min(ft - TUN[0], TUN[1] - ft); return dep < 4 && dep > -55 && Math.abs(fq) < 24; };
  RD.frameOf = (x, z) => { frame(PT, x, z); return [ft, fq]; };
  RD.lmk = (x, z) => Math.hypot(x - 950, z - 2025) < 700 || Math.hypot(x - 2750, z - 2025) < 900;
  RD.buildMesh = function (H) {
    init(); initDecks();
    const V = [], I = [], chunks = []; let M = null, c0 = 0;
    const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], addv = (a, b, s) => [a[0] + b[0] * s, a[1] + b[1] * s, a[2] + b[2] * s];
    const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    const nrm = a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
    const tp = p => M ? [M.o[0] + M.X[0] * p[0] + M.Y[0] * p[1] + M.Z[0] * p[2], M.o[1] + M.X[1] * p[0] + M.Y[1] * p[1] + M.Z[1] * p[2], M.o[2] + M.X[2] * p[0] + M.Y[2] * p[1] + M.Z[2] * p[2]] : p;
    const vtx = (p, n, u, v, mat, aux) => { const q = tp(p); V.push(q[0], q[1], q[2], n[0], n[1], n[2], u, v, mat, aux || 0); return V.length / 10 - 1; };
    const fnorm = (a, b, d) => nrm(cross(sub(tp(b), tp(a)), sub(tp(d), tp(a))));
    const tri = (a, b, c, mat, aux, uv) => { const n = fnorm(a, b, c), q = uv || [[0, 0], [1, 0], [0, 1]]; I.push(vtx(a, n, q[0][0], q[0][1], mat, aux), vtx(b, n, q[1][0], q[1][1], mat, aux), vtx(c, n, q[2][0], q[2][1], mat, aux)); };
    const quad = (a, b, c, d, mat, aux, uv) => { const n = fnorm(a, b, d), lu = Math.hypot(...sub(b, a)), lv = Math.hypot(...sub(d, a)), q = uv || [[0, 0], [lu, 0], [lu, lv], [0, lv]];
      const i0 = vtx(a, n, q[0][0], q[0][1], mat, aux), i1 = vtx(b, n, q[1][0], q[1][1], mat, aux), i2 = vtx(c, n, q[2][0], q[2][1], mat, aux), i3 = vtx(d, n, q[3][0], q[3][1], mat, aux); I.push(i0, i1, i2, i0, i2, i3); };
    const box = (c, ax, ay, az, mat, aux, uo) => { const s = (i, j, k) => [c[0] + ax[0] * i + ay[0] * j + az[0] * k, c[1] + ax[1] * i + ay[1] * j + az[1] * k, c[2] + ax[2] * i + ay[2] * j + az[2] * k], o = uo || 0;
      const lx = 2 * Math.hypot(...ax), ly = 2 * Math.hypot(...ay), lz = 2 * Math.hypot(...az), f = (a, b, cc, d, lu, lv) => quad(a, b, cc, d, mat, aux, [[o, 0], [o + lu, 0], [o + lu, lv], [o, lv]]);
      f(s(-1, -1, 1), s(1, -1, 1), s(1, 1, 1), s(-1, 1, 1), lx, ly); f(s(1, -1, -1), s(-1, -1, -1), s(-1, 1, -1), s(1, 1, -1), lx, ly);
      f(s(1, -1, 1), s(1, -1, -1), s(1, 1, -1), s(1, 1, 1), lz, ly); f(s(-1, -1, -1), s(-1, -1, 1), s(-1, 1, 1), s(-1, 1, -1), lz, ly);
      f(s(-1, 1, 1), s(1, 1, 1), s(1, 1, -1), s(-1, 1, -1), lx, lz); f(s(-1, -1, -1), s(1, -1, -1), s(1, -1, 1), s(-1, -1, 1), lx, lz); };
    const loft = (rings, mat, aux, uvf) => { const base = V.length / 10, nr = rings.length, np = rings[0].length; let cu = 0;
      for (let i = 0; i < nr; i++) { if (i) cu += Math.hypot(...sub(rings[i][0], rings[i - 1][0])); let cv = 0;
        for (let j = 0; j < np; j++) { if (j) cv += Math.hypot(...sub(rings[i][j], rings[i][j - 1])); const uv = uvf ? uvf(i, j, rings[i][j]) : [cu, cv]; vtx(rings[i][j], [0, 0, 0], uv[0], uv[1], mat, typeof aux === 'function' ? aux(i, j) : aux); } }
      for (let i = 0; i < nr - 1; i++) for (let j = 0; j < np - 1; j++) { const a = base + i * np + j, b = a + 1, c = a + np + 1, d = a + np; I.push(a, b, c, a, c, d);
        const pa = [V[a * 10], V[a * 10 + 1], V[a * 10 + 2]], pb = [V[b * 10], V[b * 10 + 1], V[b * 10 + 2]], pd = [V[d * 10], V[d * 10 + 1], V[d * 10 + 2]], pc = [V[c * 10], V[c * 10 + 1], V[c * 10 + 2]];
        const n = addv(cross(sub(pb, pa), sub(pd, pa)), cross(sub(pd, pc), sub(pb, pc)), 1); for (const k of [a, b, c, d]) { V[k * 10 + 3] += n[0]; V[k * 10 + 4] += n[1]; V[k * 10 + 5] += n[2]; } }
      for (let k = base; k < V.length / 10; k++) { const n = nrm([V[k * 10 + 3], V[k * 10 + 4], V[k * 10 + 5]]); V[k * 10 + 3] = n[0]; V[k * 10 + 4] = n[1]; V[k * 10 + 5] = n[2]; } };
    const tube = (pts, r0, r1, sides, mat, aux) => { const rings = [];
      for (let i = 0; i < pts.length; i++) { const tg = nrm(sub(pts[Math.min(pts.length - 1, i + 1)], pts[Math.max(0, i - 1)])), up = Math.abs(tg[1]) > .9 ? [1, 0, 0] : [0, 1, 0], e1 = nrm(cross(tg, up)), e2 = cross(e1, tg), r = r0 + (r1 - r0) * i / (pts.length - 1), ring = [];
        for (let j = 0; j <= sides; j++) { const a = j / sides * 6.2832; ring.push(addv(addv(pts[i], e1, Math.cos(a) * r), e2, Math.sin(a) * r)); } rings.push(ring); }
      loft(rings, mat, aux); };
    const endChunk = name => { if (I.length === c0) return; let bx = [1e9, -1e9, 1e9, -1e9, 1e9, -1e9];
      for (let k = c0; k < I.length; k++) { const i = I[k] * 10; bx = [Math.min(bx[0], V[i]), Math.max(bx[1], V[i]), Math.min(bx[2], V[i + 1]), Math.max(bx[3], V[i + 1]), Math.min(bx[4], V[i + 2]), Math.max(bx[5], V[i + 2])]; }
      chunks.push({ start: c0, count: I.length - c0, c: [(bx[0] + bx[1]) / 2, (bx[2] + bx[3]) / 2, (bx[4] + bx[5]) / 2], r: Math.hypot(bx[1] - bx[0], bx[3] - bx[2], bx[5] - bx[4]) / 2, name }); c0 = I.length; };
    const local = (x, y, z, yaw, tiltX, tiltZ) => { const c = Math.cos(yaw), s = Math.sin(yaw); let X = [c, 0, s], Y = [0, 1, 0], Z = [-s, 0, c];
      if (tiltX || tiltZ) { const a = tiltX || 0, b = tiltZ || 0; Y = nrm([X[0] * a + Z[0] * b, 1, X[2] * a + Z[2] * b]); X = nrm(cross(Y, Z)); Z = cross(X, Y); }
      M = { o: [x, y, z], X, Y, Z }; };
    const R = rng(60606);
    const buildPiece = p => { const P = (t, q, h) => PP(p, t, q, h), deck = t => deckOf(p, t), DX = p.DX, DZ = p.DZ, NX = p.NX, NZ = p.NZ, LEN = p.L, TUN = p.tun || [-1e9, -1e9], BR = p.br || [-1e9, -1e9];
    const inTun = t => t > TUN[0] - 1.3 && t < TUN[1] + 1.3, inBr = t => t >= BR[0] && t <= BR[1];
    const follow = p !== C, fadeAt = tt => follow && (tt < p.f0 * .9 || tt > LEN - p.f1 * .9), QS4 = [-5, -HW, HW, 5], QS7 = [-5, -HW, -HW / 2, 0, HW / 2, HW, 5];
    const gnd = (tt, q) => { const c = P(tt, q, 0); return H(c[0], c[2]); };
    const rowAt = (tt, fine) => { const k = tarK(p, tt), hard = inTun(tt) || inBr(tt), up = [0, 1, 0], qs = fine ? QS7 : QS4;
      if (hard || !follow) { const o = hard ? HW : 5.0; return qs.map(q => { const e = Math.abs(q) > HW + .01, qq = e ? Math.sign(q) * o : q; return vtx(P(tt, qq, e && !hard ? -.42 : .02), up, qq, tt, 0, k); }); }
      const lift = roadLift(p, tt), full = !fadeAt(tt), yl = gnd(tt, -HW) + lift, yr = gnd(tt, HW) + lift;
      return qs.map(q => { const c = P(tt, q, 0), e = Math.abs(q) > HW + .01; let y = q === -HW ? yl : q === HW ? yr : e ? (q < 0 ? yl : yr) - .44 : H(c[0], c[2]) + lift; if (e && !full) y = Math.min(y, H(c[0], c[2]) - .12); return vtx([c[0], y, c[2]], up, q, tt, 0, k); }); };
    for (let t = 0; t < LEN; t += 5) {
      const fine = fadeAt(t) || fadeAt(t + 5), n = fine ? 5 : 1;
      for (let s = 0; s < n; s++) { const a = rowAt(t + 5 * s / n, fine), b = rowAt(t + 5 * (s + 1) / n, fine); for (let j = 0; j < a.length - 1; j++) I.push(a[j], b[j], b[j + 1], a[j], b[j + 1], a[j + 1]); }
      if ((t + 5) % 50 === 0) endChunk('road');
    }
    endChunk('road');
    const rail = (t0, t1, side) => { const P = follow ? (t, q, h) => { const c = PP(p, t, q, 0); return [c[0], H(c[0], c[2]) + roadLift(p, t) - .02 + h, c[2]]; } : (t, q, h) => PP(p, t, q, h);
      for (let t = t0; t < t1; t += 4) { if (R() < .14) continue; const q = side * 4.05, e = Math.min(t + 4, t1);
        const prof = [[.76, 0], [.69, .05], [.61, 0], [.53, .05], [.46, 0]], sag = R() < .2 ? -.12 * R() : 0;
        for (let k = 0; k < 4; k++) quad(P(t, q - side * prof[k][1], prof[k][0]), P(e, q - side * prof[k][1], prof[k][0] + sag), P(e, q - side * prof[k + 1][1], prof[k + 1][0] + sag), P(t, q - side * prof[k + 1][1], prof[k + 1][0]), 3, 0, [[t, k * .08], [e, k * .08], [e, k * .08 + .08], [t, k * .08 + .08]]);
        const c = P(t + .1, q + side * .06, .2); box(c, [DX * .04, 0, DZ * .04], [0, .58, 0], [NX * .06, 0, NZ * .06], 3, 0); } };
    for (const s of [-1, 1]) { if (p.tun) { rail(TUN[0] - 34, TUN[0] - 2, s); rail(TUN[1] + 2, TUN[1] + 34, s); } if (p.br) { rail(BR[0] - 40, BR[0], s); rail(BR[1], BR[1] + 40, s); } if (p === C && s < 0) { rail(52, 84, s); rail(112, 148, s); } if (p === PM && s > 0) rail(46, 86, s);    endChunk('rails'); }
    if (p.tun) { const HWT = 4.0, WALL = 2.4, sec = [];
      sec.push([-HWT, 0]); for (let k = 0; k <= 12; k++) { const a = Math.PI * (1 - k / 12); sec.push([Math.cos(a) * HWT, WALL + Math.sin(a) * HWT]); } sec.push([HWT, 0]);
      const arc = [0]; for (let k = 1; k < sec.length; k++) arc.push(arc[k - 1] + Math.hypot(sec[k][0] - sec[k - 1][0], sec[k][1] - sec[k - 1][1]));
      const t0 = TUN[0] - 1.2, t1 = TUN[1] + 1.2;
      for (let t = t0; t < t1 - .01; t += 5.08) { const e = Math.min(t1, t + 5.08), ring = tt => sec.map(([q, y]) => P(tt, q, y));
        loft([ring(t), ring(e)], 2, 0, (i, j) => [arc[j], i ? e : t]);
        for (const s of [-1, 1]) { quad(P(t, s * HW, .02), P(e, s * HW, .02), P(e, s * HW, .2), P(t, s * HW, .2), 2, 1, [[30, t], [30, e], [30.2, e], [30.2, t]]); quad(P(t, s * HW, .2), P(e, s * HW, .2), P(e, s * HWT, .2), P(t, s * HWT, .2), 2, 1, [[30.2, t], [30.2, e], [31, e], [31, t]]); }
        if (Math.round((t - t0) / 5.08) % 6 === 5) endChunk('tunnel'); }
      endChunk('tunnel');
      const lamps = []; for (let t = TUN[0] + 9; t < TUN[1] - 5; t += 12.5) lamps.push(t);
      RD.lampT = lamps[9]; RD.sparkT = lamps[7] - 5;
      for (const t of lamps) { const live = t === RD.lampT ? 1 : 0, c = P(t, 0, 6.2), tilt = R() < .3 ? (R() - .5) * .5 : 0;
        box(c, [DX * .62, tilt * .62, DZ * .62], [0, .06, 0], [NX * .13, 0, NZ * .13], 6, live);
        quad(P(t - .55, -.1, 6.135 - tilt * .55), P(t + .55, -.1, 6.135 + tilt * .55), P(t + .55, .1, 6.135 + tilt * .55), P(t - .55, .1, 6.135 - tilt * .55), 6, live + 2);
        tube([P(t, 0, 6.26), P(t, 0, 6.42)], .02, .02, 4, 3, 0); }
      for (let t = t0 + 1; t < t1 - 1; t += 10) box(P(t + 5, -3.94, 4.3), [DX * 5, 0, DZ * 5], [0, .035, 0], [NX * .035, 0, NZ * .035], 3, 0, t);
      { const t = RD.sparkT, pts = []; for (let k = 0; k <= 7; k++) { const u = k / 7; pts.push(P(t + .5 * u * u, -3.9 + 1.5 * u + .5 * u * u, 4.3 - 1.25 * u * u - .2 * u)); } tube(pts, .022, .016, 5, 3, 1); RD.sparkPos = pts[7]; }
      endChunk('tunnel fittings');
      for (const [tf, dir] of [[t0, -1], [t1, 1]]) { const W = 11.5, TOP = 9.7, f = tf, pt = (q, y, o) => P(f + dir * (o || 0), q, y);
        quad(pt(-W, -1.2), pt(-HWT, -1.2), pt(-HWT, TOP), pt(-W, TOP), 1, .25, [[-W, -1.2], [-HWT, -1.2], [-HWT, TOP], [-W, TOP]]); quad(pt(HWT, -1.2), pt(W, -1.2), pt(W, TOP), pt(HWT, TOP), 1, .25, [[HWT, -1.2], [W, -1.2], [W, TOP], [HWT, TOP]]);
        for (let k = 1; k < sec.length - 2; k++) { const a = sec[k], b = sec[k + 1]; quad(pt(a[0], a[1]), pt(b[0], b[1]), pt(b[0], TOP), pt(a[0], TOP), 1, .25, [[a[0], a[1]], [b[0], b[1]], [b[0], TOP], [a[0], TOP]]); }
        for (let k = 0; k < sec.length - 1; k++) { const a = sec[k], b = sec[k + 1], oa = k === 0 ? [a[0] - .62, a[1]] : k >= sec.length - 2 && false ? a : [a[0] * (1 + .62 / HWT), WALL + (a[1] - WALL) * (1 + .62 / HWT)], ob = k === sec.length - 2 ? [b[0] + .62, b[1]] : [b[0] * (1 + .62 / HWT), WALL + (b[1] - WALL) * (1 + .62 / HWT)];
          const A = k === 0 ? [a[0] - .62, a[1]] : oa; quad(pt(a[0], a[1], .16), pt(b[0], b[1], .16), pt(ob[0], ob[1], .16), pt(A[0], A[1], .16), 1, 2, [[arc[k], 0], [arc[k + 1], 0], [arc[k + 1], .62], [arc[k], .62]]);
          quad(pt(A[0], A[1], .16), pt(ob[0], ob[1], .16), pt(ob[0], ob[1], 0), pt(A[0], A[1], 0), 1, 2, [[arc[k], .62], [arc[k + 1], .62], [arc[k + 1], .78], [arc[k], .78]]);
          quad(pt(a[0], a[1], .16), pt(b[0], b[1], .16), pt(b[0], b[1], -.3), pt(a[0], a[1], -.3), 1, 2, [[arc[k], 0], [arc[k + 1], 0], [arc[k + 1], .46], [arc[k], .46]]); }
        box(pt(0, TOP + .22, -.9), [NX * (W + .35), 0, NZ * (W + .35)], [0, .24, 0], [DX * 1.25, 0, DZ * 1.25], 1, .7);
        for (const s of [-1, 1]) box(pt(s * (W + .1), 4.2, -.5), [NX * .5, 0, NZ * .5], [0, 5.5, 0], [DX * .9, 0, DZ * .9], 1, .3);
        endChunk('portal'); }
      { const t = TUN[1] + 6.5; box(P(t, -.6, .78), [NX * 3.3, 0, NZ * 3.3], [0, .17, 0], [DX * .035, 0, DZ * .035], 5, 0);
        for (const q of [-3.6, -.6, 2.4]) { box(P(t + .12, q, .36), [NX * .05, 0, NZ * .05], [0, .4, 0], [DX * .05, 0, DZ * .05], 5, 1); box(P(t + .3, q, .22), [NX * .04, .0, NZ * .04], [DX * .2, .22, DZ * .2], [DX * .03, -.03, DZ * .03], 5, 1); }
        box(P(t - 1.6, -.4, .1), [NX * 3.5, 0, NZ * 3.5], [0, .1, 0], [DX * .32, 0, DZ * .32], 2, 1); endChunk('barrier'); }
    }
    if (p.rep) {
      const t = HITCH.end; box(P(t, 0, .78), [NX * 3.9, 0, NZ * 3.9], [0, .17, 0], [DX * .035, 0, DZ * .035], 5, 0); box(P(t, .3, .38), [NX * 3.6, .05, NZ * 3.6], [0, .08, 0], [DX * .03, 0, DZ * .03], 5, 1);
      for (const q of [-3.7, -1.2, 1.3, 3.8]) { box(P(t + .12, q, .36), [NX * .05, 0, NZ * .05], [0, .4, 0], [DX * .05, 0, DZ * .05], 5, 1); box(P(t + .3, q, .22), [NX * .04, .0, NZ * .04], [DX * .2, .22, DZ * .2], [DX * .03, -.03, DZ * .03], 5, 1); }
      box(P(t - 1.4, 0, .1), [NX * 4.1, 0, NZ * 4.1], [0, .1, 0], [DX * .3, 0, DZ * .3], 2, 1); endChunk('dead end');
      for (let k = 0; k < 7; k++) { const tt = LEN + 1.5 + k * 2.6 + R() * 1.2, q = (R() - .5) * 5.5, c = PP(p, tt, q, 0), y = H(c[0], c[2]) + .05, tx = .12 + R() * .3, tz = (R() - .5) * .5, w = 1.2 + R() * 1.3, l = .9 + R() * 1.1;
        box([c[0], y, c[2]], [DX * l, -tx * l, DZ * l], [0, .09, 0], [NX * w, tz * w, NZ * w], 2, 1); } endChunk('slid road');
    }
    if (p.br) { const SP = 25, PW = 3.6, RA = (SP - PW) / 2, FACE = 4.8, n = (BR[1] - BR[0]) / SP;
      for (let i = 0; i < n; i++) { const ta = BR[0] + i * SP, tb = ta + SP;
        for (const s of [-1, 1]) { quad(P(ta, s * 5.4, .2), P(tb, s * 5.4, .2), P(tb, s * 5.4, -.9), P(ta, s * 5.4, -.9), 1, .15, [[ta, 0], [tb, 0], [tb, 1.1], [ta, 1.1]]);
          quad(P(ta, s * HW, .02), P(tb, s * HW, .02), P(tb, s * HW, .2), P(ta, s * HW, .2), 2, 1, [[30, ta], [30, tb], [30.2, tb], [30.2, ta]]); quad(P(ta, s * HW, .2), P(tb, s * HW, .2), P(tb, s * 5.4, .2), P(ta, s * 5.4, .2), 2, 1, [[30.2, ta], [30.2, tb], [32.3, tb], [32.3, ta]]);
          for (let t = ta; t < tb; t += 2.5) box(P(t + .05, s * 5.2, .78), [DX * .035, 0, DZ * .035], [0, .58, 0], [NX * .035, 0, NZ * .035], 3, .3);
          box(P(ta + SP / 2, s * 5.2, 1.36), [DX * SP / 2, 0, DZ * SP / 2], [0, .035, 0], [NX * .05, 0, NZ * .05], 3, .3, ta); for (const y of [.5, .78, 1.06]) box(P(ta + SP / 2, s * 5.2, y), [DX * SP / 2, 0, DZ * SP / 2], [0, .018, 0], [NX * .018, 0, NZ * .018], 3, .3, ta); }
        quad(P(ta, -5.4, -.9), P(tb, -5.4, -.9), P(tb, 5.4, -.9), P(ta, 5.4, -.9), 1, 0);
        const cx = ta + SP / 2, spring = -1.6 - RA, K = 12, pts = []; for (let k = 0; k <= K; k++) { const a = Math.PI * (1 - k / K); pts.push([cx + Math.cos(a) * RA, spring + Math.sin(a) * RA]); }
        loft(pts.map(p => [P(p[0], -FACE, p[1]), P(p[0], FACE, p[1])]), 1, 0);
        for (const s of [-1, 1]) for (let k = 0; k < K; k++) quad(P(pts[k][0], s * FACE, pts[k][1]), P(pts[k + 1][0], s * FACE, pts[k + 1][1]), P(pts[k + 1][0], s * FACE, -.9), P(pts[k][0], s * FACE, -.9), 1, .1, [[pts[k][0], pts[k][1]], [pts[k + 1][0], pts[k + 1][1]], [pts[k + 1][0], -.9], [pts[k][0], -.9]]);
        for (const tp0 of i === n - 1 ? [ta, tb] : [ta]) { const c = P(tp0, 0, 0), base = Math.min(H(c[0], c[2]), H(c[0] + NX * 4, c[2] + NZ * 4), H(c[0] - NX * 4, c[2] - NZ * 4)) - 2.5, top = deck(tp0) - .9, hh = (top - base) / 2;
          box([c[0], base + hh, c[2]], [DX * PW / 2, 0, DZ * PW / 2], [0, hh, 0], [NX * (FACE + .25), 0, NZ * (FACE + .25)], 1, .1); }
        endChunk('viaduct'); }
    }
    };
    for (const p of PIECES) buildPiece(p);
    for (const g of GUL) { const yaw = Math.atan2(g.pz, g.px), RF = rng(g.x * 7 | 0); local(g.x, g.y - .08, g.z, yaw, 0, .035);
      const sag = x => -.15 * (1 - (x / 5.1) * (x / 5.1)), N = 6;
      for (let k = 0; k < N; k++) { const xa = -5.1 + k * 10.2 / N, xb = xa + 10.2 / N, xm = (xa + xb) / 2, dy = (sag(xb) - sag(xa)) / 2, hx = (xb - xa) / 2;
        box([xm, -.05 + sag(xm), 0], [hx, dy, 0], [0, .045, 0], [0, 0, .82], 4, 1, xa + 5.1); for (const z of [-.6, .6]) box([xm, -.25 + sag(xm), z], [hx, dy, 0], [0, .15, 0], [0, 0, .09], 4, 0, xa);
        for (const s of [-1, 1]) { box([xm, 1.08 + sag(xm), s * .8], [hx, dy, 0], [0, .045, 0], [0, 0, .07], 4, 0, xa); box([xm, .12 + sag(xm), s * .8], [hx, dy, 0], [0, .05, 0], [0, 0, .04], 4, 0, xa); } }
      for (const s of [-1, 1]) for (let x = -4.9, n = 0; x <= 4.91; x += 1.96, n++) { const lean = (RF() - .5) * .09, lz = (RF() - .5) * .05; box([x, .5 + sag(x), s * .8], [.055, 0, 0], [lean, .62, lz], [0, 0, .055], 4, 0);
          if (x < 4.8 && RF() > .12) { const fl = n % 2 ? 1 : -1; box([x + .98, .52 + sag(x + .98), s * .8], [.98, fl * .42, 0], [0, .04, 0], [0, 0, .025], 4, 0); } }
      for (const e of [-1, 1]) for (const dx of [.15, .75]) tube([[e * (5.0 - dx), -.3 - dx * .05, -1.25], [e * (5.0 - dx), -.27 - dx * .05, 1.3]], .17, .15, 8, 8, 0);
      M = null;
      for (let k = 0; k < 16; k++) { const u = (RF() - .5) * 16, v = (RF() - .5) * 6.4, x = g.x + g.gx * u + g.px * v, z = g.z + g.gz * u + g.pz * v, r = .22 + RF() * RF() * .75, y = H(x, z) + r * .25, rings = [];
        for (let i = 0; i <= 5; i++) { const a = i / 5 * Math.PI, ring = []; for (let j = 0; j <= 7; j++) { const b2 = j / 7 * 6.2832, rr = r * Math.sin(a) * (.8 + .4 * RF()); ring.push([x + Math.cos(b2) * rr * 1.25, y + Math.cos(a) * r * .62, z + Math.sin(b2) * rr]); } ring[7] = ring[0]; rings.push(ring); }
        loft(rings, 1, 3.75); }
      for (let k = 0; k < 9; k++) { const e = k % 2 ? 1 : -1, u = (RF() - .5) * 7, x = g.x + g.gx * u + g.px * e * 3.4, z = g.z + g.gz * u + g.pz * e * 3.4, y = H(x, z) - .25, l = .6 + RF() * .9;
        tube([[x, y, z], [x - g.px * e * l * .5, y - .12 * l, z - g.pz * e * l * .5 + (RF() - .5) * .3], [x - g.px * e * l, y - .55 * l, z - g.pz * e * l + (RF() - .5) * .4]], .05, .012, 5, 8, 0); }
      endChunk('footbridge'); }
    for (const q of posts()) { const x = q.x, z = q.z, dx = q.dx, dz = q.dz, l1 = q.l1, l2 = q.l2, y = H(x, z);
      if (q.down) box([x, y + .06, z], [dx * .55 + l1 * .2, .03, dz * .55 + l2 * .2], [0, .022, 0], [-dz * .07, 0, dx * .07], 9, 1);
      else { box([x + l1 * .12, y + .47, z + l2 * .12], [dx * .024, 0, dz * .024], [l1 * .24, .56, l2 * .24], [-dz * .07, 0, dx * .07], 9, 1);
        box([x + l1 * .16, y + .66, z + l2 * .16], [dx * .028, 0, dz * .028], [l1 * .05, .11, l2 * .05], [-dz * .072, 0, dx * .072], 7, 7);
        box([x + l1 * .16, y + .66, z + l2 * .16], [dx * .031, 0, dz * .031], [l1 * .03, .065, l2 * .03], [-dz * .03, 0, dx * .03], 7, 15); }
      endChunk('post'); }
    for (const h of SITES) { const RH = rng(4711), y = H(h.x, h.z); local(h.x, y - .05, h.z, .5, 0, 0);
      const stone = (x, yb, z, r, fl) => { const rings = []; for (let i = 0; i <= 5; i++) { const a = i / 5 * Math.PI, ring = []; for (let j = 0; j <= 7; j++) { const b2 = j / 7 * 6.2832, rr = r * Math.sin(a) * (.8 + .4 * RH()); ring.push([x + Math.cos(b2) * rr * 1.2, yb + r * fl + Math.cos(a) * r * fl, z + Math.sin(b2) * rr]); } ring[7] = ring[0]; rings.push(ring); } loft(rings, 1, 3.75); };
      for (const [ax, az, bx, bz, hgt] of [[-2.7, -1.9, 2.7, -1.9, 2], [-2.7, 1.9, 2.7, 1.9, 1], [-2.7, -1.9, -2.7, 1.9, 2], [2.7, -.2, 2.7, 1.9, 1]]) { const L = Math.hypot(bx - ax, bz - az), n = Math.round(L / .46);
        for (let k = 0; k <= n; k++) { const f = k / n, x = ax + (bx - ax) * f + (RH() - .5) * .12, z = az + (bz - az) * f + (RH() - .5) * .12, r = .2 + RH() * .12, gone = RH() < .14; if (gone) continue; stone(x, -.08, z, r, .62); if (hgt > 1 && RH() < .6) stone(x + (RH() - .5) * .2, r * 1.0, z + (RH() - .5) * .1, r * .85, .6); } }
      for (let k = 0; k < 14; k++) { const lv = k < 6 ? 0 : k < 11 ? 1 : 2, a = RH() * 6.28, d = lv ? .22 : .42; stone(-1.9 + Math.cos(a) * d, lv * .3 - .05, -1.15 + Math.sin(a) * d, .26 - lv * .03, .62); }
      for (let k = 0; k < 10; k++) { const a = RH() * 6.28, d = .7 + RH() * 1.7; stone(-1.3 + Math.cos(a) * d * .6 + .6, -.1, -.9 + Math.abs(Math.sin(a)) * d, .14 + RH() * .12, .6); }
      tube([[-2.4, .38, 1.6], [.3, .2, .6], [2.3, .12, -.4]], .085, .07, 6, 4, 0); tube([[2.5, .55, -1.7], [1.2, .2, .2], [.4, .1, 1.5]], .08, .065, 6, 4, 0); tube([[-.6, .12, -1.5], [1.6, .14, -1.2]], .07, .06, 6, 4, 0);
      box([1.1, .2, .9], [.9, .12, .1], [0, .012, 0], [-.15, .1, .6], 3, 0); box([-.9, .1, .5], [.7, .0, .2], [0, .012, 0], [-.1, .05, .5], 3, 0);
      M = null; endChunk('hut site'); }
    const api = { vtx, tri, quad, box, loft, tube, rng, H, math: { sub, addv, cross, nrm } };
    const toW = p => tp(p);
    for (const s of SHR) { const k = s.kind, y = H(s.x, s.z); local(s.x, y - .04, s.z, s.yaw, k ? .1 : 0, k ? .03 : 0); s.meta = F.buildShrine(api, { kind: k }) || {}; M = null; endChunk('shrine'); }
    RD.carP = new Float32Array(8); RD.carQ = new Float32Array(8);
    CARS.forEach((c, ci) => {
      const cs = Math.cos(c.yaw), sn = Math.sin(c.yaw), W = [[1.3, -.77], [1.3, .77], [-1.3, -.77], [-1.3, .77]]; let y = 0;
      let pose = () => { const hs = W.map(w => H(c.x + cs * w[0] - sn * w[1], c.z + sn * w[0] + cs * w[1]));
        const a = (hs[0] + hs[1] + hs[2] + hs[3]) / 4, b = ((hs[0] + hs[1]) - (hs[2] + hs[3])) / 2 / 2.6, d = ((hs[1] + hs[3]) - (hs[0] + hs[2])) / 2 / 1.54;
        c.fit = W.map((w, i) => +(a + b * w[0] + d * w[1] - hs[i]).toFixed(3));
        y = a - c.sink + Math.max(0, -Math.min(...c.fit) - .03); local(c.x, y, c.z, c.yaw, -b + (c.tx || 0), -d + (c.tz || 0)); };
      if (c.crash && CT) {
        const WP = [[1.25, -.80, -.24], [1.12, .69, .30], [-1.3, -.77, 0], [-1.3, .77, 0]], RT = .322, SA = []; for (let wi = 0; wi < 4; wi++) { const w = WP[wi], ce = Math.cos(w[2]), se = Math.sin(w[2]); for (const dx of [-.16, 0, .16]) for (const dz of [-.1, .1]) SA.push([w[0] + ce * dx, w[1] + se * dx + dz, RT - Math.sqrt(RT * RT - dx * dx), wi]); }
        pose = () => { const n = SA.length, g = SA.map(s => { const lx = s[0], lz = s[1]; return H(c.x + cs * lx - sn * lz, c.z + sn * lx + cs * lz) - s[2]; });
          let sx = 0, sz = 0, sg = 0, sxx = 0, szz = 0, sxz = 0, sxg = 0, szg = 0; SA.forEach((s, i) => { sx += s[0]; sz += s[1]; sg += g[i]; sxx += s[0] * s[0]; szz += s[1] * s[1]; sxz += s[0] * s[1]; sxg += s[0] * g[i]; szg += s[1] * g[i]; });
          const A = [[n, sx, sz, sg], [sx, sxx, sxz, sxg], [sz, sxz, szz, szg]]; for (let i = 0; i < 3; i++) { let p = i; for (let r = i + 1; r < 3; r++) if (Math.abs(A[r][i]) > Math.abs(A[p][i])) p = r; [A[i], A[p]] = [A[p], A[i]]; for (let r = 0; r < 3; r++) if (r !== i) { const f = A[r][i] / A[i][i]; for (let k = i; k < 4; k++) A[r][k] -= f * A[i][k]; } }
          const a0 = A[0][3] / A[0][0], b = A[1][3] / A[1][1], d = A[2][3] / A[2][2], need = [-1e9, -1e9, -1e9, -1e9];
          SA.forEach((s, i) => { need[s[3]] = Math.max(need[s[3]], g[i] - (a0 + b * s[0] + d * s[1])); }); const mid = (Math.max(...need) + Math.min(...need)) / 2, LO = -.10, HI = .11; y = a0 + mid + (c.lift || 0);
          c.wl = need.map(v => Math.max(LO, Math.min(HI, v - mid))); c.fit = need.map((v, i) => +(c.wl[i] - (v - mid)).toFixed(3));
          local(c.x, y, c.z, c.yaw, -b + (c.tx || 0), -d + (c.tz || 0)); }; }
      pose(); let trunk = null;
      if (c.crash && CT) {
        const TT = F.TREE_TYPES[13], TF = F.trunkOf(TT), c75 = TF.c(.75), GT = H(CT[0] - c75[0], CT[2 - 1] - c75[2]);
        const axis = hg => { const q = TF.c(hg + .15); return [CT[0] + q[0] - c75[0], GT + hg, CT[1] + q[2] - c75[2]]; };
        const toLoc = p => { const q = [p[0] - M.o[0], p[1] - M.o[1], p[2] - M.o[2]]; return [q[0] * M.X[0] + q[1] * M.X[1] + q[2] * M.X[2], q[0] * M.Y[0] + q[1] * M.Y[1] + q[2] * M.Y[2], q[0] * M.Z[0] + q[1] * M.Z[1] + q[2] * M.Z[2]]; };
        for (let it = 0; it < 6; it++) { const l = toLoc(axis(.5 + y - GT)), dx = l[0] - F.CRASH_TX, dz = l[2] - F.CRASH_TZ; c.x += M.X[0] * dx + M.Z[0] * dz; c.z += M.X[2] * dx + M.Z[2] * dz; pose(); }
        trunk = { p0: toLoc(axis(0)), p1: toLoc(axis(2)), h: 2, r: hg => TF.r(hg + .15), gap: .02 }; c.trunkErr = (() => { const l = toLoc(axis(.5 + y - GT)); return [+(l[0] - F.CRASH_TX).toFixed(3), +(l[2] - F.CRASH_TZ).toFixed(3)]; })(); }
      api.split = () => { endChunk('car'); }; const m = F.buildCar(api, { wreck: c.wreck, crash: !!c.crash, trunk, wl: c.wl }) || {}; api.split = null; c.meta = {}; for (const k in m) c.meta[k] = Array.isArray(m[k]) ? toW(m[k]) : m[k]; c.fw = M.X.slice(); c.y = y; c.ax = [M.X.slice(), M.Y.slice(), M.Z.slice()]; c.o = M.o.slice(); M = null;
      endChunk('car glass'); for (const ch of chunks.slice(-2)) if (ch.name === 'car' || ch.name === 'car glass') { ch.car = ci; if (ch.name === 'car glass') ch.glass = true; }
      RD.carP.set([c.x, y, c.z, 0], ci * 4); RD.carQ.set([cs, sn, 2.2, .93], ci * 4); });
    { local(0, 0, 0, 0); api.split = () => { endChunk('drive'); }; RD.driveMeta = F.buildCar(api, { drive: true }) || {}; api.split = null; M = null; endChunk('drive glass'); chunks[chunks.length - 1].glass = true; }
    for (const c of CARS) if (c.meta.tree && c.wreck) {
      const t = c.meta.tree, r0 = c.meta.treeR || .24, R4 = rng(515), by = H(t[0], t[2]) - .4, pts = []; for (let i = 0; i <= 9; i++) { const u = i / 9; pts.push([t[0] + .5 * u * u, by + 13.5 * u, t[2] - .3 * u]); }
      tube(pts, r0 * 1.12, r0 * .55, 12, 8, 0); tube([[t[0], by, t[2]], [t[0], by + .75, t[2]]], r0 * 1.7, r0 * 1.1, 12, 8, 0);
      for (let i = 0; i < 12; i++) { const u = .22 + R4() * .75, a = R4() * 6.28, l = .5 + R4() * 1.6, p = [t[0] + .5 * u * u, by + 13.5 * u, t[2] - .3 * u]; tube([p, [p[0] + Math.cos(a) * l * .6, p[1] - .1 * l, p[2] + Math.sin(a) * l * .6], [p[0] + Math.cos(a) * l, p[1] - .45 * l, p[2] + Math.sin(a) * l]], .045, .012, 5, 8, 0); }
      endChunk('wreck tree'); }
    const cc = CARS[0]; if (cc.crash && CT && cc.meta) { M = null; const RC = rng(7771), TF = F.trunkOf(F.TREE_TYPES[13]), c75 = TF.c(.75), GT = H(CT[0] - c75[0], CT[1] - c75[2]), sm = (e0, e1, v) => { v = Math.max(0, Math.min(1, (v - e0) / (e1 - e0))); return v * v * (3 - 2 * v); };
      const ax = hg => { const q = TF.c(hg + .15); return [CT[0] + q[0] - c75[0], CT[1] + q[2] - c75[2]]; };
      { const th0 = Math.atan2(cc.z - CT[1], cc.x - CT[0]), NA = 16, NH = 9, rings = [], cols = [];
        for (let j = 0; j <= NA; j++) { const f = j / NA * 2 - 1, e = 1 - Math.abs(f), nz = RC(); cols.push({ a: th0 + f * 1.25, lo: .12 + .25 * nz * (1 - e) + .1 * RC(), hi: .55 + 1.5 * Math.pow(e, .6) + .5 * RC() * e, k: Math.pow(Math.min(1, e * 4), .7) }); }
        for (let i = 0; i <= NH; i++) { const ring = []; for (const q of cols) { const hg = q.lo + (q.hi - q.lo) * i / NH, c = ax(hg), r = TF.r(hg + .15) + .007 * q.k - .03 * (1 - q.k); ring.push([c[0] + Math.cos(q.a) * r, GT + hg, c[1] + Math.sin(q.a) * r]); } ring.reverse(); rings.push(ring); }
        loft(rings, 8, 2); }
      const cy = Math.cos(cc.yaw), sy = Math.sin(cc.yaw), W2 = (lx, lz) => [cc.x + cy * lx - sy * lz, cc.z + sy * lx + cy * lz];
      const flat = (x, z, s, rot, mat, aux, nv, uvy) => { const P = []; for (let k = 0; k < nv; k++) { const a = rot - k / nv * 6.2832, r = s * (.55 + .45 * RC()), px = x + Math.cos(a) * r, pz = z + Math.sin(a) * r; P.push([px, H(px, pz) + .006, pz]); }
        const c = [x, H(x, z) + .008, z], uv = (p, k) => [(k ? Math.cos(k) : 0) * .4 + .5, uvy]; for (let k = 0; k < nv; k++) tri(c, P[k], P[(k + 1) % nv], mat, aux, [[.5, uvy], [.4, uvy], [.6, uvy]]); };
      for (let i = 0; i < 70; i++) { const p = W2(1.7 + RC() * 2.4 + (RC() < .3 ? 1.4 * RC() : 0), (RC() - .5) * 3.2 * (1 - .4 * RC())); flat(p[0], p[2 - 1], .015 + .03 * RC(), RC() * 6.28, 7, 15, 3 + (RC() * 2 | 0), .5); }
      for (let i = 0; i < 90; i++) { const p = W2(-.3 + RC() * 1.9, .92 + RC() * RC() * 1.5); flat(p[0], p[1], .006 + .011 * RC(), RC() * 6.28, 7, 15, 3, .5); }
      for (let i = 0; i < 6; i++) { const p = W2(1.9 + RC() * 1.6, .3 + RC() * 1.5); flat(p[0], p[1], .02 + .02 * RC(), RC() * 6.28, 7, 8, 4, .5); }
      for (let i = 0; i < 9; i++) { const p = W2(1.6 + RC() * 2.2, (RC() - .5) * 3); flat(p[0], p[1], .04 + .06 * RC(), RC() * 6.28, 7, 7, 4 + (RC() * 2 | 0), .5); }
      for (let i = 0; i < 7; i++) { const p = W2(1.7 + RC() * 2.0, -.2 - RC() * 1.6); flat(p[0], p[1], .05 + .07 * RC(), RC() * 6.28, 7, 0, 4 + (RC() * 2 | 0), .85); }
      if (false) {
        const o = W2(2.35, -1.75), dir = cc.yaw + 1.1, ux = Math.cos(dir), uz = Math.sin(dir), L = .95, rings = [], back = [];
        for (let i = 0; i <= 12; i++) { const s = i / 12 - .5, row = [], rb = []; for (const [w, h] of [[-.11, .005], [-.07, .075], [0, .105], [.07, .075], [.11, .005]]) { const bow = -.09 * (1 - 4 * s * s), px = o[0] + ux * s * L - uz * (w + bow), pz = o[1] + uz * s * L + ux * (w + bow); row.push([px, H(px, pz) + h + .02, pz]); rb.push([px, H(px, pz) + h * .8 + .012, pz]); } rings.push(row); back.push(rb); }
        loft(rings, 7, 0, (i, j) => [i * .08, .8 + j * .02]); loft(back.map(r => r.slice().reverse()), 7, 7);
        for (const e of [-.5, .5]) { const r = rings[e < 0 ? 0 : 12], b = back[e < 0 ? 0 : 12]; for (let j = 0; j < 4; j++) quad(r[j], r[j + 1], b[j + 1], b[j], 7, 7); } }
      endChunk('crash debris'); }
    const EDGEINFO = { fences: [], cliffClimb: [], wallClimb: [] };
    { M = null; const E = F.edge, ES = E.S, ROCK = 11, RE = rng(90909), h2 = F.noise.hash2, n01 = (u, v) => .5 + .5 * vnoise(u, v), STEP = 3;
      const IN = { N: [0, 1], W: [1, 0], E: [-1, 0], S: [0, -1] }, AL = { N: [1, 0], W: [0, 1], E: [0, 1], S: [1, 0] }, SEED = { N: 1.3, W: 7.7, E: 13.1, S: 21.9 };
      const far = d => { const c = chunks[chunks.length - 1]; c.far = d; c.edge = true; };
      const faceOff = (a, y, sd) => 2.4 * n01(a / 13 + sd, y / 34) + 1.1 * n01(a / 4.1 + sd * 3, y / 11 + 5) + (n01(a / 29 + 9 + sd, y / 7) > .62 ? 1.3 : 0);
      const P3 = (side, a, off, y) => { const q = E.pt(side, a, off); return [q[0], y, q[1]]; }, gy = (side, a, off) => { const q = E.pt(side, a, off); return H(q[0], q[1]); };
      const cliff = (side, a0, a1) => { const DEP = [0, 1.4, 4, 8, 15, 26, 42, 66, 104], sd = SEED[side]; let cols = [], cap = [], as = [];
        const col = a => { const y0 = gy(side, a, 0) + .12; as.push(a);
          cols.push(DEP.map(d => P3(side, a, d < .01 ? 0 : .05 * d + faceOff(a, d, sd) * smooth(0, 5, d), y0 - d)));
          cap.push([P3(side, a, -.7 - .4 * n01(a / 5, sd), gy(side, a, -.9) + .02), P3(side, a, -.35, gy(side, a, -.35) + .09), P3(side, a, 0, y0)]); };
        const flush = () => { if (cols.length > 1) { const A = as; loft(cols, ROCK, 0, (i, j, p) => [A[i], p[1]]); loft(cap, ROCK, 3, (i, j, p) => [A[i], j * .7]); endChunk('cliff'); far(480); } };
        for (let a = a0; a <= a1 + .01; a += STEP) { col(a); if (cols.length === 17) { flush(); cols = [cols[16]]; cap = [cap[16]]; as = [as[16]]; } } flush(); };
      const farWall = (side, a0, a1) => { const DEP = [0, 6, 22, 55, 120], sd = SEED[side]; let cols = [], as = [];
        const flush = () => { if (cols.length > 1) { const A = as; loft(cols, ROCK, 2, (i, j, p) => [A[i], p[1]]); endChunk('far cliff'); far(900); } };
        for (let a = a0; a <= a1; a += 14) { const ar = Math.max(430, Math.min(a1 - 300, a)), top = gy(side, ar, 0) + 10 + 16 * Math.sin(a / 97 + sd) + 12 * vnoise(a / 23, sd), off = 290 + 40 * Math.sin(a / 210 + sd) + 25 * Math.sin(a / 67 + 1); as.push(a);
          cols.push(DEP.map(d => { const q = E.pt0(side, a, off - .14 * d - 9 * n01(a / 40 + sd, d / 50) * smooth(0, 6, d)); return [q[0], top - d, q[1]]; }));   if (cols.length === 25) { flush(); cols = [cols[24]]; as = [as[24]]; } } flush(); };
      const WCP = {}, wallCols = side => WCP[side] || (WCP[side] = E.wall.cols(side).map(c => E.wall.col(side, c, H)));
      const wall = side => { const C = E.wall.cols(side), P = wallCols(side), aux = (i, j) => j >= 15 ? 5 : 4; for (let i0 = 0; i0 < C.length - 1; i0 += 36) { const i1 = Math.min(C.length - 1, i0 + 36); loft(P.slice(i0, i1 + 1), ROCK, aux, (i, j, p) => [C[i0 + i].a, p[1]]); endChunk('rock wall'); far(150); } };
      const colAt = (side, a) => { const C = E.wall.cols(side), P = wallCols(side); let lo = 0, hi = C.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (C[m].a <= a) lo = m; else hi = m; } const u = Math.min(1, Math.max(0, (a - C[lo].a) / ((C[hi].a - C[lo].a) || 1))); return P[lo].map((p, j) => [p[0] + (P[hi][j][0] - p[0]) * u, p[1] + (P[hi][j][1] - p[1]) * u, p[2] + (P[hi][j][2] - p[2]) * u]); };
      const faceAt = (col, h) => { const y = col[0][1] + .9 + h; let j = 1; while (j < col.length - 1 && col[j][1] < y) j++; const A = col[j - 1], B = col[j], u = Math.min(1, Math.max(0, (y - A[1]) / ((B[1] - A[1]) || 1))); return [A[0] + (B[0] - A[0]) * u, Math.min(y, B[1]), A[2] + (B[2] - A[2]) * u]; };
      const blob = (c, r, aux) => { const rings = [], sd = RE() * 50; for (let i = 0; i <= 4; i++) { const la = -1.25 + 2.7 * i / 4, ring = []; for (let j = 0; j <= 7; j++) { const lo = j / 7 * 6.2832, rr = r * (.72 + .5 * n01(Math.cos(lo) * 1.3 + sd, Math.sin(lo) * 1.3 + i * .8));
            ring.push([c[0] + Math.cos(lo) * Math.cos(la) * rr, c[1] + Math.sin(la) * rr * .72, c[2] + Math.sin(lo) * Math.cos(la) * rr]); } rings.push(ring); } loft(rings, ROCK, aux, (i, j, p) => [p[0] + p[2], p[1]]); };
      cliff('N', 291, ES - 58); cliff('W', 291, 3455);
      farWall('N', 300, ES + 300); farWall('W', 300, 3652);
      wall('E'); wall('S'); wall('W');
      for (const [side, a0, a1] of [['N', 300, ES - 70], ['W', 300, 3392]]) { let n = 0; for (let a = a0; a < a1; a += 2.5) { if (h2(a * 3 | 0, side === 'N' ? 11 : 12) > .2) continue; const al = AL[side], w = (RE() - .5) * 1.2, y0 = gy(side, a, 0), dr = 1.2 + RE() * 3.4, r0 = .03 + RE() * .04;
          const p = (off, y, k) => { const q = P3(side, a, off, y); q[0] += al[0] * w * k; q[2] += al[1] * w * k; return q; };
          tube([p(-1.1, gy(side, a, -1.1) + .02, 0), p(-.3, y0 + .12, .2), p(.22, y0 - .1, .4), p(.3 + RE() * .2, y0 - dr * .45, .7), p(.25 + RE() * .3, y0 - dr, 1)], r0, .01, 4, 9, 3); if (++n % 40 === 0) { endChunk('rim roots'); far(120); } } endChunk('rim roots'); far(120); }
      const fence = (side, ac) => { const al = AL[side], inw = IN[side], yawOf = Math.atan2(al[1], al[0]);
        for (let b = -3; b <= 3; b++) { const a = ac + b * 3, q = E.pt(side, a, -2.6 - .5 * Math.sin(a / 5)), y = H(q[0], q[1]), gone = RE() < .22, lx = (RE() - .5) * .28, lz = (RE() - .5) * .28;
          if (!gone) { local(q[0], y - .25, q[1], yawOf, lx, lz); box([0, .7, 0], [.055, 0, 0], [0, .7, 0], [0, 0, .05], 4, 0); M = null; }
          if (b < 3) { const q2 = E.pt(side, a + 3, -2.6 - .5 * Math.sin((a + 3) / 5)), y2 = H(q2[0], q2[1]); for (const hh of [.95, .5]) { const u = RE(); if (u < .3) continue; const drop = u < .5 ? hh - .06 : 0;
              const A = [q[0], y + hh, q[1]], Bp = [q2[0], y2 + hh - drop, q2[1]], c = [(A[0] + Bp[0]) / 2, (A[1] + Bp[1]) / 2, (A[2] + Bp[2]) / 2], hx = [(Bp[0] - A[0]) / 2, (Bp[1] - A[1]) / 2, (Bp[2] - A[2]) / 2]; box(c, hx, [0, .045, 0], [inw[0] * .02, 0, inw[1] * .02], 4, 0); } } }
        { const q = E.pt(side, ac + 1.4, -3.3), y = H(q[0], q[1]); local(q[0], y - .3, q[1], yawOf, .07, -.05); box([0, 1.05, 0], [.045, 0, 0], [0, 1.05, 0], [0, 0, .045], 4, 0); box([0, 1.72, -.06], [.24, 0, 0], [0, .19, 0], [0, 0, .008], 5, 1); M = null; }
        endChunk('rim fence'); far(110); const p0 = E.pt(side, ac, 0); EDGEINFO.fences.push({ side, a: ac, x: +p0[0].toFixed(1), z: +p0[1].toFixed(1) }); };
      for (const a of [520, 1150, 2100, 2915, 3700]) fence('N', a); for (const a of [560, 1452, 2400, 3040]) fence('W', a);
      for (const [side, a0, a1] of [['E', 70, 2690], ['S', 70, 2690], ['W', 3422, ES - 70]]) { let n = 0; for (let a = a0; a < a1; a += 6) { const u = RE(), v = RE(), w = RE();
          if (Math.abs(a - E.DOOR.a) < 9 && side === E.DOOR.side) continue;
          if (u < .5) RE();
          if (w < .34) { const top = 6 + u * 11, av = a + v * 5, sw = (RE() - .5) * 1.6, pts = []; const cv = colAt(side, av), al = AL[side], inw = IN[side]; for (let k = 0; k <= 12; k++) { const ht = top * (1 - k / 12) + .5, q = faceAt(cv, ht), o = sw * Math.sin(k * .55) * .5; pts.push([q[0] + al[0] * o + inw[0] * .09, q[1], q[2] + al[1] * o + inw[1] * .09]); } tube(pts, .022 + RE() * .03, .014, 4, 9, 3); }
          if (++n % 30 === 0) { endChunk('wall foot'); far(110); } } endChunk('wall foot'); far(110); }
      { const RW = rng(101010); for (const side of ['E', 'S', 'W']) { const L = E.wall.blocks[side], hk = E.wall.R[side][2], inw = IN[side], al = AL[side]; let n = 0;
          for (const b of L) { const nr = RW() < .4 ? 1 + (RW() * 1.7 | 0) : 0, w = b.a1 - b.a0; if (b.door || hk(b.ac) < 1 || w < 1.5) { for (let k = 0; k < nr * 4; k++) RW(); continue; }
            for (let k = 0; k < nr; k++) { const a = b.a0 + .5 + RW() * (w - 1), dr = 1.5 + RW() * RW() * 7, sw = (RW() - .5) * 1.2, r0 = .03 + RW() * .05, cv = colAt(side, a), pts = [[cv[16][0], cv[16][1] + .05, cv[16][2]], [cv[15][0] + inw[0] * .06, cv[15][1] + .1, cv[15][2] + inw[1] * .06]];
              for (let q = 1; q <= 5; q++) { const p = faceAt(cv, b.top - dr * q / 5), o = sw * q / 5 + .15 * Math.sin(q * 1.7 + a); pts.push([p[0] + al[0] * o + inw[0] * .08, p[1], p[2] + al[1] * o + inw[1] * .08]); } tube(pts, r0, .012, 3, 9, 3); }
            if (++n % 24 === 0) { endChunk('wall roots'); far(120); } } endChunk('wall roots'); far(120); } }
      { const Pm = E.PASS, seg = [[Pm.a, Pm.m], [Pm.m, Pm.b]]; for (const [a, b] of seg) { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / L, nz = (b[0] - a[0]) / L; for (let s = 10; s < L - 30; s += 9) { if (RE() < .35) continue; const sd = RE() < .5 ? -1 : 1, o = sd * (5 + RE() * 6), r = .4 + RE() * RE() * 1.9, x = a[0] + (b[0] - a[0]) * s / L + nx * o, z = a[1] + (b[1] - a[1]) * s / L + nz * o; blob([x, H(x, z) + r * .2, z], r, 1); } } endChunk('pass boulders'); far(110); }
      { const D = E.DOOR, q = E.pt(D.side, D.a, 0), y = H(q[0], q[1]) - .5; local(q[0], y, q[1], 0); const ST = 10;
        for (let k = 0; k < 6; k++) box([0, .11 + k * .22, -2.9 + k * .42 + (2.9 - k * .42 + .5) / 2 - .0], [1.75 - k * .03, 0, 0], [0, .11, 0], [0, 0, (2.9 - k * .42 + .5) / 2], ST, 3.5);
        const fy = 1.32; for (const sx of [-1, 1]) { box([sx * 1.12, fy + 1.4, .05], [.3, 0, 0], [0, 1.4, 0], [0, 0, .45], ST, .55); box([sx * 1.12, fy + .16, -.02], [.36, 0, 0], [0, .16, 0], [0, 0, .5], ST, .7); }
        box([0, fy + 3.06, .03], [1.62, 0, 0], [0, .27, 0], [0, 0, .5], ST, .6); box([0, fy + 3.5, .08], [1.25, 0, 0], [0, .17, 0], [0, 0, .42], ST, .75); box([0, fy + 3.8, .12], [.7, 0, 0], [0, .13, 0], [0, 0, .36], ST, 1.6);
        quad([-.83, fy, .12], [.83, fy, .12], [.83, fy + 2.8, .3], [-.83, fy + 2.8, .3], 1, .45, [[0, 0], [1.66, 0], [1.66, 2.8], [0, 2.8]]);
        box([.9, fy + .14, -.75], [.24, .0, .08], [0, .13, 0], [-.05, 0, .17], 1, 1.3); box([-.5, fy + .1, -1.0], [.2, 0, -.06], [0, .1, 0], [.04, 0, .14], 1, 1.3); box([1.5, .3, -2.4], [.26, .05, 0], [0, .15, 0], [0, 0, .18], 1, 1.3);
        M = null; endChunk('sealed door'); far(120); EDGEINFO.door = { x: +q[0].toFixed(1), y: +(y + 1.3).toFixed(1), z: +q[1].toFixed(1) }; }
      for (const [side, a] of [['N', 1195], ['N', 2100], ['N', 2975], ['N', 3700], ['W', 1500], ['W', 2400], ['W', 3100], ['W', 700]]) { const q = E.pt(side, a, 0); EDGEINFO.cliffClimb.push({ side, a, x: +q[0].toFixed(1), y: +H(q[0], q[1]).toFixed(1), z: +q[1].toFixed(1) }); }
      for (const { side, a } of E.wall.CLIMB.slice(0, 7)) { const q = E.pt(side, a, 0);   EDGEINFO.wallClimb.push({ side, a, x: +q[0].toFixed(1), y: +H(q[0], q[1]).toFixed(1), z: +q[1].toFixed(1), fromY: +(H(q[0], q[1]) + 14).toFixed(1) }); }
    }
    const mid = PP(PT, (TUN[0] + TUN[1]) / 2, 0, 0), span = PP(PV, (BR[0] + BR[1]) / 2, 0, 0), xz = p => ({ x: +p[0].toFixed(1), y: +p[1].toFixed(1), z: +p[2].toFixed(1) });
    RD.lampPos = PP(PT, RD.lampT, 0, 5.9);
    F.LANDMARKS = {
      tarmac: PIECES.map(p => ({ name: p.name, from: xz(PP(p, 0, 0, 0)), to: xz(PP(p, p.L, 0, 0)), lengthM: p.L, tarmacM: tarLen(p), tar: p.tar || [0, p.L], holds: p.tun ? 'tunnel' : p.br ? 'viaduct' : p === C ? 'the crash by the meadow' : p === PR ? 'the repeat road (hitchhike scene), dead end' : 'nothing' })),
      oldRoad: OLD.map(q => [Math.round(q[0]), Math.round(q[1])]), hutSite: { x: SITES[0].x, z: SITES[0].z },
      tunnel: { swPortal: xz(PP(PT, TUN[0], 0, 0)), nePortal: xz(PP(PT, TUN[1], 0, 0)), barrierAt: 'nePortal', lengthM: TUN[1] - TUN[0], flickerLamp: xz(RD.lampPos), sparkCable: xz(RD.sparkPos) },
      viaduct: { westEnd: xz(PP(PV, BR[0], 0, 0)), eastEnd: xz(PP(PV, BR[1], 0, 0)), lengthM: BR[1] - BR[0] },
      tracks: TR.map(t => ({ kind: t.kind ? 'footpath' : 'car track', from: t.a.map(v => Math.round(v)), to: t.b.map(v => Math.round(v)), lengthM: Math.round(t.len) })),
      footbridges: GUL.map(g => ({ x: g.x, y: +g.y.toFixed(1), z: g.z })),
      shrines: SHR.map(s => ({ x: s.x, z: s.z, kind: s.kind ? 'leaning, broken, mossy' : 'upright in a clearing' })),
      cars: CARS.map(c => ({ name: c.name, x: +c.x.toFixed(1), z: +c.z.toFixed(1), what: c.wreck ? 'the same car, overgrown, a dead friend at the wheel' : c.crash ? 'fresh crash: front wrapped round a roadside pine, one headlamp lit, door open' : 'fresh crash: nose in the ditch, door open, lights on' }))
    };
    const at = (c, r, note) => ({ x: +c.x.toFixed(1), y: +c.y.toFixed(1), z: +c.z.toFixed(1), r, note });
    F.HOOKS = {
      tunnelMid_drownedWoman: Object.assign(xz(mid), { r: 6, note: 'the Drowned woman appears behind the player here' }),
      bridgeMid_longNeck: Object.assign(xz(span), { r: 8, rise: xz(PP(PV, (BR[0] + BR[1]) / 2, -16, -6)), note: 'the Long Neck rises out of the mist beside the deck (rise point)' }),
      collectible_tunnel: Object.assign(xz(PP(PT, TUN[0] + 28, 3.5, .25)), { r: 2, note: 'reserved: collectible in the tunnel, south-west part' }),
      collectible_bridge: Object.assign(xz(PP(PV, BR[1] - 30, -4.4, .25)), { r: 2, note: 'reserved: collectible on the viaduct walkway, east part' }),
      crash_start: at(CARS[0], 6, 'the fresh crash by the meadow: where the night starts'),
      wreck_deadFriend: at(CARS[1], 7, 'the same car, overgrown: the reveal (a dead friend at the wheel)'),
      shrine1_safe: at(SHR[0], 8, 'shrine 1: the safe clearing'),
      shrine2_class: at(SHR[1], 10, 'shrine 2: the class waits here'),
      hitchhike_cardboard: Object.assign(xz(PP(PR, HITCH.card, -2.85, 0)), { r: 3, note: 'a piece of cardboard at the edge of the repeat road: the choice to write the sign' }),
      hitchhike_car_start: Object.assign(xz(PP(PR, HITCH.carStart, 1.5, 0)), { r: 0, note: 'the red car comes out of the fog here, driving east in the right-hand lane' }),
      hitchhike_crash_spot: Object.assign(xz(PP(PR, HITCH.crash, 9, 0)), { r: 9, leavesRoadAt: xz(PP(PR, HITCH.crash - 16, 3.4, 0)), note: 'the car swerves past the walker and leaves the road through the gap in the rail, down the bank into the trees' }),
      repeat_road_deadend: Object.assign(xz(PP(PR, HITCH.end, 0, 0)), { r: 8, note: 'the barrier: beyond it the road has slid down the slope. A footpath to shrine 2 starts here' })
    };
    { const E = F.edge, Pm = E.PASS, hk = (x, z, r, note, o) => Object.assign({ x: +x.toFixed(1), y: +H(x, z).toFixed(1), z: +z.toFixed(1), r, note }, o || {});
      F.HOOKS.cliff_fall = { event: true, note: 'fired when the walker goes over a cliff rim: a death by falling' };
      F.HOOKS.mountain_pass_start = hk(Pm.a[0], Pm.a[1], 14, 'the mouth of the pass through the high ground: the one way to the exit');
      F.HOOKS.exit_reached = hk(Pm.exit[0], Pm.exit[1], 22, 'the open ground in the far south-east corner: the end of the game');
      F.HOOKS.sealed_door = Object.assign({}, EDGEINFO.door, { r: 6, note: 'a doorway cut into the south rock wall, walled up' });
      EDGEINFO.cliffClimb.forEach((c, i) => { F.HOOKS['cliff_climber_' + (i + 1)] = { x: c.x, y: c.y, z: c.z, r: 26, side: c.side, note: 'marker: something climbs up over the rim here to turn the walker back' }; });
      EDGEINFO.wallClimb.forEach((c, i) => { F.HOOKS['wall_climber_' + (i + 1)] = { x: c.x, y: c.y, z: c.z, r: 24, side: c.side, fromY: c.fromY, note: 'marker: something climbs down the rock wall here' }; });
      F.LANDMARKS.edge = { sides: Object.keys(E.SIDES).map(k => ({ side: k, stretches: E.SIDES[k].kinds.map(q => ({ from: q[0], to: q[1], kind: q[2] })), spurs: E.SIDES[k].spurs.filter(s => s[2] > 0).map(s => { const p = E.pt(k, s[0], 0); return { a: s[0], x: +p[0].toFixed(1), z: +p[1].toFixed(1) }; }) })), fences: EDGEINFO.fences, door: EDGEINFO.door, pass: { from: Pm.a, via: Pm.m, to: Pm.b }, exit: { x: Pm.exit[0], z: Pm.exit[1], r: Pm.exitR } }; }
    RD.uniforms = { tun: [PP(PT, TUN[0] - 1.2, 0, 0)[0], PP(PT, TUN[0] - 1.2, 0, 0)[2], PT.DX, PT.DZ], tun2: [TUN[1] - TUN[0] + 2.4, 4.7, deckOf(PT, TUN[0] - 1.2), slT()], br: [PP(PV, BR[0], 0, 0)[0], PP(PV, BR[0], 0, 0)[2], PV.DX, PV.DZ], br2: [BR[1] - BR[0], deckOf(PV, (BR[0] + BR[1]) / 2), 0, 0] };
    return { v: new Float32Array(V), i: new Uint32Array(I), chunks };
  };
  RD.tracks = TR; RD.cars = CARS; RD.pieces = PIECES;
  const byName = n => PIECES.find(p => p.name === n);
  RD.info = { TUN, BR, GUL, SHR, CARS, PIECES, SITES, HITCH, OLD, P: (n, t, q, h) => { init(); return PP(byName(n), t, q, h || 0); }, yaw: n => Math.atan2(byName(n).DX, byName(n).DZ) * 180 / Math.PI };
})();
