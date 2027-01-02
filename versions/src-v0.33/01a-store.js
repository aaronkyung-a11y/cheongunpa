// ───────────────────────── 01a. 파일 창고 ─────────────────────────
// 게임 파일을 휴대폰에 한 번만 받아 두고 꺼내 쓴다. 지문이 바뀐 파일만 새로 받는다. 설치한 앱(sw.js)과 같은 창고를 쓴다.
const FP = __FP__, PK = __PK__, wait = ms => new Promise(r => setTimeout(r, ms));
const STORE = (() => {
  const mem = new Map(), fly = new Map(), base = new URL('./', document.baseURI).href, key = u => base + u + '?h=' + FP[u][0]; let op = null, have = new Set(), old = new Map(), odd = 0;
  const open = () => op || (op = (async () => { try { const c = await caches.open('cgp-files-1'); for (const r of await c.keys()) { const [p, h] = r.url.split('?h='), u = p.slice(base.length), f = FP[u]; if (!f || f[0] === h) have.add(r.url); else old.set(u, [...(old.get(u) || []), r.url]); } return c; } catch (e) { return null; } })());
  async function pull(u) {
    const f = FP[u], c = f ? await open() : null, k = f && key(u); if (c && have.has(k)) try { const r = await c.match(k); if (r) return await r.blob(); } catch (e) { }
    if (c && old.has(u)) { for (const o of old.get(u)) try { await c.delete(o); } catch (e) { } old.delete(u); } // 예전 판의 서비스 워커가 예전 파일을 내주지 못하게 먼저 지운다
    for (let i = 0; ; i++) try { // 지문 붙인 주소와 그냥 주소를 번갈아 다시 받는다
      const r = await fetch(f && i % 2 === 0 ? `${u}?h=${f[0]}` : u); if (!r.ok) throw 0; const b = await r.blob(); STORE.tk = performance.now(); let sure = 1; if (f && odd < 9 && b.size !== f[1]) { if (i < 3) throw 0; odd++; sure = 0; } // 크기가 다르면 예전 파일이다. 끝내 다르면 이번에만 쓰고 저장하지 않는다
      if (f) { let ok = 0; if (c && sure) try { await c.put(k, new Response(b, { headers: { 'Content-Type': b.type || 'application/octet-stream' } })); have.add(k); ok = 1; } catch (e) { } if (!ok && (u[0] !== 'a' || f[1] < 4e5)) mem.set(u, b); } return b;
    } catch (e) { if (i >= 4) throw e; await wait([250, 800, 2000, 4000][i]); }
  }
  return {
    get disk() { return op && have.size > 0; }, open, has: u => (PK[u] && (u = PK[u][0]), mem.has(u) || have.has(key(u))),
    get(u) { const p_ = PK[u]; if (p_) return this.get(p_[0]).then(b => b.slice(p_[1], p_[1] + p_[2], p_[3])); if (mem.has(u)) return Promise.resolve(mem.get(u)); let p = fly.get(u); if (!p) { p = pull(u); fly.set(u, p); const q = () => fly.delete(u); p.then(q, q); } return p; },
    async drop(u) { if (PK[u]) u = PK[u][0]; mem.delete(u); if (!FP[u]) return; have.delete(key(u)); const c = await open(); if (c) try { await c.delete(key(u)); } catch (e) { } }
  };
})();
// 그림: 창고에서 꺼내 쓰고, 깨졌으면 버리고 다시 받는다
const again = async (u, fn) => { for (let i = 0; ; i++) try { if (i > 1 && !PK[u]) return await fn(FP[u] ? `${u}?h=${FP[u][0]}` : u); const o = URL.createObjectURL(await STORE.get(u)); try { return await fn(o); } finally { setTimeout(() => URL.revokeObjectURL(o), 5000); } } catch (e) { if (i > 2) throw e; if (i < 1) await STORE.drop(u); } };
const getJ = async u => { for (let i = 0; ; i++) try { return JSON.parse(await (await STORE.get(u)).text()); } catch (e) { if (i) throw e; await STORE.drop(u); } };
// 처음 한 번: 장수·병사·전장을 모두 받아야 시작할 수 있다. 음악과 이야기 그림은 그 뒤에 조용히 받는다
const BULK = {
  // 처음에는 첫 화면과 고른 장수, 땅·풀·소리처럼 어느 싸움에나 쓰는 것만 받고 시작한다. 나머지 장수는 뒤에서 이어 받고, 싸움에 나올 장수는 그 싸움이 열리기 전에 모두 갖춘다
  get need() { const h = (HEROES[store.get('hero', 'zhaoyun')] || HEROES.zhaoyun).model, m = new RegExp(`^m/(h_)?${h}(_n|_m)?\\.`); return Object.keys(FP).filter(u => m.test(u) || /^m\/sol/.test(u) || /^b\/(g_dirt|sky_changban|t_|th_|flora|mount|fx)/.test(u) || /^a\/(hit|sfx|fx|v_gr)\./.test(u)); },
  // 뒤에서 받는 차례: 고를 수 있는 장수 → 적장과 병사 옷 → 땅과 하늘 → 소리·이야기 그림 → 이야기 영상
  rank: u => /_2\.webp$|^b\/v_/.test(u) ? 5 : u[0] === 'm' ? (k => HORDER.some(h => HEROES[h].model === k) ? 0 : 1)(u.slice(2).replace(/^h_/, '').split(/[_.]/)[0]) : /^b\/(g_|sky_)/.test(u) ? 2 : 4, ok: false, bad: 0, left: 0,
  async run(show) {
    this.bad = 0; await STORE.open(); const size = u => FP[u][1], N = this.need, all = N.reduce((s, u) => s + size(u), 0), L = N.filter(u => !STORE.has(u)); let got = all - L.reduce((s, u) => s + size(u), 0); const first = got; show(got, all, first); let i = 0, bad = 0;
    await Promise.all(Array.from({ length: 8 }, async () => { while (i < L.length) { const u = L[i++]; try { await STORE.get(u); got += size(u); show(got, all, first); } catch (e) { bad++; } } }));
    this.bad = bad; this.ok = !bad; return this.ok;
  },
  async rest(busy) {
    const Q_ = Object.keys(FP).filter(u => !STORE.has(u)).map((u, i) => [this.rank(u), i, u]).sort((a, b) => a[0] - b[0] || a[1] - b[1]), tell = () => { const e = document.querySelector('#rest'); if (e) e.textContent = this.left > 2e6 ? `장수와 전장 받는 중 · ${Math.ceil(this.left / 1048576)}MB 남음` : ''; }; this.left = Q_.reduce((s, q) => s + FP[q[2]][1], 0); tell(); let i = 0;
    await Promise.all([0, 1, 2].map(async () => { while (i < Q_.length) { const u = Q_[i++][2]; if (!STORE.has(u) && (STORE.disk || u[0] !== 'a')) { while (busy()) await wait(1500); try { await STORE.get(u); } catch (e) { await wait(8000); } } this.left -= FP[u][1]; tell(); } })); this.left = 0; tell();
  }
};
// 배경 그림: 받는 동안에는 작은 그림을 깔아 둔다
const PICS = new Map(), PIC = {
  url(u) { let p = PICS.get(u); if (!p) { p = STORE.get(u).then(b => URL.createObjectURL(b)); p.catch(() => PICS.delete(u)); PICS.set(u, p); while (PICS.size > 6) { const k = PICS.keys().next().value; const q = PICS.get(k); PICS.delete(k); q.then(o => setTimeout(() => URL.revokeObjectURL(o), 20000), () => 0); } } else { PICS.delete(u); PICS.set(u, p); } return p; },
  set(e, u, low) { const t = e.pic = (e.pic || 0) + 1; e.style.backgroundImage = low || ''; this.url(u).then(o => { if (e.pic !== t) return; const i = new Image(); i.onload = i.onerror = () => { if (e.pic === t) e.style.backgroundImage = `url(${o})`; }; i.src = o; }).catch(() => 0); }
};
