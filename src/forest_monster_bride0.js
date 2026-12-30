(function () {
  const F = window.FOREST, M = F && F.monsters, K = F && F.monsterKit; if (!M || M.off || !K) return;
  const PI = Math.PI, X = M.ctx;
  const R0 = { catch: 1.7, giveUp: 45, tireT: 10, tireD: 11, wake: 6.5, seeTorch: 33, seeDark: 37, seeDay: 80, engage: 75, pass: 24, leash: 85, drop: 105, clear: .88, ring: [[19.5, 23.5], [13, 16], [8.5, 10.5]], near: 11, last: 13, keep: 11, bump: 4.5,
    mid: .19, midT: 1, zoomT: .3, turnV: 2.4, stareT: 2, hopLook: 1.2, hopBlind: 3.2, keepT: .5, backT: 4, breakT: 2.4, lockT: 1.05, vRun: 5.2, vTired: 4.2, tire: [4.5, 9], vDash: 8.4, dashT: 3.2, dashGap: 6, heel: 3.5 };
  const RUN = { duty: .36, lift: .12, lean: .03, crouch: .1, twist: .06, sway: .04, shift: .12 };
  const spot = (name, x, z, menu) => ({ name, note: 'the footpath west of footbridge 2; a pale veil in the fog, her back to you. She only moves when you do not see her', at: () => [x, z], from: 200, menu });
  const stems = (x, z, r) => { const L = F.land, C = L.CELL, o = [], i0 = Math.max(0, (x - r - 2) / C | 0), i1 = Math.min(L.NC - 1, (x + r + 2) / C | 0), j0 = Math.max(0, (z - r - 2) / C | 0), j1 = Math.min(L.NC - 1, (z + r + 2) / C | 0);
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const c = L.cell(i, j); for (const t of c.trees) { const tr = K.trunkR(t); if (tr <= 0) continue; const d = Math.hypot(t[0] - x, t[2] - z); if (d < r) o.push({ x: t[0], z: t[2], r: tr, d }); }
      const rk = c.rocks; if (rk) for (let k = 0; k < rk.length; k += 3) { const d = Math.hypot(rk[k] - x, rk[k + 1] - z); if (d < r + rk[k + 2]) o.push({ x: rk[k], z: rk[k + 1], r: rk[k + 2], d }); } } return o; };
  const free = (x, z) => { if (!X.walkable(x, z) || (F.roads && F.roads.blocked && F.roads.blocked(x, z, 0))) return false; for (const q of stems(x, z, 4)) if (q.d < q.r + R0.clear) return false; return true; };
  const OUT = [[0, .07], [0, .5], [0, .93], [1, .12], [-1, .12], [1, .55], [-1, .55], [1, .85], [-1, .85]];
  const inPic = (m, S, x, z, mg) => { x = x === undefined ? m.x : x; z = z === undefined ? m.z : z; const y = X.groundY(x, z), h = K.height(m), dx = x - S.x, dz = z - S.z, l = Math.hypot(dx, dz) || 1, px = -dz / l * .8, pz = dx / l * .8;
    for (const [o, hy] of OUT) if (X.onScreen(S, x + px * o, y + hy * h, z + pz * o, mg || 1.06)) return true; return false; };
  function stand(m, S, cx, cz, reach, minV, sc) { let best = null, bs = 1e9;
    for (const q of K.trunks(cx, cz, reach)) { const R = q.r + R0.clear + .05; for (let k = 0; k < 10; k++) { const a = k * PI / 5 + q.x * 1.7, x = q.x + Math.sin(a) * R, z = q.z + Math.cos(a) * R; if (Math.hypot(x - m.hx, z - m.hz) > R0.leash) continue;
        const s = sc(x, z, Math.hypot(x - S.x, z - S.z)); if (s === null || s >= bs || !free(x, z)) continue; const v = X.viewN(S.x, S.z, x, z), s2 = s + (3.02 - v) * 1.2; if (v < minV || s2 >= bs) continue;
        if (X.rise(X.eyeOf(S), [x, X.groundY(x, z) + K.height(m) * .9, z])) continue; bs = s2; best = { x, z, trunk: q.t, d: Math.hypot(x - S.x, z - S.z), v }; } } return best; }
  function face(m, S) { const b = K.bearing(m.x, m.z, S.x, S.z), k = m.kSt || 0, y = k === 0 ? b + PI : k === 1 ? b + (m.kSide || 1) * 1.75 : b; if (Math.abs(K.wrap(y - m.yaw)) > .06) m.yaw = y; }
  function hop(m, S, d, near) { const k = m.kSt || 0, keep = k >= 3; let j = Math.min(k, 2); while (j < 2 && R0.ring[j][0] > d - 3) j++; let lo = R0.ring[j][0], hi = Math.min(R0.ring[j][1], d - (keep ? 1 : 3));
    if (near) { lo = Math.max(5.5, d - 3.5); hi = d - 1.5; } else if (hi < lo) { if (d < 7.5) { if (!keep) { m.kSt = 3; m.kBack = 0; K.set(m, S, 'noticed', 'you are near her: the weeping stops'); K.phase(m, S, 'close', 'you are near her'); } return true; } lo = Math.max(5.5, d - 4); hi = d - 2; }
    const want = K.rnd(lo, hi), dir = K.bearing(S.x, S.z, m.x, m.z); let c = null;
    for (const [sp, rc] of [[.6, 9], [1.2, 13], [2.2, 18]]) { c = stand(m, S, S.x + Math.sin(dir) * want, S.z + Math.cos(dir) * want, rc, 2.01, (x, z, dd) => { if (dd < lo || dd > hi) return null; const da = Math.abs(K.wrap(K.bearing(S.x, S.z, x, z) - dir)); return da > sp || inPic(m, S, x, z, 1.2) ? null : Math.abs(dd - want) + da * 3; }); if (c) break; }
    if (!c) return false; K.put(m, c.x, c.z, m.yaw); m.trunk = c.trunk; m.hops = (m.hops || 0) + 1; m.kOff = 0; m.kLook = false; m.kFade = 0;
    if (!keep) { m.kSt = j + 1; m.kTilt = 0; m.kStare = 0; m.kBack = 0; m.kBreak = 0; if (m.kSt >= 3) K.set(m, S, 'noticed', 'her last stand: the weeping stops'); else if (m.state === 'noticed') K.set(m, S, 'lurk', 'she has moved'); K.phase(m, S, m.kSt >= 3 ? 'close' : 'stalk', 'ring ' + m.kSt); }
    face(m, S); K.say(m, 'wet', { gain: .32, rate: K.rnd(.6, .75), ref: 7, h: .3, every: 1.2 }); if (m.kSt === 2) K.say(m, 'breath', { gain: .3, rate: 1.15, ref: 5, h: 2.5, every: 2.5 });
    K.log(m, m.state + ':' + m.phase, 'hop' + m.kSt, S, +c.d.toFixed(1)); return true; }
  const eyeAt = q => { const e = K.eyeW(q); return [e[0], e[1] - .05, e[2]]; };
  function scream(m, S, why, zoom) { const y0 = m.yaw, d = K.dist(m, S), FX = M.fxs; K.phase(m, S, 'hunt', why); m.kZoom = K.cl(1 - 2 * Math.atan(.65 / Math.max(d, 2.5)) * 180 / PI / (S.fov || 62), .3, .92);   m.kLockT = zoom ? 0 : undefined; m.kZ = 0; m.kY0 = m.kVy = S.yaw; m.kP0 = m.kVp = S.pitch; m.kMid = 0; m.kPeek = false; m.kStam = undefined; m.kWind = .35 + 1.6 * K.ss(11, 4.5, d); m.kD0 = d; m.kDash = d > 8.5; m.kV = 0; m.kVt = 0; m.kV0 = 0; m.kWide = room(m, K.bearing(m.x, m.z, S.x, S.z)); m.kWideF = null;
    K.jump(m, S, { k: 0, at: eyeAt }); FX.push = 0; FX.at = null; m.kTurn0 = y0; m.yaw = y0; }
  const room = (m, yaw) => { const o = [1, 1], sy = Math.sin(yaw), cy = Math.cos(yaw); for (const q of stems(m.x, m.z, 2.8)) { const ex = q.x - m.x, ez = q.z - m.z, f = ex * sy + ez * cy, rt = ez * sy - ex * cy; if (f < -.5 - q.r || f > 1.2 + q.r) continue;
      for (const k of [0, 1]) { const lat = (k ? -rt : rt) - q.r; if (lat > -.3) o[k] = Math.min(o[k], K.cl((lat - .85) / .45, 0, 1)); } } return [Math.round(o[0] * 10) / 10, Math.round(o[1] * 10) / 10]; };
  function aim(m, S) { const dx = S.x - m.x, dz = S.z - m.z, d = Math.hypot(dx, dz) || 1, ux = dx / d, uz = dz / d; let q0 = null, a0 = Math.min(4.5, d - .6), l0 = 0;
    for (const q of stems(m.x, m.z, 4.6)) { const ex = q.x - m.x, ez = q.z - m.z, al = ex * ux + ez * uz, la = ez * ux - ex * uz; if (al > .2 && al < a0 && Math.abs(la) < q.r + .95) { a0 = al; q0 = q; l0 = la; } }
    if (!q0) return S; const sg = l0 > 0 || (l0 === 0 && (m.sideBias || 1) > 0) ? -1 : 1, R = q0.r + .95; return { x: q0.x + sg * -uz * R + ux * 2, z: q0.z + sg * ux * R + uz * 2 }; }
  function lock(m, S, dt) { if (m.kLockT === undefined) return; const FX = M.fxs, t = (m.kLockT += dt), e = K.eye(S), f = eyeAt(m), ty = Math.atan2(f[0] - e[0], f[2] - e[2]), tp = Math.atan2(f[1] - e[1], Math.hypot(f[0] - e[0], f[2] - e[2]));
    if (t < R0.lockT) { const u = K.ss(0, R0.zoomT, t); m.kZ = u; m.kVy = m.kY0 + K.wrap(ty - m.kY0) * u; m.kVp = m.kP0 + (tp - m.kP0) * u; }
    else { m.kZ = Math.max(0, m.kZ - dt / .4); const dy = K.wrap(S.yaw - m.kVy), dp = S.pitch - m.kVp, n = Math.hypot(dy, dp), st = R0.turnV * dt; if (n <= st) { m.kVy = S.yaw; m.kVp = S.pitch; if (m.kZ <= 0) { m.kLockT = undefined; FX.push = 0; return; } } else { m.kVy += dy / n * st; m.kVp += dp / n * st; } }
    const vy = m.kVy, vp = m.kVp; FX.fovK = 1 - m.kZoom * m.kZ; FX.push = .9; FX.pushK = 0; FX.at = () => [e[0] + Math.sin(vy) * Math.cos(vp) * 60, e[1] + Math.sin(vp) * 60, e[2] + Math.cos(vy) * Math.cos(vp) * 60]; }
  function stalk(m, S, dt) { if (S.dead) return; if (m.hidden) { if (!inPic(m, S, m.x, m.z, 1.1)) m.hidden = false; return; } const s = m.kS, d = s.d, on = m.kOn = !m.hidden && inPic(m, S), k = m.kSt || 0; m.kOff = on ? 0 : (m.kOff || 0) + dt; m.kTry = (m.kTry || 0) - dt;
    if (m.phase === 'wait') { if (d < R0.engage) K.phase(m, S, 'stalk', 'you came near'); else { if ((m.kWaitT = (m.kWaitT || 0) + dt) > 1) { m.kWaitT = 0; m.def.home(m, S); } return; } }
    if (d > R0.drop) { if (!on) { K.set(m, S, 'lurk', 'you went away'); m.def.home(m, S); m.def.reset(m); } return; }
    if (s.vis) { m.kLook = true; m.kSeen = true; }
    const nr = k >= 3 ? R0.last : R0.near, mid = s.vis && K.offAngle(S, m.x, m.y + K.height(m) * .7, m.z) < R0.mid;
    if (mid && d <= nr) { if (!(m.kMid > 0)) K.log(m, m.state + ':' + m.phase, 'eyes', S, 'the view is on her'); m.kMid = (m.kMid || 0) + dt; } else { if (m.kMid > .15 && k >= 3) m.kPeek = true; m.kMid = 0; }
    if (d < R0.bump) return scream(m, S, 'you walked into her', mid);
    if (m.kMid >= R0.midT) return scream(m, S, 'looked at within ' + nr + ' m', true);
    if (m.state === 'lurk') { m.kStare = s.vis && s.off < .32 ? (m.kStare || 0) + dt : Math.max(0, (m.kStare || 0) - 2 * dt);
      if (m.kStare >= R0.stareT) { m.kTilt = 1; m.kFade = .9; return K.set(m, S, 'noticed', 'you stared at her'); } }
    if (keepUp(m, S, dt, d, on, k)) return;
    if (!on) { face(m, S); if (k < 3 && (k > 0 || m.kSeen || d < R0.pass) && m.kOff >= (m.kLook ? R0.hopLook : R0.hopBlind) && m.kTry <= 0 && !hop(m, S, d)) m.kTry = .25; } }
  function keepUp(m, S, dt, d, on, k) { if (k < 3 || on) return false; if (d > R0.keep) { if (m.kOff > R0.keepT && m.kTry <= 0 && !hop(m, S, d)) m.kTry = .25; return false; }
    if (m.kPeek && m.kOff >= R0.hopLook && m.kTry <= 0) { if (d <= 7.5 || hop(m, S, d, true)) m.kPeek = false; else m.kTry = .25; }
    const b0 = m.kBack || 0; m.kBack = b0 + dt;
    for (const [t, g] of [[2.5, .8], [4.5, 1.1]]) if (b0 < t && m.kBack >= t) { const a = K.bearing(S.x, S.z, m.x, m.z), e = K.eye(S), at = [e[0] + Math.sin(a) * 1.3, e[1] - .1, e[2] + Math.cos(a) * 1.3]; X.play('breath', { at, gain: g, rate: g > 1 ? .85 : 1, ref: 2 }); if (g > 1) X.play('wet', { at, gain: .6, rate: .7, ref: 2 }); K.log(m, m.state + ':' + m.phase, 'breath', S, 'at your neck'); }
    if (m.phase !== 'behind' && m.kBack > R0.backT) { m.kBreak = 0; K.phase(m, S, 'behind', 'never looked at'); if (m.state === 'lurk') { K.set(m, S, 'noticed', 'the weeping stops'); return true; } }
    if (m.phase === 'behind' && (m.kBreak = (m.kBreak || 0) + dt) > R0.breakT) { scream(m, S, 'unseen at your back', false); return true; } return false; }
  function still(m) { const k = m.kSt || 0, s = m.kSide || 1, t = m.kTilt ? 1 : 0;
    if (k === 0) return K.merge(K.stand(m, .03, -.04), { chest: -.16, headPitch: t ? -.04 : -.32, tilt: (t ? .36 : .04) * s, cRoll: t ? .05 * s : 0, arm: [.06, .04], spread: [.03, .03], elbow: [.3, .36] });
    if (k === 1) return K.merge(K.stand(m, .02, -.04), { chest: -.1, headYaw: (t ? -1.0 : -.5) * s, headPitch: t ? -.02 : -.14, tilt: (t ? -.3 : -.06) * s, arm: [.05, .05], spread: [.03, .03], elbow: [.28, .32] });
    if (k === 2) return K.merge(K.stand(m, .02, -.04), { chest: -.08, headPitch: t ? -.2 : -.12, tilt: (t ? .52 : .24) * s, cRoll: t ? .07 * s : 0, arm: [.05, .05], spread: [.04, .04], elbow: [.24, .3] });
    return K.merge(K.stand(m, .05, -.08, [.1, -.06]), { chest: -.15, headPitch: -.04, tilt: (t ? -.56 : -.42) * s, cRoll: -.05 * s, arm: [.24, .2], spread: [.16, .18], elbow: [.55, .48], wrist: [-.2, -.2] }); }
  function screamPose(m) { const s = m.kSide || 1, q = m.kShk || 0, w = m.kWide || [1, 1], u = K.ss(0, 24, q), a = .065 * Math.sin(q * 2.1), b = .04 * Math.sin(q * 1.37 + 1);
    return K.merge(K.stand(m, .1, -.14 - .05 * u, [.14, -.1]), { chest: -.3 - .1 * u + b, headPitch: .4 + .06 * u + a * .5, headYaw: .05 * Math.sin(q * 2.9), tilt: .3 * s + a, cRoll: b * s, arm: [1.26 - .26 * w[0] + b, 1.3 - .22 * w[1] - b], spread: [.24 + .38 * w[0], .26 + .42 * w[1]], elbow: [.5 + a, .42 - a], wrist: [-.35, -.3] }); }
  function gait(m, o) { const b = m.body, k = K.body(b), Ls = m.def.stride, D = o.duty, ph = m.ph || 0, tg = [];
    for (let s = 0; s < 2; s++) { const u = ph / (2 * PI) + s * .5, f = u - Math.floor(u); let off, lift = 0; if (f < D) off = D * Ls - f * 2 * Ls; else { const q = (f - D) / (1 - D); off = -D * Ls + 2 * D * Ls * (q - Math.sin(2 * PI * q) / (2 * PI)); lift = o.lift * Math.pow(Math.sin(PI * q), 1.2); } tg.push([off + o.shift, k.legs[s].up + lift]); }
    const tw = o.twist * Math.cos(ph), roll = o.sway * Math.sin(ph), bob = K.hipDrop(b, tg, o.lean, o.crouch + .01 * (1 - Math.cos(2 * ph)), tw, roll), G = K.legsTo(b, tg, o.lean, bob, null, tw, roll);
    return { thigh: G.thigh, knee: G.knee, ankle: G.ankle, legLock: 1, bob, lean: o.lean, twist: tw, roll }; }
  function runPose(m) { const s = m.kSide || 1, ph = m.ph || 0, g = gait(m, RUN), sn = Math.sin(ph - .5), c2 = Math.cos(2 * ph + .6);
    return K.merge(g, { chest: -.46 + .04 * c2, cYaw: -1.6 * g.twist, cRoll: -.6 * g.roll, headYaw: .6 * g.twist, headPitch: .54 - .05 * c2, tilt: .26 * s + .05 * sn, arm: [1.08 + .14 * sn, 1.46 - .12 * sn], spread: [.2 + .3 * (m.kWide ? m.kWide[0] : 1), .2], elbow: [.34 - .1 * sn, .16 + .1 * sn], wrist: [-.3, -.35] }); }
  const grabPose = m => K.merge(K.stand(m, .08, -.2, [.2, -.15]), { chest: -.3, headPitch: .45, tilt: .2 * (m.kSide || 1), arm: [1.45, 1.5], spread: [.05, .06], elbow: [.5, .55], wrist: [-.3, -.3] });
  const spentPose = m => K.merge(K.stand(m, .04, -.08), { chest: -.28, headPitch: -.3, tilt: .12 * (m.kSide || 1), arm: [.1, .1], spread: [.05, .05], elbow: [.2, .22] });
  K.define({
    id: 'bride0', name: 'Bride', look: { body: { des: 0, lay: { eye: 60, glow: .22 } } }, voice: 'bride0', sounds: ['bride0', 'breath', 'wet'], feet: { weight: .8, hits: 1, ref: 8, gain: .9 },
    speed: R0.vRun, stride: 1.3, lodNear: 26, testDist: 30, scareHold: 1.0, flash: .6, flashT: .3, light: { strike: { gain: 1.9, shape: [[0, 1], [.13, 1], [.26, .13], [.3, .13], [.32, 1], [.42, 1], [.6, .13]] } }  , dread: 1.1, stand: true, ranges: R0, tune: { RUN, gait, still, screamPose, runPose, grabPose, spentPose, inPic, free, stems },
    spots: [spot('the footpath by footbridge 2', 1480, 2230)],
    home(m, S) { const p = m.spot.at(), W = S || { x: p[0] - 15, z: p[1] - 42, eh: 1.65 }; m.hx = p[0]; m.hz = p[1]; const c = stand(m, W, p[0], p[1], 9, 0, (x, z) => Math.hypot(x - p[0], z - p[1]) * .4);
      if (c) { m.x = c.x; m.z = c.z; m.trunk = c.trunk; } else { const h = X.hideAt(p[0], p[1], W.x, W.z, 7, !!S); m.x = h.x; m.z = h.z; m.trunk = h.trunk; } m.y = X.groundY(m.x, m.z); m.kSt = 0; m.yaw = K.bearing(m.x, m.z, W.x, W.z) + PI; m.phase = 'wait'; m.hidden = !!S && Math.hypot(m.x - S.x, m.z - S.z) < 75 && inPic(m, S, m.x, m.z, 1.1); },
    onGoto(m) { m.hidden = false; },
    reset(m) { m.phase = 'wait'; m.kSt = 0; m.kOff = 0; m.kLook = false; m.kSeen = false; m.kTilt = 0; m.kStare = 0; m.kBack = 0; m.kBreak = 0; m.kFade = 0; m.kV = 0; m.kVt = 0; m.kV0 = 0; m.kTry = 0; m.kWaitT = 0; m.kLockT = undefined; m.kZ = 0; m.kMid = 0; m.kPeek = false; m.kTurn0 = undefined; m.kShk = 0; m.kWide = [1, 1]; m.kOn = false; m.kDash = false; m.kSide = Math.random() < .5 ? 1 : -1; },
    pose(m) { if (m.state === 'scare') return K.mix(m, 'scream', screamPose(m), .12);
      if (m.state === 'chase' || (m.state === 'gone' && m.kV0 > .3)) return K.mix(m, 'run', runPose(m), .25);
      if (m.state === 'caught') return K.mix(m, 'grab', grabPose(m), .15);
      if (m.state === 'gone') return K.mix(m, 'spent', spentPose(m), .55);
      return K.mix(m, 'st' + (m.kSt || 0) + (m.kTilt ? 't' : ''), still(m), m.kFade || 0); },
    states: {
      lurk(m, S, dt) { return stalk(m, S, dt); },
      noticed(m, S, dt) { return stalk(m, S, dt); },
      scare(m, S, dt, X) { const b = K.bearing(m.x, m.z, S.x, S.z), y0 = m.kTurn0 === undefined ? b : m.kTurn0, y = y0 + K.wrap(b - y0) * K.ss(0, .3, m.ts); m.kShk = Math.round(m.ts * 24); lock(m, S, dt);
        const r = X.common.scare(m, S, dt); if (m.state === 'scare') m.yaw = y; return r; },
      chase(m, S, dt, X) { if (S.dead) return; const d = m.kS.d, R = m.def.ranges; m.chaseT += dt; lock(m, S, dt); if (S.fall) return X.giveUp(m, S);
        if (d < R.catch) return X.catchPlayer(m, S);
        if (m.kDash && (m.chaseT > R0.dashT || d < R0.dashGap)) m.kDash = false;
        const spr = S.stam < (m.kStam === undefined ? 9 : m.kStam) - 1e-7, heel = spr && d < R0.heel + 1.5; m.kStam = S.stam;
        let tv = m.kDash ? R0.vDash : R0.vRun - (R0.vRun - R0.vTired) * K.ss(R0.tire[0], R0.tire[1], m.chaseT); if (heel) tv = Math.min(tv, Math.max(.5, (d - R0.heel) * 4));
        m.kVt = K.ease(m.kVt || 0, tv, heel ? 12 : 4, dt); { const w = room(m, m.yaw), o = m.kWideF || (m.kWideF = (m.kWide || [1, 1]).slice()); for (const k of [0, 1]) o[k] = K.ease(o[k], w[k], 7, dt); m.kWide = [Math.round(o[0] * 25) / 25, Math.round(o[1] * 25) / 25]; }
        const x0 = m.x, z0 = m.z; X.moveToward(m, aim(m, S), m.kVt * K.ss(0, m.kWind || .35, m.chaseT), dt); m.kV = K.ease(m.kV || 0, Math.hypot(m.x - x0, m.z - z0) / dt, 10, dt);
        if (d > R.giveUp || (m.chaseT > R.tireT && d > R.tireD)) { K.log(m, 'chase', 'lets go', S, d > R.giveUp ? 'far' : 'spent'); m.kV0 = m.kV; m.kDash = false; m.kWind = .35; return X.giveUp(m, S); }
        if (m.stuck > 2.5 && !inPic(m, S)) { m.kV0 = 0; m.kV = 0; X.giveUp(m, S); } },
      gone(m, S, dt, X) { if (!m.hidden && m.kV0 > .3 && m.ts < .8 && m.kS.d > 3) { const mv = K.stepTo(m, S.x, S.z, m.kV0 * (1 - m.ts / .8), dt, { stop: 2.5 }); m.kV = mv / dt; if (m.kV < .3) m.kV0 = 0; } else { m.kV = 0; m.kV0 = 0; }
        return X.common.gone(m, S, dt); }
    }
  });
})();
