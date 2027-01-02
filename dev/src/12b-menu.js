// ───────────────────────── 12b. 이야기 장면·연표·군영 화면 ─────────────────────────
const ORDER = ERA4.flatMap(e => e[1]);
// 작은 그림들은 한 장에 모아 받아서 잘라 쓴다
const THUMB = { p: null, go() { return this.p = this.p || Promise.all([['b/th_ch.webp', TRK.yi.L.map(i => CHS[i].id), 150, 222, 12], ['b/th_st.webp', ORDER, 336, 189, 8]].map(async ([u, K, w, h, R]) => { try { const im = await again(u, v => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = v; })); for (let i = 0; i < K.length; i++) { const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(im, i % R * w, (i / R | 0) * h, w, h, 0, 0, w, h); const b = await new Promise(r => c.toBlob(r, 'image/jpeg', .9)); if (b) document.documentElement.style.setProperty('--t-' + K[i], `url(${URL.createObjectURL(b)})`); } } catch (e) { } })); } };
const STORY = {
  tok: 0, tap: null,
  // 그림 위로 해설이 흐른다. 누르면 다음 줄, 건너뛰기를 누르면 끝
  async run(img, file, L, o = {}) {
    const tk = ++this.tok, e = $('#st'), bg = e.querySelector('.bg'), zh = e.querySelector('.zh'), p = e.querySelector('p'), tx = e.querySelector('.tx'), hd = e.querySelector('.hdr'); this.end = 0; zh.textContent = p.textContent = ''; tx.classList.remove('on'); hd.classList.remove('on'); PIC.set(bg, `b/s_${img}.webp`, CHI(img) >= 0 ? `var(--t-${img})` : ''); this.film(bg, img); bg.classList.remove('mov'); void bg.offsetWidth; bg.classList.add('mov'); bg.classList.toggle('rv', !!o.rv); UI.scr('st'); MUS.play('title'); if (AU.ctx) VO.load(file);
    const wait = s => new Promise(r => { const t = setTimeout(done, s * 1000); function done() { clearTimeout(t); STORY.tap = null; r(); } STORY.tap = done; }); await wait(o.head ? .5 : .9); if (o.head && !this.end) { hd.children[0].textContent = o.head[0]; hd.children[1].textContent = o.head[1]; hd.children[2].textContent = o.head[2]; hd.classList.add('on'); SFX.gong(.8); await wait(3); hd.classList.remove('on'); await wait(.5); }
    for (const [i, z, k] of L) { if (this.end || tk !== this.tok) break; FIT.set(zh, z, 1); FIT.set(p, k); tx.classList.remove('on'); void tx.offsetWidth; tx.classList.add('on'); const d = VOX[file] ? VOX[file][i][1] : 3; let ok = 0; if (SFX.ready && AU.on) ok = await Promise.race([VO.clip(file, i, { rev: .55, dk: .5 }), new Promise(r => setTimeout(() => r(0), 2500))]); if (this.end) break; await wait(ok ? ok + .55 : Math.max(2.8, k.length * .13)); }
    VO.hush(); tx.classList.remove('on'); await wait(.35); if (tk === this.tok) { this.tap = null; setTimeout(() => tk === this.tok && this.film(bg), 2500); }
  },
  // 이름난 장면은 그림이 살아 움직인다(b/v_이름.mp4). 첫 장면과 끝 장면이 같은 그림이라 이어서 되풀이된다. 못 받으면 그림 그대로
  film(bg, img) {
    const o = bg.querySelector('video'); if (o) { o.pause(); o.remove(); URL.revokeObjectURL(o.src); } const u = `b/v_${img}.mp4`, tk = this.tok; if (!img || !FP[u]) return;
    STORE.get(u).then(b => { if (tk !== this.tok || this.end) return; const v = document.createElement('video'); v.muted = v.loop = v.playsInline = v.autoplay = true; for (const a of ['muted', 'playsinline']) v.setAttribute(a, ''); v.onplaying = () => v.classList.add('on'); v.src = URL.createObjectURL(new Blob([b], { type: 'video/mp4' })); bg.append(v); const p = v.play(); p && p.catch(() => 0); }).catch(() => 0);
  },
  skip() { this.end = 1; VO.hush(); this.tap && this.tap(); },
  L: (c, k) => k === 'pro' ? c.pro.map((l, i) => [i, l[0], l[1]]) : c.epi.map((l, i) => [i + 3, l[0], l[1]])
};
const YR = y => `서기 ${y}년`;
const CAMP = {
  id: 'zhaoyun',
  show(id) {
    this.id = id = id || MENU.hero; const L = HEROES[id], h = SV.h(id), g = SV.gr(h.w), n = SV.pl(h.w), c = SV.cost(h.w), can = c && SV.d.merit >= c.m && SV.d.iron >= c.i, pt = SV.pts(id), at = SV.atm(h.lv) * SV.wmul(h.w), E = $('#camp'); SV.save();
    E.querySelector('.chips').innerHTML = HORDER.map(k => `<button class="ch br${k === id ? ' on' : ''}${HEROES[k].ko.length > 2 ? ' l' : ''}" data-ch="${k}" >${{ zhangfei: '飛', zhangliao: '遼' }[k] || HEROES[k].cn[0]}<b>${HEROES[k].ko}</b><small>${SV.h(k).lv}</small></button>`).join('');
    E.querySelector('.who').innerHTML = `<span class="br">${L.cn}</span><div><b class="hd">${L.ko}</b><em>레벨 ${h.lv}</em><div class="xb"><i style="transform:scaleX(${h.lv >= 50 ? 1 : h.xp / SV.need(h.lv)})"></i></div><small>체력 ${Math.round(L.stat.hp * SV.hpm(h.lv))} · 공격 ${Math.round(100 * L.stat.atk * at)}</small></div>`;
    E.querySelector('.wp').innerHTML = `<div class="wn"><b class="hd g${g}">${SV.wname(id, h.w)}</b><span>${GRADE[g]}${n ? ' +' + n : ''}</span></div><div class="pips">${Array.from({ length: 10 }, (_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</div><button class="go hd${can ? '' : ' off'}" data-k="up">${!c ? '더 벼릴 수 없다' : c.up ? `${GRADE[g + 1]}로 승급 · 군공 ${c.m} · 정련철 ${c.i}` : `강화 +${n + 1} · 군공 ${c.m}`}</button>`;
    E.querySelector('.so').innerHTML = Object.entries(SOULS).map(([k, s]) => { const own = SV.d.souls[k], on = h.soul === k; return `<button class="sl${on ? ' on' : ''}${own ? '' : ' no'}" data-so="${k}" style="--sc:${s.c}"><span class="br">${s.han}</span><b>${s.ko}</b><small>${own ? s.d : '군공 1500으로 열기'}</small></button>`; }).join('');
    E.querySelector('.pt').textContent = pt ? `남은 점수 ${pt}` : '레벨이 2 오를 때마다 점수 1'; E.querySelector('.pk').innerHTML = Object.entries(PERKS).map(([k, p]) => { const v = h.pk[k] || 0; return `<button class="pr${pt && v < 3 ? ' can' : ''}" data-pk="${k}"><b>${p.ko}</b><i>${'●'.repeat(v)}${'○'.repeat(3 - v)}</i><small>${p.d}</small></button>`; }).join('');
    this.money();
  },
  money() { document.querySelectorAll('.mny').forEach(e => e.innerHTML = `군공 <b>${SV.d.merit}</b> &nbsp; 정련철 <b>${SV.d.iron}</b>`); },
  up() { const h = SV.h(this.id), c = SV.cost(h.w); if (!c) return; if (SV.d.merit < c.m || SV.d.iron < c.i) { this.say(SV.d.merit < c.m ? '군공이 모자란다. 싸움에서 모은다' : '정련철이 모자란다. 적장을 베면 얻는다'); return; } SV.d.merit -= c.m; SV.d.iron -= c.i; h.w++; SFX.play('anvil', .9, 1); if (c.up) { SFX.gong(.9); SFX.play('boom', .5, 1.1); } this.show(this.id); const w = $('#camp .wp'); w.classList.remove('hit'); void w.offsetWidth; w.classList.add('hit'); this.say(c.up ? `${SV.wname(this.id)} — 새 이름을 얻었다` : ''); },
  soul(k) { const h = SV.h(this.id); if (!SV.d.souls[k]) { if (SV.d.merit < 1500) { this.say('군공 1500이 있어야 한다. 이야기를 깨도 얻는다'); return; } SV.d.merit -= 1500; SV.d.souls[k] = 1; } h.soul = h.soul === k ? null : k; SFX.play(k === 'ice' ? 'ice' : k === 'fire' ? 'fire' : k === 'bolt' ? 'thunder' : 'wind', .5, 1.2); this.show(this.id); },
  perk(k) { const h = SV.h(this.id); if (SV.pts(this.id) <= 0) { this.say('남은 점수가 없다'); return; } if ((h.pk[k] || 0) >= 3) return; h.pk[k] = (h.pk[k] || 0) + 1; SFX.play('stamp', .8, 1); this.show(this.id); },
  say(t) { const e = $('#camp .msg'); e.textContent = t; clearTimeout(this.mT); this.mT = setTimeout(() => e.textContent = '', 2600); }
};
const TL = {
  i: 0, x: 0,
  show(i, k) {
    if (k) TR.k = k; k = TR.k; const L = TR.L(k); if (i == null || !L.includes(i) || !TR.ok(i, k)) i = TR.first(k); const mv = this.i !== i || this.k !== k; this.i = i; this.k = k; const c = CHS[i], p = CHP[c.id], St = { ...STAGES[c.stage], ...p.st }, h = SV.h(c.hero), E = $('#tl'), T = TRK[k]; E.style.setProperty('--tc', T.c);
    E.querySelector('.tb').innerHTML = Object.keys(TRK).map(q => `<button class="hd${q === k ? ' on' : ''}" data-tk="${q}">${TRK[q].ko}<i>${TR.n(q)}/${TR.L(q).length}</i></button>`).join('');
    PIC.set(E.querySelector('.bg'), `b/s_${c.id}.webp`, `var(--t-${c.id})`);
    E.querySelector('.inf').innerHTML = `<small>${CHN(i)} · ${YR(c.yr)} · ${St.ko}</small><span class="br">${c.han}</span><b class="hd">${c.ko}</b><p>${p.w}</p><em>${HEROES[c.hero].ko} 레벨 ${Math.max(h.lv, p.rec)}${h.lv < p.rec ? '<u>이 싸움에서만 맞춰 준다</u>' : ''}${SV.d.clear[c.id] ? ` · 최고 평가 <i class="br">${SV.d.clear[c.id]}</i>` : ''}</em>`;
    let pt = -1; E.querySelector('.rl').innerHTML = L.map(j => { const q = CHS[j], lk = !TR.ok(j, k), P = PART(q); let h = ''; if (k === 'yi' && P !== pt) { pt = P; h = `<span class="hd">${PARTS[P][0]}</span>`; } return h + `<button class="cc${j === i ? ' on' : ''}${lk ? ' lk' : ''}" data-c="${j}" style="background-image:var(--t-${q.id})${k === 'yi' ? `;--tc:${TRK[q.fac].c}` : ''}" aria-label="${CHN(j)} ${lk ? '잠김' : q.ko}"><small>${lk ? '잠김' : q.yr}</small>${SV.d.clear[q.id] ? `<i class="br">${SV.d.clear[q.id]}</i>` : ''}</button>`; }).join('');
    ATL.make(); E.querySelector('.mpw').append(ATL.el); ATL.year(c.yr); ATL.marks(k, i); ATL.look(i, .74, .4, 1.1, UI.cur === 'tl' && mv ? .9 : 0); requestAnimationFrame(() => this.mid(mv && UI.cur === 'tl'));
  },
  // 고른 장이 가운데 오도록 카드 줄을 민다
  mid(sm) { const r = $('#tl .rl'), e = r.querySelector('.on'); if (e) this.to(r.parentNode.clientWidth / 2 - e.offsetLeft - e.offsetWidth / 2, sm); },
  to(x, sm) { const r = $('#tl .rl'); this.x = clamp(x, Math.min(0, r.parentNode.clientWidth - r.offsetWidth), 0); r.classList.toggle('sn', !!sm); r.style.transform = `translateX(${this.x.toFixed(1)}px)`; },
  // 손가락으로 카드 줄을 끈다(화면이 돌아가 있으면 축도 돌린다)
  drag() {
    const w = $('#tl .row'); let d = null; const ax = e => VIEW.rot ? e.clientY : e.clientX; w.addEventListener('pointerdown', e => { d = { p: ax(e), x: this.x, v: 0, t: performance.now(), q: ax(e), on: 0, id: e.pointerId }; });
    window.addEventListener('pointermove', e => { if (!d || e.pointerId !== d.id) return; const p = ax(e), T = performance.now(); if (Math.abs(p - d.p) > 7) d.on = 1; if (d.on) { d.v = lerp(d.v, (p - d.q) / Math.max(4, T - d.t), .5); d.q = p; d.t = T; this.to(d.x + p - d.p, 0); } });
    const up = e => { if (!d || e.pointerId !== d.id) return; if (d.on) { this.held = performance.now(); if (Math.abs(d.v) > .15) this.to(this.x + d.v * 260, 1); } d = null; }; window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up); w.addEventListener('wheel', e => { this.to(this.x - (e.deltaY || e.deltaX), 0); }, { passive: true });
  },
  get open() { return TR.first('yi'); }
};
