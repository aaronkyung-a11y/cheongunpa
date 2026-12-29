// ───────────────────────── 04b. 정밀 3D 모델 불러오기 ─────────────────────────
// m/이름.json(뼈대·표면) + m/이름.webp(색)·_n(요철)·_m(금속). 못 불러오면 코드로 만든 몸체를 쓴다.
const MD = {}, B64 = s => { const b = atob(s), n = b.length, u = new Uint8Array(n); for (let i = 0; i < n; i++)u[i] = b.charCodeAt(i); return u.buffer; };
const loadTex = (u, srgb) => again(u, v => new Promise((ok, no) => new THREE.TextureLoader().load(v, t => { t.flipY = false; t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.anisotropy = 4; ok(t); }, undefined, no)));
const ACTORS = new Set();
// 정밀 머리: 옛 머리를 뺀 몸 + 새 머리. 못 받으면 뒤에서 다시 받아, 이미 나와 있는 장수의 얼굴도 바꿔 끼운다
async function loadHead(m, k, j, g, n = 0) {
  try {
    const [h, hc, hn, hr] = await Promise.all([getJ(`m/h_${k}.json`), loadTex(`m/h_${k}.webp`, 1), loadTex(`m/h_${k}_n.webp`), loadTex(`m/h_${k}_m.webp`)]);
    const H = new THREE.BufferGeometry(), q = new Int16Array(B64(h.p)), Q = new Float32Array(h.n * 3); for (let i = 0; i < h.n; i++) for (let a = 0; a < 3; a++) Q[i * 3 + a] = q[i * 4 + a] / 32767 * 2.2;
    H.setAttribute('position', new THREE.BufferAttribute(Q, 3)); H.setAttribute('normal', new THREE.BufferAttribute(new Int16Array(B64(h.nr)), 4, true)); H.setAttribute('uv', new THREE.BufferAttribute(new Uint16Array(B64(h.uv)), 2, true)); H.setAttribute('skinIndex', new THREE.BufferAttribute(new Uint8Array(B64(h.j)), 4)); H.setAttribute('skinWeight', new THREE.BufferAttribute(new Uint8Array(B64(h.w)), 4, true)); if (h.f) H.setAttribute('aF', new THREE.BufferAttribute(new Uint8Array(B64(h.f)), 1, true)); H.setIndex(new THREE.BufferAttribute(new Uint16Array(B64(h.i)), 1)); let HX = H; if (FACEX[k]) try { HX = faceMesh(H, FACEX[k]); } catch (e) { console.warn('face', k, e); }
    const nb = new THREE.BufferGeometry(); for (const a in g.attributes) nb.setAttribute(a, g.attributes[a]); if (j.kn) nb.setAttribute('aK', new THREE.BufferAttribute(new Uint8Array(B64(j.kn)), 1, true)); nb.setIndex(new THREE.BufferAttribute(g.index.array.slice(0, j.hb), 1)); for (const t of [hc, hn]) t.anisotropy = 8; m.h = { geo: HX, body: nb, c: hc, n: hn, r: hr, eye: h.eye };
    if (n) refitAll(k);
  } catch (e) { m.h = null; if (n < 8) setTimeout(() => MD[k] === m && loadHead(m, k, j, g, n + 1), 3000 + n * 4000); }
}
function refitAll(k) { for (const A of ACTORS) if (A.L.model === k) A.refit(); }
const BODY = { zhugey: 'zhuge' }; // 얼굴만 다른 사람은 몸을 함께 쓴다
function loadModel(k) {
  if (!k) return Promise.resolve(null); const m = MD[k] || (MD[k] = { k }); m.used = performance.now(); if (m.p) return m.p;
  return m.p = (async () => {
    try {
      const q = BODY[k] || k, [j, c, n, r] = await Promise.all([getJ(`m/${q}.json`), loadTex(`m/${q}.webp`, 1), loadTex(`m/${q}_n.webp`).catch(() => null), loadTex(`m/${q}_m.webp`).catch(() => null)]);
      const g = new THREE.BufferGeometry(), p = new Int16Array(B64(j.p)), P = new Float32Array(p.length); for (let i = 0; i < p.length; i++)P[i] = p[i] / 32767 * 2.2;
      g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Int8Array(B64(j.nr)), 4, true)); g.setAttribute('uv', new THREE.BufferAttribute(new Uint16Array(B64(j.uv)), 2, true)); g.setAttribute('skinIndex', new THREE.BufferAttribute(new Uint8Array(B64(j.j)), 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(new Uint8Array(B64(j.w)), 4, true)); g.setIndex(new THREE.BufferAttribute(new Uint16Array(B64(j.i)), 1));
      if (j.hb) await loadHead(m, k, j, g);
      Object.assign(m, { geo: g, d: j.d, inv: j.inv.map(a => new M4().fromArray(a)), c, n, r, ok: 1 }); refitAll(k); return m;
    } catch (e) { m.p = null; m.ok = 0; if ((m.no = (m.no || 0) + 1) < 8) setTimeout(() => MD[k] === m && loadModel(k), 4000 * m.no); return null; }
  })();
}
const modelOk = id => { const k = LOOK(id).model; return !k || !!(MD[k] && MD[k].ok); };
function trimModels(keep) { const L = Object.values(MD).filter(m => m.ok && !keep.includes(m.k)).sort((a, b) => a.used - b.used); while (L.length > 3) { const m = L.shift(); m.geo.dispose(); for (const t of [m.c, m.n, m.r]) t && t.dispose(); if (m.h) { m.h.geo.dispose(); m.h.body.dispose(); m.h.c.dispose(); m.h.n.dispose(); m.h.r.dispose(); } delete MD[m.k]; } }
// 피부: 빛이 살갗 속으로 번져 그늘 경계가 붉고 부드럽다. 눈: 젖은 광택과 눈빛, 눈꺼풀(uBl 0 뜸 ~ 1 감음)
const SKIN = {
  body: `
{vec3 c=pow(max(diffuseColor.rgb,vec3(0.)),vec3(.4545));float mt=texture2D(metalnessMap,vMapUv).b,d=c.r+1e-3;gSk=smoothstep(.16,.3,c.r)*smoothstep(.04,.12,c.r-c.b)*smoothstep(.62,.5,(c.r-c.g)/d)*smoothstep(.25,.4,c.g/d)*(1.-smoothstep(.2,.5,mt))*smoothstep(.92,.74,c.g/d);vec3 c_=pow(diffuseColor.rgb,vec3(1.04,1.17,1.24))*vec3(.94,.9,.88);diffuseColor.rgb=mix(diffuseColor.rgb,c_,gSk);}`,
  pars: 'uniform vec4 uE1,uE2,uEi;uniform float uBl;float gSk=0.,gEy=0.;',
  light: THREE.ShaderChunk.lights_physical_pars_fragment.replace('vec3 irradiance = dotNL * directLight.color;', `float nl_=dot(geometryNormal,directLight.direction);vec3 wr_=vec3(.42,.2,.13);vec3 irradiance=mix(vec3(dotNL),saturate((vec3(nl_)+wr_)/(1.+wr_)),gSk)*directLight.color;`),
  map: `
    {vec2 q1=(vMapUv-uE1.xy)/uE1.zw,q2=(vMapUv-uE2.xy)/uE2.zw,q=dot(q1,q1)<dot(q2,q2)?q1:q2;vec4 E=dot(q1,q1)<dot(q2,q2)?uE1:uE2;vec2 ir=dot(q1,q1)<dot(q2,q2)?uEi.xy:uEi.zw;
      gSk=texture2D(metalnessMap,vMapUv).r;{vec3 c_=diffuseColor.rgb;c_=pow(c_,vec3(1.04,1.17,1.24))*vec3(.94,.9,.88);diffuseColor.rgb=mix(diffuseColor.rgb,c_,gSk);}
      if(abs(q.x)<1.35&&abs(q.y)<3.2){
        float op=1.-q.x*q.x*.75,in_=smoothstep(1.12,.8,abs(q.x))*smoothstep(1.25,.75,abs(q.y)/max(op,.25)),ed=mix(-1.25*op,.85*op,uBl),w=uBl>.01?smoothstep(ed+.18,ed-.12,q.y)*smoothstep(1.3,1.02,abs(q.x))*smoothstep(-1.75,-1.2,q.y):0.;gEy=in_*(1.-w)*smoothstep(1.,.8,uBl);
        vec2 d=(vMapUv-ir)*vec2(1.,1.)/E.z;float cl=smoothstep(.12,.05,length(d-vec2(-.12,-.13)));{float ri_=length(d);diffuseColor.rgb*=mix(1.,mix(.16,1.,smoothstep(.09,.2,ri_))*mix(.62,1.,smoothstep(.34,.5,ri_)),gEy);}diffuseColor.rgb+=vec3(.95,.95,.92)*cl*gEy*.55;diffuseColor.rgb*=mix(1.,mix(.55,1.,smoothstep(-1.1,-.1,q.y)),gEy*.7);
        if(uBl>.01){
          vec3 lid=texture2D(map,E.xy+vec2(q.x*.92,-1.75-(q.y+1.2)*.18)*E.zw).rgb;lid*=mix(.94,.7,smoothstep(ed-.9,ed,q.y));diffuseColor.rgb=mix(diffuseColor.rgb,lid,w);
          float la=smoothstep(.26,.06,abs(q.y-ed-.04))*smoothstep(1.15,.9,abs(q.x))*smoothstep(.15,.5,uBl);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.018,.014,.013),la*.85);gSk=max(gSk,w);}
      }}`,
};
// 실사풍 재질 + 강한 역광 테두리
function hiMat(o, h = {}) {
  const m = new THREE.MeshStandardMaterial({ metalness: 1, roughness: 1, envMapIntensity: 1, ...o }); const ud = m.userData; ud.flash = { value: 0 }; ud.hl = { value: 0 }; ud.glow = { value: C('#000') }; ud.tint = { value: h.tint ? C(h.tint) : C('#000') }; ud.bl = { value: 0 }; ud.x = { X: { value: new THREE.Vector4() }, B: { value: new THREE.Vector4(0, 0, 0, 1) } };
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, { uSunV: U.sunV, uRim: U.rim, uRimK: U.rimK, uFlash: ud.flash, uHl: ud.hl, uGlow: ud.glow, uTint: ud.tint }); s.uniforms.uFc = U.fc; s.uniforms.uNz = U.nz; if (h.face) { const e = h.face; Object.assign(s.uniforms, { uBl: ud.bl, uE1: { value: new THREE.Vector4(...e[0]) }, uE2: { value: new THREE.Vector4(...e[1]) }, uEi: { value: new THREE.Vector4(e[0][4], e[0][5], e[1][4], e[1][5]) } }); const F = h.fx; if (F) { const v = (...a) => ({ value: new THREE.Vector4(...a) }); Object.assign(s.uniforms, { uX: ud.x.X, uB: ud.x.B, uW1: { value: h.w1 }, uMo: v(F.m[0], F.m[1], F.m[2] + F.m[4], F.m[2]), uNw: v(F.nw[0][0], F.nw[0][1], F.nw[1][0], F.nw[1][1]), uBi: v(F.bi[0][0], F.bi[0][1], F.bi[1][0], F.bi[1][1]), uCh: { value: new THREE.Vector2(Math.min(F.ey[0][2], F.ey[1][2]), F.ch[1]) } }); } }
    if (h.face) { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float aF;varying float vFa;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvFa=aF*2.-1.;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vFa;').replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\n' + (h.fx ? '{vec3 b_=texture2D(map,vMapUv).rgb;gBh=smoothstep(.16,.07,dot(b_,vec3(.3,.59,.11)))*smoothstep(uCh.x-.045,uCh.x-.02,vBp.z);}' : 'float gBh=0.;') + 'if(vFa<.7&&gBh<.5&&fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))>=smoothstep(.42,.6,vFa))discard;'); }
    if (h.fx) { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + FXS.vp).replace('#include <begin_vertex>', '#include <begin_vertex>' + FXS.vb).replace('#include <project_vertex>', '#include <project_vertex>' + FXS.vz); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + FXS.fp).replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>' + FXS.fn); }
    if (h.body) { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float aK;varying float vKn;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvKn=aK;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vKn;').replace('#include <map_fragment>', `#include <map_fragment>
{vec3 k_=pow(diffuseColor.rgb,vec3(.4545));float g_=k_.g/max(k_.r,.02),b_=k_.b/max(k_.r,.02);
if(vKn>.4&&k_.r>.1&&g_>.44&&g_<.87&&b_>.3&&b_<.8&&fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))<smoothstep(.45,.7,vKn))discard;}`); }
    if (h.vm) { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float aM;varying float vM;varying vec3 vOb;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvM=aM;vOb=position;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vM;varying vec3 vOb;uniform sampler2D uNz;float wA,wB;').replace('#include <color_fragment>', `#include <color_fragment>
wA=texture2D(uNz,vOb.zy*vec2(1.7,.55)+vOb.x*3.).r*.6+texture2D(uNz,vOb.xy*vec2(4.3,2.1)).g*.4;wB=texture2D(uNz,vec2(vOb.y*.35+vOb.x*.2,vOb.z*9.+vOb.x*7.)).r;{float sc=smoothstep(.63,.72,wB)*vM;diffuseColor.rgb*=mix(.62+.62*wA,.7+.42*wA+sc*.22,vM);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.62,.5,.4),smoothstep(.62,.78,wA)*vM*.45);}`).replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mix(.86-.2*wB,clamp(.2+.34*wA+.12*wB,.2,.6),vM);').replace('#include <metalnessmap_fragment>', 'float metalnessFactor=vM*.92;'); }
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uSunV,uRim,uGlow,uTint;uniform float uFlash,uRimK,uFc,uHl;'+KNEE + (h.face ? SKIN.pars : h.body ? 'float gSk=0.;' : ''))
      .replace('#include <map_fragment>', '#include <map_fragment>' + (h.face ? SKIN.map + (h.fx ? FXS.fm : '') : h.body ? SKIN.body : '') + (h.tint ? '\n{float mx=max(diffuseColor.g,diffuseColor.b),k=smoothstep(.45,.72,(diffuseColor.r-mx)/max(diffuseColor.r,1e-3))*smoothstep(.012,.04,diffuseColor.r);diffuseColor.rgb=mix(diffuseColor.rgb,uTint*(diffuseColor.r*2.1+.01),k);}' : ''))
      .replace('#include <lights_physical_pars_fragment>', h.face || h.body ? SKIN.light : '#include <lights_physical_pars_fragment>')
      .replace('#include <opaque_fragment>', (h.vm ? 'outgoingLight=min(outgoingLight*.8,vec3(.84,.87,.92));' : '') + `
        float fr=fr_;float lit=saturate(dot(normal,uSunV)*.6+.4);
        outgoingLight+=uRim*pow(fr,4.4)*lit*lit*uRimK*(.1+diffuseColor.rgb*1.5)${h.face ? '*(1.-.5*gSk)' : ''};
        {float kf_=saturate(dot(normal,vec3(-.498,.418,.76))*.8+.2);outgoingLight+=diffuseColor.rgb*vec3(1.,.93,.85)*uFc*(.12+.88*kf_*kf_)*${h.face ? 'mix(mix(.6,1.,gSk),.42,gEy)' : '.5'};if(uHl>0.)outgoingLight+=(diffuseColor.rgb*${h.vm ? '1.' : 'min(3.2,pow(max(dot(diffuseColor.rgb,vec3(.3,.59,.11)),.004),-.26))'}*(.3+.7*kf_)*${h.face ? 'mix(.9,.42,gSk)' : h.vm ? '.3' : '.8'}+vec3(.14,.125,.105)*pow(fr,2.))*vec3(1.,.95,.88)*uHl;}
        outgoingLight+=uGlow*(.06+pow(fr,2.2)*1.4)${h.face ? '*(1.-.95*max(gSk,gEy))' : ''};
        outgoingLight=outgoingLight*(1.+uFlash*1.5)+vec3(.1,.06,.04)*uFlash*(.3+pow(fr,1.5)*2.4);
        outgoingLight=KNEE(outgoingLight);
        #include <opaque_fragment>`)
      .replace('#include <aomap_fragment>', '#include <aomap_fragment>\nreflectedLight.indirectSpecular*=mix(' + (h.face ? 'mix(.3,.05,gEy)' : '.3') + ',.95,metalnessFactor);reflectedLight.directSpecular*=mix(' + (h.face ? 'mix(mix(.6,.85,gSk),.13,gEy)' : '.55') + ',1.,metalnessFactor);')
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n'+TOVIEW+'{vec3 dx_=dFdx(normal),dy_=dFdy(normal);float k_=min(.5*(dot(dx_,dx_)+dot(dy_,dy_)),.22);roughnessFactor=' + (h.face ? 'mix(mix(max(roughnessFactor,.5),clamp(roughnessFactor*.95,.4,.62),gSk),max(roughnessFactor,.26),metalnessFactor)' : 'mix(max(roughnessFactor,.6),max(roughnessFactor,.26),metalnessFactor)') + ';roughnessFactor=min(1.,sqrt(roughnessFactor*roughnessFactor+k_));}' + (h.face ? 'roughnessFactor=mix(roughnessFactor,.2,gEy);normal=normalize(mix(normal,nonPerturbedNormal,gEy));' : ''));
  };
  m.customProgramCacheKey = () => 'hi' + (h.tint ? 't' : '') + (h.vm ? 'v' : '') + (h.face ? h.fx ? 'fx' : 'f' : h.body ? 'b' : ''); return m;
}
