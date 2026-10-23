const STORAGE_KEY = "theme";
const META_COLOURS = { dark: "#0d1117", light: "#ffffff" };

const SUN = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/></svg>';
const MOON = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>';

function currentTheme() {
    return document.documentElement.dataset.theme === "light" ? "light" : "dark";
}

function applyTheme(theme, button) {
    document.documentElement.dataset.theme = theme;
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", META_COLOURS[theme]);
    // L'icona mostra il tema a cui si passa, non quello attuale.
    const next = theme === "dark" ? "Giorno" : "Notte";
    button.innerHTML = theme === "dark" ? SUN : MOON;
    button.setAttribute("aria-label", `Passa alla modalità ${next}`);
    button.title = `Modalità ${next}`;
}

export function setupThemeToggle() {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "theme-toggle";
    applyTheme(currentTheme(), button);

    button.addEventListener("click", () => {
        const theme = currentTheme() === "dark" ? "light" : "dark";
        applyTheme(theme, button);
        try { localStorage.setItem(STORAGE_KEY, theme); } catch { /* storage non disponibile: il tema vale solo per questa pagina */ }
    });

    document.body.appendChild(button);
}
