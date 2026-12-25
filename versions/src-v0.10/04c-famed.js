// ───────────────────────── 04c. 이름난 적장 열 명: 저마다의 몸과 얼굴 ─────────────────────────
// vo: 목소리를 빌려 쓰는 일반 장수, cape: 망토(없으면 null), xc: 덧다는 장식
const FAMED = {
  dongzhuo: { vo: 'offB', h: 1.13, build: 1.42, cape: { col: '#2c0f2a', trim: '#8a6a2c', ch: '董', ink: '#a8843c', len: 1.3 } },
  zhangjiao: { vo: 'offC', h: 1.07, build: .98, cape: null, xc: (c, d) => { for (const s of [1, -1]) c.push(ribbon(BN.head, .035 * s, HD(d) + .11, -.12, .5, '#a8842c', { w: .024, bk: .18, sp: .9 })); } },
  xuchu: { vo: 'offB', h: 1.13, build: 1.4, cape: null },
  zhanghe: { vo: 'offC', h: 1.06, build: 1.04, cape: { col: '#1a2650', trim: '#a8b0bc', ch: '郃', ink: '#b8c0cc', len: 1.32 } },
  lvmeng: { vo: 'offC', h: 1.06, build: 1.1, cape: null },
  sunquan: { vo: 'offA', h: 1.06, build: 1.08, cape: { col: '#5a1014', trim: '#b8923c', ch: '孫', ink: '#c8a04a', len: 1.32 } },
  jiangwei: { vo: 'offC', h: 1.04, build: 1, cape: { col: '#143a2a', trim: '#9aa6a0', ch: '姜', ink: '#b0bab4', len: 1.32 } },
  weiyan: { vo: 'offB', h: 1.07, build: 1.16, cape: null },
  wenchou: { vo: 'offB', h: 1.1, build: 1.22, cape: { col: '#6a2c10', trim: '#b08a3c', ch: '文', ink: '#c89c48', len: 1.3 } },
  huaxiong: { vo: 'offA', h: 1.12, build: 1.2, cape: null }
};
for (const k in FAMED) { const o = OFFICERS[k], f = FAMED[k]; Object.assign(o, { model: k, vo: f.vo, h: f.h, build: f.build, cape: f.cape, xc: f.xc || null }); delete o.dye; }
