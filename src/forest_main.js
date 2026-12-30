(function () {
  const F = window.FOREST;
  const qs = new URLSearchParams(location.search), num = (k, d) => qs.has(k) ? parseFloat(qs.get(k)) : d;
  const canvas = document.getElementById('c'), hud = document.getElementById('hud');
  const t0 = performance.now();
  const land = F.LAND0 || F.buildLand();
  const meshes = F.buildMeshes(), RD = F.roads;
  meshes.struct = RD.buildMesh(land.H); F.land = land; if (F.moversInit) F.moversInit(meshes.struct, land);
  const R = F.makeRenderer(canvas, land, meshes);
  const { smooth } = F.noise;
  F.land = land; F.R = R;
  F.LOADMS = performance.now() - t0;
  const S = {
    x: num('x', 40), z: num('z', 70), yaw: num('yaw', 58) * Math.PI / 180, pitch: num('pitch', 2) * Math.PI / 180, eh: num('eh', 1.65),
    day: num('day', 0) > 0, flash: num('flash', 0) > 0, fov: num('fov', 69), edge: num('edge', 1), edgeIn: num('edgein', .65), edgeMax: num('edgemax', 1), t: num('t', 10), adapt: 1, steps: num('steps', 4), hud: num('hud', 1) > 0,
    flashDir: null,
    hasTorch: num('torch', 1) > 0,   batt: 1, stam: 1, gassed: false
  };
  const BATT_S = 240, STAM_S = 20  , REC_S = 30, TEST = num('test', 0) > 0, BATT_ON = num('torch', 1) <= 0, TORCH_ANY = num('flash', 0) > 0 || (qs.has('torch') && num('torch', 0) > 0)  ;
  const Q_URL = num('q', 0), Q_RULE = Math.min(window.devicePixelRatio || 1, /Mobi|iPhone|Android/.test(navigator.userAgent) ? 1.25 : 1.5), TOUCH = (navigator.maxTouchPoints || 0) > 0, Q_BUDGET = 1.1e6;
  let scale = Q_URL > 0 ? Q_URL : Q_RULE;
  let boxW = 0, boxH = 0;
  function resize() { const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return; boxW = w; boxH = h; scale = Q_URL > 0 ? Q_URL : TOUCH ? Math.min(Q_RULE, Math.max(.9, Math.sqrt(Q_BUDGET / Math.max(1, w * h)))) : Q_RULE; if (F.SHARP > 1 && !(Q_URL > 0)) scale = Math.max(scale, Math.min(window.devicePixelRatio || 1, scale * F.SHARP, 2));
    canvas.width = Math.max(2, Math.round(w * scale)); canvas.height = Math.max(2, Math.round(h * scale)); }
  window.addEventListener('resize', resize); resize(); F.sharp = k => { k = k > 1 ? k : 1; if (k === (F.SHARP || 1)) return; F.SHARP = k; resize(); };
  const halfView = f => Math.atan(Math.tan(f * Math.PI / 360) * canvas.width / Math.max(1, canvas.height));
  F.halfView = () => halfView(S.fov);
  const turnK = () => halfView(S.fov) / halfView(62);
  const moon = F.MOON;
  function state() {
    const g = RD.walk(S.x, S.z, S.gy, S.prefer, land.Hw(S.x, S.z)), e = land.edgeDist(S.x, S.z); S.gy = g;
    const bl = BOB.lat, bx = Math.cos(S.yaw) * bl, bz = -Math.sin(S.yaw) * bl;
    const st = { eye: [S.x + bx, (S.fall ? S.fall.y : g) + S.eh + BOB.y, S.z + bz], yaw: S.yaw, pitch: S.pitch, fov: S.fov, day: S.day, flash: S.flash, t: S.t, adapt: S.adapt,
      fieldK: smooth(3, -7, e), ground0: g, flashI: torchI(), moonDir: S.day ? F.MOON_DAY : moon, steps: S.steps, flashDir: S.flashDir, seed: (S.t * 13.7) % 50 };
    fxState(st); carFx(st); atmoFx(st); if (F.moversFx) F.moversFx(st); if (F.scene) F.scene.fx(st); if (F.monsters) F.monsters.fx(st, S);
    if (F.startLook) F.startLook(st);
    st.edge = (1 - (F.START ? F.START.k : 0)) * (!SHOT && F.monsters && F.monsters.menuOpen ? 0 : S.edge * smooth(.7, .95, st.fov / S.fov)); st.edgeIn = S.edgeIn; st.edgeMax = S.edgeMax;   return st;
  }
  const FX = { lamp: 0, sparks: [], buf: new Float32Array(64 * 8), next: 3, light: 0, near: false };
  const lampPattern = t => { const h = F.noise.hash2(Math.floor(t * 17), 7), gate = F.noise.hash2(Math.floor(t * 2.7), 3); return gate > .38 ? (h > .42 ? .5 + .5 * h : .05) : (h > .94 ? .45 : 0); };
  function burst(R) { const p = RD.sparkPos, n = 18 + (R() * 10 | 0); for (let i = 0; i < n; i++) FX.sparks.push({ p: [p[0], p[1], p[2]], v: [(R() - .5) * 2.6, R() * 1.6 - .3, (R() - .5) * 2.6], life: .45 + R() * .75, age: 0, hot: .6 + .4 * R() }); FX.light = 1; }
  function fxStep(dt) { const floor = RD.sparkFloor === undefined ? (RD.sparkFloor = RD.info.P('T', RD.sparkT, 0, .03)[1]) : RD.sparkFloor;
    for (const s of FX.sparks) { s.age += dt; s.v[1] -= 9.8 * dt; for (let k = 0; k < 3; k++) s.p[k] += s.v[k] * dt; if (s.p[1] < floor) { s.p[1] = floor; s.v[1] *= -.28; s.v[0] *= .5; s.v[2] *= .5; s.life = Math.min(s.life, s.age + .25); } }
    FX.sparks = FX.sparks.filter(s => s.age < s.life); FX.light = Math.max(0, FX.light - dt * 5); }
  function fxState(st) {
    const lp = RD.lampPos, d = Math.hypot(st.eye[0] - lp[0], st.eye[2] - lp[2]); FX.near = d < 120; st.nsp = 0; st.pl = [];
    if (!FX.near) return; let n = 0; const B = FX.buf, put = (p, sz, r, g, b, a) => { if (n >= 64) return; B.set([p[0], p[1], p[2], sz, r, g, b, a], n * 8); n++; };
    if (FX.lamp > 0) { st.pl.push({ p: lp, c: [7.5 * FX.lamp, 7 * FX.lamp, 5.2 * FX.lamp] }); put([lp[0], lp[1] + .22, lp[2]], 1.5, 1, .95, .8, .55 * FX.lamp); }
    if (FX.sparks.length) { let cx = 0, cy = 0, cz = 0, sum = 0; for (const s of FX.sparks) { const k = s.hot * (1 - s.age / s.life); cx += s.p[0] * k; cy += s.p[1] * k; cz += s.p[2] * k; sum += k; put(s.p, .1, 1, .74, .32, .5 + .9 * k); }
      if (sum > 0) st.pl.push({ p: [cx / sum, cy / sum + .15, cz / sum], c: [2.6, 1.7, .7].map(v => v * Math.min(1.6, sum * .25 + FX.light * 1.2)) });
      if (FX.light > 0) put(RD.sparkPos, .9, 1, .85, .6, FX.light * .9); }
    st.sparks = B; st.nsp = n;
  }
  const hsh = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  function headFlick(t) { const b = Math.floor(t * 14), lb = Math.floor(t / 3.1), lt = t / 3.1 - lb; let k;
    if (hsh(lb + 7.3) < .75 && lt > .45 && lt < .45 + .1 + .22 * hsh(lb + 2.2)) k = 0; else if (hsh(b) < .2) k = hsh(b + .5) < .5 ? 0 : .35; else k = .82 + .18 * hsh(b + 9);
    if (hsh(Math.floor(t * 40) + 3) < .05) k *= .2; return k; }
  const SMK = new Float32Array(24 * 5), SN = 22, sst = (a, b, v) => { v = Math.max(0, Math.min(1, (v - a) / (b - a))); return v * v * (3 - 2 * v); };
  function engineSmoke(st, c, m, hk) { const fw = c.fw, hl = m.headL, hr = m.headR, mx = (hl[0] + hr[0]) / 2, my = (hl[1] + hr[1]) / 2, mz = (hl[2] + hr[2]) / 2, sx = hr[0] - hl[0], sz = hr[2] - hl[2], sl = Math.hypot(sx, sz) || 1, T = 9;
    const wx = (F.dbg && F.dbg.smkWx !== undefined) ? F.dbg.smkWx : .13, wz = (F.dbg && F.dbg.smkWz !== undefined) ? F.dbg.smkWz : .07;
    for (let i = 0; i < SN; i++) { const s = hsh(i * 3.17 + 1.9), s2 = hsh(i * 7.31 + .4), ph = (st.t / T + i / SN + s * .02) % 1, age = ph * T, g = i % 3 === 0;
      const back = g ? .12 : .42 + .12 * s2, lat = (s2 - .5) * (g ? .7 : .45), up = g ? -.04 : .2 + .03 * s;
      const x0 = mx - fw[0] * back + sx / sl * lat, y0 = my + up - fw[1] * back, z0 = mz - fw[2] * back + sz / sl * lat, rise = .05 + .27 * age + .006 * age * age;
      const o = i * 5; SMK[o] = x0 + wx * age * (1 + .5 * ph) + .07 * Math.sin(age * .8 + s * 6.3); SMK[o + 1] = y0 + rise; SMK[o + 2] = z0 + wz * age * (1 + .5 * ph) + .07 * Math.cos(age * .7 + s2 * 6.3);
      SMK[o + 3] = .13 + .095 * age; SMK[o + 4] = .42 * sst(0, .1, ph) * (1 - sst(.45, 1, ph)); }
    st.smk = SMK; st.nsm = SN; }
  const LC = { on: true, last: -9 };
  function lampClick(st, hl, hk) { const on = hk >= .5; if (on === LC.on) return; if (st.t - LC.last < 1 / 12 && st.t >= LC.last) return; LC.on = on; LC.last = st.t; if (F.audio && F.audio.lampClick && !F.audio.off) F.audio.lampClick([hl[0], hl[1], hl[2]], on); }
  function carFx(st) { const c = RD.cars[0], m = c.meta; if (!m || !m.headL) return; const d = Math.hypot(st.eye[0] - c.x, st.eye[2] - c.z); if (d > 78) return;
    const hl = m.headL, hr = m.deadR ? m.headL : m.headR, fw = c.fw, dead = !!m.deadR, dn = dead ? Math.hypot(fw[0], fw[1] - .03, fw[2]) : Math.hypot(fw[0], fw[1] + .09, fw[2]), k = st.day ? .35 : 1, hk = dead ? ((F.dbg && F.dbg.headK !== undefined) ? F.dbg.headK : headFlick(st.t)) : 1; st.headK = hk;
    if (!st.day) st.carL = dead ? { p: [hl[0] + fw[0] * .12, hl[1] + fw[1] * .12 + .02, hl[2] + fw[2] * .12], d: [fw[0] / dn, (fw[1] - .03) / dn, fw[2] / dn], i: ((F.dbg && F.dbg.carI) || 15) * hk }
      : { p: [(hl[0] + hr[0]) / 2 + fw[0] * .1, (hl[1] + hr[1]) / 2 + .05, (hl[2] + hr[2]) / 2 + fw[2] * .1], d: [fw[0] / dn, (fw[1] + .09) / dn, fw[2] / dn], i: (F.dbg && F.dbg.carI) || 15 };
    const B = FX.buf; let n = 0; const put = (p, sz, r, g, b, a) => { B.set([p[0], p[1], p[2], sz, r, g, b, a], n * 8); n++; }, on = ((st.t * 1.3 + .6) % 1) >= .5;
    put(hl, 1.1, 1, .93, .78, .8 * k * hk); if (!m.deadR) { put(hr, 1.1, 1, .93, .78, .8 * k); put(m.tailL, .45, 1, .08, .05, .5 * k); put(m.tailR, .45, 1, .08, .05, .5 * k); }
    st.pl = [{ p: m.dome, c: [1.5, 1.35, 1.0].map(v => v * k) }];
    st.sparks = B; st.nsp = n; engineSmoke(st, c, m, hk); lampClick(st, hl, hk); }
  let AC = null, buzzG = null, crackBuf = null;
  function audioInit() { const A = window.AudioContext || window.webkitAudioContext; if (AC || !A) return; try { AC = (F.audio && F.audio.ctx()) || window.GAME_AC || new A(); const OUT = () => (F.audio && F.audio.out && AC === F.audio.ctxObj ? F.audio.out : AC.destination);
      const f = AC.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1300; f.Q.value = .6; buzzG = AC.createGain(); buzzG.gain.value = 0; f.connect(buzzG); buzzG.connect(OUT());
      for (const [type, hz] of [['sawtooth', 100], ['square', 50], ['sawtooth', 201]]) { const o = AC.createOscillator(); o.type = type; o.frequency.value = hz; o.connect(f); o.start(); }
      crackBuf = AC.createBuffer(1, AC.sampleRate * .3 | 0, AC.sampleRate); const d = crackBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 2.5) * (Math.random() < .12 ? 1 : .12);
    } catch (err) { AC = null; } }
  function crackle(vol) { if (!AC || !crackBuf) return; const s = AC.createBufferSource(), g = AC.createGain(), hp = AC.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 2200; s.buffer = crackBuf; s.playbackRate.value = .8 + Math.random() * .5; g.gain.value = vol; s.connect(hp); hp.connect(g); g.connect(F.audio && F.audio.out && AC === F.audio.ctxObj ? F.audio.out : AC.destination); s.start(); }
  F.FX = FX;
  F.state = S; F.mkState = state;
  F.info = () => Object.assign({}, R.info, { loadMs: Math.round(F.LOADMS), landMs: Math.round(land.ms), cellsCached: 'lazy', landSize: land.S + ' m', canvas: canvas.width + 'x' + canvas.height, q: scale, meshTris: R.meshTris });
  F.findClear = (x, z, yawDeg, r, ahead) => {
    r = r || 1.6; ahead = ahead || 5; const yaw = yawDeg * Math.PI / 180, fx = Math.sin(yaw), fz = Math.cos(yaw);
    const ok = (px, pz) => { const { CELL, NC } = land, cx = px / CELL | 0, cz = pz / CELL | 0;
      for (let j = cz - 1; j <= cz + 1; j++) for (let i = cx - 1; i <= cx + 1; i++) { if (i < 0 || j < 0 || i >= NC || j >= NC) continue;
        for (const t of land.cell(i, j).trees) { const dx = t[0] - px, dz = t[2] - pz, d = Math.hypot(dx, dz); if (d < r) return false;
          const along = dx * fx + dz * fz, side = Math.abs(dx * fz - dz * fx); if (along > 0 && along < ahead && side < .9) return false; } }
      return true; };
    for (let k = 0; k < 4000; k++) { const a = k * 2.4, rr = Math.sqrt(k) * .6, px = x + Math.cos(a) * rr, pz = z + Math.sin(a) * rr; if (ok(px, pz)) return [+px.toFixed(2), +pz.toFixed(2)]; }
    return [x, z];
  };
  const VK = ['fov', 'edge', 'edgeIn', 'edgeMax'];
  F.shot = (o) => {
    o = o || {};
    const v0 = VK.map(k => S[k]);   S.eh = 1.7; S.steps = 8;
    if (o.clear) { const c = F.findClear(o.x, o.z, o.yaw, o.clear, o.ahead); o.x = c[0]; o.z = c[1]; F.lastPos = c; }
    if (o.x !== undefined) S.x = o.x; if (o.z !== undefined) S.z = o.z;
    if (o.yaw !== undefined) S.yaw = o.yaw * Math.PI / 180; if (o.pitch !== undefined) S.pitch = o.pitch * Math.PI / 180;
    if (o.eh !== undefined) S.eh = o.eh; for (const k of VK) if (o[k] !== undefined) S[k] = o[k];
    S.day = !!o.day; S.flash = !!o.flash; if (o.flash) { S.hasTorch = true; S.batt = 1; } S.adapt = S.flash ? .42 : 1; S.flashDir = null; S.t = o.t || 10;
    S.gy = undefined; S.prefer = !!o.deck; FX.lamp = o.lamp || 0; FX.sparks = []; FX.light = 0;
    if (o.adapt) S.adapt = o.adapt;
    if (o.headK !== undefined) { F.dbg = F.dbg || {}; F.dbg.headK = o.headK; } else if (F.dbg) delete F.dbg.headK;
    if (o.sparks) { burst(F.noise.rng(77)); for (let t = 0; t < o.sparks; t += 1 / 60) fxStep(1 / 60); FX.light = Math.max(FX.light, .5); }
    if (o.steps) S.steps = o.steps;
    { const w = land.win; if (S.x < w.x0 + 150 || S.x > w.x0 + land.WIN - 150 || S.z < w.z0 + 150 || S.z > w.z0 + land.WIN - 150) land.buildNow(S.x, S.z); }
    let st; SHOT = true; try { st = state(); } finally { SHOT = false; } if (o.lt) st.lt = ltStill(o.lt);   if (o.flashPitch !== undefined) { const p = o.flashPitch * Math.PI / 180; st.flashDir = [Math.cos(p) * Math.sin(S.yaw), Math.sin(p), Math.cos(p) * Math.cos(S.yaw)]; }
    R.frame(st); VK.forEach((k, i) => { S[k] = v0[i]; });
    return canvas.toDataURL('image/jpeg', o.qual || .92);
  };
  const keys = {};
  addEventListener('keydown', e => {
    keys[e.code] = true; audioInit();
    if (e.code === 'KeyF') toggleTorch(); if (e.code === 'KeyE') pickTorch();
    if (e.code === 'KeyN') S.day = !S.day;
    if (e.code === 'KeyL') ltFlash();
    if (e.code === 'KeyH') { S.hud = !S.hud; hud.style.display = S.hud ? '' : 'none'; }
  });
  addEventListener('keyup', e => { keys[e.code] = false; });
  canvas.addEventListener('click', () => { if (!('ontouchstart' in window)) canvas.requestPointerLock && canvas.requestPointerLock(); });
  addEventListener('mousemove', e => { if (document.pointerLockElement === canvas) { const k = .0022 * turnK(); S.yaw -= e.movementX * k; S.pitch = Math.max(-1.4, Math.min(1.4, S.pitch - e.movementY * k)); } });
  const touch = F.touch = { move: null, look: null }, STICK = F.STICK = { walk: 30, run: 50, keep: 38, max: 64, flick: 1, aim: 0 };
  canvas.addEventListener('touchstart', e => { audioInit();
    for (const t of e.changedTouches) { const o = { id: t.identifier, x0: t.clientX, y0: t.clientY, x: t.clientX, y: t.clientY, t0: performance.now(), tz: Math.abs(t.clientX - innerWidth / 2) < Math.max(64, innerWidth * .13) && t.clientY < Math.max(64, innerHeight * .17) }; if (t.clientX < innerWidth / 2) touch.move = o; else touch.look = o; }
    e.preventDefault();
  }, { passive: false });
  canvas.addEventListener('touchmove', e => {
    for (const t of e.changedTouches) {
      if (touch.move && t.identifier === touch.move.id) { touch.move.x = t.clientX; touch.move.y = t.clientY; }
      if (touch.look && t.identifier === touch.look.id) { const now = performance.now(), fv = Math.abs(t.clientX - touch.look.x) / Math.max(4, now - (touch.look.tm || now - 16)), k = .005 * turnK() * (STICK.aim ? STICK.aim * (.55 + .75 * Math.min(1, fv / .5)) : 1)  ; touch.look.tm = now;   S.yaw -= (t.clientX - touch.look.x) * k * (1 + Math.min(1, Math.max(0, fv - .35)) * STICK.flick); S.pitch = Math.max(-1.4, Math.min(1.4, S.pitch - (t.clientY - touch.look.y) * k)); touch.look.x = t.clientX; touch.look.y = t.clientY; }
    }
    e.preventDefault();
  }, { passive: false });
  const tapEnd = (o, t) => { if (o.tz && performance.now() - o.t0 < 350 && Math.hypot(t.clientX - o.x0, t.clientY - o.y0) < 18) toggleTorch(); };
  canvas.addEventListener('touchend', e => { for (const t of e.changedTouches) { if (touch.move && t.identifier === touch.move.id) { tapEnd(touch.move, t); touch.move = null; } if (touch.look && t.identifier === touch.look.id) { tapEnd(touch.look, t); touch.look = null; } } });
  function collide() {
    RD.walk(S.x, S.z, S.gy, false, land.Hw(S.x, S.z)); RD.clamp(S);
    if (RD.onDeck && RD.onDeck.name === 'tunnel') return;
    const { CELL, NC } = land, cx = S.x / CELL | 0, cz = S.z / CELL | 0;
    for (let j = cz - 1; j <= cz + 1; j++) for (let i = cx - 1; i <= cx + 1; i++) {
      if (i < 0 || j < 0 || i >= NC || j >= NC) continue;
      for (const t of land.cell(i, j).trees) {
        const tt = F.TREE_TYPES[t[5]]; if (tt.k === 'young' && t[4] < .6) continue;
        const r = (tt.k === 'young' ? .12 : tt.H * .0075 + .05) * t[4] * 1.3 + .3, dx = S.x - t[0], dz = S.z - t[2], d = Math.hypot(dx, dz);
        if (d < r && d > 1e-4) { S.x = t[0] + dx / d * r; S.z = t[2] + dz / d * r; }
      }
      { const rk = land.cell(i, j).rocks; if (rk) for (let k = 0; k < rk.length; k += 3) { const r = rk[k + 2] + .3, dx = S.x - rk[k], dz = S.z - rk[k + 1], d = Math.hypot(dx, dz); if (d < r && d > 1e-4) { S.x = rk[k] + dx / d * r; S.z = rk[k + 1] + dz / d * r; } } }
    }
    if (F.solid) F.solid.push(S);
    F.edge.block(S);
    S.x = Math.max(1, Math.min(land.S - 1, S.x)); S.z = Math.max(1, Math.min(land.S - 1, S.z));
  }
  function gate(px, pz, dt) { const e = land.edgeDist(S.x, S.z); if (!S.inForest) { if (e > 55) { S.inForest = true; (F.hookLog = F.hookLog || []).push('meadow_gone'); if (F.onHook) F.onHook('meadow_gone', { x: S.x, z: S.z }); } return; }
    if (e >= 46) return; const r = Math.hypot(S.x, S.z) || 1, ux = S.x / r, uz = S.z / r, din = -((S.x - px) * ux + (S.z - pz) * uz), keep = smooth(30, 46, e);
    if (din > 0) { S.x += ux * din * (1 - keep); S.z += uz * din * (1 - keep); const side = (Math.sin(S.yaw) * -uz + Math.cos(S.yaw) * ux) >= 0 ? 1 : -1, inw = -(Math.sin(S.yaw) * ux + Math.cos(S.yaw) * uz); if (inw > 0) S.yaw += side * inw * (1 - keep) * dt * .35; }
    const e2 = land.edgeDist(S.x, S.z); if (e2 < 30) { S.x += ux * (30 - e2); S.z += uz * (30 - e2); } }
  F.gate = gate; F.collide = collide;
  const fade = document.createElement('div'); fade.style.cssText = 'position:fixed;left:0;top:0;right:0;bottom:0;background:#000;opacity:0;pointer-events:none;transition:opacity .45s'; document.body.appendChild(fade);
  S.safe = [S.x, S.z, S.yaw]; S.deaths = 0;
  function fallStep(px, pz, dt) { const E = F.edge;
    if (S.fall) { const f = S.fall; f.t += dt; f.vy -= 9.8 * dt; f.y += f.vy * dt; S.x += f.vx * dt; S.z += f.vz * dt; S.pitch += (-.95 - S.pitch) * Math.min(1, dt * 1.3);
      if (f.t > 1.2) fade.style.opacity = 1;
      if (f.t > 2.5) { S.x = S.safe[0]; S.z = S.safe[1]; S.yaw = S.safe[2]; S.pitch = 0; S.gy = undefined; S.fall = null; S.deaths++; fade.style.opacity = 0; }
      return; }
    if (E.inner(S.x, S.z)) return; const c = E.cliffD(S.x, S.z);
    if (c > 6) { S.safe[0] = S.x; S.safe[1] = S.z; S.safe[2] = S.yaw + Math.PI; }
    else if (c < -.35) { const k = 1 / Math.max(dt, .008), sp = Math.min(6, Math.hypot(S.x - px, S.z - pz) * k) / (Math.hypot(S.x - px, S.z - pz) * k || 1);
      S.fall = { t: 0, y: S.gy === undefined ? land.Hw(S.x, S.z) : S.gy, vy: 0, vx: (S.x - px) * k * sp, vz: (S.z - pz) * k * sp };
      F.lastDeath = { cause: 'cliff_fall', x: +S.x.toFixed(1), z: +S.z.toFixed(1), t: S.t }; (F.hookLog = F.hookLog || []).push('cliff_fall'); console.log('cliff_fall at ' + F.lastDeath.x + ',' + F.lastDeath.z); if (F.onHook) F.onHook('cliff_fall', F.lastDeath); } }
  F.fallStep = fallStep;
  const TORCH_AT = (() => { const L = RD.lampPos; return L ? [L[0] + 1.2, L[2] + .8] : [1100, 2150]; })();
  F.TORCH_AT = TORCH_AT;
  const TUN_M = 5;
  function torchOK() { if (TORCH_ANY) return true; const U = RD.uniforms; if (!U || !U.tun) return false; const dx = S.x - U.tun[0], dz = S.z - U.tun[1], s = dx * U.tun[2] + dz * U.tun[3]; if (s < -TUN_M || s > U.tun2[0] + TUN_M || Math.abs(dx * U.tun[3] - dz * U.tun[2]) > U.tun2[1] + 1.5) return false;
    const y = (S.gy === undefined ? RD.walk(S.x, S.z, undefined, true, land.Hw(S.x, S.z)) : S.gy) - (U.tun2[2] + U.tun2[3] * s); return y > -2 && y < 3.5; }
  F.torchOK = torchOK;
  function toggleTorch() { if (!S.hasTorch || !torchOK()) return; if (S.batt <= 0) { S.flash = false; return; } S.flash = !S.flash; F.audio && F.audio.lampClick && F.audio.lampClick([S.x, (S.gy || 0) + 1.2, S.z], S.flash); }
  function nearTorch() { return !S.hasTorch && Math.hypot(S.x - TORCH_AT[0], S.z - TORCH_AT[1]) < 2.6; }
  function pickTorch() { if (!nearTorch()) return; S.hasTorch = true; S.batt = 1; S.flash = true; F.HOOKS && F.HOOKS.fire && F.HOOKS.fire('torch_found'); }
  let testRefill = 0;
  function torchStep(dt) {
    if (!S.hasTorch) { S.flash = false; return; }
    if (!torchOK()) { if (S.flash) { S.flash = false; S.torchWas = true; } return; } if (S.torchWas) { S.torchWas = false; S.flash = true; }
    if (BATT_ON && S.flash && !S.day) S.batt = Math.max(0, S.batt - dt / BATT_S);
    if (S.batt <= 0) { S.flash = false; if (TEST) { testRefill += dt; if (testRefill > 4) { S.batt = 1; testRefill = 0; } } }
  }
  function torchI() {
    if (!S.flash) return 1; const b = S.batt; let k = b > .2 ? 1 : .45 + .55 * b / .2;
    if (b < .08) { const t = S.t * 7.3; k *= (Math.sin(t) * Math.sin(t * 2.71 + 1) > .55) ? .15 : 1; } return k;
  }
  const STM = window.FOREST_STAMINA || {}, stmK = v => typeof v === 'number' && v > 0 && isFinite(v) ? v : 1, STM_L = stmK(STM.last), STM_R = stmK(STM.refill);
  F.STAMINA = { run: STAM_S * STM_L, refill: REC_S / STM_R };
  function staminaStep(dt, running) {
    if (running) { S.stam = Math.max(0, S.stam - dt / (STAM_S * STM_L)); if (S.stam <= 0) S.gassed = true; }
    else { S.stam = Math.min(1, S.stam + dt * STM_R / REC_S); if (S.gassed && S.stam >= 1) S.gassed = false; }
  }
  const stat = document.createElement('div');
  stat.style.cssText = 'position:fixed;left:calc(50% - 60px);bottom:calc(10px + env(safe-area-inset-bottom));font:12px/1.35 system-ui,sans-serif;color:#cfd8dc;text-shadow:0 1px 2px #000;pointer-events:none;z-index:5;min-width:120px';
  document.body.appendChild(stat);
  const bar = (k, col) => `<div style="height:4px;width:110px;background:rgba(255,255,255,.12);border-radius:2px;margin:2px 0 6px"><div style="height:4px;width:${(k * 110).toFixed(0)}px;background:${col};border-radius:2px"></div></div>`;
  let statKey = '';
  function statusDraw() {
    const near = nearTorch(), showS = S.stam < .999, key = [S.hasTorch, Math.round(S.batt * 50), Math.round(S.stam * 50), S.gassed, near, showS].join();
    if (key === statKey) return; statKey = key; let h = '';
    if (near) h += `<div style="font-size:14px;margin-bottom:6px">${'ontouchstart' in window ? 'Tap here' : 'Press E'} to pick up the flashlight</div>`;
    if (S.hasTorch && BATT_ON) h += `flashlight ${Math.round(S.batt * 100)}%` + bar(S.batt, S.batt > .2 ? '#cfd8dc' : '#c0504d');
    if (showS) h += (S.gassed ? 'out of breath' : 'stamina') + bar(S.stam, S.gassed ? '#c0504d' : '#90a4ae');
    stat.innerHTML = h; stat.style.pointerEvents = near ? 'auto' : 'none';
  }
  stat.addEventListener('click', pickTorch); stat.addEventListener('touchstart', e => { pickTorch(); e.preventDefault(); }, { passive: false });
  F.player = S; F.releaseKeys = () => { for (const k in keys) keys[k] = false; touch.move = touch.look = null; };
  F.sceneFrame = dt => { S.t += dt; F.scene.step(dt); bobStep(dt, F.scene.run); atmoStep(dt, false); land.update(S.x, S.z, 4); if (F.audio) F.audio.update(S, dt); R.frame(state()); };
  let last = performance.now(), acc = 0, nfr = 0, fps = 0, cpu = 0;
  const GPU = (() => { let s = String(R.info.renderer || ''); const m = /^ANGLE \([^,]*, ([^,]*)/.exec(s); if (m) s = m[1];
    return s.replace(/^ANGLE Metal Renderer: /, '').replace(/\((R|TM)\)/g, '').replace(/\(0x[0-9A-Fa-f]+\)/g, '').replace(/ (Direct3D|OpenGL|Vulkan).*$/, '').replace(/\s+/g, ' ').trim().slice(0, 24); })();
  const BOB = { ph: 0, A: 0, L: 0, y: 0, lat: 0, px: null, pz: null, v: 0 };
  function bobStep(dt, run) { if (BOB.px === null) { BOB.px = S.x; BOB.pz = S.z; } const d = Math.hypot(S.x - BOB.px, S.z - BOB.pz); BOB.px = S.x; BOB.pz = S.z;
    if (d > 3) { BOB.A = BOB.L = 0; BOB.y = BOB.lat = 0; return; }
    if (S.fall || S.dead) { const k = Math.min(1, dt * 9); BOB.A -= BOB.A * k; BOB.L -= BOB.L * k; BOB.y -= BOB.y * k; BOB.lat -= BOB.lat * k; return; }   const v = d / Math.max(dt, .001); BOB.v += (v - BOB.v) * Math.min(1, dt * 8);
    const moving = BOB.v > .4, len = run ? 1.94 : 1.04, tA = !moving ? 0 : run ? .08 : .045 + .005 * Math.min(1, Math.max(0, (BOB.v - 1.4) / 1)), tL = !moving ? 0 : run ? .02 : .03;
    BOB.A += (tA - BOB.A) * Math.min(1, dt * (moving ? 5 : 3)); BOB.L += (tL - BOB.L) * Math.min(1, dt * (moving ? 5 : 3)); BOB.ph += d / len * Math.PI * 2;
    if (!moving) BOB.ph += (Math.round(BOB.ph / (Math.PI * 2)) * Math.PI * 2 - BOB.ph) * Math.min(1, dt * 3);
    BOB.y = -BOB.A / 2 * Math.cos(BOB.ph) - BOB.A / 2 + (BOB.A > 0 ? 0 : 0); BOB.lat = BOB.L / 2 * Math.sin(BOB.ph / 2); }
  const ATMO = num('atmo', 1) > 0, atmoOn = () => ATMO && !(F.dbg && F.dbg.oldLook), rnd = (a, b) => a + Math.random() * (b - a);
  let SHOT = false; const testing = () => TEST || !!(F.monsters && F.monsters.test);
  const LT = { ev: null, id: 0, sid: -1, k: 0, dz: 0, next: 0, lastRev: -1e9, log: [], P: { el: [16, 30], col: [13, 16, 21], fog: [2.7, 3.1, 3.7], see: .62, seeRv: .42  , crown: 0, dazzle: .55 } };
  const ltPlan = gap => { LT.next = S.t + gap; LT.nkm = 1 + 5 * Math.pow(Math.random(), .7); LT.prep = false; };
  ltPlan(TEST ? 25 : 90 + Math.random() * 60);
  function ltTarget(count) { const M = F.monsters; if (!M || typeof M.reveal !== 'function') return null; let r = null; try { r = M.reveal(count ? { max: 60 } : { max: 60, dry: true }); } catch (err) { return null; } if (!r || typeof r !== 'object') return null;
    const p = Array.isArray(r.head) && r.head.length >= 3 ? r.head : [r.x, r.y, r.z], hx = +p[0], hz = +p[2], x = isFinite(+r.x) ? +r.x : hx, z = isFinite(+r.z) ? +r.z : hz, dx = hx - S.x, dz = hz - S.z, d = Math.hypot(dx, dz);
    if (!isFinite(hx) || !isFinite(hz) || d < 5 || d > 60) return null; if (!(typeof r.on === 'boolean' ? r.on : (dx * Math.sin(S.yaw) + dz * Math.cos(S.yaw)) / d > .78)) return null;
    return { x, z, y: isFinite(+r.y) ? +r.y : land.Hw(x, z), h: isFinite(+r.h) && +r.h > 0 ? +r.h : 2, d, az: Math.atan2(dx, dz) }; }
  function ltFlash(o) { o = o || {}; if ((S.day && !o.force) || !atmoOn()) return null;
    let az = S.yaw + (Math.random() < .75 ? rnd(-1.75, 1.75) : rnd(-3.1416, 3.1416))  , el = rnd(LT.P.el[0], LT.P.el[1]), rv = null;
    if (o.az !== undefined) az = o.az * Math.PI / 180; else if (o.at) az = Math.atan2(o.at[0] - S.x, o.at[1] - S.z);
    else if (o.reveal !== false) { const q = ltTarget(false);
      if (q && (o.reveal || (S.t - LT.lastRev > (testing() ? 80 : 240) && Math.random() < .7))) { rv = ltTarget(true) || q;   az = rv.az + rnd(-.12, .12); el = rnd(12, 17); LT.lastRev = S.t; } }
    if (o.cast) rv = { x: o.cast[0], y: o.cast[1], z: o.cast[2], h: o.cast[3] || 2 };
    if (o.el !== undefined) el = o.el; el = Math.max(4, Math.min(80, el)); const e = el * Math.PI / 180;
    const km = o.km || (rv ? rnd(1.3, 2.8) : o.plan && LT.nkm ? LT.nkm : 1 + 5 * Math.pow(Math.random(), .7)), n = Math.max(1, Math.min(3, Math.round(+o.strokes) || (rv ? (Math.random() < .35 ? 2 : 1) : Math.random() < .42 ? 1 : Math.random() < .6 ? 2 : 3))), st = []; let t = .034;
    for (let i = 0; i < n; i++) { st.push([t, i === 0 ? 1 : rnd(.4, .95)]); t += rnd(.08, .19); }
    LT.ev = { id: ++LT.id, t0: S.t, st, end: st[n - 1][0] + .32, d: [Math.cos(e) * Math.sin(az), Math.sin(e), Math.cos(e) * Math.cos(az)], gain: o.gain || Math.max(.62, Math.min(1.25, 1.4 - .15 * km)), km, az, el, rv };
    LT.log.push({ t: +S.t.toFixed(2), km: +km.toFixed(2), az: +(az * 180 / Math.PI).toFixed(0), el: +el.toFixed(0), strokes: n, reveal: !!rv }); if (LT.log.length > 60) LT.log.shift();
    if (F.audio && F.audio.thunder && !o.silent) F.audio.thunder({ km, az, reveal: !!rv });
    return LT.ev; }
  const ltEnv = u => u < 0 ? 0 : u < .05 ? 1 : Math.exp(-(u - .05) / .038);
  const ltLight = (ev, k) => ({ id: ev.id, d: ev.d, k, col: LT.P.col.map(v => v * k), fog: LT.P.fog.map(v => v * k), see: 1 - (1 - (ev.rv ? LT.P.seeRv : LT.P.see)) * Math.min(1, k), crown: LT.P.crown, cast: ev.rv ? [ev.rv.x, ev.rv.y, ev.rv.z, ev.rv.h, .3] : null });
  function ltStill(o) { const az = (o.az || 0) * Math.PI / 180, e = Math.max(4, Math.min(80, o.el === undefined ? 21 : +o.el || 21)) * Math.PI / 180;
    return ltLight({ id: --LT.sid, d: [Math.cos(e) * Math.sin(az), Math.sin(e), Math.cos(e) * Math.cos(az)], rv: o.cast ? { x: o.cast[0], y: o.cast[1], z: o.cast[2], h: o.cast[3] || 2 } : null }, o.k === undefined ? 1 : o.k); }
  function ltStep(dt) {
    const ev = LT.ev; LT.k = 0;
    if (ev) { const u = S.t - ev.t0; let k = 0; for (const s of ev.st) k = Math.max(k, s[1] * ltEnv(u - s[0])); k *= ev.gain * (.86 + .14 * hsh(Math.floor(S.t * 60) + ev.id)); LT.k = k < .012 ? 0 : k;
      LT.dz = Math.max(LT.dz, Math.min(1, k) * LT.P.dazzle); if (u > ev.end || u < 0) LT.ev = null; }
    if (LT.k < .05) LT.dz *= Math.exp(-dt / .8);
    if (S.day && (LT.ev || LT.dz)) { LT.ev = null; LT.k = LT.dz = 0; }
    const M = F.monsters; if (testing() && M && M.menuOpen) LT.next = S.t + 25;
    if (!LT.prep && LT.next - S.t < 30 && F.audio && F.audio.ready && F.audio.thunderPrep) { LT.prep = true; F.audio.thunderPrep(LT.nkm); }
    if (!LT.ev && S.t >= LT.next) { if (S.day || S.dead || S.fall) LT.next = S.t + 6; else { ltFlash({ plan: true }); ltPlan(testing() ? rnd(45, 90) : rnd(60, 180)); } }
  }
  const WIND = { k: 0, a: Math.random() * 6.2832, d: [0, 1], t0: -99, dur: 0, peak: 0, next: S.t + rnd(30, 60) }; WIND.d = [Math.sin(WIND.a), Math.cos(WIND.a)];
  function gust(peak, dur) { WIND.dur = dur || rnd(7, 13); WIND.peak = peak || rnd(.55, 1); WIND.t0 = S.t; WIND.a += rnd(-.5, .5); WIND.d = [Math.sin(WIND.a), Math.cos(WIND.a)];
    if (F.audio && F.audio.gust) F.audio.gust(WIND.peak, WIND.dur, [S.x, (S.gy || 0) + S.eh, S.z]); return WIND; }
  function windStep(dt) { if (!WIND.dur && S.t >= WIND.next && !S.fall) gust();
    if (WIND.dur) { const u = (S.t - WIND.t0) / WIND.dur; if (u >= 1) { WIND.dur = 0; WIND.k = 0; WIND.next = S.t + rnd(35, 95); } else WIND.k = WIND.peak * sst(0, .3, u) * (1 - sst(.5, 1, u)) * (.82 + .18 * Math.sin(S.t * 2.1)); } }
  const PF = [], PFB = new Float32Array(64 * 6), MIST = [], NDL = { next: S.t + 5 }, AP = { breath: 1, mist: 1, needles: 1, body: 1, torch: [2.2, 8]   }, AV = { px: null, pz: null, vx: 0, vz: 0 };
  const eyeNow = () => [S.x, (S.fall ? S.fall.y : S.gy === undefined ? land.Hw(S.x, S.z) : S.gy) + S.eh + BOB.y, S.z];
  const BR = { ex: 0, ph: .5 };
  function breathStep(dt, running) {
    BR.ex = running ? Math.min(1, BR.ex + dt / 9) : Math.max(S.gassed ? .8 : 0, BR.ex - dt / 18);
    const ex = BR.ex; BR.ph += dt / (4.2 - 3.05 * ex);
    if (BR.ph >= 1) { BR.ph -= 1; if (!S.fall && !S.dead && AP.breath > 0) { const pm = S.pitch - .17  , cp = Math.cos(pm), fx = cp * Math.sin(S.yaw), fy = Math.sin(pm), fz = cp * Math.cos(S.yaw), e = eyeNow(), n = ex > .45 ? 3 : 2, a = (.12 + .3 * ex) * AP.breath;
        for (let i = 0; i < n; i++) { const v = 1.5 + .45 * i + .5 * ex; PF.push({ kind: 0, x: e[0] + fx * .13, y: e[1] - .12 + fy * .13, z: e[2] + fz * .13, vx: fx * v + AV.vx * .55, vy: fy * v + .05, vz: fz * v + AV.vz * .55, age: -.07 * i, life: 1.5 + .25 * i, s0: .07, s1: .36 + .1 * i, a: a * (1 - .18 * i) }); } } }
    if (F.audio && F.audio.breath) F.audio.breath(S.dead || S.fall ? 0 : ex, S.gassed);
  }
  function mistStep(dt) { if (AP.mist <= 0) { MIST.length = 0; return; }
    if (!MIST.length) for (let i = 0; i < 12; i++) MIST.push({ x: S.x, z: S.z, age: 1, life: 0, s: 2, a: 0, h: .5, vx: 0, vz: 0, first: true });
    const g = 1 + 5 * WIND.k;
    const sp = Math.hypot(AV.vx, AV.vz), walking = sp > 1;
    for (const m of MIST) { m.age += dt; const mx = m.x - S.x, mz = m.z - S.z, md = Math.hypot(mx, mz);
      if (m.age > m.life || md > 20 || (walking && md > 5 && mx * AV.vx + mz * AV.vz < 0)) {
        const a = walking ? Math.atan2(AV.vx, AV.vz) + rnd(-.7, .7) : S.yaw + (Math.random() < .7 ? 1.15 * halfView(S.fov) * rnd(-1, 1) : rnd(-3.14, 3.14)), r = walking ? Math.min(17, rnd(5, 9) + sp * rnd(1, 2)) : rnd(2.6, 12), w = rnd(.1, .26);
        m.x = S.x + Math.sin(a) * r; m.z = S.z + Math.cos(a) * r; m.life = walking ? rnd(5, 9) : rnd(9, 18); m.age = m.first ? Math.random() * m.life * .7 : 0; m.first = false; m.s = rnd(1.4, 3.4); m.h = m.s * .2 + rnd(0, .12); m.a = rnd(.2, .34);
        m.vx = WIND.d[0] * w + rnd(-.05, .05); m.vz = WIND.d[1] * w + rnd(-.05, .05); }
      m.x += m.vx * g * dt; m.z += m.vz * g * dt; } }
  function needleStep(dt) { if (S.t < NDL.next) return; NDL.next = S.t + rnd(5, 14) / (1 + 6 * WIND.k); if (AP.needles <= 0 || S.fall || land.edgeDist(S.x, S.z) < 8) return;
    const a = S.yaw + .73 * halfView(S.fov) * rnd(-1, 1), r = rnd(1.5, 6), x = S.x + Math.sin(a) * r, z = S.z + Math.cos(a) * r, gy = land.Hw(x, z), y = gy + S.eh + rnd(.5, 2.2), vy = -rnd(.75, 1.3);
    PF.push({ kind: 2, x, y, z, gy, vx: WIND.d[0] * .2, vy, vz: WIND.d[1] * .2, age: 0, life: (y - gy) / -vy + .2, s0: rnd(.016, .03), s1: 0, a: rnd(.65, .95), q: Math.random() * 6.28 }); }
  function puffStep(dt) { const k = Math.exp(-dt * 2.2), wx = WIND.d[0] * (.05 + .9 * WIND.k), wz = WIND.d[1] * (.05 + .9 * WIND.k);
    for (const p of PF) { p.age += dt; if (p.age < 0) continue;
      if (p.kind === 2) { p.x += (p.vx + wx * 2.5 + .22 * Math.sin(p.age * 6.1 + p.q)) * dt; p.z += (p.vz + wz * 2.5 + .22 * Math.cos(p.age * 5.3 + p.q)) * dt; p.y += p.vy * dt; if (p.y < p.gy + .04) p.age = p.life; }
      else { p.vx = p.vx * k + wx * (1 - k); p.vz = p.vz * k + wz * (1 - k); p.vy = p.vy * k + .1 * (1 - k); p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; } }
    for (let i = PF.length - 1; i >= 0; i--) if (PF[i].age >= PF[i].life) PF.splice(i, 1); if (PF.length > 40) PF.splice(0, PF.length - 40); }
  const BODY = { roll: 0, by: 0, dip: 0, g: null, vg: 0 };
  function bodyStep(dt, running) {
    const g = S.gy; if (g === undefined || BODY.g === null || S.fall || S.dead || Math.abs(g - BODY.g) > 1.5) { BODY.g = g === undefined ? null : g; BODY.vg = 0; }
    else { BODY.vg += ((g - BODY.g) / Math.max(dt, .004) - BODY.vg) * Math.min(1, dt * 10); BODY.g = g; }
    const tgt = Math.max(0, Math.min(.035, -BODY.vg * .03)); BODY.dip += (tgt - BODY.dip) * Math.min(1, dt * (tgt > BODY.dip ? 14 : 5));
    const still = 1 - Math.min(1, BOB.A / .04), w = Math.sin(BR.ph * 6.2832), q = S.fall || S.dead ? 0 : AP.body;
    BODY.by = q * (.0035 + .009 * BR.ex) * w * (.35 + .65 * still);
    BODY.roll = q * (BOB.lat * (running ? .75 : .42) + (.0012 + .002 * BR.ex) * Math.sin(BR.ph * 3.1416 + 1) * still);
  }
  const TL = { t: null }, WV = [0, 0, 0];
  function atmoStep(dt, running) {
    if (TL.t !== null && Math.abs(S.t - TL.t - dt) > .5) { const d = S.t - TL.t - dt;
      LT.next += d; LT.lastRev += d; WIND.next += d; WIND.t0 += d; NDL.next += d; LT.ev = null; LT.k = 0; }
    TL.t = S.t;
    if (!atmoOn()) { LT.next += dt; LT.lastRev += dt; WIND.next += dt; NDL.next += dt;   LT.ev = null; LT.k = LT.dz = 0; WIND.k = 0; WIND.dur = 0; PF.length = 0; MIST.length = 0; BR.ex = 0; BODY.roll = BODY.by = BODY.dip = 0; if (F.audio && F.audio.breath) F.audio.breath(0, false); return; }
    if (AV.px !== null && dt > 0) { const vx = (S.x - AV.px) / dt, vz = (S.z - AV.pz) / dt; if (Math.hypot(vx, vz) < 9) { AV.vx += (vx - AV.vx) * Math.min(1, dt * 8); AV.vz += (vz - AV.vz) * Math.min(1, dt * 8); } else AV.vx = AV.vz = 0; } AV.px = S.x; AV.pz = S.z;
    ltStep(dt); windStep(dt); breathStep(dt, running); mistStep(dt); needleStep(dt); puffStep(dt); bodyStep(dt, running);
  }
  function atmoFx(st) { if (SHOT || !atmoOn()) return;
    if (LT.ev && !S.day) st.lt = ltLight(LT.ev, LT.k); if (LT.dz > .002) st.adapt *= 1 - LT.dz * (1 - Math.min(1, LT.k * 3));
    if (WIND.k > 0) { WV[0] = WIND.d[0]; WV[1] = WIND.d[1]; WV[2] = WIND.k; st.wind = WV; }
    st.eye[1] += BODY.by - BODY.dip; st.roll = BODY.roll;
    let n = 0; const B = PFB, e = st.eye;
    for (let i = 0; i < PF.length && n < 64; i++) { const p = PF[i]; if (p.age < 0) continue; const u = p.age / p.life, a = p.kind === 2 ? p.a * AP.needles : p.a * sst(0, .1, u) * (1 - u) * (1 - u) * sst(.1, .3, Math.hypot(p.x - e[0], p.y - e[1], p.z - e[2])); if (!(a > .004)) continue;
      const o = n * 6; B[o] = p.x; B[o + 1] = p.y; B[o + 2] = p.z; B[o + 3] = p.kind === 2 ? p.s0 : p.s0 + (p.s1 - p.s0) * Math.sqrt(u); B[o + 4] = a; B[o + 5] = p.kind; n++; }
    for (let i = 0; i < MIST.length && n < 64; i++) { const m = MIST[i]; if (!m.life) continue; const u = m.age / m.life, d = Math.hypot(m.x - e[0], m.z - e[2]), a = AP.mist * m.a * sst(0, .14, u) * (1 - sst(.55, 1, u)) * sst(1.2, 3.2, d) * (1 - sst(14, 20, d)); if (!(a > .004)) continue;
      const o = n * 6; B[o] = m.x; B[o + 1] = land.Hw(m.x, m.z) + m.h; B[o + 2] = m.z; B[o + 3] = m.s; B[o + 4] = a; B[o + 5] = 1; n++; }
    if (n) { st.puf = B; st.npf = n; st.pufT = AP.torch; }
  }
  F.atmo = { step: atmoStep, on: atmoOn, gust, LT, WIND, BR, PF, MIST, BODY, P: AP };
  F.lightning = { flash: ltFlash, still: ltStill, state: LT, P: LT.P };
  const fd = [0, 0, 1];
  function loop(now) {
    requestAnimationFrame(loop);
    if (canvas.clientWidth !== boxW || canvas.clientHeight !== boxH) resize();
    if (F.HOLD === 'scene' && F.scene) { const dt = Math.max(0, Math.min(.1, (now - last) / 1000)); last = now; F.sceneFrame(dt); return; }
    if (F.HOLD) { last = now; if (F.HOLD === 'draw') { R.frame(state()); F.HELD = (F.HELD || 0) + 1; } return; }
    const tJs = performance.now(), dt = Math.max(0, Math.min(.1, (now - last) / 1000));   last = now; S.t += dt;
    let mf = (keys.KeyW || keys.ArrowUp ? 1 : 0) - (keys.KeyS || keys.ArrowDown ? 1 : 0), ms = (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0);
    if (touch.move) { const tm = touch.move, dx = tm.x - tm.x0, dy = tm.y - tm.y0, r = Math.hypot(dx, dy), k = r > 1e-3 ? Math.min(1, r / STICK.walk) / r : 0; mf = -dy * k; ms = dx * k; tm.run = r > (tm.run ? STICK.keep : STICK.run); if (r > STICK.max) { tm.x0 += dx * (1 - STICK.max / r); tm.y0 += dy * (1 - STICK.max / r); } }
    { const l = Math.hypot(mf, ms); if (l > 1) { mf /= l; ms /= l; } }
    const wantRun = !!(keys.ShiftLeft || keys.ShiftRight || (touch.move && touch.move.run)) && (mf || ms) && !S.dead;
    const running = wantRun && !S.gassed; staminaStep(dt, running); const sp = (running ? 6 : 2.4) * dt;
    { const px = S.x, pz = S.z; if ((mf || ms) && !S.fall && !S.dead) { const n = Math.max(1, Math.ceil(sp * Math.hypot(mf, ms) / .15)), q = sp / n; for (let i = 0; i < n; i++) { const ax = S.x, az = S.z, sx = (Math.sin(S.yaw) * mf - Math.cos(S.yaw) * ms) * q, sz = (Math.cos(S.yaw) * mf + Math.sin(S.yaw) * ms) * q; S.x += sx; S.z += sz; collide(); const l2 = sx * sx + sz * sz, got = l2 > 1e-12 ? ((S.x - ax) * sx + (S.z - az) * sz) / l2 : 1; if (got < .5) {   const bx = S.x - ax - sx, bz = S.z - az - sz; let tx = -sz, tz = sx; if (tx * bx + tz * bz < 0) { tx = -tx; tz = -tz; } S.x += tx * .7; S.z += tz * .7; collide(); } }   } gate(px, pz, dt); fallStep(px, pz, dt); bobStep(dt, sp / Math.max(dt, 1e-4) > 4); }
    atmoStep(dt, running);
    S.adapt += ((S.flash ? .42 : 1) - S.adapt) * Math.min(1, dt * 2.5);
    const fw = [Math.cos(S.pitch) * Math.sin(S.yaw), Math.sin(S.pitch), Math.cos(S.pitch) * Math.cos(S.yaw)], k = Math.min(1, dt * 9);
    for (let i = 0; i < 3; i++) fd[i] += (fw[i] - fd[i]) * k; const l = Math.hypot(...fd); S.flashDir = fd.map(v => v / l);
    land.update(S.x, S.z, 4);
    torchStep(dt); statusDraw();
    if (FX.near) {
      FX.lamp = lampPattern(S.t); FX.next -= dt; const dl = Math.hypot(S.x - RD.lampPos[0], S.z - RD.lampPos[2]), ds = Math.hypot(S.x - RD.sparkPos[0], S.z - RD.sparkPos[2]);
      if (FX.next < 0) { FX.next = 2.2 + Math.random() * 4.5; burst(Math.random); crackle(.5 / (1 + ds * ds / 60)); }
      fxStep(dt); if (buzzG) buzzG.gain.setTargetAtTime(FX.lamp * .22 / (1 + dl * dl / 50), AC.currentTime, .012);
    } else if (buzzG) buzzG.gain.setTargetAtTime(0, AC.currentTime, .05);
    if (F.audio) F.audio.update(S, dt);
    for (const k in F.HOOKS) { const h = F.HOOKS[k]; if (!h.fired && !h.event && Math.hypot(S.x - h.x, S.z - h.z) < h.r && Math.abs(S.gy - h.y) < 4) { h.fired = true; (F.hookLog = F.hookLog || []).push(k); if (F.onHook) F.onHook(k, h); } }
    if (F.monsters) F.monsters.step(S, dt);
    const st = state(); const info = R.frame(st);
    acc += dt; nfr++; cpu += performance.now() - tJs;
    if (acc > .5) { fps = nfr / acc; F.FPS = fps; if (S.hud) hud.textContent = `${fps.toFixed(0)} fps \u00b7 cpu ${(cpu / nfr).toFixed(1)} ms \u00b7 ${canvas.width}x${canvas.height} \u00b7 q ${+scale.toFixed(2)} \u00b7 steps ${S.steps}\ncalls ${info.calls} \u00b7 tris ${(info.tris / 1000).toFixed(0)}k \u00b7 trees ${info.trees} \u00b7 @ ${S.x.toFixed(0)},${S.z.toFixed(0)} \u00b7 ${GPU}${F.audio && F.audio.status() ? ' \u00b7 ' + F.audio.status() : ''}`; acc = 0; nfr = 0; cpu = 0; }
  }
  if (!S.hud) hud.style.display = 'none';
  if (num('still', 0) > 0) { R.frame(state()); } else requestAnimationFrame(loop);
  window.LOADMS = F.LOADMS;
})();
