import { useState } from "react";
import { type Domanda, mescolaOpzioni } from "../lib/quiz";
import stili from "./Quiz.module.css";

interface Props {
    domande: Domanda[];
}

export default function Quiz({ domande }: Props) {
    const [indice, setIndice] = useState(0);
    const [risposte, setRisposte] = useState<Record<string, number>>({});
    const [quiz, setQuiz] = useState(() => domande.map(mescolaOpzioni));

    const finito = indice === quiz.length;

    function ricomincia() {
        setIndice(0);
        setRisposte({});
        setQuiz(domande.map(mescolaOpzioni));
    }

    if (finito) {
        const giuste = quiz.filter((d) => d.id in risposte && risposte[d.id] === d.indiceCorretto).length;
        const percentuale = Math.round((giuste / quiz.length) * 100);
        return (
            <div className={stili.quiz}>
                <div className={stili.carta}>
                    <h2 className={stili.testo}>Quiz finito</h2>
                    <p className={stili.punteggio}>
                        <span className={stili.percentuale}>{percentuale}%</span>
                        <span>{giuste} risposte giuste su {quiz.length}</span>
                    </p>
                </div>
                <div className={stili.azioni}>
                    <button type="button" className={stili.primario} onClick={() => ricomincia()}>
                        Ricomincia
                    </button>
                </div>
            </div>
        );
    }

    const domanda = quiz[indice];
    const haRisposto = risposte[domanda.id] !== undefined;
    const giusta = risposte[domanda.id] === domanda.indiceCorretto;

    // Percentuale di domande a cui hai già risposto, per la barra
    const avanzamento = (Object.keys(risposte).length / quiz.length) * 100;

    function rispondi(scelta: number) {
        setRisposte({ ...risposte, [domanda.id]: scelta });
    }

    // Classi CSS di un'opzione. Prima della risposta: evidenzia quella scelta.
    // Dopo: la corretta in verde e, se hai sbagliato, la tua in rosso.
    function classeOpzione(i: number) {
        const classi = [stili.opzione];
        if (risposte[domanda.id] === i) classi.push(stili.opzioneScelta);
        if (haRisposto && i === domanda.indiceCorretto) classi.push(stili.opzioneGiusta);
        if (haRisposto && !giusta && risposte[domanda.id] === i) classi.push(stili.opzioneSbagliata);
        return classi.join(' ');
    }

    return (
        <div className={stili.quiz}>
            <div className={stili.intestazione}>
                <span>Domanda {indice + 1} di {quiz.length}</span>
            </div>
            <div className={stili.barra}>
                <div className={stili.barraPiena} style={{ width: `${avanzamento}%` }} />
            </div>

            <div className={stili.carta}>
                <h2 className={stili.testo}>{domanda.testo}</h2>
                <ul className={stili.opzioni}>
                    {domanda.opzioni.map((opzione, i) => (
                        <li key={i}>
                            <label className={classeOpzione(i)}>
                                <input
                                    type="radio"
                                    name={domanda.id}
                                    checked={risposte[domanda.id] === i}
                                    onChange={() => rispondi(i)}
                                    disabled={haRisposto}
                                />
                                {opzione}
                            </label>
                        </li>
                    ))}
                </ul>

                {/* aria-live: il lettore di schermo legge l'esito quando compare */}
                <div aria-live="polite">
                    {haRisposto && (
                        <div className={stili.feedback}>
                            <p className={`${stili.esito} ${giusta ? stili.esitoGiusto : stili.esitoSbagliato}`}>
                                {giusta ? 'Risposta giusta' : 'Risposta sbagliata'}
                            </p>
                            {!giusta && (
                                <p className={stili.spiegazione}>
                                    La risposta corretta era: <strong>{domanda.opzioni[domanda.indiceCorretto]}</strong>
                                </p>
                            )}
                            <p className={stili.spiegazione}>{domanda.spiegazione}</p>
                        </div>
                    )}
                </div>
            </div>

            {haRisposto && (
                <div className={stili.azioni}>
                    <button type="button" className={stili.primario} onClick={() => setIndice(indice + 1)}>
                        {indice === quiz.length - 1 ? 'Vedi il risultato del quiz' : 'Successiva'}
                    </button>
                </div>
            )}
        </div>
    );
}