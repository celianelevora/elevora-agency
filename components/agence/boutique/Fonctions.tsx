/**
 * SITE E-COMMERCE, les six fonctions, le soir : trois établis sous trois colonnes. Le catalogue et la camionnette, le terminal et le
 * sac en promotion, les caisses et l'écran des ventes. Au téléphone, chaque fonction garde son texte, les établis suivent en une image.
 */
import Revele from '@/components/mouvement/Revele';
import Fond from '@/components/agence/lieux/Fond';
import Titre from '@/components/agence/vitrine/Titre';

interface Props { id: string; titre: readonly [string, string]; fonctions: readonly { titre: string; texte: string }[] }

export default function Fonctions({ id, titre, fonctions }: Props) {
  return (
    <section className="li-piece li-sombre vi-piece bo-fonctions" aria-labelledby={id}>
      <Fond src="/agence/lieux/boutique-fonctions.webp" largeur={2752} hauteur={1573} bord="bas" tailles={[1600]} className="vi-image" />
      <Revele className="vi-texte" debut="top 98%">
        <Titre id={id} mots={titre} className="vi-moyen" />
        <ul>
          {fonctions.map((f, i) => (
            <li key={f.titre} data-revele="monte"><h3 className="cr-sous">{f.titre}</h3><p className="li-texte">{f.texte}</p>{i > 2 && <span className="vi-vignette" aria-hidden="true" />}</li>
          ))}
        </ul>
      </Revele>
    </section>
  );
}
