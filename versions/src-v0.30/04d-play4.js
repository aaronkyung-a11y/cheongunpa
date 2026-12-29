// ───────────────────────── 04d. 적장이던 네 사람을 고를 수 있게: 강유·여몽·허저·장각 ─────────────────────────
Object.assign(WEAPONS, {
  // 구절장: 아홉 마디 지팡이. 머리에 고리와 노란 부적
  staff(b, w, k) {
    pole(b, w, -.78, 1.02, .015, '#4a3420', k.trim); for (let i = 0; i < 9; i++) b.add(cyl(.021, .021, .022), w, '#8a6a34', { metal: .6, m: TM(0, -.66 + i * .2) }); b.add(sph(.046), w, '#c89a3a', { metal: 1, m: TM(0, 1.06) }); b.add(tor(.1, .011, 8, 22), w, '#d8ac48', { metal: 1, m: TM(0, 1.17) }); b.add(tor(.05, .008, 6, 16), w, '#d8ac48', { metal: 1, m: TM(0, 1.17, 0, 0, PI / 2) }); b.add(spike([0, 1.26, 0], [0, 1.33, 0], [0, 1.42, 0], .018, .002), w, '#d8ac48', { metal: 1 });
    for (const s of [1, -1]) { b.add(tor(.026, .005, 6, 12), w, '#d8ac48', { metal: 1, m: TM(.1 * s, 1.11) }); b.add(shape2([[-.026, 0], [-.026, -.24], [.026, -.24], [.026, 0]], .004, { bev: .001 }), w, '#e6c65a', { m: TM(.1 * s, 1.085) }); b.add(shape2([[-.012, -.05], [-.012, -.19], [.012, -.19], [.012, -.05]], .007, { bev: .001 }), w, '#a02a1c', { m: TM(.1 * s, 1.085) }); }
    return { tip: 1.42, mid: .8, butt: -.78 };
  }
});
const PLAY4 = ['jiangwei', 'lvmeng', 'xuchu', 'zhangjiao'];
{ const X = {
  jiangwei: { zi: '백약', tag: '기린아', tint: '#7dffc0', tint2: '#fff4c8', pole: '#2f4a3c', stat: { hp: 104, atk: 1.08, spd: 1.12 }, desc: '승상의 뜻을 이은 창. 아홉 번 쓰러져도 아홉 번 나아간다' },
  lvmeng: { zi: '자명', tag: '괄목상대', tint: '#ff5a3a', tint2: '#ffe6d0', stat: { hp: 112, atk: 1.1, spd: 1.06 }, desc: '흰옷을 입고 강을 건넌다. 눈을 비비고 다시 보라' },
  xuchu: { zi: '중강', tag: '호치', tint: '#8fb4ff', tint2: '#f2f6ff', stat: { hp: 146, atk: 1.22, spd: .92 }, desc: '갑옷을 벗어 던지고 맨몸으로 싸우는 장사' },
  zhangjiao: { zi: '', tag: '대현량사', wp: 'staff', tint: '#ffd24a', tint2: '#fff6c8', stat: { hp: 98, atk: 1.12, spd: 1.02 }, desc: '벼락을 부르고 황건역사를 일으킨다. 누런 하늘이 선다' }
}; for (const k of PLAY4) { HEROES[k] = { ...OFFICERS[k], ...X[k], model: k, id: k }; delete OFFICERS[k]; } }
HORDER.push(...PLAY4);
