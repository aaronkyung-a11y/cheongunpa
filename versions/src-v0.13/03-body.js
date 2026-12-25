// ───────────────────────── 03. 장수 몸체 만들기 ─────────────────────────
const BN = { hips: 0, spine: 1, chest: 2, neck: 3, head: 4, uaL: 5, faL: 6, haL: 7, uaR: 8, faR: 9, haR: 10, thL: 11, shL: 12, ftL: 13, thR: 14, shR: 15, ftR: 16, pdL: 17, pdR: 18, wpR: 19, wpL: 20 };
const NB = 21;
const J = [[0, .98, 0], [0, 1.11, 0], [0, 1.30, 0], [0, 1.545, 0], [0, 1.635, -.008], [.205, 1.47, 0], [.205, 1.19, 0], [.205, .935, 0], [-.205, 1.47, 0], [-.205, 1.19, 0], [-.205, .935, 0], [.095, .95, 0], [.095, .51, 0], [.095, .085, 0], [-.095, .95, 0], [-.095, .51, 0], [-.095, .085, 0], [.205, 1.47, 0], [-.205, 1.47, 0], [0, 0, 0], [0, 0, 0]];
const UVR = { white: [.965, .035, 0, 0], face: [0, .5, .5, .5], lam: [.5, .5, .5, .5], cloth: [0, 0, .5, .5], gold: [.5, 0, .44, .44] };

// 고리(타원)를 이어 붙인 매끈한 덩어리
function loft(rings, n = 14, o = {}) {
  if (rings[rings.length - 1][1] < rings[0][1]) rings = rings.slice().reverse(); // 언제나 아래→위로 잇는다
  const g = new THREE.BufferGeometry(), p = [], uv = [], ix = [], R = rings.length, open = o.arc || TAU, a0 = o.a0 || 0;
  let len = [0]; for (let i = 1; i < R; i++)len.push(len[i - 1] + hyp(rings[i][0] - rings[i - 1][0], rings[i][1] - rings[i - 1][1], rings[i][2] - rings[i - 1][2]) + 1e-5);
  rings.forEach((r, i) => {
    const [x, y, z, rx, rz = rx, rzb = rz] = r;
    // 고리 평면은 진행 방향에 수직
    const a = rings[Math.max(0, i - 1)], b = rings[Math.min(R - 1, i + 1)], T = o.flat ? new V3(0, 1, 0) : new V3(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize();
    if (T.lengthSq() < .5) T.set(0, 1, 0);
    const X = new V3(1, 0, 0); let Z = new V3().crossVectors(X, T); if (Z.lengthSq() < .01) Z.set(0, 0, 1); Z.normalize(); X.crossVectors(T, Z).normalize();
    for (let k = 0; k <= n; k++) {
      const t = a0 + k / n * open, s = Math.sin(t), c = Math.cos(t), sq = o.sq || 1, sx = Math.sign(s) * Math.abs(s) ** sq, cx = Math.sign(c) * Math.abs(c) ** sq, zz = c >= 0 ? rz : rzb;
      p.push(x + X.x * sx * rx + Z.x * cx * zz, y + X.y * sx * rx + Z.y * cx * zz, z + X.z * sx * rx + Z.z * cx * zz); uv.push(k / n, len[i] / len[R - 1]);
    }
  });
  const w = n + 1;
  for (let i = 0; i < R - 1; i++)for (let k = 0; k < n; k++) { const a = i * w + k, b = a + 1, c = a + w, d = c + 1; ix.push(a, b, d, a, d, c); }
  if (open === TAU && !o.noCap) for (const [i, f] of [[0, 0], [R - 1, 1]]) { const m = p.length / 3; p.push(...rings[i].slice(0, 3)); uv.push(.5, i ? 1 : 0); for (let k = 0; k < n; k++) { const a = i * w + k; f ? ix.push(m, a, a + 1) : ix.push(m, a + 1, a); } }
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals(); return smoothN(g);
}
function smoothN(g) {
  const p = g.attributes.position, n = g.attributes.normal, m = new Map(), key = i => ((p.getX(i) * 2e3) | 0) + '_' + ((p.getY(i) * 2e3) | 0) + '_' + ((p.getZ(i) * 2e3) | 0);
  for (let i = 0; i < p.count; i++) { const k = key(i), v = m.get(k) || m.set(k, [0, 0, 0]).get(k); v[0] += n.getX(i); v[1] += n.getY(i); v[2] += n.getZ(i); }
  for (let i = 0; i < p.count; i++) { const v = m.get(key(i)), l = hyp(...v) || 1; n.setXYZ(i, v[0] / l, v[1] / l, v[2] / l); } return g;
}
// 휘어진 뾰족 가닥(머리카락·수염·깃털)
function spike(a, b, c, r0, r1 = .001, n = 6, flat = .55, seg = 5) {
  const A = new V3(...a), B = new V3(...b), D = new V3(...c), R = [];
  for (let i = 0; i <= seg; i++) { const t = i / seg, q = A.clone().multiplyScalar((1 - t) ** 2).addScaledVector(B, 2 * t * (1 - t)).addScaledVector(D, t * t), r = lerp(r0, r1, t ** 1.5); R.push([q.x, q.y, q.z, r, r * flat]); } return loft(R, n);
}
function shape2(pts, th, o = {}) { // 칼날 같은 납작한 판
  const s = new THREE.Shape(); s.moveTo(...pts[0]); for (const q of pts.slice(1)) q.length === 2 ? s.lineTo(...q) : s.quadraticCurveTo(...q);
  const g = new THREE.ExtrudeGeometry(s, { depth: th * .3, bevelEnabled: true, bevelThickness: th * .35, bevelSize: o.bev ?? .012, bevelSegments: 1, curveSegments: o.cs || 8 }); g.translate(0, 0, -th * .15); return g;
}
const cyl = (r0, r1, h, n = 10) => new THREE.CylinderGeometry(r0, r1, h, n), sph = (r, a = 12, b = 9) => new THREE.SphereGeometry(r, a, b), box = (x, y, z) => new THREE.BoxGeometry(x, y, z), tor = (r, t, a = 8, b = 20) => new THREE.TorusGeometry(r, t, a, b);
const TM = (x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) => new M4().compose(new V3(x, y, z), new Quat().setFromEuler(new THREE.Euler(rx, ry, rz)), new V3(sx, sy, sz));

class Builder {
  constructor() { this.a = { position: [], normal: [], color: [], uv: [], aM: [], aO: [], skinIndex: [], skinWeight: [] }; this.ix = []; }
  // geo는 기본 자세(바로 선 자세)의 몸 좌표로 놓는다
  add(geo, bone, col, o = {}) {
    if (o.m) geo.applyMatrix4(o.m); const P = geo.attributes.position, N = geo.attributes.normal, T = geo.attributes.uv, a = this.a, base = a.position.length / 3, c = C(col), c2 = o.col2 && C(o.col2), r = UVR[o.uv || 'white'];
    const flip = o.m && o.m.determinant() < 0, h = new Map(), key = i => ((P.getX(i) * 1500) | 0) + '_' + ((P.getY(i) * 1500) | 0) + '_' + ((P.getZ(i) * 1500) | 0);
    for (let i = 0; i < P.count; i++) { const k = key(i), v = h.get(k) || h.set(k, [0, 0, 0]).get(k); v[0] += N.getX(i); v[1] += N.getY(i); v[2] += N.getZ(i); }
    for (let i = 0; i < P.count; i++) {
      const x = P.getX(i), y = P.getY(i), z = P.getZ(i), on = h.get(key(i)), l = hyp(...on) || 1;
      a.position.push(x, y, z); a.normal.push(N.getX(i), N.getY(i), N.getZ(i)); a.aO.push(on[0] / l * (o.ol ?? 1), on[1] / l * (o.ol ?? 1), on[2] / l * (o.ol ?? 1)); a.aM.push(o.metal || 0);
      const q = c2 && o.mix ? c.clone().lerp(c2, clamp(o.mix(x, y, z))) : c; a.color.push(q.r, q.g, q.b);
      const uv = o.uvf ? o.uvf(x, y, z, T.getX(i), T.getY(i)) : [T.getX(i), T.getY(i)]; a.uv.push(r[0] + clamp(uv[0]) * r[2], r[1] + clamp(uv[1]) * r[3]);
      const w = typeof bone === 'function' ? bone(x, y, z) : [[bone, 1]]; let s = 0; for (const e of w) s += e[1]; for (let k = 0; k < 4; k++) { a.skinIndex.push(w[k] ? w[k][0] : 0); a.skinWeight.push(w[k] ? w[k][1] / s : 0); }
    }
    const I = geo.index; const n = I ? I.count : P.count; for (let i = 0; i < n; i += 3) { const f = k => base + (I ? I.getX(i + k) : i + k); flip ? this.ix.push(f(0), f(2), f(1)) : this.ix.push(f(0), f(1), f(2)); }
    return this;
  }
  both(fn) { for (const s of [1, -1]) fn(s, s > 0 ? 'L' : 'R'); return this; }
  build() { const g = new THREE.BufferGeometry(), sz = { position: 3, normal: 3, color: 3, uv: 2, aM: 1, aO: 3, skinIndex: 4, skinWeight: 4 }; for (const k in this.a) g.setAttribute(k, k === 'skinIndex' ? new THREE.Uint16BufferAttribute(this.a[k], 4) : new THREE.Float32BufferAttribute(this.a[k], sz[k])); g.setIndex(this.ix); return g; }
}
const blendY = (list) => (x, y) => { // [[뼈, 경계y],...] 위에서 아래로
  for (let i = 0; i < list.length - 1; i++) { const e = list[i][1], w = list[i][2] || .05; if (y > e + w) return [[list[i][0], 1]]; if (y > e - w) { const t = smooth(e - w, e + w, y); return [[list[i][0], t], [list[i + 1][0], 1 - t]]; } } return [[list[list.length - 1][0], 1]];
};
const torsoW = blendY([[BN.neck, 1.53, .02], [BN.chest, 1.24, .07], [BN.spine, 1.07, .06], [BN.hips, 0]]);
const armW = s => blendY(s > 0 ? [[BN.uaL, 1.19, .045], [BN.faL, .945, .015], [BN.haL, 0]] : [[BN.uaR, 1.19, .045], [BN.faR, .945, .015], [BN.haR, 0]]);
const legW = s => blendY(s > 0 ? [[BN.hips, .95, .05], [BN.thL, .51, .06], [BN.shL, .1, .02], [BN.ftL, 0]] : [[BN.hips, .95, .05], [BN.thR, .51, .06], [BN.shR, .1, .02], [BN.ftR, 0]]);
// 치마·갑옷 자락: 위는 골반, 아래로 갈수록 다리를 따라간다
const skirtW = (k = .8) => (x, y) => { const t = smooth(1.0, .62, y) * k, u = smooth(.56, .3, y) * k, L = smooth(-.11, .11, x); return [[BN.hips, 1 - t], [L > .5 ? BN.thL : BN.thR, t * Math.max(L, 1 - L) * (1 - u)], [L > .5 ? BN.shL : BN.shR, t * Math.max(L, 1 - L) * u], [L > .5 ? BN.thR : BN.thL, t * Math.min(L, 1 - L)]]; };

// ── 얼굴: 극화풍(짙은 눈썹·가는 눈·음영 빗금) ──
const HEADP = [[-.121, .017, .080, -.040], [-.110, .033, .088, -.012], [-.088, .048, .091, .030], [-.055, .061, .089, .062], [-.020, .069, .088, .086], [.012, .0725, .084, .098], [.030, .0735, .090, .102], [.048, .0735, .089, .104], [.078, .068, .078, .098], [.103, .053, .055, .078], [.120, .029, .026, .046], [.126, .004, .004, .006]];
const HY = 1.742;
function headGeo(k = 1, o = {}) { const R = HEADP.map(([y, w, f, b]) => { if (o.fem && y < 0) { const t = clamp(-y / .121); y *= 1 - t * .1; w *= 1 - t * .14; } const zc = b < 0 ? -b : 0; return [0, HY + y * k, zc * k * (b < 0 ? 1 : 0), w * k * (o.w || 1), (f - zc) * k, (b < 0 ? .03 : b) * k]; }); return loft(R, 26, { flat: true, sq: .92 }); }
function drawFace(g, f) {
  g.save(); g.beginPath(); g.rect(0, 0, 512, 512); g.clip(); g.fillStyle = f.skin; g.fillRect(0, 0, 512, 512); g.setTransform(512 / 180, 0, 0, -512 / 250, 256, 256); g.lineCap = g.lineJoin = 'round';
  const sh = f.shade, ink = f.ink || '#17100f', L = (w, c, ...p) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 4)g.quadraticCurveTo(p[i], p[i + 1], p[i + 2], p[i + 3]); g.stroke(); }, F = (c, ...p) => { g.fillStyle = c; g.beginPath(); g.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 4)g.quadraticCurveTo(p[i], p[i + 1], p[i + 2], p[i + 3]); g.fill(); };
  const fem = f.fem, grim = f.grim ?? 1;
  g.globalAlpha = 1;
  // 음영 면
  if (fem) { femFace(g, f, L, F); g.restore(); return; }
  for (const s of [1, -1]) {
    F(sh, s * 74, 20, s * 56, -6, s * 58, -34, s * 44, -66, s * 26, -98, s * 60, -84, s * 90, -30, s * 74, 20); // 볼 옆
    if (!fem) { F(sh, s * 11, 14, s * 24, 13, s * 40, 11, s * 28, 1, s * 14, 2, s * 10, 6, s * 9, 10, s * 11, 14); F(sh, s * 26, -34, s * 40, -44, s * 34, -62, s * 38, -46, s * 26, -34); }
    else { g.globalAlpha = .35; F('#e2616a', s * 24, -14, s * 40, -10, s * 48, -18, s * 40, -30, s * 24, -14); g.globalAlpha = 1; }
  }
  F(sh, 3, 8, 8, -10, 13, -31, 6, -36, 0, -36, 4, -14, 3, 8); // 콧대 한쪽 그늘
  F(sh, -17, -72, 0, -80, 17, -72, 6, -84, 0, -84, -8, -84, -17, -72);
  // 눈
  for (const s of [1, -1]) {
    if (f.patch && s === f.patch) continue; const e = fem ? 1 : 0, ex = 32 * s, iy = fem ? 1 : 1.5, oy = fem ? 6 : 5;
    const tilt = 4 * grim;
    F('#f3ece2', s * 17, iy - 1, s * 28, iy + 9 + e * 3 - tilt * .3, s * 48, oy + 1, s * 34, iy - 6 - e * 2, s * 17, iy - 1);
    g.fillStyle = f.eye || '#2a1a12'; g.beginPath(); g.ellipse(ex - s * .5, 2.6 + e * .8, 5.2 + e, 5.6 + e * 1.6, 0, 0, TAU); g.fill(); g.fillStyle = '#060405'; g.beginPath(); g.ellipse(ex - s * .5, 3, 2.6, 3.6, 0, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.ellipse(ex + 2, 5.2, 1.4, 1.5, 0, 0, TAU); g.fill();
    L(fem ? 3.6 : 4.2, ink, s * 15, iy - .5, s * 27, iy + 10 + e * 3 - tilt * .3, s * 50, oy + 1.5); if (fem) { L(2.4, ink, s * 46, oy + 1, s * 52, oy + 3, s * 56, oy + 8); }
    L(1.5, ink, s * 21, iy - 4, s * 34, iy - 8 - e * 2, s * 46, oy - 3);
    if (!fem) { L(1.6, ink, s * 20, 10.5, s * 32, 13, s * 45, 10); L(1.2, f.line, s * 20, -9, s * 30, -14, s * 42, -11); }
    // 눈썹
    g.fillStyle = f.brow || ink; g.beginPath(); const bw = f.bw ?? (fem ? 3 : 8), by = fem ? 21 : 15; g.moveTo(s * 12, by - tilt * .9); g.quadraticCurveTo(s * 30, by + 7 + bw * .2, s * 57, by + 7 + (fem ? -2 : tilt * 1.1)); g.quadraticCurveTo(s * 34, by + 7 + bw, s * 11, by - tilt * .9 + bw); g.fill();
  }
  if (!fem) { L(1.8, ink, -4, 14, -3, 19, -5, 25); L(1.8, ink, 4, 14, 3, 19, 5, 25); }
  if (f.patch) { const s = f.patch; F('#15110f', s * 12, 16, s * 34, 26, s * 56, 12, s * 58, -8, s * 38, -20, s * 18, -18, s * 12, 16); L(5, '#15110f', s * 40, 14, 0, 44, -s * 80, 60); L(5, '#15110f', s * 50, 0, s * 66, 4, s * 86, 6); L(1.2, '#6a5140', s * 20, 8, s * 34, 16, s * 48, 6); }
  // 코·입
  L(2, ink, -12, -29, -11, -36, -5, -34); L(2, ink, 12, -29, 11, -36, 5, -34); L(1.4, f.line, -4, -37, 0, -39, 4, -37);
  if (fem) { F('#c2303a', -15, -58, -7, -52, 0, -55, 7, -52, 15, -58, 0, -70, -15, -58); L(1.4, '#6d1218', -14, -58, 0, -61, 14, -58); }
  else { L(3, ink, -21, -60 - grim, -8, -56, 0, -58, 8, -56, 21, -60 - grim); L(1.6, f.line, -11, -69, 0, -72, 11, -69); L(1.5, f.line, -17, -34, -27, -46, -27, -58); L(1.5, f.line, 17, -34, 27, -46, 27, -58); }
  // 빗금 음영
  if (!fem) { for (let i = 0; i < 7; i++)for (const s of [1, -1]) L(1.1, f.line, s * (46 + i * 2.2), -14 - i * 7, s * (52 + i * 1.6), -20 - i * 7, s * (58 + i), -30 - i * 7); }
  f.mark && f.mark(g, L, F); g.restore();
}
function femFace(g, f, L, F) {
  const sh = f.shade, ink = '#1d0f16';
  for (const s of [1, -1]) { g.globalAlpha = .75; F(sh, s * 72, 26, s * 60, -10, s * 58, -40, s * 40, -82, s * 14, -112, s * 60, -96, s * 90, -30, s * 72, 26); g.globalAlpha = .3; const G = g.createRadialGradient(s * 40, -22, 2, s * 40, -22, 20); G.addColorStop(0, '#f0606e'); G.addColorStop(1, 'rgba(240,96,110,0)'); g.globalAlpha = .5; g.fillStyle = G; g.fillRect(s * 40 - 20, -42, 40, 40); g.globalAlpha = 1; }
  F(sh, 2, -12, 6, -24, 9, -31, 3, -35, -4, -34, 2, -28, 2, -12); g.globalAlpha = .6; F(sh, -9, -76, 0, -81, 9, -76, 0, -84, -9, -76); g.globalAlpha = 1;
  for (const s of [1, -1]) {
    g.globalAlpha = .38; F('#d0476e', s * 14, 2, s * 30, 24, s * 58, 14, s * 34, 12, s * 14, 2); g.globalAlpha = 1;
    F('#fffaf6', s * 15, -2, s * 27, 15, s * 50, 7, s * 38, -11, s * 15, -2);
    g.save(); g.beginPath(); g.moveTo(s * 15, -2); g.quadraticCurveTo(s * 27, 15, s * 50, 7); g.quadraticCurveTo(s * 38, -11, s * 15, -2); g.clip(); const cx = 32.5 * s; g.fillStyle = f.eye || '#5a2438'; g.beginPath(); g.ellipse(cx, 1.5, 8.2, 10.2, 0, 0, TAU); g.fill(); g.fillStyle = '#b4567c'; g.beginPath(); g.ellipse(cx, -4, 5.6, 4.4, 0, 0, TAU); g.fill(); g.fillStyle = '#10060a'; g.beginPath(); g.ellipse(cx, 2.4, 4, 5.4, 0, 0, TAU); g.fill(); g.fillStyle = 'rgba(20,6,12,.45)'; g.fillRect(cx - 14, 7, 28, 8); g.restore();
    g.fillStyle = '#fff'; g.beginPath(); g.ellipse(cx + 2.6, 5.4, 2.2, 2.5, 0, 0, TAU); g.fill(); g.beginPath(); g.ellipse(cx - 3, -3, 1.2, 1.3, 0, 0, TAU); g.fill();
    L(4.6, ink, s * 14, -2.5, s * 26, 15.5, s * 51, 8); L(3, ink, s * 46, 9, s * 55, 10, s * 62, 17); L(2, ink, s * 40, 11, s * 50, 14, s * 55, 20); L(1.3, '#6a3040', s * 24, -7.5, s * 37, -11.5, s * 48, 3); L(1.3, '#9c5a5e', s * 19, 11, s * 32, 20, s * 48, 15);
    g.fillStyle = '#2a161c'; g.beginPath(); g.moveTo(s * 13, 25); g.quadraticCurveTo(s * 34, 38, s * 62, 26); g.quadraticCurveTo(s * 34, 33, s * 13, 25); g.fill(); L(2.2, '#2a161c', s * 14, 26, s * 32, 34.5, s * 50, 31);
  }
  L(1.5, '#8c4a44', -5, -32, -3, -35, 0, -34); L(1.5, '#8c4a44', 5, -32, 3, -35, 0, -34);
  F('#c3243c', -15, -57, -6, -51, 0, -54, 6, -51, 15, -57, 0, -72, -15, -57); F('#e4566a', -7, -61, 0, -65, 7, -61, 0, -69, -7, -61); L(1.5, '#6d1220', -15, -57, -6, -58.5, 0, -57.5, 6, -58.5, 15, -57);
  f.mark && f.mark(g, L, F);
}
function atlas(f, kin) {
  const [c, g] = canvas2(1024); g.fillStyle = '#fff'; g.fillRect(0, 0, 1024, 1024); drawFace(g, f);
  // 찰갑
  g.save(); g.translate(512, 0); g.beginPath(); g.rect(0, 0, 512, 512); g.clip(); const cw = 512 / 22, ch = 512 / 11; g.fillStyle = '#4a4a50'; g.fillRect(0, 0, 512, 512);
  for (let j = 11; j >= 0; j--)for (let i = -1; i < 23; i++) { const x = i * cw + (j % 2) * cw / 2, y = j * ch; const G = g.createLinearGradient(0, y, 0, y + ch * 1.25); G.addColorStop(0, '#a9a9ae'); G.addColorStop(.55, '#ffffff'); G.addColorStop(1, '#c4c4c8'); g.fillStyle = G; g.strokeStyle = '#2b2a30'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(x + 1, y - 4); g.lineTo(x + 1, y + ch * .72); g.quadraticCurveTo(x + cw / 2, y + ch * 1.28, x + cw - 1, y + ch * .72); g.lineTo(x + cw - 1, y - 4); g.fill(); g.stroke(); g.fillStyle = '#55444a'; g.fillRect(x + cw * .4, y + ch * .12, cw * .2, 6); } g.restore();
  // 비단 무늬
  g.save(); g.translate(0, 512); g.beginPath(); g.rect(0, 0, 512, 512); g.clip(); g.fillStyle = '#f4f4f4'; g.fillRect(0, 0, 512, 512); g.strokeStyle = '#c4c4c8'; g.lineWidth = 3; for (let j = 0; j < 7; j++)for (let i = 0; i < 7; i++) { const x = i * 80 + (j % 2) * 40, y = j * 78 + 20; g.beginPath(); for (let t = 0; t < 9; t += .3) { const r = 3 + t * 2.2; g.lineTo(x + Math.cos(t) * r, y + Math.sin(t) * r * .75); } g.stroke(); g.beginPath(); g.moveTo(x + 20, y + 10); g.quadraticCurveTo(x + 40, y + 24, x + 62, y + 6); g.stroke(); }
  g.restore();
  // 금속 새김
  g.save(); g.translate(512, 512); g.beginPath(); g.rect(0, 0, 450, 450); g.clip(); g.fillStyle = '#ececec'; g.fillRect(0, 0, 450, 450); g.strokeStyle = '#7d7a78'; g.lineWidth = 5; for (let i = 0; i < 6; i++)for (let j = 0; j < 6; j++) { const x = i * 75 + 37, y = j * 75 + 37; g.beginPath(); g.arc(x, y, 24, 0, 4.6); g.stroke(); g.beginPath(); g.arc(x + 8, y, 9, 1, 5.6); g.stroke(); } g.lineWidth = 8; g.strokeRect(6, 6, 438, 438); g.restore();
  g.fillStyle = '#fff'; g.fillRect(964, 964, 60, 60);
  return texFrom(c);
}

// ── 무기: 손잡이 원점, +Y가 끝, +X가 날 ──
const WEAPONS = {
  spear(b, w, k) { // 용담창
    pole(b, w, -.85, 1.35, .017, k.pole || '#6e747c', k.trim); b.add(cyl(.03, .024, .1), w, k.trim, { metal: 1, m: TM(0, 1.37) });
    b.add(shape2([[0, 0], [.045, .1, .05, .16], [.035, .3, 0, .46], [-.035, .3, -.05, .16], [-.045, .1, 0, 0]], .03), w, '#b9c2cc', { metal: 1, m: TM(0, 1.41) }); tassel(b, w, 1.33, '#6a1014'); return { tip: 1.88, mid: 1.05, butt: -.85 };
  },
  guandao(b, w, k) { // 청룡언월도
    pole(b, w, -.85, 1.12, .02, k.pole || '#1d3a2c', k.trim); b.add(sph(.05, 10, 8), w, k.trim, { metal: 1, uv: 'gold', m: TM(0, 1.13, 0, 0, 0, 0, 1, 1.3, .9) }); b.add(cyl(.012, .03, .12), w, '#cfd6dd', { metal: 1, m: TM(0, -.9, 0, PI) });
    b.add(shape2([[-.02, 0], [.06, .02, .1, .1], [.23, .26, .2, .52], [.17, .7, .02, .84], [.03, .7, .0, .58], [-.03, .56, -.075, .6], [-.05, .5, -.03, .44], [-.045, .2, -.02, 0]], .036), w, '#6d8478', { metal: 1, col2: '#dfe6ec', mix: (x) => smooth(.06, .17, x), m: TM(0, 1.15) });
    b.add(spike([-.01, 1.2, 0], [.09, 1.36, 0], [.07, 1.56, 0], .03, .008, 6, 1.3), w, k.trim, { metal: 1 }); tassel(b, w, 1.08, '#5e1412'); return { tip: 1.95, mid: 1.1, butt: -.85 };
  },
  snake(b, w, k) { // 장팔사모
    pole(b, w, -.9, 1.4, .02, k.pole || '#2a1714', k.trim); b.add(cyl(.04, .026, .12), w, k.trim, { metal: 1, uv: 'gold', m: TM(0, 1.42) }); const L = [], R = []; for (let i = 0; i <= 16; i++) { const t = i / 16, x = Math.sin(t * PI * 3.2) * .055 * (1 - t * .5), wd = .042 * (1 - t ** 3); L.push([x + wd, .02 + t * .72]); R.unshift([x - wd, .02 + t * .72]); }
    b.add(shape2([...L, ...R], .034), w, '#c9d2da', { metal: 1, m: TM(0, 1.45) }); tassel(b, w, 1.36, '#1b1414'); return { tip: 2.18, mid: 1.25, butt: -.9 };
  },
  halberd(b, w, k) { // 방천화극
    pole(b, w, -.85, 1.32, .021, k.pole || '#5a0f12', k.trim); b.add(cyl(.036, .03, .16), w, k.trim, { metal: 1, uv: 'gold', m: TM(0, 1.34) });
    b.add(shape2([[0, 0], [.05, .1, .055, .18], [.03, .36, 0, .54], [-.03, .36, -.055, .18], [-.05, .1, 0, 0]], .036), w, '#e6e9ee', { metal: 1, m: TM(0, 1.4) });
    for (const s of [1, -1]) { b.add(shape2([[.12, -.2], [.27, -.12, .27, .06], [.27, .24, .12, .32], [.19, .2, .185, .06], [.19, -.08, .12, -.2]], .03), w, '#c2c8d0', { metal: 1, col2: '#fff', mix: x => smooth(.2, .26, Math.abs(x)), m: TM(0, 1.42, 0, 0, 0, 0, s, 1, 1) }); for (const y of [1.34, 1.54]) b.add(box(.17, .022, .02), w, k.trim, { metal: 1, m: TM(s * .1, y) }); }
    tassel(b, w, 1.22, '#6a100e'); return { tip: 1.95, mid: 1.15, butt: -.85 };
  },
  sword(b, w, k) { b.add(cyl(.015, .015, .2), w, '#3a1420', { m: TM(0, -.02) }); b.add(box(.13, .025, .03), w, k.trim, { metal: 1, m: TM(0, .09) }); b.add(sph(.026), w, k.trim, { metal: 1, m: TM(0, -.14) }); b.add(shape2([[-.024, 0], [-.02, .72], [0, .86], [.02, .72], [.024, 0]], .016, { bev: .004 }), w, '#eef4fb', { metal: 1, m: TM(0, .1) }); tassel(b, w, -.16, '#7a1628', .6); return { tip: .98, mid: .35, butt: -.16 }; },
  dao(b, w, k) { // 대도
    b.add(cyl(.02, .02, .34), w, '#23262e', { m: TM(0, -.06) }); b.add(sph(.036), w, k.trim, { metal: 1, m: TM(0, -.25) }); b.add(cyl(.07, .07, .025, 12), w, k.trim, { metal: 1, m: TM(.01, .12, 0, 0, 0, 0, 1.2, 1, .7) });
    b.add(shape2([[-.045, 0], [.05, 0], [.075, .4, .12, .84], [.12, 1.06, -.02, 1.24], [-.02, 1.06, -.035, .9], [-.055, .4, -.045, 0]], .034), w, '#8d9bb0', { metal: 1, col2: '#fbfdff', mix: x => smooth(.02, .07, x), m: TM(0, .14) }); for (let i = 0; i < 4; i++)b.add(tor(.026, .007, 5, 10), w, k.trim, { metal: 1, m: TM(-.055, .42 + i * .15) }); return { tip: 1.38, mid: .55, butt: -.25 };
  },
  saber(b, w, k) { b.add(cyl(.018, .018, .2), w, '#2a1a12', { m: TM(0, -.02) }); b.add(tor(.05, .01, 6, 14), w, k.trim, { metal: 1, m: TM(0, -.15) }); b.add(shape2([[-.03, 0], [.035, 0], [.05, .3, .1, .6], [.1, .74, .0, .84], [-.01, .66, -.03, .56], [-.05, .3, -.03, 0]], .024), w, '#a9b6c4', { metal: 1, col2: '#fff', mix: x => smooth(.02, .06, x), m: TM(0, .1) }); b.add(sph(.026), w, '#ffd24a', { metal: 1, m: TM(.0, -.22) }); return { tip: .96, mid: .35, butt: -.2 }; },
  fan(b, w, k) { b.add(cyl(.014, .011, .26), w, '#5b3a22', { m: TM(0, .02) }); b.add(sph(.03), w, k.trim, { metal: 1, m: TM(0, .16) }); for (let i = -4; i <= 4; i++) { const a = i * .23, L = .44 - Math.abs(i) * .022; b.add(shape2([[-.012, 0], [-.055, L * .55, -.034, L * .86], [-.01, L * 1.02, 0, L], [.03, L * .98, .036, L * .84], [.05, L * .5, .012, 0]], .008, { bev: .003 }), w, i % 2 ? '#e4e9ee' : '#ffffff', { col2: '#46505e', mix: (x, y) => smooth(.5, .62, hyp(x, y - .16) + .06), m: TM(0, .16, i * .003, 0, 0, -a) }); } return { tip: .62, mid: .3, butt: -.1 }; },
  dagger(b, w, k) { b.add(cyl(.014, .014, .15), w, '#2a1210', { m: TM(0, -.01) }); b.add(box(.09, .02, .026), w, k.trim, { metal: 1, m: TM(0, .07) }); b.add(shape2([[-.024, 0], [-.03, .22, -.012, .42], [.012, .54], [.03, .36, .026, .2], [.024, 0]], .014, { bev: .004 }), w, '#c6ced8', { metal: 1, m: TM(0, .08) }); tassel(b, w, -.09, '#5a1014', .5); return { tip: .62, mid: .2, butt: -.1 }; },
  bow(b, w, k) { // 손상향의 활: 양끝이 날로 된 큰 활
    const P = [[0, 0], [.012, .14], [-.02, .32], [-.1, .5], [-.2, .62], [-.23, .74], [-.18, .84]]; for (const s of [1, -1]) { b.add(loftPath(P.map(([x, y]) => [x, y * s, 0]), [.026, .024, .021, .018, .014, .012, .004]), w, '#4a1c14', { metal: .3 }); b.add(shape2([[-.2, .6], [-.13, .64, -.12, .8], [-.17, .96], [-.21, .84, -.23, .74], [-.2, .6]], .014, { bev: .004 }), w, '#c8d0d8', { metal: 1, m: TM(0, 0, 0, 0, 0, 0, 1, s, 1) }); b.add(cyl(.028, .028, .03, 8), w, k.trim, { metal: 1, m: TM(.005, .16 * s) }); b.add(cyl(.024, .024, .03, 8), w, k.trim, { metal: 1, m: TM(-.05, .4 * s) }); }
    b.add(cyl(.026, .026, .16, 8), w, '#1c1010', {}); b.add(cyl(.004, .004, 1.34, 4), w, '#d8ccb0', { m: TM(-.215, 0) }); return { tip: .9, mid: .3, butt: -.9 };
  },
  ji(b, w, k) { // 전위의 짧은 쌍극
    pole(b, w, -.3, .78, .024, '#1c1614', k.trim); b.add(cyl(.036, .03, .12), w, k.trim, { metal: 1, m: TM(0, .8) }); b.add(shape2([[0, 0], [.05, .08, .055, .16], [.03, .3, 0, .46], [-.03, .3, -.055, .16], [-.05, .08, 0, 0]], .034), w, '#aeb6be', { metal: 1, m: TM(0, .84) });
    b.add(shape2([[.09, -.2], [.27, -.16, .3, .04], [.29, .24, .1, .3], [.18, .18, .185, .05], [.18, -.1, .09, -.2]], .032), w, '#8f979f', { metal: 1, col2: '#e8eef4', mix: x => smooth(.2, .27, x), m: TM(0, .84) }); for (const y of [.77, .95]) b.add(box(.18, .026, .024), w, k.trim, { metal: 1, m: TM(.09, y) }); b.add(cyl(.012, .034, .1), w, '#9aa2aa', { metal: 1, m: TM(0, -.35, 0, PI) }); tassel(b, w, .7, '#4a0c0c', .9); return { tip: 1.3, mid: .6, butt: -.35 };
  },
  bfan(b, w, k) { b.add(cyl(.014, .011, .26), w, '#1a1420', { m: TM(0, .02) }); b.add(sph(.03), w, k.trim, { metal: 1, m: TM(0, .16) }); for (let i = -4; i <= 4; i++) { const a = i * .23, L = .46 - Math.abs(i) * .022; b.add(shape2([[-.012, 0], [-.055, L * .55, -.034, L * .86], [-.01, L * 1.02, 0, L], [.03, L * .98, .036, L * .84], [.05, L * .5, .012, 0]], .008, { bev: .003 }), w, i % 2 ? '#1c1626' : '#0e0b14', { col2: '#6a4a9a', mix: (x, y) => smooth(.5, .62, hyp(x, y - .16) + .06), m: TM(0, .16, i * .003, 0, 0, -a) }); } return { tip: .62, mid: .3, butt: -.1 }; },
  mace(b, w, k) { pole(b, w, -.4, .8, .026, '#33251c', k.trim); b.add(new THREE.IcosahedronGeometry(.17, 1), w, '#7c828c', { metal: 1, m: TM(0, .92) }); for (let i = 0; i < 12; i++) { const v = new V3(Math.sin(i * 2.4) * (1 - (i / 6 - 1) ** 2) ** .5, i / 6 - 1 + .08, Math.cos(i * 2.4) * (1 - (i / 6 - 1) ** 2) ** .5).normalize(); b.add(new THREE.ConeGeometry(.03, .1, 6), w, '#d3d8de', { metal: 1, m: new M4().compose(v.clone().multiplyScalar(.19).add(new V3(0, .92, 0)), new Quat().setFromUnitVectors(UP, v), new V3(1, 1, 1)) }); } return { tip: 1.12, mid: .6, butt: -.4 }; },
};
Object.assign(WEAPONS, { // 병졸 무기(가벼운 것)
  s_spear(b, w) { b.add(cyl(.018, .018, 2.3, 5), w, '#3a281c', { m: TM(0, .1) }); b.add(shape2([[0, 0], [.04, .08], [0, .32], [-.04, .08], [0, 0]], .02, { bev: .004 }), w, '#9aa4ae', { metal: 1, m: TM(0, 1.24) }); b.add(spike([0, 1.22, 0], [.05, 1.14, .02], [.03, 1.02, .03], .03, .008, 4, 1, 3), w, '#5a1012'); return { tip: 1.5, mid: 1 }; },
  s_sword(b, w) { b.add(cyl(.016, .016, .16, 5), w, '#241814', { m: TM(0, -.01) }); b.add(box(.13, .022, .04), w, '#6a5a34', { metal: 1, m: TM(0, .08) }); b.add(shape2([[-.026, 0], [.026, 0], [.034, .5], [0, .72], [-.026, .5]], .014, { bev: .003 }), w, '#a4aeb8', { metal: 1, m: TM(0, .09) }); return { tip: .8, mid: .3 }; },
  s_shield(b, w) { b.add(cyl(.33, .33, .035, 14), w, '#3c1c18', { m: TM(.07, 0, 0, 0, 0, PI / 2) }); b.add(tor(.325, .02, 4, 16), w, '#5c5448', { metal: 1, m: TM(.08, 0, 0, 0, PI / 2, 0) }); b.add(sph(.085, 8, 5), w, '#7a7264', { metal: 1, m: TM(.09, 0, 0, 0, 0, 0, .55, 1, 1) }); return { tip: .1, mid: 0 }; },
  s_bow(b, w) { for (const s of [1, -1]) b.add(loftPath([[0, 0, 0], [.02, .16 * s, 0], [-.02, .36 * s, 0], [-.12, .54 * s, 0], [-.17, .66 * s, 0]], [.02, .018, .015, .011, .005]), w, '#3a2216'); b.add(cyl(.004, .004, 1.3, 3), w, '#b8ae98', { m: TM(-.17, 0) }); return { tip: .6, mid: .1 }; },
  s_arrow(b, w) { b.add(cyl(.008, .008, .7, 4), w, '#4a3626', { m: TM(0, .22) }); b.add(new THREE.ConeGeometry(.022, .07, 4), w, '#9aa4ae', { metal: 1, m: TM(0, .6) }); return { tip: .6, mid: .2 }; },
  s_mace(b, w) { b.add(cyl(.026, .026, 1.3, 6), w, '#241a14', { m: TM(0, .2) }); b.add(new THREE.IcosahedronGeometry(.15, 0), w, '#5c626a', { metal: 1, m: TM(0, .92) }); for (let i = 0; i < 8; i++) { const v = new V3(Math.sin(i * 2.4), (i / 3.5 - 1) * .8, Math.cos(i * 2.4)).normalize(); b.add(new THREE.ConeGeometry(.026, .1, 4), w, '#8a929a', { metal: 1, m: new M4().compose(v.clone().multiplyScalar(.17).add(new V3(0, .92, 0)), new Quat().setFromUnitVectors(UP, v), new V3(1, 1, 1)) }); } return { tip: 1.1, mid: .6 }; }
});
function loftPath(P, R) { return loft(P.map((p, i) => [p[0], p[1], p[2], R[i], R[i]]), 7); }
function pole(b, w, a, e, r, col, trim) { b.add(cyl(r, r, e - a, 8), w, col, { m: TM(0, (a + e) / 2) }); for (const t of [.0, .28, .72, .97]) b.add(cyl(r * 1.35, r * 1.35, .05, 8), w, trim, { metal: 1, m: TM(0, lerp(a, e, t) + .02) }); }
function tassel(b, w, y, col, k = 1) { for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, q = .75 + .5 * Math.abs(Math.sin(i * 7.3)); b.add(spike([Math.cos(a) * .018, y, Math.sin(a) * .018], [Math.cos(a) * .05 * k * q, y - .07 * k, Math.sin(a) * .05 * k * q], [Math.cos(a) * .042 * k * q, y - (.2 + .1 * q) * k, Math.sin(a) * .042 * k * q], .0085 * k, .003, 4, .9, 4), w, col); } }
