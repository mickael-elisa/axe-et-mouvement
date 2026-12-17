// Post-traitement du HTML généré : typographie française (espaces insécables,
// apostrophes), mise en forme bornée des textes du CMS et tableaux défilants accessibles.
//
// Mise en forme que le client peut taper dans n'importe quel texte du CMS :
//   **mot**  -> gras        *mot* -> italique        ==mot== -> mot en couleur (bois de rose)
//   [texte](https://…)  -> lien (aussi /page/, mailto:, tel:) ; un lien vers un autre site
//   s'ouvre dans un nouvel onglet.
// Le texte est déjà échappé par Astro : aucune balise saisie ne passe, seules ces
// marques deviennent du HTML, et un lien n'accepte que les adresses listées ci-dessus. Dans les titres d'onglet, attributs (alt, description…)
// et données JSON-LD, les marques sont simplement retirées.
// S'applique aussi aux textes saisis dans le CMS : le client n'a rien à faire.
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const NBSP = ' ';
const NNBSP = ' ';

async function* fichiers(dossier) {
  for (const e of await readdir(dossier, { withFileTypes: true })) {
    const p = join(dossier, e.name);
    // L'administration (et son guide, qui montre les marques en exemple) n'est pas traitée.
    if (e.isDirectory()) { if (e.name !== 'admin') yield* fichiers(p); }
    else if (e.name.endsWith('.html')) yield p;
  }
}

const corriger = (t) =>
  t
    .replace(/(\S) ([?!;])/g, `$1${NNBSP}$2`)
    .replace(/(\S) :/g, `$1${NBSP}:`)
    .replace(/« /g, `«${NBSP}`)
    .replace(/ »/g, `${NBSP}»`)
    .replace(/(\d) (h|€|%|km|min|ans)(?=[\s.,)]|$)/g, `$1${NBSP}$2`)
    .replace(/(\p{L})'(\p{L})/gu, '$1’$2');

const GRAS = /\*\*(?=\S)([^*<>]+?)(?<=\S)\*\*/g;
const COULEUR = /==(?=\S)([^=<>]+?)(?<=\S)==/g;
const ITALIQUE = /(^|[^*\p{L}\d])\*(?=\S)([^*<>]+?)(?<=\S)\*(?![*\p{L}\d])/gu;
const LIEN = /\[([^\[\]<>]+?)\]\(((?:https?:\/\/|mailto:|tel:|\/|#)[^\s()<>"']+)\)/g;
const SITE = /^https?:\/\/(www\.)?axe-et-mouvement\.fr(\/|$)/;
const lien = (_, texte, url) =>
  /^https?:/.test(url) && !SITE.test(url)
    ? `<a href="${url}" target="_blank" rel="noopener">${texte}<span class="visuellement-cache"> (nouvel onglet)</span></a>`
    : `<a href="${url}">${texte}</a>`;
const mettreEnForme = (t) =>
  t
    .replace(LIEN, lien)
    .replace(GRAS, '<strong>$1</strong>')
    .replace(COULEUR, '<span class="mise-en-valeur">$1</span>')
    .replace(ITALIQUE, '$1<em>$2</em>');
const retirerMarques = (t) => t.replace(LIEN, '$1').replace(GRAS, '$1').replace(COULEUR, '$1').replace(ITALIQUE, '$1$2');
// Attributs lisibles par les humains ou les moteurs : on y retire les marques.
const nettoyerBalise = (b) =>
  b.replace(/\b(alt|title|content|aria-label|placeholder)="([^"]*)"/g, (m, a, v) => `${a}="${retirerMarques(v)}"`);

const dossier = process.argv[2] ?? 'dist';
let n = 0;
for await (const f of fichiers(dossier)) {
  const html = await readFile(f, 'utf8');
  // On ne touche qu'aux nœuds texte, jamais aux balises, scripts, styles ou données JSON-LD.
  const morceaux = html.split(/(<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<[^>]+>)/);
  const sortie = morceaux
    .map((m, i) => {
      if (i % 2 === 1) {
        if (m.startsWith('<script') && m.includes('application/ld+json')) return retirerMarques(m);
        if (m.startsWith('<script') || m.startsWith('<style')) return m;
        return nettoyerBalise(m);
      }
      // Texte d'un <title> ou d'un <textarea> : pas de balise possible, on retire les marques.
      const avant = morceaux[i - 1] ?? '';
      if (/^<(title|textarea|option)\b/i.test(avant)) return corriger(retirerMarques(m));
      if (/^<(code|pre)\b/i.test(avant)) return m;
      return corriger(mettreEnForme(m));
    })
    .join('')
    // Tableaux (pages légales) : zone défilante atteignable au clavier.
    .replace(/<table>/g, '<div class="tableau" tabindex="0" role="region" aria-label="Tableau, défilement horizontal possible"><table>')
    .replace(/<\/table>/g, '</table></div>');
  if (sortie !== html) { await writeFile(f, sortie); n++; }
}
console.log(`typographie : ${n} page(s) corrigée(s)`);
