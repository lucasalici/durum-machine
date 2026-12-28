/* Durum Machine · la pagina
   Otto tasti, una spiga, un giro che si ripete. Lo stato sta tutto in D.stato e si può mettere in un link. */
(function () {
  'use strict';
  const D = window.Durum, S = D.suono, $ = (id) => document.getElementById(id), CHIAVE = 'durum:stato', SEGNI = '.oxX';
  const crea = (tag, classe, testo) => { const e = document.createElement(tag); if (classe) e.className = classe; if (testo !== undefined) e.textContent = testo; return e; };
  const nomeColpo = (s) => D.SUONI[s].nome + (D.SUONI[s].unico ? '' : ', ' + D.SUONI[s].colpo);
  let scelta = 0, rec = false, vista = 'componi';
  // L'orchestra di Sperimenta: ha tempo, swing ed eco suoi, e gli strumenti accesi.
  const orchestra = { metro: 4, accesi: [], bpm: 104, swing: 0, eco: .25, spb: 4, gruppi: D.METRI[4].gruppi, tracce: [], voci: [], bordoni: [] };
  D.varia = true; try { D.varia = localStorage.getItem('durum:varia') !== 'no'; } catch (e) { /* niente memoria */ }
  D.inScena = () => vista === 'sperimenta' ? orchestra : D.stato;

  /* ---------- Lo stato ---------- */
  function daRitmo(r, prima) {
    return { ritmo: r.id, bpm: r.bpm, spb: r.spb, gruppi: r.gruppi, swing: 0, eco: prima ? prima.eco : .25,
      tracce: r.tracce.map(([s, p]) => ({ s, p: [...p].map((x) => SEGNI.indexOf(x)), v: 1, muto: false })) };
  }
  const copia = (s) => JSON.parse(JSON.stringify(s));
  const inTesto = (s) => ['1', s.ritmo, s.bpm, Math.round(s.swing * 20), Math.round(s.eco * 20)].concat(s.tracce.map((t) => [t.s, t.p.join(''), Math.round(t.v * 20), t.muto ? 1 : 0].join('_'))).join('~');
  // Un link può arrivare tagliato o scritto a mano: si accetta solo se torna tutto.
  function daTesto(testo) {
    try {
      const a = decodeURIComponent(testo).split('~'), r = D.ritmo(a[1]);
      if (a[0] !== '1' || !r || a.length !== 13) return null;
      const n = D.totale(r), num = (x, min, max) => { const v = Number(x); if (!(v >= min && v <= max)) throw 0; return v; };
      return { ritmo: r.id, bpm: Math.round(num(a[2], 50, 180)), spb: r.spb, gruppi: r.gruppi, swing: num(a[3], 0, 20) / 20, eco: num(a[4], 0, 20) / 20,
        tracce: a.slice(5).map((t) => { const [s, p, v, m] = t.split('_'); if (!D.ha(D.SUONI, s) || D.SUONI[s].voce || D.SUONI[s].melodia || p.length !== n || !/^[0-3]+$/.test(p)) throw 0; return { s, p: [...p].map(Number), v: num(v, 0, 28) / 20, muto: m === '1' }; }) };
    } catch (e) { return null; }
  }
  let attesa = 0;
  const orchestraInTesto = () => ['2', orchestra.metro, orchestra.bpm, Math.round(orchestra.swing * 20), Math.round(orchestra.eco * 20), orchestra.accesi.join('_')].join('~');
  function orchestraDaTesto(testo) {
    try {
      const a = decodeURIComponent(testo).split('~'), num = (x, max, min) => { const v = Number(x); if (!(v >= (min || 0) && v <= max)) throw 0; return v; };
      if (a[0] !== '2' || a.length !== 6 || !D.ha(D.METRI, a[1])) return false;
      const accesi = [...new Set(a[5] ? a[5].split('_') : [])].filter((id) => D.ha(D.FRASI, id) || D.ha(D.VOCI, id) || D.ha(D.BORDONI, id) || D.ha(D.MELODIE, id));      // chi non c'è più si salta
      Object.assign(orchestra, { bpm: Math.round(num(a[2], 180, 50)), swing: num(a[3], 20) / 20, eco: num(a[4], 20) / 20, metro: +a[1], accesi });
      rifaiOrchestra(); return true;
    } catch (e) { return false; }
  }
  const testo = () => vista === 'sperimenta' ? orchestraInTesto() : inTesto(D.stato);
  function salva() { try { localStorage.setItem(CHIAVE, inTesto(D.stato)); localStorage.setItem(CHIAVE + ':orchestra', orchestraInTesto()); localStorage.setItem(CHIAVE + ':vista', vista); } catch (e) { /* senza memoria si va avanti */ } }
  function ricorda() { clearTimeout(attesa); attesa = setTimeout(salva, 300); }
  window.addEventListener('pagehide', salva);
  const suoni = () => D.inScena().tracce.map((t) => t.s).concat(D.frasiDi(D.inScena().voci));

  /* ---------- I tasti ---------- */
  const tasti = Array.from({ length: 8 }, (_, i) => {
    const b = crea('button', 'tasto'); b.type = 'button';
    b.addEventListener('pointerdown', (e) => { if (e.button) return; e.preventDefault(); b.focus({ preventScroll: true }); batti(i); });
    b.addEventListener('click', (e) => { if (!e.detail && !e.pointerType) batti(i); });       // tastiera e lettori di schermo
    $('tasti').append(b);
    return b;
  });
  function lampo(i) { const b = tasti[i]; b.classList.add('colpo'); clearTimeout(b.spegni); b.spegni = setTimeout(() => b.classList.remove('colpo'), 110); }
  function batti(i) {
    const t = D.stato.tracce[i];
    S.tocca(t.s, t.v, i).then((ok) => { if (!ok) avvisa('Il suono non si carica. Controlla la connessione.'); });
    if (rec && S.attivo()) { const p = S.piuVicino(i); if (!t.p[p]) t.p[p] = 2; miniatura(i); if (i === scelta) chicchi(); ricorda(); }
    lampo(i);
    if (i !== scelta) { scelta = i; mostraScelta(); }
  }
  function miniatura(i) {
    const t = D.stato.tracce[i], riga = tasti[i].querySelector('i');
    riga.replaceChildren(...t.p.map((f) => crea('u', f ? 'si' : '')));
  }
  function mostraTasti() {
    D.stato.tracce.forEach((t, i) => {
      const s = D.SUONI[t.s], b = tasti[i], nome = crea('b', '', s.nome.replace('eballacche', 'e\u00ADballacche').replace('vajasse', 'va\u00ADjasse'));
      if (!s.unico) nome.append(crea('small', '', s.colpo));
      b.innerHTML = D.disegno(s.id); b.append(nome, crea('i'));
      b.setAttribute('aria-label', nomeColpo(t.s) + (t.muto ? ', muto' : ''));
      b.classList.toggle('muta', t.muto);
      miniatura(i);
    });
  }

  /* ---------- La spiga ---------- */
  let celle = [];
  function spiga() {
    const st = D.stato, n = D.totale(st), meta = n / 2, box = $('spiga'), capi = new Set();
    let k = 0; for (const g of st.gruppi) { capi.add(k); k += g; }
    box.style.gridTemplateColumns = `repeat(${meta},1fr)`;
    celle = Array.from({ length: n }, (_, i) => {
      const giu = i >= meta, b = crea('button', 'chicco' + (giu ? ' giu' : '') + (capi.has(i) ? ' capo' : ''));
      b.type = 'button'; b.dataset.i = i;
      b.style.gridColumn = (i % meta) + 1; b.style.gridRow = giu ? 2 : 1;
      // Il chicco si appoggia allo stelo e si inclina nel verso della lettura.
      b.innerHTML = `<svg viewBox="0 5 36 65" aria-hidden="true" focusable="false"><g transform="${giu ? 'translate(0 75) scale(1 -1)' : ''}"><g transform="rotate(17 12 70)"><path class="resta" d="M15 14L17 -3"/><path class="corpo-chicco" d="M14 69C1 57 0 32 15 14C29 32 28 57 14 69Z"/></g></g></svg>`;
      if (capi.has(i)) b.append(crea('i', 'battito', String([...capi].filter((c) => c <= i).length)));
      return b;
    });
    box.replaceChildren(...celle);
    chicchi();
  }
  const FORZA = ['spento', 'piano', 'acceso', 'forte'];
  function chicchi() {
    const p = D.stato.tracce[scelta].p;
    celle.forEach((b, i) => { b.dataset.f = p[i]; b.setAttribute('aria-pressed', p[i] > 0); b.setAttribute('aria-label', 'Passo ' + (i + 1) + ', ' + FORZA[p[i]]); });
  }
  function scrivi(i, f) {
    const t = D.stato.tracce[scelta];
    if (t.p[i] === f) return;
    impara('spiga');
    t.p[i] = f; chicchi(); miniatura(scelta); ricorda();
    if (f && !S.attivo()) S.tocca(t.s, t.v, scelta, f);
  }
  const altraForza = (f) => f === 2 ? 3 : f === 3 ? 1 : 2;
  let gesto = null;
  const sotto = (e) => { const el = document.elementFromPoint(e.clientX, e.clientY), b = el && el.closest('.chicco'); return b ? +b.dataset.i : -1; };
  $('spiga').addEventListener('pointerdown', (e) => {
    const i = sotto(e); if (i < 0 || e.button || gesto) return;
    e.preventDefault(); celle[i].focus({ preventScroll: true });
    try { $('spiga').setPointerCapture(e.pointerId); } catch (x) { /* va bene lo stesso */ }
    const prima = D.stato.tracce[scelta].p[i];
    gesto = { id: e.pointerId, i, dipingi: prima ? 0 : 2, mosso: false, prima };
    if (!prima) scrivi(i, 2);                        // si accende subito; si spegne al rilascio, se non era una pressione lunga
    gesto.lungo = setTimeout(() => { if (gesto && !gesto.mosso) { gesto.fatto = true; scrivi(i, altraForza(prima || 2)); if (navigator.vibrate) navigator.vibrate(12); } }, 380);
  });
  $('spiga').addEventListener('pointermove', (e) => {
    if (!gesto || e.pointerId !== gesto.id || gesto.fatto) return;
    const i = sotto(e); if (i < 0 || (i === gesto.i && !gesto.mosso)) return;
    if (!gesto.mosso) { gesto.mosso = true; clearTimeout(gesto.lungo); scrivi(gesto.i, gesto.dipingi); }
    if (!!D.stato.tracce[scelta].p[i] !== !!gesto.dipingi) scrivi(i, gesto.dipingi);
  });
  const lascia = (e) => { if (!gesto || e.pointerId !== gesto.id) return; clearTimeout(gesto.lungo); if (e.type === 'pointerup' && gesto.prima && !gesto.mosso && !gesto.fatto) scrivi(gesto.i, 0); gesto = null; };
  $('spiga').addEventListener('pointerup', lascia); $('spiga').addEventListener('pointercancel', lascia);
  $('spiga').addEventListener('contextmenu', (e) => e.preventDefault());
  $('spiga').addEventListener('click', (e) => { if (e.detail || e.pointerType) return; const b = e.target.closest('.chicco'); if (b) { const i = +b.dataset.i; scrivi(i, D.stato.tracce[scelta].p[i] ? 0 : 2); } });
  $('spiga').addEventListener('keydown', (e) => {
    if (D.TV) return;                                // sul televisore le frecce servono a spostarsi
    const b = e.target.closest('.chicco'); if (!b) return;
    const i = +b.dataset.i, f = D.stato.tracce[scelta].p[i];
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); celle[(i + (e.key === 'ArrowRight' ? 1 : -1) + celle.length) % celle.length].focus(); }
    if (e.key === 'ArrowUp' || e.key === 'ArrowDown') { e.preventDefault(); scrivi(i, Math.max(0, Math.min(3, f + (e.key === 'ArrowUp' ? 1 : -1)))); }
  });

  function mostraScelta() {
    const t = D.stato.tracce[scelta];
    tasti.forEach((b, i) => b.setAttribute('aria-pressed', i === scelta));
    $('nome-suono').textContent = nomeColpo(t.s);
    $('volume').value = t.v; $('muto').setAttribute('aria-pressed', t.muto);
    chicchi();
    if (D.stato) inviti();
  }
  function mostraTempo() {
    const s = D.inScena(), terzine = s.spb !== 4;
    $('bpm').textContent = s.bpm; $('r-bpm').value = s.bpm; $('o-bpm').textContent = s.bpm + ' battiti al minuto';
    $('r-swing').value = s.swing; $('r-swing').disabled = terzine; $('o-swing').textContent = Math.round(s.swing * 100) + '%'; $('nota-swing').hidden = !terzine;
    $('r-eco').value = s.eco; $('o-eco').textContent = Math.round(s.eco * 100) + '%';
  }
  function mostraTutto() {
    const r = D.ritmo(D.stato.ritmo);
    $('nome-ritmo').textContent = r.nome; $('dove-ritmo').textContent = r.dove;
    mostraTasti(); spiga(); mostraScelta(); mostraTempo(); S.eco(D.stato.eco); S.riallinea(); ricorda();
    if (S.attivo()) S.prepara(suoni()); else S.precarica(suoni());
  }

  /* ---------- Avvisi, con la possibilità di tornare indietro ---------- */
  let spegni = 0;
  function avvisa(testo, indietro) {
    const a = $('avviso'); a.hidden = false; a.firstChild.textContent = testo;
    // In Sperimenta l'avviso sta sopra i comandi, vicino al dito; altrimenti in cima.
    const c = $('comandi').getBoundingClientRect(), giu = vista === 'sperimenta' && !D.TV && c.top > innerHeight / 2;
    a.style.top = giu ? 'auto' : ''; a.style.bottom = giu ? innerHeight - c.top + 8 + 'px' : '';
    a.lastChild.hidden = !indietro; a.lastChild.onclick = () => { a.hidden = true; if (typeof indietro === 'function') indietro(); else { D.stato = indietro; mostraTutto(); } };
    clearTimeout(spegni); spegni = setTimeout(() => { a.hidden = true; }, 5000);
  }
  let mira = null, turno = 0, toccato = null;                                // lo stato com'era appena caricato il ritmo: serve a capire se c'è lavoro da non perdere
  async function caricaRitmo(r) {
    const prima = D.stato, cambiato = inTesto(prima) !== toccato;
    const nuovo = daRitmo(r, prima);
    const mio = ++turno; mira = r.id;
    if (S.attivo()) await S.prepara(nuovo.tracce.map((t) => t.s));     // il giro non resta mai zitto
    if (mio !== turno) return;                       // nel frattempo ne è stato scelto un altro
    mira = null;
    D.stato = nuovo; toccato = inTesto(nuovo); scelta = 0; mostraTutto(); if (S.attivo()) S.daCapo();
    if (cambiato) avvisa('Ritmo cambiato: ' + r.nome, prima); else $('avviso').hidden = true;
  }
  const accanto = (d) => { const i = D.RITMI.findIndex((r) => r.id === (mira || D.stato.ritmo)), n = D.RITMI.length; caricaRitmo(D.RITMI[(i + d + n) % n]); };
  $('prima').addEventListener('click', () => accanto(-1)); $('dopo').addEventListener('click', () => accanto(1));

  /* ---------- Il primo uso: un invito sul pulsante rosso, poi uno sulla spiga ---------- */
  const fatto = { suona: true, spiga: true };      // chi conosce già l'app non li vede
  function impara(cosa) {
    if (fatto[cosa]) return;
    fatto[cosa] = true; try { localStorage.setItem(CHIAVE + ':inviti', ['suona', 'spiga'].filter((k) => fatto[k]).join(' ')); } catch (e) { /* vale fino alla chiusura */ }
    inviti();
  }
  function inviti() {
    const qui = vista === 'componi';
    $('invito-suona').hidden = !qui || fatto.suona;
    $('invito-spiga').hidden = !qui || !fatto.suona || fatto.spiga;
    $('invito-spiga').textContent = 'La spiga di ' + D.SUONI[D.stato.tracce[scelta].s].nome + ': tocca un chicco';
  }
  $('invito-spiga').addEventListener('click', () => impara('spiga'));

  /* ---------- Suona e ferma ---------- */
  let giro = 0, ultimo = -1, blocco = null, avvio = false;
  function fotogramma() {
    const p = S.adesso();
    if (p !== ultimo) {
      if (celle[ultimo]) celle[ultimo].classList.remove('ora');
      if (p >= 0 && vista === 'sperimenta') { for (const t of orchestra.tracce) if (S.suona(t)) lampoOrchestra(t.id); }
      else if (celle[p]) { celle[p].classList.add('ora'); D.stato.tracce.forEach((t, i) => { if (t.p[p] && !t.muto) lampo(i); }); }
      ultimo = p;
    }
    giro = S.attivo() ? requestAnimationFrame(fotogramma) : 0;
  }
  async function suona() {
    if (avvio) return;
    if (S.attivo()) return ferma();
    if (vista === 'sperimenta' && !orchestra.accesi.length) return avvisa('Tocca uno strumento per accenderlo.');
    avvio = true;
    try {
      await S.sveglia();
      const ok = await S.prepara(suoni());
      if (!ok) avvisa('Alcuni suoni non si caricano. Controlla la connessione.');
      if (!await S.controlla()) await S.riapri();      // su qualche Android il primo avvio resta fermo
      S.parti(); impara('suona');
      document.body.classList.add('gira'); $('suona').setAttribute('aria-label', 'Ferma');
      if (!giro) giro = requestAnimationFrame(fotogramma);
      try { blocco = await navigator.wakeLock.request('screen'); if (!S.attivo()) { blocco.release(); blocco = null; } } catch (e) { blocco = null; }
    } catch (e) { avvisa('Questo browser non riesce a suonare.'); } finally { avvio = false; }
  }
  function ferma() {
    S.ferma(); for (const id in D.VOCI) smetti(id); document.body.classList.remove('gira'); $('suona').setAttribute('aria-label', 'Suona');
    if (celle[ultimo]) celle[ultimo].classList.remove('ora'); ultimo = -1; registra(false);
    if (blocco) { blocco.release().catch(() => {}); blocco = null; }
  }
  D.staRegistrando = () => rec;                     // mentre si registra la macchina non aggiunge niente
  function registra(si) { rec = si; $('rec').setAttribute('aria-pressed', si); }
  $('suona').addEventListener('click', suona);
  $('rec').addEventListener('click', () => { registra(!rec); if (rec) { avvisa('Suona i tasti: i colpi entrano nella spiga.'); if (!S.attivo()) suona(); } });
  document.addEventListener('visibilitychange', () => { if (document.hidden && S.attivo()) ferma(); });
  document.addEventListener('keydown', (e) => {
    if (document.querySelector('dialog[open]') || e.metaKey || e.ctrlKey || e.altKey || e.repeat) return;
    if (vista === 'componi' && e.key >= '1' && e.key <= '8') batti(e.key - 1);
    else if (e.key === ' ' && !e.target.closest('button,input')) { e.preventDefault(); suona(); }
  });

  /* ---------- Mescola e svuota ---------- */
  $('mescola').addEventListener('click', async () => {
    if (vista === 'sperimenta') return mescolaOrchestra();
    const prima = copia(D.stato), usati = new Set(), tutti = Object.keys(D.SUONI);
    const nuovi = prima.tracce.map((t) => {
      const liberi = tutti.filter((s) => !D.SUONI[s].melodia && D.SUONI[s].ruolo === D.SUONI[t.s].ruolo && s !== t.s && !usati.has(s)), s = liberi[Math.floor(Math.random() * liberi.length)];
      usati.add(s); return s;
    });
    if (S.attivo()) await S.prepara(nuovi);
    D.stato.tracce.forEach((t, i) => { t.s = nuovi[i]; });
    mostraTutto(); avvisa('Stesso ritmo, strumenti nuovi', prima);
  });
  $('svuota').addEventListener('click', () => {
    if (vista === 'sperimenta') {
      const suonava = S.attivo(); if (suonava) ferma();                  // Spegni ferma anche il giro
      if (orchestra.accesi.length) cambiaOrchestra([], 'Tutti spenti', suonava); return;
    }
    const prima = copia(D.stato);
    D.stato.tracce.forEach((t) => t.p.fill(0)); mostraTutto(); avvisa('Spighe vuote', prima);
  });

  /* ---------- Sperimenta: tutti gli strumenti, da accendere e spegnere ---------- */
  const voci = {};
  for (const [sponda, ids] of D.SPONDE) {
    $('s-tamburi').append(crea('h2', '', sponda));
    for (const id of ids) {
      const b = crea('button', 'voce-orchestra'), n = D.SUONI[id + '.' + Object.keys(D.FRASI[id][0])[0]].nome; b.type = 'button';
      b.innerHTML = D.disegno(id); b.append(crea('b', '', n.replace('eballacche', 'e\u00ADballacche').replace('vajasse', 'va\u00ADjasse')));
      b.setAttribute('aria-pressed', 'false');
      b.addEventListener('click', () => tocca(id));
      voci[id] = b; $('s-tamburi').append(b);
    }
  }
  // Tre schede: i tamburi si vedono per primi, melodie e voci hanno la loro.
  const eFiato = (id) => D.VOCI[id].fiato;
  for (const [id, v] of [...Object.entries(D.BORDONI), ...Object.entries(D.MELODIE), ...Object.entries(D.VOCI).filter(([id]) => eFiato(id))]) {
    const b = crea('button', 'voce-orchestra'), n = crea('b', '', v.nome); b.type = 'button';
    n.append(crea('small', '', v.cosa)); b.innerHTML = v.disegno; b.append(n); b.setAttribute('aria-label', v.nome + ', ' + v.cosa); b.setAttribute('aria-pressed', 'false');
    b.addEventListener('click', () => tocca(id)); voci[id] = b; $('s-melodie').append(b);
  }
  $('s-voci').append(crea('h2', '', 'Registrate dal vivo'));
  let scritte = false;
  for (const id in D.VOCI) {
    if (eFiato(id)) continue;
    if (!D.VOCI[id].vivo && !scritte) { scritte = true; $('s-voci').append(crea('h2', '', 'Melodie scritte per Durum Machine')); }
    const b = crea('button', 'voce-orchestra'), v = D.VOCI[id], n = crea('b', '', v.nome); b.type = 'button';
    n.append(crea('small', '', v.cosa)); b.innerHTML = v.disegno; b.append(n); b.setAttribute('aria-label', 'Canto, ' + v.nome + ', ' + v.cosa); b.setAttribute('aria-pressed', 'false');
    b.addEventListener('click', () => tocca(id)); voci[id] = b; $('s-voci').append(b);
  }
  const schede = [...$('schede').children];
  schede.forEach((b) => b.addEventListener('click', () => {
    const quale = b.dataset.scheda;
    schede.forEach((x) => { x.setAttribute('aria-pressed', x === b); $('s-' + x.dataset.scheda).hidden = x !== b; });
    $('orchestra').scrollTop = 0;
    if (quale === 'voci') S.precarica(D.frasiDi(Object.keys(D.VOCI).map((id) => ({ id }))));
  }));
  D.suVoce = (id, tra, dura) => setTimeout(() => { if (S.attivo() && orchestra.accesi.includes(id)) lampeggia(id, dura * 1000); }, tra * 1000);
  // Gli accesi stanno in una striscia sopra i comandi: si vedono sempre, e un tocco li spegne.
  const strisce = {}, nomeDi = (id) => (D.VOCI[id] || D.BORDONI[id] || D.MELODIE[id] || D.SUONI[id + '.' + Object.keys(D.FRASI[id][0])[0]]).nome;
  const disegnoDi = (id) => (D.VOCI[id] || D.BORDONI[id] || D.MELODIE[id] || {}).disegno || D.disegno(id);
  function striscia(id) {
    if (strisce[id]) return strisce[id];
    const b = crea('button', 'acceso'), n = nomeDi(id); b.type = 'button';
    b.innerHTML = disegnoDi(id); b.append(crea('b', '', n.replace('eballacche', 'e\u00ADballacche').replace('vajasse', 'va\u00ADjasse').replace('rabbasso', 'rab\u00ADbasso')), crea('i', '', '×'));
    b.setAttribute('aria-label', 'Spegni ' + n);
    b.addEventListener('click', () => {
      const i = orchestra.accesi.indexOf(id), tastiera = b.matches(':focus-visible'); tocca(id);
      if (tastiera) (strisce[orchestra.accesi[Math.min(i, orchestra.accesi.length - 1)]] || $('suona')).focus();
    });
    return (strisce[id] = b);
  }
  function mostraAccesi() {
    const box = $('accesi'), vuoto = !orchestra.accesi.length;
    for (const id in strisce) if (!orchestra.accesi.includes(id)) { strisce[id].remove(); strisce[id].classList.remove('colpo'); }
    orchestra.accesi.forEach((id, i) => { const b = striscia(id); if (box.children[i] !== b) box.insertBefore(b, box.children[i] || null); });
    box.hidden = vista !== 'sperimenta' || vuoto;
  }
  function lampeggia(id, ms) { for (const b of [voci[id], strisce[id]]) if (b) { b.classList.add('colpo'); clearTimeout(b.spegni); b.spegni = setTimeout(() => b.classList.remove('colpo'), ms); } }
  const smetti = (id) => { for (const b of [voci[id], strisce[id]]) if (b) b.classList.remove('colpo'); };
  function lampoOrchestra(id) { lampeggia(id, 100); }
  function rifaiOrchestra() {
    const m = D.METRI[orchestra.metro];
    orchestra.spb = m.spb; orchestra.gruppi = m.gruppi; orchestra.tracce = D.tracceDi(orchestra.accesi, orchestra.metro);
    orchestra.bordoni = orchestra.accesi.filter((id) => D.BORDONI[id]);
    orchestra.voci = orchestra.accesi.filter((id) => D.VOCI[id]).map((id) => orchestra.voci.find((v) => v.id === id) || { id });
    for (const id in voci) voci[id].setAttribute('aria-pressed', orchestra.accesi.includes(id));
    mostraAccesi();
    $('nome-metro').textContent = m.nome;
  }
  // Il primo strumento fa partire il giro, gli altri entrano al passo giusto. Con tutti spenti il giro continua in silenzio.
  async function tocca(id) {
    const acceso = orchestra.accesi.includes(id);
    orchestra.accesi = acceso ? orchestra.accesi.filter((x) => x !== id) : orchestra.accesi.concat(id);
    rifaiOrchestra(); ricorda();
    if (acceso) { if (D.VOCI[id]) { S.zitta(id); smetti(id); } return; }
    strisce[id].scrollIntoView({ block: 'nearest', inline: 'nearest' });
    if (!S.attivo()) return suona();
    if (!await S.prepara(D.VOCI[id] ? D.frasiDi([{ id }]) : orchestra.tracce.filter((t) => t.id === id).map((t) => t.s))) avvisa('Il suono non si carica. Controlla la connessione.');
  }
  function cambiaOrchestra(accesi, avviso, riparti) {
    const prima = orchestra.accesi, metti = (x) => { orchestra.voci.forEach((v) => { if (!x.includes(v.id)) { S.zitta(v.id); smetti(v.id); } }); orchestra.accesi = x; rifaiOrchestra(); ricorda(); if (S.attivo()) S.prepara(suoni()); };
    metti(accesi); avvisa(avviso, prima.length ? () => { metti(prima); if (riparti && !S.attivo()) suona(); } : null);
  }
  // Un gruppo che sta in piedi: due tamburi bassi, due medi, due tra legni e ferri.
  function mescolaOrchestra() {
    const ruoli = [['tammorra', 'cajon', 'davul', 'darbuka', 'mazhar', 'bendir', 'derbouka', 'tbal', 'tar', 'grancassa', 'botte', 'daf', 'pandero', 'toubeleki', 'udu'],
      ['tamburello', 'marranzano', 'putipu', 'cupacupa', 'zambomba', 'palmas', 'taconeo', 'tamboril', 'riqq', 'def', 'tarija', 'naqqara', 'triccheballacche'],
      ['scetavajasse', 'cucchiai', 'campanacci', 'setaccio', 'nacchere', 'pandereta', 'zill', 'qraqeb', 'cuica']];
    cambiaOrchestra(ruoli.flatMap((r) => { const a = r.slice(), i = a.splice(Math.floor(Math.random() * a.length), 1)[0]; return [i, a[Math.floor(Math.random() * a.length)]]; }).concat(orchestra.accesi.filter((id) => D.VOCI[id] || D.BORDONI[id] || D.MELODIE[id])), 'Sei strumenti a caso');
    if (!S.attivo()) suona();
  }
  $('metro').addEventListener('click', () => { orchestra.metro = orchestra.metro === 4 ? 3 : 4; rifaiOrchestra(); mostraTempo(); S.riallinea(); ricorda(); });
  // La prima volta in Sperimenta si trovano tre strumenti già accesi: se il giro suona, non si spegne.
  const PRIMI = ['tammorra', 'darbuka', 'palmas'];
  let visitata = false; try { visitata = !!localStorage.getItem(CHIAVE + ':visitata'); } catch (e) { /* niente memoria */ }
  function segnaVisita() { visitata = true; try { localStorage.setItem(CHIAVE + ':visitata', '1'); } catch (e) { /* vale fino alla chiusura */ } }
  async function mostraVista(v) {
    if (v === 'sperimenta' && !visitata) { segnaVisita(); if (!orchestra.accesi.length) { orchestra.accesi = PRIMI.slice(); rifaiOrchestra(); } }
    if (v === 'sperimenta' && S.attivo() && !orchestra.accesi.length) ferma();
    if (v !== vista && S.attivo()) { registra(false); await S.prepara((v === 'sperimenta' ? orchestra : D.stato).tracce.map((t) => t.s).concat(v === 'sperimenta' ? D.frasiDi(orchestra.voci) : [])); }
    const altra = v !== vista; vista = v;
    if (altra && v === 'componi') orchestra.voci.forEach((x) => { S.zitta(x.id); x.prossimo = undefined; smetti(x.id); });
    const s = v === 'sperimenta';
    document.body.classList.toggle('sperimenta', s);
    for (const id of ['ritmo', 'tasti', 'banco', 'rec']) $(id).hidden = s;
    $('sala').hidden = $('metro').hidden = !s;
    mostraAccesi();
    $('nome-svuota').textContent = s ? 'Spegni' : 'Svuota';
    $('nome-mescola').textContent = s ? 'Sorpresa' : 'Mescola';
    $('v-componi').setAttribute('aria-pressed', !s); $('v-sperimenta').setAttribute('aria-pressed', s);
    if (altra) { $('avviso').hidden = true; celle.forEach((c) => c.classList.remove('ora')); ultimo = -1; if (S.attivo()) S.daCapo(); }
    S.eco(D.inScena().eco); inviti(); mostraTempo(); ricorda();
  }
  $('v-componi').addEventListener('click', () => mostraVista('componi'));
  $('v-sperimenta').addEventListener('click', () => mostraVista('sperimenta'));

  /* ---------- Volume, muto, tempo ---------- */
  $('volume').addEventListener('input', (e) => { D.stato.tracce[scelta].v = +e.target.value; ricorda(); });
  $('muto').addEventListener('click', () => { const t = D.stato.tracce[scelta]; t.muto = !t.muto; mostraTasti(); mostraScelta(); ricorda(); });
  $('r-bpm').addEventListener('input', (e) => { D.inScena().bpm = +e.target.value; mostraTempo(); ricorda(); });
  $('r-swing').addEventListener('input', (e) => { D.inScena().swing = +e.target.value; mostraTempo(); ricorda(); });
  $('r-eco').addEventListener('input', (e) => { D.inScena().eco = +e.target.value; S.eco(D.inScena().eco); mostraTempo(); ricorda(); });

  $('varia').checked = D.varia;
  $('varia').addEventListener('change', (e) => { D.varia = e.target.checked; fileDi = ''; try { localStorage.setItem('durum:varia', D.varia ? 'si' : 'no'); } catch (x) { /* vale fino alla chiusura */ } });

  /* ---------- I fogli ---------- */
  document.querySelectorAll('dialog').forEach((d) => {
    d.querySelector('.chiudi').addEventListener('click', () => d.close());
    d.addEventListener('click', (e) => { if (e.target === d) d.close(); });
  });
  $('scegli-ritmo').addEventListener('click', () => {
    $('lista-ritmi').replaceChildren(...D.RITMI.map((r) => {
      const b = crea('button', 'voce'), t = crea('span'); b.type = 'button';
      t.append(crea('b', '', r.nome), crea('span', '', r.dove)); b.append(t, crea('em', '', r.bpm + ' bpm'));
      if (r.id === D.stato.ritmo) b.setAttribute('aria-current', 'true');
      b.addEventListener('click', () => { $('d-ritmi').close(); caricaRitmo(r); });
      return b;
    }));
    $('d-ritmi').showModal();
    const qui = $('lista-ritmi').querySelector('[aria-current]'); if (qui) qui.scrollIntoView({ block: 'center' });
  });
  $('cambia').addEventListener('click', () => {
    const lista = $('lista-suoni'); lista.replaceChildren();
    for (const [famiglia, gruppo] of D.FAMIGLIE) {
      lista.append(crea('h3', '', famiglia));
      for (const id in gruppo) {
        const [nome, dove, cosa, colpi] = gruppo[id], riga = crea('div', 'strumento'), testo = crea('div'), fila = crea('div', 'colpi');
        riga.innerHTML = D.disegno(id); riga.dataset.id = id;
        testo.append(crea('b', '', nome), crea('p', '', dove + '. ' + cosa));
        for (const [k, colpo] of colpi) {
          const b = crea('button', '', colpo), s = id + '.' + k; b.type = 'button'; b.dataset.s = s;
          b.setAttribute('aria-pressed', s === D.stato.tracce[scelta].s); b.setAttribute('aria-label', nome + ', ' + colpo);
          b.addEventListener('click', () => {
            const t = D.stato.tracce[scelta]; t.s = s;
            lista.querySelectorAll('.colpi button').forEach((x) => x.setAttribute('aria-pressed', x.dataset.s === s));
            mostraTasti(); mostraScelta(); ricorda(); S.tocca(s, t.v, scelta);
          });
          fila.append(b);
        }
        riga.append(testo, fila); lista.append(riga);
      }
    }
    $('d-suoni').showModal();
    lista.querySelector('.strumento[data-id="' + D.SUONI[D.stato.tracce[scelta].s].id + '"]').scrollIntoView({ block: 'center' });
  });
  $('tempo').addEventListener('click', () => $('d-tempo').showModal());
  $('info').addEventListener('click', () => { $('d-info').showModal(); $('d-info').querySelector('.corpo').scrollTop = 0; });
  $('condividi').addEventListener('click', () => $('d-condividi').showModal());

  /* ---------- La prova del suono ---------- */
  async function provaSuono(strada) {
    ferma(); $('nota-prova').textContent = 'Senti tre colpi?';
    try {
      await S.strada(strada); await S.prepara(['darbuka.dum', 'darbuka.tek']);
      for (const s of ['darbuka.dum', 'darbuka.tek', 'darbuka.dum']) { S.tocca(s, 1, 'prova'); await new Promise((r) => setTimeout(r, 420)); }
      const va = await S.controlla();
      $('nota-prova').textContent = (va ? 'Tre colpi suonati. Se non li hai sentiti prova l’altro modo e controlla il volume dei contenuti multimediali e il Bluetooth.' : 'L’audio del browser è fermo. Chiudi le altre schede e riapri la pagina.') + ' Stato: ' + S.scheda() + '.';
    } catch (e) { $('nota-prova').textContent = 'Il browser non riesce ad aprire l’audio: ' + e.message + '.'; }
  }
  $('prova-diretta').addEventListener('click', () => provaSuono('diretta'));
  $('prova-lettore').addEventListener('click', () => provaSuono('lettore'));

  /* ---------- Il link e il file ---------- */
  const link = () => location.href.split('#')[0] + '#' + testo();
  $('manda-link').addEventListener('click', async () => {
    const url = link(), titolo = 'Durum Machine';
    if (navigator.share) { try { await navigator.share({ title: titolo, url }); return; } catch (e) { if (e.name === 'AbortError') return; } }
    try { await navigator.clipboard.writeText(url); $('d-condividi').close(); avvisa('Link copiato'); }
    catch (e) { location.hash = testo(); $('d-condividi').close(); avvisa('Il link è nella barra degli indirizzi'); }
  });
  // Su iPhone il foglio di condivisione vuole un tocco fresco: se la preparazione è stata lunga si chiede un secondo tocco.
  let file = null, fileDi = '';
  $('scarica-wav').addEventListener('click', async () => {
    const b = $('scarica-wav'), nota = $('nota-wav');
    if (!file || fileDi !== testo()) {
      b.disabled = true; nota.textContent = 'Preparo il file.';
      try { fileDi = testo(); await S.sveglia(); file = new File([await S.registra(vista === 'sperimenta' && orchestra.voci.length ? 8 : 4)], 'durum-machine-' + (vista === 'sperimenta' ? 'orchestra' : D.stato.ritmo) + '.wav', { type: 'audio/wav' }); }
      catch (e) { file = null; nota.textContent = 'Il file non è pronto. Riprova.'; return; } finally { b.disabled = false; }
    }
    const telefono = matchMedia('(pointer:coarse)').matches;
    if (telefono && navigator.canShare && navigator.canShare({ files: [file] })) {
      try { await navigator.share({ files: [file] }); nota.textContent = 'Quattro giri in un file WAV.'; return; }
      catch (e) { if (e.name === 'AbortError') { nota.textContent = 'Quattro giri in un file WAV.'; return; } if (e.name === 'NotAllowedError') { nota.textContent = 'Il file è pronto: tocca ancora Scarica l’audio.'; return; } }
    }
    const a = crea('a'), url = URL.createObjectURL(file); a.href = url; a.download = file.name; document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 60000); nota.textContent = 'File scaricato.';
  });

  /* ---------- In TV: si gira con le frecce del telecomando ---------- */
  if (D.TV) {
    document.documentElement.classList.add('tv');
    const misura = () => document.documentElement.style.setProperty('--z', Math.max(1, innerWidth / 1100).toFixed(3));
    misura(); window.addEventListener('resize', misura);
    document.addEventListener('keydown', (e) => {
      const verso = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1], Left: [-1, 0], Right: [1, 0], Up: [0, -1], Down: [0, 1] }[e.key];
      if (!verso) return;
      const qui = document.activeElement, campo = document.querySelector('dialog[open]') || document;
      if (qui && qui.type === 'range' && verso[0]) return;
      e.preventDefault();
      const tutti = [...campo.querySelectorAll('button,input,a[href]')].filter((b) => !b.disabled && b.getClientRects().length);
      if (!qui || qui === document.body || !tutti.includes(qui)) { (campo === document ? $('suona') : tutti[0]).focus(); return; }
      const a = qui.getBoundingClientRect(), ax = a.left + a.width / 2, ay = a.top + a.height / 2;
      let scelto = null, minimo = Infinity;
      for (const b of tutti) {
        if (b === qui) continue;
        const r = b.getBoundingClientRect(), dx = r.left + r.width / 2 - ax, dy = r.top + r.height / 2 - ay;
        const avanti = dx * verso[0] + dy * verso[1], lato = Math.abs(dx * verso[1]) + Math.abs(dy * verso[0]);
        if (avanti < 6 || lato > avanti * 6) continue;
        const punti = avanti + lato * 2.2; if (punti < minimo) { minimo = punti; scelto = b; }
      }
      if (scelto) { scelto.focus(); scelto.scrollIntoView({ block: 'nearest' }); }
    });
  }

  /* ---------- Si comincia ---------- */
  function dalLink() { const h = location.hash.slice(1), s = h && (daTesto(h) || orchestraDaTesto(h)); if (s) { history.replaceState(null, '', location.pathname + location.search); } return s; }
  let memoria = null, laVista = 'componi'; try { memoria = localStorage.getItem(CHIAVE); orchestraDaTesto(localStorage.getItem(CHIAVE + ':orchestra') || ''); laVista = localStorage.getItem(CHIAVE + ':vista') === 'sperimenta' ? 'sperimenta' : 'componi'; } catch (e) { /* niente memoria */ }
  toccato = inTesto(daRitmo(D.RITMI[0]));
  try { const g = localStorage.getItem(CHIAVE + ':inviti'); if (g !== null || !memoria) { for (const k in fatto) fatto[k] = (g || '').includes(k); if (g === null) localStorage.setItem(CHIAVE + ':inviti', ''); } } catch (e) { for (const k in fatto) fatto[k] = false; }
  rifaiOrchestra();
  const arrivo = dalLink();
  if (arrivo) laVista = arrivo === true ? 'sperimenta' : 'componi';
  D.stato = (arrivo !== true && arrivo) || (memoria && daTesto(memoria)) || daRitmo(D.RITMI[0]);
  if (laVista === 'sperimenta') segnaVisita();
  mostraTutto(); mostraVista(laVista);
  if (D.TV) $('suona').focus();
  window.addEventListener('hashchange', () => { const s = dalLink(); if (s === true) { segnaVisita(); mostraVista('sperimenta'); } else if (s) { const prima = D.stato; mostraVista('componi'); D.stato = s; scelta = 0; mostraTutto(); avvisa('Ritmo aperto dal link', prima); } });
  // Con calma si scaricano anche gli altri strumenti, così sono pronti quando servono.
  S.precarica(suoni()).then(() => setTimeout(() => { S.precarica(Object.keys(D.SUONI).filter((s) => !D.SUONI[s].voce)); S.accorda(); }, 800));
  if ('serviceWorker' in navigator && window.isSecureContext) navigator.serviceWorker.register('sw.js').catch(() => {});
})();
