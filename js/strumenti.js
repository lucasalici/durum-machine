/* Durum Machine · gli strumenti
   Ogni strumento ha un nome, il posto da cui viene, un disegno e i suoi colpi.
   Un colpo: [chiave, nome, ruolo, volume]. Il ruolo (b basso, m medio, a acuto) serve a Mescola,
   che scambia solo colpi dello stesso ruolo: così il ritmo resta in piedi. */
(function () {
  'use strict';
  const D = window.Durum = window.Durum || {};
  // Le TV hanno processori lenti, browser vecchi e un telecomando: meno riverbero, più anticipo, frecce per muoversi.
  // Si forza con ?tv=1 nell'indirizzo, si spegne con ?tv=0.
  D.TV = (function () {
    if (/[?&]tv=0/.test(location.search)) return false;
    if (/[?&]tv=1/.test(location.search)) return true;
    if (/Android ?TV|GoogleTV|Google TV|SmartTV|SMART-TV|HbbTV|BRAVIA|AFT[A-Z]|Tizen|Web0S|CrKey|TV Bro/i.test(navigator.userAgent)) return true;
    return /Android/i.test(navigator.userAgent) && !!window.matchMedia && !matchMedia('(any-pointer: coarse)').matches;
  })();
  // Quello che manca ai browser delle TV di qualche anno fa.
  if (!Element.prototype.replaceChildren) Element.prototype.replaceChildren = function () { while (this.firstChild) this.removeChild(this.firstChild); this.append.apply(this, arguments); };
  if (!Promise.allSettled) Promise.allSettled = (l) => Promise.all(l.map((p) => Promise.resolve(p).then((value) => ({ status: 'fulfilled', value }), (reason) => ({ status: 'rejected', reason }))));
  D.ha = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
  const B = '#17308C', R = '#D93A1E', O = '#F6B81A', W = '#FFFDF6', S = '#C98A0B';

  /* I disegni, tutti in un riquadro di 64 x 48 */
  const cerchio = (x, y, r, f, s = B, w = 3) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="${s}" stroke-width="${w}"/>`;
  const ellisse = (x, y, a, b, f, s = B, w = 3, t = '') => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}" stroke="${s}" stroke-width="${w}"${t}/>`;
  const via = (d, f = 'none', s = B, w = 3) => `<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  function cornice(r, o = {}) {
    let t = cerchio(32, 24, r, o.pelle || W, o.legno || B, 4.5);
    if (o.corde) t += via(`M${32 - r + 4} 21H${32 + r - 4}M${32 - r + 4} 27H${32 + r - 4}`, 'none', R, 1.8);
    if (o.piatti) for (let i = 0; i < o.piatti; i++) { const a = (i + .5) / o.piatti * 2 * Math.PI; t += cerchio((32 + Math.cos(a) * r).toFixed(1), (24 + Math.sin(a) * r).toFixed(1), o.g || 3.2, O, B, 1.8); }
    if (o.anelli) for (let i = 0; i < 12; i++) { const a = i / 12 * 2 * Math.PI; t += cerchio((32 + Math.cos(a) * (r - 6)).toFixed(1), (24 + Math.sin(a) * (r - 6)).toFixed(1), 1.8, 'none', S, 1.4); }
    if (o.segno) t += cerchio(32, 24, r * .32, o.segno, 'none', 0);
    return t;
  }
  function calice(f, banda, k = 1) {
    const g = via('M17 9C17 24 27 24 27 31C27 36 24 39 22 42H42C40 39 37 36 37 31C37 24 47 24 47 9Z', f) + via('M20 18H44', 'none', banda, 3) + ellisse(32, 9, 15, 4.5, W);
    return k === 1 ? g : `<g transform="translate(${32 - 32 * k} ${26 - 26 * k}) scale(${k})">${g}</g>`;
  }
  function cilindro(a, h, f, o = {}) {
    const x0 = 32 - a, x1 = 32 + a, y0 = 24 - h / 2, y1 = 24 + h / 2, n = o.punte || 4;
    let z = '';
    for (let i = 0; i <= n * 2; i++) z += (i ? 'L' : 'M') + (x0 + (x1 - x0) * i / (n * 2)).toFixed(1) + ' ' + (i % 2 ? y1 - 1 : y0 + 5);
    return via(`M${x0} ${y0}V${y1}Q32 ${y1 + 8} ${x1} ${y1}V${y0}`, f) + via(z, 'none', o.corda || O, 2) + ellisse(32, y0, a, 5, W) +
      (o.mazza ? via('M47 6L57 1', 'none', R, 3) + cerchio(45, 7, 4, R, 'none', 0) : '') + (o.verga ? via('M8 4L22 12', 'none', R, 2.4) : '');
  }
  const pentola = (f, banda, canna) => via('M16 19C14 38 20 44 32 44S50 38 48 19Z', f) + via('M17 30H47', 'none', banda, 3) + ellisse(32, 19, 16, 5, W) + via(`M32 19V${canna}`, 'none', R, 3.4);
  const DISEGNI = {
    tammorra: () => cornice(20, { piatti: 7, g: 4, segno: R }),
    tamburello: () => cornice(16, { piatti: 6 }),
    pandereta: () => cornice(15, { piatti: 8, legno: R, g: 2.8 }),
    pandero: () => `<rect x="14" y="6" width="36" height="36" rx="2" fill="${W}" stroke="${B}" stroke-width="4.5"/>` + via('M18 21H46M18 27H46', 'none', R, 1.8),
    bendir: () => cornice(20, { corde: 1 }),
    daf: () => cornice(20, { anelli: 1 }),
    riqq: () => cornice(14, { piatti: 5, g: 4, legno: B, segno: O }),
    tar: () => cornice(19, { legno: S }),
    def: () => cornice(17, { piatti: 5, legno: B, segno: B }),
    mazhar: () => cornice(19, { piatti: 5, g: 5.6 }),
    darbuka: () => calice(B, O), toubeleki: () => calice(O, B), derbouka: () => calice(R, W), tarija: () => calice(W, R, .78),
    davul: () => cilindro(20, 24, R, { mazza: 1, verga: 1, punte: 5 }),
    tamboril: () => cilindro(12, 26, B, { verga: 1, punte: 3 }),
    tbal: () => cilindro(17, 26, O, { corda: B, mazza: 1 }),
    grancassa: () => cerchio(30, 24, 20, W, R, 5) + cerchio(30, 24, 6, O, 'none', 0) + via('M42 20L57 9', 'none', B, 3) + cerchio(42, 20, 4.5, B, 'none', 0),
    putipu: () => pentola(B, O, 3), zambomba: () => pentola(R, O, 2), cupacupa: () => pentola(O, B, 5), cuica: () => via('M17 14H47V38Q32 45 17 38Z', W) + via('M24 15V40M32 15V41M40 15V40', 'none', B, 1.8) + ellisse(32, 14, 15, 5, O) + via('M32 41V47', 'none', R, 3.4),
    nacchere: () => cerchio(23, 27, 13, R) + cerchio(42, 25, 13, B) + cerchio(42, 25, 6, 'none', O, 2) + via('M23 14Q32 2 42 12', 'none', O, 3),
    cucchiai: () => `<g transform="rotate(-24 32 24)">` + via('M27 22V45', 'none', S, 4.5) + ellisse(27, 13, 7, 10, O) + '</g><g transform="rotate(24 32 24)">' + via('M37 22V45', 'none', B, 4.5) + ellisse(37, 13, 7, 10, W) + '</g>',
    qraqeb: () => [0, 1].map((i) => `<g transform="translate(${i * 9 - 4} ${i * 5 - 2})">` + via('M27 14V34', 'none', B, 7) + cerchio(27, 12, 8.5, i ? O : W) + cerchio(27, 36, 8.5, i ? O : W) + cerchio(27, 12, 2.4, B, 'none', 0) + cerchio(27, 36, 2.4, B, 'none', 0) + '</g>').join(''),
    zill: () => ellisse(21, 29, 14, 9, O) + ellisse(21, 26, 5, 3.4, W, B, 2.4) + ellisse(43, 21, 14, 9, O) + ellisse(43, 18, 5, 3.4, W, B, 2.4),
    marranzano: () => via('M50 15H28A10.5 10.5 0 1 0 28 33H50', 'none', B, 5.5) + via('M18 24H52Q57 24 57 15', 'none', R, 2.8),
    palmas: () => via('M22 42C12 36 11 26 15 17L20 8Q23 6 24 10L21 20L30 6Q34 4 34 9L28 22L38 10Q42 9 41 14L33 27L42 19Q46 19 44 24L34 38Q29 45 22 42Z', O) + via('M48 6L52 2M52 13L58 11M50 30L56 33', 'none', R, 3),
    taconeo: () => via('M12 12C20 20 26 28 38 30C48 31 54 34 54 39H31C26 39 21 33 19 29V42H12Z', R) + via('M19 21Q27 20 31 27', 'none', B, 2.6),
    triccheballacche: () => via('M16 42H48', 'none', B, 5) + via('M17 41L10 15M32 41V13M47 41L54 15', 'none', S, 4) + [[10, 11], [32, 9], [54, 11]].map((p) => `<rect x="${p[0] - 6}" y="${p[1] - 5}" width="12" height="11" rx="2" fill="${R}" stroke="${B}" stroke-width="2.6"/>`).join('') + cerchio(19, 24, 3, O, B, 1.6) + cerchio(45, 24, 3, O, B, 1.6),
    scetavajasse: () => via('M8 39L52 9', 'none', B, 5) + via('M14 28l3 6M20 24l3 6M26 20l3 6M32 16l3 6M38 12l3 6', 'none', R, 2.6) + via('M22 8L48 40', 'none', S, 4) + cerchio(50, 18, 3.4, O, B, 1.8) + cerchio(17, 40, 3.4, O, B, 1.8),
    setaccio: () => cerchio(32, 24, 19, W, S, 5) + via('M20 14V34M26 9V39M32 7V41M38 9V39M44 14V34M22 12H42M16 18H48M15 24H49M16 30H48M22 36H42', 'none', B, 1),
    cajon: () => via('M14 12L22 5H50V36L42 43H14Z', S) + `<rect x="14" y="12" width="28" height="31" fill="${O}" stroke="${B}" stroke-width="3"/>` + cerchio(28, 27, 5.5, B, 'none', 0),
    udu: () => via('M27 5H37V13C48 17 51 25 49 32C47 41 40 45 32 45S17 41 15 32C13 25 16 17 27 13Z', R) + ellisse(32, 5, 6, 2.6, W, B, 2.4) + cerchio(38, 28, 5, B, 'none', 0) + via('M17 37Q32 43 47 37', 'none', O, 2.4),
    naqqara: () => via('M6 18C6 34 14 40 20 40S33 34 33 18Z', B) + ellisse(19.5, 18, 13.5, 4.5, W) + via('M37 22C37 35 42 39 47 39S58 35 58 22Z', R) + ellisse(47.5, 22, 10.5, 3.8, W) + via('M20 4L27 14M48 7L44 18', 'none', S, 2.8),
    botte: () => via('M18 6H46C52 17 52 31 46 42H18C12 31 12 17 18 6Z', O) + via('M27 7C24 18 24 30 27 41M37 7C40 18 40 30 37 41', 'none', S, 2) + via('M15 15H49M15 33H49', 'none', B, 3.6),
    campanacci: () => via('M17 14L10 40H34L28 14Z', O) + via('M17 14Q22 5 28 14', 'none', B, 3) + cerchio(22, 41, 3, R, 'none', 0) + via('M42 18L36 38H56L51 18Z', W) + via('M42 18Q46 10 51 18', 'none', B, 3) + cerchio(46, 39, 2.6, R, 'none', 0)
  };
  D.disegno = (id) => `<svg viewBox="0 0 64 48" aria-hidden="true" focusable="false">${DISEGNI[id]()}</svg>`;

  D.FAMIGLIE = [
    ['Tamburi a cornice', {
      tammorra: ['Tammorra', 'Campania', 'Grande, con i sonagli di latta.', [['colpo', 'colpo', 'b', .95], ['muto', 'muto', 'm', .8], ['sonagli', 'sonagli', 'a', .5]]],
      tamburello: ['Tamburello', 'Salento, Calabria, Sicilia', 'Più piccolo e leggero: pizzica e tarantella.', [['basso', 'basso', 'b', .95], ['acuto', 'acuto', 'm', .75], ['sonagli', 'sonagli', 'a', .5]]],
      pandereta: ['Pandereta', 'Galizia, Asturie, Portogallo', 'Il tamburello della penisola iberica.', [['colpo', 'colpo', 'm', .8], ['sonagli', 'sonagli', 'a', .5]]],
      pandero: ['Pandero cuadrado', 'Peñaparda, Salamanca', 'Quadrato, con le corde che vibrano dentro.', [['mano', 'mano', 'b', .85], ['mazza', 'mazza', 'm', .75]]],
      bendir: ['Bendir', 'Marocco, Algeria, Tunisia', 'Le corde tese sotto la pelle lo fanno ronzare.', [['dum', 'dum', 'b', .95], ['tak', 'tak', 'm', .75]]],
      daf: ['Daf', 'Turchia e Medio Oriente', 'Anelli di metallo dentro la cornice. In Turchia anche erbane.', [['dum', 'dum', 'b', .95], ['anelli', 'anelli', 'a', .5]]],
      riqq: ['Riqq', 'Egitto e Levante', 'Piccolo, con doppi piattini di ottone.', [['dum', 'dum', 'b', .85], ['tek', 'tek', 'm', .7], ['piattini', 'piattini', 'a', .5]]],
      tar: ['Tar', 'Nord Africa', 'Pelle larga e suono profondo.', [['dum', 'dum', 'b', 1], ['tak', 'tak', 'm', .75]]],
      def: ['Def', 'Grecia, Balcani, Turchia', 'Con i sonagli, nella musica popolare.', [['dum', 'dum', 'b', .85], ['sonagli', 'sonagli', 'a', .5]]],
      mazhar: ['Mazhar', 'Egitto', 'Grande e pesante, per feste e cortei.', [['dum', 'dum', 'b', .95], ['piatti', 'piatti', 'a', .55]]]
    }],
    ['Tamburi a calice', {
      darbuka: ['Darbuka', 'Turchia, Egitto, Medio Oriente', 'Dum al centro, tek sul bordo.', [['dum', 'dum', 'b', 1], ['tek', 'tek', 'm', .8], ['ka', 'ka', 'm', .7]]],
      toubeleki: ['Toubeleki', 'Grecia', 'La darbuka greca, spesso di metallo.', [['dum', 'dum', 'b', 1], ['tek', 'tek', 'm', .8]]],
      derbouka: ['Derbouka', 'Maghreb', 'Terracotta e pelle di capra.', [['dum', 'dum', 'b', 1], ['tek', 'tek', 'm', .8]]],
      tarija: ['Tarija', 'Marocco', 'Piccola, si tiene in una mano.', [['dum', 'dum', 'm', .8], ['tek', 'tek', 'a', .6]]]
    }],
    ['Tamburi a due pelli', {
      davul: ['Davul', 'Turchia, Grecia, Balcani', 'Mazza da una parte, verga dall’altra. Anche daouli, tupan, goč.', [['dum', 'mazza', 'b', 1], ['verga', 'verga', 'a', .6]]],
      tamboril: ['Tamboril', 'Spagna', 'Una mano sul tamburo, l’altra sul flauto.', [['colpo', 'colpo', 'm', .75], ['bordo', 'bordo', 'a', .6]]],
      tbal: ['Tbal', 'Marocco, Algeria, Tunisia', 'Il tamburo delle confraternite gnawa.', [['dum', 'mazza', 'b', 1], ['tak', 'verga', 'm', .7]]],
      grancassa: ['Grancassa', 'Italia, Spagna, Malta', 'Nelle bande di paese, con i piatti.', [['colpo', 'colpo', 'b', 1], ['piatti', 'piatti', 'a', .5]]]
    }],
    ['Tamburi a frizione', {
      putipu: ['Putipù', 'Campania', 'Si sfrega la canna con la mano bagnata. Anche caccavella.', [['su', 'su', 'm', .75], ['giu', 'giù', 'b', .8]]],
      zambomba: ['Zambomba', 'Spagna', 'Suona a Natale.', [['su', 'su', 'b', .8], ['giu', 'giù', 'b', .8]]],
      cupacupa: ['Cupa cupa', 'Basilicata, Puglia, Molise', 'In Molise si chiama bufù.', [['su', 'su', 'm', .7], ['giu', 'giù', 'b', .75]]],
      cuica: ['Cuica', 'Brasile', 'L’ospite d’oltremare, parente dei tamburi a frizione.', [['acuta', 'acuta', 'a', .5], ['grave', 'grave', 'm', .55]]]
    }],
    ['Legno, ferro e mani', {
      nacchere: ['Nacchere', 'Spagna e Sud Italia', 'Due conchiglie di legno legate alle dita.', [['colpo', 'colpo', 'a', .6], ['trillo', 'trillo', 'a', .6]]],
      cucchiai: ['Cucchiai', 'Italia, Grecia, Turchia, Spagna', 'Due, di legno, tra le dita.', [['colpo', 'colpo', 'a', .6], ['doppio', 'doppio', 'a', .6]]],
      qraqeb: ['Qraqeb', 'Marocco, Algeria', 'Le nacchere di ferro degli gnawa.', [['aperte', 'aperte', 'a', .5], ['chiuse', 'chiuse', 'a', .5]]],
      zill: ['Zill', 'Turchia, Egitto', 'Piattini da dita. In Egitto sagat.', [['aperti', 'aperti', 'a', .42], ['chiusi', 'chiusi', 'a', .5]]],
      marranzano: ['Marranzano', 'Sicilia', 'Lo scacciapensieri. In Sardegna trunfa.', [['basso', 'basso', 'm', .6], ['alto', 'alto', 'a', .5]]],
      palmas: ['Palmas', 'Andalusia', 'Le mani del flamenco: claras aperte, sordas chiuse.', [['claras', 'claras', 'm', .75], ['sordas', 'sordas', 'm', .7]]],
      taconeo: ['Taconeo', 'Andalusia', 'Tacco e punta sul legno.', [['tacco', 'tacco', 'm', .8], ['punta', 'punta', 'a', .6]]],
      triccheballacche: ['Triccheballacche', 'Campania', 'Tre martelletti di legno con i piattini di latta.', [['colpo', 'colpo', 'm', .65]]],
      scetavajasse: ['Scetavajasse', 'Campania', 'Un bastone dentellato strofinato con un altro.', [['striscio', 'striscio', 'a', .45], ['colpo', 'colpo', 'a', .5]]],
      setaccio: ['Setaccio', 'Italia', 'Dalla cucina alla festa.', [['scossa', 'scossa', 'a', .45], ['colpo', 'colpo', 'm', .6]]],
      cajon: ['Cajón', 'Perù, poi Andalusia', 'Nel flamenco dagli anni Settanta, con Paco de Lucía e Rubem Dantas.', [['basso', 'basso', 'b', 1], ['alto', 'alto', 'm', .75]]],
      udu: ['Vaso di terracotta', 'Medio Oriente e Mediterraneo', 'Una giara: si batte sul fianco e sulla bocca.', [['otre', 'bocca', 'b', .85], ['fianco', 'fianco', 'a', .55]]]
    }],
    ['Fuori dagli schemi', {
      naqqara: ['Naqqara', 'Medio Oriente e Nord Africa', 'Due piccoli timpani. Arrivati in Europa nel Medioevo.', [['grave', 'grave', 'b', .9], ['acuta', 'acuta', 'm', .7]]],
      botte: ['Botte', 'Campania', 'Botti e falci, percosse nelle feste di paese.', [['fondo', 'fondo', 'b', 1], ['falce', 'falce', 'a', .42]]],
      campanacci: ['Campanacci', 'Sardegna, Balcani, Spagna', 'Quelli dei Mamuthones, sulle spalle.', [['gravi', 'gravi', 'm', .65], ['acuti', 'acuti', 'a', .5]]]
    }]
  ];

  // Dizionario dei suoni: "darbuka.dum" -> tutto quello che serve
  D.SUONI = {};
  for (const [famiglia, gruppo] of D.FAMIGLIE) for (const id in gruppo) {
    const [nome, dove, cosa, colpi] = gruppo[id];
    for (const [k, colpo, ruolo, vol] of colpi) D.SUONI[id + '.' + k] = { id, nome, dove, cosa, colpo, ruolo, vol, famiglia, unico: colpi.length === 1 };
  }
})();
