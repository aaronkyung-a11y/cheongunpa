// ───────────────────────── 13. 시작과 반복 ─────────────────────────
const FAIR = { diaochan: .26, sun: .26 }; // 살결이 흰 장수는 컷인에서 얼굴빛을 덜 비춘다(하얗게 날아가지 않게)
// 어두운 전장일수록 내 장수에게 빛을 더 준다
const HLK = () => window.__HL ?? (W.S.night || W.S.wet || W.S.flood ? .42 : .32);
let lastT = 0, slowN = 0, fT = 0, fN = 0;
function frame(dt, skip) {
  if (UI.flat || CAM.mode === 'load') return;
  U.fc.value = damp(U.fc.value, CAM.mode === 'menu' ? .62 : CAM.cin || G.cine || G.lock ? (G.cine && FAIR[(G.cine.A || G.P).L.id] || .68) : .3, 6, dt || .016); // 얼굴을 비추는 빛
  if (CAM.mode === 'play' && G.P) { readInput(); if (!paused && !G.picking) { G.update(dt); camTick(dt); UI.frame(dt); } skyTick(paused ? 0 : dt); } else if (CAM.mode === 'menu') { MENU.tick(dt); skyTick(dt); }
  if (CAM.mode === 'play' && G.P && G.P.rig.hl) { const h = G.P.rig.hl; h.value = damp(h.value, CAM.cin || G.cine || G.intro || G.open || G.over === 1 ? 0 : HLK(), 6, dt || .016); } // 싸우는 동안 내 장수를 밝힌다
  EAR.tick(dt); const f = CAM.mode === 'play' && G.P ? G.P.pos : _c.set(0, 0, 0), u = post.u; camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  const cy = CAM.mode === 'play' ? CAM.yaw : PI, R = CAM.mode === 'play' ? 21 : 13, F = CAM.mode === 'play' && !(G.cine) ? 7 : -3; const tx = Math.round((f.x + Math.sin(cy) * F) * 8) / 8, tz = Math.round((f.z + Math.cos(cy) * F) * 8) / 8; sun.target.position.set(tx, 0, tz); sun.position.set(tx, 0, tz).addScaledVector(W.sv, 45); const sc = sun.shadow.camera; if (sc.right !== R) { sc.left = -R; sc.right = R; sc.top = R; sc.bottom = -R; sc.updateProjectionMatrix(); } U.sunV.value.copy(W.sv).transformDirection(camera.matrixWorldInverse); skyM.position.copy(camera.position);
  if (CAM.mode === 'play' && G.P) { G.flash = Math.max(0, (G.flash || 0) - dt * 3.2); G.dmgT = Math.max(0, G.dmgT - dt * 2.4); const P = G.P, low = G.last_ && !G.over ? .2 + .1 * Math.sin(performance.now() * .0068) : 0, big = P.st === 'move' && P.mv && P.mv.name; u.rad.value = damp(u.rad.value, G.cine ? 0 : P.dash > 0 ? .07 : big ? .026 : G.slow > 0 ? .06 : 0, 12, dt); u.rad.value = Math.max(u.rad.value, IMP.rad); u.red.value = Math.max(G.dmgT * .5, low); u.mono.value = G.cine ? (t => smooth(.0, .16, t) * smooth(1.05, .98, t) * (t < .2 || t > .88 ? 1 : 0))(G.cine.co ? (G.cine.k || 0) * 1.05 : G.cine.t) : (G.final && G.oT < .5 ? 1 : 0) ; $('#flash').style.opacity = clamp(G.flash * .8 - .1); u.dark.value = 0; const dying = G.over === 1; u.low.value = damp(u.low.value, dying ? 1 : G.last_ ? .72 : 0, dying ? 1.2 : 4, dt); u.lbx.value = 0; fill.intensity = damp(fill.intensity, G.intro || G.open || dying || G.won || G.cine ? 1.7 : W.S.night ? 1.55 : 1.2, 6, dt); fill.color.set(W.S.rim); u.sat.value = W.sat; } else { u.low.value = 0; fill.intensity = 1.7; fill.color.set('#ffd8bc'); u.rad.value = u.red.value = u.mono.value = 0; }
  BLOB.tick(CAM.mode === 'play' && !G.cine, Q.shadows); u.time.value += dt; IMP.tick(dt, u); skip || post.render();
}
function loop(t) {
  requestAnimationFrame(loop); if (!BULK.ok && t - lastT < 45) return; const raw = (t - lastT) / 1000; lastT = t; if (raw <= 0 || document.hidden) return; const dt = Math.min(raw, .05); frame(dt);
  // 느린 기기에서는 해상도부터 조금씩 낮추고, 그래도 느리면 한 단계 내린다. 내려도 그대로면 기기가 정한 속도이므로 되돌린다.
  if (!paused && Q.auto !== 0 && CAM.mode === 'play') { fT += raw; fN++; if (fT > 2.2) { const fps = fN / fT; fT = fN = 0; tune(fps); } } else fT = fN = 0;
}
const TUNE = { was: 0, tries: 0, prev: null, cap: 0, slow: 0 };
function tune(fps) {
  const T = TUNE; if (T.prev) { const p = T.prev; T.prev = null; if (fps < p.fps * 1.07) { if (++T.tries >= 2) { Q.res = p.res; if (Q.level !== p.level) Q.level = p.level; Q.res = Math.max(.8, Q.res); applyQuality(); store.set('qa', { l: Q.level, r: Q.res }); T.cap = 1; return; } } else T.tries = 0; }
  if (T.cap) { if (fps < 21 && ++T.slow >= 3) { T.cap = T.slow = 0; T.tries = 0; } return; }
  if (fps < 41) { if (++T.slow < 2) return; T.slow = 0; const p = { fps, res: Q.res, level: Q.level }; if (Q.res > .82) Q.res = Math.max(.8, Q.res - (fps < 28 ? .2 : .1)); else if (Q.level > 0) { Q.level--; Q.res = 1; } else return; T.prev = p; applyQuality(); store.set('qa', { l: Q.level, r: Q.res }); } else T.slow = 0;
}
applyQuality(); setupUI(); MENU.enter(); UI.scr('title'); window.__cgp = 1; window.__TEST ? THUMB.go() : setTimeout(() => THUMB.go(), 1500); frame(.016); $('#load').classList.add('off');
// 첫 화면: 다 받을 때까지 '눌러서 시작' 대신 얼마나 받았는지 보여 준다
function boot() {
  const T = $('#tap'), s = T.children[0], d = $('#dl'), go = $('#dlgo'), mb = b => (b / 1048576).toFixed(b < 1e7 ? 1 : 0); let at = 0, tm = 0;
  const run = () => { T.classList.add('wait'); s.textContent = '장수들을 부르는 중'; d.style.display = ''; go.style.display = 'none'; at = performance.now(); clearInterval(tm); tm = setInterval(() => { if (performance.now() - at > 25000) go.style.display = ''; }, 1000); Promise.race([Promise.all([loadModel(HEROES[MENU.hero].model), SOL.load()]), wait(8000)]).then(() => BULK.run((g, all, first) => { at = performance.now(); go.style.display = 'none'; const k = g / all; s.textContent = `장수들을 부르는 중 ${Math.floor(k * 100)}%`; d.children[0].style.transform = `scaleX(${k})`; d.children[1].textContent = `${mb(g)} / ${mb(all)} MB · ${first > all * .5 ? '바뀐 것만 새로 받습니다' : '처음 한 번만 받습니다'}`; })).then(ok => { clearInterval(tm); if (ok) return done(); T.classList.remove('wait'); s.textContent = '눌러서 다시 받기'; d.children[1].textContent = '인터넷이 끊겨 다 받지 못했습니다'; go.style.display = ''; }); };
  const done = () => { BULK.ok = true; clearInterval(tm); T.classList.remove('wait'); s.textContent = '눌러서 시작'; d.style.display = go.style.display = 'none'; if (!this_.r) { this_.r = 1; BULK.rest(() => CAM.mode === 'play' || CAM.mode === 'load'); } }, this_ = {};
  BULK.again = run; go.onclick = e => { e.stopPropagation(); done(); }; run();
}
if (window.__TEST && !window.__BULK) BULK.ok = true; else boot();
if (!window.__TEST) requestAnimationFrame(t => { lastT = t; loop(t); });
