// ───────────────────────── 11s. 이야기도 둘이서 ─────────────────────────
// 방장이 그 장의 주인공을 맡고, 짝은 곁에서 함께 싸운다. 사건은 방장이 벌이고 여기서 짝의 화면에 옮긴다
const DUETS = { ch01: 'guanyu', ch02: 'zhangfei', ch03: 'lubu', ch04: 'xiahou', ch05: 'caocao', ch06: 'zhangliao', ch07: 'zhangliao', ch08: 'zhangfei', ch09: 'zhouyu', ch10: 'huangzhong', ch11: 'lvmeng', ch12: 'xiahou', ch13: 'zhaoyun', ch14: 'jiangwei', ch15: 'lubu', ch16: 'xiahou', ch17: 'ganning', ch18: 'zhaoyun' };
// 짝이 고른 장수가 그 장의 주인공이거나 적이면 어울리는 장수로 바꾼다
const duetHero = (i, h) => { const q = CHS[i], c = CHP[q.id], no = [q.hero, c.boss, c.tgt, ...c.off, ...(c.more || []), c.k === 'escort' && 'caocao']; if (!no.includes(h) && HEROES[h]) return h; return DUETS[q.id] || c.duo || [].concat(c.pal || [], c.late || [], ['zhaoyun', 'zhangfei', 'guanyu', 'xiahou', 'ganning']).find(k => HEROES[k] && !no.includes(k)); };
Object.assign(G, {
  // 장보의 요술: 둘 다 보고, 저마다 제 장수만 셈한다
  duBolt(x, z, ev) {
    if (ev) this.pEv(['mb', f2(x), f2(z)]); const P = this.P; FX.ring(x, .15, z, 2.6, { c: '#ffd24a', d: .8, w: .8, from: .4 }); Tele.circ(x, z, 2.4, 1, null, null, { f: { pos: { x, y: 0, z: z - 12 } } }); FX.after(1, () => { if (!this.on || this.over) return; FX.bolt(x + rand(-2, 2), 18, z + rand(-2, 2), x, 0, z, .7, '#ffe06a', .3); FX.quake(x, z, 1.6, '#ffc83a'); SFX.play('thunder', .35, 1.4, { gap: .15 }); if (hyp(P.pos.x - x, P.pos.z - z) < 2.4) this.hitP(null, 24, rnd() * TAU, { heavy: 1, k: 5, by: '장보의 요술', kd: 'sig', th: 1 }); });
  },
  // 하후돈의 눈: 둘이 할 때는 장면을 멈추지 않는다
  eyeNet() {
    const P = this.P; if (P.ride) P.unhorse(); P.free(); P.inv = 0; SFX.play('bow', .9, .8); this.flash = 1.2; this.dmgT = 2; P.stagger(1.3, P.yaw + PI, 5, 0); P.inv = 2.4; P.hp = Math.max(P.maxhp * .4, Math.min(P.hp, P.maxhp * .5)); FX.ink(P.pos.x, 1.75, P.pos.z, 30, 0, 0, '#5a0808'); SFX.play('crush', 1, 1.2); this.shake(1); UI.big('화살이 하후돈의 눈에 박혔다', '矢'); this.evd.t1 = 0; this.tell(1); const [x, z] = P.at(15);
    FX.after(2.4, () => { if (!this.on || this.over) return; UI.big('화살을 뽑아 들고 다시 일어섰다', '拔矢'); SFX.tiger(P); P.buff.rage = 16; P.gauge = 100; FX.quake(P.pos.x, P.pos.z, 5, '#8fb0ff'); FX.ring(P.pos.x, .4, P.pos.z, 11, { c: '#3a5ab0', c2: '#e0e8ff', y1: 2, d: .7 }); this.shake(1); }); FX.after(4, () => this.on && !this.over && this.officer('caoxing', x, z));
  },
  // 참가한 쪽의 매 순간: 안개
  duetTick(dt) { const c = this.cp; this.both8(dt); if (c.ev === 'magic' && scene.fog) scene.fog.far = damp(scene.fog.far, this.fogOn ? 40 : W.S.fogR[1], .8, dt); if (c.ev === 'ritual' && this.evd.sky) W.sat = post.u.sat.value = damp(W.sat, W.S.sat * .8, .6, dt); },
  duetIn(e) {
    const k = e[0], P = this.P; if (!this.guest || !this.ch) return 0;
    if (k === 'tv') { TV[e[1]].apply(this, e.slice(2)); return 1; } if (k === 'nx') { this.sayN(e[1], LOOK(e[2]) || { ko: e[2], tint: e[5] }, [e[3], e[4]]); return 1; } if (k === 'tl') { this.nx_(() => this.tell(e[1], e[2])); return 1; } if (k === 'mb') { this.duBolt(e[1], e[2]); return 1; } if (k === 'wd') { U.wind.value = 2.8; SFX.wind(1.6); return 1; }
    if (k === 'wf') { const [, x, z] = e; FX.fire(x, .2, z, 40, 1.8, '#ff6a1a', 1.2, 5); FX.ring(x, .2, z, 4.4, { c: '#ff5a1a', c2: '#ffd090', d: .5 }); SFX.play('fire', .5 * clamp(1.3 - hyp(x - P.pos.x, z - P.pos.z) / 30), 1, { gap: .2 }); return 1; }
    if (k === 'gb') { this.evd.sky = 1; goldBolt(this.net.R, e[1], e[2], 3.2, 26, 1); SFX.play('thunder', .5 * clamp(1.4 - hyp(e[1] - P.pos.x, e[2] - P.pos.z) / 30), rand(.9, 1.3), { gap: .1 }); return 1; }
    if (k === 'bn') { this.bonus += e[1]; return 1; } if (k === 'bf') { if (P.st !== 'dead') { if (e[1]) P.buff.rage = e[1]; P.gauge = 100; P.hp = Math.min(P.maxhp, P.hp + P.maxhp * e[2]); } return 1; } if (k === 'vl') { this.volFx(e[1], e[2], 1.7); return 1; } if (k === 'vk') { this.volOk(e[1] ? P : this.net.R); return 1; }
    if (k === 'bl') { const b = W.bases[e[1]]; if (b && b.bx != null) { W.fires.push([b.bx, 4.4, b.bz, 2.6]); FX.fire(b.bx, 3.6, b.bz, 50, 1.4, '#ff7a1a', 2, 9); SFX.fire(null, 2); } return 1; }
    if (k === 'fg') { const f = this.foes.find(f => f.nid === e[1]); if (f) { FX.dust(f.pos.x, f.pos.z, 40, 1.6, 6); f.st = 'gone'; f.rig.group.visible = false; f.tag && f.tag.remove(); this.foes = this.foes.filter(o => o !== f); this.dead = (this.dead || []).concat(f); if (this.tgt === f) this.tgt = null; } this.left = 0; return 1; }
    if (k === 'hs') { const f = this.foes.find(f => f.nid === e[1]); if (f) { UI.enter(f); this.foeSay(f, .3); } return 1; } if (k === 'vt') { VO[e[1]](...e.slice(2)); return 1; } return 0;
  }
});
{ const o = G.pIn; G.pIn = function (e) { if (this.net && this.on && this.duetIn(e)) return; const n = this.foes.length; o.call(this, e); if (e[0] === 'fo' && this.guest && this.cp && this.cp.tgt === e[2] && this.foes.length > n) { const f = this.tgt = this.foes[this.foes.length - 1]; if (this.kind === 'chase') { f.flee = 1; HORSE.ok && f.callHorse(1); } } }; }
{ const o = G.guestTick; G.guestTick = function (raw, dt) { o.call(this, raw, dt); if (this.cp) this.duetTick(dt); }; }
{ const o = G.fleeHurt; G.fleeHurt = function (f, d) { return this.net && !this.guest ? this.wx_(() => o.call(this, f, d)) : o.call(this, f, d); }; }
{ const o = G.storyDown; G.storyDown = function (A) { return this.net && !this.guest ? this.wx_(() => o.call(this, A)) : o.call(this, A); }; }
// 방장이 떠나면 주인공이 없으므로 이야기는 거기서 멈춘다
{ const o = G.pLeft; G.pLeft = function (why) { const end = this.net && this.guest && this.ch && !this.over && this.on; o.call(this, why); if (end && !this.over) { this.fail('주인공이 떠나 이야기가 멈췄다'); } }; }
// 방장이 튼 조연의 목소리도 함께 듣는다
for (const k of ['tk', 'fext']) { const o = VO[k]; VO[k] = function (...a) { if (G.wx && !G.mute && G.net && !G.guest && G.ch) G.pEv(['vt', k, ...a]); return o.apply(this, a); }; }
