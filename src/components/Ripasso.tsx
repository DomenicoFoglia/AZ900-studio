import { useState, useEffect } from 'react';
import { leggiRisposte, type Risposte } from '../lib/risposte';
import { leggiSimulazione, type EsitoSimulazione } from '../lib/simulazioni';
import styles from './Ripasso.module.css';

interface Props {
    argomentoDi: Record<string, string>;             // id carta → id argomento
    argomentoDellaDomanda: Record<string, string>;   // id domanda → id argomento
    nomi: Record<string, string>;                    // id argomento → nome da mostrare
}

// Trova l'argomento con più errori in un conteggio come { rete: 3, calcolo: 1 }.
// Restituisce argomento e numero di errori, oppure null se non ci sono errori.
// A parità vince il primo trovato.
function trovaPeggiore(conteggi: Record<string, number>): { argomento: string; quanti: number } | null {
    let peggiore: string | null = null;
    let massimo = 0;

    for (const [argomento, quanti] of Object.entries(conteggi)) {
        if (quanti > massimo) {
            peggiore = argomento;
            massimo = quanti;
        }
    }

    return peggiore === null ? null : { argomento: peggiore, quanti: massimo };
}

export default function Ripasso({ argomentoDi, argomentoDellaDomanda, nomi }: Props) {
    const [risposte, setRisposte] = useState<Risposte>({});
    const [simulazione, setSimulazione] = useState<EsitoSimulazione | null>(null);
    const [pronto, setPronto] = useState(false);

    useEffect(() => {
        setRisposte(leggiRisposte());
        setSimulazione(leggiSimulazione());
        setPronto(true);
    }, []);

    const totaleFlashcard = Object.keys(argomentoDi).length;

    // Errori delle flashcard per argomento, per esempio { rete: 3, calcolo: 1 }
    const errori: Record<string, number> = {};

    let sapute = 0;

    for (const [id, esito] of Object.entries(risposte)) {
        const argomento = argomentoDi[id];
        if (argomento === undefined) continue;   // carta non più esistente, saltala

        if (esito === 'nonSapevo') {
            errori[argomento] = (errori[argomento] ?? 0) + 1;   // se non c'è, parte da 0
        } else if (esito === 'sapevo') {
            sapute++;
        }
    }

    // Errori dell'ultima simulazione per argomento, per esempio { rete: 2, sicurezza: 1 }
    const erroriSimulazione: Record<string, number> = {};

    if (simulazione !== null) {
        for (const id of simulazione.sbagliate) {
            const argomento = argomentoDellaDomanda[id];
            if (argomento === undefined) continue;   // domanda non più esistente, saltala

            erroriSimulazione[argomento] = (erroriSimulazione[argomento] ?? 0) + 1;
        }
    }

    const peggioreFlashcard = trovaPeggiore(errori);
    const peggioreSimulazione = trovaPeggiore(erroriSimulazione);

    if (!pronto) return null;

    const nienteDaMostrare = sapute === 0 && peggioreFlashcard === null && simulazione === null;

    return (
        <section className={styles.ripasso} aria-labelledby="ripasso-titolo">
            <h2 id="ripasso-titolo">Il tuo ripasso</h2>
            {nienteDaMostrare ? (
                <p>
                    Non hai ancora segnato flashcard né fatto simulazioni.
                    Quando lo farai, qui vedrai a che punto sei.
                </p>
            ) : (
                <>
                    <div className={styles.parte}>
                        <h3>Flashcard</h3>
                        <p>
                            <span className="cifre">{sapute}</span> flashcard sapute su <span className="cifre">{totaleFlashcard}</span>
                        </p>
                        {peggioreFlashcard && (
                            <p>
                                Da ripassare: <a href={`/argomenti/${peggioreFlashcard.argomento}/flashcard`}>{nomi[peggioreFlashcard.argomento]}</a>,
                                con <span className="cifre">{peggioreFlashcard.quanti}</span> {peggioreFlashcard.quanti === 1 ? 'carta' : 'carte'} da rivedere
                            </p>
                        )}
                    </div>

                    <div className={styles.parte}>
                        <h3>Simulazione d'esame</h3>
                        {simulazione ? (
                            <>
                                <p>
                                    L'ultima, il {formattaData(simulazione.data)}:{' '}
                                    <span className="cifre">{Math.round((simulazione.corrette / simulazione.totale) * 100)}%</span>,{' '}
                                    <span className="cifre">{simulazione.corrette}</span> giuste su <span className="cifre">{simulazione.totale}</span>
                                </p>
                                {peggioreSimulazione && (
                                    <p>
                                        Argomento più debole: <a href={`/argomenti/${peggioreSimulazione.argomento}/quiz`}>{nomi[peggioreSimulazione.argomento]}</a>,
                                        con <span className="cifre">{peggioreSimulazione.quanti}</span> {peggioreSimulazione.quanti === 1 ? 'risposta sbagliata' : 'risposte sbagliate'}
                                    </p>
                                )}
                            </>
                        ) : (
                            <p>Non l'hai ancora fatta.</p>
                        )}
                    </div>
                </>
            )}
        </section>
    );
}

// Trasforma i millisecondi salvati in una data leggibile.
function formattaData(millisecondi: number): string {
    return new Date(millisecondi).toLocaleDateString('it-IT', { day: 'numeric', month: 'long' });
}