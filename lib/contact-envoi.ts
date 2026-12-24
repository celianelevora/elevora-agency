/**
 * lib/contact-envoi.ts : envoi des formulaires Contact et Démarrer un projet, côté navigateur.
 * Dit la vraie raison d'un refus : contrôle d'abord sur place, puis reprend le message du serveur.
 */
import { champsManquants, phraseManquants, type TypeDemande } from './contact-champs';
import { MAX_ATTACHMENT_BYTES, isValidEmail } from './contact-securite';

export type Envoi = { ok: true; pieceRefusee: boolean } | { ok: false; erreur: string };

const SECOURS = 'Une erreur est survenue lors de l’envoi. Merci de réessayer dans un instant.';

/** Signale les cases en cause aux lecteurs d'écran ; les autres ne le sont plus. */
function marquer(form: HTMLFormElement, noms: string[]) {
  for (const el of Array.from(form.elements)) {
    const nom = el.getAttribute('name');
    if (nom && noms.includes(nom)) el.setAttribute('aria-invalid', 'true');
    else el.removeAttribute('aria-invalid');
  }
}

export async function envoyerDemande(form: HTMLFormElement, type: TypeDemande): Promise<Envoi> {
  const donnees = new FormData(form);
  const manquants = champsManquants(type, (nom) => donnees.get(nom));
  marquer(form, manquants.map(([nom]) => nom));
  if (manquants.length > 0) return { ok: false, erreur: phraseManquants(manquants) };

  // Même règle que le serveur : celle du navigateur refuse des adresses accentuées pourtant correctes.
  if (!isValidEmail(String(donnees.get('email')).trim())) {
    marquer(form, ['email']);
    return { ok: false, erreur: 'L’adresse email n’est pas valide. Exemple : prenom@entreprise.fr' };
  }

  if (!donnees.get('rgpd')) {
    marquer(form, ['rgpd']);
    return { ok: false, erreur: 'Merci de cocher la case d’acceptation de la politique de confidentialité pour envoyer votre demande.' };
  }

  const piece = donnees.get('attachment');
  if (piece instanceof File && piece.size > MAX_ATTACHMENT_BYTES) {
    marquer(form, ['attachment']);
    return { ok: false, erreur: 'La pièce jointe dépasse 5 Mo.' };
  }

  let reponse: Response;
  try {
    reponse = await fetch('/api/contact', { method: 'POST', body: donnees });
  } catch {
    return { ok: false, erreur: 'Connexion impossible. Vérifiez votre réseau puis réessayez.' };
  }
  // Un proxy peut répondre par une page au lieu de notre message : la phrase de secours prend alors le relais.
  const corps = (await reponse.json().catch(() => null)) as { error?: unknown; piece_refusee?: unknown } | null;
  if (reponse.ok) return { ok: true, pieceRefusee: corps?.piece_refusee === true };
  return { ok: false, erreur: typeof corps?.error === 'string' && corps.error ? corps.error : SECOURS };
}

/** Retour en haut après l'envoi, sans glissement pour qui a demandé moins de mouvements. */
export function remonter() {
  const reduit = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  window.scrollTo({ top: 0, behavior: reduit ? 'auto' : 'smooth' });
}
