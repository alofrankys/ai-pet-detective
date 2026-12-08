# VisionPsy2 su 48 nuove immagini

Esecuzione locale dell’8 dicembre 2026 su macOS arm64. La valutazione usa una
richiesta per immagine per ciascun modello. I
[12 JPEG di sviluppo e i 5 esempi selezionati](SINGLE_FRAME_DEMO_REPORT.md)
restano separati e hanno i propri risultati.

## Fonti e annotazioni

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

## Configurazione e riproduzione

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

I [comandi di riproduzione](../README.md#held-out-benchmark-48-photographs)
preparano le foto, interrogano i due server e aggregano gli export. I file
sorgente, i JPEG derivati e gli export locali si trovano sotto
`data/reports/single-frame-holdout/`. Gli export di riferimento possono essere
ricontati senza caricare i modelli:

```bash
node benchmarks/single-frame/holdout/summarize.mjs benchmarks/single-frame/holdout/results
```

## Risultati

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

### Esempi di errori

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

## Verdetto e limiti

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
