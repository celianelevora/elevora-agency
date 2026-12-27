/**
 * APPLICATION, deux pièces de nuit en colonnes : les trois profils au-dessus de leurs trois maisons éclairées, les quatre étapes
 * au-dessus des quatre moments du chantier (le même écran et le même immeuble, du croquis aux fenêtres allumées). Sur un téléphone,
 * chaque colonne porte son propre morceau de l'image.
 */
import Revele from '@/components/mouvement/Revele';
import Fond from '@/components/agence/lieux/Fond';
import Titre from '@/components/agence/vitrine/Titre';

interface Props { id: string; titre: readonly [string, string, string?]; colonnes: readonly { mot: string; titre: string; texte: string }[]; image: string; classe: string; suite?: boolean }

export default function Colonnes({ id, titre, colonnes, image, classe, suite }: Props) {
  const Liste = suite ? 'ol' : 'ul';
  return (
    <section className={`li-piece li-sombre vi-piece ${classe}`} aria-labelledby={id}>
      <Fond src={`/agence/lieux/${image}.webp`} largeur={2752} hauteur={1573} bord="bas" tailles={[1600]} className="vi-image" />
      <Revele className="vi-texte" debut="top 98%">
        <Titre id={id} mots={titre} className="vi-moyen" />
        <Liste className="vi-colonnes">
          {colonnes.map((c) => (
            <li key={c.titre} data-revele="monte"><p className="vi-mot">{c.mot}</p><h3>{c.titre}</h3><p className="li-texte">{c.texte}</p><span className="vi-vignette" aria-hidden="true" /></li>
          ))}
        </Liste>
      </Revele>
    </section>
  );
}
