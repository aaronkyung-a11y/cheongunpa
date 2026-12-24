// ───────────────────────── 05. 자세 풀이(역운동학)·망토·머리채 ─────────────────────────
// 자세 값: 몸 중심 이동, 비틀림, 무기가 가리키는 방향, 손 위치, 두 발 위치
const PKEYS = 'hx hy hz spin pit tw ln rl hw hp wy wp gx gy gz lm ly lp lx lv lz flx fly flz flp frx fry frz frp yy'.split(' ');
const K = Object.fromEntries(PKEYS.map((k, i) => [k, i])), NP = PKEYS.length;
const mkPose = (o, base) => { const P = base ? base.slice() : new Float32Array(NP); for (const k in o) if (k in K) P[K[k]] = o[k]; return P; };
const STY = {
  pole: { idle: { hy: -.07, tw: -22, ln: 6, wy: -14, wp: 24, gx: -.2, gy: -.2, gz: .06, lm: 1, flx: .13, flz: .2, frx: -.16, frz: -.2, hw: 8 }, auto(a, p) { return [-.1 + .3 * Math.sin(a), -.13 + .24 * Math.sin(p), .12 + .25 * Math.cos(a)]; }, lm: 1 },
  sword: { idle: { hy: -.08, tw: -28, ln: 7, wy: -120, wp: -28, gx: -.36, gy: -.3, gz: .0, lm: 0, lx: .26, lv: -.16, lz: .3, flx: .14, flz: .22, frx: -.17, frz: -.2, hw: 12 }, auto(a, p) { return [-.15 + .36 * Math.sin(a), -.06 + .3 * Math.sin(p), .13 + .32 * Math.cos(a)]; }, lm: 0 },
  dual: { idle: { hy: -.08, tw: -12, ln: 9, wy: -30, wp: 34, gx: -.3, gy: -.22, gz: .2, lm: 2, ly: 34, lp: 12, lx: .28, lv: -.24, lz: .26, flx: .13, flz: .18, frx: -.15, frz: -.2 }, auto(a, p) { return [-.14 + .36 * Math.sin(a), -.06 + .3 * Math.sin(p), .13 + .32 * Math.cos(a)]; }, lm: 2 },
  fan: { idle: { hy: -.02, tw: -10, ln: 0, wy: 16, wp: 62, gx: -.13, gy: -.12, gz: .24, lm: 0, lx: .2, lv: -.34, lz: -.12, flx: .1, flz: .07, frx: -.12, frz: -.08 }, auto(a, p) { return [-.12 + .34 * Math.sin(a), -.04 + .34 * Math.sin(p), .13 + .3 * Math.cos(a)]; }, lm: 0 }
};
for (const k in STY) STY[k].P = mkPose(STY[k].idle);

// 달리기: 무기를 뒤로 흘리고 몸을 기울인다
function runPose(out, sty, ph, sp, t) {
  const S = STY[sty], s = clamp(sp), A = .44 * s, H = .2 * s, sn = Math.sin(ph), cs = Math.cos(ph), P = out; P.set(S.P);
  const leg = (f, x, kx, ky, kz, kp) => { const c = Math.cos(f), n = Math.sin(f); P[kx] = x * .62; P[kz] = c * A - .03; P[ky] = Math.max(0, n) * H + Math.max(0, -c) * .05 * s; P[kp] = n > 0 ? 38 * s * Math.max(0, -c) + 14 : -c * 12; if (n > 0 && c > 0) P[kp] = -16 * s; };
  leg(ph, .11, K.flx, K.fly, K.flz, K.flp); leg(ph + PI, -.11, K.frx, K.fry, K.frz, K.frp);
  P[K.hy] = -.085 * s + Math.abs(cs) * .035 * s; P[K.ln] = lerp(S.idle.ln, 19, s); P[K.tw] = cs * 11 - 4; P[K.hp] = -6 * s; P[K.rl] = 0;
  if (sty === 'pole') { P[K.wy] = -152 + sn * 3; P[K.wp] = -9 + cs * 3; P[K.gx] = -.31; P[K.gy] = -.3 + Math.abs(sn) * .02; P[K.gz] = .02 + sn * .06; P[K.lm] = 0; P[K.lx] = .27; P[K.lv] = -.24 + Math.abs(sn) * .06; P[K.lz] = .1 - sn * .26; }
  else if (sty === 'sword') { P[K.wy] = -160; P[K.wp] = -4; P[K.gx] = -.34; P[K.gy] = -.28; P[K.gz] = -.02 + sn * .1; P[K.lx] = .25; P[K.lv] = -.2; P[K.lz] = .12 - sn * .26; }
  else if (sty === 'dual') { P[K.wy] = -162; P[K.wp] = -14; P[K.gx] = -.34; P[K.gy] = -.24; P[K.gz] = -.12 + sn * .12; P[K.ly] = 162; P[K.lp] = -14; P[K.lx] = .34; P[K.lv] = -.24; P[K.lz] = -.12 - sn * .12; }
  else { P[K.wy] = 30; P[K.wp] = 48; P[K.gz] = .24 + sn * .05; P[K.lx] = .26; P[K.lv] = -.3; P[K.lz] = -.1 - sn * .14; P[K.ln] = 11 * s; }
  return P;
}
const _a = new V3(), _b = new V3(), _c = new V3(), _d = new V3(), _x = new V3(), _y = new V3(), _z = new V3(), _q = new Quat(), _q2 = new Quat(), _m = new M4(), _one = new V3(1, 1, 1), _e = new THREE.Euler();
const basisQ = (q, Y, Zh) => { _z.copy(Zh).addScaledVector(Y, -Zh.dot(Y)); if (_z.lengthSq() < 1e-5) _z.set(0, .01, 1).addScaledVector(Y, -Y.z); _z.normalize(); _x.crossVectors(Y, _z); return q.setFromRotationMatrix(_m.makeBasis(_x, Y, _z)); };
function ik2(S, T, a, b, pole, front, mid, qa, qb, end) {
  _a.subVectors(T, S); let d = _a.length(); const mx = a + b - .004; if (d > mx) { T = _d.copy(S).addScaledVector(_a, mx / d); d = mx; } d = Math.max(d, Math.abs(a - b) + .02); _a.normalize();
  _b.copy(pole).addScaledVector(_a, -pole.dot(_a)).normalize(); const c = clamp((a * a + d * d - b * b) / (2 * a * d), -1, 1), s = Math.sqrt(1 - c * c);
  mid.copy(S).addScaledVector(_a, c * a).addScaledVector(_b, s * a); end.copy(S).addScaledVector(_a, d); _c.copy(pole).multiplyScalar(front);
  _y.subVectors(S, mid).normalize(); basisQ(qa, _y, _c); _y.subVectors(mid, end).normalize(); basisQ(qb, _y, _c);
}
const outlineMat = (() => { const m = new THREE.MeshBasicMaterial({ color: 0x140c0e, side: THREE.BackSide }); m.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aO;').replace('#include <beginnormal_vertex>', 'vec3 objectNormal=aO;').replace('#include <project_vertex>', '#include <project_vertex>\nfloat ol=clamp(-mvPosition.z,1.2,26.)*.00135;mvPosition.xyz+=(viewMatrix*vec4(objectNormal,0.)).xyz*ol;gl_Position=projectionMatrix*mvPosition;'); }; return m; })();
const depthSk = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });

const _z0 = new V3(1e-4, 1e-4, 1e-4), _g7 = new V3(), _g8 = new V3(), _g9 = new V3();
const DIM0 = { hy: .98, sp: .13, ch: .19, nk: .235, hd: .073, sx: .212, sy: .17, sz: 0, ua: .28, fa: .255, pm: .045, px: 0, lx: .095, ly: -.03, th: .44, sh: .425, an: .085, bk: .112, hb: .12, sb: .2 };
class Rig {
  constructor(L, opt = {}) {
    const hi = this.hi = L.model && MD[L.model] && MD[L.model].ok ? MD[L.model] : null; this.L = L; this.sty = L.style; this.fo = [new V3(), new V3()]; this.gs = [1, 1];
    const b = new Builder(); if (hi) { b.chains = []; L.xc && L.xc(b.chains, hi.d); } else dress(b, L); this.d = hi ? hi.d : { ...DIM0, sx: SW }; this.w = WEAPONS[L.wp](b, BN.wpR, { trim: L.wtrim || L.armor.trim, pole: L.pole }); if (L.wp2) WEAPONS[L.wp2](b, BN.wpL, { trim: L.wtrim || L.armor.trim, pole: L.pole });
    this.B = []; const inv = []; for (let i = 0; i < NB; i++) { this.B.push(new THREE.Bone()); inv.push(hi && i < 17 ? hi.inv[i] : new M4().makeTranslation((i >= 5 && i <= 10) || i === 17 || i === 18 ? -Math.sign(J[i][0]) * SW : -J[i][0], -J[i][1], -J[i][2])); }
    this.chains = b.chains.map(c => {
      const i0 = this.B.length, pts = c.pts.map(p => new V3(...p)), n = pts.length - 1; for (let i = 0; i < n; i++) { this.B.push(new THREE.Bone()); inv.push(new M4().makeTranslation(-pts[i].x, -pts[i].y, -pts[i].z)); }
      const W = (x, y, z) => { let best = 9, bi = 0, bt = 0; for (let i = 0; i < n; i++) { const p = pts[i], q = pts[i + 1], dx = q.x - p.x, dy = q.y - p.y, dz = q.z - p.z, t = clamp(((x - p.x) * dx + (y - p.y) * dy + (z - p.z) * dz) / (dx * dx + dy * dy + dz * dz)), D = hyp(x - p.x - dx * t, y - p.y - dy * t, z - p.z - dz * t); if (D < best - 1e-4) { best = D; bi = i; bt = t; } } const o = bt < .5 ? bi - 1 : bi + 1, w = Math.abs(bt - .5) * .98; return o < 0 || o >= n ? [[i0 + bi, 1]] : [[i0 + bi, 1 - w], [i0 + o, w]]; };
      const cur = new THREE.CatmullRomCurve3(pts), rings = [], N = n * 3; for (let i = 0; i <= N; i++) { const t = i / N, p = cur.getPoint(t), f = t * n, k = Math.min(n - 1, f | 0), r = lerp(c.r[k], c.r[k + 1], f - k); rings.push([p.x, p.y, p.z, r, Math.max(.002, r * c.flat)]); }
      const y0 = pts[0].y, y1 = pts[n].y; b.add(loft(rings, 8), W, c.col, { metal: .12, ol: .8, col2: c.col2, mix: c.col2 ? (x, y, z) => { const f = Math.sin(hyp(x, y - y0, z) * 26) > .2 ? .75 : 0; return f; } : null });
      const P = pts.map(p => p.clone()); return { ...c, i0, n, rest: pts, p: P, v: pts.map(() => new V3()), len: pts.slice(1).map((p, i) => p.distanceTo(pts[i])), init: false };
    });
    this.sk = new THREE.Skeleton(this.B, inv); this.geo = b.build(); this.group = new THREE.Group(); this.mats = [];
    const mk = (geo, mat) => { const m = new THREE.SkinnedMesh(geo, mat); m.bindMode = 'detached'; m.bind(this.sk, new M4()); m.frustumCulled = false; m.matrixAutoUpdate = false; return m; };
    if (hi) { const mt = hiMat({ map: hi.c, normalMap: hi.n, metalnessMap: hi.r, roughnessMap: hi.r, normalScale: new THREE.Vector2(1.1, 1.1), envMapIntensity: opt.lit || 1.25 }, { tint: L.dye }), mw = hiMat({ vertexColors: true, side: THREE.DoubleSide }, { vm: 1 }); for (const [g, m] of [[hi.geo, mt], [this.geo, mw]]) { const x = mk(g, m); x.castShadow = x.receiveShadow = true; this.group.add(x); this.mats.push(m); } this.flash = mt.userData.flash; this.glow = mt.userData.glow; mw.userData.flash = this.flash; this.wglow = mw.userData.glow; }
    else { this.map = atlas(L.face); this.mat = toonMat({ map: this.map, defines: { USE_METAL: '' }, side: THREE.FrontSide, key: 'sk' }); this.mats.push(this.mat); this.flash = this.mat.userData.flash = { value: 0 }; this.glow = this.mat.userData.glow = { value: C('#000') }; this.mesh = mk(this.geo, this.mat); this.mesh.castShadow = true; this.mesh.receiveShadow = true; this.group.add(this.mesh); }
    this.cape = L.cape ? new Cape(L, this) : null; if (this.cape) this.group.add(this.cape.mesh);
    this.P = STY[this.sty].P.slice(); this.q = Array.from({ length: NB }, () => new Quat()); this.t = Array.from({ length: NB }, () => new V3()); this.M = new M4(); this.pos = new V3(); this.yaw = 0; this.h = L.h || 1; this.edge = new V3(1, 0, 0); this.edgeL = new V3(-1, 0, 0); this.lastD = new V3(0, 1, 0); this.lastDL = new V3(0, 1, 0); this.slide = .45; this.ls = 0; this.dead = false;
    this.tip = new V3(); this.mid = new V3(); this.tipL = new V3(); this.midL = new V3();
  }
  // 몸통까지만 푼다(무기 궤적을 촘촘히 뽑을 때도 쓴다)
  core(P, c, qc, g, d) {
    const ln = P[K.ln] * D2R, rl = P[K.rl] * D2R, tw = P[K.tw] * D2R; _q.setFromEuler(_e.set(ln * .4, 0, rl * .5)); const D_ = this.d; c.set(0, D_.sp, 0).applyQuaternion(_q); c.x += P[K.hx]; c.y += D_.hy + P[K.hy]; c.z += P[K.hz];
    _q.setFromEuler(_e.set(ln * .8, 0, rl * .8)); c.add(_x.set(0, D_.ch, 0).applyQuaternion(_q)); if (qc) { qc.setFromEuler(_e.set(ln, 0, rl)); qc.multiply(_q2.setFromAxisAngle(UP, tw)); }
    g.set(P[K.gx], P[K.gy], P[K.gz]).add(c); const wy = P[K.wy] * D2R, wp = P[K.wp] * D2R; d.set(Math.sin(wy) * Math.cos(wp), Math.sin(wp), Math.cos(wy) * Math.cos(wp));
  }
  rootM(P, M, pos, yaw) { _q.setFromAxisAngle(UP, yaw + P[K.spin] * D2R); if (P[K.pit]) { _q2.setFromAxisAngle(_x.set(1, 0, 0), P[K.pit] * D2R); _q.multiply(_q2); _a.set(0, 1, 0).applyQuaternion(_q).multiplyScalar(-this.h); _b.set(pos.x + _a.x, pos.y + P[K.yy] + this.h + _a.y, pos.z + _a.z); } else _b.set(pos.x, pos.y + P[K.yy], pos.z); return M.compose(_b, _q, _c.set(this.h, this.h, this.h)); }
  solve(dt) {
    const P = this.P, q = this.q, t = this.t, B = BN, ln = P[K.ln] * D2R, rl = P[K.rl] * D2R, tw = P[K.tw] * D2R, M = this.rootM(P, this.M, this.pos, this.yaw);
    const eq = (Q, x, y, z, yw) => { Q.setFromEuler(_e.set(x, y, z)); if (yw) Q.multiply(_q2.setFromAxisAngle(UP, yw)); };
    const Z = this.d; t[0].set(P[K.hx], Z.hy + P[K.hy], P[K.hz]); eq(q[0], ln * .4, 0, rl * .5, tw * .28); t[1].set(0, Z.sp, 0).applyQuaternion(_q.setFromEuler(_e.set(ln * .4, 0, rl * .5))).add(t[0]); eq(q[1], ln * .8, 0, rl * .8, tw * .65);
    const G = this._g || (this._g = new V3()), D = this._d || (this._d = new V3()); this.core(P, t[2], q[2], G, D);
    t[3].set(0, Z.nk, 0).applyQuaternion(q[2]).add(t[2]); eq(q[4], ln * .25 + P[K.hp] * D2R, 0, rl * .4, tw * .2 + P[K.hw] * D2R); q[3].copy(q[2]).slerp(q[4], .5); t[4].set(0, Z.hd, Z.hd ? 0 : 0).applyQuaternion(q[3]).add(t[3]);
    // 무기 방향과 날 방향
    const eg = (dir, last, edge, key) => { _a.subVectors(dir, last); _a.addScaledVector(dir, -_a.dot(dir)); const sp = _a.length() / Math.max(dt, .004); if (sp > 2.2) { _a.normalize(); edge.lerp(_a, 1 - Math.exp(-dt * 34)); } else { _a.set(key * .15, -.9, .45); edge.lerp(_a, 1 - Math.exp(-dt * 5)); } edge.addScaledVector(dir, -edge.dot(dir)); if (edge.lengthSq() < 1e-4) edge.set(1, 0, 0).addScaledVector(dir, -dir.x); edge.normalize(); last.copy(dir); };
    const wq = (Q, dir, edge) => { _z.crossVectors(edge, dir).normalize(); _x.crossVectors(dir, _z); Q.setFromRotationMatrix(_m.makeBasis(_x, dir, _z)); };
    eg(D, this.lastD, this.edge, -1); wq(q[19], D, this.edge); t[19].copy(G);
    // 팔
    const S = this._s || (this._s = new V3()), H = this._h || (this._h = new V3()), pole = this._p || (this._p = new V3());
    const arm = (s, T, u, f, h, pd, wd, wk) => {
      S.set(Z.sx * s, Z.sy, Z.sz).applyQuaternion(q[2]).add(t[2]); const up = clamp((T.y - S.y) * 2.2, 0, 1), fo = this.fo[s > 0 ? 0 : 1]; pole.set(s * (.62 + up * .5), -.8 + up * .7, -.55 + up * .3).applyQuaternion(_q.setFromAxisAngle(UP, tw * .8)); H.copy(T).sub(fo); ik2(S, H, Z.ua, Z.fa + Z.pm, pole, -1, t[f], q[u], q[f], t[h]); t[u].copy(S); const ax = _y.set(0, -1, 0).applyQuaternion(q[f]); t[h].copy(t[f]).addScaledVector(ax, Z.fa); q[h].copy(q[f]);
      if (this.hi) { // 주먹이 자루를 감싸 쥐도록 손목을 돌린다
        const zf = _g7.set(0, 0, 1).applyQuaternion(q[f]); if (wd && wk > .01) { let k = zf.dot(wd); const sg = this.gs[s > 0 ? 0 : 1]; let g = sg; if (k * sg < -.35) g = -sg; this.gs[s > 0 ? 0 : 1] = g; _g8.copy(wd).multiplyScalar(g).addScaledVector(ax, -wd.dot(ax) * g); const L = _g8.length(); if (L > .2) { _g8.multiplyScalar(1 / L); _g8.lerp(zf, 1 - wk * smooth(.2, .5, L)).normalize(); _g9.copy(ax).negate(); basisQ(q[h], _g9, _g8); zf.lerp(_g8, .5); basisQ(q[f], _g9, zf); } }
        _g8.set(Z.px * s - s * .03, -Z.pm, 0).applyQuaternion(q[h]); _g9.copy(ax).multiplyScalar(Z.pm); _g8.sub(_g9); fo.lerp(_g8, .5);
      }
      t[pd].copy(S); q[pd].copy(q[2]).slerp(q[u], .38);
    };
    const D2 = this._d2 || (this._d2 = new V3()), T2 = this._t2 || (this._t2 = new V3()), lm = P[K.lm];
    arm(-1, _d.copy(G), B.uaR, B.faR, B.haR, B.pdR, D, 1);
    T2.set(P[K.lx], P[K.lv], P[K.lz]).add(t[2]);
    if (this.L.wp2) { const ly = P[K.ly] * D2R, lp = P[K.lp] * D2R; D2.set(Math.sin(ly) * Math.cos(lp), Math.sin(lp), Math.cos(ly) * Math.cos(lp)); eg(D2, this.lastDL, this.edgeL, 1); wq(q[20], D2, this.edgeL); t[20].copy(T2); }
    else if (lm > .01) { // 왼손은 자루 위에서 닿는 자리를 찾아 미끄러진다
      _a.set(Z.sx, Z.sy, Z.sz).applyQuaternion(q[2]).add(t[2]); let best = 9, bs = .45; for (let i = 0; i < 15; i++) { const s = -.62 + i * .1; if (Math.abs(s) < .19) continue; const e = hyp(G.x + D.x * s - _a.x, G.y + D.y * s - _a.y, G.z + D.z * s - _a.z), c = Math.max(0, e - .5) * 6 + Math.abs(e - .4) + Math.abs(s - this.slide) * .55 + (s < 0 ? .1 : 0); if (c < best) { best = c; bs = s; } }
      this.slide = damp(this.slide, bs, 20, dt); T2.lerp(_b.copy(G).addScaledVector(D, this.slide), clamp(lm));
    }
    arm(1, T2, B.uaL, B.faL, B.haL, B.pdL, this.L.wp2 ? D2 : D, this.L.wp2 ? 1 : clamp(lm));
    // 다리
    const leg = (s, x, y, z, p, u, l, f) => { S.set(Z.lx * s, Z.ly, 0).applyQuaternion(q[0]).add(t[0]); H.set(x, y + Z.an, z); pole.set(s * .22, .05, 1).applyQuaternion(_q.setFromAxisAngle(UP, tw * .2)); ik2(S, H, Z.th, Z.sh, pole, 1, t[l], q[u], q[l], t[f]); t[u].copy(S); q[f].setFromEuler(_e.set(p * D2R, s * .2 + tw * .15, 0, 'YXZ')); _e.order = 'XYZ'; };
    leg(1, P[K.flx], P[K.fly], P[K.flz], P[K.flp], B.thL, B.shL, B.ftL); leg(-1, P[K.frx], P[K.fry], P[K.frz], P[K.frp], B.thR, B.shR, B.ftR);
    for (let i = 0; i < NB; i++)this.B[i].matrixWorld.compose(t[i], q[i], this.hideW > 0 && i >= 19 ? _z0 : _one).premultiply(M);
    const w = this.w; this.tip.copy(G).addScaledVector(D, w.tip).applyMatrix4(M); this.mid.copy(G).addScaledVector(D, w.mid).applyMatrix4(M); if (this.L.wp2) { this.tipL.copy(T2).addScaledVector(D2, w.tip).applyMatrix4(M); this.midL.copy(T2).addScaledVector(D2, w.mid).applyMatrix4(M); }
    this.sim(Math.min(dt, .033)); this.cape && this.cape.step(Math.min(dt, .033));
  }
  sim(dt) {
    const w = U.wind.value, T = U.time.value, ch = _d.set(0, .02, -.01).applyMatrix4(this.B[2].matrixWorld), cx = ch.x, cy = ch.y, cz = ch.z;
    for (const c of this.chains) {
      const bm = this.B[c.bone].matrixWorld, bi = this.sk.boneInverses[c.bone]; _m.multiplyMatrices(bm, bi); const am = this._am || (this._am = new M4()); am.copy(_m); const aq = this._aq || (this._aq = new Quat()); _m.decompose(_a, aq, _b);
      if (!c.init || c.p[0].distanceToSquared(_c.copy(c.rest[0]).applyMatrix4(am)) > 9) { c.p.forEach((p, i) => { p.copy(c.rest[i]).applyMatrix4(am); c.v[i].set(0, 0, 0); }); c.init = true; }
      c.p[0].copy(c.rest[0]).applyMatrix4(am); const k = 1 - Math.exp(-c.stiff * dt * 1.6), dr = Math.exp(-dt * 3.2);
      for (let i = 1; i <= c.n; i++) {
        const p = c.p[i], v = c.v[i]; const ox = p.x, oy = p.y, oz = p.z; v.multiplyScalar(dr); v.y -= 6.5 * dt * (c.stiff > 10 ? .25 : 1); const g = Math.sin(T * 5.1 + i * 1.3 + c.i0) * .5 + .6; v.x += w * g * 2.4 * dt; v.z += w * g * 1.1 * dt * Math.sin(T * 1.7 + i);
        p.addScaledVector(v, dt); _a.copy(c.rest[i]).applyMatrix4(am); p.lerp(_a, k * (1 - .5 * i / c.n));
        if (c.stiff < 11) { const dx = p.x - cx, dy = (p.y - cy) * .55, dz = p.z - cz, d = hyp(dx, dy, dz), R = .185 * this.h * (this.L.build || 1); if (d < R && d > 1e-3) { const f = R / d; p.x = cx + dx * f; p.z = cz + dz * f; } }
        _b.subVectors(p, c.p[i - 1]); const L = c.len[i - 1] * this.h; p.copy(c.p[i - 1]).addScaledVector(_b.normalize(), L); if (dt > 0) { v.set((p.x - ox) / dt, (p.y - oy) / dt, (p.z - oz) / dt); const sp = v.length(); if (sp > 14) v.multiplyScalar(14 / sp); }
      }
      for (let i = 0; i < c.n; i++) { _a.subVectors(c.rest[i + 1], c.rest[i]).normalize().applyQuaternion(aq); _b.subVectors(c.p[i + 1], c.p[i]).normalize(); _q.setFromUnitVectors(_a, _b).multiply(aq); this.B[c.i0 + i].matrixWorld.compose(c.p[i], _q, _c.set(this.h, this.h, this.h)); }
    }
  }
  dispose() { this.geo.dispose(); this.map && this.map.dispose(); this.mats.forEach(m => m.dispose()); this.sk.dispose(); if (this.cape) { this.cape.geo.dispose(); this.cape.mat.map.dispose(); this.cape.mat.dispose(); } this.group.removeFromParent(); }
}

// ── 망토: 가벼운 천 시뮬레이션 ──
class Cape {
  constructor(L, rig) {
    this.rig = rig; const W = this.W = 8, H = this.H = 11, c = L.cape, [cv, g] = canvas2(512, 768), r = seeded(L.cn.charCodeAt(0)); g.fillStyle = c.col; g.fillRect(0, 0, 512, 768);
    for (let i = 0; i < 260; i++) { g.fillStyle = r() < .6 ? `rgba(0,0,0,${r() * .1})` : `rgba(255,240,210,${r() * .035})`; g.beginPath(); g.ellipse(r() * 512, r() * 768, 8 + r() * 70, 8 + r() * 60, r() * 3, 0, TAU); g.fill(); } g.globalAlpha = .09; g.strokeStyle = '#000'; g.lineWidth = 1; for (let y = 0; y < 768; y += 4) { g.beginPath(); g.moveTo(0, y); g.lineTo(512, y); g.stroke(); } g.globalAlpha = 1;
    const G = g.createLinearGradient(0, 0, 0, 768); G.addColorStop(0, 'rgba(0,0,0,.4)'); G.addColorStop(.25, 'rgba(0,0,0,0)'); G.addColorStop(.7, 'rgba(0,0,0,.05)'); G.addColorStop(1, 'rgba(12,6,4,.62)'); g.fillStyle = G; g.fillRect(0, 0, 512, 768);
    g.globalAlpha = .6; g.strokeStyle = c.trim; g.lineWidth = 9; g.beginPath(); g.moveTo(26, 0); g.lineTo(26, 768); g.moveTo(486, 0); g.lineTo(486, 768); g.stroke();
    g.fillStyle = c.ink; g.globalAlpha = .6; g.font = '320px "Yuji Boku","Ma Shan Zheng","Noto Serif CJK KR",serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(c.ch, 256, 360); g.globalAlpha = 1; g.globalCompositeOperation = 'destination-out'; g.lineCap = 'round'; // 바랜 글자 위에 긁힌 자국과 찢긴 밑단
    g.globalAlpha = .0; g.globalAlpha = 1; g.fillStyle = '#000'; g.beginPath(); g.moveTo(0, 768); for (let x = 0; x <= 512; x += 7 + r() * 16) g.lineTo(x, 768 - 14 - r() * 52 - (r() < .2 ? r() * 90 : 0)); g.lineTo(512, 768); g.fill(); for (let i = 0; i < 7; i++) { const x = 30 + r() * 450, h = 60 + r() * 190, w = 3 + r() * 9; g.beginPath(); g.moveTo(x - w, 768); g.lineTo(x + (r() - .5) * 20, 768 - h); g.lineTo(x + w, 768); g.fill(); } for (let i = 0; i < 9; i++) { g.beginPath(); g.ellipse(40 + r() * 430, 300 + r() * 420, 2 + r() * 9, 3 + r() * 14, r() * 3, 0, TAU); g.fill(); } g.globalCompositeOperation = 'source-over';
    const geo = this.geo = new THREE.BufferGeometry(), n = W * H, uv = [], ix = [], col = new Float32Array(n * 3).fill(1); for (let j = 0; j < H; j++)for (let i = 0; i < W; i++)uv.push(1 - i / (W - 1), 1 - j / (H - 1)); for (let j = 0; j < H - 1; j++)for (let i = 0; i < W - 1; i++) { const a = j * W + i; ix.push(a, a + 1, a + W, a + 1, a + W + 1, a + W); }
    geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); geo.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); geo.setIndex(ix);
    this.mat = toonMat({ map: texFrom(cv), side: THREE.DoubleSide, alphaTest: .5, key: 'cape' }); this.mesh = new THREE.Mesh(geo, this.mat); this.mesh.frustumCulled = false; this.mesh.castShadow = true; this.mesh.receiveShadow = true; this.mesh.matrixAutoUpdate = false;
    this.p = new Float32Array(n * 3); this.o = new Float32Array(n * 3); this.len = (L.cape.len || 1.18) * (L.h || 1); this.wd = (rig.hi ? rig.d.sx * 2.5 : .5 * (L.build || 1)) * (L.h || 1); this.init = false;
  }
  pin(i, out) { const u = i / (this.W - 1) * 2 - 1, L = this.rig.L.build || 1; const d = this.rig.d; if (this.rig.hi) return out.set(u * d.sx * .98, d.sy + .03 - u * u * .03, -d.bk - .015 + u * u * .05 + Math.cos(i * 2.5) * .016).applyMatrix4(this.rig.B[2].matrixWorld); return out.set(u * .2 * L, .165 - u * u * .012, -.112 * L - (1 - u * u) * .02 + Math.cos(i * 2.5) * .016).applyMatrix4(this.rig.B[2].matrixWorld); }
  step(dt) {
    const { W, H, p, o } = this, n = W * H, wd = this.wd, L = this.len / (H - 1), v = _a, T = U.time.value, wn = U.wind.value; this.pin(0, _b); if (!this.init || hyp(_b.x - p[0], _b.y - p[1], _b.z - p[2]) > 3) { for (let j = 0; j < H; j++)for (let i = 0; i < W; i++) { this.pin(i, v); const k = (j * W + i) * 3; p[k] = o[k] = v.x; p[k + 1] = o[k + 1] = v.y - j * L * .96; p[k + 2] = o[k + 2] = v.z; } this.init = true; }
    const yaw = this.rig.yaw, bx = -Math.sin(yaw), bz = -Math.cos(yaw), dd = .975;
    if (dt > 0) for (let j = 1; j < H; j++)for (let i = 0; i < W; i++) { const k = (j * W + i) * 3, g = noise1(T * 1.3 + i * .21 + j * .13) * .8 + .45, f = j / H; let vx = (p[k] - o[k]) * dd, vy = (p[k + 1] - o[k + 1]) * dd, vz = (p[k + 2] - o[k + 2]) * dd; const m = hyp(vx, vy, vz), mx = 16 * dt; if (m > mx) { vx *= mx / m; vy *= mx / m; vz *= mx / m; } o[k] = p[k]; o[k + 1] = p[k + 1]; o[k + 2] = p[k + 2]; p[k] += vx + (bx * 3.4 + wn * 5.5 * g) * dt * dt * f * 1.4; p[k + 1] += vy - 10.5 * dt * dt; p[k + 2] += vz + (bz * 3.4 + wn * 2.6 * Math.sin(T * 2.3 + i * .6)) * dt * dt * f * 1.4; }
    const B = this.rig.B, hp = B[0].matrixWorld.elements, chp = B[2].matrixWorld.elements, tl = B[12].matrixWorld.elements, tr = B[15].matrixWorld.elements, h = this.rig.h, bd = this.rig.L.build || 1;
    const dz = this.rig.d, hh = this.rig.hi; const S = hh ? [[chp[12], chp[13] + .04 * h, chp[14], (dz.bk + .03) * h], [hp[12], hp[13] + .05, hp[14], (dz.hb + .03) * h], [hp[12], hp[13] - .22, hp[14], (dz.sb + .02) * h], [tl[12], tl[13] + .1, tl[14], .2 * h], [tr[12], tr[13] + .1, tr[14], .2 * h]] : [[chp[12], chp[13] + .04 * h, chp[14], .2 * h * bd], [(chp[12] + hp[12]) / 2, (chp[13] + hp[13]) / 2, (chp[14] + hp[14]) / 2, .185 * h * bd], [hp[12], hp[13] - .06, hp[14], .215 * h], [tl[12], tl[13] + .12, tl[14], .17 * h], [tr[12], tr[13] + .12, tr[14], .17 * h]];
    let bkx = -chp[8], bkz = -chp[10]; { const l = hyp(bkx, bkz) || 1; bkx /= l; bkz /= l; } const con = (a, b, r) => { const x = p[b] - p[a], y = p[b + 1] - p[a + 1], z = p[b + 2] - p[a + 2], d = hyp(x, y, z) || 1e-4, pa = a < W * 3, f = (d - r) / d * (pa ? 1 : .5); if (!pa) { p[a] += x * f; p[a + 1] += y * f; p[a + 2] += z * f; } p[b] -= x * f; p[b + 1] -= y * f; p[b + 2] -= z * f; };
    for (let it = 0; it < 4; it++) {
      for (let i = 0; i < W; i++) { this.pin(i, v); const k = i * 3; p[k] = v.x; p[k + 1] = v.y; p[k + 2] = v.z; }
      for (let j = 0; j < H; j++)for (let i = 0; i < W; i++) { const k = (j * W + i) * 3; if (j) con(k - W * 3, k, L); if (i && j) con(k - 3, k, wd * (1 + j * .085) / (W - 1)); }
      for (let k = W * 3; k < n * 3; k += 3) { for (const s of S) { const x = p[k] - s[0], y = p[k + 1] - s[1], z = p[k + 2] - s[2], d2 = x * x + y * y + z * z; if (d2 < s[3] * s[3]) { const f = s[3] / (Math.sqrt(d2) || 1e-3); p[k] = s[0] + x * f; p[k + 1] = s[1] + y * f; p[k + 2] = s[2] + z * f; } } const jj = k / 3 / W | 0, my = p[1] - .012 * jj; if (p[k + 1] > my) p[k + 1] = lerp(p[k + 1], my, .6); const bs = (p[k] - chp[12]) * bkx + (p[k + 2] - chp[14]) * bkz; const bm = hh ? dz.bk * h * .9 : .1; if (bs < bm) { const q = (bm - bs) * .55; p[k] += bkx * q; p[k + 2] += bkz * q; } const gyy = W_h(p[k], p[k + 2]) + .03; if (p[k + 1] < gyy) p[k + 1] = gyy; }
    }
    this.geo.attributes.position.array.set(p); this.geo.attributes.position.needsUpdate = true; this.geo.computeVertexNormals();
  }
}
const W_h = (x, z) => typeof W !== 'undefined' && W.h ? W.h(x, z) : 0;
const noise1 = x => Math.sin(x * 1.7) * .5 + Math.sin(x * 3.9 + 1.3) * .3 + Math.sin(x * 7.3 + .6) * .2;
