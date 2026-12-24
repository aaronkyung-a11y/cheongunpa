// ───────────────────────── 13. 시작과 반복 ─────────────────────────
let lastT = 0, slowN = 0, fT = 0, fN = 0;
function frame(dt, skip) {
  if (UI.flat || CAM.mode === 'load') return;
  U.fc.value = damp(U.fc.value, CAM.mode === 'menu' ? .62 : CAM.cin || G.cine || G.lock ? .68 : .3, 6, dt || .016); // 얼굴을 비추는 빛
  if (CAM.mode === 'play' && G.P) { readInput(); if (!paused) { G.update(dt); camTick(dt); UI.frame(dt); } skyTick(paused ? 0 : dt); } else if (CAM.mode === 'menu') { MENU.tick(dt); skyTick(dt); }
  const f = CAM.mode === 'play' && G.P ? G.P.pos : _c.set(0, 0, 0), u = post.u; camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  const cy = CAM.mode === 'play' ? CAM.yaw : PI, R = CAM.mode === 'play' ? 21 : 13, F = CAM.mode === 'play' && !(G.cine) ? 7 : -3; const tx = Math.round((f.x + Math.sin(cy) * F) * 8) / 8, tz = Math.round((f.z + Math.cos(cy) * F) * 8) / 8; sun.target.position.set(tx, 0, tz); sun.position.set(tx, 0, tz).addScaledVector(W.sv, 45); const sc = sun.shadow.camera; if (sc.right !== R) { sc.left = -R; sc.right = R; sc.top = R; sc.bottom = -R; sc.updateProjectionMatrix(); } U.sunV.value.copy(W.sv).transformDirection(camera.matrixWorldInverse); skyM.position.copy(camera.position);
  if (CAM.mode === 'play' && G.P) { G.flash = Math.max(0, (G.flash || 0) - dt * 3.2); G.dmgT = Math.max(0, G.dmgT - dt * 2.4); const P = G.P, low = G.last_ && !G.over ? .2 + .1 * Math.sin(performance.now() * .0068) : 0, big = P.st === 'move' && P.mv && P.mv.name; u.rad.value = damp(u.rad.value, G.cine ? 0 : P.dash > 0 ? .07 : big ? .026 : G.slow > 0 ? .06 : 0, 12, dt); u.rad.value = Math.max(u.rad.value, IMP.rad); u.red.value = Math.max(G.dmgT * .5, low); u.mono.value = G.cine ? (t => smooth(.0, .16, t) * smooth(1.05, .98, t) * (t < .2 || t > .88 ? 1 : 0))(G.cine.co ? (G.cine.k || 0) * 1.05 : G.cine.t) : (G.final && G.oT < .5 ? 1 : 0) ; $('#flash').style.opacity = clamp(G.flash * .8 - .1); u.dark.value = 0; const dying = G.over === 1; u.low.value = damp(u.low.value, dying ? 1 : G.last_ ? .72 : 0, dying ? 1.2 : 4, dt); u.lbx.value = 0; fill.intensity = damp(fill.intensity, G.intro || G.open || dying || G.won || G.cine ? 1.7 : W.S.night ? 1.55 : 1.2, 6, dt); fill.color.set(W.S.rim); u.sat.value = W.sat; } else { u.low.value = 0; fill.intensity = 1.7; fill.color.set('#ffd8bc'); u.rad.value = u.red.value = u.mono.value = 0; }
  BLOB.tick(!Q.shadows && CAM.mode === 'play'); u.time.value += dt; IMP.tick(dt, u); skip || post.render();
}
function loop(t) {
  requestAnimationFrame(loop); const raw = (t - lastT) / 1000; lastT = t; if (raw <= 0 || document.hidden) return; const dt = Math.min(raw, .05); frame(dt);
  // 느린 기기에서는 해상도부터 조금씩 낮추고, 그래도 느리면 한 단계 내린다. 내려도 그대로면 기기가 정한 속도이므로 되돌린다.
  if (!paused && Q.auto !== 0 && CAM.mode === 'play') { fT += raw; fN++; if (fT > 2.2) { const fps = fN / fT; fT = fN = 0; tune(fps); } } else fT = fN = 0;
}
const TUNE = { was: 0, tries: 0, prev: null, cap: 0, slow: 0 };
function tune(fps) {
  const T = TUNE; if (T.prev) { const p = T.prev; T.prev = null; if (fps < p.fps * 1.07) { if (++T.tries >= 2) { Q.res = p.res; if (Q.level !== p.level) Q.level = p.level; Q.res = Math.max(.8, Q.res); applyQuality(); store.set('qa', { l: Q.level, r: Q.res }); T.cap = 1; return; } } else T.tries = 0; }
  if (T.cap) { if (fps < 21 && ++T.slow >= 3) { T.cap = T.slow = 0; T.tries = 0; } return; }
  if (fps < 41) { if (++T.slow < 2) return; T.slow = 0; const p = { fps, res: Q.res, level: Q.level }; if (Q.res > .82) Q.res = Math.max(.8, Q.res - (fps < 28 ? .2 : .1)); else if (Q.level > 0) { Q.level--; Q.res = 1; } else return; T.prev = p; applyQuality(); store.set('qa', { l: Q.level, r: Q.res }); } else T.slow = 0;
}
applyQuality(); setupUI(); MENU.enter(); UI.scr('title'); window.__cgp = 1; frame(.016); $('#load').classList.add('off');
// 첫 화면을 보는 동안 어느 전투에나 나오는 것들을 조용히 받아 둔다
function prefetch() { const c = navigator.connection; if (c && (c.saveData || /2g/.test(c.effectiveType || ''))) return; const L = []; for (const k of ['offA', 'offB', 'offC']) L.push(`m/${k}.json`, `m/h_${k}.json`, `m/${k}.webp`, `m/${k}_n.webp`, `m/${k}_m.webp`, `m/h_${k}.webp`, `m/h_${k}_n.webp`, `m/h_${k}_m.webp`); L.push('m/horse.json', 'm/horse.webp', 'm/horse_n.webp', 'm/horse_m.webp', 'm/prop.json', 'b/flora.webp', 'b/mount.webp'); (async () => { for (const u of L) { if (CAM.mode === 'play' || CAM.mode === 'load') await new Promise(r => setTimeout(r, 4000)); try { await (await fetch(FP[u] ? `${u}?h=${FP[u]}` : u, { priority: 'low' })).arrayBuffer(); } catch (e) { return; } } })(); }
if (!window.__TEST) setTimeout(prefetch, 3500);
if (!window.__TEST) requestAnimationFrame(t => { lastT = t; loop(t); });
