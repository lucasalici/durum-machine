/* Durum Machine · il suono
   Carica i colpi, li mette in fila con anticipo e li manda alle casse.
   Il tempo lo tiene l'orologio dell'audio, non quello della pagina. */
(function () {
  'use strict';
  const D = window.Durum;
  const FORZE = [0, .42, .74, 1];
  const grezzi = {}, pronti = {};          // mp3 scaricati e colpi decodificati
  let ctx = null, uscita = null, lettore = null;

  const scarica = (s) => grezzi[s] || (grezzi[s] = fetch('suoni/' + s + '.mp3').then((r) => { if (!r.ok) throw new Error(s); return r.arrayBuffer(); }).catch((e) => { delete grezzi[s]; throw e; }));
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
  function catena(c, stato) {
    const somma = c.createGain(), eco = c.createGain(), sala = c.createConvolver(), taglio = c.createBiquadFilter(), comp = c.createDynamicsCompressor(), fine = c.createGain(), morbido = c.createWaveShaper();
    const n = Math.floor(c.sampleRate * 1.7), ir = c.createBuffer(2, n, c.sampleRate);
    let seme = 11; const caso = () => (seme = (seme * 16807) % 2147483647) / 1073741823.5 - 1;
    for (let k = 0; k < 2; k++) {
      const x = ir.getChannelData(k); let v = 0;
      for (let i = 0; i < n; i++) { const t = i / n; v += (caso() - v) * (.7 - .5 * t); x[i] = i < c.sampleRate * .012 ? 0 : v * Math.pow(1 - t, 3.2); }
    }
    sala.buffer = ir; taglio.type = 'highpass'; taglio.frequency.value = 220;
    comp.threshold.value = -14; comp.ratio.value = 3.5; comp.attack.value = .004; comp.release.value = .16;
    eco.gain.value = stato.eco * .5; fine.gain.value = .72;
    // Sopra una certa soglia l'onda si piega invece di spezzarsi.
    morbido.curve = Float32Array.from({ length: 2049 }, (_, i) => { const x = i / 1024 - 1, a = Math.abs(x); return Math.sign(x) * (a < .6 ? a : .6 + .36 * Math.tanh((a - .6) / .36)); });
    somma.connect(comp); somma.connect(eco); eco.connect(taglio); taglio.connect(sala); sala.connect(comp); comp.connect(fine); fine.connect(morbido); morbido.connect(c.destination);
    return { somma, eco };
  }

  const ultime = {};                       // l'ultimo colpo di ogni tasto: il successivo lo smorza
  function colpisci(c, dove, suono, t, forza, vol, chiave, memoria) {
    const s = pronti[suono];
    if (!s || !s.b) return;
    const src = c.createBufferSource(), g = c.createGain(), v = FORZE[forza] * vol * D.SUONI[suono].vol;
    src.buffer = s.b; g.gain.setValueAtTime(v, t);
    src.connect(g);
    if (forza === 1) { const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 4200; g.connect(f); f.connect(dove); } else g.connect(dove);
    const p = memoria[chiave];
    if (p && p.t < t) { p.g.gain.setTargetAtTime(0, t, .018); }
    memoria[chiave] = { g, t };
    src.start(t, s.da);
  }

  /* ---------- Il giro ---------- */
  let timer = 0, passo = 0, quando = 0, assoluto = 0, coda = [], salta = {};
  const totale = (st) => st.gruppi.reduce((a, b) => a + b, 0);
  const durata = (st) => 60 / st.bpm / st.spb;
  const ritardo = (st, i) => st.spb === 4 && i % 2 ? durata(st) * st.swing * .66 : 0;
  function avanti() {
    const st = D.stato;
    while (quando < ctx.currentTime + .13) {
      const t = quando + ritardo(st, passo);
      st.tracce.forEach((tr, i) => {
        const f = tr.p[passo];
        if (f && !tr.muto && salta[i] !== assoluto) colpisci(ctx, uscita.somma, tr.s, t, f, tr.v, i, ultime);
      });
      coda.push({ t, passo });
      quando += durata(st); assoluto++; passo = (passo + 1) % totale(st);
    }
  }

  D.suono = {
    attivo: () => !!timer,
    // Va chiamato da un tocco: i telefoni non fanno partire l'audio da soli.
    async sveglia() {
      if (!ctx) {
        ctx = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: 'interactive' });
        try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) { /* non tutti i browser lo permettono */ }
        uscita = catena(ctx, D.stato);
      }
      if (ctx.state !== 'running') await Promise.race([ctx.resume(), new Promise((r) => setTimeout(r, 600))]);
    },
    precarica(lista) { return Promise.allSettled(lista.map(decodifica)); },
    async prepara(lista) {
      const esiti = await Promise.allSettled([...new Set(lista)].map(decodifica));
      return esiti.every((e) => e.status === 'fulfilled');
    },
    async tocca(suono, vol, chiave, forza) {
      const pronto = this.sveglia();                 // la richiesta parte subito, dentro il tocco
      if (!(pronti[suono] && pronti[suono].b) || ctx.state !== 'running') { await pronto; try { await decodifica(suono); } catch (e) { return false; } }
      colpisci(ctx, uscita.somma, suono, ctx.currentTime, forza || 3, vol, chiave, ultime);
      return true;
    },
    parti() {
      if (timer) return;
      passo = 0; assoluto = 0; coda = []; salta = {}; quando = ctx.currentTime + .06;
      avanti(); timer = setInterval(avanti, 28);
    },
    ferma() { clearInterval(timer); timer = 0; coda = []; },
    // Se cambia la lunghezza del giro si riparte dall'inizio, al prossimo passo.
    riallinea() { if (passo >= totale(D.stato)) passo = 0; },
    daCapo() { passo = 0; },
    eco(v) { if (uscita) uscita.eco.gain.setTargetAtTime(v * .5, ctx.currentTime, .05); },
    // Il passo che si sente adesso, o -1.
    adesso() {
      if (!timer) return -1;
      const t = ctx.currentTime - (ctx.outputLatency || 0);
      while (coda.length > 1 && coda[1].t <= t) coda.shift();
      return coda.length && coda[0].t <= t ? coda[0].passo : -1;
    },
    // Dove scrivere un colpo suonato a mano: il passo più vicino.
    piuVicino(traccia) {
      const st = D.stato, n = totale(st), d = durata(st), avanti = quando - (ctx.currentTime - (ctx.outputLatency || 0));
      const indietro = Math.round(avanti / d), a = assoluto - indietro;
      if (indietro <= 0) salta[traccia] = a;         // il passo deve ancora suonare: il colpo si è già sentito
      return ((passo - indietro) % n + n) % n;
    },
    // Il brano in un file WAV: quattro giri più la coda dell'eco.
    async registra(giri) {
      const st = D.stato, n = totale(st), d = durata(st), sr = 44100;
      await this.prepara(st.tracce.map((t) => t.s));
      const off = new OfflineAudioContext(2, Math.ceil((giri * n * d + 1.5) * sr), sr), via = catena(off, st), mem = {};
      for (let g = 0; g < giri; g++) for (let i = 0; i < n; i++) st.tracce.forEach((tr, k) => { if (tr.p[i] && !tr.muto) colpisci(off, via.somma, tr.s, .02 + (g * n + i) * d + ritardo(st, i), tr.p[i], tr.v, k, mem); });
      const b = await off.startRendering(), a = b.getChannelData(0), c = b.getChannelData(1), v = new DataView(new ArrayBuffer(44 + a.length * 4));
      const scrivi = (o, s) => { for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); };
      scrivi(0, 'RIFF'); v.setUint32(4, 36 + a.length * 4, true); scrivi(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 2, true);
      v.setUint32(24, sr, true); v.setUint32(28, sr * 4, true); v.setUint16(32, 4, true); v.setUint16(34, 16, true); scrivi(36, 'data'); v.setUint32(40, a.length * 4, true);
      for (let i = 0, o = 44; i < a.length; i++, o += 4) { v.setInt16(o, Math.max(-1, Math.min(1, a[i])) * 32767, true); v.setInt16(o + 2, Math.max(-1, Math.min(1, c[i])) * 32767, true); }
      return new Blob([v], { type: 'audio/wav' });
    }
  };
  D.totale = totale;
})();
