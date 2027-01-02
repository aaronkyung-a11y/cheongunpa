// ───────────────────────── 06. 병졸 대군(인스턴싱) ─────────────────────────
class SBuild {
  constructor() { this.p = []; this.n = []; this.c = []; this.L = []; this.K = []; this.o = []; this.ix = []; }
  add(g, col, o = {}) { // o.L=[회전축y,축z,위상,진폭] o.K=[무릎y,무릎진폭,진영색 비율,역할]
    if (o.m) g.applyMatrix4(o.m); const P = g.attributes.position, N = g.attributes.normal, b = this.p.length / 3, c = C(col), I = g.index, L = o.L || [0, 0, 0, 0], KK = o.K || [0, 0, o.t || 0, 0], flip = o.m && o.m.determinant() < 0;
    const h = new Map(), key = i => ((P.getX(i) * 900) | 0) + '_' + ((P.getY(i) * 900) | 0) + '_' + ((P.getZ(i) * 900) | 0); for (let i = 0; i < P.count; i++) { const k = key(i), v = h.get(k) || h.set(k, [0, 0, 0]).get(k); v[0] += N.getX(i); v[1] += N.getY(i); v[2] += N.getZ(i); }
    for (let i = 0; i < P.count; i++) { this.p.push(P.getX(i), P.getY(i), P.getZ(i)); this.n.push(N.getX(i), N.getY(i), N.getZ(i)); this.c.push(c.r, c.g, c.b); this.L.push(...L); this.K.push(...KK); const v = h.get(key(i)), l = hyp(...v) || 1; this.o.push(v[0] / l, v[1] / l, v[2] / l); }
    const n = I ? I.count : P.count; for (let i = 0; i < n; i += 3) { const f = k => b + (I ? I.getX(i + k) : i + k); flip ? this.ix.push(f(0), f(2), f(1)) : this.ix.push(f(0), f(1), f(2)); } return this;
  }
  geo(max) { const g = new THREE.BufferGeometry(), F = (k, a, n) => g.setAttribute(k, new THREE.Float32BufferAttribute(a, n)); F('position', this.p, 3); F('normal', this.n, 3); F('color', this.c, 3); F('aL', this.L, 4); F('aK', this.K, 4); F('aO', this.o, 3); const T = []; for (let i = 3; i < this.K.length; i += 4) T.push(1, this.K[i] > .5 ? 1 : 0, this.K[i] > -.5 ? 1 : 0); F('aT', T, 3); g.setIndex(this.ix); return instAttr(g, max); }
}
const LIMB = `attribute vec4 aL,aK,iA,iC;attribute vec3 aT,aP,aN_;
void rx(inout vec3 p,inout vec3 n,float y,float z,float a){float c=cos(a),s=sin(a);p.y-=y;p.z-=z;p.yz=vec2(p.y*c-p.z*s,p.y*s+p.z*c);p.y+=y;p.z+=z;n.yz=vec2(n.y*c-n.z*s,n.y*s+n.z*c);}
void limb(inout vec3 p,inout vec3 n){float ph=iA.x+aL.z,w=iA.y,a=iA.z;
 if(a>1.5){float u=min(1.,a-2.);p=mix(p,aP,u);n=normalize(mix(n,aN_,u)+vec3(0.,1e-4,0.));a=0.;}
 float wu=smoothstep(0.,.42,a)*(1.-smoothstep(.5,.6,a)),st=smoothstep(.5,.6,a)*(1.-smoothstep(.72,1.,a));
 if(aK.y>.003)rx(p,n,aK.x,aL.y,aK.y*w*max(0.,sin(ph+1.9)));
 if(aL.w>.003)rx(p,n,aL.x,aL.y,-sin(ph)*aL.w*w);
 if(aK.w>.5&&aK.w<1.5)p.z+=(-.2*wu+.6*st)*aT.y; if(aK.w>1.5)rx(p,n,1.36,0.,(-1.6*wu+.7*st)*aT.y);
 rx(p,n,.92,0.,(iA.w+.34*st-.16*wu)*aT.z);
 p.y+=abs(cos(iA.x))*.045*w;}`;
const limbHook = s => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + LIMB + 'varying float vF,vTx,vFd;varying vec3 vTm,vOp;varying vec4 vSd;').replace('#include <beginnormal_vertex>', 'vec3 lp=position,objectNormal=normal;limb(lp,objectNormal);').replace('#include <begin_vertex>', 'vec3 transformed=lp;{float sd_=floor((iC.w+2.)/100.),w_=iC.w-sd_*100.;vFd=floor((w_+2.)/10.);vF=w_-vFd*10.;vFd/=8.;vSd=fract(sd_*vec4(.6180,.7549,.5698,.4142)+vec4(.13,.41,.67,.05));vOp=position;}vTx=aT.x;vTm=iC.rgb;').replace('#include <color_vertex>', '#include <color_vertex>\nvColor.rgb=mix(vColor.rgb,iC.rgb*(vColor.r*1.6+.1),aK.z);'); };
// 병사마다 다른 것(vSd): 천의 물빛과 구김, 흙먼지, 갑옷의 긁힘과 녹, 살빛, 수염
const SOLD = `float tn_=1.;{vec3 o=vOp;float ld=clamp(log2(max(length(vViewPosition),.5)*.42),0.,6.);vec2 h=vec2(o.x+o.z*.8,o.y);
#define NZ(u,b) textureLod(uNz,u,max(0.,ld+b))
 bool cl_=uDt>.5&&vViewPosition.z<26.;float n1=.5,n2=.5,fd=.5;if(cl_){n1=NZ(h*vec2(1.9,1.3)+vSd.xy*7.,-1.).r;n2=NZ(h.yx*vec2(4.1,5.3)+vSd.zw*5.,.4).g;fd=NZ(vec2(h.x*3.1+n1*.12,h.y*.34)+vSd.yz*3.,0.).r;}
 float dt=smoothstep(1.05,.08,o.y)*smoothstep(.3,.68,n1);
 if(vTx<.5){
  vec3 c=tx_;float l=dot(c,vec3(.3,.59,.11));c=mix(c,vec3(l)*vec3(1.05,1.,.92),.12+.3*vSd.x);c*=(.66+.5*vSd.y)*(.42+1.12*smoothstep(.22,.78,fd))*(.78+.44*n2);tx_=mix(tx_,c,kc_*(1.-kp_));if(kp_>.5){float l2=dot(tx_,vec3(.3,.59,.11));tx_=mix(tx_,vec3(l2)*vec3(1.06,1.,.9),.2*vSd.x*kc_)*(.84+.4*vSd.y)*(.84+.32*n2);}
  float ar=(1.-kc_)*smoothstep(.09,.03,max(tx_.r,max(tx_.g,tx_.b))-min(tx_.r,min(tx_.g,tx_.b))),sc=cl_?smoothstep(.66,.74,NZ(vec2(h.x*1.3+h.y*.5,h.y*8.+h.x*3.)+vSd.xw*4.,.6).r):0.;ar*=1.-kp_*.75;tx_*=mix(1.,.8+.55*vSd.w,ar);
  tx_+=ar*mt_*sc*vec3(.05,.052,.055);tx_=mix(tx_,tx_*vec3(1.05,.72,.5)*(.55+.4*n2),ar*smoothstep(.56,.74,n1)*(.35+.5*vSd.z));
  vec2 q=(vMapUv*vec2(2048.,1024.)-vec2(1313.,243.))/100.;float fz=FACE_*step(-2.7,q.x)*step(q.x,2.8)*step(q.y,1.25);
  sk_=FACE_*smoothstep(.015,.07,tx_.r-tx_.b);
  vec3 tone=vSd.z<.5?mix(vec3(1.02,1.,.97),vec3(.8,.74,.68),vSd.z*2.):mix(vec3(.8,.74,.68),vec3(.56,.49,.43),vSd.z*2.-1.);
  tx_=mix(tx_,tx_*tone*(.8+.34*n2),sk_);tx_=mix(tx_,tx_*vec3(.5,.42,.36),sk_*smoothstep(.5,.75,n1)*.45*step(.35,vSd.x));
  if(fz>.5){float ax=abs(q.x),st=NZ(vec2(q.x*(1.9+.5*q.y),q.y*.3)+vSd.xy,-.5).r;
   float cu=.16+.34*step(.5,vSd.y),mu=smoothstep(.13,.05,abs(q.y+.23-cu*ax*ax))*smoothstep(.86,.6,ax)*smoothstep(.0,.09,ax);
   float go=smoothstep(1.05,.55,length((q-vec2(0.,.62))/vec2(.3,.46))),be=smoothstep(-.12,.18,q.y-.38+.62*smoothstep(.55,1.7,ax))*smoothstep(1.,1.25,length((q-vec2(0.,.06))/vec2(.62,.26)));
   float t=vSd.w;hr_=t<.3?be*.2:t<.52?max(mu,be*.14):t<.76?max(max(mu,go),be*.2):max(mu*.95,be*(.55+.35*vSd.x));hr_*=smoothstep(.12,.5,st+hr_*.35);tx_=mix(tx_,vec3(.016,.012,.01)*(.6+st),hr_*.93);sk_*=1.-hr_;}
  tx_=mix(tx_,tx_*.45+vec3(.03,.021,.013)*n2,dt*(.75-.4*kp_));
 }else{tn_=(.5+.62*n2)*(.62+.55*smoothstep(.25,.75,fd))*(.86+.28*vSd.y);tn_*=1.-.35*dt;}
}`;
function soldierMat(map, kit) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, map: map || null, roughness: .78, metalness: 0 });
  m.onBeforeCompile = s => { Object.assign(s.uniforms, { uSunV: U.sunV, uRim: U.rim, uRimK: U.rimK, uTime: U.time, uWet: U.wet, uNz: U.nz, uDt: U.dt }, KIT.uni(kit)); limbHook(s); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vF,vTx,vFd;varying vec3 vTm,vOp;varying vec4 vSd;uniform sampler2D uNz;uniform float uDt;uniform vec3 uSunV,uRim;uniform float uRimK,uTime,uWet;uniform vec4 uHl,uAr,uPt,uKp;uniform sampler2D uKt;uniform float uKo;float mt_,sk_;')
    .replace('#include <map_fragment>', 'if(vFd>.01&&fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))<vFd)discard;\n' + (map ? `float FACE_=vMapUv.x>.5&&textureSize(map,0).x>textureSize(map,0).y?1.:0.;vec3 tx_=texture2D(map,vMapUv).rgb;float kc_=0.,hr_=0.;sk_=0.;{float mx=max(tx_.g,tx_.b),hf_=vMapUv.x>.5&&textureSize(map,0).x>textureSize(map,0).y?1.:0.,k=smoothstep(.42,.7,(tx_.r-mx)/max(tx_.r,1e-3))*smoothstep(.01,.035,tx_.r)*(1.-hf_);mt_=(1.-k)*smoothstep(.2,.08,(max(tx_.r,mx)-min(tx_.g,tx_.b)))*smoothstep(.16,.06,tx_.r);kc_=k;tx_=mix(tx_,vTm*(tx_.r*2.+.012),k);{float ch=max(tx_.r,mx)-min(tx_.g,tx_.b),cg=smoothstep(.09,.03,ch)*(1.-k),lm=dot(tx_,vec3(.3,.59,.11)),hd=hf_*cg,dk=(1.-hf_)*cg*smoothstep(.2,.09,lm),lt=(1.-hf_)*cg*smoothstep(.12,.2,lm);tx_=mix(tx_,uHl.rgb*(lm*5.+.12),hd*uHl.a);tx_=mix(tx_,uAr.rgb*(lm*9.+.22),dk*uAr.a);tx_=mix(tx_,uPt.rgb*(lm*2.6+.1),lt*uPt.a);}}
float kp_=0.;if(uKo>.5){bool sa_=textureSize(map,0).x>textureSize(map,0).y;vec3 q_=texture2D(uKt,sa_?vMapUv:vec2(.5+vMapUv.x*.5,vMapUv.y)).rgb;if(vTx<.5&&FACE_<.5){kp_=1.;tx_=q_*(sa_?uKp.x:uKp.y);tx_=max(vec3(.002),mix(vec3(dot(tx_,vec3(.3,.59,.11))),tx_,1.28));tx_/=1.+.7*max(tx_.r,max(tx_.g,tx_.b));mt_*=sa_?uKp.z:uKp.w;}}
${SOLD}` : 'vec3 tx_=vec3(1.);mt_=0.;sk_=0.;'))
    .replace('#include <color_fragment>', map ? 'diffuseColor.rgb=mix(tx_*1.18,vColor*tn_,step(.5,vTx));' : 'diffuseColor.rgb*=vColor*.7;')
    .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.42,max(mt_,vTx*.5));roughnessFactor*=mix(1.,.55,uWet);').replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor=max(mt_*(uKo>.5?.22:.55),vTx*.5*step(.12,vColor.b));')
    .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n' + (map ? `{vec2 dx_=dFdx(vMapUv),dy_=dFdy(vMapUv);vec3 lw=vec3(.3,.59,.11);float h0,h1,h2;if(kp_>.5){vec2 k0=vMapUv,kx=dx_,ky=dy_;if(textureSize(map,0).x==textureSize(map,0).y){k0.x=.5+k0.x*.5;kx.x*=.5;ky.x*=.5;}h0=sqrt(dot(textureGrad(uKt,k0,kx,ky).rgb,lw));h1=sqrt(dot(textureGrad(uKt,k0+kx,kx,ky).rgb,lw));h2=sqrt(dot(textureGrad(uKt,k0+ky,kx,ky).rgb,lw));}else{h0=sqrt(dot(textureGrad(map,vMapUv,dx_,dy_).rgb,lw));h1=sqrt(dot(textureGrad(map,vMapUv+dx_,dx_,dy_).rgb,lw));h2=sqrt(dot(textureGrad(map,vMapUv+dy_,dx_,dy_).rgb,lw));}vec3 sX=dFdx(-vViewPosition),sY=dFdy(-vViewPosition),R1=cross(sY,normal),R2=cross(normal,sX);float dt_=dot(sX,R1)*faceDirection;normal=normalize(abs(dt_)*normal-sign(dt_)*((h1-h0)*R1+(h2-h0)*R2)*.011);}\n` : '') + TOVIEW).replace('#include <opaque_fragment>', `float fr=fr_;outgoingLight+=uRim*pow(fr,3.)*saturate(dot(normal,uSunV)*.6+.4)*uRimK*(.1+diffuseColor.rgb*1.2);{float hf=clamp(vF,0.,1.);outgoingLight=outgoingLight*(1.+hf*1.6)+vec3(.075,.045,.03)*hf*(.35+pow(fr,1.5)*2.2);}if(vF<0.)outgoingLight=mix(outgoingLight,vec3(1.,.16,.4),-vF*(.3+.14*sin(uTime*9.)));
#include <opaque_fragment>`); }; m.customProgramCacheKey = () => 'sol' + (map ? 1 : 0); return m;
}
const soldierDepth = (() => { const m = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }); m.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + LIMB).replace('#include <begin_vertex>', 'vec3 transformed=position,nn_=normal;limb(transformed,nn_);'); }; return m; })();
// 구워 둔 정밀 병졸
const SOL = { p: null, g: {}, load() { return this.p = this.p || (async () => { try { const [j, a, b] = await Promise.all([getJ('m/sol.json'), loadTex('m/solA.webp', 1), loadTex('m/solB.webp', 1)]); const F = (s, k) => { const i = new Int16Array(B64(s)), f = new Float32Array(i.length); for (let q = 0; q < i.length; q++)f[q] = i[q] / 32767 * 4; return new THREE.BufferAttribute(f, k); }; for (const k in j) { const o = j[k], A = { position: F(o.p, 3), normal: new THREE.BufferAttribute(new Int8Array(B64(o.nr)), 3, true), uv: new THREE.BufferAttribute(new Uint16Array(B64(o.uv)), 2, true), color: new THREE.BufferAttribute(new Uint8Array(B64(o.c)), 3, true), aL: F(o.L, 4), aK: F(o.K, 4), aT: new THREE.BufferAttribute(new Uint8Array(B64(o.T)), 3, true) }; if (o.q) { A.aP = F(o.q, 3); A.aN_ = new THREE.BufferAttribute(new Int8Array(B64(o.qn)), 3, true); } this.g[k] = { A, ix: new THREE.BufferAttribute(new Uint16Array(B64(o.i)), 1), il: o.il ? new THREE.BufferAttribute(new Uint16Array(B64(o.il)), 1) : null, iv: o.iv ? new THREE.BufferAttribute(new Uint16Array(B64(o.iv)), 1) : null, F: o.F, H: o.H, ic: o.ic ? new THREE.BufferAttribute(new Uint16Array(B64(o.ic)), 1) : null, icl: o.icl ? new THREE.BufferAttribute(new Uint16Array(B64(o.icl)), 1) : null, icv: o.icv ? new THREE.BufferAttribute(new Uint16Array(B64(o.icv)), 1) : null, m: o.m }; } this.tex = { solA: a, solB: b }; this.mat = { solA: soldierMat(a), solB: soldierMat(b) }; this.ok = 1; } catch (e) { this.p = null; } })(); },
  kmat(m, kit) { const c = kit.mt || (kit.mt = {}); return c[m] || (c[m] = soldierMat(this.tex[m], kit)); },
  geo(k, max, lo, kit) { const s = this.g[k], g = new THREE.BufferGeometry(), q = KIT.build(k, kit, lo); for (const n in q.A) g.setAttribute(n, q.A[n]); g.setIndex(q.ix); g.ixN = q.ix; g.ixS = q.ixS; return instAttr(g, max); } };
function instAttr(g, max) { g.iA = new THREE.InstancedBufferAttribute(new Float32Array(max * 4), 4); g.iC = new THREE.InstancedBufferAttribute(new Float32Array(max * 4), 4); g.iA.setUsage(THREE.DynamicDrawUsage); g.iC.setUsage(THREE.DynamicDrawUsage); g.setAttribute('iA', g.iA); g.setAttribute('iC', g.iC); return g; }

function soldierGeo(kind) {
  const s = new SBuild(), big = kind === 'heavy', k = big ? 1.22 : 1, sk = '#d9a77e', dk = '#3a3236', T = 1;
  const legL = [.92, 0, 0, .62], legR = [.92, 0, PI, .62];
  for (const [x, L] of [[.1, legL], [-.1, legR]]) { s.add(loft([[x * k, .94, 0, .085 * k, .09 * k], [x * k, .7, .005, .075 * k, .08 * k], [x * k, .5, .005, .055 * k, .06 * k], [x * k, .3, -.008, .055 * k, .058 * k], [x * k, .06, 0, .045 * k, .05 * k]], 6), '#6b5f58', { L, K: [.5, 1.0, .25, -1] }); s.add(loft([[x * k, .05, -.07, .035, .045], [x * k, .06, .02, .05, .055], [x * k, .035, .16, .035, .03]], 6), '#241c1c', { L, K: [.5, 1.0, 0, -1] }); }
  s.add(loft([[0, .92, 0, .165 * k, .125 * k], [0, 1.05, 0, .15 * k, .115 * k], [0, 1.2, 0, .17 * k, .125 * k], [0, 1.36, 0, .195 * k, .13 * k], [0, 1.47, 0, .13 * k, .09 * k], [0, 1.53, 0, .055, .055]], 8), '#8a8a8a', { t: .92 });
  s.add(loft([[0, 1.0, 0, .172 * k, .132 * k], [0, 1.16, 0, .178 * k, .136 * k], [0, 1.34, 0, .205 * k, .142 * k], [0, 1.42, 0, .19 * k, .125 * k]], 8, { noCap: 1 }), big ? '#6d6f78' : '#4d4448', {}); s.add(loft([[0, 1.0, 0, .178 * k, .138 * k], [0, 1.05, 0, .182 * k, .142 * k]], 8, { noCap: 1 }), '#a87c3a');
  s.add(loft([[0, 1.02, 0, .175 * k, .135 * k], [0, .84, 0, .215 * k, .175 * k], [0, .66, 0, .245 * k, .205 * k]], 8, { noCap: 1 }), '#8f8f8f', { t: .95 });
  s.add(sph(.105, 9, 6), sk, { m: TM(0, 1.655, .01, 0, 0, 0, .92, 1.12, 1) }); for (const x of [.038, -.038]) s.add(box(.034, .012, .01), '#1a1212', { m: TM(x, 1.665, .108, 0, 0, x > 0 ? .25 : -.25) }); s.add(box(.05, .008, .01), '#5a2f26', { m: TM(0, 1.6, .105) });
  s.add(loft([[0, 1.69, 0, .118, .124], [0, 1.72, 0, .114, .12], [0, 1.78, -.005, .09, .094], [0, 1.82, -.008, .03, .03]], 8), big ? '#7b7f8a' : '#5c545c'); s.add(loft([[0, 1.685, 0, big ? .125 : .165, big ? .13 : .17], [0, 1.7, 0, .118, .122]], 10, { noCap: 1 }), '#a87c3a'); s.add(loft([[0, 1.7, -.02, .112, .02, .118], [0, 1.56, -.05, .135, .02, .14]], 8, { a0: PI * .5, arc: PI }), '#8a8a8a', { t: .9 });
  s.add(spike([0, 1.81, 0], [0, 1.93, -.04], [0, 1.82, -.16], .02, .03, 5, 1, 4), '#9a9a9a', { t: 1 });
  for (const x of [1, -1]) s.add(sph(.082 * k, 7, 5), big ? '#6d6f78' : '#6a5a4a', { m: TM(.215 * x * k, 1.43, 0, 0, 0, 0, 1, .8, 1.1) });
  const armTo = (x, ex, ey, ez, hx, hy, hz, K) => { s.add(loft([[x, 1.43, 0, .055 * k, .055 * k], [(x + ex) / 2, (1.43 + ey) / 2, ez / 2, .05 * k, .05 * k], [ex, ey, ez, .045 * k, .045 * k]], 6), '#8a8a8a', { K: [0, 0, .9, K] }); s.add(spike([ex, ey, ez], [(ex + hx) / 2, (ey + hy) / 2, (ez + hz) / 2], [hx, hy, hz], .045 * k, .036 * k, 6, 1, 3), '#6b4a34', { K: [0, 0, 0, K] }); s.add(sph(.045 * k, 5, 4), sk, { m: TM(hx, hy, hz), K: [0, 0, 0, K] }); };
  const pt = (g, c, m, K = 1, t = 0) => s.add(g, c, { m, K: [0, 0, t, K] });
  if (kind === 'spear') { armTo(-.21, -.3, 1.2, -.05, -.17, 1.08, .16, 1); armTo(.21, .26, 1.2, .1, .02, 1.14, .42, 1); const a = PI / 2 - .13; pt(cyl(.016, .016, 2.2, 6), '#7a5636', TM(-.09, 1.16, .5, a, 0, -.0)); pt(new THREE.ConeGeometry(.045, .28, 4), '#dfe6ee', TM(-.09, 1.32, 1.72, a, 0, 0, 1, 1, .5)); pt(spike([-.09, 1.3, 1.55], [-.09, 1.2, 1.56], [-.09, 1.12, 1.5], .03, .008, 5, 1, 3), '#b0241e', null); }
  else if (kind === 'archer') { armTo(-.21, -.34, 1.3, .0, -.1, 1.38, .16, 0); armTo(.21, .24, 1.36, .22, .12, 1.4, .5, 0); pt(tor(.46, .014, 5, 14).applyMatrix4(TM(0, 0, 0)).clone(), '#6a3d22', TM(.12, 1.4, .34, 0, PI / 2, 0, .42, 1.15, 1), 0); pt(cyl(.005, .005, .62, 4), '#e9dfc8', TM(.02, 1.4, .34, PI / 2, .12), 0); pt(cyl(.055, .05, .42, 6), '#7a4a2a', TM(-.08, 1.36, -.19, .1, 0, .4), 0); }
  else { armTo(-.21 * k, -.33 * k, 1.2, .04, -.27 * k, 1.12, .3, 2); armTo(.21 * k, .3 * k, 1.18, .1, .12 * k, 1.16, .34, 0); if (big) { pt(cyl(.024, .024, 1.1, 6), '#4a3626', TM(-.27 * k, 1.45, .42, .35), 2); pt(new THREE.IcosahedronGeometry(.17, 0), '#80858f', TM(-.27 * k, 1.98, .62), 2); } else { pt(loft([[0, -.4, 0, .008, .026], [0, .28, .0, .008, .032], [0, .42, .02, .002, .004]], 4), '#9fabb8', TM(-.27, 1.54, .45, .32), 2); pt(box(.12, .03, .1), '#a87c3a', TM(-.27, 1.17, .325, .32), 2); } if (!big) { s.add(cyl(.27, .27, .035, 12), '#8a8a8a', { m: TM(.15, 1.16, .42, PI / 2 - .1), K: [0, 0, .95, 0] }); s.add(tor(.265, .022, 4, 12), '#a87c3a', { m: TM(.15, 1.16, .43, -.1) }); s.add(sph(.075, 6, 5), '#c79a4a', { m: TM(.15, 1.16, .44, 0, 0, 0, 1, 1, .5) }); } }
  return s;
}
const KINDS = ['spear', 'sword', 'archer', 'heavy', 'rider'];
class Army {
  constructor(caps, A, E) { this.g = new THREE.Group(); this.caps = caps; this.T = [{}, {}]; if (!SOL.ok) this.mat = soldierMat(); this.kit(0, A); this.kit(1, E); }
  // 한편의 옷차림을 정한다(무한 난전에서는 물결마다 적이 바뀐다)
  kit(t, side) {
    const K = KIT.of(side); if (this.T[t].K === K) return; if (SOL.ok) KIT.dress(K); const old = this.T[t].m; if (old) for (const k in old) { old[k].im.removeFromParent(); old[k].g.dispose(); old[k].im.dispose(); } const m = {}; this.T[t] = { K, m };
    for (const k of KINDS) { const max = this.caps[k]; if (!max) continue; for (const lo of SOL.ok && SOL.g[k].il ? SOL.g[k].iv ? [0, 1, 2] : [0, 1] : [0]) { const g = SOL.ok ? SOL.geo(k, max, lo, K) : soldierGeo(k).geo(max), im = new THREE.InstancedMesh(g, SOL.ok ? SOL.kmat(SOL.g[k].m, K) : this.mat, max); im.customDepthMaterial = soldierDepth; im.castShadow = im.receiveShadow = true; im.frustumCulled = false; im.count = 0; if (g.ixS && g.ixS !== g.ixN) { im.onBeforeShadow = () => { g.index = g.ixS; }; im.onAfterShadow = () => { g.index = g.ixN; }; } this.g.add(im); m[k + ['', '_', '__'][lo]] = { im, g, max, n: 0 }; } }
  }
  begin() { for (const T of this.T) for (const k in T.m) T.m[k].n = 0; }
  put(k, mtx, a0, a1, a2, a3, c, fl, far, t = 1) { const M = this.T[t ? 1 : 0].m, m = far > 1 && M[k + '__'] || far && M[k + '_'] || M[k]; if (!m) return; const i = m.n; if (i >= m.max) return; m.n++; mtx.toArray(m.im.instanceMatrix.array, i * 16); const A = m.g.iA.array, Q = m.g.iC.array, j = i * 4; A[j] = a0; A[j + 1] = a1; A[j + 2] = a2; A[j + 3] = a3; Q[j] = c.r; Q[j + 1] = c.g; Q[j + 2] = c.b; Q[j + 3] = fl; }
  end() { for (const T of this.T) for (const k in T.m) { const m = T.m[k]; m.im.count = m.n; m.im.visible = m.n > 0; if (m.n) m.im.instanceMatrix.needsUpdate = m.g.iA.needsUpdate = m.g.iC.needsUpdate = true; } }
  dispose() { for (const T of this.T) for (const k in T.m) { T.m[k].g.dispose(); T.m[k].im.dispose(); } this.g.removeFromParent(); }
}
