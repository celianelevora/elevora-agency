/** MÉTHODE, la fin : une pièce sombre, une haute porte entrouverte, la lumière rose qui traverse le sol. */
import Fond from '@/components/agence/lieux/Fond';

const PILIERS = [
  { titre: 'Écoute active', texte: 'On pose les bonnes questions.' },
  { titre: 'Analyse précise', texte: 'On identifie vos vrais besoins.' },
  { titre: 'Stratégie claire', texte: 'On construit un plan d’action concret.' },
] as const;

export default function Porte() {
  return (
    <section className="li-piece li-sombre me-porte" aria-labelledby="comprendre">
      <Fond src="/agence/lieux/methode-porte.webp" largeur={2752} hauteur={1842} bord="bas" tailles={[1600]} />
      <div className="me-porte__texte">
        <h2 id="comprendre">
          Comprendre <span className="li-accent">avant d’agir,</span> c’est faire mieux.
        </h2>
        <p className="li-texte">
          Chaque projet commence par l’écoute et l’analyse. Nous prenons le temps de comprendre vos enjeux pour construire des
          solutions sur-mesure, utiles et durables.
        </p>
        <ul>
          {PILIERS.map((p) => (
            <li key={p.titre}>
              <h3>{p.titre}</h3>
              <p className="li-texte">{p.texte}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
