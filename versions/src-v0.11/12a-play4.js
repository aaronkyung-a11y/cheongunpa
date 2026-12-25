// ───────────────────────── 12a. 강유·여몽·허저·장각의 표: 말·무기 이름·짝·기술 설명 ─────────────────────────
Object.assign(STEED, { jiangwei: ['#d8d2c4', .15, '녹이마'], lvmeng: ['#4a2f22', .5, '갈색 전마'], xuchu: ['#23262e', .35, '철갑마'], zhangjiao: ['#c9a25a', .7, '황마'] });
Object.assign(WNAME, { jiangwei: ['장창', '녹침창'], lvmeng: ['대도', '백홍도'], xuchu: ['철퇴', '파천추'], zhangjiao: ['목장', '구절장'] });
Object.assign(MATE, { jiangwei: ['zhuge', 'zhaoyun', 'machao', 'huangzhong'], lvmeng: ['zhouyu', 'ganning', 'sun'], xuchu: ['caocao', 'dianwei', 'zhangliao', 'xiahou'], zhangjiao: ['lubu', 'diaochan', 'simayi'] });
MATE.zhuge.splice(1, 0, 'jiangwei'); MATE.caocao.splice(2, 0, 'xuchu'); MATE.dianwei.splice(1, 0, 'xuchu'); MATE.zhouyu.splice(1, 0, 'lvmeng'); MATE.ganning.splice(1, 0, 'lvmeng');
Object.assign(SKD, { jiangwei: ['세 번 뛰어올라 적을 쫓아 내리친다', '아홉 번 휘둘러 아홉 줄기 창바람을 보낸다', '창의 비가 내리고, 다섯 번 꿰뚫은 뒤 땅을 가른다'], lvmeng: ['안개에 숨어 적 사이를 지나 뒤에서 벤다', '때를 멈춘 듯 세 번 가른다', '세 갈래 물결과 화살비, 마지막 다섯 줄기 칼'], xuchu: ['갑옷을 벗어 던져 적을 날리고 힘을 끌어올린다', '적을 모두 끌어당겨 한 번에 내리찍는다', '세 번 찍고 휘돌다 땅을 통째로 부순다'], zhangjiao: ['벼락이 적에서 적으로 열한 번 떨어진다', '황건역사를 부르고 벼락이 따라다닌다', '회오리와 벼락의 하늘이 열린다'] });
