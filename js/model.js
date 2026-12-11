import { todayKey, shiftKey } from "./dates.js";

export const SCHEMA_VERSION = 1;
export const DEFAULT_COLOUR = "#3fb950";

// Questa funzione genera un identificativo univoco per ogni elemento creato
export function newId() {
    if (globalThis.crypto && typeof crypto.randomUUID === "function") {
        return crypto.randomUUID();
    }
    // Fallback per contesti non sicuri (es. http:// su IP locale)
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
}

export function createEmptyData() {
    return { version: SCHEMA_VERSION, streaks: [] };
}

export function isValidColour(colour) {
    return typeof colour === "string" && /^#[0-9a-f]{6}$/i.test(colour);
}

export function createStreak(name, colour) {
    return {
        id: newId(),
        name: cleanText(name),
        colour: isValidColour(colour) ? colour : DEFAULT_COLOUR,
        createdAt: todayKey(),
        tasks: [],
        history: {},
        drafts: {}
    };
}

// Toglie spazi iniziali/finali e comprime gli spazi multipli.
export function cleanText(text) {
    return String(text ?? "").trim().replace(/\s+/g, " ");
}

// =========================
// TASK
// =========================

function validateTaskText(streak, text, exceptId = null) {
    if (text.length === 0) {
        return "Il task non può essere vuoto.";
    }
    const lower = text.toLowerCase();
    if (streak.tasks.some(t => t.id !== exceptId && t.text.toLowerCase() === lower)) {
        return "Questo task esiste già.";
    }
    return null;
}

export function addTask(streak, rawText) {
    const text = cleanText(rawText);
    const error = validateTaskText(streak, text);
    if (error) return { ok: false, error };
    streak.tasks.push({ id: newId(), text });
    return { ok: true };
}

export function renameTask(streak, taskId, rawText) {
    const task = streak.tasks.find(t => t.id === taskId);
    if (!task) return { ok: false, error: "Task non trovato." };
    const text = cleanText(rawText);
    const error = validateTaskText(streak, text, taskId);
    if (error) return { ok: false, error };
    task.text = text;
    return { ok: true };
}

export function removeTask(streak, taskId) {
    streak.tasks = streak.tasks.filter(t => t.id !== taskId);     // filter() restituisce un nuovo array contenente tutti gli elementi che soddisfano la condizione
    // Pulisce le spunte non confermate che puntavano a quel task
    for (const date of Object.keys(streak.drafts)) {
        streak.drafts[date] = streak.drafts[date].filter(id => id !== taskId);
        if (streak.drafts[date].length === 0) delete streak.drafts[date];
    }
}

export function getDoneIds(streak, date) {
    const draft = streak.drafts[date] ?? [];
    const existing = new Set(streak.tasks.map(t => t.id));
    return draft.filter(id => existing.has(id));
}

export function setTaskDone(streak, date, taskId, done) {
    const ids = new Set(getDoneIds(streak, date));
    if (done) ids.add(taskId);
    else ids.delete(taskId);

    if (ids.size === 0) delete streak.drafts[date];
    else streak.drafts[date] = [...ids];
}

// =========================
// COMMIT
// =========================

// Questa funzione verifica se è possibile confermare una giornata
export function canCommit(streak, date) {
    if (date > todayKey()) return false;          // niente commit nel futuro
    if (streak.history[date]) return false;       // già fatto
    if (streak.tasks.length === 0) return false;  // niente da completare
    return getDoneIds(streak, date).length > 0;
}

// Verifica se sono stati completati tutti i task della giornata
export function isFullDay(streak, date) {
    return streak.tasks.length > 0 && getDoneIds(streak, date).length === streak.tasks.length;
}

export function isPartialCommit(entry) {
    return entry.completed.length < entry.total;
}

// Livello della griglia (0–4) per un giorno confermato: 4 solo se completo,
// 1–3 in proporzione ai task fatti se parziale.
export function commitLevel(entry) {
    if (!entry) return 0;
    if (!isPartialCommit(entry)) return 4;
    return Math.min(3, Math.max(1, Math.ceil((entry.completed.length / entry.total) * 3)));
}

export function commitDay(streak, date) {
    if (!canCommit(streak, date)) return false;

    const doneIds = new Set(getDoneIds(streak, date));
    // Salviamo i TESTI dei task (una "fotografia" del giorno): se in
    // futuro rinomini o elimini un task, lo storico resta leggibile.
    streak.history[date] = {
        completed: streak.tasks.filter(t => doneIds.has(t.id)).map(t => t.text),
        total: streak.tasks.length,
        committedAt: new Date().toISOString()
    };
    delete streak.drafts[date];
    return true;
}

export function uncommitDay(streak, date) {
    const entry = streak.history[date];
    if (!entry) return;

    // Ripristina le spunte dei task che esistono ancora con lo stesso nome,
    // così annullare un commit per errore non costringe a rispuntare tutto.
    const texts = new Set(entry.completed.map(t => t.toLowerCase()));
    const ids = streak.tasks.filter(t => texts.has(t.text.toLowerCase())).map(t => t.id);
    if (ids.length > 0) streak.drafts[date] = ids;

    delete streak.history[date];
}

// =========================
// STATISTICHE
// =========================

export function commitDates(streak) {
    return new Set(Object.keys(streak.history));
}

// Giorni consecutivi fino a oggi. Se oggi non hai ancora fatto commit
// si parte da ieri: la streak non deve "azzerarsi" la mattina presto,
// ma solo quando un giorno intero passa senza commit.
export function currentStreak(dateSet, today = todayKey()) {
    let cursor = dateSet.has(today) ? today : shiftKey(today, -1);
    let count = 0;
    while (dateSet.has(cursor)) {
        count++;
        cursor = shiftKey(cursor, -1);
    }
    return count;
}

export function bestStreak(dateSet) {
    const sorted = [...dateSet].sort();
    let best = 0;
    let run = 0;
    let previous = null;
    for (const date of sorted) {
        run = previous && shiftKey(previous, 1) === date ? run + 1 : 1;
        best = Math.max(best, run);
        previous = date;
    }
    return best;
}

// Mappa data -> elenco delle streak con commit in quella data.
// Serve alla griglia generale della homepage.
export function aggregateByDate(streaks) {
    const map = new Map();
    for (const streak of streaks) {
        for (const date of Object.keys(streak.history)) {
            if (!map.has(date)) map.set(date, []);
            map.get(date).push(streak);
        }
    }
    return map;
}
