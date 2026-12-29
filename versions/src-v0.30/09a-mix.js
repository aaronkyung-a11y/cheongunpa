// ───────────────────────── 09a. 소리 섞기 ─────────────────────────
// 자리(좌우·멀고 가까움), 전장마다 다른 울림, 두 귀로 벌린 대군, 맞을 때 먹먹해지는 귀, 넘치지 않는 마지막 단
AU.gn = {}; AU.nv = 0; AU.li = {};
AU.graph = c => {
  const G_ = v => { const g = c.createGain(); g.gain.value = v; return g; }, K = (t, k, r, a, l) => { const q = c.createDynamicsCompressor(); q.threshold.value = t; q.knee.value = k; q.ratio.value = r; q.attack.value = a; q.release.value = l; return q; }, E = (t, f, g, q) => { const b = c.createBiquadFilter(); b.type = t; b.frequency.value = f; if (g != null) b.gain.value = g; if (q) b.Q.value = q; return b; };
  AU.master = G_(AU.on ? .95 : 0); AU.muf = E('lowpass', 20000, null, .5); const lo = E('peaking', 230, 1.6, .7), pr = E('peaking', 2900, 1.4, .8), lim = K(-3.5, 3, 16, .0015, .09), out = G_(.92), pre = G_(.6); AU.master.connect(pre); pre.connect(AU.muf); AU.muf.connect(lo); lo.connect(pr); pr.connect(lim); lim.connect(out); out.connect(c.destination); AU.out = out;
  AU.sfx = G_(.5); const sc = K(-11, 8, 2.4, .012, .12), sg = G_(1.06); AU.sfx.connect(sc); sc.connect(sg); sg.connect(AU.master);
  AU.music = G_(AU.mus ? .5 : 0); AU.duck = G_(1); AU.mLP = E('lowpass', 20000, null, .3); AU.music.connect(AU.duck); AU.duck.connect(AU.mLP); AU.mLP.connect(AU.master); AU.amb = G_(0); AU.cd = G_(1); AU.amb.connect(AU.cd); AU.cd.connect(AU.master);
  AU.voc = G_(.9); const vc = K(-15, 8, 3, .006, .16); AU.voc.connect(vc); vc.connect(AU.master); // 목소리: 싸우는 동안은 타격보다 한 걸음 뒤, 장면에서는 앞
  AU.rev = c.createConvolver(); AU.rg = G_(.5); AU.rev.connect(AU.rg); AU.rg.connect(AU.master); AU.place('field');
};
// 울림: 들판은 짧고 성기다가 산에 부딪혀 한 번 돌아오고, 협곡은 여러 번 길게, 돌로 둘린 궁궐은 단단하게, 눈밭은 먹먹하게
const PLACE = { field: { T: 1.7, k: 4.6, lp: .3, ec: [[.29, .3], [.47, .17]], g: .5 }, canyon: { T: 3.2, k: 2., lp: .26, ec: [[.24, .5], [.43, .42], [.71, .3], [1.08, .2]], g: .56 }, stone: { T: 2.5, k: 2.7, lp: .5, ec: [[.045, .55], [.083, .42], [.15, .3]], g: .5 }, snow: { T: .9, k: 8.5, lp: .16, ec: [], g: .3 }, wood: { T: 1.3, k: 5.2, lp: .24, ec: [[.05, .3], [.12, .2]], g: .46 }, night: { T: 2.2, k: 3.4, lp: .26, ec: [[.33, .26], [.6, .15]], g: .52 } };
AU.place = k => {
  if (AU.pk === k || !AU.rev) return; AU.pk = k; const c = AU.ctx, p = PLACE[k], R = c.sampleRate, n = p.T * R | 0, ir = c.createBuffer(2, n, R), h = seeded(k.length * 31 + k.charCodeAt(0));
  for (let q = 0; q < 2; q++) { const d = ir.getChannelData(q); let l = 0; for (let i = 0; i < n; i++) { const t = i / R; l += (h() * 2 - 1 - l) * (p.lp * Math.exp(-t * 1.6) + .05); d[i] = l * Math.exp(-t * p.k) * Math.min(1, t / .01) * .9; } for (let e = 0; e < 14; e++) { const i = (.006 + h() ** 1.5 * .07) * R | 0; if (i < n) d[i] += (h() < .5 ? -1 : 1) * .34 * Math.exp(-e * .1); } for (const [t0, a] of p.ec) { const i0 = (t0 * (q ? 1.045 : 1)) * R | 0; let y = 0; for (let i = 0; i < R * .09 && i0 + i < n; i++) { y += (h() * 2 - 1 - y) * p.lp; d[i0 + i] += y * a * Math.sin(Math.PI * i / (R * .09)) * 1.7; } } }
  AU.rev.buffer = ir; AU.rg.gain.value = p.g;
};
// 귀가 먹먹해진다(크게 맞았을 때 잠깐, 목숨이 다해 갈 때 계속)
AU.muff = (f, back = .5) => { if (!AU.muf) return; const t = AU.ctx.currentTime, q = AU.muf.frequency; q.cancelScheduledValues(t); q.setTargetAtTime(f, t, .015); q.setTargetAtTime(AU.lowf || 20000, t + .1, back / 3); };
// 두 귀짜리 소리를 잘라 낸다
const cut2 = (b, a, e) => { const R = b.sampleRate, C_ = b.numberOfChannels, s = []; const i0 = Math.max(0, (a - .012) * R | 0), n = Math.min(b.length - i0, (e - a + .05) * R | 0); let pk = 0; for (let c = 0; c < C_; c++) { const d = b.getChannelData(c).subarray(i0, i0 + n); s.push(d); for (let i = 0; i < n; i += 2) pk = Math.max(pk, Math.abs(d[i])); } let k = 0; while (k < n && s.every(d => Math.abs(d[k]) < pk * .02)) k++; k = Math.max(0, k - 50); const r = AU.ctx.createBuffer(C_, Math.max(1, n - k), R); for (let c = 0; c < C_; c++) r.getChannelData(c).set(s[c].subarray(k)); return r; };
{
  const real = SFX.real, scene_ = SFX.scene, pick_ = (k, L) => { if (L.length < 2) return L[0]; let i = rnd() * L.length | 0; if (i === AU.li[k]) i = (i + 1) % L.length; AU.li[k] = i; return L[i]; }; // 같은 소리가 잇달아 나지 않게
  Object.assign(SFX, {
    async real() {
      const fx = fetchA('a/fx.mp3').then(b => { const B = AU.b, X = {}; for (const k in FXH) X[k] = FXH[k].map(([a, e]) => cut2(b, a, e)); AU.fx = X; }).catch(() => { });
      await real.call(this); await fx; const X = AU.fx, B = AU.b; if (!X) return;
      // 새 묶음을 제자리에. gn은 예전 크기에 맞추는 값
      Object.assign(B, { cut: X.cut, hvy: X.hvy, crit: X.crit, bods: X.fall, swing: X.swL, big: X.swH, metal: X.met, parry: X.blk, boom: X.boom, drum: X.dai.slice(0, 3), dai: X.dai.slice(0, 3), dai4: [X.dai[3]], yell: X.yell }); Object.assign(AU.gn, { cut: 2.1, hvy: 2.8, crit: 2, bods: 1.1, swing: .8, big: 1.25, metal: 1.25, parry: 1.25, boom: 1.2, drum: 1.35, dai: 1.2, dai4: 1.1, yell: 1.5 });
    },
    play(k, vol = 1, rate = 1, o = {}) {
      if (!AU.ctx || !this.ready && !o.f) return; vol *= AU.gn[k] || 1; if (vol < .02) return; const c = AU.ctx, now = c.currentTime, L = AU.last; if (now - (L[k] ?? -9) < (o.gap ?? .03)) return; const b = AU.b[k]; if (!b || AU.nv > 46 && vol < .6) return; L[k] = now;
      let pan = o.pan || 0, lp = o.lp || 0, rv = o.rev || 0; const A = this.cA; if (A && G.P) { const m = camera.matrixWorld.elements, dx = A.pos.x - G.P.pos.x, dz = A.pos.z - G.P.pos.z, d = hyp(dx, dz) || 1; pan = clamp((dx * m[0] + dz * m[2]) / d * Math.min(1, d / 5) * .85, -.85, .85); if (d > 7) { lp = Math.max(900, 15000 * Math.exp(-(d - 7) / 9)); rv += Math.min(.5, (d - 7) * .024); } }
      const s = c.createBufferSource(), g = c.createGain(); s.buffer = Array.isArray(b) ? pick_(k, b) : b; s.playbackRate.value = rate * rand(.95, 1.05); g.gain.value = vol; let n = s; if (lp) { const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = lp; f.Q.value = .4; s.connect(f); n = f; } n.connect(g); if (pan && c.createStereoPanner) { const p = c.createStereoPanner(); p.pan.value = clamp(pan, -.9, .9); g.connect(p); p.connect(o.to || AU.sfx); } else g.connect(o.to || AU.sfx); if (rv) { const r = c.createGain(); r.gain.value = rv; g.connect(r); r.connect(AU.rev); } AU.nv++; s.onended = () => AU.nv--; s.start(now + (o.at || 0));
    },
    hit(p, heavy, metal, cr) { if (cr) return; const pan = p * .7; if (heavy) { this.play('hvy', .95, rand(.95, 1.05), { gap: .05, pan, rev: .1 }); this.dip(.5); } else this.play('cut', .72, rand(.95, 1.08), { gap: .034, pan, rev: .05 }); if (metal) this.play('metal', heavy ? .32 : .2, rand(.86, 1.12), { gap: .06, pan, rev: .16 }); },
    crit(big, brk) { this.play('crit', big ? 1.35 : 1.0, big ? .97 : 1.1, { gap: .08, rev: .34 }); if (brk) this.play('parry', .55, 1.05, { at: .1, gap: .1, rev: .4 }); this.duckM(.1); },
    // 강타마다 음악과 함성이 한순간 물러서 타격이 앞으로 나온다
    dip(v = .6) { if (!AU.duck) return; const t = AU.ctx.currentTime; for (const g of [AU.duck.gain, AU.cd && AU.cd.gain]) if (g) { g.cancelScheduledValues(t); g.setTargetAtTime(v, t, .012); g.setTargetAtTime(1, t + .11, .14); } },
    yell(v = 1, pan = 0, o = {}) { this.play('yell', .8 * v, rand(.94, 1.06), { gap: .5, rev: .35, pan, ...o }); },
    scene(S) { scene_.call(this, S); if (!AU.ctx || !AU.rev || !S) return; AU.place(S.canyon ? 'canyon' : S.court || S.gt === 'stone' ? 'stone' : S.snow ? 'snow' : S.night ? 'night' : S.gt === 'grass' ? 'wood' : 'field'); }
  });
  // 누가 낸 소리인지 안에서 알 수 있게 감싼다: 적장의 북소리는 그쪽에서 들린다
  for (const k of ['swing', 'thrust', 'slam', 'boom', 'wind', 'dash', 'dragon', 'charge', 'roar', 'tiger', 'thunder', 'neigh', 'hoof', 'charm', 'claw', 'bells', 'chain', 'horn', 'water', 'fire']) { const f = SFX[k]; SFX[k] = function (...a) { const A = a.find(x => x && x.pos), was = this.cA; this.cA = A && !A.isP ? A : null; try { return f.apply(this, a); } finally { this.cA = was; } }; }
}
