import { toKey, todayKey, startOfWeek, addDays, LOCALE } from "./dates.js";
import { el } from "./ui.js";

const WEEKDAY_LABELS = ["Lun", "", "Mer", "", "Ven", "", ""];

export function renderHeatmap(container, {
    weeks,
    colour,
    getDay,
    onSelect = null,
    selectedKey = null,
    compact = false
}) {
    // Se la griglia esiste già, conserviamo lo scroll orizzontale
    // (altrimenti cliccare un giorno vecchio farebbe "saltare" la vista).
    const previous = container.querySelector(".heatmap-scroll");
    const previousScroll = previous ? previous.scrollLeft : null;

    const today = todayKey();
    const firstMonday = startOfWeek(addDays(new Date(), -(weeks - 1) * 7));

    const scroller = el("div", "heatmap-scroll");
    const wrapper = el("div", compact ? "heatmap compact" : "heatmap");
    wrapper.style.setProperty("--weeks", weeks);

    const grid = el("div", "heatmap-grid");
    grid.style.setProperty("--cell-colour", colour);

    const months = el("div", "heatmap-months");

    for (let w = 0; w < weeks; w++) {
        const monday = addDays(firstMonday, w * 7);
        const sunday = addDays(monday, 6);

        // Etichetta del mese sulla colonna che contiene il giorno 1.
        if (!compact && sunday.getDate() <= 7) {
            const label = el("span", null, sunday.toLocaleDateString(LOCALE, { month: "short" }));
            label.style.gridColumn = String(w + 1);
            months.appendChild(label);
        }

        for (let d = 0; d < 7; d++) {
            const key = toKey(addDays(monday, d));
            const cell = el("div", "cell");

            if (key > today) {
                cell.classList.add("future"); // occupa spazio ma è invisibile
            } else {
                const { level, title } = getDay(key);
                cell.dataset.level = String(level);
                cell.dataset.key = key;
                cell.title = title;
                if (key === selectedKey) cell.classList.add("selected");
                if (key === today) cell.classList.add("today");
            }
            grid.appendChild(cell);
        }
    }

    if (!compact) {
        const weekdays = el("div", "heatmap-weekdays");
        WEEKDAY_LABELS.forEach(text => weekdays.appendChild(el("span", null, text)));
        wrapper.append(months, weekdays);
    }
    wrapper.appendChild(grid);

    // Un solo listener per tutta la griglia (event delegation) invece
    // di uno per cella: con 52 settimane sono 364 listener risparmiati.
    if (onSelect) {
        grid.classList.add("selectable");
        grid.addEventListener("click", event => {
            const cell = event.target.closest(".cell[data-key]");
            if (cell) onSelect(cell.dataset.key);
        });
    }

    scroller.appendChild(wrapper);
    container.replaceChildren(scroller);

    // Di default mostriamo la parte più recente (a destra), come GitHub.
    scroller.scrollLeft = previousScroll ?? scroller.scrollWidth;
}

// Legenda. `items` è un array di numeri (= cella di quel livello)
// e stringhe (= testo), es. ["Meno", 0, 1, 2, 3, 4, "Più"].
export function renderLegend(container, colour, items) {
    container.replaceChildren();
    container.style.setProperty("--cell-colour", colour);
    for (const item of items) {
        if (typeof item === "number") {
            const cell = el("span", "cell");
            cell.dataset.level = String(item);
            container.appendChild(cell);
        } else {
            container.appendChild(el("span", null, item));
        }
    }
}
