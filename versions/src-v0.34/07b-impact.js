// ───────────────────────── 07b. 타격감: 번쩍임·파편·충격 화면 ─────────────────────────
const FEEL = { on: store.get('feel', 1), k: 1, set(v) { this.on = v; this.k = v ? 1 : .45; store.set('feel', v); }, buzz(p) { if (!this.on || !UI.touch) return; try { navigator.vibrate && navigator.vibrate(p); } catch (e) { } } }; FEEL.k = FEEL.on ? 1 : .45;
// ── 맞은 자리에서 터지는 빛살(화면을 향한다) ──
const Bursts = (() => {
  const G_ = new THREE.Group(); FXG.add(G_); const g = new THREE.PlaneGeometry(2, 2), pool = []; for (let i = 0; i < 16; i++) {
    const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ ...PM, depthTest: false, uniforms: { t: { value: 0 }, c: { value: C('#fff') }, c2: { value: C('#fff') }, s: { value: 1 }, sd: { value: 0 }, big: { value: 0 }, nz: { value: noiseTex } }, vertexShader: 'uniform float s;varying vec2 q;void main(){q=position.xy;vec4 mv=modelViewMatrix*vec4(0.,0.,0.,1.);mv.xy+=position.xy*s;gl_Position=projectionMatrix*mv;}', fragmentShader: `varying vec2 q;uniform float t,sd,big;uniform vec3 c,c2;uniform sampler2D nz;
    void main(){float r=length(q),a=atan(q.y,q.x)*.1591549;float n=texture2D(nz,vec2(a*2.+sd,sd*3.1)).r,n2=texture2D(nz,vec2(a*7.+sd*2.,.37+sd)).g;float e=1.-pow(1.-t,3.);
    float L=mix(.22,1.,smoothstep(.42,.86,n*.62+n2*.5))*(.35+.65*e),in_=e*.9*L;float ray=smoothstep(L,L*.35,r)*smoothstep(in_-.28,in_+.02,r)*smoothstep(.36,.66,n2*.55+n*.5);
    float core=exp(-r*r*mix(34.,90.,t))*(1.-smoothstep(.0,.6,t));float hal=exp(-r*r*5.)*(1.-t)*.35;float k=(1.-t*t);
    vec3 o=mix(c,c2,smoothstep(.34,.0,r))*ray*k*(1.05+big*.35)+c2*core*(1.-big*.25)+c*hal*(.5-big*.15);gl_FragColor=vec4(o,clamp(ray*k*.25+core*.35,0.,1.));if(o.r+o.g+o.b<.006)discard;}` })); m.visible = false; m.frustumCulled = false; m.renderOrder = 31; G_.add(m); pool.push(m);
  } let k = 0; return { g: G_, get() { for (let i = 0; i < 16; i++) { const m = pool[(k + i) % 16]; if (!m.visible) { k = (k + i + 1) % 16; m.visible = true; return m; } } return null; } };
})();
FX.burst = (x, y, z, s, c = '#ff9a4a', c2 = '#fff6e0', d = .2, big = 0) => { const m = Bursts.get(); if (!m) return; const u = m.material.uniforms; m.position.set(x, y, z); u.s.value = s; u.c.value.set(c); u.c2.value.set(c2); u.sd.value = rnd(); u.big.value = big; if (FXT.on.value) { u.c.value.multiplyScalar(.62); u.c2.value.multiplyScalar(.7); FX.clash(x, y, z, s * (big ? .95 : .8), c, d * 1.5); } return FX.run(d, t => u.t.value = t, () => m.visible = false); };
// ── 갑옷 조각·투구·부러진 칼: 땅에 튀고 구른다 ──
const Debris = (() => {
  const plate = (() => { const g = new THREE.BoxGeometry(.15, .2, .018, 3, 2, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); p.setZ(i, p.getZ(i) - x * x * 3.2 + (y < 0 ? -.012 : 0)); if (y < -.05) p.setX(i, x * .78); } g.computeVertexNormals(); return g; })();
  const helm = (() => { const g = new THREE.LatheGeometry([[.0, .17], [.05, .165], [.1, .135], [.135, .08], [.15, 0], [.2, -.02], [.195, -.03], [.14, -.012]].map(q => new THREE.Vector2(q[0], q[1])), 14); return g; })();
  const blade = (() => { const g = new THREE.ConeGeometry(.045, .5, 4, 1); g.scale(1, 1, .28); return g; })();
  const wood = (() => { const g = new THREE.CylinderGeometry(.018, .022, .7, 5); return g; })();
  const mat = (o) => new THREE.MeshStandardMaterial({ color: '#ffffff', side: THREE.DoubleSide, ...o }), z = new M4().makeScale(0, 0, 0), K = {};
  for (const [k, g, m, n, s] of [['plate', plate, mat({ roughness: .5, metalness: .55 }), 84, 1], ['helm', helm, mat({ roughness: .46, metalness: .6 }), 14, 1], ['blade', blade, mat({ roughness: .3, metalness: .8 }), 24, 1], ['wood', wood, mat({ roughness: .9 }), 24, 1]]) { const im = new THREE.InstancedMesh(g, m, n); im.frustumCulled = false; im.castShadow = true; im.renderOrder = 1; FXG.add(im); for (let i = 0; i < n; i++) { im.setMatrixAt(i, z); im.setColorAt(i, col('#777')); } K[k] = { im, n, i: 0, live: 1, L: Array.from({ length: n }, () => ({ l: 0, p: new V3(), v: new V3(), q: new Quat(), w: new V3(), s: 1, r: 0 })) }; }
  return {
    one(k, x, y, zz, vx, vy, vz, c, s = 1) { const D = K[k], i = D.i = (D.i + 1) % D.n, r = D.L[i]; r.l = rand(2.2, 3.6); r.p.set(x, y, zz); r.v.set(vx, vy, vz); r.w.set(rand(-16, 16), rand(-16, 16), rand(-16, 16)); r.q.setFromEuler(_e.set(rnd() * 6, rnd() * 6, 0)); r.s = s; r.r = 0; D.im.setColorAt(i, col(c)); D.im.instanceColor.needsUpdate = true; D.live = 1; },
    up(dt) { for (const k in K) { const D = K[k]; if (!D.live) continue; D.live = 0; D.L.forEach((r, i) => { if (r.l <= 0) return; r.l -= dt; D.live = 1; if (r.r < 3) { r.v.y -= 21 * dt; r.p.addScaledVector(r.v, dt); const gy = W.h(r.p.x, r.p.z) + .05 * r.s; if (r.p.y < gy) { r.p.y = gy; r.r++; r.v.y *= -.38; r.v.x *= .55; r.v.z *= .55; r.w.multiplyScalar(.5); if (r.r === 1 && rnd() < .3) FX.dust(r.p.x, r.p.z, 1, .05, .8, 0, .2); } _q.setFromEuler(_e.set(r.w.x * dt, r.w.y * dt, r.w.z * dt)); r.q.premultiply(_q); } const s = r.s * clamp(r.l * 2.4); D.im.setMatrixAt(i, r.l > 0 ? _m.compose(r.p, r.q, _a.set(s, s, s)) : z); }); D.im.instanceMatrix.needsUpdate = true; } },
    clear() { for (const k in K) { const D = K[k]; D.L.forEach((r, i) => { r.l = 0; D.im.setMatrixAt(i, z); }); D.im.instanceMatrix.needsUpdate = true; } }
  };
})();
{ const up = Rocks.up, cl = Rocks.clear; Rocks.up = dt => { up(dt); Debris.up(dt); }; Rocks.clear = () => { cl(); Debris.clear(); }; }
const IRON = ['#4a4c54', '#5c5a5a', '#6e6a66', '#3c3a40', '#84705a'];
// 갑옷이 깨져 흩어진다. dir 쪽으로 날아간다
FX.shatter = (x, y, z, dir, n = 8, sp = 7, c = '#7a2418', o = {}) => {
  n = Math.round(n * [.5, .8, 1][Q.level]); for (let i = 0; i < n; i++) { const a = dir + rand(-.8, .8), s = sp * rand(.35, 1.15); Debris.one('plate', x + rand(-.2, .2), y + rand(-.3, .4), z + rand(-.2, .2), Math.sin(a) * s, rand(2.5, 7.5), Math.cos(a) * s, rnd() < .16 ? c : pick(IRON), rand(.7, 1.35)); }
  const L = (k, p, c, q = 1) => { if (rnd() < p) { const a = dir + rand(-.7, .7), s = sp * rand(.4, .9); Debris.one(k, x, y + .4, z, Math.sin(a) * s, rand(5, 9.5), Math.cos(a) * s, c, q); } }; L('helm', o.helm ?? .5, pick(IRON), 1.05); L('blade', .5, '#aeb6be'); L('wood', .4, '#4a3526');
};
// 붉은 먹이 부챗살로 튄다
FX.gush = (x, y, z, dir, n = 14, sp = 9, w = .55, c = '#5a0808') => { const k = col(c), k2 = col('#6e0d08'); P1(n, () => { const a = dir + rand(-w, w), s = sp * rand(.25, 1.1); Parts.one(x, y + rand(-.2, .3), z, Math.sin(a) * s, rand(.6, 5), Math.cos(a) * s, 4, rand(.03, .11), rand(.3, .65), rnd() < .25 ? k2 : k, 17, 1.3); }); };
// ── 충격 화면: 물결·색 갈라짐·먹빛 한순간 ──
const IMP = {
  f: 0, sh: 0, sa: 0, ca: 0, rad: 0, x: .5, y: .5, last: -9, px: 0, pz: 0, roll: 0, fk: 0,
  at(x, y, z) { _a.set(x, y, z).project(camera); if (_a.z < 1) { this.x = clamp(_a.x * .5 + .5, .12, .88); this.y = clamp(_a.y * .5 + .5, .15, .85); } else this.x = this.y = .5; },
  wave(a = .03) { this.sh = .02; this.sa = Math.max(this.sa, a * FEEL.k); }, frame(t = .055) { const n = performance.now() / 1000; if (!FEEL.on || n - this.last < 1.1) return; this.last = n; this.f = t; },
  // 카메라를 dir 쪽으로 툭 민다
  kick(dir, a) { a *= FEEL.k; this.px = clamp(this.px + Math.sin(dir) * a, -.9, .9); this.pz = clamp(this.pz + Math.cos(dir) * a, -.9, .9); },
  tick(dt, u) { this.f -= dt; Bursts.g.visible = Cuts.g.visible = Sheet.visible = !(this.f > 0); if (this.sa > 0) { this.sh += dt * 2.5; this.sa = Math.max(0, this.sa - dt * .075 - this.sa * dt * 3.2); } this.ca = damp(this.ca, 0, 9, dt); this.rad = damp(this.rad, 0, 6.5, dt); this.px = damp(this.px, 0, 9, dt); this.pz = damp(this.pz, 0, 9, dt); this.roll = damp(this.roll, 0, 7, dt); this.fk = damp(this.fk, 0, 7.5, dt); u.imp.value = this.f > 0 ? 1 : 0; u.shk.value.set(this.x, this.y, this.sh, this.sa); u.ca.value = this.ca; u.ctr.value.set(lerp(.5, this.x, clamp(this.rad * 14)), lerp(.5, this.y, clamp(this.rad * 14))); }
};
