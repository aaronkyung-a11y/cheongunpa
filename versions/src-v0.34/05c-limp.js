// ───────────────────────── 05c. 힘이 빠진 몸 ─────────────────────────
// 쓰러지는 순간부터는 정해 둔 자세가 아니라 몸무게로 무너진다. 관절 열다섯 점을 뼈 길이로 잇고, 무릎·팔꿈치·허리·목이 꺾일 수 있는 쪽으로만 꺾이게 한다.
// 점 하나하나가 제 두께만큼 땅 위에 놓이므로 몸이 땅에서 뜨거나 파묻히지 않고, 비탈에서는 비탈을 따라 눕는다. 손을 떠난 무기도 따로 쓰러진다
const Limp = (() => {
  const [WA, SL, SR, NK, HD, HL, HR, EL, GL, ER, GR, KL, AL, KR, AR] = Array.from({ length: 15 }, (_, i) => i), N = 15, IM = [1, 1, 1, 1.2, 1.5, .9, .9, 2.6, 3.6, 2.6, 3.6, 1.5, 2.2, 1.5, 2.2], ST = .008, GV = 13;
  //           머리x  팔꿈치(위로,밖으로) 손(위로,밖으로,높이)  다른 팔꿈치     다른 손              무릎u,x      발u,x       다른 무릎     다른 발      무릎높이
  const LIE_D = [[.03, .2, .15, .42, .02, 0, -.1, .24, -.32, .2, 0, -.43, .13, -.85, .18, -.31, .33, -.72, .25], [-.03, -.16, .22, -.4, .3, 0, .06, .26, .28, .18, 0, -.44, .12, -.86, .1, -.42, .18, -.8, .32], [.02, .14, .22, .36, .12, 0, .12, .23, .34, .1, 0, -.43, .15, -.85, .22, -.36, .28, -.77, .2]];
  const LIE_U = [[.04, -.06, .27, .12, .42, 0, -.22, .17, -.3, -.12, .1, -.44, .15, -.85, .24, -.38, .25, -.76, .18, .03], [-.04, -.14, .24, -.3, .42, 0, .1, .25, .32, .3, 0, -.44, .12, -.86, .16, -.4, .2, -.8, .34, .02], [.05, -.2, .18, -.42, .28, 0, -.04, .27, .05, .5, 0, -.43, .16, -.84, .28, -.3, .28, -.62, .08, .05]];
  const v = () => new V3(), a = v(), b = v(), c = v(), d = v(), e = v(), f = v(), q1 = new Quat(), q2 = new Quat(), I = new Quat(), sc = v(), bp = v(), m4 = new M4(), sm = smooth;
  return class {
    // o: sh 어깨를 미는 빠르기 [앞, 위, 왼쪽], hip 골반, leg 다리, tone 다리 힘이 남아 있는 시간, hold 무기를 놓기까지, v 온몸의 빠르기
    constructor(rig, o = {}) {
      const Z = rig.d, h = this.h = rig.h, B = rig.B, W_ = i => new V3().setFromMatrixPosition(B[i].matrixWorld), n = BN; this.rig = rig; this.t = 0; this.acc = 0; this.hit = 0; this.still = 0; this.on = null;
      const p = this.p = []; p[WA] = W_(n.hips).lerp(W_(n.chest), .5); p[SL] = W_(n.uaL); p[SR] = W_(n.uaR); p[NK] = W_(n.neck); p[HD] = new V3(0, .1, 0).applyMatrix4(B[n.head].matrixWorld); p[HL] = W_(n.thL); p[HR] = W_(n.thR); p[EL] = W_(n.faL); p[GL] = W_(n.haL); p[ER] = W_(n.faR); p[GR] = W_(n.haR); p[KL] = W_(n.shL); p[AL] = W_(n.ftL); p[KR] = W_(n.shR); p[AR] = W_(n.ftR);
      const pf = rig.pf, dp = (i, j, k) => clamp((pf ? pf[i][j] : .14) * k, .085, .25) * h; // 가슴·허리·골반의 앞뒤 두께
      this.R = [[dp(6, 1, .92), dp(6, 2, .9), .12 * h], [dp(9, 1, .9), dp(9, 2, .95), .09 * h], 0, [.1 * h, .07 * h, .08 * h], [.105 * h, .1 * h, .1 * h], [dp(3, 1, .9), dp(3, 2, .92), .09 * h], 0]; this.R[SR] = this.R[SL]; this.R[HR] = this.R[HL]; for (const [i, r] of [[EL, .055], [ER, .055], [GL, .045], [GR, .045], [KL, .075], [KR, .075], [AL, Z.an * .92], [AR, Z.an * .92]]) this.R[i] = [r * h, r * h, r * h];
      this.frame(); this.mir = rnd() < .5 ? 1 : -1; const F = this.Fc.clone(), X = this.Xc.clone().multiplyScalar(o.turn ? this.mir : 1), vx = o.v || [0, 0, 0], V = (s, k) => new V3(vx[0], vx[1], vx[2]).addScaledVector(F, s[0] * k).addScaledVector(X, s[2] * k).add(a.set(0, s[1] * k, 0)), sh = o.sh || [0, 0, 0], hip = o.hip || [0, 0, 0], leg = o.leg || [0, 0, 0];
      const vel = [V(sh, .55), V(sh, 1), V(sh, 1), V(sh, 1.15), V(sh, 1.3), V(hip, 1), V(hip, 1), V(sh, .9), V(sh, .8), V(sh, .9), V(sh, .8), V(leg, .6), V(leg, 1), V(leg, .6), V(leg, 1)]; this.o = p.map((q, i) => q.clone().addScaledVector(vel[i], -ST));
      // 어느 쪽으로 누울까: dn 이면 엎드리고 아니면 하늘을 본다
      this.dn = o.lie !== 'up'; this.va = o.va ?? (rnd() * 3 | 0); this.g0 = o.g0 ?? .14; { const U_ = this.U_ = F.clone(); U_.y = 0; if (U_.lengthSq() < .04) U_.set(Math.sin(rig.yaw), 0, Math.cos(rig.yaw)); U_.normalize().multiplyScalar(this.dn ? 1 : -1).applyAxisAngle(UP, (o.turn || 0) * this.mir + rand(-.22, .22)); }
      // 뼈 길이(같게)와 꺾임의 한계(이보다 가까워지거나 멀어지지 않게)
      const D = (i, j) => p[i].distanceTo(p[j]), ua = Z.ua * h, fa = Z.fa * h, th = Z.th * h, sn = Z.sh * h, tr = (Z.sp + Z.ch + Z.sy - Z.ly) * h, C = this.C = []; const eq = (i, j, l, s = 1) => C.push([i, j, l, s, 0]), mn = (i, j, l, s = .6) => C.push([i, j, l, s, 1]), mx = (i, j, l, s = .8) => C.push([i, j, l, s, 2]);
      const sw = Z.sx * 2 * h, hw = Z.lx * 2 * h; eq(SL, SR, sw); eq(HL, HR, hw); const ws = hyp(sw / 2, tr * .52), wh = hyp(hw / 2, tr * .48); eq(SL, WA, ws); eq(SR, WA, ws); eq(HL, WA, wh); eq(HR, WA, wh); const sd = hyp((sw - hw) / 2, tr), sx = hyp((sw + hw) / 2, tr); for (const [i, j, l] of [[SL, HL, sd], [SR, HR, sd], [SL, HR, sx], [SR, HL, sx]]) { mn(i, j, l * .84, .5); mx(i, j, l * 1.02); }
      const nk = (Z.nk - Z.sy) * h; eq(NK, SL, hyp(sw / 2, nk)); eq(NK, SR, hyp(sw / 2, nk)); eq(NK, WA, tr * .52 + nk, .8); const hl = D(NK, HD); eq(HD, NK, hl); mn(HD, WA, (tr * .52 + nk + hl) * .9, .5); mn(HD, SL, hyp(sw / 2, hl) * .74, .6); mn(HD, SR, hyp(sw / 2, hl) * .74, .6);
      for (const [S, E_, H_, O] of [[SL, EL, GL, SR], [SR, ER, GR, SL]]) { eq(S, E_, ua); eq(E_, H_, fa); mn(S, H_, (ua + fa) * .42); mn(E_, O, sw * .72, .5); }
      for (const [H_, K_, A_, S, O] of [[HL, KL, AL, SL, HR], [HR, KR, AR, SR, HL]]) { eq(H_, K_, th); eq(K_, A_, sn); mn(H_, A_, (th + sn) * .3); mn(K_, S, tr * .72, .5); mn(K_, O, hw * .95, .4); } mn(KL, KR, .17 * h, .5); mn(AL, AR, .15 * h, .5);
      this.T0 = [D(HL, AL), D(HR, AR)]; this.tone = o.tone ?? .4; this.b0 = [D(SL, KL), D(SR, KR)]; this.Z = { ...Z, tr, th, sn, ua, fa };
      { const x = p[WA].x, z = p[WA].z; this.y0 = W.h(x, z); this.col = W.cols.filter(c => hyp(c[0] - x, c[1] - z) < c[2] + 2.6); this.seg = W.segs.length > 0; }
      // 무기: 자루 끝과 날 끝 두 점
      this.rod = []; const rod = (i, g, hold) => { const M = B[i].matrixWorld, w = rig.w, y = a.setFromMatrixColumn(M, 1).normalize(), G0 = new V3().setFromMatrixPosition(M), bt = Math.min(w.butt ?? -.16, -.1) * h, tp = (w.tip || .8) * h, A0 = G0.clone().addScaledVector(y, bt), B0 = G0.clone().addScaledVector(y, tp), s = g === GR ? -1 : 1, vg = vel[g].clone().addScaledVector(this.Xc, s * (o.drop ?? .5)), vt = vg.clone().addScaledVector(this.Xc, s * (o.topple ?? .9)).addScaledVector(F, (o.tf ?? .3)); this.rod.push({ i, g, hold, L: tp - bt, k: -bt / (tp - bt), p: [A0, B0], o: [A0.clone().addScaledVector(vg, -ST), B0.clone().addScaledVector(vt, -ST)], z: new V3().setFromMatrixColumn(M, 2).normalize(), q: new Quat(), fl: 0 }); };
      rod(n.wpR, GR, o.hold ?? .16); if (rig.L.wp2) rod(n.wpL, GL, (o.hold ?? .16) * 1.2); this.hid = rig.hideW > 0;
      // 처음에는 움직이던 자세 그대로 보이다가 부드럽게 넘어간다
      this.Q = Array.from({ length: NB }, () => new Quat()); this.X_ = Array.from({ length: NB }, v); this.pose(0); this.qo = []; this.xo = []; for (let i = 0; i < NB; i++) { B[i].matrixWorld.decompose(a, q1, b); this.qo[i] = this.Q[i].clone().invert().multiply(q1); this.xo[i] = a.clone().sub(this.X_[i]); }
    }
    // 몸통의 앞·왼쪽·위
    frame() {
      const p = this.p, s = this.sm || (this.sm = v()), h = this.hm || (this.hm = v()); if (!this.Fc) for (const k of ['Fc', 'Xc', 'Yc', 'Fp', 'Xp', 'Yp']) this[k] = v(); s.addVectors(p[SL], p[SR]).multiplyScalar(.5); h.addVectors(p[HL], p[HR]).multiplyScalar(.5);
      const fr = (X, Y, F, l, r, up, lo) => { X.subVectors(l, r).normalize(); Y.subVectors(up, lo); Y.addScaledVector(X, -Y.dot(X)).normalize(); F.crossVectors(X, Y); }; fr(this.Xc, this.Yc, this.Fc, p[SL], p[SR], s, p[WA]); fr(this.Xp, this.Yp, this.Fp, p[HL], p[HR], p[WA], h);
    }
    step(first) {
      const p = this.p, o = this.o, t = this.t, dr = this.hit ? t > .9 ? .975 : .99 : .9985, ht = this.ht ? t - this.ht : 0, mv = 7.5 * ST * (1 - sm(.55, 1.25, ht)), ma = mv * (1 - .45 * sm(0, .3, ht)); if (!this.ht && (this.hit || t > 2.6)) this.ht = t; // 땅에 닿은 뒤로는 차츰 잦아들어 멈춘다
      const S0 = this.s0 || (this.s0 = p.map(v)); for (let i = 0; i < N; i++) S0[i].copy(p[i]);
      for (let i = 0; i < N; i++) { const q = p[i], r = o[i]; let x = (q.x - r.x) * dr, y = (q.y - r.y) * dr, z = (q.z - r.z) * dr; const l = hyp(x, y, z), M_ = i >= EL && i <= GR ? ma : mv; if (l > M_) { x *= M_ / l; y *= M_ / l; z *= M_ / l; } r.copy(q); q.x += x; q.y += y - GV * ST * ST; q.z += z; }
      for (const r of this.rod) for (let i = 0; i < 2; i++) { const q = r.p[i], s = r.o[i], x = q.x - s.x, y = q.y - s.y, z = q.z - s.z; s.copy(q); q.x += x; q.y += y - GV * ST * ST; q.z += z; }
      this.settle_(sm(this.g0, this.g0 + .5, t));
      const tn = this.tone > 0 ? 1 - sm(0, this.tone, t) : 0;
      for (let it = 0; it < 6; it++) {
        for (const [i, j, L, s, m] of this.C) this.link(i, j, L, s, m);
        if (tn > .02) { for (const [i, j, L] of [[HL, AL, this.T0[0]], [HR, AR, this.T0[1]]]) this.link(i, j, L * (.35 + .65 * tn), tn * .5, 1); }
        this.frame(); this.bend();
        for (let i = 0; i < N; i++) this.ground(i);
      }
      for (let i = 0; i < N; i++) { const q = p[i], r = S0[i]; a.subVectors(q, r); const l = a.length(), mv_ = i >= EL && i <= GR ? ma : mv; if (l > mv_) { a.multiplyScalar(mv_ / l); b.copy(r).add(a).sub(q); q.add(b); o[i].add(b); } a.subVectors(q, o[i]); const u = a.length(); if (u > mv_) o[i].copy(q).addScaledVector(a, -mv_ / u); }
      if (this.col.length || this.seg) for (let i = 0; i < N; i++) this.block(i);
      for (const r of this.rod) this.stick(r);
    }
    // 사람이 눕는 모습: 골반에서 머리 쪽으로 u, 몸의 왼쪽으로 x (키 1 기준)
    settle_(g) {
      if (g <= 0) return; const p = this.p, o = this.o, h = this.h, Z = this.Z, dn = this.dn, U_ = this.U_, tr = Z.tr / h, sx = Z.sx, m = this.mir, X = a.crossVectors(U_, b.set(0, dn ? -1 : 1, 0)).clone(), L = dn ? LIE_D[this.va] : LIE_U[this.va], cx = (p[HL].x + p[HR].x) / 2, cz = (p[HL].z + p[HR].z) / 2, k = g * .034;
      const put = (i, u, x, up = 0) => { const q = p[i], tx = cx + (U_.x * u + X.x * x * m) * h, tz = cz + (U_.z * u + X.z * x * m) * h, r = this.R[i], ty = W.h(tx, tz) + (dn ? r[0] : r[1]) + up * h, w = i >= EL ? .8 : 1, dx = (tx - q.x) * k * w, dz = (tz - q.z) * k * w, dy = Math.min(0, ty - q.y) * k * w * .7; q.x += dx; q.y += dy; q.z += dz; const e_ = o[i]; e_.x += dx * .9; e_.y += dy * .9; e_.z += dz * .9; };
      const A = m > 0 ? [SL, SR, EL, GL, ER, GR, HL, HR, KL, AL, KR, AR] : [SR, SL, ER, GR, EL, GL, HR, HL, KR, AR, KL, AL]; put(A[0], tr, sx); put(A[1], tr, -sx); put(WA, tr * .5, 0); put(NK, tr + .07, 0); put(HD, tr + .26, L[0]);
      put(A[2], tr + L[1], sx + L[2]); put(A[3], tr + L[3], sx + L[4], L[5]); put(A[4], tr + L[6], -sx - L[7]); put(A[5], tr + L[8], -sx - L[9], L[10]); put(A[6], 0, Z.lx); put(A[7], 0, -Z.lx); put(A[8], L[11], L[12]); put(A[9], L[13], L[14]); put(A[10], L[15], -L[16], L[19] || 0); put(A[11], L[17], -L[18]);
    }
    link(i, j, L, s, m) { const A = this.p[i], C = this.p[j], x = C.x - A.x, y = C.y - A.y, z = C.z - A.z, l = Math.sqrt(x * x + y * y + z * z) || 1e-5; if (m === 1 && l >= L || m === 2 && l <= L) return; const wa = IM[i], wb = IM[j], k = (l - L) / l * s / (wa + wb), q = m || this.t < .12 ? 1 : 0; A.x += x * k * wa; A.y += y * k * wa; A.z += z * k * wa; C.x -= x * k * wb; C.y -= y * k * wb; C.z -= z * k * wb; if (q) { const P = this.o[i], R = this.o[j]; P.x += x * k * wa * q; P.y += y * k * wa * q; P.z += z * k * wa * q; R.x -= x * k * wb * q; R.y -= y * k * wb * q; R.z -= z * k * wb * q; } }
    // 꺾일 수 있는 쪽으로만: 무릎은 앞, 팔꿈치는 뒤, 허리는 앞으로 더 굽는다
    bend() {
      const p = this.p, h = this.h, Z = this.Z, o = this.o, push = (i, n, k) => { p[i].addScaledVector(n, k); o[i].addScaledVector(n, k); };
      for (const [H_, K_, A_, s] of [[HL, KL, AL, 1], [HR, KR, AR, -1]]) {
        a.subVectors(p[A_], p[H_]); const l = a.length() || 1; a.multiplyScalar(1 / l); b.crossVectors(a, this.Xp); const bl = b.length(); if (bl > .25) { b.multiplyScalar(1 / bl); c.subVectors(p[K_], p[H_]); const k = c.dot(b); if (k < .012 * h) { const q = (.012 * h - k) * .3; push(K_, b, q); push(H_, b, -q * .5); push(A_, b, -q * .5); } }
        c.subVectors(p[K_], p[H_]); const fw = c.dot(this.Fp), sd = c.dot(this.Xp) * s; if (fw < -.3 * Z.th) { const q = (-.3 * Z.th - fw) * .25; push(K_, this.Fp, q); push(HL, this.Fp, -q * .4); push(HR, this.Fp, -q * .4); } if (sd > .55 * Z.th) { const q = s * (sd - .55 * Z.th) * .25; push(K_, this.Xp, -q); push(HL, this.Xp, q * .4); push(HR, this.Xp, q * .4); } if (sd < -.06 * Z.th) { const q = s * (-.06 * Z.th - sd) * .25; push(K_, this.Xp, q); push(HL, this.Xp, -q * .4); push(HR, this.Xp, -q * .4); }
        c.subVectors(p[A_], p[K_]); const sa = c.dot(this.Xp) * s; if (sa < -.3 * Z.sn) { const q = s * (-.3 * Z.sn - sa) * .2; push(A_, this.Xp, q); push(K_, this.Xp, -q); } if (sa > .45 * Z.sn) { const q = s * (sa - .45 * Z.sn) * .2; push(A_, this.Xp, -q); push(K_, this.Xp, q); }
      }
      for (const [S, E_, G_, s] of [[SL, EL, GL, 1], [SR, ER, GR, -1]]) {
        a.subVectors(p[G_], p[S]); const l = a.length() || 1; a.multiplyScalar(1 / l); b.crossVectors(this.Xc, a); const bl = b.length(); if (bl > .35) { b.multiplyScalar(1 / bl); c.subVectors(p[E_], p[S]); const k = c.dot(b); if (k < .01 * h) { const q = (.01 * h - k) * .3; push(E_, b, q); push(G_, b, -q * .5); push(S, b, -q * .5); } }
        c.subVectors(p[E_], p[S]); const fw = c.dot(this.Fc), sd = c.dot(this.Xc) * s; if (fw < -.55 * Z.ua) push(E_, this.Fc, (-.55 * Z.ua - fw) * .5); if (sd < .12 * Z.ua) push(E_, this.Xc, s * (.12 * Z.ua - sd) * .4);
        for (const i of [E_, G_]) { const q = p[i]; d.subVectors(this.sm, this.hm); const L2 = d.lengthSq() || 1, u = clamp(c.subVectors(q, this.hm).dot(d) / L2, -.15, .95); c.copy(this.hm).addScaledVector(d, u); e.subVectors(q, c); const r = e.length() || 1e-4, x = Math.abs(e.dot(this.Xc)) / r, R = lerp(this.R[WA][e.dot(this.Fc) > 0 ? 0 : 1], Z.sx * h * .86, x) + (i === E_ ? .03 : .035) * h; if (r < R) push(i, e, (R - r) / r * .4); } // 팔은 몸통을 뚫지 않는다
      }
      a.copy(this.sm).lerp(this.hm, .5); c.subVectors(p[WA], a); const w = c.dot(this.Fc); if (w > .035 * h) { const q = (w - .035 * h) * .5; push(WA, this.Fc, -q); push(SL, this.Fc, q * .4); push(SR, this.Fc, q * .4); push(HL, this.Fc, q * .4); push(HR, this.Fc, q * .4); }
      c.subVectors(p[HD], p[NK]); const u = c.length() || 1, fw = c.dot(this.Fc) / u; if (fw > .62) push(HD, this.Fc, -(fw - .62) * u * .5); if (fw < -.5) push(HD, this.Fc, (-.5 - fw) * u * .5); const sd = c.dot(this.Xc) / u; if (Math.abs(sd) > .5) push(HD, this.Xc, -Math.sign(sd) * (Math.abs(sd) - .5) * u * .5);
    }
    rad(i) { const r = this.R[i], f_ = (i === HL || i === HR ? this.Fp : this.Fc).y, k = f_ * f_; return lerp(r[2], f_ < 0 ? r[0] : r[1], k); }
    // 발밑의 높이. 갑자기 한 길 넘게 높아지는 곳은 땅이 아니라 담이므로 올라서지 않고 막힌다
    gh(q, r) { const y = W.h(q.x, q.z); if (y - q.y < .6) return y; const u = W.h(r.x, r.z); if (u - q.y < .6) { q.x = r.x; q.z = r.z; return u; } return Math.min(q.y, this.y0); }
    // 둘레의 기둥·바위·담을 뚫지 않는다
    block(i) {
      const q = this.p[i], r = this.o[i], k = i === HD || i <= NK ? .16 : .09; for (const c of this.col) { const x = q.x - c[0], z = q.z - c[1], D = hyp(x, z), R = c[2] + k; if (D < R && D > 1e-3) { const m = Math.min(R - D, .05) / D; q.x += x * m; q.z += z * m; r.x += x * m; r.z += z * m; } }
      if (this.seg && WALL.hit(r.x, r.z, q.x, q.z)) { q.x = r.x; q.z = r.z; }
    }
    ground(i) {
      const q = this.p[i], y = this.gh(q, this.o[i]) + this.rad(i); if (q.y >= y) return; const r = this.o[i], vy = (q.y - r.y) / ST; if (i < EL && vy < -.6) { const s = -vy; if (s > this.hit + .5) { this.hit = s; if (s > 1.4 && this.on) this.on(s, q.x, q.z); } }
      const mu = i >= KL ? .16 : i >= EL ? .1 : .075; r.x += (q.x - r.x) * mu; r.z += (q.z - r.z) * mu; q.y = y; if (r.y > y) r.y = y; r.y = lerp(r.y, y, .5);
    }
    stick(r) {
      const [A, C] = r.p, t = this.t; for (let it = 0; it < 4; it++) {
        a.subVectors(C, A); const l = a.length() || 1, k = (l - r.L) / l * .5; A.addScaledVector(a, k); C.addScaledVector(a, -k);
        if (t < r.hold) { b.copy(A).lerp(C, r.k); c.subVectors(this.p[r.g], b); const s = t < r.hold * .6 ? 1 : .5; A.addScaledVector(c, s); C.addScaledVector(c, s); }
        else for (const [q, R] of [[this.p[HD], .15], [this.sm, .2], [this.p[WA], .19], [this.hm, .19], [this.p[KL], .1], [this.p[KR], .1]]) { a.subVectors(C, A); const u = clamp(b.subVectors(q, A).dot(a) / (a.lengthSq() || 1)); b.copy(A).lerp(C, u).sub(q); b.y *= .35; const D = b.length() || 1e-3, R_ = R * this.h; if (D < R_) { const m = Math.min(R_ - D, .012) / D; A.addScaledVector(b, m * (1.2 - u)); C.addScaledVector(b, m * (.2 + u)); } }
        for (let i = 0; i < 2; i++) { const q = r.p[i], s = r.o[i], y = this.gh(q, s) + .03; if (q.y < y) { if (!r.fl && s.y - q.y > .018 && this.on) { r.fl = 1; this.clank && this.clank(r); } q.y = y; s.y = lerp(s.y, y, .7); s.x += (q.x - s.x) * .07; s.z += (q.z - s.z) * .07; } }
      }
    }
    // 점들에서 뼈의 자리와 방향을 얻는다
    pose(dt) {
      const p = this.p, Q = this.Q, X = this.X_, h = this.h, D = this.rig.d, n = BN; this.frame(); const sm_ = this.sm, hm = this.hm;
      basisQ(Q[n.hips], this.Yp, this.Fp); X[n.hips].copy(hm).addScaledVector(this.Yp, -D.ly * h); basisQ(Q[n.chest], this.Yc, this.Fc); X[n.chest].copy(sm_).addScaledVector(this.Yc, -D.sy * h).addScaledVector(this.Fc, -(D.sz || 0) * h); Q[n.spine].copy(Q[n.hips]).slerp(Q[n.chest], .6); X[n.spine].copy(X[n.hips]).addScaledVector(this.Yp, D.sp * h);
      X[n.neck].copy(X[n.chest]).addScaledVector(this.Yc, D.nk * h); a.subVectors(p[HD], X[n.neck]).normalize(); basisQ(Q[n.head], a, this.Fc); Q[n.neck].copy(Q[n.chest]).slerp(Q[n.head], .5); X[n.head].copy(X[n.neck]).addScaledVector(b.set(0, 1, 0).applyQuaternion(Q[n.neck]), D.hd * h);
      const limb = (S, M, E_, u, f_, Xa, F, sg) => { a.subVectors(p[E_], p[S]).normalize(); b.crossVectors(a, Xa); const bl = b.length(); b.multiplyScalar(1 / (bl || 1)); if (bl < .5) b.lerp(F, 1 - bl * 2).normalize(); c.subVectors(p[M], p[S]); c.addScaledVector(a, -c.dot(a)); const k = c.length(); c.multiplyScalar(sg / (k || 1)); const w = sm(.02, .09, k / h); d.copy(b).lerp(c, c.dot(b) > -.3 ? w : w * .5).normalize(); e.subVectors(p[S], p[M]).normalize(); basisQ(Q[u], e, d); e.subVectors(p[M], p[E_]).normalize(); basisQ(Q[f_], e, d); X[u].copy(p[S]); X[f_].copy(p[M]); };
      for (const [S, M, E_, u, f_, ha, pd, s] of [[SL, EL, GL, n.uaL, n.faL, n.haL, n.pdL, 1], [SR, ER, GR, n.uaR, n.faR, n.haR, n.pdR, -1]]) {
        limb(S, M, E_, u, f_, this.Xc, this.Fc, -1); Q[ha].copy(Q[f_]); X[ha].copy(p[E_]);
        if (D.sl & (s > 0 ? 1 : 2)) { a.subVectors(p[E_], p[M]).normalize(); b.set(0, 1, 0).addScaledVector(a, -a.y); const y = lerp(p[M].y, p[E_].y, .35), lo = 1 - sm(.12, .42, y - W.h(p[M].x, p[M].z)); c.crossVectors(a, UP); if (c.dot(this.Yc) < 0) c.negate(); b.normalize().lerp(c.normalize(), lo * .94).normalize(); const S_ = (this.sv || (this.sv = {}))[s] || (this.sv[s] = b.clone()); S_.lerp(b, dt ? 1 - Math.exp(-dt * 9) : 1).normalize(); basisQ(Q[pd], S_, a); X[pd].copy(p[M]).lerp(p[E_], .35); } // 넓은 소매는 땅에 닿으면 옆으로 펴진다
        else { X[pd].copy(p[S]); Q[pd].copy(Q[n.chest]).slerp(Q[u], .38); }
      }
      for (const [H_, K_, A_, u, f_, ft, s, j] of [[HL, KL, AL, n.thL, n.shL, n.ftL, 1, 0], [HR, KR, AR, n.thR, n.shR, n.ftR, -1, 1]]) {
        limb(H_, K_, A_, u, f_, this.Xp, this.Fp, 1); a.subVectors(p[A_], p[K_]).normalize(); b.set(0, 0, 1).applyQuaternion(Q[f_]); const y = p[A_].y - W.h(p[A_].x, p[A_].z) - .02 * h, lie = 1 - Math.abs(a.y); d.copy(this.Xp).multiplyScalar(s * .5 * lie * clamp(b.y * 1.6 + .2)); // 누우면 발끝이 바깥으로 벌어지고, 엎드리면 발등이 땅에 닿는다
        let g = lerp(.12, .5, lie) + clamp(-b.y) * .7; for (let i = 0; i < 12; i++, g += .12) { c.copy(b).multiplyScalar(Math.cos(g)).addScaledVector(a, Math.sin(g)).add(d).normalize(); if (c.y * .2 * h > -y || g > 1.5) break; } e.copy(a).negate(); e.addScaledVector(c, -e.dot(c)).normalize(); basisQ(q1, e, c); const F_ = (this.fq || (this.fq = []))[j]; if (!F_ || !dt) this.fq[j] = q1.clone(); else F_.slerp(q1, 1 - Math.exp(-dt * 12)); Q[ft].copy(this.fq[j]); X[ft].copy(p[A_]);
      }
      for (const r of this.rod) { const [A, C] = r.p; a.subVectors(C, A).normalize(); r.z.addScaledVector(a, -r.z.dot(a)).normalize(); const lo = clamp(1 - (Math.max(A.y, C.y) - W.h(C.x, C.z) - .1) * 2.5); if (lo > 0 && dt) { b.set(0, r.z.y < 0 ? -1 : 1, 0); r.z.lerp(b, (1 - Math.exp(-dt * 9)) * lo); r.z.addScaledVector(a, -r.z.dot(a)).normalize(); } basisQ(Q[r.i], a, r.z); X[r.i].copy(A).lerp(C, r.k); }
      if (this.rod.length < 2) { Q[n.wpL].copy(Q[n.haL]); X[n.wpL].copy(X[n.haL]); }
    }
    run(dt) {
      if (this.still > .5) return; this.acc += Math.min(dt, .06); let n = 0; while (this.acc >= ST && n++ < 9) { this.acc -= ST; this.t += ST; this.step(); }
      // 벽과 기둥을 지나가지 않는다
      a.copy(this.hm); const x = a.x, z = a.z; bp.copy(a); G.bound(bp, .35); const dx = bp.x - x, dz = bp.z - z; if (dx || dz) for (const q of [...this.p, ...this.o]) { q.x += dx * .5; q.z += dz * .5; }
      let m = 0; for (let i = 0; i < N; i++) m = Math.max(m, this.p[i].distanceToSquared(this.o[i])); for (const r of this.rod) m = Math.max(m, r.p[1].distanceToSquared(r.o[1]) * .3); this.still = this.ht && this.t - this.ht > 1.3 && m < 1e-4 ? this.still + dt : 0;
    }
    tick(dt) {
      this.run(dt); this.pose(dt); const B = this.rig.B, u = 1 - sm(0, .34, this.t), h = this.h, y = this.sink || 0;
      for (let i = 0; i < NB; i++) { q2.copy(this.Q[i]); bp.copy(this.X_[i]); if (u > 0 && (i < 19 || this.t < .1)) { const w = i < 19 ? u : 1 - sm(0, .1, this.t); q1.copy(I).slerp(this.qo[i], w); q2.multiply(q1); bp.addScaledVector(this.xo[i], w); } bp.y -= y; const s = i >= 19 && this.hid ? 1e-4 : h; B[i].matrixWorld.compose(bp, q2, sc.set(s, s, s)); }
    }
    // 장면을 건너뛸 때: 다 쓰러진 모습으로
    done() { const on = this.on; this.on = this.clank = null; for (let i = 0; i < 260; i++) { this.t += ST; this.step(); } this.on = on; }
    get low() { return Math.max(this.sm.y, this.p[HD].y) - W.h(this.sm.x, this.sm.z); }
  };
})();
