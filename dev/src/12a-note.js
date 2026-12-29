// ───────────────────────── 12a. 화면 글자의 차례 ─────────────────────────
// 가운데 위에는 한 번에 하나만 나온다. 급한 것은 앞서고, 나머지는 줄을 서며, 때를 놓친 것은 버린다
// 순위: 배우기 안내 > 적장 이름·장면 제목 > 급한 알림(!) > 큰 글자 > 보통 알림
const fadeOut = (e, ms = 160) => { const o = +getComputedStyle(e).opacity; if (o > .03 && e.animate) e.animate([{ opacity: o }, { opacity: 0 }], { duration: ms }); };
const SLOT = {
  c: null, q: [], lock: 0, busy() { return this.lock ? 3 : this.c ? this.c.z : 0; }, // 3 안내·장면, 2 큰 글자, 1 한 줄 알림
  near(x, y) { const n = performance.now(), b = this.cr, h = VIEW.h; if (b && n < b.e && Math.abs(x - b.x) < b.w + h * .16 && y > b.y - b.h && y - h * .13 < b.y + b.h) return 1; const L = UI.ou; return L && L.some(o => o.v && +o.e.style.opacity > .3) && Math.abs(x - UI.oX + h * .28) < h * .36 && Math.abs(y - UI.oY + h * .2) < h * .16; },
  // 머리 위 이름표가 지도·단추·목표 글자와 겹치는 자리에 오면 흐리거나 감춘다
  zone(x, y) { const u = Math.min(VIEW.h * .01, VIEW.w * .0062, 6), W = VIEW.w; if (x > W - 34 * u && y < 50 * u || x < 74 * u && y < 26 * u || y < 15 * u && Math.abs(x - W / 2) < 44 * u || y < 28 * u && Math.abs(x - W / 2) < 50 * u && $('#boss').classList.contains('on')) return 0; if (x > W - 78 * u && y > 38 * u) return .3; return this.busy() && y < 40 * u && Math.abs(x - W / 2) < 48 * u ? .15 : 1; },
  say() { $('#hud').classList.toggle('say', this.busy() > 1); },
  put(o) { // {id, p 순위, z, d 보이는 시간, mn 적어도 보일 시간, w 기다려 줄 시간, on, off, now 곧바로}
    const n = performance.now(), c = this.c; o.w ??= 4000; o.mn ??= 1300;
    if (UI.cur !== 'hud') { this.clear(); this.go(o); return; }
    if (c && c.id === o.id && o.p < 6) { c.e = Math.max(c.e, n + o.d * .6); this.arm(); return; }
    if (!c && !this.lock) { this.go(o); return; }
    if (c && !this.lock && o.p > c.p && (o.now || n - c.s >= c.mn)) { this.end(1); this.go(o); return; }
    this.q = this.q.filter(x => x.id !== o.id); o.x = n + o.w; o.k = (this.k = (this.k || 0) + 1); this.q.push(o); this.q.sort((a, b) => b.p - a.p || a.k - b.k); if (this.q.length > 4) this.q.length = 4; if (c) { c.e = Math.min(c.e, Math.max(n + 60, c.s + c.mn + (o.p > c.p ? 0 : 350))); this.arm(); }
  },
  go(o) { o.s = performance.now(); o.e = o.s + o.d; this.c = o; o.on(); if (o.z > 1) fadeOut($('#crt')), $('#crt').classList.remove('on'); this.say(); this.arm(); },
  arm() { clearTimeout(this.t); if (this.c) this.t = setTimeout(() => { this.end(); this.next(); }, Math.max(16, this.c.e - performance.now())); },
  end(cut) { const c = this.c; this.c = null; clearTimeout(this.t); if (c) c.off(cut); this.say(); },
  next() { if (this.lock || this.c) return; const n = performance.now(); this.q = this.q.filter(x => x.x > n); const o = this.q.shift(); if (o) this.go(o); if (this.q.length && this.c) { this.c.e = this.c.s + this.c.mn + 350; this.arm(); } },
  hold(v) { if (v && !this.lock && this.c) this.end(1); this.lock = v ? 1 : 0; if (v) fadeOut($('#crt')), $('#crt').classList.remove('on'); else this.next(); this.say(); },
  clear() { this.q.length = 0; this.lock = 0; this.end(1); }
};
{
  // 총대장이 쓰러지면, 줄 서 있던 앞선 글자는 버리고 그 소식부터 띄운다
  const dn = UI.down; UI.down = function (f) { if (f.boss) { SLOT.q = SLOT.q.filter(o => o.p !== 3); if (SLOT.c && SLOT.c.p === 3) SLOT.end(1); } return dn.call(this, f); };
  const les = UI.lesson, line = UI.line, fin = UI.finish, sb = UI.startBattle, on = (e, d = '') => { e.style.animationDuration = d; e.classList.remove('on'); void e.offsetWidth; e.classList.add('on'); };
  Object.assign(UI, {
    toast(t, hot) { if (!t || G.on && G.over > 1) return; const e = $('#toast'), u = hot || /!/.test(t); SLOT.put({ id: 't' + t, p: u ? 5 : 2, z: 1, d: Math.max(2100, Math.min(3400, 1300 + t.length * 62)), mn: 1500, w: u ? 2600 : 7000, on: () => { FIT1(e, t); e.style.opacity = 1; }, off: () => { e.style.opacity = 0; } }); },
    big(t, h, sm) { const e = $('#big'); SLOT.put({ id: 'b' + t, p: 3, z: 2, d: sm ? 1900 : 2250, mn: sm ? 1200 : 1500, w: 5000, on: () => { e.classList.toggle('sm', !!sm); e.children[0].textContent = h; e.children[1].textContent = t; on(e); }, off: c => { if (c) fadeOut(e); e.classList.remove('on'); } }); },
    mile(n) { const e = $('#mil'); e.textContent = `${n}명 격파`; e.classList.remove('on'); void e.offsetWidth; e.classList.add('on'); },
    just() { this.crit('閃', '간파!', 0, 1); },
    warn(f, m) { this.toast(`${f.L.ko} — ${m.name}! 피하라`, 1); this.shout(f, m); },
    foeName(f, d) { if (this.quiet) return; this.title(f.L.cn, `${f.boss ? '총대장' : '적장'} ${f.L.ko}`, '', d); },
    stage(St) { this.title(St.han, `${St.yr} · ${St.ko}`, G.cp ? G.cp.w : St.goal, 6.2); },
    title(a, b, c, d, ph) { const e = $('#stage'); SLOT.put({ id: 's' + a, p: 6, z: 3, now: 1, d: d * 1000 + 80, mn: 0, w: 0, on: () => { e.classList.toggle('ph', !!ph); [a, b, c].forEach((v, i) => e.children[i].textContent = v); on(e, d + 's'); }, off: () => { e.classList.remove('on'); } }); },
    titleOff() { $('#stage').classList.remove('on'); if (SLOT.c && SLOT.c.p === 6) { SLOT.end(); SLOT.next(); } },
    // 회심의 일격: 맞은 자리 가까이, 그러나 위쪽 글자 아래에
    crit(t, k, big, blue) {
      const e = $('#crt'), z = SLOT.busy(), top_ = /終|擊$|壓/.test(t) || k.includes('·'); if (z === 3 || z === 2 && !top_) return; if (z === 2) SLOT.end(1);
      const u = Math.min(VIEW.h * .01, VIEW.w * .0062, 6), hh = (big ? 17 : 11.5) * u, hw = (big ? 11.5 * Math.max(2, t.length) : 8.2 * Math.max(2, t.length)) * u, up = z === 1 ? 33 * u : $('#boss').classList.contains('on') ? 26 * u : $('#mis2').textContent ? 18 * u : 13 * u, x = clamp(IMP.x * VIEW.w, Math.max(hw + 8 * u, 66 * u), VIEW.w - 62 * u - hw * .6), y = clamp((1 - IMP.y - .2) * VIEW.h, up + hh, Math.max(up + hh, VIEW.h * .5));
      e.children[0].textContent = t; e.children[1].textContent = k; e.className = big ? 'bg' : ''; if (blue) e.classList.add('bl'); e.style.left = x + 'px'; e.style.top = y + 'px'; void e.offsetWidth; e.classList.add('on'); SLOT.cr = { x, y, w: hw, h: hh, e: performance.now() + 950 };
    },
    line(...a) { line.apply(this, a); const b = $('#sub'), e = b.children[1]; e.style.fontSize = ''; const w = e.scrollWidth, W = b.clientWidth; if (e.textContent && W > 40 && w > W) e.style.fontSize = parseFloat(getComputedStyle(e).fontSize) * W / w + 'px'; },
    lesson(k, f) { les.call(this, k, f); SLOT.hold(!!k); }, finish(v) { fin.call(this, v); SLOT.hold(!!v); },
    startBattle(St, g) { SLOT.clear(); $('#mil').classList.remove('on'); sb.call(this, St, g); }
  });
  // 한 줄 알림이 화면보다 길면 글자를 조금 줄인다
  const FIT1 = (e, t) => { e.style.fontSize = ''; e.textContent = t; const W = $('#hud').clientWidth * .9, w = e.scrollWidth; if (w > W) e.style.fontSize = parseFloat(getComputedStyle(e).fontSize) * W / w + 'px'; };
}
