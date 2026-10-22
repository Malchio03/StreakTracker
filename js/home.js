import { MemoryManager, Streak } from './my_objects.js';

const max_streaks = 256;
let streaks_array = [];

async function first_load() {
  try {
    let streaks_array = [];
    for(let i=0; i<max_streaks; i++)
    {
        let new_streak = new Streak(i, "empty", "grey");
        new_streak.isFree = true;
        streaks_array[i] = new_streak;
    }
    await MemoryManager.save("streaks_array", streaks_array);
    console.log('Dati salvati con successo');
    return streaks_array;
  } catch (err) {
    console.error('Errore nel salvataggio:', err);
  }
}

const streak_wrapper = document.getElementById("streak_wrapper");
function showStreaks()
{
  while (streak_wrapper.hasChildNodes()) { //TODO: optimize...
    streak_wrapper.removeChild(streak_wrapper.firstChild);
  }
  for(let i=0; i<max_streaks; i++)
  {
      if(!streaks_array[i].isFree)
      {
        const streak_window = document.createElement("div");
        streak_window.innerHTML = streaks_array[i].name;
        streak_window.style.backgroundColor = streaks_array[i].colour;
        streak_wrapper.appendChild(streak_window);
      }
  }
}

function addStreak(name, colour) {
  let res = false
  for(let i=0; i<max_streaks; i++)
  {
      if(streaks_array[i].isFree)
      {
          let new_streak = new Streak(i, name, colour);
          streaks_array[i] = new_streak;
          res = true;
          break;
      }
  }

  if(!res)
      return;

  MemoryManager.save("streaks_array", streaks_array);
  showStreaks();
}

async function setupPage() {
    // 1. Carica i dati salvati
    streaks_array = await MemoryManager.load("streaks_array");
    
    // 2. Se nessun dato, inizializza da zero
    if (!streaks_array || streaks_array.length === 0) {
        streaks_array =  await first_load();
        addStreak("Study Example", "green");
    }
    
    // 3. Mostra la pagina
    showStreaks();
}

setupPage();

const addBtn = document.getElementById('add-streak-btn');
const modal = document.getElementById('add-streak-modal');
const closeBtn = document.getElementById('modal-close');
const cancelBtn = document.getElementById('modal-cancel');
const nameInput = document.getElementById('new-streak-name');
const colourInput = document.getElementById('new-streak-colour');
const colourHexPreview = document.getElementById('colour-hex-preview');

colourInput.addEventListener('input', () => {
  colourHexPreview.textContent = colourInput.value.toUpperCase();
});

function openModal() {
  modal.classList.add('open');
  modal.setAttribute('aria-hidden', 'false');
  document.getElementById('new-streak-name').focus();
}

function closeModal() {
  modal.classList.remove('open');
  modal.setAttribute('aria-hidden', 'true');
}

addBtn.addEventListener('click', openModal);
closeBtn.addEventListener('click', closeModal);
cancelBtn.addEventListener('click', closeModal);

modal.addEventListener('click', (e) => {
  if (e.target === modal) closeModal();
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && modal.classList.contains('open')) closeModal();
});

document.getElementById('modal-confirm').addEventListener('click', () => {
  closeModal();
  let name = nameInput.value;
  let colour = colourInput.value;
  addStreak(name, colour);
  nameInput.value = "";
});