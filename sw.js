// 어플 파일을 폰에 보관해 인터넷 없이도 열리게 한다. 운동 기록은 다루지 않는다
const C='wlog-app-1',FILES=['./','manifest.json','icon.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
  const q=e.request,u=new URL(q.url);
  const own=u.href.startsWith(self.registration.scope),font=/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);
  if(q.method!=='GET'||!(own||font))return;
  const key=q.mode==='navigate'?'./':q;
  e.respondWith(caches.open(C).then(async c=>{
    const hit=await c.match(key);
    if(hit&&font)return hit;
    const net=fetch(q).then(async r=>{if(r.ok||(font&&r.type==='opaque'))await c.put(key,r.clone());return r});
    if(hit){e.waitUntil(net.catch(()=>{}));return hit}
    return net;
  }));
});
