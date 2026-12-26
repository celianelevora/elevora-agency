/** TARIFS, un étage plus bas : le mur de marbre bleu nuit porte le texte, puis trois arches ouvrent sur le crépuscule. */
import Mots from '@/components/mouvement/Mots';
import Revele from '@/components/mouvement/Revele';
import Fond from '@/components/agence/lieux/Fond';

export default function Nuit({ principes }: { principes: readonly { t: string; d: string }[] }) {
  return (
    <section className="li-piece li-sombre ta-nuit" aria-labelledby="ta-nuit-titre">
      <Fond src="/agence/lieux/tarifs-nuit.webp" largeur={2752} hauteur={1724} bord="bas" tailles={[1600]} />
      <Revele className="ta-nuit__dedans">
        <h2 id="ta-nuit-titre" data-revele="lignes">
          <Mots texte="Transparent," /> <span className="li-accent"><Mots texte="du premier échange à la facture." /></span>
        </h2>
        <ul>
          {principes.map(({ t, d }) => (
            <li key={t} data-revele="monte">
              <h3>{t}</h3>
              <p className="li-texte">{d}</p>
            </li>
          ))}
        </ul>
      </Revele>
    </section>
  );
}
