// Accès aux contenus éditables (fichiers JSON modifiés par Decap CMS).
import parametres from '../content/reglages/parametres.json';
import accueil from '../content/pages/accueil.json';
import praticien from '../content/pages/praticien.json';
import contact from '../content/pages/contact.json';

export { parametres, accueil, praticien, contact };

type Module<T> = { default: T };
const liste = <T extends { ordre?: number }>(mods: Record<string, Module<T>>) =>
  Object.values(mods)
    .map((m) => m.default)
    .sort((a, b) => (a.ordre ?? 0) - (b.ordre ?? 0));

export interface Pratique {
  ordre: number; ancre: string; titre: string; icone: string; accroche: string; verbes: string;
  description: string; pour_qui: string; en_seance: string; ne_fait_pas: string;
  formats: string[]; avertissement: string; video: string; video_legende: string;
  /** Séance individuelle réservable dans la boutique YouMeThem. */
  rendez_vous?: boolean;
}
export interface Temoignage { prenom: string; contexte: string; texte: string; ordre: number; publie: boolean; }
export interface Question { question: string; reponse: string; ordre: number; }

export const pratiques = liste<Pratique>(import.meta.glob('../content/pratiques/*.json', { eager: true }));
export const temoignages = liste<Temoignage>(
  import.meta.glob('../content/temoignages/*.json', { eager: true }),
).filter((t) => t.publie);
export const faq = liste<Question>(import.meta.glob('../content/faq/*.json', { eager: true }));

/** Remplace {taille} par la taille maximale des groupes. Renvoie null si l'info manque. */
export const tailleGroupe = parametres.taille_groupe_max?.trim() || '';

export const telephoneLien = 'tel:+33' + parametres.telephone.replace(/\s/g, '').replace(/^0/, '');

export const adresseLigne = `${parametres.adresse.rue}, ${parametres.adresse.code_postal} ${parametres.adresse.ville}`;

export const itineraire =
  'https://www.google.com/maps/dir/?api=1&destination=' +
  encodeURIComponent(adresseLigne);

