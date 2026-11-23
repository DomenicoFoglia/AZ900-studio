import { mescola } from "./mescola";



export interface Domanda {
    id: string;
    testo: string;
    opzioni: string[];
    indiceCorretto: number;
    spiegazione: string;
    ordineFisso: boolean;
}

export function mescolaOpzioni(d: Domanda): Domanda{
    if (d.ordineFisso) return d;
    const opzioneGiusta = d.opzioni[d.indiceCorretto];
    const opzioni = mescola(d.opzioni);
    return {
        ...d,
        opzioni,
        indiceCorretto: opzioni.indexOf(opzioneGiusta),
    };
}