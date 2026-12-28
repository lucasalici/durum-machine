/* Durum Machine · i ritmi
   Ogni ritmo: nome, luogo, battiti al minuto, passi per battito, gruppi di passi e otto tracce.
   Nelle tracce: punto = silenzio, o = piano, x = normale, X = forte.
   Dum e tek di maqsum, saidi, malfuf e ayyub seguono la notazione corrente; il resto è scritto per questa macchina. */
(function () {
  'use strict';
  const D = window.Durum = window.Durum || {};
  const G4 = [4, 4, 4, 4], G3 = [3, 3, 3, 3];
  D.RITMI = [
    { id: 'durum', nome: 'Durum', dove: 'Tutte le sponde insieme', bpm: 102, spb: 4, gruppi: G4, tracce: [
      ['davul.dum', 'X.......X.......'], ['darbuka.dum', '......x...x.....'], ['darbuka.tek', '....X..o....X.xo'], ['tamburello.sonagli', 'x.oox.oox.oox.oo'],
      ['bendir.tak', '...x......x..x..'], ['qraqeb.aperte', '..x...x...x...x.'], ['palmas.claras', '....x.......x..o'], ['marranzano.basso', 'x..x..x.x..x..x.']] },
    { id: 'pizzica', nome: 'Pizzica', dove: 'Salento', bpm: 132, spb: 3, gruppi: G3, tracce: [
      ['tamburello.basso', 'X..x..X..x..'], ['tamburello.acuto', '..xX.x..xX.x'], ['tamburello.sonagli', 'xooxooxooxoo'], ['nacchere.colpo', 'x.xx.xx.xx.x'],
      ['cupacupa.su', 'x.....x.....'], ['cupacupa.giu', '...x.....x..'], ['marranzano.alto', '..o..o..o..o'], ['cucchiai.doppio', '.........x..']] },
    { id: 'tammurriata', nome: 'Tammurriata', dove: 'Campania', bpm: 104, spb: 4, gruppi: G4, tracce: [
      ['tammorra.colpo', 'X...x...X..xx...'], ['tammorra.muto', '..x...x...x...x.'], ['tammorra.sonagli', 'x.o.x.o.x.o.x.oo'], ['nacchere.colpo', 'x.xxx.x.x.xxx.x.'],
      ['putipu.su', 'X.......X.......'], ['putipu.giu', '....x.......x...'], ['triccheballacche.colpo', '....X.......X.x.'], ['scetavajasse.striscio', '..o...o...o...o.']] },
    { id: 'tarantella', nome: 'Tarantella', dove: 'Calabria e Sicilia', bpm: 144, spb: 3, gruppi: G3, tracce: [
      ['tamburello.basso', 'X.....X.....'], ['tamburello.acuto', '..xx.x..xx.x'], ['tamburello.sonagli', 'oooxoooooxoo'], ['marranzano.basso', 'X..o..X..o..'],
      ['marranzano.alto', '..xx.x..xx.x'], ['cucchiai.colpo', 'x.xx.xx.xx.x'], ['cupacupa.giu', 'x.....x.....'], ['botte.fondo', 'x........x..']] },
    { id: 'carnevale', nome: 'Campanacci e botti', dove: 'Mamoiada e Macerata Campania', bpm: 88, spb: 4, gruppi: G4, tracce: [
      ['campanacci.gravi', 'X...x...X...x...'], ['campanacci.acuti', '..o...o...o...o.'], ['botte.fondo', 'X..x..x.X..x.x..'], ['botte.falce', '....x.......x..o'],
      ['grancassa.colpo', 'X.......X.......'], ['setaccio.scossa', 'o.o.o.o.o.o.o.o.'], ['tamboril.bordo', '..xx..x...xx..xx'], ['zambomba.giu', '......x.......x.']] },
    { id: 'banda', nome: 'Banda di paese', dove: 'Puglia, Sicilia, Malta', bpm: 116, spb: 4, gruppi: G4, tracce: [
      ['grancassa.colpo', 'X.......X.......'], ['grancassa.piatti', '....x.......x...'], ['tamboril.colpo', 'X.xxx.xxX.xxxxxx'], ['tamboril.bordo', '....x.......x...'],
      ['naqqara.grave', 'x.......x...x...'], ['naqqara.acuta', '............x.x.'], ['pandereta.sonagli', '..o...o...o...o.'], ['cucchiai.colpo', '................']] },
    { id: 'rumba', nome: 'Rumba flamenca', dove: 'Andalusia', bpm: 104, spb: 4, gruppi: G4, tracce: [
      ['cajon.basso', 'X.....x.X.......'], ['cajon.alto', '...x..X....x..X.'], ['palmas.claras', 'x..x..x.x..x..x.'], ['palmas.sordas', '..o.o..o..o.o..o'],
      ['taconeo.tacco', '....x.......x...'], ['taconeo.punta', '.............ooo'], ['nacchere.trillo', '............x...'], ['udu.otre', 'x.........x.....']] },
    { id: 'buleria', nome: 'Bulería', dove: 'Jerez de la Frontera', bpm: 112, spb: 2, gruppi: [3, 3, 2, 2, 2], tracce: [
      ['palmas.claras', 'X..X..X.X.X.'], ['palmas.sordas', '.xx.xx.x.x.x'], ['cajon.basso', 'X.....X.....'], ['cajon.alto', '...X....X.X.'],
      ['taconeo.tacco', 'x..x..x.x.x.'], ['taconeo.punta', '.....o.o.o.o'], ['nacchere.colpo', '.oo.oo......'], ['nacchere.trillo', '...........x']] },
    { id: 'zambomba', nome: 'Festa della zambomba', dove: 'Jerez e Arcos de la Frontera', bpm: 108, spb: 4, gruppi: G4, tracce: [
      ['zambomba.su', 'X.......X.......'], ['zambomba.giu', '....x.......x...'], ['pandereta.colpo', 'X..x..x.X..x..x.'], ['pandereta.sonagli', 'o.o.o.o.o.o.o.oo'],
      ['pandero.mano', 'X.....x.X.......'], ['pandero.mazza', '...xx......xx...'], ['cucchiai.colpo', 'x.xxx.xxx.xxx.xx'], ['palmas.claras', '....x.......x...']] },
    { id: 'maqsum', nome: 'Maqsum', dove: 'Egitto', bpm: 100, spb: 4, gruppi: G4, tracce: [
      ['darbuka.dum', 'X.......X.......'], ['darbuka.tek', '..X...X.....X...'], ['darbuka.ka', '...oo..o..oo..oo'], ['riqq.dum', 'x.......x.......'],
      ['riqq.tek', '..x...x.....x...'], ['riqq.piattini', 'x.o.x.o.x.o.x.o.'], ['zill.aperti', 'x.......x.......'], ['zill.chiusi', '..x.xx....x.xx..']] },
    { id: 'saidi', nome: 'Saidi', dove: 'Alto Egitto', bpm: 96, spb: 4, gruppi: G4, tracce: [
      ['darbuka.dum', 'X.....X.X.......'], ['darbuka.tek', '..X.........X...'], ['darbuka.ka', '...oo.....oo..oo'], ['davul.dum', 'X.....x.X.......'],
      ['davul.verga', '..x.x.....x.x.xx'], ['mazhar.dum', 'x.......x.......'], ['mazhar.piatti', '....x.......x...'], ['zill.chiusi', 'x.xxx.xxx.xxx.xx']] },
    { id: 'malfuf', nome: 'Malfuf', dove: 'Egitto e mondo arabo', bpm: 112, spb: 4, gruppi: [4, 4, 4, 4], tracce: [
      ['darbuka.dum', 'X.......X.......'], ['darbuka.tek', '...X..X....X..X.'], ['darbuka.ka', '.oo.oo.o.oo.oo.o'], ['daf.dum', 'X.......X.......'],
      ['daf.anelli', '...x..x....x..x.'], ['riqq.piattini', 'o.o.o.o.o.o.o.o.'], ['tar.tak', '..............xx'], ['palmas.claras', '...x..x....x..x.']] },
    { id: 'ayyub', nome: 'Ayyub', dove: 'Egitto e Turchia', bpm: 92, spb: 4, gruppi: G4, tracce: [
      ['darbuka.dum', 'X...X...X...X...'], ['darbuka.tek', '......X.......X.'], ['darbuka.ka', '...x.......x...o'], ['bendir.dum', 'X...x...X...x...'],
      ['bendir.tak', '......x.......x.'], ['tar.dum', 'x.......x.......'], ['mazhar.piatti', '......x.......x.'], ['naqqara.acuta', '..o.....o.o.....']] },
    { id: 'karsilama', nome: 'Karşılama', dove: 'Turchia e Grecia, in nove', bpm: 104, spb: 4, gruppi: [4, 4, 4, 6], tracce: [
      ['toubeleki.dum', 'X.......X.........'], ['toubeleki.tek', '....X.......X.x.x.'], ['davul.dum', 'X.......X.........'], ['davul.verga', '..o.x.o...o.x.x.xo'],
      ['def.dum', 'x.......x.........'], ['def.sonagli', 'o.o.x.o.o.o.x.x.x.'], ['cucchiai.colpo', 'x..xx...x..xx.x.x.'], ['zill.aperti', '............x.....']] },
    { id: 'kalamatianos', nome: 'Kalamatianós', dove: 'Grecia, in sette', bpm: 120, spb: 4, gruppi: [6, 4, 4], tracce: [
      ['toubeleki.dum', 'X.....x.......'], ['toubeleki.tek', '....x.....X.xo'], ['davul.dum', 'X.....x...x...'], ['davul.verga', '..oo....o...oo'],
      ['def.dum', 'x.............'], ['def.sonagli', 'x.o.o.x.o.x.o.'], ['cucchiai.doppio', '..........x...'], ['cucchiai.colpo', 'x...x.x.x.....']] },
    { id: 'cocek', nome: 'Čoček in quattro', dove: 'Balcani', bpm: 124, spb: 4, gruppi: [3, 3, 2, 3, 3, 2], tracce: [
      ['davul.dum', 'X..x....X..x....'], ['davul.verga', '..o..ox.o.o..oxo'], ['grancassa.piatti', '......x.......x.'], ['darbuka.dum', 'X.......X..x....'],
      ['darbuka.tek', '...x..X....x..X.'], ['darbuka.ka', '.o..o..o.o..oo.o'], ['def.sonagli', 'x..x..x.x..x..x.'], ['tamboril.colpo', '............xxxx']] },
    { id: 'gnawa', nome: 'Gnawa', dove: 'Marocco', bpm: 112, spb: 3, gruppi: G3, tracce: [
      ['tbal.dum', 'X....xX..x..'], ['tbal.tak', '..xx....x..x'], ['qraqeb.aperte', 'X.xX.xX.xX.x'], ['qraqeb.chiuse', '.o..o..o..o.'],
      ['palmas.claras', '...x.....x..'], ['palmas.sordas', '..o..o..o..o'], ['bendir.dum', 'x.....x.....'], ['tarija.tek', '............']] },
    { id: 'chaabi', nome: 'Chaabi', dove: 'Marocco', bpm: 120, spb: 3, gruppi: G3, tracce: [
      ['derbouka.dum', 'X...x.X.....'], ['derbouka.tek', '..xX.x..xX.x'], ['bendir.dum', 'X.....x.x...'], ['bendir.tak', '...x.....x.x'],
      ['tarija.dum', '..x..x..x..x'], ['tarija.tek', 'x.xx.xx.xx.x'], ['palmas.claras', '...x.....x..'], ['qraqeb.aperte', 'x..x..x..x..']] }
  ];
  D.ritmo = (id) => D.RITMI.find((r) => r.id === id);
})();
