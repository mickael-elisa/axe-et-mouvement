// Post-traitement du HTML généré : typographie française (espaces insécables,
// apostrophes) et tableaux défilants accessibles.
// S'applique aussi aux textes saisis dans le CMS : le client n'a rien à faire.
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const NBSP = ' ';
const NNBSP = ' ';

async function* fichiers(dossier) {
  for (const e of await readdir(dossier, { withFileTypes: true })) {
    const p = join(dossier, e.name);
    if (e.isDirectory()) yield* fichiers(p);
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

const dossier = process.argv[2] ?? 'dist';
let n = 0;
for await (const f of fichiers(dossier)) {
  const html = await readFile(f, 'utf8');
  // On ne touche qu'aux nœuds texte, jamais aux balises, scripts, styles ou données JSON-LD.
  const morceaux = html.split(/(<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<[^>]+>)/);
  const sortie = morceaux
    .map((m, i) => (i % 2 === 0 ? corriger(m) : m))
    .join('')
    // Tableaux (pages légales) : zone défilante atteignable au clavier.
    .replace(/<table>/g, '<div class="tableau" tabindex="0" role="region" aria-label="Tableau, défilement horizontal possible"><table>')
    .replace(/<\/table>/g, '</table></div>');
  if (sortie !== html) { await writeFile(f, sortie); n++; }
}
console.log(`typographie : ${n} page(s) corrigée(s)`);
