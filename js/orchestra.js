/* Durum Machine · l'orchestra
   In Sperimenta ogni strumento ha una frase sua, scritta due volte: in 4/4 (16 passi) e in 12/8 (12 passi).
   Le frasi lasciano spazio alle altre: i bassi stanno sui tempi forti, i legni e i ferri tra un tempo e l'altro.
   I segni sono quelli dei ritmi: punto = silenzio, o = piano, x = normale, X = forte. */
(function () {
  'use strict';
  const D = window.Durum = window.Durum || {};
  D.SPONDE = [
    ['Italia', ['tammorra', 'tamburello', 'marranzano', 'putipu', 'cupacupa', 'triccheballacche', 'scetavajasse', 'cucchiai', 'botte', 'grancassa', 'campanacci', 'setaccio']],
    ['Spagna e Portogallo', ['cajon', 'palmas', 'taconeo', 'nacchere', 'pandereta', 'pandero', 'tamboril', 'zambomba']],
    ['Grecia, Balcani e Turchia', ['toubeleki', 'davul', 'def', 'daf']],
    ['Egitto e Medio Oriente', ['darbuka', 'riqq', 'mazhar', 'zill', 'naqqara', 'udu']],
    ['Maghreb', ['bendir', 'derbouka', 'qraqeb', 'tbal', 'tarija', 'tar']],
    ['Da oltremare', ['cuica']]
  ];
  D.METRI = { 4: { nome: '4/4', spb: 4, gruppi: [4, 4, 4, 4] }, 3: { nome: '12/8', spb: 3, gruppi: [3, 3, 3, 3] } };
  D.FRASI = {
    tammorra: [{ colpo: 'X.....x.X.......', muto: '....x.......x.x.', sonagli: '..o...o...o....o' }, { colpo: 'X.....X..x..', muto: '...x........', sonagli: '..o..o..o..o' }],
    tamburello: [{ basso: 'X.......X..x....', acuto: '...xx.x......xx.', sonagli: 'o.o..o.oo.o.o..o' }, { basso: 'X..x..X..x..', acuto: '..xx.x..xx.x', sonagli: 'oo.oo.oo.oo.' }],
    marranzano: [{ basso: 'X..x....X..x..x.', alto: '......x.....x...' }, { basso: 'X..x..X.....', alto: '..o..x..xx.x' }],
    putipu: [{ su: 'X.......x.......', giu: '....x.......x...' }, { su: 'x.....x.....', giu: '...x.....x..' }],
    cupacupa: [{ su: '..x...x...x...x.', giu: 'x.......x.......' }, { su: '..x..x..x..x', giu: 'x.....x.....' }],
    triccheballacche: [{ colpo: '....X.......X.x.' }, { colpo: '...X.....X.x' }],
    scetavajasse: [{ striscio: 'x...x...x...x...', colpo: '..xx..xx..xx..xx' }, { striscio: 'x..x..x..x..', colpo: '..x..x..x..x' }],
    cucchiai: [{ colpo: 'x.xx..x.x.xx....', doppio: '............x...' }, { colpo: 'x.xx.xx.x...', doppio: '.........x..' }],
    botte: [{ fondo: 'X..x..x.X.....x.', falce: '............x...' }, { fondo: 'X....xX..x..', falce: '.........x..' }],
    grancassa: [{ colpo: 'X.......X.......', piatti: '............x...' }, { colpo: 'X.....X.....', piatti: '.........x..' }],
    campanacci: [{ gravi: 'X.......X.......', acuti: '...o..x....o..x.' }, { gravi: 'X.....X.....', acuti: '..o..x..o..x' }],
    setaccio: [{ scossa: 'x.o.x.o.x.o.x.o.', colpo: '..............x.' }, { scossa: 'x.ox.ox.ox.o', colpo: '...........x' }],
    cajon: [{ basso: 'X.....x.X.......', alto: '...o..X....x..X.' }, { basso: 'X....xX.....', alto: '...X..o..X.x' }],
    palmas: [{ claras: 'x..x..x...x.x...', sordas: '.o..o..o.o...o.o' }, { claras: 'X..x..X.x.x.', sordas: '.oo.oo.o.o.o' }],
    taconeo: [{ tacco: '....X.......X...', punta: '..............oo' }, { tacco: '...X.....X..', punta: '..........oo' }],
    nacchere: [{ colpo: 'x.....x.x.......', trillo: '..........x.....' }, { colpo: 'x..x..x.....', trillo: '........x...' }],
    pandereta: [{ colpo: '....x.......x...', sonagli: 'x.oo..ooo.oo..oo' }, { colpo: '...x.....x..', sonagli: 'x.o..oo.o..o' }],
    pandero: [{ mano: 'X..x....X..x....', mazza: '.....xx......xx.' }, { mano: 'X....xX.....', mazza: '..xx....xx..' }],
    tamboril: [{ colpo: 'X..ox.o.X..ox.xx', bordo: '..x...x...x.....' }, { colpo: 'X.oX.oX.oXxx', bordo: '.x..x..x....' }],
    zambomba: [{ su: 'X...x...X...x...', giu: '..x...x...x...x.' }, { su: 'X..x..X..x..', giu: '..x..x..x..x' }],
    toubeleki: [{ dum: 'X.....X.....x...', tek: '..x.x...x.x...xo' }, { dum: 'X....x..x...', tek: '..xx..x..x.x' }],
    davul: [{ dum: 'X..x....X.......', verga: '..o.x.o...o.x.xo' }, { dum: 'X....xX.....', verga: '..ox.o..ox.o' }],
    def: [{ dum: 'x.......x.......', sonagli: '..x.x.o...x.x.oo' }, { dum: 'x.....x.....', sonagli: '..xx.o..xx.o' }],
    daf: [{ dum: 'X.......X.x.....', anelli: '....x..x....x...' }, { dum: 'X.....X.....', anelli: '...x.x...x.x' }],
    darbuka: [{ dum: 'X.......X.......', tek: '..X...X.....X...', ka: '...oo..o..oo..oo' }, { dum: 'X.....X.x...', tek: '..xX.....X.x', ka: '.o..oo.o..o.' }],
    riqq: [{ dum: 'x.......x.......', tek: '...x..x....x..x.', piattini: 'o.o.o.o.o.o.o.o.' }, { dum: 'x.....x.....', tek: '...x.x...x.x', piattini: 'o.oo.oo.oo.o' }],
    mazhar: [{ dum: 'X.....x.X.......', piatti: '....x.......x...' }, { dum: 'X.....X.....', piatti: '...x.....x..' }],
    zill: [{ aperti: 'x.......x.......', chiusi: '..xx.xx...xx.xx.' }, { aperti: 'x.....x.....', chiusi: '..xx.x..xx.x' }],
    naqqara: [{ grave: 'X...x...X.......', acuta: '..xx..x...xxx.x.' }, { grave: 'X..x..X.....', acuta: '..x..x..xx.x' }],
    udu: [{ otre: 'X.........x.....', fianco: '...x..x......x..' }, { otre: 'X.......x...', fianco: '..x.x.x...x.' }],
    bendir: [{ dum: 'X.....x.X.......', tak: '...x......x.x...' }, { dum: 'X....xX.....', tak: '..x.....x..x' }],
    derbouka: [{ dum: 'X......xX.......', tek: '..x.x.....x.x.x.' }, { dum: 'X...x.X.....', tek: '..xX....xX.x' }],
    qraqeb: [{ aperte: 'X..xX..xX..xX..x', chiuse: '..o...o...o...o.' }, { aperte: 'X.xX.xX.xX.x', chiuse: '.o..o..o..o.' }],
    tbal: [{ dum: 'X..x..x.X.......', tak: '....x......xx...' }, { dum: 'X....xX..x..', tak: '..xx....x..x' }],
    tarija: [{ dum: '...x..x....x..x.', tek: 'x.x.x..xx.x.x..x' }, { dum: '..x..x..x..x', tek: 'x..xx.x..xx.' }],
    tar: [{ dum: 'X.......x.......', tak: '......x......x..' }, { dum: 'X.....x.....', tak: '.....x....x.' }],
    cuica: [{ acuta: '..x..x......x...', grave: '.......x......x.' }, { acuta: '..x.x....x..', grave: '.....x.....x' }]
  };
  /* Le voci, facoltative. Le prime cinque (vivo) sono registrazioni dal vivo, le altre cantanti veri (VocalSet, CC BY 4.0) con melodie in re scritte per questa macchina.
     Ogni voce ha due frasi e torna ogni tanti giri: tra una frase e l'altra lascia posto alle altre. */
  const B = '#17308C';
  const testa = (x, y, r, f) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="${B}" stroke-width="3"/><path d="M${x - r * .6} ${y - r * .2}q${r * .2} ${r * .22} ${r * .4} 0M${x + r * .2} ${y - r * .2}q${r * .2} ${r * .22} ${r * .4} 0" fill="none" stroke="${B}" stroke-width="2.2" stroke-linecap="round"/><ellipse cx="${x}" cy="${y + r * .42}" rx="${r * .27}" ry="${r * .34}" fill="${B}"/>`;
  const gruppo = (...t) => '<svg viewBox="0 0 64 48" aria-hidden="true" focusable="false">' + t.map((a) => testa(...a)).join('') + '</svg>';
  const R = '#D93A1E', O = '#F6B81A', W = '#FFFDF6';
  D.VOCI = {
    algeria: { vivo: true, nome: 'Youyou', cosa: 'Algeria', ogni: 4, vol: .5, frasi: 1, disegno: gruppo([32, 24, 19, O]) },
    festa: { vivo: true, nome: 'Grido di festa', cosa: 'a un concerto', ogni: 4, vol: .5, frasi: 1, disegno: gruppo([32, 24, 19, R]) },
    turca: { vivo: true, nome: 'Voce turca', cosa: 'senza strumenti', ogni: 4, vol: .76, disegno: gruppo([32, 24, 19, W]) },
    ankara: { vivo: true, nome: 'Ankara', cosa: 'voce e oud', ogni: 4, vol: .76, disegno: gruppo([32, 24, 19, R]) },
    cairo: { vivo: true, nome: 'Il Cairo', cosa: 'disco del 1909', ogni: 4, vol: .76, disegno: gruppo([32, 24, 19, O]) },
    stornelli: { vivo: true, nome: 'Stornelli', cosa: 'disco del 1919', ogni: 4, vol: .7, disegno: gruppo([20, 24, 14, O], [45, 24, 14, W]) },
    levante: { nome: 'Levante', cosa: 'una voce', ogni: 4, vol: .62, disegno: gruppo([32, 24, 19, R]) },
    andalusia: { nome: 'Andalusia', cosa: 'una voce', ogni: 4, vol: .62, disegno: gruppo([32, 24, 19, O]) },
    campania: { nome: 'Campania', cosa: 'una voce', ogni: 4, vol: .62, disegno: gruppo([32, 24, 19, W]) },
    balcani: { nome: 'Balcani', cosa: 'due voci', ogni: 4, vol: .56, disegno: gruppo([20, 24, 14, W], [45, 24, 14, R]) },
    sardegna: { nome: 'Sardegna', cosa: 'quattro voci', ogni: 3, vol: .5, disegno: gruppo([21, 13, 10, O], [43, 13, 10, W], [11, 33, 10, W], [32, 34, 11, R]) },
    maghreb: { nome: 'Maghreb', cosa: 'un coro', ogni: 2, vol: .56, disegno: gruppo([32, 12, 9.5, R], [13, 18, 9.5, O], [51, 18, 9.5, W], [22, 36, 9.5, W], [42, 36, 9.5, O]) }
  };
  // I bordoni: note tenute, sotto a tutto il resto. Ogni canna: [frequenza, forza]. Re come le voci e il marranzano.
  D.BORDONI = {
    zampogna: { nome: 'Zampogna', cosa: 'una nota tenuta', vol: .62, canne: [[73.5, .7], [146.75, 1], [220.25, .5]],
      disegno: '<svg viewBox="0 0 64 48" aria-hidden="true" focusable="false">' +
        `<path d="M20 25L6 44M25 28L16 46M30 28L28 46" fill="none" stroke="${B}" stroke-width="4.5" stroke-linecap="round"/>` +
        `<path d="M17 20C18 8 34 4 46 9C58 14 58 28 47 31C35 34 17 33 17 20Z" fill="${O}" stroke="${B}" stroke-width="3" stroke-linejoin="round"/>` +
        `<path d="M44 9L52 2" fill="none" stroke="${R}" stroke-width="4" stroke-linecap="round"/><path d="M26 15Q36 10 46 16" fill="none" stroke="${R}" stroke-width="2.6" stroke-linecap="round"/></svg>` }
  };
  /* Le melodie. Guembri e oud suonano nota per nota, a tempo, con frasi di quattro giri; il ney ha due frasi intere e respira come le voci.
     Tutti e tre stanno nella stessa scala: re, mi calante (a metà tra mi bemolle e mi), fa, sol, la, si bemolle, do.
     Ogni lettera è una nota, maiuscola se è forte, punto = la nota di prima continua. Una nota nuova ferma quella che suona. */
  const chitarra = (t) => '<svg viewBox="0 0 64 48" aria-hidden="true" focusable="false">' + t + '</svg>';
  const tratto = (d, f, s, w) => `<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  D.MELODIE = {
    guembri: { nome: 'Guembri', cosa: 'basso gnawa', vol: .78, ruolo: 'b',
      note: { d: 're', f: 'fa', g: 'sol', a: 'la', c: 'do', h: 'alta' }, pelle: 'pelle',
      frasi: { 4: ['D..d..f.g.h.f.d.', 'D..d..f.g..a.gf.', 'D..d..f.g.h.f.d.', 'C..a..g.f.h.f.d.'],
        3: ['D.df.gh.f.d.', 'D.df.ga.gf..', 'D.df.gh.f.d.', 'C.ag.fh.f.d.'] },
      colpi: { 4: ['.o..x....o.ox..o'], 3: ['...o...x...o'] },
      disegno: chitarra(tratto('M33 20L58 7', 'none', B, 4.5) + tratto('M8 25L32 13Q36 12 38 16L41 23Q42 27 39 29L15 41Q11 42 9 38L6 31Q5 27 8 25Z', '#C98A0B', B, 3) + tratto('M12 28L34 17L37 24L15 36Z', W, B, 2) + tratto('M14 32L57 8.5', 'none', R, 1.8) + tratto('M55 8V16M59 7V14', 'none', O, 2.6)) },
    oud: { nome: 'Oud', cosa: 'liuto arabo', vol: .78, ruolo: 'm',
      note: { r: 'basso', l: 'la', b: 'sib', c: 'do', d: 're', e: 'mi', f: 'fa', g: 'sol' },
      frasi: { 4: ['D..dd.e.f...e.d.', 'c..dd.e.D...r.r.', 'G..gf.e.f.fee.d.', 'c.b.l.c.D...ddD.'],
        3: ['D.de.fe.d.c.', 'e.dc.eD..r..', 'G.gf.ef.ee.d', 'c.lc.eD..ddd'] },
      disegno: chitarra(tratto('M37 21L56 9L59 16', 'none', B, 5) + tratto('M40 18C36 8 22 7 13 16C3 26 6 40 17 42C29 44 42 34 40 18Z', O, B, 3) + `<circle cx="25" cy="25" r="5.5" fill="${B}"/>` + tratto('M12 31L18 38', 'none', R, 3.4) + tratto('M15 34L54 10', 'none', W, 1.8)) }
  };
  D.MELODIE.contrabbasso = { nome: 'Contrabbasso', cosa: 'pizzicato', vol: .8, ruolo: 'b',
    note: { d: 're', f: 'fa', g: 'sol', a: 'la', b: 'sib', c: 'do', h: 'alta' },
    frasi: { 4: ['D...a..dD...a.c.', 'D...a..dh...c.a.', 'F...c..fG...g.a.', 'A...a..gD...d...'],
      3: ['D..a..D..a.c', 'D..a..h..c.a', 'F..c..G..g.a', 'A..a.gD..d..'] },
    disegno: chitarra(tratto('M32 2V16M32 42V47', 'none', B, 4) + tratto('M32 13C23 13 21 19 25 24C19 27 19 42 32 42C45 42 45 27 39 24C43 19 41 13 32 13Z', '#C98A0B', B, 3) + tratto('M32 6V39', 'none', W, 2) + tratto('M27 36H37', 'none', B, 2.6)) };
  D.MELODIE.organetto = { nome: 'Organetto', cosa: 'fisarmonica a bottoni', vol: .62, ruolo: 'm',
    note: { d: 're', f: 'fa', g: 'sol', a: 'la', b: 'sib', c: 'do', h: 'alta' },
    frasi: { 4: ['H.ahc.h.a.g.f.g.', 'A.a.g.a.b.a.g.f.', 'H.ahc.h.a.g.f.g.', 'A.g.f.g.D...d.d.'],
      3: ['Hahch.agfgag', 'AaagabAgfg..', 'Hahch.agfgag', 'Agfgf.D..d..'] },
    disegno: chitarra(tratto('M19 10H45V38H19Z', R, B, 3) + tratto('M25 10V38M32 10V38M39 10V38', 'none', W, 2) + tratto('M8 8H19V40H8ZM45 8H56V40H45Z', O, B, 3) + [15, 24, 33].map((y) => `<circle cx="13.5" cy="${y}" r="2.2" fill="${B}"/><circle cx="50.5" cy="${y}" r="2.2" fill="${B}"/>`).join('')) };
  D.VOCI.ney = { fiato: true, nome: 'Ney', cosa: 'flauto di canna', ogni: 4, vol: .62,
    disegno: chitarra(tratto('M9 40L55 8', 'none', B, 10) + tratto('M9 40L55 8', 'none', O, 5) + tratto('M50 11.5L55 8', 'none', R, 5) + [[17, 34.4], [23, 30.3], [30, 25.4], [36, 21.2], [42, 17]].map((p) => `<circle cx="${p[0]}" cy="${p[1]}" r="1.7" fill="${B}"/>`).join('')) };
  // Dai dischi a 78 giri: entrano in Sperimenta con gli strumenti e respirano come il ney. Hanno un tempo loro.
  D.VOCI.zampognaro = { fiato: true, nome: 'Zampognari', cosa: 'disco del 1917', ogni: 4, vol: .6, disegno: D.BORDONI.zampogna.disegno };
  D.VOCI.taksim = { fiato: true, nome: 'Taksim', cosa: 'disco del 1920', ogni: 4, vol: .66,
    disegno: chitarra(`<circle cx="32" cy="24" r="21" fill="${B}"/><circle cx="32" cy="24" r="8" fill="${O}"/><circle cx="32" cy="24" r="2" fill="${B}"/>` + tratto('M20 18Q23 12 30 10', 'none', W, 2)) };
  for (const id in D.VOCI) for (const f of D.VOCI[id].frasi === 1 ? ['a'] : ['a', 'b']) D.SUONI['voce.' + id + '.' + f] = { id, nome: D.VOCI[id].nome, colpo: f, ruolo: 'voce', vol: D.VOCI[id].vol, voce: true };
  for (const id in D.MELODIE) { const m = D.MELODIE[id]; for (const k of Object.values(m.note).concat(m.pelle || [])) D.SUONI[id + '.' + k] = { id, nome: m.nome, colpo: k, ruolo: m.ruolo, vol: m.vol, melodia: true }; }
  // Una frase scritta a lettere diventa una traccia per nota, lunga quanto tutta la frase. La chiave in comune fa tacere la nota di prima.
  function melodia(id, metro) {
    const m = D.MELODIE[id], n = D.METRI[metro].gruppi.reduce((a, b) => a + b, 0), frase = m.frasi[metro].join(''), t = [];
    for (const l in m.note) t.push({ s: id + '.' + m.note[l], k: id, id, p: [...frase].map((x) => x === l ? 2 : x === l.toUpperCase() ? 3 : 0), muto: false });
    if (m.pelle) t.push({ s: id + '.' + m.pelle, k: id + '.pelle', id, p: [...m.colpi[metro][0]].map((x) => '.oxX'.indexOf(x)), muto: false });
    if (frase.length % n) throw new Error('Frase di ' + id + ' fuori misura');
    return t.filter((x) => x.p.some((f) => f));
  }
  // Dagli strumenti accesi alle tracce da suonare. Più sono, più ognuno sta indietro: la somma resta pulita.
  D.tracceDi = (accesi, metro) => {
    const t = []; let canti = 0, note = 0;
    for (const id of accesi) { if (D.VOCI[id] || D.BORDONI[id]) continue; if (D.MELODIE[id]) { const m = melodia(id, metro); t.push(...m); note += m.length; canti++; continue; } const f = D.FRASI[id][metro === 4 ? 0 : 1]; for (const k in f) t.push({ s: id + '.' + k, k: id + '.' + k, id, p: [...f[k]].map((x) => '.oxX'.indexOf(x)), muto: false }); }
    const v = Math.min(1, 3 / Math.sqrt(t.length - note + canti || 1));
    t.forEach((x) => { x.v = v; });
    return t;
  };
})();
