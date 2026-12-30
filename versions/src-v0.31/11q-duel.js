// ───────────────────────── 11q. 이름난 적장과의 결전 ─────────────────────────
// 체력 62%에서 병사들이 둘러서 판이 벌어지고, 30%에서 마지막 고비에 든다. 장수마다 다른 기술 무늬를 쓴다
const DUN = { // 무늬마다의 기본 이름
  dash: ['질풍연격', '疾風'], cross: ['십자참', '十字'], fan: ['연환참격', '斬波'], chase: ['추격', '追擊'], grid: ['천라지망', '天羅'], pulse: ['지진', '震地'], behind: ['그림자 베기', '影斬'], cav: ['철기돌격', '鐵騎'], snipe: ['연사', '連射']
};
const DUP = {}; for (const q of `lubu:dash,3,적토난무 赤兎亂舞/snipe,3,원문연사 轅門連射>pulse,3,방천진동 方天震/dash,5,적토난무 赤兎亂舞
guanyu:fan,2,청룡참파 靑龍斬波/cross,2,청룡십자 靑龍十字>fan,3,청룡참파 靑龍斬波/cross,3,청룡십자 靑龍十字
zhangfei:pulse,3,연쇄 호통 連喝/dash,2,사모돌진 蛇矛>pulse,5,연쇄 호통 連喝/dash,3,사모돌진 蛇矛
zhaoyun:dash,4,칠진 七進/cross,2,은룡창무 銀龍>dash,7,칠진칠출 七進七出/cross,3,은룡창무 銀龍
zhuge:grid,2,팔진천화 八陣天火 f/chase,4,동남풍화 東南風火 f>grid,3,팔진천화 八陣天火 f/chase,6,칠성낙화 七星落火 f
xiahou:pulse,3,독안지진 獨眼震地/dash,3,맹호질주 猛虎>dash,5,맹호질주 猛虎/pulse,4,독안지진 獨眼震地
ganning:behind,3,백기야습 百騎夜襲/snipe,3,금범연노 錦帆連弩>behind,4,백기야습 百騎夜襲/fan,3,물결베기 破浪
diaochan:behind,3,월영무 月影舞/fan,2,낙화난무 落花>behind,4,월영무 月影舞/grid,2,경국의 꽃비 傾國
sun:snipe,4,연환시 連環矢/chase,4,불화살 火矢 f>snipe,6,연환시 連環矢/grid,2,강동화우 江東火雨 f
machao:cav,2,서량철기 西凉鐵騎/dash,3,섬전창 閃電槍>cav,3,서량철기 西凉鐵騎/dash,5,섬전창 閃電槍
zhangliao:cav,2,팔백결사 八百決死/dash,3,요래래 遼來來>cav,3,팔백결사 八百決死/dash,5,요래래 遼來來
dianwei:pulse,3,악래진동 惡來/snipe,3,비극투척 飛戟>pulse,5,악래진동 惡來/dash,3,쌍극돌진 雙戟
liubei:fan,2,쌍룡검파 雙龍劍/cross,2,자웅일대 雌雄>fan,3,쌍룡검파 雙龍劍/cross,3,자웅일대 雌雄
caocao:cav,2,호표기 虎豹騎/fan,2,의천검기 倚天>cav,3,호표기 虎豹騎/cross,3,천하포무 天下布武
huangzhong:snipe,4,백보천양 百步穿楊/chase,4,낙일궁 落日>snipe,6,백보천양 百步穿楊/grid,2,노익장 화살비 老當益壯
zhouyu:chase,4,화공 火攻 f/grid,2,적벽화해 赤壁火海 f>grid,3,적벽화해 赤壁火海 f/chase,6,화공 火攻 f
simayi:grid,2,천랑뢰 天狼雷 b/chase,4,낙뢰추 落雷 b>grid,3,천랑뢰 天狼雷 b/chase,6,낙뢰추 落雷 b
jiangwei:dash,3,기린창 麒麟槍/fan,2,구벌창파 九伐>dash,5,기린창 麒麟槍/cross,3,담대창진 膽大
lvmeng:behind,3,백의기습 白衣奇襲/dash,3,괄목일섬 刮目>behind,4,백의기습 白衣奇襲/dash,5,괄목일섬 刮目
xuchu:pulse,3,호치진동 虎癡/dash,2,나의돌격 裸衣>pulse,5,호치진동 虎癡/dash,3,나의돌격 裸衣
zhangjiao:chase,4,태평뇌법 太平雷 b/grid,2,황천뇌진 黃天雷陣 b>grid,3,황천뇌진 黃天雷陣 b/chase,6,태평뇌법 太平雷 b
dongzhuo:pulse,3,폭군의 발구름 暴君/cav,2,서량기병 西凉騎>pulse,4,폭군의 발구름 暴君/cav,3,서량기병 西凉騎
zhanghe:behind,3,교변 巧變/dash,3,변환창 變幻>behind,4,교변 巧變/cross,3,천변만화 千變
sunquan:snipe,3,사호 射虎/fan,2,자염검파 紫髥>snipe,5,사호 射虎/cross,3,강동검진 江東劍陣
weiyan:dash,3,반골참 反骨/pulse,3,광란 狂亂>dash,5,반골참 反骨/pulse,4,광란 狂亂
wenchou:dash,3,하북창 河北槍/cav,2,추격기병 追騎>dash,5,하북창 河北槍/cav,3,추격기병 追騎
huaxiong:fan,2,관문참 關門斬/pulse,3,대도진동 大刀>fan,3,관문참 關門斬/pulse,4,대도진동 大刀
yanliang:cross,2,하북선풍 河北旋風/dash,3,돌파 突破>cross,3,하북선풍 河北旋風/dash,4,돌파 突破
caoren:pulse,3,철벽진동 鐵壁/fan,2,성벽베기 城斬>pulse,4,철벽진동 鐵壁/cross,3,철벽팔방 八方
pangde:dash,3,백마참 白馬斬/cross,2,대관도 擡棺>dash,5,백마참 白馬斬/cross,3,대관도 擡棺
zhoutai:pulse,3,혈전 血戰/behind,3,불굴 不屈>pulse,4,혈전 血戰/dash,4,혈로 血路
huche:pulse,3,신력 神力/dash,2,돌격 突擊>pulse,4,신력 神力/dash,3,돌격 突擊
gaoshun:cav,2,함진영 陷陣營/fan,2,방패베기 盾斬>cav,3,함진영 陷陣營/cross,3,함진필살 必殺
zhonghui:fan,2,비검 飛劍/cav,2,십만대군 十萬>fan,3,비검 飛劍/cross,3,야심의 검 野心
menghuo:pulse,3,만왕진동 蠻王/dash,2,들소돌진 野牛>pulse,4,만왕진동 蠻王/cross,2,남만선풍 南蠻
luxun:grid,2,화소연영 火燒連營 f/chase,4,유성화 流星火 f>grid,3,화소연영 火燒連營 f/chase,6,유성화 流星火 f
dengai:behind,3,음평기습 陰平奇襲/pulse,2,산사태 山崩>behind,4,음평기습 陰平奇襲/dash,4,등산돌격 登山
hanxuan:snipe,3,태수의 쇠뇌 太守弩/fan,2,의심의 칼 疑刀>snipe,4,태수의 쇠뇌 太守弩/cav,2,장사 기병 長沙騎
xuhuang:fan,2,백염부 白焰斧/pulse,3,장구직입 長驅直入>fan,3,백염부 白焰斧/dash,4,장구직입 長驅直入
xurong:cav,2,서량 추격대 西凉騎/fan,2,매복의 칼 伏刀>cav,3,서량 추격대 西凉騎/dash,3,몰이창 逐鹿
chunyu:pulse,3,취한 발구름 醉步/fan,2,술기운 醉刀>pulse,4,취한 발구름 醉步/dash,3,비틀거리는 돌진 狂奔
tadun:cav,2,초원의 철기 鐵騎/dash,3,초원의 바람 朔風>cav,3,초원의 철기 鐵騎/fan,3,선우의 칼 單于刀
masu:snipe,3,고지의 화살 居高/cav,2,산을 내려오는 기세 破竹>snipe,5,고지의 화살 居高/dash,3,파죽지세 破竹
gongsunyuan:fan,2,연왕의 검 燕王/cav,2,요동 철기 遼騎>fan,3,연왕의 검 燕王/pulse,3,최후의 발악 困獸
caoshuang:cav,2,금군 돌격 禁軍/fan,2,대장군검 大將軍>cav,3,금군 돌격 禁軍/snipe,4,금군의 쇠뇌 禁弩
jiling:cross,2,삼첨도 회전 三尖刀/pulse,3,오십 근 五十斤>cross,3,삼첨도 회전 三尖刀/dash,3,산동 돌진 山東
lijue:cav,2,비웅군 飛熊/pulse,2,태사의 복수 復讐>cav,3,비웅군 飛熊/dash,3,약탈 掠奪
xiahouyuan:dash,3,천리 급습 千里/behind,2,번개 기습 急襲>dash,5,천리 급습 千里/behind,4,번개 기습 急襲
taishici:snipe,4,백발백중 百中/dash,2,쌍극창 雙戟>snipe,6,백발백중 百中/dash,4,신정의 결투 神亭
huangzu:snipe,3,천 개의 쇠뇌 千弩/fan,2,강하의 칼 江夏>snipe,5,천 개의 쇠뇌 千弩/pulse,3,늙은 여우 老狐
zhuguang:fan,2,태수검 太守/snipe,3,성벽의 쇠뇌 城弩>fan,3,태수검 太守/cav,2,마지막 수비 死守
shamoke:pulse,3,철질려골타 鐵蒺藜/snipe,3,독화살 毒箭>pulse,4,철질려골타 鐵蒺藜/snipe,5,독화살 毒箭`.split('\n')) { const [id, b] = q.split(':'); DUP[id] = b.split('>').map(p => p.split('/').map(s => { const [k, n, r] = s.split(','), w = r.split(' '), e = /^[fb]$/.test(w[w.length - 1]) ? w.pop() : '', han = w.pop(); return { k, n: +n, name: w.join(' '), han, e }; })); }
const DU = {
  R: 11.5, floor: f => f.maxhp * [0, .62, .3, 0][f.dsg] + (f.dsg === 3 ? .5 : 0),
  // 총대장으로 나온 이름난 장수에게 결전을 건다
  mark(f) { if (!f.boss || !DUP[f.id] || G.kind === 'rush' || G.guest) return; f.du6 = 1; f.dsg = 1; f.duT = 0; f.maxhp = f.hp = f.maxhp * (G.en ? 1.15 : 1.45); f.ai.pt = 9; this.load(f.id); },
  load(id) { const L = LINE6[id]; L && VO.load(L[0]); },
  say(f, i) { const L = LINE6[f.id]; if (!L) { VO.foe(f, i ? 4 : 0); return; } const d = (VOX[L[0]] || [])[L[1] + i]; UI.line(f.L.ko, L[2 + i * 2], (d ? d[1] : 2) + .7, L[3 + i * 2], f.L.tint); VO.clip(L[0], L[1] + i, { rev: .5 }); },
  // 체력 고비에 닿으면 멈추어 세우고 다음 단계로
  gate(f, dir) { if (f.dsg > 2 && G.cp && G.cp.trc && f.boss) { f.hp = this.floor(f); G.truce(f); return true; } if (f.dsg < 3) { f.hp = this.floor(f); this.phase(f, f.dsg + 1); return true; } if (G.net || G.en || G.fin || window.__NOFIN) return false; f.hp = 1; this.fin(f, dir); return true; },
  clear(f) { f.duT = (f.duT || 0) + 1; f.du = 0; f.ai && (f.ai.pend = null); f.tele = 0; f.op = f.gd = f.opN = 0; f.rk = (f.rk || 0) + 1; f.vis6 && this.appear(f); },
  phase(f, n) {
    f.dsg = n; this.clear(f); f.free(); f.inv = 2; f.pArm = 2.5; f.poise = f.pmax; f.jug = 0; f.ai.t = 1.2; f.ai.pt = n > 2 ? .3 : .5; f.ai.p1 = 1; f.ai.sp = rand(6, 9); const P = G.P; if (G.net && !G.guest) G.pEv(['du', f.nid, n]); this.show6(f, n); if (n === 2 && !G.en && !['escort'].includes(G.kind)) this.arena(f); if (!window.__NOCINE && !G.en) { G.turn(f, n); f.ai.t = Math.max(f.ai.t, n > 2 ? 3.1 : 2.3); if (G.net) f.inv = Math.max(f.inv, n > 2 ? 2.6 : 2); }
    for (const s of G.S) if (s.on && s.hp > 0 && hyp(s.x - f.pos.x, s.z - f.pos.z) < 8) { const a = Math.atan2(s.x - f.pos.x, s.z - f.pos.z); s.vx = Math.sin(a) * 13; s.vz = Math.cos(a) * 13; if (s.st !== 'air' && s.st !== 'down') { s.st = 'stag'; s.t = .8; } }
    const d = hyp(P.pos.x - f.pos.x, P.pos.z - f.pos.z); if (d < 6 && P.st !== 'dead') { const a = Math.atan2(P.pos.x - f.pos.x, P.pos.z - f.pos.z); P.free(); P.kx = Math.sin(a) * 13; P.kz = Math.cos(a) * 13; P.inv = Math.max(P.inv, 1); }
  },
  show6(f, n) { f.dsg = n; const p = f.pos; UI.big(n > 2 ? `${f.L.ko}, 마지막 고비` : `${f.L.ko}${josa(f.L.ko) === '을' ? '과' : '와'}의 결전`, n > 2 ? '死鬪' : '決戰', 1); this.say(f, n - 2); SFX.gong(1.1); SFX.boom(1.1); SFX.drum(1); SFX.drum(1, .22); SFX.drum(1, .44); G.shake(1); const cin = !G.net && !window.__NOCINE && !G.en; if (!cin) { FX.quake(p.x, p.z, 6, f.L.tint, { rocks: 18 }); for (let i = 0; i < 3; i++) FX.after(i * .14, () => FX.ring(p.x, .35 + p.y, p.z, 9 + i * 4, { c: n > 2 ? '#c01a10' : f.L.tint, c2: '#ffe0b0', d: .7, y1: 1.6, w: 1.5 })); FX.dust(p.x, p.z, 40, 1.5, 9); } $('#boss').classList.add('du'); },
  // ── 병사들이 둘러선 판 ──
  arena(f) {
    const P = G.P, R = this.R, mx = Math.max(6, W.R - R - 6); let x = (P.pos.x + f.pos.x) / 2, z = (P.pos.z + f.pos.z) / 2; const d = hyp(x, z); if (d > mx) { x *= mx / d; z *= mx / d; } if (W.bx) x = clamp(x, -Math.max(0, W.bx - R), Math.max(0, W.bx - R)); if (W.gates.length) for (const g of W.gates) if (!g.open && z < g.z + R + 3 && z > g.z - R) z = g.z + R + 3;
    G.talk_ && G.talk_('duel', f); G.duR = { x, z, R, t: 0, f, yb: Math.atan2(f.pos.x - x, f.pos.z - z), n: [0, 0], bt: 0 }; READ.sq = null; READ.tT = 99; G.arrows.length = 0; for (const s of G.S) { s.arI = null; s.ord = null; s.sh = 0; } if (G.net && !G.guest) G.pEv(['ar', f.nid, f2(x), f2(z), f2(G.duR.yb)]);
  },
  end() { G.duR = null; for (const s of G.S) s.arI = null; READ.tT = rand(8, 14); $('#boss').classList.remove('du'); },
  bound(p) { const q = G.duR; if (!q) return; const f = q.f; if (p !== G.P.pos && p !== f.pos && !(G.net && p === G.net.R.pos)) return; const dx = p.x - q.x, dz = p.z - q.z, d = hyp(dx, dz), R = q.R - .7; if (d > R) { const k = d > R + 6 ? .12 : 1; p.x = q.x + dx / d * lerp(d, R, k); p.z = q.z + dz / d * lerp(d, R, k); } },
  crowd(s, d) {
    const q = G.duR; if (!q || s.esc && 0) return false; const t = s.team ? 1 : 0; if (s.arI == null) { if (hyp(s.x - q.x, s.z - q.z) > 46) return false; s.arI = q.n[t]++; s.atk = 0; s.tg = null; s.cs = 0; } const cav = s.k === 'cav', per = 19, row = s.arI / per | 0, i = s.arI % per, R = q.R + .9 + row * 1.5 + (cav ? 3 : 0), a = (t ? q.yb : q.yb + PI) + ((i + (row % 2) * .5) / per - .5) * PI * 1.0, x = q.x + Math.sin(a) * R, z = q.z + Math.cos(a) * R, dx = x - s.x, dz = z - s.z, D = hyp(dx, dz);
    let vx = 0, vz = 0; const cx = s.x - q.x, cz = s.z - q.z, c = hyp(cx, cz) || 1; if (c < q.R + .3) { vx = cx / c * 9; vz = cz / c * 9; } else if (D > .25) { const v = Math.min(D * 3, 7.5); vx = dx / D * v; vz = dz / D * v; const nx = s.x + vx * d - q.x, nz = s.z + vz * d - q.z; if (hyp(nx, nz) < q.R + .3) { const w = wrapA(a - Math.atan2(cx, cz)) > 0 ? 1 : -1; vx = cz / c * w * v; vz = -cx / c * w * v; } }
    s.x += vx * d; s.z += vz * d; const v = hyp(vx, vz); s.yaw = dampA(s.yaw, v > 1.5 ? Math.atan2(vx, vz) : Math.atan2(q.x - s.x, q.z - s.z), 9, d); s.wa = damp(s.wa, clamp(v / 3.4), 9, d); s.ph += d * (v > .3 ? 3 + v * 2.1 : 0); const b = Math.max(0, 1 - q.bt * 4.5); s.lean = damp(s.lean, v > 1 ? 0 : -.1 * b + .05, 14, d); s.atk = 0; if (cav) { s.v = v; s.re = Math.max(0, (s.re || 0) - d * 1.7); } return true;
  },
  tick(dt, raw) {
    const q = G.duR; if (q) { q.t += dt; const f = q.f; if (isDead(f) || !G.foes.includes(f)) { this.end(); return; } q.bt += dt; const T = f.dsg > 2 ? .62 : .88; if (q.bt > T) { q.bt = 0; SFX.play('taiko', f.dsg > 2 ? .42 : .3, f.dsg > 2 ? .84 : .72, { gap: .1 }); } }
    if (!(G.over > 1)) for (const f of G.foes) if (f.du6 && f.dsg > 1 && !isDead(f) && !(G.intro && G.intro.ph) && rnd() < dt * (f.dsg > 2 ? 26 : 12)) { const a = rnd() * TAU, r = rand(.2, .7); Parts.one(f.pos.x + Math.cos(a) * r, f.pos.y + rand(.1, 1.2), f.pos.z + Math.sin(a) * r, 0, rand(1.2, 2.8), 0, 0, rand(.1, .24), .6, col(f.dsg > 2 ? '#ff3a1a' : f.L.tint)); }
    if (G.fin) this.finTick(raw);
  },
  // ── 판단: 정한 때마다 무늬 하나를 편다 ──
  brain(f, dt, D, yaw) { const a = f.ai; a.pt -= dt; if (a.pt > 0 || a.t > .6 && f.op > 0 || f.dsg < 2 && !G.en || D > 24 || !READ.turn(f)) return false; const L = DUP[f.id][f.dsg > 2 ? 1 : 0], p = L[(a.pi = (a.pi || 0) + 1) % L.length]; a.pt = (f.dsg > 2 ? rand(7, 9.5) : rand(9, 12.5)) * (.75 + .25 * G.D.cd); if (a.p1) { a.p1 = 0; this.name(f, p); SFX.charge(f, 1.4); VO.foe(f, 4); if (G.net) G.pEv(['dn', f.nid, f.dsg > 2 ? 1 : 0, L.indexOf(p)]); this.go(f, p); return true; } f.tele = 1.15; a.pend = { du: p }; a.t = 1.15; f.lt = 'g'; SFX.charge(f, 1.4); this.name(f, p); FX.ring(f.pos.x, .15, f.pos.z, 7, { c: '#ffb43a', d: 1.1, w: 1.2, from: 1.5 }); VO.foe(f, rnd() < .5 ? 2 : 3); if (G.net) G.pEv(['dn', f.nid, f.dsg > 2 ? 1 : 0, L.indexOf(p)]); return true; },
  name(f, p) { if (f.tag) { const e = f.tag.querySelector('em'); e.textContent = p.name + '!'; clearTimeout(f.tT); f.tT = setTimeout(() => e.textContent = '', 1700); } const e = $('#sig'); e.children[0].textContent = p.han; e.children[1].textContent = `${f.L.ko} · ${p.name}`; e.classList.remove('on'); void e.offsetWidth; e.classList.add('on'); f.duN = p.name; f.duE = p.e; },
  go(f, p) { f.duT = (f.duT || 0) + 1; f.duN = p.name; f.duE = p.e; const d = this[p.k](f, p.n, p); f.du = d; f.pArm = Math.max(f.pArm, d); f.opN = 0; f.duO = READ.rest(1) * 1.2; },
  at(f, t, fn) { const k = f.duT; FX.after(t, () => { if (G.on && !G.over && !isDead(f) && f.duT === k && !G.lock && !G.cine) fn(); }); },
  anim(f, m, s) { f.start(m, s, -1); }, // 보여 주기만 하고 때리지는 않는 동작
  H: f => (f.ai && f.ai.H && f.ai.H.st !== 'dead' ? f.ai.H : G.P),
  // 땅에 자리를 그리고 때가 되면 친다. 두 화면이 같은 것을 본다
  put(f, k, st, x, z, a, b, w, T, d, v = 0) { if (G.net && !G.guest) G.pEv(['dp', f.nid, k, st, f2(x), f2(z), f2(a), f2(b), f2(w), f2(T), d, v]); this.lay(f, k, st, x, z, a, b, w, T, d, v); },
  lay(f, k, st, x, z, a, b, w, T, d, v) {
    const t0 = f.duT, live = () => !isDead(f) && f.duT === t0, by = `${f.L.ko} · ${f.duN || '결전'}`, kd = st === 5 ? 'cav' : 'sig'; let inside, dir;
    if (k === 'L') { Tele.rect(x, z, a, b, w * 2, T, live, { f, v }); const s = Math.sin(a), c = Math.cos(a); inside = P => { const dx = P.pos.x - x, dz = P.pos.z - z, q = dx * s + dz * c, r = Math.abs(dx * c - dz * s); return q > -.9 && q < b + .4 && r < w + .3 ? Math.max(0, q - 1.5) : -1; }; dir = () => a; }
    else if (k === 'C') { Tele.circ(x, z, a, T, live, null, { f }); inside = P => hyp(P.pos.x - x, P.pos.z - z) < a + .3 ? 0 : -1; dir = P => Math.atan2(P.pos.x - x, P.pos.z - z); }
    else { Tele.ring(x, z, a, b, T, live, { f }); inside = P => { const q = hyp(P.pos.x - x, P.pos.z - z); return q > a - .3 && q < b + .3 ? 0 : -1; }; dir = P => Math.atan2(P.pos.x - x, P.pos.z - z); }
    FX.after(T, () => { if (!G.on || G.over || !live()) return; this.fx(f, k, st, x, z, a, b, w, v); const P = G.P, q = inside(P); if (q < 0) return; const hit = () => { if (inside(G.P) < 0 || !live()) return; const D = dir(P); const rep = G.time - (P.duH ?? -9) < 1.4; if (P.inv <= 0) P.duH = G.time; G.hitP(null, d * (rep ? .55 : 1), D, { heavy: 1, k: 8, u: st === 1 ? 6 : 0, by, kd, th: 1 }); }; v ? FX.after(q / v, hit) : hit(); });
  },
  fx(f, k, st, x, z, a, b, w, v) {
    const t = f.L.tint; if (k === 'L') { const s = Math.sin(a), c = Math.cos(a); if (st === 4) { FX.pierce(x, 1.25, z, a, b, .32, '#ffe0a8', '#fff', .28); SFX.play('bow', .6, 1.1, { gap: .05 }); SFX.play('arrows', .25, 1.3, { gap: .1 }); } else if (st === 5) { SFX.play('gallop', .6, 1.15, { gap: .2 }); for (let i = 0; i < 5; i++) this.rider(f, x - s * i * .9 + c * (i % 3 - 1) * w * .55, z - c * i * .9 - s * (i % 3 - 1) * w * .55, a, b); } else if (v) { FX.crescent(x, z, a, { s: Math.max(.55, w * .55), sp: v, dist: b, c: t, c2: '#fff0dc' }); SFX.swing(1.6, f); } return; }
    const R = k === 'C' ? a : b, g = FX; if (st === 2) { g.fire(x, .3, z, Math.round(14 + R * 5), R * .75, '#ff6a1a', .9, 3.4); g.quake(x, z, R * .7, '#ff7a2a'); SFX.play('fire', .45, 1, { gap: .1 }); } else if (st === 3) { g.bolt(x + rand(-2, 2), 18, z + rand(-2, 2), x, 0, z, .8, t, .3); g.quake(x, z, R * .6, t); g.sparks(x, .6, z, 12, '#ffffff', 10); SFX.play('thunder', .4, rand(1.2, 1.5), { gap: .1 }); } else if (st === 4) { for (let i = 0; i < 12; i++) { const n = rnd() * TAU, r = Math.sqrt(rnd()) * R, X = x + Math.cos(n) * r, Z = z + Math.sin(n) * r; Parts.one(X - 1.6, 9, Z - 2, 7, -40, 9, 0, .16, .24, col('#d8d0c0'), 0, 0); if (G.arrows.length < 70) G.arrows.push({ x: X, y: .12 + W.up(X, Z), z: Z, vx: 1.4, vy: -8, vz: 1.8, team: 0, l: 2, stuck: 1 }); } SFX.play('arrows', .35, 1.1, { gap: .1 }); } else { g.quake(x, z, R * .8, t, { rocks: 8 }); SFX.slam(1.3, f); G.shake(.4); } g.ring(x, .3, z, R * 1.08, { c: t, c2: '#ffe0b0', y1: .9, d: .4 });
  },
  // 판을 가로질러 사라지는 기병
  rider(f, x, z, a, L) { const c = pick(COATS), p = rand(.3, .9), ph = rnd() * 6; let q = 0; FX.run(L / 17, (k, t, dt) => { q = t * 17; const X = x + Math.sin(a) * q, Z = z + Math.cos(a) * q; this.rd || (this.rd = []); this.rd.push([X, Z, a, ph + t * 16, c, p]); if (rnd() < .3) FX.dust(X, Z, 2, .4, 2.4); }); },
  riders() { const L = this.rd; if (!L || !L.length) return; for (const [x, z, a, ph, c, p] of L) { HORSE.mtx(_m, x, W.h(x, z), z, a, Math.sin(ph) * .07, Math.abs(Math.cos(ph * .5)) * .1); HORSE.put('lo', _m, ph, 1.1, 0, 0, c, 0, G.colE, p); G.army.put('rider', _m, 0, 0, .35, .16, G.colE, 0, 0, 1); } L.length = 0; },
  // ── 무늬 아홉 가지 ── (모두 끝날 때까지 걸리는 시간을 돌려준다)
  clampP(x, z) { const q = G.duR; if (!q) return [x, z]; const d = hyp(x - q.x, z - q.z), R = q.R - 1; return d > R ? [q.x + (x - q.x) / d * R, q.z + (z - q.z) / d * R] : [x, z]; },
  dash(f, n) { const g = n > 5 ? .46 : .62, T = .85; let px = f.pos.x, pz = f.pos.z; for (let i = 0; i < n; i++) this.at(f, i * g, () => { const H = this.H(f); let y = Math.atan2(H.pos.x - px, H.pos.z - pz); const D = hyp(H.pos.x - px, H.pos.z - pz), [ex, ez] = this.clampP(px + Math.sin(y) * Math.min(15, D + 5), pz + Math.cos(y) * Math.min(15, D + 5)); y = Math.atan2(ex - px, ez - pz); const L = Math.max(3, hyp(ex - px, ez - pz)), sx = px, sz = pz; this.put(f, 'L', 0, sx, sz, y, L, 1.45, T, 26, 36); px = ex; pz = ez; this.at(f, T, () => { f.pos.x = sx; f.pos.z = sz; f.yaw = y; this.anim(f, f.M.D, .8); f.pushes.length = 0; f.push(L, L / 36); SFX.dash(f); SFX.swing(1.6, f); FX.dust(sx, sz, 10, .6, 5); }); }); return (n - 1) * g + T + .55; },
  cross(f, n) { const g = 1.05, T = .95; this.anim(f, TAUNT[f.L.style] || TAUNT.sword, 1.3); for (let i = 0; i < n; i++) this.at(f, .1 + i * g, () => { const y = f.yaw + i * PI / 6; for (let q = 0; q < 6; q++) this.put(f, 'L', 0, f.pos.x, f.pos.z, y + q * PI / 3, 12, 1.05, T, 25, 40); this.at(f, T - .16, () => { this.anim(f, f.M.C[2] || f.M.C[0], 1.25); }); }); return .1 + (n - 1) * g + T + .5; },
  fan(f, n) { const g = .95, T = .9; for (let i = 0; i < n; i++) this.at(f, i * g, () => { const H = this.H(f), y = Math.atan2(H.pos.x - f.pos.x, H.pos.z - f.pos.z), o = i % 2 ? [-.66, -.22, .22, .66] : [-.88, -.44, 0, .44, .88]; f.yaw = y; for (const q of o) this.put(f, 'L', 0, f.pos.x, f.pos.z, y + q, 15, 1.0, T, 24, 26); this.at(f, T - .14, () => { f.yaw = y; this.anim(f, f.M.N[i % 2 ? 1 : 0], 1); }); }); return (n - 1) * g + T + .7; },
  chase(f, n, p) { const g = .56, T = 1, st = p.e === 'f' ? 2 : p.e === 'b' ? 3 : 4; this.anim(f, TAUNT[f.L.style] || TAUNT.sword, 1); for (let i = 0; i < n; i++) this.at(f, i * g, () => { const H = this.H(f), l = i % 2 ? .42 : 0; this.put(f, 'C', st, H.pos.x + (H.ix || 0) * 8 * l, H.pos.z + (H.iz || 0) * 8 * l, 2.7, 0, 0, T, 25); if (f.st === 'free') this.anim(f, TAUNT[f.L.style] || TAUNT.sword, 1.1); }); return (n - 1) * g + T + .4; },
  grid(f, n, p) { const g = 1.25, T = 1.15, st = p.e === 'f' ? 2 : p.e === 'b' ? 3 : 4, q = G.duR, H0 = this.H(f), cx = q ? q.x : H0.pos.x, cz = q ? q.z : H0.pos.z; this.anim(f, TAUNT[f.L.style] || TAUNT.sword, 1); const yw = rnd() * PI; for (let i = 0; i < n; i++) this.at(f, i * g, () => { for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) { if ((a + b + i) & 1) continue; const u = a * 4.6, v = b * 4.6, x = cx + u * Math.cos(yw) - v * Math.sin(yw), z = cz + u * Math.sin(yw) + v * Math.cos(yw); if (hyp(x - cx, z - cz) > 11.5) continue; this.put(f, 'C', st, x, z, 2.75, 0, 0, T, 25); } if (f.st === 'free') this.anim(f, TAUNT[f.L.style] || TAUNT.sword, 1.1); }); return (n - 1) * g + T + .4; },
  pulse(f, n) { const g = .82, T = .95; this.anim(f, TAUNT[f.L.style] || TAUNT.sword, 1.2); for (let i = 0; i < n; i++) this.at(f, i * g, () => { const x = f.pos.x, z = f.pos.z; i % 2 ? this.put(f, 'R', 1, x, z, 4.6, 11.5, 0, T, 27) : this.put(f, 'C', 1, x, z, 5, 0, 0, T, 27); this.at(f, T - .3, () => { this.anim(f, sgm('leap', f.L.style), 1.7); f.pushes.length = 0; }); }); return (n - 1) * g + T + .6; },
  behind(f, n) { const g = 1.3; for (let i = 0; i < n; i++) { this.at(f, i * g, () => { FX.dust(f.pos.x, f.pos.z, 26, .7, 4, '#3a3a42', .9); FX.ink(f.pos.x, 1.2, f.pos.z, 12); f.rig.group.visible = false; f.vis6 = 1; f.inv = .6; SFX.wind(1, f); if (G.net) G.pEv(['dv', f.nid, 0]); }); this.at(f, i * g + .38, () => { const H = this.H(f), a = H.yaw + PI + (i % 2 ? .9 : -.5) * (i ? 1 : 0), [x, z] = this.clampP(H.pos.x + Math.sin(a) * 2.5, H.pos.z + Math.cos(a) * 2.5); f.pos.x = x; f.pos.z = z; f.yaw = Math.atan2(H.pos.x - x, H.pos.z - z); this.appear(f); FX.dust(x, z, 18, .6, 3, '#3a3a42', .8); const m = f.M.N[i % 2]; f.start(m, .95, RED + .16); VO.grunt(f, .8); if (G.net) G.pEv(['dv', f.nid, 1]); }); } return n * g + .3; },
  appear(f) { f.vis6 = 0; f.rig.group.visible = true; },
  cav(f, n) { const g = 1.0, T = 1.15; this.anim(f, TAUNT[f.L.style] || TAUNT.sword, 1.2); SFX.horn(null, .8); for (let i = 0; i < n; i++) this.at(f, i * g, () => { const H = this.H(f), a = Math.atan2(H.pos.x - f.pos.x, H.pos.z - f.pos.z) + (i % 2 ? PI / 2 : 0) + rand(-.4, .4), x = H.pos.x - Math.sin(a) * 15, z = H.pos.z - Math.cos(a) * 15; this.put(f, 'L', 5, x, z, a, 30, 2.3, T, 28, 17); }); return (n - 1) * g + T + 1.4; },
  snipe(f, n) { const g = .58, T = .9; for (let i = 0; i < n; i++) this.at(f, i * g, () => { const H = this.H(f), l = i % 2 ? .4 : 0, y = Math.atan2(H.pos.x + (H.ix || 0) * 8 * l - f.pos.x, H.pos.z + (H.iz || 0) * 8 * l - f.pos.z); f.yaw = y; this.put(f, 'L', 4, f.pos.x, f.pos.z, y, 24, .62, T, 24, 70); this.at(f, T - .2, () => { f.yaw = y; this.anim(f, f.M.N[1] || f.M.N[0], 1.2); }); }); return (n - 1) * g + T + .4; },
  // ── 마지막 일격 ──
  fin(f, dir) { this.clear(f); f.stagger(99, dir, 5, 0); f.kn = 1; f.inv = 99; G.fin = { f, t: 0 }; G.hs = .2; SFX.gong(1.1); SFX.duckM(.35); READ.L.forEach(h => READ.drop(h)); READ.L = []; G.tc = null; const P = G.P; P.inv = 9; UI.big(`${f.L.ko}, 무릎을 꿇었다`, '終', 1); UI.finish(1); },
  finTick(raw) { const F = G.fin, f = F.f, P = G.P; F.t += F.go ? raw : raw / .3; P.inv = Math.max(P.inv, .5); if (F.go) { F.g -= raw; if (F.g <= 0 && !F.done) { F.done = 1; f.inv = 0; f.kn = 0; f.du6 = 0; const d = Math.atan2(f.pos.x - P.pos.x, f.pos.z - P.pos.z); G.fin = null; P.finB = 1; IMP.last = -9; G.crT = 0; G.critHit(P, { d: 60 }, 2, 1, 0, 1, f.pos.x, f.pos.z, f); f.hurt(1e7, d, { k: 9, u: 6, heavy: 1 }); } return; } if (F.t > 4.2) this.strike(); },
  strike() { const F = G.fin; if (!F || F.go) return; F.go = 1; F.g = .42; UI.finish(0); const P = G.P, f = F.f; if (P.ride) P.unhorse(); P.free(); P.air = 0; P.vy = 0; const a = Math.atan2(f.pos.x - P.pos.x, f.pos.z - P.pos.z), D = hyp(f.pos.x - P.pos.x, f.pos.z - P.pos.z); P.yaw = a; const m = P.M.C[3] || P.M.C[0]; P.start(m, 1); P.push(Math.max(0, D - 2.1), .2); F.g = clamp((m.rd ? m.rd[0][1] : .4), .24, .7); VO.grunt(P, 1); VO.say(P, 4, 0); SFX.play('zing', .7, .8); G.zp = 1.2; FX.pierce(P.pos.x, 1.2, P.pos.z, a, D, .8, P.L.tint, '#fff', .35); }
};
G.duR = null; G.fin = null;
{ // 끼워 넣기
  const of = G.officer_; G.officer_ = function (...a) { const f = of.apply(this, a); DU.mark(f); return f; };
  const w = G.waves; G.waves = function (dt) { if (this.duR || this.fin) return; w.call(this, dt); };
  const b = G.bound; G.bound = function (p, r) { b.call(this, p, r); if (this.duR) DU.bound(p); };
  const e = G.end; G.end = function () { this.duR = null; if (this.fin) { this.fin = null; UI.finish(0); } DU.rd = []; $('#boss').classList.remove('du'); return e.call(this); };
  const p = G.press; G.press = function (k) { if (this.fin) { if (['atk', 'hvy', 's1', 's2', 'ult', 'co'].includes(k)) DU.strike(); return; } return p.call(this, k); };
  const t = READ.tick; READ.tick = function (a, b_, c) { DU.tick(a, c); return t.call(this, a, b_, c); };
  const c = G.palBrain; G.palBrain = function (f, dt) { const q = this.duR; if (!q || f.vip || f.st !== 'free') return c.call(this, f, dt); const i = this.pals.indexOf(f), a = q.yb + PI + (i - .5) * .24, x = q.x + Math.sin(a) * (q.R - .2), z = q.z + Math.cos(a) * (q.R - .2), dx = x - f.pos.x, dz = z - f.pos.z, D = hyp(dx, dz); f.ix = f.iz = 0; f.next = null; f.face = Math.atan2(q.f.pos.x - f.pos.x, q.f.pos.z - f.pos.z); if (D > .6) { const s = Math.min(1, D * .5); f.ix = dx / D * s; f.iz = dz / D * s; } };
}
