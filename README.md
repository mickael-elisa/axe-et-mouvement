# Axe & Mouvement — site vitrine

Site de Mickaël Elisa, Pilates et mouvement à Ligné (44). Devis NAO INSIGHT D-2026-003.

- **Générateur :** Astro 7 (zéro JavaScript par défaut, quelques scripts ciblés)
- **CMS :** Decap CMS en français, contenu versionné dans GitHub
- **Hébergement :** Netlify (offre gratuite), formulaire via Netlify Forms
- **Aucun cookie** déposé par le site, aucune ressource tierce sur les pages publiques

## Commandes

```bash
npm install
npm run dev            # développement, http://localhost:4321
npm run build          # production → dist/ (+ post-traitement typographique)
npm run build:apercu   # aperçu client à liens relatifs → apercu/
npm run verifier       # liste ce qu'il reste à fournir avant la mise en ligne
npm run verifier -- --strict   # échoue s'il manque quelque chose (à brancher avant la bascule)
```

## Structure

```
src/
  content/              ← tout ce que le client modifie (JSON édités par Decap)
    reglages/parametres.json   coordonnées, horaires, lien Eversports, taille des groupes, SIRET
    pages/                     textes de l'accueil, du praticien, du contact
    pratiques/  tarifs/  creneaux/  temoignages/  faq/
    legal/                     mentions légales, confidentialité, CGV (Markdown, hors CMS)
  components/           en-tête, pied de page, barre mobile, vidéo, pictogrammes, carte…
  layouts/Base.astro    SEO, Open Graph, JSON-LD LocalBusiness + fil d'Ariane
  pages/                les 5 pages + légales + plan du site + 404 + contact/merci
  styles/global.css     tokens du brief §7.1, composants communs
public/
  admin/                Decap CMS (config.yml)
  fonts/                Newsreader et Atkinson Hyperlegible Next, sous-ensemble latin
  media/                vidéos réétalonnées, uploads du CMS
netlify/functions/      proxy OAuth GitHub pour Decap (auth + callback)
scripts/                typographie, aperçu, vérification des contenus
netlify.toml            build, en-têtes de sécurité, redirections 301
```

## Mise en ligne

1. **Dépôt GitHub** `mickael-elisa/axe-et-mouvement` (compte de Mickaël, privé). Pousser ce dossier sur la branche `main`, puis créer la branche `preprod`.
2. **Netlify** : « Add new site » → importer le dépôt. Build et dossier de publication sont lus dans `netlify.toml`.
3. **Application OAuth GitHub** (Settings → Developer settings → OAuth Apps) :
   - Homepage URL : `https://axe-et-mouvement.fr`
   - Callback URL : `https://axe-et-mouvement.fr/.netlify/functions/callback`
   - Dans Netlify → Site settings → Environment variables : `GITHUB_CLIENT_ID` et `GITHUB_CLIENT_SECRET`.
4. Dans `public/admin/config.yml`, remplacer `PROPRIETAIRE/axe-et-mouvement` par le vrai dépôt.
5. **Domaine** : `axe-et-mouvement.fr` (sans www) en domaine principal ; `www.axe-et-mouvement.fr`, `mickaelformpilates.com` et `www.mickaelformpilates.com` en alias (les redirections 301 de `netlify.toml` en dépendent).
6. **Formulaire** : Netlify → Forms → activer la détection, puis notifications email vers l'adresse de Mickaël. Prévoir une alerte à 80 soumissions/mois (quota gratuit : 100).
7. `npm run verifier -- --strict` doit passer.
8. Tester les redirections 301 depuis l'ancien domaine. **Les chemins exacts de l'ancien site Wix sont à relever avant la bascule** : seul `/le-coach` a été vérifié.
9. Mettre à jour la fiche Google Business Profile (nom, site, horaires, photos).

## Utiliser l'interface d'administration

Adresse : `https://axe-et-mouvement.fr/admin/`, connexion avec un compte GitHub autorisé sur le dépôt.

| Pour… | Aller dans |
|---|---|
| changer un prix, un cours, un produit | dans **YouMeThem** (le site affiche automatiquement les changements) |
| publier un témoignage | **Témoignages** → Nouveau → cocher « Publié » (la section apparaît alors sur l'accueil) |
| changer la taille des groupes | **Réglages du site** → Nombre maximum de personnes par groupe (mis à jour partout) |
| changer le portrait | **Textes des pages** → Le praticien → Portrait |

Chaque publication déclenche une reconstruction du site (1 à 2 minutes). Les textes n'acceptent pas de HTML : la mise en page ne peut pas être cassée depuis le CMS. Les espaces insécables et apostrophes typographiques sont ajoutés automatiquement.

## Version 6.21 (administration)

- Liens dans les textes du CMS : `[texte](adresse)`, converti par `scripts/typographie.mjs`. Adresses acceptées : `https://`, `http://`, `/page/`, `#ancre`, `mailto:`, `tel:` (tout le reste, dont `javascript:`, reste du texte brut). Lien vers un autre site : nouvel onglet, `rel="noopener"`, mention « (nouvel onglet) » pour les lecteurs d'écran. Marques retirées dans les titres, attributs et JSON-LD.
- `le-coach.astro` : la marque « [à compléter] » ignore désormais les crochets suivis d'une parenthèse (liens).
- Réglages : « Nom du site » et « Praticien » masqués (`widget: hidden`, valeurs conservées) ; aides sur « Nom complet » et « Baseline » ; aides de mise en forme et guide d'administration complétés (liens).
- JSON-LD de la page Le coach : ajout de la reprogrammation neuro-posturale dans `knowsAbout`.

## Version 6.20

- Accueil, téléphones tenus droit : vidéo verticale dédiée (`public/media/hero-loop-portrait.mp4`, 540×960) et image d'attente recadrée (`hero-frame-portrait.jpg`). Chaque extrait est cadré sur l'action (Mickaël pour les deux premiers, les participantes pour le cours collectif). Choix selon `(max-aspect-ratio: 4/5)`, mis à jour si l'écran change (rotation, fenêtre redimensionnée).

## Version 6.19

- **Domaine principal sans www** : `https://axe-et-mouvement.fr`, comme réglé dans Netlify (qui redirige lui-même `www`). Adresse de référence (`astro.config.mjs`), plan du site (`robots.txt`), redirections et connexion de l'administration (`SITE_PRODUCTION`) alignées ; la règle `axe-et-mouvement.fr` → `www` est supprimée (elle provoquait une boucle de redirection).
- Application OAuth GitHub : Homepage `https://axe-et-mouvement.fr`, callback `https://axe-et-mouvement.fr/.netlify/functions/callback`.

## Version 6.18

- Pied de page : marge basse de 4 rem pour que le badge « Powered by Netlify » (imposé sur l'offre gratuite pour les sites créés depuis le 19 août 2026, retirable seulement en offre payante) ne masque plus le crédit NAO INSIGHT.

## Version 6.17 (administration : brouillons, mise en forme, aide)

- **Brouillon puis publication** (`publish_mode: editorial_workflow`) : rien ne part en ligne sans clic sur « Publier ». Decap crée une branche `cms/…` par modification en cours ; ses déploiements sont en noindex.
- **Mise en forme bornée** dans tous les textes du CMS : `**gras**`, `*italique*`, `==mot en couleur==` (bois de rose foncé `--c-accent-texte`, voile clair sur fond sombre). Converti au build par `scripts/typographie.mjs`, après l'échappement d'Astro : aucune balise saisie ne passe. Marques retirées dans `<title>`, attributs (`alt`, `content`…) et JSON-LD. Rappel en aide sous chaque champ texte long.
- **Guide d'aide** dans l'administration : bouton « Aide » (visible une fois connecté) qui ouvre `public/admin/guide.html` dans un panneau.
- **Sécurité** : les champs « Accès » (Contact) et certifications (Le coach) sont échappés avant affichage (`src/lib/texte.ts`).
- `netlify.toml` : noindex pour tous les déploiements de branche et aperçus (`[context.branch-deploy]`, `[context.deploy-preview]`), qui remplacent les contextes `preprod` et `bac-a-sable`.

## Version 6.16

- « Soins » remplacé, à la demande de Mickaël qui n'est pas thérapeute : section boutique « Pratiques corporelles et posturales, cartes cadeaux », bouton « Pratiques corporelles et cartes cadeaux », ancre `#pratiques-et-cadeaux` (boutons « Prendre rendez-vous » et redirection de l'ancienne boutique mis à jour). Les phrases « ce n'est pas un soin » (Pilates, libération myofasciale) sont gardées.

## Version 6.15 (site d'entraînement à l'administration)

- L'administration se connecte via `https://axe-et-mouvement.fr` (constante `SITE_PRODUCTION` en tête du script de `public/admin/index.html`) : elle ne fonctionne qu'une fois le domaine branché sur Netlify.

- Branche `bac-a-sable` : un site d'entraînement (`https://bac-a-sable--NOM-DU-SITE.netlify.app/admin/`) où Mickaël peut s'exercer dans l'administration sans toucher au vrai site.
- `public/admin/index.html` choisit la branche selon l'adresse : production → `main`, `bac-a-sable--…` → `bac-a-sable` (avec un bandeau jaune), préprod et autres préversions → administration bloquée. La section `backend` a quitté `config.yml` pour ce fichier.
- `netlify.toml` : contexte `bac-a-sable` en `noindex`, comme la préprod.
- Ne jamais fusionner `bac-a-sable` dans une autre branche. Pour la remettre à zéro (et lui donner le code à jour) : `git fetch && git switch bac-a-sable && git reset --hard origin/main && git push --force-with-lease`.

## Version 6.10 à 6.14

- Boucle du hero : le plan extérieur montre maintenant Mickaël qui s'avance vers la caméra en guidant le groupe (vidéo HD, de 20 s à 24,8 s), plan fixe, coupé avant que sa tête n'atteigne la barre de navigation. Plan « équilibre postural » descendu de 80 px (bande du haut complétée par un flou, cachée sous la navigation) pour la même raison. Boucle de 15,5 s.

## Version 6.9

- Page Contact : texte « Studio privé en rez-de-chaussée… Stationnement » et légende du schéma de situation retirés. Le champ « Accès » du CMS est devenu facultatif (rien ne s'affiche s'il est vide).
- Accueil animé, avec retenue : entrée en cascade du hero, apparition des blocs au défilement (décalée carte par carte), petits traits verticaux qui se dessinent, compteurs des chiffres clés, léger dézoom des photos, cartes qui se soulèvent au survol. Tout est coupé si le visiteur a demandé à réduire les animations ; sans JavaScript, tout reste visible. Réglages dans `src/pages/index.astro` (attributs `data-anim`, fin du `<style>` et dernier `<script>`).

## Version 6.8 (préparation GitHub et préprod)

- `.gitignore` complété (`apercu/`, `.env.*`, `Thumbs.db`).
- `netlify.toml` : contexte `preprod`, qui ajoute `X-Robots-Tag: noindex` aux déploiements de la branche `preprod` uniquement.
- Plus de dossier `.git` vide dans l'archive : lancer `git init` comme prévu dans le mode opératoire.
- Administration : dépôt `mickael-elisa/axe-et-mouvement` renseigné dans `public/admin/config.yml`.

## Version 6.7

- Adresse e-mail affichée partout (pied de page, contact, données structurées, mentions légales, CGV, confidentialité) : contact@axe-et-mouvement.fr.
- Formulaire de contact : objet de l'e-mail de notification (« Nouveau message depuis le site Axe & Mouvement »). Le destinataire (contact@axe-et-mouvement.fr) se règle dans Netlify : Forms > Enable form detection, redéployer, puis Forms > Submission notifications > Add notification > Email notification, formulaire « contact ».

## Version 6.6

- **5ᵉ discipline : reprogrammation neuro-posturale (RNP)**, Mickaël étant certifié. Fiche `src/content/pratiques/reprogrammation-neuro-posturale.json` (vidéo du test de vision périphérique, réservable en boutique), pictogramme `neuro`. Section « En formation » supprimée ; « Quatre » devient « Cinq » partout (accueil, mes pratiques, chiffres) ; parcours et certifications mis à jour.
- Équilibre postural : « douleurs » remplacé par « inconforts musculaires et articulaires » (Mickaël n'est pas thérapeute). FAQ : « votre douleur » devient « votre gêne ».
- Réflexologie : nouveau texte « Pour qui ».
- L'exercice tête en bas s'appelle « headstand facing down » (légende vidéo Le coach, texte alternatif accueil).
- Boucle du hero : plan extérieur refait depuis la vidéo originale en HD (net).
- Nouvelles photos : séance d'équilibre postural et séance de réflexologie (Mes pratiques, tableau `photos`), cours sur chaises (accueil, bloc « Le coach », photo entière en paysage, encadrée sur grand écran). Légende vidéo Pilates modifiée.
- Mes pratiques : sommaire (onglets) réécrit. Défilement exact sous le sommaire, onglet actif fiable, la barre défile seule sur mobile sans interrompre la page ; arrivée par lien direct (#section) bien placée.

## Version 6.3 et 6.4

- Mention « Vidéo sans son » retirée des légendes.
- Accueil : bandeau de trois photos supprimé.
- Mes pratiques : photo du bilan postural recadrée serré (4:3) sur Mickaël et la cliente.
- Mes pratiques : bouton « Réserver un cours » (vers le planning) pour les pratiques sans rendez-vous individuel, comme le Pilates.
- **Widget Boutique** : section boutique (`#pratiques-et-cadeaux`) sous « Cartes et tarifs », sur la page Planning et tarifs. Formules = cartes pour venir aux cours ; boutique = soins individuels (équilibre postural, libération myofasciale, réflexologie) et cartes cadeaux. Les boutons « Prendre rendez-vous » de « Mes pratiques » et l'ancienne adresse `/boutique-et-rendez-vous/` (301) y mènent.
- Logo de l'en-tête : symbole plus grand par rapport au texte (capitales réduites de 20 %), logo un peu plus grand à l'écran.

- **Page Boutique supprimée**, menu allégé.

- Boucle du hero : fin du plan « duo » raccourcie (0,9 s retirées, dont la mise au point qui flottait). 15,8 s, 1,8 Mo.
- Photo « Sportifs » : recadrée un peu à droite, affichée entière (pieds visibles).

## Version 6.2 (nouvelles photos et vidéos de Mickaël)

- Photos et vidéos retouchées (exposition, contraste, balance des blancs) et recadrées.
- **Accueil** : bandeau de trois photos refait (reformer, chaise, bilan postural) ; section « Sportifs » illustrée par le short spine au reformer, affichée entière (16:9, jamais rognée ; encadrée à côté du texte à partir de 1200 px).
- **Boucle du hero** : plan extérieur ajouté à la fin (cours en plein air, 4 s, fondu de 0,6 s). Toile de tente recadrée. La source fait 848 × 478 px, le plan est donc moins net que les autres, ce qui passe sous le voile du hero.
- **Le coach** : nouveau portrait carré (Mickaël sur le reformer) et vidéo « short spine » sous la citation.
- **Mes pratiques** : la vidéo Pilates devient la correction sur la chaise (recadrée sur Mickaël et la cliente) ; « Équilibre postural » illustré par la photo du bilan postural (photos sans vidéo réglées dans `mes-pratiques.astro`, tableau `photos`).
- ⚠️ Accord écrit des clientes visibles sur les photos et vidéos à conserver.

## Version 6 (avenant n° 1 : YouMeThem, et nouveau logo)

- **Réservation via YouMeThem** (remplace Eversports) : trois widgets intégrés dans les pages.
  - « Planning et tarifs » : widget Planning (`#youmethemCalendarWidget`) et widget Formules (`#youmethemFormulesWidget`), chacun précédé d'un court texte pour le référencement.
  - Nouvelle page « Boutique et rendez-vous » (`/boutique-et-rendez-vous/`) : widget Boutique (`#youmethemShopWidget`), cartes cadeaux et séances individuelles. Ajoutée au menu ; bouton « Prendre rendez-vous » sur les pratiques concernées (case à cocher dans le CMS).
  - Scripts chargés uniquement sur ces deux pages, en fin de page (`defer`). Composant `src/components/WidgetYouMeThem.astro`, styles en fin de `global.css` (sélecteurs génériques : à affiner une fois le site en ligne).
  - Message de secours si un widget n'affiche rien au bout de 10 s (ou sans JavaScript) : téléphone, et lien vers la page publique YouMeThem si elle est renseignée dans les Réglages.
  - Tous les boutons « Réserver » pointent vers le planning du site. Sécurité (CSP) ouverte à `*.youmethem.fr` dans `netlify.toml`.
  - Le planning et la grille tarifaire faits main, et leurs rubriques dans le CMS, sont retirés : ces informations se gèrent désormais dans YouMeThem.
  - Pages légales mises à jour (YouMeThem comme sous-traitant et module de réservation).
- **Nouveau logo**, à partir du SVG fourni : symbole d'origine (profil, vertèbres, parenthèses) ; texte recomposé en Newsreader capitales espacées, esperluette en italique ; dessin en brun `#45362A`, vertèbres et esperluette en bois de rose `#B8706E` (sur fond sombre : crème et `#E7C3BB`).
  - `public/logo/axe-et-mouvement-{horizontal,vertical,symbole}-{couleur,creme,noir}.svg`, favicon redessiné épaissi pour les petites tailles, image de partage refaite.
  - L'en-tête utilise la version horizontale en ligne (`src/assets/logo/horizontal-variables.svg`), couleurs pilotées par `--logo-trait` et `--logo-point`.

## Version 5 (retours client du 11 novembre)

- **Planning 2026-2027** intégré (lundi à jeudi, 27 créneaux) avec les cinq types de cours de la légende : Collectif appareils, Collectif mixte, Collectif II, Collectif III, Privé / duo. Les jours sans cours sont masqués automatiquement.
- **Grille tarifaire 2026-2027** en tableau (Collectifs, Collectifs appareils, Duo, Privé, Validité), lisible en fiches sur mobile. Combi carte, cours d'essai et moyens de paiement éditables dans « Textes des pages → Tarifs : offres et informations ». Prix de l'équilibre postural et de la réflexologie encore à fournir.
- **CMS** : collections « Tarifs (grille) » et « Planning » refaites pour ce modèle (un prix par type de cours, case vide = non proposé ; un type de cours par créneau).
- Groupes de 8 personnes (réglage du site), répercuté dans la FAQ, les formats de l'accueil et les CGV. CGV : validité des cartes et moyens de paiement mis à jour.
- Page « Le praticien » renommée **« Le coach »** (`/le-coach/`, comme l'ancienne URL Wix).
- Corrections de textes du client (accueil, Le coach, Mes pratiques) et deux nouvelles photos (section « Le coach » et page « Le coach », section « Sportifs »).
- « Pour qui » des pratiques : une ligne par élément dans le CMS crée une liste à puces.

## Version 4.2

- « Très petit groupe » devient **« Petit groupe »** dans tous les titres, étiquettes, filtres et textes (la FAQ garde « les groupes sont très petits »).
- **Formulaire de contact** allégé : champs soulignés d'un filet fin (le bois de rose au focus), libellés en petites capitales, nom/email et téléphone/demande sur deux colonnes, zone de message encadrée d'un filet.

## Version 4

- **Bois de rose décliné sur tout le site** : soulignements des liens et de la navigation (les boutons restent unis), traits décoratifs, étiquettes en petites capitales (précédées d'un trait), filets des listes, puces, numéros (disciplines, pratiques, étapes), parcours du praticien, bordures des encarts, boutons de lecture vidéo, cases à cocher et champs actifs du formulaire, icônes et titres du pied de page, sélection de texte. Sur les fonds sombres, c'est sa version claire `#F1DDD8` qui prend le relais.
- **Section « Où me trouver » retirée de l'accueil** (adresse, horaires et itinéraire restent dans le pied de page et sur la page Contact).

## Version 3

- **Accent Bois de rose `#B8706E`** (fond teinté `#F1DDD8`) : créneaux « très petit groupe », filtres du planning, encart « Première fois ? », grands chiffres de l'accueil, numéros des disciplines, cœur du pied de page. Jamais en texte courant (3,3 sur crème).
- **Planning** : filtres par format (Tous, Très petit groupe, Duo, Individuel) et créneaux codés par couleur. Sans JavaScript, tout reste affiché.
- **Titre du hero** réduit (max. 3,75 rem).
- **Pied de page** : SIRET retiré (il reste dans les mentions légales). Bandeau « © Axe & Mouvement — Tous droits réservés » et « Créé avec ♥ par Adeline, NAO INSIGHT » (lien réglable dans le CMS, Réglages du site).
- Navigation complète affichée à partir de 1320 px (menu en dessous) pour éviter les retours à la ligne.

## Version 2 (retours du 25 septembre)

- **Direction épurée** : photographie pleine largeur, titres Newsreader en graisse légère, texte en **Jost** (remplace Atkinson Hyperlegible, jugée trop fonctionnelle), navigation et boutons en petites capitales espacées, filets fins, pas de cartes ni de pictogrammes.
- **Palette** : le vert forêt est abandonné. Sections sombres en **Noisette `#6E5642`**, pied de page en **brun profond `#2F2620`**, texte et boutons en **brun `#45362A`**. Le vert `#2C4640` ne subsiste que dans le logo. L'or ne porte plus de texte sur les fonds sombres (2,2 sur Noisette) : les accents y passent en Sable.
- **Dernier appel à réserver** sur fond Sable, distinct du pied de page.
- **Ligne verticale de l'axe** supprimée (hero, sections, en-têtes de pages). Il en reste un court trait décoratif au-dessus de certains titres.
- **Bouton pause de la vidéo du hero supprimé** à la demande du client. ⚠️ Écart avec WCAG 2.2, critère 2.2.2 (contenu animé de plus de 5 s sans moyen de pause). La vidéo reste désactivée pour `prefers-reduced-motion` et en mode économie de données.
- **Vidéo d'équilibre postural** retirée de « Mes pratiques » et ajoutée à la fin de la boucle du hero (13 s, 1,3 Mo). Le brief l'avait écartée de l'accueil car le client y apparaît torse nu : à valider, avec son autorisation écrite.
- Accueil : bandeau de trois photos du studio, repères chiffrés, disciplines en quatre colonnes numérotées, sections praticien et sportifs en pleine largeur photo/texte.

## Choix faits pendant l'intégration (version 1)

Ces points sont à valider avec le client au premier tour de retours.

- **Vidéos réétalonnées** : légère correction chaude (bleus désaturés), comme le brief le recommandait (§6.7). Poids équivalents aux fichiers fournis. Les originaux sont conservés dans le dossier de ressources.
- **Portrait provisoire** : en l'absence de portrait, la page « Le praticien » et l'accueil utilisent une image extraite de la vidéo du cours particulier (Mickaël en situation). Mention « Portrait à fournir » affichée.
- **Texte de la page « Le praticien »** : rédaction provisoire à partir de l'entretien de cadrage et du site actuel (intitulés de certifications repris de l'ancienne page « Le coach »). Mention « Texte provisoire » affichée tant que la case correspondante est cochée dans le CMS.
- **Planning** : 9 créneaux d'exemple, marqués « Exemple », pour valider la présentation. À remplacer.
- **Tarifs** : structure proposée (unité, carte, abonnement par format). Tous les prix sont vides et affichés « à compléter ».
- **Carte** : schéma de situation dessiné à l'échelle (communes, Loire, Erdre, rayon de 25 km), pas de fond de carte ni d'iframe. Coordonnées GPS du studio à vérifier (`parametres.json`).
- **Témoignages** : aucun inventé. La section est masquée tant qu'aucun témoignage réel n'est publié.
- **Pages légales** : projets de l'annexe, variante « lien sortant » pour les cookies. Relecture juridique recommandée.

## Recette technique (mesurée sur le build)

- axe-core (WCAG 2.2 AA + bonnes pratiques) : **0 violation** sur les 10 pages, à 1280 px et 390 px.
- Lighthouse mobile, serveur avec compression (v2) : Accueil **96** / Accessibilité **100** / Bonnes pratiques **100** / SEO **100** ; Mes pratiques **97**.
- Accueil : ~310 Ko transférés au premier chargement (vidéo du hero exclue, chargée ensuite). Budget du brief : 500 Ko.
- Aucune largeur de page supérieure à l'écran à 390 px. Menu mobile, onglets du planning (flèches clavier), validation du formulaire testés.

À refaire après mise en ligne : Lighthouse sur l'URL Netlify, test lecteur d'écran (NVDA ou VoiceOver) des parcours réservation et contact, validation JSON-LD dans l'outil de test des résultats enrichis, vérification « aucun cookie » dans l'onglet Application.
