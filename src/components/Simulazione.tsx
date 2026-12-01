import { type Domanda } from "../lib/quiz";
import { useState, useEffect } from "react";
import { mescolaOpzioni } from '../lib/quiz';
import { mescola } from '../lib/mescola';
import stili from "./Quiz.module.css";
import { salvaSimulazione } from "../lib/simulazioni";

interface Props {
    domande: Domanda[];
}

// Scelte possibili per il numero di domande
const SCELTE = [10, 15, 20, 25, 30, 40, 50, 60];

export default function Simulazione({ domande }: Props) {
    const [numeroDomande, setNumeroDomande] = useState(20);
    const [minuti, setMinuti] = useState(20);
    const [prova, setProva] = useState<Domanda[] | null>(null);
    const [indice, setIndice] = useState(0);
    const [risposte, setRisposte] = useState<Record<string, number>>({});
    const [consegnato, setConsegnato] = useState(false);
    const [scadenza, setScadenza] = useState<number | null>(null);
    const [adesso, setAdesso] = useState<number>(Date.now());

    const scelteValide = SCELTE.filter((n) => n <= domande.length);

    function cambiaNumero(n: number) {
        setNumeroDomande(n);
        setMinuti(n);
    }

    function estraiDomande() {
        setProva(mescola(domande).slice(0, numeroDomande).map(mescolaOpzioni));
        const ora = Date.now();
        setScadenza(ora + (minuti * 60 * 1000));
        setAdesso(ora);
    }

    function nuovaSimulazione() {
        setProva(null);
        setScadenza(null);
        setConsegnato(false);
        setIndice(0);
        setRisposte({});
    }

    useEffect(() => {
        if (scadenza === null || consegnato) {
            return;
        }

        const id = setInterval(() => {
            const ora = Date.now();
            setAdesso(ora);
            if ((scadenza - ora) <= 0)
                setConsegnato(true);
        }, 1000);

        return () => clearInterval(id);
    }, [scadenza, consegnato]);

    // Salva l'esito una volta sola, quando la simulazione viene consegnata
    useEffect(() => {
        if (!consegnato || prova === null) {
            return;
        }

        const corrette = prova.filter((d) => risposte[d.id] === d.indiceCorretto).length;
        const sbagliate = prova
            .filter((d) => risposte[d.id] !== d.indiceCorretto)
            .map((d) => d.id);

        salvaSimulazione({
            data: Date.now(),
            totale: prova.length,
            corrette,
            sbagliate,
        });
    }, [consegnato, prova, risposte]);

    if (prova !== null) {
        const domanda = prova[indice];
        const numeroRisposte = Object.keys(risposte).length;

        const secondiRimasti = scadenza !== null
            ? Math.max(0, Math.round((scadenza - adesso) / 1000))
            : 0;

        const minutiRimasti = Math.floor(secondiRimasti / 60);
        const secondiDelMinuto = secondiRimasti % 60;

        const tempoRimasto = `${minutiRimasti}:${String(secondiDelMinuto).padStart(2, '0')}`;

        // Percentuale di domande a cui hai già risposto, per la barra
        const avanzamento = (numeroRisposte / prova.length) * 100;

        function rispondi(scelta: number) {
            setRisposte({ ...risposte, [domanda.id]: scelta });
        }

        if (consegnato) {
            const giuste = prova.filter((d) => risposte[d.id] === d.indiceCorretto).length;
            const incorrette = prova.filter((d) => risposte[d.id] !== d.indiceCorretto);
            const superato = (giuste / prova.length) * 100 >= 70;
            const percentuale = Math.round((giuste / prova.length) * 100);
            return (
                <div className={stili.quiz}>
                    <div className={stili.carta}>
                        <h2 className={stili.testo}>Risultato</h2>
                        <p className={stili.punteggio}>
                            <span className={stili.percentuale}>{percentuale}%</span>
                            <span className={`${stili.badge} ${superato ? stili.badgeSi : stili.badgeNo}`}>
                                {superato ? 'Superata' : 'Non superata'}
                            </span>
                        </p>
                        <p className={stili.spiegazione}>
                            {giuste} risposte giuste su {prova.length}, soglia 70%.
                        </p>
                    </div>

                    {incorrette.length > 0 && (
                        <>
                            <h3 className={stili.sottotitolo}>Da ripassare</h3>
                            <ul className={stili.ripasso}>
                                {incorrette.map((d) => (
                                    <li key={d.id} className={stili.voce}>
                                        <p className={stili.voceTesto}>{d.testo}</p>
                                        <p>
                                            La tua risposta:{' '}
                                            <span className={stili.tuaRisposta}>
                                                {risposte[d.id] !== undefined
                                                    ? d.opzioni[risposte[d.id]]
                                                    : 'nessuna risposta'}
                                            </span>
                                        </p>
                                        <p>
                                            Risposta corretta:{' '}
                                            <span className={stili.rispostaCorretta}>{d.opzioni[d.indiceCorretto]}</span>
                                        </p>
                                        <p className={stili.spiegazione}>{d.spiegazione}</p>
                                    </li>
                                ))}
                            </ul>
                        </>
                    )}

                    <div className={stili.azioni}>
                        <button type="button" className={stili.primario} onClick={() => nuovaSimulazione()}>
                            Ricomincia
                        </button>
                    </div>
                </div>
            );
        }

        return (
            <div className={stili.quiz}>
                <div className={stili.intestazione}>
                    <span>Domanda {indice + 1} di {prova.length}, risposte date: {numeroRisposte}</span>
                    {/* Nell'ultimo minuto il timer diventa rosso */}
                    <span className={`${stili.timer} ${secondiRimasti < 60 ? stili.timerUrgente : ''}`}>
                        Tempo rimasto: {tempoRimasto}
                    </span>
                </div>
                <div className={stili.barra}>
                    <div className={stili.barraPiena} style={{ width: `${avanzamento}%` }} />
                </div>

                <div className={stili.carta}>
                    <h2 className={stili.testo}>{domanda.testo}</h2>
                    <ul className={stili.opzioni}>
                        {domanda.opzioni.map((opzione, i) => (
                            <li key={i}>
                                <label
                                    className={`${stili.opzione} ${risposte[domanda.id] === i ? stili.opzioneScelta : ''}`}
                                >
                                    <input
                                        type="radio"
                                        name={domanda.id}
                                        checked={risposte[domanda.id] === i}
                                        onChange={() => rispondi(i)}
                                    />
                                    {opzione}
                                </label>
                            </li>
                        ))}
                    </ul>
                </div>

                <div className={stili.navigazione}>
                    <button
                        type="button"
                        onClick={() => setIndice(indice - 1)}
                        disabled={indice === 0}
                    >
                        Precedente
                    </button>
                    <button
                        type="button"
                        onClick={() => setIndice(indice + 1)}
                        disabled={indice === prova.length - 1}
                    >
                        Successiva
                    </button>
                </div>

                <div className={stili.azioni}>
                    <button type="button" className={stili.primario} onClick={() => setConsegnato(true)}>
                        Consegna
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className={stili.quiz}>
            <div className={stili.carta}>
                <h2 className={stili.testo}>Prepara la simulazione</h2>

                <div className={stili.campi}>
                    <label className={stili.campo}>
                        Numero di domande
                        <select
                            value={numeroDomande}
                            onChange={(e) => cambiaNumero(Number(e.target.value))}
                        >
                            {scelteValide.map((n) => (
                                <option key={n} value={n}>{n}</option>
                            ))}
                        </select>
                    </label>

                    <label className={stili.campo}>
                        Minuti
                        <input
                            type="number"
                            min={1}
                            value={minuti}
                            onChange={(e) => setMinuti(Number(e.target.value))}
                        />
                    </label>
                </div>

                                <p className={stili.suggerimento}>
                    Tempo consigliato: {numeroDomande} minuti. Domande disponibili: {domande.length}.
                </p>

                <div className={stili.azioni}>
                    <button type="button" className={stili.primario} onClick={estraiDomande}>
                        Inizia la simulazione
                    </button>
                </div>
            </div>
        </div>
    );
}