/**
 * Elevora CRM — contrôle de forme des réponses de l'API publique du SaaS.
 * Une réponse inattendue est refusée (la page affiche alors « tarifs indisponibles »).
 * Seuls `import type` : chargé aussi par les contrôles `node`.
 */
import type { Catalog, Quote } from './types';

// Bornes larges, bien au-dessus du catalogue réel : elles arrêtent une réponse aberrante qui figerait la page.
const MAX_NUMBER = 100_000_000;
const isInt = (v: unknown): v is number => typeof v === 'number' && Number.isInteger(v) && v >= 0 && v <= MAX_NUMBER;
const isIntOrNull = (v: unknown) => v === null || isInt(v);
const isStr = (v: unknown, max = 80): v is string => typeof v === 'string' && v.length <= max;
const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const isList = (v: unknown, max: number): v is unknown[] => Array.isArray(v) && v.length <= max;
/** Champ facultatif : absent, ou conforme. */
const opt = (v: unknown, ok: (x: unknown) => boolean) => v === undefined || v === null || ok(v);

const isTotals = (v: unknown) =>
  isObj(v) && Object.keys(v).length <= 200 && Object.values(v).every((r) => isObj(r) && isInt(r.ht_cents) && isInt(r.ttc_cents));
const isBundle = (v: unknown) =>
  isObj(v) && isInt(v.included_seats) && isInt(v.extra_seat_monthly_ht_cents) && isTotals(v.totals) && opt(v.yearly_totals, isTotals);

/**
 * Bulle (IA5) est un abonnement à part, sans taille ni prix de module, quoi que dise une réponse plus ancienne du serveur
 * (le devis rend encore `IA5: "usage"` dans sa carte `usage`, 20/12/2026).
 */
const CODE_BULLE = 'IA5';
const bulleEnAbonnement = (m: Catalog['modules'][number]): Catalog['modules'][number] =>
  m.code === CODE_BULLE ? { ...m, size: null, monthly_ht_cents: null, pricing_mode: 'subscription' } : m;

/** Contrôle de forme du catalogue (les champs utilisés par la page). */
export function parseCatalog(raw: unknown): Catalog | null {
  if (!isObj(raw)) return null;
  const { offers, slider, steps, modules, questions } = raw;
  if (!isList(offers, 20) || !isList(steps, 100) || !isObj(slider) || !isInt(raw.vat_rate_basis_points) || raw.vat_rate_basis_points > 10_000) return null;
  const { positions } = slider;
  if (!isList(positions, 100) || positions.length < 2 || !positions.every(isInt) || !positions.every((p, i) => i === 0 || p > (positions[i - 1] as number))) return null;
  if (!isInt(slider.min) || !isInt(slider.max)) return null;
  const offerOk = offers.every(
    (o) =>
      isObj(o) && isStr(o.offer, 40) && isStr(o.label) && typeof o.per_seat === 'boolean' && isInt(o.min_seats) && isInt(o.max_seats) &&
      isInt(o.monthly_price_ht_cents) && isInt(o.monthly_price_ttc_cents) && isIntOrNull(o.yearly_price_ht_cents) &&
      isIntOrNull(o.yearly_price_ttc_cents) && isIntOrNull(o.ai_volume) && isIntOrNull(o.ai_documents_per_license) &&
      opt(o.enterprise_bundle, isBundle),
  );
  const stepOk = steps.every(
    (s) =>
      isObj(s) && isInt(s.volume) && isStr(s.proposed_offer, 40) && isObj(s.recommended_by_features_offer) &&
      Object.values(s.recommended_by_features_offer).every((v) => isStr(v, 40)) && typeof s.quote_card === 'boolean' &&
      isList(s.offers, 10) &&
      s.offers.every(
        (c) =>
          isObj(c) && isStr(c.offer, 40) && isInt(c.range_start) && isInt(c.range_end) && ['proposed', 'above', 'below'].includes(c.position as string) &&
          isInt(c.monthly_price_ht_cents) && isInt(c.yearly_price_ht_cents) && isInt(c.monthly_price_ttc_cents) && isInt(c.yearly_price_ttc_cents),
      ),
  );
  if (!offerOk || !stepOk || steps.length !== positions.length) return null;
  const mods = isList(modules, 300)
    ? modules.filter(
        (m): m is Catalog['modules'][number] =>
          isObj(m) && isStr(m.code, 20) && isStr(m.name, 200) && isStr(m.description, 1000) && isIntOrNull(m.monthly_ht_cents) &&
          isList(m.requires, 50) && m.requires.every((r) => isStr(r, 20)) && opt(m.family, (v) => isStr(v, 40)) && opt(m.size, (v) => isStr(v, 20)) &&
          ['monthly', 'usage', 'free', 'subscription'].includes(m.pricing_mode as string),
      ).map(bulleEnAbonnement)
    : [];
  return {
    ...(raw as unknown as Catalog),
    modules: mods,
    composition: isObj(raw.composition) ? raw.composition : null,
    questions: isList(questions, 20) ? questions.filter((q): q is string => isStr(q, 500)) : [],
  };
}

export function parseQuote(raw: unknown): Quote | null {
  if (!isObj(raw) || !isObj(raw.choice) || !isStr(raw.choice.offer, 40) || !isInt(raw.choice.volume) || !isList(raw.lines, 300)) return null;
  if (!isInt(raw.ht_cents) || !isInt(raw.vat_cents) || !isInt(raw.ttc_cents) || !isStr(raw.recommended_offer, 40)) return null;
  const lineOk = (l: unknown) =>
    isObj(l) && isStr(l.code, 40) && isInt(l.monthly_cents) && opt(l.name, (v) => isStr(v, 200)) &&
    opt(l.discount_basis_points, (v) => isInt(v) && v <= 10_000);
  if (!raw.lines.every(lineOk)) return null;
  if (raw.receipt !== undefined && (typeof raw.receipt !== 'string' || !/^[A-Za-z0-9_.-]{1,3072}$/.test(raw.receipt))) return null;
  if (!opt(raw.expires_at, (v) => isStr(v, 40))) return null;
  // Le serveur rend un tableau vide quand aucun module d'IA n'est choisi : seul un objet est lu, textes seulement.
  const usage: Record<string, string> = {};
  if (isObj(raw.usage)) {
    for (const [code, mode] of Object.entries(raw.usage).slice(0, 50)) if (isStr(code, 40) && isStr(mode, 40)) usage[code] = mode;
  }
  if (CODE_BULLE in usage) usage[CODE_BULLE] = 'subscription';
  return { ...(raw as unknown as Quote), usage };
}
