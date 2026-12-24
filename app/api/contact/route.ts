import { NextRequest, NextResponse } from 'next/server';
import { Resend } from 'resend';
import { rateLimit, getClientIp } from '@/lib/rate-limit';
import { champsManquants, phraseManquants } from '@/lib/contact-champs';
import {
  MAX_ATTACHMENT_BYTES, MAX_MULTIPART_BODY_BYTES, MAX_TEXT_BODY_BYTES, cleanLine, contentKind, isAllowedOrigin, isValidEmail, mailtoHref,
  nameForThirdParty, normalise, parseEntries, readBodyCapped, safeAttachmentName, textForThirdParty,
} from '@/lib/contact-securite';

// Le client Resend n'est créé qu'au moment d'envoyer : un `new Resend()` au chargement du fichier lève une erreur
// quand la clé manque, ce qui faisait échouer `next build` (collecte des données de page) sans la variable.
function getResend(): Resend | null {
  const key = process.env.RESEND_API_KEY;
  return key ? new Resend(key) : null;
}

// Boîte interne qui reçoit les demandes
const TO = 'contact@elevora-agency.com';
// Expéditeurs (même adresse vérifiée, libellés différents)
const FROM_NOTIF = 'Elevora — Formulaire <contact@elevora-agency.com>';
const FROM_CONTACT = 'Elevora <contact@elevora-agency.com>';

// ---- Sécurité ----
// Les règles (origines, formats, longueurs, pièce jointe) sont dans lib/contact-securite.ts.
// Plafonds d'envoi, tous visiteurs confondus : ils tiennent même si quelqu'un change d'adresse à chaque essai.
const HOUR = 60 * 60_000;
/** Par visiteur, sur dix minutes : demandes complètes, puis requêtes de toute sorte (un champ oublié ne compte que dans les secondes). */
const VISITOR_WINDOW = 10 * 60_000;
const MAX_SENDS_PER_VISITOR = 5;
const MAX_REQUESTS_PER_VISITOR = 30;
const MAX_NOTIFICATIONS_PER_HOUR = 60;
const MAX_CONFIRMATIONS_PER_HOUR = 30;
const MAX_CONFIRMATIONS_PER_RECIPIENT_PER_DAY = 3;

// Neutralise le HTML dans les valeurs saisies
function esc(v: unknown): string {
  if (v === undefined || v === null || v === '') return '—';
  return String(v)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// ---- Système de design e-mail (tables + inline styles, compatibles Outlook) ----
// Palette : ink (encre navi) + or, sur fond crème chaud. Fini le tableau zébré et
// l'accent magenta : hiérarchie éditoriale, espacements généreux = perçu premium.

const SERIF = "Georgia,'Times New Roman',serif";
const SANS = "'Helvetica Neue',Helvetica,Arial,sans-serif";
const INK = '#15151F';        // encre / masthead / titres
const INK2 = '#33333F';       // texte courant
const MUTE = '#7C7C88';       // texte secondaire
const GOLD = '#B08A3E';       // or (contraste sur blanc)
const GOLD_L = '#C6A35A';     // or clair (sur fond sombre)
const CANVAS = '#EDEAE4';     // fond extérieur crème
const HAIR = '#ECEAF0';       // filets
const SOFT = '#F6F5F1';       // cartes douces

// Enveloppe fluid-hybride : centrée, 600px cappé, coins arrondis, préheader caché.
function shell(inner: string, preheader = ''): string {
  return `
  <div style="margin:0;padding:0;background:${CANVAS};">
    <div style="display:none;max-height:0;overflow:hidden;opacity:0;font-size:1px;line-height:1px;color:${CANVAS};mso-hide:all;">${preheader}&#8203;&#8203;&#8203;&#8203;&#8203;&#8203;&#8203;&#8203;</div>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${CANVAS};">
      <tr><td align="center" style="padding:40px 14px;">
        <!--[if mso]><table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0"><tr><td><![endif]-->
        <table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" align="center" style="width:100%;max-width:600px;background:#FFFFFF;border-radius:20px;overflow:hidden;border:1px solid ${HAIR};">
          ${inner}
        </table>
        <table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" align="center" style="width:100%;max-width:600px;">
          <tr><td align="center" style="padding:24px 20px 6px;font-family:${SANS};font-size:11px;letter-spacing:.4px;color:#A0A0AC;line-height:1.7;">
            Elevora — Agence digitale &#183; Nantes, France<br>
            <a href="https://elevora-agency.com" style="color:#A0A0AC;text-decoration:none;">elevora-agency.com</a>
          </td></tr>
        </table>
        <!--[if mso]></td></tr></table><![endif]-->
      </td></tr>
    </table>
  </div>`;
}

// Masthead : fond encre, sur-titre or espacé, titre serif, filet or inséré.
function masthead(eyebrow: string, title: string, subtitle: string): string {
  return `
  <tr><td style="background:${INK};padding:40px 46px 34px;">
    <div style="font-family:${SANS};font-size:10.5px;letter-spacing:3.5px;color:${GOLD_L};text-transform:uppercase;font-weight:700;">${eyebrow}</div>
    <div style="font-family:${SERIF};font-size:29px;line-height:1.25;color:#FBFAF7;margin-top:15px;">${title}</div>
    ${subtitle ? `<div style="font-family:${SANS};font-size:13.5px;line-height:1.55;color:#9C9CB0;margin-top:10px;">${subtitle}</div>` : ''}
  </td></tr>
  <tr><td style="background:${INK};padding:0 46px 4px;"><div style="height:2px;width:46px;background:${GOLD_L};font-size:0;line-height:2px;">&nbsp;</div></td></tr>`;
}

// Champ « définition » : micro-label or en capitales, valeur en dessous, filet bas.
function field(label: string, value: string, isLong = false): string {
  return `
  <tr><td style="padding:0 46px;">
    <div style="padding:17px 0;border-bottom:1px solid ${HAIR};">
      <div style="font-family:${SANS};font-size:10px;letter-spacing:1.8px;text-transform:uppercase;color:${GOLD};font-weight:700;">${label}</div>
      <div style="font-family:${SANS};font-size:15px;line-height:1.55;color:${INK2};margin-top:7px;${isLong ? 'white-space:pre-wrap;' : ''}">${value}</div>
    </div>
  </td></tr>`;
}

// Bouton bulletproof (bgcolor sur le td pour Outlook).
function button(href: string, label: string): string {
  return `
  <table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
    <td align="center" bgcolor="${INK}" style="border-radius:100px;">
      <a href="${href}" style="display:inline-block;padding:15px 34px;font-family:${SANS};font-size:13px;letter-spacing:.4px;color:#FBFAF7;text-decoration:none;font-weight:600;">${label}</a>
    </td>
  </tr></table>`;
}

// Note de pied de carte.
function footerNote(note: string): string {
  return `
  <tr><td style="padding:28px 46px 42px;">
    <div style="border-top:1px solid ${HAIR};padding-top:24px;font-family:${SANS};font-size:12px;line-height:1.7;color:${MUTE};">${note}</div>
  </td></tr>`;
}

// Assemble une liste de champs en ignorant les valeurs vides ('—').
function fieldList(items: Array<[string, string, boolean?]>): string {
  return items
    .filter(([, value]) => value && value !== '—')
    .map(([label, value, isLong]) => field(label, value, isLong))
    .join('');
}

// ---- Mail INTERNE (reçu par Elevora) ----
function internalEmail(formType: string, d: Record<string, any>): { subject: string; html: string } {
  const fullName = `${d.first_name} ${d.last_name}`.trim();
  // Téléphone facultatif : un indicatif seul (« +33 » sans numéro) ne s'écrit pas dans le mail.
  const phone = /^\+\d+\s*$/.test(d.phone_full ?? '') ? d.phone : d.phone_full || d.phone;
  const features = Array.isArray(d.features) ? d.features.join(', ') : d.features;
  const reply = esc(mailtoHref(d.email));
  const mail = `<a href="${reply}" style="color:${GOLD};text-decoration:none;font-weight:600;">${esc(d.email)}</a>`;

  let subject: string;
  let title: string;
  let summary: string;
  let rows: string;

  if (formType === 'start_project') {
    subject = `Nouveau projet — ${d.project_type} — ${fullName}`;
    title = 'Nouvelle demande de projet';
    summary = [esc(d.project_type), `Budget ${esc(d.budget)}`, esc(d.objective)]
      .filter((s) => s && s !== '—')
      .join(' &nbsp;·&nbsp; ');
    rows = fieldList([
      ['Contact', esc(fullName)],
      ['Email', mail],
      ['Téléphone', esc(phone)],
      ['Entreprise', esc(d.company)],
      ['Secteur', esc(d.sector)],
      ['Type de projet', esc(d.project_type)],
      ['Objectif', esc(d.objective)],
      ['Nombre de pages', esc(d.pages)],
      ['Budget', esc(d.budget)],
      ['Délai souhaité', esc(d.deadline)],
      ['Fonctionnalités', esc(features)],
      ['Description', esc(d.description), true],
      ['Identité / charte', esc(d.branding)],
      ['Inspirations', esc(d.inspirations), true],
      ['Contenus disponibles', esc(d.content)],
      ['Message complémentaire', esc(d.extra_message), true],
    ]);
  } else {
    subject = `Contact — ${d.subject} — ${fullName}`;
    title = 'Nouveau message de contact';
    summary = esc(d.subject);
    rows = fieldList([
      ['Contact', esc(fullName)],
      ['Email', mail],
      ['Téléphone', esc(phone)],
      ['Sujet', esc(d.subject)],
      ['Message', esc(d.message), true],
    ]);
  }
  // Un fichier écarté ne disparaît pas en silence : Elevora sait qu'il faut le redemander.
  if (d.attachment_note) rows += field('Pièce jointe non transmise', esc(d.attachment_note));

  const body = `
  <tr><td style="padding:34px 46px 6px;">
    <div style="font-family:${SERIF};font-size:24px;line-height:1.2;color:${INK};">${esc(fullName)}</div>
    <div style="font-family:${SANS};font-size:13px;line-height:1.6;color:${MUTE};margin-top:8px;">${summary}</div>
  </td></tr>
  <tr><td style="height:20px;font-size:0;line-height:20px;">&nbsp;</td></tr>
  ${rows}
  <tr><td style="padding:30px 46px 4px;">
    ${button(reply, `Répondre à ${esc(d.first_name)}`)}
  </td></tr>`;

  const html = shell(
    masthead(
      'Elevora · Notification',
      title,
      formType === 'start_project' ? 'Formulaire « Démarrer un projet »' : 'Formulaire « Contact »',
    ) +
      body +
      footerNote(
        'Répondez directement à cet e-mail pour recontacter le prospect — l\'adresse de réponse est déjà la sienne.',
      ),
    `${title} — ${esc(fullName)}`, // l'aperçu est du HTML comme le reste : échappé
  );

  return { subject, html };
}

// ---- Mail de CONFIRMATION (reçu par le prospect) ----
function confirmEmail(formType: string, d: Record<string, any>): { subject: string; html: string } {
  const nom = nameForThirdParty(d.first_name);
  const prenom = nom ? esc(nom) : '';
  const recapLabel = formType === 'start_project' ? 'Votre projet' : 'Votre demande';
  const recapBrut = textForThirdParty(formType === 'start_project' ? d.project_type : d.subject);
  const recapValue = recapBrut ? esc(recapBrut) : '';

  const body = `
  <tr><td style="padding:44px 46px 0;">
    <div style="font-family:${SERIF};font-size:34px;line-height:1.12;color:${INK};">Merci${prenom ? `, ${prenom}` : ''}.</div>
    <p style="font-family:${SANS};font-size:15.5px;line-height:1.75;color:${INK2};margin:20px 0 0;">
      Votre demande nous est bien parvenue. Nous l'étudions attentivement et revenons vers vous
      <strong style="color:${INK};">sous 48&nbsp;heures ouvrées</strong> avec une première réponse — et, si c'est pertinent, les prochaines étapes.
    </p>
  </td></tr>

  ${recapValue ? `<tr><td style="padding:28px 46px 0;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${SOFT};border-radius:12px;">
      <tr>
        <td width="3" bgcolor="${GOLD}" style="background:${GOLD};border-radius:12px 0 0 12px;font-size:0;line-height:0;">&nbsp;</td>
        <td style="padding:20px 24px;">
          <div style="font-family:${SANS};font-size:10px;letter-spacing:1.8px;text-transform:uppercase;color:${GOLD};font-weight:700;">${recapLabel}</div>
          <div style="font-family:${SERIF};font-size:19px;line-height:1.35;color:${INK};margin-top:8px;">${recapValue}</div>
        </td>
      </tr>
    </table>
  </td></tr>` : ''}

  <tr><td style="padding:30px 46px 0;">
    <div style="border-top:1px solid ${HAIR};padding-top:26px;font-family:${SERIF};font-style:italic;font-size:18px;line-height:1.5;color:${INK};">
      <span style="color:${GOLD};font-style:normal;">&#10022;</span>&nbsp; Un interlocuteur dédié, du devis à la mise en ligne.
    </div>
  </td></tr>

  <tr><td style="padding:28px 46px 0;">
    ${button('https://elevora-agency.com/portfolio', 'Découvrir notre portfolio')}
  </td></tr>

  <tr><td style="padding:32px 46px 8px;">
    <div style="font-family:${SERIF};font-size:19px;color:${INK};">L'équipe Elevora</div>
    <div style="font-family:${SANS};font-size:12px;letter-spacing:.4px;color:${MUTE};margin-top:4px;">Agence digitale &#183; Nantes</div>
  </td></tr>`;

  const html = shell(
    masthead('Elevora · Agence digitale', 'Votre demande est bien reçue', '') +
      body +
      footerNote(
        'Cet e-mail confirme la réception de votre message. Si vous n\'êtes pas à l\'origine de cette demande, vous pouvez l\'ignorer.',
      ),
    `Merci${prenom ? ` ${prenom}` : ''}, votre demande est bien reçue — réponse sous 48h.`,
  );

  return { subject: 'Nous avons bien reçu votre demande — Elevora', html };
}

const refuse = (error: string, status: number, headers?: Record<string, string>) =>
  NextResponse.json({ error }, { status, headers });
const tooMany = (retryAfter: number) =>
  refuse('Trop de tentatives. Merci de réessayer dans quelques minutes.', 429, { 'Retry-After': String(retryAfter) });

export async function POST(request: NextRequest) {
  try {
    // — Vérification d'origine (anti-CSRF / abus d'API tierce) —
    // L'hôte réel est porté par x-forwarded-host derrière le proxy Infomaniak,
    // sinon par l'en-tête Host classique.
    const origin = request.headers.get('origin');
    const fetchSite = request.headers.get('sec-fetch-site');
    const host = request.headers.get('x-forwarded-host') || request.headers.get('host');
    if ((origin || fetchSite === 'cross-site') && !isAllowedOrigin(origin ?? '', host, fetchSite, process.env.NODE_ENV === 'production')) {
      return refuse('Origine non autorisée.', 403);
    }

    // — Plafond de requêtes par IP, avant toute lecture. Celui des envois (5) est compté plus bas, une fois la demande complète :
    //   sinon un visiteur qui oublie un champ épuise ses essais sans avoir rien envoyé. —
    const ip = getClientIp(request);
    const requests = rateLimit(`contact-requetes:${ip}`, { limit: MAX_REQUESTS_PER_VISITOR, windowMs: VISITOR_WINDOW });
    if (!requests.allowed) return tooMany(requests.retryAfter);

    // — Format et taille du corps, avant toute lecture en mémoire —
    const contentType = request.headers.get('content-type');
    const kind = contentKind(contentType);
    if (!kind || !contentType) return refuse('Format de demande non pris en charge.', 415);
    const bytes = await readBodyCapped(request, kind === 'multipart' ? MAX_MULTIPART_BODY_BYTES : MAX_TEXT_BODY_BYTES);
    if (!bytes) return refuse(kind === 'multipart' ? 'La pièce jointe dépasse 5 Mo.' : 'Demande trop volumineuse.', 413);
    const entries = await parseEntries(kind, contentType, bytes);
    if (!entries) return refuse('Demande illisible.', 400);

    // — Champs attendus seulement, en texte, nettoyés et bornés —
    const form = normalise(entries);
    if (!form.ok) return refuse(form.error === 'too_long' ? 'Un champ dépasse la longueur autorisée.' : 'Demande invalide.', 400);

    // — Honeypot anti-spam : champ « confirm_field » invisible. Rempli = bot.
    //   On répond 200 (leurre) sans envoyer d'e-mail. NB : nom volontairement
    //   neutre (pas « website »/« email »…) pour que l'autofill / les
    //   gestionnaires de mots de passe ne le remplissent PAS à la place d'un
    //   vrai visiteur, ce qui ferait perdre des demandes légitimes. —
    if (form.bot) return NextResponse.json({ ok: true }, { status: 200 });

    const data: Record<string, any> = { ...form.data, features: form.features };
    const formType = data.form_type === 'start_project' ? 'start_project' : 'contact_simple';
    const manquants = champsManquants(formType, (nom) => data[nom]);
    if (manquants.length > 0) return refuse(phraseManquants(manquants), 400);

    // Consentement RGPD obligatoire (defense en profondeur : la case est aussi
    // validee cote client, mais un POST direct ne doit pas pouvoir l'eluder).
    if (!['on', 'true', '1'].includes(data.rgpd)) {
      return refuse('Merci de cocher la case d’acceptation de la politique de confidentialité pour envoyer votre demande.', 400);
    }

    if (!isValidEmail(data.email)) return refuse('L’adresse email n’est pas valide.', 400);

    // Sans clé d'envoi, rien ne part : réponse propre (aucun détail de configuration côté visiteur), absence journalisée côté serveur.
    const resend = getResend();
    if (!resend) {
      console.error('Contact : envoi impossible, la variable RESEND_API_KEY est absente ou vide.');
      return refuse('L\'envoi des messages est momentanément indisponible. Merci de réessayer plus tard ou de nous écrire à contact@elevora-agency.com.', 503);
    }

    // Pièce jointe éventuelle (uniquement vers la boîte interne).
    // Sécurité : refus si > 5 Mo ; type, extension et contenu contrôlés (sinon ignorée).
    const attachments: { filename: string; content: Buffer }[] = [];
    if (form.file) {
      if (form.file.size > MAX_ATTACHMENT_BYTES) return refuse('La pièce jointe dépasse 5 Mo.', 400);
      const buf = Buffer.from(await form.file.arrayBuffer());
      const filename = safeAttachmentName(form.file.name, form.file.type.split(';')[0], buf);
      // Fichier non accepté : on n'attache rien mais on n'échoue pas la demande.
      if (filename) attachments.push({ filename, content: buf });
      else data.attachment_note = `${cleanLine(form.file.name).slice(0, 100)} : format non accepté.`;
    }

    // — Envois par visiteur : 5 / 10 minutes, demandes complètes seulement —
    const sends = rateLimit(`contact:${ip}`, { limit: MAX_SENDS_PER_VISITOR, windowMs: VISITOR_WINDOW });
    if (!sends.allowed) return tooMany(sends.retryAfter);

    const global = rateLimit('contact:notifications', { limit: MAX_NOTIFICATIONS_PER_HOUR, windowMs: HOUR, fixed: true });
    if (!global.allowed) {
      console.error('Contact : plafond horaire des envois atteint.');
      return tooMany(global.retryAfter);
    }

    // 1) Mail interne (PRIORITAIRE : c'est la demande qu'on ne veut pas perdre)
    const notif = internalEmail(formType, data);
    const { error: notifErr } = await resend.emails.send({
      from: FROM_NOTIF,
      to: TO,
      replyTo: data.email,
      subject: notif.subject,
      html: notif.html,
      ...(attachments.length ? { attachments } : {}),
    });

    if (notifErr) {
      console.error('Erreur Resend (interne) :', notifErr);
      return refuse('Erreur lors de l\'envoi. Merci de réessayer.', 502);
    }

    // 2) Mail de confirmation au prospect (best effort : ne bloque pas la réponse).
    //    Plafonné par destinataire puis au total : l'adresse saisie peut être celle d'un tiers.
    const sendConfirmation =
      rateLimit(`confirmation:${data.email.toLowerCase()}`, { limit: MAX_CONFIRMATIONS_PER_RECIPIENT_PER_DAY, windowMs: 24 * HOUR }).allowed &&
      rateLimit('contact:confirmations', { limit: MAX_CONFIRMATIONS_PER_HOUR, windowMs: HOUR, fixed: true }).allowed;
    if (sendConfirmation) {
      try {
        const conf = confirmEmail(formType, data);
        const { error: confErr } = await resend.emails.send({
          from: FROM_CONTACT,
          to: data.email,
          replyTo: TO,
          subject: conf.subject,
          html: conf.html,
        });
        if (confErr) console.error('Erreur Resend (confirmation) :', confErr);
      } catch (e) {
        console.error('Confirmation non envoyée :', e);
      }
    }

    return NextResponse.json({ ok: true, ...(data.attachment_note ? { piece_refusee: true } : {}) }, { status: 200 });
  } catch (err) {
    console.error('Erreur API /api/contact :', err);
    return refuse('Erreur serveur. Merci de réessayer.', 500);
  }
}
