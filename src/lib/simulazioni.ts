// Esito dell'ultima simulazione consegnata.
// Si salvano solo gli id delle domande sbagliate (o senza risposta).
// A quale argomento appartengono lo ricava la home, come per le flashcard.
// La percentuale non si salva perché si ricava da corrette e totale.
export interface EsitoSimulazione {
    data: number;          // momento della consegna (Date.now())
    totale: number;
    corrette: number;
    sbagliate: string[];
}

// Nome della voce in localStorage.
export const CHIAVE_SIMULAZIONE = 'az900-simulazione';

// Legge l'ultima simulazione salvata.
// Se non ce n'è nessuna, o il dato è rovinato, restituisce null.
export function leggiSimulazione(): EsitoSimulazione | null {
    try {
        const testo = localStorage.getItem(CHIAVE_SIMULAZIONE);
        return testo ? JSON.parse(testo) : null;
    } catch {
        return null;
    }
}

// Salva l'esito, sovrascrivendo quello precedente.
// localStorage conserva solo stringhe, quindi serve JSON.stringify.
export function salvaSimulazione(esito: EsitoSimulazione): void {
    localStorage.setItem(CHIAVE_SIMULAZIONE, JSON.stringify(esito));
}