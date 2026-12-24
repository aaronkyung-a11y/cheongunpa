// ───────────────────────── 13. 시작과 반복 ─────────────────────────
let lastT = 0, slowN = 0, fT = 0, fN = 0;
function frame(dt, skip) {
  if (UI.flat || CAM.mode === 'load') return;
  if (CAM.mode === 'play' && G.P) { readInput(); if (!paused) { G.update(dt); camTick(dt); UI.frame(dt); } skyTick(paused ? 0 : dt); } else if (CAM.mode === 'menu') { MENU.tick(dt); skyTick(dt); }
  const f = CAM.mode === 'play' && G.P ? G.P.pos : _c.set(0, 0, 0), u = post.u; camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  const cy = CAM.mode === 'play' ? CAM.yaw : PI, R = CAM.mode === 'play' ? 21 : 13, F = CAM.mode === 'play' && !(G.cine) ? 7 : -3; const tx = Math.round((f.x + Math.sin(cy) * F) * 8) / 8, tz = Math.round((f.z + Math.cos(cy) * F) * 8) / 8; sun.target.position.set(tx, 0, tz); sun.position.set(tx, 0, tz).addScaledVector(W.sv, 45); const sc = sun.shadow.camera; if (sc.right !== R) { sc.left = -R; sc.right = R; sc.top = R; sc.bottom = -R; sc.updateProjectionMatrix(); } U.sunV.value.copy(W.sv).transformDirection(camera.matrixWorldInverse); skyM.position.copy(camera.position);
  if (CAM.mode === 'play' && G.P) { G.flash = Math.max(0, (G.flash || 0) - dt * 3.2); G.dmgT = Math.max(0, G.dmgT - dt * 2.4); const P = G.P, low = G.last_ && !G.over ? .2 + .1 * Math.sin(performance.now() * .0068) : 0, big = P.st === 'move' && P.mv && P.mv.name; u.rad.value = damp(u.rad.value, G.cine ? 0 : P.dash > 0 ? .07 : big ? .026 : G.slow > 0 ? .06 : 0, 12, dt); u.red.value = Math.max(G.dmgT * .5, low); u.mono.value = G.cine ? smooth(.0, .16, G.cine.t) * smooth(1.05, .98, G.cine.t) * (G.cine.t < .2 || G.cine.t > .88 ? 1 : 0) : (G.final && G.oT < .5 ? 1 : 0) ; $('#flash').style.opacity = clamp(G.flash * .8 - .1); u.dark.value = 0; const dying = G.over === 1; u.low.value = damp(u.low.value, dying ? 1 : G.last_ ? .72 : 0, dying ? 1.2 : 4, dt); u.lbx.value = 0; fill.intensity = damp(fill.intensity, G.intro || G.open || dying || G.won || G.cine ? 1.7 : 1.0, 6, dt); fill.color.set(W.S.rim); u.sat.value = W.sat; } else { u.low.value = 0; fill.intensity = 1.7; fill.color.set('#ffd8bc'); u.rad.value = u.red.value = u.mono.value = 0; }
  u.time.value += dt; skip || post.render();
}
function loop(t) {
  requestAnimationFrame(loop); const raw = (t - lastT) / 1000; lastT = t; if (raw <= 0 || document.hidden) return; const dt = Math.min(raw, .05); frame(dt);
  // 느린 기기에서는 화질을 스스로 낮춘다
  if (!paused && Q.auto !== 0) { fT += raw; fN++; if (fT > 2.5) { const fps = fN / fT; fT = fN = 0; if (fps < 38 && Q.level > 0) { if (++slowN >= 2) { slowN = 0; Q.level--; applyQuality(); } } else slowN = 0; } }
}
applyQuality(); setupUI(); MENU.enter(); UI.scr('title'); window.__cgp = 1; frame(.016); $('#load').classList.add('off');
if (!window.__TEST) requestAnimationFrame(t => { lastT = t; loop(t); });
