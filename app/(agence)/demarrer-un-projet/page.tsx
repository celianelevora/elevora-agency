import type { Metadata } from 'next';
import StartProjectForm from '@/components/StartProjectForm';
import Loggia from '@/components/agence/loggia/Loggia';
import Mots from '@/components/mouvement/Mots';
import StructuredData from '@/components/StructuredData';
import { breadcrumbSchema, metaPage } from '@/lib/seo';

export const metadata: Metadata = metaPage({
  path: '/demarrer-un-projet',
  title: 'Démarrer un projet avec Elevora : brief & devis ferme',
  description:
    'Démarrez votre projet web avec Elevora. Présentez votre besoin via un brief détaillé : on revient vers vous avec une réponse précise et un devis ferme.',
});

export default function StartProjectPage() {
  return (
    <>
      <StructuredData data={breadcrumbSchema([{ name: 'Accueil', path: '/' }, { name: 'Démarrer un projet', path: '/demarrer-un-projet' }])} />
      <Loggia
        image="projet"
        titre={<><Mots texte="Parlons de " /><em className="li-accent"><Mots texte="votre projet" /></em><Mots texte="." /></>}
        phrase="Quelques minutes pour nous présenter votre projet en détail. Plus vous nous donnez d'informations, plus notre réponse sera précise et adaptée à votre situation."
      >
        <StartProjectForm />
      </Loggia>
    </>
  );
}
