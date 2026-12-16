/**
 * Lien vers le CRM/ERP sur mesure, en haut des pages de sites et d'applications
 * (D1, 16/12/2026 : ce sont des compléments du CRM/ERP). Apparition du système de mouvement.
 */
import Link from 'next/link';
import Revele from '@/components/mouvement/Revele';

export default function LienCrmErp({ color }: { color: string }) {
  return (
    <Revele>
      <p data-revele="monte" style={{ margin: '0 0 14px', fontSize: 14, lineHeight: 1.6, color }}>
        Un complément de notre métier principal :{' '}
        <Link href="/services/crm-outil-de-gestion" style={{ color, fontWeight: 600, textDecoration: 'underline', textUnderlineOffset: 4 }}>
          le CRM/ERP sur mesure
        </Link>
      </p>
    </Revele>
  );
}
