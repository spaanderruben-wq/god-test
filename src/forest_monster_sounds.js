(function () {
  'use strict';
  const F = window.FOREST, qs = new URLSearchParams(location.search);
  if (!F || !F.monsters || !F.monsters.snd) return;
  const M = F.monsters, SND = M.snd, MS = F.monsterSounds = { off: qs.get('msnd') === '0', log: [], rows: null, json: null, ready: false, started: false, errs: [], suppressed: {}, now: 0, bufs: {}, killedChase: 0, beds: 0 };
  if (MS.off) { MS.table = () => null; return; }
  const BASE = (document.currentScript && document.currentScript.src ? document.currentScript.src.replace(/src\/forest_monster_sounds\.js.*$/, '') : '../') + 'assets/forest_audio/';
  const cl = (x, a, b) => x < a ? a : x > b ? b : x, ss = (a, b, x) => { const t = cl((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, rnd = (a, b) => a + Math.random() * (b - a);
  const HIDE = { notice: 1, scare: 1, scare2: 1, scare3: 1, sting: 1, sudden: 1, attack: 1, chase: 1 };
  const P = { farR: [35, 120], farGap: [25, 70], farFirst: [5, 25], farMin: 10, nearR: 35, nearGap: [6, 14], nearFirst: [1.5, 6], chaseGap: [6, 9], fall: 3, longS: 6, peakLead: .1, musicMax: .62, musicMin: .1, musicRamp: 14 };
  const SG = { far: .9, near: .6, notice: .9, scare: 1.25, chase: 1, catch: 1.3 };
  const BUF = MS.bufs, ST = new Map(); let lastFar = -999;
  const AA = () => { const A = F.audio; return A && A.on && !A.off && A.ctxObj ? A.ctxObj : null; };
  const rowOf = m => (MS.rows && MS.rows[m.def.id]) || null;
  const slotOf = (row, k) => (row.slots && row.slots[k]) || [];
  const where = m => { if ((m.placed || m.state !== 'lurk') && !(m.state === 'lurk' && m.hidden)) return [m.x, m.y, m.z];   const p = m.spot.at(); return [p[0], M.ctx.groundY(p[0], p[1]), p[1]]; };
  SND.buf = new Proxy(SND.buf, { get(t, k) { if (typeof k === 'string' && t[k]) { const a = M.active, row = a && MS.rows && MS.rows[a.def.id]; if (row && row.ready && (HIDE[k] || k === a.def.voice || (k === 'heart' && ownHeart(row)))) { MS.suppressed[k] = (MS.suppressed[k] || 0) + 1; return undefined; } } return t[k]; } });
  function loadTable() {
    MS.started = true;
    fetch(BASE + 'monster_sounds.json').then(r => { if (!r.ok) throw new Error('monster_sounds.json ' + r.status); return r.json(); })
      .then(j => { MS.json = j; MS.rows = j.monsters || {}; Object.assign(P, j.params || {}); Object.assign(SG, j.slotGain || {}); MS.ready = true; }, e => { MS.errs.push(String(e && e.message || e)); });
  }
  const mono = (c, b) => { if (!b || b.numberOfChannels < 2) return b; try { const n = b.length, o = c.createBuffer(1, n, b.sampleRate), d = o.getChannelData(0), k = b.numberOfChannels === 2 ? .8409 : 1 / b.numberOfChannels  ; for (let ch = 0; ch < b.numberOfChannels; ch++) { const s = b.getChannelData(ch); for (let i = 0; i < n; i++) d[i] += s[i] * k; } return o; } catch (e) { return b; } };
  function loadBuf(c, file, asIs) {
    if (!file || BUF[file] !== undefined) return; BUF[file] = null;
    fetch(BASE + 'mon/' + file).then(r => { if (!r.ok) throw new Error(file + ' ' + r.status); return r.arrayBuffer(); })
      .then(b => new Promise((ok, no) => { const p = c.decodeAudioData(b, ok, no); if (p && p.then) p.then(ok, no); }))
      .then(b => { if (BUF[file] === null) BUF[file] = asIs ? b : mono(c, b);   }, e => { if (BUF[file] === null) BUF[file] = false; MS.errs.push(String(e && e.message || e)); });
  }
  function ensureRow(c, row) {
    if (row.loading) return; row.loading = true;
    for (const k in row.slots) for (const l of row.slots[k]) loadBuf(c, l.file);
    if (row.music) loadBuf(c, row.music.file, true);
  }
  function ensureFar(c, row) { if (row.loading || row.far) return; row.far = true; for (const l of slotOf(row, 'far')) loadBuf(c, l.file); }
  let rowA = null;
  function letGo(keepRow) {
    const keep = new Set(); MS.letGo = (MS.letGo || 0) + 1;
    for (const id in MS.rows) { const row = MS.rows[id]; if (row === keepRow) { for (const k in row.slots) for (const l of row.slots[k]) keep.add(l.file); if (row.music) { keep.add(row.music.file); if (row.music.fallback) keep.add(row.music.fallback.file); } continue; }
      if (row.loading || row.far) { row.far = true; for (const l of slotOf(row, 'far')) keep.add(l.file); } row.loading = false; row.ready = false;   }
    for (const f of Object.keys(BUF)) if (!keep.has(f)) delete BUF[f];
  }
  MS.bytes = () => { let n = 0; for (const f in BUF) { const b = BUF[f]; if (b) n += b.length * b.numberOfChannels * 4; } return n; };
  const have = (row, k) => slotOf(row, k).some(l => BUF[l.file]);
  function checkReady(row) { if (row.ready || !row.loading) return; const fs = []; for (const k in row.slots) for (const l of row.slots[k]) fs.push(l.file); const mu = row.music; let mok = true; if (mu) { const f = BUF[mu.file]; if (f === null || f === undefined) mok = false; else if (f === false) { const fb = mu.fallback, c = AA(); if (fb && fb.file && c) { loadBuf(c, fb.file, true); mok = !!BUF[fb.file]; } else mok = false; } } if (mok && fs.every(f => BUF[f])) row.ready = true; }
  function mk(c, buf, o) {
    const s = c.createBufferSource(); s.buffer = buf; if (o.rate) s.playbackRate.value = o.rate; let node = s, lp = null;
    if (o.lp) { lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = o.lp; lp.Q.value = .5; node.connect(lp); node = lp; }
    const g = c.createGain(); g.gain.value = o.gain; node.connect(g); node = g; let pn = null;
    if (o.at) { pn = c.createPanner(); pn.panningModel = 'equalpower'; pn.distanceModel = 'inverse'; pn.refDistance = o.ref || 10; pn.rolloffFactor = 1; pn.maxDistance = 400; pn.positionX.value = o.at[0]; pn.positionY.value = o.at[1]; pn.positionZ.value = o.at[2]; node.connect(pn); node = pn; }
    node.connect(F.audio.out); return { s, g, pn, lp };
  }
  function note(e) { MS.log.push(e); if (MS.log.length > 500) MS.log.shift(); }
  function fire(m, slot, o) {
    o = o || {}; const row = rowOf(m), c = AA(); if (!row || !c) return; const L = slotOf(row, slot); if (!L.length) return;
    const e = { t: +MS.now.toFixed(2), ct: +c.currentTime.toFixed(2), monster: m.id, def: m.def.id, slot, ids: [], files: [], miss: [] };
    const p = o.pos || [m.x, m.y + (o.h === undefined ? 1.5 : o.h), m.z], base = (SG[slot] || 1) / Math.sqrt(L.length) * (o.k === undefined ? 1 : o.k);
    const pk = slot === 'chase' ? musicPick(row) : null;
    for (const l of L) { if (slot === 'chase' && (l.loop === true || (pk && pk.mu.file === l.file))) continue;
      const b = BUF[l.file]; if (!b) { e.miss.push(l.id); continue; }
      let off = 0; if (o.align && l.peak > .25) off = cl(l.peak - P.peakLead, 0, Math.max(0, b.duration - .5));
      try { const v = mk(c, b, { gain: (l.gain === undefined ? 1 : l.gain) * base, at: p, ref: o.ref || 12, lp: o.lp }); const w = (l.wait || 0) + (o.wait || 0); v.s.start(w ? c.currentTime + w : 0, off); e.ids.push(l.id); e.files.push(l.file); if (off) (e.off = e.off || []).push(+off.toFixed(2)); }
      catch (x) { MS.errs.push(String(x && x.message || x)); } }
    if (e.ids.length || e.miss.length) note(e);
  }
  function bedVoice(c, bed, buf) {
    const t = c.currentTime, xf = Math.min(1.5, buf.duration / 3), s = c.createBufferSource(), e = c.createGain(), end = t + buf.duration; s.buffer = buf;
    e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(1, t + xf); e.gain.setValueAtTime(1, end - xf); e.gain.linearRampToValueAtTime(0, end);
    s.connect(e); e.connect(bed.g); s.start(t); bed.voices.push(s); bed.next = end - xf; s.onended = () => { try { e.disconnect(); } catch (x) {} const i = bed.voices.indexOf(s); if (i >= 0) bed.voices.splice(i, 1); };
  }
  function stopBed(c, bed, secs) {
    if (!bed || bed.dead) return; bed.dead = true; const t = c.currentTime; bed.g.gain.cancelScheduledValues(t); bed.g.gain.setTargetAtTime(0, t, secs / 3);
    setTimeout(() => { for (const s of bed.voices.slice()) { try { s.stop(); } catch (x) {} } try { bed.g.disconnect(); bed.pn.disconnect(); } catch (x) {} }, secs * 1000 + 500);
  }
  function nearTick(c, m, row, s, d, on) {
    const L = slotOf(row, 'near'); if (!L.length) return; const want = on && d < P.nearR + (s.nearOn ? 3 : 0);
    if (want && !s.nearOn) { s.nearOn = true; s.beds = L.map(() => null); s.nearAt = L.map(() => MS.now + rnd(P.nearFirst[0], P.nearFirst[1])); }
    if (!want && s.nearOn) { s.nearOn = false; for (const b of s.beds) stopBed(c, b, m.state === 'lurk' ? 2.5 : .6); s.beds = []; }
    if (!s.nearOn) return;
    const k = Math.pow(ss(P.nearR, 5, d), 1.2), at = [m.x, m.y + 1.2, m.z], n = Math.sqrt(L.length);
    L.forEach((l, i) => { const b = BUF[l.file]; if (!b) return; const lvl = (l.gain === undefined ? 1 : l.gain) * SG.near / n * k;
      if (l.loop !== false && (l.loop || b.duration > P.longS)) {
        let bed = s.beds[i];
        if (!bed) { const g = c.createGain(), pn = c.createPanner(); g.gain.value = 0; pn.panningModel = 'equalpower'; pn.distanceModel = 'inverse'; pn.refDistance = 10; pn.rolloffFactor = 1; pn.maxDistance = 400; g.connect(pn); pn.connect(F.audio.out);
          bed = s.beds[i] = { g, pn, voices: [], next: 0 }; MS.beds++; note({ t: +MS.now.toFixed(2), ct: +c.currentTime.toFixed(2), monster: m.id, def: m.def.id, slot: 'near', ids: [l.id], files: [l.file], bed: true }); }
        bed.pn.positionX.value = at[0]; bed.pn.positionY.value = at[1]; bed.pn.positionZ.value = at[2]; bed.g.gain.setTargetAtTime(lvl, c.currentTime, 1.2);
        if (c.currentTime >= bed.next - .05) bedVoice(c, bed, b);
      } else if (MS.now >= s.nearAt[i]) { s.nearAt[i] = MS.now + rnd(P.nearGap[0], P.nearGap[1]);
        try { const v = mk(c, b, { gain: lvl, at, ref: 10 }); v.s.start(); note({ t: +MS.now.toFixed(2), ct: +c.currentTime.toFixed(2), monster: m.id, def: m.def.id, slot: 'near', ids: [l.id], files: [l.file] }); } catch (x) { MS.errs.push(String(x && x.message || x)); } } });
  }
  const musicPick = row => { const mu = row.music; if (!mu) return null; if (BUF[mu.file]) return { mu, b: BUF[mu.file] }; const fb = mu.fallback; if (fb && fb.file && BUF[fb.file]) return { mu: fb, b: BUF[fb.file] }; return null; };
  function xfLoop(c, b, mu, out) {
    const ls = mu.loopStart || 0, le = Math.min(mu.loopEnd || b.duration, b.duration), len = le - ls, xf = Math.min(mu.xf, len / 3), N = 48, fi = new Float32Array(N), fo = new Float32Array(N);
    for (let i = 0; i < N; i++) { const x = i / (N - 1) * Math.PI / 2; fi[i] = Math.sin(x); fo[i] = Math.cos(x); }
    const L = { voices: [], next: c.currentTime + .05, first: true, dead: false };
    L.add = () => { const t = L.next, s = c.createBufferSource(), e = c.createGain(); s.buffer = b; s.connect(e); e.connect(out);
      if (L.first) { e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(1, t + .03); } else e.gain.setValueCurveAtTime(fi, t, xf);
      e.gain.setValueCurveAtTime(fo, t + len - xf, xf); s.start(t, ls, len); L.voices.push(s); L.first = false; L.next = t + len - xf;
      s.onended = () => { try { e.disconnect(); } catch (x) {} const i = L.voices.indexOf(s); if (i >= 0) L.voices.splice(i, 1); }; };
    L.tick = () => { if (L.dead) return; if (L.next < c.currentTime) { L.next = c.currentTime + .05; L.first = true; }   if (c.currentTime > L.next - 3) L.add(); };
    L.stop = () => { L.dead = true; for (const s of L.voices.slice()) { try { s.stop(); } catch (x) {} } };
    L.add(); return L;
  }
  const FADES = [];
  const ownHeart = row => { const pk = musicPick(row); return !!(pk && pk.mu.heart); };
  const early = mu => mu.startAt !== undefined && (mu.from === 'scare' || mu.from === 'near'), unseen = m => m.state === 'lurk' || m.state === 'noticed', mixTo = (a, k) => a[0] + (a[1] - a[0]) * k;
  function musicDue(m, row, s, d, S) { const pk = musicPick(row); if (!pk) return false; if (m.state === 'chase') return true; if (!early(pk.mu)) return false; if (m.state === 'scare') return true;
    if (pk.mu.from !== 'near' || !pk.mu.near || !unseen(m) || m !== M.active || S.dead) return false; if (s.music) return !!s.music.slow && d < pk.mu.near.r + 8; return d < pk.mu.near.r && !FADES.some(f => f.until + .5 > MS.now); }
  function partVoice(c, b, pt, out, at, rate) { const s = c.createBufferSource(), e = c.createGain(), t = Math.max(at, c.currentTime + .01); s.buffer = b; s.loop = true; s.loopStart = pt.loopStart; s.loopEnd = pt.loopEnd; s.playbackRate.value = rate;
    e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(1, t + .02); s.connect(e); e.connect(out); s.start(t, pt.startAt); s.onended = () => { try { e.disconnect(); } catch (x) {} }; return { s, e, p: 0, t, r: rate }; }
  function partRate(v, r, t) { if (t <= v.t || Math.abs(r - v.r) < .002) return; v.p += (t - v.t) * v.r; v.t = t; v.r = r; v.s.playbackRate.setValueAtTime(r, t); }
  function partTick(c, m, s, d) {
    const q = s.music, mu = q.mu, n = mu.near, t = c.currentTime; let first = q.first; q.first = false;
    if (q.slow && !unseen(m)) { const v = q.v, done = v.p + (t - v.t) * v.r; let w = (n.beat - (done > 0 ? done % n.beat : 0)) / v.r; if (w < .03) w += n.beat / v.r; const at = Math.max(t, v.t) + w;
      v.e.gain.setValueAtTime(1, at); v.e.gain.linearRampToValueAtTime(0, at + .12); v.s.stop(at + .15); q.v = partVoice(c, q.b, mu, q.lp, at, (mu.rate || [1])[0]); q.slow = false; q.t0 = MS.now; note({ t: +MS.now.toFixed(2), ct: +t.toFixed(2), monster: m.id, def: m.def.id, slot: 'music-turn', at: +at.toFixed(3), ids: [mu.file], files: [mu.file] }); }
    const tc = MS.now - q.t0; let mix, lv, hz, rt, tau = first ? .03 : .3;
    if (q.slow) { mix = ss(n.r, 10, d) * (.25 + .75 * (1 - Math.exp(-tc / n.ramp))); lv = mixTo(n.level, mix); hz = n.lp[0] * Math.pow(n.lp[1] / n.lp[0], mix); rt = mixTo(n.rate, mix); tau = 1; }
    else { mix = (mu.open || 0) + (1 - (mu.open || 0)) * cl(.55 * (1 - Math.exp(-tc / P.musicRamp)) + .45 * ss(45, 8, d), 0, 1); lv = P.musicMin + (P.musicMax - P.musicMin) * mix; hz = 450 * Math.pow(30, mix); rt = mu.rate ? mixTo(mu.rate, cl(tc / (mu.ramp || 10), 0, 1)) : 1; }
    q.g.gain.setTargetAtTime(lv * q.gain, t, tau); q.lp.frequency.setTargetAtTime(hz, t, tau); partRate(q.v, rt, t);
    const pz = q.slow || mu.pulse === 0 ? 0 : ss(6, 2.5, d); q.dep.gain.setTargetAtTime(.3 * pz, t, .2); q.osc.frequency.setTargetAtTime(2 + 1.1 * pz, t, .3); s.musicMix = +mix.toFixed(3); s.musicPulse = +pz.toFixed(3);
  }
  function musicStart(c, m, row, s) {
    const pk = musicPick(row); if (!pk || s.music) return; const mu = pk.mu, b = pk.b, parts = mu.startAt !== undefined;
    for (const f of FADES) if (f.until > MS.now && (parts || f.q.v)) { f.until = 0; f.q.g.gain.cancelScheduledValues(c.currentTime); f.q.g.gain.setTargetAtTime(0, c.currentTime, .06); }
    const src = mu.xf || parts ? null : c.createBufferSource(), lp = c.createBiquadFilter(), pu = c.createGain(), g = c.createGain(), osc = c.createOscillator(), dep = c.createGain();
    if (src) { src.buffer = b; src.loop = true; if (mu.loopEnd && mu.loopEnd < b.duration) { src.loopStart = 0; src.loopEnd = mu.loopEnd; } }
    lp.type = 'lowpass'; lp.frequency.value = 450; lp.Q.value = .7; pu.gain.value = 1; g.gain.value = 0; osc.type = 'sine'; osc.frequency.value = 2; dep.gain.value = 0;
    if (src) src.connect(lp); lp.connect(pu); pu.connect(g); g.connect(F.audio.out); osc.connect(dep); dep.connect(pu.gain); if (src) src.start(); osc.start(); s.music = { src, lp, pu, g, osc, dep, gain: mu.gain === undefined ? 1 : mu.gain, xfl: src || parts ? null : xfLoop(c, b, mu, lp) };
    if (parts) { const q = s.music; q.mu = mu; q.b = b; q.slow = !!mu.near && unseen(m); q.t0 = MS.now; q.first = !q.slow; q.v = partVoice(c, b, q.slow ? mu.near : mu, lp, 0, q.slow ? mu.near.rate[0] : (mu.rate || [1])[0]); }
    note({ t: +MS.now.toFixed(2), ct: +c.currentTime.toFixed(2), monster: m.id, def: m.def.id, slot: 'music', ids: [mu.file], files: [mu.file], ...(parts ? { part: s.music.slow ? 'near' : 'main' } : {}) });
  }
  function musicTick(c, m, s, d) {
    const q = s.music; if (!q || q.v) return; if (q.xfl) q.xfl.tick(); const tc = MS.now - s.chaseT0, tk = 1 - Math.exp(-tc / P.musicRamp), pk = ss(45, 8, d), mix = cl(.55 * tk + .45 * pk, 0, 1), t = c.currentTime;
    q.g.gain.setTargetAtTime((P.musicMin + (P.musicMax - P.musicMin) * mix) * q.gain * cl(tc / 1.2, .25, 1), t, .3); q.lp.frequency.setTargetAtTime(450 * Math.pow(30, mix), t, .3);
    const pz = ss(6, 2.5, d); q.dep.gain.setTargetAtTime(.3 * pz, t, .2); q.osc.frequency.setTargetAtTime(2 + 1.1 * pz, t, .3); s.musicMix = +mix.toFixed(3); s.musicPulse = +pz.toFixed(3);
  }
  function musicStop(c, s, secs) {
    const q = s.music; if (!q) return; s.music = null; FADES.push({ q, until: MS.now + secs }); const t = c.currentTime; note({ t: +MS.now.toFixed(2), ct: +t.toFixed(2), slot: 'music-stop', secs, ids: [] }); q.g.gain.cancelScheduledValues(t); q.g.gain.setTargetAtTime(0, t, secs / 3);
    setTimeout(() => { try { if (q.src) q.src.stop(); } catch (x) {} try { if (q.xfl) q.xfl.stop(); } catch (x) {} try { if (q.v) q.v.s.stop(); } catch (x) {} { const i = FADES.findIndex(f => f.q === q); if (i >= 0) FADES.splice(i, 1);   } try { q.osc.stop(); q.g.disconnect(); } catch (x) {} }, secs * 1000 + 400);
  }
  const loopEnds = {}; const loopEndOf = (l, f) => { if (l.loopEnd) return l.loopEnd; if (f in loopEnds) return loopEnds[f]; let r = 0; for (const id in MS.rows) { const mu = MS.rows[id].music; for (const e of [mu, mu && mu.fallback]) if (e && e.file === f && e.loopEnd) r = e.loopEnd; } return loopEnds[f] = r; };
  function chaseLoops(c, m, row, s) {
    const L = slotOf(row, 'chase'); if (!L.length) return; const pk = musicPick(row), n = Math.sqrt(L.length), p = [m.x, m.y + 1.5, m.z];
    L.forEach((l, i) => { if (l.loop !== true || (pk && pk.mu.file === l.file)) return; const q = s.cl[i];
      if (q) { if (q.v.pn) { q.v.pn.positionX.value = p[0]; q.v.pn.positionY.value = p[1]; q.v.pn.positionZ.value = p[2]; } return; }
      const b = BUF[l.file]; if (!b) return;
      try { const v = mk(c, b, { gain: (l.gain === undefined ? 1 : l.gain) * (SG.chase || 1) / n, at: p, ref: 12 }), le = loopEndOf(l, l.file); v.s.loop = true; if (le && le < b.duration) { v.s.loopStart = 0; v.s.loopEnd = le; } v.s.start(); s.cl[i] = { v };
        note({ t: +MS.now.toFixed(2), ct: +c.currentTime.toFixed(2), monster: m.id, def: m.def.id, slot: 'chase-loop', ids: [l.id], files: [l.file], loopEnd: le || null }); } catch (x) { MS.errs.push(String(x && x.message || x)); } });
  }
  function loopsStop(c, s, secs) {
    if (!s.cl || !s.cl.length) return; const t = c.currentTime, L = s.cl; s.cl = [];
    for (const q of L) { if (!q) continue; try { q.v.g.gain.cancelScheduledValues(t); q.v.g.gain.setTargetAtTime(0, t, secs / 3); q.v.s.stop(t + secs + .4); q.v.s.onended = () => { try { q.v.g.disconnect(); if (q.v.pn) q.v.pn.disconnect(); } catch (x) {} }; } catch (x) {} }
  }
  function change(c, m, row, s, from, to) {
    if (to === 'lurk') { s.catchDone = false; s.beat = false; s.farAt = null; }
    if (to === 'noticed') fire(m, 'notice');
    if (to === 'scare') fire(m, 'scare', { align: true, ref: 14, wait: m.def.screamWait === undefined ? .45 : m.def.screamWait })  ;
    if (to === 'chase') { s.catchDone = false; s.beat = false; s.chaseT0 = MS.now; s.chaseAt = MS.now + rnd(P.chaseGap[0], P.chaseGap[1]); fire(m, 'chase', { ref: 12 }); musicStart(c, m, row, s); }
    if (to === 'caught' && !s.catchDone) { s.catchDone = true; fire(m, 'catch', { align: true, ref: 14, h: 1.2 }); }
    if (from === 'chase' && to !== 'chase') { const fs = to === 'caught' || to === 'turn' ? 1 : P.fall; if (!(to === 'scare' && s.music && s.music.v && early(s.music.mu))) musicStop(c, s, fs);   loopsStop(c, s, fs); }
  }
  function tick(S, dt) {
    const c = AA(); if (!c) return; if (!MS.started) loadTable(); if (!MS.ready) return;
    const a = M.active; if (a && rowOf(a) && rowOf(a).ready) { const L = SND.loops.chase; if (L) { try { L.g.gain.cancelScheduledValues(c.currentTime); L.g.gain.value = 0; L.s.stop(); } catch (x) {} delete SND.loops.chase; MS.killedChase++; } if (ownHeart(rowOf(a)) && SND.loops.heart) { try { SND.loops.heart.s.stop(); } catch (x) {} delete SND.loops.heart; } }
    { const ra = a ? rowOf(a) : null; if (ra && ra !== rowA) { if (rowA) letGo(ra); rowA = ra; } }
    MS.now += dt; const run = c.state === 'running', anyChase = M.list.some(x => x.state === 'chase' || x.state === 'scare' || x.state === 'turn');
    for (const m of M.list) { const row = rowOf(m); if (!row || !m.body) continue; let s = ST.get(m); if (!s) ST.set(m, s = { prev: m.state, farAt: null, nearOn: false, beds: [], nearAt: [], chaseAt: 0, chaseT0: 0, music: null, cl: [], catchDone: false, beat: false });
      const w = where(m), d = Math.hypot(w[0] - S.x, w[2] - S.z);
      if (m === a) { ensureRow(c, row); checkReady(row); } else if (d < 160) ensureFar(c, row);
      if (!run) { if (m.state !== 'chase') { if (s.music && !(s.music.v && musicDue(m, row, s, d, S))) musicStop(c, s, .3); loopsStop(c, s, .3); } s.prev = m.state; continue; }
      if (m.state !== s.prev) { const f = s.prev; s.prev = m.state; change(c, m, row, s, f, m.state); }
      if (m.state === 'turn' && m.turn && m.turn.beat && !s.beat) { s.beat = true; if (!s.catchDone) { s.catchDone = true; fire(m, 'catch', { align: true, ref: 14, h: 1.2 }); } }
      const lurk = m.state === 'lurk';
      if (row.noticePhase && lurk) { if (m.phase !== s.phase) { if (m.phase === row.noticePhase) fire(m, 'notice'); s.phase = m.phase; } }
      if (lurk && !anyChase && d >= P.farR[0] && d <= P.farR[1]) {
        if (s.farAt === null) s.farAt = MS.now + rnd(P.farFirst[0], P.farFirst[1]);
        if (MS.now >= s.farAt && MS.now - lastFar >= P.farMin && have(row, 'far')) { s.farAt = MS.now + rnd(P.farGap[0], P.farGap[1]); lastFar = MS.now; fire(m, 'far', { pos: [w[0], w[1] + 1.5, w[2]], ref: 14, lp: cl(14000 / (1 + d / 12), 600, 14000), k: 1 }); }
      } else if (s.farAt !== null && (!lurk || d < P.farR[0] || d > P.farR[1] + 10)) s.farAt = null;
      nearTick(c, m, row, s, d, lurk && m === a);
      if (s.music && s.music.v && !musicDue(m, row, s, d, S)) musicStop(c, s, m.state === 'caught' || m.state === 'turn' ? 1 : P.fall); else if (!s.music && m.state !== 'chase' && musicDue(m, row, s, d, S)) musicStart(c, m, row, s); if (s.music && s.music.v) partTick(c, m, s, d);
      if (m.state === 'chase') {
        if (!s.music && row.music && musicPick(row)) musicStart(c, m, row, s);
        if (MS.now >= s.chaseAt) { s.chaseAt = MS.now + rnd(P.chaseGap[0], P.chaseGap[1]); fire(m, 'chase', { ref: 12 }); }
        chaseLoops(c, m, row, s); musicTick(c, m, s, d); } }
  }
  const step0 = M.step;
  M.step = function (S, dt) { const r = step0.call(this, S, dt); try { tick(S, dt); } catch (e) { if (MS.errs.length < 40) MS.errs.push(String(e && e.stack || e)); } return r; };
  MS.table = () => MS.json;
  MS.stateOf = m => ST.get(m) || null;
})();
