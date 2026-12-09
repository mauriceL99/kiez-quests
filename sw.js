const C='kq-v11';
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(['./','index.html','style.css','app.js','config.js','loader.js','icons/icon-192.png']).catch(()=>{})))});
self.addEventListener('activate',e=>{e.waitUntil((async()=>{for(const k of await caches.keys())if(k!==C)await caches.delete(k);await self.clients.claim()})())});
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
 e.respondWith(fetch(e.request).then(r=>{const cp=r.clone();caches.open(C).then(c=>c.put(e.request,cp));return r}).catch(()=>caches.match(e.request).then(r=>r||caches.match('./'))))});
self.addEventListener('push',e=>{let d={};try{d=e.data.json()}catch(_){d={title:'Kiez Quests',body:e.data&&e.data.text()}}
 e.waitUntil((async()=>{await self.registration.showNotification(d.title||'Kiez Quests',{body:d.body||'',icon:'icons/icon-192.png',badge:'icons/icon-192.png',tag:d.quest||undefined,data:{url:d.url||'./'}});
  const cl=await self.clients.matchAll({type:'window',includeUncontrolled:true});cl.forEach(c=>c.postMessage({type:'kq-sync'}))})())});
self.addEventListener('notificationclick',e=>{e.notification.close();const url=new URL(e.notification.data&&e.notification.data.url||'./',self.registration.scope).href;
 e.waitUntil((async()=>{const cl=await self.clients.matchAll({type:'window',includeUncontrolled:true});for(const c of cl){if('focus' in c){c.postMessage({type:'kq-open',url});return c.focus()}}return self.clients.openWindow(url)})())});
