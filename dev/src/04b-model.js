// ───────────────────────── 04b. 정밀 3D 모델 불러오기 ─────────────────────────
// m/이름.json(뼈대·표면) + m/이름.webp(색)·_n(요철)·_m(금속). 못 불러오면 코드로 만든 몸체를 쓴다.
const MD = {}, B64 = s => { const b = atob(s), n = b.length, u = new Uint8Array(n); for (let i = 0; i < n; i++)u[i] = b.charCodeAt(i); return u.buffer; };
const loadTex = (u, srgb) => new Promise((ok, no) => new THREE.TextureLoader().load(u, t => { t.flipY = false; t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.anisotropy = 4; ok(t); }, undefined, no));
function loadModel(k) {
  if (!k) return Promise.resolve(null); const m = MD[k] || (MD[k] = { k }); m.used = performance.now(); if (m.p) return m.p;
  return m.p = (async () => {
    try {
      const [j, c, n, r] = await Promise.all([fetch(`m/${k}.json`).then(r => { if (!r.ok) throw 0; return r.json(); }), loadTex(`m/${k}.webp`, 1), loadTex(`m/${k}_n.webp`).catch(() => null), loadTex(`m/${k}_m.webp`).catch(() => null)]);
      const g = new THREE.BufferGeometry(), p = new Int16Array(B64(j.p)), P = new Float32Array(p.length); for (let i = 0; i < p.length; i++)P[i] = p[i] / 32767 * 2.2;
      g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Int8Array(B64(j.nr)), 4, true)); g.setAttribute('uv', new THREE.BufferAttribute(new Uint16Array(B64(j.uv)), 2, true)); g.setAttribute('skinIndex', new THREE.BufferAttribute(new Uint8Array(B64(j.j)), 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(new Uint8Array(B64(j.w)), 4, true)); g.setIndex(new THREE.BufferAttribute(new Uint16Array(B64(j.i)), 1));
      Object.assign(m, { geo: g, d: j.d, inv: j.inv.map(a => new M4().fromArray(a)), c, n, r, ok: 1 }); return m;
    } catch (e) { m.p = null; m.ok = 0; return null; }
  })();
}
function trimModels(keep) { const L = Object.values(MD).filter(m => m.ok && !keep.includes(m.k)).sort((a, b) => a.used - b.used); while (L.length > 3) { const m = L.shift(); m.geo.dispose(); for (const t of [m.c, m.n, m.r]) t && t.dispose(); delete MD[m.k]; } }
// 실사풍 재질 + 강한 역광 테두리
function hiMat(o, h = {}) {
  const m = new THREE.MeshStandardMaterial({ metalness: 1, roughness: 1, envMapIntensity: 1, ...o }); const ud = m.userData; ud.flash = { value: 0 }; ud.glow = { value: C('#000') }; ud.tint = { value: h.tint ? C(h.tint) : C('#000') };
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, { uSunV: U.sunV, uRim: U.rim, uRimK: U.rimK, uFlash: ud.flash, uGlow: ud.glow, uTint: ud.tint });
    if (h.vm) { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float aM;varying float vM;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvM=aM;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vM;').replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mix(.82,.34,vM);').replace('#include <metalnessmap_fragment>', 'float metalnessFactor=vM*.92;'); }
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uSunV,uRim,uGlow,uTint;uniform float uFlash,uRimK;'+KNEE)
      .replace('#include <map_fragment>', '#include <map_fragment>' + (h.tint ? '\n{float mx=max(diffuseColor.g,diffuseColor.b),k=smoothstep(.45,.72,(diffuseColor.r-mx)/max(diffuseColor.r,1e-3))*smoothstep(.012,.04,diffuseColor.r);diffuseColor.rgb=mix(diffuseColor.rgb,uTint*(diffuseColor.r*2.1+.01),k);}' : ''))
      .replace('#include <opaque_fragment>', (h.vm ? 'outgoingLight=min(outgoingLight*.8,vec3(.84,.87,.92));' : '') + `
        float fr=fr_;float lit=saturate(dot(normal,uSunV)*.6+.4);
        outgoingLight+=uRim*pow(fr,4.4)*lit*lit*uRimK*(.1+diffuseColor.rgb*1.5);
        outgoingLight+=uGlow*(.1+pow(fr,1.8)*1.4);
        outgoingLight=outgoingLight*(1.+uFlash*1.5)+vec3(.1,.06,.04)*uFlash*(.3+pow(fr,1.5)*2.4);
        outgoingLight=KNEE(outgoingLight);
        #include <opaque_fragment>`)
      .replace('#include <aomap_fragment>', '#include <aomap_fragment>\nreflectedLight.indirectSpecular*=mix(.3,.95,metalnessFactor);reflectedLight.directSpecular*=mix(.55,1.,metalnessFactor);')
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n'+TOVIEW+'{vec3 dx_=dFdx(normal),dy_=dFdy(normal);float k_=min(.5*(dot(dx_,dx_)+dot(dy_,dy_)),.22);roughnessFactor=mix(max(roughnessFactor,.6),max(roughnessFactor,.26),metalnessFactor);roughnessFactor=min(1.,sqrt(roughnessFactor*roughnessFactor+k_));}');
  };
  m.customProgramCacheKey = () => 'hi' + (h.tint ? 't' : '') + (h.vm ? 'v' : ''); return m;
}
