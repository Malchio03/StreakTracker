import { MemoryManager, Streak, Task } from './my_objects.js';

let streak;

function showStreakData() {
    document.getElementById("todo-list").innerHTML = streak.tasks.get(1);
}

const addTodoForm = document.getElementById('add-todo-form');
form.addEventListener('submit', (event) => {
    event.preventDefault();
    const formData = new FormData(form);

    let name = form.form.elements['task-name'].value;
    const newTask = new Task(name);
    streak.tasks.set(1, newTask);

    MemoryManager.save(streak.id, streak);
    showStreakData();
});

async function setupPage() {
    // 1. Carica i dati salvati
    let streaks_array = await MemoryManager.load("streaks_array");

    const params = new URLSearchParams(window.location.search);
    const streakId = params.get('streakId');
    
    if (streaks_array.length === 0) {
        console.error("Failed to load streaks_array");
    }

    streak = streaks_array[streakId]; // carichiamo la streak
    
    // 3. Mostra la pagina
    showStreakData();
}

setupPage();

//TODO: move and use
function getLastDates(days) {
  const dates = [];
  const today = new Date();
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    dates.push(d.toISOString().slice(0, 10));
  }
  return dates;
}

function renderGridInto(container, history, colour, days) {
  container.innerHTML = "";
  getLastDates(days).forEach(dateStr => {
    const cell = document.createElement("div");
    cell.classList.add("cell");
    if (history[dateStr]) {
      cell.style.backgroundColor = colour;
    } else {
      cell.classList.add("grey");
    }
    container.appendChild(cell);
  });
}