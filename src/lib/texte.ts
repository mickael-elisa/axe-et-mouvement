/** Échappe le HTML d'un texte saisi dans le CMS, avant tout traitement. */
export const echapper = (t: string) =>
  String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
