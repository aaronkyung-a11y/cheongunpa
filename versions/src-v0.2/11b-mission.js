// ───────────────────────── 11b. 임무와 연출 ─────────────────────────
const isDead = f => f.st === 'dead' || f.st === 'gone';
Object.assign(G, {
  // 어느 편으로 싸우고 누가 나오는지 미리 정한다(모델을 먼저 불러오기 위해)
  plan(cfg) {
    const St = STAGES[cfg.stage], Hr = HEROES[cfg.hero], mine = FSIDE[Hr.fac][Object.keys(STAGES).indexOf(cfg.stage)], A = St.sides.find(s => s[0] === mine) || St.sides[0], E = St.sides.find(s => s !== A); let off = E[3].slice(), boss = E[4];
    if (boss === cfg.hero) boss = { zhaoyun: 'machao', guanyu: 'zhangfei', lubu: 'zhangliao', ganning: 'zhoutai', xiahou: 'dianwei', zhangliao: 'xiahou', zhuge: 'zhaoyun' }[boss] || 'xuchu';
    if (cfg.stage === 'chibi' && E[0] === 'wu') off = ['huanggai', 'zhoutai', 'sun']; if (cfg.stage === 'chibi' && E[0] === 'wei') off = ['zhanghe', 'caoren', 'zhangliao']; if (cfg.stage === 'changban' && E[0] === 'shu') off = ['weiyan', 'huangzhong', 'zhangfei']; if (cfg.stage === 'changban' && E[0] === 'wei') off = ['zhanghe', 'caoren', 'dianwei']; if (cfg.stage === 'wuzhang' && E[0] === 'shu') off = ['wangping', 'jiangwei', 'weiyan']; if (cfg.stage === 'hefei' && E[0] === 'wu') off = ['lingtong', 'panzhang', 'ganning'];
    off = off.filter(o => o !== cfg.hero && o !== boss); const spare = { wei: ['xuchu', 'yuejin'], wu: ['zhoutai', 'zhuran'], shu: ['liaohua', 'guanping'], ally: ['gongsun', 'yanliang'], dong: ['xurong', 'lijue'] }[E[0]]; while (off.length < 3) off.push(spare.find(o => !off.includes(o) && o !== boss) || 'xuchu'); return { A, E, off, boss };
  },
  begin(cfg) {
    this.cfg = cfg; this.end(); const St = STAGES[cfg.stage], Hr = HEROES[cfg.hero], pl = this.plan(cfg), rush = cfg.mode === 'rush'; this.D = DIFF[cfg.diff]; this.kind = rush ? 'rush' : St.kind; const si = a => ({ id: a[0], ko: a[1], col: a[2] }); this.ally = si(pl.A); this.foe = si(pl.E); buildWorld(cfg.stage, this.foe, this.ally, rush); this.colE = C(this.foe.col).multiplyScalar(1.5); this.colA = C(this.ally.col).multiplyScalar(1.7); this.colC = C('#a8761a');
    this.max = [100, 160, 230][Q.level]; this.caps = { spear: this.max * .6 | 0, sword: this.max * .5 | 0, archer: 26, heavy: 26 }; this.army = new Army(this.caps); scene.add(this.army.g); this.S = [];
    if (!this.aIM) { const g = new THREE.CylinderGeometry(.014, .014, .9, 5); g.rotateX(PI / 2); this.aIM = new THREE.InstancedMesh(g, new THREE.MeshBasicMaterial({ color: '#1a120c' }), 80); this.aIM.frustumCulled = false; } scene.add(this.aIM); this.aIM.count = 0;
    const P = this.P = new Actor(cfg.hero, 0, 1), K_ = this.kind; P.maxhp = P.hp = Hr.stat.hp * 1.25; P.yaw = PI; P.gauge = 30; P.pos.set(0, 0, K_ === 'guard' ? 9 : K_ === 'break' ? 54 : 50); this.officers = pl.off; this.boss = pl.boss;
    this.foes = []; this.ko = this.combo = this.maxC = 0; this.time = 0; this.oko = 0; this.on = true; this.over = 0; this.goal = null; this.wT = 0; this.slow = this.hs = 0; this.cine = this.intro = null; this.last = null; this.arrows = []; this.n3 = 0; this.evt = 0; this.tokN = 0; this.flash = 0; this.final = 0; this.won = 0; this.bossOut = 0; this.last_ = 0; this.left = 0; this.gi = 0; this.wv = 0; this.wvT = 0; this.dim = 0; this.lost = ''; this.hud = ''; CAM.yaw = PI; CAM.pit = .26; CAM.snap = 1; const M = this.max;
    for (const b of W.bases) { b.own = 1; b.need = b.max = rush || b.flag ? 0 : 50; b.cap = 0; if (b.flag) b.hp = b.mhp = 620 * this.D.hp; }
    if (rush) { this.left = 180; this.squad(1, 0, 34, M * .22 | 0, { r: 14 }); this.squad(1, 0, 8, M * .22 | 0, { r: 16 }); for (const b of W.bases) b.own = 2; UI.mission('3분 동안 한 명이라도 더'); }
    else if (K_ === 'war') { W.bases.forEach((b, i) => this.squad(1, b.x, b.z, Math.round(M * .1), { r: 9, base: i })); this.squad(0, 0, 45, Math.round(M * .17), { r: 9, yaw: PI }); this.squad(1, 0, 24, Math.round(M * .3), { r: 12 }); UI.mission('진 세 곳을 빼앗아라'); }
    else if (K_ === 'break') { this.squad(0, 0, 57, 9, { r: 5, yaw: PI }); this.squad(1, 0, 36, Math.round(M * .4), { r: 13 }); this.need = 60; UI.mission('포위망을 뚫고 북쪽으로'); }
    else if (K_ === 'blitz') { this.left = 480; UI.mission('적 본진의 대장기를 꺾어라'); this.squad(0, 0, 52, Math.round(M * .16), { r: 7, yaw: PI }); W.bases.forEach((b, i) => this.squad(1, b.x, b.z, Math.round(M * .11), { r: 7, base: i })); this.squad(1, 0, 26, Math.round(M * .26), { r: 13 }); }
    else if (K_ === 'guard') { this.squad(0, 0, 0, Math.round(M * .12), { r: 9, yaw: PI }); this.wvT = 5; UI.mission('제단의 등불을 지켜라'); }
    MUS.play(St.song); SFX.amb(.2); SFX.scene(St); SFX.horn(null, 1); for (let i = 0; i < 3; i++)SFX.drum(.8, .3 + i * .7); UI.startBattle(St, this); if (window.__NOCINE) UI.bars(0); else this.openStart(St);
  },
  // ── 출진 장면: 하늘과 대군을 훑고 장수의 등 뒤로 ──
  openStart(St) { this.open = { t: 0, d: 6.4, L: 0 }; UI.bars(1); $('#hud').style.opacity = 0; UI.stage(St); },
  openTick(raw) {
    const O = this.open, P = this.P, St = STAGES[this.cfg.stage]; O.t += raw; U.time.value += raw * .8; if (O.L < St.say.length && O.t > .7 + O.L * 1.9) UI.line('', St.say[O.L++], 1.8); if (O.t > 4.5 && !O.v) { O.v = 1; VO.say(P, 1); } P.ix = P.iz = 0; P.update(raw * .6); this.soldiers(raw * .25, raw * .25); FX.update(raw); worldTick(raw, P.pos.x, P.pos.z - 12);
    if (O.t >= O.d) { this.open = null; UI.bars(0); $('#hud').style.opacity = ''; $('#stage').classList.remove('on'); CAM.snap = 1; UI.hint(); }
  },
  goals() {
    const P = this.P, k = this.kind; if (k === 'break' && !this.bossOut) { const g = W.gates[this.gi]; this.goal = g ? { x: g.x, z: g.z, own: 1, tag: this.need > 0 ? `${g.name} · 수비병 ${this.need}` : `${g.name} · 적장` } : null; return; }
    if (k === 'guard') { this.goal = null; return; } if (this.bossOut) return; const L = W.bases.filter(b => b.own === 1); if (L.length) { this.goal = L.reduce((a, b) => hyp(a.x - P.pos.x, a.z - P.pos.z) <= hyp(b.x - P.pos.x, b.z - P.pos.z) ? a : b); this.goal.tag = this.goal.flag ? `${this.goal.name} · ${Math.ceil(this.goal.hp / this.goal.mhp * 100)}%` : this.goal.need > 0 ? `${this.goal.name} · 수비병 ${this.goal.need}` : `${this.goal.name} · 수비대장`; }
  },
  clock(raw, dt) {
    const k = this.kind; if (k === 'rush') { this.left -= raw; if (this.left <= 0) { this.over = 3; this.oT = 0; MUS.stop(); SFX.gong(1); UI.big('싸움 끝', '終'); } return; }
    if (k === 'blitz') { this.left -= raw; const t = Math.max(0, Math.ceil(this.left)); this.hud = `날이 밝기까지 ${t / 60 | 0}:${String(t % 60).padStart(2, '0')} · 대장기 ${W.bases.filter(b => b.own === 1).length}`; if (this.bossOut) this.hud = `날이 밝기까지 ${t / 60 | 0}:${String(t % 60).padStart(2, '0')}`; if (this.left <= 0) this.fail('날이 밝아 적이 포위를 마쳤다'); }
    if (k === 'break') this.hud = this.bossOut ? '' : `포위망 ${this.gi + 1} / 3`;
    if (k === 'guard') { // 제단 안으로 들어온 적이 등불을 끈다
      let n = 0; for (const s of this.S) if (s.on && s.team === 1 && s.hp > 0 && !(s.charm > 0) && s.st === 'walk' && hyp(s.x, s.z) < 6.4) n++; const on = W.lamps.filter(l => l.on); this.dim = n ? this.dim + Math.min(n, 7) * dt * .017 : Math.max(0, this.dim - dt * .08); if (n && (this.dT = (this.dT || 0) - dt) <= 0) { this.dT = 6; UI.toast('적이 등불에 손을 댄다! 제단으로 돌아가라'); SFX.gong(.4); }
      if (this.dim >= 1 && on.length) { this.dim = 0; const l = pick(on); l.on = 0; Parts.one(l.x, l.y + .3, l.z, 0, 1.2, 0, 7, 1.4, 2, col('#2a2a30'), 0, .3); SFX.gong(.7); UI.big(`등불이 꺼졌다 · 남은 등불 ${on.length - 1}`, '滅', 1); if (on.length <= 1) this.fail('마지막 등불이 꺼졌다'); } this.hud = `등불 ${'●'.repeat(on.length)}${'○'.repeat(7 - on.length)}` + (this.bossOut ? '' : ` · ${Math.min(5, this.wv)} / 5차`);
    }
  },
  fail(t) { if (this.over) return; this.over = 4; this.oT = 0; this.lost = t; MUS.stop(); SFX.gong(1); UI.big(t, '敗'); },
  // 큰 깃대를 때려 꺾는다
  hitFlag(A, h, base, x, z) { for (const b of W.bases) { if (!b.flag || b.own !== 1) continue; const dx = b.x - x, dz = b.z - z, d = hyp(dx, dz), R = h.r + .7; if (d > R) continue; if (h.s !== 'circ' && d > 1.4 && (dx * Math.sin(A.yaw) + dz * Math.cos(A.yaw)) / d < .35) continue; if (h.once) { if (h.once.has(b)) continue; h.once.add(b); } b.hp -= base; b.sk = .3; FX.sparks(b.x, rand(1, 2.4), b.z, 8, '#ffcf8a', 8); FX.dust(b.x, b.z, 3, .8, 2); this.hs = Math.max(this.hs, .03); SFX.play('armor', .5, .6, { gap: .05 }); if (!b.warn) { b.warn = 1; if (this.officers.length && W.bases.filter(q => q.own === 1).length > 1) this.sendOff(b.x + rand(-3, 3), b.z - 8, 12); } if (b.hp <= 0) this.take(b); } },
  sendOff(x, z, n) { const id = this.officers.shift(); if (!id) return null; const f = this.officer(id, x, z); this.squad(1, x, z, n || 14, { r: 5 }); return f; },
  onKill(s, A) {
    if (!this.on || this.over) return; const mine = A && A.isP; if (this.kind === 'war') { for (const b of W.bases) if (b.own === 1 && b.need > 0 && hyp(b.x - s.x, b.z - s.z) < 21 && mine) { b.need--; if (b.need <= 0) { b.capt = this.spawn(1, 'heavy', b.x + rand(-2, 2), b.z + rand(-2, 2), { cap: 1, base: b.i }); if (!b.capt) this.take(b); else { UI.toast(`${b.name} 수비대장이 나왔다`); FX.quake(b.x, b.z, 2.4, '#8a6a3a'); SFX.drum(1); } } } if (s.cap) { const b = W.bases[s.base]; if (b && b.own === 1) this.take(b); } }
    if (this.kind === 'break' && mine && !this.bossOut && this.need > 0) { this.need--; if (this.need <= 0) { const g = W.gates[this.gi]; if (this.officers.length) this.gOff = this.sendOff(clamp(g.x + rand(-4, 4), -30, 30), g.z + 6, 12); if (!this.gOff) this.openGate(); else UI.toast(`${g.name}의 적장을 베어야 문이 열린다`); } }
  },
  openGate() { const g = W.gates[this.gi]; if (!g || g.open) return; g.open = 1; this.gOff = null; const m = g.m; SFX.slam(1.6); SFX.boom(1); this.shake(.9); FX.quake(g.x, g.z, 4, '#8a7a6a', { rocks: 16 }); FX.run(.7, k => { m.rotation.x = -PI / 2 * k * k; m.position.y = .1 * k; }); FX.dust(g.x, g.z - 2, 40, 4, 8); UI.big(`${g.name}을 뚫었다`, '破'); SFX.horn(null, .8); this.drop(g.x - 2, g.z + 2, 'bun'); this.drop(g.x + 2, g.z + 2, pick(['wine', 'power'])); this.gi++; const n = W.gates[this.gi], z = n ? n.z + 13 : -50; this.squad(1, 0, z, Math.round(this.max * .32), { r: 11 }); this.need = n ? [0, 75, 90][this.gi] : 0; if (!n) this.callBoss(0, -52); },
  take(b) {
    b.own = 0; b.need = 0; SFX.gong(1); SFX.horn(null, .8); if (b.flag) { SFX.slam(1.6); this.shake(1); const p = b.pole, a = Math.atan2(b.x - this.P.pos.x, b.z - this.P.pos.z); FX.run(1.3, k => { const q = k * k * 1.5; p.rotation.set(Math.cos(a) * q, 0, -Math.sin(a) * q, 'XYZ'); }, () => { FX.dust(b.x + Math.sin(a) * 6, b.z + Math.cos(a) * 6, 34, 3, 8); SFX.boom(.8); this.shake(.6); }); UI.big(`${b.name}를 꺾었다`, '折'); } else { const m = flagMat(this.ally.col, FCH[this.ally.id]); b.fl.forEach(f => f.material = m); UI.big(b.name + ' 점령', '奪'); FX.ring(b.x, .4, b.z, 14, { c: '#c8b48a', d: 1, w: 3, y1: 2 }); this.squad(0, b.x, b.z, 9, { r: 5 }); } FX.dust(b.x, b.z, 30, 2, 9);
    this.drop(b.x + 1.5, b.z + 1.5, 'bun'); this.drop(b.x - 1.5, b.z + 1.5, pick(['wine', 'speed'])); for (const s of this.S) if (s.on && s.base === b.i && s.team === 1) s.base = -1;
    if (!b.flag && this.officers.length) FX.after(2.2, () => { if (!this.on || this.over) return; const P = this.P.pos, a = Math.atan2(P.x, P.z) + rand(-.5, .5); this.sendOff(P.x * .4 - Math.sin(a) * 9, P.z * .4 - Math.cos(a) * 14, 16); }); this.check();
  },
  callBoss(x, z) { if (this.bossOut) return; this.bossOut = 1; UI.toast('적진이 술렁인다. 총대장이 나선다'); FX.after(2.8, () => { if (!this.on || this.over) return; MUS.play('boss'); const f = this.officer(this.boss, x, z, 1); this.squad(1, x, z + 2, Math.round(this.max * .2), { r: 9 }); UI.mission(`총대장 ${f.L.ko}${josa(f.L.ko)} 쓰러뜨려라`); this.goal = f.pos; }); },
  onDown(A, o) {
    if (A.isP) { this.over = 1; this.oT = 0; this.slow = 0; this.hs = .5; SFX.amb(.08); MUS.play('title'); SFX.gong(1); UI.bars(1); $('#hud').style.opacity = 0; VO.say(A, 6, 1.1); this.shake(.8); for (const f of this.foes) f.ai && (f.ai.t = 99); return; }
    this.oko++; this.hs = .26; this.slow = 1.5; this.shake(1); SFX.boom(1.4); SFX.gong(.9); FX.ink(A.pos.x, 1.3, A.pos.z, 46, 0, 0, '#5a0808'); FX.ring(A.pos.x, .5, A.pos.z, 8, { c: '#b8a88a', y1: 2, d: .7 }); UI.down(A); VO.foe(A, 9); this.ko++; UI.ko(this.ko); this.drop(A.pos.x + 1, A.pos.z, 'bun'); this.drop(A.pos.x - 1, A.pos.z, pick(['power', 'wine'])); A.tag && A.tag.remove();
    if (A.boss && this.kind !== 'rush') { this.over = 2; this.oT = 0; this.slow = 0; this.final = 1; MUS.stop(); UI.bars(1); setTimeout(() => this.won && this.hide(1), 2600); VO.say(this.P, 5, 2.6); return; } VO.say(this.P, 5, 1.7);
    if (this.kind === 'break' && A === this.gOff) this.openGate(); if (this.kind === 'guard') { const l = W.lamps.find(l => !l.on); if (l) { l.on = 1; FX.fire(l.x, l.y, l.z, 14, .2, '#ffb04a', .7, 3); UI.toast('등불 하나를 다시 밝혔다'); } } this.check();
  },
  check() {
    if (this.over || this.bossOut || this.kind === 'rush' || this.kind === 'break' || this.kind === 'guard') return; const alive = this.foes.some(f => !isDead(f)), left = W.bases.filter(b => b.own === 1).length;
    if (left) { if (!alive) UI.mission(this.kind === 'blitz' ? `남은 대장기 ${left}` : `남은 진 ${left}곳`); return; } if (alive) return; if (this.officers.length) FX.after(2, () => { if (this.on && !this.over && this.officers.length) this.sendOff(0, -20, 14); }); else this.callBoss(0, -44);
  },
  waves(dt) {
    const P = this.P, M = this.max, k = this.kind; if (k === 'guard') { this.guard(dt); } this.wT -= dt; if (this.wT > 0) return; this.wT = .5; let e = 0, a = 0; for (const s of this.S) if (s.on && s.hp > 0) { if (s.team) { if (hyp(s.x - P.pos.x, s.z - P.pos.z) < 27) e++; } else a++; }
    const want = M * ({ rush: .62, war: .44, break: .5, blitz: .5, guard: .1 }[k]) * (this.bossOut ? .8 : 1), g = W.gates[this.gi], zmin = g ? g.z + 3 : -99; if (e < want && k !== 'guard') for (let q = 0; q < 6; q++) { const an = CAM.yaw + PI + (rnd() < .65 ? rand(-1, 1) + PI : rand(-PI, PI)), R = rand(22, 29), x = P.pos.x + Math.sin(an) * R, z = P.pos.z + Math.cos(an) * R; if (hyp(x, z) > W.R + 8 || z < zmin) continue; this.squad(1, x, z, 6, { r: 3 }); break; }
    if (k !== 'rush' && a < M * ({ war: .13, break: .03, blitz: .12, guard: .12 }[k])) k === 'guard' ? this.squad(0, 0, 3, 4, { r: 4 }) : this.squad(0, P.pos.x * .5 + rand(-4, 4), Math.min(56, P.pos.z + 24), 6, { r: 3, yaw: PI });
    if (this.S.length >= M) for (const s of this.S) if (s.on && s.hp > 0 && hyp(s.x - P.pos.x, s.z - P.pos.z) > (k === 'guard' ? 99 : 50) && s.base < 0) { s.on = 0; break; }
    if (k === 'rush') { const T = 180 - this.left; if (T > [40, 85, 130][this.evt]) { this.evt++; const id = this.officers.shift() || this.boss, an = rnd() * TAU; this.officer(id, clamp(P.pos.x + Math.cos(an) * 12, -40, 40), clamp(P.pos.z + Math.sin(an) * 12, -40, 40)); } }
  },
  // 오장원: 세 갈래에서 다섯 차례 몰려온다
  guard(dt) {
    let n = 0; for (const s of this.S) if (s.on && s.team && s.hp > 0) n++; this.wvT -= dt; if (this.sq && this.sq.length) { this.sqT -= dt; if (this.sqT <= 0) { this.sqT = 1.6; const [a, c] = this.sq.shift(); this.squad(1, Math.sin(a) * 50, Math.cos(a) * 50, c, { r: 5, gx: rand(-3, 3), gz: rand(-3, 3), run: rnd() < .62 ? 1 : 0 }); } return; }
    if (this.bossOut || this.wvT > 0 && !(this.wv && n < this.max * .07)) return; if (this.wv >= 5) { if (!this.foes.some(f => !isDead(f)) && n < this.max * .12) this.callBoss(0, -40); return; }
    this.wv++; this.wvT = 48; this.sq = []; this.sqT = 0; const w = this.wv, base = rnd() * TAU, dirs = Math.min(3, 1 + (w >> 1)), tot = this.max * (.3 + w * .09), nm = a => { const d = wrapA(a); return Math.abs(d) < .7 ? '남쪽' : Math.abs(d) > 2.4 ? '북쪽' : d > 0 ? '동쪽' : '서쪽'; }, A = Array.from({ length: dirs }, (_, i) => base + i * TAU / dirs); for (let i = 0; i < 4; i++) for (const a of A) this.sq.push([a + rand(-.2, .2), Math.round(tot / 4 / dirs)]);
    UI.big(`${w}차 공세 · ${[...new Set(A.map(nm))].join('·')}`, '襲', 1); SFX.horn(null, 1); SFX.drum(1); SFX.drum(1, .4); UI.mission('제단의 등불을 지켜라'); if (w > 1 && this.officers.length) FX.after(4, () => { if (this.on && !this.over && this.officers.length) this.sendOff(Math.sin(A[0]) * 30, Math.cos(A[0]) * 30, 8); });
  },
  hide(v) { const e = $('#hud'); if (this.hidden !== v) { this.hidden = v; e.style.opacity = v ? 0 : ''; } },
  endTick(raw) { if (this.final && this.oT > 2.4 && !this.won && this.P.st === 'free') { this.won = 1; this.P.start(compile({ d: 30, k: [[.7, { ...WINP[this.P.L.style], yy: 0, spin: 0 }, 's'], [30, {}]] }, this.P.L.style)); } if (this.over && this.oT > ({ 1: 6.4, 2: 7.2, 3: 2.8, 4: 3 }[this.over]) && this.on) { this.on = false; this.won = 0; this.hidden = 0; UI.bars(0); $('#hud').style.opacity = ''; UI.result(this.over); } }
});
