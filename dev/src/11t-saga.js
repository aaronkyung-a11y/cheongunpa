// ───────────────────────── 11t. 큰 이야기: 장마다의 사건과 새 싸움 방식 ─────────────────────────
// TALE[장] = { both0 둘 다 준비, begin 시작, tick 매 순간, both 둘 다 매 순간, down 적장이 쓰러짐, gate 문이 열림, duel 결전이 벌어짐, pre 총대장 앞의 사건 }
// 사건은 방장이 벌이고(this.tv), 짝의 화면에도 같은 일이 그대로 일어난다
const TALE = {}, WHO = { taoqian: ['도겸', '#d8c8a0'] };
const nearP = (x, z, r) => { const d = q => hyp(q.pos.x - x, q.pos.z - z); return d(G.P) < r || !!G.net && !!G.net.R && d(G.net.R) < r; };
const TV = {
  // 하늘과 빛을 다른 전장의 것으로 바꾼다: 밤이 오고, 불길이 하늘을 물들인다
  mood(k, sec = 2.6) {
    const S = STAGES[k], o = W.S, c = { f: scene.fog.color.clone(), n: scene.fog.near, r: scene.fog.far, s: sun.color.clone(), si: W.sunI, h: hemi.color.clone(), g: hemi.groundColor.clone(), hi: W.hemiI, ri: U.rim.value.clone(), t: post.u.tint.value.clone(), l: post.u.lift.value.clone(), sa: W.sat }, e = { f: C(S.fog), s: C(S.sun[0]), h: C(S.hemi[0]), g: C(S.hemi[1]), ri: C(S.rim), t: new V3(...S.tint).multiplyScalar(S.night ? 1.26 : 1.1), l: new V3(...S.lift) }; const N = W.S = { ...o, sky: S.sky, sg: S.sg, night: S.night, sat: S.sat, fog: S.fog, fogR: S.fogR, sun: S.sun, hemi: S.hemi }; let tx = null, sw = 0; tex(`b/sky_${S.sky}.webp`, 1).then(t => tx = t); if (WX[S.wx] && S.wx !== o.wx) { Weather.set(S.wx); N.wx = S.wx; }
    FX.run(sec, q => { if (W.S !== N) return; const u = cSky.uniforms, w = smooth(0, 1, q); scene.fog.color.lerpColors(c.f, e.f, w); renderer.setClearColor(scene.fog.color); u.f.value.copy(scene.fog.color); scene.fog.near = lerp(c.n, S.fogR[0], w); scene.fog.far = lerp(c.r, S.fogR[1], w); sun.color.lerpColors(c.s, e.s, w); W.sunI = lerp(c.si, S.sun[1], w); hemi.color.lerpColors(c.h, e.h, w); hemi.groundColor.lerpColors(c.g, e.g, w); W.hemiI = lerp(c.hi, S.hemi[2], w); U.rim.value.lerpColors(c.ri, e.ri, w); post.u.tint.value.lerpVectors(c.t, e.t, w); post.u.lift.value.lerpVectors(c.l, e.l, w); W.sat = post.u.sat.value = lerp(c.sa, S.sat, w); if (q > .5 && !sw && tx) { sw = 1; tx.colorSpace = THREE.SRGBColorSpace; u.t.value = tx; u.g.value = S.sg; ENV.make(); } u.on.value = sw ? smooth(.5, .95, q) : smooth(.5, .1, q); }, () => { if (W.S !== N) return; const u = cSky.uniforms; if (!sw && tx) { u.t.value = tx; u.g.value = S.sg; ENV.make(); } u.on.value = 1; });
  },
  // 불타는 자리·독안개: 저마다 제 장수만 셈한다
  zone(x, z, r, t, k = 'fire', d = 9) { this.hz.push({ x, z, r, t, T: t, k, d, q: .5 }); if (k === 'fire') { FX.fire(x, .3, z, 24, r * .7, '#ff6a1a', 1.2, 5); SFX.play('fire', .5 * clamp(1.3 - hyp(x - this.P.pos.x, z - this.P.pos.z) / 34), 1, { gap: .15 }); } },
  // 크게 번지는 불길(다치지 않는 배경)
  blaze(x, z, r) { const e = [x, 1.4, z, r, 1], L = W.bz && W.bz.g === W.g ? W.bz : (W.bz = Object.assign([], { g: W.g })); L.push(e); W.fires.push(e); if (L.length > [10, 16, 24][Q.level]) { const o = L.shift(), i = W.fires.indexOf(o); i >= 0 && W.fires.splice(i, 1); } FX.fire(x, .4, z, 30, r, '#ff6a1a', r, 7); },
  // 땅에서 물이 차오른다
  flood(sec = 6) { const m = W.rise; if (!m) return; m.visible = true; SFX.water(null, 1.8); SFX.play('slam', .8, .6); FX.run(sec, k => { m.position.y = lerp(-1.2, .07, smooth(0, 1, k)); if (rnd() < .5) { const a = rnd() * TAU, R = rand(4, 26); FX.dust(this.P.pos.x + Math.cos(a) * R, this.P.pos.z + Math.sin(a) * R, 4, 1.4, 4, '#8fa0ac', .8); } }, () => { m.position.y = .07; W.wet = () => 1; }); U.wet.value = 1; for (let i = 1; i < 4; i++) FX.after(i * 1.1, () => SFX.water(null, 1.3)); },
  // 벼랑에서 바위가 떨어진다
  rock(x, z, T = 1.3, r = 2.5) {
    const L = TV.L || (TV.L = []); let o = L.find(o => !o.on); if (!o) { if (L.length > 9 || !PROP.has('rock')) return; const m = propMat('rock'); PROP.tex('rock').then(t => { if (t) { m.map = t; m.needsUpdate = true; } }); o = { m: new THREE.Mesh(PROP.g.rock.geo, m) }; o.m.castShadow = true; L.push(o); } o.on = 1; const s = r * .62; o.m.scale.setScalar(s); scene.add(o.m); Tele.circ(x, z, r, T, null, null, { f: { pos: { x, y: 0, z: z - 10 } } }); const ax = rand(-1, 1); FX.run(T, k => { const f = clamp((k - .35) / .65), y = lerp(26, 0, f * f); o.m.visible = k > .35; o.m.position.set(x + (1 - f) * ax * 8, y, z); o.m.rotation.set(f * 7, ax * 3, f * 4); }, () => {
      if (!this.on) { o.on = 0; o.m.removeFromParent(); return; } o.m.position.y = -.1; FX.quake(x, z, r * 1.2, '#b0a08a', { rocks: 14 }); FX.dust(x, z, 34, r * .6, 8); SFX.slam(1.5); this.shake(.7 * clamp(1.4 - hyp(x - this.P.pos.x, z - this.P.pos.z) / 30)); if (hyp(this.P.pos.x - x, this.P.pos.z - z) < r + .3) this.hitP(null, 34, rnd() * TAU, { heavy: 1, k: 7, u: 6, by: '굴러떨어진 바위', kd: 'sig', th: 1 }); if (!this.guest) { this.wash(s => hyp(s.x - x, s.z - z) < r + 1.2, { x, z, k: 9, u: 7 }); for (const f of this.foes) if (!isDead(f) && hyp(f.pos.x - x, f.pos.z - z) < r + .5) f.hurt(f.maxhp * .05 + 40, rnd() * TAU, { k: 6, u: 6, st: 1, pz: 4, heavy: 1 }); } FX.after(3.5, () => FX.run(1.2, k => o.m.position.y = -.1 - k * r * 1.4, () => { o.on = 0; o.m.removeFromParent(); }));
    });
  },
  // 아군의 화살비: 적만 맞는다
  volley(x, z, R, T = 1.2, n = 46) { SFX.play('bow', .9, .7); SFX.play('bow', .8, .85); FX.after(T - .45, () => SFX.play('arrows', 1, .95, { rev: .3 })); FX.after(T - .3, () => { let q = 0; FX.run(.55, k => { while (q < k * n) { q++; const a = rnd() * TAU, r = Math.sqrt(rnd()) * R; Shots.fly(x + Math.cos(a) * r, 15, z + Math.sin(a) * r + 9, 0, -15 / .3, -9 / .3, .3, { L: 1.6, s: 1.4, land: (u, v) => FX.dust(u, v, 1, .2, 2) }); } }); }); if (this.guest) return; FX.after(T, () => { if (!this.on || this.over) return; this.wash(s => hyp(s.x - x, s.z - z) < R, { x, z: z + 20, k: 4, u: 3.5 }); for (const f of this.foes) if (!isDead(f) && hyp(f.pos.x - x, f.pos.z - z) < R) f.hurt(f.maxhp * .06 + 20, 0, { k: 2, u: 0, st: .6, pz: 2 }); }); },
  dust(x, z, n = 30, r = 2) { FX.dust(x, z, n, r, 7); },
  // 부르짖음: 고리 셋이 다리 너머로 번진다
  roar(x, z, n) { SFX.tiger(this.P); SFX.gong(1.1); SFX.boom(1.4); this.shake(1.2); this.flash = .8; for (let i = 0; i < 4; i++) FX.after(i * .13, () => FX.ring(x, .6, z, 14 + i * 9 + n * 4, { c: i % 2 ? '#e8c8a0' : '#b02a1a', c2: '#fff0dc', d: .9, y1: 2.4, w: 2 })); FX.quake(x, z, 9, '#c04a2a', { rocks: 20 }); FX.dust(x, z - 6, 60, 6, 11); },
  // 산 위의 깃발
  sign(k) { const q = W.sign; if (!q) return; q.w.visible = !k; q.r.visible = !!k; if (k) { SFX.gong(1); SFX.horn(null, 1.1); for (let i = 0; i < 5; i++) SFX.drum(1, i * .17); FX.ring(q.x, 9, q.z, 9, { c: '#c01a10', c2: '#ffd0a0', d: .8, w: 1.4 }); } },
  // 성벽의 깃발이 바뀐다
  wallF(k) { if (!W.wf) return; const s = k ? this.foe : this.ally, m = flagMat(s.col, FCH[s.id]); W.wf.forEach(f => f.material = m); SFX.play('ram', .8, .6); SFX.slam(1.2); },
  // 승부를 가르지 않고 끝나는 싸움
  truce(id) {
    if (this.over) return; const f = this.foes.find(f => this.net ? f.nid === id : f.boss && !isDead(f)), T = this.cp.trc || ['승부가 나지 않았다', '和']; if (f) { DU.clear(f); if (f.ride) f.unhorse(); f.free(); f.next = null; f.inv = 99; f.kn = 1; f.gd = f.op = 0; f.hp = Math.max(f.hp, f.maxhp * .04); f.ai.t = 99; } DU.end(); this.fin = null; this.over = 2; this.cs_ = null; this.oT = 0; this.slow = 0; this.final = 1; this.hs = .22; MUS.stop(); UI.bars(1); SFX.gong(1.1); SFX.boom(1); UI.big(T[0], T[1]);
  },
  // 물러나는 적장
  gone(id) { const f = this.foes.find(f => this.net ? f.nid === id : f.id === id); if (!f) return; FX.dust(f.pos.x, f.pos.z, 40, 1.4, 6); f.st = 'gone'; f.rig.group.visible = false; f.tag && f.tag.remove(); f.tr.forEach(t => t.m.visible = false); this.foes = this.foes.filter(o => o !== f); this.dead = (this.dead || []).concat(f); if (this.tgt === f) this.tgt = null; SFX.neigh(null); },
  buff(rage, heal) { const P = this.P; if (P.st === 'dead') return; if (rage) P.buff.rage = Math.max(P.buff.rage, rage); P.gauge = 100; P.hp = Math.min(P.maxhp, P.hp + P.maxhp * heal); },
  wind(v) { U.wind.value = v; SFX.wind(1.6); },
  mus(k) { MUS.play(k); }
};
{ const o = Actor.prototype.hurt; Actor.prototype.hurt = function (d, dir, q) { if (this.flr && !G.guest) d = Math.min(d, Math.max(0, this.hp - this.maxhp * this.flr)); return o.call(this, d, dir, q); }; }
Object.assign(G, {
  talk_(ev, ...a) { const T = this.ch && TALE[this.ch.id]; if (ev === 'begin') { this.talk_('both0'); if (this.guest) return false; } if (!T || !T[ev] || this.guest && ev !== 'both' && ev !== 'both0') return false; return T[ev].apply(this, a) !== false; },
  // 보이는 일을 두 화면에 함께 벌인다
  tv(n, ...a) { TV[n].apply(this, a); if (this.net && !this.guest) this.pEv(['tv', n, ...a.map(v => typeof v === 'number' ? f2(v) : v)]); },
  at_(t, fn) { if (this.hold_) { this.hold_.push([t, fn]); return; } FX.after(t, () => { if (this.on && !this.over) this.wx_(fn); }); },
  kos_() { return this.ko + (this.net && this.net.R ? this.net.R.ko || 0 : 0); }, // 둘이 벤 수
  once_(k) { if (this.evd[k]) return false; this.evd[k] = 1; return true; },
  gset(x, z, tag) { this.gl = x == null ? null : { x, z, own: 1, tag }; },
  // 조연의 말: n_장.mp3 의 여덟째 줄부터
  sayN(i, L, t) { const f = 'n_' + this.ch.id, d = (VOX[f] || [])[i]; UI.line(L.ko, t[0], (d ? d[1] : 2) + .7, t[1], L.tint); VO.clip(f, i, { rev: .5, rt: L.id ? VO.rate(L.id) : 1 }); },
  sayF(k, at = 0) { const F = this.ch && this.ch.foe, i = F ? F.findIndex(q => q[0] === k) : -1; if (i < 0 || this.evd['sx' + k] || this.cp.nf && this.cp.nf.includes(k)) return false; const id = k.replace(/\d$/, ''), W_ = WHO[id], L = W_ ? { ko: W_[0], tint: W_[1] } : LOOK(id); LATER(at, () => { if (this.on) this.sayN(8 + i, L, F[i].slice(1)); }); return true; },
  sayX(k, at = 0) { const F = this.ch.foe, i = F.findIndex(q => q[0] === k); if (i < 0) return; this.evd['sx' + k] = 1; const id = k.replace(/\d$/, ''), W_ = WHO[id], L = W_ ? { ko: W_[0], tint: W_[1] } : LOOK(id), go = () => { if (!this.on) return; this.sayN(8 + i, L, F[i].slice(1)); if (this.net && !this.guest) this.pEv(['nx', 8 + i, W_ ? W_[0] : id, F[i][1], F[i][2], L.tint]); }; at ? FX.after(at, go) : go(); },
  // 달려오는 우리 장수(둘이 할 때는 병사만 온다)
  join_(id, t) { if (this.net) { const q = CAM.yaw + PI; this.squad(0, this.P.pos.x + Math.sin(q) * 12, this.P.pos.z + Math.cos(q) * 12, 14, { r: 4, hur: 1, ban: 1 }); UI.big(`${LOOK(id).ko}의 군사가 왔다`, '援'); SFX.horn(null, .9); } else this.mateJoin(id); t && this.at_(1.4, () => UI.toast(t)); },
  // 한꺼번에 쓸려 나간다
  wash(fn, o = {}) { let n = 0; for (const s of this.S) if (s.on && s.hp > 0 && s.team === 1 && s.st !== 'air' && (!o.max || n < o.max) && fn(s)) { n++; this.hitS(s, 1e4, o.dir != null ? o.dir + rand(-.4, .4) : Math.atan2(s.x - (o.x ?? this.P.pos.x), s.z - (o.z ?? this.P.pos.z)), (o.k || 7) * rand(.7, 1.2), (o.u || 5) * rand(.8, 1.2), 0, this.P); } return n; },
  // 겁에 질려 북쪽으로 달아난다
  rout(fn, z = -66) { for (const s of this.S) if (s.on && s.hp > 0 && s.team === 1 && s.k !== 'cav' && fn(s)) { s.atk = 0; s.tg = null; s.esc = null; s.ord = null; s.run = 1; s.gx = s.x + rand(-6, 6); s.gz = z; s.rt_ = 1; } },
  truce(f) { if (this.talk_('trc', f)) return; this.talk_('end'); this.tv('truce', this.net && f ? f.nid : 0); const id = this.ch.id; if (this.cp.trr) { this.tell(2, 1.2); this.sayX(this.cp.trs, 5.6); return id; } if (this.cp.trs) this.sayX(this.cp.trs, 1.2); this.evd.t2 ? 0 : this.tell(2, this.cp.trs ? 4 : 1.8); return id; },
  both8(dt) {
    const P = this.P; if (this.hz) for (let i = this.hz.length - 1; i >= 0; i--) { const h = this.hz[i], D = hyp(P.pos.x - h.x, P.pos.z - h.z); h.t -= dt; if (h.t <= 0) { this.hz.splice(i, 1); continue; } if (D < 46) { const n = h.r * h.r * (h.k === 'fire' ? .5 : .16) * dt * 10; if (rnd() < n - (n | 0)) h.e = 1; for (let q = 0; q < (n | 0) + (h.e || 0); q++) { const a = rnd() * TAU, r = Math.sqrt(rnd()) * h.r, x = h.x + Math.cos(a) * r, z = h.z + Math.sin(a) * r; h.k === 'fire' ? FX.fire(x, .1, z, 1, .3, '#ff6a1a', .95, 3.4) : Parts.one(x, rand(.3, 1.6), z, rand(-.5, .5), rand(.1, .5), rand(-.5, .5), 7, rand(1.3, 2.3), rand(1.6, 2.8), col(rnd() < .5 ? '#3e5a24' : '#6a7a2a'), 0, .3); } h.e = 0; } if (D < h.r && P.st !== 'dead' && !this.intro && !this.cine) { h.q -= dt; if (h.q <= 0) { h.q = .55; this.hitP(null, h.d, rnd() * TAU, { k: 1, by: h.k === 'fire' ? '번지는 불길' : '독안개', kd: 'sig' }); } } if (!this.guest && h.k === 'fire' && rnd() < dt * 3) for (const s of this.S) if (s.on && s.hp > 0 && hyp(s.x - h.x, s.z - h.z) < h.r && rnd() < .3) this.hitS(s, 14, rnd() * TAU, 3, 3, 0, null); }
    this.talk_('both', dt);
  }
});
// 새 장들의 첫머리 준비물: 결전·일기토로 바뀌는 하늘을 미리 받는다
const skies = q => q && CHP[q.id].sk ? CHP[q.id].sk.map(k => skyT(k)) : [];
// 끌어들이기: 달아나는 척 물러서며 적장을 골짜기 끝까지 데려간다
const lure = o => ({
  // 물러선 자리마다 아홉 숨을 버텨야 적장이 속는다
  begin() { const M = this.max; this.mk = 0; this.ph_ = 0; this.wn = [.46, .13]; const f = this.tgt = this.officer_(o.id, 0, this.P.pos.z - 24); f.flr = .55; f.maxhp = f.hp = f.maxhp * 1.5; this.squad(1, 0, this.P.pos.z - 26, Math.round(M * .26), { r: 11 }); this.squad(0, 0, this.P.pos.z + 6, Math.round(M * .12), { r: 6, yaw: PI, ban: 2 }); this.gset(...o.mk[0], '여기까지 물러서라'); UI.mission(`${LOOK(o.id).ko}의 앞에서 물러서며 끌어들여라`); this.at_(3.2, () => this.sayX(o.id)); },
  tick(raw, dt) {
    const f = this.tgt, P = this.lead().pos; if (this.ph_ !== 0 || !f) return; const m = o.mk[this.mk], nm = LOOK(o.id).ko, D = hyp(P.x - f.pos.x, P.z - f.pos.z);
    if (this.hq > 0) { const n = hyp(P.x - m[0], P.z - m[1]) < 13; if (n) this.hq -= raw; this.hud = n ? `싸우는 척 버텨라 ${Math.ceil(this.hq)}` : '깃발 곁으로 돌아가 버텨라'; if (this.hq <= 0) { this.mk++; this.gset(...o.mk[this.mk], '더 물러서라'); UI.toast(o.t[this.mk - 1]); SFX.gong(.5); } return; }
    this.hud = `${nm}까지 ${Math.round(D)}걸음 · 물러선 곳 ${this.mk} / ${o.mk.length}`; if (D > 38 && (this.lT = (this.lT || 0) - raw) <= 0) { this.lT = 6; UI.toast(`너무 멀다. ${nm}${josa(nm) === '을' ? '이' : '가'} 의심한다`); }
    if (hyp(P.x - m[0], P.z - m[1]) > 9 && P.z < m[1] + 2 || D > 34) return; if (this.mk < o.mk.length - 1) { this.hq = 9; this.gset(...m, '버텨라'); UI.toast('여기서 싸우는 척 버텨라'); SFX.horn(null, .7); this.squad(1, 0, clamp(P.z - 26, -56, 40), Math.round(this.max * .2), { r: 10, hur: 1 }); if (this.mk === 1) this.squad(1, rand(-20, 20), P.z - 24, 6, { r: 4, kind: 'cav' }); } else { this.ph_ = 1; this.gset(null); this.hud = ''; o.go.call(this, f); }
  }, ...o.x
});
Object.assign(CHP, {
  s01: { A: 'shu', b: [1, 1], off: ['yujin', 'caohong', 'lidian'], boss: 'caoren', pal: ['zhangfei', 'guanyu'], more: ['zhaoyun'], gates: [[0, 24, '첫째 목책', 0, 46], [-9, -4, '둘째 목책', 0, 64], [6, -32, '성문 앞 목책', 0, 74]], gl: '목책', bd: 5, rec: 5, song: 'march', w: '세 겹 목책을 뚫고 서주 성문으로 가라' },
  s02: { A: 'shu', b: [.95, 1], off: ['kongxiu', 'hanfu', 'bianxi', 'wangzhi', 'qinqi'], boss: 'xiahou', more: ['mengtan'], gates: [[0, 38, '동령관', '東嶺關', 18], [8, 17, '낙양관', '洛陽關', 26], [-8, -4, '사수관', '沂水關', 30], [7, -25, '형양관', '滎陽關', 34], [0, -45, '황하 나루', '滑州渡', 34]], gl: '관문', bd: 1.5, ride: 1, trc: ['장료가 승상의 영을 들고 달려왔다', '放行'], trs: 'zhangliao', sk: ['changan'], rec: 10, w: '다섯 관문을 지나 유비에게 가라' },
  s03: { A: 'shu', b: [1, 1], k: 'tale', at: [0, -16, PI], off: ['lidian', 'yujin'], tgt: 'xiahou', boss: 'xiahou', pal: 'zhaoyun', more: ['guanyu', 'zhangfei'], sk: ['wancheng'], song: 'hulao', l0: 0, rec: 11, w: '하후돈을 좁은 길 끝까지 끌어들여 불태워라' },
  s04: { A: 'shu', b: [.85, 1], k: 'tale', at: [0, 9, PI], off: ['wenpin', 'caohong'], boss: 'xuchu', ride: 0, nocav: 1, st: { ko: '장판교', han: '長坂橋', say: ['물가에 백성의 울음이 가득하다.', '다리 위에는, 단 한 사람.'], goal: '다리를 지켜라' }, rec: 12, w: '백성이 강을 건널 때까지 다리를 지켜라' },
  s05: { A: 'cs', b: [.8, 1], k: 'tale', at: [0, -34, 0], off: [], tgt: 'guanyu', boss: 'hanxuan', more: ['weiyan'], rec: 13, w: '관우와 겨루어라' },
  s06: { A: 'shu', b: [1, 1], k: 'tale', at: [0, -30, 0], off: ['madai'], boss: 'machao', pal: 'weiyan', trc: ['유비가 두 장수를 거두었다', '收兵'], trs: 'liubei', sk: ['ruxu'], rec: 16, w: '마초와 밤새 겨루어라' },
  s07: { A: 'shu', b: [1, 1], k: 'tale', at: [0, 44, PI], off: ['guohuai'], tgt: 'xiahouyuan', boss: 'zhanghe', pal: 'weiyan', rec: 18, w: '붉은 깃발이 오르면 하후연을 쳐라' },
  s08: { A: 'shu', b: [1.3, 1.02], k: 'tale', wk: 'hold', at: [0, 8, PI], off: ['jiaobing', 'murong', 'xuhuang'], boss: 'zhanghe', more: ['huangzhong'], l0: 0, rec: 18, w: '황충을 구하고, 빈 영채로 대군을 물리쳐라' },
  s09: { A: 'shu', b: [1.2, 1], off: ['dongheng', 'dongchao', 'chenghe'], boss: 'pangde', pal: ['guanping', 'zhoucang'], more: ['yujin'], rec: 19, w: '세 둑을 빼앗고 칠군을 물에 잠기게 하라' },
  s10: { A: 'shu', b: [1.1, 1.05], off: ['handang', 'dingfeng', 'xusheng'], boss: 'luxun', pal: ['guanxing', 'zhangbaoj'], more: ['zhaoyun'], gates: [[0, 22, '첫째 불길', 0, 74], [9, -8, '둘째 불길', 0, 96], [-8, -38, '마지막 불길', 0, 110]], gl: '불길', rec: 21, w: '불타는 영채를 뚫고 백제성으로 가라' },
  s11: { A: 'shu', b: [1, 1], k: 'tale', at: [0, 40, PI], off: ['dongtuna', 'mulu', 'wutugu'], boss: 'menghuo', pal: ['zhaoyun', 'weiyan'], l0: 0, trc: ['맹획이 스스로 무릎을 꿇었다', '心服'], trs: 'menghuo2', dn: { menghuo: ['맹획을 사로잡았다', '擒'] }, rec: 21, w: '맹획을 일곱 번 사로잡아 마음을 얻어라' },
  s12: { A: 'wei', b: [1, 1], off: ['gaoxiang', 'zhangyi', 'guanxing'], boss: 'zhaoyun', pal: 'liangxu', bd: 1, trc: ['돌아갈 성이 없다', '歸漢'], trs: 'zhuge', rec: 22, w: '촉군의 진을 깨고 조운과 겨루어라' },
  s13: { A: 'shu', b: [1.9, 1.15], k: 'tale', at: [0, -22, PI], off: ['guohuai', 'daling'], tgt: 'zhanghe', boss: 'zhanghe', pal: ['weiyan', 'wangping'], rec: 23, w: '장합을 목문도 끝까지 끌어들여라' },
  s14: { A: 'shu', b: [1, 1], k: 'tale', at: [0, 34, PI], off: ['wangjing', 'chentai'], boss: 'dengai', pal: ['xiahouba', 'zhangyi'], trc: ['등애가 군사를 물렸다', '大捷'], trs: 'dengai', rec: 25, w: '강을 등지고 버텨 위군을 깨뜨려라' }
});
ENDT.push(...CHS.filter(c => c.say).map(c => c.id));
Object.assign(TALE, {
  // ── 서주: 목책 셋을 뚫으면 성문이 열린다 ──
  s01: {
    tick() { if (this.time > 7 && this.once_('a')) this.sayX('yujin'); },
    gate(i) { if (i === 1) this.at_(2.5, () => this.join_('zhaoyun', '공손찬에게 빌린 군사 이천이 닿았다')); if (i === 2) this.at_(1.5, () => UI.toast('성벽 위의 사람들이 유비의 깃발을 보았다')); if (i === 3) { this.at_(1.6, () => { UI.big('성문이 열렸다', '開城'); SFX.play('ram', .9, .7); SFX.slam(1.4); this.sayX('taoqian', .3); this.squad(0, 0, -57, Math.round(this.max * .18), { r: 7, yaw: 0, ban: 3, hur: 1 }); }); this.tell(1, 5); } }
  },
  // ── 다섯 관문 ──
  s02: {
    both0() { this.crt = { z: 58, x: 3 }; },
    // 두 형수의 수레가 뒤를 따른다
    both(dt) { const c = this.crt, g = W.gates[this.gi], P = this.P.pos; if (!c || !W.g) return; if (!c.m && PROP.has('cart')) { const m = propMat('cart'); PROP.tex('cart').then(t => { if (t) { m.map = t; m.needsUpdate = true; } }); c.m = new THREE.Mesh(PROP.g.cart.geo, m); c.m.geometry.keep = 1; c.m.castShadow = true; W.g.add(c.m); } const pv = W.gates[this.gi - 1], tz = this.bossOut ? 8 : pv ? pv.z + 7 : 57, tx = (pv ? pv.x : 0) + 1, d = tz - c.z, v = Math.abs(d) < .3 ? 0 : Math.sign(d) * Math.min(4, Math.abs(d)); c.z += v * dt; c.x += clamp(tx - c.x, -1.6 * dt, 1.6 * dt); c.w = (c.w || 0) + Math.abs(v) * dt * 2.6; if (c.m) { c.m.position.set(c.x, Math.abs(Math.sin(c.w)) * .03, c.z + 2.6); c.m.rotation.y = PI / 2; } c.v = v; },
    tick(raw) {
      if (this.time > 5 && this.once_('q')) UI.toast('두 형수의 수레가 뒤를 따른다'); if (this.gi === 2 && this.need < 20 && this.once_('am')) { UI.big('매복이다', '伏'); UI.toast('절 안에 도부수 이백이 숨어 있었다'); SFX.gong(1); const P = this.lead().pos; for (const a of [0, 2.1, 4.2]) this.squad(1, clamp(P.x + Math.sin(a) * 9, -40, 40), P.z + Math.cos(a) * 9, 9, { r: 3, kind: 'sword' }); }
      if (this.gi === 3 && this.once_('nt')) { this.tv('mood', 'changan'); this.tv('mus', 'palace'); } if (this.gi === 3 && this.need < 24 && this.once_('fi')) { UI.big('객사에 불이 붙었다', '火'); UI.toast('왕식이 한밤에 불을 놓았다. 불길을 피해라'); SFX.fire(null, 1.5); const P = this.lead().pos; for (let i = 0; i < 7; i++) this.at_(i * .5, () => { const a = i * 2.4, r = 5 + i % 3 * 3.4; this.tv('zone', clamp(P.x + Math.sin(a) * r, -40, 40), clamp(P.z + Math.cos(a) * r, -40, 10), 2.8, 15, 'fire', 8); }); }
    },
    gate(i) { if (i === 1) this.at_(1, () => this.tell(1)); if (i === 2 && !this.net) this.at_(1.6, () => UI.toast('한복의 화살이 왼팔에 박혔다. 관우는 이로 뽑아 던졌다')); if (i === 4) this.at_(.4, () => { this.tv('mood', 'wuguan', 4); this.tv('mus', 'march'); UI.toast('날이 밝는다. 강이 보인다'); }); },
    down(A) { if (A.id === 'hanfu' && this.once_('mt')) { const g = this.gOff; const f = this.officer('mengtan', A.pos.x + 4, A.pos.z - 5, 0, 6); if (g === A) this.gOff = f; this.evd.hold2 = 1; } }
  },
  // ── 박망파 ──
  s03: lure({
    id: 'xiahou', mk: [[0, 6], [0, 26], [0, 46]], t: ['하후돈이 웃으며 쫓아온다. 더 물러서라', '길이 좁아지고 갈대가 깊어진다. 조금만 더'],
    go(f) {
      this.tell(1); this.at_(2.2, () => { UI.big('박망의 갈대가 타오른다', '火攻'); this.tv('mood', 'wancheng', 1.6); this.tv('wind', 2.8); SFX.fire(null, 2); SFX.horn(null, 1.1); for (let i = 0; i < 5; i++) SFX.drum(1, i * .16); this.sayX('lidian', 1.4); let z0 = this.lead().pos.z - 9; for (let i = 0; i < 9; i++) this.at_(i * .42, () => { const z = z0 - i * 8; for (const x of [-26, -13, 0, 13, 26]) if (rnd() < .82) this.tv('blaze', x + rand(-4, 4), z + rand(-3, 3), rand(1.2, 2.2)); this.shake(.5); this.wash(s => s.z < z + 7 && s.z > z - 7, { x: 0, z: z + 14, k: 9, u: 6 }); }); });
      this.at_(6.4, () => { this.tv('gone', this.net ? f.nid : 'xiahou'); this.wn = [.36, .24]; UI.big('하후돈이 불길 속으로 달아났다', '敗走'); this.bonus += 200; if (!this.net) { this.join_('guanyu'); this.at_(1.6, () => this.mateJoin('zhangfei')); } UI.mission('살아남은 적장을 베어라'); this.gset(0, -10, '불타는 길'); });
      this.at_(9.5, () => { this.ph_ = 2; while (this.officers.length) { const i = this.officers.length; this.sendOff(i * 14 - 20, -8, 12); } });
    },
    x: { down() { if (this.ph_ === 2 && !this.officers.length && !this.foes.some(f => !isDead(f)) && this.once_('bs')) this.at_(2, () => this.callBoss(0, -30)); } }
  }),
  // ── 장판교: 다리 하나를 혼자 막는다 ──
  s04: {
    begin() { const M = this.max; this.wn = [0, 0]; this.gd = 100; this.rr = 0; this.rn = 0; this.wT4 = 2; this.gset(0, 9, '다리'); UI.mission('다리를 건너온 적을 막아라'); this.squad(1, 0, -26, Math.round(M * .3), { r: 9, run: 1, gx: 0, gz: 24 }); this.at_(8, () => UI.toast('한 명도 뒤로 보내지 마라. 백성이 강을 건너고 있다')); },
    both(dt) { this.dq = (this.dq || 0) - dt; if (this.dq <= 0 && W.S) { this.dq = .16; for (const s of [-1, 1]) { const x = s * (16 + (U.time.value * 7 % 34)); FX.dust(x, 57 + rand(-2, 2), 3, 1, 4, '#8a7a64', 1.2); } } },
    tick(raw, dt) {
      const P = this.lead(), M = this.max; if (this.bossOut) { this.hud = ''; return; } let n = 0, m = 0; for (const s of this.S) if (s.on && s.team === 1 && s.hp > 0) { m++; if (s.z > 18 && !s.rt_ && s.st === 'walk') { n++; if (s.z > 44) { s.on = 0; this.gd -= 2.2; } } } if (n) { this.gd -= Math.min(n, 8) * dt * .5; if ((this.dT = (this.dT || 0) - dt) <= 0) { this.dT = 5; UI.toast('적이 다리를 넘었다! 백성이 위험하다'); SFX.gong(.4); } } if (this.gd <= 0) { this.fail('백성을 지키지 못했다'); return; }
      if (this.kk4 == null) this.kk4 = this.kos_(); const g = (this.kos_() - this.kk4) / [42, 54, 60][this.rn]; if (g > this.rr) this.rr = Math.min(1, g); const L = clamp(this.rr); this.hud = `백성 ${Math.ceil(this.gd)}% · 호통 ${L >= 1 ? '가득 참 — 破를 길게 눌러라' : Math.floor(L * 100) + '%'}`;
      if (L >= 1 && this.once_('rh' + this.rn)) { UI.big('破를 길게 눌렀다 놓아 호통을 쳐라', '喝', 1); SFX.gong(.8); } if (L >= 1 && (P.chg > 0 && P.st === 'move' || P.cg > 1)) { TALE.s04.shout.call(this); return; }
      this.wT4 -= dt; if (this.wT4 <= 0 && !(this.rT > this.time)) { this.wT4 = [4.4, 3.8, 3.4][this.rn]; if (m < M * [.5, .62, .7][this.rn]) { const c = Math.round(M * [.1, .12, .13][this.rn]); this.squad(1, rand(-3, 3), -34, c, { r: 5, run: 1, gx: rand(-4, 4), gz: 26 }); if (rnd() < .35) this.squad(1, rand(-8, 8), -44, 4, { r: 3, kind: 'cav' }); if (this.rn > 0 && rnd() < .5) { const s = rnd() < .5 ? -1 : 1; this.squad(1, s * 34, -24, c >> 1, { r: 4, run: 1, gx: s * 20, gz: 26 }); } } }
    },
    shout() {
      const P = this.lead().pos, n = ++this.rn; this.rr = 0; this.kk4 = this.kos_(); this.rT = this.time + 6; this.tv('roar', P.x, P.z, n); UI.big(n === 1 ? '첫 번째 호통' : n === 2 ? '두 번째 호통' : '세 번째 호통', ['一喝', '二喝', '三喝'][n - 1]); this.evd.t0 = 0; n === 1 ? this.tell(0, .3) : (this.evd.t1 = 0, this.tell(1, .3)); this.wash(s => hyp(s.x - P.x, s.z - P.z) < 9 + n * 2, { x: P.x, z: P.z, k: 14, u: 7 }); this.rout(() => true); for (const f of this.foes) if (!isDead(f) && hyp(f.pos.x - P.x, f.pos.z - P.z) < 26) f.stagger(2, Math.atan2(f.pos.x - P.x, f.pos.z - P.z), 12, 4); this.tv('buff', 0, .25);
      if (n === 1) this.at_(5, () => { this.sendOff(0, -22, 12); UI.mission('다시 밀려온다. 다리를 지켜라'); }); if (n === 2) { this.gd = Math.min(100, this.gd + 15); this.at_(5, () => { this.sendOff(0, -22, 14); UI.toast('조조의 일산이 물가까지 나왔다'); }); } if (n === 3) { UI.toast('하후걸이 말에서 떨어져 숨이 끊어졌다'); this.gset(null); this.at_(3, () => { this.wn = [.34, .05]; this.callBoss(0, -20); }); }
    }
  },
  // ── 장사: 베지 않은 은혜, 쏘지 않은 화살 ──
  s05: {
    begin() { const M = this.max; this.ph_ = 0; this.wn = [.34, .2]; this.squad(0, 0, -44, Math.round(M * .2), { r: 9, yaw: 0, ban: 3 }); this.squad(1, 0, 14, Math.round(M * .28), { r: 12 }); const f = this.tgt = this.officer_('guanyu', 0, 14); f.flr = .4; f.maxhp = f.hp = f.maxhp * 3; f.pmax = f.poise = 160; this.escort(f, 12, 6); UI.mission('관우와 겨루어라'); this.gset(0, 14, '관우'); this.at_(4, () => this.sayX('guanyu')); },
    tick() {
      const f = this.tgt, P = this.lead(); if (f && !isDead(f) && this.ph_ < 3) this.gset(f.pos.x, f.pos.z, this.ph_ === 1 ? '투구의 술을 쏘아라' : '관우');
      if (this.ph_ === 0 && f && f.hp <= f.maxhp * .41) { this.ph_ = 9; if (P.ride) P.unhorse(); P.free(); P.inv = 5; P.stagger(1.5, P.yaw + PI, 5, 5); f.free(); f.next = null; f.inv = 5; f.op = 4; f.ai.t = 4.5; this.shake(.8); UI.big('황충의 말이 앞다리를 꿇었다', '落馬'); SFX.neigh(null); this.at_(1.8, () => this.sayX('guanyu1')); this.at_(5.2, () => { this.evd.t1 = 0; this.tell(1); this.tv('gone', this.net ? f.nid : 'guanyu'); this.wash(s => hyp(s.x, s.z) < 60, { max: 0 }); UI.toast('두 군사가 물러났다. 해가 지고, 다시 떠오른다'); this.tv('mood', 'changsha', 3); }); this.at_(9.5, () => { this.ph_ = 1; const M = this.max; this.squad(1, 0, 24, Math.round(M * .24), { r: 11 }); const g = this.tgt = this.officer_('guanyu', 0, 26); g.flr = .8; g.maxhp = g.hp = g.maxhp * 1.6; if (HORSE.ok) g.callHorse(1); UI.big('이튿날, 두 사람이 다시 섰다', '再戰'); UI.mission('활로 관우의 투구를 맞혀라'); this.at_(1.5, () => UI.toast('차마 몸을 쏘지는 못한다. 투구의 술을 노려라')); }); }
      if (this.ph_ === 1 && f && f.hp <= f.maxhp * .81) { this.ph_ = 9; f.free(); f.inv = 9; f.op = 5; f.ai.t = 9; FX.pierce(P.pos.x, 1.6, P.pos.z, Math.atan2(f.pos.x - P.pos.x, f.pos.z - P.pos.z), hyp(f.pos.x - P.pos.x, f.pos.z - P.pos.z), .5, '#ffe0a0', '#fff', .5); FX.sparks(f.pos.x, 2, f.pos.z, 30, '#ff4a2a', 9); SFX.play('bow', 1, .8); SFX.play('zing', .8, 1); this.shake(.6); UI.big('화살이 투구의 술을 떨어뜨렸다', '還義'); this.tell(2, .8); this.at_(5.4, () => { this.tv('gone', this.net ? f.nid : 'guanyu'); this.gset(null); this.tv('wallF', 1); UI.big('성문이 등 뒤에서 닫혔다', '疑'); this.sayX('hanxuan', .5); this.wn = [.5, .05]; for (const s of this.S) if (s.on && s.team === 0) { s.team = 1; s.col = this.colE; s.tg = null; s.gen = ((s.gen || 0) + 1) & 7; } this.squad(1, 0, -50, Math.round(this.max * .2), { r: 9, yaw: 0 }); UI.mission('한현의 군사를 뚫어라'); }); this.at_(10.5, () => { this.ph_ = 3; this.join_('weiyan'); this.sayX('weiyan', .8); }); this.at_(16, () => this.callBoss(0, -40)); }
    }
  },
  // ── 가맹관: 횃불 아래의 밤 싸움 ──
  s06: {
    begin() { const M = this.max; this.wn = [.4, .22]; this.squad(0, 0, -42, Math.round(M * .22), { r: 9, yaw: 0, ban: 3 }); this.squad(1, 0, 16, Math.round(M * .34), { r: 13 }); this.squad(1, 0, 34, 8, { r: 6, kind: 'cav' }); UI.mission('서량군을 뚫고 마초를 불러내라'); this.kk4 = 0; },
    tick() { if (this.bossOut) return; const n = Math.max(0, 70 - this.kos_()); this.hud = n ? `마초가 나설 때까지 ${n}` : ''; if (!n && this.once_('of')) this.sendOff(0, 12, 12); const f = this.foes.find(f => f.id === 'madai'); this.gset(...(f && !isDead(f) ? [f.pos.x, f.pos.z, '마대'] : [0, 22, '서량군'])); },
    down(A) { if (A.id === 'madai') this.at_(1.5, () => { this.gset(null); this.callBoss(0, 24); }); },
    duel(f) { if (f.dsg !== 2) return; this.tv('mood', 'ruxu', 3.4); this.at_(1.4, () => { UI.big('날이 저물었다. 횃불을 켜라', '點火'); this.evd.t1 = 0; this.tell(1, .4); const q = this.duR || { x: f.pos.x, z: f.pos.z, R: 11.5 }; for (let i = 0; i < 12; i++) this.at_(.5 + i * .12, () => { const a = i / 12 * TAU; this.tv('torch', q.x + Math.sin(a) * (q.R + 2.6), q.z + Math.cos(a) * (q.R + 2.6)); }); this.sayX('machao1', 5); }); }
  },
  // ── 정군산: 붉은 깃발 하나 ──
  s07: {
    both0() { const x = -17, z = 6, g = new THREE.Group(), m = new Merge(); m.add(cyl(.14, .24, 15, 8), '#2a1c14', TM(0, 7.5, 0)); m.add(cyl(1.6, 2, .5, 10), '#6a665c', TM(0, .2, 0)); g.add(m.mesh()); const f = c => { const q = flag(.1, 0, 14.4, flagMat(c, '令'), 3); g.add(q); return q; }, w = f('#c8c2b4'), r = f('#a01810'); r.visible = false; g.position.set(x, 0, z); W.g.add(g); W.cols.push([x, z, 1.2]); W.sign = { x, z, w, r }; },
    begin() { const M = this.max; this.ph_ = 0; this.left = 48; this.wn = [.32, .2]; this.squad(0, 0, 47, Math.round(M * .26), { r: 9, yaw: PI, ban: 3 }); this.squad(1, 0, 18, Math.round(M * .2), { r: 11 }); const f = this.tgt = this.officer_('xiahouyuan', 0, -44); f.ai.hold = 26; f.flr = 0; for (const s of [-1, 0, 1]) this.squad(1, s * 15, -34, Math.round(M * .07), { r: 5 }); UI.mission('붉은 깃발이 오를 때까지 기다려라'); this.gset(-17, 6, '흰 깃발'); },
    tick(raw) {
      if (this.ph_ === 0) { this.left -= raw; this.hud = `붉은 깃발까지 ${mmss(this.left)}`; const P = this.lead().pos; if (P.z < -8 && !((this.eT = (this.eT || 0) - raw) > 0)) { this.eT = 7; UI.toast('아직이다. 흰 깃발이 걸려 있다'); this.squad(1, P.x, P.z - 14, 12, { r: 5, hur: 1 }); this.squad(1, P.x + 14, P.z, 5, { r: 4, kind: 'cav' }); } if (this.left <= 0) { this.ph_ = 1; this.tv('sign', 1); UI.big('붉은 깃발이 올랐다', '紅旗'); this.tell(1, .6); this.tv('buff', 14, .3); this.squad(0, this.lead().pos.x, 46, Math.round(this.max * .2), { r: 7, hur: 1, yaw: PI, ban: 2 }); UI.mission('산을 내려가 하후연을 베어라'); this.left = 75; this.tv('mus', 'chibi'); } }
      else if (this.ph_ === 1) { const f = this.tgt; if (f && !isDead(f)) { this.gset(f.pos.x, f.pos.z, '하후연'); this.left -= raw; this.hud = this.left > 0 ? `하후연이 갑옷을 갖추기까지 ${mmss(this.left)}` : ''; if (this.left <= 0 && this.once_('ar')) { UI.toast('하후연이 갑옷을 갖추었다'); f.maxhp *= 1.5; f.hp *= 1.5; } } }
    },
    down(A) { if (A.id !== 'xiahouyuan') { if (this.ph_ === 2 && this.once_('b')) this.at_(2, () => this.callBoss(0, -40)); return; } const q = this.left > 0; this.ph_ = 2; this.hud = ''; this.gset(null); this.at_(1.8, () => { UI.big(q ? '갑옷을 입기도 전에 하후연을 베었다' : '하후연을 베었다', '斬將'); if (q) this.bonus += 260; }); this.at_(5, () => { this.wn = [.5, .2]; this.sendOff(0, -30, 12); }); }
  },
  // ── 한수: 빈 영채 ──
  s08: {
    begin() { const M = this.max; this.ph_ = 0; this.wn = [.42, .12]; this.squad(0, 0, 11, Math.round(M * .12), { r: 5, yaw: PI, ban: 2 }); this.squad(1, 0, -10, Math.round(M * .2), { r: 11 }); this.squad(1, 22, -36, Math.round(M * .2), { r: 8 }); UI.mission('포위된 황충을 구하라'); this.gset(22, -38, '황충'); this.at_(2, () => { for (const [x, z] of [[17, -34], [27, -40]]) this.sendOff(x, z, 6); }); },
    tick(raw, dt) {
      const P = this.lead(), M = this.max; if (this.ph_ === 0) { const a = this.foes.filter(f => !isDead(f)); if (this.time > 8 && !a.length && this.officers.length < 2 && nearP(22, -38, 26)) { this.ph_ = 1; UI.big('겹겹의 포위를 뚫었다', '救'); this.join_('huangzhong', '황충을 구했다. 영채로 돌아가라'); UI.mission('조조의 대군이 온다. 영채로 돌아가라'); this.gset(0, 11, '영채'); this.wn = [.5, .08]; this.squad(1, 0, -48, Math.round(M * .2), { r: 12, hur: 1 }); this.squad(1, 30, -46, 8, { r: 5, kind: 'cav' }); SFX.horn(null, 1.1); } }
      else if (this.ph_ === 1 && P.pos.z > 6 && Math.abs(P.pos.x) < 9) { this.ph_ = 2; this.wn = [0, 0]; READ.sq = null; READ.tT = 99; for (const s of this.S) { s.ord = null; if (s.on && s.team === 1 && s.k === 'cav') { s.z > -14 ? this.offHorse(s, PI) : s.on = 0; } } this.tell(0); UI.big('영문을 열고 깃발을 눕혔다', '空營'); UI.mission('문 앞에 서서 움직이지 마라'); this.qt = 0; this.sayX('xuhuang', 5); for (const s of this.S) if (s.on && s.team === 1 && s.z > -8) { s.run = 1; s.gx = s.x; s.gz = -18 + rand(-4, 2); s.tg = null; } this.squad(1, 0, -34, Math.round(M * .36), { r: 15, run: 1, gx: null }); for (const s of this.S) if (s.on && s.team === 1) { s.run = 1; s.gx = clamp(s.x, -32, 32); s.gz = -16 - rnd() * 14; } }
      else if (this.ph_ === 2) { const st = P.st === 'free' && hyp(P.ix, P.iz) < .2 && Math.abs(P.pos.x) < 12 && P.pos.z > 2; for (const s of this.S) if (s.on && s.team === 1 && s.hp > 0) { s.atk = 0; s.cd = 1; s.tg = null; s.tt = 1; } if (st) this.qt += raw; else this.qt = Math.max(0, this.qt - raw * .6); this.hud = `움직이지 마라 ${'●'.repeat(Math.min(6, this.qt / 1.4 | 0))}${'○'.repeat(6 - Math.min(6, this.qt / 1.4 | 0))}`; if ((this.wt8 = (this.wt8 || 0) + raw) > 26) this.qt = 99; if (this.qt > 8.4) { const ok = this.wt8 < 20; this.ph_ = 3; this.hud = ''; READ.tT = 14; this.tell(1); this.at_(1, () => { UI.big('북이 울리고 화살이 하늘을 덮었다', '伏發'); for (let i = 0; i < 7; i++) SFX.drum(1.1, i * .14); SFX.horn(null, 1.2); if (ok) this.bonus += 240; for (const [i, x] of [[0, 0], [1, -14], [2, 14], [3, -5], [4, 8]]) this.at_(i * .5, () => this.tv('volley', x, -18 - i % 2 * 8, 11, 1.1)); this.at_(3, () => { this.rout(s => s.z < 0); this.wn = [.4, .22]; this.squad(0, 0, 12, Math.round(M * .18), { r: 6, yaw: PI, hur: 1, ban: 2 }); this.tv('buff', 12, .3); UI.mission('달아나는 적을 쫓아라'); this.gset(0, -24, '무너진 적진'); }); this.at_(5, () => { while (this.officers.length) this.sendOff(-6, -16, 10); this.at_(9, () => this.ph_ = 4); }); }); } }
      else if (this.ph_ === 4 && !this.foes.some(f => !isDead(f)) && this.once_('b')) this.at_(1.4, () => this.callBoss(0, -28));
    }
  },
  // ── 번성: 둑을 터뜨린다 ──
  s09: {
    both0() { W.bases.forEach((b, i) => b.name = ['서쪽 둑', '동쪽 둑', '북쪽 둑'][i]); },
    pre() {
      if (!this.once_('fl')) return false; this.gset(null); UI.mission('높은 곳으로 물러서라. 둑이 터진다'); this.tell(1); this.at_(2, () => { UI.big('한수가 칠군을 덮쳤다', '水淹七軍'); this.tv('flood', 6); this.shake(1.2); this.sayX('yujin', 1.6); this.wn = [0, .2]; for (let i = 0; i < 12; i++) this.at_(.4 + i * .42, () => { const z = -62 + i * 11; this.shake(.35); this.wash(s => s.z < z + 7 && s.z > z - 9, { dir: 0, k: 12, u: 6 }); }); }); this.at_(8.4, () => { UI.toast('우금이 무릎을 꿇었다'); this.wn = null; this.squad(1, 0, -30, Math.round(this.max * .1), { r: 7 }); this.callBoss(0, -30); });
    }
  },
  // ── 이릉: 번지는 불 속의 길 ──
  s10: {
    begin() { this.fT = 7; for (const [x, z] of [[-24, 34], [26, 30], [-30, 8], [30, 2], [-24, -20], [26, -26], [-28, -46], [24, -50]]) W.fires.push([x, 3, z, 2.4, 1]); },
    both0() { if (this.guest) for (const [x, z] of [[-24, 34], [26, 30], [-30, 8], [30, 2], [-24, -20], [26, -26], [-28, -46], [24, -50]]) W.fires.push([x, 3, z, 2.4, 1]); },
    tick(raw, dt) { if (this.time > 4 && this.once_('a')) this.sayX('luxun'); if (this.duR || this.fin) return; this.fT -= dt; if (this.fT > 0) return; this.fT = rand(4.4, 6.6) * this.D.cd * (this.bossOut ? 1.7 : 1); const L = this.net ? [this.P, this.net.R] : [this.P]; for (const H of L) { if (H.st === 'dead') continue; const a = H.yaw + rand(-1.2, 1.2), r = rand(2, 7), x = H.pos.x + Math.sin(a) * r, z = H.pos.z + Math.cos(a) * r; this.tv('ember', x, z, 2.6); } if (this.once_('t')) UI.toast('불붙은 나무가 쓰러진다. 붉은 자리에서 비켜라'); },
    gate(i) { if (i === 1) this.tell(1, 1.2); if (i === 2) this.at_(2, () => { this.join_('zhaoyun'); this.sayX('zhaoyun', .8); }); }
  },
  // ── 남중: 일곱 번 사로잡고 일곱 번 놓아준다 ──
  s11: {
    end() { this.n7 = 7; this.hud = '사로잡음 ●●●●●●●'; },
    begin() { const M = this.max; this.n7 = 0; this.ph_ = 0; this.wn = [.42, .16]; this.squad(0, 0, 45, Math.round(M * .2), { r: 8, yaw: PI, ban: 3 }); this.squad(1, 0, 14, Math.round(M * .3), { r: 13 }); this.hud = '사로잡음 ○○○○○○○'; UI.mission('맹획을 사로잡아라'); this.gset(0, 4, '맹획의 영채'); this.at_(7, () => { this.sendOff(-8, 14, 10); const f = this.officer('menghuo', 4, 8, 0, 10); f.maxhp = f.hp = f.maxhp * 1.5; }); },
    tick() { this.hud = `사로잡음 ${'●'.repeat(this.n7)}${'○'.repeat(7 - this.n7)}`; const f = this.foes.find(f => f.id === 'menghuo' && !isDead(f)); if (f && !this.bossOut) this.gset(f.pos.x, f.pos.z, '맹획'); if (this.mist > this.time && (this.mT7 = (this.mT7 || 0) - .016) <= 0) { this.mT7 = 2.2; const H = this.net && rnd() < .5 ? this.net.R : this.P, a = rnd() * TAU, r = rand(5, 12); this.tv('zone', clamp(H.pos.x + Math.sin(a) * r, -48, 48), clamp(H.pos.z + Math.cos(a) * r, -48, 48), 3.6, 9, 'mist', 6); } },
    down(A) {
      if (A.id !== 'menghuo' || this.bossOut) return; const i = this.ph_++, M = this.max; this.n7 = [1, 3, 5][i]; this.gset(null); this.at_(2, () => { UI.big(['첫 번째 사로잡음', '세 번째 사로잡음', '다섯 번째 사로잡음'][i], ['一擒', '三擒', '五擒'][i], 1); if (i === 0) this.sayX('menghuo1', .5); this.evd.t0 = this.evd.t1 = 0; this.tell(i === 0 ? 0 : 1, i === 0 ? 4 : .6); this.tv('buff', 0, .22); }); this.at_(i ? 5 : 8, () => UI.toast(['밧줄을 풀어 주자, 맹획이 비웃으며 숲으로 사라졌다', '또 놓아주었다. 맹획의 웃음소리가 작아졌다', '여섯 번째에도, 승상은 술을 내어 돌려보냈다'][i]));
      if (i === 0) this.at_(12, () => { UI.big('숲에서 독안개가 피어오른다', '瘴氣'); UI.toast('푸른 안개 속에 오래 서 있지 마라'); this.mist = this.time + 60; this.squad(1, 0, -14, Math.round(M * .24), { r: 12, hur: 1 }); this.sendOff(-14, -16, 10); this.at_(5, () => { const f = this.officer('menghuo', 8, -18, 0, 10); f.maxhp = f.hp = f.maxhp * 1.7; }); });
      if (i === 1) this.at_(11, () => { this.mist = 0; UI.big('칼이 들지 않는 등나무 갑옷이 왔다', '藤甲'); UI.toast('등갑은 물에 뜨고 칼을 튕긴다. 그러나 기름을 먹였다'); for (let k = 0; k < 3; k++) this.squad(1, (k - 1) * 14, -22, Math.round(M * .1), { r: 5, kind: k === 1 ? 'heavy' : 'spear', hur: 1 }); this.sendOff(0, -20, 12); this.at_(9, () => { UI.big('등갑군이 골짜기에 들어섰다. 불을 놓아라', '火燒藤甲'); const P = this.lead().pos; for (let q = 0; q < 6; q++) this.at_(q * .35, () => this.tv('blaze', P.x + rand(-18, 18), P.z - 8 - q * 5, 1.6)); this.at_(1, () => this.wash(s => hyp(s.x - P.x, s.z - P.z) < 34, { x: P.x, z: P.z, k: 8, u: 6, max: 60 })); this.at_(3, () => { const f = this.officer('menghuo', -6, P.z - 16, 0, 10); f.maxhp = f.hp = f.maxhp * 1.9; }); }); });
      if (i === 2) this.at_(11, () => { this.n7 = 6; UI.mission('마지막으로 한 번 더'); this.squad(1, 0, -24, Math.round(M * .26), { r: 12, hur: 1 }); this.callBoss(0, -18); });
    }
  },
  // ── 천수: 닫힌 성문 ──
  s12: {
    tick() { const B = this.foes.find(f => f.boss && !isDead(f)); if (B && this.once_('a')) this.tell(1, 5.5); if (B && B.dsg > 1 && this.once_('g')) this.at_(9, () => { UI.big('등 뒤에서 성문이 닫혔다', '閉門'); this.tv('wallF', 1); UI.toast('제갈량의 거짓 편지가 태수에게 닿았다'); for (const s of this.S) if (s.on && s.team === 0) { s.team = 1; s.col = this.colE; s.tg = null; s.gen = ((s.gen || 0) + 1) & 7; } }); }
  },
  // ── 목문도 ──
  s13: lure({
    id: 'zhanghe', mk: [[0, -2], [0, 18], [0, 38]], t: ['장합이 멈칫했다가, 다시 창을 고쳐 잡았다', '벼랑이 양쪽에서 좁아진다. 이제 거의 다 왔다'],
    go(f) {
      this.tell(1); this.sayX('guohuai', 2.6); this.at_(1.6, () => { UI.big('벼랑 위에서 바위가 굴러 내린다', '伏弩'); SFX.gong(1.1); SFX.horn(null, 1.1); const P = this.lead().pos; for (let i = 0; i < 9; i++) this.at_(.5 + i * .4, () => this.tv('rock', rand(-24, 24), P.z - 16 - i * 4 + rand(-3, 3), 1.2, 2.8)); for (let i = 0; i < 5; i++) this.at_(1.4 + i * .8, () => this.tv('volley', rand(-14, 14), P.z - 18 - i * 6, 11, 1)); });
      this.at_(7, () => { this.tv('gone', this.net ? f.nid : 'zhanghe'); this.bonus += 200; this.wn = [.3, .2]; UI.toast('앞뒤가 막힌 장합이 창을 들고 돌아선다'); while (this.officers.length > 1) this.officers.pop(); if (this.officers.length) this.sendOff(10, 6, 8); this.at_(2, () => this.callBoss(0, 4)); this.rkT = 12; });
    },
    x: { both0() { }, down() { }, both() { } }
  }),
  // ── 조서: 강을 등진 진 ──
  s14: {
    begin() { const M = this.max; this.mo = 45; this.w14 = 0; this.wT4 = 2; this.wn = [0, .26]; this.squad(0, 0, 38, Math.round(M * .26), { r: 11, yaw: PI, ban: 3 }); UI.mission('강을 등지고 버텨라. 물러설 곳은 없다'); this.gset(0, 34, '강가'); this.at_(5, () => this.sayX('wangjing')); },
    tick(raw, dt) {
      if (this.bossOut || this.ph_ > 0) { if (this.ph_ === 1 && !this.foes.some(f => !isDead(f)) && !this.officers.length && this.once_('b')) this.at_(2, () => this.callBoss(0, -30)); return; } const M = this.max; let n = 0, m = 0; for (const s of this.S) if (s.on && s.hp > 0 && s.team === 1) { m++; if (s.z > 40 && s.st === 'walk') n++; } if (this.kk4 == null) this.kk4 = this.kos_(); const d = this.kos_() - this.kk4; this.kk4 = this.kos_(); const lo = this.P.hp / this.P.maxhp < .5 ? 1.5 : 1; this.mo = clamp(this.mo + d * .5 * lo - Math.min(n, 8) * dt * .3 - dt * .12, 0, 100); this.hud = `사기 ${Math.round(this.mo)}% · 가득 차면 총돌격`; if (this.mo <= 0) { this.fail('진이 무너져 강물로 밀려났다'); return; }
      if (n > 3 && (this.dT = (this.dT || 0) - dt) <= 0) { this.dT = 6; UI.toast('진의 뒤가 뚫렸다. 강가의 적을 치워라'); SFX.gong(.4); } this.wT4 -= dt; if (this.wT4 <= 0) { this.wT4 = 4.2; this.w14++; if (m < M * .56) { const x = rand(-30, 30); this.squad(1, x, -14, Math.round(M * .12), { r: 5, run: rnd() < .5 ? 1 : 0, gx: x * .6, gz: 44, hur: 1 }); if (this.w14 % 3 === 0) this.squad(1, -x, -18, 6, { r: 4, kind: 'cav' }); } if (this.w14 === 6 && this.officers.length) this.sendOff(0, 8, 10); }
      if (this.mo >= 100) { this.ph_ = 1; this.hud = ''; UI.big('전군이 강을 버리고 달려 나갔다', '總攻'); this.tell(1, .5); this.tv('buff', 20, .4); SFX.horn(null, 1.2); for (let i = 0; i < 6; i++) SFX.drum(1.1, i * .15); this.squad(0, 0, 42, Math.round(M * .3), { r: 14, yaw: PI, hur: 1, ban: 3 }); this.wash(s => s.z > 26, { x: 0, z: 60, k: 11, u: 5 }); this.wn = [.46, .3]; this.gset(0, -26, '위군 본진'); UI.mission('위군의 본진을 쳐라'); this.at_(4, () => { while (this.officers.length) this.sendOff(this.officers.length * 12 - 14, -8, 10); }); }
    }
  }
});
Object.assign(TV, {
  torch(x, z) { W.fires.push([x, 1.9, z, .8]); FX.fire(x, 1.8, z, 16, .3, '#ff8a2a', .8, 3); const g = W.tch || (W.tch = null); const m = new THREE.Mesh(TV.tg || (TV.tg = Object.assign(cyl(.06, .08, 1.9, 6), { keep: 1 })), toonMat({ vertexColors: false, color: '#3a281c', key: 'pm', roughness: .9 })); m.position.set(x, .95, z); W.g.add(m); SFX.play('fire', .3, 1.3, { gap: .1 }); },
  // 불붙은 나무: 붉은 자리를 보여 주고, 떨어진 뒤에는 불길이 남는다
  ember(x, z, r) { const T = 1.25; Tele.circ(x, z, r, T, null, null, { f: { pos: { x, y: 0, z: z - 10 } } }); FX.after(T, () => { if (!this.on || this.over) return; FX.fire(x, .4, z, 46, r * .7, '#ff6a1a', 1.4, 6); FX.quake(x, z, r * .7, '#ff7a2a', { rocks: 6 }); SFX.play('fire', .6, .9, { gap: .1 }); SFX.play('slam', .4, .9, { gap: .1 }); if (hyp(this.P.pos.x - x, this.P.pos.z - z) < r + .3) this.hitP(null, 24, rnd() * TAU, { heavy: 1, k: 6, u: 4, by: '쓰러진 불나무', kd: 'sig', th: 1 }); this.hz.push({ x, z, r: r * .8, t: 5, T: 5, k: 'fire', d: 7, q: .6 }); }); }
});
