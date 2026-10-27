// =============================================================
// streak.js — pagina della singola streak (sostituisce index.js)
// =============================================================

import { loadData, saveData } from "./storage.js";
import {
    addTask,
    renameTask,
    removeTask,
    getDoneIds,
    setTaskDone,
    canCommit,
    isFullDay,
    isPartialCommit,
    commitLevel,
    commitDay,
    uncommitDay,
    commitDates,
    currentStreak,
    bestStreak
} from "./model.js";

const PRESET_COLOURS = ["#3fb950", "#a371f7", "#e3b341", "#58a6ff", "#f778ba", "#f0883e"];
const HISTORY_LEGEND = ["Parziale", 1, 2, 3, 4, "Completo"];
import { renderHeatmap, renderLegend } from "./heatmap.js";
import { todayKey, toKey, formatKey, LOCALE } from "./dates.js";
import { el, readableTextColour, showFatal, plural } from "./ui.js";
import { setupThemeToggle } from "./theme.js";

const $ = id => document.getElementById(id);
const els = {
    name: $("streak-name"),
    count: $("streak-count"),
    best: $("streak-best"),
    content: $("streak-content"),
    dayForm: $("day-form"),
    dateInput: $("date-selector"),
    checklist: $("day-checklist"),
    dayStatus: $("day-status"),
    confirmBtn: $("confirm-btn"),
    undoBtn: $("undo-btn"),
    taskList: $("task-list"),
    addTaskForm: $("add-task-form"),
    taskInput: $("new-task-input"),
    taskError: $("task-error"),
    historyGrid: $("history-grid"),
    historyCaption: $("history-caption"),
    historyLegend: $("history-legend"),
    deleteBtn: $("delete-streak-btn"),
    colourDotBtn: $("colour-dot-btn"),
    colourPickerPopup: $("colour-picker-popup"),
    colourInput: $("streak-colour-input"),
    colourHex: $("streak-colour-hex"),
    colourPresets: $("streak-colour-presets")
};

let data = null;
let streak = null;
let picker = null;
let selectedDate = todayKey();
let editingTaskId = null;

async function persist() {
    try {
        await saveData(data);
        return true;
    } catch (err) {
        console.error("Salvataggio fallito:", err);
        alert("Non è stato possibile salvare le modifiche. Riprova.");
        return false;
    }
}

// =========================
// RENDER
// =========================

function renderAll() {
    renderHeader();
    renderDay();
    renderTasks();
    renderHistory();
}

function renderHeader() {
    const dates = commitDates(streak);
    els.name.textContent = streak.name;
    els.count.textContent = currentStreak(dates);
    els.best.textContent = `Record: ${plural(bestStreak(dates), "giorno", "giorni")}`;
}

// ---------- Sezione "Giornata" ----------

function renderDay() {
    const entry = streak.history[selectedDate];
    els.checklist.replaceChildren();

    if (entry) {
        // Giorno già confermato: mostriamo la "fotografia" salvata, in sola lettura.
        for (const text of entry.completed) {
            const li = el("li", "done");
            const row = el("label", "check-row");
            const box = el("input");
            box.type = "checkbox";
            box.checked = true;
            box.disabled = true;
            row.append(box, el("span", null, text));
            li.appendChild(row);
            els.checklist.appendChild(li);
        }
        els.confirmBtn.hidden = true;
        els.undoBtn.hidden = false;
        els.dayStatus.textContent = isPartialCommit(entry)
            ? `Commit parziale: ${entry.completed.length} di ${entry.total} task completati.`
            : `Commit fatto: ${plural(entry.completed.length, "task completato", "task completati")}.`;
        return;
    }

    els.confirmBtn.hidden = false;
    els.undoBtn.hidden = true;

    if (streak.tasks.length === 0) {
        els.checklist.appendChild(el("li", "empty", "Aggiungi almeno un task qui sotto per poter fare commit."));
    }

    const done = new Set(getDoneIds(streak, selectedDate));

    for (const task of streak.tasks) {
        const li = el("li");
        li.classList.toggle("done", done.has(task.id));

        // La <label> avvolge checkbox e testo: tutta la riga è cliccabile,
        // comodo soprattutto su smartphone.
        const row = el("label", "check-row");
        const box = el("input");
        box.type = "checkbox";
        box.checked = done.has(task.id);
        box.addEventListener("change", async () => {
            setTaskDone(streak, selectedDate, task.id, box.checked);
            li.classList.toggle("done", box.checked);
            updateCommitState();
            await persist(); // le spunte si salvano subito: chiudere l'app non le perde
        });

        row.append(box, el("span", null, task.text));
        li.appendChild(row);
        els.checklist.appendChild(li);
    }

    updateCommitState();
}

function updateCommitState() {
    const total = streak.tasks.length;
    const done = getDoneIds(streak, selectedDate).length;
    const ready = canCommit(streak, selectedDate);

    const full = isFullDay(streak, selectedDate);

    els.confirmBtn.disabled = !ready;
    els.confirmBtn.textContent = ready && !full
        ? `Conferma giornata parziale (${done} di ${total})`
        : "Conferma la giornata";

    if (total === 0) {
        els.dayStatus.textContent = "";
    } else if (full) {
        els.dayStatus.textContent = `${done} di ${total}: puoi confermare la giornata.`;
    } else if (ready) {
        els.dayStatus.textContent = `${done} di ${total} completati. Puoi già confermare: la streak continua, ma il giorno risulterà parziale.`;
    } else {
        els.dayStatus.textContent = `0 di ${total} completati. Spunta almeno un task per confermare.`;
    }
}

// ---------- Sezione "I tuoi task" ----------

function renderTasks() {
    els.taskList.replaceChildren();

    if (streak.tasks.length === 0) {
        els.taskList.appendChild(el("li", "empty", "Nessun task. Scrivine uno qui sotto, ad esempio «30 min di ripasso»."));
        return;
    }

    for (const task of streak.tasks) {
        els.taskList.appendChild(task.id === editingTaskId ? editRow(task) : viewRow(task));
    }
}

function viewRow(task) {
    const li = el("li");

    const editBtn = el("button", "btn-small", "Modifica");
    editBtn.type = "button";
    editBtn.addEventListener("click", () => {
        editingTaskId = task.id;
        showTaskError("");
        renderTasks();
        els.taskList.querySelector(".inline-edit")?.focus();
    });

    const deleteBtn = el("button", "btn-small btn-danger-text", "Elimina");
    deleteBtn.type = "button";
    deleteBtn.addEventListener("click", async () => {
        const ok = confirm(`Eliminare il task «${task.text}»?\nI giorni già confermati restano invariati.`);
        if (!ok) return;
        removeTask(streak, task.id);
        await persist();
        renderAll();
    });

    li.append(el("span", null, task.text), editBtn, deleteBtn);
    return li;
}

// Modifica "in linea" al posto del prompt() del browser.
function editRow(task) {
    const li = el("li", "editing");

    const input = el("input", "inline-edit");
    input.type = "text";
    input.value = task.text;
    input.maxLength = 80;
    input.setAttribute("aria-label", "Nuovo nome del task");

    const save = async () => {
        const result = renameTask(streak, task.id, input.value);
        if (!result.ok) {
            showTaskError(result.error);
            input.focus();
            return;
        }
        editingTaskId = null;
        showTaskError("");
        await persist();
        renderAll();
    };

    const cancel = () => {
        editingTaskId = null;
        showTaskError("");
        renderTasks();
    };

    input.addEventListener("keydown", e => {
        if (e.key === "Enter") { e.preventDefault(); save(); }
        if (e.key === "Escape") cancel();
    });

    const saveBtn = el("button", "btn-small btn-primary", "Salva");
    saveBtn.type = "button";
    saveBtn.addEventListener("click", save);

    const cancelBtn = el("button", "btn-small", "Annulla");
    cancelBtn.type = "button";
    cancelBtn.addEventListener("click", cancel);

    li.append(input, saveBtn, cancelBtn);
    return li;
}

function showTaskError(message) {
    els.taskError.textContent = message;
}

// ---------- Sezione "Cronologia" ----------

function renderHistory() {
    renderHeatmap(els.historyGrid, {
        weeks: 26,
        colour: streak.colour,
        selectedKey: selectedDate,
        getDay: key => {
            const entry = streak.history[key];
            let label = "nessun commit";
            if (entry) label = isPartialCommit(entry)
                ? `commit parziale (${entry.completed.length} di ${entry.total})`
                : "commit completo";
            return { level: commitLevel(entry), title: `${formatKey(key)}: ${label}` };
        },
        onSelect: key => selectDate(key, true)
    });

    const total = Object.keys(streak.history).length;
    els.historyCaption.textContent =
        `${plural(total, "giorno", "giorni")} con commit in totale. Tocca un giorno per aprirlo.`;
}

// =========================
// SELEZIONE DATA
// =========================

function selectDate(key, scrollToDay) {
    if (key > todayKey()) return;
    selectedDate = key;
    if (picker) picker.setDate(key, false); // false = non richiama onChange (evita loop)
    else els.dateInput.value = key;
    renderDay();
    renderHistory();
    if (scrollToDay) els.dayForm.scrollIntoView({ behavior: "smooth", block: "start" });
}

function setupDatePicker() {
    // Fallback: se flatpickr non si carica, usiamo il selettore nativo.
    if (typeof window.flatpickr !== "function") {
        els.dateInput.type = "date";
        els.dateInput.max = todayKey();
        els.dateInput.value = selectedDate;
        els.dateInput.addEventListener("change", () => {
            if (els.dateInput.value) selectDate(els.dateInput.value, false);
        });
        return;
    }

    // Stessa lingua dell'interfaccia; se la traduzione non è caricata si usa l'inglese.
    const lang = (LOCALE || navigator.language || "en").slice(0, 2).toLowerCase();

    picker = window.flatpickr(els.dateInput, {
        locale: window.flatpickr.l10ns[lang] ? lang : "default",
        dateFormat: "Y-m-d",          // valore interno, uguale alle chiavi dello storico
        altInput: true,               // ...ma all'utente mostriamo una data leggibile
        altFormat: "j F Y",
        altInputClass: "date-selector",
        defaultDate: selectedDate,
        maxDate: "today",             // niente commit nel futuro
        disableMobile: true,
        onChange: (_dates, dateStr) => {
            if (dateStr) selectDate(dateStr, false);
        },
        // Pallino colorato sui giorni con commit dentro il calendario.
        onDayCreate: (_dates, _str, _fp, dayElem) => {
            if (streak.history[toKey(dayElem.dateObj)]) dayElem.classList.add("has-commit");
        }
    });
}

// =========================
// EVENTI
// =========================

els.dayForm.addEventListener("submit", async event => {
    event.preventDefault();
    if (!commitDay(streak, selectedDate)) return;
    if (!(await persist())) return;
    renderAll();
    picker?.redraw();
    const kind = isPartialCommit(streak.history[selectedDate]) ? "Commit parziale fatto" : "Commit fatto";
    els.dayStatus.textContent = `${kind}. Streak attuale: ${plural(currentStreak(commitDates(streak)), "giorno", "giorni")}.`;
});

els.undoBtn.addEventListener("click", async () => {
    const ok = confirm(`Annullare il commit del ${formatKey(selectedDate)}?`);
    if (!ok) return;
    uncommitDay(streak, selectedDate);
    await persist();
    renderAll();
    picker?.redraw();
});

els.addTaskForm.addEventListener("submit", async event => {
    event.preventDefault();
    const result = addTask(streak, els.taskInput.value);
    if (!result.ok) {
        showTaskError(result.error);
        return;
    }
    showTaskError("");
    els.taskInput.value = "";
    await persist();
    renderAll();
    els.taskInput.focus();
});

els.deleteBtn.addEventListener("click", async () => {
    const ok = confirm(`Eliminare la streak «${streak.name}»?\nVerranno cancellati anche tutti i suoi commit. L'operazione non si può annullare.`);
    if (!ok) return;
    data.streaks = data.streaks.filter(s => s.id !== streak.id);
    if (await persist()) location.href = "index.html";
});

// =========================
// COLOR PICKER
// =========================

function setColourPickerValue(hex) {
    els.colourInput.value = hex;
    els.colourHex.textContent = hex.toUpperCase();
    for (const swatch of els.colourPresets.children) {
        swatch.setAttribute("aria-pressed", String(swatch.dataset.colour === hex.toLowerCase()));
    }
}

function applyColourVisual(hex) {
    streak.colour = hex;
    const root = document.documentElement.style;
    root.setProperty("--streak-colour", hex);
    root.setProperty("--streak-contrast", readableTextColour(hex));
    renderHistory();
    renderLegend(els.historyLegend, hex, HISTORY_LEGEND);
}

async function pickColour(hex, closeAfter = false) {
    applyColourVisual(hex);
    setColourPickerValue(hex);
    if (closeAfter) closeColourPicker();
    await persist();
}

function openColourPicker() {
    setColourPickerValue(streak.colour);
    els.colourPickerPopup.hidden = false;
}

function closeColourPicker() {
    els.colourPickerPopup.hidden = true;
}

function buildColourPresets() {
    for (const colour of PRESET_COLOURS) {
        const swatch = el("button", "swatch");
        swatch.type = "button";
        swatch.dataset.colour = colour;
        swatch.style.backgroundColor = colour;
        swatch.setAttribute("aria-label", `Colore ${colour}`);
        swatch.addEventListener("click", () => pickColour(colour, true));
        els.colourPresets.appendChild(swatch);
    }
}

function setupColourPicker() {
    buildColourPresets();

    els.colourDotBtn.addEventListener("click", e => {
        e.stopPropagation();
        if (!els.colourPickerPopup.hidden) closeColourPicker();
        else openColourPicker();
    });

    els.colourPickerPopup.addEventListener("click", e => e.stopPropagation());

    els.colourInput.addEventListener("input", () => {
        applyColourVisual(els.colourInput.value);
        setColourPickerValue(els.colourInput.value);
    });

    els.colourInput.addEventListener("change", async () => {
        await persist();
    });

    document.addEventListener("click", () => {
        if (!els.colourPickerPopup.hidden) closeColourPicker();
    });
}

// =========================
// AVVIO
// =========================

async function init() {
    try {
        data = await loadData();
    } catch (err) {
        console.error("Lettura dati fallita:", err);
        showFatal("Non riesco a leggere i dati salvati. Ricarica la pagina: i tuoi dati non sono stati modificati.");
        return;
    }

    const id = new URLSearchParams(location.search).get("id");
    streak = data.streaks.find(s => s.id === id);

    if (!streak) {
        showFatal("Questa streak non esiste più. Torna all'elenco e scegline un'altra.");
        return;
    }

    // Il colore della streak diventa l'accento di tutta la pagina.
    const root = document.documentElement.style;
    root.setProperty("--streak-colour", streak.colour);
    root.setProperty("--streak-contrast", readableTextColour(streak.colour));
    document.title = `${streak.name} – Study Streak`;

    els.content.hidden = false;
    renderLegend(els.historyLegend, streak.colour, HISTORY_LEGEND);
    setupColourPicker();
    setupDatePicker();
    renderAll();
}

setupThemeToggle();
init();
