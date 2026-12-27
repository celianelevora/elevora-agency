/**
 * LANDING PAGE, les quatre becs, le matin : quatre bassins en escalier, l'eau passe de l'un à l'autre. Un moment clé au-dessus de chaque
 * bec : les textes descendent les marches avec l'eau.
 */
import Revele from '@/components/mouvement/Revele';
import Fond from '@/components/agence/lieux/Fond';
import Titre from '@/components/agence/vitrine/Titre';

interface Props { id: string; titre: readonly [string, string]; moments: readonly { titre: string; texte: string }[] }

export default function Becs({ id, titre, moments }: Props) {
  return (
    <section className="li-piece fo-piece fo-becs" aria-labelledby={id}>
      <Fond src="/agence/lieux/landing-becs.webp" largeur={2752} hauteur={1978} bord="bas" tailles={[1600]} className="fo-image" />
      <Revele className="fo-texte" debut="top 98%">
        <Titre id={id} mots={titre} className="fo-grand" />
        <ul>
          {moments.map((m) => (
            <li key={m.titre} data-revele="monte"><h3 className="cr-sous">{m.titre}</h3><p className="li-texte">{m.texte}</p></li>
          ))}
        </ul>
      </Revele>
    </section>
  );
}
