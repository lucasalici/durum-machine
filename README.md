[![Una spiga di grano blu su fondo giallo, con la scritta Durum Machine](anteprima.png)](https://lucasalici.github.io/durum-machine/)

# Durum Machine

Una drum machine per smartphone con i suoni del Mediterraneo, dalla tammorra alla darbuka.

**[Suona Durum Machine](https://lucasalici.github.io/durum-machine/)**

## Come si suona

Si preme il tasto rosso e parte un ritmo già pronto. Ce ne sono 18: pizzica, tammurriata, maqsum, gnawa, bulería, karşılama in nove e altri.

Gli otto tasti sono otto strumenti. Toccandone uno compare la sua spiga, dove ogni chicco è un passo del giro. Si tocca un chicco per accenderlo o spegnerlo, si tiene premuto per suonarlo più forte o più piano.

- **Cambia strumento**: 37 strumenti e 77 colpi, divisi per famiglia.
- **Mescola**: tiene il ritmo e cambia gli strumenti.
- **Registra**: i colpi suonati sui tasti entrano nella spiga, a tempo.
- **Condividi**: il link contiene il ritmo. Si può anche scaricare l'audio in WAV.

## Com'è fatta

HTML, CSS e JavaScript, senza librerie e senza niente da compilare. Il suono passa dalla Web Audio API. Si installa sul telefono come app e funziona anche senza rete.

- `js/strumenti.js`: gli strumenti, i loro disegni e i volumi
- `js/ritmi.js`: i 18 ritmi, scritti come testo (`X..x..X.`)
- `js/suono.js`: il motore audio
- `js/app.js`: la pagina
- `strumenti/prepara-suoni.py`: come sono stati ricavati i suoni della cartella `suoni`

Per GitHub Pages: Settings > Pages > Deploy from a branch > main, cartella / (root).

## I suoni

Partono dalle registrazioni della [Versilian Community Sample Library](https://github.com/sgossner/VCSL), di pubblico dominio (CC0). Darbuka, tamburi a cornice, cajón, battiti di mani, cimbali da dita e campanacci vengono da strumenti di quel tipo. Dove lo strumento esatto non c'era, il suono è ricostruito intonando e sovrapponendo le registrazioni più vicine. Tamburi a frizione, marranzano e bocca del vaso di terracotta sono sintetici.

I ritmi sono scritti per questa macchina e si ispirano alla tradizione. Non sono trascrizioni.

I caratteri sono Chango e Gabarito, con licenza OFL (testi nella cartella `fonts`).

## La filosofia

Ogni progetto parte da idee mie. Poi le propongo a diverse intelligenze artificiali generative per lo sviluppo delle applicazioni, mettendo a confronto approcci e soluzioni differenti.

Le scelte editoriali e la direzione artistica restano sempre mie. E anche il gusto nel realizzare qualcosa che, da solo, non sarei riuscito a fare.

Le AI mi servono per provare, discutere e costruire.

## Licenza

Tutti i diritti riservati. Il codice si può leggere su GitHub, ma codice, grafica e ritmi non si possono copiare né riutilizzare senza il mio permesso. Fanno eccezione le registrazioni della Versilian Community Sample Library (CC0) e i caratteri (OFL), che hanno le licenze dei loro autori.

Un progetto di [Luca Salici](https://www.lucasalici.it/).
