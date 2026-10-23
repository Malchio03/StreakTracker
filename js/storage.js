import {
    SCHEMA_VERSION,
    DEFAULT_COLOUR,
    createEmptyData,
    isValidColour,
    newId
} from "./model.js";
import { todayKey } from "./dates.js";

const DATA_KEY = "appData";
const LEGACY_KEY = "streaks_array"; // formato della versione precedente

export async function loadData() {
    const stored = await localforage.getItem(DATA_KEY);
    if (stored) {
        return normalizeData(stored);
    }

    // Prima apertura con la nuova versione: proviamo a importare i dati vecchi.
    const legacy = await localforage.getItem(LEGACY_KEY);
    if (Array.isArray(legacy)) {
        const migrated = migrateLegacy(legacy);
        await saveData(migrated);
        // La chiave vecchia NON viene cancellata: è un backup in caso di problemi.
        return migrated;
    }

    return createEmptyData();
}

let saveQueue = Promise.resolve();

export function saveData(data) {
    const job = saveQueue.then(() => localforage.setItem(DATA_KEY, data));
    saveQueue = job.catch(() => {}); // un errore non blocca i salvataggi successivi
    return job;                      // ...ma il chiamante lo riceve comunque
}

// Rende i dati letti "sicuri da usare" anche se mancano dei campi
// (dati vecchi, salvataggi parziali, modifiche a mano da DevTools).
function normalizeData(raw) {
    const data = { version: SCHEMA_VERSION, streaks: [] };
    const streaks = Array.isArray(raw?.streaks) ? raw.streaks : [];

    for (const s of streaks) {
        if (!s) continue;
        data.streaks.push({
            id: String(s.id ?? newId()),
            name: String(s.name ?? "Senza nome"),
            colour: isValidColour(s.colour) ? s.colour : DEFAULT_COLOUR,
            createdAt: typeof s.createdAt === "string" ? s.createdAt : todayKey(),
            tasks: Array.isArray(s.tasks)
                ? s.tasks
                    .filter(t => t && typeof t.text === "string")
                    .map(t => ({ id: String(t.id ?? newId()), text: t.text }))
                : [],
            history: isPlainObject(s.history) ? s.history : {},
            drafts: isPlainObject(s.drafts) ? s.drafts : {}
        });
    }
    return data;
}

// Converte il vecchio formato (256 oggetti Streak con isFree/todos/heatmap)
// nel nuovo formato.
function migrateLegacy(legacyArray) {
    const streaks = legacyArray
        .filter(s => s && !s.isFree)
        .map(s => {
            const history = {};
            if (s.heatmap instanceof Map) {
                for (const [date, todos] of s.heatmap) {
                    const completed = Array.isArray(todos) ? todos.map(String) : [];
                    history[date] = { completed, total: completed.length, committedAt: null };
                }
            }
            return {
                id: newId(),
                name: s.name,
                colour: s.colour, // "green" ecc. non è un hex: normalizeData mette il default
                createdAt: todayKey(),
                tasks: (Array.isArray(s.todos) ? s.todos : [])
                    .filter(t => t && t.text)
                    .map(t => ({ id: newId(), text: String(t.text) })),
                history,
                drafts: {}
            };
        });

    return normalizeData({ streaks });
}

function isPlainObject(value) {
    return value !== null && typeof value === "object" && !Array.isArray(value);
}
