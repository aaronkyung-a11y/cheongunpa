// ───────────────────────── 11o. 울타리 — 선분으로 막고, 트인 문을 찾아 돌아간다 ─────────────────────────
const WALL = {
  k: null, g: new Map(), C: 4,
  // 전장이 바뀌면 4m 칸마다 가까운 울타리를 적어 둔다
  set() { if (this.k === W.segs) return; this.k = W.segs; const g = this.g, C = this.C; g.clear(); for (const s of W.segs) { const L = hyp(s[2] - s[0], s[3] - s[1]) || 1, n = Math.ceil(L / 2), S = new Set(); for (let i = 0; i <= n; i++) { const x = lerp(s[0], s[2], i / n), z = lerp(s[1], s[3], i / n); for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) S.add((Math.floor((x + a * 2.6) / C) + 60) * 256 + Math.floor((z + b * 2.6) / C) + 60); } for (const q of S) g.has(q) ? g.get(q).push(s) : g.set(q, [s]); } },
  near(x, z) { return this.g.get((Math.floor(x / this.C) + 60) * 256 + Math.floor(z / this.C) + 60); },
  cut(s, ax, az, bx, bz) { if (!this.cut_(s, ax, az, bx, bz)) return false; if (!s[4] || !s[4].cl) return true; const ex = s[2] - s[0], ez = s[3] - s[1], px = bx - ax, pz = bz - az, q = ex * pz - ez * px || 1e-9, t = clamp(((s[0] - ax) * ez - (s[1] - az) * ex) / -q); return this.cliff(s, ax + px * t, az + pz * t, px, pz); },
  cut_(s, ax, az, bx, bz) { const [x0, z0, x1, z1] = s; if (s[4] && s[4].open || Math.max(ax, bx) < Math.min(x0, x1) || Math.min(ax, bx) > Math.max(x0, x1) || Math.max(az, bz) < Math.min(z0, z1) || Math.min(az, bz) > Math.max(z0, z1)) return false; const o = (px, pz, qx, qz, rx, rz) => (qx - px) * (rz - pz) - (qz - pz) * (rx - px); return o(x0, z0, x1, z1, ax, az) * o(x0, z0, x1, z1, bx, bz) < 0 && o(ax, az, bx, bz, x0, z0) * o(ax, az, bx, bz, x1, z1) <= 0; },
  // 벼랑(성벽 가장자리): 넘어간 쪽이 1m 넘게 높으면 막는다. cl 2는 낮은 쪽으로도 막는다
  cliff(s, x, z, dx, dz) { const l = hyp(dx, dz) || 1, a = W.h(x - dx / l * .32, z - dz / l * .32), b = W.h(x + dx / l * .32, z + dz / l * .32); return b > a + 1 || (s[4].cl > 1 || this.nf) && a > b + 1; },
  hit(ax, az, bx, bz) { for (const s of W.segs) if (this.cut(s, ax, az, bx, bz)) return true; return false; },
  // (ox, oz)에서 온 것을 울타리 앞에 세운다. 걸렸으면 1
  push(p, ox, oz, r) {
    if (!W.segs.length) return 0; this.set(); this.nf = p.nf || 0; let L = this.near(p.x, p.z), hit = 0; const L0 = this.near(ox, oz); if (!L && !L0) return 0; if (L0 && L0 !== L) L = L ? [...new Set([...L, ...L0])] : L0; const R = r + .28, far = hyp(p.x - ox, p.z - oz) > 6;
    for (let k = 0; k < 2; k++) for (const s of L) {
      if (s[4] && s[4].open) continue; const dx = s[2] - s[0], dz = s[3] - s[1], l = hyp(dx, dz) || 1, nx = -dz / l, nz = dx / l; let sd = (ox - s[0]) * nx + (oz - s[1]) * nz; if (far) sd = (p.x - s[0]) * nx + (p.z - s[1]) * nz; const sg = sd < 0 ? -1 : 1;
      if (!far && this.cut(s, ox, oz, p.x, p.z)) { const u = clamp(((p.x - s[0]) * dx + (p.z - s[1]) * dz) / (l * l)); p.x = s[0] + dx * u + nx * sg * R; p.z = s[1] + dz * u + nz * sg * R; hit = 1; continue; }
      const u = clamp(((p.x - s[0]) * dx + (p.z - s[1]) * dz) / (l * l)), cx = s[0] + dx * u, cz = s[1] + dz * u, ex = p.x - cx, ez = p.z - cz, d = hyp(ex, ez); if (d >= R || s[4] && s[4].cl && !this.cliff(s, cx, cz, -nx * sg, -nz * sg)) continue; hit = 1; if (u > 0 && u < 1 || d < 1e-3) { p.x = cx + nx * sg * R; p.z = cz + nz * sg * R; } else { p.x = cx + ex / d * R; p.z = cz + ez / d * R; }
    } this.nf = 0; return hit;
  },
  // 곧장 갈 수 없으면 거쳐 갈 문 앞자리를 준다
  route(x, z, tx, tz, tm = 1) {
    if (!W.segs.length || !this.hit(x, z, tx, tz)) return null; const D = W.doors, N = D.length, ok = w => !(w[2] && (!w[2].open || w[2].ally && tm)); if (!N) return null;
    // 문 앞자리끼리 서로 보이는지는 문이 열리고 닫힐 때만 다시 잰다
    let sg = ''; for (const w of D) sg += w[2] ? w[2].open ? 1 : 0 : 2; if (this.vk !== W.segs || this.vs !== sg) { this.vk = W.segs; this.vs = sg; const V = this.vis = new Float32Array(N * N); for (let a = 0; a < N; a++) for (let b = a + 1; b < N; b++) V[a * N + b] = V[b * N + a] = this.hit(D[a][0], D[a][1], D[b][0], D[b][1]) ? 0 : hyp(D[a][0] - D[b][0], D[a][1] - D[b][1]) + .1; }
    // 목적지에서 거꾸로 번져 온다: 문을 여러 번 거쳐야 하는 길도 찾는다
    const V = this.vis, C = this.ct || (this.ct = new Float32Array(64)), F = this.cf || (this.cf = new Uint8Array(64)); let any = 0; for (let i = 0; i < N; i++) { F[i] = 0; const w = D[i]; C[i] = ok(w) && !this.hit(w[0], w[1], tx, tz) ? (any = 1, hyp(w[0] - tx, w[1] - tz)) : 1e9; }
    if (any) for (let k = 0; k < N; k++) { let m = -1, mv = 1e8; for (let i = 0; i < N; i++) if (!F[i] && C[i] < mv) { mv = C[i]; m = i; } if (m < 0) break; F[m] = 1; for (let i = 0; i < N; i++) { const v = V[m * N + i]; if (v && !F[i] && ok(D[i]) && mv + v < C[i]) C[i] = mv + v; } }
    let b = null, bd = 1e9; for (let i = 0; i < N; i++) { const w = D[i]; if (!ok(w)) continue; const a = hyp(w[0] - x, w[1] - z); if (a < 1.1 || a > 90 || this.hit(x, z, w[0], w[1])) continue; const c = a + (any ? C[i] : hyp(w[0] - tx, w[1] - tz) + 14); if (c < bd) { bd = c; b = w; } } return b;
  },
  // 한 사람 몫: 가끔만 다시 찾는다
  way(o, x, z, tx, tz, d) { if (!W.segs.length) return null; o.wt = (o.wt || 0) - d; if (o.wt <= 0 || o.wk !== W.segs) { o.wk = W.segs; o.wt = rand(.35, .6); o.wp = this.route(x, z, tx, tz, o.team ?? o.tm ?? 1); } const w = o.wp; if (w && hyp(w[0] - x, w[1] - z) < 1.3) { o.wt = 0; } return w; },
  // 달리는 말: 앞이 막히면 트인 쪽으로 고개를 돌린다. 돌았으면 1
  rein(s, d) { if (!W.segs.length) return 0; const L = 2.8 + s.v * .5, sn = s.av || 1, cl = q => !this.hit(s.x, s.z, s.x + Math.sin(s.yaw + q) * L, s.z + Math.cos(s.yaw + q) * L); if (cl(0)) { s.avT = (s.avT || 0) - d; if (s.avT <= 0) s.av = 0; return 0; } let b = PI * .9 * sn; for (const q of [.45, .9, 1.35, 1.8, 2.3, 2.8]) { if (cl(q * sn)) { b = q * sn; break; } if (!s.av && cl(-q)) { b = -q; break; } } s.av = b < 0 ? -1 : 1; s.avT = .5; s.yaw += clamp(b, -4.6 * d, 4.6 * d); s.v = damp(s.v, Math.min(s.v, 6.5), 5, d); return 1; }
};
{
  const o = G.bound; G.bound = function (p, r) { const x = p.wx ?? p.x, z = p.wz ?? p.z; o.call(this, p, r); if (W.cs && hyp(p.x - x, p.z - z) < 2 && W.cs.onLad(p.x, p.z)) { p.x = x + (p.x - x) * .5; p.z = z + (p.z - z) * .36; } if (W.segs.length) WALL.push(p, x, z, Math.min(r, .8)); p.wx = p.x; p.wz = p.z; };
}
