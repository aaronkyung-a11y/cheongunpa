// ───────────────────────── 11z. 함께 보는 등장 ─────────────────────────
// 둘이 싸울 때도 적장은 제 모습으로 나타난다. 방장이 동작을 고르고 두 화면이 같은 장면을 짧게 본다
const NIN = {
  // 어디서부터 보여 줄까: 걸어오는 앞부분은 건너뛴다
  Q: { drag: 1.5, beckon: 1.05, clash: .86, salute: .5, gaze: 1.35, leap: .26, rest: .1, whirl: .3, guard: .3 }, gap: 9,
  key(f) { const s = f.L.style, no = ['ride', 'rush'], L = (EN_OF[f.id] || '').split(' ').filter(k => EN[k] && EN[k][s] && !no.includes(k)), A = L.length ? L : Object.keys(EN).filter(k => k !== 'h' && EN[k] && EN[k][s] && !no.includes(k) && !['cast', 'laugh', 'gaze', 'dance'].includes(k)), R = this.R || (this.R = []); const k = A.find(q => !R.includes(q)) || A[0]; if (k) { R.push(k); if (R.length > 3) R.shift(); } return k; },
  ok() { const P = G.P, N = G.net, R = N && N.R; return !!R && G.on && !G.open && !G.over && !G.cine && !G.lock && !G.fin && !G.intro && !G.picking && !G.tc && P.st !== 'dead' && R.st !== 'dead' && !P.busyU && !R.busyU && !P.kn && UI.cur === 'hud'; },
  host(f) {
    const N = G.net; if (window.__NOCINE || f.ride || f.capB || G.kind === 'rush' || G.en && !G.en.big || UI.quiet || !this.ok()) return; if (G.time - (N.ni ?? -99) < this.gap) return; const k = this.key(f); if (!k) return; N.ni = G.time;
    f.yaw = f.rig.yaw = Math.atan2(G.P.pos.x + N.R.pos.x - f.pos.x * 2, G.P.pos.z + N.R.pos.z - f.pos.z * 2); const y = f.yaw; for (const s of G.S) { if (!s.on || s.esc === f && hyp(s.x - f.pos.x, s.z - f.pos.z) > 3) continue; const dx = s.x - f.pos.x, dz = s.z - f.pos.z; if (hyp(dx, dz) > 5.6) continue; const a = y + (wrapA(Math.atan2(dx, dz) - y) < 0 ? -1 : 1) * rand(1.3, 1.9), r = rand(5, 8); s.x = f.pos.x + Math.sin(a) * r; s.z = f.pos.z + Math.cos(a) * r; }
    this.go(f, k); Promise.resolve().then(() => { if (G.net) { G.pFoeOut(f); G.pEv(['en', f.nid, k, f2(y)]); } });
  },
  // 두 화면 모두: 동작을 중간부터 시작하고 카메라를 넘긴다
  go(f, k) {
    const e = EN[k] && EN[k][f.L.style]; if (!e) return; const q = this.Q[k] ?? Math.max(0, e.d - 2.5); SLOT.q = SLOT.q.filter(o => o.p !== 3); if (SLOT.c && SLOT.c.p === 3) SLOT.end(1);
    G.intro = { f, t: q, d: e.d - .06, raw: 0, en: e, ta: 1, nt: 1 }; f.en_ = e; f.inv = 99; f.st = 'free'; f.lx = f.pos.x; f.lz = f.pos.z; f.start(e.m); f.mt = q; while (f.fi < e.m.f.length && e.m.f[f.fi][0] < q) f.fi++; sampleMove(e.m, q, f.P, f.P); f.from.set(f.P);
    f.moods(...e.mood.filter((m, i) => m[0] >= q || !(e.mood[i + 1] && e.mood[i + 1][0] <= q)).map(([t, ...r]) => [Math.max(0, t - q), ...r]), [e.d - q - .1, 0]); FX.wipe(); UI.bars(1); UI.foeName(f, e.d - q); G.hide(1); G.P.inv = Math.max(G.P.inv, e.d - q + .7); G.P.buf = null;
  }
};
{
  const st = G.stage, na = G.netA, pi = G.pIn;
  G.stage = function (f, d) { if (!this.net) return st.call(this, f, d); if (!this.guest) NIN.host(f); };
  G.netA = function (f, dt) { const I = this.intro; if (I && I.f === f && I.en) { f.ix = f.iz = 0; f.face = null; const e = I.en; e.tick && e.tick(f, I.t, dt, I); if (I.t + dt * 2 >= I.d && !I.ed) { I.ed = 1; e.end && e.end(f); } return; } if (f.team && f.mv && f.mv.en && f.st === 'move') { const e = f.en_; e && e.end && e.end(f); f.free(); } return na.call(this, f, dt); };
  G.pIn = function (e) { if (e[0] === 'en') { const f = this.net && this.on && this.foes.find(q => q.nid === e[1]); if (f && !isDead(f) && NIN.ok()) { f.yaw = f.rig.yaw = e[3]; NIN.go(f, e[2]); } return; } return pi.call(this, e); };
}
