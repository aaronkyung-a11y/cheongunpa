// ───────────────────────── 02a. 공기와 불빛 ─────────────────────────
// 모든 재질에 함께 먹는 두 가지: (1) 해 쪽으로 갈수록 밝게 번지고 땅에 낮게 깔리는 안개, (2) 횃불·불길·기술이 둘레를 비추는 빛
const AIR = { d: { x: 0, y: 1, z: 0, w: 0 }, c: { x: 1, y: .8, z: .6 }, m: { x: 0, y: .5, z: 0 }, fp: new Float32Array(32), fc: new Float32Array(32), L: [], k: 1, lk: 1 };
{
  const SC = THREE.ShaderChunk, U_ = { uAir: { value: AIR.d }, uAirC: { value: AIR.c }, uMist: { value: AIR.m }, uFlk: { value: AIR.fp }, uFlc: { value: AIR.fc } };
  for (const k of ['standard', 'physical', 'lambert', 'basic', 'phong']) if (THREE.ShaderLib[k]) Object.assign(THREE.ShaderLib[k].uniforms, U_); // 값은 객체째 넘겨 모든 재질이 같은 것을 본다
  SC.fog_pars_vertex = SC.fog_pars_vertex.replace('varying float vFogDepth;', 'varying float vFogDepth;varying vec3 vFogW;');
  SC.fog_vertex = SC.fog_vertex.replace('vFogDepth = - mvPosition.z;', 'vFogDepth = - mvPosition.z;vFogW=(vec4(mvPosition.xyz,0.)*viewMatrix).xyz;');
  SC.fog_pars_fragment = SC.fog_pars_fragment.replace('varying float vFogDepth;', 'varying float vFogDepth;varying vec3 vFogW;uniform vec4 uAir;uniform vec3 uAirC,uMist;uniform vec4 uFlk[8],uFlc[8];');
  SC.fog_fragment = `#ifdef USE_FOG
{float fd_=length(vFogW),fh_=cameraPosition.y+vFogW.y,sc_=max(dot(vFogW/max(fd_,.01),uAir.xyz),0.);
float ff_=smoothstep(fogNear,fogFar,vFogDepth),ms_=(1.-exp(-max(fd_-7.,0.)*uMist.x))*exp(-max(fh_,0.)*uMist.y);
ff_=1.-(1.-ff_)*(1.-ms_);
#ifdef CARD
ff_*=.62;sc_*=.5;
#endif
sc_=pow(sc_,5.)*uAir.w;
gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor*(1.+.18*ms_)+uAirC*sc_,ff_);gl_FragColor.rgb+=uAirC*sc_*.16*smoothstep(4.,60.,fd_)*(1.-ff_);}
#endif`;
  SC.lights_fragment_end += `
#ifdef USE_FOG
{vec3 fs_=vec3(0.),fg_=vec3(0.),V_=normalize(vViewPosition);
for(int i_=0;i_<8;i_++){vec4 f_=uFlk[i_];if(f_.w<=0.)break;vec3 l_=f_.xyz-cameraPosition-vFogW;float d_=dot(l_,l_),r_=f_.w*f_.w;if(d_>=r_)continue;float a_=1.-d_/r_;a_*=a_/(1.+d_*.14);vec3 q_=normalize((viewMatrix*vec4(l_,0.)).xyz);fs_+=uFlc[i_].rgb*a_*max(0.,dot(normal,q_)*.78+.22);
#ifdef STANDARD
fg_+=uFlc[i_].rgb*a_*pow(max(dot(normal,normalize(q_+V_)),0.),22.);
#endif
}
reflectedLight.directDiffuse+=fs_*BRDF_Lambert(material.diffuseColor);
#ifdef STANDARD
reflectedLight.directSpecular+=fg_*material.specularColor*(1.-roughnessFactor*.8)*1.6;
#endif
}
#endif`;
}
// 잠깐 켜졌다 꺼지는 빛(기술·폭발·벼락)
AIR.lamp = (x, y, z, c, p = 14, d = .35, r = 11) => { const L = AIR.L; if (L.length > 5) L.shift(); const k = C(c); p *= AIR.lk; L.push({ x, y, z, r: k.r * p, g: k.g * p, b: k.b * p, R: r, d, t: 0 }); };
AIR.tick = (dt, cx, cz) => {
  const P = AIR.fp, K = AIR.fc, N = [3, 6, 8][Q.level]; let n = 0; const add = (x, y, z, R, r, g, b) => { if (n >= N) return; P[n * 4] = x; P[n * 4 + 1] = y; P[n * 4 + 2] = z; P[n * 4 + 3] = R; K[n * 4] = r; K[n * 4 + 1] = g; K[n * 4 + 2] = b; n++; };
  for (let i = AIR.L.length - 1; i >= 0; i--) { const l = AIR.L[i]; l.t += dt; if (l.t >= l.d) { AIR.L.splice(i, 1); continue; } const k = (1 - l.t / l.d) ** 1.6; add(l.x, l.y, l.z, l.R, l.r * k, l.g * k, l.b * k); }
  if (W.fires && (W.fires.length || W.lamps && W.lamps.length)) { const F = AIR.F || (AIR.F = []); F.length = 0; for (const f of W.fires) { const d = hyp(f[0] - cx, f[2] - cz); if (d < 46) F.push([d, f]); } for (const l of W.lamps || []) if (l.on) { const d = hyp(l.x - cx, l.z - cz); if (d < 46) F.push([d - 4, l.f_ || (l.f_ = [l.x, 2.3, l.z, .34])]); } F.sort((a, b) => a[0] - b[0]); const T = U.time.value; for (const [, f] of F) { const s = Math.min(2.6, f[3]), e = f[0] * 1.7 + f[2], q = .8 + .13 * Math.sin(T * 11 + e) + .1 * Math.sin(T * 17.3 + e * 2.1); const p = 52 * s ** .6 * q * AIR.k; add(f[0], f[1] + .5 + s * .3, f[2], 10 + s * 5.5, p, p * .37, p * .1); } }
  if (n < 8) P[n * 4 + 3] = 0;
};
// 전장에 맞춘다: 해 쪽 안개빛, 낮은 안개, 불빛 세기
AIR.set = S => { const v = W.sv, k = C(S.sun[0]), n = S.night; Object.assign(AIR.d, { x: v.x, y: v.y * .55, z: v.z, w: S.airS ?? (n ? .06 : S.wet ? .08 : .15) }); { const l = Math.hypot(AIR.d.x, AIR.d.y, AIR.d.z); AIR.d.x /= l; AIR.d.y /= l; AIR.d.z /= l; } Object.assign(AIR.c, { x: k.r, y: k.g, z: k.b }); Object.assign(AIR.m, { x: S.mist ?? (S.snow ? .016 : S.wet || S.flood ? .014 : n ? .011 : .008), y: .42 }); AIR.k = n ? 1 : S.snow || S.wet ? .7 : .42; AIR.lk = n ? 1 : S.wet || S.snow ? .75 : .42; AIR.L.length = 0; };
// 전장마다 빛깔을 고른다. 한 가지 색으로 덮이지 않게 땅빛을 얼마쯤 중립으로 돌리고, 그늘은 차게 볕은 따뜻하게 가른다
const GRD_ = { warm: { sh: [.86, .97, 1.16], hi: [1.05, 1, .93] }, cool: { sh: [.9, .98, 1.12], hi: [1.1, 1, .88] } };
TONE_.set = (id, S) => { const g = S.gd || {}, u = post.u, n = S.night || S.wet || S.snow; const b = GRD_[n ? 'cool' : 'warm']; u.wb.value.set(...(g.wb || [1, 1, 1])); u.sh.value.set(...(g.sh || b.sh)); u.hi.value.set(...(g.hi || b.hi)); u.xp.value = g.xp || 1; TONE_.cl = g.cl ?? .3; TONE_.df = g.df ?? .1; TONE_.ray = g.ray ?? (S.night ? .28 : .6); };
