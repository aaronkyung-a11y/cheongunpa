// ───────────────────────── 11r2. 병기를 미는 병사들 ─────────────────────────
// 충차·사다리차·투석기는 저 혼자 움직이지 않는다. 손잡이마다 병사가 붙고, 붙은 수만큼 빨라진다.
// 자리: [옆, 앞뒤, 통나무와 함께 앞뒤로 움직이는가]. 병기의 앞(+z)이 성벽 쪽
const CREW = {
  ram: [[2.02, .98, 1], [-2.02, .98, 1], [.74, -4.32, 0], [-.74, -4.32, 0], [2.02, -2.02, 1], [-2.02, -2.02, 1]],
  lad: [[.72, -4.55, 0], [-.72, -4.55, 0], [2.12, -1.85, 0], [-2.12, -1.85, 0]],
  cat: [[1.92, -2.2, 0], [-1.92, -2.2, 0], [0, -4.5, 0]]
};
Object.assign(SG, {
  face(e) { return e.k === 'cat' ? e.yw ?? (e.team ? 0 : PI) : e.team ? 0 : W.cs.dir > 0 ? PI : 0; },
  need(e) { return e.k === 'ram' ? e.st > 0 && e.st < 4 || e.st === 5 && (e.d < 14.9 || e.x < 9.4) : e.k === 'lad' ? e.st === 1 || e.st === 2 : e.k === 'cat' && e.st === 1; },
  crN(e) { return e.k === 'cat' ? e.deco || e.y ? 2 : 3 : e.k === 'ram' ? Q.level ? 6 : 4 : 4; },
  // 붙은 병사만큼의 힘. 아무도 없으면 0
  pw(e) { return e.cn ? lerp(e.team ? .45 : .6, 1, clamp(e.cn / e.cN)) : 0; },
  slot(e, i, o = this.so || (this.so = {})) { const S = CREW[e.k][i], a = e.fy ?? this.face(e), sn = Math.sin(a), cn = Math.cos(a), lx = S[0], lz = S[1] + (S[2] ? e.sl || 0 : 0); o.x = (e.vx ?? e.x) + cn * lx + sn * lz; o.z = W.cs.Z(e.vd) - sn * lx + cn * lz; o.a = a; return o; },
  crews(dt) {
    const cs = W.cs; for (const e of this.E) {
      if (!CREW[e.k]) continue; const L = e.cw || (e.cw = []), nd = this.need(e);
      if (!nd) { if (e.cu) { e.cu = 0; e.cn = 0; for (const s of L) if (s && s.cw === e) { s.cw = null; s.cin = 0; if (e.team && !cs.atk && !cs.gate.open) { s.run = 1; s.gx = rand(-2, 2); s.gz = cs.Z(-7.4); } } L.length = 0; } continue; }
      const N = e.cN = this.crN(e), first = !e.cu; e.cu = 1; let n = 0, miss = -1; if (first) e.vd = e.d;
      for (let i = 0; i < N; i++) {
        let s = L[i]; if (s && (s.cw !== e || s.cq !== i || !s.on || s.hp <= 0 || s.charm > 0 || s.team !== e.team || s.k !== 'spear')) { if (s.cw === e && s.cq === i) s.cw = null; s = L[i] = null; }
        if (!s && first) s = L[i] = this.hire(e, i, 1); if (!s) { if (miss < 0) miss = i; } else if (s.cin && s.st === 'walk') n++;
      }
      e.cn = n; if (miss < 0) { e.ct = e.team ? 1.6 : 1; e.cz = 5; continue; } e.ct = (e.ct ?? 1.4) - dt; e.cz = (e.cz ?? 5) - dt; if (e.ct > 0) continue; e.ct = e.team ? 1.5 : .5; L[miss] = this.hire(e, miss, 0);
    }
  },
  // 병사를 하나 붙인다. now = 처음부터 제자리에 선다
  hire(e, i, now) {
    const cs = W.cs, o = this.slot(e, i), S = G.S; let b = null, bd = e.k === 'cat' ? 16 : 24; const ok = s => s.on && s.hp > 0 && s.k === 'spear' && s.team === e.team && s.st === 'walk' && !s.cw && !s.esc && !s.ord && !s.cap && !s.ban && !(s.charm > 0) && !s.sh;
    const take = s => { s.cw = e; s.cq = i; s.cin = now; s.atk = 0; s.tg = null; s.run = 0; s.gx = s.gz = null; s.wl = 0; s.hur = 0; if (!e.team) s.hp = Math.max(s.hp, 90); return s; };
    if (now) { const s = G.spawn(e.team, 'spear', o.x, o.z, { yaw: o.a, vis: G.time > 1 ? 0 : 1 }); if (s) return take(s); let f = null, fd = 26; for (const s of S) if (ok(s) && !s.wl) { const q = hyp(s.x - G.P.pos.x, s.z - G.P.pos.z); if (q > fd) { fd = q; f = s; } } if (f) { f.x = o.x; f.z = o.z; f.y = W.h(o.x, o.z); f.yaw = o.a; f.al = -1; return take(f); } return null; }
    for (const s of S) { if (!ok(s) || Math.abs((s.gy0 || 0) - (e.y || 0)) > 2 || !e.y && cs.d(s.z) < .5) continue; const q = hyp(s.x - o.x, s.z - o.z); if (q < bd) { bd = q; b = s; } } if (b) return take(b);
    if (e.cz > 0 || G.bossOut || G.sleep > 0) return null; e.cz = e.y ? 9 : 4; if (!this.far(o.x, o.z, 7)) return null; // 곁에 아무도 없으면 뒤에서 달려온다
    const s = e.y ? G.spawn(e.team, 'spear', o.x, o.z, { yaw: o.a }) : G.spawn(e.team, 'spear', o.x + rand(-3, 3), cs.Z(Math.min(e.d + 13, 64)), { yaw: o.a }); return s ? take(s) : null;
  },
  far(x, z, r) { for (const H of [G.P, ...G.pals]) if (H.st !== 'dead' && hyp(H.pos.x - x, H.pos.z - z) < r) return false; return true; },
  // 붙은 병사의 걸음과 몸짓. 방장과 손님이 같이 쓴다
  heave(s, e, d, dx = 0) { const v = Math.abs((e.mv || 0) + dx), hold = this.hold && e.k === 'ram' ? .3 : 0, t = U.time.value; s.pt = 1; s.wa = damp(s.wa, Math.max(hold, clamp(v / 1.8, 0, .85)), 9, d); s.ph += d * (v > .05 ? 2.86 * v / Math.max(.35, s.wa) : hold ? 4 : 0) * ((e.mv || 0) + dx < -.05 ? -1 : 1); s.lean = damp(s.lean, e.k === 'ram' && e.st === 2 ? e.hv || 0 : e.k === 'lad' && e.st === 2 ? -.12 + .1 * Math.sin(t * 9) : e.k === 'cat' ? .1 + .16 * Math.sin(t * 3.4 + (s.cq || 0) * 2 + e.i) : v > .05 || hold ? .1 + .06 * Math.sin(t * 4.2 + e.i) : 0, 10, d); },
  crew(s, d) {
    const e = s.cw; if (!this.need(e) || s.charm > 0) { s.cw = null; s.cin = 0; return false; } const o = this.slot(e, s.cq), dx = o.x - s.x, dz = o.z - s.z, D = hyp(dx, dz); s.atk = 0; s.tg = null;
    if (s.cin && D < (e.k === 'cat' ? .9 : 1.3)) { const x0 = s.x, z0 = s.z; if (e.k === 'cat') { if (Math.abs(W.h(o.x, o.z) - (e.y || W.h(s.x, s.z))) < 1) { const v = Math.min(1, 2.6 * d / (D || 1)); s.x += dx * v; s.z += dz * v; } } else { s.x = o.x; s.z = o.z; } s.yaw = dampA(s.yaw, o.a, 9, d); const f = e.k === 'cat' ? hyp(s.x - x0, s.z - z0) / Math.max(d, .001) : CREW[e.k][s.cq][2] && e.st === 2 && d > 0 ? ((s.x - x0) * Math.sin(o.a) + (s.z - z0) * Math.cos(o.a)) / d : 0; this.heave(s, e, d, clamp(f, -4, 4)); return true; }
    s.cin = D < .35 ? 1 : 0; if (s.cin) return true; // 제자리로 달려간다. 병기를 가로지르지 않게 뒤로 돌아간다
    const a = o.a, sn = Math.sin(a), cn = Math.cos(a), rx = s.x - (e.vx ?? e.x), rz = s.z - W.cs.Z(e.vd), lx = cn * rx - sn * rz, lz = sn * rx + cn * rz, S = CREW[e.k][s.cq]; let tx = dx, tz = dz; if (e.k !== 'cat' && Math.abs(lz) < 4.6 && (lx * S[0] < 0 && Math.abs(lx) > .4 || Math.abs(S[0]) < 1 && lz > -4 || Math.abs(lx) < 1.6 && Math.abs(S[0]) > 1)) { const wx = (Math.abs(lx) < 1.6 ? Math.sign(S[0]) : Math.sign(lx)) * 2.9, wz = Math.abs(lx) > 2.2 || Math.abs(lx) < 1.6 && lz < -4 ? -5.4 : lz; tx = cn * wx + sn * wz - rx; tz = -sn * wx + cn * wz - rz; }
    const q = hyp(tx, tz) || 1, v = Math.min(5.6, q * 3 + 1.2); s.x += tx / q * Math.min(q, v * d); s.z += tz / q * Math.min(q, v * d); s.yaw = dampA(s.yaw, D < 1 ? a : Math.atan2(tx, tz), 9, d); s.lean = damp(s.lean, .06, 8, d); s.wa = damp(s.wa, clamp(v / 3.4), 9, d); s.ph += d * (3 + v * 2.1); return true;
  },
  // 손님: 받은 자리에서 가장 가까운 손잡이에 붙인다
  crewG(s, d, n) {
    let b = null, bi = 0, bd = 1.9; for (const e of this.E) { if (!CREW[e.k] || e.team !== s.team || !this.need(e)) continue; if (hyp(n.x - e.x, n.z - W.cs.Z(e.vd)) > 8) continue; for (let i = 0; i < this.crNmax(e); i++) { const o = this.slot(e, i), q = hyp(n.x - o.x, n.z - o.z); if (q < bd) { bd = q; b = e; bi = i; } } } if (!b) return false;
    const o = this.slot(b, bi), x0 = s.x, z0 = s.z; s.cq = bi; if (hyp(o.x - s.x, o.z - s.z) > 3) { s.x = o.x; s.z = o.z; } else { s.x = damp(s.x, o.x, 16, d); s.z = damp(s.z, o.z, 16, d); } s.yaw = dampA(s.yaw, o.a, 9, d); const f = CREW[b.k][bi][2] && b.st === 2 && d > 0 ? ((s.x - x0) * Math.sin(o.a) + (s.z - z0) * Math.cos(o.a)) / d : 0; this.heave(s, b, d, clamp(f, -4, 4)); return true;
  },
  crNmax(e) { return e.k === 'cat' ? e.deco || e.y ? 2 : 3 : CREW[e.k].length; }
});
