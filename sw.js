/* Estúdio CS Case instalável: arquivos do app vêm da rede primeiro (sempre a versão nova);
   sem internet, usa a última cópia guardada. versao.json nunca vai para o cache.
   O recortador (modelo de IA) é guardado pela própria biblioteca, fora deste cache. */
const CACHE = "betaest-202612171522";
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith("betaest-") && k !== CACHE) await caches.delete(k);
  await self.clients.claim();
})()));
self.addEventListener("fetch", e => {
  const req = e.request, u = new URL(req.url);
  const fontes = /fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);
  if (req.method !== "GET" || (u.origin !== location.origin && !fontes) || u.pathname.endsWith("versao.json")) return;
  e.respondWith((async () => {
    try { const r = await fetch(req); if (r.ok || r.type === "opaque") (await caches.open(CACHE)).put(req, r.clone()); return r; }
    catch (er) { const c = await caches.match(req, { ignoreSearch: true }); if (c) return c; throw er; }
  })());
});
