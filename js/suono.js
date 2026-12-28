/* Durum Machine · il suono
   Carica i colpi, li mette in fila con anticipo e li manda alle casse.
   Il tempo lo tiene l'orologio dell'audio, non quello della pagina. */
(function () {
  'use strict';
  const D = window.Durum;
  const TV = D.TV, ANTICIPO = TV ? .4 : .13, OGNI = TV ? 90 : 28;
  /* iPhone con la levetta su muto: Safari zittisce i suoni fatti dalla pagina, ma non la musica.
     1) dichiariamo la pagina come riproduttore (iOS recenti); 2) teniamo in riproduzione una traccia di silenzio, che vale anche per i precedenti. */
  const iOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  let silenzio = null, musica = Promise.resolve();
  if (iOS) {
    const n = 44100, v = new DataView(new ArrayBuffer(44 + n)), w = (o, t) => { for (let i = 0; i < t.length; i++) v.setUint8(o + i, t.charCodeAt(i)); };
    w(0, 'RIFF'); v.setUint32(4, 36 + n, true); w(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
    v.setUint32(24, 44100, true); v.setUint32(28, 88200, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); w(36, 'data'); v.setUint32(40, n, true);
    silenzio = document.createElement('audio'); silenzio.src = URL.createObjectURL(new Blob([v.buffer], { type: 'audio/wav' }));
    silenzio.loop = true; silenzio.preload = 'auto'; silenzio.setAttribute('playsinline', ''); silenzio.disableRemotePlayback = true;
  }
  function comeMusica() {
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) { /* non tutti i browser lo permettono */ }
    if (silenzio && silenzio.paused) { const p = silenzio.play(); if (p) musica = p.catch(() => {}); }
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden && silenzio) silenzio.pause(); });
  const FORZE = [0, .42, .74, 1];
  const grezzi = {}, pronti = {};          // mp3 scaricati e colpi decodificati
  let ctx = null, uscita = null, lettore = null;

  const scarica = (s) => grezzi[s] || (grezzi[s] = fetch((s.slice(0, 5) === 'voce.' ? 'voci/' + s.slice(5) : 'suoni/' + s) + '.mp3').then((r) => { if (!r.ok) throw new Error(s); return r.arrayBuffer(); }).catch((e) => { delete grezzi[s]; throw e; }));
  // I colpi si decodificano prima del primo tocco: serve un contesto che non suona, perché quello vero aspetta le dita.
  function decodifica(s) {
    lettore = lettore || new (window.OfflineAudioContext || window.webkitOfflineAudioContext)(1, 1, 44100);
    if (pronti[s]) return pronti[s];
    return pronti[s] = scarica(s).then((b) => new Promise((si, no) => lettore.decodeAudioData(b.slice(0), si, no))).then((b) => {
      // L'mp3 aggiunge un filo di silenzio all'inizio, diverso da un browser all'altro: si cerca dove comincia il colpo.
      const d = b.getChannelData(0); let i = 0;
      while (i < d.length && Math.abs(d[i]) < .012) i++;
      return pronti[s] = { b, da: Math.max(0, i / b.sampleRate - .001) };
    }).catch((e) => { delete pronti[s]; throw e; });
  }

  // La catena finale: colpo secco + eco della piazza, poi un compressore che tiene insieme tutto.
  function catena(c, stato, casse) {
    const somma = c.createGain(), eco = c.createGain(), sala = c.createConvolver(), taglio = c.createBiquadFilter(), comp = c.createDynamicsCompressor(), fine = c.createGain(), morbido = c.createWaveShaper();
    const n = Math.floor(c.sampleRate * (TV ? .7 : 1.7)), canali = TV ? 1 : 2, ir = c.createBuffer(canali, n, c.sampleRate);
    let seme = 11; const caso = () => (seme = (seme * 16807) % 2147483647) / 1073741823.5 - 1;
    for (let k = 0; k < canali; k++) {
      const x = ir.getChannelData(k); let v = 0;
      for (let i = 0; i < n; i++) { const t = i / n; v += (caso() - v) * (.7 - .5 * t); x[i] = i < c.sampleRate * .012 ? 0 : v * Math.pow(1 - t, 3.2); }
    }
    sala.buffer = ir; taglio.type = 'highpass'; taglio.frequency.value = 220;
    comp.threshold.value = -14; comp.ratio.value = 3.5; comp.attack.value = .004; comp.release.value = .16;
    eco.gain.value = stato.eco * .5; fine.gain.value = .72;
    // Sopra una certa soglia l'onda si piega invece di spezzarsi.
    morbido.curve = Float32Array.from({ length: 2049 }, (_, i) => { const x = i / 1024 - 1, a = Math.abs(x); return Math.sign(x) * (a < .6 ? a : .6 + .36 * Math.tanh((a - .6) / .36)); });
    somma.connect(comp); somma.connect(eco); eco.connect(taglio); taglio.connect(sala); sala.connect(comp); comp.connect(fine); fine.connect(morbido); morbido.connect(casse || c.destination);
    return { somma, eco };
  }

  /* ---------- La mano ----------
     Nessuno batte due volte lo stesso colpo: forza, intonazione e tempo cambiano di pochissimo.
     Gli strumenti intonati (marranzano, tamburi a frizione, guembri, oud) restano fermi sulla nota. */
  const FERMI = { guembri: 1, oud: 1, marranzano: 1, putipu: 1, zambomba: 1, cupacupa: 1, cuica: 1 };
  const mano = (suono, forza, aTempo) => {
    const c = () => Math.random() * 2 - 1, f = FERMI[D.SUONI[suono].id];
    return { forza: 1 + c() * (forza === 3 ? .06 : .13), nota: 1 + c() * (f ? .0015 : .011), dopo: aTempo && !TV ? Math.random() * (forza === 3 ? .003 : .008) : 0 };
  };

  /* ---------- La piazza ----------
     I bassi stanno in mezzo, gli altri colpi a sinistra o a destra. Ogni strumento tiene il suo lato finché suona;
     chi entra va dove c'è meno gente. In TV si resta al centro. */
  const lati = {};
  function disponi(st) {
    const qui = new Set(st.tracce.filter((t) => D.SUONI[t.s].ruolo !== 'b').map((t) => D.SUONI[t.s].id));
    for (const id in lati) if (!qui.has(id)) delete lati[id];
    qui.forEach((id) => { if (!lati[id]) { let s = 0; for (const k in lati) s += lati[k]; lati[id] = s > 0 ? -1 : 1; } });
  }
  const posto = (suono) => { const x = D.SUONI[suono]; return x.voce || x.ruolo === 'b' ? 0 : (lati[x.id] || 0) * (x.ruolo === 'm' ? .3 : .55); };

  /* ---------- La variazione ----------
     Ogni quattro giri, sull'ultimo battito, uno dei tamburi medi riempie i passi. Non toglie niente a quello che è scritto. */
  const RIEMPI = { 4: ['oxxX', 'x.xX', 'xxoX'], 5: ['x.xxX', 'oxxoX', 'x.oxX'], 6: ['x.xxxX', 'o.xoxX', 'xoxxoX'] };
  const SENZA = { guembri: 1, oud: 1, marranzano: 1, putipu: 1, zambomba: 1, cupacupa: 1, cuica: 1, campanacci: 1 };
  function variazione(st, giro) {
    if (!D.varia || giro % 4 !== 3 || (D.staRegistrando && D.staRegistrando())) return null;
    const vivi = st.tracce.map((t, i) => i).filter((i) => { const t = st.tracce[i]; return !t.muto && t.p.some((f) => f) && !SENZA[D.SUONI[t.s].id]; });
    const medi = vivi.filter((i) => D.SUONI[st.tracce[i].s].ruolo === 'm');
    if (vivi.length < 2 || !medi.length) return null;           // un colpo solo resta com'è
    const quarta = (giro - 3) / 4, g = st.gruppi; let n = 0;
    for (let k = g.length - 1; n < 4; k--) n += g[k];
    const segni = RIEMPI[Math.min(n, 6)], p = segni[quarta % segni.length];
    return { i: medi[quarta % medi.length], da: totale(st) - p.length, p: [...p].map((x) => '.oxX'.indexOf(x)) };
  }
  // Le melodie durano più di un giro: il passo si cerca nella frase intera.
  const segno = (tr, passo, giro, n) => tr.p[(passo + n * giro) % tr.p.length] || 0;
  const forzaDi = (tr, i, passo, v, giro, n) => { const f = segno(tr, passo, giro, n); return v && v.i === i && passo >= v.da ? Math.max(f, v.p[passo - v.da]) : f; };

  /* ---------- Il bordone ----------
     Le canne della zampogna: re basso, re e la, tenuti. Non è una registrazione: l'onda si calcola qui.
     Tutte le frequenze sono multipli di un quarto di hertz, così quattro secondi si ripetono senza cucitura. */
  const onde = {};
  function onda(id) {
    const b = D.BORDONI[id], sr = 22050, n = sr * 4;
    if (onde[id]) return onde[id];
    lettore = lettore || new (window.OfflineAudioContext || window.webkitOfflineAudioContext)(1, 1, 44100);
    const buf = lettore.createBuffer(1, n, sr), x = buf.getChannelData(0); let seme = 7, max = 0;
    const caso = () => (seme = (seme * 16807) % 2147483647) / 2147483647;
    for (const [nota, forza] of b.canne) for (let k = 1; nota * k < 5200; k++) {
      const f = nota * k, forma = Math.exp(-Math.pow(Math.log2(f / 620) / 1.25, 2)) + .5 * Math.exp(-Math.pow(Math.log2(f / 1900) / .5, 2)) + .12;
      // Due ance quasi uguali: il battito lento tra le due fa sembrare viva la nota.
      for (const [scarto, quanto] of [[0, 1], [.25 * Math.ceil(k / 4), .45]]) {
        const w = 2 * Math.PI * (Math.round(f * 4) / 4 + scarto) / sr, a = forza * forma * quanto / Math.pow(k, .55), due = 2 * Math.cos(w), fase = caso() * 6.283;
        let s1 = Math.sin(fase - w), s2 = Math.sin(fase - 2 * w);
        for (let i = 0; i < n; i++) { const s = due * s1 - s2; s2 = s1; s1 = s; x[i] += a * s; }
      }
    }
    let q = 0; for (let i = 0; i < n; i++) { x[i] *= 1 + .05 * Math.sin(2 * Math.PI * i / n) + .03 * Math.sin(6 * Math.PI * i / n); q += x[i] * x[i]; max = Math.max(max, Math.abs(x[i])); }
    const g = Math.min(.11 / Math.sqrt(q / n), .6 / max); for (let i = 0; i < n; i++) x[i] *= g;
    return onde[id] = buf;
  }
  const tenuti = {};                       // i bordoni che stanno suonando adesso
  function tieni(c, dove, id, t, fine) {
    const src = c.createBufferSource(), g = c.createGain();
    src.buffer = onda(id); src.loop = true; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(D.BORDONI[id].vol, t + .5);
    if (fine) { g.gain.setValueAtTime(D.BORDONI[id].vol, fine); g.gain.linearRampToValueAtTime(0, fine + .7); }
    src.connect(g); g.connect(dove); src.start(t); if (fine) src.stop(fine + .8);
    return { src, g };
  }
  function lasciaBordone(id) {
    const b = tenuti[id]; if (!b) return; delete tenuti[id];
    const t = ctx.currentTime; b.g.gain.cancelScheduledValues(t); b.g.gain.setTargetAtTime(0, t, .14); b.src.stop(t + 1);
  }
  function bordoni(st, battito, t) {
    const voglio = st.bordoni || [];
    for (const id in tenuti) if (!voglio.includes(id)) lasciaBordone(id);
    if (battito) voglio.forEach((id) => { if (!tenuti[id]) tenuti[id] = tieni(ctx, uscita.somma, id, t); });
  }

  const ultime = {};                       // l'ultimo colpo di ogni tasto: il successivo lo smorza
  function colpisci(c, dove, suono, t, forza, vol, chiave, memoria, vita) {
    const s = pronti[suono];
    if (!s || !s.b) return;
    const src = c.createBufferSource(), g = c.createGain(), lato = TV || !c.createStereoPanner ? 0 : posto(suono);
    let v = FORZE[forza] * vol * D.SUONI[suono].vol, via = dove;
    if (vita) { v *= vita.forza; t += vita.dopo; src.playbackRate.value = vita.nota; }
    if (lato) { const p = c.createStereoPanner(); p.pan.value = lato; p.connect(dove); via = p; v *= Math.SQRT2; }     // di lato si perde volume: si rende
    src.buffer = s.b; g.gain.setValueAtTime(v, t);
    src.connect(g);
    if (forza === 1 && !TV) { const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 4200; g.connect(f); f.connect(via); } else g.connect(via);
    const p = memoria[chiave];
    if (p && p.t < t) { p.g.gain.setTargetAtTime(0, t, .018); }
    memoria[chiave] = { g, t };
    src.start(t, s.da);
  }

  /* ---------- Il giro ---------- */
  let timer = 0, passo = 0, battuta = 0, extra = null, quando = 0, assoluto = 0, coda = [], salta = {};
  const totale = (st) => st.gruppi.reduce((a, b) => a + b, 0);
  const durata = (st) => 60 / st.bpm / st.spb;
  const ritardo = (st, i) => st.spb === 4 && i % 2 ? durata(st) * st.swing * .66 : 0;
  let altraStrada = false, lettoreCasse = null;
  try { altraStrada = localStorage.getItem('durum:strada') === 'lettore'; } catch (e) { /* niente memoria */ }
  function apri() {
    ctx = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: TV ? 'playback' : 'interactive' });
    let casse = null;
    if (altraStrada && ctx.createMediaStreamDestination) {
      casse = ctx.createMediaStreamDestination();
      lettoreCasse = lettoreCasse || document.createElement('audio'); lettoreCasse.srcObject = casse.stream;
      const p = lettoreCasse.play(); if (p) p.catch(() => {});
    }
    uscita = catena(ctx, D.inScena(), casse);
  }
  // Una telefonata, un'altra app o il risparmio energetico possono sospendere l'audio: ogni tocco lo riprende.
  ['pointerup', 'touchend', 'click', 'keydown'].forEach((e) => document.addEventListener(e, () => { if (ctx && ctx.state !== 'running' && ctx.state !== 'closed') ctx.resume().catch(() => {}); }, { capture: true, passive: true }));

  // Chi canta in questo giro: la prima frase arriva subito, le successive si alternano con quelle delle altre voci.
  let giroN = 0;
  function vociDelGiro(voci, g, fai) {
    (voci || []).forEach((v, i) => {
      if (v.prossimo === undefined) { v.prossimo = g; v.frasi = 0; }
      if (g < v.prossimo) return;
      fai(v, 'voce.' + v.id + '.' + (v.frasi++ % 2 && D.VOCI[v.id].frasi !== 1 ? 'b' : 'a'));
      const o = D.VOCI[v.id].ogni; v.prossimo = g + o; if (o === 4) while (v.prossimo % 4 !== (i % 2) * 2) v.prossimo++;
    });
  }
  function avanti() {
    const st = D.inScena(); disponi(st); bordoni(st);
    if (quando < ctx.currentTime - .3) quando = ctx.currentTime + .05;      // la TV si è incantata: si riparte da qui, senza rincorrere
    while (quando < ctx.currentTime + ANTICIPO) {
      const t = quando + ritardo(st, passo);
      if (!passo) extra = variazione(st, battuta++);
      if (passo % st.spb === 0) bordoni(st, true, t);
      st.tracce.forEach((tr, i) => {
        const f = forzaDi(tr, i, passo, extra, battuta - 1, totale(st));
        if (f && !tr.muto && salta[i] !== assoluto) colpisci(ctx, uscita.somma, tr.s, t, f, tr.v, tr.k || i, ultime, mano(tr.s, f, true));
      });
      if (!passo) { vociDelGiro(st.voci, giroN, (v, s) => { if (pronti[s] && pronti[s].b) { colpisci(ctx, uscita.somma, s, t, 3, 1, 'voce.' + v.id, ultime); if (D.suVoce) D.suVoce(v.id, Math.max(0, t - ctx.currentTime), pronti[s].b.duration); } }); giroN++; }
      coda.push({ t, passo, giro: battuta - 1 });
      quando += durata(st); assoluto++; passo = (passo + 1) % totale(st);
    }
  }

  D.suono = {
    attivo: () => !!timer,
    // Va chiamato da un tocco: i telefoni non fanno partire l'audio da soli.
    async sveglia() {
      comeMusica();
      // Con il dito il permesso arriva quando lo si solleva, non quando si appoggia: su Android un audio aperto prima può restare muto.
      const permesso = navigator.userActivation;
      if (!ctx && permesso && !permesso.isActive) await new Promise((r) => {
        const via = () => { ['pointerup', 'touchend', 'click', 'keydown'].forEach((e) => document.removeEventListener(e, via, true)); r(); };
        ['pointerup', 'touchend', 'click', 'keydown'].forEach((e) => document.addEventListener(e, via, true));
      });
      if (!ctx) apri();
      if (ctx.state !== 'running') await Promise.race([ctx.resume(), new Promise((r) => setTimeout(r, 600))]);
      if (silenzio) await Promise.race([musica, new Promise((r) => setTimeout(r, 400))]);     // il muto taglierebbe i primi colpi
    },
    // L'orologio dell'audio va avanti davvero? Se è fermo si butta tutto e si riapre, dentro il tocco che lo chiede.
    async controlla() {
      if (!ctx) return false;
      const prima = ctx.currentTime;
      for (let i = 0; i < 25; i++) { await new Promise((r) => setTimeout(r, 20)); if (ctx.currentTime > prima) return true; }      // di solito basta il primo
      return false;
    },
    async riapri() {
      const c = ctx; ctx = uscita = null; for (const k in ultime) delete ultime[k]; for (const k in tenuti) delete tenuti[k];
      try { if (c) await Promise.race([c.close(), new Promise((r) => setTimeout(r, 300))]); } catch (e) { /* era già chiuso */ }
      await this.sveglia();
    },
    // Due strade verso le casse: quella diretta e quella che passa da un lettore, come fa un video.
    async strada(quale) { altraStrada = quale === 'lettore'; try { localStorage.setItem('durum:strada', altraStrada ? 'lettore' : 'diretta'); } catch (e) { /* senza memoria vale fino alla chiusura */ } await this.riapri(); },
    scheda: () => ctx ? ctx.state + ', ' + ctx.sampleRate + ' Hz, ' + (altraStrada ? 'lettore' : 'diretta') + (TV ? ', TV' : '') : 'non aperto',
    // Il calcolo dell'onda prende un attimo: si fa prima, non mentre il giro suona.
    accorda: () => Object.keys(D.BORDONI).forEach(onda),
    precarica(lista) { return Promise.allSettled(lista.map(decodifica)); },
    async prepara(lista) {
      const esiti = await Promise.allSettled([...new Set(lista)].map(decodifica));
      return esiti.every((e) => e.status === 'fulfilled');
    },
    async tocca(suono, vol, chiave, forza) {
      const pronto = this.sveglia();                 // la richiesta parte subito, dentro il tocco
      if (!(pronti[suono] && pronti[suono].b) || !ctx || ctx.state !== 'running') { await pronto; try { await decodifica(suono); } catch (e) { return false; } }
      colpisci(ctx, uscita.somma, suono, ctx.currentTime, forza || 3, vol, chiave, ultime, mano(suono, forza || 3));
      return true;
    },
    parti() {
      if (timer) return;
      passo = 0; assoluto = 0; giroN = 0; battuta = 0; extra = null; (D.inScena().voci || []).forEach((v) => { v.prossimo = undefined; }); coda = []; salta = {}; quando = ctx.currentTime + .06;
      avanti(); timer = setInterval(avanti, OGNI);
    },
    ferma() { clearInterval(timer); timer = 0; coda = []; for (const id in D.VOCI) this.zitta(id); for (const id in tenuti) lasciaBordone(id); },
    zitta(id) { const p = ultime['voce.' + id]; if (p) { p.g.gain.cancelScheduledValues(0); p.g.gain.setTargetAtTime(0, ctx.currentTime, .12); } },
    // Se cambia la lunghezza del giro si riparte dall'inizio, al prossimo passo.
    riallinea() { if (passo >= totale(D.inScena())) passo = 0; },
    daCapo() { passo = 0; battuta = 0; },
    eco(v) { if (uscita) uscita.eco.gain.setTargetAtTime(v * .5, ctx.currentTime, .05); },
    // Il passo che si sente adesso, o -1.
    adesso() {
      if (!timer) return -1;
      const t = ctx.currentTime - (ctx.outputLatency || 0);
      while (coda.length > 1 && coda[1].t <= t) coda.shift();
      return coda.length && coda[0].t <= t ? coda[0].passo : -1;
    },
    // Questa traccia ha una nota proprio adesso?
    suona: (tr) => coda.length > 0 && segno(tr, coda[0].passo, coda[0].giro, totale(D.inScena())) > 0,
    // Dove scrivere un colpo suonato a mano: il passo più vicino.
    piuVicino(traccia) {
      const st = D.inScena(), n = totale(st), d = durata(st), avanti = quando - (ctx.currentTime - (ctx.outputLatency || 0));
      const indietro = Math.round(avanti / d), a = assoluto - indietro;
      if (indietro <= 0) salta[traccia] = a;         // il passo deve ancora suonare: il colpo si è già sentito
      return ((passo - indietro) % n + n) % n;
    },
    // Il brano in un file WAV: quattro giri più la coda dell'eco.
    async registra(giri) {
      const st = D.inScena(), n = totale(st), d = durata(st), sr = 44100;
      await this.prepara(st.tracce.map((t) => t.s).concat(D.frasiDi(st.voci)));
      const voci = (st.voci || []).map((v) => ({ id: v.id }));
      const off = new OfflineAudioContext(2, Math.ceil((giri * n * d + (voci.length ? 4 : 1.5)) * sr), sr), via = catena(off, st), mem = {};
      disponi(st); (st.bordoni || []).forEach((id) => tieni(off, via.somma, id, .02, .02 + giri * n * d));
      for (let g = 0; g < giri; g++) vociDelGiro(voci, g, (v, s) => colpisci(off, via.somma, s, .02 + g * n * d, 3, 1, 'voce.' + v.id, mem));
      for (let g = 0; g < giri; g++) { const x = variazione(st, g); for (let i = 0; i < n; i++) st.tracce.forEach((tr, k) => { const f = forzaDi(tr, k, i, x, g, n); if (f && !tr.muto) colpisci(off, via.somma, tr.s, .02 + (g * n + i) * d + ritardo(st, i), f, tr.v, tr.k || k, mem, mano(tr.s, f, true)); }); }
      const b = await off.startRendering(), a = b.getChannelData(0), c = b.getChannelData(1), v = new DataView(new ArrayBuffer(44 + a.length * 4));
      const scrivi = (o, s) => { for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); };
      scrivi(0, 'RIFF'); v.setUint32(4, 36 + a.length * 4, true); scrivi(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 2, true);
      v.setUint32(24, sr, true); v.setUint32(28, sr * 4, true); v.setUint16(32, 4, true); v.setUint16(34, 16, true); scrivi(36, 'data'); v.setUint32(40, a.length * 4, true);
      for (let i = 0, o = 44; i < a.length; i++, o += 4) { v.setInt16(o, Math.max(-1, Math.min(1, a[i])) * 32767, true); v.setInt16(o + 2, Math.max(-1, Math.min(1, c[i])) * 32767, true); }
      return new Blob([v], { type: 'audio/wav' });
    }
  };
  D.totale = totale;
  D.frasiDi = (voci) => (voci || []).flatMap((v) => ['voce.' + v.id + '.a', 'voce.' + v.id + '.b'].filter((s) => D.SUONI[s]));
})();
