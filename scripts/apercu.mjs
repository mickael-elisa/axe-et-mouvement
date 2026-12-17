// Transforme le build « APERCU=1 » en site statique à liens relatifs,
// consultable hors de Netlify (aperçu client). Ne sert pas à la production.
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { join, relative, dirname, sep } from 'node:path';

const racine = 'apercu';
const polices = {};
for (const nom of await readdir(join(racine, 'fonts'))) polices[nom] = (await readFile(join(racine, 'fonts', nom))).toString('base64');
async function* html(d) {
  for (const e of await readdir(d, { withFileTypes: true })) {
    const p = join(d, e.name);
    if (e.isDirectory()) yield* html(p);
    else if (e.name.endsWith('.html')) yield p;
  }
}
const page = (chemin) => {
  // "/le-coach/#x" → "le-praticien.html#x" ; "/" → "index.html"
  const [base, ancre = ''] = chemin.split('#');
  const propre = base.replace(/^\/|\/$/g, '');
  return (propre ? `${propre}.html` : 'index.html') + (ancre ? `#${ancre}` : '');
};
const estPage = (c) => /^\/([a-z0-9-]+\/)*(#[\w-]*)?$/.test(c) || /^\/[a-z0-9-/]+\/#/.test(c);

for await (const f of html(racine)) {
  const prefixe = relative(dirname(f), racine).split(sep).filter(Boolean).map(() => '..').join('/');
  const rel = (c) => (prefixe ? `${prefixe}/` : '') + c;
  let s = await readFile(f, 'utf8');
  s = s.replace(/(href|src|poster|srcset|data-src(?:-[a-z]+)?)="(\/[^"]*)"/g, (_, attr, val) => {
    if (val.startsWith('//')) return `${attr}="${val}"`;
    if (attr === 'srcset') return `${attr}="${val.split(',').map((x) => x.trim().replace(/^\//, rel(''))).join(', ')}"`;
    if (attr === 'href' && estPage(val)) return `${attr}="${rel(page(val))}"`;
    return `${attr}="${rel(val.slice(1))}"`;
  });
  s = s.replace(/url\((["']?)\/(fonts|media|_astro|logo)\//g, (_, q, d) => `url(${q}${rel(d)}/`);
  // Ouvert en double-clic (file://), Chrome bloque les polices chargées depuis un fichier :
  // on les intègre directement dans la page et on retire leur préchargement.
  s = s.replace(/<link rel="preload" href="[^"]*fonts\/[^"]*"[^>]*>/g, '');
  s = s.replace(/url\((["']?)(?:\.\.\/)*fonts\/([\w-]+\.woff2)\1\)/g, (_, q, nom) => `url(data:font/woff2;base64,${polices[nom]})`);
  s = s.replace(/action="\/contact\/merci\/"/, `action="${rel('contact/merci.html')}"`);
  await writeFile(f, s);
}
console.log('aperçu : liens relatifs écrits');
