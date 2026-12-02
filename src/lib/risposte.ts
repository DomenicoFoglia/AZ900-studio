// I due esiti possibili.
export type Esito = 'sapevo' | 'nonSapevo';

// Oggetto con gli id delle carte come chiavi, per esempio
// { "fc-012": "sapevo", "fc-013": "nonSapevo" }.
// Legato all'id e non alla posizione, resta valido anche se l'ordine cambia.
export type Risposte = Record<string, Esito>;

// Nome della voce in localStorage.
export const CHIAVE = 'az900-risposte';

// Legge le risposte salvate. localStorage conserva solo stringhe,
// quindi serve JSON.parse per riavere l'oggetto.
// Se non c'è niente, o il dato è rovinato, si riparte da un oggetto vuoto.
export function leggiRisposte(): Risposte {
    try {
        const testo = localStorage.getItem(CHIAVE);
        return testo ? JSON.parse(testo) : {};
    } catch {
        return {};
    }
}
