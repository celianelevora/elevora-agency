/**
 * Lecteur du sous-ensemble de Markdown des textes légaux du logiciel (content/logiciel/*.json) : titres, citations, listes,
 * tableaux, filets, paragraphes. Il ne change aucun mot. Fichier SANS import.
 */
export type Bloc =
  | { t: 'titre'; niveau: 1 | 2 | 3; texte: string }
  | { t: 'paragraphe' | 'citation'; lignes: string[] }
  | { t: 'liste'; elements: string[] }
  | { t: 'tableau'; tete: string[]; lignes: string[][] }
  | { t: 'filet' };

const DEBUT_DE_BLOC = /^(#{1,3} |> |- |\||---\s*$)/;

const cellules = (ligne: string) => ligne.trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim());

export function lireTexte(texte: string): Bloc[] {
  const lignes = texte.replace(/\r\n/g, '\n').split('\n');
  const blocs: Bloc[] = [];
  let i = 0;
  const prendre = (motif: RegExp) => {
    const prises: string[] = [];
    while (i < lignes.length && motif.test(lignes[i])) prises.push(lignes[i++]);
    return prises;
  };
  while (i < lignes.length) {
    const ligne = lignes[i];
    const titre = ligne.match(/^(#{1,3}) (.*)$/);
    if (!ligne.trim()) i++;
    else if (titre) {
      blocs.push({ t: 'titre', niveau: titre[1].length as 1 | 2 | 3, texte: titre[2].trim() });
      i++;
    } else if (/^---\s*$/.test(ligne)) {
      blocs.push({ t: 'filet' });
      i++;
    } else if (ligne.startsWith('>')) {
      blocs.push({ t: 'citation', lignes: prendre(/^>/).map((l) => l.replace(/^> ?/, '')).filter((l) => l.trim()) });
    } else if (ligne.startsWith('- ')) {
      blocs.push({ t: 'liste', elements: prendre(/^- /).map((l) => l.slice(2).trim()) });
    } else if (ligne.startsWith('|')) {
      const [tete, , ...corps] = prendre(/^\|/);
      blocs.push({ t: 'tableau', tete: cellules(tete), lignes: corps.map(cellules) });
    } else {
      const prises = [lignes[i++]];
      while (i < lignes.length && lignes[i].trim() && !DEBUT_DE_BLOC.test(lignes[i])) prises.push(lignes[i++]);
      blocs.push({ t: 'paragraphe', lignes: prises.map((l) => l.trim()) });
    }
  }
  return blocs;
}

/** Morceau d'une ligne : texte simple, gras, italique, code ou adresse. */
export type Morceau = { t: 'texte' | 'code' | 'adresse'; texte: string } | { t: 'gras' | 'italique'; morceaux: Morceau[] };

export function lireLigne(ligne: string): Morceau[] {
  const motif = /\*\*(.+?)\*\*|`([^`]+)`|\*([^*\s][^*]*)\*|(https?:\/\/[^\s`|<>()]*[^\s`|<>().,;:])/g;
  const morceaux: Morceau[] = [];
  let fin = 0;
  for (const m of ligne.matchAll(motif)) {
    if (m.index > fin) morceaux.push({ t: 'texte', texte: ligne.slice(fin, m.index) });
    if (m[1] !== undefined) morceaux.push({ t: 'gras', morceaux: lireLigne(m[1]) });
    else if (m[2] !== undefined) morceaux.push({ t: 'code', texte: m[2] });
    else if (m[3] !== undefined) morceaux.push({ t: 'italique', morceaux: lireLigne(m[3]) });
    else morceaux.push({ t: 'adresse', texte: m[4] });
    fin = m.index + m[0].length;
  }
  if (fin < ligne.length) morceaux.push({ t: 'texte', texte: ligne.slice(fin) });
  return morceaux;
}

/** Ancre d'un titre : « 6 bis. Données… » devient « 6-bis-donnees… ». */
export const ancre = (titre: string) => titre.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
