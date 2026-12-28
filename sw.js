// Durum Machine senza rete. Pagina e codice: prima la rete, così gli aggiornamenti arrivano subito. Suoni e caratteri: prima la copia salvata.
// Se cambiano suoni o caratteri va alzato il numero.
const C = 'durum-machine-6';
const SUONI = ['bendir.dum', 'bendir.tak', 'botte.falce', 'botte.fondo', 'cajon.alto', 'cajon.basso', 'campanacci.acuti', 'campanacci.gravi', 'cucchiai.colpo', 'cucchiai.doppio', 'cuica.acuta', 'cuica.grave', 'cupacupa.giu', 'cupacupa.su', 'daf.anelli', 'daf.dum', 'darbuka.dum', 'darbuka.ka', 'darbuka.tek', 'davul.dum', 'davul.verga', 'def.dum', 'def.sonagli', 'derbouka.dum', 'derbouka.tek', 'grancassa.colpo', 'grancassa.piatti', 'guembri.alta', 'guembri.do', 'guembri.fa', 'guembri.la', 'guembri.pelle', 'guembri.re', 'guembri.sol', 'marranzano.alto', 'marranzano.basso', 'mazhar.dum', 'mazhar.piatti', 'nacchere.colpo', 'nacchere.trillo', 'naqqara.acuta', 'naqqara.grave', 'oud.basso', 'oud.do', 'oud.fa', 'oud.la', 'oud.mi', 'oud.re', 'oud.sib', 'oud.sol', 'palmas.claras', 'palmas.sordas', 'pandereta.colpo', 'pandereta.sonagli', 'pandero.mano', 'pandero.mazza', 'putipu.giu', 'putipu.su', 'qraqeb.aperte', 'qraqeb.chiuse', 'riqq.dum', 'riqq.piattini', 'riqq.tek', 'scetavajasse.colpo', 'scetavajasse.striscio', 'setaccio.colpo', 'setaccio.scossa', 'taconeo.punta', 'taconeo.tacco', 'tamboril.bordo', 'tamboril.colpo', 'tamburello.acuto', 'tamburello.basso', 'tamburello.sonagli', 'tammorra.colpo', 'tammorra.muto', 'tammorra.sonagli', 'tar.dum', 'tar.tak', 'tarija.dum', 'tarija.tek', 'tbal.dum', 'tbal.tak', 'toubeleki.dum', 'toubeleki.tek', 'triccheballacche.colpo', 'udu.fianco', 'udu.otre', 'zambomba.giu', 'zambomba.su', 'zill.aperti', 'zill.chiusi'];
const VOCI = ['algeria.a', 'andalusia.a', 'andalusia.b', 'ankara.a', 'ankara.b', 'balcani.a', 'balcani.b', 'cairo.a', 'cairo.b', 'campania.a', 'campania.b', 'festa.a', 'levante.a', 'levante.b', 'maghreb.a', 'maghreb.b', 'ney.a', 'ney.b', 'sardegna.a', 'sardegna.b', 'turca.a', 'turca.b'];
const BASE = ['./', 'css/stile.css', 'js/strumenti.js', 'js/ritmi.js', 'js/orchestra.js', 'js/suono.js', 'js/app.js', 'fonts/chango.woff2', 'fonts/gabarito.woff2', 'fonts/gabarito-ext.woff2', 'manifest.webmanifest', 'favicon.svg', 'icone/icona-180.png', 'icone/icona-192.png'];
self.addEventListener('install', (e) => { self.skipWaiting(); e.waitUntil(caches.open(C).then((c) => c.addAll(BASE.concat(SUONI.map((s) => 'suoni/' + s + '.mp3')).concat(VOCI.map((s) => 'voci/' + s + '.mp3'))))); });
// Sullo stesso indirizzo vivono altri progetti: si cancellano solo le copie di questo.
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((n) => n.startsWith('durum-machine-') && n !== C).map((n) => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  e.respondWith(caches.open(C).then(async (c) => {
    const pagina = r.mode === 'navigate', copia = () => c.match(pagina ? './' : r, { ignoreSearch: true });
    if (/\.(mp3|woff2)$/.test(new URL(r.url).pathname)) { const m = await copia(); if (m) return m; }
    try { const x = await fetch(r); if (x.ok) c.put(pagina ? './' : r, x.clone()).catch(() => {}); return x; } catch (err) { return (await copia()) || Response.error(); }
  }));
});
