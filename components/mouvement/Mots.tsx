/**
 * Texte d'un titre découpé en mots, pour la variante « lignes » de <Revele> : chaque mot a son masque,
 * et ceux d'une même ligne montent ensemble. Le texte reste le même dans la page (lisible sans
 * JavaScript, par les lecteurs d'écran et les moteurs) ; les espaces insécables restent dans leur mot.
 */
export default function Mots({ texte }: { texte: string }) {
  return (
    <>
      {texte.split(/( +)/).map((morceau, i) =>
        morceau === '' || /^ +$/.test(morceau) ? (
          morceau
        ) : (
          <span key={i} className="m-mot">
            <span>{morceau}</span>
          </span>
        ),
      )}
    </>
  );
}
