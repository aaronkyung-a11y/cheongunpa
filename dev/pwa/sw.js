/* 천군파 — 서비스 워커. 한 번 받은 파일은 저장해 두고, 앱으로 설치하면 전부 받아 두어 인터넷이 없어도 열린다.
   MAN 은 build_pwa.py 가 채운다(경로: 내용의 지문). 지문이 바뀐 파일만 새로 받는다. */
var VER='__VER__',MAN=__MAN__,CORE=__CORE__,C='cgp-files-1',F='cgp-fonts-1',S=self.registration.scope;
function key(p){return S+p+'?h='+MAN[p]}
function get(p){return caches.open(C).then(function(c){return c.match(key(p)).then(function(h){if(h)return h;return fetch(S+p,{cache:'no-cache'}).then(function(r){if(r.ok&&r.status===200)c.put(key(p),r.clone());return r})})})}
self.addEventListener('install',function(e){e.waitUntil(CORE.reduce(function(q,p){return q.then(function(){return get(p)})},Promise.resolve()).then(function(){return self.skipWaiting()}))});
self.addEventListener('activate',function(e){e.waitUntil(caches.open(C).then(function(c){var ok={};Object.keys(MAN).forEach(function(p){ok[key(p)]=1});return c.keys().then(function(k){return Promise.all(k.map(function(r){if(!ok[r.url]&&r.url!==S+'__home')return c.delete(r)}))})}).then(function(){return self.clients.claim()}))});
self.addEventListener('message',function(e){if(e.data==='warm')e.waitUntil(Object.keys(MAN).reduce(function(q,p){return q.then(function(){return get(p).catch(function(){})})},Promise.resolve()))});
function part(r,req){var g=/bytes=(\d*)-(\d*)/.exec(req.headers.get('range')||'');if(!g)return r;return r.arrayBuffer().then(function(b){var n=b.byteLength,a=g[1]?+g[1]:Math.max(0,n-+g[2]),z=g[1]&&g[2]?Math.min(+g[2],n-1):n-1;return new Response(b.slice(a,z+1),{status:206,headers:{'Content-Type':r.headers.get('Content-Type')||'video/mp4','Content-Range':'bytes '+a+'-'+z+'/'+n,'Content-Length':String(z-a+1),'Accept-Ranges':'bytes'}})})}
self.addEventListener('fetch',function(e){
  var q=e.request,u=q.url;if(q.method!=='GET')return;
  if(q.mode==='navigate'&&u.indexOf(S)===0){e.respondWith(caches.open(C).then(function(c){var h=S+'__home',net=fetch(q,{cache:'no-cache'}).then(function(r){if(r.ok)c.put(h,r.clone());return r});return new Promise(function(ok){var t=setTimeout(function(){c.match(h).then(function(m){if(m)ok(m)})},3000);net.then(function(r){clearTimeout(t);ok(r)},function(){clearTimeout(t);c.match(h).then(function(m){ok(m||Response.error())})})})}));return}
  if(/^https:\/\/fonts\.(googleapis|gstatic)\.com\//.test(u)){e.respondWith(caches.open(F).then(function(c){return c.match(q).then(function(h){return h||fetch(q).then(function(r){if(r.ok||r.type==='opaque')c.put(q,r.clone());return r})})}));return}
  if(u.indexOf(S)!==0)return;var p=decodeURIComponent(u.slice(S.length).split(/[?#]/)[0]);if(MAN[p])e.respondWith(get(p).then(function(r){return q.headers.get('range')?part(r,q):r}));
});
