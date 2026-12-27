// ───────────────────────── 02. 렌더러·후처리 ─────────────────────────
const cv = $('#gl');
const renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: false, powerPreference: 'high-performance', preserveDrawingBuffer: !!window.__TEST });
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.toneMapping = THREE.NoToneMapping; renderer.autoClear = false;
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(56, 16 / 9, .15, 420);
scene.add(camera);
const sun = new THREE.DirectionalLight(0xffffff, 2.2); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048); sun.shadow.camera.near = 1; sun.shadow.camera.far = 90; sun.shadow.bias = -.0012; sun.shadow.normalBias = .03;
const hemi = new THREE.HemisphereLight(0x9db4ff, 0x6b4a35, 1.2);
scene.add(sun, sun.target, hemi);

// 카메라를 따라다니는 약한 보조광(얼굴이 어둠에 묻히지 않게)
const fill = new THREE.DirectionalLight(0xbfd0ff, .35); camera.add(fill, fill.target); fill.position.set(.6, 1.1, 1); fill.target.position.set(0, 0, -6);
const gradTex = (() => { const d = new Uint8Array([70, 78, 200, 255, 255].flatMap(v => [v, v, v, 255])); const t = new THREE.DataTexture(d, 5, 1); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; })();
const U = { rimK: { value: 1.6 }, sunV: { value: new V3() }, rim: { value: C('#ffd9a0') }, time: { value: 0 }, wind: { value: .6 }, nz: { value: noiseTex }, snow: { value: 0 }, wet: { value: 0 }, eye: { value: new THREE.Vector4() }, fc: { value: .14 }, dt: { value: 1 } };
// 카메라와 장수 사이를 가린 울타리·막사·나무는 동그랗게 비워 장수가 보이게 한다
const CUT = `if(uEye.w>0.&&vWp.y>.32){vec3 d_=uEye.xyz-cameraPosition,r_=vWp-cameraPosition;float L_=length(d_);d_/=L_;float t_=dot(r_,d_),k_=t_/L_;if(k_<uEye.w){vec3 e_=r_-d_*t_;e_.y*=1.25;float q_=min(length(e_)/(2.5*max(k_,.12)),length(r_)*.27);if(q_<1.&&(q_<.86||fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))>(q_-.86)/.14))discard;}}
`;

// 몸이 굽으면서 등을 돌린 면이 하얗게 번쩍이던 것을 막는다: 보는 쪽으로 법선을 살짝 세운다
const TOVIEW = 'vec3 vw_=normalize(vViewPosition);float nv_=dot(normal,vw_),fr_=1.-min(1.,abs(nv_));if(nv_<.1)normal=normalize(normal+vw_*(.1-nv_));\n';
// 밝은 점이 계단처럼 튀지 않게 끝을 눌러 준다
const KNEE = '\nvec3 KNEE(vec3 c){float m=max(c.r,max(c.g,c.b));return m>1.1?c*((1.1+(m-1.1)/(1.+(m-1.1)*.75))/m):c;}\n';

// 거친 재질: 얼룩·때·눈·물기 + 역광 테두리. (이름은 예전 그대로 쓴다)
function toonMat(o = {}, hook) {
  const key = o.key || '', world = key[0] === 'p', cloth = key === 'cape' || key === 'flag'; o = { ...o }; delete o.key; const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: cloth ? .92 : .86, metalness: 0, ...o }), ud = m.userData; ud.flash = ud.flash || { value: 0 }; ud.hl = ud.hl || { value: 0 }; ud.glow = ud.glow || { value: C('#000') };
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, { uSunV: U.sunV, uRim: U.rim, uRimK: U.rimK, uTime: U.time, uWind: U.wind, uFlash: ud.flash, uHl: ud.hl, uGlow: ud.glow, uNz: U.nz, uSnow: U.snow, uWet: U.wet, uEye: U.eye });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n#ifdef USE_METAL\nattribute float aM;\n#endif\nvarying float vM;varying vec3 vWp;uniform float uTime,uWind;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\n#ifdef USE_METAL\nvM=aM;\n#else\nvM=0.;\n#endif').replace('#include <project_vertex>', '#include <project_vertex>\n#ifdef USE_INSTANCING\nvWp=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;\n#else\nvWp=(modelMatrix*vec4(transformed,1.)).xyz;\n#endif');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vM;varying vec3 vWp;uniform vec3 uSunV,uRim,uGlow;uniform float uFlash,uTime,uRimK,uSnow,uWet,uHl;uniform sampler2D uNz;uniform vec4 uEye;float gN;'+KNEE)
      .replace('#include <clipping_planes_fragment>', (world || key === 'flag' ? CUT : '') + '#include <clipping_planes_fragment>')
      .replace('#include <color_fragment>', '#include <color_fragment>\n' + (world ? 'gN=texture2D(uNz,vWp.xz*.13+vWp.y*vec2(.19,.07)).r*.6+texture2D(uNz,vWp.xz*.61+vWp.yx*.37).g*.4;' : cloth ? 'gN=texture2D(uNz,vUv_*1.3).r*.6+texture2D(uNz,vUv_*vec2(5.,2.)).g*.4;'.replace(/vUv_/g, 'vMapUv') : 'gN=.5;') + (key.startsWith('pm') ? 'diffuseColor.rgb*=.72+gN*.62;' : world || cloth ? 'float gy_=dot(diffuseColor.rgb,vec3(.3,.59,.11));diffuseColor.rgb=mix(vec3(gy_),diffuseColor.rgb,.8)*(.34+gN*.86);' : ''))
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.36,vM);roughnessFactor=mix(roughnessFactor,roughnessFactor*.42,uWet*(.4+gN));').replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor=max(metalnessFactor,vM*.88);')
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n' + (world ? 'float fr_=1.-saturate(dot(normalize(vViewPosition),normal));' : TOVIEW) + (world ? 'if(uSnow>0.){float up=dot(normal,(viewMatrix*vec4(0.,1.,0.,0.)).xyz);float sk=smoothstep(.45,.72,up+(gN-.5)*.6)*uSnow;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.72,.76,.82),sk);}' : ''))
      .replace('#include <opaque_fragment>', `
        float fr=fr_;float lit=saturate(dot(normal,uSunV)*.6+.4);
        outgoingLight+=uRim*pow(fr,3.2)*lit*uRimK*(.12+diffuseColor.rgb*1.2);
        outgoingLight+=uGlow*(.1+pow(fr,1.7)*1.3);
        if(uHl>0.){float kf_=saturate(dot(normal,vec3(-.42,.5,.76))*.8+.2);outgoingLight+=(diffuseColor.rgb*min(4.5,pow(max(dot(diffuseColor.rgb,vec3(.3,.59,.11)),.004),-.36))*(.18+.82*kf_*kf_)+vec3(.13,.115,.095)*pow(fr,2.))*vec3(1.,.96,.9)*uHl;}
        outgoingLight=outgoingLight*(1.+uFlash*1.5)+vec3(.1,.06,.04)*uFlash*(.3+pow(fr,1.5)*2.4);
        outgoingLight=KNEE(outgoingLight);
        #include <opaque_fragment>`);
    hook && hook(s);
  };
  m.customProgramCacheKey = () => 'grit' + key;
  return m;
}

const _r = new V3(), TONE_ = { cl: .3, df: .1, ray: .5 };
// 후처리: 번짐(bloom) + 방사 흐림 + 색 보정 + 먹 전환
const post = (() => {
  const quad = new THREE.Mesh(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3)));
  quad.frustumCulled = false; const sc = new THREE.Scene(); sc.add(quad); const oc = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const vs = 'varying vec2 v;void main(){v=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}';
  const mk = (fs, u) => new THREE.ShaderMaterial({ vertexShader: vs, fragmentShader: fs, uniforms: u, depthTest: false, depthWrite: false });
  let A, B1, B2, E1, E2, RY, W = 0, H = 0, bloomOn = true;
  const bright = mk(`varying vec2 v;uniform sampler2D t;uniform vec2 px;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++){vec2 o=vec2(i==0||i==2?-1.:1.,i<2?-1.:1.)*px;vec3 s=texture2D(t,v+o).rgb;float k=s.r+s.g+s.b;if(k>=0.&&k<1e4)c+=min(s,vec3(6.))*.25;}float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(1.0,1.7,l),1.);}`, { t: { value: null }, px: { value: new THREE.Vector2() } });
  const blur = mk(`varying vec2 v;uniform sampler2D t;uniform vec2 d;void main(){vec3 c=texture2D(t,v).rgb*.227;c+=(texture2D(t,v+d*1.38).rgb+texture2D(t,v-d*1.38).rgb)*.316;c+=(texture2D(t,v+d*3.23).rgb+texture2D(t,v-d*3.23).rgb)*.0702;gl_FragColor=vec4(c,1.);}`, { t: { value: null }, d: { value: new THREE.Vector2() } });
  const down = mk(`varying vec2 v;uniform sampler2D t;uniform vec2 px;void main(){vec3 c=vec3(0.);for(int i=0;i<16;i++){vec2 o=vec2(mod(float(i),4.)-1.5,floor(float(i)/4.)-1.5)*2.*px;vec3 q=texture2D(t,v+o).rgb;float k=q.r+q.g+q.b;if(k>=0.&&k<1e4)c+=min(q,vec3(3.));}gl_FragColor=vec4(c/16.,1.);}`, { t: { value: null }, px: { value: new THREE.Vector2() } });
  // 하늘의 밝은 곳에서 화면으로 뻗는 빛줄기. 산과 깃발과 병사가 그 빛을 가른다
  const rays = mk(`varying vec2 v;uniform sampler2D t;uniform vec2 s;uniform vec3 c;void main(){vec2 d=(s-v)*.82/14.,u=v;float j=fract(sin(dot(gl_FragCoord.xy,vec2(12.98,78.23)))*43758.5),a=0.,w=1.,k=0.;u+=d*j;for(int i=0;i<14;i++){vec3 q=texture2D(t,clamp(u,vec2(.002),vec2(.998))).rgb;float l=dot(q,vec3(.3,.59,.11));a+=smoothstep(.34,1.15,l)*w*smoothstep(-.05,.1,1.-max(abs(u.x-.5),abs(u.y-.5))*2.+.06);k+=w;w*=.93;u+=d;}gl_FragColor=vec4(c*a/k,1.);}`, { t: { value: null }, s: { value: new THREE.Vector2(.5, .8) }, c: { value: new V3() } });
  const comp = mk(`varying vec2 v;uniform sampler2D t,b,nz,e,ry;uniform float cl,df,rk_,xp;uniform vec3 wb,sh,hi;uniform float bl,rad,mono,dark,red,time,asp,sat,con,lbx,low;uniform vec2 ctr;uniform vec3 tint,lift;
    uniform vec2 px;uniform float aa,imp,ca;uniform vec4 shk;
    vec3 sq(vec2 u){vec3 c=texture2D(t,u).rgb;return c/(1.+max(c.r,max(c.g,c.b)));}
    float lu(vec3 c){return sqrt(dot(c,vec3(.3,.59,.11)));}
    vec3 AA(vec2 u){vec3 cm=sq(u);float m=lu(cm),a=lu(sq(u+vec2(-1.,-1.)*px)),b1=lu(sq(u+vec2(1.,-1.)*px)),c=lu(sq(u+vec2(-1.,1.)*px)),d=lu(sq(u+vec2(1.,1.)*px));
      float lo=min(m,min(min(a,b1),min(c,d))),hi=max(m,max(max(a,b1),max(c,d)));
      if(hi-lo>max(.02,hi*.09)){vec2 dr=vec2(-((a+b1)-(c+d)),((a+c)-(b1+d)));float k=1./(min(abs(dr.x),abs(dr.y))+max((a+b1+c+d)*.03125,.0078));dr=clamp(dr*k,-6.,6.)*px;
        vec3 A=.5*(sq(u+dr*(1./3.-.5))+sq(u+dr*(2./3.-.5))),B=A*.5+.25*(sq(u-dr*.5)+sq(u+dr*.5));float lb=lu(B);cm=(lb<lo||lb>hi)?A:B;}
      return cm/max(1.-max(cm.r,max(cm.g,cm.b)),.02);}
    vec3 tm(vec3 x){x*=1.02;return clamp((x*(2.35*x+.06))/(x*(2.15*x+.62)+.13),0.,1.);}
    void main(){vec2 u=v;vec3 c;vec2 cd=(v-shk.xy)*vec2(asp,1.);float cl_=length(cd);
      if(shk.w>.0004){float k=smoothstep(.13,.0,abs(cl_-shk.z));u+=cd/max(cl_,1e-3)/vec2(asp,1.)*k*shk.w;}
      if(rad>.002){c=vec3(0.);vec2 d=(ctr-u)*rad*smoothstep(.12,.62,length((ctr-u)*vec2(asp*.7,1.)));float j=fract(sin(dot(gl_FragCoord.xy,vec2(12.98,78.23)))*43758.5);for(int i=0;i<7;i++){c+=texture2D(t,u+d*(float(i)+j)/7.).rgb;}c/=7.;}
      else c=aa>.5?AA(u):texture2D(t,u).rgb;
      if(ca>.0006){vec2 k=(u-shk.xy)*ca;c.r=mix(c.r,texture2D(t,u+k).r,.85);c.b=mix(c.b,texture2D(t,u-k).b,.85);}
      if(cl>.001){vec3 f=texture2D(e,u).rgb;float a=dot(c,vec3(.3,.59,.11))+.012,g=dot(f,vec3(.3,.59,.11))+.012;c*=clamp(pow(a/g,cl),.74,1.4);c=mix(c,max(c,f),df);c+=texture2D(ry,u).rgb*rk_;}
      c+=texture2D(b,u).rgb*bl;
      c*=tint*wb*xp;c=tm(c);{float w=smoothstep(.0,.42,dot(c,vec3(.3,.59,.11)));c*=mix(sh,hi,w);}
      float l=dot(c,vec3(.3,.59,.11));float rk=smoothstep(.06,.3,c.r-max(c.g,c.b));float ss=mix(sat,mix(.12,1.25,rk),low);c=mix(vec3(l),c,ss);c=mix(c,c*c*(3.-2.*c),con);c+=lift*(1.-l)*(1.-l);
      if(mono>.001){float n=texture2D(nz,v*vec2(asp,1.)*2.3).r;float k=smoothstep(.34,.40,l+(n-.5)*.22);float rd=smoothstep(.10,.22,c.r-max(c.g,c.b));vec3 ink=mix(vec3(.035,.03,.035),vec3(.95,.92,.86),k);ink=mix(ink,vec3(.78,.06,.04),rd);c=mix(c,ink,mono);}
      if(imp>.5){float n=texture2D(nz,v*vec2(asp,1.)*1.7).r,an=atan(cd.y,cd.x);float ln=texture2D(nz,vec2(an*1.9,.41)).r*.6+texture2D(nz,vec2(an*5.3,.77)).g*.5;float k=smoothstep(.1,.15,l+(n-.5)*.09);vec3 ink=mix(vec3(.93,.89,.82),vec3(.03,.015,.02),k);float rd=smoothstep(.06,.16,c.r-max(c.g,c.b));ink=mix(ink,vec3(.62,.03,.02),rd*k);float sl=smoothstep(.56,.64,ln+cl_*.16)*smoothstep(.24,.72,cl_);ink=mix(ink,vec3(.03,.015,.02),sl);c=mix(c,ink,.92);}
      vec2 q=(v-.5)*vec2(1.05,1.);float vg=dot(q,q);c*=1.-smoothstep(.05,.62,vg)*(.78+low*.3);c=mix(c,vec3(.55,.02,.0),red*smoothstep(.12,.5,vg));
      float gr=fract(sin(dot(gl_FragCoord.xy+fract(time)*91.7,vec2(12.9898,78.233)))*43758.5453)-.5;c+=gr*.012*(.22+l*1.6);c*=1.-dark;c*=step(lbx,v.y)*step(lbx,1.-v.y);c=max(c,vec3(0.));
      c=mix(c*12.92,1.055*pow(max(c,vec3(1e-4)),vec3(1./2.4))-.055,step(.0031308,c));gl_FragColor=vec4(c,1.);}`,
    { t: { value: null }, b: { value: null }, nz: { value: noiseTex }, px: { value: new THREE.Vector2(1, 1) }, e: { value: null }, ry: { value: null }, cl: { value: 0 }, df: { value: 0 }, rk_: { value: 0 }, xp: { value: 1 }, wb: { value: new V3(1, 1, 1) }, sh: { value: new V3(1, 1, 1) }, hi: { value: new V3(1, 1, 1) }, aa: { value: 1 }, bl: { value: .75 }, rad: { value: 0 }, mono: { value: 0 }, dark: { value: 0 }, red: { value: 0 }, time: { value: 0 }, asp: { value: 1.7 }, ctr: { value: new THREE.Vector2(.5, .5) }, tint: { value: new V3(1, 1, 1) }, lift: { value: new V3(0, 0, 0) }, sat: { value: .82 }, con: { value: .3 }, lbx: { value: 0 }, low: { value: 0 }, imp: { value: 0 }, ca: { value: 0 }, shk: { value: new THREE.Vector4(.5, .5, 0, 0) } });
  const pass = (m, rt) => { quad.material = m; renderer.setRenderTarget(rt); renderer.render(sc, oc); };
  return {
    u: comp.uniforms,
    size(w, h, ms, bloom) {
      W = w; H = h; bloomOn = bloom; [A, B1, B2, E1, E2, RY].forEach(r => r && r.dispose());
      A = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, samples: ms, depthBuffer: true });
      const o = { type: THREE.HalfFloatType, depthBuffer: false }, bw = Math.max(8, w >> 2), bh = Math.max(8, h >> 2);
      B1 = new THREE.WebGLRenderTarget(bw, bh, o); B2 = new THREE.WebGLRenderTarget(bw, bh, o); { const ew = Math.max(8, w >> 3), eh = Math.max(8, h >> 3); E1 = new THREE.WebGLRenderTarget(ew, eh, o); E2 = new THREE.WebGLRenderTarget(ew, eh, o); RY = new THREE.WebGLRenderTarget(ew, eh, o); } comp.uniforms.asp.value = w / h; comp.uniforms.px.value.set(1 / w, 1 / h);
    },
    warm() { renderer.setRenderTarget(A); try { renderer.compile(scene, camera); } catch (e) { } renderer.setRenderTarget(null); }, // 처음 나올 때 멈칫하지 않게 셰이더를 미리 만든다
    render() {
      renderer.setRenderTarget(A); renderer.clear(); renderer.render(scene, camera);
      renderer.shadowMap.autoUpdate = false;
      if (bloomOn) {
        bright.uniforms.t.value = A.texture; bright.uniforms.px.value.set(1 / W, 1 / H); pass(bright, B1);
        for (let i = 0; i < 2; i++) { const s = 1 + i * 1.6; blur.uniforms.t.value = B1.texture; blur.uniforms.d.value.set(s / (W >> 2), 0); pass(blur, B2); blur.uniforms.t.value = B2.texture; blur.uniforms.d.value.set(0, s / (H >> 2)); pass(blur, B1); }
      }
      const g = comp.uniforms; if (bloomOn) {
        down.uniforms.t.value = A.texture; down.uniforms.px.value.set(1 / W, 1 / H); pass(down, E1); blur.uniforms.t.value = E1.texture; blur.uniforms.d.value.set(1.5 / (W >> 3), 0); pass(blur, E2); blur.uniforms.t.value = E2.texture; blur.uniforms.d.value.set(0, 1.5 / (H >> 3)); pass(blur, E1);
        // 해가 있는 쪽을 볼 때만
        const v = AIR.d, q = _r.set(v.x, v.y, v.z).transformDirection(camera.matrixWorldInverse), f = -q.z; let k = 0; if (f > .12) { const T = Math.tan(camera.fov * Math.PI / 360); rays.uniforms.s.value.set(.5 + q.x / f / T / camera.aspect * .5, .5 + q.y / f / T * .5); const s = rays.uniforms.s.value, o = Math.max(Math.abs(s.x - .5), Math.abs(s.y - .5)); k = TONE_.ray * Math.min(1, (f - .12) * 2.2) * Math.max(0, 1 - Math.max(0, o - .5) * .8); if (k > .01) { rays.uniforms.c.value.set(AIR.c.x, AIR.c.y, AIR.c.z); rays.uniforms.t.value = E1.texture; pass(rays, RY); } } g.rk_.value = k > .01 ? k : 0;
      }
      g.e.value = E1.texture; g.ry.value = RY.texture; g.cl.value = bloomOn ? TONE_.cl : 0; g.df.value = TONE_.df; comp.uniforms.t.value = A.texture; comp.uniforms.b.value = B1.texture; comp.uniforms.bl.value = bloomOn ? .8 : 0; pass(comp, null);
      renderer.shadowMap.autoUpdate = true;
    }
  };
})();

const Q = { dpr: 1, res: 1, shadows: true, bloom: true, soldiers: 1, level: store.get('q', window.matchMedia && matchMedia('(pointer:coarse)').matches && ((navigator.hardwareConcurrency || 8) <= 6 || (navigator.deviceMemory || 8) <= 4) ? 1 : 2) }; { const a = store.get('qa', null); if (a && store.get('q', null) == null) { Q.level = a.l; Q.res = a.r; } } // 지난번에 맞춰 둔 화질에서 시작한다
const VIEW = { w: 1280, h: 720, rot: false };
function applyQuality() { U.dt.value = Q.level ? 1 : 0;
  const L = Q.level, dp = Math.min(window.devicePixelRatio || 1, [1.25, 1.6, 2][L]);
  Q.dpr = window.__TEST && !window.__DPR ? 1 : Math.max(Math.min(1.1, dp), dp * Q.res); Q.shadows = L > 0; Q.bloom = L > 0;
  sun.castShadow = Q.shadows; const s = L === 2 ? 2048 : 1024; if (sun.shadow.mapSize.x !== s) { sun.shadow.mapSize.set(s, s); sun.shadow.map && sun.shadow.map.dispose(); sun.shadow.map = null; }
  resize();
}
function resize() {
  const iw = window.innerWidth, ih = window.innerHeight, rot = ih > iw * 1.05, w = rot ? ih : iw, h = rot ? iw : ih;
  VIEW.w = w; VIEW.h = h; VIEW.rot = rot; $('#rot').style.display = rot ? '' : 'none'; document.documentElement.classList.toggle('rot', rot);
  const app = $('#app'); app.style.width = w + 'px'; app.style.height = h + 'px'; app.style.transform = rot ? `translateX(${iw}px) rotate(90deg)` : 'none';
  renderer.setPixelRatio(1); const rw = Math.max(16, Math.round(w * Q.dpr)), rh = Math.max(16, Math.round(h * Q.dpr));
  renderer.setSize(rw, rh, false); post.size(rw, rh, Q.level > 0 ? 4 : 0, Q.bloom); camera.aspect = w / h; camera.updateProjectionMatrix();
}
