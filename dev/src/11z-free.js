// ───────────────────────── 11z. 자유 전투의 전장 ─────────────────────────
// 이야기에만 나오던 전장도 자유 전투에서 고른다. k 싸우는 방식 · s {편: [적장들, 총대장]} · no 이 방식에서 빼는 지형
const FREE = {
  xuzhou: { k: 'break', s: { shu: ['zhangfei zhaoyun guanyu', 'liubei'], wei: ['yujin caohong lidian', 'caoren'] } },
  wuguan: { k: 'break', s: { shu: ['liaohua zhoucang guanping', 'guanyu'], wei: ['kongxiu hanfu bianxi', 'xiahou'] } },
  bowang: { k: 'war', s: { shu: ['guanyu zhangfei zhaoyun', 'zhuge'], wei: ['lidian yujin caohong', 'xiahou'] } },
  changsha: { k: 'war', s: { cs: ['hanxuan weiyan', 'huangzhong'], han: ['guanping zhoucang liaohua', 'guanyu'] } },
  jiameng: { k: 'war', s: { shu: ['weiyan huangzhong liaohua', 'zhangfei'], liang: ['madai pangde', 'machao'] } },
  dingjun: { k: 'war', s: { shu: ['weiyan zhaoyun liaohua', 'huangzhong'], wei: ['guohuai zhanghe caohong', 'xiahouyuan'] } },
  hanshui: { k: 'hold', s: { shu: ['huangzhong weiyan zhangyi', 'zhaoyun'], wei: ['jiaobing murong xuhuang', 'zhanghe'] } },
  fancheng: { k: 'war', s: { shu: ['guanping zhoucang liaohua', 'guanyu'], wei: ['dongheng dongchao yujin', 'pangde'] } },
  yiling: { k: 'break', s: { shu: ['guanxing zhangbaoj fengxi', 'liubei'], wu: ['handang dingfeng xusheng', 'luxun'] } },
  nanzhong: { k: 'war', s: { shu: ['zhaoyun weiyan wangping', 'zhuge'], man: ['dongtuna mulu wutugu', 'menghuo'] } },
  tianshui: { k: 'war', s: { wei: ['liangxu guohuai daling', 'jiangwei'], shu: ['gaoxiang zhangyi guanxing', 'zhaoyun'] } },
  mumen: { k: 'war', s: { shu: ['weiyan wangping jiangwei', 'zhuge'], wei: ['guohuai daling simashi', 'zhanghe'] } },
  taoxi: { k: 'war', s: { shu: ['xiahouba zhangyi liaohua', 'jiangwei'], wei: ['wangjing chentai huli', 'dengai'] } },
  xingyang: { k: 'blitz', s: { wei: ['xiahou caohong lidian', 'caocao'], dong: ['lijue niufu huaxiong', 'xurong'] } },
  puyang: { k: 'war', s: { wei: ['dianwei xiahou caohong', 'caocao'], lv: ['gaoshun weixuj zhangliao', 'lubu'] } },
  wuchao: { k: 'war', s: { wei: ['xuchu yuejin zhangliao', 'caocao'], yuan: ['suiyuan hanjuzi zhanghe', 'chunyu'] } },
  bailang: { k: 'blitz', s: { wei: ['xuhuang yuejin xuchu', 'zhangliao'], huan: ['louban sufuyan', 'tadun'] } },
  jieting: { k: 'war', s: { wei: ['guohuai daling simashi', 'zhanghe'], shu: ['zhangxiuj lisheng wangping', 'masu'] } },
  wuzhang2: { k: 'blitz', fko: '오장원 추격', s: { wei: ['guohuai simashi simazhao', 'simayi'], shu: ['wuyi yangyi weiyan', 'jiangwei'] } },
  liaodong: { k: 'war', s: { wei: ['simashi guohuai niujin', 'simayi'], yan: ['beiyan yangzuo', 'gongsunyuan'] } },
  gaoping: { k: 'blitz', s: { wei: ['simashi simazhao guohuai', 'simayi'], shuang: ['caoxun caoxi', 'caoshuang'] } },
  yuanmen: { k: 'war', s: { lv: ['zhangliao gaoshun chengong', 'lubu'], shu2: ['leibo chenlan', 'jiling'] } },
  jicheng: { k: 'break', s: { liang: ['madai pangde', 'machao'], wei: ['jiangxu zhaoqu yangfu', 'xiahouyuan'] } },
  jiangdong: { k: 'war', s: { wu: ['huanggai handang zhouyu', 'sunce'], liuyao: ['zhangying fanneng', 'taishici'] } },
  xiakou: { k: 'war', s: { wu: ['lingtong handang zhoutai', 'zhouyu'], liu: ['suofei denglong chenjiu', 'huangzu'] } },
  nanjun: { k: 'war', no: 'mourn', s: { wu: ['lvmeng ganning lingtong', 'zhouyu'], wei: ['niujin chenjiao xuhuang', 'caoren'] } },
  jiangbian: { k: 'war', s: { shu: ['sun liubei', 'zhaoyun'], wu: ['chenwu panzhang jiangqin', 'zhouyu'] } },
  wancheng2: { k: 'war', s: { wu: ['lingtong ganning jiangqin', 'lvmeng'], wei: ['donghe jiaobing zhangliao', 'zhuguang'] } },
  xiaoyao: { k: 'war', no: 'brk', s: { wu: ['lingtong ganning chenwu', 'sunquan'], wei: ['lidian yuejin', 'zhangliao'] } },
  fuchi: { k: 'blitz', s: { wu: ['lingtong zhoutai', 'ganning'], shu: ['fengxi zhangnan', 'shamoke'] } },
  jiange: { k: 'hold', fg: '검각의 문을 지켜라', s: { shu: ['weiyan wangping liaohua', 'jiangwei'], wei: ['huli dengai guohuai', 'zhonghui'] } }
};
const FGOAL = { war: '진 세 곳을 빼앗고 총대장을 쳐라', blitz: '적 본진의 대장기 네 개를 꺾어라', break: '세 겹 포위망을 뚫고 북쪽으로 나아가라', hold: '적의 물결을 막아 내고 총대장을 쳐라' };
for (const [id, F] of Object.entries(FREE)) { const S = STAGES[id]; S.fk = F.k; S.fg = F.fg || FGOAL[F.k]; if (F.fko) S.fko = F.fko; for (const q of S.sides) { const o = F.s[q[0]]; q[3] = o[0].split(' '); q[4] = o[1]; } }
const SKO = id => STAGES[id].fko || STAGES[id].ko, yrOf = S => +(/(\d+)년|원년/.exec(S.yr) || [])[1] || 1;
// 때의 순서로 네 묶음
const ERA4 = [['난세', 'guangzong xingyang hulao changan xuzhou puyang jiangdong yuanmen wancheng xiaopei xiapi'], ['군웅할거', 'baima wuguan wuchao bowang bailang xiakou changban chibi nanjun changsha'], ['삼분천하', 'jiangbian tongguan ruxu jicheng jiameng wancheng2 xiaoyao hefei dingjun hanshui fancheng maicheng yiling fuchi'], ['북벌', 'nanzhong tianshui jieting mumen wuzhang wuzhang2 liaodong gaoping taoxi jiange']].map(([n, l]) => [n, l.split(' ')]);
const eraOf = k => Math.max(0, ERA4.findIndex(e => e[1].includes(k)));
// 성 이름: 공성과 수성
Object.assign(CNAME, { jiange: ['검각', '劍閣'], xuzhou: ['팽성', '彭城'], wuguan: ['형양관', '滎陽關'], bowang: ['신야성', '新野'], changsha: ['장사성', '長沙'], jiameng: ['가맹관', '葭萌關'], dingjun: ['남정성', '南鄭'], hanshui: ['양평관', '陽平關'], fancheng: ['번성', '樊城'], yiling: ['백제성', '白帝城'], nanzhong: ['삼강성', '三江城'], tianshui: ['천수성', '天水'], mumen: ['상규성', '上邽'], taoxi: ['적도성', '狄道'], xingyang: ['사수관', '汜水關'], puyang: ['복양성', '濮陽'], wuchao: ['업성', '鄴城'], bailang: ['유성', '柳城'], jieting: ['열류성', '列柳城'], wuzhang2: ['진창성', '陳倉'], gaoping: ['낙양성', '洛陽'], yuanmen: ['수춘성', '壽春'], jicheng: ['기성', '冀城'], jiangdong: ['말릉성', '秣陵'], xiakou: ['하구성', '夏口'], nanjun: ['강릉성', '江陵'], jiangbian: ['공안성', '公安'], xiaoyao: ['합비 신성', '合肥新城'], fuchi: ['강하성', '江夏'] });
{
  // 내 편: 장수가 속한 나라, 없으면 그 전장의 주인공 편
  const PREF = { 촉: 'shu han liang cs', 위: 'wei', 오: 'wu', 군웅: 'lv dong yuan liang cs' }, OWN = { machao: 'liang', huangzhong: 'cs', jiangwei: null, sun: null }, MY = { 'jiangwei:tianshui': 'wei', 'sun:jiangbian': 'shu', 'zhangliao:yuanmen': 'lv' };
  FSIDE.of = (st, h) => { const ids = STAGES[st].sides.map(s => s[0]); if (STAGES[st].fk === 'hold') return ids[0]; const L = [MY[h + ':' + st], OWN[h], ...PREF[HEROES[h].fac].split(' ')]; return L.find(k => k && ids.includes(k)) || ids[0]; };
}
