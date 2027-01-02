// ───────────────────────── 04c. 이름난 적장 열네 명: 저마다의 몸과 얼굴 ─────────────────────────
// vo: 목소리를 빌려 쓰는 일반 장수, cape: 망토(없으면 null), xc: 덧다는 장식
const FAMED = {
  dongzhuo: { vo: 'offB', h: 1.13, build: 1.42, cape: { col: '#2c0f2a', trim: '#8a6a2c', ch: '董', ink: '#a8843c', len: 1.3 } },
  zhangjiao: { vo: 'offC', h: 1.07, build: .98, cape: null, xc: (c, d) => { const y = HD(d); for (const s of [1, -1]) c.push({ bone: BN.head, pts: [[.028, .1, -.086], [.036, .03, -.138], [.044, -.07, -.166], [.054, -.18, -.18], [.062, -.29, -.186], [.068, -.4, -.188]].map(([a, b, e]) => [a * s, y + b, e]), r: [.016, .024, .026, .027, .028, .016], flat: .14, col: '#a8842c', stiff: 1.6 }); } },
  xuchu: { vo: 'offB', h: 1.13, build: 1.4, cape: null },
  zhanghe: { vo: 'offC', h: 1.06, build: 1.04, cape: { col: '#1a2650', trim: '#a8b0bc', ch: '郃', ink: '#b8c0cc', len: 1.32 } },
  lvmeng: { vo: 'offC', h: 1.06, build: 1.1, cape: null },
  sunquan: { vo: 'offA', h: 1.06, build: 1.08, cape: { col: '#5a1014', trim: '#b8923c', ch: '孫', ink: '#c8a04a', len: 1.32 } },
  jiangwei: { vo: 'offC', h: 1.04, build: 1, cape: { col: '#143a2a', trim: '#9aa6a0', ch: '姜', ink: '#b0bab4', len: 1.32 } },
  weiyan: { vo: 'offB', h: 1.07, build: 1.16, cape: null },
  wenchou: { vo: 'offB', h: 1.1, build: 1.22, cape: { col: '#6a2c10', trim: '#b08a3c', ch: '文', ink: '#c89c48', len: 1.3 } },
  huaxiong: { vo: 'offA', h: 1.12, build: 1.2, cape: null },
  yanliang: { vo: 'offA', h: 1.1, build: 1.22, cape: { col: '#4a0c10', trim: '#b08a3c', ch: '顔', ink: '#c89c48', len: 1.3 } },
  caoren: { vo: 'offA', h: 1.07, build: 1.22, cape: { col: '#141c38', trim: '#7a8296', ch: '仁', ink: '#98a2b8', len: 1.3 } },
  pangde: { vo: 'offB', h: 1.07, build: 1.16, cape: { col: '#b4b0a6', trim: '#5c5a54', ch: '龐', ink: '#3a3834', len: 1.3 } },
  zhoutai: { vo: 'offB', h: 1.08, build: 1.08, cape: null }
};
for (const k in FAMED) { const o = OFFICERS[k], f = FAMED[k]; Object.assign(o, { model: k, vo: f.vo, h: f.h, build: f.build, cape: f.cape, xc: f.xc || null }); delete o.dye; }
// ── 초선·손상향의 새 모습: 움직이는 머리채와 비단 띠 ──
const lock = (x, y, z, len, w, col, o = {}) => ({ bone: BN.head, pts: Array.from({ length: 6 }, (_, i) => { const t = i / 5; return [x + (o.sx || 0) * t, y - t * len, z - t * (o.bk ?? .1)]; }), r: [w * .75, w, w * .96, w * .8, w * .52, .002], back: 1, flat: o.fl || .5, col, stiff: o.st ?? 2.6 });
HEROES.sun.xc = (c, d) => { const y = HD(d), hang = (x, sx, len, w, col, st, z = 0) => ({ ...lock(x, y, 0, len, w, col, { st, fl: .55 }), rr: .1, r: [w * .6, w, w, w * .82, w * .55, .002], pts: [[.055, -.055], [-.02, -.085], [-.13, -.115], [-.26, -.135], [-.42, -.15], [-.58, -.155]].map(([b, e], i) => [x + sx * i / 5, y + b * len / .56, e + z]) }); c.push(hang(.05, -.01, .62, .036, '#4a372d', 2.6), hang(.03, -.03, .52, .027, '#3e2e26', 2.2, .006), hang(.072, .026, .55, .028, '#523e33', 2.2, .004)); for (const s of [1, -1]) c.push(ribbon(BN.head, .03 + .016 * s, y + .17, -.055, .5, '#a01a1c', { w: .013, bk: .24, sp: 1.2 })); };
HEROES.diaochan.xc = (c, d) => { const y = HD(d), k = d.sx / .172, Y = d.hy + d.sp + d.ch + d.sy; const hang = (x, sx, len, w, col, st) => ({ ...lock(x, y, 0, len, w, col, { st, fl: .5 }), rr: .1, pts: [[.02, -.03], [-.06, -.072], [-.16, -.1], [-.28, -.118], [-.42, -.13], [-.56, -.136]].map(([b, e], i) => [x + sx * i / 5, y + b * len / .56, e]) }); c.push(hang(0, 0, .6, .034, '#17110f', 3)); for (const s of [1, -1]) { c.push(hang(.03 * s, .022 * s, .52, .027, '#1b1412', 2.6)); c.push({ bone: BN.chest, pts: [[.15, -.02, -.1], [.24, -.06, -.22], [.31, -.2, -.34], [.35, -.38, -.42], [.38, -.56, -.48], [.4, -.74, -.52], [.41, -.92, -.54], [.42, -1.04, -.55]].map(([a, b, e]) => [a * k * s, Y + b, e * .9]), r: [.02, .042, .052, .056, .054, .05, .045, .026], flat: .1, col: '#b8283c', stiff: 1.4 }); } };
