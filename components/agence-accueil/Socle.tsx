import Link from 'next/link';
import Soir from './Soir';

/** 08, l'invitation : le temple au soir puis la nuit, et devant lui un seul geste, sur une grille nette. */
export default function Socle() {
  return (
    <section className="ga-place ga-sombre" id="projet" aria-labelledby="ga-place-titre">
      <Soir />
      <div className="ga-place__tete">
        <h2 id="ga-place-titre">La place est prête.</h2>
        <div className="ga-place__action">
          <p className="ga-texte">Il ne manque que votre nom sur la pierre.</p>
          <Link href="/demarrer-un-projet" className="ga-bouton">
            Démarrer un projet
          </Link>
        </div>
      </div>
      <p className="ga-place__faits">
        Premier échange gratuit et sans engagement. Pour un site, devis ferme sous 5&nbsp;jours ; pour un CRM/ERP, un premier
        chiffrage puis un audit.
      </p>
    </section>
  );
}
