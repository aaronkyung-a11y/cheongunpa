// ───────────────────────── 05. 자세 풀이(역운동학)·망토·머리채 ─────────────────────────
// 자세 값: 몸 중심 이동, 비틀림, 무기가 가리키는 방향, 손 위치, 두 발 위치
const PKEYS = 'hx hy hz spin pit tw ln rl hw hp wy wp gx gy gz lm ly lp lx lv lz flx fly flz flp frx fry frz frp yy sl'.split(' ');
const K = Object.fromEntries(PKEYS.map((k, i) => [k, i])), NP = PKEYS.length;
const mkPose = (o, base) => { const P = base ? base.slice() : new Float32Array(NP); for (const k in o) if (k in K) P[K[k]] = o[k]; return P; };
const STY = {
  pole: { idle: { hy: -.11, tw: -30, ln: 8, wy: 20, wp: 15, gx: -.3, gy: -.2, gz: .06, lm: 1, sl: .44, lx: .33, lv: -.12, lz: .12, flx: .13, flz: .27, frx: -.2, frz: -.24, frp: 6, hw: 10 }, auto(a, p) { return [-.1 + .3 * Math.sin(a), -.13 + .24 * Math.sin(p), .12 + .25 * Math.cos(a)]; }, lm: 1 },
  sword: { idle: { hy: -.1, tw: -26, ln: 8, wy: -14, wp: 38, gx: -.24, gy: -.26, gz: .22, lm: 0, lx: .22, lv: -.14, lz: .24, flx: .14, flz: .26, frx: -.19, frz: -.22, frp: 6, hw: 10 }, auto(a, p) { return [-.15 + .36 * Math.sin(a), -.06 + .3 * Math.sin(p), .13 + .32 * Math.cos(a)]; }, lm: 0 },
  dual: { idle: { hy: -.08, tw: -12, ln: 9, wy: -30, wp: 34, gx: -.3, gy: -.22, gz: .2, lm: 2, ly: 34, lp: 12, lx: .28, lv: -.24, lz: .26, flx: .13, flz: .18, frx: -.15, frz: -.2 }, auto(a, p) { return [-.14 + .36 * Math.sin(a), -.06 + .3 * Math.sin(p), .13 + .32 * Math.cos(a)]; }, lm: 2 },
  fan: { idle: { hy: -.02, tw: -10, ln: 0, wy: -20, wp: 52, gx: -.24, gy: -.22, gz: .25, lm: 0, lx: .2, lv: -.34, lz: -.12, flx: .1, flz: .07, frx: -.12, frz: -.08 }, auto(a, p) { return [-.12 + .34 * Math.sin(a), -.04 + .34 * Math.sin(p), .13 + .3 * Math.cos(a)]; }, lm: 0 }
};
for (const k in STY) STY[k].P = mkPose(STY[k].idle);

// 달리기: 무기를 뒤로 흘리고 몸을 기울인다. 발은 딛는 동안 뒤로 밀리고, 뜬 동안 접혀서 앞으로 온다.
const GAIT = s => { const k = smooth(.25, .95, s); return { S: lerp(.6, .36, k), F: lerp(.24, .4, k), B: lerp(.3, .56, k), H: lerp(.09, .3, k) }; };
const gaitW = v => { const s = clamp(v / 8.6), g = GAIT(s); return clamp(TAU * g.S * v / (g.F + g.B), 4.2, 15.4); }; // 속도에 맞는 걸음 빠르기
function runPose(out, sty, ph, sp, t) {
  const S = STY[sty], s = clamp(sp), k = smooth(.25, .95, s), g = GAIT(s), q = smooth(0, .22, s), P = out; P.set(S.P);
  const leg = (f, x, kx, ky, kz, kp) => {
    const u = (f / TAU % 1 + 1) % 1; let z, y = 0, p;
    if (u < g.S) { const v = u / g.S; z = lerp(g.F, -g.B, v); const o = smooth(.55, 1, v); p = lerp(-10 * (1 - smooth(0, .22, v)), 40 * k + 22, o); y = o * lerp(.03, .07, k); }
    else { const v = (u - g.S) / (1 - g.S), e = v * v * (3 - 2 * v); z = lerp(-g.B, g.F, e); y = lerp(.07 * k + .03, 0, v) + g.H * Math.pow(Math.sin(PI * Math.pow(v, .72)), 1.15); p = lerp(40 * k + 22, -14, smooth(0, .8, v)) + 26 * k * Math.sin(PI * clamp(v * 1.6)); }
    P[kx] = lerp(P[kx], x * lerp(.9, .62, k), q); P[kz] = lerp(P[kz], z, q); P[ky] = y * q; P[kp] = lerp(P[kp], p, q);
  };
  leg(ph, .11, K.flx, K.fly, K.flz, K.flp); leg(ph + PI, -.11, K.frx, K.fry, K.frz, K.frp);
  const sn = Math.cos(ph - .5), cs = Math.sin(ph - .5), bob = Math.cos((ph - TAU * g.S * .5) * 2);
  P[K.hy] = lerp(S.idle.hy, -.075 - .02 * k - bob * lerp(.014, .034, k), q); P[K.ln] = lerp(S.idle.ln, 6 + 15 * k, q); P[K.tw] = lerp(S.idle.tw, -sn * (7 + 9 * k) - 4, q); P[K.hp] = -7 * k; P[K.rl] = cs * 1.6 * q; P[K.hx] = -cs * .012 * q; P[K.sl] = 0; P[K.hw] = lerp(S.idle.hw || 0, 0, q);
  if (sty === 'pole') { P[K.wy] = -158 + sn * 3; P[K.wp] = -13 + cs * 3; P[K.gx] = -.35; P[K.gy] = -.28 + Math.abs(sn) * .02; P[K.gz] = .02 + sn * .06; P[K.lm] = 0; P[K.lx] = .27; P[K.lv] = -.24 + Math.abs(sn) * .06; P[K.lz] = .1 - sn * .26; }
  else if (sty === 'sword') { P[K.wy] = -164; P[K.wp] = -16; P[K.gx] = -.36; P[K.gy] = -.27; P[K.gz] = -.02 + sn * .1; P[K.lx] = .25; P[K.lv] = -.2; P[K.lz] = .12 - sn * .26; }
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
// 몸통 두께: 엉덩이에서 잰 높이마다 [옆, 앞, 뒤]. 배가 나온 장수의 자루와 팔이 몸을 뚫지 않게 하는 데 쓴다
const PB = 14, PY0 = -.24, PST = .065;
function thick(hi) {
  if (hi.pf) return hi.pf; const g = hi.geo.attributes, p = g.position, I = g.skinIndex, Wt = g.skinWeight, hy = hi.d.hy, b = Array.from({ length: PB }, () => [[], [], []]);
  for (let i = 0; i < p.count; i++) { let w = 0; for (let j = 0; j < 4; j++) if (I.getComponent(i, j) < 3) w += Wt.getComponent(i, j); if (w < .72) continue; const k = Math.round((p.getY(i) - hy - PY0) / PST); if (k < 0 || k >= PB) continue; const z = p.getZ(i); b[k][0].push(Math.abs(p.getX(i))); b[k][z > 0 ? 1 : 2].push(Math.abs(z)); }
  const pc = (a, q) => a.length > 5 ? a.sort((x, y) => x - y)[Math.floor((a.length - 1) * q)] : 0, R = b.map(q => [pc(q[0], .92), pc(q[1], .9), pc(q[2], .9)]);
  for (let j = 0; j < 3; j++) { for (let i = 0; i < PB; i++) if (!R[i][j]) { let l = i, r = i; while (l >= 0 && !R[l][j]) l--; while (r < PB && !R[r][j]) r++; R[i][j] = l < 0 ? r < PB ? R[r][j] : .16 : r >= PB ? R[l][j] : lerp(R[l][j], R[r][j], (i - l) / (r - l)); } }
  return hi.pf = R.map((q, i) => q.map((v, j) => clamp((R[Math.max(0, i - 1)][j] + v * 2 + R[Math.min(PB - 1, i + 1)][j]) / 4, .05, .4)));
}
class Rig {
  constructor(L, opt = {}) {
    const hi = this.hi = L.model ? [L.model, 'offC', 'offA', 'offB'].map(k => MD[k]).find(m => m && m.ok) || null : null; /* 아직 못 받았으면 이미 받은 일반 장수 몸을 잠깐 빌리고, 도착하면 갈아 끼운다 */ this.L = L; this.sty = L.style; this.fo = [new V3(), new V3()]; this.gs = [1, 1];
    const b = new Builder(); if (hi) { b.chains = []; L.xc && L.xc(b.chains, hi.d); } else dress(b, L); this.d = hi ? hi.d : { ...DIM0, sx: SW }; this.pf = hi ? thick(hi) : null; { const Z = this.d; this.ka = clamp((Z.ua + Z.fa + Z.pm) / .63, .74, 1.05); this.kl = clamp((Z.th + Z.sh) / .845, .84, 1.04); this.rt = 0; } this.w = WEAPONS[L.wp](b, BN.wpR, { trim: L.wtrim || L.armor.trim, pole: L.pole }); if (L.wp2) WEAPONS[L.wp2](b, BN.wpL, { trim: L.wtrim || L.armor.trim, pole: L.pole });
    this.B = []; const inv = []; for (let i = 0; i < NB; i++) { this.B.push(new THREE.Bone()); inv.push(hi && i < hi.inv.length ? hi.inv[i] : new M4().makeTranslation((i >= 5 && i <= 10) || i === 17 || i === 18 ? -Math.sign(J[i][0]) * SW : -J[i][0], -J[i][1], -J[i][2])); }
    this.chains = b.chains.map(c => {
      const i0 = this.B.length, pts = c.pts.map(p => new V3(...p)), n = pts.length - 1; for (let i = 0; i < n; i++) { this.B.push(new THREE.Bone()); inv.push(new M4().makeTranslation(-pts[i].x, -pts[i].y, -pts[i].z)); }
      const W = (x, y, z) => { let best = 9, bi = 0, bt = 0; for (let i = 0; i < n; i++) { const p = pts[i], q = pts[i + 1], dx = q.x - p.x, dy = q.y - p.y, dz = q.z - p.z, t = clamp(((x - p.x) * dx + (y - p.y) * dy + (z - p.z) * dz) / (dx * dx + dy * dy + dz * dz)), D = hyp(x - p.x - dx * t, y - p.y - dy * t, z - p.z - dz * t); if (D < best - 1e-4) { best = D; bi = i; bt = t; } } const o = bt < .5 ? bi - 1 : bi + 1, w = Math.abs(bt - .5) * .98; return o < 0 || o >= n ? [[i0 + bi, 1]] : [[i0 + bi, 1 - w], [i0 + o, w]]; };
      const cur = new THREE.CatmullRomCurve3(pts), rings = [], N = n * 3; for (let i = 0; i <= N; i++) { const t = i / N, p = cur.getPoint(t), f = t * n, k = Math.min(n - 1, f | 0), r = lerp(c.r[k], c.r[k + 1], f - k); rings.push([p.x, p.y, p.z, r, Math.max(.002, r * c.flat)]); }
      const y0 = pts[0].y, y1 = pts[n].y; b.add(loft(rings, 8), W, c.col, { metal: .12, ol: .8, col2: c.col2, mix: c.col2 ? (x, y, z) => { const f = Math.sin(hyp(x, y - y0, z) * 26) > .2 ? .75 : 0; return f; } : null });
      const P = pts.map(p => p.clone()); return { ...c, i0, n, rest: pts, p: P, v: pts.map(() => new V3()), len: pts.slice(1).map((p, i) => p.distanceTo(pts[i])), init: false };
    });
    this.sk = new THREE.Skeleton(this.B, inv); this.geo = b.build(); this.group = new THREE.Group(); this.mats = [];
    const mk = (geo, mat) => { const m = new THREE.SkinnedMesh(geo, mat); m.bindMode = 'detached'; m.bind(this.sk, new M4()); m.frustumCulled = false; m.matrixAutoUpdate = false; return m; };
    if (hi) { const mt = hiMat({ side: hi.d.sl ? THREE.DoubleSide : THREE.FrontSide, map: hi.c, normalMap: hi.n, metalnessMap: hi.r, roughnessMap: hi.r, normalScale: new THREE.Vector2(1.1, -1.1), envMapIntensity: opt.lit || 1.25 }, { tint: L.dye, body: !!hi.h }), mw = hiMat({ vertexColors: true, side: THREE.DoubleSide }, { vm: 1 }); for (const [g, m] of [[hi.geo, mt], [this.geo, mw]]) { const x = mk(g, m); x.castShadow = x.receiveShadow = true; this.group.add(x); this.mats.push(m); if (g === hi.geo) this.bm = x; } this.flash = mt.userData.flash; this.glow = mt.userData.glow; this.hl = mt.userData.hl; mw.userData.hl = this.hl;
      if (hi.h) { const H = hi.h, mh = hiMat({ side: THREE.FrontSide, map: H.c, normalMap: H.n, metalnessMap: H.r, roughnessMap: H.r, normalScale: new THREE.Vector2(.9, -.9), envMapIntensity: opt.lit || 1.25 }, { face: H.eye, fx: H.geo.userData.F, w1: H.geo.userData.W1 }); mh.userData.flash = this.flash; mh.userData.hl = this.hl; mh.userData.glow = this.glow; this.hm = mk(H.geo, mh); this.hm.castShadow = false; this.hm.receiveShadow = true; this.group.add(this.hm); this.mats.push(mh); this.bl = mh.userData.bl; this.fx = H.geo.userData.F ? mh.userData.x : null; this.head(1); } mw.userData.flash = this.flash; this.wglow = mw.userData.glow; }
    else { this.map = atlas(L.face); this.mat = toonMat({ map: this.map, defines: { USE_METAL: '' }, side: THREE.FrontSide, key: 'sk' }); this.mats.push(this.mat); this.flash = this.mat.userData.flash = { value: 0 }; this.glow = this.mat.userData.glow = { value: C('#000') }; this.mesh = mk(this.geo, this.mat); this.mesh.castShadow = true; this.mesh.receiveShadow = true; this.group.add(this.mesh); }
    this.cape = L.cape ? new Cape(L, this) : null; if (this.cape) { this.group.add(this.cape.mesh); if (this.hl) this.cape.mat.userData.hl = this.hl; }
    this.P = STY[this.sty].P.slice(); this.q = Array.from({ length: NB }, () => new Quat()); this.t = Array.from({ length: NB }, () => new V3()); this.M = new M4(); this.pos = new V3(); this.yaw = 0; this.h = L.h || 1; this.edge = new V3(1, 0, 0); this.edgeL = new V3(-1, 0, 0); this.lastD = new V3(0, 1, 0); this.lastDL = new V3(0, 1, 0); this.slide = .45; this.ls = 0; this.dead = false;
    this.tip = new V3(); this.mid = new V3(); this.tipL = new V3(); this.midL = new V3();
  }
  // 내 장수의 옷은 가까이서 봐도 선명한 큰 그림으로 바꾼다(한 번에 한 명만 들고 있는다)
  sharp() { const k = this.L.model, H = Rig.big; if (!this.hi || !this.hm || Q.level < 1 || window.__NOBIG) return; const use = t => { if (this.mats[0].map) this.mats[0].map = t; }; if (H.k === k && H.t) return use(H.t); H.k = k; const old = H.t; H.t = null; loadTex(`m/${BODY[k] || k}_2.webp`, 1).then(t => { if (H.k !== k) return t.dispose(); t.anisotropy = 8; H.t = t; use(t); setTimeout(() => old && old.dispose(), 3000); }).catch(() => { }); }
  // 가까우면 정밀 머리, 멀면 몸에 붙은 가벼운 머리
  head(near) { if (!this.hm || this.hn === near) return; this.hn = near; this.hm.visible = !!near; this.bm.geometry = near ? this.hi.h.body : this.hi.geo; const b = this.hi.h.body, n = b.ixN || (b.ixN = b.index), f = this.hi.geo.index; if (!this.bm.shH) { this.bm.shH = 1; this.bm.onBeforeShadow = () => { if (this.bm.geometry === b) b.index = f; }; this.bm.onAfterShadow = () => { b.index = n; }; } }
  // 몸통까지만 푼다(무기 궤적을 촘촘히 뽑을 때도 쓴다)
  core(P, c, qc, g, d) {
    const ln = P[K.ln] * D2R, rl = P[K.rl] * D2R, tw = P[K.tw] * D2R; _q.setFromEuler(_e.set(ln * .4, 0, rl * .5)); const D_ = this.d; c.set(0, D_.sp, 0).applyQuaternion(_q); c.x += P[K.hx]; c.y += D_.hy + P[K.hy]; c.z += P[K.hz];
    _q.setFromEuler(_e.set(ln * .8, 0, rl * .8)); c.add(_x.set(0, D_.ch, 0).applyQuaternion(_q)); if (qc) { qc.setFromEuler(_e.set(ln, 0, rl)); qc.multiply(_q2.setFromAxisAngle(UP, tw)); }
    g.set(P[K.gx], P[K.gy], P[K.gz]).add(c); this.suit(g, c, P, -1); const wy = P[K.wy] * D2R, wp = P[K.wp] * D2R; d.set(Math.sin(wy) * Math.cos(wp), Math.sin(wp), Math.cos(wy) * Math.cos(wp)); this.fit(P, c, g, d);
  }
  // 동작은 팔 길이 0.63인 몸에 맞춰 짰다. 어깨에서 손까지를 제 팔 길이만큼 줄이거나 늘려, 팔이 막대처럼 펴지지 않게 한다
  suit(v, c, P, sd) { const k = this.rt; if (k < .01) return v; const Z = this.d, a = this.ka; _q.setFromEuler(_e.set(P[K.ln] * D2R, 0, P[K.rl] * D2R)).multiply(_q2.setFromAxisAngle(UP, P[K.tw] * D2R)); _x.set(.227 * sd, .18, -.05).applyQuaternion(_q); _y.set(Z.sx * sd, Z.sy, Z.sz).applyQuaternion(_q); _z.copy(v).sub(c).sub(_x).multiplyScalar(a).add(_y).add(c); return v.lerp(_z, k); }
  left(P, c, g, d) { const y = P[K.ly] * D2R, p = P[K.lp] * D2R; d.set(Math.sin(y) * Math.cos(p), Math.sin(p), Math.cos(y) * Math.cos(p)); g.set(P[K.lx], P[K.lv], P[K.lz]).add(c); this.suit(g, c, P, 1); this.fit(P, c, g, d, 1); }
  // 옆에서 본 몸통 반지름: 높이 hr(엉덩이 0), 방향 (nx, nz), 몸 비틀림 tw
  girth(hr, nx, nz, tw) { const f = clamp((hr - PY0) / PST, 0, PB - 1.001), i = f | 0, k = f - i, a = this.pf[i], b = this.pf[i + 1], th = tw * clamp(.28 + hr * 1.7), cs = Math.cos(th), sn = Math.sin(th), x = nx * cs - nz * sn, z = nx * sn + nz * cs, j = z > 0 ? 1 : 2; return hyp(lerp(a[0], b[0], k) * x, lerp(a[j], b[j], k) * z); }
  // 쥔 자리를 바로잡는다: 자루는 몸을 뚫지 않고, 날은 땅에 묻히지 않고, 손은 팔이 닿는 곳에만 있다
  fit(P, c, g, d, sd = -1) {
    const Z = this.d, w = this.w, tw = P[K.tw] * D2R, S = this._sr || (this._sr = new V3()), up = P[K.yy] / this.h;
    if (!P[K.pit]) this.floor(g, d, up);
    this.clear(P, c, g, d, tw);
    S.set(Z.sx * sd, Z.sy, Z.sz).applyQuaternion(_q.setFromEuler(_e.set(P[K.ln] * D2R, 0, P[K.rl] * D2R)).multiply(_q2.setFromAxisAngle(UP, tw))).add(c); const L = Z.ua + Z.fa + Z.pm - .012; _x.subVectors(g, S); const l = _x.length(); if (l > L) g.copy(S).addScaledVector(_x, L / l);
    if (!P[K.pit]) this.floor(g, d, up);
  }
  floor(g, d, up) { const w = this.w, L = w.gl || w.tip * .97, y = (w.gf ?? -.07) - Math.max(0, up) - g.y; if (d.y * L >= y) return; const n = clamp(y / L, -.985, .6), h = hyp(d.x, d.z) || 1e-4, k = Math.sqrt(1 - n * n) / h; d.x *= k; d.z *= k; d.y = n; }
  clear(P, c, g, d, tw) {
    const Z = this.d, h = hyp(d.x, d.z), hx = P[K.hx], hz = P[K.hz], hy = Z.hy + P[K.hy], y0 = hy - .2, y1 = c.y + Z.sy + .02, bt = this.w.butt ?? -.16, H = c.y - hy || .3, HR = (Z.sp + Z.ch) / H;
    const cx = y => lerp(hx, c.x, clamp((y - hy) / H, -.6, 1.4)), cz = y => lerp(hz, c.z, clamp((y - hy) / H, -.6, 1.4));
    if (h > .16) {
      const ux = d.x / h, uz = d.z / h; let s = 0; for (let i = 0; i < 2; i++) { const y = g.y + d.y * s; s = clamp(((cx(y) - g.x) * ux + (cz(y) - g.z) * uz) / h, bt, Math.min(1.6, this.w.tip)); }
      const y = g.y + d.y * s, w = smooth(y0 - .14, y0 + .04, y) * smooth(y1 + .12, y1 - .06, y), e = s < 0 ? smooth(bt, bt + .12, s) : 1;
      if (w > 0 && e > 0) { let nx = -uz, nz = ux, o = (g.x - cx(y)) * nx + (g.z - cz(y)) * nz; const sg = Math.abs(o) > .06 ? Math.sign(o) : (nx * -.5 + nz * .87 >= 0 ? 1 : -1), hr = (y - hy) * HR, R = (this.pf ? this.girth(hr, nx * sg, nz * sg, tw) : hyp((Z.sx * .78 + .02) * nx, .185 * nz)) + .04; o *= sg; if (o < R) { const q = (R - o) * w * e * sg; g.x += nx * q; g.z += nz * q; } }
    }
    if (this.pf && bt < -.2) { _y.copy(g).addScaledVector(d, bt); _x.copy(_y); this.shove(_y, c, hx, hz, hy, H, HR, tw, .03); g.x += _y.x - _x.x; g.z += _y.z - _x.z; } // 자루 끝도 몸 밖으로
    if (this.pf) this.shove(g, c, hx, hz, hy, H, HR, tw, .055); // 쥔 손도 몸 밖으로
  }
  shove(v, c, hx, hz, hy, H, HR, tw, m) { const f = (v.y - hy) / H, hr = (v.y - hy) * HR, w = smooth(-.3, -.16, hr) * smooth(this.d.sp + this.d.ch + this.d.sy + .06, this.d.sp + this.d.ch + this.d.sy - .1, hr); if (w <= 0) return; const x0 = lerp(hx, c.x, clamp(f, -.6, 1.4)), z0 = lerp(hz, c.z, clamp(f, -.6, 1.4)); let dx = v.x - x0, dz = v.z - z0, r = hyp(dx, dz); if (r < .02) { dx = 0; dz = r = 1; } const nx = dx / r, nz = dz / r, th = tw * clamp(.28 + hr * 1.7), cs = Math.cos(th), sn = Math.sin(th), i = clamp((hr - PY0) / PST, 0, PB - 1) | 0, a = this.pf[i], lx = nx * cs - nz * sn, lz = nx * sn + nz * cs, R = 1 / hyp(lx / a[0], lz / a[lz > 0 ? 1 : 2]) + m; r = hyp(v.x - x0, v.z - z0); if (r < R) { const q = (R - r) * w; v.x += nx * q; v.z += nz * q; } }
  rootM(P, M, pos, yaw) { _q.setFromAxisAngle(UP, yaw + P[K.spin] * D2R); if (P[K.pit]) { _q2.setFromAxisAngle(_x.set(1, 0, 0), P[K.pit] * D2R); _q.multiply(_q2); _a.set(0, 1, 0).applyQuaternion(_q).multiplyScalar(-this.h); _b.set(pos.x + _a.x, pos.y + P[K.yy] * (P[K.yy] < 0 ? this.h / 1.07 : 1) + this.h + _a.y, pos.z + _a.z); } else _b.set(pos.x, pos.y + P[K.yy], pos.z); return M.compose(_b, _q, _c.set(this.h, this.h, this.h)); }
  solve(dt) {
    const P = this.P, bw = this.nk = this.L.wp2 === 'bow' && this.act > .5 && P[K.lp] > 45 && P[K.tw] < -20 ? 1 : 0, /* 시위를 당기는 동안 칼은 거둔다 */ q = this.q, t = this.t, B = BN, ln = P[K.ln] * D2R, rl = P[K.rl] * D2R, tw = P[K.tw] * D2R, M = this.rootM(P, this.M, this.pos, this.yaw);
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
      S.set(Z.sx * s, Z.sy, Z.sz).applyQuaternion(q[2]).add(t[2]); const up = clamp((T.y - S.y) * 2.2, 0, 1), fo = this.fo[s > 0 ? 0 : 1]; const cr = smooth(-.04, .2, -s * ((T.x - t[2].x) * Math.cos(tw) - (T.z - t[2].z) * Math.sin(tw))); pole.set(s * lerp(.62 + up * .5, .85, cr), lerp(-.8 + up * .7, -.12 + up * .3, cr), lerp(-.55 + up * .3, .42, cr)).applyQuaternion(_q.setFromAxisAngle(UP, tw * .8)); H.copy(T).sub(fo); if (wd && wk > .5) { _g7.subVectors(H, S).normalize(); const r = smooth(.1, .8, -_g7.dot(wd)) * 1.3; if (r > .01) pole.addScaledVector(wd, -r); } /* 칼끝이 팔 쪽으로 눕는 자세에서는 팔꿈치를 반대로 빼 손목이 꺾이지 않게 */ ik2(S, H, Z.ua, Z.fa + Z.pm, pole, -1, t[f], q[u], q[f], t[h]); t[u].copy(S); const ax = _y.set(0, -1, 0).applyQuaternion(q[f]); t[h].copy(t[f]).addScaledVector(ax, Z.fa); q[h].copy(q[f]);
      if (this.hi) { // 주먹이 자루를 감싸 쥐도록 손목을 돌린다
        const zf = _g7.set(0, 0, 1).applyQuaternion(q[f]); if (wd && wk > .01) { let k = zf.dot(wd); const sg = this.gs[s > 0 ? 0 : 1]; let g = sg; if (k * sg < -.35) g = -sg; this.gs[s > 0 ? 0 : 1] = g; _g8.copy(wd).multiplyScalar(g).addScaledVector(ax, -wd.dot(ax) * g); const L = _g8.length(); if (L > .2) { _g8.multiplyScalar(1 / L); _g8.lerp(zf, 1 - wk * smooth(.2, .5, L)).normalize(); _g9.copy(ax).negate(); basisQ(q[h], _g9, _g8); zf.lerp(_g8, .5); basisQ(q[f], _g9, zf); } }
        _g8.set(Z.px * s - s * .03, -Z.pm, 0).applyQuaternion(q[h]); _g9.copy(ax).multiplyScalar(Z.pm); _g8.sub(_g9); fo.lerp(_g8, .5);
      }
      t[pd].copy(S); q[pd].copy(q[2]).slerp(q[u], .38);
    };
    const D2 = this._d2 || (this._d2 = new V3()), T2 = this._t2 || (this._t2 = new V3()), lm = P[K.lm]; let lk = 1;
    arm(-1, _d.copy(G), B.uaR, B.faR, B.haR, B.pdR, D, 1);
    T2.set(P[K.lx], P[K.lv], P[K.lz]).add(t[2]); this.suit(T2, t[2], P, 1); const ka = lerp(1, this.ka, this.rt);
    if (this.L.wp2) { this.left(P, t[2], T2, D2); eg(D2, this.lastDL, this.edgeL, 1); if (bw) { _g7.subVectors(T2, G); _g7.addScaledVector(D2, -_g7.dot(D2)).normalize(); this.edgeL.lerp(_g7, 1 - Math.exp(-dt * 40)).addScaledVector(D2, -this.edgeL.dot(D2)).normalize(); } /* 활등은 적 쪽, 시위는 몸 쪽 */ wq(q[20], D2, this.edgeL); t[20].copy(T2); }
    else if (lm > .01) { // 왼손은 자루 위에서 닿는 자리를 찾아 미끄러진다
      _a.set(Z.sx, Z.sy, Z.sz).applyQuaternion(q[2]).add(t[2]); let best = 9, bs = .45; for (let i = 0; i < 15; i++) { const s = (-.62 + i * .1) * ka; if (Math.abs(s) < .17) continue; const e = hyp(G.x + D.x * s - _a.x, G.y + D.y * s - _a.y, G.z + D.z * s - _a.z), c = Math.max(0, e - .5) * 6 + Math.abs(e - .4) + Math.abs(s - this.slide) * .55 + (s < 0 ? .1 : 0); if (c < best) { best = c; bs = s; } }
      const RL = Z.ua + Z.fa + Z.pm - .02, far = s => hyp(G.x + D.x * s - _a.x, G.y + D.y * s - _a.y, G.z + D.z * s - _a.z); if (Math.abs(P[K.sl]) > .2) { const w0 = P[K.sl] * ka, m = Math.sign(w0) * .16; let w = w0; for (let i = 1; i < 7 && far(w) >= RL; i++) w = lerp(w0, m, i / 6); if (far(w) < RL || far(bs) >= RL) bs = w; } if (this.sty !== 'pole') bs = this.w.l2 ?? -.1; /* 칼은 두 손을 붙여 쥔다 */ this.slide = damp(this.slide, bs, 24, dt); lk = damp(this._lk ?? 1, smooth(RL + .09, RL + .005, far(this.slide)), 26, dt); this._lk = lk; T2.lerp(_b.copy(G).addScaledVector(D, this.slide), clamp(lm) * lk);
    }
    if (this.pf && !this.L.wp2) this.shove(T2, t[2], P[K.hx], P[K.hz], t[0].y, t[2].y - t[0].y || .3, (Z.sp + Z.ch) / (t[2].y - t[0].y || .3), tw, .05);
    arm(1, T2, B.uaL, B.faL, B.haL, B.pdL, this.L.wp2 ? D2 : D, this.L.wp2 ? 1 : clamp(lm) * lk);
    if (this.hi && Z.sl) { if (Z.sl & 1) this.sleeve(1, B.faL, B.haL, B.pdL, M, dt); if (Z.sl & 2) this.sleeve(-1, B.faR, B.haR, B.pdR, M, dt); }
    // 다리
    this.rt = damp(this.rt, this.act ?? 0, 16, dt); this.plant(P, M, dt); const FT = this.ft;
    const leg = (s, x, y, z, p, u, l, f) => { const q0_ = FT[s > 0 ? 0 : 1]; x += q0_.x; y += q0_.y; z += q0_.z; S.set(Z.lx * s, Z.ly, 0).applyQuaternion(q[0]).add(t[0]); H.set(x, y + Z.an, z); pole.set(s * .22, .05, 1).applyQuaternion(_q.setFromAxisAngle(UP, tw * .2)); ik2(S, H, Z.th, Z.sh, pole, 1, t[l], q[u], q[l], t[f]); t[u].copy(S); q[f].setFromEuler(_e.set(p * D2R, s * .2 + tw * .15, 0, 'YXZ')); _e.order = 'XYZ'; };
    leg(1, P[K.flx], P[K.fly], P[K.flz], P[K.flp], B.thL, B.shL, B.ftL); leg(-1, P[K.frx], P[K.fry], P[K.frz], P[K.frp], B.thR, B.shR, B.ftR);
    for (let i = 0; i < NB; i++)this.B[i].matrixWorld.compose(t[i], q[i], this.hideW > 0 && i >= 19 || bw && i === 19 ? _z0 : _one).premultiply(M);
    if (this.rd) this.rd.tick(dt);
    const w = this.w; this.tip.copy(G).addScaledVector(D, w.tip).applyMatrix4(M); this.mid.copy(G).addScaledVector(D, w.mid).applyMatrix4(M); if (this.L.wp2) { this.tipL.copy(T2).addScaledVector(D2, w.tip).applyMatrix4(M); this.midL.copy(T2).addScaledVector(D2, w.mid).applyMatrix4(M); }
    this.sim(Math.min(dt, .033)); this.cape && this.cape.step(Math.min(dt, .033));
  }
  // 발 딛기: 땅을 디딘 발은 그 자리에 남고, 몸이 멀어지면 한 발씩 옮겨 딛는다(발이 미끄러지지 않게)
  plant(P, M, dt) {
    const F = this.ft || (this.ft = [0, 1].map(() => ({ x: 0, y: 0, z: 0, wx: 0, wz: 0, ox: 0, oz: 0, s: -1, on: 0 }))), e = M.elements, sp = this._sp ?? P[K.spin], w = Math.abs(P[K.spin] - sp) / Math.max(dt, .004); this._sp = P[K.spin];
    const free = !this.lock || P[K.pit] || Math.abs(P[K.yy]) > .03 || w > 150 && w < 1e4; let k = -1;
    for (let i = 0; i < 2; i++) {
      const f = F[i], a = i ? K.frx : K.flx, x = P[a], y = P[a + 1], z = P[a + 2], dx = e[0] * x + e[8] * z + e[12], dz = e[2] * x + e[10] * z + e[14]; f.dx = dx; f.dz = dz; f.lift = 0; f.free = free || y > .03;
      if (!f.on || hyp(f.wx - dx, f.wz - dz) > 2.4) { f.on = 1; f.wx = dx; f.wz = dz; f.ox = f.oz = 0; f.s = -1; }
      if (f.free) { if (!f.was) { f.ox = f.wx - dx; f.oz = f.wz - dz; f.was = 1; f.s = -1; } const q = Math.exp(-dt * 15); f.ox *= q; f.oz *= q; f.wx = dx + f.ox; f.wz = dz + f.oz; }
      else { f.was = 0; f.er = hyp(f.wx - dx, f.wz - dz); }
    }
    for (let i = 0; i < 2; i++) { const f = F[i], g = F[1 - i]; if (f.free) continue;
      if (f.s < 0 && f.er > (g.s >= 0 || g.free ? .5 : .13) && (g.free || g.s >= 0 || f.er >= (g.er || 0))) { f.s = 0; f.sx = f.wx; f.sz = f.wz; f.sd = clamp(.1 + f.er * .1, .11, .2); }
      if (f.s >= 0) { f.s += dt / f.sd; const u = clamp(f.s), q = u * u * (3 - 2 * u); f.wx = lerp(f.sx, f.dx, q); f.wz = lerp(f.sz, f.dz, q); f.lift = Math.sin(PI * u) * Math.min(.12, .03 + f.er * .12); if (f.s >= 1) { f.s = -1; f.wx = f.dx; f.wz = f.dz; } } }
    const h2 = this.h * this.h; for (let i = 0; i < 2; i++) { const f = F[i], ax = f.wx - f.dx, az = f.wz - f.dz; f.x = (ax * e[0] + az * e[2]) / h2; f.z = (ax * e[8] + az * e[10]) / h2; f.y = f.lift; }
  }
  // 넓은 소매: 팔뚝에 매달린 추처럼 늘어져 흔들린다
  sleeve(s, f, h, b, M, dt) {
    const S = this.slv || (this.slv = {}), o = S[s] || (S[s] = { p: new V3(), v: new V3(), ph: null }), t = this.t, q = this.q, pv = _g7.copy(t[f]).lerp(t[h], .35), dx = t[h].x - t[f].x, dz = t[h].z - t[f].z, m = hyp(dx, dz); dt = Math.min(dt, .033);
    const ph = m > .05 ? Math.atan2(dx, dz) : o.ph ?? s * PI / 2; o.ph = o.ph == null ? ph : dampA(o.ph, ph, 16, dt);
    const L = .4 * this.h, w = _g8.copy(pv).applyMatrix4(M); if (o.ph0 == null || o.p.distanceToSquared(w) > 4) { o.p.copy(w); o.p.y -= L; o.v.set(0, 0, 0); o.ph0 = 1; }
    if (dt > 0) { const ox = o.p.x, oy = o.p.y, oz = o.p.z; o.v.multiplyScalar(Math.exp(-dt * 5)); o.v.y -= 16 * dt; o.v.x += U.wind.value * .5 * dt * Math.sin(U.time.value * 2.3 + s); o.p.addScaledVector(o.v, dt); _g9.subVectors(o.p, w).normalize(); if (_g9.y > -.86) { const m = hyp(_g9.x, _g9.z) || 1; _g9.set(_g9.x / m * .51, -.86, _g9.z / m * .51); } o.p.copy(w).addScaledVector(_g9, L); o.v.set((o.p.x - ox) / dt, (o.p.y - oy) / dt, (o.p.z - oz) / dt); const k = o.v.length(); if (k > 9) o.v.multiplyScalar(9 / k); }
    _g9.subVectors(w, o.p).normalize(); M.decompose(_a, _q, _b); _g9.applyQuaternion(_q.invert()); q[b].setFromUnitVectors(UP, _g9).multiply(_q2.setFromAxisAngle(UP, o.ph)); t[b].copy(pv);
  }
  // 자세가 단번에 바뀌는 장면(컷인·등장·승리)에서는 머리카락과 끈을 새 자세에 맞춰 먼저 가라앉힌다. 안 그러면 얼굴 위를 휩쓸고 지나간다
  settle() { this.stl = 1; this.cape && (this.cape.stl = 1); }
  sim(dt) { if (this.stl) { this.stl = 0; for (const c of this.chains) c.init = false; for (let i = 0; i < 16; i++) this.sim_(.03); } this.sim_(dt); }
  sim_(dt) {
    const w = U.wind.value, T = U.time.value, ch = _d.set(0, .02, -.01).applyMatrix4(this.B[2].matrixWorld), cx = ch.x, cy = ch.y, cz = ch.z;
    for (const c of this.chains) {
      const bm = this.B[c.bone].matrixWorld, bi = this.sk.boneInverses[c.bone]; _m.multiplyMatrices(bm, bi); const am = this._am || (this._am = new M4()); am.copy(_m); const aq = this._aq || (this._aq = new Quat()); _m.decompose(_a, aq, _b);
      if (!c.init || c.p[0].distanceToSquared(_c.copy(c.rest[0]).applyMatrix4(am)) > 9) { c.p.forEach((p, i) => { p.copy(c.rest[i]).applyMatrix4(am); c.v[i].set(0, 0, 0); }); c.init = true; }
      c.p[0].copy(c.rest[0]).applyMatrix4(am); const k = 1 - Math.exp(-c.stiff * dt * 1.6), dr = Math.exp(-dt * 3.2);
      for (let i = 1; i <= c.n; i++) {
        const p = c.p[i], v = c.v[i]; const ox = p.x, oy = p.y, oz = p.z; v.multiplyScalar(dr); v.y -= 6.5 * dt * (c.stiff > 10 ? .25 : 1); const g = Math.sin(T * 5.1 + i * 1.3 + c.i0) * .5 + .6; v.x += w * g * 2.4 * dt; v.z += w * g * 1.1 * dt * Math.sin(T * 1.7 + i);
        p.addScaledVector(v, dt); _a.copy(c.rest[i]).applyMatrix4(am); p.lerp(_a, k * (1 - .5 * i / c.n));
        if (c.stiff < 11) { const dx = p.x - cx, dy = (p.y - cy) * .55, dz = p.z - cz, d = hyp(dx, dy, dz), R = (c.rr || .185) * this.h * (this.L.build || 1); if (d < R && d > 1e-3) { const f = R / d; p.x = cx + dx * f; p.z = cz + dz * f; } }
        if (c.back) { const e = this.B[2].matrixWorld.elements, l = hyp(e[8], e[9], e[10]) || 1, f = ((p.x - c.p[0].x) * e[8] + (p.y - c.p[0].y) * e[9] + (p.z - c.p[0].z) * e[10]) / l + .02; if (f > 0) { p.x -= e[8] / l * f; p.y -= e[9] / l * f; p.z -= e[10] / l * f; } }
        if (c.hb ?? (c.hb = c.bone === BN.head && c.stiff < 11 && c.rest.every(q => q.z <= c.rest[0].z + .012))) { const e = bm.elements, l = hyp(e[8], e[9], e[10]) || 1, f = ((p.x - c.p[0].x) * e[8] + (p.y - c.p[0].y) * e[9] + (p.z - c.p[0].z) * e[10]) / l + Math.min(i, 2) * .016 * this.h; if (f > 0) { p.x -= e[8] / l * f; p.y -= e[9] / l * f; p.z -= e[10] / l * f; } } // 머리 뒤에 단 끈은 얼굴 앞으로 넘어오지 않는다
        if (this.rd) { const y = W_h(p.x, p.z) + .025; if (p.y < y) p.y = y; }
        _b.subVectors(p, c.p[i - 1]); const L = c.len[i - 1] * this.h; p.copy(c.p[i - 1]).addScaledVector(_b.normalize(), L); if (dt > 0) { v.set((p.x - ox) / dt, (p.y - oy) / dt, (p.z - oz) / dt); const sp = v.length(); if (sp > 14) v.multiplyScalar(14 / sp); }
      }
      for (let i = 0; i < c.n; i++) { _a.subVectors(c.rest[i + 1], c.rest[i]).normalize().applyQuaternion(aq); _b.subVectors(c.p[i + 1], c.p[i]).normalize(); _q.setFromUnitVectors(_a, _b).multiply(aq); this.B[c.i0 + i].matrixWorld.compose(c.p[i], _q, _c.set(this.h, this.h, this.h)); }
    }
  }
  dispose() { this.geo.dispose(); this.map && this.map.dispose(); this.mats.forEach(m => m.dispose()); this.sk.dispose(); if (this.cape) { this.cape.geo.dispose(); this.cape.mat.map.dispose(); this.cape.mat.dispose(); } this.group.removeFromParent(); }
}

Rig.big = { k: '', t: null };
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
  step(dt) { if (this.stl) { this.stl = 0; this.init = false; for (let i = 0; i < 12; i++) this.step_(.03); } this.step_(dt); }
  step_(dt) {
    const { W, H, p, o } = this, n = W * H, wd = this.wd, L = this.len / (H - 1), v = _a, T = U.time.value, wn = U.wind.value; this.pin(0, _b); if (!this.init || hyp(_b.x - p[0], _b.y - p[1], _b.z - p[2]) > 3) { for (let j = 0; j < H; j++)for (let i = 0; i < W; i++) { this.pin(i, v); const k = (j * W + i) * 3; p[k] = o[k] = v.x; p[k + 1] = o[k + 1] = v.y - j * L * .96; p[k + 2] = o[k + 2] = v.z; } this.init = true; }
    const yaw = this.rig.yaw, bx = -Math.sin(yaw), bz = -Math.cos(yaw), dd = .975;
    if (dt > 0) for (let j = 1; j < H; j++)for (let i = 0; i < W; i++) { const k = (j * W + i) * 3, g = noise1(T * 1.3 + i * .21 + j * .13) * .8 + .45, f = j / H; let vx = (p[k] - o[k]) * dd, vy = (p[k + 1] - o[k + 1]) * dd, vz = (p[k + 2] - o[k + 2]) * dd; const m = hyp(vx, vy, vz), mx = 16 * dt; if (m > mx) { vx *= mx / m; vy *= mx / m; vz *= mx / m; } o[k] = p[k]; o[k + 1] = p[k + 1]; o[k + 2] = p[k + 2]; p[k] += vx + (bx * 3.4 + wn * 5.5 * g) * dt * dt * f * 1.4; p[k + 1] += vy - 10.5 * dt * dt; p[k + 2] += vz + (bz * 3.4 + wn * 2.6 * Math.sin(T * 2.3 + i * .6)) * dt * dt * f * 1.4; }
    const B = this.rig.B, hp = B[0].matrixWorld.elements, chp = B[2].matrixWorld.elements, tl = B[12].matrixWorld.elements, tr = B[15].matrixWorld.elements, h = this.rig.h, bd = this.rig.L.build || 1;
    const dz = this.rig.d, hh = this.rig.hi; const S = hh ? [[chp[12], chp[13] + .04 * h, chp[14], (dz.bk + .03) * h], [hp[12], hp[13] + .05, hp[14], (dz.hb + .03) * h], [hp[12], hp[13] - .22, hp[14], (dz.sb + .02) * h], [tl[12], tl[13] + .1, tl[14], .2 * h], [tr[12], tr[13] + .1, tr[14], .2 * h]] : [[chp[12], chp[13] + .04 * h, chp[14], .2 * h * bd], [(chp[12] + hp[12]) / 2, (chp[13] + hp[13]) / 2, (chp[14] + hp[14]) / 2, .185 * h * bd], [hp[12], hp[13] - .06, hp[14], .215 * h], [tl[12], tl[13] + .12, tl[14], .17 * h], [tr[12], tr[13] + .12, tr[14], .17 * h]];
    const lay = this.rig.rd && Math.abs(chp[9]) / h > .55; /* 누운 몸에서는 천이 땅으로 늘어진다 */ const sup = this.rig.rd && chp[9] / h > .3; /* 등을 대고 누우면 망토는 몸 밑에 깔린다 */ let bkx = -chp[8], bkz = -chp[10]; { const l = hyp(bkx, bkz) || 1; bkx /= l; bkz /= l; } const con = (a, b, r) => { const x = p[b] - p[a], y = p[b + 1] - p[a + 1], z = p[b + 2] - p[a + 2], d = hyp(x, y, z) || 1e-4, pa = a < W * 3, f = (d - r) / d * (pa ? 1 : .5); if (!pa) { p[a] += x * f; p[a + 1] += y * f; p[a + 2] += z * f; } p[b] -= x * f; p[b + 1] -= y * f; p[b + 2] -= z * f; };
    const open_ = (a, b, r, q) => { const x = p[b] - p[a], y = p[b + 1] - p[a + 1], z = p[b + 2] - p[a + 2], d = hyp(x, y, z) || 1e-4; if (d >= r) return; const f = (d - r) / d * .5 * q; p[a] += x * f; p[a + 1] += y * f; p[a + 2] += z * f; p[b] -= x * f; p[b + 1] -= y * f; p[b + 2] -= z * f; }; // 천이 한 줄로 뭉치지 않게 벌려 준다
    for (let it = 0; it < 4; it++) {
      for (let i = 0; i < W; i++) { this.pin(i, v); const k = i * 3; p[k] = v.x; p[k + 1] = v.y; p[k + 2] = v.z; }
      for (let j = 0; j < H; j++)for (let i = 0; i < W; i++) { const k = (j * W + i) * 3; if (j) con(k - W * 3, k, L); if (i && j) con(k - 3, k, wd * (1 + j * .085) / (W - 1)); if (j > 1 && i > 1) open_(k - 6, k, wd * (1 + j * .085) / (W - 1) * 1.62, .4); if (j > 1 && i > 4) open_(k - 15, k, wd * (1 + j * .085) / (W - 1) * 3.5, .3); }
      for (let k = W * 3; k < n * 3; k += 3) { if (!sup) for (const s of S) { const x = p[k] - s[0], y = p[k + 1] - s[1], z = p[k + 2] - s[2], d2 = x * x + y * y + z * z; if (d2 < s[3] * s[3]) { const f = s[3] / (Math.sqrt(d2) || 1e-3); p[k] = s[0] + x * f; p[k + 1] = s[1] + y * f; p[k + 2] = s[2] + z * f; } } const jj = k / 3 / W | 0, my = p[1] - .012 * jj; if (!lay && p[k + 1] > my) p[k + 1] = lerp(p[k + 1], my, .6); if (lay) { const Y = this.rig.rd.Yc, u = (p[k] - p[0]) * Y.x + (p[k + 1] - p[1]) * Y.y + (p[k + 2] - p[2]) * Y.z - .02; if (u > 0) { p[k] -= Y.x * u * .5; p[k + 1] -= Y.y * u * .5; p[k + 2] -= Y.z * u * .5; } } /* 천이 머리 위로 넘어가지 않는다 */ const bs = (p[k] - chp[12]) * bkx + (p[k + 2] - chp[14]) * bkz; const bm = hh ? dz.bk * h * .9 : .1; if (!lay && bs < bm) { const q = (bm - bs) * .55; p[k] += bkx * q; p[k + 2] += bkz * q; } const gyy = W_h(p[k], p[k + 2]) + .03; if (p[k + 1] < gyy) p[k + 1] = gyy; }
    }
    if (this.rig.sty === 'pole' && this.rig._g && !this.rig.rd) { const R = this.rig, M = R.M, a = _b.copy(R._g).applyMatrix4(M), b = _c.copy(R._g).addScaledVector(R._d, R.w.butt || -.85).applyMatrix4(M), ux = b.x - a.x, uy = b.y - a.y, uz = b.z - a.z, l2 = ux * ux + uy * uy + uz * uz; for (let k = W * 6; k < n * 3; k += 3) { const t = clamp(((p[k] - a.x) * ux + (p[k + 1] - a.y) * uy + (p[k + 2] - a.z) * uz) / l2), x = p[k] - a.x - ux * t, y = p[k + 1] - a.y - uy * t, z = p[k + 2] - a.z - uz * t, d = hyp(x, y, z); if (d < .15) { const q = (.15 - d); p[k] += bkx * q; p[k + 2] += bkz * q; } } }
    this.geo.attributes.position.array.set(p); this.geo.attributes.position.needsUpdate = true; this.geo.computeVertexNormals();
  }
}
const W_h = (x, z) => typeof W !== 'undefined' && W.h ? W.h(x, z) : 0;
const noise1 = x => Math.sin(x * 1.7) * .5 + Math.sin(x * 3.9 + 1.3) * .3 + Math.sin(x * 7.3 + .6) * .2;
