/* 몇 명이 하는지 세기(GoatCounter). 쿠키를 쓰지 않고, 이름과 게임 기록, 초대 코드(방 번호)는 보내지 않는다. 클로드 안과 개발용 컴퓨터, 자동 점검에서는 세지 않는다.
   앱 주소 판에만 들어간다. 클로드 아티팩트에는 이 파일이 아예 없다 */
const emb = !!self.claude?.use || !/^https?:$/.test(location.protocol) || /(^|\.)claude(usercontent)?\.(ai|com)$/.test(location.hostname), auto = navigator.webdriver || !!window.__TEST || /Headless/.test(navigator.userAgent);
const q = new URLSearchParams(location.search), local = /^(localhost|127\.0\.0\.1)$/.test(location.hostname), to = local ? q.get('gc') : emb || auto ? '' : 'https://5001games.goatcounter.com/count', sent = new Set();
// 글마다 주소 끝에 ?from=이름 을 붙이면 어느 글에서 왔는지 나뉜다. 읽은 뒤에는 주소에서 지워, 다시 공유할 때 따라가지 않게 한다. 방 번호로 들어오면 '친구 초대'라고만 적고 번호는 보내지 않는다
const from = (/^[\w가-힣-]{1,24}$/.exec(q.get('from') || '') || [q.get('room') ? '친구 초대' : ''])[0];
if (q.has('from')) try { q.delete('from'); const s = q.toString(); history.replaceState(null, '', location.pathname + (s ? '?' + s : '') + location.hash); } catch (e) { }
const day = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
const mem = { get() { try { return JSON.parse(localStorage.getItem('cheongunpa.seen')) || {}; } catch (e) { return {}; } }, set(v) { try { localStorage.setItem('cheongunpa.seen', JSON.stringify(v)); } catch (e) { } } };
const EV = { go: '게임 시작', done: '한 판 완료', back: '다시 온 기기', inst: '앱 설치' };
function send(k) { // 같은 것은 하루에 한 번만 보낸다
  const id = k + day(); if (!to || sent.has(id)) return; sent.add(id); const p = new URLSearchParams({ p: EV[k] ? 'cheongunpa-' + EV[k] : '/cheongunpa', t: '천군파 ' + (EV[k] || '첫 화면'), s: [screen.width, screen.height, devicePixelRatio || 1].join(), rnd: Math.random().toString(36).slice(2, 8) });
  if (EV[k]) p.set('e', 'true'); else { let r = ''; try { const u = document.referrer && new URL(document.referrer); if (u && u.host !== location.host) r = u.origin + u.pathname; } catch (e) { } if (r) p.set('r', r); if (from) p.set('q', 'utm_campaign=' + encodeURIComponent(from)); } // 들어온 주소도 물음표 뒤는 떼고 보낸다
  try { fetch(to + '?' + p, { mode: 'no-cors', credentials: 'omit', cache: 'no-store', keepalive: true, referrerPolicy: 'origin' }).catch(() => { }); } catch (e) { }
}
const tally = k => { if (k !== 'open') return send(k); send('open'); const m = mem.get(), d = day(); if (m.d && m.d !== d) send('back'); if (!m.a && (navigator.standalone || matchMedia('(display-mode:standalone),(display-mode:fullscreen)').matches && !document.fullscreenElement)) { m.a = 1; send('inst'); } if (to) { m.d = d; mem.set(m); } };
addEventListener('appinstalled', () => { const m = mem.get(); if (m.a) return; m.a = 1; mem.set(m); send('inst'); });
document.addEventListener('visibilitychange', () => { if (!document.hidden && mem.get().d && mem.get().d !== day() && sent.size) tally('open'); }); // 켜 둔 채 날이 바뀐 경우
window.TALLY = tally; tally('open');
