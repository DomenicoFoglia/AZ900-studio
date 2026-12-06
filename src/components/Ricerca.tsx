import { useState } from 'react';
import styles from './Ricerca.module.css';

export type Voce = {
    id: string;
    fronte: string;
    retro: string;
    nota: string | null;
    argomento: string;
    nomeArgomento: string;
};

type Props = {
    voci: Voce[];
};

export default function Ricerca({ voci }: Props) {
    const [ricerca, setRicerca] = useState('');

    const cercato = ricerca.trim().toLowerCase();

    // La nota esiste, contiene la parola cercata, ma fronte e retro non la contengono
    function trovataSoloNellaNota(v: Voce) {
        return (
            v.nota !== null &&
            v.nota.toLowerCase().includes(cercato) &&
            !v.fronte.toLowerCase().includes(cercato) &&
            !v.retro.toLowerCase().includes(cercato)
        );
    }

    // Evidenzia parola ricercata nel testo
    function evidenzia(testo: string) {
        const posizione = testo.toLowerCase().indexOf(cercato);

        if (posizione === -1) {
            return testo;
        }

        const fine = posizione + cercato.length;

        return (
            <>
                {testo.slice(0, posizione)}
                <mark className={styles.evidenziato}>{testo.slice(posizione, fine)}</mark>
                {testo.slice(fine)}
            </>
        );
    }

    const risultati = cercato.length < 2 //Se e' vuoto o ci sono meno di 2 lettere nella ricerca, questa non parte
        ? []
        : voci.filter((v) =>
            v.fronte.toLowerCase().includes(cercato) ||
            v.retro.toLowerCase().includes(cercato) ||
            (v.nota !== null && v.nota.toLowerCase().includes(cercato))
        );

    let messaggio = '';

    if (cercato.length === 1) {
        messaggio = 'Inserisci almeno due lettere';
    } else if (cercato.length >= 2 && risultati.length === 0) {
        messaggio = 'Nessun risultato trovato';
    } else if (cercato.length >= 2) {
        messaggio = `${risultati.length} ${risultati.length === 1 ? 'risultato' : 'risultati'}`;
    }

    return (
        <section className={styles.ricerca} aria-labelledby="titolo-ricerca">
            <h2 id="titolo-ricerca">Cerca nel glossario</h2>
            <label className={styles.etichetta} htmlFor="campo-ricerca">
                Un termine o una parola della spiegazione
            </label>
            <input
                id="campo-ricerca"
                className={styles.campo}
                type="search"
                value={ricerca}
                onChange={(e) => setRicerca(e.target.value)}
                autoComplete="off"
            />

            <p className={styles.conteggio} aria-live="polite">
                {messaggio}
            </p>

            {risultati.length > 0 && (
                <ul className={styles.risultati}>
                    {risultati.map((v) => (
                        <li key={v.id}>
                            <a className={styles.voce} href={`/argomenti/${v.argomento}`}>
                                <span className={styles.termine}>{evidenzia(v.retro)}</span>
                                <span className={styles.descrizione}>{evidenzia(v.fronte)}</span>
                                {v.nota !== null && trovataSoloNellaNota(v) && (
                                    <span className={styles.nota}>{evidenzia(v.nota)}</span>
                                )}
                                <span className={styles.argomento}>{v.nomeArgomento}</span>
                            </a>
                        </li>
                    ))}
                </ul>
            )}
        </section>
    );
}