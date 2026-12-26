// ───────────────────────── 11m. 둘이 잇기 ─────────────────────────
// 방 번호(숫자 5자리)로 만난다. 처음에는 공개 중계소(MQTT)를 거쳐 바로 잇고, 두 기기가 직접 이어지면(WebRTC) 그 길로 갈아탄다.
// 직접 이어지지 않는 통신망(같은 와이파이에서 기기끼리 막힌 곳, 일부 이동통신)에서도 중계소로 계속 할 수 있다.
const MQ_URL = ['wss://broker.emqx.io:8084/mqtt', 'wss://broker.hivemq.com:8884/mqtt', 'wss://broker-cn.emqx.io:8084/mqtt'];
const RTC_ICE = [{ urls: ['stun:stun.l.google.com:19302', 'stun:stun.cloudflare.com:3478'] }];
const _te = new TextEncoder(), _td = new TextDecoder();
// 가벼운 MQTT 3.1.1: 붙기·듣기·보내기(한 번)·살아 있음 알리기만
class MQ {
  constructor(url, sub, on, up) {
    this.url = url; this.ok = false; this.dead = false; this.t0 = performance.now(); let buf = new Uint8Array(0); const str = s => { const b = _te.encode(s); return [b.length >> 8, b.length & 255, ...b]; };
    let ws; try { ws = this.ws = window.__MQ ? window.__MQ(url) : new WebSocket(url, 'mqtt'); } catch (e) { this.dead = true; return; } ws.binaryType = 'arraybuffer';
    ws.onopen = () => { const b = [...str('MQTT'), 4, 2, 0, 30, ...str('cgp' + Math.random().toString(36).slice(2, 14))]; this.raw(0x10, b); };
    ws.onmessage = e => { const d = new Uint8Array(e.data), n = new Uint8Array(buf.length + d.length); n.set(buf); n.set(d, buf.length); buf = n; for (; ;) { if (buf.length < 2) return; let L = 0, m = 1, i = 1, b; do { if (i >= buf.length) return; b = buf[i++]; L += (b & 127) * m; m *= 128; } while (b & 128); if (buf.length < i + L) return; const h = buf[0], p = buf.slice(i, i + L); buf = buf.slice(i + L); const k = h >> 4; if (k === 2) { if (p[1]) { this.close(); return; } this.raw(0x82, [0, 1, ...str(sub), 0]); } else if (k === 9) { this.ok = true; this.ms = performance.now() - this.t0; this.pi = setInterval(() => this.raw(0xc0, []), 20000); up && up(this); } else if (k === 3) { const tl = p[0] << 8 | p[1]; on(p.subarray(2 + tl + (h & 6 ? 2 : 0)), this); } } };
    ws.onclose = ws.onerror = () => { this.ok = false; this.dead = true; clearInterval(this.pi); };
  }
  raw(h, b) { const L = b.length, o = [h]; let n = L; do { let q = n & 127; n >>= 7; if (n) q |= 128; o.push(q); } while (n); const u = new Uint8Array(o.length + L); u.set(o); u.set(b, o.length); try { this.ws.readyState === 1 && this.ws.send(u); } catch (e) { } }
  pub(topic, u8) { if (!this.ok) return false; const t = _te.encode(topic), b = new Uint8Array(2 + t.length + u8.length); b[0] = t.length >> 8; b[1] = t.length & 255; b.set(t, 2); b.set(u8, 2 + t.length); this.raw(0x30, b); return true; }
  close() { this.ok = false; this.dead = true; clearInterval(this.pi); try { this.ws.close(); } catch (e) { } }
}
// 연결 하나. cb: open(번호) · join() · data(바이트) · fail(까닭) · way(길)
const LINK = {
  role: '', code: '', me: '', peer: '', br: null, B: [], pc: null, dc: null, cb: {}, tm: 0, t0: 0, way: '',
  top(k) { return `cgp/v1/${this.code}/${k}`; }, J(o) { const b = _te.encode(JSON.stringify({ ...o, id: this.me })), u = new Uint8Array(b.length + 1); u[0] = 74; u.set(b, 1); return u; },
  open(role, code, cb) {
    this.close(); this.role = role; this.code = code; this.cb = cb; this.me = Math.random().toString(36).slice(2, 10); this.t0 = performance.now(); this.said = 0; const sub = this.top(role); this.sub = sub; this.B = MQ_URL.map(u => this.mq(u)); this.tm = setInterval(() => this.tick(), 500);
  },
  mq(u) { return new MQ(u, this.sub, (p, b) => this.onRaw(p, b), b => { if (!this.role) { b.close(); return; } if (this.role === 'h') { if (!this.said) { this.said = 1; this.call('open', this.code); } } else if (!this.peer) this.hi(b); }); },
  call(k, a) { const f = this.cb[k]; if (f) try { f(a); } catch (e) { console.error(e); } },
  hi(b) { b.pub(this.top('h'), this.J({ t: 'hi', v: NETV })); },
  tick() {
    const T = performance.now(), n = this.B.filter(b => b.ok).length; if (this.role === 'g' && !this.peer) { for (const b of this.B) b.ok && this.hi(b); if (T - this.t0 > (n ? 9000 : 12000)) { this.call('fail', n ? 'noroom' : 'net'); return; } } if (this.role === 'h' && !this.said && T - this.t0 > 12000) { this.said = 1; this.call('fail', 'net'); return; }
    this.B.forEach((b, i) => { if (b.dead && T - b.t0 > 4000) this.B[i] = this.mq(b.url); }); if (this.br && !this.br.ok) this.br = this.B.find(b => b.ok) || null; const w = this.dc && this.dc.readyState === 'open' ? 'direct' : this.br ? 'relay' : ''; if (w !== this.way) { this.way = w; this.call('way', w); }
  },
  onRaw(p, b) {
    if (p[0] !== 74) { if (this.peer) this.call('data', p); return; } let m; try { m = JSON.parse(_td.decode(p.subarray(1))); } catch (e) { return; } if (!m || typeof m !== 'object' || m.id === this.me) return;
    if (this.role === 'h' && m.t === 'hi') { const no = m.v !== NETV ? 'ver' : this.peer && this.peer !== m.id ? 'full' : ''; if (no) { b.pub(this.top('g'), this.J({ t: no, to: m.id })); return; } const nw = !this.peer; this.peer = m.id; if (nw || !this.br || !this.br.ok) this.br = b; b.pub(this.top('g'), this.J({ t: 'ok', to: m.id })); if (nw) { this.call('join'); this.rtc(); } return; }
    if (m.to && m.to !== this.me) return; if (this.role === 'g' && !this.peer) { if (m.t === 'ok') { this.peer = m.id; this.br = b; this.call('join'); this.rtc(); } else if (m.t === 'full' || m.t === 'ver') this.call('fail', m.t); return; } if (m.id !== this.peer) return;
    if (m.t === 'bye') this.call('fail', 'bye'); else if (m.t === 'sdp' || m.t === 'ice') this.onRtc(m);
  },
  ctl(o) { if (this.br) this.br.pub(this.top(this.role === 'h' ? 'g' : 'h'), this.J({ ...o, to: this.peer })); },
  // 직접 잇기: 되면 갈아타고, 안 되면 그대로 중계소로
  rtc() {
    if (window.__NORTC || typeof RTCPeerConnection === 'undefined') return; try { const pc = this.pc = new RTCPeerConnection({ iceServers: RTC_ICE }), use = dc => { dc.binaryType = 'arraybuffer'; dc.onmessage = e => this.onRaw(new Uint8Array(e.data), null); this.dc = dc; }; this.iq = []; pc.onicecandidate = e => e.candidate && this.ctl({ t: 'ice', c: e.candidate.toJSON() }); if (this.role === 'h') { use(pc.createDataChannel('g', { ordered: false, maxRetransmits: 0 })); pc.createOffer().then(o => pc.setLocalDescription(o)).then(() => this.ctl({ t: 'sdp', d: pc.localDescription.toJSON() })).catch(() => { }); } else pc.ondatachannel = e => use(e.channel); } catch (e) { this.pc = null; }
  },
  async onRtc(m) { const pc = this.pc; if (!pc) return; try { if (m.t === 'sdp') { await pc.setRemoteDescription(m.d); for (const c of this.iq.splice(0)) await pc.addIceCandidate(c); if (m.d.type === 'offer') { await pc.setLocalDescription(await pc.createAnswer()); this.ctl({ t: 'sdp', d: pc.localDescription.toJSON() }); } } else if (pc.remoteDescription) await pc.addIceCandidate(m.c); else this.iq.push(m.c); } catch (e) { } },
  send(u8) { const d = this.dc; if (d && d.readyState === 'open') { if (d.bufferedAmount < 60000) try { d.send(u8); return 2; } catch (e) { } else return 0; } if (this.br) return this.br.pub(this.top(this.role === 'h' ? 'g' : 'h'), u8) ? 1 : 0; return 0; },
  close(bye) { if (this.role && bye && this.peer) this.ctl({ t: 'bye' }); clearInterval(this.tm); this.role = ''; const B = this.B, pc = this.pc; this.B = []; this.br = null; this.peer = ''; this.dc = this.pc = null; this.way = ''; setTimeout(() => { B.forEach(b => b.close()); try { pc && pc.close(); } catch (e) { } }, bye ? 250 : 0); }
};
const NETV = 3;
