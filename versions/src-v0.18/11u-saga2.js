// ───────────────────────── 11u. 큰 이야기 둘째 묶음: 위와 군웅 ─────────────────────────
Object.assign(WHO, { huanfan: ['환범', '#d8c8a0'] });
Object.assign(CHP, {
  w01: { A: 'wei', b: [1, 1.05], k: 'tale', at: [0, 44, PI], ride: 1, off: ['lijue', 'niufu'], boss: 'xurong', more: ['caohong'], sk: ['ruxu'], trc: ['서영이 말머리를 돌렸다', '退'], rec: 3, w: '달아나는 동탁의 뒤를 쫓아라' },
  w02: { A: 'wei', b: [1, 1], k: 'tale', at: [0, 50, PI], off: ['weixuj', 'chenggong'], boss: 'lubu', more: ['caocao'], trc: ['여포가 불길에 막혀 말을 돌렸다', '脫'], rec: 5, w: '불바다 속에서 주공을 찾아 업고 나와라' },
  w03: { A: 'wei', b: [.9, .95], k: 'siege', st: { say: ['성벽 위의 사내는, 아직 웃고 있었다.', '웃는 이는, 그 하나뿐이었다.'] }, off: ['gaoshun', 'chengong'], boss: 'lubu', pal: ['xiahou', 'xuchu'], trc: ['여포를 밧줄로 묶었다', '縛虎'], trs: 'lubu1', trr: 1, ot: 2.6, rec: 8, w: '하비성을 깨뜨리고 여포를 사로잡아라' },
  w04: { A: 'wei', b: [1, 1], k: 'tale', at: [0, 46, PI], off: ['suiyuan', 'hanjuzi'], boss: 'chunyu', more: ['zhanghe'], sk: ['wancheng'], nocav: 1, dn: { chunyu: ['순우경을 사로잡았다', '擒'] }, rec: 10, w: '몰래 오소에 들어가 군량을 태워라' },
  w05: { A: 'wei', b: [1, 1], k: 'tale', at: [0, 47, PI], ride: 1, cavA: 1, off: ['louban', 'sufuyan'], boss: 'tadun', rec: 11, w: '말을 달려 오환의 진 셋을 가르라' },
  w06: { A: 'wei', b: [.78, .92], off: ['zhangxiuj', 'lisheng'], boss: 'masu', pal: 'zhanghe', more: ['wangping'], trc: ['마속이 산을 버리고 달아났다', '失街亭'], rec: 22, w: '세 샘을 빼앗아 산 위의 물을 끊어라' },
  w07: { A: 'wei', b: [1, 1], k: 'tale', at: [0, 46, PI], off: ['wuyi', 'yangyi'], boss: 'jiangwei', trc: ['강유가 군사를 거두어 골짜기로 들어갔다', '去'], rec: 23, w: '물러가는 촉군을 뒤쫓아라' },
  w08: { A: 'wei', b: [.56, .9], k: 'siege', st: { say: STAGES.liaodong.say }, off: ['beiyan', 'yangzuo'], boss: 'gongsunyuan', pal: 'simashi', sk: ['baima'], rec: 23, w: '비가 그칠 때까지 버티고, 양평성을 쳐라' },
  w09: { A: 'wei', b: [.84, 1], k: 'tale', at: [0, 48, PI], off: ['caoxun', 'caoxi'], boss: 'caoshuang', pal: ['simashi', 'simazhao'], trc: ['조상이 칼을 버렸다', '棄刀'], rec: 24, w: '한 시진 안에 낙양의 네 곳을 손에 넣어라' },
  q01: { A: 'dong', b: [1, 1], k: 'tale', at: [0, -40, 0], off: [], boss: 'guanyu', more: ['fangyue', 'mushun', 'wuanguo', 'zhangfei', 'liubei'], ride: 1, trc: ['여포가 말머리를 돌려 관문으로 물러났다', '三英'], rec: 3, w: '관문 앞에서 열여덟 제후를 막아서라' },
  q02: { A: 'shu', b: [1, 1], k: 'wall', gk: .5, st: { say: ['달이 붉었다.', '성벽 아래에는, 횃불이 바다처럼 깔렸다.'] }, off: ['guosi', 'zhangji', 'fanchou'], boss: 'lijue', more: ['wangyun', 'lubu'], rec: 4, w: '성벽에서 이각과 곽사의 십만을 막아라' },
  q03: { A: 'lv', b: [1, 1], k: 'tale', at: [0, 22, PI], off: ['leibo', 'chenlan'], boss: 'jiling', more: ['liubei'], pal: 'zhangliao', nf: ['jiling'], l0: 0, trc: ['화살 하나가 삼만 대군을 물렸다', '天意'], rec: 6, w: '두 군사를 떼어 놓고, 화극을 맞혀라' },
  q04: { A: 'liang', b: [1, 1], k: 'tale', at: [0, 30, PI], ride: 1, off: ['jiangxu', 'zhaoqu'], boss: 'xiahouyuan', more: ['pangde', 'madai', 'yangfu'], l0: 0, trc: ['마초가 포위를 뚫고 남쪽으로 떠났다', '去國'], rec: 16, w: '기성으로 돌아가라' }
});
// 지키거나 태우거나 빼앗을 곳을 하나 세운다. 방장과 짝이 같은 차례로 부른다
const spot = (x, z, name, cu, o = {}) => { const b = { x, z, R: 10, i: W.bases.length, own: 1, hp: 1, mhp: 1, name, fl: [], cu, need: 0, max: 0, cap: 0, alive: true, ...o }; W.bases.push(b); return b; };
const near1 = () => { const P = G.lead().pos; let b = null, d = 1e9; for (const q of W.bases) if (q.own === 1) { const e = hyp(q.x - P.x, q.z - P.z); if (e < d) { d = e; b = q; } } return b; };
Object.assign(G, {
  takeC(b) {
    b.own = 0; b.need = 0; SFX.gong(1); SFX.slam(1.3); this.shake(.8); if (b.cu === 'burn') { UI.big(`${b.name}에 불을 놓았다`, '燒'); FX.fire(b.x, 2.4, b.z, 46, 1.6, '#ff6a1a', 1.7, 9); SFX.fire(null, 1.8); W.fires.push([b.x, 3.3, b.z, 2, 1]); FX.ring(b.x, .4, b.z, 13, { c: '#ff6a1a', c2: '#ffe0a0', d: .8, w: 2 }); if (b.pole) b.pole.traverse(m => { if (m.material) { m.material = m.material.clone(); m.material.color && m.material.color.multiplyScalar(.16); } }); if (!this.guest) this.wash(s => hyp(s.x - b.x, s.z - b.z) < 9, { x: b.x, z: b.z, k: 9, u: 7 }); }
    else { const m = flagMat(this.ally.col, FCH[this.ally.id]); b.fl.forEach(f => f.material = m); UI.big(`${b.name}${josa(b.name)} 손에 넣었다`, '奪'); SFX.horn(null, .8); FX.ring(b.x, .4, b.z, 13, { c: '#c8b48a', d: 1, w: 3, y1: 2 }); } FX.dust(b.x, b.z, 30, 2, 9); this.drop(b.x + 1.5, b.z + 3.5, 'bun'); if (rnd() < .6) this.drop(b.x - 1.5, b.z + 3.5, pick(['wine', 'power'])); for (const s of this.S) if (s.on && s.base === b.i && s.team === 1) s.base = -1;
  },
  // 따라오는 주군
  vipUp() { const f = this.vip; if (!f || !this.vo) return ''; return `${f.L.ko} ${Math.ceil(clamp(f.hp / f.maxhp) * 100)}%`; }
});
{ const b = G.vipBrain, h = G.vipHurt;
  G.vipBrain = function (f, dt) {
    const o = this.vo; if (!o) return b.call(this, f, dt); if (this.guest) { this.netA(f, dt); return; } f.ix = f.iz = 0; f.face = null; if (f.st !== 'free') return; const P = this.net ? this.hero(f.pos.x, f.pos.z) : this.P, D = hyp(P.pos.x - f.pos.x, P.pos.z - f.pos.z); f.hp = Math.min(f.maxhp, f.hp + dt * (D < 8 ? 9 : 2));
    if (D > 3) { const tx = P.pos.x - Math.sin(P.yaw) * 1.8, tz = P.pos.z - Math.cos(P.yaw) * 1.8, w = WALL.way(f.ai, f.pos.x, f.pos.z, tx, tz, dt) || [tx, tz], y = Math.atan2(w[0] - f.pos.x, w[1] - f.pos.z), s = D > 9 ? 1.05 : .72; f.ix = Math.sin(y) * s; f.iz = Math.cos(y) * s; if (D > 26 && (this.vfT = (this.vfT || 0) - dt) <= 0) { this.vfT = 7; UI.toast(`${f.L.ko}${josa(f.L.ko) === '을' ? '이' : '가'} 뒤처졌다. 곁으로 돌아가라`); } } else { let q = null, d = 7; for (const s of this.S) if (s.on && s.team === 1 && s.hp > 0) { const e = hyp(s.x - f.pos.x, s.z - f.pos.z); if (e < d) { d = e; q = s; } } if (q) { f.face = Math.atan2(q.x - f.pos.x, q.z - f.pos.z); f.ai.t -= dt; if (d < 2.8 && f.ai.t <= 0) { f.yaw = f.face; f.ai.t = rand(1.2, 2.2); f.start(f.M.N[rnd() * 2 | 0], .9); } } }
  };
  G.vipHurt = function (f, d) {
    const o = this.vo; if (!o) return h.call(this, f, d); if (this.over || this.intro) return true; f.hp -= Math.min(16, d) * .6 * this.D.dmg * (this.cfg.diff ? 1 : .8); f.fl = 1; const k = f.hp / f.maxhp, nm = f.L.ko, ga = josa(nm) === '을' ? '이' : '가'; for (const [q, t] of [[.6, 'a'], [.3, 'b']]) if (k < q && !this.evd['v' + t]) { this.evd['v' + t] = 1; UI.toast(t === 'a' ? `${nm}${ga} 다쳤다! 곁으로 돌아가라` : `${nm}${ga} 위태롭다!`); SFX.gong(.5); } if (f.hp <= 0) { f.hp = 1; f.die(rnd() * 6, { u: 0 }); this.fail(o.fail || '주공을 잃었다'); } return true;
  }; }
Object.assign(TV, {
  vip(id, x, z) { const f = this.vip = this.pal(id, x, z); f.vip = 1; f.maxhp = f.hp = 1000; f.yaw = 0; this.vo = {}; this.palHud(); FX.ring(x, .3, z, 5, { c: f.L.tint, c2: '#fff', d: .7, w: 1 }); },
  vgone() { const f = this.vip; if (!f) return; f.st = 'gone'; f.rig.group.visible = false; f.tag && f.tag.remove(); f.tr.forEach(t => t.m.visible = false); this.pals = this.pals.filter(p => p !== f); (this.dead || (this.dead = [])).push(f); this.vip = this.vo = null; this.palHud(); },
  mount() { const P = this.P; if (P.st === 'dead' || P.ride || !HORSE.ok) return; P.callHorse(1); SFX.neigh(null); },
  fall() { const P = this.P; if (P.ride) P.unhorse(1); SFX.neigh(null); },
  dry() { U.wet.value = 0; W.wet = () => 0; },
  // 별이 성에 떨어진다
  star(x, z) { const x0 = x + 70, z0 = z - 90, y0 = 80; this.flash = .8; SFX.play('thunder', .7, .5, { rev: .6 }); FX.run(1.7, k => { const q = k * k, X = lerp(x0, x, q), Y = lerp(y0, 2, q), Z = lerp(z0, z, q); for (let i = 0; i < 5; i++) Parts.one(X + rand(-.4, .4), Y + rand(-.4, .4), Z + rand(-.4, .4), rand(-1, 1) + 6, rand(0, 3) + 5, rand(-1, 1) - 7, 0, rand(.5, 1.1), rand(.5, .9), col(pick(['#ffe8b0', '#ffb860', '#ffffff']))); }, () => { if (!this.on) return; FX.quake(x, z, 9, '#ff9a4a', { rocks: 24 }); FX.fire(x, 1, z, 60, 3, '#ff8a3a', 2.4, 9); FX.dust(x, z, 60, 4, 12); SFX.boom(1.5); SFX.slam(1.6); this.flash = 1.2; this.shake(1.3); }); },
  // 죽은 승상의 수레
  // 보초가 살피는 자리
  eyeR(x, z, R) { FX.ring(x, .12, z, R, { c: '#c89a30', c2: '#ffe0a0', d: 1.25, w: .35, from: R - .2 }); },
  cart(z0) {
    const g = new THREE.Group(), q = new Merge(), Wd = '#5a4030', w = '#a8a69c'; q.add(box(2.5, .2, 2.9), Wd, TM(0, 1, 0)); for (const s of [-1, 1]) { q.add(tor(.78, .09, 6, 22), '#3a281c', TM(s * 1.45, .8, 0, 0, PI / 2, 0)); for (let i = 0; i < 6; i++) q.add(cyl(.035, .035, 1.5, 5), '#4a3424', TM(s * 1.45, .8, 0, i * PI / 6, 0, 0)); q.add(cyl(.05, .05, 2.6, 6), '#3a281c', TM(s * 1.1, 2.2, -1.2)); q.add(cyl(.05, .05, 2.6, 6), '#3a281c', TM(s * 1.1, 2.2, 1.1)); q.add(cyl(.06, .06, 3, 6), Wd, TM(s * .7, .9, 2.7, PI / 2, 0, 0)); } q.add(loft([[0, 3.4, 0, 1.9, 1.9], [0, 3.6, 0, 1.75, 1.75], [0, 4.1, 0, .3, .3], [0, 4.3, 0, .06, .06]], 16), '#8e8878', TM(0, 0, 0)); q.add(box(1.5, 1.1, .16), Wd, TM(0, 1.9, -.8));
    // 앉은 사람: 흰 학창의, 윤건, 깃털 부채
    q.add(loft([[0, 1.1, .1, .62, .7], [0, 1.45, .02, .5, .52], [0, 1.9, -.12, .34, .26], [0, 2.18, -.14, .36, .2], [0, 2.32, -.13, .13, .11]], 14), w, TM(0, 0, 0)); q.add(sph(.15, 12, 10), '#c89c78', TM(0, 2.5, -.1, 0, 0, 0, .9, 1.12, .95)); q.add(loft([[0, 2.56, -.12, .15, .16], [0, 2.72, -.13, .15, .16], [0, 2.86, -.16, .12, .12]], 12, { sq: .8 }), '#8f97a4'); q.add(spike([0, 2.4, .02], [0, 2.25, .07], [0, 2.06, .06], .05, .004, 6, .6), '#17151c'); for (const s of [-1, 1]) q.add(loft([[s * .34, 2.1, -.12, .1, .1], [s * .42, 1.85, .05, .11, .11], [s * .2, 1.72, .34, .1, .09]], 8), w); for (let i = 0; i < 7; i++) q.add(spike([.12, 1.74, .42], [.12 + (i - 3) * .05, 1.98, .46], [.12 + (i - 3) * .09, 2.2, .48], .035, .012, 4, .3), '#b4b0a4');
    g.add(q.mesh()); { const p = new Merge(); p.add(cyl(.05, .07, 6.4, 6), '#2a1c14', TM(-1.5, 3.2, -1.3)); g.add(p.mesh()); const f = flag(-1.44, -1.3, 6.2, flagMat('#2a3a5a', '諸'), 1.5); g.add(f); } g.position.set(0, 0, z0); W.g.add(g); W.cart = { g, z: z0, t: 0, c: [0, z0, 1.7] }; W.cols.push(W.cart.c); SFX.gong(1.2); SFX.horn(null, 1.2); for (let i = 0; i < 6; i++) SFX.drum(1.1, i * .15);
  },
  still(k) { this.stl = k; },
  aimOn() { this.aimBegin(); },
  aimOff() { this.aimEnd(); },
  noring() { DU.end(); },
  // 화살이 날아가 화극에 닿는다
  shot(ok, ex, ey) {
    const P = this.P, H = W.hb, x0 = P.pos.x, y0 = 1.62, z0 = P.pos.z - .8, x1 = H.x + ex, y1 = H.y + ey, z1 = H.z, T = .62; SFX.play('bow', 1, .8); SFX.play('zing', .5, .7); Shots.fly(x0, y0, z0, (x1 - x0) / T, (y1 - y0) / T, (z1 - z0) / T, T, { L: 2.4, s: 2 }); FX.after(T, () => { if (!this.on) return; if (ok) { SFX.play('zing', 1, 1.2); SFX.play('anvil', 1, 1.1); SFX.gong(1.2); this.flash = .7; FX.sparks(H.x, H.y, H.z, 46, '#ffe0a0', 10); FX.ring(H.x, H.y, H.z, 2.4, { c: '#ffd070', c2: '#fff', d: .5, w: .4 }); FX.run(1.6, k => { H.m.rotation.z = Math.sin(k * 40) * .07 * (1 - k); H.m.rotation.x = Math.sin(k * 33) * .04 * (1 - k); }, () => { H.m.rotation.z = H.m.rotation.x = 0; }); } else { FX.dust(H.x + ex * 5, H.z - 5, 10, .5, 3); SFX.play('thr', .5, .7); } });
  }
});
// ── 화극을 맞히는 한 발 ──
Object.assign(G, {
  aimBegin() { const P = this.P, H = W.hb; if (!H) return; if (P.ride) P.unhorse(); P.free(); P.next = P.buf = null; const mine = !this.guest; this.am_ = { t: 0, k: 0, T: H, on: mine, x: 0, y: 0, n: (this.aimN = (this.aimN || 0) + 1) }; if (!mine) return; P.pos.set(0, 0, 4); P.yaw = P.rig.yaw = PI; P.inv = 99; CAM.snap = 1; let e = $('#aim'); if (!e) { e = document.createElement('div'); e.id = 'aim'; e.innerHTML = '<i class="tg"></i><i class="rt"></i>'; $('#hud').append(e); } e.classList.add('on'); document.body.classList.add('aiming'); UI.mission('과녁이 화극의 가지에 겹칠 때 斬'); },
  aimEnd() { const e = $('#aim'); e && e.classList.remove('on'); document.body.classList.remove('aiming'); this.am_ = null; this.P.inv = Math.min(this.P.inv, 1); },
  aimTick(raw) {
    const A = this.am_; if (!A || !A.on) return; A.t += raw; const P = this.P; P.ix = P.iz = 0; P.inv = 9; P.st === 'free' || P.free(); P.pos.set(0, 0, 4); P.yaw = PI; A.k = A.done ? 1 : smooth(.4, 1.5, A.t); const t = A.t, am = 2.5 * (1 - .28 * smooth(3, 14, t)) * [.86, 1, 1.1, 1.2][Math.min(3, this.cfg.diff)] * (A.n > 1 ? .8 : 1); if (!A.done) { A.x = (Math.sin(t * 1.55) + .42 * Math.sin(t * 2.7 + 1)) * am; A.y = (Math.sin(t * 1.17 + .6) * .5 + .22 * Math.sin(t * 3.1)) * am; } const h = VIEW.h, w = VIEW.w, px = h / 13, e = $('#aim'), r = e.querySelector('.rt'), g = e.querySelector('.tg'); _a.set(A.T.x, A.T.y, A.T.z).applyMatrix4(camera.matrixWorldInverse).applyMatrix4(camera.projectionMatrix); const X = (_a.x * .5 + .5) * w, Y = (-_a.y * .5 + .5) * h; g.style.transform = `translate(${X}px,${Y}px)`; r.style.transform = `translate(${X + A.x * px}px,${Y + A.y * px}px)`; A.d = hyp(A.x, A.y); r.classList.toggle('ok', A.d < A.R); A.R = [.72, .6, .5, .42][Math.min(3, this.cfg.diff)] + (A.n > 1 ? .12 * A.n : 0); e.style.opacity = A.done ? 0 : smooth(.9, 1.6, A.t); if (t > 24 && !A.done) this.aimGo();
  },
  aimGo() { const A = this.am_; if (!A || !A.on || A.done || A.t < 1.5) return; A.done = 1; const ok = A.d < A.R; this.tv('shot', ok ? 1 : 0, ok ? 0 : A.x * .73, ok ? 0 : -A.y * .73); this.aimOk = ok; this.at_(.7, () => { this.talk_('shot', ok); }); }
});
{ const p = G.press; G.press = function (b) { if (this.am_ && this.am_.on) { if (b === 'atk' || b === 'hvy' || b === 'dodge') this.aimGo(); return; } if (this.stl) return; return p.call(this, b); }; for (const k of ['brain', 'palBrain']) { const o = G[k]; G[k] = function (f, dt) { if (this.stl) { f.ix = f.iz = 0; f.tele = 0; f.wu = 0; if (f.st === 'move') f.free(); return; } return o.call(this, f, dt); }; } for (const k of ['think', 'cavThink']) { const o = G[k]; G[k] = function (s, d, ...a) { if (this.stl === 1) { s.atk = 0; s.cd = 1.5; s.tg = null; s.wa = damp(s.wa || 0, 0, 9, d); s.lean = damp(s.lean || 0, 0, 8, d); return; } return o.call(this, s, d, ...a); }; } const e = G.end; G.end = function (...a) { if (this.am_) this.aimEnd(); this.stl = 0; W.cart = null; return e.apply(this, a); }; }
Object.assign(TALE, {
  // ── 형양: 쫓다가 쫓긴다 ──
  w01: {
    begin() { const M = this.max; this.ph_ = 0; this.wn = [.3, .12]; this.squad(0, 0, 47, 10, { r: 6, kind: 'cav', yaw: PI }); this.squad(0, 0, 46, Math.round(M * .1), { r: 7, yaw: PI, ban: 2, hur: 1 }); for (const [x, z] of [[0, 18], [-12, 0], [10, -14]]) this.squad(1, x, z, Math.round(M * .1), { r: 7 }); this.gset(0, -34, '동탁의 뒤'); UI.mission('달아나는 동탁의 뒤를 쫓아라'); },
    tick(raw) {
      const P = this.lead().pos, M = this.max; if (this.ph_ === 0) { this.hud = `동탁까지 ${Math.max(0, Math.round(P.z + 90))}걸음`; if (P.z < -18) { this.ph_ = 1; this.hud = ''; this.gset(null); UI.big('좌우의 언덕에서 화살이 쏟아졌다', '伏'); this.tv('mood', 'ruxu', 3.2); this.tv('mus', 'chibi'); SFX.gong(1.2); this.sayX('xurong', .9); for (let i = 0; i < 3; i++) this.at_(.5 + i * 1.3, () => READ.volley(this.net ? this.alt() : this.P)); this.at_(1.9, () => { this.tv('fall'); UI.toast('말이 화살에 맞아 쓰러졌다'); }); for (const [x, z] of [[-34, -22], [34, -20], [0, -50]]) this.squad(1, x, z, Math.round(M * .13), { r: 7, hur: 1 }); this.wn = [.46, .06]; this.tell(1, 4.6); this.at_(7, () => this.sendOff(-16, -22, 10)); this.at_(9, () => { UI.mission('포위를 뚫고 변수로 돌아가라'); this.gset(0, 42, '변수'); this.ph_ = 2; for (const z of [-2, 16, 32]) this.squad(1, rand(-8, 8), z, Math.round(M * .1), { r: 8 }); }); this.at_(15, () => { this.sayX('caohong'); this.join_('caohong', '조홍이 제 말을 내어 주었다'); this.at_(1.2, () => this.tv('mount')); }); } }
      if (this.ph_ === 2) { this.hud = `변수까지 ${Math.max(0, Math.round(42 - P.z))}걸음`; if (P.z < 12 && P.z > 0 && this.once_('o2')) this.sendOff(10, P.z + 14, 10); if (P.z > 38) { this.ph_ = 3; this.hud = ''; this.gset(null); UI.toast('강이 앞을 막았다. 서영이 직접 뒤쫓아 왔다'); this.at_(1, () => this.callBoss(0, 14)); } }
    }
  },
  // ── 복양: 불 속을 세 번 ──
  w02: {
    begin() { const M = this.max; this.ph_ = 0; this.n2 = 0; this.fT = 6; this.wn = [.34, .07]; this.sp = [[-22, 30], [22, 8], [-22, -32]]; this.squad(0, 0, 53, 8, { r: 4, yaw: PI }); this.squad(1, 0, 24, Math.round(M * .2), { r: 6 }); this.squad(1, -22, 26, Math.round(M * .1), { r: 4 }); this.gset(...this.sp[0], '사람 소리'); UI.mission('불바다 속에서 주공을 찾아라'); },
    tick(raw, dt) {
      const P = this.lead().pos, M = this.max; if (this.bossOut) { this.hud = ''; return; } this.fT -= dt; if (this.fT <= 0 && !this.over) { this.fT = rand(4.2, 6.2) * this.D.cd; for (const H of this.net ? [this.P, this.net.R] : [this.P]) { if (H.st === 'dead') continue; const a = H.yaw + rand(-1.2, 1.2), r = rand(2, 6.5); this.tv('ember', H.pos.x + Math.sin(a) * r, H.pos.z + Math.cos(a) * r, 2.4); } if (this.once_('t')) UI.toast('불붙은 들보가 무너진다. 붉은 자리에서 비켜라'); }
      if (this.ph_ === 0) { this.hud = `뒤진 곳 ${this.n2} / 3`; const s = this.sp[this.n2]; if (nearP(s[0], s[1], 5.5)) { this.n2++; if (this.n2 < 3) { UI.big(this.n2 === 1 ? '주공이 아니다' : '여기에도 없다', this.n2 === 1 ? '非' : '無'); UI.toast(this.n2 === 1 ? '쓰러진 호위병이 동쪽을 가리켰다' : '깃발만 타고 있다. 북쪽에서 누군가 부른다'); const n = this.sp[this.n2]; this.gset(...n, this.n2 === 1 ? '무너진 관아' : '부르는 소리'); this.sendOff(n[0] * .4, n[1] + 8, 10); this.squad(1, n[0], n[1], Math.round(M * .12), { r: 5 }); if (this.n2 === 2) this.at_(5, () => this.sayX('caocao')); } else { this.ph_ = 1; this.gset(null); UI.big('주공을 찾았다', '主公'); SFX.gong(.8); this.tv('vip', 'caocao', s[0] - 1.6, s[1] - 1.4); this.tell(1, 1); this.tv('buff', 8, .35); this.at_(3.5, () => { UI.mission('주공을 지키며 남문으로 빠져나가라'); this.gset(0, 48, '남문'); for (const [x, z] of [[-22, -10], [0, 10], [0, 30]]) this.squad(1, x, z, Math.round(M * .1), { r: 5 }); }); } } }
      else if (this.ph_ === 1) { this.hud = this.vipUp(); const f = this.vip; if (f && f.pos.z > 40 && P.z > 38) { this.ph_ = 2; this.hud = ''; this.gset(null); UI.big('조조가 불타는 문을 빠져나갔다', '脫'); this.tv('vgone'); SFX.horn(null, .9); this.bonus += 160; this.at_(1.4, () => { UI.toast('불길을 가르고 적토마가 달려온다'); this.callBoss(0, 22); }); } }
    },
    down(A) { if (this.ph_ === 1 && this.officers.length) this.at_(4, () => this.sendOff(0, 20, 8)); }
  },
  // ── 하비: 백문루 ──
  w03: {
    begin() { this.at_(9, () => UI.toast('물에 잠긴 지 석 달, 성안에서는 이미 다투는 소리가 들린다')); },
    open() { this.tell(1, 1.4); this.at_(7, () => UI.toast('위속과 송헌이 여포의 화극을 훔쳐 달아났다')); },
    down(A) { if (A.id === 'chengong') { this.at_(1.6, () => { UI.big('진궁을 사로잡았다', '擒'); this.sayX('chengong1', .4); }); } }
  },
  // ── 오소: 적의 깃발을 들고 ──
  w04: {
    both0() { for (const [i, [x, z]] of (W.dep || []).entries()) { const q = new Merge(), g = new THREE.Group(); W.silo(q, 0, 0, 1.06); g.add(q.mesh()); g.position.set(x, 0, z); W.g.add(g); W.cols.push([x, z, 2.2]); const b = spot(x, z, ['첫째', '둘째', '셋째', '넷째', '다섯째', '마지막'][i] + ' 곳집', 'burn', { flag: 1, pole: g }); b.hp = b.mhp = 330 * this.D.hp; } },
    begin() { const M = this.max; this.ph_ = 0; this.sus = 0; this.wn = [0, .05]; this.squad(0, 0, 50, 10, { r: 4, yaw: PI, ban: 2 }); W.bases.forEach((b, i) => this.squad(1, b.x, b.z, Math.round(M * .09), { r: 6, base: i })); this.pt = [[-7, 33], [8, 27], [-13, 17], [2, 12], [16, 14]]; for (const [x, z] of this.pt) this.squad(1, x, z, 5, { r: 1.7 }); this.pq = []; for (let i = 0; i < 4; i++) { const q = this.spawn(1, i ? 'spear' : 'sword', -14 + i * 1.5, 21.5, { yaw: PI / 2, vis: 1 }); q && this.pq.push(q); } this.gset(0, -4, '진영 한가운데'); UI.mission('보초를 피해 진영 한가운데로 가라'); this.at_(2, () => UI.toast('노란 둥근 자리를 뛰어서 지나면 들킨다. 천천히 걷거나 돌아가라')); },
    tick(raw, dt) {
      const L = this.lead(), P = L.pos, M = this.max;
      if (this.ph_ === 0) { this.sleep = 5; let n = 0; const v = hyp(L.ix || 0, L.iz || 0); this.rg = (this.rg || 0) - dt; if (this.rg <= 0) { this.rg = 1.1; for (const [x, z] of [...this.pt, this.pq[1] ? [this.pq[1].x, this.pq[1].z] : [99, 99]]) if (hyp(x - P.x, z - P.z) < 34) this.tv('eyeR', x, z, v > .75 ? 6.6 : 4); } { const t = this.time * .16, k = t % 2 < 1 ? t % 1 : 1 - t % 1, d = t % 2 < 1 ? 1 : -1; this.pq.forEach((q, i) => { if (!q.on || q.hp <= 0) return; q.x = lerp(-19, 15, k) + i * 1.5; q.z = 21.5; q.yaw = d * PI / 2; q.wa = .6; q.ph += dt * 5.5; }); } for (const s of this.S) if (s.on && s.team === 1 && s.hp > 0 && hyp(s.x - P.x, s.z - P.z) < (v > .75 ? 6.5 : 3.6)) n++; this.sus = clamp(this.sus + (n ? Math.min(n, 4) * dt * [.1, .13, .16, .2][Math.min(3, this.cfg.diff)] * (L.dash > 0 ? 2.4 : 1) : -dt * .07), 0, 1); const q = Math.min(5, Math.ceil(this.sus * 5)); this.hud = `의심 ${'●'.repeat(q)}${'○'.repeat(5 - q)}`; const ok = P.z < 3 && Math.abs(P.x) < 16; if (this.sus >= 1 || this.kos_() > 0 || ok) { this.ph_ = 1; this.sleep = 0; this.hud = ''; this.wn = [.4, .1]; const good = ok && this.kos_() === 0; if (good) { this.bonus += 240; UI.big('아무도 눈치채지 못했다', '入'); for (const b of W.bases) b.hp *= .6; this.sleep = 7; } else { UI.big('정체가 드러났다', '露', 1); SFX.gong(1.1); SFX.horn(null, 1); } this.tell(1, 1.4); this.at_(.8, () => UI.mission('곳집 여섯 채를 모두 불태워라')); this.squad(0, 0, P.z + 10, Math.round(M * .14), { r: 6, hur: 1, yaw: PI }); } return; }
      if (this.sleep > 0) this.sleep = Math.max(0, this.sleep - dt);
      if (this.ph_ === 1) { const b = near1(), n = W.bases.filter(q => q.own === 1).length; if (b) this.gset(b.x, b.z, `${b.name} · ${Math.ceil(b.hp / b.mhp * 100)}%`); this.hud = `불태운 곳집 ${6 - n} / 6`; }
    },
    take(b) {
      const n = W.bases.filter(q => q.own === 1).length, M = this.max; this.sleep = 0; if (n === 5) this.tv('mood', 'wancheng', 3); if (n === 3 && this.once_('bk')) { UI.big('등 뒤에 구원병이 왔다', '援兵', 1); SFX.horn(null, 1); this.at_(1.2, () => UI.toast('적이 등 뒤에 오거든, 그때 알려라. 조조는 돌아보지 않았다')); this.squad(1, 0, 46, Math.round(M * .18), { r: 9, hur: 1 }); this.squad(1, 14, 44, 5, { r: 4, kind: 'cav' }); this.sendOff(0, 40, 10); }
      if (!n && this.once_('al')) { this.ph_ = 2; this.hud = ''; this.gset(null); UI.big('원소의 칠십만이 굶게 되었다', '燒盡'); for (let i = 0; i < 8; i++) this.at_(.3 + i * .3, () => this.tv('blaze', rand(-36, 36), rand(-44, 30), rand(1.6, 2.6))); this.wash(s => rnd() < .5, { max: 50 }); this.at_(3.4, () => { this.sayX('zhanghe'); this.join_('zhanghe', '장합이 창을 내리고 투항했다'); }); this.at_(8, () => { while (this.officers.length) this.sendOff(-10, -8, 8); }); this.at_(13, () => this.callBoss(0, -16)); }
    }
  },
  // ── 백랑산: 멈추지 않는 말 ──
  w05: {
    begin() { const M = this.max; this.mo = 20; this.n5 = 0; this.kk4 = null; this.wn = [.3, .1]; this.cp5 = [[0, 8], [-24, -22], [22, -38]]; this.squad(0, 0, 50, 10, { r: 7, kind: 'cav', yaw: PI }); TALE.w05.camp.call(this); UI.mission('말에서 내리지 말고 적진을 짓밟아라'); this.at_(2, () => UI.toast('달리며 벨수록 기세가 오른다. 멈추면 식는다')); },
    camp() { const [x, z] = this.cp5[this.n5], M = this.max; this.squad(1, x, z, Math.round(M * .3), { r: 12 }); this.squad(1, x + 14, z - 6, 5, { r: 4, kind: 'cav' }); this.gset(x, z, ['오환의 앞진', '오환의 왼쪽 진', '선우의 본진'][this.n5]); },
    tick(raw, dt) {
      if (this.bossOut || this.n5 > 2) { this.hud = ''; return; } const P = this.lead(); if (this.kk4 == null) this.kk4 = this.kos_(); const d = this.kos_() - this.kk4; this.kk4 += d; const v = P.ride ? P.ride.v || 0 : 0; this.mo = clamp(this.mo + d * (P.ride ? v > 6 ? 1.4 : .9 : .6) * [1.2, 1, .9, .85][Math.min(3, this.cfg.diff)] - dt * (P.ride ? v > 5 ? .8 : 2.6 : 1.8), 0, 100); this.hud = `기세 ${Math.round(this.mo)}% · 가른 진 ${this.n5} / 3${P.ride ? '' : ' · 말을 불러라'}`;
      if (this.mo >= 100) { const i = this.n5++, [x, z] = this.cp5[i], p = P.pos; this.mo = 25; UI.big(['적의 진이 둘로 갈라졌다', '오환의 말들이 달아난다', '선우의 깃발이 흔들린다'][i], ['破', '追', '單于'][i]); SFX.horn(null, 1.1); SFX.gong(1); this.shake(1); FX.ring(p.x, .5, p.z, 16, { c: P.L.tint, c2: '#fff', d: .7, w: 2 }); this.wash(s => hyp(s.x - p.x, s.z - p.z) < 11, { x: p.x, z: p.z, k: 10, u: 6 }); this.rout(s => hyp(s.x - x, s.z - z) < 18); this.tv('buff', 0, .2); if (i === 0) this.tell(1, .6); if (this.n5 < 3) { this.at_(1.6, () => TALE.w05.camp.call(this)); this.at_(3.4, () => this.sendOff(this.cp5[this.n5][0], this.cp5[this.n5][1], 8)); } else { this.gset(null); this.at_(3, () => this.callBoss(0, -40)); } }
    },
    down() { }
  },
  // ── 가정: 물을 끊는다 ──
  w06: {
    both0() { W.bases.forEach((b, i) => { b.name = ['남쪽 샘', '동쪽 시내', '북쪽 샘'][i]; const wg = new THREE.CircleGeometry(3.2, 26); wg.rotateX(-PI / 2); const x = b.x + (i === 1 ? -3 : 3.4), z = b.z + 3.4, m = new THREE.Mesh(wg, riverMat(W.sv, '#1c2a30', '#8aa4ae')); m.position.set(x, .05, z); m.renderOrder = 1; W.g.add(m); }); },
    begin() { this.rk6 = 9; this.at_(6, () => UI.toast('산 위에서 바위가 굴러온다. 먼저 샘을 빼앗아라')); },
    tick(raw, dt) { if (this.evd.cut || this.bossOut) return; this.rk6 -= dt; if (this.rk6 > 0) return; this.rk6 = rand(6, 9) * this.D.cd; const H = this.net ? this.alt() : this.P, P = H.pos; if (hyp(P.x - 2, P.z + 4) < 31 && H.st !== 'dead') for (let i = 0; i < 2; i++) this.tv('rock', P.x + rand(-3, 3) + (H.ix || 0) * 3, P.z + rand(-3, 3) + (H.iz || 0) * 3, 1.35, 2.3); },
    take(b) { const n = W.bases.filter(q => q.own === 1).length; if (n === 2) this.at_(2.6, () => UI.toast('산 위의 군사들이 빈 물동이를 들고 서성인다')); if (n === 1) this.at_(2.6, () => { UI.toast('산 위에서 다투는 소리가 들린다. 이제 하나 남았다'); }); },
    pre() { if (!this.once_('cut')) return false; const M = this.max; this.gset(null); UI.big('산 위의 물이 모두 끊겼다', '絕水'); this.tell(1, 1.2); UI.mission('산에서 쏟아져 내려오는 촉군을 쳐라'); for (let i = 0; i < 4; i++) this.at_(3.4 + i * 1.5, () => { this.squad(1, 2, -4, Math.round(M * .13), { r: 6, hur: 1 }); if (!i) UI.toast('목마른 군사들이 산에서 쏟아져 내려온다'); }); this.at_(9, () => this.officer('wangping', -22, -8, 0, 12)); this.at_(19, () => this.callBoss(2, -4)); }
  },
  // ── 오장원: 쫓던 자가 쫓긴다 ──
  w07: {
    begin() { const M = this.max; this.ph_ = 0; this.wn = [.2, .14]; this.squad(0, 0, 49, Math.round(M * .2), { r: 9, yaw: PI, ban: 3, hur: 1 }); for (const [x, z] of [[-6, 22], [8, 4], [-4, -14]]) this.squad(1, x, z, Math.round(M * .1), { r: 7, run: 1, gx: x, gz: -58 }); this.gset(0, -34, '물러가는 촉군'); UI.mission('물러가는 촉군을 뒤쫓아라'); this.at_(5, () => UI.toast('버려진 솥이 아직 따뜻하다')); },
    both(dt) { const c = W.cart; if (!c) return; c.t += dt; { const L = [this.P.pos.z, this.net && this.net.R ? this.net.R.pos.z : 99], m = Math.min(...L) - 9; if (c.t > 1.2 && c.z < 28 && c.z < m) c.z += dt * Math.min(3.7, (m - c.z) * 1.6); } const g = c.g; g.position.z = c.z; g.position.y = Math.abs(Math.sin(c.t * 7)) * .03; c.c[1] = c.z; },
    tick(raw, dt) {
      const L = this.lead(), P = L.pos, M = this.max;
      if (this.ph_ === 0) { this.hud = `촉군의 뒤까지 ${Math.max(0, Math.round(P.z + 26))}걸음`; if (P.z < 14 && this.once_('o')) this.sendOff(0, P.z - 18, 10); if (P.z < -22) { this.ph_ = 1; this.hud = ''; this.gset(null); UI.big('물러가던 촉군이 한꺼번에 돌아섰다', '反'); this.tv('cart', -50); this.tv('mus', 'chibi'); this.shake(1); for (const s of this.S) if (s.on && s.team === 1) { s.run = 0; s.gx = s.gz = null; s.rt_ = 0; } this.squad(1, 0, -46, Math.round(M * .26), { r: 13, hur: 1 }); this.at_(1.4, () => { UI.big('안개 속에서 수레가 나왔다. 제갈량이다', '諸葛'); this.tell(1, 1.2); }); this.at_(4, () => { this.ph_ = 2; UI.mission('달아나라! 위군의 영채까지'); this.gset(0, 44, '위군 영채'); this.wn = [.5, .05]; for (const [x, z] of [[-4, -2], [6, 16], [-3, 32]]) this.squad(1, x, z, Math.round(M * .1), { r: 7 }); this.vT7 = 2; for (const s of this.S) if (s.on && s.team === 0) { s.run = 1; s.gx = s.x; s.gz = 58; s.tg = null; } }); } }
      else if (this.ph_ === 2) { const c = W.cart, D = c ? Math.max(0, hyp(P.x, P.z - c.z)) : 99; this.hud = `제갈량의 수레까지 ${Math.round(D)}걸음`; this.vT7 -= dt; if (this.vT7 <= 0) { this.vT7 = (D < 14 ? 3.2 : 5.4) * this.D.cd; READ.volley(this.net ? this.alt() : this.P); } if (P.z > 6 && this.once_('o2')) this.sendOff(-8, P.z + 12, 10); if (P.z > 39) { this.ph_ = 3; this.hud = ''; this.gset(null); UI.big('오십 리를 달아나서야 멈추었다', '走'); this.wn = [.4, .22]; this.squad(0, 0, 50, Math.round(M * .2), { r: 9, yaw: PI, hur: 1, ban: 3 }); this.tv('buff', 0, .25); this.at_(2.2, () => this.callBoss(0, 16)); } }
    },
    end() { this.at_ && FX.after(3.2, () => this.on && UI.toast('안개가 걷혔다. 수레 위에는 나무 인형이 앉아 있었다')); }
  },
  // ── 양평: 비가 그칠 때까지 ──
  w08: {
    begin() { SG.hold = 1; this.r8 = 40; this.sT8 = 6; UI.mission('비가 그칠 때까지 충차와 영채를 지켜라'); this.gset(0, 40, '충차'); this.at_(6, () => this.sayX('gongsunyuan1')); this.at_(13, () => UI.toast('진흙에 바퀴가 묻혀 충차가 움직이지 않는다')); },
    tick(raw, dt) { if (!SG.hold) return; this.r8 -= raw; this.hud = `비가 그치기까지 ${mmss(this.r8)} · 충차 ${Math.ceil(SG.ram.hp)}%`; this.sT8 -= dt; if (this.sT8 <= 0) { this.sT8 = rand(8, 11); const s = rnd() < .5 ? -1 : 1; this.squad(1, s * 36, 4, Math.round(this.max * .12), { r: 5, run: 1, gx: 0, gz: W.cs.Z(SG.ram.d) }); if (rnd() < .5) this.squad(1, -s * 36, 4, 5, { r: 4, kind: 'cav' }); } if (this.r8 > 0) return; SG.hold = 0; this.hud = ''; UI.big('한 달 만에 비가 그쳤다', '霽'); this.tv('mood', 'baima', 5); this.tv('dry'); this.tell(1, 1.4); this.tv('mus', 'march'); this.tv('buff', 10, .3); this.at_(1, () => UI.mission(SGT.siege.goal)); for (let i = 0; i < 6; i++) SFX.drum(1.1, i * .16); SFX.horn(null, 1.1); },
    open() { this.at_(5, () => { this.tv('star', 8, W.cs.Z(-30)); this.at_(2.2, () => { UI.big('큰 별이 양평성에 떨어졌다', '星墜'); this.rout(s => s.z < W.cs.zf && rnd() < .5); }); }); }
  },
  // ── 고평릉: 한 시진 ──
  w09: {
    both0() {
      const D = [[-34, 24, '무기고', '武庫'], [34, 8, '사마문', '司馬門'], [-33, -24, '태후궁', '永寧宮'], [27, -40, '낙수 부교', '洛水浮橋']], M = new Merge(); M.brick = new Surf('brick', 4.4); for (const [x, z, n, han] of D) { const b = spot(x, z, n, 'seize'); M.brick.add(box(5.4, .5, 5.4), '#b8b4ba', TM(x, .2, z)); W.tops.push([x - 2.7, x + 2.7, z - 2.7, z + 2.7, () => .45]); M.add(cyl(.12, .18, 9, 8), '#2a1c14', TM(x, 4.6, z)); const f = flag(x + .1, z, 8.8, flagMat(this.foe.col, FCH[this.foe.id]), 1.7); W.g.add(f); b.fl.push(f); W.cols.push([x, z, .5]); for (const s of [-1, 1]) { M.add(cyl(.1, .14, 3.4, 7), '#5a1a16', TM(x + s * 2.1, 2, z + 2.4)); W.fires.push([x + s * 3.6, 1, z + 2, .8]); M.add(loft([[0, 0, 0, .16, .16], [0, .6, 0, .2, .2], [0, .8, 0, .46, .46], [0, .95, 0, .42, .42]], 10), '#2a2628', TM(x + s * 3.6, 0, z + 2), { metal: 1 }); } M.add(box(4.7, .22, .22), '#5a1a16', TM(x, 3.6, z + 2.4)); const m = new THREE.Mesh(new THREE.PlaneGeometry(2.9, .97), new THREE.MeshStandardMaterial({ map: signTex(han), roughness: .8, side: THREE.DoubleSide })); m.position.set(x, 3, z + 2.45); W.g.add(m); } W.g.add(M.mesh()); { const q = M.brick.mesh(); q && W.g.add(q); } const h0 = W.h; W.h = (x, z) => W.up(x, z) || h0(x, z);
      W.bases.forEach(b => { b.need = b.max = 44; });
    },
    begin() { const M = this.max; this.left = [210, 175, 155, 145][Math.min(3, this.cfg.diff)]; this.ph_ = 0; this.wn = [.36, .18]; W.bases.forEach((b, i) => this.squad(1, b.x, b.z, Math.round(M * .12), { r: 7, base: i })); this.squad(0, 0, 52, Math.round(M * .2), { r: 7, yaw: PI, ban: 3 }); this.squad(1, 0, 20, Math.round(M * .12), { r: 8 }); UI.mission('조상이 오기 전에 네 곳을 손에 넣어라'); this.tell(1, 7); },
    tick(raw) {
      if (this.ph_ > 0) return; this.left -= raw; const n = W.bases.filter(b => b.own === 1).length, b = near1(); this.hud = `조상이 알아차리기까지 ${mmss(this.left)} · 남은 곳 ${n}`; if (b) this.gset(b.x, b.z, `${b.name} · 수비병 ${b.need}`); if (this.left < 40 && this.once_('hy')) { UI.toast('성 밖으로 달아난 자가 있다. 서둘러라'); SFX.gong(.6); } if (this.left <= 0) this.fail('조상이 황제를 끼고 군사를 일으켰다');
    },
    take() { const n = W.bases.filter(b => b.own === 1).length; if (n) { if (n < 3) this.sendOff(this.lead().pos.x + 10, this.lead().pos.z - 12, 10); return; } this.ph_ = 1; this.hud = ''; this.gset(null); if (this.left > 60) this.bonus += 220; UI.big('낙양의 문이 모두 닫혔다', '閉城'); this.sayX('huanfan', 2); this.at_(4, () => UI.toast('환범이 싸우라 외쳤으나, 조상은 밤새 칼을 쥐었다 놓았다')); this.squad(1, 0, -36, Math.round(this.max * .16), { r: 9, hur: 1 }); this.at_(7, () => { while (this.officers.length) this.sendOff(10, -20, 8); }); this.at_(9, () => this.callBoss(0, -34)); }
  },
  // ── 호로관: 셋이 한 사람을 ──
  q01: {
    begin() { const M = this.max; this.ph_ = 0; this.wn = [.36, .2]; this.squad(0, 0, -47, Math.round(M * .2), { r: 9, yaw: 0, ban: 3 }); this.squad(1, 0, 10, Math.round(M * .34), { r: 15 }); this.gset(0, -10, '제후의 군사'); UI.mission('덤비는 제후의 장수를 차례로 베어라'); this.at_(4, () => TALE.q01.next.call(this)); },
    next() { const id = ['fangyue', 'mushun', 'wuanguo'][this.ph_]; if (!id) return; const P = this.lead().pos, f = this.officer(id, clamp(P.x + rand(-6, 6), -40, 40), clamp(P.z + 17, -30, 44), 0, 8); f.maxhp = f.hp = f.maxhp * [.42, .5, .72][this.ph_]; this.tgt = f; },
    tick() {
      const f = this.tgt; if (f && !isDead(f) && !this.bossOut) this.gset(f.pos.x, f.pos.z, f.L.ko); if (this.ph_ < 3) this.hud = `쓰러진 제후의 장수 ${this.ph_} / 3`; else if (this.ph_ === 3) { this.hud = ''; if (f && f.id === 'zhangfei' && (f.hp < f.maxhp * .7 || this.time - this.t3 > 26) && this.once_('gy')) { UI.toast('청룡도를 든 사내가 말에 박차를 가했다'); this.callBoss(clamp(f.pos.x - 9, -40, 40), clamp(f.pos.z + 12, -40, 40)); this.ph_ = 4; } }
      else if (this.ph_ === 4) { const b = this.foes.find(q => q.boss); if (b && !this.b4) this.b4 = this.time; if (this.b4 && this.time - this.b4 > 9 && this.once_('lb')) { const P = this.lead().pos; const g = this.officer('liubei', clamp(P.x + 12, -40, 40), clamp(P.z + 8, -40, 44), 0, 0); g.flr = .4; g.maxhp = g.hp = g.maxhp * 1.2; this.tell(1, 4.4); this.at_(7, () => UI.big('세 사람이 회전등처럼 에워쌌다', '三英')); } }
    },
    down(A) { if (this.ph_ < 3 && this.tgt === A) { this.ph_++; this.tgt = null; this.at_(1.6, () => UI.toast([`${A.L.ko}은 다섯 합을 버티지 못했다`, `${A.L.ko}의 창이 부러졌다`, `${A.L.ko}의 철퇴가 땅에 떨어졌다. 아무도 나서지 않는다`][this.ph_ - 1])); if (this.ph_ < 3) this.at_(4.2, () => TALE.q01.next.call(this)); else this.at_(5.2, () => { const P = this.lead().pos, f = this.tgt = this.officer('zhangfei', clamp(P.x, -36, 36), clamp(P.z + 18, -30, 44), 0, 0); f.flr = .4; f.maxhp = f.hp = f.maxhp * 1.6; this.t3 = this.time; this.wn = [.24, .2]; UI.mission('장비를 물리쳐라'); }); } },
    end() { this.b4 = 0; for (const f of this.foes) if (!isDead(f)) { f.inv = 99; f.ai.t = 99; f.next = null; } }
  },
  // ── 장안: 안에서 열린 문 ──
  q02: {
    begin() { this.at_(8, () => UI.toast('왕윤의 군사는 적고, 성벽은 길다')); },
    tick() {
      if (this.bossOut || this.left > 9e8) return; const T = 185 - this.left; if (T > 40 && this.once_('w')) UI.toast('성안에서 수군거리는 소리가 들린다'); if (T < 84 || !this.once_('tr')) return; this.left = 1e9; this.hud = ''; const cs = W.cs, M = this.max; UI.big('성문이 안에서 열렸다', '叛', 1); SFX.gong(1.2); SFX.slam(1.4); this.shake(1); this.tell(1, 1); SG.open('us'); for (const e of SG.E) { if (e.k === 'lad' && e.st) SG.set(e, 4); if (e.k === 'ram' && (e.st === 1 || e.st === 2)) SG.set(e, 4); if (e.k === 'cat') SG.set(e, 3); } UI.mission('성안으로 밀려드는 적을 막아라'); this.squad(1, 0, cs.Z(-12), Math.round(M * .12), { r: 5 }); this.squad(1, 0, cs.Z(9), Math.round(M * .18), { r: 7, hur: 1 }); this.at_(6, () => this.sayX('wangyun')); this.at_(11, () => { this.join_('lubu', '여포가 적토마를 버리고 성벽으로 뛰어 올라왔다'); this.tv('buff', 10, .35); }); this.at_(16, () => { while (this.officers.length > 1) this.officers.pop(); this.sendOff(0, cs.Z(-14), 8); }); this.at_(30, () => this.callBoss(0, cs.Z(22)));
    }
  },
  // ── 원문: 화살 하나 ──
  q03: {
    begin() { const M = this.max; this.ph_ = 0; this.aimN = 0; this.wn = [.4, .2]; this.squad(0, 0, 26, Math.round(M * .16), { r: 8, yaw: PI, ban: 3 }); this.squad(1, -14, -8, Math.round(M * .24), { r: 11 }); this.squad(1, 16, -14, Math.round(M * .14), { r: 8 }); UI.mission('기령의 군사를 원문 앞에서 밀어내라'); this.at_(5, () => UI.toast('기령의 삼만이 유비의 오천을 삼키려 한다. 그 사이를 막아서라')); },
    tick(raw, dt) {
      if (this.am_) { this.aimTick(raw); this.hud = ''; return; } if (this.bossOut || this.ph_ > 0) return; const n = Math.max(0, 60 - this.kos_()); this.hud = n ? `밀어낼 군사 ${n}` : ''; const f = this.foes.find(q => !isDead(q)); this.gset(...(f ? [f.pos.x, f.pos.z, f.L.ko] : [0, -12, '원술군'])); if (n < 34 && this.once_('o1')) this.sendOff(-12, -16, 10); if (!n && this.once_('o2')) this.sendOff(12, -16, 10); if (!n && !f && !this.officers.length && this.once_('b')) { this.ph_ = 1; this.gset(null); this.at_(1.4, () => this.callBoss(0, -20)); }
    },
    // 기령이 물러서면, 판이 아니라 화살로 끝낸다
    trc(f) {
      if (this.ph_ > 1) return this.ph_ < 4 ? undefined : false; this.ph_ = 2; DU.clear(f); if (f.ride) f.unhorse(); f.free(); f.next = null; f.inv = 1e9; f.ai.t = 1e9; f.du6 = 0; f.hp = Math.max(f.hp, f.maxhp * .2); this.tv('noring'); for (const s of this.S) if (s.on && s.k === 'cav') s.on = 0; this.wn = [0, 0]; this.tv('still', 1); this.f3 = f; READ.sq = null; READ.tT = 999; UI.big('여포가 두 군사의 한가운데로 걸어 들어갔다', '止'); SFX.gong(1.1); this.tv('mus', 'palace'); for (const s of this.S) if (s.on && Math.abs(s.x) < 8) s.x = (s.x < 0 ? -1 : 1) * rand(8.5, 17); this.tell(0, 1.8); this.at_(6.4, () => this.sayX('liubei')); this.at_(9.6, () => { f.pos.set(-7, 0, -6); f.yaw = PI; this.tell(1); }); this.at_(12.4, () => this.tv('aimOn'));
    },
    shot(ok) {
      if (ok) { if (this.aimN === 1) this.bonus += 300; this.ph_ = 4; this.at_(1.2, () => { this.tv('aimOff'); UI.big('화극의 가지를 맞혔다', '一箭'); this.sayX('jiling', 1.4); this.at_(4.6, () => { this.truce(this.f3); }); }); return; }
      this.at_(.9, () => { this.tv('aimOff'); UI.big('화살이 빗나갔다', '失', 1); UI.toast('원술군이 다시 움직인다. 밀어내고 한 번 더 쏘아라'); this.tv('still', 0); READ.tT = 12; UI.mission('원술군을 밀어내고 다시 쏘아라'); this.squad(1, 0, -16, Math.round(this.max * .22), { r: 9, hur: 1 }); this.ph_ = 3; const k0 = this.kos_(); const w = () => { if (!this.on || this.over) return; const n = Math.max(0, 24 - (this.kos_() - k0)); this.hud = n ? `밀어낼 군사 ${n}` : ''; if (n) { this.at_(.3, w); return; } this.tv('still', 1); READ.sq = null; READ.tT = 999; for (const s of this.S) if (s.on && Math.abs(s.x) < 8) s.x = (s.x < 0 ? -1 : 1) * rand(8.5, 17); this.at_(1.4, () => this.tv('aimOn')); }; w(); });
    }
  },
  // ── 기성: 돌아갈 곳이 없다 ──
  q04: {
    begin() { const M = this.max; this.ph_ = 0; this.wn = [.36, .12]; this.squad(0, 0, 40, 10, { r: 6, kind: 'cav', yaw: PI }); this.squad(1, 0, 10, Math.round(M * .26), { r: 12 }); this.gset(0, -42, '기성 성문'); UI.mission('하후연의 앞군을 뚫고 기성으로 돌아가라'); this.at_(4, () => this.sendOff(0, 6, 10)); },
    tick(raw) {
      const P = this.lead().pos, M = this.max; if (this.ph_ === 0) { this.hud = `기성까지 ${Math.max(0, Math.round(P.z + 36))}걸음`; if (P.z < -31) { this.ph_ = 1; this.hud = ''; this.gset(null); this.tell(0, .4); this.at_(3.6, () => { this.tv('wallF', 1); UI.big('성벽의 깃발이 바뀌었다', '閉'); this.sayX('yangfu', 1); }); for (let i = 0; i < 4; i++) this.at_(5.2 + i * 1.7, () => READ.volley(this.net ? this.alt() : this.P)); this.at_(8.4, () => { this.tell(1); this.wn = [.5, .05]; for (const [x, z] of [[-26, -20], [26, -18], [0, 4], [-6, 24]]) this.squad(1, x, z, Math.round(M * .11), { r: 7, hur: 1 }); this.sendOff(0, -6, 10); }); this.at_(12.4, () => { this.ph_ = 2; UI.mission('포위를 뚫고 남쪽으로 빠져나가라'); this.gset(0, 46, '남쪽 길'); this.join_('pangde'); if (!this.net) this.at_(1.5, () => this.mateJoin('madai')); }); } }
      else if (this.ph_ === 2) { this.hud = `남쪽 길까지 ${Math.max(0, Math.round(42 - P.z))}걸음`; if (P.z > 38) { this.ph_ = 3; this.hud = ''; this.gset(null); this.at_(.6, () => this.callBoss(0, 16)); } }
    }
  }
});
