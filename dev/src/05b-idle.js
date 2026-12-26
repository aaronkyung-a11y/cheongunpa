// ───────────────────────── 05b. 서 있는 자세 ─────────────────────────
// 싸움이 없을 때의 자세(장수마다). 관우는 언월도를 세워 짚고 수염을 쓸고, 장비와 장료는 창과 칼을 어깨에 걸친다. 날이 땅을 보면 거꾸로 든 것처럼 보이므로 긴 무기는 날을 위로 둔다.
const IDLE = {
  guanyu: { hy: -.02, tw: -12, ln: -2, wy: -36, wp: 80, gx: -.47, gy: .02, gz: .1, lm: 0, sl: 0, lx: .05, lv: -.04, lz: .29, flx: .13, flz: .1, frx: -.17, frz: -.1, frp: 0, hw: 4, hp: -6 },
  zhangfei: { hy: -.07, tw: -8, ln: -3, wy: 166, wp: 27, gx: -.27, gy: .1, gz: .2, lm: 0, sl: 0, lx: .3, lv: -.36, lz: .03, flx: .22, flz: .08, frx: -.23, frz: -.08, frp: 0, hw: 2, hp: -7 },
  lubu: { hy: -.02, tw: -16, ln: -4, wy: -30, wp: 80, gx: -.46, gy: .04, gz: .16, lm: 0, sl: 0, lx: .27, lv: -.38, lz: -.02, flx: .16, flz: .08, frx: -.17, frz: -.1, frp: 0, hw: 8, hp: -9 },
  zhaoyun: { hy: -.04, tw: -20, ln: 0, wy: -62, wp: 70, gx: -.46, gy: -.02, gz: .12, lm: 0, sl: 0, lx: .24, lv: -.3, lz: .16, flx: .13, flz: .18, frx: -.17, frz: -.16, frp: 0, hw: 10 },
  machao: { hy: -.04, tw: -18, ln: -2, wy: -20, wp: 78, gx: -.44, gy: 0, gz: .14, lm: 0, sl: 0, lx: .26, lv: -.36, lz: .04, flx: .14, flz: .14, frx: -.17, frz: -.12, frp: 0, hw: 6, hp: -5 },
  zhangliao: { hy: -.05, tw: -14, ln: -1, wy: -152, wp: 40, gx: -.32, gy: .04, gz: .18, lm: 0, sl: 0, lx: .27, lv: -.32, lz: .1, flx: .14, flz: .16, frx: -.18, frz: -.16, frp: 0, hw: 8 },
  jiangwei: { hy: -.04, tw: -20, ln: 1, wy: -24, wp: 82, gx: -.4, gy: 0, gz: .18, lm: 0, sl: 0, lx: .25, lv: -.32, lz: .12, flx: .13, flz: .17, frx: -.17, frz: -.15, frp: 0, hw: 9, hp: -3 },
  xuchu: { hy: -.06, tw: -8, ln: -2, wy: -146, wp: 34, gx: -.36, gy: .06, gz: .2, lm: 0, sl: 0, lx: .34, lv: -.34, lz: .06, flx: .23, flz: .08, frx: -.24, frz: -.08, frp: 0, hw: 2, hp: -4 },
  lvmeng: { hy: -.03, tw: -18, ln: -1, wy: -34, wp: -48, gx: -.37, gy: -.32, gz: .1, lm: 0, lx: .18, lv: -.22, lz: -.18, flx: .15, flz: .13, frx: -.18, frz: -.12, frp: 0, hw: 9, hp: -4 },
  zhangjiao: { hy: -.02, tw: -12, ln: 1, wy: -30, wp: 86, gx: -.32, gy: -.12, gz: .24, lm: 0, lx: .1, lv: -.06, lz: .28, flx: .12, flz: .08, frx: -.14, frz: -.09, frp: 0, hw: 4, hp: -4 },
  liubei: { hy: -.03, tw: -14, ln: 0, wy: -34, wp: -52, gx: -.36, gy: -.34, gz: .08, ly: 34, lp: -52, lx: .36, lv: -.34, lz: .08, flx: .15, flz: .12, frx: -.17, frz: -.12, frp: 0, hw: 6, hp: -3 },
  caocao: { hy: -.02, tw: -14, ln: -3, wy: -28, wp: -52, gx: -.37, gy: -.32, gz: .06, lm: 0, lx: .16, lv: -.2, lz: -.2, flx: .14, flz: .1, frx: -.17, frz: -.1, frp: 0, hw: 6, hp: -7 },
  zhouyu: { hy: -.03, tw: -20, ln: -1, wy: -40, wp: -44, gx: -.38, gy: -.3, gz: .08, lm: 0, lx: .27, lv: -.34, lz: .02, flx: .13, flz: .16, frx: -.17, frz: -.14, frp: 0, hw: 10, hp: -4 },
  simayi: { hy: -.02, tw: -12, ln: 1, wy: -64, wp: 40, gx: -.3, gy: -.24, gz: .2, lm: 0, lx: .12, lv: -.26, lz: -.18, flx: .12, flz: .08, frx: -.14, frz: -.09, frp: 0, hw: 4, hp: 3 }
};
// 적장: 무기를 세워 짚고 상대를 노려본다
const OIDLE = { pole: { hy: -.03, tw: -18, ln: -2, wy: -24, wp: 80, gx: -.44, gy: -.02, gz: .16, lm: 0, sl: 0, lx: .28, lv: -.36, lz: .02, flx: .16, flz: .12, frx: -.18, frz: -.1, frp: 0, hw: 8, hp: -4 }, sword: { hy: -.04, tw: -20, ln: 0, wy: -36, wp: -46, gx: -.36, gy: -.32, gz: .1, lm: 0, lx: .27, lv: -.36, lz: .02, flx: .15, flz: .14, frx: -.18, frz: -.12, frp: 0, hw: 10, hp: -4 } };
for (const k in IDLE) HEROES[k].idleP = mkPose(IDLE[k], STY[HEROES[k].style].P); for (const k in OFFICERS) { const o = OFFICERS[k], s = o.style; if (OIDLE[s] && !o.wp2) o.idleP = mkPose(OIDLE[s], STY[s].P); }
