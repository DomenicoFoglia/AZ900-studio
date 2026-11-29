import { useState, useEffect } from 'react';
import { leggiRisposte, type Risposte } from '../lib/risposte';
import styles from './Ripasso.module.css';

interface Props {
    argomentoDi: Record<string, string>;   // id carta → id argomento
    nomi: Record<string, string>;          // id argomento → nome da mostrare
}

export default function Ripasso({ argomentoDi, nomi }: Props) {
    const [risposte, setRisposte] = useState<Risposte>({});
    const [pronto, setPronto] = useState(false);

    useEffect(() => {
        setRisposte(leggiRisposte());
        setPronto(true);
    }, []);

    const totale = Object.keys(argomentoDi).length;

    // Conteggio degli errori per argomento, per esempio { rete: 3, calcolo: 1 }
    const errori: Record<string, number> = {};

    let sapute = 0;

    for (const [id, esito] of Object.entries(risposte)) {
        const argomento = argomentoDi[id];
        if (argomento === undefined) continue;   // carta non più esistente, saltala

        if(esito === 'nonSapevo'){
            errori[argomento] = (errori[argomento] ?? 0) + 1;   // se non c'è, parte da 0
        }else if(esito === 'sapevo' && argomento !== undefined )
            sapute++;
    }

    let peggiore: string | null = null;
    let massimo = 0;

    for(const [argomento, quanti] of Object.entries(errori)){
        if( quanti > massimo){
            peggiore = argomento;
            massimo = quanti;
        }
    }

    if (!pronto) return null;

    return (
        <section className={styles.ripasso} aria-labelledby="ripasso-titolo">
            <h2 id="ripasso-titolo">Il tuo ripasso</h2>
            {sapute === 0 && peggiore === null ? (
                <p>Non hai ancora segnato nessuna flashcard. Quando lo farai, qui vedrai a che punto sei.</p>
            ) : (
                <>
                    <p>
                        <span className="mono">{sapute}</span> flashcard sapute su <span className="mono">{totale}</span>
                    </p>
                    {peggiore && (
                        <p>
                            Da ripassare: <a href={`/argomenti/${peggiore}/flashcard`}>{nomi[peggiore]}</a>,
                            con <span className="mono">{massimo}</span> {massimo === 1 ? 'carta' : 'carte'} da rivedere
                        </p>
                    )}
                </>
            )}
        </section>
    );
}