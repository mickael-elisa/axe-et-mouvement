// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// APERCU=1 produit une version « fichiers plats » (le-praticien.html…) servie
// hors de Netlify, pour la relecture client. La production garde des URL propres.
const apercu = process.env.APERCU === '1';


export default defineConfig({
  site: 'https://www.axe-et-mouvement.fr',
  trailingSlash: apercu ? 'ignore' : 'always',
  build: {
    format: apercu ? 'file' : 'directory',
    inlineStylesheets: 'always',
  },
  compressHTML: true,
  prefetch: false,
  integrations: [
    sitemap({
      filter: (page) => !/\/(contact\/merci|404)\/?$/.test(page),
      i18n: { defaultLocale: 'fr', locales: { fr: 'fr-FR' } },
    }),
  ],
});
