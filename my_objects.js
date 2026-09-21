export class MemoryManager {
    static save(id, object) {
        try {
            // Non serve convertire con JSON.stringify!
            localforage.setItem(id, object);
            console.log('Dati salvati con successo');
        } catch (err) {
            console.error('Errore nel salvataggio:', err);
        }
    }

    static load(id) {
        try {
            let obj = localforage.getItem(id);
            if (obj == null) {
            console.log('Nessun dato trovato');
            }
            console.log('dato trovato');
            return obj;
        } catch (err) {
            console.error('Errore nella lettura:', err);
        }
    } 
}


export class Streak {
    constructor(id, name, colour) {
        this.isFree = false;
        this.id = id;
        this.name = name;
        this.colour = colour;
        //TODO: expand
    }
}