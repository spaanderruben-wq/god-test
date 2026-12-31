(function () {
'use strict';
const $ = i => document.getElementById(i), qs = new URLSearchParams(location.search), DEV = qs.has('dev'), TOUCH = (navigator.maxTouchPoints || 0) > 0, Q = () => window.FOREST_START, G = window.GAME = { state: 'menu', log: [], calm: 40, loadMs: 0, loaded: 0 };
if (qs.has('end')) for (const [k, v] of [['x', 560], ['z', 742], ['yaw', 38], ['nodir', 1]]) if (!qs.has(k)) qs.set(k, v);
window.ERR = []; addEventListener('error', e => { if (ERR.length < 12) { ERR.push(String(e.message)); $('err').textContent = ERR.join('\n'); } });
if (DEV) document.body.classList.add('dev');
let box = false; const mark = s => { G.log.push([s, +(performance.now() / 1000).toFixed(2)]); }, sleep = ms => new Promise(r => setTimeout(r, ms));
window.FOREST_MOON = .04; window.FOREST_STAMINA = { last: 4.5, refill: 1.5 };
window.FOREST = { HOLD: true };
const SRC = ['forest_start_trees', 'forest_start', 'forest_land', 'forest_roads', 'forest_car', 'forest_shrine', 'forest_trees', 'forest_gl', 'forest_audio', 'forest_monsters', 'forest_monster_suit', 'forest_monster_spider', 'forest_monster_kit', 'smile_rig', 'smile_motion_data', 'smile_player', 'smile_face', 'forest_monster_smile_scene', 'forest_monster_looks',
  'forest_monster_tree0', 'forest_monster_chain0', 'forest_monster_bride0', 'forest_monster_witch0', 'forest_monster_bell0', 'forest_monster_antler0', 'forest_monster_horn0', 'forest_monster_drowned0', 'forest_monster_hag0',
  'bighead_move', 'bighead_trees', 'bighead_encounter', 'bighead_kill', 'bighead_light', 'bighead_sound', 'forest_monster_bighead0', 'game_death', 'night_bighead', 'forest_scare_zoom', 'night_hag', 'night_tall', 'forest_monster_sounds', 'forest_solid_data', 'forest_solid', 'forest_movers', 'game_touch', 'forest_main']; if (qs.has('end')) SRC.push('scene_ending_gun', 'scene_ending_foes', 'scene_ending_hell', 'scene_ending_holy', 'scene_ending_win', 'scene_ending');
const add = n => new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'src/' + n + '.js'; s.onload = ok; s.onerror = () => no(new Error('missing ' + s.src)); document.body.appendChild(s); });
const CUT = SRC.indexOf('forest_audio'); let early = null, hurry = false;
function loadLand() { return early || (early = (async () => { const t0 = performance.now(); for (let i = 0; i < CUT; i++) await add(SRC[i]); const F = FOREST; F.startWrap(); F.SLICE = true; const land = F.buildLand(), g = land.job0(); await sleep(0);
  for (let done = false, n = 0; !done; n++) { const t = performance.now(), ms = hurry ? 45 : 7; while (!done && performance.now() - t < ms) done = g.next().done; if (n % 20 === 0) bar(Math.min(.6, n * (hurry ? .003 : .0006))); await sleep(hurry ? 0 : 4); }
  land.version++; F.LAND0 = land; G.landMs = Math.round(performance.now() - t0); mark('land'); })()); }
let loading = null;
const bar = u => { if (window.GATE_BAR) GATE_BAR(u); $('last').querySelector('b').style.width = Math.round(u * 100) + '%'; };
function load() { return loading || (loading = (async () => { const t0 = performance.now(); mark('load');
  Object.defineProperty(document, 'readyState', { configurable: true, get: () => 'loading' });
  try { hurry = G.state === 'join'; await loadLand(); for (let i = CUT; i < SRC.length; i++) { await add(SRC[i]); G.loaded = (i + 1) / SRC.length; bar(Math.max(.6, G.loaded * .95)); if (i > SRC.length - 4) await sleep(150); } }
  finally { delete document.readyState; }
  window.dispatchEvent(new Event('load'));
  const F = FOREST, S = F.state, q = Q(), d = { x: q.x, z: q.z, yaw: q.yaw }; S.hud = DEV;
  for (const k in d) if (qs.has(k)) d[k] = parseFloat(qs.get(k));
  S.x = d.x; S.z = d.z; S.yaw = d.yaw * Math.PI / 180; S.pitch = 0; S.eh = q.eh; S.gy = undefined; S.safe = [S.x, S.z, S.yaw]; S.day = S.flash = false; F.land.buildNow && qs.has('x') && F.land.buildNow(S.x, S.z);
  if (F.monsters) F.monsters.respawn = [S.x, S.z, S.yaw];
  F.START.k = qs.has('x') ? 0 : 1;
  hook(F); F.HOLD = 'draw'; F.HELD = 0;
  while (F.HELD < 6) await sleep(50);
  F.HOLD = G.state === 'film' ? true : 'draw'; bar(1); G.ready = true; G.loadMs = Math.round(performance.now() - t0); mark('loaded'); })().catch(e => { ERR.push(String(e.message || e)); G.failed = true; $('err').style.display = 'block'; $('err').textContent = 'The game could not load: ' + (e.message || e); throw e; })); }
let wantFull = false; function full() { wantFull = true; try { const d = document, e = d.documentElement, f = e.requestFullscreen || e.webkitRequestFullscreen; if (!f || d.fullscreenElement || d.webkitFullscreenElement) return; const turn = () => { try { const o = screen.orientation; if (TOUCH && o && o.lock) { const q = o.lock('landscape'); if (q && q.catch) q.catch(() => {}); } } catch (x) {   } }, p = f.call(e, { navigationUI: 'hide' }); if (p && p.then) p.then(() => { G.full = true; turn(); }, x => { G.full = String(x && x.message || x); }); else turn(); } catch (x) { G.full = String(x && x.message || x); } }
function fit() { const v = window.visualViewport; if (v && v.scale > 1.01) return; const h = v && v.height > innerHeight * .5 ? v.height : innerHeight; if (h > 0) document.documentElement.style.setProperty('--vh', h + 'px'); if (scrollX || scrollY) scrollTo(0, 0); if (box && G.wired) contain(); }
function refit() { fit(); setTimeout(fit, 300); setTimeout(fit, 1000); }
for (const ev of ['resize', 'orientationchange', 'pageshow']) addEventListener(ev, refit); if (window.visualViewport) visualViewport.addEventListener('resize', refit);
const SND = window.SND = { ac: null, hush: null, rainG: null, log: [],
  session() { try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {   } },
  unlock() { SND.session(); try { if (!SND.ac) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return; SND.ac = window.GAME_AC = new C(); } const c = SND.ac, s = c.createBufferSource(); s.buffer = c.createBuffer(1, 1, 22050); s.connect(c.destination); s.start(0); SND.wake(); } catch (e) { SND.log.push(String(e.message || e)); }
    try { if (!SND.hush) { const n = 4000, b = new ArrayBuffer(44 + n * 2), v = new DataView(b), w = (o, t) => { for (let i = 0; i < t.length; i++) v.setUint8(o + i, t.charCodeAt(i)); }; w(0, 'RIFF'); v.setUint32(4, 36 + n * 2, true); w(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, 8000, true); v.setUint32(28, 16000, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); w(36, 'data'); v.setUint32(40, n * 2, true);
      const a = SND.hush = document.createElement('audio'); a.loop = true; a.setAttribute('playsinline', ''); a.src = URL.createObjectURL(new Blob([b], { type: 'audio/wav' })); window.GAME_HUSH = a; } if (SND.hush.paused) { const q = SND.hush.play(); if (q && q.catch) q.catch(() => {}); } } catch (e) {   } },
  wake() { const c = SND.ac || (window.FOREST && FOREST.audio && FOREST.audio.ctxObj); if (!c || document.hidden) return; if (c.state !== 'running') { try { const p = c.resume(); if (p && p.catch) p.catch(() => {}); } catch (e) {   } } if (SND.hush && SND.hush.paused) { const q = SND.hush.play(); if (q && q.catch) q.catch(() => {}); } },
  prep() { if (SND.prepped || !SND.ac || !window.FOREST || !FOREST.audio || FOREST.audio.off) return; SND.prepped = true; const A = FOREST.audio; A.early = true; A.shut = true; try { A.ctx(); } catch (e) { SND.log.push(String(e)); }
    fetch('start/rain_menu.wav').then(r => { if (!r.ok) throw new Error('rain ' + r.status); return r.arrayBuffer(); }).then(b => SND.ac.decodeAudioData(b)).then(b => { SND.rainB = b; if (SND.rainOn) SND.rain(); }).catch(e => SND.log.push(String(e.message || e))); },
  rain() { SND.rainOn = true; if (!SND.rainB || SND.rainG) return; const c = SND.ac, t = c.currentTime, s = c.createBufferSource(), v = SND.rainG = c.createGain(); s.buffer = SND.rainB; s.loop = true; v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(7.5, t + .8); v.gain.setTargetAtTime(0, t + 7, 7); s.connect(v); v.connect(c.destination); s.start(); s.stop(t + 50); },
  open(sec) { SND.prep(); SND.rain(); const A = FOREST.audio; if (A && A.open) A.open(sec); },
  tick(dt) { try { const F = FOREST, A = F.audio; if (F.HOLD && F.state && A && A.ready) A.update(F.state, dt); } catch (e) {   } } };
{ let t0 = -1, n = 0; setInterval(() => { const c = SND.ac || (window.FOREST && FOREST.audio && FOREST.audio.ctxObj); if (!c || G.paused || document.hidden || !/^(join|play)$/.test(G.state)) { n = 0; return; } if (c.state !== 'running') return SND.wake(); if (c.currentTime === t0) { if (++n >= 2) { n = 0; SND.log.push('kick'); try { c.suspend().then(() => c.resume()).catch(() => {}); } catch (e) {   } } } else n = 0; t0 = c.currentTime; }, 1000); }
for (const ev of ['touchend', 'pointerup', 'click', 'keydown']) addEventListener(ev, () => { if (!G.paused && SND.ac) SND.wake(); }, true);
const fr = $('start'); let cw = null, V = null;
function frame() { cw = fr.contentWindow; if (!cw || !cw.document.getElementById('v') || G.wired) return; G.wired = true; V = cw.document.getElementById('v'); mark('menu'); setTimeout(() => loadLand().catch(() => {}), 1200);
  const cover = cw.lay; cw.lay = function () { cover(); if (box) contain(); };
  cw.addEventListener('hollow:start', () => { SND.unlock(); full(); G.state = 'fall'; mark('start'); });
  cw.addEventListener('hollow:landed', () => { if (G.state !== 'fall') return; G.state = 'film'; mark('film'); box = 'all'; contain(1.4); $('skip').classList.add('on'); V.addEventListener('ended', () => over('end')); if (V.paused || V.error) over('no film'); setTimeout(() => load().catch(() => {}), 1500); watch(); tail(); new Image().src = 'intro/last.jpg'; if (innerHeight > innerWidth) hint('Turn your phone sideways', 5000); });
  cw.addEventListener('keydown', e => { if (e.key === 'Escape' && G.state === 'film') over('skip'); }); }
function contain(sec) { const q = cw.document.getElementById('s'), w = q.clientWidth, h = q.clientHeight, s = Math[box === 'fill' ? 'max' : 'min'](w / 16, h / 9), W = cw.document.getElementById('w'); if (!w || !h) return; cw.document.getElementById('s').style.background = '#000';
  if (sec) { W.style.transition = ['left', 'top', 'width', 'height'].map(p => p + ' ' + sec + 's ease-in-out').join(','); W.getBoundingClientRect(); setTimeout(() => { W.style.transition = ''; }, sec * 1000 + 100); }
  Object.assign(W.style, { left: (w - 16 * s) / 2 + 'px', top: (h - 9 * s) / 2 + 'px', width: 16 * s + 'px', height: 9 * s + 'px' }); }
function watch() { let t = -1, n = 0; const iv = setInterval(() => { if (G.state !== 'film') return clearInterval(iv); if (document.hidden) return; if (V.duration && V.currentTime > V.duration - .06) return over('end'); if (V.currentTime === t) { if (++n === 4 && V.paused) { const p = V.play(); if (p) p.catch(() => {}); } if (n > 24) over('stuck'); } else n = 0; t = V.currentTime; }, 500); }
function tail() { const iv = setInterval(() => { if (G.state !== 'film') return clearInterval(iv); const r = V.duration ? V.duration - V.currentTime : 1e9; if (!G.ready) { if (r < 3.2 && box !== 'fill') { box = 'fill'; contain(2.9); } return; } if (r < 14) SND.prep(); if (r < 3.2 && box !== 'fill') { box = 'fill'; contain(2.9); }
  if (r < 1.6) { FOREST.HOLD = 'draw'; if (!G.opened) { G.opened = true; SND.open(3); } SND.tick(.1); } }, 100); }
document.addEventListener('visibilitychange', () => { if (!document.hidden) { refit(); if (!G.paused) SND.wake(); } if (G.state === 'film') { if (document.hidden) V.pause(); else { const p = V.play(); if (p) p.catch(() => {}); } } else if (G.state === 'play' && document.hidden) pause(true); });
$('skip').addEventListener('click', e => { e.stopPropagation(); over('skip'); });
const dropFilm = () => { try { V.pause(); V.removeAttribute('src'); V.load(); } catch (e) {   } fr.remove(); box = false; SND.wake(); };
async function over(why) { if (G.state !== 'film') return; G.state = 'join'; G.why = why; hurry = true; mark('film over: ' + why); { const k = $('skip'); k.blur(); k.style.cssText = 'opacity:0;pointer-events:none'; setTimeout(() => k.remove(), 900); } refit(); SND.wake();
  if (G.ready && V.readyState >= 2 && !V.error && why !== 'no film') { const sec = why === 'end' ? 2.6 : 1.2; if (box !== 'fill') { box = 'fill'; contain(sec * .8); } if (why !== 'end') fadeSound(sec); if (!G.opened) { G.opened = true; SND.open(sec); } return join(fr, sec, dropFilm); }
  const L = $('last'), p = load().catch(() => {}); L.style.transition = 'opacity .7s'; L.style.opacity = 1; fadeSound(.7); await sleep(760);
  if (!G.ready) L.querySelector('i').style.opacity = 1; dropFilm();
  await p; if (G.failed) return; L.querySelector('i').style.opacity = 0; if (!G.opened) { G.opened = true; SND.open(2.5); } await join(L, 2); }
function fadeSound(s) { const v0 = V.volume, t0 = performance.now(), iv = setInterval(() => { const u = Math.min(1, (performance.now() - t0) / 1000 / s); try { V.volume = v0 * (1 - u); } catch (e) {   } if (u >= 1) clearInterval(iv); }, 40); }
async function join(L, sec, done) { const F = FOREST; F.HOLD = 'draw'; F.HELD = 0; while (F.HELD < 3) await sleep(20); if (!SND.ac || qs.has('end')) try { F.audio && F.audio.ctx(); } catch (e) {   }
  fr.style.background = 'none'; L.style.pointerEvents = 'none'; L.style.transition = `opacity ${sec}s ease-in-out`; void L.offsetWidth; L.style.opacity = 0; play(sec); await sleep(sec * 1000 + 60); if (done) done(); else L.remove(); mark('film gone'); }
function play(sec) { const F = FOREST; if (G.state === 'play') return; G.state = 'play'; G.t0 = F.state.t; F.releaseKeys(); F.HOLD = G.warn || window.GATE ? true : false; mark('play'); window.focus();
  setTimeout(() => { F.START.run = true; hint(TOUCH ? 'Left thumb: walk. Push it past the ring to run. Right thumb: look.' : 'W A S D: walk &nbsp; Shift: run &nbsp; Click, then move the mouse: look &nbsp; Esc: pause', 9000); }, (sec || 0) * 1000); }
let hintT = 0; function hint(h, ms) { const e = $('hint'); e.innerHTML = h; e.style.opacity = .85; clearTimeout(hintT); hintT = setTimeout(() => { e.style.opacity = 0; }, ms); }
function hook(F) { const M = F.monsters, S = F.state, step0 = M && M.step, R = F.roads.pieces.find(p => p.name === 'R'); let done = false;
  const road = () => { const Z = F.scene; if (done || !Z || Z.done || S.fall || S.dead || G.state !== 'play') return; const T = S.t - (G.t0 || 0), free = !(M && M.active && M.active.state !== 'lurk'), firm = !F.roads.onDeck, near = Z.nearest(S.x, S.z); G.sceneAt = G.sceneAt || (parseFloat(qs.get('sceneat')) || 10) * 60;
    if (near.d < 130 || T > G.sceneAt - 60) Z.preload(); if (near.d < 48 && firm && (T > 20 || qs.has('x'))) { if (free || near.d < 12) { const q = Z.place(near.p, near.t); done = true; return scene(q, 'near'); } }
    if (T > G.sceneAt - 45) { const q = G.q || (G.q = Z.place(near.p, near.t)), m = Z.spot(q), ok = F.land.covers(m[0], m[1], 150) || F.land.prep(m[0], m[1], 5); if (ok && firm && T > G.sceneAt && (free || T > G.sceneAt + 180)) { done = true; scene(q, 'time'); } } };
  const quiet = () => !done && !(M && M.active && M.active.state !== 'lurk') && !!F.onTarmacNear(S.x, S.z, 110);
  const tick = (S, dt) => { F.startStep(dt); if (F.director && !qs.has('nodir')) F.director.step(S, dt); road(); if (step0 && !quiet() && !(S.t < (G.quietTo || 0)) && !(G.t0 !== undefined && S.t - G.t0 < G.calm && !qs.has('x'))) step0.call(M, S, dt); };
  if (M) M.step = tick; else F.monsters = { step: tick, fx() {}, off: true };
  for (const k of ['cliff_fall', 'exit_reached', 'wreck_deadFriend']) G['at_' + k] = null; F.onHook = (k, h) => { mark('hook ' + k); }; }
function scene(h, why) { mark('road scene: ' + why); G.scene = (G.scene || 0) + 1; const F = FOREST; try { if (F.monsters.list) F.monsters.reset(F.state); } catch (e) { console.warn(e); } F.scene.onEnd = () => { G.quietTo = F.state.t + 30; mark('scene over'); }; F.scene.start(h); }
function pause(on) { if (on === !!G.paused || (on && (G.state !== 'play' || window.GATE))) return; const F = FOREST; if (on) G.was = F.HOLD; G.paused = on; F.releaseKeys(); F.HOLD = on ? true : G.was; $('pause').style.display = on ? 'flex' : 'none'; $('pause').querySelector('small').textContent = TOUCH ? 'tap to go on' : 'click to go on'; try { const a = F.audio && F.audio.ctxObj; if (a) on ? a.suspend() : a.resume(); } catch (e) {   } }
document.addEventListener('pointerlockchange', () => { if (!document.pointerLockElement && G.state === 'play' && !G.lockOff) pause(true); });
$('pause').addEventListener('click', () => { pause(false); if (wantFull) full(); if (!TOUCH) { try { const p = $('c').requestPointerLock(); if (p && p.catch) p.catch(() => {}); } catch (e) {   } } });
addEventListener('keydown', e => { if (e.code === 'Escape' && G.state === 'film') return over('skip'); if (e.code === 'Escape' && G.state === 'play' && FOREST.scene && FOREST.scene.live) { FOREST.scene.skip(); return; } if (e.code === 'Escape' && G.state === 'play') { pause(!G.paused); return; } if (G.paused || (!DEV && ['KeyT', 'KeyN', 'KeyL', 'KeyH'].includes(e.code))) e.stopImmediatePropagation(); }, true);
window.SOUND_ON = SND.session; refit(); G.over = over; G.load = load; G.pause = pause;
if (qs.has('nowarn') || ((qs.has('play') || new URLSearchParams(location.search).has('x')) && !qs.has('end'))) $('warn').remove(); else { G.warn = true; const W = $('warn'), ok = e => { if (e) { e.stopPropagation(); if (e.cancelable) e.preventDefault(); } if (!G.warn) return; G.warn = false; mark('warning read');
    if (qs.has('end')) { SND.unlock(); try { if (window.FOREST && FOREST.audio && FOREST.audio.ctx) FOREST.audio.ctx(); } catch (x) {   } } else { try { if (cw && cw.wake) cw.wake(); } catch (x) {   } try { fr.focus(); } catch (x) {   } }
    if (G.state === 'play') { if (window.GATE) FOREST.HOLD = true; else if (G.paused) G.was = false; else FOREST.HOLD = false; } W.style.opacity = 0; W.style.pointerEvents = 'none'; setTimeout(() => W.remove(), 450); };
  for (const ev of ['touchstart', 'touchmove']) W.addEventListener(ev, e => { e.stopPropagation(); if (e.cancelable) e.preventDefault(); }, { passive: false }); W.addEventListener('touchend', ok, { passive: false }); W.addEventListener('click', ok); addEventListener('keydown', e => { if (G.warn && (e.key === 'Enter' || e.key === ' ')) { e.stopImmediatePropagation(); ok(e); } }, true); try { $('warnb').focus({ preventScroll: true }); } catch (x) {   } }
if (window.GATE) { const g = $('gate'), b = $('go'); window.GATE_BAR = u => { g.querySelector('u').style.width = Math.round(u * 100) + '%'; g.querySelector('em').textContent = u < 1 ? 'Loading ' + Math.round(u * 100) + ' %' : ''; };
  const iv = setInterval(() => { if (G.failed) { clearInterval(iv); g.querySelector('em').textContent = 'It could not load. Pull the page down to try again.'; } if (G.state === 'play') { clearInterval(iv); GATE_BAR(1); b.classList.add('on'); } }, 80);
  const gone = e => { e.stopPropagation(); if (e.cancelable) e.preventDefault(); if (!window.GATE || G.state !== 'play') return; window.GATE = false; SND.unlock(); try { FOREST.audio.ctx(); } catch (x) {   } full(); FOREST.HOLD = false; mark('start'); g.style.opacity = 0; g.style.pointerEvents = 'none'; setTimeout(() => g.remove(), 750); };
  for (const ev of ['touchstart', 'touchmove']) g.addEventListener(ev, e => { e.stopPropagation(); if (e.cancelable) e.preventDefault(); }, { passive: false }); b.addEventListener('touchend', gone, { passive: false }); b.addEventListener('click', gone); }
if (qs.has('play') || qs.has('x')) { fr.remove(); $('last').style.opacity = 1; $('last').querySelector('i').style.opacity = 1; G.state = 'join'; load().then(() => join($('last'), .8)).catch(() => {}); }
else { fr.addEventListener('load', frame); if (fr.contentDocument && fr.contentDocument.readyState === 'complete') frame(); }
})();
