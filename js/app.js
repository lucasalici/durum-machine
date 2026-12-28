/* Durum Machine · la pagina
   Otto tasti, una spiga, un giro che si ripete. Lo stato sta tutto in D.stato e si può mettere in un link. */
(function () {
  'use strict';
  const D = window.Durum, S = D.suono, $ = (id) => document.getElementById(id), CHIAVE = 'durum:stato', SEGNI = '.oxX';
  const crea = (tag, classe, testo) => { const e = document.createElement(tag); if (classe) e.className = classe; if (testo !== undefined) e.textContent = testo; return e; };
  const nomeColpo = (s) => D.SUONI[s].nome + (D.SUONI[s].unico ? '' : ', ' + D.SUONI[s].colpo);
  let scelta = 0, rec = false;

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
        tracce: a.slice(5).map((t) => { const [s, p, v, m] = t.split('_'); if (!Object.hasOwn(D.SUONI, s) || p.length !== n || !/^[0-3]+$/.test(p)) throw 0; return { s, p: [...p].map(Number), v: num(v, 0, 28) / 20, muto: m === '1' }; }) };
    } catch (e) { return null; }
  }
  let attesa = 0;
  function ricorda() { clearTimeout(attesa); attesa = setTimeout(() => { try { localStorage.setItem(CHIAVE, inTesto(D.stato)); } catch (e) { /* senza memoria si va avanti */ } }, 300); }
  const suoni = () => D.stato.tracce.map((t) => t.s);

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
  }
  function mostraTempo() {
    const s = D.stato, terzine = s.spb !== 4;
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
    a.lastChild.hidden = !indietro; a.lastChild.onclick = () => { D.stato = indietro; a.hidden = true; mostraTutto(); };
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

  /* ---------- Suona e ferma ---------- */
  let giro = 0, ultimo = -1, blocco = null, avvio = false;
  function fotogramma() {
    const p = S.adesso();
    if (p !== ultimo) {
      if (celle[ultimo]) celle[ultimo].classList.remove('ora');
      if (celle[p]) { celle[p].classList.add('ora'); D.stato.tracce.forEach((t, i) => { if (t.p[p] && !t.muto) lampo(i); }); }
      ultimo = p;
    }
    giro = S.attivo() ? requestAnimationFrame(fotogramma) : 0;
  }
  async function suona() {
    if (avvio) return;
    if (S.attivo()) return ferma();
    avvio = true;
    try {
      await S.sveglia();
      const ok = await S.prepara(suoni());
      if (!ok) avvisa('Alcuni suoni non si caricano. Controlla la connessione.');
      S.parti();
      document.body.classList.add('gira'); $('suona').setAttribute('aria-label', 'Ferma');
      if (!giro) giro = requestAnimationFrame(fotogramma);
      try { blocco = await navigator.wakeLock.request('screen'); if (!S.attivo()) { blocco.release(); blocco = null; } } catch (e) { blocco = null; }
    } catch (e) { avvisa('Questo browser non riesce a suonare.'); } finally { avvio = false; }
  }
  function ferma() {
    S.ferma(); document.body.classList.remove('gira'); $('suona').setAttribute('aria-label', 'Suona');
    if (celle[ultimo]) celle[ultimo].classList.remove('ora'); ultimo = -1; registra(false);
    if (blocco) { blocco.release().catch(() => {}); blocco = null; }
  }
  function registra(si) { rec = si; $('rec').setAttribute('aria-pressed', si); }
  $('suona').addEventListener('click', suona);
  $('rec').addEventListener('click', () => { registra(!rec); if (rec) { avvisa('Suona i tasti: i colpi entrano nella spiga.'); if (!S.attivo()) suona(); } });
  document.addEventListener('visibilitychange', () => { if (document.hidden && S.attivo()) ferma(); });
  document.addEventListener('keydown', (e) => {
    if (document.querySelector('dialog[open]') || e.metaKey || e.ctrlKey || e.altKey || e.repeat) return;
    if (e.key >= '1' && e.key <= '8') batti(e.key - 1);
    else if (e.key === ' ' && !e.target.closest('button,input')) { e.preventDefault(); suona(); }
  });

  /* ---------- Mescola e svuota ---------- */
  $('mescola').addEventListener('click', async () => {
    const prima = copia(D.stato), usati = new Set(), tutti = Object.keys(D.SUONI);
    const nuovi = prima.tracce.map((t) => {
      const liberi = tutti.filter((s) => D.SUONI[s].ruolo === D.SUONI[t.s].ruolo && s !== t.s && !usati.has(s)), s = liberi[Math.floor(Math.random() * liberi.length)];
      usati.add(s); return s;
    });
    if (S.attivo()) await S.prepara(nuovi);
    D.stato.tracce.forEach((t, i) => { t.s = nuovi[i]; });
    mostraTutto(); avvisa('Stesso ritmo, strumenti nuovi', prima);
  });
  $('svuota').addEventListener('click', () => {
    const prima = copia(D.stato);
    D.stato.tracce.forEach((t) => t.p.fill(0)); mostraTutto(); avvisa('Spighe vuote', prima);
  });

  /* ---------- Volume, muto, tempo ---------- */
  $('volume').addEventListener('input', (e) => { D.stato.tracce[scelta].v = +e.target.value; ricorda(); });
  $('muto').addEventListener('click', () => { const t = D.stato.tracce[scelta]; t.muto = !t.muto; mostraTasti(); mostraScelta(); ricorda(); });
  $('r-bpm').addEventListener('input', (e) => { D.stato.bpm = +e.target.value; mostraTempo(); ricorda(); });
  $('r-swing').addEventListener('input', (e) => { D.stato.swing = +e.target.value; mostraTempo(); ricorda(); });
  $('r-eco').addEventListener('input', (e) => { D.stato.eco = +e.target.value; S.eco(D.stato.eco); mostraTempo(); ricorda(); });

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

  /* ---------- Il link e il file ---------- */
  const link = () => location.href.split('#')[0] + '#' + inTesto(D.stato);
  $('manda-link').addEventListener('click', async () => {
    const url = link(), titolo = 'Durum Machine';
    if (navigator.share) { try { await navigator.share({ title: titolo, url }); return; } catch (e) { if (e.name === 'AbortError') return; } }
    try { await navigator.clipboard.writeText(url); $('d-condividi').close(); avvisa('Link copiato'); }
    catch (e) { location.hash = inTesto(D.stato); $('d-condividi').close(); avvisa('Il link è nella barra degli indirizzi'); }
  });
  // Su iPhone il foglio di condivisione vuole un tocco fresco: se la preparazione è stata lunga si chiede un secondo tocco.
  let file = null, fileDi = '';
  $('scarica-wav').addEventListener('click', async () => {
    const b = $('scarica-wav'), nota = $('nota-wav');
    if (!file || fileDi !== inTesto(D.stato)) {
      b.disabled = true; nota.textContent = 'Preparo il file.';
      try { fileDi = inTesto(D.stato); await S.sveglia(); file = new File([await S.registra(4)], 'durum-machine-' + D.stato.ritmo + '.wav', { type: 'audio/wav' }); }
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

  /* ---------- Si comincia ---------- */
  function dalLink() { const s = location.hash.length > 1 && daTesto(location.hash.slice(1)); if (s) { history.replaceState(null, '', location.pathname + location.search); } return s; }
  let memoria = null; try { memoria = localStorage.getItem(CHIAVE); } catch (e) { /* niente memoria */ }
  toccato = inTesto(daRitmo(D.RITMI[0]));
  D.stato = dalLink() || (memoria && daTesto(memoria)) || daRitmo(D.RITMI[0]);
  mostraTutto();
  window.addEventListener('hashchange', () => { const s = dalLink(); if (s) { const prima = D.stato; D.stato = s; scelta = 0; mostraTutto(); avvisa('Ritmo aperto dal link', prima); } });
  // Con calma si scaricano anche gli altri strumenti, così sono pronti quando servono.
  S.precarica(suoni()).then(() => setTimeout(() => S.precarica(Object.keys(D.SUONI)), 800));
  if ('serviceWorker' in navigator && window.isSecureContext) navigator.serviceWorker.register('sw.js').catch(() => {});
})();
