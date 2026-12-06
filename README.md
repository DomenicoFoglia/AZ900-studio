# AZ-900 Studio

Sito per prepararsi all'esame Microsoft Azure Fundamentals (AZ-900), con glossario, flashcard, quiz per argomento e simulazione d'esame.

**Online su [az900.domenicofoglia.dev](https://az900.domenicofoglia.dev)**

<p> <img src="docs/home.webp" alt="Home del sito con la simulazione d'esame e il riquadro del ripasso" width="49%"> <img src="docs/ricerca.webp" alt="Ricerca nel glossario con la parola cercata evidenziata in giallo nei risultati" width="49%"> </p>

L'ho costruito perché avevo bisogno di un mio strumento per poter studiare, un posto dove potermi esercitare.

> Materiale di studio non ufficiale, non affiliato a Microsoft né approvato da Microsoft. Le domande sono scritte da zero a partire dalla study guide ufficiale e non provengono da domande reali d'esame.

## Cosa fa

- **9 argomenti** divisi nelle tre aree dell'esame, ciascuna con il suo peso percentuale
- **105 flashcard**, da segnare come sapute o da ripassare
- **121 domande**, con quiz per argomento e simulazione d'esame con timer, punteggio e ripasso degli errori
- **Ricerca nel glossario**, con la parola trovata evidenziata
- **Riepilogo del ripasso** in home, con l'ultima simulazione e l'argomento più debole
- **Schemi** per i concetti chiave, come il modello di responsabilità condivisa
- **Tema chiaro e scuro**, che segue il sistema finché non lo si cambia
- **Nessun account**: i progressi restano nel browser
- **Accessibile**: navigazione da tastiera, contrasti verificati, supporto ai lettori di schermo

## Stack

| Parte | Scelta |
|---|---|
| Sito | Astro, con output statico |
| Parti interattive | Isole React con TypeScript (flashcard, quiz, simulazione, ricerca, ripasso) |
| Contenuti | File JSON gestiti come content collection, con schema Zod validato al build |
| Stile | CSS, con variabili globali e CSS Modules nei componenti |
| Progressi dell'utente | localStorage |
| Hosting | VPS Hetzner, Nginx e HTTPS con Let's Encrypt |
| Deploy | GitHub Actions a ogni push |
| Statistiche | Umami, installato sullo stesso server, senza cookie |

## Come funziona

```mermaid
flowchart LR
    pc[PC di sviluppo] -- git push --> gh[GitHub]
    gh --> ci[GitHub Actions<br>controlli e build]
    ci -- rsync via SSH --> vps[VPS Hetzner<br>Nginx]
    vps -- HTTPS --> browser[Browser]
    ci -. Lighthouse sul sito online .-> vps
```

Il sito è fatto solo di file statici, senza backend né database. Le pagine degli argomenti vengono generate al momento del build a partire dai file JSON, e il JavaScript di React arriva solo nei componenti che ne hanno bisogno.

I contenuti sono validati da uno schema: se una flashcard punta a un argomento che non esiste, o manca un campo obbligatorio, il build si ferma. Un errore nei dati non arriva mai online.

## Pipeline

A ogni push, GitHub Actions esegue questi passi in ordine:

| Passo | Cosa fa | Se qualcosa non va |
|---|---|---|
| `astro check` | Controlla i tipi TypeScript | Il deploy si ferma |
| `npm run build` | Valida i contenuti e genera il sito | Il deploy si ferma |
| `linkinator` | Cerca link interni rotti nel sito generato | Il deploy si ferma |
| `rsync` | Pubblica il sito sul server via SSH | |
| `Lighthouse CI` | Misura prestazioni, accessibilità, buone pratiche e SEO su quattro pagine del sito online, con tre giri e la mediana | Solo un avviso |

Non tutti i controlli fermano il deploy. Se c'è un link rotto il sito non va online, perché è un errore vero e il controllo lo trova ogni volta. Lighthouse invece si limita ad avvisarmi. Il voto delle prestazioni cambia un po' da una misura all'altra, e non avrebbe senso bloccare un deploy per un 79 che al giro dopo diventa 82.

Lighthouse gira sul sito online e non sulla cartella del build, perché solo lì vede il server vero. È così che ha trovato un problema che in locale non sarebbe mai emerso: Nginx serviva il sito in HTTP/1.1. Dopo il passaggio a HTTP/2 le prestazioni della home su mobile sono salite da 89 a 94, con il caricamento del primo contenuto sceso da 1,4 a 0,9 secondi.

Voti attuali della home (mobile): prestazioni 94, accessibilità 100, buone pratiche 100, SEO 100.

## Sicurezza

- **Intestazioni HTTP** impostate in Nginx: HSTS, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, `X-Frame-Options`. Voto **A+** su securityheaders.com.
- **Content Security Policy su due livelli.** Astro genera a ogni build una CSP con l'impronta (hash) di ogni script e stile della pagina: qualunque script iniettato da altri viene bloccato. Nginx aggiunge una seconda CSP con le regole fisse, come il divieto di mostrare il sito dentro un frame, che funziona solo come intestazione. Il browser le applica entrambe.
- **Statistiche senza cookie** con Umami, installato sul mio server: i dati delle visite non passano da servizi esterni.

## Perché un VPS e non Azure

Per ora il sito gira sul VPS che uso già per gli altri miei progetti. L'obiettivo resta Azure Static Web Apps, e il passaggio è previsto.

Visto con gli occhi dell'esame, è stata un'occasione: un VPS è IaaS, quindi sistema operativo, Nginx, certificati, intestazioni e aggiornamenti li gestisco io. Il modello di responsabilità condivisa l'ho vissuto e non solo studiato. Il sito è statico, quindi spostarlo su Static Web Apps (PaaS) resta semplice.

## Avviarlo in locale

Serve Node.js 24.

```bash
git clone https://github.com/DomenicoFoglia/AZ900-studio.git
cd AZ900-studio
npm ci
npm run dev
```

Il sito è su `http://localhost:4321`. Per provare la versione di produzione, con la CSP attiva:

```bash
npm run build
npm run preview
```

## Autore

Domenico Foglia, [domenicofoglia.dev](https://domenicofoglia.dev)