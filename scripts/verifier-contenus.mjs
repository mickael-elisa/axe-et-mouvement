// Liste ce qu'il reste à fournir avant la mise en ligne. `npm run verifier`
import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';

const racine = 'src/content';
const manques = [];
const lire = async (f) => JSON.parse(await readFile(join(racine, f), 'utf8'));
const dossier = async (d) => Promise.all((await readdir(join(racine, d))).filter((f) => f.endsWith('.json')).map(async (f) => ({ f: `${d}/${f}`, ...(await lire(`${d}/${f}`)) })));
const crochets = (texte, ou) => [...String(texte).matchAll(/\[([^\]]+)\]/g)].forEach((m) => manques.push(`${ou} : ${m[1]}`));

const p = await lire('reglages/parametres.json');
if (!p.taille_groupe_max) manques.push('Réglages : nombre maximum de personnes par groupe');
if (!p.siret) manques.push('Réglages : SIRET');
if (!p.url_youmethem) manques.push('Réglages : page publique YouMeThem (lien de secours des widgets)');
crochets(p.acces, 'Réglages, accès');

if (!(await dossier('temoignages')).some((t) => t.publie)) manques.push('Témoignages : aucun témoignage publié (section masquée)');

const pr = await lire('pages/praticien.json');
if (pr.texte_provisoire) manques.push('Le coach : texte provisoire à valider');
pr.certifications.forEach((c) => crochets(c, 'Certification'));

for (const f of await readdir('src/content/legal')) {
  const md = await readFile(join('src/content/legal', f), 'utf8');
  [...md.matchAll(/<mark class="a-completer">([^<]+)<\/mark>/g)].forEach((m) => manques.push(`Page légale ${f} : ${m[1]}`));
}

if (manques.length) {
  console.log(`\n${manques.length} élément(s) à compléter avant la mise en ligne :\n`);
  manques.forEach((m) => console.log('  - ' + m));
  process.exitCode = process.argv.includes('--strict') ? 1 : 0;
} else console.log('Tout est complet.');
