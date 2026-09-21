
Per trasformare un sito web in un'applicazione Android con salvataggio dati locale e funzionamento 100% offline, lo strumento standard è **Capacitor** (sviluppato dal team di Ionic).

  

_(Nota: Su Android non è possibile far girare l'interprete PHP direttamente dentro l'app. Per le app mobile offline dovrai usare esclusivamente **HTML, CSS e JavaScript**)._

  

### 1. Come impacchettare la web app per Android

**Capacitor** prende il tuo codice web (HTML/CSS/JS) e lo racchiude all'interno di un contenitore nativo Android (`WebView`).

  

-   **Come funziona:** Sviluppi il tuo sito in locale, poi tramite un paio di comandi da terminale lo converti in un progetto **Android Studio** da cui puoi generare il file installabile (`.apk` o `.aab`).
    
      
    
-   **Vantaggi:** Funziona completamente offline, non richiede un server e ti dà accesso alle funzionalità native dello smartphone (file system, fotocamera, notifiche).
    
      
    

### 2. Come salvare gli elementi in locale su Android

Quando sviluppi per Android usando tecnologie web, hai tre modi principali per salvare dati e file direttamente nella memoria dello smartphone:

  

**Metodo**

**A cosa serve**

**Capacità**

**Come si usa in JS**

**`localStorage`**

Salvare piccole impostazioni, testi o flag (chiave-valore).

~5 MB

`localStorage.setItem('chiave', 'valore');`

**IndexedDB** _(Consigliato)_

Salvare elementi complessi, array di oggetti JSON, immagini in base64 o grandi quantità di dati strutturati.

Quasi illimitata

Tramite la libreria **LocalForage** (rende IndexedDB facile come un `localStorage`).

**Capacitor Filesystem**

Salvare e creare veri e propri file fisici (`.txt`, `.pdf`, `.png`) nelle cartelle del telefono.

Limitata dal disco

Tramite il plugin nativo `@capacitor/filesystem`.

### Esempio pratico: Salvare un elemento con LocalForage (IndexedDB)

Per salvare e recuperare dati complessi (es. una lista di prodotti o dati utente) in modo semplice e sicuro offline:

JavaScript

```
// Include la libreria LocalForage nell'HTML o tramite npm
// <script src="https://cdn.jsdelivr.net/npm/localforage@1.10.0/dist/localforage.min.js"></script>

// Salvare un elemento (oggetto JSON, array, testo)
const elemento = { id: 1, nome: "Nota locale", data: new Date() };

localforage.setItem('mia_nota', elemento).then(() => {
  console.log("Elemento salvato con successo sulla memoria dello smartphone!");
});

// Recuperare l'elemento salvato
localforage.getItem('mia_nota').then((valore) => {
  console.log("Elemento recuperato:", valore);
});

```