import { type Domanda } from "../lib/quiz";
import { useState } from "react";
import { mescolaOpzioni } from '../lib/quiz'
import { mescola } from '../lib/mescola'

interface Props {
    domande: Domanda[];
}

// Scelte possibili per il numero di domande
const SCELTE = [10, 15, 20, 25, 30, 40, 50, 60];

export default function Simulazione ( {domande}: Props){
    const [numeroDomande, setNumeroDomande] = useState(20);
    const [minuti, setMinuti] = useState(20);
    const [prova, setProva] = useState<Domanda[] | null>(null); 

    const scelteValide = SCELTE.filter((n) => n <= domande.length);

    function cambiaNumero(n: number) {
        setNumeroDomande(n);
        setMinuti(n);
    }

    function estraiDomande(){
        setProva(mescola(domande).slice(0,numeroDomande).map(mescolaOpzioni));
    }

    if(prova){
        return (
            <div>
                <h2>Numero domande estratte {prova.length}</h2>
                <h5>{prova[0].testo}</h5>
            </div>
        );
    }

    return (
        <div>
            <h2>Prepara la simulazione</h2>

            <label>
                Numero di domande{' '}
                <select
                    value={numeroDomande}
                    onChange={(e) => cambiaNumero(Number(e.target.value))}
                >
                    {scelteValide.map((n) => (
                        <option key={n} value={n}>{n}</option>
                    ))}
                </select>
            </label>

            <label>
                Minuti{' '}
                <input
                    type="number"
                    min={1}
                    value={minuti}
                    onChange={(e) => setMinuti(Number(e.target.value))}
                />
            </label>

            <p>Tempo consigliato: {numeroDomande} minuti. Domande disponibili: {domande.length}.</p>

            <button type="button" onClick={() => estraiDomande()}>Inizia</button>
        </div>
    );
}

