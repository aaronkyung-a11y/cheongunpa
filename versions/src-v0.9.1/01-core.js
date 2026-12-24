// ───────────────────────── 01. 기본 도구 ─────────────────────────
const V3 = THREE.Vector3, Quat = THREE.Quaternion, M4 = THREE.Matrix4;
const PI = Math.PI, TAU = PI * 2, D2R = PI / 180;
const clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x;
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
const wrapA = a => { a = (a + PI) % TAU; return (a < 0 ? a + TAU : a) - PI; };
const dampA = (a, b, k, dt) => a + wrapA(b - a) * (1 - Math.exp(-k * dt));
const rnd = Math.random, rand = (a, b) => a + (b - a) * rnd(), pick = a => a[(rnd() * a.length) | 0];
const hyp = Math.hypot;
const UP = new V3(0, 1, 0);
const C = h => new THREE.Color(h);
const seeded = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const store = {
  get(k, d) { try { const v = localStorage.getItem('cgp.' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('cgp.' + k, JSON.stringify(v)); } catch (e) { } }
};
const $ = s => document.querySelector(s);
// 파일마다 지문을 붙여 옛 파일이 남아 있어도 새것을 받고, 실패하면 잠시 뒤 다시 받는다(지문 없는 주소도 번갈아 시도)
const FP = __FP__, wait = ms => new Promise(r => setTimeout(r, ms));
const again = async (u, fn, n = 5) => { for (let i = 0; ; i++) try { return await fn(FP[u] && i % 2 === 0 ? `${u}?h=${FP[u]}` : u); } catch (e) { if (i >= n - 1) throw e; await wait([250, 800, 2000, 4000][i] || 5000); } };
const getJ = u => again(u, v => fetch(v).then(r => { if (!r.ok) throw 0; return r.json(); }));
const canvas2 = (w, h = w) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
const texFrom = (c, o = {}) => { const t = new THREE.CanvasTexture(c); t.colorSpace = o.data ? THREE.NoColorSpace : THREE.SRGBColorSpace; t.anisotropy = 4; if (o.rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(o.rep, o.repY || o.rep); } return t; };

// 부드러운 값 잡음(지형·구름·이펙트 공용)
const noiseTex = (() => {
  const N = 256, r = seeded(7), d = new Uint8Array(N * N * 4), oct = [];
  for (let o = 0; o < 6; o++) { const n = 4 << o, g = new Float32Array(n * n * 4).map(() => r()); oct.push([n, g]); }
  for (let y = 0; y < N; y++)for (let x = 0; x < N; x++)for (let c = 0; c < 4; c++) {
    let v = 0, a = .5, s = 0;
    for (const [n, g] of oct) {
      const fx = x / N * n, fy = y / N * n, ix = fx | 0, iy = fy | 0, tx = fx - ix, ty = fy - iy, sx = tx * tx * (3 - 2 * tx), sy = ty * ty * (3 - 2 * ty);
      const G = (i, j) => g[((j % n) * n + (i % n)) * 4 + c];
      v += a * lerp(lerp(G(ix, iy), G(ix + 1, iy), sx), lerp(G(ix, iy + 1), G(ix + 1, iy + 1), sx), sy); s += a; a *= .55;
    }
    d[(y * N + x) * 4 + c] = clamp((v / s - .5) * 1.7 + .5) * 255;
  }
  const t = new THREE.DataTexture(d, N, N); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t;
})();
