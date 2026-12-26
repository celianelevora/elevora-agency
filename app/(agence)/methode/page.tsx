/**
 * MÉTHODE (26/12/2026) : un chemin. L'ouverture montre les quatre portes à passer ; puis quatre pages se déroulent l'une sur
 * l'autre, chacune un endroit à part (la montée, la rive de nuit, le chantier, l'amphore) ; la fin est une porte entrouverte.
 * Décors et mise en page : components/agence/methode/. Les mots des étapes restent ici : les contrôles du site les lisent.
 */
import StructuredData from '@/components/StructuredData';
import { howToSchema, breadcrumbSchema, metaPage } from '@/lib/seo';
import type { Metadata } from 'next';
import Chemin from '@/components/agence/methode/Chemin';
import Deroule from '@/components/agence/methode/Deroule';
import Etape from '@/components/agence/methode/Etape';
import Porte from '@/components/agence/methode/Porte';
import '@/components/agence/lieux/lieux.css';
import '@/components/agence/methode/methode.css';

export const metadata: Metadata = metaPage({
  path: '/methode',
  title: 'Méthode Elevora en 4 étapes : CRM/ERP et site web',
  description:
    'Audit et cadrage, conception, construction, mise en route : notre méthode en 4 étapes, avec devis ferme et suivi de 30 jours inclus.',
});

export default function MethodePage() {
  return (
    <>
      <StructuredData
        data={[breadcrumbSchema([{ name: 'Accueil', path: '/' }, { name: 'Méthode', path: '/methode' }]), howToSchema({
          name: 'La méthode Elevora en 4 étapes',
          description:
            "De l'audit à la mise en route : audit et cadrage, conception, construction, mise en route.",
          steps: [
            {
              name: 'Audit et cadrage',
              text: 'Audit du besoin, atelier de découverte, objectifs business, contraintes techniques, devis ferme. ~1 semaine.',
            },
            {
              name: 'Conception',
              text: 'Conception directement dans votre futur outil ou site, validé page par page sur une URL privée. Deux allers-retours d’ajustement inclus.',
            },
            {
              name: 'Construction',
              text: 'Code propre par sprints hebdomadaires, environnement de test partagé. Durée selon le type de projet : landing page 2 à 4 semaines, site vitrine 4 à 8 semaines, boutique en ligne 6 à 10 semaines, CRM/ERP sur mesure 6 à 12 semaines, application web ou mobile 8 à 16 semaines, de l’audit à la mise en ligne.',
            },
            {
              name: 'Mise en route',
              text: 'Mise en ligne, formation à la gestion, suivi 30 jours inclus. ~1 semaine + suivi.',
            },
          ],
        })]}
      />
      <article className="li" aria-label="La méthode Elevora en 4 étapes">
        <Deroule>
          <Chemin />
          <Etape
            lieu="montee" numero="01" mention="Audit et cadrage · ~ 1 semaine"
            titre={<><span className="me-ligne">On comprend</span> <span className="me-ligne"><span className="li-accent">avant</span> d’agir.</span></>}
            texte="D’abord un audit de votre façon de travailler : votre métier, vos clients, vos outils. Puis le cadrage : on définit les objectifs concrets et les indicateurs qui diront si c’est réussi."
            points={['Audit du besoin : atelier de découverte (2 à 3 heures)', 'Analyse de la concurrence et des références', 'Définition des objectifs business chiffrés', 'Rédaction du brief technique']}
            emporte={{ titre: 'Ce avec quoi vous repartez', quoi: ['Une note de cadrage qui synthétise tout', 'Un planning prévisionnel détaillé', 'Un devis ferme, valable 30 jours'] }}
          />
          <Etape
            lieu="rive" sombre numero="02" mention="Conception · selon le projet"
            titre={<><span className="me-ligne">On dessine.</span> <span className="me-ligne">Vous <span className="li-accent">validez.</span></span></>}
            texte="On monte vos pages en maquettes cliquables sur une URL privée. Vous cliquez, vous naviguez, vous testez en conditions réelles. Deux allers-retours d’ajustement sont inclus à cette étape."
            points={['Direction artistique sur 2⁠-⁠3 pistes', 'Maquettes haute-fidélité cliquables des pages utiles', 'Aperçu navigable sur URL privée, sur tous vos écrans', 'Deux allers-retours d’ajustement inclus']}
            emporte={{ titre: 'Ce avec quoi vous repartez', quoi: ['Maquettes haute-fidélité cliquables des pages utiles', 'Charte graphique appliquée à l’ensemble', 'Aperçu en ligne sur URL privée'] }}
          />
          <Etape
            lieu="chantier" numero="03" mention="Construction · selon le projet"
            titre={<><span className="me-ligne">Du code <span className="li-accent">propre.</span></span> <span className="me-ligne">Pas de magie.</span></>}
            texte="Développement par sprints hebdomadaires. Vous voyez votre outil ou votre site progresser semaine après semaine sur une URL privée. Aucune surprise à la livraison."
            points={['Sprints hebdomadaires avec démos en direct', 'Code propre, commenté, archivé sur GitHub', 'Tests sur tous les navigateurs et mobiles', 'Audit performance et accessibilité avant livraison']}
            emporte={{ titre: 'Ce avec quoi vous repartez', quoi: ['Démos de progression chaque semaine', 'Code source propre, cédé après paiement intégral', 'Performance mesurée avant la livraison'] }}
          />
          <Etape
            lieu="amphore" numero="04" mention="Mise en route · ~ 1 semaine + suivi 30j"
            titre={<><span className="me-ligne">On vous <span className="li-accent">forme.</span></span> <span className="me-ligne">On reste là.</span></>}
            texte="Mise en ligne, formation à l’administration, suivi 30 jours. Vous êtes autonome avec votre outil, et on reste joignables sans facturation cachée."
            points={['Mise en ligne sur votre nom de domaine', 'Formation à la prise en main (site : 1h30, vidéo offerte)', '30 jours de suivi corrections inclus', 'Maintenance de votre site en option, après les 30 jours']}
            emporte={{ titre: 'Ce avec quoi vous repartez', quoi: ['Outil ou site en ligne avec votre nom de domaine', 'Vidéo de formation personnalisée', '30 jours de suivi inclus'] }}
          />
          <Porte />
        </Deroule>
      </article>
    </>
  );
}
