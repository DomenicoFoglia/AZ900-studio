import { useState, useEffect  } from "react";
import { mescola } from "../lib/mescola";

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

function mescolaOpzioni(d: Domanda): Domanda{
    const opzioneGiusta = d.opzioni[d.indiceCorretto];
    const opzioni = mescola(d.opzioni);
    return {
        ...d,
        opzioni,
        indiceCorretto: opzioni.indexOf(opzioneGiusta),
    };
}

export default function Quiz( { domande }: Props){
    const [indice, setIndice] = useState(0);
    const [risposte, setRisposte] = useState<Record<string, number>>({});
    const [quiz, setQuiz] = useState(() => domande.map(mescolaOpzioni)); 

    useEffect(() => {
        setQuiz(domande.map(mescolaOpzioni));
    },[]);

    const finito = indice === quiz.length;

    function ricomincia(){
        setIndice(0);
        setRisposte({});
        setQuiz(domande.map(mescolaOpzioni));
    }

    if(finito){
        const giuste = quiz.filter( (d) => d.id in risposte && risposte[d.id] === d.indiceCorretto).length;
        return (
            <div>
                <h2>Quiz finito</h2>
                <p>Hai risposto correttamente a {giuste} domande su {quiz.length}.</p>
                <button type="button" onClick={() => ricomincia()}>Ricomincia</button>
            </div>
        );
    }

    const domanda = quiz[indice];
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
                        {indice === quiz.length - 1? 'Vedi il risultato del quiz' : 'Successiva'}
                    </button>
                </div>
            )}
        </div>
    )
}