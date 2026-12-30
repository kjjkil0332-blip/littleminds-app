// 포포: 알림을 받아 띄우고, 앱 안 목록에 남긴다
const DB=()=>new Promise((y,n)=>{const r=indexedDB.open('popo',1);r.onupgradeneeded=()=>{r.result.createObjectStore('list',{keyPath:'t'});r.result.createObjectStore('kv')};r.onsuccess=()=>y(r.result);r.onerror=()=>n(r.error)});
const run=async(s,f)=>{const d=await DB();return new Promise((y,n)=>{const x=d.transaction(s,'readwrite'),q=f(x.objectStore(s));x.oncomplete=()=>{d.close();y(q&&q.result)};x.onerror=()=>n(x.error)})};
self.addEventListener('install',()=>self.skipWaiting());self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('push',e=>{let d={};try{d=e.data.json()}catch(x){}
 e.waitUntil((async()=>{await self.registration.showNotification(d.title||'포포',{body:d.body||'확인하실 일이 있습니다.',icon:'icon-192.png',tag:d.tag||'popo',data:{t:d.t}});
  try{if(d.url&&d.url.startsWith('https://claude.ai/'))await run('kv',s=>s.put(d.url,'url'));if(d.tag!=='hello'){await run('list',s=>s.put({t:d.t||Date.now(),title:d.title||'',body:d.body||'',done:false}));const n=(await run('list',s=>s.getAll())).filter(x=>!x.done).length;self.navigator.setAppBadge&&await self.navigator.setAppBadge(n)}
   for(const c of await self.clients.matchAll({type:'window'}))c.postMessage('new')}catch(x){}})())});
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil((async()=>{const L=await self.clients.matchAll({type:'window',includeUncontrolled:true});if(L[0]){await L[0].focus();L[0].postMessage('list')}else await self.clients.openWindow('./?list')})())});