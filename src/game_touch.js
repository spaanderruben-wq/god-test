(function () {
  const F = window.FOREST, c = document.getElementById('c'); if (!F || !c) return;
  c.addEventListener('webglcontextlost', e => { e.preventDefault(); const S = F.state, G = window.GAME; if (!S || !G || G.state !== 'play' || F.lostGL) return; F.lostGL = true; const d = document.createElement('div'); d.dataset.rec = 'own';
    d.style.cssText = 'position:fixed;left:0;top:0;right:0;bottom:0;z-index:65;background:#000;display:flex;align-items:center;justify-content:center;text-align:center;font:20px/1.7 Palatino,"Palatino Linotype",Georgia,serif;color:#c9d3e0;padding:0 24px;cursor:pointer';
    d.innerHTML = '<div>The picture was lost.<br><span style="font-size:15px;opacity:.7">' + (window.ENDING_ONLY ? 'Tap to start again.' : 'Tap to go on from here.') + '</span></div>'; const go = () => { const q = new URLSearchParams(location.search); q.set('play', '1'); q.set('x', S.x.toFixed(1)); q.set('z', S.z.toFixed(1)); q.set('yaw', (S.yaw * 180 / Math.PI).toFixed(0)); location.href = location.pathname + '?' + q; };
    d.addEventListener('click', go); d.addEventListener('touchend', go); document.body.appendChild(d); });
  if (!(navigator.maxTouchPoints > 0)) return;
  const ring = document.createElement('div'), knob = document.createElement('div'); ring.dataset.rec = knob.dataset.rec = 'own';
  ring.style.cssText = 'position:fixed;left:0;top:0;width:100px;height:100px;margin:-50px 0 0 -50px;border-radius:50%;border:1.5px solid rgba(200,214,232,.2);box-sizing:border-box;pointer-events:none;opacity:0;transition:opacity .25s,border-color .12s;z-index:6;will-change:transform';
  knob.style.cssText = 'position:fixed;left:0;top:0;width:36px;height:36px;margin:-18px 0 0 -18px;border-radius:50%;background:rgba(200,214,232,.13);pointer-events:none;opacity:0;transition:opacity .25s;z-index:6;will-change:transform';
  document.body.appendChild(ring); document.body.appendChild(knob); let iv = 0, run = null; const K = F.stick = { ring, knob, on: false };
  const draw = () => { const t = F.touch && F.touch.move, S = F.state; if (!t || (S && S.dead)) return stop(); const Q = F.STICK || { run: 50 }, r = Q.run; if (ring.style.width !== r * 2 + 'px') { ring.style.width = ring.style.height = r * 2 + 'px'; ring.style.margin = -r + 'px 0 0 ' + -r + 'px'; }
    ring.style.transform = `translate(${t.x0}px,${t.y0}px)`; knob.style.transform = `translate(${t.x}px,${t.y}px)`; if (!K.on) { K.on = true; ring.style.opacity = knob.style.opacity = 1; } const go = !!t.run && !(S && S.gassed); if (go !== run) { run = go; ring.style.borderColor = go ? 'rgba(214,226,240,.55)' : 'rgba(200,214,232,.2)'; } K.at = [t.x0, t.y0, t.x, t.y, r, go]; };
  const stop = () => { if (iv) { clearInterval(iv); iv = 0; } if (K.on) { K.on = false; ring.style.opacity = knob.style.opacity = 0; } run = null; K.at = null; };
  c.addEventListener('touchstart', () => { if (!iv) iv = setInterval(draw, 33); setTimeout(draw, 0); }, { passive: true });
  c.addEventListener('touchend', () => setTimeout(() => { if (!(F.touch && F.touch.move)) stop(); }, 0), { passive: true });
  c.addEventListener('touchcancel', () => { if (F.releaseKeys) F.releaseKeys(); stop(); }, { passive: true });
  K.paint = (g, W, H) => { const a = K.at; if (!a) return; const k = W / innerWidth; g.globalAlpha = 1; g.lineWidth = 1.5 * k; g.strokeStyle = a[5] ? 'rgba(214,226,240,.55)' : 'rgba(200,214,232,.2)'; g.beginPath(); g.arc(a[0] * k, a[1] * k, a[4] * k, 0, 6.2832); g.stroke(); g.fillStyle = 'rgba(200,214,232,.13)'; g.beginPath(); g.arc(a[2] * k, a[3] * k, 18 * k, 0, 6.2832); g.fill(); };
})();
