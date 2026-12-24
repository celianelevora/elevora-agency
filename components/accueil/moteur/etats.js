/**
 * L'état de l'accueil, lu par le CSS : posé sur les en-têtes (`.acc-tete`) et sur la scène (`.acc-piste`), jamais
 * sur <html>, pour que le reste de la page ne soit pas recalculé à chaque image.
 *
 * Classes : anime (la scène est jouable), pret (la 3D est affichée), passe (bascule en cours), descend (la
 * descente a commencé), clair (le jour se lève en bas de scène), compris (le visiteur a déjà basculé),
 * leger (petite carte graphique), sans3d (repli), chauffe (préparation cachée), signale (écran scindé : un premier geste
 * montre les bords).
 * Variables : --b (0 agence, 1 logiciel), --front (front de nuage), --v (voile), --pres (souris près du bord ; --pg et
 * --pd pour les deux bords de l'écran scindé), --U (unité de dessin des écrans).
 */
export function creerEtats(...cibles) {
  return {
    classe(nom, oui) {
      for (const e of cibles) e.classList.toggle(nom, oui);
    },
    a: (nom) => cibles[0].classList.contains(nom),
    data(cle, valeur) {
      for (const e of cibles) if (e.dataset[cle] !== valeur) e.dataset[cle] = valeur;
    },
    variable(cle, valeur) {
      for (const e of cibles) e.style.setProperty(cle, valeur);
    },
  };
}

/** La piste change de hauteur (`changer`) ; la suite de la page garde sa place sous les yeux. */
export function sansBouger(piste, changer) {
  const place = () => piste.offsetHeight + parseFloat(getComputedStyle(piste.nextElementSibling ?? piste).marginTop || '0'),
    y = window.scrollY,
    avant = place();
  changer();
  const apres = place();
  if (y > window.innerHeight * 0.5 && apres !== avant) window.scrollTo({ top: y + apres - avant, behavior: 'instant' });
}

/** La place gardée au retour du navigateur (CoquilleAccueil) est rendue : la scène a pris la sienne. */
export function rendrePlace(piste) {
  delete piste.dataset.retour;
  piste.style.removeProperty('min-height');
}
