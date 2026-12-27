/**
 * SITE VITRINE, le socle, au grand jour : un olivier pousse sur un socle de pierre, d'autres blocs attendent pour l'agrandir, le serveur
 * est à côté. À gauche, sous le texte, les deux garanties : une ligne de devis à 0 €, et un calendrier de trente jours.
 */
import Revele from '@/components/mouvement/Revele';
import Fond from '@/components/agence/lieux/Fond';
import Titre from './Titre';

interface Props {
  id: string;
  titre: readonly [string, string, string];
  texte: string;
  frais: { valeur: string; legende: string; lignes: readonly (readonly [string, string])[] };
  suivi: { valeur: string; legende: string; jours: number };
}

export default function Socle({ id, titre, texte, frais, suivi }: Props) {
  return (
    <section className="li-piece vi-piece vi-socle" aria-labelledby={id}>
      <Fond src="/agence/lieux/vitrine-socle.webp" largeur={2752} hauteur={1573} bord="bas" tailles={[1600]} className="vi-image" />
      <Revele className="vi-texte">
        <Titre id={id} mots={titre} className="vi-moyen" />
        <p className="li-texte vi-suite" data-revele="monte">{texte}</p>
        <ul className="vi-garanties">
          <li data-revele="monte">
            <p className="vi-garantie"><strong>{frais.valeur}</strong> {frais.legende}</p>
            <dl>{frais.lignes.map(([nom, etat]) => <div key={nom}><dt>{nom}</dt><dd>{etat}</dd></div>)}</dl>
          </li>
          <li data-revele="monte">
            <p className="vi-garantie"><strong>{suivi.valeur}</strong> {suivi.legende}</p>
            <div className="vi-jours" aria-hidden="true">{Array.from({ length: suivi.jours }, (_, i) => <span key={i}>{i + 1}</span>)}</div>
          </li>
        </ul>
      </Revele>
    </section>
  );
}
