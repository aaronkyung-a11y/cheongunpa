// ───────────────────────── 11y. 걷다가 막히지 않게 ─────────────────────────
// 장수가 수레·나무·천막에 이마를 대고 제자리걸음하지 않게, 앞의 물건을 미리 비켜 돌고 그래도 막히면 옆으로 빠진다
const STEP = {
  go(f, dt) {
    const v = hyp(f.ix, f.iz); if (f.st !== 'free' || v < .25 || f.net) { f.sk = 0; return; } let dx = f.ix / v, dz = f.iz / v; const x = f.pos.x, z = f.pos.z;
    // 제자리에서 못 나아가면 옆으로
    f.skT = (f.skT || 0) - dt; if (f.skT <= 0) { f.skT = .4; const m = f.skx == null ? 9 : hyp(x - f.skx, z - f.skz); f.skx = x; f.skz = z; if (m < .28 * v) { f.sk = (f.sk || 0) + 1; if (f.sk > 1 && !(f.sd > 0)) { f.sd = .75; f.ss = (f.ss || (rnd() < .5 ? 1 : -1)) * (f.sk > 3 ? -1 : 1); } } else if (m > .9 * v) f.sk = 0; }
    if (f.sd > 0) { f.sd -= dt; const c = Math.cos(1.45 * f.ss), s = Math.sin(1.45 * f.ss), nx = dx * c + dz * s, nz = dz * c - dx * s; f.ix = nx * v; f.iz = nz * v; return; }
    let b = null, bu = f.ride ? 6 : 3.2; for (const c of W.cols) { const ex = c[0] - x, ez = c[1] - z, u = ex * dx + ez * dz; if (u <= 0 || u - c[2] > bu) continue; const s = ex * dz - ez * dx, R = c[2] + f.r + .22; if (Math.abs(s) < R) { bu = Math.max(0, u - c[2]); b = [s, R, hyp(ex, ez), c]; } }
    if (!b) return; const sd = b[3] === f.sc ? f.ssd : b[0] > 0 ? -1 : 1; f.sc = b[3]; f.ssd = sd; // 한번 정한 쪽으로 끝까지 돈다
    const a = Math.atan2(b[3][0] - x, b[3][1] - z) + sd * (b[2] > b[1] ? Math.asin(b[1] / b[2]) : 1.62); f.ix = Math.sin(a) * v; f.iz = Math.cos(a) * v;
  }
};
const G_BASE = new Set(Object.keys(G)); // 판과 상관없이 늘 있는 것
{ const b = G.brain, p = G.palBrain; G.brain = function (f, dt) { const r = b.call(this, f, dt); STEP.go(f, dt); return r; }; G.palBrain = function (f, dt) { const r = p.call(this, f, dt); STEP.go(f, dt); return r; }; }
