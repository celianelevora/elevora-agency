/**
 * MÉTHODE, l'ouverture : un grand mur calme et, à droite, quatre portes l'une derrière l'autre (une par étape), le jour au
 * bout. L'introduction des étapes vient dessous, seule sur la pierre nue.
 */
import Mots from '@/components/mouvement/Mots';
import Revele from '@/components/mouvement/Revele';
import Fond from '@/components/agence/lieux/Fond';

export default function Chemin() {
  return (
    <section className="li-piece me-chemin">
      <div className="me-chemin__salle li-accueil">
        <Fond src="/agence/lieux/methode-chemin.webp" largeur={2752} hauteur={1701} bord="bas" tailles={[1600]} vite />
        <Revele className="me-chemin__texte">
          <h1 data-revele="lignes">
            <Mots texte="De l’idée à la mise en ligne, un chemin" /> <span className="li-accent"><Mots texte="clair et balisé." /></span>
          </h1>
          <p className="li-texte" data-revele="monte">
            Un projet digital se passe mal quand le client ne sait pas où il en est, ce qu’on attend de lui, et combien ça va
            coûter. On a structuré notre méthode pour que ces trois informations soient toujours sur la table.
          </p>
          <ul className="me-reperes" data-revele="monte">
            <li>Devis ferme</li>
            <li>Livraison annoncée</li>
            <li>Suivi 30 jours offert</li>
          </ul>
        </Revele>
      </div>
      <Revele className="me-chemin__suite">
        <h2 data-revele="lignes">
          <Mots texte="Chaque étape a un" />{' '}
          <span className="me-colle"><span className="li-accent"><Mots texte="objectif" /></span><Mots texte="," /></span>{' '}
          <Mots texte="une durée et un livrable." />
        </h2>
        <p className="li-texte" data-revele="monte">
          Pas de jargon, pas de zone floue. À la fin de chaque étape, vous savez exactement ce que vous avez en main et ce qui
          vient ensuite. Vous gardez la main du début à la fin.
        </p>
      </Revele>
    </section>
  );
}
