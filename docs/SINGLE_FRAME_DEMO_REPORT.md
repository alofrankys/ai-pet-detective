# AI Pet Detective · Single-frame VisionPsy2 benchmark

Questo benchmark locale misura il conteggio e la disposizione dei cani visibili
in singoli JPEG. Ogni richiesta contiene un solo fotogramma. Le annotazioni
visive sono state fissate prima delle inferenze. Le cinque immagini della demo
sono un sottoinsieme del benchmark selezionato dopo il confronto.

## Fonti ed estrazione

I percorsi partono dalla radice del progetto. Entrambi i video provengono da
Wikimedia Commons. Nessuna ripresa privata fa parte del set.

| Sorgente | Autore e licenza | File effettivamente decodificato |
| --- | --- | --- |
| [Two poodles playing.ogv][poodles] | Living in Monrovia (A W), [CC BY-SA 2.0][by-sa] | `data/captures/Two_poodles_playing.480p.webm`, [transcodifica Wikimedia VP9 480p][poodles-file] |
| [Puppiesplaying-tokyoarea-jan7-2020.webm][puppies] | Nesnad, [CC BY 4.0][by] | `data/captures/Puppiesplaying-tokyoarea-jan7-2020.webm`, [WebM originale][puppies-file] |

I timestamp sono offset di seek dall'inizio dei rispettivi file WebM
(`-ss` prima di `-i`), non orari di registrazione. FFmpeg 8.1.2 decodifica una
singola immagine per offset (`-frames:v 1`), la ridimensiona conservando le
proporzioni (`scale=480:-1`) e la salva come JPEG (`-q:v 3`). Il comando
`node benchmarks/single-frame/extract.mjs` ripete l'estrazione con uscita
`data/reports/single-frame-benchmark/frames/` e verifica gli SHA-256 dei video
e di ogni JPEG rispetto ai byte usati nel test. I fotogrammi estratti e
ridimensionati mantengono le attribuzioni e le licenze indicate.

Il controllo senza cani è `poodle-30.833`, tratto dalla stessa transcodifica
Wikimedia VP9, a 30,833 s. Nel JPEG si vedono prato e pietre. Il conteggio
atteso è 0 e la disposizione attesa è `none`.

## Fotogrammi, annotazioni e output

**✓** indica i cinque esempi selezionati. L'ID coincide con il nome del JPEG
senza estensione. Sinistra, destra e centro si riferiscono all'inquadratura.
Le due colonne modello mostrano la coppia restituita `count, layout`.
Per ciascuna configurazione le tre ripetizioni hanno restituito la stessa
coppia sullo stesso input.

| ID | Demo | Origine, autore e licenza | Tempo (s) | Conteggio e disposizione attesi | Posizione visibile annotata | VisionPsy2 490M | VisionPsy2 850M |
| --- | :---: | --- | ---: | --- | --- | --- | --- |
| `poodle-14.392` | ✓ | [Barboncini][poodles] · Living in Monrovia (A W) · [CC BY-SA 2.0][by-sa] | 14,392 | `2, side_by_side` | Barboncino grigio a sinistra davanti, cane con collare a destra. Due sagome leggibili, vicine. | `2, single_left` ✗ | `2, side_by_side` ✓ |
| `poodle-23.833` | ✓ | [Barboncini][poodles] · Living in Monrovia (A W) · [CC BY-SA 2.0][by-sa] | 23,833 | `2, side_by_side` | Cane grigio a sinistra e cane scuro a destra, ciascuno con corpo riconoscibile. | `2, single_left` ✗ | `2, side_by_side` ✓ |
| `poodle-25.991` | — | [Barboncini][poodles] · Living in Monrovia (A W) · [CC BY-SA 2.0][by-sa] | 25,991 | `2, overlapping` | Cane col collare a sinistra e cane grigio a destra. Corpi sovrapposti, zampe parzialmente tagliate. | `2, single_left` ✗ | `1, single_left` ✗ |
| `poodle-29.833` | ✓ | [Barboncini][poodles] · Living in Monrovia (A W) · [CC BY-SA 2.0][by-sa] | 29,833 | `1, single_center` | Un barboncino grigio al centro dell'inquadratura, nessun altro cane chiaramente visibile. | `1, single_left` ✗ | `1, single_center` ✓ |
| `poodle-30.833` | ✓ | [Barboncini][poodles] · Living in Monrovia (A W) · [CC BY-SA 2.0][by-sa] | 30,833 | `0, none` | Prato e pietre, nessun cane visibile. | `0, single_left` ✗ | `0, none` ✓ |
| `poodle-4.338` | — | [Barboncini][poodles] · Living in Monrovia (A W) · [CC BY-SA 2.0][by-sa] | 4,338 | `2, overlapping` | Cane scuro a sinistra e grigio a destra; teste e parte dei tronchi sovrapposte. | `2, single_left` ✗ | `2, side_by_side` ✗ |
| `puppy-0` | — | [Cuccioli][puppies] · Nesnad · [CC BY 4.0][by] | 0 | `2, overlapping` | Cane marrone davanti in basso a sinistra e cane chiaro dietro nella cuccia. | `1, single_left` ✗ | `2, single_center` ✗ |
| `puppy-15` | — | [Cuccioli][puppies] · Nesnad · [CC BY 4.0][by] | 15 | `2, overlapping` | Cane marrone davanti, cane chiaro dietro parzialmente coperto sul lato sinistro della cuccia. | `2, single_left` ✗ | `2, side_by_side` ✗ |
| `puppy-22` | ✓ | [Cuccioli][puppies] · Nesnad · [CC BY 4.0][by] | 22 | `2, side_by_side` | Nella cuccia il cane marrone è a sinistra e quello chiaro a destra. Due sagome leggibili. | `2, single_left` ✗ | `2, side_by_side` ✓ |
| `puppy-3` | — | [Cuccioli][puppies] · Nesnad · [CC BY 4.0][by] | 3 | `2, overlapping` | Cane marrone in primo piano e cane chiaro dietro in cuccia; parte del corpo del secondo è coperta. | `2, single_left` ✗ | `2, single_center` ✗ |
| `puppy-6` | — | [Cuccioli][puppies] · Nesnad · [CC BY 4.0][by] | 6 | `2, overlapping` | Cane marrone a sinistra in basso, cane chiaro dietro e più a destra nella cuccia. | `1, single_left` ✗ | `1, single_center` ✗ |
| `puppy-9` | — | [Cuccioli][puppies] · Nesnad · [CC BY 4.0][by] | 9 | `2, overlapping` | Cane marrone davanti a sinistra, muso e corpo del cane chiaro dietro nella cuccia. | `2, single_left` ✗ | `2, single_left` ✗ |

## Risultati aggregati

| Modello e backend | Conteggio + disposizione | Solo conteggio | JSON validi | Risposte sbagliate | Astensioni | Mediana / p95 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| VisionPsy2 490M · CPU | 0/12 | 10/12 | 36/36 | 36/36 | 0/36 | 593 / 662 ms |
| VisionPsy2 490M · Metal | 0/12 | 10/12 | 36/36 | 36/36 | 0/36 | 240 / 258 ms |
| VisionPsy2 850M · CPU | 5/12 | 10/12 | 36/36 | 21/36 | 0/36 | 879 / 1.035 ms |

Le frazioni su 12 si riferiscono ai fotogrammi distinti. Le frazioni su 36
sono tre ripetizioni sugli stessi 12 JPEG, non tre set indipendenti.
VisionPsy2 850M ha commesso errori in **7/7** casi di sovrapposizione.
Il controllo senza cani ha restituito conteggio 0 in tutte le ripetizioni.
Il 490M ha però indicato `single_left` anche per quel frame. Un'esecuzione
separata di VisionPsy2 850M sui cinque esempi selezionati ha restituito
**5/5**. Il singolo controllo negativo non stima un tasso di falsi positivi.
Il benchmark non valida il tracking video o le identità persistenti.

## Models and runtime

VisionPsy2 è la generazione dei modelli testati. I file elencati identificano
le revisioni effettivamente usate. Scaricare i due file di ogni modello dalla
relativa scheda e salvarli in `models/`.

| Modello | Pesi GGUF Q4_K_M imatrix | Proiettore GGUF Q8_0 |
| --- | --- | --- |
| [VisionPsy2 490M][490] | `VisionPsy2-490M-q4_k_m-imat.gguf` | `mmproj-VisionPsy2-490M-q8.gguf` |
| [VisionPsy2 850M][850] | `VisionPsy2-850M-q4_k_m-imat.gguf` | `mmproj-VisionPsy2-850M-q8.gguf` |

SHA-256 dei quattro artefatti, nello stesso ordine della tabella:

```text
48ff4b69884c84773d2ac2db92f393a03111d1092998a2ae6274ad197dec0ea0  VisionPsy2-490M-q4_k_m-imat.gguf
fc5ef34ef2f6d5f87aa6876f678db20d1c49c2eaa3cd59a9e860309a4870a622  mmproj-VisionPsy2-490M-q8.gguf
9f808ec89a2470e3af3d5ac77ad8ae4e580aceeab1a0842f4f71e8494ec3a401  VisionPsy2-850M-q4_k_m-imat.gguf
fb80f1cd24bc14b359cc19e5507bcd27b002b52bf82efe9e2810fed435cbc5d8  mmproj-VisionPsy2-850M-q8.gguf
```

Runtime effettivo: `llama-server` 0.7.0-dev, [build b11938][llama], commit
`19cce6919`, Darwin arm64. A parità di backend la comparazione usa CPU per
entrambi. VisionPsy2 490M è stato provato anche con Metal. Nella stessa sessione
l'avvio Metal di VisionPsy2 850M ha restituito
`ggml_metal_init: error: failed to create command queue`. Le latenze
riportate sono round trip locale a modelli già caricati.

## Schema JSON, output e riproduzione

Richiesta a temperatura 0, seed 42, massimo 96 token, cache del prompt e
streaming disattivati. L'output è esatto quando entrambi i campi coincidono
con le annotazioni. `count: null` o `layout: "uncertain"` sono astensioni
se il conteggio dichiarato non contraddice già l'annotazione.

```json
{
  "type": "object",
  "properties": {
    "count": {
      "anyOf": [
        {
          "type": "integer",
          "minimum": 0
        },
        {
          "type": "null"
        }
      ]
    },
    "layout": {
      "type": "string",
      "enum": [
        "none",
        "single_left",
        "single_center",
        "single_right",
        "side_by_side",
        "overlapping",
        "uncertain"
      ]
    }
  },
  "required": [
    "count",
    "layout"
  ],
  "additionalProperties": false
}
```

Per esempio, VisionPsy2 850M ha restituito per `poodle-14.392`:

```json
{"count": 2, "layout": "side_by_side"}
```

- [Annotazioni originali](../benchmarks/single-frame/annotations.json).
- [Output archiviati, risposte grezze per le tre ripetizioni, prompt e checksum](../benchmarks/single-frame/reference-results.json).
- [Comandi di riproduzione](../README.md#reproduce-locally). I nuovi output
  vengono scritti in `data/reports/single-frame-benchmark/`.

Il runner è indipendente da Moment Lens, che nella configurazione verificata
usa le varianti Flash e Full di VisionPsy-Nano 460M e rifiuta l'endpoint 490M
con `wrong_model`. Lo Studio temporale è un esperimento separato e non fa parte di questo benchmark.

[poodles]: https://commons.wikimedia.org/wiki/File:Two_poodles_playing.ogv
[poodles-file]: https://upload.wikimedia.org/wikipedia/commons/transcoded/7/7d/Two_poodles_playing.ogv/Two_poodles_playing.ogv.480p.vp9.webm
[puppies]: https://commons.wikimedia.org/wiki/File:Puppiesplaying-tokyoarea-jan7-2020.webm
[puppies-file]: https://upload.wikimedia.org/wikipedia/commons/5/5a/Puppiesplaying-tokyoarea-jan7-2020.webm
[by-sa]: https://creativecommons.org/licenses/by-sa/2.0/
[by]: https://creativecommons.org/licenses/by/4.0/
[490]: https://huggingface.co/qvac/VisionPsy2-490M-GGUF
[850]: https://huggingface.co/qvac/VisionPsy2-850M-GGUF
[llama]: https://github.com/ggml-org/llama.cpp/releases/tag/b11938
