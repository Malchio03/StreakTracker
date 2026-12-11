import { loadData, saveData } from "./storage.js";
import {
    createStreak,
    cleanText,
    commitDates,
    currentStreak,
    bestStreak,
    aggregateByDate,
    getDoneIds,
    isPartialCommit,
    commitLevel
} from "./model.js";
import { renderHeatmap, renderLegend } from "./heatmap.js";
import { todayKey, formatKey } from "./dates.js";
import { el, showFatal, plural } from "./ui.js";
import { setupThemeToggle } from "./theme.js";

// Colore della griglia generale: è il "push su qualsiasi streak",
// quindi resta neutro rispetto ai colori delle singole streak.
const OVERVIEW_COLOUR = "#3fb950";

// Colori proposti nel popup (palette ben distinguibile su sfondo scuro).
const PRESET_COLOURS = ["#3fb950", "#a371f7", "#e3b341", "#58a6ff", "#f778ba", "#f0883e"];

const $ = id => document.getElementById(id);
const els = {
    globalCount: $("global-streak"),
    globalBest: $("global-best"),
    overviewGrid: $("overview-grid"),
    overviewCaption: $("overview-caption"),
    overviewLegend: $("overview-legend"),
    streakList: $("streak-list"),
    addBtn: $("add-streak-btn"),
    modal: $("add-streak-modal"),
    form: $("add-streak-form"),
    closeBtn: $("modal-close"),
    cancelBtn: $("modal-cancel"),
    nameInput: $("new-streak-name"),
    colourInput: $("new-streak-colour"),
    colourHex: $("colour-hex-preview"),
    presets: $("colour-presets"),
    modalError: $("modal-error")
};

let data = null;
let selectedOverviewKey = null;

// =========================
// RENDER
// =========================

function render() {
    renderSummary();       // Aggiorna il riepilogo generale: streak corrente e record
    renderOverview();     // Costruisce la griglia generale con i commit di tutte le streak
    renderStreakList();  // Mostra le singole streak create dall'utente
}

function renderSummary() {
    const allDates = new Set(aggregateByDate(data.streaks).keys());
    els.globalCount.textContent = currentStreak(allDates);
    els.globalBest.textContent = `Record: ${plural(bestStreak(allDates), "giorno", "giorni")}`;
}

function renderOverview() {
    const byDate = aggregateByDate(data.streaks);    // contiene le streak raggruppate per data
    const total = data.streaks.length;              // total contiene il numero totale di streak create

    renderHeatmap(els.overviewGrid, {
        weeks: 52,
        colour: OVERVIEW_COLOUR,
        selectedKey: selectedOverviewKey,
        getDay: key => {
            const pushed = byDate.get(key) ?? [];
            // Intensità = quota delle tue streak con commit quel giorno.
            // Con 4 streak: 1 → livello 1, 2 → livello 2, ..., tutte → 4.
            const level = pushed.length === 0 ? 0 : Math.max(1, Math.ceil((pushed.length / total) * 4));
            return { level, title: describeDay(key, pushed) };
        },
        onSelect: key => {
            selectedOverviewKey = key;
            els.overviewCaption.textContent = describeDay(key, byDate.get(key) ?? []);
            renderOverview();
        }
    });
}

function describeDay(key, pushed) {
    const date = formatKey(key, { weekday: "long", day: "numeric", month: "long" });
    if (pushed.length === 0) return `${date}: nessun commit`;
    return `${date}: ${pushed.map(s => s.name).join(", ")}`;
}

// Questa funzione si occupa di mostrare le singole streak nella homepage
function renderStreakList() {
    els.streakList.replaceChildren();       // rimuove tutti i figli dell'elemento HTML

    // Caso 1: nessuna streak

    if (data.streaks.length === 0) {
        const empty = el("div", "empty-state");
        empty.appendChild(el("p", null, "Non hai ancora nessuna streak. Creane una per ogni abitudine che vuoi tenere: studio, palestra, lettura…"));
        const cta = el("button", "btn-primary", "Crea la prima streak");
        cta.type = "button";
        cta.addEventListener("click", openModal);
        empty.appendChild(cta);
        els.streakList.appendChild(empty);
        return;
    }

    // Caso 2: esistono delle streak

    const today = todayKey();

    for (const streak of data.streaks) {
        const card = el("a", "streak-card");
        card.href = `streak.html?id=${encodeURIComponent(streak.id)}`;
        card.style.setProperty("--streak-colour", streak.colour);

        const head = el("div", "streak-card-head");
        head.appendChild(el("span", "streak-card-name", streak.name));
        const count = currentStreak(commitDates(streak));
        head.appendChild(el("span", "streak-card-count", plural(count, "giorno", "giorni")));

        const status = el("p", "streak-card-status");
        const todayEntry = streak.history[today];
        if (todayEntry) {
            status.textContent = isPartialCommit(todayEntry)
                ? `Commit di oggi parziale (${todayEntry.completed.length} di ${todayEntry.total})`
                : "Commit di oggi fatto";
            status.classList.add("done");
        } else if (streak.tasks.length === 0) {
            status.textContent = "Nessun task: aprila per aggiungerne";
        } else {
            status.textContent = `Oggi: ${getDoneIds(streak, today).length} di ${streak.tasks.length} task`;
        }

        const mini = el("div", "streak-card-grid");
        renderHeatmap(mini, {
            weeks: 16,
            colour: streak.colour,
            compact: true,
            getDay: key => ({
                level: commitLevel(streak.history[key]),
                title: formatKey(key)
            })
        });

        card.append(head, status, mini);
        els.streakList.appendChild(card);
    }
}

// =========================
// POPUP NUOVA STREAK
// =========================

function setColour(hex) {
    els.colourInput.value = hex;
    els.colourHex.textContent = hex.toUpperCase();
    for (const swatch of els.presets.children) {
        swatch.setAttribute("aria-pressed", String(swatch.dataset.colour === hex.toLowerCase()));
    }
}

// Questa funzione genera dinamicamente i pulsanti colorati del popup
function buildPresets() {
    for (const colour of PRESET_COLOURS) {
        const swatch = el("button", "swatch");
        swatch.type = "button";
        swatch.dataset.colour = colour;
        swatch.style.backgroundColor = colour;
        swatch.setAttribute("aria-label", `Colore ${colour}`);
        swatch.addEventListener("click", () => setColour(colour));
        els.presets.appendChild(swatch);
    }
}

// Serve ad aprire il popup che permette all'utente di creare una nuova streak
function openModal() {
    if (!data) return;
    els.form.reset();
    els.modalError.textContent = "";
    // Ogni nuova streak parte con un colore diverso dalle precedenti.
    setColour(PRESET_COLOURS[data.streaks.length % PRESET_COLOURS.length]);
    els.modal.classList.add("open");
    els.modal.setAttribute("aria-hidden", "false");
    setTimeout(() => els.nameInput.focus(), 50);
}

function closeModal() {
    els.modal.classList.remove("open");
    els.modal.setAttribute("aria-hidden", "true");
    els.addBtn.focus();
}

els.colourInput.addEventListener("input", () => setColour(els.colourInput.value));
els.addBtn.addEventListener("click", openModal);
els.closeBtn.addEventListener("click", closeModal);
els.cancelBtn.addEventListener("click", closeModal);
els.modal.addEventListener("click", e => {
    if (e.target === els.modal) closeModal();
});
document.addEventListener("keydown", e => {
    if (e.key === "Escape" && els.modal.classList.contains("open")) closeModal();
});

// Il popup è un <form>: Invio dalla tastiera crea la streak.
els.form.addEventListener("submit", async event => {
    event.preventDefault();

    const name = cleanText(els.nameInput.value);
    if (!name) {
        els.modalError.textContent = "Dai un nome alla streak.";
        els.nameInput.focus();
        return;
    }
    if (data.streaks.some(s => s.name.toLowerCase() === name.toLowerCase())) {
        els.modalError.textContent = "Hai già una streak con questo nome.";
        els.nameInput.focus();
        return;
    }

    const streak = createStreak(name, els.colourInput.value);
    data.streaks.push(streak);

    try {
        await saveData(data);
    } catch (err) {
        console.error("Salvataggio fallito:", err);
        data.streaks.pop();
        els.modalError.textContent = "Salvataggio non riuscito. Riprova.";
        return;
    }

    // Una streak nuova non ha task: la apriamo subito per aggiungerli.
    location.href = `streak.html?id=${encodeURIComponent(streak.id)}`;
});

// =========================
// AVVIO
// =========================

async function init() {
    buildPresets();
    renderLegend(els.overviewLegend, OVERVIEW_COLOUR, ["Meno", 0, 1, 2, 3, 4, "Più"]);

    try {
        data = await loadData();
    } catch (err) {
        console.error("Lettura dati fallita:", err);
        showFatal("Non riesco a leggere i dati salvati. Ricarica la pagina: i tuoi dati non sono stati modificati.");
        els.addBtn.disabled = true;
        return;
    }

    render();
}

setupThemeToggle();
init();
