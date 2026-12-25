/**
 * CRM/ERP, une galerie la nuit : trois vrais écrans du CRM (compte de démonstration), encadrés, chacun sous sa lampe, et
 * une raison sous chaque cadre. Le mur, les cadres et les reflets sont dans l'image ; les écrans sont posés dessus, nets.
 */
import Mots from '@/components/mouvement/Mots';
import Revele from '@/components/mouvement/Revele';
import Fond from '@/components/agence/lieux/Fond';

interface Props {
  id: string;
  titre: string;
  raisons: readonly { titre: string; texte: string }[];
  /** Un écran par raison, dans l'ordre : le nom du fichier dans public/produit/ecrans, et ce qu'on y voit. */
  ecrans: readonly { fichier: string; alt: string }[];
  legende: string;
}

export default function Galerie({ id, titre, raisons, ecrans, legende }: Props) {
  return (
    <section className="li-piece li-sombre cr-galerie" aria-labelledby={id}>
      <Fond src="/agence/lieux/crm-galerie.webp" largeur={2752} hauteur={1747} bord="bas" tailles={[1600]} className="cr-galerie__image" />
      <Revele className="cr-galerie__texte">
        <h2 id={id} data-revele="lignes"><Mots texte={titre} /></h2>
        <ul>
          {raisons.map((r, i) => (
            <li key={r.titre}>
              <img
                src={`/produit/ecrans/${ecrans[i].fichier}-1440.webp`} srcSet={`/produit/ecrans/${ecrans[i].fichier}-720.webp 720w, /produit/ecrans/${ecrans[i].fichier}-1440.webp 1440w`}
                sizes="(min-width: 1180px) 26vw, (min-width: 700px) 45vw, 88vw" width={1440} height={900} alt={ecrans[i].alt} loading="lazy" decoding="async"
              />
              <div data-revele="monte">
                <h3>{r.titre}</h3>
                <p className="li-texte">{r.texte}</p>
              </div>
            </li>
          ))}
        </ul>
        <p className="cr-galerie__legende" data-revele="monte">{legende}</p>
      </Revele>
    </section>
  );
}
