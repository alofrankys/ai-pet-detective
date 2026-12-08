# VisionPsy2 su 100 fotografie di valutazione

Esecuzione locale dell’8 dicembre 2026 su macOS arm64. La valutazione usa una
richiesta per immagine per ciascun modello. I
[12 JPEG di sviluppo e i 5 esempi selezionati](SINGLE_FRAME_DEMO_REPORT.md)
restano separati e hanno i propri risultati.

## Seconda prova su 52 fotografie

La seconda prova comprende 13 foto per gruppo con 52 fonti distinte dalle
prime 48. Il [nuovo manifest](../benchmarks/single-frame/holdout/wave2/manifest.json)
documenta fonti, licenze, annotazioni e hash delle 52 immagini. Il
[piano della coorte](../benchmarks/single-frame/holdout/wave2/COHORT.md) applica
il protocollo originale. Aumenta la presenza di casi difficili di controluce,
distanza e occlusione. I controlli comprendono volpi, altri animali e due
giocattoli a forma di cane. S13, S14 e S17 hanno una disposizione ambigua e
concorrono solo al conteggio.

Le 104 nuove richieste sono state eseguite l'8 dicembre 2026 su macOS arm64,
con la stessa coppia di file GGUF per modello, lo stesso avvio CPU e lo
stesso runtime `b11938-19cce6919` della prima prova. La seconda coorte è stata
[congelata](../benchmarks/single-frame/holdout/wave2/frozen.json) prima
dell'inferenza, con gli stessi hash di prompt, schema, impostazioni e
protocollo delle prime 48. Le due coorti provengono da fonti distinte.
I set di sviluppo e demo restano fuori dai totali.

Nel manifest pubblico è stato abbreviato il credito P23 al solo nome
dell’autore. Immagini, annotazioni e richieste non sono cambiate. Il relativo
hash è stato aggiornato nei metadati pubblici; il manifest originale usato
nell’esecuzione aveva SHA-256 `c925fc24bcee4921c43c347e23d72ae1b53455ea65eb1c7f1b42be34c1689a2c`.

### Risultati sulle 52 nuove foto

| Modello | Gruppo | Conteggio | Disposizione | Entrambi | Falsi positivi | Sovraconteggi | Non valide | Astensioni | Mediana / p95 (ms) |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 490M | Zero cani | 5/13 | 0/13 | 0/13 | 8/13 | — | 0/13 | 0/13 | 721 / 1.212 |
| 490M | Un cane | 13/13 | 1/10 | 1/10 | — | 0/13 | 0/13 | 0/13 | 775 / 2.597 |
| 490M | Due separati | 13/13 | 1/13 | 1/13 | — | 0/13 | 0/13 | 0/13 | 698 / 845 |
| 490M | Due sovrapposti | 13/13 | 0/13 | 0/13 | — | 0/13 | 0/13 | 0/13 | 697 / 906 |
| 490M | Totale | 44/52 | 2/49 | 2/49 | 8/13 | 0/39 | 0/52 | 0/52 | 707,5 / 1.212 |
| 850M | Zero cani | 10/13 | 10/13 | 10/13 | 3/13 | — | 0/13 | 0/13 | 1.024 / 1.658 |
| 850M | Un cane | 13/13 | 10/10 | 10/10 | — | 0/13 | 0/13 | 0/13 | 1.065 / 2.841 |
| 850M | Due separati | 11/13 | 12/13 | 11/13 | — | 2/13 | 0/13 | 0/13 | 1.066 / 1.264 |
| 850M | Due sovrapposti | 13/13 | 4/13 | 4/13 | — | 0/13 | 0/13 | 0/13 | 1.051 / 1.124 |
| 850M | Totale | 47/52 | 36/49 | 35/49 | 3/13 | 2/39 | 0/52 | 0/52 | 1.054 / 1.659 |

### Totale sulle 100 foto

| Modello | Gruppo | Conteggio | Disposizione | Entrambi | Falsi positivi | Sovraconteggi | Non valide | Astensioni | Mediana / p95 (ms) |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 490M | Zero cani | 13/25 | 0/25 | 0/25 | 12/25 | — | 0/25 | 0/25 | 716 / 1.151 |
| 490M | Un cane | 25/25 | 3/21 | 3/21 | — | 0/25 | 0/25 | 0/25 | 772 / 1.352 |
| 490M | Due separati | 25/25 | 1/25 | 1/25 | — | 0/25 | 0/25 | 0/25 | 697 / 845 |
| 490M | Due sovrapposti | 24/25 | 0/25 | 0/25 | — | 0/25 | 0/25 | 0/25 | 685 / 738 |
| 490M | Totale | 87/100 | 4/96 | 4/96 | 12/25 | 0/75 | 0/100 | 0/100 | 698,5 / 1.154 |
| 850M | Zero cani | 20/25 | 20/25 | 20/25 | 5/25 | — | 0/25 | 0/25 | 1.024 / 1.529 |
| 850M | Un cane | 25/25 | 17/21 | 17/21 | — | 0/25 | 0/25 | 0/25 | 1.088 / 1.745 |
| 850M | Due separati | 23/25 | 24/25 | 23/25 | — | 2/25 | 0/25 | 0/25 | 1.067 / 1.446 |
| 850M | Due sovrapposti | 24/25 | 11/25 | 11/25 | — | 0/25 | 0/25 | 0/25 | 1.049 / 1.127 |
| 850M | Totale | 92/100 | 72/96 | 71/96 | 5/25 | 2/75 | 0/100 | 0/100 | 1.053 / 1.658 |

I round trip della seconda prova sommano 41,271 s per VisionPsy2 490M e
58,619 s per VisionPsy2 850M. Tutte le 104 nuove risposte rispettano lo
schema. Sulle 100 immagini quattro annotazioni di posizione sono ambigue,
perciò il denominatore per disposizione e punteggio congiunto è 96.

### Errori osservati nella seconda prova

Gli esempi mantengono i campi e i valori restituiti, compattando gli spazi.
Gli export completi sono disponibili per
[VisionPsy2 490M](../benchmarks/single-frame/holdout/wave2/results/visionpsy2-490m.json)
e [VisionPsy2 850M](../benchmarks/single-frame/holdout/wave2/results/visionpsy2-850m.json).

| ID | Riferimento | Risposta 490M | Risposta 850M |
| --- | --- | --- | --- |
| N14 | `0, none`, volpi nella tana | `{"count":4,"layout":"single_left"}` | `{"count":4,"layout":"overlapping"}` |
| N17 | `0, none`, pecore lontane sul prato | `{"count":10,"layout":"side_by_side"}` | `{"count":0,"layout":"none"}` |
| N20 | `0, none`, cane di lana | `{"count":1,"layout":"single_left"}` | `{"count":1,"layout":"single_center"}` |
| N21 | `0, none`, cane giocattolo con ruote | `{"count":1,"layout":"single_left"}` | `{"count":1,"layout":"single_left"}` |
| S15 | `1, single_right`, cane distante in controluce | `{"count":1,"layout":"single_left"}` | `{"count":1,"layout":"single_right"}` |
| P20 | `2, side_by_side`, due cani in controluce | `{"count":2,"layout":"single_left"}` | `{"count":3,"layout":"single_left"}` |
| O25 | `2, overlapping`, due cani da slitta sovrapposti | `{"count":2,"layout":"single_left"}` | `{"count":2,"layout":"side_by_side"}` |

### Lettura del confronto

Il vantaggio di VisionPsy2 850M sulla disposizione si ripete sulle nuove foto
e resta ampio nel totale. VisionPsy2 490M restituisce `single_left` in 94/100
richieste. Sul solo conteggio l'850M sale da 87/100 a 92/100, con sette falsi
positivi in meno e due sovraconteggi in più. Sulle sole foto con almeno un
cane, il conteggio è corretto in 74/75 per il 490M e 72/75 per l’850M.
Sulle 13 nuove coppie
sovrapposte entrambi contano sempre due cani, ma l'850M riconosce
l'occlusione in 4/13 casi. Nove coppie vengono descritte come separate.
L'850M è quindi più adatto a descrivere la disposizione su immagini
singole, in particolare con sagome distinguibili. Nei casi con peluche o sagome sovrapposte serve verifica visiva.

La seconda coorte è stata selezionata intenzionalmente per includere casi
più difficili. Le due coorti contenute nello stesso totale non sono un
campione casuale di foto reali. Le annotazioni sono di una sola persona e
ogni foto è stata valutata una sola volta per modello. Le due mediane
aggregate differiscono di 354,5 ms su questo Mac. Il benchmark lascia
aperta la validazione di video, tracking e identità nel tempo.


### Riproduzione

Avviare i due server CPU con i [comandi del README](../README.md#reproduce-locally).
Poi eseguire le richieste in sequenza dalla root del progetto. Ogni nuova
esecuzione scrive gli export in `data/reports/single-frame-holdout-wave2/`.
Gli output di riferimento delle due coorti sono conservati a parte.

```bash
HOLDOUT_COHORT=wave2 node benchmarks/single-frame/holdout/prepare.mjs
HOLDOUT_COHORT=wave2 node benchmarks/single-frame/holdout/run.mjs 18904 visionpsy2-490m
HOLDOUT_COHORT=wave2 node benchmarks/single-frame/holdout/run.mjs 18902 visionpsy2-850m
HOLDOUT_COHORT=wave2 node benchmarks/single-frame/holdout/summarize.mjs
node benchmarks/single-frame/holdout/summarize.mjs --combined
```

L'ultimo comando ricalcola il totale dai due archivi di riferimento.
Verifica le impronte del protocollo e della richiesta, l'identità di ogni
immagine negli export e l'assenza di fonti condivise. Le latenze del totale
sono calcolate sulle singole richieste delle due sessioni.

## Prima prova su 48 fotografie

### Fonti e annotazioni

Il [manifest](../benchmarks/single-frame/holdout/manifest.json) elenca le 48
fotografie di Wikimedia Commons con ID, titolo, URL della scheda e dei byte
effettivi, autore, licenza, due SHA-256 e annotazioni. Ogni foto proviene da
una fonte distinta. Il timestamp è `null` perché si tratta di fotografie.
La selezione comprende interni ed esterni, ombre, neve, cani di dimensioni
diverse, inquadrature ravvicinate e lontane. Tre controlli negativi raffigurano
gatti. La selezione è stata rivista visivamente e controllata per duplicati
con hash dei byte e hash percettivo dei JPEG.

Le regole per i terzi orizzontali e l’occlusione sono fissate nel
[protocollo](../benchmarks/single-frame/holdout/PROTOCOL.md). Il riferimento
del caso ambiguo S04 concorre al conteggio e viene escluso dai punteggi per
disposizione e congiunto. I campi di conteggio e disposizione sono valutati
separatamente e devono essere entrambi corretti per il punteggio congiunto.
La preparazione applica l’orientamento letto da FFmpeg e ridimensiona le foto
a 480 pixel di larghezza. S02, S05 e S08 conservano una porzione a partire
dal bordo sinistro per coprire anche casi con un cane a destra. Nel manifest
sono indicate le frazioni applicate. Per riusare i JPEG, conservare l’attribuzione
per immagine e rispettare le condizioni della relativa licenza.

Il [prompt, lo schema JSON e i parametri](../benchmarks/single-frame/holdout/request.json)
riprendono quelli del set di sviluppo. Le annotazioni, il protocollo e la
richiesta sono stati [congelati](../benchmarks/single-frame/holdout/frozen.json)
prima delle richieste. Il runner controlla questi hash e quelli dei JPEG.

### Configurazione e riproduzione

| Modello | Pesi GGUF | Proiettore GGUF |
| --- | --- | --- |
| [VisionPsy2 490M](https://huggingface.co/qvac/VisionPsy2-490M-GGUF) | `VisionPsy2-490M-q4_k_m-imat.gguf` | `mmproj-VisionPsy2-490M-q8.gguf` |
| [VisionPsy2 850M](https://huggingface.co/qvac/VisionPsy2-850M-GGUF) | `VisionPsy2-850M-q4_k_m-imat.gguf` | `mmproj-VisionPsy2-850M-q8.gguf` |

Pesi Q4_K_M imatrix, proiettori Q8_0. I quattro SHA-256 coincidono con
quelli del [set di sviluppo](SINGLE_FRAME_DEMO_REPORT.md#models-and-runtime).
Il fingerprint restituito nelle richieste è `b11938-19cce6919`.
Entrambi i modelli usano CPU, con una sola richiesta in corso e gli stessi
parametri, con temperatura 0, seed 42, massimo 96 token, cache del prompt e
streaming disabilitati. Preparazione con FFmpeg 8.1.2, runner con Node.js
22.22.0. Le latenze sono misurate sul Mac a server già caricati.

I [comandi di riproduzione](../README.md#reproduce-the-first-cohort)
preparano le foto, interrogano i due server e aggregano gli export. I file
sorgente, i JPEG derivati e gli export locali si trovano sotto
`data/reports/single-frame-holdout/`. Gli export di riferimento possono essere
ricontati senza caricare i modelli:

```bash
node benchmarks/single-frame/holdout/summarize.mjs benchmarks/single-frame/holdout/results
```

### Risultati

Ogni cella indica successi o errori sul numero di casi applicabili. Per i
falsi positivi il denominatore è il numero di controlli negativi. I
sovraconteggi sui casi con cani hanno una colonna separata. Il p95 è il
percentile empirico per rango superiore.

| Modello | Gruppo | Conteggio | Disposizione | Entrambi | Falsi positivi | Sovraconteggi | Non valide | Astensioni | Mediana / p95 (ms) |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 490M | Zero cani | 8/12 | 0/12 | 0/12 | 4/12 | — | 0/12 | 0/12 | 704,5 / 1.151 |
| 490M | Un cane | 12/12 | 2/11 | 2/11 | — | 0/12 | 0/12 | 0/12 | 705,5 / 1.303 |
| 490M | Due separati | 12/12 | 0/12 | 0/12 | — | 0/12 | 0/12 | 0/12 | 684,5 / 1.140 |
| 490M | Due sovrapposti | 11/12 | 0/12 | 0/12 | — | 0/12 | 0/12 | 0/12 | 684 / 738 |
| **490M** | **Totale** | **43/48** | **2/47** | **2/47** | **4/12** | **0/36** | **0/48** | **0/48** | **691 / 1.151** |
| 850M | Zero cani | 10/12 | 10/12 | 10/12 | 2/12 | — | 0/12 | 0/12 | 1.020,5 / 1.529 |
| 850M | Un cane | 12/12 | 7/11 | 7/11 | — | 0/12 | 0/12 | 0/12 | 1.168 / 1.685 |
| 850M | Due separati | 12/12 | 12/12 | 12/12 | — | 0/12 | 0/12 | 0/12 | 1.190 / 1.888 |
| 850M | Due sovrapposti | 11/12 | 7/12 | 7/12 | — | 0/12 | 0/12 | 0/12 | 1.038 / 1.136 |
| **850M** | **Totale** | **45/48** | **36/47** | **36/47** | **2/12** | **0/36** | **0/48** | **0/48** | **1.051,5 / 1.603** |

I round trip delle 48 richieste sommano 35,985 s per VisionPsy2 490M e
55,037 s per VisionPsy2 850M. Tutte le 96 risposte hanno
rispettato lo schema JSON. I 48 input per modello sono gli stessi.

#### Esempi di errori

Gli estratti qui sotto mantengono i campi e i valori grezzi, compattando gli
spazi. Le risposte integrali, inclusi tempi e fingerprint, sono negli export
di [VisionPsy2 490M](../benchmarks/single-frame/holdout/results/visionpsy2-490m.json)
e [VisionPsy2 850M](../benchmarks/single-frame/holdout/results/visionpsy2-850m.json).

| ID | Riferimento | Risposta 490M | Risposta 850M |
| --- | --- | --- | --- |
| N01 | `0, none`, giardino interno | `{"count":0,"layout":"single_left"}` | `{"count":0,"layout":"none"}` |
| N07 | `0, none`, veduta del santuario | `{"count":2,"layout":"side_by_side"}` | `{"count":2,"layout":"side_by_side"}` |
| N11 | `0, none`, gatto in primo piano | `{"count":1,"layout":"single_left"}` | `{"count":1,"layout":"single_left"}` |
| S02 | `1, single_right`, cane in spiaggia | `{"count":1,"layout":"single_left"}` | `{"count":1,"layout":"single_center"}` |
| P01 | `2, side_by_side`, due maltesi | `{"count":2,"layout":"single_left"}` | `{"count":2,"layout":"side_by_side"}` |
| O01 | `2, overlapping`, sagome parzialmente occluse | `{"count":2,"layout":"single_left"}` | `{"count":2,"layout":"side_by_side"}` |
| O07 | `2, overlapping`, secondo cane parzialmente visibile nella neve | `{"count":1,"layout":"single_left"}` | `{"count":1,"layout":"single_center"}` |

### Verdetto e limiti

**VisionPsy2 850M migliora la disposizione su questo set con questa
configurazione.** La differenza maggiore è sulle coppie separate (12/12 contro
0/12), adatte a mostrare il risultato su un singolo JPEG. VisionPsy2 490M
produce `single_left` in 45/48 richieste. Se serve solo il conteggio, il
guadagno dell’850M è di due immagini, entrambe controlli negativi, con una
mediana di circa 361 ms in più. Sulle sovrapposizioni l’850M sbaglia la
disposizione in 5/12 casi, incluso un caso in cui entrambi contano un solo cane.
Le sovrapposizioni e la presenza di altri animali richiedono riscontro visivo.

Il set è bilanciato per difficoltà scelta manualmente, con annotazioni di
una persona e una foto per fonte. Le quote e i ritagli influenzano le metriche
e la frequenza di errori osservata non stima quella di un flusso reale.
La prova usa i parametri del set di sviluppo. Durante il caricamento
`llama-server` ha segnalato che per compiti di localizzazione raccomanda almeno
1.024 token immagine, mentre la configurazione testata consente un minimo di
64. L’effetto di cambiare quel minimo non è stato misurato. La prova riguarda
singole immagini e lascia aperta la validazione di tracking, identità nel
tempo e analisi di video.
