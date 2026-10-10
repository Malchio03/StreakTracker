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
        this.heatmap = new Map(); // [date: todos]
        //TODO: expand
    }

    async commit(date, todos) {
        this.heatmap.set(date, todos)
    }
}