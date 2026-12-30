(function () {
  const F = window.FOREST, A = F.audio = { debug: false, log: [], ready: false, muted: false, vol: .8, on: false };
  const qs = new URLSearchParams(location.search), { smooth, vnoise, fbm } = F.noise;
  const OFF = qs.has('steps') || (parseFloat(qs.get('still')) > 0) || qs.get('noaudio') === '1';
  A.off = OFF; A.vol = qs.has('vol') ? Math.max(0, Math.min(1, parseFloat(qs.get('vol')))) : .8;
  const BASE = (document.currentScript && document.currentScript.src ? document.currentScript.src.replace(/src\/forest_audio\.js.*$/, '') : '../') + 'assets/forest_audio/';
  const rnd = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.random() * a.length | 0];
  const note = o => { if (A.debug) { o.t = +(AC ? AC.currentTime : 0).toFixed(2); A.log.push(o); if (A.log.length > 600) A.log.shift(); } };
  let AC = null, master, bus = {}, man = null, sheets = {}, started = false;
  const HWR = 3.25, PIECE_REACH = 4.9;
  const offP = (p, t) => t < p.b0 ? p.k0 * (p.b0 - t) * (p.b0 - t) : t > p.L - p.b1 ? p.k1 * (t - p.L + p.b1) * (t - p.L + p.b1) : 0;
  const tarK = (p, t) => { const k = smooth(0, p.f0, t) * smooth(p.L, p.L - p.f1, t); return p.tar ? k * (.24 + .76 * smooth(p.tar[0] - 10, p.tar[0] + 6, t) * smooth(p.tar[1] + 10, p.tar[1] - 6, t)) : k; };
  const wetness = (x, z) => .5 + .5 * fbm(x / 55 + 90, z / 55, 3);
  function surfaceAt(x, z, gy, day) {
    const RD = F.roads, land = F.land, d = (RD.walk(x, z, gy, false, land.Hw(x, z)), RD.onDeck);
    const tar = () => ({ s: 'tarmac', pool: day ? 'concrete' : 'wet_tarmac' });
    if (d) return d.name === 'footbridge' ? { s: 'footbridge', pool: 'wood_bridge' } : tar();
    const pcs = RD.pieces || [];
    for (const p of pcs) { const b = p.bn; if (x < b[0] || x > b[1] || z < b[2] || z > b[3]) continue;
      const dx = x - p.x0, dz = z - p.z0, t = dx * p.DX + dz * p.DZ; if (t < -4 || t > p.L + 4) continue;
      const q = dx * p.NX + dz * p.NZ - offP(p, t); if (Math.abs(q) > PIECE_REACH) continue;
      const tk = tarK(p, t); if (Math.abs(q) < HWR + .4 && tk >= .5) return tar();
      if (tk > .08 && vnoise(x / 3.1 + 4, z / 3.1) > -.12) return { s: 'road bed', pool: 'gravel' };
      break; }
    if (land.roadDist(x, z) < 1.4) return { s: 'track', pool: 'dirt' };
    const E = F.edge; if (!E.inner(x, z) && E.cliffD(x, z) < 2.5 && E.cliffD(x, z) > -1) return { s: 'rim rock', pool: 'gravel' };
    const w = wetness(x, z);
    if (w > A.T.puddle && Math.abs(F.landCore.valley(x, z)) < .16) return { s: 'puddle', pool: 'puddle' };
    if (w > A.T.mud) return { s: 'mud', pool: 'mud' };
    return { s: 'forest floor', pool: 'leaves' };
  }
  A.T = { mud: .74, puddle: .84 };
  A.surfaceAt = surfaceAt;
  const SOFT = { leaves: 1, mud: 1, dirt: 1, puddle: 1 };
  async function sheet(f) { return sheets[f] || (sheets[f] = fetch(BASE + f).then(r => { if (!r.ok) throw new Error(f + ' ' + r.status); return r.arrayBuffer(); }).then(b => AC.decodeAudioData(b))); }
  async function load() {
    man = await (await fetch(BASE + 'sprite_manifest.json')).json();
    A.pools = {};
    for (const k of Object.keys(man.steps)) { A.pools[k] = man.steps[k].map(c => ({ f: c.f, s: c.s, e: c.e })); await sheet(man.steps[k][0].f); }
    A.clips = {}; for (const [n, se] of Object.entries(man.amb.clips)) A.clips[n] = { f: man.amb.file, s: se[0], e: se[1] };
    for (const [n, se] of Object.entries(man.fx.clips)) A.clips[n] = { f: man.fx.file, s: se[0], e: se[1] };
    await sheet(man.fx.file); await sheet(man.amb.file);
    A.ready = true; startBeds();
  }
  let hush = null;
  const silentUrl = () => { const n = 4000, b = new ArrayBuffer(44 + n * 2), v = new DataView(b), w = (o, t) => { for (let i = 0; i < t.length; i++) v.setUint8(o + i, t.charCodeAt(i)); }; w(0, 'RIFF'); v.setUint32(4, 36 + n * 2, true); w(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, 8000, true); v.setUint32(28, 16000, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); w(36, 'data'); v.setUint32(40, n * 2, true); return URL.createObjectURL(new Blob([b], { type: 'audio/wav' })); };
  function wake() {
    if (AC && AC.state !== 'running') { try { const p = AC.resume(); if (p && p.catch) p.catch(() => {}); } catch (e) {} }
    try { if (!hush) hush = window.GAME_HUSH || null; if (!hush) { hush = document.createElement('audio'); hush.loop = true; hush.setAttribute('playsinline', ''); hush.src = silentUrl(); } if (hush.paused && !document.hidden) { const q = hush.play(); if (q && q.catch) q.catch(() => {}); } } catch (e) {}
  }
  A.wake = wake; A.state = () => (AC ? AC.state : 'none');
  function init() {
    if (OFF || AC) { if (AC) wake(); return; }
    if (window.GAME && /^(menu|fall|film)$/.test(GAME.state) && !A.early) return;
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
    try { AC = window.GAME_AC || new C();   } catch (e) { AC = null; return; }
    master = AC.createGain(); master.gain.value = A.shut ? 0 : A.vol; const comp = AC.createDynamicsCompressor(); comp.threshold.value = -10; comp.ratio.value = 4; comp.knee.value = 12;
    const lim = AC.createDynamicsCompressor(), trim = AC.createGain(); lim.threshold.value = -.4; lim.knee.value = 0; lim.ratio.value = 20; lim.attack.value = .001; lim.release.value = .06; trim.gain.value = .83;
    master.connect(comp); comp.connect(trim); trim.connect(lim); lim.connect(AC.destination); A.out = master; A.ctxObj = AC;
    for (const n of ['steps', 'amb', 'animals', 'fx']) { bus[n] = AC.createGain(); bus[n].gain.value = { steps: .9, amb: .55, animals: .6, fx: .8 }[n]; bus[n].connect(master); }
    bus.atmo = AC.createGain(); bus.atmo.gain.value = .85; bus.atmo.connect(master);
    A.on = true; document.addEventListener('visibilitychange', () => { if (!AC) return; if (document.hidden) { AC.suspend(); if (hush) hush.pause(); } else wake(); });
    wake();
    load().catch(e => { console.warn('forest_audio: ' + e.message); });
  }
  A.init = init; A.ctx = () => (OFF ? null : (init(), AC));
  if (!OFF) for (const ev of ['keydown', 'pointerdown', 'mousedown', 'touchstart', 'touchend', 'pointerup', 'click']) addEventListener(ev, e => { if (e.type === 'keydown' && e.code === 'KeyM') { init(); A.toggleMute(); return; } if (e.type === 'keydown' && (e.code === 'Minus' || e.code === 'NumpadSubtract')) A.setVol(A.vol - .1); if (e.type === 'keydown' && (e.code === 'Equal' || e.code === 'NumpadAdd')) A.setVol(A.vol + .1); init(); }, true);
  A.open = sec => { A.shut = false; if (master && !A.muted) { master.gain.cancelScheduledValues(AC.currentTime); master.gain.setTargetAtTime(A.vol, AC.currentTime, Math.max(.05, (sec || 1) / 3)); } };
  A.setVol = v => { A.vol = Math.max(0, Math.min(1, +v.toFixed(2))); if (master && !A.muted) master.gain.setTargetAtTime(A.vol, AC.currentTime, .05); };
  A.toggleMute = () => { A.muted = !A.muted; if (master) master.gain.setTargetAtTime(A.muted ? 0 : A.vol, AC.currentTime, .05); };
  A.status = () => A.off ? '' : !A.on ? 'sound: press a key' : (A.muted ? 'muted' : 'vol ' + Math.round(A.vol * 100) + '%');
  function shot(clip, o) {
    const c = A.clips[clip] || clip, buf = sheets[c.f]; if (!buf) return null;
    Promise.resolve(buf).then(b => {
      const s = AC.createBufferSource(); s.buffer = b; const rate = o.rate || 1; s.playbackRate.value = rate; let node = s;
      if (o.lp) { const f = AC.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = o.lp; f.Q.value = .5; node.connect(f); node = f; }
      const g = AC.createGain(); g.gain.value = o.gain === undefined ? 1 : o.gain; node.connect(g); node = g;
      if (o.at) { const p = AC.createPanner(); p.panningModel = 'equalpower'; p.distanceModel = 'inverse'; p.refDistance = o.ref || 10; p.rolloffFactor = 1; p.maxDistance = 400; p.positionX.value = o.at[0]; p.positionY.value = o.at[1]; p.positionZ.value = o.at[2]; node.connect(p); node = p; }
      else if (o.pan !== undefined) { const p = AC.createStereoPanner(); p.pan.value = o.pan; node.connect(p); node = p; }
      node.connect(o.bus || bus.fx); s.start(AC.currentTime + (o.when || 0), c.s, (c.e - c.s) + .03);
    });
  }
  const ST = { acc: 0, need: 1.1, last: [], side: Math.random() < .5 ? 1 : -1, speed: 0, px: null, pz: null, surf: null, twig: 0 };
  function stepClip(pool) { const n = A.pools[pool].length, keep = Math.min(3, n - 1); let i; do { i = Math.random() * n | 0; } while (ST.last.includes(i) && n > 1);
    ST.last.push(i); while (ST.last.length > keep) ST.last.shift(); return i; }
  function playStep(sf, run, S) {
    const pool = sf.pool, i = stepClip(pool), c = A.pools[pool][i]; ST.side = -ST.side;
    shot(c, { bus: bus.steps, rate: 1 + rnd(-.04, .04), gain: Math.pow(10, (rnd(-2, 2) + (run ? 3 : 0)) / 20), pan: ST.side * .12 * rnd(.6, 1), lp: SOFT[pool] ? rnd(3500, 7000) : 0 });
    note({ type: 'step', surface: sf.s, pool, clip: i });
    if (!AT.off()) underfoot(sf, run, S);
    else if ((pool === 'leaves' || pool === 'dirt') && Math.random() < .07 && A.pools.twig_snap) { const j = Math.random() * A.pools.twig_snap.length | 0; shot(A.pools.twig_snap[j], { bus: bus.steps, rate: rnd(.92, 1.06), gain: rnd(.35, .6), pan: rnd(-.3, .3), when: rnd(.05, .12) }); note({ type: 'twig', surface: sf.s, pool: 'twig_snap', clip: j }); }
  }
  A.stepAt = function (at, o) { if (!AC || !A.ready || OFF) return; o = o || {};
    const w = o.weight === undefined ? 1 : o.weight, n = o.hits || 1, sf = surfaceAt(at[0], at[2], undefined, A.day), pool = sf.pool, P = A.pools[pool]; if (!P) return;
    for (let k = 0; k < n; k++) { const c = P[Math.random() * P.length | 0];
      shot(c, { bus: bus.steps, at, ref: o.ref || 5, rate: (1 - .2 * Math.min(w, 1.5)) * (o.rate || 1) * (1 + rnd(-.05, .05)), gain: (o.gain || 1) * (n > 1 ? .6 : 1) * Math.pow(10, rnd(-2, 2) / 20), lp: 1200 + 4500 * Math.max(0, 1 - w * .6), when: k * (o.spread || .07) + rnd(0, .025) }); }
    if (w > .5) { const t = AC.currentTime + .005, os = AC.createOscillator(), g = AC.createGain(), p = AC.createPanner(), f0 = rnd(42, 58) / Math.sqrt(w);
      os.type = 'triangle';   os.frequency.setValueAtTime(f0 * 1.6, t); os.frequency.exponentialRampToValueAtTime(f0, t + .06); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.55 * Math.min(w, 2) * (o.gain || 1), t + .008); g.gain.exponentialRampToValueAtTime(.0008, t + .2 + .08 * w);
      p.panningModel = 'equalpower'; p.distanceModel = 'inverse'; p.refDistance = o.ref || 5; p.positionX.value = at[0]; p.positionY.value = at[1]; p.positionZ.value = at[2]; os.connect(g); g.connect(p); p.connect(bus.steps); os.start(t); os.stop(t + .3); }
    note({ type: 'monster_step', surface: sf.s, pool, hits: n }); };
  A.lampClick = function (at, on) { if (!AC || !A.ready || OFF) return; const t = AC.currentTime + .002, n = AC.createBufferSource(), bp = AC.createBiquadFilter(), g = AC.createGain(), p = AC.createPanner();
    n.buffer = noise(); bp.type = 'bandpass'; bp.frequency.value = on ? rnd(2600, 3400) : rnd(1700, 2300); bp.Q.value = 6; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime((on ? .5 : .32) * rnd(.8, 1.1), t + .0015); g.gain.exponentialRampToValueAtTime(.0005, t + .028);
    p.panningModel = 'equalpower'; p.distanceModel = 'inverse'; p.refDistance = 3; p.positionX.value = at[0]; p.positionY.value = at[1]; p.positionZ.value = at[2];
    n.connect(bp); bp.connect(g); g.connect(p); p.connect(bus.fx); n.start(t, Math.random() * 1.5, .04); note({ type: 'lamp_click', on }); };
  function footsteps(S, dt) {
    if (ST.px === null || S.fall) { ST.px = S.x; ST.pz = S.z; if (S.fall) ST.acc = 0; return; }
    const dx = S.x - ST.px, dz = S.z - ST.pz, d = Math.hypot(dx, dz); ST.px = S.x; ST.pz = S.z;
    if (d > 3) { ST.acc = 0; return; }
    const v = d / Math.max(dt, .001); ST.speed += (v - ST.speed) * Math.min(1, dt * 10);
    if (d < .0006 || ST.speed < .35) { ST.acc = Math.max(0, ST.acc - dt * .5); if (ST.speed < .35) ST.acc = ST.need * .55; return; }
    const run = ST.speed > 3.8; if (!ST.need) ST.need = 1;
    ST.acc += d; if (ST.acc >= ST.need) { ST.acc = 0; playStep(ST.surf = surfaceAt(S.x, S.z, S.gy, S.day), run, S);
      const stride = 1.05 + Math.max(0, ST.speed - 2.4) * .236; ST.need = Math.min(2.1, stride) * rnd(.93, 1.07); }
  }
  const L = {}, AB = { next: 0, mixT: 0, lastDay: null, cliff: 0, deep: 0 };
  function loop(name, out, lp) { const c = A.clips[name], b = sheets[c.f]; Promise.resolve(b).then(buf => { const s = AC.createBufferSource(); s.buffer = buf; s.loop = true; s.loopStart = c.s; s.loopEnd = c.e;
      const f = AC.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = lp; const g = AC.createGain(); g.gain.value = 0; s.connect(f); f.connect(g); g.connect(out); s.start(AC.currentTime, c.s + Math.random() * (c.e - c.s - .2)); L[name] = { g, f, s }; }); }
  function startBeds() {
    loop('night_forest_loop_02', bus.amb, 9000); loop('night_forest_loop_01', bus.amb, 9000); loop('breeze_loop_01', bus.amb, 4500);
    const dg = AC.createGain(); dg.gain.value = 0; dg.connect(bus.amb); L.drone = { g: dg };
    for (const [type, hz, k] of [['sine', 41, 1], ['sine', 61.7, .7], ['triangle', 96, .12]]) { const o = AC.createOscillator(), g = AC.createGain(); o.type = type; o.frequency.value = hz; g.gain.value = k; o.connect(g); g.connect(dg); o.start(); }
    AB.next = AC.currentTime + rnd(90, 180);
  }
  function ambience(S, dt) {
    if (!L['night_forest_loop_02'] || !L['night_forest_loop_01'] || !L['breeze_loop_01']) return;
    AB.acc = (AB.acc || 0) + dt; if (AB.acc < .25) return; const T = AB.acc; AB.acc = 0; AB.mixT += T;
    const E = F.edge, e = F.land.edgeDist(S.x, S.z), deep = smooth(40, 650, e), c = E.inner(S.x, S.z) ? 1e9 : Math.min(E.cliffD(S.x, S.z), 1e9), w = E.inner(S.x, S.z) ? 1e9 : E.wallD(S.x, S.z);
    const rim = Math.max(smooth(170, 6, Math.max(c, 0)), .55 * smooth(70, 4, Math.max(w, 0)));
    AB.cliff = rim; AB.deep = deep;
    const day = S.day, t = AC.currentTime, tc = 1.6, m = .5 + .5 * Math.sin(AB.mixT * 2 * Math.PI / 47), m2 = .5 + .5 * Math.sin(AB.mixT * 2 * Math.PI / 83 + 1.7);
    const bed = (day ? .26 : .62) * (1 - .38 * deep) * (1 - .5 * rim), hollow = 9000 - 6300 * deep - 2500 * rim + (day ? 0 : -1500);
    L.night_forest_loop_02.g.gain.setTargetAtTime(bed * (.25 + .75 * m), t, tc); L.night_forest_loop_01.g.gain.setTargetAtTime(bed * (.12 + .5 * (1 - m)) * (.5 + .5 * m2), t, tc);
    for (const n of ['night_forest_loop_02', 'night_forest_loop_01']) L[n].f.frequency.setTargetAtTime(Math.max(1500, hollow), t, tc);
    L.breeze_loop_01.g.gain.setTargetAtTime((day ? .42 : .2) + .5 * rim + .08 * deep + .1 * m2 * (day ? 1 : .4), t, tc);
    L.breeze_loop_01.f.frequency.setTargetAtTime(day ? 5500 : 3200 + 2200 * rim, t, tc);
    L.drone.g.gain.setTargetAtTime((day ? .015 : .05) * (.4 + 1.2 * deep) + .11 * rim, t, tc * 1.5);
    if (S.fall) return;
    if (t > AB.next) { AB.next = t + rnd(210, 390);   animal(S, day, rim); }
  }
  const NIGHT = [['owl', .36, 22, 70], ['fox', .16, 30, 80], ['raven', .13, 80, 150], ['deer_bark', .12, 40, 90], ['dog_distant', .08, 90, 170], ['creak', .15, 12, 38]];
  const DAY = [['crow', .42, 25, 90], ['raven', .3, 60, 140], ['deer_bark', .1, 40, 90], ['creak', .18, 12, 38]];
  function animal(S, day, rim) {
    const tab = day ? DAY : NIGHT; let r = Math.random() * tab.reduce((a, b) => a + b[1], 0), k = tab[0]; for (const q of tab) { if ((r -= q[1]) <= 0) { k = q; break; } }
    if (k[0] === AB.lastAnimal) k = tab.find(q => q[0] !== AB.lastAnimal) || k; AB.lastAnimal = k[0];
    const kind = k[0], dist = kind === 'creak' ? rnd(45, 80) : rnd(140, 260),   az = Math.random() * Math.PI * 2, y = S.eh + (S.gy || 0) + (kind === 'owl' ? rnd(3, 9) : kind === 'creak' ? rnd(2, 8) : rnd(-.5, 4));
    const at = [S.x + Math.sin(az) * dist, y, S.z + Math.cos(az) * dist], quiet = 1 - .5 * rim, far = smooth(40, 200, dist);
    if (kind === 'creak') { creak(at, quiet); note({ type: 'animal', pool: 'creak', clip: 0, dist: +dist.toFixed(0) }); return; }
    const names = Object.keys(A.clips).filter(n => n.startsWith(kind + '_') && !n.includes('loop')); if (!names.length) return; const n = pick(names);
    shot(n, { bus: bus.animals, at, ref: 40, gain: quiet * (kind === 'raven' || kind === 'crow' ? .7 : 1) * rnd(.8, 1.15), rate: 1 + rnd(-.05, .05), lp: 6500 - 3800 * far });
    note({ type: 'animal', pool: kind, clip: n, dist: +dist.toFixed(0) });
  }
  let noiseBuf = null;
  const noise = () => noiseBuf || (() => { noiseBuf = AC.createBuffer(1, AC.sampleRate * 2 | 0, AC.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return noiseBuf; })();
  function creak(at, quiet) {
    const t = AC.currentTime + .02, dur = rnd(.9, 1.7), o = AC.createOscillator(), wob = AC.createOscillator(), wg = AC.createGain(), bp = AC.createBiquadFilter(), g = AC.createGain(), p = AC.createPanner();
    o.type = 'sawtooth'; const f0 = rnd(70, 130); o.frequency.setValueAtTime(f0, t); o.frequency.linearRampToValueAtTime(f0 * rnd(.6, .85), t + dur); wob.frequency.value = rnd(13, 26); wg.gain.value = f0 * .18; wob.connect(wg); wg.connect(o.frequency);
    bp.type = 'bandpass'; bp.frequency.value = rnd(380, 700); bp.Q.value = 3.5;
    g.gain.setValueAtTime(0, t); for (let k = 0; k < 7; k++) { const a = t + dur * k / 7; g.gain.linearRampToValueAtTime(rnd(.25, 1) * .5 * quiet, a + dur / 14); g.gain.linearRampToValueAtTime(rnd(.05, .3) * .5 * quiet, a + dur / 8); } g.gain.linearRampToValueAtTime(0, t + dur + .1);
    p.panningModel = 'equalpower'; p.distanceModel = 'inverse'; p.refDistance = 8; p.positionX.value = at[0]; p.positionY.value = at[1]; p.positionZ.value = at[2];
    o.connect(bp); bp.connect(g); g.connect(p); p.connect(bus.animals); o.start(t); wob.start(t); o.stop(t + dur + .15); wob.stop(t + dur + .15); }
  function flashClick(on) { const names = Object.keys(A.clips).filter(n => n.startsWith(on ? 'flashlight_on' : 'flashlight_off')); if (!names.length) return; const n = pick(names); shot(n, { bus: bus.fx, gain: 1.2, rate: 1 + rnd(-.03, .03) }); note({ type: 'flash', pool: on ? 'on' : 'off', clip: n }); }
  function fallSound() {
    const t = AC.currentTime + .02, s = AC.createBufferSource(), bp = AC.createBiquadFilter(), g = AC.createGain();
    s.buffer = noise(); s.loop = true; bp.type = 'bandpass'; bp.Q.value = .9; bp.frequency.setValueAtTime(350, t); bp.frequency.exponentialRampToValueAtTime(2600, t + 1.7);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.55, t + 1.2); g.gain.linearRampToValueAtTime(.7, t + 1.8); g.gain.linearRampToValueAtTime(0, t + 2.0); s.connect(bp); bp.connect(g); g.connect(bus.fx); s.start(t); s.stop(t + 2.1);
    const tt = t + 1.95, o = AC.createOscillator(), og = AC.createGain(), n2 = AC.createBufferSource(), lp = AC.createBiquadFilter(), ng = AC.createGain();
    o.type = 'sine'; o.frequency.setValueAtTime(70, tt); o.frequency.exponentialRampToValueAtTime(28, tt + .6); og.gain.setValueAtTime(0, tt); og.gain.linearRampToValueAtTime(1, tt + .01); og.gain.exponentialRampToValueAtTime(.001, tt + .9);
    n2.buffer = noise(); lp.type = 'lowpass'; lp.frequency.value = 380; ng.gain.setValueAtTime(0, tt); ng.gain.linearRampToValueAtTime(.7, tt + .01); ng.gain.exponentialRampToValueAtTime(.001, tt + .5);
    o.connect(og); og.connect(bus.fx); n2.connect(lp); lp.connect(ng); ng.connect(bus.fx); o.start(tt); o.stop(tt + 1); n2.start(tt); n2.stop(tt + .6);
    bus.amb.gain.setTargetAtTime(.1, t, .5); bus.steps.gain.setTargetAtTime(.2, t, .3); note({ type: 'fall', pool: 'synth', clip: 0 }); }
  const AT = { man: null, manP: null, buf: new Map(), th: [], lastTh: null, lastGroan: null, nextTh: null, off: () => OFF || (qs.has('atmo') && !(parseFloat(qs.get('atmo')) > 0)) || !!(F.dbg && F.dbg.oldLook) };
  const atmoMan = () => AT.manP || (AT.manP = fetch(BASE + 'atmo/atmo.json').then(r => { if (!r.ok) throw new Error('atmo.json ' + r.status); return r.json(); }).then(j => { const m = {}; for (const s of j.sounds) m[s.id] = s; AT.man = m; return m; }).catch(e => { AT.manP = null; throw e; }));
  const mono = b => { if (b.numberOfChannels < 2) return b; const n = b.length, o = AC.createBuffer(1, n, b.sampleRate), d = o.getChannelData(0), k = 1 / b.numberOfChannels;
    for (let c = 0; c < b.numberOfChannels; c++) { const s = b.getChannelData(c); for (let i = 0; i < n; i++) d[i] += s[i] * k; } return o; };
  function atmoBuf(id, stereo) { const key = id + (stereo ? 's' : 'm'); let p = AT.buf.get(key); if (p) return p;
    p = atmoMan().then(m => { if (!m[id]) throw new Error('atmo ' + id + ' is not in atmo.json'); return fetch(BASE + 'atmo/' + m[id].file); }).then(r => { if (!r.ok) throw new Error('atmo ' + id + ' ' + r.status); return r.arrayBuffer(); }).then(b => AC.decodeAudioData(b)).then(b => stereo ? b : mono(b));
    AT.buf.set(key, p); p.catch(e => { if (AT.buf.get(key) === p) { AT.buf.delete(key); AT.th = AT.th.filter(k => k !== key); } console.warn('forest_audio: ' + e.message); });
    if (stereo) { AT.th = AT.th.filter(k => k !== key); AT.th.push(key); while (AT.th.length > 3) AT.buf.delete(AT.th.shift()); }
    return p; }
  function atShot(id, o) { if (!AC || AT.off()) return; o = o || {}; const t0 = AC.currentTime;
    atmoBuf(id, o.stereo).then(b => { const s = AC.createBufferSource(), rate = o.rate || 1, off = Math.min(o.off || 0, Math.max(0, b.duration - .05)), len = Math.min(o.dur || 1e9, b.duration - off), g = AC.createGain(), G = o.gain === undefined ? 1 : o.gain;
      const t = Math.max(AC.currentTime + .01, t0 + (o.when || 0)), real = len / rate; s.buffer = b; s.playbackRate.value = rate; let node = s;
      if (o.lp) { const f = AC.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = o.lp; f.Q.value = .5; node.connect(f); node = f; }
      if (o.fade) { const fi = Math.min(o.fade[0], real * .45), fo = Math.min(o.fade[1], real * .5); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(G, t + fi); g.gain.setValueAtTime(G, t + real - fo); g.gain.linearRampToValueAtTime(0, t + real); } else g.gain.value = G;
      node.connect(g); node = g;
      if (o.at) { const p = AC.createPanner(); p.panningModel = 'equalpower'; p.distanceModel = 'inverse'; p.refDistance = o.ref || 10; p.rolloffFactor = 1; p.maxDistance = 400; p.positionX.value = o.at[0]; p.positionY.value = o.at[1]; p.positionZ.value = o.at[2]; node.connect(p); node = p; }
      else if (o.pan !== undefined && AC.createStereoPanner) { const p = AC.createStereoPanner(); p.pan.value = Math.max(-1, Math.min(1, o.pan)); node.connect(p); node = p; }
      node.connect(o.bus || bus.atmo); s.start(t, off, len); }).catch(() => {}); }
  const TH = { near: ['205', '221'], mid: ['219', '220', '201', '202', '203'], far: ['201', '202', '203', '204', '219', '220'] };
  const thPick = km => { const pool = km < 1.7 ? TH.near : km < 3.6 ? TH.mid : TH.far; let id; do { id = pick(pool); } while (id === AT.lastTh); return id; };
  A.thunderPrep = function (km) { if (!AC || !A.ready || AT.off() || !(km > 0)) return; const id = thPick(km); AT.nextTh = { km, id }; atmoBuf(id, true).catch(() => {}); };
  A.thunder = function (o) { if (!AC || !A.ready || AT.off()) return; o = o || {}; const km = Math.max(.3, o.km || 3), t0 = AC.currentTime, N = AT.nextTh, id = N && Math.abs(N.km - km) < .01 && N.id !== AT.lastTh ? N.id : thPick(km); AT.nextTh = null; AT.lastTh = id;
    const far = smooth(1.2, 6, km), gain = (km < 1.7 ? 1.1 : .95) * (1 - .66 * far), lp = km < 1.7 ? 0 : 2400 - 2000 * far, rate = 1 - .1 * far * Math.random(), pan = Math.sin((A.yaw || 0) - (o.az || 0)) * .55;
    note({ type: 'thunder', clip: id, km: +km.toFixed(2), delay: +(km * 2.92).toFixed(1), gain: +gain.toFixed(2), lp: Math.round(lp) });
    atmoMan().then(m => { const lead = Math.min((m[id] && m[id].loudestAt) || 0, km < 1.7 ? 1.3 : .8) / rate, when = Math.max(.02, km * 2.92 - lead - (AC.currentTime - t0));
      atShot(id, { stereo: true, gain, lp, rate, pan, when, fade: [km < 1.7 ? .01 : .3, 1.2] }); }).catch(() => {}); };
  A.gust = function (k, dur, at) { if (!AC || !A.ready || AT.off()) return; const t = AC.currentTime + .05, id = Math.random() < .5 ? '206' : '207', L = id === '206' ? 4.4 : 10, rate = Math.max(.5, Math.min(1, L / dur * 1.05)) * rnd(.94, 1.04);
    atShot(id, { gain: (id === '206' ? .62 : .7) * k, rate, pan: rnd(-.35, .35), fade: [dur * .28, dur * .4], lp: 5200 });
    if (id === '206' && dur > 8.5) atShot('207', { gain: .4 * k, rate: rnd(.85, .95), pan: rnd(-.4, .4), when: dur * .3, fade: [2, 3], lp: 4200, dur: Math.min(8, dur * .65) });
    { const s = AC.createBufferSource(), bp = AC.createBiquadFilter(), g = AC.createGain(); s.buffer = noise(); s.loop = true; bp.type = 'bandpass'; bp.Q.value = .7; bp.frequency.setValueAtTime(3200, t); bp.frequency.linearRampToValueAtTime(4600, t + dur * .4); bp.frequency.linearRampToValueAtTime(3000, t + dur);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.045 * k, t + dur * .38); g.gain.linearRampToValueAtTime(.02 * k, t + dur * .7); g.gain.linearRampToValueAtTime(0, t + dur); s.connect(bp); bp.connect(g); g.connect(bus.atmo); s.start(t, Math.random()); s.stop(t + dur + .1); }
    let groan = null, branch = false;
    if (at && k > .6 && Math.random() < .6) { groan = AT.lastGroan === '209' || (AT.lastGroan !== '208' && Math.random() < .5) ? '208' : '209'; AT.lastGroan = groan; const az = Math.random() * 6.2832, d = rnd(12, 34);
      atShot(groan, { at: [at[0] + Math.sin(az) * d, at[1] + rnd(2, 9), at[2] + Math.cos(az) * d], ref: 9, gain: rnd(.8, 1.1), rate: rnd(.9, 1.05), when: dur * rnd(.25, .55), lp: 5000 }); }
    if (at && k > .8 && Math.random() < .14) { branch = true; const az = Math.random() * 6.2832, d = rnd(30, 60); atShot('210', { at: [at[0] + Math.sin(az) * d, at[1] + 3, at[2] + Math.cos(az) * d], ref: 16, gain: .9, when: dur * rnd(.4, .6), lp: 3600 }); }
    note({ type: 'gust', clip: id, k: +k.toFixed(2), dur: +dur.toFixed(1), groan, branch }); };
  const BRS = { g: null, lvl: 0, until: 0 };
  A.breath = function (ex, gassed) { if (!AC || !A.ready) return; const lvl = AT.off() ? 0 : .5 * smooth(.38, .95, ex);
    if (!BRS.g) { if (lvl <= 0) return; BRS.g = AC.createGain(); BRS.g.gain.value = 0; BRS.g.connect(bus.atmo); }
    if (Math.abs(lvl - BRS.lvl) > .008) { BRS.g.gain.setTargetAtTime(lvl, AC.currentTime, .45); BRS.lvl = lvl; }
    if (lvl > .01 && AC.currentTime > BRS.until) { const id = Math.random() < (gassed ? .55 : .8) ? '215' : '216', L = id === '215' ? 7 : 3.2, rate = rnd(.97, 1.04) * (gassed ? .95 : 1.05);
      BRS.until = AC.currentTime + L / rate - .3; atShot(id, { bus: BRS.g, rate, fade: [.22, .3], gain: id === '215' ? 1 : 1.5 }); note({ type: 'breath', clip: id, ex: +ex.toFixed(2) }); } };
  const UF = { snapped: new Map() };
  function underfoot(sf, run, S) { const land = F.land; if (!land || !S || (sf.pool !== 'leaves' && sf.pool !== 'dirt' && sf.pool !== 'mud')) return;
    const { CELL, NC } = land, cx = S.x / CELL | 0, cz = S.z / CELL | 0, rd = land.roadDist(S.x, S.z), cv = land.cover(S.x, S.z, rd), mul = .42 + .85 * cv; let stick = null, brush = 0;
    for (let j = cz - 1; j <= cz + 1; j++) for (let i = cx - 1; i <= cx + 1; i++) { if (i < 0 || j < 0 || i >= NC || j >= NC) continue; const cl = land.cell(i, j).cl, a = cl[2];
      for (let k = 0; k < a.length; k += 5) { const dx = S.x - a[k], dz = S.z - a[k + 2]; if (dx * dx + dz * dz > 9) continue; const c = Math.cos(a[k + 3]), s = Math.sin(a[k + 3]), ux = (c - s * .1) * .995, uz = (s + c * .1) * .995, len = 1.8 * (.6 + .9 * a[k + 4]);
        const t = Math.max(0, Math.min(len, dx * ux + dz * uz)), key = (j * NC + i) * 4096 + k; if (Math.hypot(dx - ux * t, dz - uz * t) < .2 && !UF.snapped.has(key)) stick = key; }
      for (let ty = 0; ty < 2; ty++) { const f = cl[ty]; for (let k = 0; k < f.length; k += 5) { const r = (ty ? .6 * (.7 + .7 * f[k + 4]) : .45 * (.6 + .9 * f[k + 4])) * mul + .15, d = Math.hypot(S.x - f[k], S.z - f[k + 2]); if (d < r) brush = Math.max(brush, 1 - .6 * d / r); } } }
    if (stick !== null) { UF.snapped.set(stick, 1); if (UF.snapped.size > 300) UF.snapped.delete(UF.snapped.keys().next().value); } if (stick !== null && Math.random() < .55) {   const id = Math.random() < .5 ? '211' : '212', G = rnd(.55, .85) * (run ? 1.2 : 1), side = ST.side;
      atmoMan().then(m => atShot(id, { bus: bus.steps, off: Math.max(0, ((m[id] && m[id].loudestAt) || 0) - .05), gain: G, rate: rnd(.9, 1.12), pan: side * .18, when: rnd(.02, .07) })).catch(() => {}); note({ type: 'twig', surface: sf.s, pool: 'stick', clip: id }); }
    const sw = brush > 0 ? .3 + .35 * brush : rd > 1.3 ? .26 * smooth(.6, .95, cv) : 0;
    if (sw > .02) { atShot('213', { bus: bus.steps, off: rnd(.15, 1.9), dur: brush > 0 ? rnd(.55, .8) : rnd(.32, .45), fade: [.04, .22], gain: sw * rnd(.8, 1.1) * (run ? 1.25 : 1), rate: rnd(.9, 1.1), pan: -ST.side * .2, lp: rnd(5000, 8000) }); note({ type: 'brush', surface: sf.s, pool: brush > 0 ? 'fern' : 'cover', k: +sw.toFixed(2) }); } }
  A.underfoot = underfoot;
  A.atmoIds = ['201', '202', '203', '204', '205', '219', '220', '221', '206', '207', '208', '209', '210', '211', '212', '213', '215', '216'];
  A.atmoCheck = () => Promise.all(A.atmoIds.map(id => atmoBuf(id, false).then(b => [id, +b.duration.toFixed(2)], e => [id, 'FAILED ' + e.message])));
  let prevFlash = null, prevFall = false;
  A.update = function (S, dt) {
    if (!AC || !A.ready || OFF) return;
    A.day = S.day; A.yaw = S.yaw;
    const l = AC.listener, fx = Math.sin(S.yaw) * Math.cos(S.pitch), fy = Math.sin(S.pitch), fz = Math.cos(S.yaw) * Math.cos(S.pitch), ey = (S.fall ? S.fall.y : (S.gy || 0)) + S.eh;
    if (l.positionX) { l.positionX.value = S.x; l.positionY.value = ey; l.positionZ.value = S.z; l.forwardX.value = fx; l.forwardY.value = fy; l.forwardZ.value = fz; l.upX.value = 0; l.upY.value = 1; l.upZ.value = 0; }
    else if (l.setPosition) { l.setPosition(S.x, ey, S.z); l.setOrientation(fx, fy, fz, 0, 1, 0); }
    if (prevFlash === null) prevFlash = S.flash; else if (S.flash !== prevFlash) { prevFlash = S.flash; flashClick(S.flash); }
    const falling = !!S.fall; if (falling && !prevFall) fallSound(); if (!falling && prevFall) { bus.amb.gain.setTargetAtTime(.55, AC.currentTime, 1.2); bus.steps.gain.setTargetAtTime(.9, AC.currentTime, .3); } prevFall = falling;
    footsteps(S, dt); ambience(S, dt);
  };
  A.survey = (pts, day) => pts.map(p => surfaceAt(p[0], p[1], undefined, day));
})();
