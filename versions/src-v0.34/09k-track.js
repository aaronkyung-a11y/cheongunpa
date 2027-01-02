// ───────────────────────── 09k. 이야기의 갈래: 연의 전편·촉·위·오·군웅 ─────────────────────────
// 장은 CHS 의 자리(번호)로 가리키고, 갈래마다 그 자리들을 때의 순서대로 늘어놓는다
const TRK = { yi: { ko: '연의 전편', han: '演義', c: '#c8a45a' }, shu: { ko: '촉', han: '蜀', c: '#4f9a6c' }, wei: { ko: '위', han: '魏', c: '#6f8fd8' }, wu: { ko: '오', han: '吳', c: '#d06a50' }, qun: { ko: '군웅', han: '群雄', c: '#a884c8' } };
CHS.forEach(c => { const m = SMETA[c.id] || ['shu', c.yr + .9, '']; c.fac = m[0]; c.ord = m[1]; c.link = m[2]; }); const CHI = id => CHS.findIndex(c => c.id === id);
for (const k in TRK) TRK[k].L = CHS.map((c, i) => i).filter(i => k === 'yi' || CHS[i].fac === k).sort((a, b) => CHS[a].ord - CHS[b].ord);
// 전편의 부: [이름, 한자, 시작하는 해]
const PARTS = [['난세', '亂世', 0], ['군웅할거', '群雄割據', 193], ['적벽', '赤壁', 205], ['삼분천하', '三分天下', 210], ['남은 자들', '復讐', 220], ['북벌', '北伐', 227], ['마지막 문', '終章', 235]], PART = c => { let n = 0; PARTS.forEach((p, i) => { if (c.yr >= p[2]) n = i; }); return n; };
const TR = {
  k_: '', get k() { return this.k_ || (this.k_ = TRK[store.get('trk', 'yi')] ? store.get('trk', 'yi') : 'yi'); }, set k(v) { this.k_ = v; store.set('trk', v); },
  L(k = this.k) { return TRK[k].L; }, done: i => !!SV.d.clear[CHS[i].id], n(k = this.k) { return this.L(k).filter(i => this.done(i)).length; },
  // 아직 깨지 않은 첫 장(모두 깼으면 마지막 장)
  first(k = this.k) { const L = this.L(k), i = L.find(i => !this.done(i)); return i ?? L[L.length - 1]; },
  // 열려 있는가: 깬 장, 깬 장의 바로 다음 장, 첫 장
  ok(i, k = this.k) { const L = this.L(k), p = L.indexOf(i); return p >= 0 && (p === 0 || this.done(i) || this.done(L[p - 1])); },
  next(i, k = this.k) { const L = this.L(k), p = L.indexOf(i); return p >= 0 && p < L.length - 1 ? L[p + 1] : null; }, prev(i, k = this.k) { const L = this.L(k), p = L.indexOf(i); return p > 0 ? L[p - 1] : null; },
  no(i, k = this.k) { return this.L(k).indexOf(i) + 1; }, name(i, k = this.k) { if (!this.L(k).includes(i)) k = CHS[i].fac; return k === 'yi' ? `제${this.no(i, k)}장` : `${TRK[k].ko} ${this.no(i, k)}장`; }
};
const CHN = i => TR.name(i);
