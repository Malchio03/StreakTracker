const STORAGE_KEY = "studyStreakData";

function getCurrentDate() {
  return new Date().toISOString().slice(0, 10);
}

function loadData() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (raw) return JSON.parse(raw);
  return {
    streak: 0,
    lastConfirmedDate: null,
    history: {},      // { "2026-09-18": true }
    todos: [],         // { id, text, done }
    todosDate: getCurrentDate() // data a cui appartiene lo stato "done" corrente
  };
}

function saveData(data) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

let data = loadData();

// Se è cambiato il giorno rispetto all'ultima visita, resetta i done
if (data.todosDate !== getCurrentDate()) {
  data.todos.forEach(t => (t.done = false));
  data.todosDate = getCurrentDate();
  saveData(data);
}

const todoListEl = document.getElementById("todo-list");
const addForm = document.getElementById("add-todo-form");
const newTodoInput = document.getElementById("new-todo-input");
const confirmBtn = document.getElementById("confirm-btn");
const statusMsg = document.getElementById("status-msg");
const streakCountEl = document.getElementById("streak-count");
const heatmapGrid = document.getElementById("heatmap-grid");
