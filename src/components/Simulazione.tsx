import { type Domanda } from "../lib/quiz";

interface Props {
    domande: Domanda[];
}

export default function Simulazione ( {domande}: Props){
    return (
        <p>Domande disponibili: {domande.length}</p>
    )
}

