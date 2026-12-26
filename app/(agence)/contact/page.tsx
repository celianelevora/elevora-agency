import type { Metadata } from 'next';
import ContactSimpleForm from '@/components/ContactSimpleForm';
import Loggia from '@/components/agence/loggia/Loggia';
import Mots from '@/components/mouvement/Mots';
import StructuredData from '@/components/StructuredData';
import { breadcrumbSchema, metaPage } from '@/lib/seo';

export const metadata: Metadata = metaPage({
  path: '/contact',
  title: 'Contact Elevora : parlons de votre projet web',
  description:
    'Contactez Elevora, agence web à Nantes. Une question, un devis, un projet en tête ? Remplissez le formulaire : on vous répond sous 48 heures ouvrées.',
});

export default function ContactPage() {
  return (
    <>
      <StructuredData data={breadcrumbSchema([{ name: 'Accueil', path: '/' }, { name: 'Contact', path: '/contact' }])} />
      <Loggia
        image="contact"
        titre={<><Mots texte="Une question, " /><em className="li-accent"><Mots texte="un échange" /></em><Mots texte=" ?" /></>}
        phrase="Un renseignement, un projet en tête, ou simplement l'envie d'en parler ? Remplissez ce formulaire : on revient vers vous sous 48 heures ouvrées."
      >
        <ContactSimpleForm />
      </Loggia>
    </>
  );
}
