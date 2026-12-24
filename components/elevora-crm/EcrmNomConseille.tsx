/** L'offre conseillée, en grand et en gras (retour du 24/12/2026) : c'est la première chose qu'on lit. */
import { QUIZ } from '@/lib/elevora-crm/copy';

export default function EcrmNomConseille({ nom }: { nom: string }) {
  return (
    <p className="tf-conseil__nom">
      <span>{QUIZ.conseil} </span>
      <strong>{nom}</strong>
    </p>
  );
}
