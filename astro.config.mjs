import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://maevagaudin.fr',
  build: { format: 'file', inlineStylesheets: 'always' },
  // Les pages liées sont téléchargées à l'avance : la navigation entre Profil, Parcours et Savoir-faire est immédiate
  prefetch: { prefetchAll: true, defaultStrategy: 'viewport' },
});
