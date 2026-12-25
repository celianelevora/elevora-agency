/** TARIFS, l'ouverture : on arrive au balcon de la grande salle, sous la voûte. */
import Mots from '@/components/mouvement/Mots';
import Revele from '@/components/mouvement/Revele';
import Fond from '@/components/agence/lieux/Fond';

export default function Voute() {
  return (
    <section className="li-piece ta-voute">
      <Fond src="/agence/lieux/tarifs-voute.webp" largeur={2752} hauteur={1835} bord="bas" vite />
      <Revele className="ta-voute__texte">
        <h1 data-revele="lignes">
          <Mots texte="Le juste prix," /> <span className="li-accent ta-ligne"><Mots texte="annoncé d’avance." /></span>
        </h1>
        <p className="li-texte" data-revele="monte">
          Pas de grille rigide, pas de prix gonflé. On part de votre besoin réel, on cadre le périmètre, et on vous remet un
          devis ferme. Voici nos points de départ.
        </p>
      </Revele>
    </section>
  );
}
