import { useState } from "react";

export interface Domanda {
    id: string;
    testo: string;
    opzioni: string[];
    indiceCorretto: number;
    spiegazione: string;
}

interface Props {
    domande: Domanda[];
}

export default function Quiz( { domande }: Props){
    const [indice, setIndice] = useState(0);
    const [risposte, setRisposte] = useState<Record<string, number>>({});

    const finito = indice === domande.length;

    function ricomincia(){
        setIndice(0);
        setRisposte({});
    }

    if(finito){
        const giuste = domande.filter( (d) => d.id in risposte && risposte[d.id] === d.indiceCorretto).length;
        return (
            <div>
                <h2>Quiz finito</h2>
                <p>Hai risposto correttamente a {giuste} domande su {domande.length}.</p>
                <button type="button" onClick={() => ricomincia()}>Ricomincia</button>
            </div>
        );
    }

    const domanda = domande[indice];
    const haRisposto = risposte[domanda.id] !== undefined;
    const giusta = risposte[domanda.id] === domanda.indiceCorretto;

    function rispondi(scelta: number){
        setRisposte({...risposte, [domanda.id]: scelta});
    }

    return (
        <div>
            <h2>{domanda.testo}</h2>
            <ul>
                {domanda.opzioni.map((opzione, i) => (
                    <li key={i}>
                        <label>
                            <input 
                                type="radio" 
                                name={domanda.id}
                                checked={risposte[domanda.id] === i}
                                onChange={() => rispondi(i)} 
                                disabled={haRisposto}/>
                            {opzione}
                        </label>
                    </li>
                ))}
            </ul>

            {haRisposto &&(
                <div>
                    <p>{giusta? 'Risposta giusta' : 'Risposta sbagliata'}</p>
                    {!giusta && (
                        <p>La risposta corretta era: {domanda.opzioni[domanda.indiceCorretto]}</p>
                    )}
                    <p>{domanda.spiegazione}</p>

                    <button onClick={ () => setIndice(indice + 1)}>
                        {indice === domande.length - 1? 'Vedi il risultato del quiz' : 'Successiva'}
                    </button>
                </div>
            )}
        </div>
    )
}