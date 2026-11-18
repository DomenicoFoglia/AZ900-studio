import { useState } from "react";

export interface Carta{
    id:string;
    fronte: string;
    retro: string;
    nota: string | null;
}

interface Props{
    carte: Carta[];
}

export default function Flashcard({ carte }: Props){
    const [indice, setIndice] = useState(0);
    const [girata, setGirata] = useState(false);

    if(carte.length === 0){
        return <p>Nessuna flashcard per questo argomento</p>
    }

    const carta = carte[indice];

    function vaiA(nuovoIndice: number){
        setIndice(nuovoIndice);
        setGirata(false);
    }

    return (
        <div>
            <p>Carta {indice + 1} di {carte.length}</p>

            <div>
                <p>{carta.fronte}</p>
                {girata && (
                    <p>
                        <strong>{carta.retro}</strong>
                        {carta.nota && <small> ({carta.nota})</small>}
                    </p>
                )}
            </div>

            <button type="button" onClick={() => setGirata(!girata)}>
                {girata ? 'Nascondi' : 'Gira'}
            </button>
            <button type="button" onClick={() => vaiA(indice - 1)} disabled={indice === 0}>
                Precedente
            </button>
            <button type="button" onClick={() => vaiA(indice + 1)} disabled={indice === carte.length - 1}>
                Successiva
            </button>
            <button type="button" onClick={() => vaiA(0)} disabled={indice === 0}>
                Ricomincia
            </button>
        </div>
    );

}