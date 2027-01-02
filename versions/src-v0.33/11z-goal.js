// ───────────────────────── 11z. 전장마다 다른 목표 ─────────────────────────
// 자유 전투에서 '진 세 곳'뿐이던 전장을 넷으로 더 나눈다. 이야기와 협동 전투는 예전 그대로다
// burn 군량 더미를 불태운다 · head 적장을 차례로 벤다 · morale 몰아쳐 기세를 올린다 · hill 길목을 빼앗고 버틴다
const AIMS = { burn: '군량 더미 여섯 곳을 불태우고 총대장을 쳐라', head: '적장 셋을 차례로 베고 총대장을 끌어내라', morale: '쉬지 않고 몰아쳐 기세를 백까지 올려라', hill: '북쪽 길목을 빼앗고 버텨 내 땅으로 만들어라' };
const AIMOF = { burn: 'chibi bowang wuchao xiakou jiangbian', head: 'hulao baima jiameng dingjun changsha taoxi', morale: 'guangzong puyang liaodong nanzhong jiangdong xiaopei', hill: 'changban jieting fancheng mumen nanjun tianshui' };
const AIMX = { chibi: '바람이 바뀌기 전에 적의 군량 더미 여섯 곳을 불태워라', wuchao: '오소의 군량 더미 여섯 곳을 불태워라', bowang: '마른 숲의 바람을 타고 군량 더미 여섯 곳을 불태워라', hulao: '관문 앞의 적장 셋을 차례로 베고 총대장을 끌어내라', jieting: '가정의 길목을 빼앗고 버텨라' };
for (const k in AIMOF) for (const id of AIMOF[k].split(' ')) { const S = STAGES[id]; S.aim = k; S.fg = AIMX[id] || AIMS[k]; }
Object.assign(G, {
  obBegin(k) {
    const A = this.obj_ = { k, n: 0, t: 0, m: 35, lv: 0, c: 0 }; for (const b of W.bases) { b.own = 2; b.need = b.max = 0; }
    if (k === 'burn') { this.left = 330; this.pyre = []; for (const b of W.bases) { const fa = Math.atan2(-b.z, -b.x); for (const [a, R] of [[.42, 5.2], [-.5, 5.6]]) this.pile(b.x + Math.cos(fa + a) * R, b.z + Math.sin(fa + a) * R, b.i * 2 + (a > 0 ? 0 : 1)); } UI.mission('군량 더미를 불태워라'); }
    if (k === 'head') { UI.mission('적장 셋을 베어라'); this.at_(2.2, () => this.sendOff(rand(-6, 6), 20, 14)); }
    if (k === 'morale') UI.mission('몰아쳐 기세를 올려라');
    if (k === 'hill') { A.b = W.bases[2] || W.bases[0]; A.b.own = 1; A.b.name = '북쪽 길목'; UI.mission('북쪽 길목을 빼앗고 버텨라'); }
  },
  // 군량 더미: 섬과 궤짝을 쌓고 짚을 덮었다
  pile(x, z, i) {
    const M = new Merge(), r = seeded(31 + i * 7), sk = ['#a08a5c', '#8e7848', '#b09a6a', '#96804e'], wd = ['#6a4a2e', '#5a3e26']; for (let q = 0; q < 11; q++) { const l = q < 6 ? 0 : q < 10 ? 1 : 2, a = (q - [0, 6, 10][l]) / [6, 4, 1][l] * TAU + r(), d = [.78, .45, 0][l]; M.add(sph(.44, 9, 7), sk[q % 4], TM(x + Math.cos(a) * d, .28 + l * .46, z + Math.sin(a) * d, 0, a, 0, 1.15, .68, .82)); }
    for (const [a, d, s] of [[.9, 1.35, .72], [2.6, 1.4, .6], [4.4, 1.3, .66]]) M.add(box(s, s, s), wd[(a * 3 | 0) % 2], TM(x + Math.cos(a) * d, s / 2, z + Math.sin(a) * d, 0, a + r())); for (let q = 0; q < 16; q++) { const a = r() * TAU, d = r() * 1.5; M.add(box(.03, .02, .5 + r() * .5), '#c0a458', TM(x + Math.cos(a) * d, .06 + (1.5 - d) * .8, z + Math.sin(a) * d, (r() - .5), a, 0)); }
    const m = M.mesh('pile'); W.g.add(m); W.cols.push([x, z, 1.35]); const hp = 300 * this.D.hp; this.pyre.push({ x, z, hp, mhp: hp, on: 1, m, t: 0, i });
  },
  obHit(A, h, base, x, z) {
    if (this.obj_.k !== 'burn') return; for (const p of this.pyre) { if (!p.on) continue; const dx = p.x - x, dz = p.z - z, d = hyp(dx, dz); if (d > h.r + 1.3) continue; if (h.s !== 'circ' && d > 1.8 && (dx * Math.sin(A.yaw) + dz * Math.cos(A.yaw)) / d < .3) continue; if (h.once) { if (h.once.has(p)) continue; h.once.add(p); } p.hp -= base; FX.dust(p.x, p.z, 3, .8, 2, '#b09a5a'); FX.sparks(p.x, 1, p.z, 6, '#ffb45a', 7); SFX.play('armor', .4, .5, { gap: .06 }); if (p.hp <= 0) this.ignite(p); }
  },
  ignite(p) {
    const A = this.obj_; p.on = 0; A.n++; FX.ball(p.x, 1.1, p.z, 2.4, '#ff8a3a', .9); FX.geyser(p.x, p.z, 2.6); FX.dring(p.x, p.z, 4.5); AIR.lamp(p.x, 1.6, p.z, '#ff8a3a', 60, .9, 16); SFX.boom(1); SFX.play('fire', .7, .8); this.shake(.6); const c = p.m.material; if (c.color) c.color.set('#3a2c24'); this.drop(p.x + 2, p.z + 1, A.n % 2 ? 'bun' : pick(['wine', 'power'])); UI.big(`군량을 불태웠다 · ${A.n} / ${this.pyre.length}`, '焚', 1);
    if (A.n >= this.pyre.length) return this.obDone('적의 군량이 모두 재가 되었다', '燼'); if ((A.n === 2 || A.n === 4) && this.officers.length) FX.after(2, () => this.on && !this.over && this.officers.length && this.sendOff(p.x * .8, p.z * .8 + 3, 12));
  },
  obDone(t, h) { this.obj_ = null; this.hud = ''; this.officers.length = 0; SFX.gong(1); UI.big(t, h); UI.mission(this.foes.some(f => !isDead(f)) ? '남은 적장을 베어라' : '총대장이 나선다'); FX.after(2, () => this.on && !this.over && this.check()); },
  obTick(raw, dt) {
    const A = this.obj_, P = this.P.pos; A.t += dt;
    if (A.k === 'burn') { this.left -= raw; this.hud = `군량 더미 ${A.n} / ${this.pyre.length} · 원군이 닿기까지 ${mmss(Math.max(0, this.left))}`; if (this.left <= 0) this.fail('적의 원군이 들이닥쳤다'); }
    else if (A.k === 'head') this.hud = `벤 적장 ${'●'.repeat(Math.min(3, A.n))}${'○'.repeat(Math.max(0, 3 - A.n))}`;
    else if (A.k === 'morale') {
      const f = this.foes.filter(f => !isDead(f)).length; A.m = Math.min(100, A.m - dt * (.17 + f * .22)); this.hud = `기세 ${Math.max(0, Math.round(A.m))} / 100${f ? ' · 적장이 버티고 있다' : ''}`; if (A.m >= [56, 72, 87][A.lv] && this.officers.length) { A.lv++; const a = Math.atan2(-P.x, -P.z) + rand(-.4, .4); this.sendOff(P.x + Math.sin(a) * 18, P.z + Math.cos(a) * 18, 12); UI.toast('적장이 나와 적의 기세를 돋운다'); }
      if (A.m < 18 && (A.w = (A.w || 0) - dt) <= 0) { A.w = 9; UI.toast('아군의 기세가 꺾인다! 더 몰아쳐라'); SFX.drum(1); } if (A.m <= 0) return this.fail('아군이 무너졌다'); if (A.m >= 100) this.obDone('적진이 무너진다', '勢');
    } else if (A.k === 'hill') {
      const b = A.b, R = 12, inn = hyp(P.x - b.x, P.z - b.z) < R; let n = 0; for (const s of this.S) if (s.on && s.team === 1 && s.hp > 0 && hyp(s.x - b.x, s.z - b.z) < R) n++; A.c = clamp(A.c + dt * (inn ? n > 24 ? .7 : n > 11 ? 1.25 : 1.9 : -.5), 0, 100); this.hud = inn ? `길목 장악 ${Math.floor(A.c)}%${n > 24 ? ' · 적이 너무 많다' : ''}` : `길목 장악 ${Math.floor(A.c)}% · 길목으로 돌아가라`;
      if (inn && (A.w = (A.w ?? 4) - dt) <= 0) { A.w = 8; const a = rnd() * TAU; this.squad(1, b.x + Math.sin(a) * 23, b.z + Math.cos(a) * 23, Math.round(this.max * .05), { r: 3, hur: 1 }); } if (A.c >= [22, 50, 76][A.lv] && this.officers.length) { A.lv++; const a = Math.atan2(-b.x, -b.z) + rand(-.6, .6); this.sendOff(b.x + Math.sin(a) * 17, b.z + Math.cos(a) * 17, 10); }
      if (A.c >= 100) { b.own = 1; b.need = 0; const q = this.officers; this.officers = []; this.obDone('길목을 차지했다', '奪'); this.take(b); this.officers = []; q.length = 0; }
    }
  },
  obGoal() {
    const A = this.obj_, P = this.P.pos; if (A.k === 'hill') return { x: A.b.x, z: A.b.z, own: 1, tag: `${A.b.name} ${Math.floor(A.c)}%` };
    const p = this.pyre.filter(p => p.on).sort((a, b) => hyp(a.x - P.x, a.z - P.z) - hyp(b.x - P.x, b.z - P.z))[0]; return p ? { x: p.x, z: p.z, own: 1, tag: `군량 더미 ${Math.ceil(p.hp / p.mhp * 100)}%` } : null;
  }
});
{
  const W_ = (k, f) => { const o = G[k]; G[k] = function (...a) { return f.call(this, o, a); }; };
  W_('begin', function (o, a) { this.obj_ = null; this.pyre = null; const r = o.apply(this, a), S = STAGES[a[0].stage]; if (this.kind === 'war' && !this.cp && !this.net && S.aim) this.obBegin(S.aim); return r; });
  W_('end', function (o, a) { this.obj_ = null; this.pyre = null; return o.apply(this, a); });
  W_('goals', function (o, a) { if (this.obj_ && !this.bossOut && (this.obj_.k === 'burn' || this.obj_.k === 'hill')) { this.goal = this.obGoal(); return; } const r = o.apply(this, a), q = this.goal; if (this.obj_ && q && q.tag && hyp(q.x - this.P.pos.x, q.z - this.P.pos.z) < 26) q.tag = ''; return r; });
  W_('clock', function (o, a) { o.apply(this, a); const [raw, dt] = a; if (this.obj_ && !this.over && !this.bossOut) this.obTick(raw, dt); if (this.pyre) for (const p of this.pyre) if (!p.on && (p.t -= dt) <= 0) { p.t = .13; p.s = (p.s || 0) + 1; const d = hyp(p.x - this.P.pos.x, p.z - this.P.pos.z); if (d > 62) continue; for (let i = 0; i < (d < 30 ? 2 : 1); i++) Parts.one(p.x + rand(-.9, .9), rand(.3, .9), p.z + rand(-.9, .9), rand(-.2, .2), rand(1.2, 2.4), rand(-.2, .2), 2, rand(.7, 1.2), rand(.5, .9), col('#ff7a26'), 0, .4); if (p.s % 4 === 0) Parts.one(p.x + rand(-.4, .4), 1.9, p.z + rand(-.4, .4), rand(.1, .6), rand(1.4, 2.2), rand(-.2, .2), 7, rand(1, 1.5), rand(2.2, 3.4), col('#1c1816'), 0, .15); if (p.s % 9 === 0) AIR.lamp(p.x, 1.5, p.z, '#ff8a3a', 16, 1.3, 9); } });
  W_('onKill', function (o, a) { const r = o.apply(this, a), A = a[1]; if (this.on && !this.over && this.obj_ && this.obj_.k === 'morale' && A && A.isP) this.obj_.m += .42 * (this.combo > 60 ? 1.3 : 1); return r; });
  W_('check', function (o, a) {
    const A = this.obj_; if (!A || this.over || this.bossOut) return o.apply(this, a); if (A.k === 'morale') { A.m += 8; return; } if (A.k !== 'head') return; const al = this.foes.filter(f => !isDead(f)).length; A.n++; if (al) { UI.mission(`남은 적장 ${al + this.officers.length}`); return; }
    if (this.officers.length) { UI.mission(`남은 적장 ${this.officers.length}`); const n = A.lv++ ? 1 : Math.min(2, this.officers.length); for (let i = 0; i < n; i++) FX.after(2 + i * 4.5, () => { if (!this.on || this.over || !this.officers.length) return; const P = this.P.pos, q = Math.atan2(-P.x, -P.z) + (i ? 1 : -.4); this.sendOff(P.x + Math.sin(q) * 19, P.z + Math.cos(q) * 19, 12); }); } else this.obDone('적장이 모두 쓰러졌다', '斬');
  });
}
