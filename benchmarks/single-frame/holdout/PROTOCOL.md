# Protocollo per il set di valutazione

Le 48 immagini sono divise in quattro gruppi da 12 e provengono da fotografie
pubbliche distinte. I 12 JPEG di sviluppo e i 5 esempi della demo non rientrano
nella valutazione. Una fotografia costituisce una fonte e una singola unità di
analisi. Si escludono scatti pressoché duplicati, immagini con conteggio
indeterminabile e i video del set di sviluppo.

Il conteggio registra i cani distinguibili nel campo visivo, inclusi quelli
parzialmente occlusi se riconoscibili. Per un cane singolo si usa il centro
orizzontale del riquadro immaginario della sagoma visibile. I tre intervalli
sono il terzo sinistro, quello centrale e il terzo destro, dal punto di vista
di chi guarda. Se il centro è entro circa il 3% della larghezza da un confine
o l'inquadratura rende la stima dubbia, si registra `layout: null`.
Il fotogramma conta per il conteggio e viene escluso dalle metriche di
disposizione e congiunta.

Con due cani, `side_by_side` significa che le sagome sono distinguibili e
nessun tronco è apprezzabilmente nascosto dall'altro. `overlapping` significa
che una sagoma nasconde una parte apprezzabile del corpo dell'altro.
Il semplice contatto non basta. Per zero cani il riferimento è `none`.
Lo schema usa le categorie del benchmark di sviluppo. Per due cani la
disposizione è una relazione visiva, senza coordinate o identità individuali.

Le annotazioni, i byte di input, il prompt e lo schema vengono fissati prima
delle inferenze. I punteggi non determinano inclusioni o sostituzioni.
La normalizzazione orienta la foto secondo i metadati letti da FFmpeg, conserva
il rapporto d'aspetto e porta la larghezza a 480 pixel, salvando un JPEG con
`-q:v 3`. Le schede di provenienza registrano gli URL effettivi e due SHA-256,
uno per il file scaricato e uno per il JPEG. Tre foto con un cane sono
ritagliate a sinistra prima del ridimensionamento per includere anche posizioni
a destra, senza tagliare il cane. La frazione conservata è nel manifest.

Si invia una richiesta per immagine a ciascun modello, con lo stesso ordine
e backend CPU. Il conteggio corretto usa come denominatore tutte le immagini.
Disposizione corretta e punteggio congiunto usano solo le immagini con
disposizione valutabile. Risposte non valide e astensioni restano nel
denominatore applicabile. Una risposta è formalmente valida se l'HTTP va a buon
fine, l'alias coincide, la generazione termina normalmente e il JSON rispetta
lo schema. Si confronta ciascun campo con la sua annotazione. Quando il conteggio e la
disposizione restituiti sono incoerenti, almeno uno dei due campi è errato
sui casi valutabili. Un falso positivo è un conteggio
maggiore di zero dichiarato su un controllo negativo. Negli altri gruppi si
riportano separatamente i sovraconteggi. La latenza è il round trip locale,
misurato su tutte le richieste, con modelli caricati.
