const V="kang-v4", CORE=["./","index.html","manifest.webmanifest","icons/icon-192.png","icons/icon-512.png"];
const LIB="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.js";
self.addEventListener("install",e=>{ e.waitUntil(caches.open(V).then(c=>c.addAll(CORE).then(()=>c.add(LIB).catch(()=>{}))).then(()=>self.skipWaiting())); });
self.addEventListener("activate",e=>{ e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim())); });
self.addEventListener("fetch",e=>{
  const r=e.request; if(r.method!=="GET") return;
  const u=new URL(r.url);
  if(u.origin!==location.origin && r.url!==LIB) return; /* data & foto Supabase tidak disimpan di cache */
  if(r.mode==="navigate"||u.pathname.endsWith("/index.html")){ /* halaman utama: ambil versi terbaru dulu, cache hanya jika offline */
    e.respondWith(fetch(r).then(res=>{ if(res&&res.ok){ const cp=res.clone(); caches.open(V).then(c=>c.put("index.html",cp)); } return res; }).catch(()=>caches.match("index.html")));
    return;
  }
  e.respondWith(caches.match(r).then(hit=>{
    const net=fetch(r).then(res=>{ if(res&&(res.ok||res.type==="opaque")){ const cp=res.clone(); caches.open(V).then(c=>c.put(r,cp)); } return res; }).catch(()=>hit||caches.match("index.html"));
    return hit||net;
  }));
});
