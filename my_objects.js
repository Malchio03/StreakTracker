export class MemoryManager {
    static async save(id, object) {
        try {
            // Non serve convertire con JSON.stringify!
            await localforage.setItem(id, object);
            console.log('Dati salvati con successo');
        } catch (err) {
            console.error('Errore nel salvataggio:', err);
        }
    }

    static async load(id) {
        try {
            let obj = await localforage.getItem(id);
            if (obj == null) {
            console.log('Nessun dato trovato');
            }
            console.log('dato trovato');
            return obj;
        } catch (err) {
            console.error('Errore nella lettura:', err);
        }
    }

    static async reset() {
         try {
            localforage.clear();
        } catch (err) {
            console.error('Errore durante il reset:', err);
        }
    }
}


export class Streak {
    constructor(id, name, colour) {
        this.isFree = false;
        this.id = id;
        this.name = name;
        this.colour = colour;
        this.todos = [];
        //TODO: expand
    }
}

export class Task { //TODO: keep? They're now called Todos
    constructor(name) {
        this.name = name;
    }
}