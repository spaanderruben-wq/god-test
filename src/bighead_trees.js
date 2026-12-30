(function () {
  'use strict';
  const BM = typeof window !== 'undefined' && window.FOREST && window.FOREST.bigheadMove ? window.FOREST.bigheadMove : require('./bighead_move.js');
  const { add, sub, mul, mad, dot, ln, un, lerp, clamp, smooth, wrap, rot, app, rz, keys } = BM.vec, { H, TAB } = BM;
  const sin = Math.sin, cos = Math.cos, pi = Math.PI, sqrt = Math.sqrt, exp = Math.exp, atan2 = Math.atan2, floor = Math.floor, abs = Math.abs, min = Math.min, max = Math.max, RAD = pi / 180;
  const hyp = (x, y) => sqrt(x * x + y * y), sq = x => x * x, cu = x => x * x * x, p8 = x => { x = x * x; x = x * x; return x * x; };
  const pmod = (x, m) => { const r = x % m; return r < 0 ? r + m : r; }, pround = x => { const f = floor(x), d = x - f; return d < .5 ? f : d > .5 ? f + 1 : f % 2 ? f + 1 : f; };
  const MODES = ['stand', 'walk', 'run', 'trees', 'hang', 'stare', 'over', 'land'], KNOWN = {}; MODES.forEach(m => { KNOWN[m] = 1; });
  const TM = { trees: 1, hang: 1, stare: 1, over: 1, land: 1 }, OL = { over: 1, land: 1 };
  const LEAD = { stand: 0, walk: .45, run: .85, trees: .8 }, FAR = { stand: .30, walk: 1.25, run: 1.7, trees: .85 }, UP = { walk: .20, stand: .18, run: .28, trees: .32 }, STEPS = { stand: 1, trees: 1, over: 1, land: 1 };
  const HEAD = { stand: 1, walk: .8, run: .5, trees: .7, hang: .6, stare: 0, over: .8, land: .2 }, DRIP = { hang: .55, stare: .32, stand: 1.6, trees: .9, over: .22, land: .4 };
  const ENDS = [-2.05, -1.4, 1.4, 2.05], ENDS6 = [-2.05, -1.4, -.7, .7, 1.4, 2.05], TRY = [[1, 0], [.5, .5], [0, 1], [.5, 0], [0, .5]];
  function forest(src) {
    if (src && !Array.isArray(src) && src.find) return src;
    if (typeof src === 'function') return { find(x, y, R) {
      const o = []; for (const q of src(x, y, R)) { if (q[3] !== undefined && q[3] < 5) continue; const id = (Math.imul(Math.round(q[0] * 100), 73856093) ^ Math.imul(Math.round(q[1] * 100), 19349663)) & 0x7fffffff; if (hyp(q[0] - x, q[1] - y) < R) o.push([q[0], q[1], q[2], id, q[3], q[4]]); }
      return o.sort((a, b) => a[3] - b[3]);
    } };
    const C = 8, G = new Map(), L = (src || []).map((q, i) => [+q[0], +q[1], +q[2], i, q[3], q[4]]);
    for (const w of L) { const k = floor(w[0] / C) * 100003 + floor(w[1] / C); let l = G.get(k); if (!l) G.set(k, l = []); l.push(w); }
    return { all: L, find(x, y, R) {
      const o = [], x1 = floor((x + R) / C), y0 = floor((y - R) / C), y1 = floor((y + R) / C);
      for (let i = floor((x - R) / C); i <= x1; i++) for (let j = y0; j <= y1; j++) { const l = G.get(i * 100003 + j); if (l) for (const w of l) if (hyp(w[0] - x, w[1] - y) < R) o.push(w); }
      return o.sort((a, b) => a[3] - b[3]);
    } };
  }
  const fromGame = f => (x, y, r) => f(-x, y, r).map(q => [-q[0], q[1], q[2], q[3], q[4]]);
  function fitBody(T) { const S = (T.rig.spine_L[0] + T.rig.spine_L[1]) * .95; for (const k in TM) { const m = T.modes[k], l = hyp(m.pf, m.pz); if (l > S) { m.pf *= S / l; m.pz *= S / l; } } return T; }
  class TreeMover extends BM.Mover {
    constructor(o) {
      const f = forest(o.near || o.trunks), st = o.states.map(q => { if (!KNOWN[q.mode]) throw new Error('bighead_trees: mode ' + q.mode); return q; }).sort((a, b) => a.t - b.t); if (TM[st[0].mode]) throw new Error('bighead_trees: begin with stand, walk or run');
      super(Object.assign({}, o, { trunks: [], near: (x, y, r) => f.find(x, y, r), states: [st[0]] }));
      const s = this, T = s.T; s.forest = f; s.states = st; s.groundf = o.ground || null; s.TO = Object.assign({}, T.trees, T.over.hands); s.stat = { few: 0, step_back: 0, forced: 0, stall_s: 0, steps: 0 };
      s.wide = s.lost = s.back = false; s.brake = 1; s.retry = 0; s.route = null; s.arc = 0; s.zv = 0; s.stall = 0; s.down = 0; s.aim = null; s.goS = null; s.slow = 0; s.vo = null; s.vb = null; s.rr = 0; s.inair = false;
      s.B = 0; s.Bon = false; const g = s.groundAt(s.pos[0], s.pos[1]); if (g !== null) { s.B = g; s.Bon = true; } s.P[0].ground = s.B;
    }
    groundAt(x, y) {
      if (this.groundf) return this.groundf(x, y); let a = 0, b = 0; for (const w of this.near) if (w[5] !== undefined) { const k = 1 / (.5 + sq(w[0] - x) + sq(w[1] - y)); a += k * w[5]; b += k; } return b > 0 ? a / b : null;
    }
    gz(x, y) { if (!this.Bon) return 0; const g = this.groundAt(x, y); return g === null ? 0 : g - this.B; }
    follow_ground() {
      const s = this, g = s.groundAt(s.pos[0], s.pos[1]); if (g === null) return; const d = (g - s.B) * (1 - exp(-s.dt / .18)); s.B += d;
      for (const a of s.arms) if (a.tr >= 0 && a.anc && a.st !== 'free') a.anc = [a.anc[0], a.anc[1], a.anc[2] - d];
      for (const q of s.drips) q[2] -= d;
    }
    go(mode, more) { if (!KNOWN[mode]) throw new Error('bighead_trees: mode ' + mode); this.states = this.states.filter(k => k.t <= this.t + 1e-6).slice(-1).concat(Object.assign({}, more, { t: this.t, mode })); }
    soon(t) { for (const q of this.states) if (t - 1.5 < q.t && q.t <= t + .6 && TM[q.mode]) return true; return false; }
    step() {
      const s = this, T = s.T, dt = s.dt; s.prev = [s.bar, s.by, s.bp, s.br, s.pel]; s.n++; const t = s.t = s.n * dt, MO = T.modes; let st = s.state(t), mode = st.mode; s.stat.steps++;
      if (TM[mode] && !TM[s.mode] && s.nl[0] < 2 && t - st.t < 1.5) { st = Object.assign({}, st, { mode: s.mode }); mode = s.mode; }
      if ((mode === 'hang' || mode === 'stare') && s.mode === 'trees' && s.plr && hyp(s.bar[0] - s.plr[0], s.bar[1] - s.plr[1]) > 3 && t - st.t < 8) { mode = 'trees'; st = Object.assign({}, st, { mode: 'trees', z: MO.hang.z, goal: 'player' }); }
      if (mode === 'stare' && s.mode === 'hang' && s.plr && hyp(s.hd.c[0] - s.plr[0], s.hd.c[1] - s.plr[1]) > 1 && t - st.t < 8) { mode = 'hang'; st = Object.assign({}, st, { mode: 'hang' }); }
      if (mode !== s.mode) { s.mode = mode; s.cyc = mode !== 'walk' ? 0 : .3; s.prev_cyc = s.cyc; s.mt = t; }
      let tot = 0; const b = dt / MO[mode].blend;
      for (const k of MODES) { s.w[k] = clamp(s.w[k] + (k === mode ? b : -b), 0, 1); tot += smooth(s.w[k]); }
      s.Wk = []; s.Wv = []; s.W = {}; for (const k of MODES) if (s.w[k] > 0) { const v = smooth(s.w[k]) / tot; s.Wk.push(k); s.Wv.push(v); s.W[k] = v; }
      s.down = max(0, min(1, s.down + (s.lost ? dt : -dt * .5)));
      const ol = !!OL[mode], hs = mode === 'hang' || mode === 'stare', treem = !!TM[mode], grab = treem || s.soon(t), sz = st.z === undefined ? MO[mode].z : st.z;
      let inair = hs || (mode === 'trees' && sz > 4.4); if (ol) inair = mode === 'over' || s.pel[2] > 3.15; inair = s.inair = inair && !(mode === 'trees' && s.down > .3);
      const loop = mode === 'walk' ? T.walk.loop : T.run.loop; s.prev_cyc = s.cyc; s.cyc += dt; s.wrapd = false; if (s.cyc >= loop) { s.cyc -= loop; s.cycN++; s.wrapd = true; }
      const pl = s.where(t); let g = st.goal || null; if (g === 'player') g = pl || null; let F = s.F(), dist = 99, dirv = null, want = s.head_ang, gx = 0, gy = 0; const hf = s.mix('hf'); s.plr = pl;
      if (s.near_t < 0 || t - s.near_t > (mode !== 'over' ? .25 : .1)) s.find_near();
      if (g) {
        gx = g[0] - s.pos[0]; gy = g[1] - s.pos[1]; if (hs) { gx -= F[0] * (hf + .15); gy -= F[1] * (hf + .15); }
        dist = hyp(gx, gy); want = atan2(gx, -gy); if (hs || mode === 'stand') { dirv = [gx / max(dist, .01), gy / max(dist, .01), 0]; want = s.head_ang; }
      }
      if (mode === 'over') want = s.route.dir(s.arc + 1);
      let fc = st.face || null; if (fc === 'player') fc = pl || null; if (fc) want = atan2(fc[0] - s.pos[0], -(fc[1] - s.pos[1]));
      if ((mode === 'trees' || mode === 'run') && s.near.length) {
        let push = 0; const X0 = s.X();
        for (const w of s.near) { const r = w[2], q = [w[0] - s.pos[0], w[1] - s.pos[1], 0], fw = dot(q, F), la = dot(q, X0); if (-.3 < fw && fw < 6 && abs(la) < 2.1 + r) push += -(la > 0 ? 1 : -1) * (2.1 + r - abs(la)) * min(1, 2.2 / (fw + .6)); }
        want += clamp(push * .55, -.9, .9); if (mode === 'trees' && s.aim) want += clamp(s.aim[1] * .10, -.35, .35) * min(1, .3 + s.stall);
      }
      s.head_ang = wrap(s.head_ang + clamp(wrap(want - s.head_ang), -dt * 2.4, dt * 2.4)); F = s.F(); const X = s.X();
      if (fc && dist < 50) dirv = g ? [gx / max(dist, .01), gy / max(dist, .01), 0] : F;
      const sp = st.speed === undefined ? MO[mode].speed : st.speed, RU = T.run, WA = T.walk; let v = 0;
      if (mode === 'walk') {
        const a0 = WA.advance[0], a1 = WA.advance[1];
        for (let i = 0; i < WA.plant.length; i++) { const p = WA.plant[i], lo = p - WA.swing[i] + a0 + .12, hi = p + a1, c = s.cyc; for (let k = 0; k < 3; k++) { const q = k === 0 ? c : k === 1 ? c - loop : c + loop; if (lo <= q && q < hi) { const x = (q - lo) / (hi - lo); v += WA.step_m / (hi - lo) * 6 * x * (1 - x); } } }
      } else if (mode === 'run') v = sp * keys(RU.v, s.cyc) / 1.12 * (s.missed === 1 ? .55 : s.missed === 2 ? 1.25 : 1);
      else if (mode === 'trees') v = sp * (.72 + T.trees.pull_boost * exp(-(t - s.pull) / T.trees.pull_s)) * s.brake;
      else if (mode === 'over') v = min(sp * (.86 + .3 * exp(-(t - s.pull) / .2)), sqrt(2 * T.over.stop_ms2 * max(0, s.route.n - s.arc)) + .2);
      else if (mode === 'land') v = g ? min(3, dist * 2.5) : 0;
      else v = g && mode !== 'stand' ? min(sp + .7 * max(0, dist - 1), dist * 1.6) : 0;
      if ((mode === 'trees' || mode === 'run' || mode === 'walk') && g) v = min(v, dist * 2.2);
      if (mode === 'trees' && s.back) v = -.3 * sp;
      s.v += (v - s.v) * (1 - exp(-dt / (mode === 'walk' || mode === 'run' || mode === 'trees' ? .05 : ol ? .12 : .25))); const d = g && (hs || mode === 'land') ? dirv : F;
      if (s.goS === null) s.goS = sp; s.goS = s.goS + (dot(s.vel, F) - s.goS) * (1 - exp(-dt / .18)); const go = s.goS; s.stall = mode === 'trees' && dist > 1.5 && go < .4 * sp ? s.stall + dt : max(0, s.stall - 2 * dt); s.wide = s.stall > .15;
      if (mode === 'over') { s.slow = s.v < 3 ? s.slow + dt : 0; s.wide = s.slow > .12; }
      if (s.wide && s.stall > 1.9) { s.stall = .2; s.retry++; }
      if (go > .6 * sp) s.retry = 0;
      s.back = s.stall > 1.2; s.lost = s.retry >= 3; if (s.wide) s.stat.stall_s += dt;
      const old = s.pos; s.pos = mad(s.pos, d, s.v * dt);
      if (mode === 'over') {
        s.v = min(s.v, s.enough(F), max(4.8, 4.8 + (s.bar[2] - 4.2) * 1.5), 4 + 9 * (t - s.mt)); s.v = max(s.v, (s.vo === null ? s.v : s.vo) - 45 * dt); s.vo = s.v; const c0 = s.route.at(s.arc), r = s.route.go(s.arc, s.v * dt), q = r[1], k = exp(-dt / .16); s.arc = r[0]; s.pos = [q[0] + (old[0] - c0[0]) * k, q[1] + (old[1] - c0[1]) * k, 0];
      }
      if (s.Bon) s.follow_ground();
      if (ol) { const O = T.over, a = clamp((clamp((sz - s.zs) * 2.6, -O.down_ms, O.up_ms) - s.zv) / dt, -O.z_ms2, O.z_ms2); s.zv += a * dt; s.zs += s.zv * dt; }
      else { s.zv = 0; s.vo = s.v; s.zs += (sz - s.zs) * (1 - exp(-dt / (.35 * MO[mode].blend))); }
      let z = s.zs; if (mode === 'trees') z -= smooth(s.down * 2) * max(0, z - 3.4); let zo = 0, pitch = 0, roll = 0, yaw = 0, lat = 0, fwd = 0, pz = s.mix('pz'); const pf = s.mix('pf'), br = .03 * sin(t * 1.9) + .015 * sin(t * 4.3), ww = s.wt('walk');
      if (ww > 0) { const c = mode === 'walk' ? s.cyc : 0, dip = keys(WA.dip, c); zo -= ww * dip * WA.dip_m; fwd += ww * dip * WA.dip_fwd; pz += ww * dip * WA.dip_m * .93; pitch += ww * dip * 9; const tl = keys(WA.tilt, c); roll += ww * tl; lat += ww * tl / 12 * WA.side_step; yaw += ww * tl * .6; }
      const wr = s.wt('run'); if (wr > 0 && mode === 'run') { zo += wr * keys(RU.z, s.cyc); roll += wr * keys(RU.roll, s.cyc); yaw -= wr * keys(RU.roll, s.cyc) * .9; }
      const locks = s.arms.filter(a => a.st === 'lock' && a.tr >= 0), wt = s.wt('trees') + s.wt('hang') + s.wt('stare'), wo = s.wt('over') + s.wt('land');
      if (locks.length && wt > .01) {
        let sx = 0, sf = 0, sw = 0; for (const a of locks) { const q = sub(a.anc, s.bar), k = exp(-(t - a.t0) / .5) + .25; sx += dot(q, X) * k; sf += dot(q, F) * k; sw += k; }
        sx /= sw; lat += wt * clamp(sx * .12, -.4, .4); roll += wt * clamp(sx * 7, -22, 22); yaw += wt * clamp(sx * 4, -14, 14); zo += wt * .22 * sin(t * 5.1 + sin(t * 2.3)); fwd += wt * clamp(sf * .06, -.15, .2);
      }
      if (locks.length && wo > .01) {
        let sx = 0, sw = 0; for (const a of locks) { const k = exp(-(t - a.t0) / .35) + .15; sx += dot(sub(a.anc, s.bar), X) * k; sw += k; }
        sx /= sw; roll += wo * clamp(sx * 8, -20, 20); zo += wo * (.16 * sin(t * 6.3 + sin(t * 2.3)) + .12 * exp(-(t - s.pull) / .15)); lat += wo * clamp(sx * .06, -.15, .15);
      }
      let sl = 0; if (mode === 'over') sl = wrap(s.route.yaw(s.arc + .8) + s.route.base - s.head_ang);
      if (mode === 'trees') {
        let L = 9, R = 9; for (const w of s.near) { const q = [w[0] - s.pos[0], w[1] - s.pos[1], 0], f = dot(q, F); if (-.8 < f && f < 2.2) { const la = dot(q, X); if (la > 0) R = min(R, la - w[2]); else L = min(L, -la - w[2]); } }
        const m = min(L, R); if (m < 2.4) sl = Math.acos(clamp(m / 2.4, .45, 1)) * (L < R ? 1 : -1);
        const held = new Set(); for (const a of s.arms) if (a.st === 'lock') held.add(a.tr); let bd = 99;
        for (const w of s.near) { const q = [w[0] - s.pos[0], w[1] - s.pos[1], 0], fw = dot(q, F), la = dot(q, X); if (!held.has(w[3]) && .6 < fw && fw < 5.8 && abs(la) < 5.2 && fw + .5 * abs(la) < bd) { bd = fw + .5 * abs(la); s.aim = [fw, la]; } }
        if (bd < 99) sl += -(s.aim[1] > 0 ? 1 : -1) * (20 + 38 * min(1, s.stall / .35)) * RAD * (abs(sl) < .3 ? 1 : .3); else s.aim = null;
      }
      s.slip += (sl - s.slip) * (1 - exp(-dt / (mode !== 'over' ? .18 : .07)));
      const k = 95, c = 7.5; s.brv += (k * (roll * RAD - s.br) - c * s.brv) * dt; s.br += s.brv * dt; const sv = s.swv + (k * (lat - s.swing) - c * s.swv) * dt; s.swing = s.swing + sv * dt; s.swv = sv;
      const e = 1 - exp(-dt / .06), ym = mode !== 'over' ? .9 : 1.2, yv = (mode !== 'over' ? 2.6 : 3.6) * dt; s.bp += ((s.mix('pitch') + pitch) * RAD - s.bp) * e; const ye = wrap(s.by - s.head_ang); s.by = s.head_ang + ye + clamp((clamp(yaw * RAD + s.slip, -ym, ym) - ye) * (1 - exp(-dt / .09)), -yv, yv);
      const mv = sub(s.pos, old), tb = add(mad(mad(s.pos, F, fwd), X, s.swing), [0, 0, z + zo + br]), b0 = add(s.bar, mv), b1 = lerp(b0, tb, 1 - exp(-dt / .07)), mz = 6.5 * dt; s.bar = [b1[0], b1[1], clamp(b1[2], s.bar[2] - mz, s.bar[2] + mz * (treem && !ol ? .42 : 1))];
      const tp = add(mad(mad(s.pos, F, pf + fwd * .15), X, s.swing * .3), [0, 0, z + zo + br * .3 + pz]), p0 = add(s.pel, mv), p1 = lerp(p0, tp, 1 - exp(-dt / .09)); s.pel = [p1[0], p1[1], clamp(p1[2], s.pel[2] - mz, s.pel[2] + mz)];
      if (ol) { s.glance(); s.free_early(); }
      s.legs_step(mode, F, X); s.hold(F, X, false);
      if (ol) s.zs = clamp(s.zs, s.bar[2] - .7, s.bar[2] + .7);
      s.ease(treem); if (ol) s.twist_free();
      s.vel = mul(sub(s.pos, old), 1 / dt); if (mode === 'over') s.arc = clamp(s.arc - s.route.short(s.arc, s.pos), 0, s.route.n);
      s.tree_arms(mode, grab, F, X); s.head_step(mode, F, X); s.drip_step(mode);
      const p = s.solve(dt); p.ground = s.B;
      if (s.n % s.sub) s.old = p;
      else {
        if (s.old) for (let i = 0; i < p.arms.length; i++) { const a = p.arms[i], o = s.old.arms[i]; a.snap = a.snap || o.snap; for (let j = 0; j < 5; j++) a.fsnap[j] = a.fsnap[j] || o.fsnap[j]; }
        s.P.push(p); if (s.keep) { while (s.P.length > s.keep) { s.P.shift(); s.first++; } if (s.ev.length > 400) s.ev.splice(0, 200); }
      }
    }
    slack(a, bar, R) { const l = ln(sub(a.anc, add(bar, app(R, a.g.root)))), L = a.L1 + a.L2; return min(.975 * L - l, l - max(abs(a.L1 - a.L2) + .06, .19 * L)); }
    glance() {
      const s = this, R = s.barR();
      for (let n = 0; n < 3; n++) {
        let mx = 0, my = 0;
        for (const e of ENDS) { const q = add(s.bar, app(R, [e, .1, -.3])); for (const w of s.near) { const dx = q[0] + mx - w[0], dy = q[1] + my - w[1], l = hyp(dx, dy), m = w[2] + .36; if (1e-3 < l && l < m) { mx += dx / l * (m - l); my += dy / l * (m - l); } } }
        const X = s.X(); let l = mx * X[0] + my * X[1]; mx = l * X[0]; my = l * X[1]; l = abs(l);
        if (l < 1e-4) break; const k = min(1, 2.5 * s.dt / l); s.bar = [s.bar[0] + mx * k, s.bar[1] + my * k, s.bar[2]]; s.pos = [s.pos[0] + mx * k, s.pos[1] + my * k, 0];
      }
    }
    ends_in() { const s = this, R = s.barR(); let m = null; for (const e of ENDS) { const q = add(s.bar, app(R, [e, .1, -.3])); for (const w of s.near) { const d = w[2] - hyp(q[0] - w[0], q[1] - w[1]); if (m === null || d > m) m = d; } } return m === null ? -9 : m; }
    fits(lk, b, R) { for (const a of lk) { const l = ln(sub(a.anc, add(b, app(R, a.g.root)))); if (!(abs(a.L1 - a.L2) + .021 < l && l < (a.L1 + a.L2) * .9995)) return false; } const L = this.rig.spine_L; return ln(sub(b, this.pel)) < (L[0] + L[1]) * .999; }
    twist_free() {
      const s = this; let left = 3 * s.dt;
      for (let n = 0; n < 6; n++) {
        const R = s.barR(); let w = null, wp = 1e-3;
        for (const e of ENDS6) { const q = add(s.bar, app(R, [e, .1, -.3])); for (const u of s.near) { const dx = q[0] - u[0], dy = q[1] - u[1], l = hyp(dx, dy), pen = u[2] + .20 - l; if (pen > wp && l > 1e-3) { wp = pen; w = [e, dx / l, dy / l]; } } }
        if (!w) return;
        const e = w[0], nx = w[1], ny = w[2], wm = min(wp, left), X = s.X(), la = nx * X[0] + ny * X[1], mv = abs(la) > .35 && s.mode === 'over' ? [X[0] / la, X[1] / la] : s.mode === 'land' ? [nx, ny] : [0, 0], ty = (-sin(s.by) * nx + cos(s.by) * ny) * e, lk = s.arms.filter(a => a.st === 'lock' && a.tr >= 0); let done = false;
        for (const [turn, move] of TRY) {
          const by = s.by + (abs(ty) > .5 ? clamp(turn * wp / ty, -.12, .12) : 0), b = [s.bar[0] + mv[0] * wm * move, s.bar[1] + mv[1] * wm * move, s.bar[2]], R2 = rot(by, s.bp, s.br);
          if ((by !== s.by || (move * wm > 1e-4 && mv[0] * mv[0] + mv[1] * mv[1] > 0)) && s.fits(lk, b, R2)) { s.pos = [s.pos[0] + b[0] - s.bar[0], s.pos[1] + b[1] - s.bar[1], 0]; s.by = by; s.bar = b; left -= wm * move; done = true; break; }
        }
        if (!done) return;
      }
    }
    enough(F) {
      const s = this, q = [], ql = [0, 0], R = s.barR(), A = 2 * s.T.over.care_ms2; let tl = 9;
      for (const a of s.arms) if (a.tr >= 0 && (a.st === 'lock' || (a.st === 'throw' && a.kind2 === 'lock'))) {
        const d = sub(a.anc, add(s.bar, app(R, a.g.root))), f = dot(d, F), L = .96 * (a.L1 + a.L2), h = L * L - (dot(d, d) - f * f), x = h > 0 ? f + sqrt(max(0, h)) : 0; q.push(x);
        if (a.st === 'lock') ql.push(x); else tl = min(tl, a.dur2 - (s.t - a.t0) + 2 * s.dt);
      }
      const dn = (a, b) => b - a; q.sort(dn); ql.sort(dn); const r2 = q.length > 1 ? max(0, q[1] - .3) : 0, l2 = max(0, ql[1] - .3); return min(sqrt(1 + A * r2), max(sqrt(1 + A * l2), l2 / max(.02, tl)));
    }
    free_early() { const s = this, R = s.barR(), q = s.arms.filter(a => a.st === 'lock' && a.tr >= 0).map(a => [s.slack(a, s.bar, R), a.i, a]).sort((a, b) => b[0] - a[0] || b[1] - a[1]); for (let k = 2; k < q.length; k++) if (q[k][0] < .02) s.release(q[k][2]); }
    ease(treem) {
      const s = this, dt = s.dt, p = s.prev[0], d = sub(s.bar, p), vb = s.vb || mul(d, 1 / dt), q = sub(d, mul(vb, dt)), l = ln(q), m = (!OL[s.mode] ? 150 : 55) * dt * dt;
      if (treem && l > m) {
        const R = s.barR(), lk = s.arms.filter(a => a.st === 'lock');
        for (const k of [1, .75, .5, .25]) { const b = add(s.bar, mul(q, k * (m / l - 1))); if (s.fits(lk, b, R) && s.near.every(w => hyp(b[0] - w[0], b[1] - w[1]) > w[2] + .5)) { s.pos = [s.pos[0] + b[0] - s.bar[0], s.pos[1] + b[1] - s.bar[1], 0]; s.bar = b; break; } }
      }
      s.vb = mul(sub(s.bar, p), 1 / dt);
    }
    legs_step(mode, F, X) {
      const s = this, T = s.T, dt = s.dt, c = cos(s.head_ang), q = sin(s.head_ang), lead = LEAD[mode] || 0, ol = OL[mode];
      for (let i = 0; i < 3; i++) {
        const l = s.legs[i], g = s.rig.legs[i], G = g.L[0] + g.L[1]; l.snap = 0; const home = add([s.pel[0], s.pel[1], .06], rz(c, q, [g.toe[0], g.toe[1], 0])), hip = add(s.pel, rz(c, q, g.hip)), hang = add(hip, add(rz(c, q, [g.hip[0] * .4, .35, 0]), [l.sw[0], l.sw[1], -(G * .93 + g.ankle_from_toe[2])]));
        const ax = -s.vel[0] * .10 - l.sw[0], ay = -s.vel[1] * .10 - l.sw[1]; l.sw = [l.sw[0] + ax * dt * 4, l.sw[1] + ay * dt * 4];
        if (s.inair) {
          if (l.st === 'plant' || l.st === 'swing') { l.st = 'dangle'; l.t = 0; l.frm = l.toe; }
          l.t += dt; const kick = p8(max(0, sin(s.t * 3.1 + i * 2.1))) * .55; let tg = add(hang, mul(F, kick)); if (ol) tg = [tg[0], tg[1], max(.12, tg[2])]; l.toe = l.t < .5 ? lerp(l.frm, tg, smooth(l.t / .5)) : tg; l.yaw = s.head_ang; continue;
        }
        if (l.st === 'dangle') { if (hip[2] - .42 < G * .93) s.lift(i, .22 + .06 * i); else { l.toe = mode !== 'land' ? hang : [hang[0], hang[1], max(.12, hang[2])]; l.yaw = s.head_ang; continue; } }
        if (l.st === 'plant') {
          if (mode === 'walk') { const W = T.walk; for (let j = 0; j < W.plant.length; j++) if (W.leg[j] === i && s.crossed(pmod(W.plant[j] - W.swing[j], W.loop))) s.lift(i, W.swing[j]); }
          else if (mode === 'run') { const R = T.run; if (s.crossed(pmod(R.leg_plant[i] + R.leg_stance, R.loop))) s.lift(i, R.loop - R.leg_stance); }
          if (l.st === 'plant') { const e = sub(l.toe, home), lim = FAR[mode] || 1, busy = s.legs.some(o => o.st === 'swing'), far = hyp(e[0], e[1]); if ((STEPS[mode] && far > lim && (!busy || far > 1.6)) || far > 1.75) s.lift(i, mode === 'stand' ? .26 : .16); }
        }
        if (l.st === 'swing') {
          l.t += dt; const x = min(1, l.t / l.dur), rem = max(0, l.dur - l.t), av = mode === 'run' ? T.run.speed : mode === 'trees' ? ln(s.vel) : 0, tg = mad(home, F, mode !== 'walk' ? lead + av * rem : lead + .52 * min(1, rem / .2) * .6);
          if (x < .8 || l.to === null) l.to = tg;
          const y = l.dur > .3 ? smooth(x) : x, side = (i === 0 ? -1 : i === 1 ? 1 : .3) * (mode === 'walk' ? .30 : .2), up = UP[mode] || .3;
          l.toe = add(mad(lerp(l.frm, l.to, y), X, side * sin(pi * x)), [0, 0, up * sin(pi * x)]); l.yaw = l.fyaw + wrap(s.head_ang - l.fyaw) * y; l.snap = 1;
          if (x >= 1) { l.st = 'plant'; l.toe = [l.to[0], l.to[1], .06]; l.planted = s.t; s.event('step', l.toe, { leg: i }); }
        }
      }
    }
    head_step(mode, F, X) {
      const s = this, h = s.hd, dt = s.dt; h.t += dt;
      if (h.t > .9 + 1.3 * H(s.seed, 71, h.k)) { h.t = 0; h.k++; h.from = h.tw; const am = HEAD[mode] * (s.state(s.t).face ? .3 : 1); h.to = [(H(s.seed, 72, h.k) * 2 - 1) * 16 * am, (H(s.seed, 73, h.k) * 2 - 1) * 18 * am]; }
      if (h.k) { const x = min(1, h.t / .12); h.tw = [h.from[0] + (h.to[0] - h.from[0]) * x, h.from[1] + (h.to[1] - h.from[1]) * x]; }
      const hf = s.mix('hf'), w0 = s.wt('stand'), w1 = s.wt('stare'); let hz = s.mix('hz');
      if (w0 > 0) hz += w0 * (mode === 'stand' ? .10 * sin(s.t * .9) - .55 * (1 - smooth((s.t - s.mt - .4) / 1.3)) : 0);
      const e = 1 - exp(-dt / .10), hr = .95, q = mad(s.bar, F, h.off[1]); let dg = 0;
      for (const w of s.near) { const r = w[2], e_ = [w[0] - q[0], w[1] - q[1], 0], la = dot(e_, X), fw = dot(e_, F); if (abs(fw) < 1.2 + r && abs(la) < hr + r) { const u = (hr + r - abs(la)) * min(1, 2.2 - 1.8 * abs(fw) / (1.2 + r)); dg -= la > s.dodge ? u : -u; } }
      s.dodge += clamp((clamp(dg, -1, 1) * (1 - w1) - s.dodge) * (1 - exp(-dt / .12)), -4 * dt, 4 * dt); h.off = [s.dodge, h.off[1] + (hf - h.off[1]) * e, h.off[2] + (hz - h.off[2]) * e]; let c = add(mad(mad(s.bar, F, h.off[1]), X, s.dodge), [0, 0, h.off[2]]);
      if (c[2] < 1.55) c = [c[0], c[1], 1.55];
      if (s.wt('over') + s.wt('land') > .3) for (let n = 0; n < 2; n++) for (const w of s.near) { const dx = c[0] - w[0], dy = c[1] - w[1], l = hyp(dx, dy), r = w[2]; if (1e-3 < l && l < r + .86) c = [c[0] + dx / l * (r + .86 - l), c[1] + dy / l * (r + .86 - l), c[2]]; }
      const t = s.plr, tgt = t ? [t[0], t[1], 1.6 + s.gz(t[0], t[1])] : add(mad(s.pos, F, 12), [0, 0, 1.6]), d = sub(tgt, c), hy = hyp(d[0], d[1]), ly = hy > .6 ? wrap(atan2(d[0], -d[1]) - s.head_ang) : 0, lp = atan2(-d[2], hy);
      const ws = w1 + .4 * s.wt('hang'), lim = s.mix('yaw_lim') * RAD, yaw = clamp(ly, -lim, lim) * (1 - w1 * .7), base = s.mix('hp') * RAD, pitch = base + clamp(lp - base, -15 * RAD, 15 * RAD);
      const w = 1 - exp(-dt / .10), ta = [yaw + h.tw[0] * RAD * (1 - ws), pitch, s.br * .35 + h.tw[1] * RAD * (1 - ws)]; h.a = lerp(h.a, ta, w); h.c = c; const R = h.R = rot(s.head_ang + h.a[0], h.a[1], h.a[2]); h.tgt = tgt;
      const u = un(sub(tgt, c)), l0 = R[0][0] * u[0] + R[1][0] * u[1] + R[2][0] * u[2], l1 = R[0][1] * u[0] + R[1][1] * u[1] + R[2][1] * u[2], l2 = R[0][2] * u[0] + R[1][2] * u[1] + R[2][2] * u[2];
      h.eye = [clamp(atan2(l0, -l1) / RAD, -28, 28), clamp(atan2(-l2, hyp(l0, l1)) / RAD, -24, 24)];
    }
    drip_step(mode) {
      const s = this, rate = DRIP[mode] || 9, keep = []; s.drip_t += s.dt;
      if (s.drip_t > rate * (.6 + .8 * H(s.seed, 81, s.n))) { s.drip_t = 0; const c = add(s.hd.c, app(s.hd.R, [(H(s.seed, 82, s.n) - .5) * .7, -.55, -.85])); s.drips.push([c[0], c[1], c[2], 0]); }
      for (const d of s.drips) { d[3] += 9.8 * s.dt; d[2] -= d[3] * s.dt; if (d[2] < .03) s.event('drip', [d[0], d[1], 0]); else keep.push(d); }
      s.drips = keep;
    }
    release(a) { const s = this, Q = OL[s.mode] ? s.TO : s.T.trees; a.st = 'rel'; a.t0 = s.t; a.a0 = a.a; a.cool = Q.cooldown[0] + (Q.cooldown[1] - Q.cooldown[0]) * H(s.seed, a.i, a.nk, 5); }
    grip_point(a, w, z, root) {
      const r = w[2], hs = a.g.hs, n = un([root[0] - w[0], root[1] - w[1], 0]), tan = [-n[1], n[0], 0], sg = a.i % 2 ? 1 : -1, hd = un(add(mul(tan, sg * .8), [0, 0, z > root[2] - 1 ? .45 : -.2])), c = add([w[0], w[1], z], mul(n, r + .10 * hs)); return [mad(c, hd, -.42 * hs), hd, mul(n, -1)];
    }
    pick(a, F, X, hangm, count) {
      const s = this, T = s.mode === 'over' ? s.TO : s.T.trees, root = add(s.bar, app(s.barR(), a.g.root)), reach = a.L1 + a.L2; let best = null, bs = -9, fut = mad(root, s.vel, T.throw_s[1] * .8), off = (-1.1 + 2.0 * H(s.seed, a.i, a.nk, 2)) * min(1, reach / 2.4);
      if (OL[s.mode]) { fut = add(fut, [0, 0, s.zv * .12]); off = off * .7 + clamp(s.zv * .22, -.9, .9); }
      for (const w of s.near) {
        const tr = w[3], r = w[2], q = [w[0] - fut[0], w[1] - fut[1], 0], z = max(.5, root[2] + off * clamp((.95 - (hyp(q[0], q[1]) - r) / reach) / .45, 0, 1)); if (w[4] !== undefined && z > w[4] - (w[5] === undefined || !s.Bon ? 0 : s.B - w[5]) - .4) continue;
        const fw = dot(q, F), la = dot([w[0] - s.bar[0], w[1] - s.bar[1], 0], X), g = s.grip_point(a, w, z, fut), d = ln(sub(g[0], fut)) / reach, n = count.get(tr);
        if (!(T.reach_use[0] < d && d < T.reach_use[1])) continue;
        if (!hangm && !(T.ahead[0] < fw && fw < T.ahead[1])) continue;
        if (la * a.side < -.5 && !s.wide) continue;
        if (!hangm && (n || 0) >= 3) continue;
        if (s.wide && (s.mode === 'trees' || s.mode === 'over') && fw < .2 && (reach < 2.6 || (n || 0) >= 4)) continue;
        const sc = (!hangm ? .35 * fw : .1 * fw) + (n === undefined ? 1.6 : -.35 * n) - abs(d - .7) * (!hangm ? 1 : 2) + .3 * H(s.seed, a.i, a.nk, tr);
        if (sc > bs) { bs = sc; best = [g[0], g[1], g[2], tr]; }
      }
      return best;
    }
    tree_arms(mode, grab, F, X) {
      const s = this, T = s.T, ol = OL[mode], TR = ol ? s.TO : T.trees, t = s.t, hangm = mode === 'hang' || mode === 'stare' || mode === 'land', R = s.barR(); let locks = s.arms.filter(a => a.st === 'lock' && a.tr >= 0);
      const ok = a => { if (s.lost) return true; const r = locks.filter(b => b !== a && b.st === 'lock' && (mode !== 'over' || s.slack(b, s.bar, R) > .45)); return r.length >= TR.min_hands && new Set(r.map(b => b.tr)).size >= (s.wide ? 1 : TR.min_trunks); };
      for (const a of locks) {
        const e = sub(a.anc, add(s.bar, app(R, a.g.root))), d = ln(e) / (a.L1 + a.L2), be = -dot(e, F), old = hangm && t - a.t0 > 2.5 + 4 * H(s.seed, a.i, a.nk, 9);
        if (!grab || ((d > TR.let_go - .03 || (be > TR.behind && !hangm) || old || (s.wide && d > .80 && be > 0)) && ok(a))) s.release(a);
      }
      s.brake = 1; if (mode === 'trees') for (const a of locks) if (a.st === 'lock') { const q = sub(a.anc, add(s.bar, app(R, a.g.root))), d = ln(q) / (a.L1 + a.L2); if (dot(q, F) < 0 && d > .86) s.brake = min(s.brake, clamp((.985 - d) / .125, 0, 1)); }
      locks = locks.filter(a => a.st === 'lock');
      if (grab) {
        const count = new Map(), act = s.arms.filter(a => a.tr >= 0 && (a.st === 'lock' || (a.st === 'throw' && a.kind2 === 'lock'))); for (const a of act) count.set(a.tr, (count.get(a.tr) || 0) + 1);
        const use = new Set(); for (const a of locks) if (hangm || dot(sub(a.anc, s.bar), F) > -.4) use.add(a.tr); for (const a of act) if (a.st === 'throw') use.add(a.tr);
        const want = TR.want_hands + (hangm ? 1 : 0), need = act.length < want || use.size < TR.want_trunks;
        if (need && act.length < want + 5) {
          let tries = 0, started = 0, q = 0; const n = s.arms.length, once = TR.at_once === undefined ? 2 : TR.at_once;
          for (q = 0; q < n; q++) {
            const a = s.arms[(s.rr + q * 7) % n]; if (!a.g.grip || a.st !== 'free' || (a.cool > 0 && !s.wide)) continue;
            const b = s.pick(a, F, X, hangm || s.wide, count); tries++;
            if (b) { const dur = TR.throw_s[0] + (TR.throw_s[1] - TR.throw_s[0]) * H(s.seed, a.i, a.nk, 3), miss = H(s.seed, a.i, a.nk, 4) < TR.miss && locks.length > 2 && !s.wide; s.throwArm(a, b[0], b[1], b[2], b[3], dur, miss ? 'slap' : 'lock'); count.set(b[3], (count.get(b[3]) || 0) + 1); started++; }
            if (tries >= TR.tries || started >= once) break;
          }
          s.rr = (s.rr + 7 * (min(q, n - 1) + 1)) % n;
        }
        for (const a of s.arms) {
          if (a.g.grip || a.kind === 'brute' || a.st !== 'free' || a.cool > 0) continue;
          const b = !hangm || H(s.seed, a.i, s.n) < .02 ? s.pick(a, F, X, false, NONE) : null; a.cool = TR.slap_cooldown[0] + (TR.slap_cooldown[1] - TR.slap_cooldown[0]) * H(s.seed, a.i, a.nk, 6); if (b) s.throwArm(a, b[0], b[1], b[2], b[3], .12, 'slap');
        }
      }
      if (ol) for (const a of s.arms) if (a.st === 'throw' && a.kind2 === 'lock' && a.tr >= 0 && (t - a.t0) / a.dur2 >= 1 && ln(sub(a.anc, add(s.bar, app(R, a.g.root)))) / (a.L1 + a.L2) >= .955) a.kind2 = 'slap';
      super.arms_step(mode, F, X);
      let n = 0; const L = new Set(); for (const a of s.arms) if (a.st === 'lock' && a.tr >= 0) { n++; L.add(a.tr); } s.nl = [n, L.size]; if (treemFew(mode, n, L.size)) s.stat.few++;
    }
  }
  const NONE = new Map(), treemFew = (m, n, l) => TM[m] && (n < 2 || l < 2);
  function spline(c, a) {
    const n = c.length - 1; a = clamp(a, 0, n - 1e-6); const i = Math.trunc(a), t = a - i, g = k => 0 <= k && k <= n ? c[k] : k < 0 ? 2 * c[0] - c[1] : 2 * c[n] - c[n - 1], p = g(i - 1), q = g(i), r = g(i + 1), s = g(i + 2);
    return [(cu(1 - t) * p + (3 * cu(t) - 6 * t * t + 4) * q + (-3 * cu(t) + 3 * t * t + 3 * t + 1) * r + cu(t) * s) / 6, ((-sq(1 - t)) * p + (3 * t * t - 4 * t) * q + (-3 * t * t + 2 * t + 1) * r + t * t * s) / 2];
  }
  class Route {
    constructor(o, u, lat, yaw, step) { const s = this; s.o = o; s.u = u; s.x = [-u[1], u[0]]; s.lat = lat; s.yw = yaw; s.h = step; s.n = (lat.length - 1) * step; s.base = atan2(u[0], -u[1]); }
    at(a) { const s = this, l = spline(s.lat, a / s.h)[0]; return [s.o[0] + s.u[0] * a + s.x[0] * l, s.o[1] + s.u[1] * a + s.x[1] * l]; }
    tan(a) { const s = this, d = spline(s.lat, a / s.h)[1] / s.h; return [s.u[0] + s.x[0] * d, s.u[1] + s.x[1] * d]; }
    dir(a) { const q = this.tan(a); return atan2(q[0], -q[1]); }
    yaw(a) { return spline(this.yw, a / this.h)[0] * RAD; }
    go(a, d) { const q = this.tan(a); a = min(this.n, a + d / hyp(q[0], q[1])); return [a, this.at(a)]; }
    short(a, p) { const q = this.tan(a), l = hyp(q[0], q[1]), c = this.at(a); return ((c[0] - p[0]) * q[0] + (c[1] - p[1]) * q[1]) / l / l; }
  }
  function* planner(forest, start, end, vp, pp, speed, C) {
    const dx = end[0] - start[0], dy = end[1] - start[1], L = hyp(dx, dy), K = max(4, pround(L / C.step)), h = L / K, u = [dx / L, dy / L], x = [-u[1], u[0]], q0 = pp[0] - start[0], q1 = pp[1] - start[1], a0 = q0 * u[0] + q1 * u[1], l0 = q0 * x[0] + q1 * x[1], va = vp[0] * u[0] + vp[1] * u[1], vl = vp[0] * x[0] + vp[1] * x[1];
    const tp = a0 / max(.5, speed - va), ap = a0 + va * tp, lp = l0 + vl * tp;
    const J = Math.trunc(C.half / C.side), NJ = 2 * J + 1, lats = [], Y = C.yaws, NY = Y.length, M0 = floor(NY / 2), loc = []; for (let j = -J; j <= J; j++) lats.push(j * C.side);
    for (const w of forest.find((start[0] + end[0]) / 2, (start[1] + end[1]) / 2, L / 2 + C.half + 10)) { const ex = w[0] - start[0], ey = w[1] - start[1], a = ex * u[0] + ey * u[1], l = ex * x[0] + ey * x[1]; if (-4 < a && a < L + 4 && abs(l) < C.half + 5) loc.push([a, l, w[2], loc.length, w[4] === undefined || w[4] > 9.5]); }
    const cs = Y.map(y => [cos(y * RAD), sin(y * RAD)]), near = []; for (let k = 0; k <= K; k++) near.push(loc.filter(t => abs(t[0] - k * h) < 4.4));
    const B4 = [-2.05, -1.35, 1.35, 2.05];
    function node(k, j, m) {
      const a = k * h, l = lats[j], c_ = cs[m][0], s_ = cs[m][1], e = k === 0 || k === K, g = []; let w = 0;
      for (const t of near[k]) {
        const da = t[0] - a, dl = t[1] - l, r = t[2]; if (!e && hyp(da, dl) < r + C.centre) return null;
        for (const b of B4) { const d = hyp(max(0, abs(da + b * s_) - .45), dl - b * c_) - r - C.bar; if (d < 0) w += 20 + 200 * -d; }
        if (t[4] && min(hyp(da + 1.7 * s_, dl - 1.7 * c_), hyp(da - 1.7 * s_, dl + 1.7 * c_)) < C.grip) g.push(t[3]);
      }
      const n = g.length; w += n === 0 ? 40 : n === 1 ? 5 : n === 2 ? 1 : 0; w += 2.2 * sq(l - lp) * exp(-sq((a - ap) / 2.5)) + .012 * sq(l - lp * min(1, a / max(ap, 1))) + abs(Y[m]) * .012; return [w, g];
    }
    const N = NJ * NY, i0 = J * NY + M0; let cost = new Float64Array(N).fill(Infinity), G = new Array(N).fill(null), bend = new Int8Array(N), n = 0; const back = []; cost[i0] = 0; G[i0] = node(0, J, M0)[1];
    for (let k = 1; k <= K; k++) {
      const nw = new Float64Array(N).fill(Infinity), bk = new Int16Array(N).fill(-1), G2 = new Array(N).fill(null), nb = new Int8Array(N); let any = false;
      for (let j = 0; j < NJ; j++) {
        if (abs(j - J) > K - k || abs(j - J) > k || (k === K && j !== J)) continue;
        for (let m = 0; m < NY; m++) {
          let near1 = false; for (let dj = -1; dj <= 1 && !near1; dj++) for (let dm = -1; dm <= 1; dm++) { const pj = j - dj, pm = m - dm; if (pj >= 0 && pj < NJ && pm >= 0 && pm < NY && cost[pj * NY + pm] < Infinity) { near1 = true; break; } }
          if (!near1) continue; const nd = node(k, j, m); n++; if (nd === null) continue; let best = 1e9, bp = -1;
          for (let dj = -1; dj <= 1; dj++) for (let dm = -1; dm <= 1; dm++) {
            const pj = j - dj, pm = m - dm; if (pj < 0 || pj >= NJ || pm < 0 || pm >= NY) continue; const p = pj * NY + pm; let c = cost[p]; if (c === Infinity) continue;
            const dd = dj - (k > 1 ? bend[p] : 0), gp = G[p]; let sh = false; for (const y of nd[1]) if (gp.includes(y)) { sh = true; break; }
            c += .25 * abs(dj) + .12 * abs(dm) + .3 * dd * dd + (sh ? 0 : 25); if (c < best) { best = c; bp = p; }
          }
          if (bp >= 0) { const i = j * NY + m; nw[i] = best + nd[0]; bk[i] = bp; G2[i] = nd[1]; nb[i] = j - floor(bp / NY); any = true; }
        }
      }
      if (!any) return [null, 1e9]; bend = nb; cost = nw; G = G2; back.push(bk); yield n; n = 0;
    }
    let e = -1; for (let i = 0; i < N; i++) if (cost[i] < Infinity && (e < 0 || cost[i] < cost[e])) e = i;
    const c = cost[e], P = [e]; for (let k = back.length - 1; k >= 0; k--) P.push(back[k][P[P.length - 1]]); P.reverse(); return [new Route(start, u, P.map(i => lats[floor(i / NY)]), P.map(i => Y[i % NY]), h), c / K];
  }
  const drain = g => { let r = g.next(); while (!r.done) r = g.next(); return r.value; };
  const plan = (forest, start, end, vp, pp, speed, C) => drain(planner(forest, start, end, vp, pp, speed, C));
  function exits(forest, p, frm, C) {
    const out = [], near = forest.find(p[0], p[1], C.exit_m + 1), am = atan2(frm[1] - p[1], frm[0] - p[0]);
    for (let k = 0; k < 24; k++) { const a = k * pi / 12; if (abs(wrap(a - am)) < C.exit_from_deg * RAD) continue; const c = cos(a), s = sin(a); if (near.every(w => { const f = (w[0] - p[0]) * c + (w[1] - p[1]) * s; return !(0 < f && f < C.exit_m && abs((w[1] - p[1]) * c - (w[0] - p[0]) * s) < w[2] + C.exit_half); })) out.push(a); }
    return out;
  }
  const OPENING = { far_s: 1.5, walk_s: 1.4, low_s: 2.8, low_z: 3.4, z: 6.4, near_m: 4.5, hang_s: 3.8, stare_s: 5.6, run_ms: 3, lag_s: .8, most_s: 20 };
  class Director {
    constructor(M, o) {
      const s = this; s.M = M; s.seed = o.seed; s.D = M.T.director; s.phase = 'chase'; s.mode = M.mode; s.since = 0; s.n = 0; s.log = []; s.last = -1e9; s.count = 0; s.exits = []; s.land = null; s.v = [0, 0]; s.vs = [0, 0]; s.pl = null; s.t_look = -1; s.t_plan = -1; s.move_t = 0; s.away = 0; s.tried = 0; s.start = 0; s.stats = {}; s.cur = {};
      s.hangT = 0; s.wait = 0; s.shut = 0; s.passed = false; s.noWait = !!o.noWait; s.spread = o.spread ? (o.spread === true ? 10 : o.spread) : 0; s.job = null; s.planMs = 0; s.O = null; if (o.opening) { s.O = Object.assign({}, OPENING, o.opening === true ? {} : o.opening); s.phase = 'far'; s.oT = 0; s.runT = 0; }
    }
    put(t, mode, k) { const M = this.M; let L = M.states.filter(q => q.t <= t); while (L.length > 1 && L[1].t < t - 3) L = L.slice(1); const q = Object.assign({ t, mode }, k); L.push(q); M.states = L; return q; }
    note(t, what, why) { this.log.push({ t: pround(t * 100) / 100, do: what, why }); if (this.log.length > 300) this.log.splice(0, 100); }
    dense(p, c) { const d = [c[0] - p[0], c[1] - p[1]], l = max(.01, hyp(d[0], d[1])), a = this.D.look_m[0], r = this.D.look_m[1]; return this.M.forest.find(p[0] + d[0] / l * a, p[1] + d[1] / l * a, r).length / (pi * r * r); }
    choose(t, mode, why, wait, k) { const s = this; wait = wait || 0; s.mode = mode; s.since = t + wait; s.n++; s.cur = s.put(t + wait + 1e-3, mode, Object.assign({ goal: 'player' }, k)); s.note(t, mode, why); }
    tick(t, dt, pl) {
      const s = this, m = s.M.pos; if (s.pl) { const v = s.v = [(pl[0] - s.pl[0]) / dt, (pl[1] - s.pl[1]) / dt], e = 1 - exp(-dt / .35); s.vs = [s.vs[0] + (v[0] - s.vs[0]) * e, s.vs[1] + (v[1] - s.vs[1]) * e]; }
      s.pl = pl; const vp = hyp(s.vs[0], s.vs[1]), dist = hyp(pl[0] - m[0], pl[1] - m[1]); s.move_t = vp > s.D.over.player_ms[0] ? s.move_t + dt : 0; s['p_' + s.phase](t, dt, pl, m, vp, dist);
    }
    open_end(t, why) { const s = this; s.phase = 'chase'; s.start = t; s.choose(t, 'trees', why, 0, { z: 6, speed: 6.2 }); }
    o_ran(t, dt, vp) { const s = this; s.runT = vp > s.O.run_ms ? s.runT + dt : 0; return s.runT > s.O.lag_s; }
    p_far(t, dt, pl, m, vp, dist) {
      const s = this, O = s.O; if (s.n === 0) { s.n = 1; s.put(t + 1e-3, 'stand', { face: 'player' }); s.note(t, 'stand', 'far away between the trunks'); }
      if (t < O.far_s) return; s.phase = 'come'; s.put(t + 1e-3, 'walk', { goal: 'player' }); s.M.states.push({ t: t + O.walk_s, mode: 'trees', goal: 'player', z: O.low_z }, { t: t + O.walk_s + O.low_s, mode: 'trees', goal: 'player', z: O.z }); s.note(t, 'comes', 'walks, then tree to tree'); s.oT = t;
    }
    p_come(t, dt, pl, m, vp, dist) { const s = this, O = s.O; if (s.o_ran(t, dt, vp) || t - s.oT > O.most_s) return s.open_end(t, 'he ran before it was above him'); if (s.noWait) {
        if (s.low) { if (t - s.low > 1 || dist < 9) { s.low = 0; s.put(t + 1e-3, 'trees', { goal: 'player', z: O.z }); s.note(t, 'trees', 'up again'); } return; }
        if (s.M.mode === 'trees' && s.M.stall > .35 && dist > 9) { s.low = t; s.put(t + 1e-3, 'run', { goal: 'player' }); s.note(t, 'run', 'no way through the trees: the ground at once'); return; }
      }
      if (s.M.mode === 'trees' && dist < O.near_m) { s.phase = 'hang'; s.oT = t; s.hung = -1; s.put(t + 1e-3, 'hang', { goal: 'player' }); s.note(t, 'hang', 'above him'); } }
    p_hang(t, dt, pl, m, vp, dist) { const s = this, O = s.O; if (s.o_ran(t, dt, vp) || t - s.oT > O.most_s) return s.open_end(t, 'he ran before the stare'); if (s.hung < 0 && s.M.mode === 'hang') s.hung = t; if (s.hung >= 0 && t - s.hung > O.hang_s) { s.phase = 'stare'; s.oT = t; s.hung = -1; s.put(t + 1e-3, 'stare', { goal: 'player' }); s.note(t, 'stare', 'the face comes down'); } }
    p_stare(t, dt, pl, m, vp, dist) { const s = this, O = s.O; if (s.hung < 0 && s.M.mode === 'stare') s.hung = t; if (s.o_ran(t, dt, vp)) s.open_end(t, 'he runs: it follows'); else if ((s.hung >= 0 && t - s.hung > O.stare_s) || t - s.oT > O.most_s) s.open_end(t, 'long enough'); }
    p_chase(t, dt, pl, m, vp, dist) {
      const s = this, D = s.D, M = s.M, O = D.over; if (s.n === 0) s.choose(t, s.mode, 'start');
      const gap = dist - D.keep_m, sp = clamp(vp + .9 * gap, .4, s.mode === 'run' ? D.run_max : D.trees_max); if (s.mode === 'run' || s.mode === 'trees') s.cur.speed = gap > 0 ? max(2.2, sp) : max(.3, sp);
      const may = t - s.start > O.first_s && t - s.last > O.every_s && s.count < O.most;
      if (s.job) { s.work(t, pl); if (s.phase !== 'chase') return; } else if (may && M.mode === 'trees' && M.nl[0] >= 3 && t > s.t_plan + .33 && M.ends_in() < -.12) { s.t_plan = t; s.try_over(t, dt, pl, m, vp, dist); }
      if (s.noWait && s.mode === 'trees' && M.mode === 'trees' && M.stall > .35 && dist > 4.6) { s.job = null; s.choose(t, 'run', 'no way through the trees: the ground at once', 0, { speed: max(3, sp) }); s.quick = true; return; }
      if (s.noWait) { s.pinT = s.mode === 'run' && M.mode === 'run' && dist > 4.6 && hyp(M.vel[0], M.vel[1]) < .6 ? (s.pinT || 0) + dt : 0; if (s.pinT > .4) s.quick = true; }
      if (s.phase !== 'chase' || t < s.t_look + .25) return;
      s.t_look = t; const age = t - s.since; if (age < (s.quick && s.mode === 'run' ? 1 : D.dwell[s.mode])) return;
      const rho = s.dense(m, pl), is_dense = rho > D.dense[s.mode === 'trees' ? 1 : 0], fast = vp > D.fast_ms || dist > D.near_m + 4, r3 = rho.toFixed(3);
      if (dist < 4.2 && vp < .6 && s.mode !== 'stand') return s.choose(t, 'stand', 'close to him and he stands still', 0, { face: 'player' });
      if (!fast) { if (s.mode === 'trees' && age < D.trees_most_s) return; if (s.mode !== 'walk' && dist > 4.6) s.choose(t, 'walk', 'he is slow: no hurry, it walks'); return; }
      if (s.mode === 'trees') { if (!is_dense) s.choose(t, 'run', 'too few trunks ahead (' + r3 + ' per m2)'); else if (age > D.trees_most_s + 2 * H(s.seed, 702, s.n) && !may) s.choose(t, 'run', 'long enough in the trees, now on the ground'); }
      else if (is_dense && (s.mode === 'walk' || s.mode === 'stand') && !may) s.choose(t, 'run', 'he starts to run: first the low run');
      else if (is_dense && (s.mode !== 'run' || age > D.ground_rest_s + 2 * H(s.seed, 703, s.n) || may || s.quick)) { const z = may || H(s.seed, 701, s.n) < .6 ? 6.4 : 3.6; s.quick = false; s.choose(t, 'trees', 'enough trunks ahead (' + r3 + ' per m2)' + (may ? ', and it wants to get above him' : ''), .6, { z, speed: max(3, sp) }); }
      else if (s.mode === 'walk' || s.mode === 'stand') s.choose(t, 'run', 'he runs and there are too few trunks (' + r3 + ' per m2)');
    }
    try_over(t, dt, pl, m, vp, dist) {
      const s = this, C = s.D.over; s.tried++; if (!(C.behind_m[0] < dist && dist < C.behind_m[1]) || !(C.player_ms[0] < vp && vp < C.player_ms[1]) || s.move_t < 1.2) return;
      const u = [s.vs[0] / vp, s.vs[1] / vp], b = ((pl[0] - m[0]) * u[0] + (pl[1] - m[1]) * u[1]) / dist; if (b < .75) return;
      if (!s.spread) return s.start_over(t, pl, drain(s.search(m, pl, s.vs, vp, dist, u)));
      const T = s.spread * dt, V = s.M.vel, m2 = [m[0] + V[0] * T, m[1] + V[1] * T], p2 = [pl[0] + s.vs[0] * T, pl[1] + s.vs[1] * T];
      s.job = { g: s.search(m2, p2, s.vs, vp, hyp(p2[0] - m2[0], p2[1] - m2[1]), u), at: t + T, m: m2, res: null };
    }
    work(t, pl) {
      const s = this, j = s.job, M = s.M; let n = 0; while (!j.res && n < 700) { const r = j.g.next(); if (r.done) j.res = r.value; else n += r.value; }
      if (!j.res || t < j.at - 1e-6) return; s.job = null; if (M.mode !== 'trees' || M.nl[0] < 3 || M.ends_in() >= -.12 || hyp(j.m[0] - M.pos[0], j.m[1] - M.pos[1]) > 1.5) return s.note(t, 'no overtake yet', 'it is not where it was expected'); s.start_over(t, pl, j.res);
    }
    *search(m, pl, vs, vp, dist, u) {
      const s = this, D = s.D, C = D.over, M = s.M, FO = M.forest, sp = C.speed[vp > 3 ? 1 : 0], cand = [], x = [-u[1], u[0]]; let a = C.ahead_m[0];
      while (a <= C.ahead_m[1]) {
        const T = (dist + a) / (sp - vp) + .9, lead = vp * (T + 1.1), f = [pl[0] + u[0] * lead, pl[1] + u[1] * lead];
        for (let j = -7; j < 8; j++) {
          const q = [pl[0] + u[0] * (lead + a) + x[0] * j * .7, pl[1] + u[1] * (lead + a) + x[1] * j * .7], d = FO.find(q[0], q[1], 5.2).map(w => [hyp(w[0] - q[0], w[1] - q[1]) - w[2], w[0], w[1]]); if (d.some(w => w[0] < C.clear)) continue;
          const h = d.filter(w => w[0] < 3.9); if (h.length < 2) continue; const A = h.map(w => atan2(w[2] - q[1], w[1] - q[0])).sort((a, b) => a - b); let g = -1; for (let i = 0; i < A.length; i++) g = max(g, pmod(A[(i + 1) % A.length] - A[i], 2 * pi));
          if (exits(FO, f, q, C).length < C.plan_exits) continue;
          const ex = q[0] - f[0], ey = q[1] - f[1], l = hyp(ex, ey); let see = 1.2; for (const w of FO.find((q[0] + f[0]) / 2, (q[1] + f[1]) / 2, l / 2 + 3)) { const k = (w[0] - f[0]) * ex + (w[1] - f[1]) * ey; if (0 < k && k < l * l) see = min(see, abs((w[0] - f[0]) * ey - (w[1] - f[1]) * ex) / l - w[2]); }
          cand.push([3 * (1.2 - see) + abs(j) * .35 + abs(a - 10) * .25 + max(0, g - 3.5) * 1.2 - .4 * min(4, h.length), q]);
        }
        a += .7; yield 90;
      }
      let best = null; cand.sort((a, b) => a[0] - b[0] || a[1][0] - b[1][0] || a[1][1] - b[1][1]);
      for (const c of cand.slice(0, 4)) { const r = yield* planner(FO, [m[0], m[1]], c[1], vs, pl, sp, M.T.over.plan); if (r[0] && r[1] < 22 && (best === null || r[1] < best[0])) best = [r[1], r[0], c[1]]; if (best && best[0] < 5) break; }
      return { best, cand: cand.length, sp, vp, dist };
    }
    start_over(t, pl, r) {
      const s = this, M = s.M, best = r.best; s.stats = { cand: r.cand, cost: best ? pround(best[0] * 100) / 100 : null }; if (!best) return s.note(t, 'no overtake yet', r.cand + ' places to land, no good line through the trunks');
      const q = best[2]; M.route = best[1]; M.arc = 0; M.zv = 0; s.phase = 'over'; s.land = q; s.last = t; s.count++; s.t_over = t; s.passed = false; s.cur = s.put(t + 1e-3, 'over', { goal: [q[0], q[1]], speed: r.sp, z: M.T.modes.over.z });
      s.note(t, 'over his head', 'he runs ' + r.vp.toFixed(1) + ' m/s, it is ' + r.dist.toFixed(1) + ' m behind; line of ' + M.route.n.toFixed(0) + ' m, cost ' + best[0].toFixed(1) + ', comes down ' + hyp(q[0] - pl[0], q[1] - pl[1]).toFixed(0) + ' m further');
    }
    giveUp(t, why) { const s = this; s.phase = 'chase'; s.note(t, 'gives up the overtake', why); if (s.noWait) { s.choose(t, 'run', 'the ground at once', 0, { speed: 5 }); s.quick = true; } else s.choose(t, 'trees', 'follows again', 0, { z: 6.4, speed: 5 }); }
    p_over(t, dt, pl, m, vp, dist) {
      const s = this, q = s.land, M = s.M, C = s.D.over, rest = M.route.n - M.arc, tg = M.route.tan(M.arc); if (!s.passed) s.passed = (pl[0] - m[0]) * tg[0] + (pl[1] - m[1]) * tg[1] < 0;
      s.hangT = hyp(M.vel[0], M.vel[1]) < 1 && rest >= .35 ? s.hangT + dt : 0; if (s.hangT > (s.noWait ? .4 : 1.5)) { s.hangT = 0; return s.giveUp(t, 'it is stuck up there'); }
      if (rest < .35) {
        const dl = hyp(pl[0] - q[0], pl[1] - q[1]); if (!s.passed || dl > 22) return s.giveUp(t, 'he turned away in time');
        const ex = exits(M.forest, pl, q, C); if (dl < C.safe_m + vp * .8 || ex.length < C.exits) { s.wait += dt; if (s.wait > 2.5) { s.wait = 0; s.giveUp(t, ex.length >= C.exits ? 'he is right under it' : 'he would have no way out'); } return; }
        s.phase = 'land'; s.cur = s.put(t + 1e-3, 'land', { goal: [q[0], q[1]], face: 'player', z: M.T.modes.land.z }); s.note(t, 'comes down', 'in front of him, ' + dl.toFixed(1) + ' m away');
      }
    }
    p_land(t, dt, pl, m, vp, dist) {
      const s = this, M = s.M, q = s.land; if (M.bar[2] > 5.8 && hyp(pl[0] - q[0], pl[1] - q[1]) < 5) return s.giveUp(t, 'he ran on under it: it goes back up');
      if (M.bar[2] < 4.35 && M.legs.filter(l => l.st === 'plant').length >= 2) { s.phase = 'block'; s.t_block = t; s.away = 0; s.cur = s.put(t + 1e-3, 'stand', { face: 'player' }); s.exits = exits(M.forest, pl, m, s.D.over); s.note(t, 'blocks the way and stares', dist.toFixed(1) + ' m in front of him, ' + s.exits.length + ' of 24 directions are free'); }
    }
    p_block(t, dt, pl, m, vp, dist) {
      const s = this, B = s.D.block, age = t - s.t_block; let an = 0; s.exits = exits(s.M.forest, pl, m, s.D.over); s.shut = s.exits.length ? 0 : s.shut + dt;
      if (s.shut > 1) { s.shut = 0; s.start = t; const k = s.noWait; s.noWait = false; s.giveUp(t, 'he has no way out: it goes back up'); s.noWait = k; return; }
      if (vp > .8) an = abs(wrap(atan2(s.vs[1], s.vs[0]) - atan2(m[1] - pl[1], m[0] - pl[0]))) / RAD; s.away = an > B.turn_deg && vp > 1 ? s.away + dt : 0;
      if (age > B.least_s && (s.away > .7 || dist > 16)) { s.phase = 'chase'; s.start = t; s.mode = 'stand'; s.note(t, 'follows again', 'he turned ' + an.toFixed(0) + ' degrees away from it'); s.choose(t, vp > 1.5 || dist > 12 ? 'run' : 'walk', 'he goes another way'); }
      else if (age > B.most_s) { s.phase = 'chase'; s.start = t; s.mode = 'stand'; s.choose(t, 'walk', 'he does not move: it walks up to him'); }
    }
  }
  class Hunt {
    constructor(o) {
      const s = this; s.fps = o.fps || 24; s.Q = [o.player || [0, 0, 0]]; s.q0 = 0; s.n = 0; s.seed = o.seed === undefined ? 1 : o.seed; s.see = 0; s.has = false;
      s.M = new TreeMover({ states: [{ t: 0, mode: o.opening ? 'stand' : o.mode || 'walk', goal: 'player' }], near: o.near || o.trunks, ground: o.ground, player: t => s.where(t), seed: s.seed, fps: s.fps, sub: o.sub || 2, tables: o.tables, pos: o.pos, heading: o.heading, keep: o.keep });
      s.dir = new Director(s.M, { seed: s.seed, noWait: o.noWait, spread: o.spread, opening: o.opening }); s.eyes = new BM.Eyes(s.seed, s.fps, o.tables); s.p = s.finish(s.M.P[0]);
    }
    where(t) { const s = this, L = s.q0 + s.Q.length - 1, i = min(L, Math.trunc(t * s.fps + 1e-6)), j = min(L, i + 1), f = clamp(t * s.fps - i, 0, 1), a = s.Q[max(0, i - s.q0)], b = s.Q[max(0, j - s.q0)]; return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, 0]; }
    clear(a, b) {
      const dx = b[0] - a[0], dy = b[1] - a[1], l = dx * dx + dy * dy; for (const w of this.M.near) { const f = ((w[0] - a[0]) * dx + (w[1] - a[1]) * dy) / max(l, .01); if (.03 < f && f < .97 && hyp(a[0] + dx * f - w[0], a[1] + dy * f - w[1]) < w[2]) return false; } return true;
    }
    finish(p) {
      const s = this, pl = s.Q[s.n - s.q0], h = [pl[0], pl[1], 1.6 + s.M.gz(pl[0], pl[1])], c = p.head.p, d = hyp(pl[0] - c[0], pl[1] - c[1]), f = app(p.head.R, [0, -1, 0]), ok = d < 25 && dot(f, un(sub(h, c))) > .75 && s.clear(c, h); s.see = clamp(s.see + (ok ? 1 / s.fps : -1 / s.fps), 0, .7);
      s.has = !s.has ? s.see > .45 : s.see > 0; const ph = s.dir.phase; s.eyes.frame(p, h, s.has, ph === 'block' || ph === 'stare'); p.phase = ph; p.player = pl; p.exits = ph === 'block' ? s.dir.exits.slice() : []; p.zv = s.M.zv; return p;
    }
    frame(pl) {
      const s = this, dt = 1 / s.fps, n = ++s.n; s.Q.push([pl[0], pl[1], 0]); s.dir.tick((n - 1) * dt, dt, s.Q[n - 1 - s.q0]); if (s.Q.length > 240) { s.Q.splice(0, 120); s.q0 += 120; } return s.p = s.finish(s.M.pose(n * dt));
    }
  }
  const API = { TreeMover, Hunt, Director, Route, plan, planner, exits, forest, fromGame, fitBody, OPENING };
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
  if (typeof window !== 'undefined') { window.FOREST = window.FOREST || {}; window.FOREST.bigheadTrees = API; }
})();
