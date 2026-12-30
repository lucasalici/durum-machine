[![Una spiga di grano blu su fondo giallo, con la scritta Durum Machine](anteprima.png)](https://lucasalici.github.io/durum-machine/)

# Durum Machine

Una drum machine per smartphone con i suoni del Mediterraneo, dalla tammorra alla darbuka.

**[Suona Durum Machine](https://lucasalici.github.io/durum-machine/)**

Versione 0.90

## Come si suona

Si preme il tasto rosso e parte un ritmo già pronto. Ce ne sono 18: pizzica, tammurriata, maqsum, gnawa, bulería, karşılama in nove e altri.

Gli otto tasti sono otto strumenti. Toccandone uno compare la sua spiga, dove ogni chicco è un passo del giro. Si tocca un chicco per accenderlo o spegnerlo, si tiene premuto per suonarlo più forte o più piano.

- **Cambia strumento**: 37 strumenti e 77 colpi, divisi per famiglia.
- **Mescola**: tiene il ritmo e cambia gli strumenti.
- **Registra**: i colpi suonati sui tasti entrano nella spiga, a tempo.
- **Condividi**: il link contiene il ritmo. Si può anche scaricare l'audio in WAV.

### Sperimenta

La seconda vista ha tutti i 37 strumenti, divisi per sponda del Mediterraneo. Si tocca uno strumento per accenderlo, si ritocca per spegnerlo: entra ed esce sempre a tempo, con una frase sua. Le frasi sono scritte sia in 4/4 sia in 12/8.

In cima c'è una sezione facoltativa, le voci: dodici canti da aggiungere ai tamburi. Sei sono registrazioni, sei hanno melodie scritte per questa macchina.

Sotto le voci c'è un bordone di zampogna: un re tenuto, che lega voci e tamburi. Accanto ci sono gli strumenti di basso e melodia, guembri, contrabbasso, oud, organetto e ney, con frasi già scritte in re e nella stessa scala. Guembri, contrabbasso, oud e organetto seguono il tempo nota per nota, il ney entra a inizio giro e poi respira.

I colpi non sono mai identici: forza, intonazione e tempo cambiano di poco a ogni giro. Gli strumenti sono distribuiti tra sinistra e destra, con i bassi al centro. Ogni quattro giri un tamburo fa una breve variazione, che si può spegnere in Tempo.

### Dove suona

Su iPhone si sente anche con la levetta su muto. Sulle TV si usa con le frecce del telecomando e il suono è alleggerito; la modalità TV si forza con `?tv=1`.

## Com'è fatta

HTML, CSS e JavaScript, senza librerie e senza niente da compilare. Il suono passa dalla Web Audio API. Si installa sul telefono come app e funziona anche senza rete.

- `js/strumenti.js`: gli strumenti, i loro disegni e i volumi
- `js/ritmi.js`: i 18 ritmi, scritti come testo (`X..x..X.`)
- `js/orchestra.js`: le frasi degli strumenti in Sperimenta, melodie comprese
- `js/suono.js`: il motore audio
- `js/app.js`: la pagina
- `strumenti/prepara-voci.py` e `strumenti/prepara-voci-vive.py`: come sono state ricavate le voci della cartella `voci`
- `strumenti/prepara-melodie.py`: come sono stati ricavati guembri, oud e ney
- `strumenti/prepara-suoni.py`: come sono stati ricavati i suoni della cartella `suoni`

Per GitHub Pages: Settings > Pages > Deploy from a branch > main, cartella / (root).

## I suoni

Partono dalle registrazioni della [Versilian Community Sample Library](https://github.com/sgossner/VCSL), di pubblico dominio (CC0). Darbuka, tamburi a cornice, cajón, battiti di mani, cimbali da dita e campanacci vengono da strumenti di quel tipo. Dove lo strumento esatto non c'era, il suono è ricostruito intonando e sovrapponendo le registrazioni più vicine. Tamburi a frizione, marranzano, bocca del vaso di terracotta e bordone di zampogna sono sintetici.

Voci registrate dal vivo, tagliate e portate in re dove serve:

- Youyou, Algeria: [Slimane27](https://freesound.org/people/Slimane27/sounds/687473/), CC0
- Grido di festa, da un concerto nel Regno Unito: [Benboncan](https://freesound.org/people/Benboncan/sounds/62876/), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)
- Voce turca, «Ervah-ı Ezelden»: [seatabay](https://freesound.org/people/seatabay/sounds/546641/), CC0
- Ankara, voce e oud di Asim Tokel: [xserra](https://freesound.org/people/xserra/sounds/126098/), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)
- Il Cairo, Youssef El Menialawi: [disco a 78 giri del 1909](https://archive.org/details/78_sahil-guefoun-i_cheikh-youssef-el-menialawi-caire_gbia0299355a), da Internet Archive

Tre pezzi vengono da dischi a 78 giri su Internet Archive, tagliati, ripuliti e portati in re:

- [Zampogna e ciaramella](https://archive.org/details/MicheleLentineEAntonioPaparielloPasseggiataZampognaraColumbiaE3759), Michele Lentine e Antonio Papariello, 1917
- [Stornelli toscani](https://archive.org/details/OlympiaBalducciAndEvangelistaBerniCanani-StornelliToscani), Olympia Balducci ed Evangelista Berni Canani, 1919
- [Taksim](https://archive.org/details/ElHagIbrahimTaksimVictor67175), El Hag Ibrahim, circa 1920

Contrabbasso ([D. Smolken](https://github.com/sfzinstruments/dsmolken.double-bass), CC0) e organetto (fisarmonica a bottoni Hohner registrata da Jeff Stauffer, [FreePats](https://github.com/freepats/button-accordion-HN), CC0) sono note vere, portate sull'altezza giusta con `strumenti/prepara-basso-organetto.py`.

Le altre sei voci sono di cantanti professionisti e vengono dal dataset [VocalSet](https://zenodo.org/records/10200775), licenza [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Sono modificate: le melodie sono scritte per questa macchina e l'intonazione è stata spostata per cantarle. I nomi dei luoghi indicano la scala a cui si ispirano, non la provenienza di chi canta.

Guembri, oud e ney partono da note vere, intonate e tagliate; le frasi sono scritte per questa macchina. Il secondo grado della scala sta a metà tra mi bemolle e mi.

- Guembri: [thomprim](https://freesound.org/people/thomprim/sounds/403969/), CC0
- Oud, suonato da Hamza Zeytinoglu a Istanbul: [xserra](https://freesound.org/people/xserra/sounds/115399/), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), modificato
- Oud, la nota più bassa: [hammondman](https://freesound.org/people/hammondman/sounds/172684/), CC0
- Ney: [avnonsen](https://freesound.org/people/avnonsen/sounds/440817/), CC0

I ritmi sono scritti per questa macchina e si ispirano alla tradizione. Non sono trascrizioni.

I caratteri sono Chango e Gabarito, con licenza OFL (testi nella cartella `fonts`).

Autori, fonti, licenze e modifiche di ogni suono sono nella [pagina dei crediti](https://lucasalici.github.io/durum-machine/crediti.html).

## La filosofia

Ogni progetto parte da idee mie. Poi le propongo a diverse intelligenze artificiali generative per lo sviluppo delle applicazioni, mettendo a confronto approcci e soluzioni differenti.

Le scelte editoriali e la direzione artistica restano sempre mie. E anche il gusto nel realizzare qualcosa che, da solo, non sarei riuscito a fare.

Le AI mi servono per provare, discutere e costruire.

## Licenza

Tutti i diritti riservati. Il codice si può leggere su GitHub, ma codice, grafica e ritmi non si possono copiare né riutilizzare senza il mio permesso. Fanno eccezione le registrazioni della Versilian Community Sample Library (CC0), le voci e le note di guembri, oud e ney (con le licenze indicate sopra) e i caratteri (OFL), che hanno le licenze dei loro autori.

Un progetto di [Luca Salici](https://www.lucasalici.it/).
