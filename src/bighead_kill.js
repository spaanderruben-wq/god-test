(function () {
  'use strict';
  const W = typeof window !== 'undefined' ? window : null, BE = W && W.FOREST && W.FOREST.bigheadEncounter ? W.FOREST.bigheadEncounter : require('./bighead_encounter.js');
  const P = BE.Encounter.prototype, hyp = Math.hypot, cl = (x, a, b) => x < a ? a : x > b ? b : x, wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
  const KILL = { grace: 1.8, vs: 6  , v: [.95, 1.05]  , top: 1.15  , at: [8, 16]  , least: 2.2, gain: 1.2  , most: 11  ,
    lag: 3.5  , lagS: .8, giveS: 7  , gainW: 2.5  , ahead: 1  , far: 25, farS: 3  ,
    reach: 3.5  , slack: 1.6  , aim: .9  , warn: .8  , hush: .25  , hold: 2  ,
    start: 2.6  , dash: .5, dashV: 9.6, hit: 1.6, trunk: .3  , cover: .15  ,
    down: 3, lost: 18, search: 10, see: 12, graze: false, burst: 1.8,
    climb: { n: 2  , back: 6  , tries: 3  , first: [.6, 1.6]  , every: [5, 9], retry: [2, 3.5], from: [4.6, 14]  , move: 1.6  , behind: [3, 20], near: 5.5  , up: 11  , lead: 1.5, most: 4.5  ,
      speed: [8.5, 10]  , ahead: [9, 19]  , safe: 6  , fly: 4  , clear: 2.1, exits: 2  , overMost: 9, down: 6.2  , block: 1   },
    rise: .84  , back: 1.4   };
  BE.SET.kill = KILL; BE.SET.show = Object.assign({}, BE.SET.show, { len: 1.05, lunge: .12 });
  if (W) { const q = new URLSearchParams(W.location.search); if (q.get('climb') === '0') KILL.climb = null; if (q.get('enc') === 'a') { BE.SET.kill = null; BE.SET.show = Object.assign({}, BE.SET.show, { len: 1, lunge: .17 }); } }
  P.ncue = function (k, x) { const s = this; (s.ncues = s.ncues || []).push({ t: s.t, k, x }); s.log.push([+s.t.toFixed(2), k, x === undefined ? '' : x, +(s.dist || 0).toFixed(1)]); };
  const scare0 = P.scare; P.scare = function (p) { const s = this, n = s.scares; scare0.call(s, p); const K = s.S.kill; if (!K || s.scares === n || !s.show) return;
    const w = s.show, e = s.view.eye, M = s.h.M, r = w.R + K.back, x = e[0] + Math.cos(w.az) * r, y = e[1] + Math.sin(w.az) * r; s.shift(x - M.pos[0], y - M.pos[1]); M.head_ang = M.by = Math.atan2(e[0] - x, -(e[1] - y)); M.v = 0; M.vel = [0, 0, 0]; M.zv = 0; M.route = null; s.pin = 0; s.lagT = 0; s.job = null; s.leap = 0; s.land = 0; s.put('stand', { face: 'player' }); };
  const place0 = P.place; P.place = function () { place0.call(this); const s = this, K = s.S.kill, w = s.show; if (!K || !w || w.grab) return; const u = cl((w.t - K.rise) / Math.max(.05, w.len - K.rise), 0, 1); if (u <= 0) return;
    const k = u * u * (3 - 2 * u), p = s.p, H = p.head.p, hz = H[2] + p.ground; w.head = [w.head[0] + (H[0] - w.head[0]) * k, w.head[1] + (H[1] - w.head[1]) * k, w.head[2] + (hz - w.head[2]) * k]; w.yaw = w.yaw + wrap(p.heading - w.yaw) * k; };
  P.grab = function (R, up, len) { const s = this, e = s.view.eye, p = s.p, H = p.head.p, h = [H[0], H[1], H[2] + p.ground]; s.show = { t: 0, len: len || 1.3, az: Math.atan2(h[1] - e[1], h[0] - e[0]), R: R || 1.7, up: up === undefined ? .1 : up, from: h, yaw0: p.heading, k: 0, grab: true, d: +hyp(h[0] - e[0], h[1] - e[1]).toFixed(1) }; s.veil = false; s.place(); return s.show; };
  const frame0 = P.frame; P.frame = function (pl, look) { const s = this, K = s.S.kill;
    if (K && !s.over && s.show && !s.show.grab && s.show.t + 1 / s.fps >= s.show.len) {   const d = s.h.dir; s.show = null; s.veil = false; s.loudEnd = 0; s.due = 1e9; s.arm = 1e9; s.gArm = 1e9; s.chases++; s.job = null; s.land = 0; s.leap = s.held = 0; s.gP = null; s.gStill = 0; s.lagT = 0; s.pin = 0;
      s.c = { cue: true, t: s.t, block: 0, ev: '', evT: 1e9 }; d.phase = 'kill'; d.job = null; d.p_kill = d.p_kill || (() => {}); s.k = { st: 'grace', t: s.t, T: 0, gap: s.dist, n: 0, lag: 0, farT: 0 }; s.put('stand', { face: 'player' }); s.go('chase', 1e9); s.ncue('grace'); }
    return frame0.call(s, pl, look); };
  const running0 = P.running; P.running = function (pl, dt) { return this.S.kill && this.k ? this.killStep(pl, dt) : running0.call(this, pl, dt); };
  P.trunkOn = function (a, b, pad) { const dx = b[0] - a[0], dy = b[1] - a[1], l = hyp(dx, dy); if (l < .05) return null; const ux = dx / l, uy = dy / l; let best = null; for (const w of this.h.M.forest.find((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, l / 2 + 1.5)) { const f = (w[0] - a[0]) * ux + (w[1] - a[1]) * uy, la = Math.abs((w[0] - a[0]) * uy - (w[1] - a[1]) * ux); if (f > .25 && f < l - .1 && la < w[2] + pad && (!best || f < best[0])) best = [f, w]; } return best; };
  P.killStep = function (pl, dt) {
    const s = this, K = s.S.kill, k = s.k, M = s.h.M, vp = s.pace || 0, mx = M.pos[0], my = M.pos[1], dist = hyp(pl[0] - mx, pl[1] - my) || 1e-6; s.phase_ = 'hunt'; s.mode_ = M.mode;
    if (k.st === 'grace') { if (s.t - k.t < K.grace) return; k.st = 'run'; k.t = s.t; k.T = 0; k.gap = Math.max(dist, K.least); s.put('run', { speed: 5 }); s.ncue('come'); if (K.climb) s.climbAt(K.climb.first); }
    if (k.st === 'climb') { k.T += dt; k.gap = cl(k.gap + (vp - K.vs * (k.T < K.at[0] ? K.v[0] : k.T < K.at[1] ? K.v[1] : K.top)) * dt, K.climb.back, 60);   return s.climbStep(pl, dt, vp, dist); }
    if (k.st === 'run') { k.T += dt; const vr = K.vs * (k.T < K.at[0] ? K.v[0] : k.T < K.at[1] ? K.v[1] : K.top); k.gap = cl(k.gap + (vp - vr) * dt, K.least, 60); if (dist < k.gap) k.gap = Math.max(K.least, dist);
      const ld = Math.min(1, dist / 9) * .5; s.goal[0] = pl[0] + s.v[0] * ld; s.goal[1] = pl[1] + s.v[1] * ld; s.cur.speed = cl(vp + K.gain * (dist - k.gap), 1.2, K.most) / 1.046;
      k.lag = dist > k.gap + K.lag ? k.lag + dt : 0; if (k.lag > K.lagS && !s.seen && Math.abs(wrap(Math.atan2(my - pl[1], mx - pl[0]) - s.view.yaw)) > 1.75) { if (s.slip(pl, Math.max(4.6, k.gap), 'held up: where he should be')) { k.lag = 0; s.put('run', { speed: 6 }); } }
      if (k.lag > K.giveS) return s.search(pl, 'he cannot get to you');
      k.farT = dist > K.far ? k.farT + dt : 0; if (k.farT > K.farS) return s.search(pl, 'you left him behind');
      if (K.climb && (k.blocks || 0) < K.climb.n && (k.tries || 0) < K.climb.tries && s.t > k.cT && k.gap > K.climb.from[0] && dist < K.climb.from[1] && vp > K.climb.move && M.mode === 'run') return s.climb();
      if (k.gap <= K.reach && dist <= K.reach + K.slack && M.bar[2] < 4.4) {   const tx = (pl[0] - mx) / dist, ty = (pl[1] - my) / dist, cv = Math.min(0, s.v[0] * tx + s.v[1] * ty);
        const ax = pl[0] + (s.v[0] - cv * tx) * K.aim - mx, ay = pl[1] + (s.v[1] - cv * ty) * K.aim - my, l = hyp(ax, ay) || 1; k.st = 'warn'; k.t = s.t; k.n++; k.w2 = 0; k.dir = [ax / l, ay / l]; k.o = [mx, my]; s.ncue('warn', k.n); }
      return; }
    if (k.st === 'warn') { const u = s.t - k.t, dx = k.dir[0], dy = k.dir[1], aP = (pl[0] - k.o[0]) * dx + (pl[1] - k.o[1]) * dy, aB = (mx - k.o[0]) * dx + (my - k.o[1]) * dy, vA = Math.max(0, s.v[0] * dx + s.v[1] * dy);
      s.goal[0] = k.o[0] + dx * (aB + 9); s.goal[1] = k.o[1] + dy * (aB + 9); s.cur.speed = cl(vA + K.gainW * (aP - aB - K.hold), .3, K.most) / 1.046; if (u >= K.hush && !k.w2) { k.w2 = 1; s.ncue('windup'); }
      if (u >= K.warn) {
        const b0 = Math.max(0, aB), al = Math.max(0, Math.min(aP - K.start, b0 + K.ahead)), bp = [k.o[0] + dx * b0, k.o[1] + dy * b0]; k.q = [k.o[0] + dx * al, k.o[1] + dy * al]; k.q0 = k.q.slice(); k.st = 'dash'; k.t = s.t; k.near = 1e9;
        const end = [k.q[0] + dx * (K.dashV * K.dash + .5), k.q[1] + dy * (K.dashV * K.dash + .5)], tr = s.trunkOn(bp, end, K.trunk);   k.stop = tr ? Math.max(0, tr[0] - tr[1][2] - Math.max(0, al - b0)) : 1e9; k.tree = tr ? tr[1] : null; s.goal[0] = mx + dx * 14; s.goal[1] = my + dy * 14; s.put('run', { speed: K.dashV / 1.046 }); s.ncue('dash'); }
      return; }
    if (k.st === 'dash') { const u = s.t - k.t, went = hyp(k.q[0] - k.q0[0], k.q[1] - k.q0[1]); k.q[0] += k.dir[0] * K.dashV * dt; k.q[1] += k.dir[1] * K.dashV * dt;
      const al = (k.q[0] - mx) * k.dir[0] + (k.q[1] - my) * k.dir[1]; s.cur.speed = cl(K.dashV + 6 * al, 3, 13) / 1.046;
      const hd = hyp(pl[0] - k.q[0], pl[1] - k.q[1]); k.near = Math.min(k.near, hd);
      if (hd < K.hit && !s.trunkOn(k.q, pl, K.cover)) return s.strike(pl);
      if (went >= k.stop) return s.miss(pl, 'crash'); if (u >= K.dash) return s.miss(pl, 'miss'); return; }
    if (k.st === 'down') { if (s.t - k.t < k.len) return; if (dist > K.lost) return s.search(pl, 'he lost you'); k.st = 'run'; k.t = s.t; k.T = Math.max(k.T, K.at[1]); k.gap = Math.max(dist, K.least); k.lag = 0; s.put('run', { speed: 6 }); s.ncue('again'); return; }
    if (k.st === 'search') { const u = s.t - k.t; s.goal[0] = k.at[0]; s.goal[1] = k.at[1]; s.cur.speed = 3.4; if (dist < K.see) { k.st = 'run'; k.t = s.t; k.T = Math.max(k.T, K.at[1]); k.gap = Math.max(dist, K.least); k.lag = 0; s.put('run', { speed: 6 }); s.ncue('again'); return; }
      if (u > K.search && (!s.seen || u > K.search + 5)) return s.leave('you got away'); }
  };
  P.strike = function (pl) { const s = this, K = s.S.kill, k = s.k; if (K.graze && !k.grazed) { k.grazed = true; k.st = 'down'; k.t = s.t; k.len = K.burst; s.put('stand', { face: 'player', z: 2.9 }); s.note('grazes you', +k.near.toFixed(2)); s.ncue('graze'); return; } s.note('has you', +k.near.toFixed(2), k.n); s.leave('he had you', 'caught'); };
  P.miss = function (pl, why) { const s = this, K = s.S.kill, k = s.k, M = s.h.M; k.st = 'down'; k.t = s.t; k.len = K.down; k.misses = (k.misses || 0) + 1; s.put('stand', { z: 2.5 }); s.note(why === 'crash' ? 'runs into a trunk' : 'goes past you', +k.near.toFixed(2)); s.ncue(why, why === 'crash' && k.tree ? [k.tree[0], k.tree[1]] : [M.pos[0], M.pos[1]]); };
  P.search = function (pl, why) { const s = this, k = s.k; k.st = 'search'; k.t = s.t; k.at = [pl[0], pl[1]]; s.goal[0] = pl[0]; s.goal[1] = pl[1]; s.put('run', { speed: 3.4 }); s.note('searches', why); s.ncue('search'); };
  P.climbAt = function (r) { this.k.cT = this.t + this.rnd(r[0], r[1]); };
  P.climb = function () { const s = this, C = s.S.kill.climb, k = s.k, d = s.h.dir, D = d.D, M = s.h.M; k.st = 'climb'; k.up = 'up'; k.uT = s.t; k.tries = (k.tries || 0) + 1; s.fly = 0; if (!s.enough0) { const e = s.enough0 = M.enough; M.enough = F => s.fly ? Math.max(s.fly, e(F)) : e(F); }
    Object.assign(D.over, { behind_m: C.behind, player_ms: [1, 7.5], speed: C.speed, ahead_m: C.ahead, safe_m: C.safe, clear: C.clear, plan_exits: C.exits }); M.T.over.down_ms = C.down; Object.assign(d, { phase: 'climb', job: null, t_plan: -1, hangT: 0, wait: 0, land: null, passed: false });
    d.p_climb = (t, dt, pl, m, vp, dist) => { const M = d.M, j = d.job; if (!j) { if (t < d.t_plan + .2 || dist < C.behind[0] || dist > C.up || vp < 1) return; d.t_plan = t; const T = d.spread * dt, V = M.vel, m2 = [m[0] + V[0] * T, m[1] + V[1] * T], p2 = [pl[0] + d.vs[0] * T, pl[1] + d.vs[1] * T], u = [d.vs[0] / vp, d.vs[1] / vp], l = hyp(p2[0] - m2[0], p2[1] - m2[1]) || 1; if (((p2[0] - m2[0]) * u[0] + (p2[1] - m2[1]) * u[1]) / l < .7) return; d.job = { g: d.search(m2, p2, d.vs, vp, l, u), at: t + T, m: m2, res: null }; return; }
      let n = 0; while (!j.res && n < 700) { const r = j.g.next(); if (r.done) j.res = r.value; else n += r.value; } if (!j.res || t < j.at - 1e-6) return; d.job = null; if (hyp(j.m[0] - M.pos[0], j.m[1] - M.pos[1]) < 1.8) { d.start_over(t, pl, j.res); if (d.phase === 'over') s.note('line', +M.route.n.toFixed(0), +(j.res.best[0]).toFixed(1)); } };
    s.put('run', { speed: 8 }); s.ncue('climb'); };
  P.climbEnd = function (ok, why) { const s = this, C = s.S.kill.climb, k = s.k, d = s.h.dir, M = s.h.M; d.phase = 'kill'; d.job = null; M.route = null; s.fly = 0; k.up = ''; k.st = 'run'; k.t = s.t; k.lag = 0; k.farT = 0; k.gap = Math.max(s.S.kill.least, Math.min(s.dist, k.gap)); s.climbAt(ok ? C.every : C.retry); s.put('run', { speed: 7 }); if (!ok) { s.note('down again', why, +s.dist.toFixed(1)); s.ncue('fell'); } };
  P.climbStep = function (pl, dt, vp, dist) { const s = this, C = s.S.kill.climb, k = s.k, d = s.h.dir, M = s.h.M, a = s.t - k.uT;
    if (d.phase === 'chase') return s.climbEnd(false, (d.log.filter(q => q.do === 'gives up the overtake').pop() || {}).why || 'no way there');
    if (d.phase === 'climb') { const l = hyp(s.v[0], s.v[1]) || 1, q = Math.min(1, l / 2) * C.lead; s.goal[0] = pl[0] + s.v[0] / l * q; s.goal[1] = pl[1] + s.v[1] / l * q; s.cur.speed = cl(vp + 1.5 * (dist - C.near), 2, 11) / 1.046; if (a > C.most || dist > C.behind[1] + 2) s.climbEnd(false, a > C.most ? 'found no line over you' : 'held up'); return; }
    if (d.phase === 'over') { if (k.up === 'up') { k.up = 'over'; k.uT = s.t; s.crosses = (s.crosses || 0) + 1; s.ncue('over'); return; } if (a > C.overMost) return s.climbEnd(false, 'too long up there');
      s.fly = cl(vp + C.fly, 6.5, 10.5); const R = M.barR(); for (const q of M.arms) if (q.st === 'lock' && q.tr >= 0 && M.slack(q, M.bar, R) < .2) M.release(q); return; }
    s.fly = 0;
    if (d.phase === 'land') { if (k.up !== 'land') { k.up = 'land'; k.uT = s.t; s.drops = (s.drops || 0) + 1; s.ncue('drop'); return; } if (a > .2 && M.bar[2] > 4.5) {   const R = M.barR(); for (const q of M.arms) if (q.st === 'lock' && q.tr >= 0 && (a > .6 || M.slack(q, M.bar, R) < .3)) M.release(q); } if (M.bar[2] < 5.1 || a > 2.2) { if (M.bar[2] < 5.1) { d.phase = 'block'; d.t_block = s.h.n / s.fps; d.away = 0; s.put('stand', { face: 'player' }); } else return s.climbEnd(false, 'hangs between two trunks'); } }
    if (d.phase === 'block') { if (k.up !== 'block') { k.up = 'block'; k.uT = s.t; k.blocks = (k.blocks || 0) + 1; s.note('comes down before you', +dist.toFixed(1)); d.phase = 'kill'; s.put('stand', { face: 'player' }); s.ncue('block'); } return; }
    if (k.up === 'block' && (a > C.block || (a > .5 && dist > 12))) { k.T = Math.max(k.T, s.S.kill.at[1]); s.climbEnd(true); }   };
  BE.KILL = KILL;
})();
