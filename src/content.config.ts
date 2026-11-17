import { defineCollection } from 'astro:content';
import { file } from 'astro/loaders';
import { z } from 'astro/zod';

const argomenti = defineCollection({
    loader: file('src/data/argomenti.json'),
    schema: z.object({
        nome: z.string().min(1),
    }),
});

export const collections = { argomenti };