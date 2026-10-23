// Crea un elemento. Il testo viene sempre impostato con textContent
// (mai innerHTML) così un nome come "<img onerror=...>" viene
// mostrato come testo e non eseguito.
export function el(tag, className = null, text = null) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== null) node.textContent = text;
    return node;
}

// Restituisce un colore del testo leggibile sopra `hex`
// (testo scuro sui colori chiari come il giallo, bianco sugli altri).
export function readableTextColour(hex) {
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    return luminance > 0.6 ? "#0d1117" : "#ffffff";
}

export function showFatal(message) {
    const box = document.getElementById("fatal-msg");
    if (!box) return;
    box.textContent = message;
    box.hidden = false;
}

export function plural(n, singular, pluralForm) {
    return `${n} ${n === 1 ? singular : pluralForm}`;
}
