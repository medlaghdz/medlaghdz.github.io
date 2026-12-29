/* MedLagh : installation, hors connexion et contenus protégés
   Les captures, cours et PDF sont stockés chiffrés (fichier + ".x").
   Ce service worker les déchiffre à la volée avec la clé de l'année,
   reçue de Firebase après connexion (jamais présente dans le dépôt). */
const C='medlagh-v128', KC='mt-keys', KU='/__mt_keys';
const PROT=/^\/(mod\/[^/]+\/.+|cours\/.+|of2\/.+|imgs\.json|oimg2\.json|tmpimg\.json|courses\.json|STE_[^/]+\.pdf)$/;
const TYPES={png:'image/png',jpg:'image/jpeg',jpeg:'image/jpeg',webp:'image/webp',gif:'image/gif',svg:'image/svg+xml',
  pdf:'application/pdf',json:'application/json',mp4:'video/mp4',txt:'text/plain'};
const KEYN={umc:'umc',derma:'derma',opht:'opht',geria:'geria',epid:'epid',medleg:'medleg',orl:'orl',cardio2:'cardio2',digest2:'digest2',uri2:'uri2',neuro2:'neuro2',immuno2:'immuno2',endo2:'endo2',biochem:'biochem',cyto:'cyto',anato:'anato',embryo:'embryo',physio:'physio',histo:'histo',ssh:'ssh',ortho:'ortho',uro:'uro',hge:'hge',hemonco:'hemonco',neuro4:'neuro4',infec:'infec',cardio:'cardio',pneumo:'pneumo',digest:'digest',micro:'micro',endo3:'endo3',parasito:'parasito',immuno:'immuno',anapath:'anapath',pharma:'pharma',gygy:'5',pedia:'pedia',endo:'endo',psy:'psy',neuro:'neuro',ste:'6',sys:'sys'};          // nom de la clé (Firebase secret/<nom>) de chaque module
/* fichiers des modules de 5e et 6e année : hébergés dans les dépôts annee5 et annee6 (medlagh.com/annee5/…) */
const HOST={gygy:'/annee5',pedia:'/annee5',endo:'/annee5',psy:'/annee5',ste:'/annee6',sys:'/annee6',umc:'/annee6',derma:'/annee6',opht:'/annee6',geria:'/annee6',epid:'/annee6',medleg:'/annee6',orl:'/annee6'};
const hostOf=p=>{ const m=p.match(/^\/mod\/([^/]+)\//); return (m&&HOST[m[1]])||''; };
const yearOf=p=>{ const m=p.match(/^\/mod\/([^/]+)\//); return (m&&KEYN[m[1]])||'6'; };

self.addEventListener('install',e=>{ self.skipWaiting(); e.waitUntil(caches.open(C).then(c=>c.addAll(['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-nuit-192.png','./logo-w.webp','./logo-wd.webp','./img/logo-w2.webp','./img/fac-nuit.webp','./img/fac-jour.webp']).catch(()=>{}))); });
self.addEventListener('activate',e=>{ e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C&&x!==KC).map(x=>caches.delete(x)))).then(()=>self.clients.claim())); });

async function keysFor(n){                              // clé du module d'abord, puis les autres clés de l'appareil
  try{ const c=await caches.open(KC); const r=await c.match(KU); if(!r) return [];
    const all=await r.json(); const ks=Object.entries(all);
    return [...ks.filter(([k])=>k===n).map(([,v])=>v), ...ks.filter(([k])=>k!==n).map(([,v])=>v)]; }
  catch(e){ return []; }
}
const B64=b=>Uint8Array.from(atob(b),c=>c.charCodeAt(0));
async function openProt(path){
  const url=hostOf(path)+path+'.x', c=await caches.open(C);
  let res=null;
  try{ res=await fetch(url,{cache:'no-cache'}); if(res.ok) c.put(url,res.clone()); else res=null; }catch(e){}
  if(!res&&url!==path+'.x'){ try{ const r2=await fetch(path+'.x',{cache:'no-cache'}); if(r2.ok){ res=r2; c.put(url,r2.clone()); } }catch(e){} }   // secours : ancienne adresse
  if(!res) res=await c.match(url);
  if(!res) return new Response('',{status:404});
  const raw=new Uint8Array(await res.arrayBuffer());
  const ks=await keysFor(yearOf(path));
  for(const k of ks){
    try{ const key=await crypto.subtle.importKey('raw',B64(k),'AES-GCM',false,['decrypt']);
      const pt=await crypto.subtle.decrypt({name:'AES-GCM',iv:raw.slice(0,12)},key,raw.slice(12));
      const ext=(path.split('.').pop()||'').toLowerCase();
      return new Response(pt,{status:200,headers:{'Content-Type':TYPES[ext]||'application/octet-stream','Cache-Control':'no-store'}}); }
    catch(e){}
  }
  return new Response('Accès réservé aux abonnés',{status:403});
}

self.addEventListener('fetch',e=>{
  const r=e.request; if(r.method!=='GET') return;
  const u=new URL(r.url);
  if(u.origin!==location.origin){                                   // polices et scripts Firebase : copie pour le hors ligne
    if(/gstatic\.com|fonts\.googleapis\.com|fonts\.gstatic\.com|cdnjs|jsdelivr/.test(u.host))
      e.respondWith(caches.open(C).then(c=>c.match(r).then(m=>{ const f=fetch(r).then(res=>{ if(res.ok||res.type==='opaque') c.put(r,res.clone()); return res; }).catch(()=>m); return m||f; })));
    return; }
  const p=decodeURIComponent(u.pathname);
  if(PROT.test(p)&&!p.endsWith('.enc')&&!p.endsWith('.x')){ e.respondWith(openProt(u.pathname)); return; }   // contenu protégé
  if(r.mode==='navigate'){                                          // page : réseau d'abord
    const app=/^\/(index\.html)?$/.test(u.pathname), key=app?'./index.html':u.pathname;
    e.respondWith(fetch(r).then(res=>{ if(res.ok){ const cp=res.clone(); caches.open(C).then(c=>c.put(key,cp)); } return res; })
      .catch(()=>caches.match(key).then(m=>m||caches.match('./index.html')))); return; }
  if(u.pathname.endsWith('.enc')){                                  // modules : réseau d'abord (toujours la dernière version), copie locale si hors ligne
    const k=u.origin+u.pathname;
    e.respondWith(caches.open(C).then(c=>fetch(r,{cache:'no-cache'}).then(res=>{ if(res.ok) c.put(k,res.clone()); return res; }).catch(()=>c.match(k)))); return; }
  // icônes et logos : copie locale, mise à jour en arrière-plan
  e.respondWith(caches.open(C).then(c=>c.match(r).then(m=>{ const f=fetch(r).then(res=>{ if(res.ok) c.put(r,res.clone()); return res; }).catch(()=>m); return m||f; })));
});
