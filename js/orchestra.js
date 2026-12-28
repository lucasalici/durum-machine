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
    levante: { nome: 'Levante', cosa: 'una voce', ogni: 4, vol: .62, disegno: gruppo([32, 24, 19, R]) },
    andalusia: { nome: 'Andalusia', cosa: 'una voce', ogni: 4, vol: .62, disegno: gruppo([32, 24, 19, O]) },
    campania: { nome: 'Campania', cosa: 'una voce', ogni: 4, vol: .62, disegno: gruppo([32, 24, 19, W]) },
    balcani: { nome: 'Balcani', cosa: 'due voci', ogni: 4, vol: .56, disegno: gruppo([20, 24, 14, W], [45, 24, 14, R]) },
    sardegna: { nome: 'Sardegna', cosa: 'quattro voci', ogni: 3, vol: .5, disegno: gruppo([21, 13, 10, O], [43, 13, 10, W], [11, 33, 10, W], [32, 34, 11, R]) },
    maghreb: { nome: 'Maghreb', cosa: 'un coro', ogni: 2, vol: .56, disegno: gruppo([32, 12, 9.5, R], [13, 18, 9.5, O], [51, 18, 9.5, W], [22, 36, 9.5, W], [42, 36, 9.5, O]) }
  };
  for (const id in D.VOCI) for (const f of D.VOCI[id].frasi === 1 ? ['a'] : ['a', 'b']) D.SUONI['voce.' + id + '.' + f] = { id, nome: D.VOCI[id].nome, colpo: f, ruolo: 'voce', vol: D.VOCI[id].vol, voce: true };
  // I bordoni: note tenute, sotto a tutto il resto. Ogni canna: [frequenza, forza]. Re come le voci e il marranzano.
  D.BORDONI = {
    zampogna: { nome: 'Zampogna', cosa: 'una nota tenuta', vol: .62, canne: [[73.5, .7], [146.75, 1], [220.25, .5]],
      disegno: '<svg viewBox="0 0 64 48" aria-hidden="true" focusable="false">' +
        `<path d="M20 25L6 44M25 28L16 46M30 28L28 46" fill="none" stroke="${B}" stroke-width="4.5" stroke-linecap="round"/>` +
        `<path d="M17 20C18 8 34 4 46 9C58 14 58 28 47 31C35 34 17 33 17 20Z" fill="${O}" stroke="${B}" stroke-width="3" stroke-linejoin="round"/>` +
        `<path d="M44 9L52 2" fill="none" stroke="${R}" stroke-width="4" stroke-linecap="round"/><path d="M26 15Q36 10 46 16" fill="none" stroke="${R}" stroke-width="2.6" stroke-linecap="round"/></svg>` }
  };
  // Dagli strumenti accesi alle tracce da suonare. Più sono, più ognuno sta indietro: la somma resta pulita.
  D.tracceDi = (accesi, metro) => {
    const t = [];
    for (const id of accesi) { if (D.VOCI[id] || D.BORDONI[id]) continue; const f = D.FRASI[id][metro === 4 ? 0 : 1]; for (const k in f) t.push({ s: id + '.' + k, k: id + '.' + k, id, p: [...f[k]].map((x) => '.oxX'.indexOf(x)), muto: false }); }
    const v = Math.min(1, 3 / Math.sqrt(t.length || 1));
    t.forEach((x) => { x.v = v; });
    return t;
  };
})();
