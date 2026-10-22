import { MemoryManager, Streak } from "./my_objects.js";

flatpickr("#date-selector", {
    locale: "it",           // Lingua italiana //TODO: rileva da sistema
    dateFormat: "Y-m-d",    // Formato standard per i dati
    defaultDate: "today",   // Imposta la data odierna di default
    disableMobile: true     // Forza l'uso del widget grafico anche su smartphone (evitando il popup nativo mobile)
});

let todos = [];
let nextId = 1;
let streaks_array;
let savedStreak;

// =========================
// ELEMENTI HTML
// =========================

const optionform = document.getElementById("add-todo-form");
const input = document.getElementById("new-todo-input");
const optionlist = document.getElementById("todo-list");
const tasklist = document.getElementById("todo-list-completed");
const confirmform = document.getElementById("confirm-task-form");


// =========================
// SALVATAGGIO
// =========================

async function saveTodos() {
    savedStreak.todos = todos;
    streaks_array[savedStreak.id] = savedStreak;
    MemoryManager.save("streaks_array", streaks_array);
}


// =========================
// AGGIUNTA TODO
// =========================

async function addTodo(text) {

    const trimmed = text.trim();

    // Non aggiungere task vuoti
    if (trimmed.length === 0) {
        return;
    }

    // Non aggiungere duplicati
    if (
        todos.some(
            todo => todo.text.toLowerCase() === trimmed.toLowerCase()
        )
    ) {
        alert("Questo task esiste già!");
        return;
    }

    const newTodo = {
        id: nextId++, //TODO: remove
        text: trimmed,
        done: false
    };

    todos.push(newTodo);

    await saveTodos();

    renderTodos();
}


// =========================
// RENDER DEI TODO
// =========================

function renderTodosOptions() {

    optionlist.innerHTML = "";

    todos.forEach(todo => {

        const li = document.createElement("li");


        // =========================
        // CHECKBOX
        // =========================

        const checkbox = document.createElement("input");

        checkbox.type = "checkbox";
        checkbox.checked = todo.done;
        checkbox.value = todo.text;


        // =========================
        // TESTO
        // =========================

        const label = document.createElement("span");

        label.textContent = todo.text;

        if (todo.done) {
            label.style.textDecoration = "line-through";
        }


        // =========================
        // CAMBIO CHECKBOX
        // =========================

        checkbox.addEventListener("change", async () => {

            todo.done = checkbox.checked;

            if (todo.done) {
                label.style.textDecoration = "line-through";
            } else {
                label.style.textDecoration = "none";
            }

            await saveTodos();
        });


        // =========================
        // BOTTONE ELIMINA
        // =========================

        const deleteButton = document.createElement("button");

        deleteButton.textContent = "Elimina";

        deleteButton.addEventListener("click", async () => {

          //TODO: aggiungere prompt di conferma

            todos = todos.filter(
                t => t.id !== todo.id
            );

            await saveTodos();

            renderTodos();
        });


        // =========================
        // BOTTONE MODIFICA
        // =========================

        const editButton = document.createElement("button");

        editButton.textContent = "Modifica";

        editButton.addEventListener("click", async () => {

            const newText = prompt( //TODO: fare un pop up migliore
                "Modifica il task:",
                todo.text
            );

            // L'utente ha premuto Annulla
            if (newText === null) {
                return;
            }

            const trimmed = newText.trim();

            // Non permettere task vuoti
            if (trimmed.length === 0) {
                return;
            }

            // Controlla duplicati
            if (
                todos.some(
                    t =>
                        t.id !== todo.id &&
                        t.text.toLowerCase() === trimmed.toLowerCase()
                )
            ) {
                alert("Questo task esiste già!");
                return;
            }

            todo.text = trimmed;

            await saveTodos();

            renderTodos();
        });


        // =========================
        // AGGIUNTA ELEMENTI ALLA LI
        // =========================

        li.appendChild(checkbox);
        li.appendChild(label);
        li.appendChild(deleteButton);
        li.appendChild(editButton);

        optionlist.appendChild(li);
    });
}

function renderTodos() {

    tasklist.innerHTML = "";

    todos.forEach(todo => {

        const li = document.createElement("li");


        // =========================
        // CHECKBOX
        // =========================

        const checkbox = document.createElement("input");

        checkbox.type = "checkbox";
        checkbox.checked = todo.done;
        checkbox.value = todo.text;


        // =========================
        // TESTO
        // =========================

        const label = document.createElement("span");

        label.textContent = todo.text;

        if (todo.done) {
            label.style.textDecoration = "line-through";
        }


        // =========================
        // CAMBIO CHECKBOX
        // =========================

        checkbox.addEventListener("change", async () => {

            todo.done = checkbox.checked;

            if (todo.done) {
                label.style.textDecoration = "line-through";
            } else {
                label.style.textDecoration = "none";
            }

            await saveTodos();
        });


        // =========================
        // AGGIUNTA ELEMENTI ALLA LI
        // =========================

        li.appendChild(checkbox);
        li.appendChild(label);

        tasklist.appendChild(li);
    });
}

// =========================
// SUBMIT FORM
// =========================

optionform.addEventListener("submit", async (event) => {

    event.preventDefault();

    await addTodo(input.value);

    input.value = "";
});

confirmform.addEventListener("submit", async (event) => {

    event.preventDefault();

    const date = document.getElementById("date-selector").value;
    // Seleziona tutti i checkbox spuntati all'interno del form
    const checkedBoxes = confirmform.querySelectorAll('input[type="checkbox"]:checked');
    // Trasforma la NodeList in un array con i loro valori
    const checkboxes = Array.from(checkedBoxes).map(cb => cb.value);

    alert(checkboxes.toString()) //TODO: debug: remove
    //savedStreak.commit(date, checkboxes); TODO: testare funzioni
    saveTodos(); //TODO: modificare da qui: salvare i commit come stringhe
});

// =========================
// CARICAMENTO TODO
// =========================

async function loadTodos() {

    // 1. Carica i dati salvati
    streaks_array = await MemoryManager.load("streaks_array");

    const params = new URLSearchParams(window.location.search);
    const streakId = params.get('streakId');
    
    if (streaks_array.length === 0) {
        console.error("Failed to load streaks_array");
    }

    savedStreak = streaks_array[streakId]; // carichiamo la streak

    if (savedStreak) {

        todos = savedStreak.todos;

        if (todos.length > 0) {

            nextId =
                Math.max(
                    ...todos.map(todo => todo.id)
                ) + 1;
        }
    }

    renderTodosOptions();
    renderTodos();
}

// =========================
// AVVIO APPLICAZIONE
// =========================

loadTodos();