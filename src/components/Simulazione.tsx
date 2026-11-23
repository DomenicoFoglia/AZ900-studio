import { type Domanda } from "../lib/quiz";
import { useState } from "react";

interface Props {
    domande: Domanda[];
}

// Scelte possibili per il numero di domande
const SCELTE = [10, 15, 20, 25, 30, 40, 50, 60];

export default function Simulazione ( {domande}: Props){
    const [numeroDomande, setNumeroDomande] = useState(20);
    const [minuti, setMinuti] = useState(20);

    const scelteValide = SCELTE.filter((n) => n <= domande.length);

    function cambiaNumero(n: number) {
        setNumeroDomande(n);
        setMinuti(n);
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

            <button type="button">Inizia</button>
        </div>
    );
}

