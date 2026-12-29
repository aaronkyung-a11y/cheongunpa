// ───────────────────────── 12e. 싸움을 따라 움직이는 소리 ─────────────────────────
const EAR = {
  heat: 0, ft: 3, nt: 0, hp: 1, step: -1, won: 0, low: 0, tk: 0,
  // 싸움이 얼마나 뜨거운가(0~1): 연격, 둘레의 적, 총대장, 목숨
  want() { const P = G.P; if (CAM.mode !== 'play' || !P || !G.on) return 0; if (G.over || G.won) return .15; if (G.open) return .3; if (G.intro) return G.intro.ph ? 1 : .5; let h = .14 + Math.min(1, G.combo / 70) * .42 + Math.min(1, (G.nearN || 0) / 13) * .24; if (G.tgt && !isDead(G.tgt)) h += .26; if (G.last_) h = Math.max(h, .84); if (P.busyU || G.cine) h = 1; return Math.min(1, h); },
  tick(dt) {
    const c = AU.ctx; if (!c || !SFX.ready) return; const play = CAM.mode === 'play' && G.P && G.on && !paused, w = this.want(); this.heat += clamp(w - this.heat, -dt * .16, dt * .75); const h = this.heat, t = c.currentTime;
    if ((this.tk -= dt) <= 0) { this.tk = .1; // 음악: 잠잠하면 멀리서 들리듯 어둡고, 뜨거워지면 앞으로 나온다
      const inB = CAM.mode === 'play' && G.on; if (AU.mLP) AU.mLP.frequency.setTargetAtTime(inB ? 1700 * (20000 / 1700) ** smooth(.05, .5, h) : 20000, t, .25); if (MUS.nd) MUS.nd.g.gain.setTargetAtTime(inB ? 2.7 * (.7 + .34 * h) : 2.7, t, .3);
      if (AU.voc) AU.voc.gain.setTargetAtTime(inB && !G.intro && !G.cine && !G.open && !G.lock && !G.over ? .52 : .95, t, .2); const lw = play && (G.last_ || G.over === 1) ? 1 : 0; if (lw !== this.low) { this.low = lw; AU.lowf = lw ? 4200 : 0; AU.muf.frequency.setTargetAtTime(AU.lowf || 20000, t, .3); } this.near(play, t); }
    this.drums(play && AU.mus, t); if (!play) { this.hp = 1; this.won = 0; return; }
    const P = G.P, r = P.hp / P.maxhp; if (this.hp - r > .055 && !G.over) AU.muff(this.hp - r > .12 ? 700 : 1500, .55); this.hp = r; // 크게 맞으면 귀가 먹먹하다
    if (G.won && !this.won) { this.won = 1; SFX.yell(1.2, -.3); SFX.yell(1.1, .4, { at: .5, gap: 0 }); SFX.yell(1, 0, { at: 1.5, gap: 0 }); }
    this.ft -= dt; if (this.ft <= 0) { this.ft = rand(2.2, 5.5); G.S.length > 24 && !G.open && !G.over && this.far(); }
  },
  // 멀리서 벌어지는 다른 싸움
  far() { const pan = rand(-.85, .85), q = rnd(), o = { pan, rev: .8, gap: 0 }; if (q < .34) SFX.play('yell', rand(.16, .3), rand(.86, 1), { ...o, lp: rand(600, 1100) }); else if (q < .66) { const n = 3 + (rnd() * 4 | 0); let a = 0; for (let i = 0; i < n; i++) { SFX.play('metal', rand(.1, .2), rand(.8, 1.15), { ...o, at: a, lp: rand(1300, 2400) }); a += rand(.12, .45); } } else if (q < .86) { const n = 2 + (rnd() * 3 | 0); for (let i = 0; i < n; i++) SFX.play('dai', .3, .82, { ...o, at: i * .62, lp: 420 }); } else if (q < .94) SFX.play('neigh', .16, .9, { ...o, lp: 1300 }); else SFX.play('horn', .16, .86, { ...o, lp: 900 }); },
  // 가까운 불이 타는 소리와 언제나 부는 바람
  loop(k, v, pan, t) { const L = this.L || (this.L = {}); let n = L[k]; if (!n) { if (!AU.loop[k] || v <= 0) return; const c = AU.ctx, s = c.createBufferSource(), g = c.createGain(), p = c.createStereoPanner ? c.createStereoPanner() : c.createGain(); s.buffer = wide(AU.loop[k]); s.loop = true; s.loopEnd = s.buffer.duration - .4; g.gain.value = 0; s.connect(g); g.connect(p); p.connect(AU.master); s.start(0, rnd() * 5); n = L[k] = { g, p }; } n.g.gain.setTargetAtTime(v, t, .35); n.p.pan && n.p.pan.setTargetAtTime(pan, t, .2); },
  near(play, t) {
    let f = null, d = 15; if (play) for (const q of W.fires) { const e = hyp(q[0] - G.P.pos.x, q[2] - G.P.pos.z) - q[3] * 1.5; if (e < d) { d = e; f = q; } } const m = camera.matrixWorld.elements; let pan = 0; if (f) { const dx = f[0] - G.P.pos.x, dz = f[2] - G.P.pos.z, D = hyp(dx, dz) || 1; pan = clamp((dx * m[0] + dz * m[2]) / D, -1, 1) * Math.min(.75, D / 6); }
    this.loop('fire', f && AU.wk !== 'fire' ? .3 * (1 - Math.max(0, d) / 15) ** 1.7 : 0, pan, t); this.loop('wind', CAM.mode === 'play' && AU.wk !== 'wind' ? .05 + .05 * (W.S.wind || 1) : 0, 0, t);
    if (AU.crowd && AU.crowd.pan) { let x = 0, n = 0; if (play) for (const s of G.S) if (s.on && s.hp > 0) { const dx = s.x - G.P.pos.x, dz = s.z - G.P.pos.z, e = hyp(dx, dz); if (e > 1 && e < 40) { x += (dx * m[0] + dz * m[2]) / e; n++; } } AU.crowd.pan.setTargetAtTime(n > 8 ? clamp(x / n * 1.1, -.6, .6) : 0, t, .5); }
  },
  // 싸움이 달아오르면 음악의 박자에 맞춰 큰북이 붙는다
  drums(on, t) {
    const n = MUS.nd, B = n && MBEAT[n.k]; if (!on || !B || B[2] < 1.9 || this.heat < .36 || !AU.fx) { this.step = -1; return; } const [T, p] = B, q = T / 4, a = MLOOP[n.k][0], z = n.t0 + a + p - n.of, nx = Math.ceil((t + .03 - z) / q); if (this.step < nx) this.step = nx;
    while (z + this.step * q < t + .2) { const s = ((this.step % 32) + 32) % 32, i = s % 16, h = this.heat, at = z + this.step * q - t; let k = 0, v = 0; if (i === 0) { k = 'dai'; v = .5; } else if (h > .56 && i === 8) { k = 'dai'; v = .38; } else if (h > .56 && (i === 6 || i === 14)) { k = 'dai4'; v = .3; } else if (h > .76 && (i === 4 || i === 10 || i === 12)) { k = 'dai4'; v = .34; } else if (h > .76 && s > 27) { k = 'dai4'; v = .2 + (s - 27) * .05; } if (k) SFX.play(k, v * (.7 + .5 * h), k === 'dai' ? 1 : 1.02, { at: Math.max(0, at), gap: 0, to: AU.music, rev: .16 }); this.step++; }
  }
};
{ // 군사들이 함께 지르는 소리
  const T = G.take, S = G.stage, M = UI.mile, O = G.kill; G.take = function (b) { const r = T.call(this, b); if (b && b.own === 0) { const m = camera.matrixWorld.elements, dx = b.x - this.P.pos.x, dz = b.z - this.P.pos.z, d = hyp(dx, dz) || 1; SFX.yell(1.05, clamp((dx * m[0] + dz * m[2]) / d, -1, 1) * .5); SFX.play('dai', .7, 1, { gap: 0, rev: .3 }); } return r; };
  G.stage = function (f, d) { SFX.play('dai', .75, .92, { gap: 0, rev: .4 }); SFX.play('dai', .5, 1, { at: .42, gap: 0, rev: .4 }); SFX.play('dai', .7, .9, { at: .66, gap: 0, rev: .4 }); f && f.team === 1 && !UI.quiet && SFX.yell(.7, 0, { at: .9 }); return S.call(this, f, d); };
  UI.mile = function (n) { if (n % 100 === 0) SFX.yell(.75, rand(-.5, .5)); return M.call(this, n); };
}
