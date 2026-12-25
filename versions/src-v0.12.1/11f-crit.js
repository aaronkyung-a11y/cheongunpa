// ───────────────────────── 11f. 회심의 일격 ─────────────────────────
Object.assign(G, {
  // 0 보통 / 1 회심 / 2 파훼(기술을 쓰려는 적장을 강하게 때려 끊음)
  critRoll(A, h, x, z) {
    if (h.ns || h.tram || !(h.d > 0)) return 0; if (h.d > 13) for (const f of this.foes) if (f.tele > 0 && f.ai && f.ai.pend && f.st === 'free' && hyp(f.pos.x - x, f.pos.z - z) < h.r + .8) return 2;
    if (A.sure > 0) return 1; if (this.crT > 0) return 0; const mul = h.h < .028, p = (.075 + (h.d > 20 ? .11 : 0) + Math.min(.08, this.combo / 4000) + (this.last_ ? .07 : 0) + (A.buff.rage > 0 ? .08 : 0) + Math.min(.08, (A.wl || 0) * .002) + (this.en && A.isP ? .06 * (this.en.b.crit || 0) : 0)) * (mul ? .3 : 1); return rnd() < p ? 1 : 0;
  },
  critHit(A, h, cr, n, kills, off, x, z, o) {
    const many = !cr && kills >= 9 && this.crT <= 0 && !A.busyU; if (!cr && !many) return; const y = (o ? o.pos.y : 0) + 1.2, dir = Math.atan2(x - A.pos.x, z - A.pos.z), big = off || cr > 1 || h.d > 20; A.sure = 0; this.crT = many ? 2.6 : A.busyU ? 1.6 : 1.1;
    this.hs = Math.max(this.hs, (many ? .12 : big ? .2 : .15) * (FEEL.on ? 1 : .6)); this.rmp = big ? .3 : .2; this.shake((big ? .85 : .6) * FEEL.k); this.zp = Math.max(this.zp, big ? 1.25 : .85); IMP.at(x, y, z); IMP.kick(dir, big ? .75 : .5); IMP.roll = (rnd() < .5 ? -1 : 1) * (big ? .075 : .045) * FEEL.k; IMP.fk = big ? 9 : 5; IMP.rad = big ? .1 : .06; IMP.ca = (big ? .022 : .013) * FEEL.k; IMP.wave(big ? .05 : .03); if (big) IMP.frame(.06);
    const c = cr > 1 ? '#5fc0ff' : '#ff5a1e', c2 = cr > 1 ? '#f0fbff' : '#fff0c8', an = rand(-.5, .5) + (rnd() < .5 ? 0 : PI); FX.burst(x, y, z, big ? 4.6 : 3.4, c, c2, .34, 1); FX.cut(x, y, z, an, big ? 6.5 : 4.4, big ? .34 : .24, c2, .26); FX.cut(x, y + .1, z, an + rand(.9, 1.4), big ? 3.8 : 2.6, .16, c, .3); FX.sparks(x, y, z, big ? 46 : 28, '#ffd89a', big ? 21 : 16, .13); FX.gush(x, y, z, dir, big ? 34 : 20, big ? 15 : 12, .75); FX.ring(x, .35 + (o ? o.pos.y : 0), z, big ? 7.5 : 5, { c, c2, d: .42, y1: .9, w: 1.6 }); FX.dust(x, z, big ? 26 : 14, .8, big ? 9 : 6); FX.orb(x, y, z, c, big ? 2.2 : 1.6, .16); if (big) FX.quake(x, z, 2.6, '#ff6a2a', { rocks: 9 });
    if (IMP.f <= 0) this.flash = Math.max(this.flash || 0, big ? .34 : .22); SFX.crit(big, cr > 1); FEEL.buzz(big ? [26, 24, 60] : [18, 20, 32]); if (!A.busyU) A.gauge = Math.min(100, A.gauge + (big ? 7 : 4)); if (many) UI.crit('掃', `한 번에 ${kills}명`, 0); else UI.crit(cr > 1 ? '破招' : '會心', cr > 1 ? '파훼! 기술을 끊었다' : '회심의 일격', big ? 1 : 0, cr > 1);
  },
  // 날아가는 병사에 부딪힌 적도 쓰러진다
  bowl(s, grid) { const v = hyp(s.vx, s.vz); if (v < 5) return; const gx = Math.floor(s.x / 1.3) + 200, gz = Math.floor(s.z / 1.3) + 200; for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) { const c = grid.get((gx + i) * 512 + gz + j); if (!c) continue; for (const o of c) { if (o === s || !o.on || o.hp <= 0 || o.st === 'air' || o.team !== s.team || o.k === 'cav' || s.hot <= 0) continue; const dx = o.x - s.x, dz = o.z - s.z; if (dx * dx + dz * dz > .8) continue; s.hot--; const a = Math.atan2(s.vx, s.vz) + rand(-.6, .6); this.hitS(o, 6, a, v * .62, v > 8 ? rand(2.6, 4.2) : 0, .4, this.P); o.hot = 0; s.vx *= .72; s.vz *= .72; if (rnd() < .5) FX.dust(o.x, o.z, 3, .3, 2); } } }
});
