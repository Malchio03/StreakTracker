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
  for(let i=0; i<max_streaks; i++)
  {
      if(!streaks_array[i].isFree)
      {
        const streak_window = document.createElement("div");
        streak_window.innerHTML = streaks_array[i].name;
        streak_wrapper.appendChild(streak_window)
        break;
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