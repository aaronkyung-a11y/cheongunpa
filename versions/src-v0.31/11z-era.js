// ───────────────────────── 11z. 나이 ─────────────────────────
// 제갈량은 스물일곱에 세상에 나왔다. 그 무렵의 싸움에서는 수염 없는 젊은 얼굴로, 북벌 때는 지금의 얼굴로 나온다
const ERA_ = { 중평: 183, 초평: 189, 흥평: 193, 건안: 195, 장무: 220, 건흥: 222, 경초: 236, 가평: 248, 연희: 237, 경요: 257 };
const yearOf = c => { if (c && c.ch != null && CHS[c.ch]) return CHS[c.ch].yr; const S = c && STAGES[c.stage], m = S && /^(\S+) (원|\d+)년/.exec(S.yr || ''); return m && ERA_[m[1]] ? ERA_[m[1]] + (m[2] === '원' ? 1 : +m[2]) : 207; };
const eraSet = yr => { HEROES.zhuge.model = yr < 223 ? 'zhugey' : 'zhuge'; };
{ const pl = G.plan; G.plan = function (c, ...a) { eraSet(yearOf(c)); return pl.call(this, c, ...a); }; } eraSet(207);
