/* Service worker: guarda o app inteiro no aparelho para funcionar offline. Gerado por build/make_sw.py. */
const V = 'estante-a5833c54b2';
const FILES = ["./", "config.js", "content/aulas.json", "content/ciclos.json", "content/fase0.json", "content/index.json", "css/app.css", "icons/apple-touch-icon.png", "icons/icon-192.png", "icons/icon-512.png", "icons/icon-maskable-512.png", "index.html", "js/app.js", "js/audio.js", "js/demo.js", "js/music.js", "js/store.js", "js/tools.js", "manifest.webmanifest", "pdf/apostila-fase-0.pdf", "pdf/apostila-fase-1.pdf", "pdf/apostila-fase-2.pdf", "pdf/apostila-fase-3.pdf", "pdf/apostila-fase-4.pdf", "pdf/guia-de-voicings.pdf", "pdf/mapas-do-braco.pdf", "vendor/supabase.js"];
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(FILES.map(f => new Request(f, {cache: 'reload'}))))); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('message', e => { if (e.data === 'skip') self.skipWaiting(); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return; // Supabase e links externos vão direto à rede
  // cada versão é um pacote fechado: tudo vem do cache desta versão; o que faltar busca na rede e guarda
  e.respondWith(caches.open(V).then(c => c.match(e.request, {ignoreSearch: true}).then(hit => hit || fetch(e.request).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; }).catch(() => (e.request.mode === 'navigate' ? c.match('./') : Response.error())))));
});
