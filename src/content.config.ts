import { defineCollection, reference } from 'astro:content';
import { file } from 'astro/loaders';
import { z } from 'astro/zod';

import argomentiJson from './data/argomenti.json';

const idArgomenti = new Set(argomentiJson.map((argomento) => argomento.id));

//se reference() punta ad un argomento che non esiste, Astro produce al massimo un avviso e non un errore
//Uscira' con codice 0 e per GitHub Actions andra' bene. Per ovviare a cio' usiamo refine().
//refine(): se l'argomento non esiste, Zod ci da errore e la build fallisce, e quindi avremo un codice 
//diverso da 0 e la pipeline si interrompe.
const riferimentoArgomento = reference('argomenti').refine(
    (rif) => idArgomenti.has(rif.id),
    { message: 'argomento inesistente in argomenti.json' },
);

const argomenti = defineCollection({
    loader: file('src/data/argomenti.json'),
    schema: z.object({
        nome: z.string().min(1),
        icona: z.enum([
            'Cloud', 'Globe', 'Cpu', 'Network', 'Database',
            'ShieldCheck', 'PiggyBank', 'Scale', 'Activity',
        ]),
        area: z.enum([
            'concetti-cloud', 'architettura-servizi', 'gestione-governance',
        ]),
    }),
});

const flashcards = defineCollection({
    loader: file('src/data/flashcards.json'),
    schema: z.object({
        argomento: riferimentoArgomento,
        fronte: z.string().min(1),
        retro: z.string().min(1),
        nota: z.string().min(1).nullable(),
    }),
});

const domande = defineCollection({
    loader: file('src/data/domande.json'),
    schema: z.object({
        argomento: riferimentoArgomento,
        testo: z.string().min(1),
        opzioni: z.array(z.string().min(1)).min(2),
        ordineFisso: z.boolean().default(false),
        indiceCorretto: z.number().int().min(0),
        spiegazione: z.string().min(1),
    })
    .refine((domanda) => domanda.indiceCorretto < domanda.opzioni.length, {
        message: 'indiceCorretto non corrisponde a nessuna opzione',
        path: ['indiceCorretto'],
    }),
})

export const collections = { argomenti, flashcards, domande };