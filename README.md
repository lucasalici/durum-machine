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

### Sperimenta

La seconda vista ha tutti i 37 strumenti, divisi per sponda del Mediterraneo. Si tocca uno strumento per accenderlo, si ritocca per spegnerlo: entra ed esce sempre a tempo, con una frase sua. Le frasi sono scritte sia in 4/4 sia in 12/8.

In cima c'è una sezione facoltativa, le voci: sei canti da aggiungere ai tamburi, uno per ogni zona.

### Dove suona

Su iPhone si sente anche con la levetta su muto. Sulle TV si usa con le frecce del telecomando e il suono è alleggerito; la modalità TV si forza con `?tv=1`.

## Com'è fatta

HTML, CSS e JavaScript, senza librerie e senza niente da compilare. Il suono passa dalla Web Audio API. Si installa sul telefono come app e funziona anche senza rete.

- `js/strumenti.js`: gli strumenti, i loro disegni e i volumi
- `js/ritmi.js`: i 18 ritmi, scritti come testo (`X..x..X.`)
- `js/orchestra.js`: le frasi degli strumenti in Sperimenta
- `js/suono.js`: il motore audio
- `js/app.js`: la pagina
- `strumenti/prepara-voci.py`: come sono state ricavate le voci della cartella `voci`
- `strumenti/prepara-suoni.py`: come sono stati ricavati i suoni della cartella `suoni`

Per GitHub Pages: Settings > Pages > Deploy from a branch > main, cartella / (root).

## I suoni

Partono dalle registrazioni della [Versilian Community Sample Library](https://github.com/sgossner/VCSL), di pubblico dominio (CC0). Darbuka, tamburi a cornice, cajón, battiti di mani, cimbali da dita e campanacci vengono da strumenti di quel tipo. Dove lo strumento esatto non c'era, il suono è ricostruito intonando e sovrapponendo le registrazioni più vicine. Tamburi a frizione, marranzano e bocca del vaso di terracotta sono sintetici.

Le voci sono di cantanti professionisti e vengono dal dataset [VocalSet](https://zenodo.org/records/10200775), licenza [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Sono modificate: le melodie sono scritte per questa macchina e l'intonazione è stata spostata per cantarle. I nomi dei luoghi indicano la scala a cui si ispirano, non la provenienza di chi canta.

I ritmi sono scritti per questa macchina e si ispirano alla tradizione. Non sono trascrizioni.

I caratteri sono Chango e Gabarito, con licenza OFL (testi nella cartella `fonts`).

## La filosofia

Ogni progetto parte da idee mie. Poi le propongo a diverse intelligenze artificiali generative per lo sviluppo delle applicazioni, mettendo a confronto approcci e soluzioni differenti.

Le scelte editoriali e la direzione artistica restano sempre mie. E anche il gusto nel realizzare qualcosa che, da solo, non sarei riuscito a fare.

Le AI mi servono per provare, discutere e costruire.

## Licenza

Tutti i diritti riservati. Il codice si può leggere su GitHub, ma codice, grafica e ritmi non si possono copiare né riutilizzare senza il mio permesso. Fanno eccezione le registrazioni della Versilian Community Sample Library (CC0), le voci di VocalSet (CC BY 4.0) e i caratteri (OFL), che hanno le licenze dei loro autori.

Un progetto di [Luca Salici](https://www.lucasalici.it/).
