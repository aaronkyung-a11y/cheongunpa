// ───────────────────────── 11x. 싸움이 끝난 뒤 ─────────────────────────
// 승부가 나면 적은 더 싸우지 않는다. 물러나는 이는 등을 돌려 떠나고, 무릎 꿇는 이와 창을 거둔 이는 그 자리에 남고, 병사들은 흩어진다
const QUIT = { s02: 'stand', s06: 'go', s11: 'kneel', s12: 'stand', s14: 'go', w01: 'ride', w02: 'ride', w03: 'kneel', w06: 'ride', w07: 'ride', w09: 'kneel', q01: 'stand', q03: 'go', q04: 'stand', u01: 'stand', u03: 'ride', u04: 'stand', u06: 'stand', u08: 'go' };
Object.assign(G, {
  // 판이 끝난 순간 한 번: 하던 공격과 예고를 모두 거둔다
  quitAll() {
    const c = this.ch && this.ch.id, tr = this.trc_, m = this.over > 2 ? 'stand' : tr ? QUIT[c] || 'go' : 'go'; this.qm = m === 'go' || m === 'ride' ? 'rout' : 'hold'; this.stl = 0; this.sq = []; this.arrows.forEach(a => a.team === 1 && !a.stuck && (a.l = 0));
    $('#hud').classList.add('fin'); READ.L.forEach(h => READ.drop(h)); READ.L = []; READ.sq = null; READ.tT = 999; if (READ.key) UI.keys('', null);
    for (const f of this.foes) { if (isDead(f)) continue; DU.clear(f); f.next = null; f.lt = ''; f.gauge = 0; f.fzT = f.slowT = 0; f.pushes.length = 0; f.qm = this.over > 2 ? 'stand' : f === tr || m === 'stand' || m === 'kneel' ? m : 'go'; f.qt = rand(0, .35); f.qa = rand(-.5, .5); f.tag && f.tag.remove(); if (f.st === 'move') f.free(); if (this.guest) continue; if (f.qm === 'kneel') { if (f.ride) f.unhorse(); f.kn = 1; f.noW = 1e9; Actor.prototype.stagger.call(f, 9999, f.yaw + PI, 0, 0); } else { f.kn = 0; if (f.qm === 'ride' && !f.ride && HORSE.ok && !this.net) f.qh = .5; } f.inv = 1e9; }
    for (const s of this.S) if (s.on && s.team === 1) { s.atk = 0; s.tg = null; s.esc = null; s.ord = null; s.arI = null; s.sh = 0; s.qd = rand(0, this.qm === 'rout' ? .9 : 0); }
  },
  quitBrain(f, dt) {
    const P = this.P, dx = f.pos.x - P.pos.x, dz = f.pos.z - P.pos.z, D = hyp(dx, dz) || 1; f.ix = f.iz = 0; f.face = null; f.tele = 0; f.gd = f.op = 0; f.next = null; if (f.ai) f.ai.pend = null; if (this.won) this.nearCam(f); if (f.st === 'dead') return;
    if (f.qm === 'kneel' || f.st !== 'free' && !f.ride) return; if (f.qm === 'stand' || !f.qm) { f.face = Math.atan2(-dx, -dz); return; }
    if ((f.qt -= dt) > 0) return; if (f.qh) { f.qh = 0; f.callHorse(); }
    // 주인공 반대쪽, 되도록 북쪽으로
    const a = Math.atan2(dx / D, dz / D - .7) + f.qa * .6, tx = f.pos.x + Math.sin(a) * 18, tz = f.pos.z + Math.cos(a) * 18, w = WALL.way(f.ai, f.pos.x, f.pos.z, tx, tz, dt) || [tx, tz], y = Math.atan2(w[0] - f.pos.x, w[1] - f.pos.z); f.ix = Math.sin(y); f.iz = Math.cos(y);
    if (D > 34 || f.qt < -9 || hyp(f.pos.x, f.pos.z) > W.R - 1.2 && D > 7) this.quitGone(f);
  },
  // 이긴 장면: 카메라 코앞에 선 이는 비켜 준다
  nearCam(f) { f.rig.group.visible = hyp(camera.position.x - f.pos.x, camera.position.z - f.pos.z) > 1.7; },
  // 이긴 장면이 시작될 때: 무릎 꿇은 이와 창을 거둔 이를 주인공 곁, 카메라 반대쪽에 세운다
  quitPose() {
    const f = this.trc_, P = this.P; if (!f || this.net || isDead(f) || !['kneel', 'stand'].includes(f.qm) || Math.abs((f.lv0 || 0) - (P.lv0 || 0)) > 1) return; const O = this.cs_ || (this.cs_ = {}), sd = camSide(O, P.pos.x, P.pos.z, P.yaw, .7, -.6, 4.4, 3.3) < -.7 ? -1 : 1;
    for (const [w, r] of f.qm === 'kneel' ? [[.98, 2.5], [.75, 2.6], [1.3, 2.4]] : [[.95, 2.6], [1.25, 2.6], [.7, 3]]) { const a = P.yaw - sd * w, x = P.pos.x + Math.sin(a) * r, z = P.pos.z + Math.cos(a) * r; if (hyp(x, z) > W.R - 1 || W.cols.some(c => hyp(c[0] - x, c[1] - z) < c[2] + .7) || this.S.some(s => s.on && s.hp > 0 && s.team === 0 && hyp(s.x - x, s.z - z) < .5)) continue; if (f.ride) f.unhorse(); f.pos.set(x, W.h(x, z), z); f.lx = x; f.lz = z; f.yaw = a + PI + sd * .25; f.kx = f.kz = 0; break; }
  },
  quitGone(f) { if (this.net) { this.tv('gone', f.nid); return; } FX.dust(f.pos.x, f.pos.z, 24, 1.2, 5); f.ride = null; f.st = 'gone'; f.rig.group.visible = false; f.tr.forEach(t => t.m.visible = false); },
  // 병사: 흩어지거나, 무기를 내리고 선다
  quitS(s, d) {
    s.atk = 0; s.tg = null; s.lean = damp(s.lean, 0, 8, d); const P = this.P.pos, dx = s.x - P.x, dz = s.z - P.z, D = hyp(dx, dz) || 1, cav = s.k === 'cav'; if (cav) s.re = Math.max(0, (s.re || 0) - d * 1.7);
    if (this.qm !== 'rout' || W.cs && s.gy0 > 1 || (s.qd -= d) > 0) { s.wl = 0; s.yaw = dampA(s.yaw, Math.atan2(-dx, -dz), 3, d); s.wa = damp(s.wa, 0, 7, d); if (cav) s.v = damp(s.v, 0, 3, d); return; }
    const a = Math.atan2(dx / D, dz / D - .6) + Math.sin(s.off) * .5; let tx = s.x + Math.sin(a) * 16, tz = s.z + Math.cos(a) * 16; { const w = WALL.way(s, s.x, s.z, tx, tz, d); if (w) { tx = w[0]; tz = w[1]; } } const y = Math.atan2(tx - s.x, tz - s.z);
    if (cav) { s.yaw = dampA(s.yaw, y, 2.4, d); s.v = damp(s.v, 12, 1.7, d); s.x += Math.sin(s.yaw) * s.v * d; s.z += Math.cos(s.yaw) * s.v * d; s.ph += d * (3.8 + s.v * .72); s.wa = damp(s.wa, 1, 6, d); }
    else { const v = s.spd * 1.55; s.yaw = dampA(s.yaw, y, 8, d); s.x += Math.sin(y) * v * d; s.z += Math.cos(y) * v * d; s.wa = damp(s.wa, 1, 8, d); s.ph += d * (3 + v * 2.1); s.vs = v; for (const c of W.cols) { const ex = s.x - c[0], ez = s.z - c[1], q = c[2] + .35, d2 = ex * ex + ez * ez; if (d2 < q * q && d2 > 1e-5) { const e = q / Math.sqrt(d2); s.x = c[0] + ex * e; s.z = c[1] + ez * e; } } }
    if (hyp(s.x, s.z) > W.R + 9 || D > 52) { s.on = 0; this.banOff(s); }
  }
});
{
  const br = G.brain, pb = G.palBrain, th = G.think, cv = G.cavThink, tr = G.truce, up = G.update, bg = G.begin, hp = G.hitP, pH = G.pHurt, ended = () => G.over > 1;
  G.brain = function (f, dt) { return ended() ? this.quitBrain(f, dt) : br.call(this, f, dt); };
  G.think = function (s, d, ...a) { return ended() && s.team === 1 ? this.quitS(s, d) : th.call(this, s, d, ...a); };
  G.cavThink = function (s, d) { return ended() && s.team === 1 ? this.quitS(s, d) : cv.call(this, s, d); };
  // 이긴 뒤 아군 장수는 주인공 뒤에 와서 선다
  G.palBrain = function (f, dt) {
    if (!ended() || f.vip) return pb.call(this, f, dt); f.ix = f.iz = 0; f.face = null; f.next = null; if (this.won) this.nearCam(f); if (f.st !== 'free') return; const P = this.P, i = this.pals.indexOf(f), s = i % 2 ? -1 : 1, x = P.pos.x + Math.cos(P.yaw) * 2.1 * s - Math.sin(P.yaw) * (2.4 + (i >> 1) * 1.3), z = P.pos.z - Math.sin(P.yaw) * 2.1 * s - Math.cos(P.yaw) * (2.4 + (i >> 1) * 1.3), D = hyp(x - f.pos.x, z - f.pos.z);
    if (D > .5) { const w = WALL.way(f.ai, f.pos.x, f.pos.z, x, z, dt) || [x, z], y = Math.atan2(w[0] - f.pos.x, w[1] - f.pos.z), k = D > 5 ? 1 : clamp(D * .32, .3, 1); f.ix = Math.sin(y) * k; f.iz = Math.cos(y) * k; } else f.face = P.yaw;
  };
  // 승부가 난 뒤에는 다치지 않는다
  const hu = Actor.prototype.hurt; Actor.prototype.hurt = function (...a) { return ended() ? false : hu.apply(this, a); };
  G.hitP = function (...a) { if (ended()) return; return hp.apply(this, a); }; if (pH) G.pHurt = function (...a) { if (ended()) return; return pH.apply(this, a); };
  G.truce = function (f) { if (f) this.trc_ = f; return tr.call(this, f); };
  // 앞 판에서 쓰던 값이 남아 다음 판을 망치지 않게, 판마다 새로 생긴 값을 지우고 시작한다
  const KEEP = new Set(['guest', 'net', 'nx', 'critRoll_', 'bt_']), en = G.end;
  G.end = function () { this.bt_ = (this.bt_ || 0) + 1; clearTimeout(UI.lT); $('#sub').classList.remove('on'); return en.call(this); };
  G.begin = function (...a) {
    for (const k of Object.keys(this)) if (!G_BASE.has(k) && !KEEP.has(k)) { const v = this[k], t = typeof v; if (v === null || t === 'number' || t === 'string' || t === 'boolean') delete this[k]; }
    this.f3 = this.gOff = this.trc_ = this.fl_ = this.wi_ = null; this.sq = []; this.hidden = 0; { const h = $('#hud'); h.style.opacity = ''; h.classList.remove('fin', 'kr', 'kg', 'kb', 'kc'); } READ.key = ''; return bg.apply(this, a); };
  // 총대장은 마지막 일격에 멀리 날아가 떨어진다(이긴 장면에서 내 앞에 서 있지 않게)
  const od = G.onDown, et = G.endTick; G.onDown = function (A, o) { const w = this.over, r = od.call(this, A, o); if (!w && this.over === 2 && A.boss) { const q = hyp(A.kx, A.kz) || 1, k = 17 / q; A.fall = 'back'; A.kx *= k; A.kz *= k; A.vy = 5; } return r; };
  G.endTick = function (raw) { const w = this.won, r = et.call(this, raw); if (!w && this.won) this.quitPose(); return r; };
  G.update = function (raw) { if (this.over > 1 && !this.qd_ && this.P) { this.qd_ = 1; this.quitAll(); } return up.call(this, raw); };
}
