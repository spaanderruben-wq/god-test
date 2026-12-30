(function () {
  const F = window.FOREST = window.FOREST || {}, Q = window.FOREST_START, P = F.START = Object.assign({ k: 0, ease: 18, fog: 2.4, fogC: [.035, .075, .13], moon: 0, amb: .12, vig: .3   }, F.START); if (!Q) return;
  const y = Q.yaw * Math.PI / 180, fx = Math.sin(y), fz = Math.cos(y), W = Q.trunks.map(q => [Q.x + fx * q[0] + fz * q[1], Q.z + fz * q[0] - fx * q[1], q[2]]);
  const inside = (x, z) => { const dx = x - Q.x, dz = z - Q.z, d = Math.hypot(dx, dz); return d < 1.6 || (d < Q.clear && (dx * fx + dz * fz) / d > Math.cos(Q.half * Math.PI / 180)); };
  const crash = () => { const ct = F.roads.crashTree; if (!ct || ct[0] < 100) return []; const q = F.trunkOf(F.TREE_TYPES[13]).c(.75), a = F.roads.cars[0].yaw - .3, c = Math.cos(a), s = Math.sin(a);
    return [[ct[0] - q[0], ct[1] - q[2], 0, 1, 13]].concat([[3.35, 6.5, 2.1, .85, 4], [2.15, -7.3, 4.0, .98, 5], [6.55, -2, 1.2, 1.25, 10], [.55, 11, 5.1, 1.6, 9], [8.25, 2.5, 3.3, .75, 11], [-.45, -14.5, .7, .66, 6], [5.25, 15.5, 2.6, .7, 7]].map(t => [ct[0] + c * t[0] - s * t[1], ct[1] + s * t[0] + c * t[1], t[2], t[3], t[4]])); };
  F.startPlant = function (trees, x0, z0, C) { for (const t of crash()) if (t[0] >= x0 && t[0] < x0 + C && t[1] >= z0 && t[1] < z0 + C) { for (let i = trees.length - 1; i >= 0; i--) if (Math.hypot(trees[i][0] - t[0], trees[i][2] - t[1]) < 1.1) trees.splice(i, 1); trees.push([t[0], 0, t[1], t[2], t[3], t[4], 0, 0, 1]); }
    if (F.moverClear) for (let i = trees.length - 1; i >= 0; i--) if (F.moverClear(trees[i][0], trees[i][2])) trees.splice(i, 1);
    if (F.sceneWood) for (const t of F.sceneWood.plant) if (t[0] >= x0 && t[0] < x0 + C && t[1] >= z0 && t[1] < z0 + C && !trees.some(q => Math.hypot(q[0] - t[0], q[2] - t[1]) < 1)) { const h = F.noise.hash2(t[0] * 9 | 0, t[1] * 9 | 0), r0 = .226, k = Math.max(.45, Math.min(1.1, t[2] / r0)); trees.push([t[0], 0, t[1], h * 6.283, k, 0, .014 * (h - .5), .014 * (.5 - h), Math.max(.6, Math.min(1.5, t[2] / r0 / k))]); }
    if (F.scenePine) { const w = F.scenePine, q = F.trunkOf(F.TREE_TYPES[13]).c(.75), x = w.x - q[0], z = w.z - q[2]; if (x >= x0 && x < x0 + C && z >= z0 && z < z0 + C) trees.push([x, 0, z, 0, 1, 13, 0, 0, 1]); }
    if (x0 > Q.x + 40 || z0 > Q.z + 40 || x0 + C < Q.x - 40 || z0 + C < Q.z - 40) return;
    for (let i = trees.length - 1; i >= 0; i--) if (inside(trees[i][0], trees[i][2])) trees.splice(i, 1);
    W.forEach((w, i) => { if (w[0] < x0 || w[0] >= x0 + C || w[1] < z0 || w[1] >= z0 + C) return; const h = F.noise.hash2(i, 17), h2 = F.noise.hash2(i, 31), ty = w[2] > .2 ? 1 : 0, r0 = ty ? .262 : .226, s = Math.max(.45, Math.min(1.1, w[2] / r0));
      trees.push([w[0], 0, w[1], h * 6.283, s, ty, .012 * (h - .5), .012 * (h2 - .5), Math.max(.6, Math.min(1.5, w[2] / r0 / s))]); }); };
  F.startClear = cl => { if (F.moverClear) for (const L of cl) for (let i = L.length - 5; i >= 0; i -= 5) if (F.moverClear(L[i], L[i + 2])) L.splice(i, 5);
    { const L = cl[7], near = (x, z) => F.roads.pieces.some(p => { if (!p.rep) return false; const dx = x - p.x0, dz = z - p.z0, t = Math.max(0, Math.min(p.L, dx * p.DX + dz * p.DZ)); return Math.hypot(dx - p.DX * t, dz - p.DZ * t) < 27; }); for (let i = L.length - 5; i >= 0; i -= 5) if (near(L[i], L[i + 2])) L.splice(i, 5); }
    for (const ty of [3, 4, 5, 7]) { const L = cl[ty]; for (let i = L.length - 5; i >= 0; i -= 5) if (Math.hypot(L[i] - Q.x, L[i + 2] - Q.z) < 24) L.splice(i, 5); } };
  F.startLook = function (st) { const k = P.k; if (k <= 0) return; st.fogK = (st.fogK || 1) * (1 + (P.fog - 1) * k); { const c = document.getElementById('c'), a = c && c.height ? c.width / c.height : 16 / 9, f = 2 * Math.atan(Math.tan(34.5 * Math.PI / 180) * Math.min(1, 16 / 9 / a)) * 180 / Math.PI; st.fov += (f - 69) * k; }   st.vig = (st.vig === undefined ? .55 : st.vig) * (1 - k) + P.vig * k; };
  F.startWrap = function () { const n0 = F.nightMood; F.nightMood = () => { const m = n0(), k = P.k; if (k <= 0) return m; const mul = (v, q) => v.map((a, i) => a * (1 + ((Array.isArray(q) ? q[i] : q) - 1) * k));
    return Object.assign({}, m, { fogForest: mul(m.fogForest, P.fogC), moon: mul(m.moon, P.moon), amb: mul(m.amb, P.amb), shaft: mul(m.shaft, P.fogC) }); }; };
  F.startStep = dt => { if (P.k > 0 && P.run) { P.u = Math.min(1, (P.u || 0) + dt / P.ease); const u = P.u; P.k = 1 - u * u * (3 - 2 * u); } };
})();
