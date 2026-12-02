// @ts-check
import { defineConfig } from 'astro/config';

import react from '@astrojs/react';

// https://astro.build/config
export default defineConfig({
  integrations: [react()],
  // Niente pagine Markdown con codice: spento Shiki, che usa stili
  // in linea non compatibili con la CSP.
  markdown: {
    syntaxHighlight: false,
  },
  security: {
    // CSP generata a ogni build: Astro calcola gli hash dei suoi script e stili
    // e li scrive in un <meta> nell'head di ogni pagina.
    csp: {
      directives: [
        "default-src 'self'",
        "img-src 'self' data:",
        "font-src 'self' data:",
        "connect-src 'self' https://analytics.domenicofoglia.dev",
        "object-src 'none'",
        "base-uri 'self'",
        "form-action 'self'",
      ],
      // Queste sorgenti sostituiscono quelle di Astro: 'self' va riscritto.
      scriptDirective: {
        resources: ["'self'", 'https://analytics.domenicofoglia.dev'],
      },
      // Gli stili <style> li gestisce Astro con gli hash; qui aggiungiamo
      // solo gli attributi style="...", per style={{ width }} della barra
      // delle flashcard. 'self' va riscritto anche qui.
      styleDirective: {
        resources: ["'self'", { resource: "'unsafe-inline'", kind: 'attribute' }],
      },
    },
  },
});