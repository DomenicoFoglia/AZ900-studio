import { useState, useEffect } from 'react';
import styles from './Flashcard.module.css';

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
    const percSapute = (sapute / mazzo.length) * 100;
    const percNonSapute = (nonSapute / mazzo.length) * 100;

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
        <div className={styles.flashcard}>
            {/* Posizione e conteggi */}
            <div className={styles.intestazione}>
                <span>Carta {indice + 1} di {mazzo.length}</span>
                <span>
                    <span className={styles.testoSapute}>{sapute} sapute</span>,{' '}
                    <span className={styles.testoNonSapute}>{nonSapute} non sapute</span>
                </span>
            </div>

            {/* Barra di avanzamento: la larghezza arriva da JavaScript */}
            <div className={styles.barra}>
                <div className={styles.barraSapute} style={{ width: `${percSapute}%` }} />
                <div className={styles.barraNonSapute} style={{ width: `${percNonSapute}%` }} />
            </div>

            <div className={styles.carta}>
                <p className={styles.etichetta}>Descrizione</p>
                <p className={styles.fronte}>{carta.fronte}</p>

                {girata && (
                    <div className={styles.retro}>
                        <p className={styles.termine}>{carta.retro}</p>
                        {carta.nota && <p className={styles.nota}>{carta.nota}</p>}
                    </div>
                )}

                {/* Due classi insieme: la base comune e la variante di colore */}
                {esito === 'sapevo' && <p className={`${styles.esito} ${styles.esitoSi}`}>La sapevi</p>}
                {esito === 'nonSapevo' && <p className={`${styles.esito} ${styles.esitoNo}`}>Non la sapevi</p>}
                {esito === undefined && <p className={`${styles.esito} ${styles.esitoNessuno}`}>Non ancora segnata</p>}
            </div>

            <div className={styles.risposte}>
                <button type="button" className={styles.nonSapevo} onClick={() => segna('nonSapevo')}>
                    Non la sapevo
                </button>
                <button type="button" className={styles.sapevo} onClick={() => segna('sapevo')}>
                    La sapevo
                </button>
            </div>

            {/* disabled ai bordi: niente indici fuori dall'array. */}
            <div className={styles.navigazione}>
                <button type="button" onClick={() => vaiA(indice - 1)} disabled={indice === 0}>
                    Precedente
                </button>
                <button type="button" onClick={() => setGirata(!girata)}>
                    {girata ? 'Nascondi' : 'Gira'}
                </button>
                <button type="button" onClick={() => vaiA(indice + 1)} disabled={indice === mazzo.length - 1}>
                    Successiva
                </button>
            </div>

            <div className={styles.strumenti}>
                <button type="button" onClick={() => vaiA(0)} disabled={indice === 0}>Ricomincia</button>
                <button type="button" onClick={() => mescolaMazzo()}>Mescola</button>
                <button type="button" onClick={() => soloNonSapute()} disabled={nonSapute === 0}>Solo non sapute</button>
                <button type="button" onClick={() => tutteLeCarte()}>Tutte le carte</button>
                <button type="button" onClick={() => azzeraRisposte()} disabled={segnate === 0}>Azzera risposte</button>
            </div>
        </div>
    );
}