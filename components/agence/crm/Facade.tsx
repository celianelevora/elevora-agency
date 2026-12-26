/**
 * CRM/ERP, dehors, la nuit : une façade de marbre dont une seule arche est allumée, celle que l'on construit pour vous.
 * Composition choisie par Célian le 26/12/2026 (essai A), modèle des autres sections de la page : un très grand titre dans
 * l'ombre du mur, une phrase, puis les arguments en rangée sur le sol, avant le rai de lumière. Le décor est à côté du
 * texte, jamais dessous.
 */
import Mots from '@/components/mouvement/Mots';
import Revele from '@/components/mouvement/Revele';
import Fond from '@/components/agence/lieux/Fond';

interface Props {
  id: string;
  /** Le début du titre, puis les mots en italique. */
  titre: readonly [string, string];
  texte: string;
  points: readonly { titre: string; texte: string }[];
}

export default function Facade({ id, titre, texte, points }: Props) {
  return (
    <section className="li-piece li-sombre cr-facade" aria-labelledby={id}>
      <Fond src="/agence/lieux/crm-arches.webp" largeur={2752} hauteur={1640} bord="bas" tailles={[1600]} />
      {/* les arguments sont au bas de l'écran quand la section arrive : ils entrent dès qu'ils sont visibles */}
      <Revele className="cr-facade__texte" debut="top 98%">
        <h2 id={id} data-revele="lignes"><Mots texte={titre[0]} /> <span className="li-accent"><Mots texte={titre[1]} /></span></h2>
        <p className="li-texte" data-revele="monte">{texte}</p>
        <ul>
          {points.map((p) => (
            <li key={p.titre} data-revele="monte">
              <h3>{p.titre}</h3>
              <p className="li-texte">{p.texte}</p>
            </li>
          ))}
        </ul>
      </Revele>
    </section>
  );
}
