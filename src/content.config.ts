import { defineCollection, reference } from 'astro:content';
import { file } from 'astro/loaders';
import { z } from 'astro/zod';

const argomenti = defineCollection({
    loader: file('src/data/argomenti.json'),
    schema: z.object({
        nome: z.string().min(1),
    }),
});

const flashcards = defineCollection({
    loader: file('src/data/flashcards.json'),
    schema: z.object({
        argomento: reference('argomenti'),
        fronte: z.string().min(1),
        retro: z.string().min(1),
        nota: z.string().min(1).nullable(),
    }),
});

const domande = defineCollection({
    loader: file('src/data/domande.json'),
    schema: z.object({
        argomento: reference('argomenti'),
        testo: z.string().min(1),
        opzioni: z.array(z.string().min(1)).min(2),
        indiceCorretto: z.number().int().min(0),
        spiegazione: z.string().min(1),
    })
    .refine((domanda) => domanda.indiceCorretto < domanda.opzioni.length, {
        message: 'indiceCorrettto non corrisponde a nessuna opzione',
        path: ['indiceCorretto'],
    }),
})

export const collections = { argomenti, flashcards, domande };