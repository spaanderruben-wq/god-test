(function () { const F = window.FOREST = window.FOREST || {};
  F.CRASH_TX = 1.86; F.CRASH_TZ = .08;
  F.buildCar = function (api, opts) {
    opts = opts || {}; const OLD = !!opts.wreck, CR = !!opts.crash, WR = OLD || CR, CRX = CR && !OLD, AX = OLD ? .5 : 0, TRK = opts.trunk || null, PI = Math.PI, sqrt = Math.sqrt, abs = Math.abs, cos = Math.cos, sin = Math.sin, pow = Math.pow;
    const clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t, L3 = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
    const add = (a, b, s) => [a[0] + b[0] * s, a[1] + b[1] * s, a[2] + b[2] * s], mul = (a, s) => [a[0] * s, a[1] * s, a[2] * s], nrm = api.math.nrm, cross = api.math.cross;
    let XF = null, NOSAG = false, LOWER = false, DOORF = false; const GQ = [], XA = 1.10;
    const sag = p => OLD ? [p[0], p[1] - (.05 + .012 * clamp(-p[0] / 2, -1, 1) - .01 * p[2]), p[2]] : p;
    let crush = p => p;
    const T = p => { const q = XF ? XF(p) : p; if (!WR || NOSAG) return q; if (!XF && p.b) { const b = crush(p.b), o = [p[0] - p.b[0], p[1] - p.b[1], p[2] - p.b[2]], l = Math.hypot(o[0], o[1], o[2]);
        if (l > 1e-5) { const c = crush([p.b[0] + o[0] / l * .01, p.b[1] + o[1] / l * .01, p.b[2] + o[2] / l * .01]), d = nrm([c[0] - b[0], c[1] - b[1], c[2] - b[2]]); return sag(add(b, d, l)); } return sag(b); }
      return sag(crush(q)); };
    const uvp = (i, j, p) => [p[0], p[1]];
    const inZ = p => p[0] > XA - .02;
    const LOg = (rings, k, uvf) => { const Rt = rings.map(r => r.map(T)), uq = (i, j) => uvf ? uvf(i, j, rings[i][j]) : [Rt[i][j][0], Rt[i][j][1]];
      if (!WR || NOSAG || XF || !rings.some(r => r.some(inZ))) { api.loft(Rt, 7, k + AX, (i, j) => uq(i, j)); return; }
      const nr = rings.length, np = rings[0].length; let i0 = 0;
      for (let i = 0; i < nr - 1; i++) { if (!(rings[i].some(inZ) || rings[i + 1].some(inZ))) continue; if (i > i0) { const o = i0; api.loft(Rt.slice(o, i + 1), 7, k + AX, (a, j) => uq(o + a, j)); }
        for (let j = 0; j < np - 1; j++) { const A = Rt[i][j], B = Rt[i][j + 1], C = Rt[i + 1][j + 1], D = Rt[i + 1][j], ua = uq(i, j), ub = uq(i, j + 1), uc = uq(i + 1, j + 1), ud = uq(i + 1, j);
          const ar = (P, Q, R) => { const c = cross([Q[0] - P[0], Q[1] - P[1], Q[2] - P[2]], [R[0] - P[0], R[1] - P[1], R[2] - P[2]]); return c[0] * c[0] + c[1] * c[1] + c[2] * c[2]; };
          if (ar(A, B, C) > 1e-12) api.tri(A, B, C, 7, k + AX, [ua, ub, uc]); if (ar(A, C, D) > 1e-12) api.tri(A, C, D, 7, k + AX, [ua, uc, ud]); }
        i0 = i + 1; }
      if (nr - 1 > i0) { const o = i0; api.loft(Rt.slice(o), 7, k + AX, (a, j) => uq(o + a, j)); } };
    const LO = (rings, k) => LOg(rings, k);
    const GLQ = fn => { const xf = XF; GQ.push(() => { XF = xf; fn(); XF = null; }); };
    const GLO = (rings, k, uvf) => api.loft(rings.map(r => r.map(T)), 7, k + AX, (i, j) => uvf(i, j, rings[i][j]));
    const QD = (a, b, c, d, k) => { const A = T(a), B = T(b), C = T(c), D = T(d); api.quad(A, B, C, D, 7, k + AX, [[A[0], A[1]], [B[0], B[1]], [C[0], C[1]], [D[0], D[1]]]); };
    const TR = (a, b, c, k) => { const A = T(a), B = T(b), C = T(c); api.tri(A, B, C, 7, k + AX, [[A[0], A[1]], [B[0], B[1]], [C[0], C[1]]]); };
    const BX = (c, ax, ay, az, k) => { const s = (i, j, l) => [c[0] + ax[0] * i + ay[0] * j + az[0] * l, c[1] + ax[1] * i + ay[1] * j + az[1] * l, c[2] + ax[2] * i + ay[2] * j + az[2] * l];
      QD(s(-1, -1, 1), s(1, -1, 1), s(1, 1, 1), s(-1, 1, 1), k); QD(s(1, -1, -1), s(-1, -1, -1), s(-1, 1, -1), s(1, 1, -1), k); QD(s(1, -1, 1), s(1, -1, -1), s(1, 1, -1), s(1, 1, 1), k);
      QD(s(-1, -1, -1), s(-1, -1, 1), s(-1, 1, 1), s(-1, 1, -1), k); QD(s(-1, 1, 1), s(1, 1, 1), s(1, 1, -1), s(-1, 1, -1), k); QD(s(-1, -1, -1), s(1, -1, -1), s(1, -1, 1), s(-1, -1, 1), k); };
    const TUBE = (pts, r0, r1, sides, k) => api.tube(pts.map(T), r0, r1, sides, 7, k + AX);
    const FAN = (c, pts, k) => { for (let i = 0; i < pts.length - 1; i++) TR(c, pts[i], pts[i + 1], k); };
    const VT = (a, b, c, ax) => api.tri(T(a), T(b), T(c), 9, ax || 2), VLO = (rings, ax) => api.loft(rings.map(r => r.map(T)), 9, ax || 2);
    const XC = 1.02, YC = .965, HW = .89, PP = [], rcR = .22, w0R = 1 - rcR / HW, x0R = -2.10 + .05 * w0R * w0R, XR1 = x0R + rcR, rcF = .30, w0F = 1 - rcF / HW, x0F = 2.15 - .10 * w0F * w0F, XF1 = x0F - rcF;
    for (let i = 0; i <= 24; i++) { const w = w0R * i / 24; PP.push([-2.10 + .05 * w * w, w * HW]); }
    for (let i = 1; i <= 16; i++) { const a = i / 16 * PI / 2; PP.push([x0R + rcR * (1 - cos(a)), w0R * HW + rcR * sin(a)]); }
    { const n = Math.ceil((XF1 - XR1) / .02); for (let i = 1; i < n; i++) PP.push([lerp(XR1, XF1, i / n), HW]); }
    for (let i = 16; i >= 1; i--) { const a = i / 16 * PI / 2; PP.push([x0F - rcF * (1 - cos(a)), w0F * HW + rcF * sin(a)]); }
    for (let i = 24; i >= 0; i--) { const w = w0F * i / 24; PP.push([2.15 - .10 * w * w, w * HW]); }
    const UL = [0]; for (let i = 1; i < PP.length; i++) UL.push(UL[i - 1] + Math.hypot(PP[i][0] - PP[i - 1][0], PP[i][1] - PP[i - 1][1])); const LT = UL[UL.length - 1], NP = PP.length;
    const PN = PP.map((p, i) => { if (!i) return [-1, 0]; if (i === NP - 1) return [1, 0]; const a = PP[i - 1], b = PP[i + 1], tx = b[0] - a[0], tz = b[1] - a[1], l = Math.hypot(tx, tz); return [-tz / l, tx / l]; });
    const seg = (arr, v) => { let lo = 0, hi = arr.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (arr[m] <= v) lo = m; else hi = m; } return lo; };
    const pl = u => { u = clamp(u, 0, LT); const i = Math.min(seg(UL, u), NP - 2), t = (u - UL[i]) / (UL[i + 1] - UL[i] || 1), a = PP[i], b = PP[i + 1], nx = lerp(PN[i][0], PN[i + 1][0], t), nz = lerp(PN[i][1], PN[i + 1][1], t), l = Math.hypot(nx, nz);
      return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), nx / l, nz / l]; };
    const PX = PP.map(p => p[0]), uX = x => { const i = Math.min(seg(PX, x), NP - 2), t = clamp((x - PX[i]) / (PX[i + 1] - PX[i] || 1), 0, 1); return lerp(UL[i], UL[i + 1], t); };
    const uZr = z => { let lo = 0, hi = uX(XR1); for (let i = 0; i < 30; i++) { const m = (lo + hi) / 2; if (pl(m)[1] < z) lo = m; else hi = m; } return lo; };
    const uZf = z => { let lo = uX(XF1), hi = LT; for (let i = 0; i < 30; i++) { const m = (lo + hi) / 2; if (pl(m)[1] > z) lo = m; else hi = m; } return lo; };
    const TX = 1.52, TZ = .12, TRR = .24, noseX = z => pl(uZf(Math.min(abs(z), HW - 1e-4)))[0], XK = [], sm = v => { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); };
    for (let x = XA + .06; x < 2.2; x += .11) XK.push(x);
    const tw = x => { if (x <= XK[0]) return 0; const i = Math.min(XK.length - 2, Math.floor((x - XK[0]) / .11)), f = clamp((x - XK[i]) / .11, 0, 1), a = (i % 2 ? -1 : 1) * KA[i % 11], b = (i % 2 ? 1 : -1) * KA[(i + 1) % 11]; return i ? lerp(a, b, f) : lerp(0, b, f); };
    const trk = y => { if (TRK) { const t = (y - TRK.p0[1]) / (TRK.p1[1] - TRK.p0[1]); return [lerp(TRK.p0[0], TRK.p1[0], t), lerp(TRK.p0[2], TRK.p1[2], t), TRK.r(Math.max(0, t * TRK.h)) + TRK.gap]; }
      const h = y - .2, rf = h < .35 ? TRR * (1.7 - .8 * (h + .4)) : 0; return [TX - .03 * y, TZ + .06 * y, Math.max(TRR * 1.12, rf) + .022]; };
    const HP = [1.60, .42, -.62], HA = nrm([.819, 0, .573]), KA = [1, .55, 1.25, .7, 1.1, .5, 1.2, .8, 1, .6, 1.1];
    if (WR) crush = p => { let x = p[0], y = p[1], z = p[2];
      if (x > .3 && x < XA) { const e = Math.exp(-pow((x - .75) / .22, 2)); if (y > 1.0) y -= .03 * e * clamp((y - 1.0) / .3, 0, 1) * clamp(.5 + z, 0, 1);
        if (abs(z) > .6 && y > .2 && y < 1.02) { const o = DOORF ? .012 * clamp((x - .5) / (XD1 - .5), 0, 1) : x > XD1 - .001 ? .03 * clamp((XA - x) / (XA - XD1), 0, 1) : 0; z += Math.sign(z) * o; if (DOORF) y -= .01 * clamp((x - .5) / (XD1 - .5), 0, 1); } }
      if (x <= XA) return [x, y, z];
      const nf = noseX(z), t = clamp((x - XA) / (nf - XA), 0, 1.15), tc = Math.min(t, 1);
      let zz = TZ + (z - TZ) * (1 - .22 * pow(tc, 1.5)); if (abs(z) > .45) zz += Math.sign(z) * (CRX ? .05 : .034) * sm(t / .3) * tw(x + .22 * (y - .55)) * clamp((abs(z) - .45) / .15, 0, 1);
      const [ax, az, rr] = trk(y - .05), dz = zz - az, a = abs(dz), ac = rr * .574, xf = a <= ac ? ax - sqrt(rr * rr - a * a) : ax - rr * .819 + (a - ac) * .70 * (1 - .25 * clamp((a - ac) / .6, 0, 1));
      let xx = XA + (xf - XA) * (t < 1 ? 1 - pow(1 - t, 1.6) : t);
      if (t > .82) xx -= (CRX ? .04 : .03) * sm((t - .82) / .12) * (.5 + .5 * tw(XK[0] + .11 * (abs(z) * 5 + y * 3)));
      y += (CRX ? .045 : .03) * sm(t / .4) * clamp((abs(z) - .5) / .3, 0, 1) * (tw(x + .3) * .5 + .5) * clamp((y - .5) / .25, 0, 1);
      if (LOWER && z < 0 && t > .6) { const w = sm((t - .6) / .2) * sm((zz - HP[2]) / .5), ph = 1.15 * w, hy = y - .17;
        y = .17 + hy * cos(ph) - .04 * w; xx += HA[0] * hy * sin(ph); zz += HA[2] * hy * sin(ph); }
      { const [bx, bz, br] = trk(y - .05), ex = xx - bx, ez = zz - bz, l = Math.hypot(ex, ez); if (l < br && xx > bx - br - .01) { const f = br / Math.max(l, 1e-4); if (l < 1e-4) { xx = bx - br; } else { xx = bx + ex * f; zz = bz + ez * f; } } }
      return [xx, y, zz]; };
    const YT = u => { const q = pl(u), x = q[0], w = q[1] / HW; if (x > XC) return YC - .12 * pow(Math.min(1, (x - XC) / (2.15 - XC)), 1.35) - (x > XF1 ? .04 * (1 - w) : 0); if (x > -1.6) return YC + .065 * (XC - x) / (XC + 1.6); return YC + .065 - (x < XR1 ? .012 * (1 - w) : 0); };
    const YS = u => { const x = pl(u)[0]; return YT(u) - (x > XC ? lerp(.11, .075, clamp((x - XC) / (2.15 - XC), 0, 1)) : .11); };
    const YL = u => { const q = pl(u), x = q[0], w = q[1] / HW; return x < XR1 ? .23 - .05 * w : x > XF1 ? .18 + .02 * (1 - w) : .18; };
    const gs = y => 1 - .065 * pow(Math.max(0, (.5 - y) / .3), 2) - .012 * pow(Math.max(0, (y - .62) / .25), 2);
    const DENTS = OLD ? [[-.72, .60, 1, .04, .26, .18, .3], [-1.55, .72, -1, .03, .2, .14, -.2], [.35, .5, 1, .03, .28, .14, .15], [-.5, .45, -1, .028, .22, .12, .1]] : opts.drive ? [] : [[2.03, .40, -1, .075, .19, .15, 0]];
    const dent = (x, y, sd) => { let d = 0; for (const D of DENTS) if (D[2] === sd) { const e = pow((x - D[0]) / D[4], 2) + pow((y - D[1]) / D[5], 2); if (e < 4) d += D[3] * Math.exp(-e * 1.5) + (D[6] ? D[3] * .5 * Math.exp(-pow((y - D[1] - D[6] * (x - D[0])) / .018, 2) - e * .8) : 0); } return d; };
    const S = (u, y, sd, off) => { const q = pl(u), yt = YT(u), ys = YS(u); let d;
      if (y <= ys) d = HW * (1 - gs(y)); else { const f = (y - ys) / (yt - ys); d = HW * (1 - gs(ys)) + .04 * f + .012 * f * f; }
      d += dent(q[0], y, sd); const o = off || 0, r = [q[0] - q[2] * (d - o), y, (q[1] - q[3] * (d - o)) * sd]; if (o) r.b = [q[0] - q[2] * d, y, (q[1] - q[3] * d) * sd]; return r; };
    const YBT = .47;
    const PS = (ua, ub, nu, yr, ny, sd, k, off) => { const U = []; for (let i = 0; i <= nu; i++) U.push(lerp(ua, ub, i / nu));
      if (WR && pl(ub)[0] > XA) { for (const x of XK) { const u = uX(x); if (u > ua + .008 && u < ub - .008) U.push(u); } U.sort((a, b) => a - b); }
      if (WR && !CRX && sd < 0 && pl(ub)[0] > 1.55 && !LOWER && U.some(u => yr(u)[0] < YBT - 1e-4)) {
        if (U.some(u => yr(u)[1] > YBT + 1e-4)) PSu(U, u => { const r = yr(u); return [Math.max(r[0], YBT), Math.max(r[1], YBT)]; }, ny, sd, k, off);
        LOWER = true; PSu(U, u => { const r = yr(u); return [Math.min(r[0], YBT), Math.min(r[1], YBT)]; }, ny, sd, k, off); LOWER = false; return; }
      PSu(U, yr, ny, sd, k, off); };
    const PSu = (U, yr, ny, sd, k, off) => { const R = []; for (const u of U) { const r = yr(u), ring = []; for (let j = 0; j <= ny; j++) ring.push(S(u, lerp(r[0], r[1], j / ny), sd, off)); R.push(ring); } LO(R, k); };
    const PSc = (ua, ub, nu, yr, sd, k, off) => { const m = u => { const r = yr(u); return [r[0], clamp(YS(u), r[0], r[1]), r[1]]; }; PS(ua, ub, nu, u => { const r = m(u); return [r[0], r[1]]; }, 2, sd, k, off); PS(ua, ub, nu, u => { const r = m(u); return [r[1], r[2]]; }, 1, sd, k, off); };
    const RA = .37, ACY = .335, WX = [1.30, -1.30], DB = .26, XD1 = .86, XB = -.35, REX = -1.195;
    const yE = u => { const x = pl(u)[0]; return x > -.9299 ? DB : .62 + (-.93 - x) / (-.93 - REX) * (YT(u) - .62); };
    const HUA = LT - .74, HUB = LT - .33, HTOP = u => YT(u) - .02, HBOT = u => lerp(.705, .66, clamp((u - HUA) / (HUB - HUA), 0, 1));
    const FOA = sd => opts.drive ? 0 : sd < 0 ? (OLD ? 0 : 1.05) : (OLD ? .96 : 0), ROA = sd => sd < 0 && OLD ? .785 : 0;
    const yr = x => x > -.35 ? 1.395 - .025 * pow((x + .35) / .6, 2) : 1.395 - .035 * pow((x + .35) / 1.31, 2);
    const zr = x => .655 - .05 * pow(clamp((-1 - x) / .7, 0, 1), 1.5);
    const BT = (x, sd) => { const u = uX(x); return S(u, YT(u), sd); };
    const G = (x, s, sd, off) => { const b = BT(x, 1), p = L3(b, [x, yr(x), zr(x)], s); p[2] += .02 * sin(PI * s) - (off || 0); p[2] *= sd; return p; };
    const xA = s => XC - .78 * s, xP = s => xA(s) - .16 + .05 * s, xQ = s => -1.18 + .18 * s, xH = s => -1.98 + .32 * s;
    const PGr = (s0, s1, ns, xr, nx, sd, off) => { const R = []; for (let i = 0; i <= ns; i++) { const s = lerp(s0, s1, i / ns), r = xr(s), ring = []; for (let j = 0; j <= nx; j++) ring.push(G(lerp(r[0], r[1], j / nx), s, sd, off)); R.push(ring); } return R; };
    const PG = (s0, s1, ns, xr, nx, sd, k, off) => LO(PGr(s0, s1, ns, xr, nx, sd, off), k);
    const PGg = (s0, s1, ns, xr, nx, sd, k) => GLO(PGr(s0, s1, ns, xr, nx, sd, 0), k, (i, j, p) => [p[0], p[1]]);
    const crB = (k, hc) => .03 * (1 - k * k) * clamp(hc / .5, 0, 1), crR = k => .055 * pow(Math.max(0, 1 - k * k), .6);
    const TBK = [0, .05, .30, .52, .72, .86, 1], TBL = CRX ? [.02, .045, .125, .035, .085, .045, -.005] : [.06, .09, .33, .08, .18, .10, -.01], uC0 = uX(XC);
    const bLift = (u, k) => { if (!WR) return 0; const tb = clamp((u - uC0) / (LT - uC0), 0, 1); let i = 0; while (i < TBK.length - 2 && tb > TBK[i + 1]) i++; return lerp(TBL[i], TBL[i + 1], (tb - TBK[i]) / (TBK[i + 1] - TBK[i])) * (.3 + .7 * (1 - k * k)) + (CRX ? .02 * (abs(((tb * 4.6 + k * .85) % 1 + 1) % 1 - .5) * 4 - 1) * clamp(tb * 3, 0, 1) * (1 - .4 * k * k) : 0); };
    const bonP = (u, k, nl) => { const e = S(u, YT(u), 1), x = pl(u)[0], ramp = clamp((XC + .2 - x) / .2, 0, 1); return [e[0] + .06 * (1 - k * k) * ramp, e[1] + crB(k, e[2]) + (nl ? 0 : bLift(u, k)), e[2] * k]; };
    const W = (s, k) => { const e = G(xA(s), s, 1), k2 = 1 - k * k; return [e[0] + .06 * k2, e[1] + lerp(crB(k, e[2]), crR(k), s), e[2] * k]; };
    const u0 = uX(xH(0)), e0 = G(xH(0), 0, 1);
    const H = (s, k) => { const e = G(xH(s), s, 1), uu = abs(k) * u0, hb = S(uu, YT(uu), k < 0 ? -1 : 1), bs = pow(1 - s, 1.5), k2 = 1 - k * k;
      return [e[0] + (hb[0] - e0[0]) * bs - .05 * k2 * s, e[1] + (hb[1] - e0[1]) * bs + crR(k) * s, e[2] * k + (hb[2] - e0[2] * k) * bs]; };
    const PK = (Fn, s0, s1, ns, k0, k1, nk, k, skip) => { if (!skip) { const R = []; for (let i = 0; i <= ns; i++) { const s = lerp(s0, s1, i / ns), ring = []; for (let j = 0; j <= nk; j++) ring.push(Fn(s, lerp(k0, k1, j / nk))); R.push(ring); } LO(R, k); return; }
      for (let i = 0; i < ns; i++) for (let j = 0; j < nk; j++) { const sa = lerp(s0, s1, i / ns), sb = lerp(s0, s1, (i + 1) / ns), ka = lerp(k0, k1, j / nk), kb = lerp(k0, k1, (j + 1) / nk); if (!skip((sa + sb) / 2, (ka + kb) / 2)) QD(Fn(sa, ka), Fn(sa, kb), Fn(sb, kb), Fn(sb, ka), k); } };
    const PKg = (Fn, s0, s1, ns, k0, k1, nk, k, skip) => { const uvf = (s, kk) => [lerp(-1, 1, (kk - k0) / (k1 - k0)), (s - s0) / (s1 - s0)];
      if (!skip) { const R = []; for (let i = 0; i <= ns; i++) { const s = lerp(s0, s1, i / ns), ring = []; for (let j = 0; j <= nk; j++) ring.push(Fn(s, lerp(k0, k1, j / nk))); R.push(ring); } GLO(R, k, (i, j) => uvf(lerp(s0, s1, i / ns), lerp(k0, k1, j / nk))); return; }
      for (let i = 0; i < ns; i++) for (let j = 0; j < nk; j++) { const sa = lerp(s0, s1, i / ns), sb = lerp(s0, s1, (i + 1) / ns), ka = lerp(k0, k1, j / nk), kb = lerp(k0, k1, (j + 1) / nk); if (skip((sa + sb) / 2, (ka + kb) / 2)) continue;
        const A = T(Fn(sa, ka)), B = T(Fn(sa, kb)), C = T(Fn(sb, kb)), D = T(Fn(sb, ka)); api.tri(A, B, C, 7, k + AX, [uvf(sa, ka), uvf(sa, kb), uvf(sb, kb)]); api.tri(A, C, D, 7, k + AX, [uvf(sa, ka), uvf(sb, kb), uvf(sb, ka)]); } };
    const rD = (x, z) => OLD ? .03 * Math.exp(-pow((x + .65) / .28, 2) - pow((z - .15) / .25, 2)) + .016 * Math.exp(-pow((x + 1.2) / .15, 2) - pow((z + .3) / .2, 2)) : 0;
    const roofY = (x, z) => yr(x) + crR(clamp(z / zr(x), -1, 1)) - rD(x, z);
    const bonY = (x, z) => { const u = uX(x), e = S(u, YT(u), 1), k = clamp(z / e[2], -1, 1); return e[1] + crB(k, e[2]) + bLift(u, k); };
    const bonXF = null;
    const lineS = (pts, sd, w, k) => { const R = pts.map(([u, y], i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)]; let du = b[0] - a[0], dy = b[1] - a[1]; const l = Math.hypot(du, dy) || 1; du /= l; dy /= l; return [S(u - dy * w, y + du * w, sd, .002), S(u + dy * w, y - du * w, sd, .002)]; }); LO(R, k === undefined ? 7 : k); };
    const meta = {};
    const uR = uX(XR1), uF = uX(XF1), xsB = [XR1, -1.30 - RA, REX, -1.30 + RA, XB, XD1, 1.30 - RA, 1.30 + RA, XF1];
    const archLo = u => { const x = pl(u)[0], dx = x - (x > 0 ? 1.3 : -1.3); return ACY + sqrt(Math.max(0, RA * RA - dx * dx)); };
    for (const sd of [-1, 1]) {
      const fc = WR ? [8, 9, 10] : [6, 7, 7], pieces = [[0, uR, 14, 0], [uF, HUA, fc[0], 0], [HUA, HUB, fc[1], 4], [HUB, LT, fc[2], 0]], KD = [0, 1, 3, 2, 2, 0, 1, 0], NS = [0, 10, 6, 0, 0, 0, 16, 0];
      for (let i = 0; i < 8; i++) pieces.push([uX(xsB[i]), uX(xsB[i + 1]), NS[i] || Math.max(2, Math.ceil((xsB[i + 1] - xsB[i]) / .09)), KD[i]]);
      for (const [ua, ub, n, kind] of pieces) { if (kind === 2) { PS(ua, ub, n, u => [YL(u), DB], 1, sd, 0); continue; }
        if (kind === 4) { PS(ua, ub, n, u => [YL(u), HBOT(u)], 5, sd, 0); PS(ua, ub, n, u => [HTOP(u), YT(u)], 1, sd, 0); continue; }
        if (kind === 3) { PS(ua, ub, n, u => [archLo(u), Math.min(yE(u), YS(u))], 6, sd, 0); PS(ua, ub, n, u => [YS(u), Math.max(YS(u), yE(u))], 2, sd, 0); continue; }
        const lo = kind === 1 ? archLo : YL; PS(ua, ub, n, u => [lo(u), YS(u)], 6, sd, 0); PS(ua, ub, n, u => [YS(u), YT(u)], 2, sd, 0); }
      PG(0, 1, 8, s => [xP(s), xA(s)], 2, sd, 0); PG(0, 1, 8, s => [xH(s), xQ(s) - .015], 8, sd, 0); PG(.92, 1, 1, s => [xQ(s) - .015, xP(s)], 14, sd, 0);
      PG(0, .035, 1, s => [XB - .05, XB], 1, sd, 7); PG(.89, .92, 1, s => [XB - .05, XB], 1, sd, 7); PG(.035, .89, 1, s => [XB - .05, XB], 1, sd, 7);
      if (!ROA(sd)) { lineS([[uX(-.93), DB], [uX(-.93), .62], [uX(REX), YT(uX(REX)) - .004]], sd, .0028); lineS([[uX(-.93), DB + .002], [uX(XB), DB + .002]], sd, .0028); }
      if (!ROA(sd) || !FOA(sd)) lineS([[uX(XB), DB], [uX(XB), YT(uX(XB)) - .004]], sd, .0028);
      if (!FOA(sd)) { lineS([[uX(XD1), DB], [uX(XD1), YT(uX(XD1)) - .004]], sd, .0028); lineS([[uX(XB), DB + .002], [uX(XD1), DB + .002]], sd, .0028); }
      PS(uX(-.93), uX(.93), 12, () => [.177, .232], 1, sd, 7, .004);
      PS(uX(1.69), LT, 12, u => [YL(u) - .004, YL(u) + .03], 1, sd, 7, .014);
      PS(0, uX(-1.80), 10, u => [YL(u) - .002, .36], 1, sd, 7, .005);
      { const ua = HUA, ub = HUB, top = HTOP, bot = HBOT, rim = [], mid = u => (bot(u) + top(u)) / 2;
        for (let i = 0; i <= 8; i++) { const u = lerp(ua, ub, i / 8); rim.push([u, bot(u)]); } rim.push([ub, mid(ub)]); for (let i = 8; i >= 0; i--) { const u = lerp(ua, ub, i / 8); rim.push([u, top(u)]); } rim.push([ua, mid(ua)], rim[0]);
        LO(rim.map(([u, y]) => [S(u, y, sd), S(u, y, sd, -.055)]), 7); PS(ua, ub, 6, u => [bot(u), top(u)], 2, sd, 12, -.055);
        const bowl = (t, rf, lit) => { const cu = lerp(ua, ub, t), cy = mid(cu), rb = Math.min(.05, (top(cu) - bot(cu)) / 2 - .006) * rf, R = [];
          for (const [f, o] of [[1, -.008], [.78, -.03], [.4, -.046], [.02, -.05]]) { const ring = []; for (let j = 0; j <= 12; j++) { const a = j / 12 * 2 * PI; ring.push(S(cu + cos(a) * rb * f, cy + sin(a) * rb * f, sd, o)); } R.push(ring); } LO(R, 12);
          const lr = []; for (let j = 0; j <= 10; j++) { const a = j / 10 * 2 * PI; lr.push(S(cu + cos(a) * rb * lit, cy + sin(a) * rb * lit, sd, -.028)); } FAN(S(cu, cy, sd, -.026), lr, 4); if (lit > .25) { const br = []; for (let j = 0; j <= 10; j++) { const a = j / 10 * 2 * PI; br.push([S(cu + cos(a) * rb * lit, cy + sin(a) * rb * lit, sd, -.027), S(cu + cos(a) * rb * .62, cy + sin(a) * rb * .62, sd, -.034)]); } LO(br, 7); } return S(cu, cy, sd, -.02); };
        let hp; if (WR && sd > 0) { const RS = api.rng(77), cu = lerp(ua, ub, .6); hp = S(cu, mid(cu), sd, -.03);
          for (let i = 0; i < 9; i++) { const j = Math.floor(RS() * (rim.length - 1)), a = rim[j], b = rim[j + 1], t = .3 + RS() * .4, cm = lerp(ua, ub, .5); TR(S(a[0], a[1], sd, -.004), S(b[0], b[1], sd, -.004), S(lerp(a[0], cm, t), lerp(a[1], mid(cm), t), sd, -.012 - RS() * .02), 2); } }
        else { bowl(.25, .85, .13); hp = bowl(.7, 1, .36);
          if (CRX) { const R = []; for (let i = 0; i <= 8; i++) { const u = lerp(ua, ub, i / 8), row = []; for (let j = 0; j <= 4; j++) row.push(S(u, lerp(bot(u), top(u), j / 4), sd, -.004)); R.push(row); }
            GLQ(() => GLO(R, 17, (i, j, p) => [p[2] * 2.5, p[1] * 2.5 + p[0]])); } }
        const ia = ua - .095, ib = ua - .015;   PSc(ia, ib, 4, u => [HTOP(u) - .055, HTOP(u)], sd, 8, .005);
        meta[sd < 0 ? 'headL' : 'headR'] = T(hp); meta[sd < 0 ? 'hazardFL' : 'hazardFR'] = T(S((ia + ib) / 2, HTOP((ia + ib) / 2) - .021, sd, .02)); }
      PSc(LT - .32, LT, 5, u => [.675, YT(u) - .03], sd, 7, .005);
      PS(LT - .50, LT, 6, u => [.27, .47 - .03 * (LT - u)], 2, sd, 7, .004); PS(LT - .82, LT - .58, 3, () => [.29, .43], 2, sd, 7, .004);
      PS(LT - .50, LT, 6, () => [.405, .42], 1, sd, 0, .009);
      PS(LT - .26, LT, 4, () => [.36, .47], 1, sd, 9, .012);
      { const ua = .38, ub = uX(XR1) - .17, bot = u => lerp(.86, .84, (u - ua) / (ub - ua)), top = u => YT(u) - .015, ui = 0;
        PSc(ua - .015, ub, 10, u => [bot(u) - .012, top(u) + .004], sd, 7, .004); PSc(ua, ub, 10, u => [bot(u) + .022, top(u) - .008], sd, 5, .007); PS(lerp(ua, ub, .84), ub, 3, u => [bot(u), bot(u) + .042], 1, sd, 8, .007);
        PS(lerp(ua, ub, .25), lerp(ua, ub, .9), 14, u => [bot(u) + .07, bot(u) + .08], 1, sd, 4, .011);
        for (const t of [.3, .62]) { const uc = lerp(ua, ub, t), yc = bot(uc) + .045, R = []; for (let i = 0; i <= 14; i++) { const a = i / 14 * 2 * PI; R.push([S(uc + cos(a) * .03, yc + sin(a) * .03, sd, .0095), S(uc + cos(a) * .022, yc + sin(a) * .022, sd, .0095)]); } LO(R, 5); }
        PS(lerp(ua, ub, .46), lerp(ua, ub, .48), 1, u => [bot(u) + .022, top(u) - .01], 1, sd, 7, .0092);
        const ut = lerp(ua, ub, .55), uh = lerp(ua, ub, .86); meta[sd < 0 ? 'tailL' : 'tailR'] = T(S(ut, (bot(ut) + top(ut)) / 2, sd, .02)); meta[sd < 0 ? 'hazardRL' : 'hazardRR'] = T(S(uh, bot(uh) + .008, sd, .02));
        lineS([[ua - .02, .84], [ua - .02, .615], [0, .615]], sd, .0028); }
      PS(0, .29, 4, () => [.585, .725], 1, sd, 7, .004); PS(0, .27, 4, () => [.60, .71], 1, sd, 9, .008);
      const oval = (uc, yc, ru, ry, n, sq) => Array.from({ length: n + 1 }, (_, i) => { const a = i / n * 2 * PI, c = cos(a), s2 = sin(a); return [uc + ru * Math.sign(c) * pow(abs(c), sq || 1), yc + ry * Math.sign(s2) * pow(abs(s2), sq || 1)]; });
      lineS([[uX(1.70), .36], [uX(1.75), .47], [uX(1.80), .57], [uX(1.85), .645]], sd, .0028); lineS([[uX(-1.70), .36], [uX(-1.76), .49], [uX(-1.83), .60], [uX(-1.87), .615], [uZr(.55), .615]], sd, .0028);
      if (sd > 0) lineS(oval(uX(-1.56), .80, .075, .062, 24, .45), sd, .0028); lineS(oval(LT - .64, .37, .022, .02, 12), sd, .0025);
      PS(LT - .275, LT, 4, () => [.348, .482], 1, sd, 7, .006);
      for (const y of [.70, .73]) PS(LT - .31, LT, 5, () => [y - .004, y + .004], 1, sd, 7, .011);
      for (const y of [.31, .35, .39, .43]) PS(LT - .48, LT - .29, 4, () => [y - .003, y + .003], 1, sd, 7, .009);
      for (let i = 0; i <= 3; i++) { const u = LT - .31 - i * .055; PS(u - .003, u + .003, 1, () => [.285, .445 - .03 * (LT - u)], 1, sd, 7, .009); }
      { const R = [], F2 = [], uc = LT - .70, yc = .36; for (let i = 0; i <= 14; i++) { const a = i / 14 * 2 * PI; F2.push(S(uc + cos(a) * .042, yc + sin(a) * .042, sd, .006)); R.push([S(uc + cos(a) * .052, yc + sin(a) * .052, sd, .006), S(uc + cos(a) * .042, yc + sin(a) * .042, sd, .006)]); } LO(R, 7); FAN(S(uc, yc, sd, .007), F2, 2); }
      PS(.66, .82, 2, () => [.40, .425], 1, sd, 5, .007);
      { const u = uZr(.50), p = S(u, .275, sd); { const R = []; for (const [x, r] of [[p[0] + .04, .045], [p[0] - .055, .047]]) R.push(Array.from({ length: 13 }, (_, i) => T([x, .275 + r * cos(i / 12 * 2 * PI), p[2] + r * sin(i / 12 * 2 * PI)]))); api.loft(R, 7, 3 + AX, (i, j) => [j / 12 * 2 * PI, i ? .047 : .045]); } const c = [p[0] - .05, .275, p[2]], r = []; for (let i = 0; i <= 12; i++) { const a = i / 12 * 2 * PI; r.push([p[0] - .05, .275 + .036 * cos(a), p[2] + .036 * sin(a)]); } FAN(c, r, 7); }
      for (const xw of WX) { const L = RA + .004, ez = (x, y) => S(uX(x), y, 1)[2] - .004, R = [], wall = [];
        R.push([[xw + L, .18, sd * ez(xw + L, .18)], [xw + L, .18, sd * .52]]);
        for (let i = 0; i <= 16; i++) { const a = i / 16 * PI, x = xw + L * cos(a), y = ACY + L * sin(a); R.push([[x, y, sd * ez(x, y)], [x - .03 * cos(a), y - .03 * sin(a), sd * .52]]); wall.push([x - .03 * cos(a), y - .03 * sin(a), sd * .52]); }
        R.push([[xw - L, .18, sd * ez(xw - L, .18)], [xw - L, .18, sd * .52]]); LO(R, 7); wall.unshift([xw + L, .18, sd * .52]); wall.push([xw - L, .18, sd * .52]); FAN([xw, .22, sd * .52], wall, 7); }
    }
    { const R = []; for (let i = 0; i <= 44; i++) { const u = LT * i / 44, y = YL(u), p = S(u, y, 1); let z = p[2]; if (WX.some(w => abs(p[0] - w) < RA + .03)) z = Math.min(z, .52); R.push([[p[0], y, -z], [p[0], y - .03, 0], [p[0], y, z]]); } LO(R, 7); }
    if (CRX) {
      for (const sd of [-1, 1]) { const ub = uF + .06, pts = [], r0 = sd < 0 ? .5 : .46; for (let i = 0; i <= 9; i++) pts.push([ub + i * .035, r0 - i * .024 + (i % 2 ? .02 : -.012)]); lineS(pts, sd, .0042); lineS([[ub + .09, .40], [ub + .14, .45], [ub + .2, .5], [ub + .22, .56]], sd, .003); lineS([[ub + .2, .35], [ub + .26, .39], [ub + .3, .46]], sd, .003); } }
    if (!WR) { const ub = uF + .10, pts = []; for (let i = 0; i <= 7; i++) pts.push([ub + i * .04, .50 - i * .028 + (i % 2 ? .022 : -.012)]); lineS(pts, -1, .004); lineS([[ub + .12, .43], [ub + .17, .47], [ub + .2, .52]], -1, .003); }
    const mirror = sd => { const cx = .70, cy = 1.035, R = [];
      for (let i = 0; i <= 6; i++) { const t = i / 6, z = lerp(.86, 1.085, t), sc = i === 6 ? .02 : t < .7 ? 1 : 1 - (t - .7) / .3 * .5, hx = .055 * sc, hy = .066 * sc, ring = [];
        for (let j = 0; j <= 12; j++) { const a = j / 12 * 2 * PI, ca = cos(a); ring.push([cx + (ca > 0 ? ca * hx * 1.3 : ca * hx * .5), cy + sin(a) * hy, sd * z]); } R.push(ring); }
      LO(R, 0); QD([cx - .03, cy - .05, sd * .89], [cx - .03, cy - .05, sd * 1.05], [cx - .03, cy + .052, sd * 1.05], [cx - .03, cy + .052, sd * .89], 2);
      BX([.73, .995, sd * .855], [.07, 0, 0], [0, .03, 0], [0, 0, .035], 7); };
    const hinge = (sd, hx, ang) => { if (!ang) return null; const hz = sd * (HW - .03), c = cos(ang), s = -sd * sin(ang); return p => { const dx = p[0] - hx, dz = p[2] - hz; return [hx + dx * c - dz * s, p[1], hz + dx * s + dz * c]; }; };
    const edge = (pts, sd, k, o) => LO(pts.map(([u, y]) => [S(u, y, sd), S(u, y, sd, -(o || .10))]), k);
    const door = (sd, ang) => { const ua = uX(XB), ub = uX(XD1); XF = hinge(sd, XD1 + .005, ang); DOORF = !XF;
      PS(ua, ub, 13, u => [DB, YS(u)], 5, sd, 0); PS(ua, ub, 13, u => [YS(u), YT(u)], 2, sd, 0);
      PG(0, .035, 1, s2 => [XB, xP(s2)], 10, sd, 7); PG(.89, .92, 1, s2 => [XB, xP(s2)], 10, sd, 7); PG(.035, .89, 8, s2 => [xP(s2) - .015, xP(s2)], 1, sd, 7);
      PG(.035, .89, 1, s2 => [XB, XB + .05], 1, sd, 7); if (CRX && sd > 0) GLQ(() => PGf(.035, .89, 16, s2 => [XB + .05, xP(s2) - .015], 22, sd, 18)); else if (!(OLD && sd < 0)) GLQ(() => PGg(.035, .89, 8, s2 => [XB + .05, xP(s2) - .015], 10, sd, OLD ? 14 : 13));
      PS(ua + .01, ub - .01, 8, u => [DB + .02, YT(u) - .01], 3, sd, 6, -.10);
      { const R = []; for (let i = 0; i <= 10; i++) { const u = lerp(ua, ub, i / 10); R.push([S(u, YT(u), sd), S(u, YT(u) - .01, sd, -.10)]); } LO(R, 7); }
      for (const u of [ua, ub]) { const R = []; for (let j = 0; j <= 6; j++) { const y = lerp(DB, YT(u), j / 6); R.push([S(u, y, sd), S(u, y, sd, -.10)]); } LO(R, 0); }
      { const R = []; for (let i = 0; i <= 8; i++) { const u = lerp(ua, ub, i / 8); R.push([S(u, DB, sd), S(u, DB, sd, -.10)]); } LO(R, 0); }
      BX(S(uX(.12), .70, sd, -.13), [.28, 0, 0], [0, .025, 0], [0, 0, .035], 6); BX(S(uX(.30), .80, sd, -.115), [.06, 0, 0], [0, .015, 0], [0, 0, .015], 7);
      { const u = uX(-.12); BX(S(u, .845, sd, .012), [.065, 0, 0], [0, .012, 0], [0, 0, .01], 0); PS(uX(-.2), uX(-.04), 1, () => [.825, .865], 1, sd, 7, .003); }
      mirror(sd); XF = null; DOORF = false; };
    const rdoor = (sd, ang) => { const ua = uX(REX), um = uX(-.93), ub = uX(XB); XF = hinge(sd, XB - .005, ang);
      PS(ua, um, 6, u => [Math.min(Math.max(DB, yE(u)), YS(u)), YS(u)], 3, sd, 0); PS(ua, um, 6, u => [Math.max(YS(u), yE(u)), YT(u)], 2, sd, 0);
      PS(um, ub, 8, u => [DB, YS(u)], 5, sd, 0); PS(um, ub, 8, u => [YS(u), YT(u)], 2, sd, 0);
      PG(0, .035, 1, s2 => [xQ(s2) - .015, XB - .05], 6, sd, 7); PG(.89, .92, 1, s2 => [xQ(s2) - .015, XB - .05], 6, sd, 7); GLQ(() => PGg(.035, .89, 6, s2 => [xQ(s2), XB - .05], 6, sd, CRX && sd > 0 ? 17 : 14)); PG(.035, .89, 4, s2 => [xQ(s2) - .015, xQ(s2)], 1, sd, 7);
      PS(uX(-.97), ub - .01, 6, u => [DB + .02, YT(u) - .01], 3, sd, 6, -.10);
      { const Q = []; for (let i = 0; i <= 8; i++) { const u = lerp(ua, ub, i / 8); Q.push([S(u, YT(u), sd), S(u, YT(u) - .01, sd, -.10)]); } LO(Q, 7); }
      edge([0, 1, 2, 3, 4, 5, 6].map(j => [ub, lerp(DB, YT(ub), j / 6)]), sd, 0); edge([[um, DB], [um, .45], [um, .62]].concat([1, 2, 3, 4].map(j => { const u = lerp(um, ua, j / 4); return [u, lerp(.62, YT(u), j / 4)]; })), sd, 0);
      edge([0, 1, 2, 3, 4, 5].map(i => [lerp(um, ub, i / 5), DB]), sd, 0);
      BX(S(uX(-.62), .70, sd, -.13), [.2, 0, 0], [0, .025, 0], [0, 0, .035], 6);
      { const u = uX(-.98); BX(S(u, .855, sd, .012), [.065, 0, 0], [0, .012, 0], [0, 0, .01], 0); PS(uX(-1.06), uX(-.9), 1, () => [.835, .875], 1, sd, 7, .003); }
      XF = null; };
    const apR = sd => { const um = uX(-.93), ub = uX(XB), R = []; for (let i = 0; i <= 6; i++) { const u = lerp(um, ub, i / 6); R.push([S(u, DB, sd), S(u, DB, sd, -.17)]); } LO(R, 0);
      edge([0, 1, 2, 3, 4, 5, 6].map(j => [ub, lerp(DB, YT(ub), j / 6)]), sd, 0); edge([[um, DB], [um, .62]].concat([1, 2, 3, 4].map(j => { const u = lerp(um, uX(REX), j / 4); return [u, lerp(.62, YT(u), j / 4)]; })), sd, 0);
      const P = []; for (let i = 0; i <= 5; i++) P.push([XB - .05, i / 5 * .92]); for (let i = 1; i <= 5; i++) P.push([lerp(XB - .05, xQ(.92) - .015, i / 5), .92]); for (let i = 1; i <= 5; i++) { const s2 = .92 - i / 5 * .92; P.push([xQ(s2) - .015, s2]); }
      LO(P.map(([x, s2]) => [G(x, s2, sd), G(x, s2, sd, .07)]), 7); };
    const apF = sd => { const ua = uX(XB), ub = uX(XD1), R = [];
      for (let i = 0; i <= 8; i++) { const u = lerp(ua, ub, i / 8); R.push([S(u, DB, sd), S(u, DB, sd, -.17)]); } LO(R, 0);
      for (const u of [ua, ub]) { const Q = []; for (let j = 0; j <= 6; j++) { const y = lerp(DB, YT(u), j / 6); Q.push([S(u, y, sd), S(u, y, sd, -.10)]); } LO(Q, 0); }
      const P = []; for (let i = 0; i <= 6; i++) P.push([xP(i / 6 * .92), i / 6 * .92]); for (let i = 1; i <= 6; i++) P.push([lerp(xP(.92), XB, i / 6), .92]); for (let i = 1; i <= 5; i++) P.push([XB, .92 - i / 5 * .92]);
      LO(P.map(([x, s2]) => [G(x, s2, sd), G(x, s2, sd, .07)]), 7); };
    for (const sd of [-1, 1]) { door(sd, FOA(sd)); rdoor(sd, ROA(sd)); if (FOA(sd)) apF(sd); if (ROA(sd)) apR(sd); }
    { const uC = uX(XC), R = [], RL = [], RR = [], SL = [], SR = [], N = WR ? 26 : 20, NKB = WR ? 16 : 14, US = [];
      for (let i = 0; i <= N; i++) US.push(lerp(uC, LT, pow(i / N, .9))); if (WR) { for (const tb of TBK) US.push(lerp(uC, LT, tb)); US.sort((a, b) => a - b); for (let i = US.length - 1; i > 0; i--) if (US[i] - US[i - 1] < .012) US.splice(US[i] === LT ? i - 1 : i, 1); }
      for (const u of US) { const ring = []; for (let j = 0; j <= NKB; j++) ring.push(bonP(u, lerp(-.93, .93, j / NKB))); R.push(ring);
        RL.push([bonP(u, -1), bonP(u, -.93)]); RR.push([bonP(u, .93), bonP(u, 1)]); const e2 = Math.max(.05, S(u, YT(u), 1)[2]), ka = clamp(1 - .048 / e2, 0, 1), kb = clamp(1 - .042 / e2, 0, 1); SL.push([add(bonP(u, -kb), [0, .002, 0], 1), add(bonP(u, -ka), [0, .002, 0], 1)]); SR.push([add(bonP(u, ka), [0, .002, 0], 1), add(bonP(u, kb), [0, .002, 0], 1)]); }
      LO(RL, 0); LO(RR, 0); XF = bonXF; LO(R, 0); LO(SL, 7); LO(SR, 7); XF = null;
      if (WR) { LO(US.map(u => [bonP(u, -1), bonP(u, -1, 1)]), 7); LO(US.map(u => [bonP(u, 1, 1), bonP(u, 1)]), 7);
        const KK = Array.from({ length: 13 }, (_, j) => lerp(-1, 1, j / 12)); LO([KK.map(k => bonP(uC, k, 1)), KK.map(k => bonP(uC, k))], 7); } }
    const nWc = (s, k) => { const a = W(s, k), b = W(s, k + .01), c = W(s + .01, k), n = nrm(cross([c[0] - a[0], c[1] - a[1], c[2] - a[2]], [b[0] - a[0], b[1] - a[1], b[2] - a[2]])); return n[1] < 0 ? mul(n, -1) : n; };
    const Wg = (s, k) => { const p = W(s, k), e = sm((s - .07) / .16) * sm((.95 - s) / .16) * sm((.95 - abs(k)) / .2), d = .06 * e * Math.exp(-pow((s - .45) / .34, 2) - pow((k + .38) / .5, 2)); return d > 1e-4 ? add(p, nWc(s, k), -d) : p; };
    const holeC = (s, k) => { const e = pow((s - .50) / .15, 2) + pow((k + .34) / .21, 2), n = sin(s * 41 + k * 29) * .22 + sin(k * 57 - s * 23) * .16 + sin(s * 97 + k * 13) * .08; return e < .8 + n * 1.4; };
    const PGf = (s0, s1, ns, xr, nx, sd, k) => { const R = PGr(s0, s1, ns, xr, nx, sd, 0), RF = api.rng(4242 + (sd > 0 ? 1 : 0));
      for (let i = 0; i < ns; i++) for (let j = 0; j < nx; j++) { const e = Math.min((i + .5) * (ns > 12 ? .75 : 1), (ns - i - .5) * .8, (j + .5) * 1.05, (nx - j - .5) * 1.05), w = .5 + 1.9 * RF() * RF() + (RF() < .08 ? 2.2 : 0); if (e > w) continue;
        const A = T(R[i][j]), B = T(R[i][j + 1]), C2 = T(R[i + 1][j + 1]), D = T(R[i + 1][j]), U = q => [q[0], q[1]]; api.tri(A, B, C2, 7, k + AX, [U(R[i][j]), U(R[i][j + 1]), U(R[i + 1][j + 1])]); api.tri(A, C2, D, 7, k + AX, [U(R[i][j]), U(R[i + 1][j + 1]), U(R[i + 1][j])]); } };
    const hole = (s, k) => { const e = pow((s - .42) / .3, 2) + pow((k + .42) / .4, 2), n = sin(s * 37 + k * 23) * .18 + sin(k * 51 - s * 19) * .12; return e < 1 + n; };
    PK(W, 0, .07, 1, -1, 1, 16, 7); PK(W, .95, 1, 1, -1, 1, 16, 7); PK(W, .07, .95, 6, -1, -.95, 1, 7); PK(W, .07, .95, 6, .95, 1, 1, 7);
    GLQ(() => CRX ? PKg(Wg, .07, .95, 26, -.95, .95, 40, 16, holeC) : PKg(W, .07, .95, WR ? 12 : 8, -.95, .95, WR ? 18 : 14, 13, OLD ? hole : null));
    if (WR && !CRX) {
      const RC = api.rng(515), nW = (s, k) => { const a = W(s, k), b = W(s, k + .01), c = W(s + .01, k), n = nrm(cross([c[0] - a[0], c[1] - a[1], c[2] - a[2]], [b[0] - a[0], b[1] - a[1], b[2] - a[2]])); return n[1] < 0 ? mul(n, -1) : n; };
      const crk = (P, wd) => { for (let i = 0; i < P.length - 1; i++) { const [sa, ka] = P[i], [sb, kb] = P[i + 1]; if (sa < .075 || sa > .945 || sb < .075 || sb > .945 || abs(ka) > .945 || abs(kb) > .945 || (OLD && (hole(sa, ka) || hole(sb, kb)))) continue;
          const A = W(sa, ka), B = W(sb, kb), n = nW(sa, ka), dv = nrm([B[0] - A[0], B[1] - A[1], B[2] - A[2]]), sv = mul(nrm(cross(dv, n)), wd / 2), A1 = add(A, n, .0012), B1 = add(B, n, .0012);
          QD(add(A1, sv, -1), add(B1, sv, -1), add(B1, sv, 1), add(A1, sv, 1), 15); } };
      for (const [cs, ck, nr, R0] of [[.42, -.42, 18, .85], [.36, .40, 11, .32]]) {
        for (let i = 0; i < nr; i++) { const a = (i + RC() * .6) / nr * 2 * PI, L = R0 * (.45 + RC() * .55), P = [], m = 7; let s = cs, k = ck; for (let j = 0; j <= m; j++) { const r = L * j / m, aa = a + (RC() - .5) * .35; P.push([cs + cos(aa) * r * .75, ck + sin(aa) * r]); } crk(P, .003 + RC() * .001);
          if (RC() < .5) { const j0 = 2 + Math.floor(RC() * 4), b = a + (RC() < .5 ? -1 : 1) * (.4 + RC() * .4), P2 = [P[j0]]; for (let j = 1; j <= 3; j++) { const r = L * (.12 + RC() * .1) * j; P2.push([P[j0][0] + cos(b) * r * .75, P[j0][1] + sin(b) * r]); } crk(P2, .0025); } }
        for (const rf of R0 > .5 ? [.44, .52, .62, .74] : [.05, .11, .19, .29]) { const n = Math.max(8, Math.round(rf * 70)); let P = []; for (let j = 0; j <= n; j++) { const a = j / n * 2 * PI, r = rf * (.85 + RC() * .3); if (RC() < .2) { crk(P, .0025); P = []; continue; } P.push([cs + cos(a) * r * .75, ck + sin(a) * r]); } crk(P, .0025); } } }
    { const wp = (k0, k1) => { const P = []; for (let i = 0; i <= 4; i++) P.push(add(W(.09 + i * .01 * (k1 - k0), lerp(k0, k1, i / 4)), [.005, .012, 0], 1)); TUBE(P, .008, .006, 4, 7); }; wp(-.85, -.08); wp(.02, .7); }
    { const R = [], N = 14, KK = j => lerp(-1, 1, j / N); R.push(Array.from({ length: N + 1 }, (_, j) => W(1, KK(j))));
      for (let i = 0; i <= 8; i++) { const x = lerp(.12, -1.55, i / 8); R.push(Array.from({ length: N + 1 }, (_, j) => { const k = KK(j); return [x, yr(x) + crR(k) - rD(x, zr(x) * k), zr(x) * k]; })); }
      R.push(Array.from({ length: N + 1 }, (_, j) => H(1, KK(j)))); LO(R, 0);
      LO(R.filter((r, i) => i % 2 === 0 || i === R.length - 1).map(r => r.filter((p, j) => j % 2 === 0).map(p => [p[0], p[1] - .035, p[2] * .96])), 6); }
    BX([-.15, 1.355, 0], [.06, 0, 0], [0, .008, 0], [0, 0, .09], 4); meta.dome = T([-.15, 1.34, 0]);
    { const y = roofY(-1.45, 0); for (const e of [-1, 1]) TR([-1.56, y - .005, e * .012], [-1.36, y - .005, e * .006], [-1.50, y + .06, 0], 7); }
    PK(H, 0, .10, 2, -1, 1, 16, 0); PK(H, .10, .13, 1, -1, 1, 16, 7); GLQ(() => PKg(H, .13, .93, 5, -.92, .92, 14, 14));
    { const hn = (s2, k) => { const a = H(s2, k), b = H(s2 + .02, k), c = H(s2, k + .02), n = nrm(cross([c[0] - a[0], c[1] - a[1], c[2] - a[2]], [b[0] - a[0], b[1] - a[1], b[2] - a[2]])); return n[0] > 0 ? mul(n, -1) : n; };
      const P = []; for (let i = 0; i <= 5; i++) { const s2 = lerp(.16, .30, i / 5), k = lerp(0, -.62, i / 5); P.push(add(H(s2, k), hn(s2, k), .012)); } TUBE(P, .007, .005, 4, 7);
      const p0 = add(H(.15, 0), hn(.15, 0), .006); TUBE([p0, add(p0, hn(.15, 0), .02)], .016, .013, 8, 7);
      for (const k of [-.33, .33]) { const p = bonP(uX(XC) + .07, k); BX([p[0], p[1] + .006, p[2]], [.012, 0, 0], [0, .006, 0], [0, 0, .006], 7); } } PK(H, .10, .93, 5, -1, -.92, 1, 7); PK(H, .10, .93, 5, .92, 1, 1, 7); PK(H, .93, 1, 1, -1, 1, 16, 7);
    { const SP = [[.03, -.004], [0, .026], [-.09, .05], [-.21, .046], [-.30, .024], [-.31, .008], [-.2, .006], [-.07, -.006], [.03, -.004]], R = [];
      for (let i = 0; i <= 14; i++) { const k = lerp(-1, 1, i / 14), h = H(1, k * .985), zs = h[2] * 1.03; R.push(SP.map(o => [h[0] + o[0], h[1] + o[1], zs])); } LO(R, 0);
      for (const r of [R[0], R[R.length - 1]]) { const c = [r[3][0] + .05, r[3][1] - .02, r[3][2]]; FAN(c, r, 0); }
      for (const e of [-1, 1]) { const h1 = H(1, e), h2 = H(.78, e); TR([h1[0] + .02, h1[1] + .035, h1[2] * 1.03], [h1[0] - .30, h1[1] + .02, h1[2] * 1.03], [h2[0] - .03, h2[1], h2[2] * 1.02], 0); }
      const a = H(1, -.13), b = H(1, .13); QD([a[0] - .25, a[1] + .0, a[2]], [b[0] - .25, b[1] + .0, b[2]], [b[0] - .29, b[1] + .002, b[2]], [a[0] - .29, a[1] + .002, a[2]], 5); }
    const WL = opts.wl || [0, 0, 0, 0], wheel = (xc, sd, st, flat, cb, zc, wl) => { NOSAG = true; const cy = (flat ? .262 : .322) + (wl || 0),   cs = cos(st), sn = sin(st), e1 = [cs, 0, sn], ax0 = [-sd * sn, 0, sd * cs], cc = cos(cb || 0), sc = sin(cb || 0);
      const ax = [ax0[0] * cc, sc, ax0[2] * cc], up = [-ax0[0] * sc, cc, -ax0[2] * sc], C = [xc, cy, sd * (zc || .77)], NA = 32, AXW = 1 + AX;
      const P = (th, r, w) => { const h = r * sin(th), v = -r * cos(th); let p = [C[0] + e1[0] * h + up[0] * v + ax[0] * w, C[1] + up[1] * v + ax[1] * w, C[2] + e1[2] * h + up[2] * v + ax[2] * w];
        if (flat && p[1] < .006) { const q = (.006 - p[1]) / .06 * .45; p = add(p, ax, w * Math.min(.7, q)); p[1] = .006; } return p; };
      const ringL = (prof, k, tread, na) => { na = na || NA; const R = []; for (let i = 0; i <= na; i++) { const th = i / na * 2 * PI; R.push(prof.map(([r, w]) => P(th, r, w))); }
        api.loft(R, 7, k + AX, (i, j) => [i / na * 2 * PI, tread ? 1 + prof[j][1] : prof[j][0]]); };
      const wt = (pts, k) => { const Q = pts.map(([th, r, w]) => P(th, r, w)), U = pts.map(([th, r]) => [th, r]); api.tri(Q[0], Q[1], Q[2], 7, k + AX, U); if (Q.length > 3) api.tri(Q[0], Q[2], Q[3], 7, k + AX, [U[0], U[2], U[3]]); };
      ringL([[.231, -.094], [.236, -.101], [.25, -.108], [.268, -.112], [.287, -.113], [.303, -.109], [.313, -.101]], 1);
      ringL([[.313, -.101], [.319, -.094], [.322, -.083], [.322, -.03], [.322, .03], [.322, .083], [.319, .094], [.313, .101]], 1, true);
      ringL([[.313, .101], [.303, .109], [.287, .113], [.268, .112], [.252, .107], [.244, .106], [.24, .109], [.236, .108], [.234, .101], [.231, .099]], 1);
      ringL([[.228, .100], [.226, .104], [.219, .105], [.213, .099], [.209, .086], [.203, .074], [.199, .058], [.198, .02], [.198, -.06], [.205, -.088], [.226, -.093]], 3);
      ringL([[0, -.08], [.199, -.08]], 7, false, 16);
      ringL([[.07, .010], [.166, .010], [.166, -.010], [.07, -.010]], 3, false, 24); ringL([[.07, .010], [.07, .044], [.066, .046], [.0, .046]], 3, false, 24);
      { const t0 = 3.75, t1 = 4.35, r0 = .118, r1 = .19, wa = -.032, wb = .036; for (const [a, b, c, d] of [[[t0, r1, wb], [t1, r1, wb], [t1, r0, wb], [t0, r0, wb]], [[t0, r1, wa], [t0, r1, wb], [t0, r0, wb], [t0, r0, wa]], [[t1, r1, wb], [t1, r1, wa], [t1, r0, wa], [t1, r0, wb]], [[t0, r1, wa], [t1, r1, wa], [t1, r1, wb], [t0, r1, wb]]]) wt([a, b, c, d], 7); }
      const wf = r => lerp(.047, .078, (r - .062) / (.2 - .062));
      for (let i = 0; i < 5; i++) for (const e of [-1, 1]) { const tc = .3 + i * 2 * PI / 5 + e * .1, RS = [.062, .1, .15, .2], hw = r => lerp(.011, .014, (r - .062) / .138) / r;
        for (let j = 0; j < 3; j++) { const ra = RS[j], rb = RS[j + 1], ta = tc + e * .02 * (ra - .062) / .14, tb = tc + e * .02 * (rb - .062) / .14, fa = wf(ra), fb = wf(rb), da = .022, db = .018;
          wt([[ta - hw(ra), ra, fa], [ta + hw(ra), ra, fa], [tb + hw(rb), rb, fb], [tb - hw(rb), rb, fb]], 3);
          wt([[ta + hw(ra), ra, fa], [ta + hw(ra), ra, fa - da], [tb + hw(rb), rb, fb - db], [tb + hw(rb), rb, fb]], 3);
          wt([[ta - hw(ra), ra, fa - da], [ta - hw(ra), ra, fa], [tb - hw(rb), rb, fb], [tb - hw(rb), rb, fb - db]], 3); } }
      ringL([[.03, .048], [.07, .048], [.075, .052]], 3, false, 24);
      for (let i = 0; i < 5; i++) { const tn = .3 + PI / 5 + i * 2 * PI / 5, rn = .046, hx = [], c0 = [sin(tn) * rn, -cos(tn) * rn];
        for (let j = 0; j <= 6; j++) { const a = j / 6 * 2 * PI, px = c0[0] + cos(a) * .0095, py = c0[1] + sin(a) * .0095; hx.push([Math.atan2(px, -py), Math.hypot(px, py)]); }
        for (const h of hx) if (h[0] < 0) h[0] += 2 * PI;
        for (let j = 0; j < 6; j++) { wt([[hx[j][0], hx[j][1], .048], [hx[j + 1][0], hx[j + 1][1], .048], [hx[j + 1][0], hx[j + 1][1], .06], [hx[j][0], hx[j][1], .06]], 3); wt([[tn, rn, .062], [hx[j][0], hx[j][1], .06], [hx[j + 1][0], hx[j + 1][1], .06]], 3); } }
      ringL([[.0, .064], [.018, .062], [.027, .057], [.03, .05]], 7, false, 20);
      NOSAG = false; };
    if (WR) { wheel(1.25, -1, -.24, OLD, -.13, .80, WL[0]); wheel(1.12, 1, .30, OLD, .17, .69, WL[1]); } else { { const st = opts.drive ? 0 : -.27; wheel(1.30, -1, st, false); wheel(1.30, 1, st, false); } } wheel(-1.30, -1, 0, OLD, 0, 0, WL[2]); wheel(-1.30, 1, 0, OLD, 0, 0, WL[3]);
    QD([-1.30, .30, -.78], [.95, .30, -.78], [.95, .30, .78], [-1.30, .30, .78], 6); QD([1.0, .30, -.78], [1.0, .30, .78], [1.0, .55, .78], [1.0, .55, -.78], 6);
    QD([-1.36, .30, -.78], [-1.30, .30, -.78], [-1.30, .30, .78], [-1.36, .30, .78], 6); QD([-1.36, .30, .78], [-1.36, .62, .78], [-1.36, .62, -.78], [-1.36, .30, -.78], 6);
    { const PR = [[1.03, .985], [.80, 1.0], [.60, .995], [.52, .975], [.475, .935], [.455, .84], [.47, .72], [.58, .62], [.78, .53], [.95, .50]], Z = [-.80, -.74, -.60, -.15, -.05, .05, .15, .60, .74, .80], R = [];
      for (const z of Z) { const e = abs(z) > .73 ? .03 : 0, c = abs(z) < .16 ? .025 : 0; R.push(PR.map(([x, y], i) => [x + (i >= 3 && i <= 6 ? e - c : 0), y, z])); } LO(R, 6);
      const HP = [[.63, .995], [.585, 1.04], [.51, 1.05], [.462, 1.037], [.452, 1.012]], HZ = [-.56, -.54, -.22, -.20], HR = HZ.map((z, i) => HP.map(([x, y], j) => [x, i === 0 || i === 3 ? lerp(y, .995, .85) : y, z])); LO(HR, 7);
      for (const r of [HR[0], HR[3]]) FAN([.55, .99, r[0][2]], r, 7);
      QD([.475, .925, -.54], [.475, .925, -.22], [.47, 1.03, -.22], [.47, 1.03, -.54], 7);
      for (const z of [-.30, -.45]) { const c = [.465, .975, z], P = [], Q = []; for (let i = 0; i <= 14; i++) { const a = i / 14 * 2 * PI; P.push([.466, .975 + .043 * cos(a), z + .043 * sin(a)]); Q.push([.462, .975 + .047 * cos(a), z + .047 * sin(a)]); }
        FAN(c, P, 7); LO([P, Q], 7); const a = z < -.4 ? -.6 : .5; TR([.462, .975, z - .004], [.462, .975, z + .004], [.462, .975 + .036 * cos(a), z + .036 * sin(a)], 9); }
      const vent = (x, y, z, hz) => { BX([x, y, z], [.012, 0, 0], [0, .033, 0], [0, 0, hz], 7); for (const dy of [-.017, 0, .017]) BX([x - .013, y + dy, z], [.003, 0, 0], [0, .004, 0], [0, 0, hz - .006], 6); };
      vent(.47, .905, -.085, .05); vent(.47, .905, .085, .05); vent(.485, .905, -.69, .045); vent(.485, .905, .69, .045);
      BX([.52, .66, 0], [.08, 0, 0], [0, .17, 0], [0, 0, .13], 6); BX([.446, .80, 0], [.006, 0, 0], [0, .045, 0], [0, 0, .095], 7); BX([.442, .80, 0], [.003, 0, 0], [0, .008, 0], [0, 0, .06], 2);
      for (const z of [-.065, 0, .065]) TUBE([[.452, .70, z], [.432, .70, z]], .016, .015, 8, 7); BX([.455, .855, 0], [.006, 0, 0], [0, .01, 0], [0, 0, .018], 7);
      BX([.47, .95, 0], [.012, 0, 0], [0, .055, 0], [0, 0, .11], 7); BX([.05, .40, 0], [.42, 0, 0], [0, .10, 0], [0, 0, .10], 6); BX([.20, .51, 0], [.05, 0, 0], [0, .012, 0], [0, 0, .05], 7); TUBE([[.20, .51, 0], [.18, .62, 0]], .009, .008, 5, 7); BX([.18, .64, 0], [.025, 0, 0], [0, .022, 0], [0, 0, .025], 7);
      BX([-.10, .525, 0], [.10, .02, 0], [0, .015, 0], [0, 0, .018], 7);
      BX([.462, .79, .40], [.004, 0, 0], [0, .003, 0], [0, 0, .2], 7); BX([.47, .695, .40], [.004, 0, 0], [0, .003, 0], [0, 0, .2], 7);
      for (const [z, w] of [[-.47, .025], [-.36, .035], [-.24, .025]]) BX([.80, .40, z], [.012, 0, 0], [0, .035, 0], [0, 0, w], 7); }
    { const C = [.22, .93, -.37], N = [-.906, -.423, 0], U = [-.423, .906, 0], Z = [0, 0, 1], P = []; for (let i = 0; i <= 24; i++) { const a = i / 24 * 2 * PI; P.push(add(add(C, U, .185 * cos(a)), Z, .185 * sin(a))); } TUBE(P, .017, .017, 6, 6);
      BX(C, mul(U, .055), mul(Z, .065), mul(N, .03), 6); for (const d of [[0, 1], [0, -1], [-1, 0]]) { const dv = add(mul(Z, d[1]), U, d[0]); BX(add(C, dv, .12), add(mul(Z, d[1] * .065), U, d[0] * .065), add(mul(U, d[1] ? .018 : 0), Z, d[1] ? 0 : .02), mul(N, .012), 6); }
      TUBE([add(C, N, -.02), add(C, N, -.34)], .03, .036, 6, 7); }
    const seat = zc => { const fb = [.927, .375, 0], ub = [-.375, .927, 0], base = [-.38, .55, zc];
      BX([-.12, .50, zc], [.24, .025, 0], [-.006, .06, 0], [0, 0, .25], 6); for (const e of [-1, 1]) BX([-.12, .575, zc + e * .215], [.22, .025, 0], [0, .05, 0], [0, 0, .04], 6);
      BX(add(base, ub, .33), mul(fb, .06), mul(ub, .31), [0, 0, .25], 6); for (const e of [-1, 1]) { const c = add(add(base, ub, .30), fb, .075); c[2] += e * .215; BX(c, mul(fb, .07), mul(ub, .25), [0, 0, .045], 6); }
      for (const e of [-1, 1]) TUBE([add(add(base, ub, .62), [0, 0, e * .07], 1), add(add(base, ub, .70), [0, 0, e * .07], 1)], .007, .007, 4, 7);
      BX(add(base, ub, .78), mul(fb, .05), mul(ub, .085), [0, 0, .13], 6); BX(add(add(base, ub, .33), fb, -.062), mul(fb, .004), mul(ub, .28), [0, 0, .22], 7); };
    seat(-.37); seat(.37);
    if (CRX) { const RG = api.rng(808), cube = (cx, cy, cz, sz) => { const a = RG() * PI, ca = cos(a) * sz, sa = sin(a) * sz; QD([cx + ca, cy, cz + sa], [cx - sa, cy, cz + ca], [cx - ca, cy, cz - sa], [cx + sa, cy, cz - ca], 15); };
      for (let i = 0; i < 60; i++) { const x = -.35 + RG() * .5; cube(x, .572 + .104 * (x + .12), .22 + RG() * .32, .005 + .004 * RG()); }
      for (let i = 0; i < 26; i++) { const u = uX(lerp(XB + .04, XD1 - .04, RG())), p = S(u, YT(u), 1, -.015 - RG() * .045); cube(p[0], p[1] + .004, p[2], .005 + .004 * RG()); }
      for (let i = 0; i < 14; i++) cube(.55 + RG() * .08, .998, .3 + RG() * .45, .005 + .004 * RG()); }
    { const fb = [.906, .42, 0], ub = [-.42, .906, 0], base = [-1.15, .53, 0]; BX([-.92, .47, 0], [.24, .02, 0], [0, .07, 0], [0, 0, .64], 6); BX(add(base, ub, .29), mul(fb, .06), mul(ub, .29), [0, 0, .64], 6);
      for (const z of [-.45, 0, .45]) { const c = add(base, ub, .68); c[2] = z; BX(c, mul(fb, .045), mul(ub, .07), [0, 0, .11], 6); for (const e of [-1, 1]) TUBE([add(add(base, ub, .57), [0, 0, z + e * .06], 1), add(add(base, ub, .62), [0, 0, z + e * .06], 1)], .006, .006, 4, 7); } }
    QD([-1.95, 1.01, -.72], [-1.36, 1.01, -.72], [-1.36, 1.01, .72], [-1.95, 1.01, .72], 6);
    for (const sd of [-1, 1]) { BX([XB, 1.13, sd * .735], [.055, 0, 0], [0, .19, 0], [0, 0, .015], 6);
      PG(0, 1, 6, s => [xP(s), xA(s)], 1, sd, 6, .03); PG(0, 1, 6, s => [xH(s), xQ(s) - .015], 6, sd, 6, .03);
      BX([.20, 1.335, sd * .33], [.10, -.012, 0], [.004, .008, 0], [0, 0, .2], 6); }
    TUBE([[.20, 1.37, 0], [.19, 1.33, 0]], .008, .008, 5, 7); BX([.17, 1.30, 0], [.022, 0, 0], [0, .032, 0], [0, 0, .11], 7); QD([.147, 1.274, -.1], [.147, 1.274, .1], [.147, 1.326, .1], [.147, 1.326, -.1], 2);
    meta.seat = T([-.50, 1.17, -.37]);
    if (OLD) {
      { if (api.mark) api.mark(1);
        const BONE = 19, RAG = 10, BLK = 7, KR = api.rng(5311), sub = api.math.sub, dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len = a => Math.hypot(a[0], a[1], a[2]);
        const rot = (v, k, a) => { const c = cos(a), s = sin(a), kv = cross(k, v), d = dot(k, v); return [v[0] * c + kv[0] * s + k[0] * d * (1 - c), v[1] * c + kv[1] * s + k[1] * d * (1 - c), v[2] * c + kv[2] * s + k[2] * d * (1 - c)]; };
        const prp = t => nrm(cross(t, abs(t[1]) > .9 ? [1, 0, 0] : [0, 1, 0])), ortho = (v, t) => nrm(sub(v, mul(t, dot(v, t))));
        const BN = (pts, R, sd, k, ref) => { const n = pts.length, rings = [];
          for (let i = 0; i < n; i++) { const t = nrm(sub(pts[Math.min(n - 1, i + 1)], pts[Math.max(0, i - 1)])); let e1 = ref ? sub(ref, mul(t, dot(ref, t))) : prp(t); e1 = len(e1) < 1e-6 ? prp(t) : nrm(e1); const e2 = cross(t, e1), r = Array.isArray(R[i]) ? R[i] : [R[i], R[i]], ring = [];
            for (let j = 0; j <= sd; j++) { const a = j / sd * 2 * PI + (sd === 4 ? PI / 4 : 0); ring.push(add(add(pts[i], e1, cos(a) * r[0]), e2, sin(a) * r[1])); } rings.push(ring); }
          LO(rings, k); };
        const LB = (a, b, r0, rs, r1, sd, k, ref) => { const d = sub(b, a), P = [0, .05, .17, .5, .83, .95, 1].map(t => add(a, d, t)); BN(P, [r0 * .5, r0, rs * 1.1, rs, rs * 1.15, r1, r1 * .5], sd, k, ref); };
        const EL = (c, X, Y, Z, nu, nv, k, f) => { const rings = []; for (let i = 0; i <= nv; i++) { const v = i / nv * PI, ring = [];
            for (let j = 0; j <= nu; j++) { const u = j / nu * 2 * PI, s = f ? f(u, v) : 1; ring.push(add(add(add(c, Z, -cos(v) * s), X, sin(v) * cos(u) * s), Y, sin(v) * sin(u) * s)); } rings.push(ring); } LO(rings, k); };
        const IK = (S, W, l1, l2, pole) => { const d = sub(W, S), D = Math.min(len(d), l1 + l2 - 1e-3), u = nrm(d), a = (l1 * l1 - l2 * l2 + D * D) / (2 * D), h = sqrt(Math.max(0, l1 * l1 - a * a)); return add(add(S, u, a), ortho(pole, u), h); };
        const bez = (p0, p1, p2, p3, t) => { const s = 1 - t; return [0, 1, 2].map(i => s * s * s * p0[i] + 3 * s * s * t * p1[i] + 3 * s * t * t * p2[i] + t * t * t * p3[i]); };
        const strip = (A, B, k) => LO([A, B], k);
        const WC = [.22, .93, -.37], WU = [-.423, .906, 0], WN = [-.906, -.423, 0], WZ = [0, 0, 1], RIM = a => add(add(WC, WU, .185 * cos(a)), WZ, .185 * sin(a));
        const SF = nrm([.16, .12, -1]), SU = ortho([.92, .38, .12], SF), SR = cross(SF, SU);
        const rest = RIM(-.62), CCk = [-.072, .028, 0], sko = add(add(rest, [0, 1, 0], .106), WN, .012);
        const SO = add(add(sko, SF, -CCk[0]), SU, -CCk[1]), SK = (x, y, z) => add(add(add(SO, SF, x), SU, y), SR, z);
        meta.corpse = T(SK(-.03, .0, 0));
        { const X0 = -.0464, Y0 = -.0286, ZOF = .012, AM = p => SK(X0 + p[0] * .001, Y0 + p[1] * .001, ZOF + p[2] * .001), SEC = s => { if (api.dbg) api.dbg({ sec: 'skull:' + s, skull: [SO, SF, SU, SR, X0, Y0, ZOF] }); };
          const smin = (a, b, k) => { const h = Math.max(k - abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * .25; }, smax = (a, b, k) => -smin(-a, -b, k);
          const eld = (p, c, r) => { const x = (p[0] - c[0]) / r[0], y = (p[1] - c[1]) / r[1], z = (p[2] - c[2]) / r[2], k0 = Math.hypot(x, y, z), k1 = Math.hypot(x / r[0], y / r[1], z / r[2]); return k0 * (k0 - 1) / (k1 || 1e-9); };
          const cap = (p, a, b, r) => { const pa = sub(p, a), ba = sub(b, a), h = clamp(dot(pa, ba) / dot(ba, ba), 0, 1); return len(sub(pa, mul(ba, h))) - r; };
          const capN = (p, P, r) => { let d = 1e9; for (let i = 0; i < P.length - 1; i++) d = Math.min(d, cap(p, P[i], P[i + 1], r)); return d; };
          const ALV = [[90, -37.5, 0], [81, -37.5, 14], [68, -37.5, 20.5], [51, -37, 24.5], [32, -36.5, 27]];
          const BD = p => { const x = p[0], y = p[1], az = abs(p[2]), q = [x, y, az];
            const cz = 72.5 - 10.5 * sm((x + 15) / 75), vy = (y - 42) / 81, vz = az / cz, ryz = Math.pow(Math.pow(abs(vy), 2.4) + Math.pow(vz, 2.4), 1 / 2.4);
            let d = (Math.hypot((x - 7) / 90, ryz) - 1) * 60;
            d = smax(d, -Math.max(52 + .3 * Math.max(0, az - 20) - x, y - 40), 10);
            d = smax(d, -26 + .22 * Math.max(0, -x - 10) - y, 12);
            d = smax(d, -eld(q, [42, 2, 65], [21, 24, 14]), 6);
            let f = Math.min(cap(q, [91, 38, 0], [83, 38, 24], 7), cap(q, [83, 38, 24], [69, 33, 46], 6.5));
            f = Math.min(f, cap(q, [88, 25, 0], [96, 8, 0], 5), cap(q, [80.5, 30, 10], [83.5, -6, 15], 5.5), cap(q, [67, 32, 47], [65, -4, 51], 5.5));
            f = smin(f, eld(q, [62, -9, 51.5], [13, 13, 9]), 6); f = smin(f, cap(q, [81, -4, 22], [71, -6, 44], 6), 6);
            f = smin(f, eld(q, [57, -18, 0], [35, 26, 40]), 8); f = smin(f, capN(q, ALV, 7), 7); f = smin(f, cap(q, [85, -43, 17], [81, -24, 18], 3.5), 3);
            f = smin(f, eld(q, [54, 8, 0], [30, 24, 26]), 10);
            f = smax(f, -eld(q, [54, -56, 0], [30, 12, 19]), 4);
            d = smin(d, f, 7); d = smin(d, eld(q, [-6, -20, 50], [9, 14, 8]), 5); return d; };
          const C0 = [12, 18, 0], hit = dv => { let a = 175; while (a > 0 && BD(add(C0, dv, a)) > 0) a -= 2.5; let b = a + 2.5; for (let i = 0; i < 14; i++) { const m = (a + b) / 2; if (BD(add(C0, dv, m)) > 0) b = m; else a = m; } return add(C0, dv, (a + b) / 2); };
          const ch0 = p => { const k = 80 / (p[0] - C0[0]); return [p[2] * k, C0[1] + (p[1] - C0[1]) * k]; }, dr = c => nrm([80, c[1] - C0[1], c[0]]), HP = c => hit(dr(c)), PM = {};
          const ch = p => { const key = p.join(','); if (PM[key]) return PM[key]; let c = ch0(p); for (let i = 0; i < 16; i++) { const h = HP(c), eu = p[2] - h[2], ev = p[1] - h[1], k = .75 * 80 / Math.max(20, h[0] - C0[0]); if (abs(eu) + abs(ev) < .03) break; c = [c[0] + k * eu, c[1] + k * ev]; } return (PM[key] = c); };
          const OB = a => { a = a * PI / 180; const c = cos(a), s = sin(a), n = s > 0 ? 6 : 4, cs = Math.sign(c) * pow(abs(c), 2 / 5), sn = Math.sign(s) * pow(abs(s), 2 / n), z = 31.5 + 19 * cs, y = 18 + 17 * sn - 2.6 * (cs + 1);     return ch([78 - 9 * cs + 1.5 * sn, y, z]); }, OBm = {}, OBc = a => OBm[a] || (OBm[a] = OB(a));
          const OS = (a0, a1, n) => { const P = []; for (let i = 0; i <= n; i++) P.push(OBc(lerp(a0, a1, i / n))); return P; };
          const RSP = (A, n) => { const P = A.map(ch), L = [0]; for (let i = 1; i < P.length; i++) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); const out = [];
            for (let i = 0; i <= n; i++) { const s = L[L.length - 1] * i / n; let k = 0; while (k < L.length - 2 && L[k + 1] < s) k++; const t = (s - L[k]) / (L[k + 1] - L[k] || 1); out.push([lerp(P[k][0], P[k + 1][0], t), lerp(P[k][1], P[k + 1][1], t)]); } return out; };
          const CS = [3, 2, 5, 3], RS = [3, 3, 2, 4, 3];
          const NC = [[[92, -45, 0], [95, -25, 0], [97, -8, 0], [99.5, 8, 0], [93, 35, 0], [96, 52, 0]], [[90, -45, 12], [89, -17, 12], [90, -2, 9], [95, 6, 3.2], [91, 36, 7], [95, 52, 9]],
            [[86, -44, 22], [86, -18, 19], 225, 195, 135, [91, 52, 25]], [[72, -41, 29], [77, -17, 44], 315, 345, 45, [79, 50, 46]], [[54, -37, 34], [57, -21, 57], [60, 2, 54], [63, 18, 50.5], [66, 35, 49], [72, 52, 46]]].map((c, i) => c.map((p, j) => typeof p === 'number' ? OBc(p) : i === 4 || j === 5 ? ch0(p) : ch(p)));
          const NOSE = { '0,1': [[95, -25, 0], [93, -24.5, 6], [91, -22, 10.5], [89, -17, 12]], '1,1': [[89, -17, 12], [89, -11, 11.9], [89.5, -6, 10.6], [90, -2, 9]], '1,2': [[90, -2, 9], [92, 2.5, 6], [95, 6, 3.2]], '0,3': [[99.5, 8, 0], [97.5, 7.3, 1.6], [95, 6, 3.2]] };
          const Hs = (i, j) => { if (j === 1 && i === 0 || j === 3 && i === 0) return RSP(NOSE['0,' + j], CS[0]); if (i === 2 && j === 2) return OS(225, 315, CS[2]); if (i === 2 && j === 4) return OS(135, 45, CS[2]);
            const a = NC[i][j], b = NC[i + 1][j], P = []; for (let s = 0; s <= CS[i]; s++) P.push([lerp(a[0], b[0], s / CS[i]), lerp(a[1], b[1], s / CS[i])]); return P; };
          const Vs = (i, j) => { if (i === 1 && (j === 1 || j === 2)) return RSP(NOSE['1,' + j], RS[j]); if (i === 2 && j === 2) return OS(225, 195, RS[2]); if (i === 2 && j === 3) return OS(195, 135, RS[3]);
            if (i === 3 && j === 2) return OS(315, 345, RS[2]); if (i === 3 && j === 3) return OS(345, 405, RS[3]);
            const a = NC[i][j], b = NC[i][j + 1], P = []; for (let s = 0; s <= RS[j]; s++) P.push([lerp(a[0], b[0], s / RS[j]), lerp(a[1], b[1], s / RS[j])]); return P; };
          const P3 = (c, sd) => AM(HP([c[0] * sd, c[1]]));
          SEC('face');
          for (const sd of [1, -1]) for (let i = 0; i < 4; i++) for (let j = 0; j < 5; j++) { if (i === 0 && (j === 1 || j === 2) || i === 2 && (j === 2 || j === 3)) continue;
            const B = Hs(i, j), Tp = Hs(i, j + 1), Lf = Vs(i, j), Rt = Vs(i + 1, j), na = CS[i], nb = RS[j], rings = [];
            for (let b = 0; b <= nb; b++) { const t = b / nb, ring = []; for (let a = 0; a <= na; a++) { const s = a / na; let c;
                if (b === 0) c = B[a]; else if (b === nb) c = Tp[a]; else if (a === 0) c = Lf[b]; else if (a === na) c = Rt[b];
                else c = [0, 1].map(e => (1 - t) * B[a][e] + t * Tp[a][e] + (1 - s) * Lf[b][e] + s * Rt[b][e] - ((1 - s) * (1 - t) * B[0][e] + s * (1 - t) * B[na][e] + (1 - s) * t * Tp[0][e] + s * t * Tp[na][e]));
                ring.push(P3(c, sd)); } rings.push(ring); } LO(rings, BONE); }
          SEC('vault');
          { const loop = []; const pushS = (P, rev) => { const Q = rev ? P.slice().reverse() : P; for (let k = loop.length ? 1 : 0; k < Q.length; k++) loop.push(Q[k]); };
            for (let i = 0; i < 4; i++) pushS(Hs(i, 0)); for (let j = 0; j < 5; j++) pushS(Vs(4, j)); for (let i = 3; i >= 0; i--) pushS(Hs(i, 5), 1);
            const mir = P => P.map(c => [-c[0], c[1]]); for (let i = 0; i < 4; i++) pushS(mir(Hs(i, 5))); for (let j = 4; j >= 0; j--) pushS(mir(Vs(4, j)), 1); for (let i = 3; i >= 0; i--) pushS(mir(Hs(i, 0)), 1);
            const A0 = nrm([80, -8, 0]), e1 = ortho([0, 1, 0], A0), e2 = [0, 0, 1], K = 7, rings = [];
            for (let k = 0; k <= K; k++) { const w = pow(k / K, 1.25), ring = []; for (let m = 0; m < loop.length - 1; m += 2) { const dv = dr(loop[m]); if (!k) { ring.push(AM(hit(dv))); continue; }
                const al = Math.acos(clamp(dot(dv, A0), -1, 1)), ps = Math.atan2(dot(dv, e2), dot(dv, e1)), a = al + (PI - al) * w, ax = add(mul(e1, cos(ps)), e2, sin(ps)); ring.push(AM(hit(add(mul(A0, cos(a)), ax, sin(a))))); }
              ring.push(ring[0]); rings.push(ring); } LO(rings, BONE);
            for (let m = 0; m + 2 < loop.length; m += 2) TR(AM(HP(loop[m])), AM(HP(loop[m + 1])), AM(HP(loop[m + 2])), BONE); }
          SEC('orbits');
          for (const sd of [1, -1]) { const E = [].concat(OS(225, 315, CS[2]), OS(315, 345, RS[2]).slice(1), OS(345, 405, RS[3]).slice(1), OS(45, 135, CS[2]).slice(1), OS(135, 195, RS[3]).slice(1), OS(195, 225, RS[2]).slice(1)).map(c => HP([c[0] * sd, c[1]]));
            const oc = mul(E.slice(0, -1).reduce((s, p) => add(s, p, 1), [0, 0, 0]), 1 / (E.length - 1)), ax = nrm([-1, .06, -.36 * sd]), R = (sc, dp) => E.map(p => AM(add(add(oc, sub(p, oc), sc), ax, dp)));
            LO([E.map(AM), R(1.03, 5)], BONE); LO([R(1.03, 5), R(.62, 26), R(0, 44)], BLK); }
          SEC('nose');
          { const half = [].concat(RSP(NOSE['0,1'], CS[0]), RSP(NOSE['1,1'], RS[1]).slice(1), RSP(NOSE['1,2'], RS[2]).slice(1), RSP(NOSE['0,3'], CS[0]).reverse().slice(1));
            const E = half.concat(half.slice(0, -1).reverse().slice(0, -1).map(c => [-c[0], c[1]])).map(c => HP(c)); E.push(E[0]);
            const oc = mul(E.slice(0, -1).reduce((s, p) => add(s, p, 1), [0, 0, 0]), 1 / (E.length - 1)), ax = nrm([-1, .1, 0]), R = (sc, dp) => E.map(p => AM(add(add(oc, sub(p, oc), sc), ax, dp)));
            LO([E.map(AM), R(.8, 10), R(.15, 34)], BLK); QD(AM([90, -22, 0]), AM([85, -24, 0]), AM([86, 2, 0]), AM([91, 0, 0]), BONE); }
          SEC('holes');
          for (const sd of [1, -1]) { const c = hit(nrm(sub([0, 0, 80 * sd], C0))), P = []; for (let j = 0; j <= 6; j++) { const a = j / 6 * 2 * PI; P.push(AM(add(c, [cos(a) * 4.5, sin(a) * 5, .6 * sd], 1))); } LO([P, P.map(() => AM(add(c, [0, 0, -3 * sd], 1)))], BLK); }
          { const c = hit(nrm(sub([-15, -40, 0], C0))), P = []; for (let j = 0; j <= 8; j++) { const a = j / 8 * 2 * PI; P.push(AM(add(c, [cos(a) * 17, -.7, sin(a) * 14], 1))); } LO([P, P.map(() => AM(add(c, [0, 2, 0], 1)))], BLK); }
          SEC('arches');
          for (const sd of [1, -1]) BN([[56, -9, 55.5], [44, -7, 62.5], [28, -5, 64], [14, -4, 58]].map(p => AM([p[0], p[1], p[2] * sd])), [[.0055, .0035], [.0045, .0025], [.0045, .0025], [.0055, .003]], 4, BONE, SU);
          SEC('mouth');
          { const M = [[34, 16], [46, 16.5], [58, 15.5], [66, 12.5], [72, 7], [74, 0], [72, -7], [66, -12.5], [58, -15.5], [46, -16.5], [34, -16]]; LO([M.map(m => AM([m[0], -45, m[1]])), M.map(m => AM([m[0] - 4, -74, m[1] * .9]))], BLK); }
          const JA = api.skullJaw === undefined ? -.19 : api.skullJaw, JQ = (p, s) => { let x = p[0] - 10, y = p[1] + 9, z = p[2]; const c = cos(JA), sn = sin(JA), c2 = cos(JA * .25), s2 = sin(JA * .25);
            [x, y] = [x * c - y * sn, x * sn + y * c]; [x, z] = [x * c2 - z * s2, x * s2 + z * c2]; const g = JA / -.19; return AM([x + 10 + 1.5 * g, y - 9 - 1.5 * g, z + 2.5 * g]); };
          SEC('jaw');
          { const BP = [[81, 0], [80, 11], [75, 18], [63, 23.5], [50, 26.5], [37, 30], [25, 39], [18, 45.5]], YT = [-63, -62, -60.5, -59, -58, -57, -56, -56], YB = [-95, -93, -88, -82, -76.5, -72, -68, -65], TK = [7.5, 7, 6.5, 6, 6, 5.5, 5, 4.5];
            const idx = [7, 6, 5, 4, 3, 2, 1, 0, 1, 2, 3, 4, 5, 6, 7], rings = [];
            for (let m = 0; m < idx.length; m++) { const i = idx[m], sd = m < 7 ? -1 : 1, P = [BP[i][0], BP[i][1] * sd], Q = BP[Math.max(0, i - 1)], R2 = BP[Math.min(7, i + 1)], tx = R2[0] - Q[0], tz = (R2[1] - Q[1]) * sd, tl = Math.hypot(tx, tz) || 1;
              let nx = tz / tl, nz = -tx / tl; if (i === 0) { nx = 1; nz = 0; } if (nx * (P[0] - 50) + nz * P[1] < 0) { nx = -nx; nz = -nz; }
              const t = TK[i], yt = YT[i], yb = YB[i], ym = (yt + yb) / 2, ch2 = i === 0 ? 3 : i === 1 ? 1.5 : 0, O = [[0, yt], [i === 0 ? 3 : t * .85, yt - 4], [i === 0 ? 5 : t, ym + 2], [t + ch2, yb + 7], [t * .4 + ch2 * .5, yb], [-t * .5, yb + 1.5], [-t, ym], [-t * .8, yt - 5], [0, yt]];
              rings.push(O.map(o => JQ([P[0] + nx * o[0], o[1], P[1] + nz * o[0]]))); }
            const cen = (i, sd) => JQ([BP[i][0] + 2, (YT[i] + YB[i]) / 2, BP[i][1] * sd]); rings.unshift(rings[0].map(() => cen(7, -1))); rings.push(rings[0].map(() => cen(7, 1))); LO(rings, BONE);
            for (const sd of [1, -1]) { const RY = [-66, -58, -47, -36, -27], XP = [19, 17, 15, 13.5, 12.5], XA2 = [34, 50, 48.5, 46, 44], RZ = [45.5, 46, 46, 46.5, 47], rr = [];
              for (let k = 0; k < 5; k++) { const xm = (XP[k] + XA2[k]) / 2, hl = (XA2[k] - XP[k]) / 2, ring = []; for (let j = 0; j <= 8; j++) { const a = j / 8 * 2 * PI; ring.push(JQ([xm + hl * cos(a), RY[k], (RZ[k] + 3.2 * sin(a)) * sd])); } rr.push(ring); }
              rr.unshift(rr[0].map(() => JQ([28, -68, RZ[0] * sd]))); rr.push(rr[0].map(() => JQ([27, -25.5, RZ[4] * sd]))); LO(rr, BONE);
              BN([[43, -31, 45], [40, -19, 44.5], [37, -10, 44]].map(p => JQ([p[0], p[1], p[2] * sd])), [[.0095, .0024], [.0068, .002], [.0035, .0016]], 4, BONE, SF);
              BN([[13, -29, 47.5], [11, -19, 48], [10, -12, 48.5]].map(p => JQ([p[0], p[1], p[2] * sd])), [[.006, .0035], [.0045, .0035], [.005, .0045]], 4, BONE, SF);
              const cc = JQ([10, -9, 49 * sd]), cx = sub(JQ([15, -9, 49 * sd]), cc), cy = sub(JQ([10, -5, 49 * sd]), cc), czv = sub(JQ([10, -9, 59 * sd]), cc); EL(cc, cx, cy, czv, 6, 3, BONE); } }
          SEC('teeth');
          { const TB = (c, tg, rd, up, w, d, h, tw, td) => { const s = (i, j, k) => { const f = k ? [tw, td] : [1, 1]; return add(add(add(c, tg, i * w * .5 * f[0]), rd, j * d * .5 * f[1]), up, k * h); };
              QD(s(-1, -1, 0), s(1, -1, 0), s(1, -1, 1), s(-1, -1, 1), BONE); QD(s(1, -1, 0), s(1, 1, 0), s(1, 1, 1), s(1, -1, 1), BONE); QD(s(1, 1, 0), s(-1, 1, 0), s(-1, 1, 1), s(1, 1, 1), BONE); QD(s(-1, 1, 0), s(-1, -1, 0), s(-1, -1, 1), s(-1, 1, 1), BONE); QD(s(-1, -1, 1), s(1, -1, 1), s(1, 1, 1), s(-1, 1, 1), BONE); };
            const ARC = [[[90, 0], [88.5, 4.5], [85.5, 9.5], [81, 14], [75, 17.5], [68, 20], [60, 22.5], [51, 24.5], [42, 26], [33, 27]], [[86.5, 0], [85, 3.5], [82.5, 7.5], [78, 12], [72.5, 15.5], [65.5, 18.5], [56.5, 21.5], [47.5, 23.5], [38.5, 25], [29, 26]]];
            const WD = [[8.5, 6.5, 7.5, 7, 6.5, 10, 9, 8.5], [5.5, 6, 7, 7, 7.5, 11, 10.5, 10]], DP = [[7, 6, 8, 9, 9, 11, 10.5, 10], [6, 6.5, 7.5, 7.5, 8, 10.5, 10, 9.5]], HT = [[10, 9, 10, 8, 7.5, 7, 6.5, 6], [9, 9, 10, 8, 7.5, 7, 6.5, 6]];
            const PL = [.24, .2, .12, .12, .12, .08, .08, .1];
            for (let jw = 0; jw < 2; jw++) for (const sd of [1, -1]) { const A = ARC[jw], L = [0]; for (let i = 1; i < A.length; i++) L.push(L[i - 1] + Math.hypot(A[i][0] - A[i - 1][0], A[i][1] - A[i - 1][1]));
              const at = s => { let k = 0; while (k < L.length - 2 && L[k + 1] < s) k++; const t = (s - L[k]) / (L[k + 1] - L[k]); return [lerp(A[k][0], A[k + 1][0], t), lerp(A[k][1], A[k + 1][1], t)]; };
              let s0 = 0; for (let i = 0; i < 8; i++) { const w = WD[jw][i], sc = s0 + w / 2; s0 += w; if (i === 7 && (jw === 0 ? sd < 0 : sd > 0)) continue; if (i < 7 && KR() < PL[i]) continue;
                const p = at(sc), p2 = at(sc + .5), tx = p2[0] - p[0], tz = p2[1] - p[1], tl = Math.hypot(tx, tz), tg = [tx / tl, 0, tz / tl * sd], rd = [tz / tl, 0, -tx / tl * sd], lean = i < 3 ? .26 - .06 * i : .04;
                const yg = jw ? lerp(-63, -57.5, sm((84 - p[0]) / 45)) : lerp(-45, -43.5, sm((86 - p[0]) / 45)), dn = jw ? 1 : -1, c = [p[0], yg - dn * 2.5, p[1] * sd], up = nrm(add([0, dn, 0], rd, lean));
                const mapP = jw ? (q => JQ(q)) : AM, cc = mapP(c), tgW = sub(mapP(add(c, tg, 1)), cc), rdW = sub(mapP(add(c, rd, 1)), cc), upW = sub(mapP(add(c, up, 1)), cc), tip = i < 2 ? .35 : i === 2 ? .5 : .85;
                TB(cc, tgW, rdW, upW, w * .96, DP[jw][i], HT[jw][i] + 2.5, i === 2 ? .55 : .9, tip); } } }
          SEC('end'); }
        const FM = SK(-.046, -.05, 0), C7 = [.0, 1.025, -.45], S1 = [-.305, .69, -.37];
        const SP = [], NS = 60; for (let i = 0; i <= NS; i++) SP.push(bez(S1, [-.255, .815, -.375], [-.12, .975, -.41], C7, i / NS));
        const NK = []; for (let i = 0; i <= 20; i++) NK.push(bez(C7, add(C7, nrm(sub(C7, SP[NS - 6])), .045), add(FM, SU, -.045), FM, i / 20));
        const along = (P, s) => { let acc = 0; for (let i = 1; i < P.length; i++) { const l = len(sub(P[i], P[i - 1])); if (acc + l >= s) { const t = (s - acc) / l; return [L3(P[i - 1], P[i], t), nrm(sub(P[i], P[i - 1]))]; } acc += l; } return [P[P.length - 1], nrm(sub(P[P.length - 1], P[P.length - 2]))]; };
        const plen = P => { let a = 0; for (let i = 1; i < P.length; i++) a += len(sub(P[i], P[i - 1])); return a; }, LS = plen(SP), LN = plen(NK);
        const VT_ = [];
        const vert = (p, tg, rb, hb, sp, tw, kind) => { const sd = ortho([0, 0, 1], tg), fw = cross(tg, sd); VT_.push({ p, tg, sd, fw, rb });
          BN([add(p, tg, -hb / 2), p, add(p, tg, hb / 2)], [rb * .82, rb * 1.02, rb * .82].map(r => [r, r * .85]), kind ? 5 : 4, BONE, fw);
          const b0 = add(p, fw, -rb * .9); BN([b0, add(add(b0, fw, -sp), tg, -sp * (kind === 2 ? .7 : .25))], [[.0042, .0065], [.003, .004]], 4, BONE, tg);
          BN([add(add(b0, sd, -tw), fw, -.006), add(add(b0, sd, tw), fw, -.006)], [.0045, .0045], 4, BONE); };
        for (let i = 0; i < 5; i++) { const [p, tg] = along(SP, .018 + i * .036); vert(p, tg, .021, .027, .04, .038, 1); }
        for (let i = 0; i < 12; i++) { const [p, tg] = along(SP, .19 + (LS - .2) * (11 - i) / 11); vert(p, tg, lerp(.0115, .017, i / 11), .019, .045, .03, 2); }
        const TH = VT_.slice(5);
        for (let i = 0; i < 7; i++) { const [p, tg] = along(NK, .012 + (LN - .03) * (6 - i) / 6); vert(p, tg, i === 0 ? .009 : .0085, .012, i === 6 ? .03 : .02, i === 0 ? .03 : .022, 0); }
        { const s0 = SP[0], s1 = SP[0], tg = nrm(sub(SP[3], SP[0])), sd = ortho([0, 0, 1], tg), fw = cross(tg, sd), P = [], R = [];
          for (let i = 0; i <= 4; i++) { const t = i / 4; P.push(add(add(s0, tg, -.02 - .1 * t), fw, -.012 - .025 * t * t)); R.push([lerp(.052, .012, t), lerp(.022, .006, t)]); } BN(P, R, 5, BONE, sd); }
        const RW = [.058, .077, .092, .104, .114, .121, .126, .127, .124, .116, .100, .082], RD = [.065, .09, .11, .125, .137, .145, .15, .148, .14, .125, .085, .055], RE = [2.55, 2.5, 2.48, 2.45, 2.42, 2.4, 2.38, 2.25, 2.1, 1.95, 1.6, 1.3];
        const ribPt = (i, s, ph) => { const V = TH[i], w = RW[i], dd = RD[i], h = (dd + .03) / 2, c0 = (dd - .03) / 2, drop = lerp(.03, .085, Math.min(1, i / 6)) * (1 - cos(ph)) / 2 + .01 * sin(ph);
          return add(add(add(V.p, V.sd, s * (w * sin(ph) + .012 * (1 - sin(ph)))), V.fw, c0 - h * cos(ph)), V.tg, -drop); };
        const RIB = (P, i) => { const V = TH[i], R = []; for (let j = 0; j < P.length; j++) R.push([lerp(.0062, .0056, j / P.length), .0026]); BN(P, R, 4, BONE, V.tg); };
        const SN = [];
        for (let i = 0; i < 12; i++) for (const s of [-1, 1]) { const n = 6, e = RE[i]; let P = []; for (let j = 0; j < n; j++) P.push(ribPt(i, s, lerp(.25, e, j / (n - 1))));
          if (s < 0 && i === 5) { RIB(P.slice(0, 4), i); const f0 = [-.06, .655, -.54], q = P.slice(3).map((p, j) => add(f0, [.045 * j, -.004 * j * j, .02 * sin(j)], 1)); RIB(q, i); continue; }
          if (s > 0 && i === 8) { RIB(P.slice(0, 4), i); continue; }
          if (s < 0 && i === 10) { const fl = [-.17, .60, -.47], q = P.map((p, j) => add(fl, [.03 * j, .0015 * j, -.006 * j], 1)); RIB(q, i); continue; }
          RIB(P, i); if (i < 7) SN.push(P[n - 1]); }
        { const a = TH[0], b = TH[6], top = add(add(a.p, a.fw, RD[0] + .012), a.tg, -.035), bot = add(add(b.p, b.fw, RD[6] + .004), b.tg, -.1), m1 = L3(top, bot, .22), tip = add(bot, sub(bot, m1), .18);
          BN([add(top, a.tg, .004), top, m1, L3(top, bot, .6), bot, tip], [[.006, .003], [.022, .005], [.016, .005], [.014, .0045], [.011, .004], [.003, .002]], 4, BONE, a.sd); }
        const T1 = TH[0], T2 = TH[1], T7 = TH[6], SH = s => add(add(add(T2.p, T2.sd, s * .168), T2.fw, .035), T2.tg, -.03);
        for (const s of [-1, 1]) { const g = SH(s), mt = add(add(T1.p, T1.fw, RD[0] + .01), T1.sd, s * .02), ac = add(add(g, T2.tg, .028), T2.fw, -.012);
          BN([mt, add(add(L3(mt, ac, .35), T2.fw, .012), T2.tg, .008), add(L3(mt, ac, .72), T2.fw, -.006), ac], [.007, .0055, .006, .007], 5, BONE);
          const sa = add(add(T1.p, T1.sd, s * .065), T1.fw, -.055), ia = add(add(T7.p, T7.sd, s * .095), T7.fw, -.075), gl = add(g, T2.fw, -.025); TR(sa, gl, ia, BONE); TR(sa, ia, add(L3(sa, ia, .5), T2.fw, -.012), BONE);
          BN([add(L3(sa, ia, .25), T2.fw, -.006), add(L3(sa, gl, .6), T2.fw, -.022), add(ac, T2.fw, -.006)], [.004, .006, .007], 4, BONE); }
        const PZ = -.37, HJ = s => [-.215, .618, PZ + s * .088];
        for (const s of [-1, 1]) { const z = v => PZ + s * v;
          const crest = [[-.325, .705, z(.035)], [-.31, .765, z(.085)], [-.27, .80, z(.125)], [-.215, .785, z(.14)], [-.175, .745, z(.128)]], mid = [[-.31, .675, z(.045)], [-.29, .715, z(.085)], [-.255, .725, z(.105)], [-.22, .71, z(.112)], [-.19, .685, z(.11)]], low = [[-.30, .655, z(.05)], [-.275, .66, z(.075)], [-.245, .655, z(.088)], [-.22, .65, z(.092)], [-.195, .645, z(.095)]];
          LO([crest, mid.map(p => add(p, [0, 0, -s * .012], 1)), low], BONE); BN(crest, [.006, .0075, .008, .0075, .006], 4, BONE);
          const ac = HJ(s); EL(add(ac, [0, 0, s * .012], 1), [.028, 0, 0], [0, .028, 0], [0, 0, s * .016], 7, 4, BONE, (u, v) => v < 1.2 ? .4 + .6 * sin(v) : 1);
          BN([ac, [-.25, .585, z(.075)], [-.245, .562, z(.06)], [-.20, .573, z(.04)], [-.15, .595, z(.018)], [-.138, .61, z(.006)]], [.01, .012, .013, .008, .007, .009], 5, BONE);
          BN([[-.19, .628, z(.085)], [-.16, .627, z(.05)], [-.138, .622, z(.012)]], [.008, .0065, .008], 5, BONE); }
        const KN = s => s < 0 ? [.225, .607, -.488] : [.228, .611, -.258], AN = s => s < 0 ? [.548, .368, -.515] : [.548, .37, -.235];
        for (const s of [-1, 1]) { const h = HJ(s), k = KN(s), an = AN(s), gt = [-.205, .632, PZ + s * .135], sh0 = [-.19, .622, PZ + s * .128];
          EL(h, [.022, 0, 0], [0, .022, 0], [0, 0, .022], 6, 4, BONE); BN([h, L3(h, gt, .55), gt], [.012, .0095, .012], 5, BONE);
          const fm = add(L3(sh0, k, .5), [0, -.008, 0], 1); BN([gt, sh0, L3(sh0, fm, .5), fm, L3(fm, k, .6), add(k, [-.035, 0, 0], 1)], [.018, .015, .0125, .012, .013, .022], 5, BONE, [0, 1, 0]);
          EL(k, [.026, 0, 0], [0, .022, 0], [0, 0, .036], 5, 4, BONE); EL(add(k, [.03, .018, 0], 1), [.008, .018, 0], [.006, -.003, 0], [0, 0, .018], 5, 3, BONE);
          const tb = add(k, [.022, -.018, 0], 1); LB(tb, an, .03, .0105, .018, 5, BONE, [0, 0, 1]); LB(add(tb, [-.01, -.012, s * .026], 1), add(an, [-.012, .004, s * .022], 1), .009, .0055, .009, 4, BONE);
          const heel = add(an, [-.042, -.045, s * .004], 1), toe = add(an, [.17, -.06, s * .02], 1);
          if (s > 0) {
            const SR_ = []; for (let i = 0; i <= 6; i++) { const t = i / 6, c = add(L3(heel, toe, t), [0, .022 + .03 * sin(PI * Math.min(1, t * 1.4)) * (1 - t * .5), 0], 1), w = .035 * (.75 + .4 * sin(PI * Math.min(1, .2 + t))), hh = .03 * (1 - .55 * t) + .012, ring = [];
              for (let j = 0; j <= 8; j++) { const a = j / 8 * 2 * PI; ring.push([c[0], c[1] + sin(a) * hh, c[2] + cos(a) * w]); } SR_.push(ring); } LO(SR_, BLK);
            BX(add(L3(heel, toe, .55), [0, -.006, 0], 1), [.13, -.004, 0], [0, .005, 0], [0, 0, .038], BLK); }
          else {
            EL(add(heel, [.02, .02, 0], 1), [.038, .004, 0], [0, .022, 0], [0, 0, .02], 5, 3, BONE); EL(add(an, [.035, -.03, 0], 1), [.03, -.01, 0], [0, .016, 0], [0, 0, .026], 5, 3, BONE);
            for (let m = 0; m < 5; m++) { const zo = (m - 2) * .016 + .003 * KR(), b0 = add(an, [.065, -.045, zo], 1), b1 = add(b0, [.065 - .006 * abs(m - 1), -.012, zo * .3], 1), b2 = add(b1, [.032 - .003 * m, -.003, zo * .15], 1);
              BN([b0, b1], [.0055, .0045], 3, BONE); BN([b1, b2, add(b2, [.012, -.001, 0], 1)], [.004, .0035, .003], 3, BONE); } } }
        const hand = (wr, dirs, k) => { EL(wr, [.014, 0, 0], [0, .008, 0], [0, 0, .016], 5, 3, k); for (const d of dirs) BN(d, d.map((p, i) => lerp(.0048, .0028, i / (d.length - 1))), 3, k); };
        {
          const s = -1, S = SH(s), a0 = -1.62, rimp = RIM(a0), rad = nrm(sub(rimp, WC)), W = add(add(rimp, WN, .085), rad, -.012), E = IK(S, W, .315, .245, [.1, -1, -.35]);
          LB(S, E, .024, .0105, .019, 6, BONE); LB(E, W, .016, .0065, .012, 5, BONE); LB(add(E, [0, -.01, .012], 1), add(W, [0, -.008, .014], 1), .01, .006, .014, 4, BONE);
          const F = []; for (let f = 0; f < 4; f++) { const a = a0 + (f - 1.5) * .11, rp = RIM(a), rr = nrm(sub(rp, WC)), o = add(rp, rr, -.004);
            F.push([add(add(W, WN, -.03), WZ, (f - 1.5) * .012), add(add(o, WN, .03), rr, .006), add(add(o, WN, .006), rr, .026), add(add(o, WN, -.016), rr, .022), add(add(o, WN, -.03), rr, .005)]); }
          const tp = RIM(a0 + .38), tr = nrm(sub(tp, WC)); F.push([add(W, WZ, .02), add(add(tp, WN, .04), tr, -.02), add(add(tp, WN, .02), tr, -.024), add(add(tp, WN, .0), tr, -.022)]); hand(W, F, BONE); }
        {
          const s = 1, S = SH(s), W = [.05, .642, -.30], E = IK(S, W, .315, .245, [-.6, -.4, .5]);
          LB(S, E, .024, .0105, .019, 6, BONE); LB(E, W, .016, .0065, .012, 5, BONE); LB(add(E, [0, .012, -.008], 1), add(W, [0, .012, -.012], 1), .01, .006, .014, 4, BONE);
          const F = []; for (let f = 0; f < 5; f++) { const b0 = add(W, [.018, -.004, (f - 2) * .013], 1), d = nrm([1, -.15, (f - 2) * .18 + (KR() - .5) * .3]), b1 = add(b0, d, .06), b2 = add(add(b1, d, .03 + .02 * KR()), [0, -.012, (KR() - .5) * .02], 1); F.push([b0, b1, b2]); }
          F.push([[.11, .615, -.37], [.135, .612, -.39]]); F.push([[.15, .608, -.31], [.165, .604, -.29]]); hand(W, F, BONE); }
        const rag = (pts, ws, k) => { const A = [], B = []; for (let i = 0; i < pts.length; i++) { const [p, w] = [pts[i], ws[i]]; A.push(add(p, w, .5 + .4 * KR())); B.push(add(p, w, -.5 - .4 * KR())); } strip(A, B, k); };
        for (const s of [-1, 1]) { const g = SH(s), up = T2.tg, fw = T2.fw, sd = T2.sd, ctr = add(g, sd, -s * .04);
          const P = [add(add(ctr, fw, .09), up, -.17), add(add(ctr, fw, .085), up, -.07), add(add(ctr, fw, .04), up, .025), add(add(ctr, fw, -.02), up, .04), add(add(ctr, fw, -.07), up, -.02), add(add(ctr, fw, -.075), up, -.12)];
          rag(P, P.map((p, i) => mul(sd, (s < 0 ? .07 : .05) * (i === 0 ? .4 : 1))), RAG); }
        { const P = [], W = []; for (let j = 0; j <= 6; j++) { const s = lerp(-1, 1, j / 6), p = add(add(add(T1.p, T1.sd, s * .09), T1.fw, -.03 + .03 * (1 - s * s)), T1.tg, .02 + .01 * s * s); P.push(p); W.push(mul(T1.tg, .035)); } rag(P, W, RAG); }
        { const V = TH[4], top = add(add(V.p, V.sd, -.118), V.fw, .05), P = []; for (let j = 0; j < 5; j++) P.push(add(top, [.01 * j, -.045 * j, -.012 * j + .004 * j * j], 1)); rag(P, P.map((p, j) => mul(nrm([1, 0, .3]), .05 - .008 * j)), RAG); }
        { const V = TH[8], top = add(add(V.p, V.sd, .1), V.fw, .1), P = []; for (let j = 0; j < 4; j++) P.push(add(top, [.012 * j, -.04 * j, .004 * j], 1)); rag(P, P.map(() => mul(nrm([1, 0, -.4]), .045)), RAG); }
        { const chest = (u, hgt) => {   const i = clamp(Math.round(hgt), 0, 11), V = TH[i], w = RW[i] + .008, d = RD[i] + .012, x = clamp(u, -.98, .98);
              return add(add(add(V.p, V.sd, x * w), V.fw, (d - .03) / 2 + (d + .03) / 2 * sqrt(1 - x * x) + .006), V.tg, -.05); };
          const P = [[-.42, 1.24, -.73], add(SH(-1), [-.03, .045, -.01], 1), add(SH(-1), [.025, .03, .03], 1)]; for (let j = 0; j <= 6; j++) P.push(chest(lerp(-.78, .62, j / 6), lerp(1.2, 8.5, j / 6)));
          P.push([-.11, .66, -.20], [-.20, .61, -.16], [-.24, .585, -.145]); const Wd = P.map((p, i) => { const t = nrm(sub(P[Math.min(P.length - 1, i + 1)], P[Math.max(0, i - 1)])); return mul(ortho(i > 2 && i < 10 ? TH[Math.min(11, i)].tg : [0, 1, 0], t), .046); });
          strip(P.map((p, i) => add(p, Wd[i], .5)), P.map((p, i) => add(p, Wd[i], -.5)), BLK);
          const L = [[-.30, .52, -.66], [-.26, .64, -.53], [-.19, .675, -.42], [-.17, .67, -.30], [-.20, .62, -.18], [-.24, .585, -.145]]; strip(L.map(p => add(p, [-.02, .02, 0], 1)), L.map(p => add(p, [.02, -.02, 0], 1)), BLK);
          BX([-.245, .575, -.135], [.03, -.01, 0], [.01, .025, 0], [0, 0, .012], BLK); }
        const lit = (c, r, ax, y) => { const n = 9, P = []; for (let j = 0; j <= n; j++) { const a = j / n * 2 * PI, g = r * (.6 + .5 * KR()); P.push([c[0] + cos(a) * g, y === undefined ? c[1] : y, c[2] + sin(a) * g * .8]); } for (let j = 0; j < n; j++) VT(c, P[j], P[j + 1], ax); };
        lit([-.26, .662, -.37], .055, 4); lit([-.25, .668, -.36], .03, 3); lit([-.05, .59, -.37], .06, 4); lit([.03, .596, -.42], .035, 3); lit([-.16, .575, -.55], .04, 4);
        for (let i = 0; i < 6; i++) lit([lerp(.38, .78, KR()), .302, lerp(-.62, -.14, KR())], .04 + .05 * KR(), KR() < .35 ? 3 : 4);
        if (api.mark) api.mark(0); }
      const RV = api.rng(9917);
      const patch = (fn, ca, cb, ra, rb, rot, ax) => { const n = 11, nz = Array.from({ length: n }, () => .5 + RV() * .65), cr = cos(rot), sr = sin(rot);
        const P = f => { const R = []; for (let j = 0; j <= n; j++) { const a = j / n * 2 * PI, g = nz[j % n] * f, la = cos(a) * ra * g, lb = sin(a) * rb * g; R.push(fn(ca + la * cr - lb * sr, cb + la * sr + lb * cr)); } return R; };
        const c = fn(ca, cb), o = P(1); if (ra * rb < .012) { for (let j = 0; j < n; j++) VT(c, o[j], o[j + 1], ax); return; } const m = P(.5); for (let j = 0; j < n; j++) VT(c, m[j], m[j + 1], ax); VLO([m, o], ax); };
      const onRoof = (x, z) => [x, roofY(x, z) + .005, z], onBon = (x, z) => [x, bonY(x, z) + .006, z], onSide = sd => (u, y) => S(u, y, sd, .004);
      const onWS = (s2, k) => add(W(s2, k), [.002, .006, 0], 1), onHatch = (s2, k) => add(H(s2, k), [-.004, .005, 0], 1), onSpo = (x, z) => [x, H(1, clamp(z / .63, -1, 1))[1] + .049, z];
      for (let i = 0; i < 13; i++) { const e = RV() < .7, z = e ? (RV() < .5 ? -1 : 1) * (.36 + RV() * .2) : (RV() - .5) * .6, x = lerp(-1.55, .1, pow(RV(), .7)), ra = .08 + RV() * .16, rb = .05 + RV() * .1, ro = RV() * 3; if ((i === 3 || i === 9) && e) patch(onRoof, x, z, ra * .55, rb * .6, ro, 2.3); }
      for (let i = 0; i < 7; i++) { const z = (RV() < .5 ? -1 : 1) * (.55 + RV() * .2), x = lerp(XC + .08, 1.35, RV()), ra = .1 + RV() * .12, rb = .04 + RV() * .05, ro = RV() * .4 - .2; if (i === 4) patch(onBon, x, z, ra * .55, rb, ro, 2.3); }
      for (const sd of [-1, 1]) { for (let i = 0; i < 5; i++) { const u = uX(lerp(-1.5, .7, (i + RV()) / 5)), rr = .1 + RV() * .12; if (i === (sd < 0 ? 3 : 1)) patch(onSide(sd), u, YT(u) - .018, rr * .7, .01, 0, 2.3); }
        for (let i = 0; i < 5; i++) { const u = uX(lerp(-1.9, .9, RV())), yy = .22 + RV() * .05, ra = .12 + RV() * .15, rb = .02 + RV() * .02; if (i < 2) patch(onSide(sd), u, yy, ra * .7, rb, 0, 2.3); } }
      patch(onSpo, -1.76, .34, .04, .09, 0, 2.3);
      for (let i = 0; i < 6; i++) patch(onWS, .035, -.85 + i * .33 + RV() * .08, .035, .14, 0, 4);
      for (let i = 0; i < 7; i++) patch(onRoof, lerp(-1.5, -.1, RV()), (RV() - .5) * 1.0, .06 + RV() * .14, .05 + RV() * .08, RV() * 3, 4);
      patch(onRoof, -.65, .15, .18, .14, .5, 4);
      for (let i = 0; i < 5; i++) patch(onBon, lerp(XC + .06, 1.32, RV()), (RV() - .5) * 1.2, .05 + RV() * .1, .05 + RV() * .1, RV() * 3, 4);
      patch(onSide(-1), uX(.3), YT(uX(.3)) - .007, .3, .009, 0, 4);
      for (let i = 0; i < 4; i++) patch(onHatch, .05, (RV() - .5) * 1.5, .04, .14, 0, 4);
      const leaf = (x, y, z, sz, ax) => { const a = RV() * PI, c = cos(a) * sz, s2 = sin(a) * sz; VT([x - c, y + .004, z - s2], [x + s2 * .4, y + .007, z - c * .4], [x + c, y + .004, z + s2], ax || 4); VT([x - c, y + .004, z - s2], [x + c, y + .004, z + s2], [x - s2 * .4, y + .007, z + c * .4], ax || 4); };
      for (let i = 0; i < 30; i++) { const k = (RV() - .5) * 1.8, p = W(.02 + RV() * .05, k); leaf(p[0] - .02, p[1], p[2], .02 + RV() * .03); }
      for (let i = 0; i < 18; i++) { const x = lerp(XC + .05, 1.4, RV()), z = (RV() - .5) * 1.4; leaf(x, bonY(x, z), z, .02 + RV() * .03); }
      for (let i = 0; i < 20; i++) { const x = lerp(-1.6, .05, RV()), z = (RV() - .5) * 1.1; leaf(x, roofY(x, z), z, .02 + RV() * .03); }
      for (let i = 0; i < 10; i++) { const k = (RV() - .5) * 1.6, p = H(.05, k); leaf(p[0] + .02, p[1], p[2], .02 + RV() * .025); }
      const BR = (pts, r0, r1) => api.tube(pts.map(p => T([p[0], roofY(p[0], p[1]) + r0 + .002, p[1]])), r0, r1, 5, 9, 3);
      BR([[-1.45, -.52], [-1.1, -.3], [-.8, -.05], [-.45, .22]], .022, .012); BR([[-1.1, -.3], [-1.0, -.5], [-.92, -.58]], .011, .006); BR([[-.8, -.05], [-.62, -.24]], .01, .005); BR([[-.25, .45], [0, .3], [.08, .1]], .014, .007);
      NOSAG = true;
      const blade = (bx, bz, h, lean, dir, w) => { const dx = cos(dir) * lean, dz = sin(dir) * lean, wa = RV() * PI, wx = cos(wa) * w, wz = sin(wa) * w, m = [bx + dx * .3, h * .55, bz + dz * .3], t = [bx + dx, h, bz + dz]; if (h < .3) { VT([bx - wx, 0, bz - wz], [bx + wx, 0, bz + wz], t); return; }
        VT([bx - wx, 0, bz - wz], [bx + wx, 0, bz + wz], [m[0] + wx * .6, m[1], m[2] + wz * .6]); VT([bx - wx, 0, bz - wz], [m[0] + wx * .6, m[1], m[2] + wz * .6], [m[0] - wx * .6, m[1], m[2] - wz * .6]); VT([m[0] - wx * .6, m[1], m[2] - wz * .6], [m[0] + wx * .6, m[1], m[2] + wz * .6], t); };
      for (let i = 0; i < 100; i++) { const u = RV() * LT, sd = RV() < .5 ? -1 : 1, q = pl(u), dist = -.05 + pow(RV(), 1.6) * .5, bx = q[0] + q[2] * dist, bz = (q[1] + q[3] * dist) * sd, n = 3 + Math.floor(RV() * 4);
        for (let b = 0; b < n; b++) { const ox = (RV() - .5) * .12, oz = (RV() - .5) * .12, h = .12 + RV() * .38 * (dist < .15 ? 1.25 : .9); blade(bx + ox, bz + oz, h, .04 + RV() * .16, Math.atan2(q[3] * sd, q[2]) + (RV() - .5) * 2.2, .006 + RV() * .006); } }
      for (let i = 0; i < 45; i++) { const x = 2.05 + RV() * .3, z = (RV() - .5) * 1.2; blade(x, z, .3 + RV() * .32, .05 + RV() * .1, PI + (RV() - .5) * 1.5, .007); }
      for (const xw of WX) for (const sd of [-1, 1]) for (let i = 0; i < 15; i++) { const x = xw + (RV() - .5) * .8, z = sd * (.62 + RV() * .35); blade(x, z, .15 + RV() * .35, .05 + RV() * .1, RV() * 2 * PI, .007); }
      for (let i = 0; i < 25; i++) { const a = RV() * 2 * PI, r = .4 + RV() * 1.6; leaf(lerp(-2.4, 2.5, RV()), .0, (1.0 + RV() * .7) * (RV() < .5 ? -1 : 1), .03 + RV() * .03, 4); }
      NOSAG = false;
    }
    if (WR) { meta.tree = [TX, 0, TZ]; meta.treeR = TRR; } if (CR) meta.deadR = 1;
    if (api.split) api.split('glass'); for (const g of GQ) g();
    meta.len = 4.25; meta.wid = 1.78; meta.hgt = 1.45; return meta;
  };
  F.buildCarColor = function (mat, aux, u, v) {
    if (Math.round(mat) === 9) { const n = .5 + .5 * Math.sin(u * 13 + v * 7) * Math.sin(u * 5 - v * 11); return aux > 3.5 ? [.20 + .06 * n, .12 + .03 * n, .06] : aux > 2.5 ? [.15, .10, .07] : [.07 + .03 * n, .15 + .04 * n, .05]; }
    const wr = aux % 1 > .25, k = Math.floor(aux + .01);
    const P = [[.62, .035, .03], [.04, .04, .045], [.05, .07, .085], [.62, .63, .65], [.86, .88, .9], [.42, .0, .025], [.17, .16, .15], [.022, .022, .025], [.9, .45, .05], [.85, .85, .82], [.09, .10, .12], [.40, .35, .30], [.70, .72, .76], [.55, .62, .68], [.40, .46, .50], [.85, .88, .86]];
    let c = (P[k] || [.5, .5, .5]).slice();
    if (wr) { const m = .5 + .5 * Math.sin(u * 7.3 + v * 3.1) * Math.sin(u * 2.1 - v * 9.7), dirt = Math.max(0, Math.min(1, (.75 - v) / .6));
      if (k === 0) c = [.30 - .08 * m, .075, .055]; if (k === 3) c = [.32, .22, .14]; if (k === 12) c = [.35, .34, .32]; if (k === 2) c = [.07, .08, .06]; if (k === 11) c = [.27, .25, .21];
      c = c.map((x, i) => x * (1 - .55 * dirt) + [.10, .08, .05][i] * .55 * dirt); }
    return c;
  };
})();
