export function toKey(date) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, "0");
    const d = String(date.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
}

export function todayKey() {
    return toKey(new Date());
}

export function fromKey(key) {
    const [y, m, d] = key.split("-").map(Number);
    return new Date(y, m - 1, d);
}

export function addDays(date, n) {
    const result = new Date(date);
    result.setDate(result.getDate() + n);
    return result;
}

export function shiftKey(key, n) {
    return toKey(addDays(fromKey(key), n));
}

// Lunedì della settimana che contiene `date` (settimana all'europea).
export function startOfWeek(date) {
    const result = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    const dayIndex = (result.getDay() + 6) % 7; // 0 = lunedì ... 6 = domenica
    result.setDate(result.getDate() - dayIndex);
    return result;
}

// Lingua delle date = lingua dell'interfaccia (attributo lang di <html>).
// Così testi e date non si mescolano ("Giorno: 15 October"): quando
// tradurrai l'app basterà cambiare lang="it" nelle pagine.
export const LOCALE = document.documentElement.lang || undefined;

export function formatKey(key, options = { day: "numeric", month: "short", year: "numeric" }) {
    return fromKey(key).toLocaleDateString(LOCALE, options);
}
