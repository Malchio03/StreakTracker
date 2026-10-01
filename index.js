import { MemoryManager, Streak } from "./my_objects.js";

let todos = [];
let nextId = 1;
let streaks_array;
let savedStreak;

// =========================
// ELEMENTI HTML
// =========================

const form = document.getElementById("add-todo-form");
const input = document.getElementById("new-todo-input");
const list = document.getElementById("todo-list");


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
        id: nextId++,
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

function renderTodos() {

    list.innerHTML = "";

    todos.forEach(todo => {

        const li = document.createElement("li");


        // =========================
        // CHECKBOX
        // =========================

        const checkbox = document.createElement("input");

        checkbox.type = "checkbox";
        checkbox.checked = todo.done;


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

        list.appendChild(li);
    });
}


// =========================
// SUBMIT FORM
// =========================

form.addEventListener("submit", async (event) => {

    event.preventDefault();

    await addTodo(input.value);

    input.value = "";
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

    renderTodos();
}


// =========================
// AVVIO APPLICAZIONE
// =========================

loadTodos();