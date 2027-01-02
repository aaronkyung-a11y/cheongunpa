// ───────────────────────── 11z. 등장 ─────────────────────────
// 장수마다 나타나는 방식이 다르다. 날을 끌고 걸어오고, 하늘에서 떨어지고, 말을 달려와 앞발을 세우고, 등을 돌린 채 서 있다가 돌아본다
// d 길이 · cut [[언제, 화면]…] · mood [[언제, 표정]…] · pre 시작 자리 · tick 흐르는 동안
const EN = {};
{
  const HIP = { lx: .27, lv: -.37, lz: -.01 }, SLUNG = { lx: .2, lv: -.34, lz: -.16 }, WIDE = { flx: .23, flz: .07, frx: -.23, frz: -.06, frp: 0, flp: 0, fly: 0, fry: 0 }, FWD = { flx: .16, flz: .4, frx: -.2, frz: -.32, frp: 24, flp: 0, fly: 0, fry: 0 }, NEAR = { flx: .13, flz: .14, frx: -.16, frz: -.12, frp: 0, flp: 0, fly: 0, fry: 0 };
  const A0 = { ...PZ, spin: 0, lm: 0, sl: 0, rl: 0, hx: 0, hz: 0 };
  // 걸음: 왼발부터 n걸음. 윗몸 자세 u 위에 발과 골반의 오르내림을 얹는다
  const walk = (u, t0, n, T, w = 1) => { const L = []; for (let i = 0; i < n; i++) { const s = i % 2 ? -1 : 1, a = t0 + i * T; L.push([a + T * .5, { ...u, flx: .13, frx: -.13, flz: .03 * s, frz: -.03 * s, fly: s > 0 ? .11 : 0, fry: s > 0 ? 0 : .11, flp: s > 0 ? 16 : 0, frp: s > 0 ? 0 : 16, hy: (u.hy ?? -.05) + .03, rl: (u.rl || 0) + 2.6 * s * w, tw: (u.tw || 0) - 4 * s * w }]); L.push([a + T, { ...u, flz: s > 0 ? .34 : -.33, frz: s > 0 ? -.33 : .34, fly: 0, fry: 0, flp: s > 0 ? -8 : 24, frp: s > 0 ? 24 : -8, hy: u.hy ?? -.05, tw: (u.tw || 0) + 7 * s * w }]); } return L; };
  const step = n => A => { const [x, z] = A.at(.3, n % 2 ? -.15 : .15); FX.dust(x, z, 5, .25, 1.4); SFX.play('armor', .32 * SFX.v(A), rand(.8, .95), { gap: .1 }); };
  const heels = (t0, n, T) => Array.from({ length: n }, (_, i) => [t0 + (i + 1) * T - .03, step(i)]);
  const slam = (r, k) => A => { FX.quake(A.pos.x, A.pos.z, r, A.L.tint, { rocks: 6 + r * 3 | 0 }); FX.dust(A.pos.x, A.pos.z, 10 + r * 6 | 0, .7, 3 + r); FX.ring(A.pos.x, .06, A.pos.z, Math.min(2.1, r * .8), { c: A.L.tint, c2: '#ffe9c8', d: .6, w: .6, y1: 0 }); SFX.slam(k, A); G.shake(.3 + k * .4); };
  const plant = A => { const [x, z] = A.at(.2, -.45); FX.dust(x, z, 14, .4, 3); FX.sparks(x, .12, z, 10, '#ffcf8a', 6); SFX.slam(.7, A); G.shake(.3); };
  const whoosh = k => A => SFX.swing(k, A), clang = k => A => SFX.play('zing', .7 * SFX.v(A), k);
  const add = (k, sty, o) => { for (const s of [].concat(sty)) { const m = compile({ sp: 1, d: o.d, k: o.k(s), f: o.f || [], m: o.m || [], tr: o.tr }, s); m.en = 1; (EN[k] || (EN[k] = {}))[s] = { ...o, m, k: null, id: k }; } };
  EN.h = { HIP, SLUNG, WIDE, FWD, NEAR, A0, walk, step, heels, slam, plant, whoosh, clang };
  const hand = (s, a, b) => s === 'dual' ? a : b;
  // ── 날을 땅에 끌며 걸어온다 ──
  add('drag', ['pole', 'sword'], {
    d: 3.1, k(s) { const p = s === 'pole', u = { ...A0, wy: -166, wp: p ? -40 : -44, gx: -.42, gy: p ? -.26 : -.36, gz: -.12, lx: .27, lv: -.3, lz: .1, tw: -14, ln: 9, hp: -9, hw: 8, hy: -.07 }; return [[.001, { ...u, ...NEAR }], ...walk(u, 0, 3, .54), [1.8, { ...FWD, wy: -150, wp: -58, gx: -.44, gy: -.28, gz: 0, tw: -44, ln: 16, hy: -.18, lx: .16, lv: -.08, lz: .4, hw: 22 }], [1.98, { wy: -40, wp: -16, gx: -.34, gy: -.12, gz: .4, tw: 6, ln: 8 }], [2.12, { wy: 6, wp: 66, gx: -.14, gy: .34, gz: .34, tw: 30, ln: -8, hy: -.06, lx: .4, lv: -.12, lz: -.12, hp: -4, hw: -14 }], [2.5, { wy: -104, wp: p ? 26 : 36, gx: -.48, gy: .02, gz: -.02, lx: .18, lv: -.04, lz: .46, tw: -34, ln: 7, hy: -.16, hw: 22, hp: -3 }], [3.1, { ln: 6 }]]; },
    m: [[0, 1.62, 2]], tr: [1.8, 2.3], f: [...heels(0, 3, .54), [1.9, whoosh(1.7)], [1.96, A => { const [x, z] = A.at(.9, -.3); FX.sparks(x, .2, z, 26, '#ffcf8a', 12); FX.dust(x, z, 14, .4, 5); FX.crescent(x, z, A.yaw, { c: A.L.tint, c2: '#fff', r: 1.4, sp: 9, dist: 4, tilt: 1.3 }); }]],
    tick(f, t, dt) { if (t < 1.7) { f.enS = (f.enS || 0) - dt; if (f.enS <= 0) { f.enS = .05; const [x, z] = f.at(f.L.style === 'pole' ? -1.5 : -1, -.1); FX.sparks(x, .06, z, 3, '#ffb060', 3.4, .06); if (rnd() < .3) FX.dust(x, z, 1, .1, .7); } if (!(f.enZ > t)) { f.enZ = t + .5; SFX.play('zing', .2 * SFX.v(f), .42, { gap: .1 }); } } else f.enZ = 0; },
    cut: [[0, 'foot'], [.95, 'full'], [1.78, 'hero'], [2.42, 'face']], mood: [[0, 'glare'], [1.8, 'roar'], [2.3, 'glare']]
  });
  // ── 머리 위로 크게 돌려 땅에 찍는다 ──
  add('whirl', 'pole', {
    d: 2.8, k: () => [[.2, { ...A0, ...WIDE, wy: -90, wp: 6, gx: -.24, gy: .7, gz: .1, lx: .4, lv: -.3, lz: .02, tw: -10, ln: -4, hy: -.08, hp: -8 }], [1.12, { wy: 930, wp: 4, gx: -.2, gy: .74, gz: .08, tw: 6, ln: -6, hp: -12 }], [1.34, { wy: 1056, wp: 84, gx: -.42, gy: .5, gz: .16, ln: -9, hy: .01, tw: -8, hp: -6 }], [1.46, { gy: -.1, hy: -.13, ln: 8, wp: 86 }], [1.75, { gy: 0, hy: -.03, ln: -4, hp: -9, hw: 6, ...HIP, tw: -16 }], [2.8, { ln: -5 }]], tr: [.2, 1.2],
    f: [[.25, whoosh(1.2)], [.52, whoosh(1.3)], [.8, whoosh(1.5)], [1.02, whoosh(1.7)], [1.45, slam(2.2, 1)]], cut: [[0, 'full'], [1.2, 'hero'], [1.9, 'face']], mood: [[0, 'grit'], [1.4, 'roar'], [1.95, 'glare']]
  });
  // ── 무기를 어깨에 걸치고 건들건들 걸어와 손짓으로 부른다 ──
  add('beckon', ['pole', 'sword', 'dual'], {
    d: 3.2, k(s) { const u = { ...A0, wy: s === 'pole' ? 166 : 168, wp: s === 'pole' ? 27 : 34, gx: -.27, gy: .1, gz: .19, tw: -6, ln: -4, hp: -7, hw: 4, hy: -.05, ...(s === 'dual' ? { ly: 30, lp: -40, lx: .36, lv: -.3, lz: .1 } : { lx: .3, lv: -.34, lz: .06 }) }, a = s === 'dual' ? { ly: 2, lp: 8, lx: .16, lv: .02, lz: .5 } : { lx: .15, lv: .06, lz: .5 }, b = s === 'dual' ? { lp: 62, lv: .08, lz: .4 } : { lx: .17, lv: .2, lz: .34 }; return [[.001, { ...u, ...NEAR }], ...walk(u, 0, 2, .56, 1.9), [1.4, { ...WIDE, hy: -.06, rl: -4, hw: 9, hp: -11, tw: -12, ln: -5 }], [1.68, { ...a, tw: 8 }], [1.9, b], [2.1, a], [2.32, b], [2.7, { ...u, ...WIDE, rl: -3, hp: -9 }], [3.2, { ln: -5 }]]; },
    m: [[0, 1.12, 1.3]], f: [...heels(0, 2, .56), [1.7, A => SFX.play('armor', .3 * SFX.v(A), 1.3)]], cut: [[0, 'full'], [1.32, 'hero'], [2.36, 'face']], mood: [[0, 'smirk'], [2.6, 'glare']]
  });
  // ── 하늘에서 떨어져 땅을 부순다 ──
  add('leap', ['pole', 'sword', 'dual'], {
    d: 3, k(s) { const D = s === 'dual', L = D ? { ly: 10, lp: 140, lx: .16, lv: .44, lz: .02 } : s === 'pole' ? { lm: 1, sl: -.46 } : { lx: .4, lv: .3, lz: .1 }, G_ = D ? { ly: 2, lp: -24, lx: .16, lv: -.24, lz: .5 } : s === 'pole' ? {} : { lx: .36, lv: -.3, lz: .22 }; return [[.001, { ...A0, yy: 9, wy: -10, wp: 140, gx: -.12, gy: .44, gz: .02, ...L, tw: -10, ln: -16, hy: 0, flx: .14, frx: -.16, fly: .3, flz: .24, flp: 20, fry: .36, frz: -.24, frp: 50 }], [.3, { yy: 4.2, ln: -6 }], [.4, { yy: .7, wp: 60, ln: 12, gz: .3 }], [.44, { yy: 0, wy: 0, wp: -24, gx: D ? -.16 : -.02, gy: -.24, gz: .5, ...G_, ln: 38, hy: -.42, hz: .1, tw: 6, flz: .6, fly: 0, flp: 0, fry: 0, frz: -.46, frp: 40, hp: 16 }], [1.05, { ln: 41, hy: -.44, hp: 20 }], [1.45, { hp: -20, ln: 33, hy: -.41 }], [2.1, { ...FWD, hz: 0, hy: -.13, ln: 5, hp: -3, hw: 18, tw: -30, ...(D ? { wy: -70, wp: 24, gx: -.54, gy: .02, gz: .08, ly: 70, lp: 24, lx: .54, lv: .02, lz: .08, tw: -6, hw: 4 } : { lm: 0, sl: 0, wy: -108, wp: 28, gx: -.48, gy: .02, gz: -.02, lx: .2, lv: -.08, lz: .42 }) }], [3, { ln: 4 }]]; },
    f: [[.1, whoosh(1)], [.43, slam(4.2, 1.7)], [.45, A => { FX.dust(A.pos.x, A.pos.z, 46, 1.2, 9); }], [1.72, whoosh(1.4)]], cut: [[0, 'sky'], [.62, 'low'], [1.35, 'face'], [2.05, 'hero']], mood: [[0, 'roar'], [.6, 'grit'], [1.4, 'glare']], far: 0
  });
  // ── 창을 몸에 감아 돌리고 등 뒤로 감춘 채 손바닥을 내민다 ──
  add('guard', 'pole', {
    d: 2.9, k: () => [[.24, { ...A0, ...NEAR, wy: -86, wp: 4, gx: -.46, gy: -.02, gz: .06, lx: .26, lv: -.06, lz: .32, tw: -36, ln: 8, hy: -.14, hw: 24 }], [.56, { spin: 190, wy: -40, wp: 8, gx: -.42, gy: .02, gz: .3, fly: .1, flz: .1, tw: -10, hw: 0 }], [.86, { spin: 360, wy: -64, wp: -6, gx: -.44, gy: -.1, gz: .2, fly: 0, tw: -20 }], [1.06, { wy: -8, wp: 4, gx: -.24, gy: .04, gz: .5, ...FWD, hy: -.18, ln: 12, tw: 24 }], [1.5, { wy: -34, wp: -7, gx: -.42, gy: -.12, gz: .06, lm: 1, sl: .5, tw: -44, flx: .1, flz: .42, frx: -.2, frz: -.34, frp: 10, hy: -.2, ln: 5, hw: 34, hp: -2 }], [2.9, { hy: -.21, ln: 4 }]], tr: [.2, 1.45],
    f: [[.3, whoosh(1.3)], [.62, whoosh(1.5)], [.98, whoosh(1.9)], [1.05, A => { const [x, z] = A.at(1.7); FX.ring(x, 1.4, z, 1.3, { c: A.L.tint, c2: '#fff', d: .4 }); }], [1.42, A => { FX.dust(A.pos.x, A.pos.z, 10, .5, 3); SFX.play('armor', .5 * SFX.v(A), 1.1); }]], cut: [[0, 'full'], [1.25, 'hero'], [2.05, 'face']], mood: [[0, 'grit'], [1.4, 'glare']]
  });
  // ── 등을 돌리고 서 있다가 어깨 너머로 보고, 휙 돌아선다 ──
  add('turnback', ['pole', 'sword', 'dual'], {
    d: 3.2, k(s) { const p = s === 'pole', D = s === 'dual', u = { ...A0, ...NEAR, spin: 180, wy: p ? -24 : -34, wp: p ? 82 : -52, gx: p ? -.44 : -.36, gy: p ? 0 : -.33, gz: .1, ...(D ? { ly: 34, lp: -52, lx: .36, lv: -.33, lz: .08 } : SLUNG), ln: -2, hy: -.02 }; return [[.001, u], [.75, { ln: -3 }], [1.15, { hw: 58, tw: 26, hp: -3 }], [1.75, { hw: 60 }], [2.02, { spin: 330, wy: -50, wp: 8, gx: -.44, gy: 0, gz: .34, tw: 18, hw: -8, ln: 9, hy: -.15, fly: .06, ...(D ? { ly: 60, lp: 10, lx: .44, lv: 0, lz: .2 } : { lx: .36, lv: -.1, lz: .1 }) }], [2.24, { spin: 360, ...FWD, wy: -102, wp: 18, gx: -.5, gy: 0, gz: .04, tw: -30, hw: 18, ...(D ? { ly: 6, lp: 6, lx: .2, lv: 0, lz: .5 } : { lx: .24, lv: -.06, lz: .4 }) }], [3.2, { ln: 7 }]]; },
    tr: [1.85, 2.3], f: [[1.86, whoosh(1.8)], [2.2, A => { FX.ring(A.pos.x, .06, A.pos.z, 2.1, { c: A.L.tint, c2: '#ffe9c8', d: .6, w: .6, y1: 0 }); FX.dust(A.pos.x, A.pos.z, 18, .8, 4); G.shake(.3); }]], cut: [[0, 'full'], [.95, 'over'], [1.82, 'hero'], [2.5, 'face']], mood: [[0, 0], [1.1, 'smirk'], [1.9, 'grit'], [2.4, 'glare']]
  });
  // ── 배를 내밀고 고개를 젖혀 크게 웃다가 눈을 부릅뜬다 ──
  add('laugh', ['pole', 'sword'], {
    d: 3.1, k(s) { const p = s === 'pole', u = { ...A0, ...WIDE, wy: p ? -24 : -34, wp: p ? 82 : -50, gx: p ? -.46 : -.4, gy: p ? .02 : -.3, gz: .12, lx: .13, lv: -.3, lz: .26, tw: -6 }, L = [[.35, { ...u, ln: 2, hy: -.05 }], [.62, { ln: -13, hp: -22, hy: -.04 }]]; for (let i = 0; i < 9; i++) L.push([.75 + i * .12, { ln: i % 2 ? -14 : -10, hy: i % 2 ? -.03 : -.075, hp: i % 2 ? -26 : -19, lv: i % 2 ? -.28 : -.32 }]); return [...L, [2.05, { ln: 12, hp: 0, hy: -.14, hw: 6, lx: .36, lv: -.2, lz: .2 }], [2.3, { wy: p ? -100 : -88, wp: 24, gx: -.52, gy: .04, gz: .08, ...FWD, lx: .3, lv: -.06, lz: .36, ln: 10, tw: -26, hw: 16, hy: -.15 }], [3.1, { ln: 9 }]]; },
    f: [[.36, plant], [.62, A => { FX.dust(A.pos.x, A.pos.z, 16, 1, 5); G.shake(.3); }], [1.2, A => { FX.dust(A.pos.x, A.pos.z, 12, 1, 4); G.shake(.2); }], [2.2, whoosh(1.6)]], cut: [[0, 'hero'], [1.15, 'face'], [2, 'low']], mood: [[0, 'smirk'], [.55, 'roar'], [1.95, 'glare']]
  });
  // ── 언월도를 세우고 수염을 쓸어내린다 ──
  add('beard', 'pole', {
    d: 3.3, k: () => { const u = { ...A0, ...NEAR, wy: -36, wp: 82, gx: -.47, gy: .02, gz: .1, tw: -12, ln: -3, hy: -.02, hp: -8, hw: 6 }; return [[.001, { ...u, lx: .05, lv: .08, lz: .28 }], [.7, { lv: -.16, lz: .32 }], [.92, { lv: .06, lz: .3 }], [1.7, { lv: -.2, lz: .33 }], [2.0, { wy: -70, wp: 30, gx: -.52, gy: .1, gz: .06, tw: -30, ln: 4, hy: -.1, hp: -3, hw: 14 }], [2.2, { wy: -96, wp: 4, gx: -.58, gy: .06, gz: .04, ...FWD, hy: -.13, lv: -.1, tw: -26, hw: 20 }], [3.3, { lv: -.12 }]]; }, tr: [1.95, 2.3],
    f: [[2.05, whoosh(1.8)], [2.2, A => { FX.ring(A.pos.x, .06, A.pos.z, 2.1, { c: A.L.tint, c2: '#e9ffe9', d: .6, w: .6, y1: 0 }); FX.dust(A.pos.x, A.pos.z, 16, .8, 4); G.shake(.35); }]], cut: [[0, 'up'], [.75, 'face'], [1.85, 'full']], mood: [[0, 0], [1.6, 'glare']]
  });
  // ── 무기를 하늘로 치켜들고, 한 손으로 상대를 겨눈다 ──
  add('raise', ['pole', 'sword'], {
    d: 3, k(s) { const p = s === 'pole'; return [[.34, { ...A0, ...WIDE, wy: -118, wp: -8, gx: -.42, gy: -.18, gz: 0, lx: .2, lv: -.24, lz: .3, tw: -30, ln: 16, hy: -.2, hp: 14, hw: 10 }], [.72, { wy: -20, wp: 80, gx: -.36, gy: .74, gz: .12, lx: .36, lv: -.36, lz: .06, tw: -6, ln: -9, hy: .01, hp: -16, hw: 0 }], [1.5, { gy: .76, ln: -10 }], [1.8, { ...FWD, wy: 0, wp: p ? 6 : 4, gx: -.28, gy: .12, gz: .48, lx: .3, lv: -.3, lz: -.2, tw: 26, hw: -20, hy: -.11, ln: 7, hp: -5 }], [3, { ln: 6 }]]; }, tr: [.4, .75],
    f: [[.42, whoosh(1.5)], [.74, A => { slam(3, 1.2)(A); for (let i = 0; i < 2; i++) FX.ring(A.pos.x, .1 + i * .3, A.pos.z, 1.5 + i * .5, { c: A.L.tint, c2: '#ffd0b0', d: .8, w: .7, y1: .2 }); AIR.lamp(A.pos.x - Math.sin(A.yaw) * 1.6, 2.8, A.pos.z - Math.cos(A.yaw) * 1.6, A.L.tint, 22, 1, 12); SFX.play('charge', .6 * SFX.v(A), .8); }], [1.72, whoosh(2)]], cut: [[0, 'low'], [1.0, 'face'], [1.68, 'full']], mood: [[0, 'grit'], [.7, 'roar'], [1.6, 'glare']],
    tick(f, t, dt) { if (t > .7 && t < 1.5 && rnd() < dt * 34) { const a = rnd() * TAU, r = rand(.9, 1.7); Parts.one(f.pos.x + Math.cos(a) * r, rand(0, .5) + f.pos.y, f.pos.z + Math.sin(a) * r, 0, rand(2, 5), 0, 7, rand(.06, .14), .6, col(f.L.tint), -1, .4); } }
  });
  // ── 말을 달려와 앞발을 치켜세운다 ──
  EN.ride = Object.fromEntries(['pole', 'sword'].map(s => [s, { id: 'ride', d: 3.4, ride: 1, m: null, pre(f) { f.pos.x -= Math.sin(f.yaw) * 15; f.pos.z -= Math.cos(f.yaw) * 15; f.callHorse(1); f.ride.v = 9; f.enR = 0; },
    tick(f, t, dt, I) { const R = f.ride; if (!R) return; if (t < 1.15) { f.ix = Math.sin(f.yaw) * .92; f.iz = Math.cos(f.yaw) * .92; } else { f.ix = f.iz = 0; if (t < 2.25) { R.v = damp(R.v, 0, 9, dt); R.rear = Math.max(R.rear, smooth(1.12, 1.4, t) * smooth(2.3, 1.95, t)); } if (!f.enR) { f.enR = 1; SFX.neigh(f); G.shake(.3); } if (f.enR === 1 && t > 2.15) { f.enR = 2; FX.dust(f.pos.x + Math.sin(f.yaw), f.pos.z + Math.cos(f.yaw), 26, .8, 6); FX.quake(f.pos.x + Math.sin(f.yaw), f.pos.z + Math.cos(f.yaw), 2, f.L.tint, { rocks: 6 }); SFX.slam(1, f); G.shake(.5); } } },
    end(f) { if (f.ride) { f.unhorse(); f.vy = 0; f.pos.y = W.h(f.pos.x, f.pos.z); f.air = 0; } }, cut: [[0, 'charge'], [1.08, 'rear'], [2.3, 'face']], mood: [[0, 'grit'], [1.1, 'roar'], [2.1, 'glare']] }]));
  // ── 천천히 칼을 뽑아 눈앞에 가로 들고, 칼빛이 스친 뒤 옆으로 뿌린다 ──
  add('draw', 'sword', {
    d: 3.1, k: () => [[.001, { ...A0, ...NEAR, wy: 150, wp: -26, gx: .1, gy: -.32, gz: .16, lx: .22, lv: -.34, lz: .1, tw: 22, ln: 5, hy: -.05, hp: 12, hw: -6 }], [.45, { gx: .07 }], [1.2, { wy: 84, wp: 15, gx: -.2, gy: .02, gz: .42, tw: 4, hp: 0, ln: 0, hw: 0 }], [1.72, { wy: 82, gx: -.24, gy: .03, hp: -2 }], [1.94, { wy: -20, wp: 12, gx: -.5, gy: .08, gz: .2, tw: -18, ...FWD, hy: -.1 }], [2.12, { wy: -66, wp: -22, gx: -.52, gy: -.18, gz: .1, tw: -22, ...SLUNG, ln: -2, hp: -7, hw: 14, hy: -.06 }], [3.1, { ln: -3 }]], tr: [1.72, 2.15],
    f: [[.3, clang(.6)], [1.3, A => { const h = A.rig.B[BN.wpR].matrixWorld.elements, c = Math.cos(A.yaw), n = Math.sin(A.yaw); FX.sparks(h[12] + c * .3 + n * .06, h[13] + .08, h[14] - n * .3 + c * .06, 4, '#fff6dc', 1.6, .03); AIR.lamp(h[12] + c * .3 + n * .5, h[13], h[14] - n * .3 + c * .5, '#fff0d0', 2.4, .4, 2); SFX.play('zing', .6 * SFX.v(A), 1.5); }], [1.82, whoosh(1.9)]], cut: [[0, 'hands'], [.8, 'face'], [1.76, 'full'], [2.4, 'hero']], mood: [[0, 0], [1.2, 'glare']]
  });
  // ── 왼손으로 칼날을 훑어 내리고, 칼을 머리 위로 들어 끝을 겨눈다 ──
  add('wipe', 'sword', {
    d: 3, k: () => [[.32, { ...A0, ...WIDE, wy: 80, wp: 8, gx: -.34, gy: .08, gz: .34, lx: -.14, lv: .14, lz: .38, tw: 0, ln: 4, hy: -.07, hp: 16, hw: 8 }], [1.2, { lx: .46, lv: .2, lz: .3, hw: -10 }], [1.4, { hp: -5, hw: 0 }], [1.62, { wy: -40, wp: 40, gx: -.46, gy: .14, gz: .1, lx: .4, lv: -.14, lz: .1, tw: -20 }], [1.9, { wy: -26, wp: 74, gx: -.32, gy: .04, gz: .26, lm: 1, tw: -24, hw: 18, flx: .12, flz: .42, frx: -.2, frz: -.34, frp: 18, hy: -.19, ln: 3 }], [3, { hy: -.2 }]], tr: [1.5, 1.95],
    f: [[.4, clang(.8)], [1.72, whoosh(1.7)], [1.9, A => { FX.dust(A.pos.x, A.pos.z, 12, .6, 3); FX.ring(A.pos.x, .06, A.pos.z, 2, { c: A.L.tint, c2: '#fff', d: .5, w: .5, y1: 0 }); }]], cut: [[0, 'hands'], [1.18, 'face'], [1.66, 'full'], [2.4, 'hero']], mood: [[0, 0], [1.3, 'glare']],
    tick(f, t, dt) { if (t > .36 && t < 1.22 && rnd() < dt * 45) { const k = (t - .36) / .86, [x, z] = f.at(.36, lerp(-.14, .5, k)); FX.sparks(x, f.pos.y + 1.45 * f.rig.h, z, 1, f.L.tint, 1.6, .05); } }
  });
  // ── 칼을 땅에 꽂고 두 손으로 짚은 채 눈을 감고 있다가 고개를 든다 ──
  add('rest', 'sword', {
    d: 2.9, k: EN.h.rest = () => [[.2, { ...A0, ...WIDE, wy: 0, wp: 112, gx: -.1, gy: .66, gz: .16, lx: .08, lv: .6, lz: .18, tw: 0, ln: -8, hy: 0 }], [.4, { wp: -87, gx: -.05, gy: -.26, gz: .38, lx: .06, lv: -.23, lz: .39, ln: 13, hy: -.16, hp: 14 }], [.8, { ln: 1, hy: -.04, gy: -.22, lv: -.19, hp: 18 }], [1.45, { hp: 19 }], [1.85, { hp: -9, ln: -3 }], [2.9, { ln: -4 }]],
    f: [[.24, whoosh(1.2)], [.4, slam(1.8, .9)]], cut: [[0, 'low'], [.95, 'face'], [2.05, 'hero']], mood: [[0, 'grit'], [.6, 'calm'], [1.75, 'glare']]
  });
  // ── 바람처럼 달려와 땅을 긁으며 멈춘다 ──
  add('rush', ['pole', 'sword', 'dual'], {
    d: 2.7, k(s) { const D = s === 'dual'; return [[.001, { ...A0, wy: -158, wp: 8, gx: -.42, gy: -.14, gz: -.1, ...(D ? { ly: 158, lp: 8, lx: .42, lv: -.14, lz: -.1 } : { lx: .3, lv: -.1, lz: -.1 }), tw: -10, ln: 38, hy: -.2, hp: -24, flx: .12, flz: .5, frx: -.13, frz: -.5, frp: 50, fry: .16 }], [.2, { flz: -.45, frz: .5, frp: 0, fry: 0, flp: 46, fly: .16 }], [.4, { flz: .52, fly: 0, flp: -14, frz: -.4, frp: 34, ln: 20, hy: -.32 }], [.8, { flx: .2, flz: .62, frx: -.22, frz: -.42, ln: 6, hy: -.4, hp: -4, tw: -40, hw: 28, wy: -140, wp: 20, ...(D ? { ly: 10, lp: 4, lx: .22, lv: 0, lz: .5 } : { lx: .38, lv: -.3, lz: .3 }) }], [1.3, { hy: -.38 }], [1.75, { ...FWD, hy: -.13, ln: 7, ...(D ? { wy: -40, wp: 14, gx: -.44, gy: -.08, gz: .2, ly: 34, lp: 10, lx: .36, lv: -.1, lz: .34 } : { wy: -84, wp: 20, gx: -.48, gy: -.04, gz: .06, lx: .32, lv: -.34, lz: .06 }), tw: -22, hw: 16 }], [2.7, { ln: 6 }]]; }, m: [[0, .42, 7], [.42, .8, 1.4]], pre(f) { f.pos.x -= Math.sin(f.yaw) * 7.6; f.pos.z -= Math.cos(f.yaw) * 7.6; },
    f: [[.02, A => SFX.dash(A)], [.42, A => { SFX.play('slam', .6 * SFX.v(A), 1.2); G.shake(.35); }], [1.55, whoosh(1.6)]], tick(f, t, dt) { if (t < .85) { FX.dust(f.pos.x, f.pos.z, t < .4 ? 3 : 2, .35, 3); } }, cut: [[0, 'charge'], [.44, 'low'], [1.12, 'face'], [1.85, 'hero']], mood: [[0, 'grit'], [.8, 'smirk'], [1.6, 'glare']], back: 7.6
  });
  // ── 두 무기를 머리 위에서 거듭 부딪쳐 불꽃을 튀긴다 ──
  add('clash', 'dual', {
    d: 3, k: () => { const o = { wy: -76, wp: 40, ly: 76, lp: 40, gx: -.54, gy: .06, gz: .1, lx: .54, lv: .06, lz: .1, ln: -8, hp: -8 }, c = { wy: 34, wp: 58, ly: -34, lp: 58, gx: -.1, gy: .26, gz: .42, lx: .1, lv: .26, lz: .42, ln: 9, hp: 0 }, u = { ...A0, wy: -50, wp: -30, ly: 50, lp: -30, gx: -.42, gy: -.28, gz: .1, lx: .42, lv: -.28, lz: .1, tw: 0, ln: 6, hy: -.07, hp: -8 }; return [[.001, { ...u, ...NEAR }], ...walk(u, 0, 2, .46, 1.5), [1.1, { ...WIDE, ...o, hy: -.06 }], [1.26, { ...c, hy: -.13 }], [1.46, { ...o, hy: -.06 }], [1.62, { ...c, hy: -.15 }], [1.95, { ...o, wp: 16, lp: 16, gx: -.6, lx: .6, gy: .02, lv: .02, ln: -13, hp: -12, hy: -.09 }], [3, { ln: -12 }]]; }, m: [[0, .92, 1.1]],
    f: [...heels(0, 2, .46), ...[1.26, 1.62].map((t, i) => [t, A => { const [x, z] = A.at(.75); FX.sparks(x, A.pos.y + 1.75 * A.rig.h, z, 26 + i * 16, '#ffd08a', 11); FX.sparks(x, A.pos.y + 1.75 * A.rig.h, z, 14, '#fff4dc', 6); AIR.lamp(x + Math.sin(A.yaw) * .5, 1.7, z + Math.cos(A.yaw) * .5, '#ffc070', 13, .3, 6); SFX.play('armor', .9 * SFX.v(A), 1.1 - i * .2); SFX.play('zing', .7 * SFX.v(A), .8 + i * .2); G.shake(.3 + i * .25); }]), [1.92, slam(2, .8)]], cut: [[0, 'full'], [1.05, 'up'], [1.86, 'hero'], [2.4, 'face']], mood: [[0, 'grit'], [1.85, 'roar'], [2.6, 'glare']]
  });
  // ── 두 바퀴 춤추듯 돌아 한 발로 선다 ──
  add('dance', 'dual', {
    d: 3.2, k: () => [[.001, { ...A0, spin: -720, wy: -40, wp: -40, ly: 40, lp: -40, gx: -.36, gy: -.3, gz: .14, lx: .36, lv: -.3, lz: .14, tw: 0, ln: 0, hy: -.03, hp: 8, flx: .08, flz: .04, frx: -.09, frz: -.03 }], [.3, { spin: -640, wy: -74, wp: 8, ly: 74, lp: 14, gx: -.52, gy: .04, gz: .06, lx: .52, lv: .1, lz: .06, hp: -4 }], [.8, { spin: -300, wp: 24, lp: 4, gy: .16, lv: 0, fly: .12, hy: 0 }], [1.35, { spin: -12, wp: 8, lp: 24, gy: 0, lv: .16, fly: .06 }], [1.65, { spin: 0, wy: 24, wp: 18, gx: -.12, gy: .5, gz: .08, ly: 6, lp: -4, lx: .22, lv: .02, lz: .5, tw: -22, ln: -3, hy: .02, fly: .44, flx: .1, flz: .24, flp: 34, frx: -.05, frz: -.02, hw: 16, hp: -3 }], [2.2, { fly: .46 }], [2.55, { ...NEAR, wy: -52, wp: 20, gx: -.42, gy: -.06, gz: .18, ly: 44, lp: -30, lx: .34, lv: -.26, lz: .14, tw: -14, hy: -.05, hw: 10 }], [3.2, { hy: -.05 }]], tr: [.1, 1.7],
    f: [[.2, whoosh(1.4)], [.6, whoosh(1.6)], [1.05, whoosh(1.8)], [1.6, A => { FX.ring(A.pos.x, .06, A.pos.z, 1.7, { c: A.L.tint, c2: '#ffe3f0', d: .7, w: .5, y1: 0 }); SFX.play('zing', .5 * SFX.v(A), 1.6); }]], tick(f, t, dt) { if (t > .1 && t < 1.35 && rnd() < dt * 22) FX.petals(f.pos.x, f.pos.y + .3, f.pos.z, 2, .9, 1.7, f.L.tint, '#ffe3f0'); }, cut: [[0, 'full'], [1.4, 'hero'], [2.3, 'face']], mood: [[0, 0], [1.6, 'smirk']]
  });
  // ── 두 칼을 앞에 모아 예를 갖추고 펼친다 ──
  add('salute', 'dual', {
    d: 3, k: () => { const u = { ...A0, ...NEAR, wy: -34, wp: -56, ly: 34, lp: -56, gx: -.36, gy: -.34, gz: .08, lx: .36, lv: -.34, lz: .08, tw: 0, ln: 0, hy: -.03, hp: -2 }; return [[.001, u], ...walk(u, 0, 1, .5), [.95, { ...NEAR, wy: 42, wp: 52, ly: -42, lp: 52, gx: -.13, gy: .02, gz: .4, lx: .13, lv: .02, lz: .4, hp: 6, tw: 0 }], [1.3, { hp: 18, ln: 10, hy: -.05 }], [1.6, { hp: 16 }], [1.85, { hp: -4, ln: 0 }], [2.1, { ...FWD, wy: -74, wp: 14, ly: 60, lp: 30, gx: -.52, gy: -.02, gz: .12, lx: .46, lv: .06, lz: .24, tw: -18, hw: 12, hy: -.13, ln: 5 }], [3, { ln: 4 }]]; }, m: [[0, .5, .5]], tr: [1.88, 2.2],
    f: [[.47, step(0)], [.92, clang(1.1)], [1.95, whoosh(1.7)], [2.1, A => FX.ring(A.pos.x, .06, A.pos.z, 2, { c: A.L.tint, c2: '#fff', d: .6, w: .6, y1: 0 })]], cut: [[0, 'full'], [.98, 'face'], [1.84, 'hero']], mood: [[0, 0], [1.75, 'glare']]
  });
  // ── 부채를 천천히 저어 바람을 부른다 ──
  add('breeze', 'fan', {
    d: 3.1, k: () => [[.001, { ...A0, ...NEAR, wy: 16, wp: 66, gx: -.12, gy: -.08, gz: .26, ...SLUNG, tw: -8, ln: 0, hy: -.02 }], [.55, { wy: -74, wp: 44, gx: -.44, gy: .06, gz: .16, tw: -30, hw: 14 }], [1.15, { wy: 44, wp: 34, gx: .08, gy: .06, gz: .44, tw: 24, hw: -10, ln: 4 }], [1.6, { wy: -20, wp: 52, gx: -.3, gy: .1, gz: .36, tw: -4, hw: 0, ln: 0 }], [2, { wy: -24, wp: 58, gx: -.3, gy: -.16, gz: .3, tw: -10, hp: -4 }], [3.1, { hp: -5 }]],
    f: [[.7, A => { SFX.play('charge', .4 * SFX.v(A), 1.3); }], [1, A => { FX.ring(A.pos.x, .06, A.pos.z, 1.6, { c: A.L.tint, c2: A.L.tint, d: .8, w: .35, y1: 0 }); }]], tick(f, t, dt) { if (t > .6 && t < 2.4 && rnd() < dt * 40) { const a = rnd() * TAU, r = rand(1.3, 2.6), s = rand(4, 7); Parts.one(f.pos.x + Math.cos(a) * r, f.pos.y + rand(.2, 2.2), f.pos.z + Math.sin(a) * r, -Math.sin(a) * s, rand(.3, 1.2), Math.cos(a) * s, 7, rand(.04, .09), .7, col(f.L.tint), -.2, .5); } }, cut: [[0, 'full'], [1.3, 'up'], [2.05, 'face']], mood: [[0, 0], [1.9, 'smirk']]
  });
  // ── 이리가 돌아보듯, 몸은 그대로 두고 고개만 천천히 돌린다 ──
  add('gaze', 'fan', {
    d: 3.4, k: () => [[.001, { ...A0, ...NEAR, spin: 180, wy: 10, wp: 66, gx: -.14, gy: -.1, gz: .24, ...SLUNG, tw: 0, ln: 1, hy: -.02 }], [.6, { hw: 0 }], [1.5, { hw: 84, tw: 40, hp: -2 }], [2.2, { hw: 86 }], [2.65, { spin: 360, hw: 0, tw: -12, wy: -40, wp: 60, gx: -.36, gy: 0, gz: .26, fly: .04 }], [2.9, { wy: 14, wp: 68, gx: -.12, gy: .02, gz: .28, hp: 2, fly: 0 }], [3.4, { hp: 2 }]],
    f: [[1.3, A => { SFX.play('charge', .4 * SFX.v(A), .6); FX.ring(A.pos.x, .1, A.pos.z, 4, { c: A.L.tint, d: 1.2, y1: .1 }); }], [2.45, whoosh(1.1)]], cut: [[0, 'full'], [.75, 'over'], [2.3, 'hero']], mood: [[0, 'glare'], [1.3, 'smirk'], [2.5, 'glare']]
  });
  // ── 무기를 하늘로 들어 벼락을 부른다 ──
  add('cast', ['fan', 'sword', 'pole'], {
    d: 3.1, k(s) { const f = s === 'fan'; return [[.35, { ...A0, ...WIDE, wy: 0, wp: 80, gx: -.24, gy: -.22, gz: .3, lx: .24, lv: -.2, lz: .3, tw: 0, ln: 14, hy: -.16, hp: 14 }], [.72, { wy: -8, wp: 88, gx: -.36, gy: .48, gz: .14, lx: .48, lv: .3, lz: .14, ln: -9, hy: 0, hp: -20 }], [1.55, { gy: .5, lv: .33, ln: -10 }], [1.8, { ...NEAR, wy: -30, wp: f ? 86 : 84, gx: -.4, gy: -.12, gz: .22, lx: .16, lv: .06, lz: .46, ln: 5, hy: -.09, hp: -2, tw: -12 }], [3.1, { ln: 4 }]]; },
    f: [[.7, A => { SFX.play('charge', .7 * SFX.v(A), .8); }], ...[.8, 1.02, 1.28].map((t, i) => [t, A => { const a = A.yaw + 2.3 + i * .85, x = A.pos.x + Math.sin(a) * 5.4, z = A.pos.z + Math.cos(a) * 5.4; FX.bolt(x + rand(-2, 2), 15, z + rand(-2, 2), x, 0, z, .5, '#ffe07a', .32); FX.quake(x, z, 1.4, A.L.tint, { rocks: 4 }); SFX.thunder(A, .4); G.shake(.3); }]), [1.8, slam(2, .8)]], cut: [[0, 'low'], [1.42, 'hero'], [2.1, 'face']], mood: [[0, 'grit'], [.7, 'roar'], [1.7, 'glare']]
  });
}
// 누가 어떻게 나타나는가: 앞의 것이 그 장수의 대표 등장
const EN_OF = {
  guanyu: 'beard drag', zhangfei: 'laugh leap beckon', lubu: 'ride raise drag', zhaoyun: 'guard ride leap', machao: 'ride guard rush', zhangliao: 'rush beckon ride', jiangwei: 'guard whirl rush', xuchu: 'leap laugh whirl', xiahou: 'wipe rush rest', caocao: 'draw turnback raise', zhouyu: 'draw turnback wipe', lvmeng: 'turnback draw rush', ganning: 'beckon clash leap', diaochan: 'dance', sun: 'dance rush beckon', dianwei: 'clash leap', liubei: 'salute turnback', huangzhong: 'salute rush beckon', zhuge: 'breeze', simayi: 'gaze', zhangjiao: 'cast',
  zhanghe: 'guard whirl', caoren: 'rest leap', weiyan: 'beckon drag', xurong: 'whirl raise', lijue: 'drag laugh', huaxiong: 'beckon laugh', huanggai: 'leap whirl', zhoutai: 'rest rush', sunquan: 'draw raise', dongzhuo: 'laugh', yanliang: 'rest leap', wenchou: 'rush ride', pangde: 'rush rest', madai: 'ride rush', gaoshun: 'whirl drag', lingtong: 'rush guard', taishici: 'guard ride', sunce: 'leap raise', menghuo: 'laugh leap', mulu: 'cast', wutugu: 'leap laugh', shamoke: 'leap beckon', simazhao: 'turnback draw', simashi: 'draw turnback', zhonghui: 'turnback wipe', dengai: 'drag whirl', xuhuang: 'drag whirl', jiling: 'raise drag', luxun: 'wipe turnback', gongsunyuan: 'raise draw', caoshuang: 'laugh draw', zhangbao: 'cast', zhangliang: 'raise whirl', chengong: 'draw turnback', wangyun: 'draw', zhoucang: 'drag leap', guanping: 'rest rush', guanxing: 'drag guard', zhangbaoj: 'whirl leap', xiahouba: 'guard drag', xiahouyuan: 'ride rush', hanxuan: 'draw', zhangxiu: 'guard ride', guanhai: 'beckon laugh', huche: 'beckon clash', chunyu: 'beckon laugh', wuanguo: 'whirl leap', fangyue: 'ride whirl', masu: 'draw wipe', yangyi: 'draw', handang: 'rest', huangzu: 'laugh whirl', murong: 'ride', dongtuna: 'leap', zhangyi: 'guard', wangping: 'rest wipe', guohuai: 'raise guard', caohong: 'rush rest', yujin: 'whirl guard', niujin: 'leap beckon'
};
{
  const POOL = { pole: 'whirl guard drag raise beckon rush leap turnback'.split(' '), sword: 'rest wipe draw beckon rush turnback raise leap'.split(' '), dual: 'clash rush beckon leap'.split(' '), fan: ['breeze'] };
  // 달려오는 길이 막혀 있거나 성 위라면 걸어서 나온다
  const clear = (f, d) => { if (W.cs || W.segs.length && WALL.hit(f.pos.x, f.pos.z, f.pos.x - Math.sin(f.yaw) * d, f.pos.z - Math.cos(f.yaw) * d)) return false; const x = f.pos.x - Math.sin(f.yaw) * d, z = f.pos.z - Math.cos(f.yaw) * d; if (hyp(x, z) > W.R - 1.5) return false; for (let i = 0; i < 5; i++) if (Math.abs(W.up(lerp(f.pos.x, x, i / 4 * 1.2 - .2), lerp(f.pos.z, z, i / 4 * 1.2 - .2)) - W.up(f.pos.x, f.pos.z)) > .6) return false; return !W.cols.some(c => { const dx = c[0] - f.pos.x, dz = c[1] - f.pos.z, u = -(dx * Math.sin(f.yaw) + dz * Math.cos(f.yaw)); return u > -1.5 && u < d + 1 && Math.abs(dx * Math.cos(f.yaw) - dz * Math.sin(f.yaw)) < c[2] + .7; }); };
  EN.pick = (f, solo) => {
    const s = f.L.style, own = (EN_OF[f.id] || '').split(' ').filter(k => EN[k] && EN[k][s]), B = POOL[s] || POOL.sword; let L = own.length ? own : [0, 3, 5].map(q => B[([...f.id].reduce((a, c) => a * 31 + c.charCodeAt(0) >>> 0, 7) + q) % B.length]); if (EN.force) L = [EN.force];
    L = L.filter(k => EN[k][s] && (k === 'ride' ? !f.ride && HORSE.ok && !solo && clear(f, 16) : !EN[k][s].back || !solo && clear(f, EN[k][s].back + .5))); if (!L.length) L = [B.find(k => EN[k][s] && !EN[k][s].back)]; if (solo) return EN[L[0]][s];
    const R = EN.last || (EN.last = []); let k = L.find((q, i) => !R.includes(q) && (i === L.length - 1 || rnd() < .66)) || L.find(q => !R.includes(q)); if (!k && !own.length) k = B.find(q => !R.includes(q) && EN[q][s] && !EN[q][s].back); k = k || L[0]; R.push(k); if (R.length > 3) R.shift(); return EN[k][s];
  };
  // 휘두를 자리를 비운다
  EN.room = f => { for (const s of G.S) { if (!s.on) continue; const dx = s.x - f.pos.x, dz = s.z - f.pos.z, D = hyp(dx, dz); if (D > 5.6) continue; const w = wrapA(Math.atan2(dx, dz) - f.yaw), a = f.yaw + (w < 0 ? -1 : 1) * rand(1.3, 1.85), R = rand(5, 8.5); s.x = f.pos.x + Math.sin(a) * R; s.z = f.pos.z + Math.cos(a) * R; } for (const p of G.pals) { const w = p.side || 1, a = f.yaw + w * 2.1; if (!p.vip && hyp(p.pos.x - f.pos.x, p.pos.z - f.pos.z) < 6) { p.pos.x = f.pos.x + Math.sin(a) * 3.4; p.pos.z = f.pos.z + Math.cos(a) * 3.4; p.yaw = f.yaw; } } };
  // 등 뒤에서 보는 길을 튼다
  EN.lane = f => { const c = Math.cos(f.yaw), n = Math.sin(f.yaw); for (const s of G.S) { if (!s.on) continue; const dx = s.x - f.pos.x, dz = s.z - f.pos.z, b = -(dx * n + dz * c), w = dx * c - dz * n; if (b < -7 || b > 10 || Math.abs(w) > 2.7) continue; const q = (w < 0 ? -1 : 1) * rand(2.8, 5.2) - w; s.x += c * q; s.z -= n * q; } };
  // 장수를 고를 때: 제자리에서 자세만 보여 준다
  const SKIP = { drag: 1.62, beckon: 1.12, clash: .92, salute: .5, gaze: 1.5 };
  EN.show = A => { const s = A.L.style, L = (EN_OF[A.id] || '').split(' ').filter(k => EN[k] && EN[k][s] && !['ride', 'leap', 'rush', 'turnback', 'cast'].includes(k)), k = L[0] || (A.id === 'zhangjiao' ? 'cast' : A.id === 'lvmeng' ? 'draw' : A.id === 'xuchu' ? 'laugh' : null), e = k && EN[k][s]; if (!e) return; A.start(e.m); const q = SKIP[k] || 0; if (q) { A.mt = q; while (A.fi < e.m.f.length && e.m.f[A.fi][0] < q) A.fi++; } A.moods(...e.mood.filter(m => m[0] >= q).map(([t, ...r]) => [t - q, ...r]), [e.d - q, 0]); return e; };
  EN.go = (f, I, e) => { I.en = f.en_ = e; I.ta = 1; e.pre && e.pre(f); f.lx = f.pos.x; f.lz = f.pos.z; if (e.m) f.start(e.m); f.moods(...e.mood, [e.d - .1, 0]); };
  const st = G.stage, br = G.brain;
  G.stage = function (f, d) {
    if (this.net || UI.quiet || f.ride && !f.L) return st.call(this, f, d); const I = this.intro;
    // 먼저 나온 장수의 등장이 끝난 뒤에 다음 장수를 보여 준다
    if (I && I.en && I.f !== f && !isDead(I.f) && I.t < I.d - .1) { FX.after(I.d - I.t + .12, () => { if (this.on && !this.over && !isDead(f) && (f.boss || (f.st === 'free' || f.st === 'move') && hyp(f.pos.x - this.P.pos.x, f.pos.z - this.P.pos.z) > 5)) this.stage(f, d); }); return; }
    const P = this.P.pos; f.yaw = Math.atan2(P.x - f.pos.x, P.z - f.pos.z); if (f.ride) return st.call(this, f, d); const e = EN.pick(f); st.call(this, f, e.d - .06); EN.go(f, this.intro, e);
  };
  G.brain = function (f, dt) {
    const I = this.intro; if (I && I.f === f && I.en) { f.ix = f.iz = 0; f.face = null; f.cb = 0; f.next = null; if (f.ai) f.ai.t = Math.max(f.ai.t, .9); const e = I.en; e.tick && e.tick(f, I.t, dt, I); if (I.t + dt * 2 >= I.d && !I.ed) { I.ed = 1; e.end && e.end(f); } return; }
    // 다른 장면이 끼어들면 등장 동작을 거둔다
    if (f.mv && f.mv.en && f.st === 'move') { const e = f.en_; e && e.end && e.end(f); f.free(); } return br.call(this, f, dt);
  };
}
// 등장 카메라: 동작의 박자에 맞춰 화면을 끊는다
function enterCam(I, shot, dt) {
  const f = I.f, e = I.en, t = I.t, C = e.cut; let i = 0; while (i + 1 < C.length && C[i + 1][0] <= t) i++; const t1 = i + 1 < C.length ? C[i + 1][0] : I.d, u = clamp((t - C[i][0]) / Math.max(.1, t1 - C[i][0])), k = smooth(0, 1, u), n = C[i][1], h = f.rig.h, x = f.pos.x, z = f.pos.z, g = f.pos.y, yy = f.ride ? 0 : Math.max(0, f.P[K.yy]);
  if (I.cx !== i) { I.cx = i; I.hp = null; I.gx = x; I.gz = z; } const cs = camSide(I, x, z, f.yaw, .5, -.1, 3.6, 2.6), sd = cs < -.5 ? -1 : 1, off = cs === 0 || cs === -1 ? 0 : cs - (cs < -.5 ? -1 : 0);
  const at = (a, D, y, ly, fov, s = .42, rz = 0) => shot(x + Math.sin(a) * D, g + y, z + Math.cos(a) * D, x - Math.cos(a) * s, g + ly, z + Math.sin(a) * s, fov, rz * sd), Y = f.yaw + off;
  if (n === 'full') return at(Y + sd * lerp(.52, .36, k), lerp(3.9, 3.35, k) * h, .5, .98 * h, 42, .55, -.02);
  if (n === 'hero') return at(Y + sd * lerp(.4, .54, k), lerp(3, 2.6, k) * h, .38, 1.16 * h, 42, .5, -.05);
  if (n === 'low') return at(Y + sd * lerp(.62, .44, k), lerp(3.5, 3, k) * h, .26, 1.02 * h, 46, .45, .05);
  if (n === 'end') return at(Y + sd * lerp(.7, .56, k), lerp(3.1, 2.75, k) * h, .42, .52 * h, 42, .3, .02);
  if (n === 'up') return at(Y + sd * lerp(.2, .34, k), lerp(2.3, 2, k) * h, .7, 1.42 * h, 44, .34, -.04);
  if (n === 'sky') return at(Y + sd * .4, 4.7 * h, .32, lerp(1.1, .9, k) * h + yy * .62, 54, .4, .05);
  if (n === 'over') { const E = f.rig.B[BN.head].matrixWorld.elements, D = lerp(1.75, 1.5, k) * h, a = f.yaw - lerp(.98, .82, k); return shot(x + Math.sin(a) * D, E[13] + .02, z + Math.cos(a) * D, x - Math.cos(a) * .16, E[13] - .02, z + Math.sin(a) * .16, 34, .02 * sd); }
  if (n === 'foot') { const a = f.yaw + PI - sd * lerp(.62, .8, k), D = 2.7; return shot(x + Math.sin(a) * D, g + .24, z + Math.cos(a) * D, x - Math.sin(f.yaw) * .3, g + lerp(.42, .7, k), z - Math.cos(f.yaw) * .3, 44, .04 * sd); }
  if (n === 'hands') { const a = Y + sd * lerp(.5, .3, k), D = lerp(2.3, 2, k) * h; return at(a, D, 1.2 * h, 1.36 * h, 38, .22, .03); }
  if (n === 'charge') { const L = e.ride ? 15 : 7.6, a = f.yaw + sd * .16; const fx = I.gx + Math.sin(f.yaw) * (L + 3.4), fz = I.gz + Math.cos(f.yaw) * (L + 3.4); return shot(fx + Math.cos(f.yaw) * .9 * sd, g + .5, fz - Math.sin(f.yaw) * .9 * sd, x, g + (e.ride ? 1.5 : 1) * h, z, lerp(34, 44, k), .03 * sd); }
  if (n === 'rear') return at(f.yaw + sd * lerp(.78, .6, k), lerp(5.4, 4.8, k), .42, 1.75, 46, .4, -.05);
  // 쓰러지는 몸을 따라간다: 선 키가 다 들어오게 잡고, 몸이 내려앉는 만큼 내려다본다
  if (n === 'fall' || n === 'stay') {
    const H = f.rig.B[BN.head].matrixWorld.elements, P = f.rig.B[BN.hips].matrixWorld.elements, mx = lerp(P[12], H[12], .5), mz = lerp(P[14], H[14], .5), my = Math.max(.22, lerp(P[13], H[13], .55) - g - .12), r = 1 - Math.exp(-dt * 7); if (!I.fp) I.fp = [mx, my, mz]; else { I.fp[0] += (mx - I.fp[0]) * r; I.fp[1] += (my - I.fp[1]) * r; I.fp[2] += (mz - I.fp[2]) * r; }
    const [X, Y_, Z] = I.fp, a = Y + sd * (n === 'stay' ? lerp(.5, .42, k) : lerp(.92, .74, k)), D = (n === 'stay' ? lerp(3.5, 3.8, k) : lerp(3.7, 3.15, k)) * h, s = .3; return shot(X + Math.sin(a) * D, g + (n === 'stay' ? .5 : .62), Z + Math.cos(a) * D, X - Math.cos(a) * s, g + Y_, Z + Math.sin(a) * s, 42, .015 * sd);
  }
  // 얼굴
  const E = f.rig.B[BN.head].matrixWorld.elements, hx = E[12] + E[4] * .07 + E[8] * .03, hy = E[13] + E[5] * .07, hz = E[14] + E[6] * .07 + E[10] * .03, r = 1 - Math.exp(-dt * 10); if (I.hp) { I.hp[0] += (hx - I.hp[0]) * r; I.hp[1] += (hy - I.hp[1]) * r; I.hp[2] += (hz - I.hp[2]) * r; } else I.hp = [hx, hy, hz];
  const [px, py, pz] = I.hp, b = Y + sd * lerp(.4, .26, k), D = lerp(1.5, 1.26, k) * h; shot(px + Math.sin(b) * D, py - .1, pz + Math.cos(b) * D, px - Math.cos(b) * .2, py - .035, pz + Math.sin(b) * .2, 31, .02 * sd);
}
