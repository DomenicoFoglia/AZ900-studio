// Restituisce una copia mescolata dell'array, senza toccare l'originale.
// Algoritmo di Fisher-Yates: parte dal fondo e scambia ogni elemento
// con uno a caso tra quelli non ancora sistemati.
// <T> vuol dire "funziona con array di qualunque tipo".
export function mescola<T>(array: T[]): T[]{
    const copia = [...array];
    for( let i = copia.length - 1; i > 0; i--){
        const j = Math.floor(Math.random() * ( i + 1));
        [copia[i], copia[j]] = [copia[j], copia[i]];
    }
    return copia;
}