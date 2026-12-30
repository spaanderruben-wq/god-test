(function () {
  const F = window.FOREST, M = F && F.monsters, K = F && F.monsterKit; if (!M || M.off || !K || !F.smile2) return;
  if (new URLSearchParams(location.search).get('suit') === 'a') { const i = M.list.findIndex(q => q.def.id === 'smile2'); if (i >= 0) M.list.splice(i, 1); return; }
  for (const q of M.list) if (q.def.id === 'suit0') { q.rest = 1e12; for (const s of q.def.spots) s.menu = false; }
  const SM = F.smile2, def = SM.def, SU = M.suit, R = window.SMILE_RIG, BR = F.roads.info.BR, MID = SU.MID, X = M.ctx;
  const G = SM.wave = { from: 42  , least: 16  , near: 5  , rate: .8  , swing: .55  , mf: 229   };
  def.name = 'Tall man'; SM.L.fog = .22;
  def.spots[0].name = 'viaduct — he stands there and waves'; def.spots[0].note = 'walk on to the bridge';
  const rig0 = def.rig, pose0 = def.pose;
  def.pose = function (m) { const p = pose0(m); p.w = m.phase === 'wave' || m.phase === 'fog' ? Math.round(Math.sin((m.wt || 0) * G.rate * 2 * Math.PI) * 24) / 24 : 0; return p; };
  def.rig = function (bd, p, x, y, z, yaw, sc, BM, m) { rig0.apply(this, arguments); if (!p.w) return BM;
    const s = R.pt(BM, 7, bd[7])[1] > R.pt(BM, 8, bd[8])[1] ? 0 : 1, c = R.pt(BM, 5 + s, bd[5 + s]), a = p.w * G.swing, u = Math.sin(yaw), v = Math.cos(yaw), C = Math.cos(a), S = Math.sin(a), D = 1 - C;
    const A = [C + u * u * D, -v * S, u * v * D, v * S, C, -u * S, u * v * D, u * S, C + v * v * D];
    for (const b of [5 + s, 7 + s]) { const o = b * 12, r = [], t = [BM[o + 9] - c[0], BM[o + 10] - c[1], BM[o + 11] - c[2]]; for (let i = 0; i < 9; i++) r[i] = BM[o + i];
      for (let i = 0; i < 3; i++) { for (let j = 0; j < 3; j++) BM[o + i * 3 + j] = A[i * 3] * r[j] + A[i * 3 + 1] * r[3 + j] + A[i * 3 + 2] * r[6 + j]; BM[o + 9 + i] = A[i * 3] * t[0] + A[i * 3 + 1] * t[1] + A[i * 3 + 2] * t[2] + c[i]; } }
    return BM; };
  const away = (m, S, why) => { m.hidden = true; m.phase = 'wait'; m.q2 = null; m.mf = 0; m.fk = 0; m.until = M.t + SM.T.cool; SM.last = Object.assign(SM.last || {}, { why }); K.set(m, S, 'gone', why); };
  def.states.lurk = function (m, S, dt) { const p = SU.P(MID, 0), d = Math.hypot(p[0] - S.x, p[2] - S.z), W = SU.tq(S.x, S.z);
    if (m.phase !== 'wave' && m.phase !== 'fog') { m.hidden = true; m.phase = 'wait'; if (S.dead || Math.abs(W.q) > 8 || W.t < BR[0] - 35 || W.t > BR[1] + 35 || d > G.from || d < G.least) return;
      m.x = p[0]; m.y = p[1]; m.z = p[2]; m.t = MID; m.q = 0; m.yaw = K.bearing(m.x, m.z, S.x, S.z); m.hidden = false; m.phase = 'wave'; m.wt = 0; m.fk = 1; m.mf = G.mf; m.u = 1; m.br = 0; m.gz = [0, -.05]; m.q2 = { seen: 0, off: 0 }; SM.runs++; SM.last = { d: +d.toFixed(1), why: null }; }
    const q = m.q2; m.wt += dt; m.dE = d; if (S.dead || S.fall || !q || d > G.from + 6) return away(m, S, 'you went away');
    m.yaw = K.bearing(m.x, m.z, S.x, S.z); m.br = .5 + .5 * Math.sin(m.wt * 1.45);
    const h = K.height(m), seen = X.onScreen(S, m.x, m.y + h * .9, m.z, 1.1) || X.onScreen(S, m.x, m.y + h * .5, m.z, 1.1);
    if (seen) { q.seen += dt; q.off = 0; } else q.off += dt;
    if (q.seen > 1 && q.off > .4) return away(m, S, 'you looked away');
    if (m.phase === 'wave') { m.fk = Math.max(0, m.fk - dt / 1.5); if (d < G.near) m.phase = 'fog'; }
    else { m.fk += dt / SM.T.fogT; if (m.fk >= 1) away(m, S, 'the fog took him'); } };
})();
