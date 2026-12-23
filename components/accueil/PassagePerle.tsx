import CommutateurUnivers from '@/components/CommutateurUnivers';

/**
 * (Classe « acc-perle » : « passage » est déjà celle du rideau de components/mouvement/passage.css.)
 * La perle posée sur la scène : le même objet pour les deux en-têtes, il ne disparaît jamais pendant la bascule.
 * Plus bas dans la page, celle de l'en-tête de chaque univers prend sa place (entetes.css).
 */
export default function PassagePerle({ actuel }: { actuel: 'agence' | 'produit' }) {
  return (
    <div className="passage-rang">
      <CommutateurUnivers actuel={actuel} className="acc-perle" />
    </div>
  );
}
