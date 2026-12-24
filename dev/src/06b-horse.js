// ───────────────────────── 06b. 군마 ─────────────────────────
// 다리·목·꼬리는 정점 셰이더가 움직인다. iA=[걸음 위상, 걸음 세기, 앞발 들기, 숙임] iC=[털빛, 번쩍임] iT=[안장깔개 색, 갈기·다리 짙기]
const GALLOP = `attribute vec4 hA,hB,iA,iC,iT;attribute float hC;
void rh(inout vec3 p,inout vec3 n,vec2 o,float a){float c=cos(a),s=sin(a);p.yz-=o;p.yz=vec2(p.y*c-p.z*s,p.y*s+p.z*c);p.yz+=o;n.yz=vec2(n.y*c-n.z*s,n.y*s+n.z*c);}
void gallop(inout vec3 p,inout vec3 n){float ph=iA.x+hA.z,w=iA.y,re=iA.z,k=hB.w;
 if(k<1.5){float s=sin(ph),c=cos(ph),f=max(0.,c),fo=k>.5?1.:0.;float kn=w*(f*(fo>.5?1.55:.95)+.1)+re*fo*1.5,hp=-w*(s*(fo>.5?.72:.66)+(fo>.5?.16:-.08))-re*(fo>.5?.75:-.42);
  if(hB.z>.002)rh(p,n,hB.xy,kn*hB.z);if(hA.w>.002)rh(p,n,hA.xy,hp*hA.w);}
 else if(k<2.5)rh(p,n,hA.xy,hA.w*(w*(.2+.13*sin(iA.x+1.2))-re*.3+iA.w));
 else{float d=max(0.,hA.x-p.y);rh(p,n,hA.xy,hA.w*(.08+w*(.62+.14*sin(iA.x*1.+d*2.6))+.05*sin(iA.x*.31+d*3.)));p.x+=hA.w*sin(iA.x*.5+d*3.4)*.09*d;}}`;
const horseHook = s => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + GALLOP + 'varying vec4 vHC,vHT;varying float vPt;').replace('#include <beginnormal_vertex>', 'vec3 lp=position,objectNormal=normal;gallop(lp,objectNormal);').replace('#include <begin_vertex>', 'vec3 transformed=lp;vHC=iC;vHT=iT;vPt=hC;'); };
const horseDepth = (() => { const m = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }); m.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + GALLOP).replace('#include <begin_vertex>', 'vec3 transformed=position,nn_=normal;gallop(transformed,nn_);'); }; return m; })();
const HORSE = {
  p: null, ok: 0, g: {}, N: { hi: 11, lo: 26 },
  load() { return this.p = this.p || (async () => { try { const [j, c, n, r] = await Promise.all([fetch('m/horse.json').then(r => { if (!r.ok) throw 0; return r.json(); }), loadTex('m/horse.webp', 1), loadTex('m/horse_n.webp'), loadTex('m/horse_m.webp')]); const F = (s, k) => { const i = new Int16Array(B64(s)), f = new Float32Array(i.length); for (let q = 0; q < i.length; q++)f[q] = i[q] / 32767 * 4; return new THREE.BufferAttribute(f, k); };
    const m = this.mat = new THREE.MeshStandardMaterial({ map: c, normalMap: n, metalnessMap: r, roughnessMap: r, metalness: 1, roughness: 1, normalScale: new THREE.Vector2(1, -1) }); m.onBeforeCompile = s => { Object.assign(s.uniforms, { uSunV: U.sunV, uRim: U.rim, uRimK: U.rimK }); horseHook(s); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec4 vHC,vHT;varying float vPt;uniform vec3 uSunV,uRim;uniform float uRimK;')
      .replace('#include <map_fragment>', `#include <map_fragment>
{vec3 t=diffuseColor.rgb;float mx=max(t.r,max(t.g,t.b)),mn=min(t.r,min(t.g,t.b)),st=(mx-mn)/max(mx,1e-3);float co=smoothstep(.075,.2,mx)*(1.-smoothstep(.2,.42,st)),rd=smoothstep(.5,.74,(t.r-max(t.g,t.b))/max(t.r,1e-3))*smoothstep(.02,.05,t.r);
 float l=dot(t,vec3(.3,.59,.11));vec3 k=vHC.rgb*(l*1.5+.1)*mix(1.,.34,vPt*vHT.w);t=mix(t,k,co);t=mix(t,vHT.rgb*(t.r*2.+.012),rd);diffuseColor.rgb=t;}`)
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n' + TOVIEW).replace('#include <opaque_fragment>', `float fr=fr_;outgoingLight+=uRim*pow(fr,3.2)*saturate(dot(normal,uSunV)*.6+.4)*uRimK*(.22+diffuseColor.rgb*1.2);outgoingLight=outgoingLight*(1.+vHC.a*1.5)+vec3(.09,.05,.03)*vHC.a;
#include <opaque_fragment>`); }; m.customProgramCacheKey = () => 'horse';
    for (const k of ['hi', 'lo']) { const o = j[k], N = this.N[k], g = new THREE.BufferGeometry(); g.setAttribute('position', F(o.p, 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Int8Array(B64(o.nr)), 4, true)); g.setAttribute('uv', new THREE.BufferAttribute(new Uint16Array(B64(o.uv)), 2, true)); g.setAttribute('hA', F(o.A, 4)); g.setAttribute('hB', F(o.B, 4)); g.setAttribute('hC', new THREE.BufferAttribute(new Uint8Array(B64(o.C)), 1, true)); g.setIndex(new THREE.BufferAttribute(new Uint16Array(B64(o.i)), 1)); const A = {}; for (const a of ['iA', 'iC', 'iT']) { A[a] = new THREE.InstancedBufferAttribute(new Float32Array(N * 4), 4); A[a].setUsage(THREE.DynamicDrawUsage); g.setAttribute(a, A[a]); } const im = new THREE.InstancedMesh(g, m, N); im.customDepthMaterial = horseDepth; im.castShadow = im.receiveShadow = true; im.frustumCulled = false; im.count = 0; scene.add(im); this.g[k] = { im, A, n: 0, N }; } this.ok = 1; } catch (e) { this.p = null; } })(); },
  begin() { if (this.ok) for (const k in this.g) this.g[k].n = 0; },
  // 안장 자리(1.5m)를 축으로 앞뒤로 흔들린다. 탄 사람도 같은 행렬을 쓴다
  mtx(M, x, y, z, yaw, pitch, up = 0, s = 1) { const c = Math.cos(pitch), n = Math.sin(pitch), cy = Math.cos(yaw), sy = Math.sin(yaw), H = 1.5 * s; return M.set(cy * s, sy * n * s, sy * c * s, x - sy * n * H, 0, c * s, -n * s, y + up + H - c * H, -sy * s, cy * n * s, cy * c * s, z - cy * n * H, 0, 0, 0, 1); },
  put(k, M, ph, w, re, nd, c, fl, t, pt) { const g = this.g[k]; if (!g || g.n >= g.N) return; const i = g.n++, j = i * 4; M.toArray(g.im.instanceMatrix.array, i * 16); g.A.iA.array.set([ph, w, re, nd], j); g.A.iC.array.set([c.r, c.g, c.b, fl], j); g.A.iT.array.set([t.r, t.g, t.b, pt], j); },
  end() { if (this.ok) for (const k in this.g) { const g = this.g[k]; g.im.count = g.n; if (g.n) g.im.instanceMatrix.needsUpdate = g.A.iA.needsUpdate = g.A.iC.needsUpdate = g.A.iT.needsUpdate = true; } },
  clear() { this.begin(); this.end(); }
};
// 장수마다 타는 말: 털빛, 갈기·다리 짙기, 이름
const STEED = { zhaoyun: ['#e9e4da', .05, '백마'], guanyu: ['#6a1c0d', .78, '적토마'], zhangfei: ['#231f20', .3, '오추마'], zhuge: ['#8d8f94', .45, '회색 군마'], xiahou: ['#3a2a22', .7, '흑갈마'], ganning: ['#6a4a34', .85, '갈색 군마'], lubu: ['#741a0c', .82, '적토마'], diaochan: ['#c9b49a', .35, '황백마'], sun: ['#7a4a30', .8, '밤색 군마'], machao: ['#d9cdb4', .2, '서량 백마'], zhangliao: ['#2b2c33', .4, '철청마'], dianwei: ['#4a3526', .8, '큰 군마'] };
const COATS = ['#4a3324', '#5b3f2a', '#2c2422', '#6f5136', '#3a2c26', '#7d756c'].map(C);
