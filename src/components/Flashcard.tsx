import { useState, useEffect } from 'react';

// Forma di una carta passata dalla pagina .astro.
// Contiene solo campi semplici perché le props vengono serializzate nell'HTML.
export interface Carta {
    id: string;
    fronte: string;
    retro: string;
    nota: string | null;
}

interface Props {
    carte: Carta[];
}

// I due esiti possibili.
type Esito = 'sapevo' | 'nonSapevo';

// Oggetto con gli id delle carte come chiavi, per esempio
// { "fc-012": "sapevo", "fc-013": "nonSapevo" }.
// Legato all'id e non alla posizione, resta valido anche se l'ordine cambia.
type Risposte = Record<string, Esito>;

// Nome della voce in localStorage.
const CHIAVE = 'az900-risposte';

// Legge le risposte salvate. localStorage conserva solo stringhe,
// quindi serve JSON.parse per riavere l'oggetto.
// Se non c'è niente, o il dato è rovinato, si riparte da un oggetto vuoto.
function leggiRisposte(): Risposte {
    try {
        const testo = localStorage.getItem(CHIAVE);
        return testo ? JSON.parse(testo) : {};
    } catch {
        return {};
    }
}

// Restituisce una copia mescolata dell'array, senza toccare l'originale.
// Algoritmo di Fisher-Yates: parte dal fondo e scambia ogni elemento
// con uno a caso tra quelli non ancora sistemati.
// <T> vuol dire "funziona con array di qualunque tipo".
function mescola<T>(array: T[]): T[]{
    const copia = [...array];
    for( let i = copia.length - 1; i > 0; i--){
        const j = Math.floor(Math.random() * ( i + 1));
        [copia[i], copia[j]] = [copia[j], copia[i]];
    }
    return copia;
}

export default function Flashcard({ carte }: Props) {
    const [indice, setIndice] = useState(0);
    const [girata, setGirata] = useState(false);
    const [risposte, setRisposte] = useState<Risposte>({});
    const [mazzo, setMazzo] = useState(carte);

    useEffect(() => {
        setRisposte(leggiRisposte());
    }, []);

    // argomento senza carte
    if (mazzo.length === 0) {
        return <p>Nessuna flashcard per questo argomento</p>;
    }

    const carta = mazzo[indice];
    const esito = risposte[carta.id];
    const sapute = mazzo.filter((c) => risposte[c.id] === 'sapevo').length;
    const nonSapute = mazzo.filter((c) => risposte[c.id] === 'nonSapevo').length;
    const segnate = mazzo.filter((c) => risposte[c.id] !== undefined).length;

    // Segna la carta corrente. Non si modifica l'oggetto esistente:
    // se ne crea uno nuovo, altrimenti React non si accorge del cambiamento.
    // ...risposte copia tutto, [carta.id] sovrascrive solo questa carta.
    function segna(nuovoEsito: Esito) {
        const nuove = { ...risposte, [carta.id]: nuovoEsito };
        setRisposte(nuove);
        localStorage.setItem(CHIAVE, JSON.stringify(nuove));
    }

    function vaiA(nuovoIndice: number) {
        setIndice(nuovoIndice);
        setGirata(false);
    }

    function mescolaMazzo(){
        setMazzo(mescola(mazzo));
        vaiA(0);
    }

    function soloNonSapute(){
        setMazzo(carte.filter((c) => risposte[c.id] === 'nonSapevo'));
        vaiA(0);
    }

    function tutteLeCarte(){
        setMazzo(carte);
        vaiA(0);
    }

    function azzeraRisposte(){
        const copiaRisposte = { ...risposte };
        for(let i = 0; i < carte.length; i++){
            delete copiaRisposte[carte[i].id];
        }
        setRisposte(copiaRisposte);
        localStorage.setItem(CHIAVE, JSON.stringify(copiaRisposte));
    }

    return (
        <div>
            <p>Carta {indice + 1} di {mazzo.length}</p>
            <p>Sapute: {sapute} su {mazzo.length}</p>
            <p>Non Sapute: {nonSapute} su {mazzo.length}</p>
            <div>
                <p>{carta.fronte}</p>
                {girata && (
                    <p>
                        <strong>{carta.retro}</strong>
                        {carta.nota && <small> ({carta.nota})</small>}
                    </p>
                )}

                {/* Ogni riga compare solo se il suo confronto è vero. */}
                <p>
                    {esito === 'sapevo' && 'La sapevi'}
                    {esito === 'nonSapevo' && 'Non la sapevi'}
                    {esito === undefined && 'Non ancora segnata'}
                </p>
                <button type="button" onClick={() => segna('sapevo')}>La sapevo</button>
                <button type="button" onClick={() => segna('nonSapevo')}>Non la sapevo</button>
            </div>

            <button type="button" onClick={() => setGirata(!girata)}>
                {girata ? 'Nascondi' : 'Gira'}
            </button>

            {/* disabled ai bordi: niente indici fuori dall'array. */}
            <button type="button" onClick={() => vaiA(indice - 1)} disabled={indice === 0}>
                Precedente
            </button>
            <button type="button" onClick={() => vaiA(indice + 1)} disabled={indice === mazzo.length - 1}>
                Successiva
            </button>
            <button type="button" onClick={() => vaiA(0)} disabled={indice === 0}>
                Ricomincia
            </button>
            <button type="button" onClick={() => mescolaMazzo()}>
                Mescola
            </button>
            <button type="button" onClick={() => soloNonSapute()} disabled={nonSapute === 0}>
                Visualizza non sapute
            </button>
            <button type="button" onClick={() => tutteLeCarte()}>
                Ripristina carte originali
            </button>
            <button type="button" onClick={() => azzeraRisposte()} disabled={segnate === 0}>
                Azzera risposte
            </button>
        </div>
    );
}