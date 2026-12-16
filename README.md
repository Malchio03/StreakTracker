# 🔥 Study Streak

<p align="center">
  <img src="VideoDemo.gif" alt="Study Streak Demo" width="320">
</p>

**🇮🇹 [Italiano](#-italiano) · 🇬🇧 [English](#-english)**

---

## 🇮🇹 Italiano

> *Un commit al giorno, per ogni abitudine.*

**Study Streak** è una web app (pensata anche per essere impacchettata come app Android) che ti aiuta a mantenere le tue abitudini quotidiane: studio, palestra, lettura… Ogni abitudine è una **streak** con i suoi **task** giornalieri. Quando li completi, fai il tuo "commit" della giornata e la griglia di attività si colora, proprio come su GitHub.

Funziona **100% offline** e tutti i dati restano **sul tuo dispositivo**: nessun account, nessun server.

### ✨ Funzionalità

- **Più streak in parallelo**, ognuna con nome e colore personalizzabili.
- **Task giornalieri** per ogni streak: aggiungi, rinomina ed elimina.
- **Conferma della giornata ("commit")**, anche **parziale**: se completi solo una parte dei task la streak continua, ma il giorno risulta parziale.
- **Annulla commit** con ripristino delle spunte.
- **Griglia di attività stile GitHub** per ogni streak (26 settimane) e **griglia generale** nella homepage (52 settimane).
- **Streak attuale e record** per ogni abitudine e a livello globale.
- La streak **non si azzera la mattina presto**: si interrompe solo quando passa un giorno intero senza commit.
- **Calendario** per consultare o completare giorni passati, con un pallino sui giorni con commit.
- **Tema chiaro e scuro**, che segue le impostazioni del dispositivo.
- **Migrazione automatica** dei dati dalla versione precedente dell'app.
- Interfaccia in italiano, pensata per lo smartphone.

### 🧱 Tecnologie

| Cosa | Come |
| --- | --- |
| Linguaggi | HTML, CSS e JavaScript (moduli ES), senza framework |
| Salvataggio dati | [LocalForage](https://localforage.github.io/localForage/) (IndexedDB) |
| Calendario | [Flatpickr](https://flatpickr.js.org/) (in locale, con traduzione italiana) |
| App Android | [Capacitor](https://capacitorjs.com/) |

Le librerie sono incluse nella cartella `vendor/`, quindi non serve internet.

### 📁 Struttura del progetto

```
StreakTracker/
├── index.html        # Homepage: griglia generale ed elenco delle streak
├── streak.html       # Pagina di dettaglio di una singola streak
├── style.css         # Stili, temi chiaro/scuro e override del calendario
├── js/
│   ├── home.js       # Logica della homepage
│   ├── streak.js     # Logica della pagina di una streak
│   ├── model.js      # Regole dell'app: task, commit, statistiche
│   ├── storage.js    # Lettura/scrittura dati e migrazione dal vecchio formato
│   ├── heatmap.js    # Disegno delle griglie di attività
│   ├── dates.js      # Utilità per le date
│   ├── theme.js      # Pulsante tema chiaro/scuro
│   └── ui.js         # Piccole funzioni di supporto per l'interfaccia
└── vendor/           # Librerie in locale (LocalForage, Flatpickr)
```

### 🚀 Come avviarla

I moduli ES non funzionano aprendo i file con un doppio clic (`file://`): serve un piccolo server locale.

```bash
# dalla cartella del progetto
npx serve .
# oppure, con Python
python3 -m http.server 8000
```

Poi apri l'indirizzo mostrato nel terminale (per esempio `http://localhost:8000`). In alternativa puoi usare l'estensione *Live Server* di VS Code.

### 📱 Creare l'app Android con Capacitor

Servono [Node.js](https://nodejs.org/) e [Android Studio](https://developer.android.com/studio). In sintesi:

```bash
npm init -y
npm install @capacitor/core @capacitor/cli @capacitor/android
npx cap init "Study Streak" com.esempio.studystreak --web-dir=www
npx cap add android
npx cap sync
npx cap open android
```

Metti i file dell'app (`index.html`, `streak.html`, `style.css`, `js/`, `vendor/`) nella cartella indicata come `web-dir` (qui `www`), poi genera l'`.apk` o l'`.aab` da Android Studio. Dopo ogni modifica al codice esegui di nuovo `npx cap sync`.

### 🗂️ Come sono salvati i dati

Tutto è in un unico oggetto salvato su IndexedDB, con questa forma:

```js
{
  version: 1,
  streaks: [{
    id, name, colour, createdAt,
    tasks:   [{ id, text }],
    history: { "2026-12-11": { completed: ["…"], total: 3, committedAt: "…" } },
    drafts:  { "2026-12-11": ["idTask", …] }   // spunte non ancora confermate
  }]
}
```

I giorni confermati salvano il **testo** dei task e non il loro id, così lo storico resta leggibile anche se in seguito rinomini o elimini un task.

### 🤖 Uso di Claude Code

Alcune parti del codice di questo progetto sono state scritte con l'aiuto di **Claude Code (Claude Opus 5.5)**, lo strumento di programmazione assistita di [Anthropic](https://www.anthropic.com/). Il codice è stato poi riletto, verificato e integrato nel progetto da noi.

### 🛣️ Idee per il futuro

- Esportazione e importazione dei dati in JSON (backup).
- Aggiornamento automatico del "giorno corrente" quando l'app torna in primo piano.
- Notifiche di promemoria giornaliere.
- Traduzione dell'interfaccia in altre lingue.

---

## 🇬🇧 English

> *One commit a day, for every habit.*

**Study Streak** is a web app (also designed to be packaged as an Android app) that helps you stick to your daily habits: studying, working out, reading… Each habit is a **streak** with its own daily **tasks**. When you complete them, you "commit" the day and the activity grid fills in, just like on GitHub.

It works **100% offline** and all your data stays **on your device**: no account, no server.

### ✨ Features

- **Multiple streaks** side by side, each with a custom name and colour.
- **Daily tasks** for each streak: add, rename and delete.
- **Day confirmation ("commit")**, including **partial** commits: if you finish only some of the tasks the streak goes on, but the day is marked as partial.
- **Undo commit**, restoring your checked tasks.
- **GitHub-style activity grid** for each streak (26 weeks) and an **overall grid** on the home page (52 weeks).
- **Current streak and best streak** for each habit and overall.
- The streak **doesn't reset early in the morning**: it breaks only when a whole day passes without a commit.
- **Calendar** to review or complete past days, with a dot on days that have a commit.
- **Light and dark theme**, following the device settings.
- **Automatic data migration** from the previous version of the app.
- Italian interface, designed for smartphones.

### 🧱 Tech stack

| What | How |
| --- | --- |
| Languages | HTML, CSS and JavaScript (ES modules), no framework |
| Data storage | [LocalForage](https://localforage.github.io/localForage/) (IndexedDB) |
| Calendar | [Flatpickr](https://flatpickr.js.org/) (bundled locally, with Italian locale) |
| Android app | [Capacitor](https://capacitorjs.com/) |

Libraries are bundled in the `vendor/` folder, so no internet connection is needed.

### 📁 Project structure

```
StreakTracker/
├── index.html        # Home page: overview grid and list of streaks
├── streak.html       # Detail page of a single streak
├── style.css         # Styles, light/dark themes and calendar overrides
├── js/
│   ├── home.js       # Home page logic
│   ├── streak.js     # Single streak page logic
│   ├── model.js      # App rules: tasks, commits, statistics
│   ├── storage.js    # Data read/write and migration from the old format
│   ├── heatmap.js    # Activity grid rendering
│   ├── dates.js      # Date utilities
│   ├── theme.js      # Light/dark theme button
│   └── ui.js         # Small UI helper functions
└── vendor/           # Local libraries (LocalForage, Flatpickr)
```

### 🚀 Getting started

ES modules don't work when opening files by double-clicking them (`file://`), so you need a small local server.

```bash
# from the project folder
npx serve .
# or, with Python
python3 -m http.server 8000
```

Then open the address shown in the terminal (for example `http://localhost:8000`). You can also use the *Live Server* extension for VS Code.

### 📱 Building the Android app with Capacitor

You need [Node.js](https://nodejs.org/) and [Android Studio](https://developer.android.com/studio). In short:

```bash
npm init -y
npm install @capacitor/core @capacitor/cli @capacitor/android
npx cap init "Study Streak" com.example.studystreak --web-dir=www
npx cap add android
npx cap sync
npx cap open android
```

Put the app files (`index.html`, `streak.html`, `style.css`, `js/`, `vendor/`) in the folder set as `web-dir` (here `www`), then build the `.apk` or `.aab` from Android Studio. After every code change, run `npx cap sync` again.

### 🗂️ How data is stored

Everything lives in a single object saved in IndexedDB, shaped like this:

```js
{
  version: 1,
  streaks: [{
    id, name, colour, createdAt,
    tasks:   [{ id, text }],
    history: { "2026-12-11": { completed: ["…"], total: 3, committedAt: "…" } },
    drafts:  { "2026-12-11": ["taskId", …] }   // checked but not yet confirmed
  }]
}
```

Confirmed days store the task **text** rather than its id, so the history stays readable even if you later rename or delete a task.

### 🤖 Use of Claude Code

Some parts of this project's code were written with the help of **Claude Code (Claude Opus 5.5)**, [Anthropic](https://www.anthropic.com/)'s AI-assisted coding tool. The code was then reviewed, tested and integrated into the project by us.

### 🛣️ Roadmap

- JSON export and import (backup).
- Automatic refresh of the "current day" when the app returns to the foreground.
- Daily reminder notifications.
- Interface translations into other languages.
