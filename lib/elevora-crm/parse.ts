/**
 * Elevora CRM — contrôle de forme des réponses de l'API publique du SaaS.
 * Une réponse inattendue est refusée (la page affiche alors « tarifs indisponibles »).
 * Seuls `import type` : chargé aussi par les contrôles `node`.
 */
import type { Catalog, Quote } from './types';

const isInt = (v: unknown): v is number => typeof v === 'number' && Number.isInteger(v) && v >= 0;
const isIntOrNull = (v: unknown) => v === null || isInt(v);
const isStr = (v: unknown): v is string => typeof v === 'string';
const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);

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
  if (!Array.isArray(offers) || !Array.isArray(steps) || !isObj(slider) || !isInt(raw.vat_rate_basis_points)) return null;
  if (!Array.isArray(slider.positions) || !slider.positions.every(isInt) || slider.positions.length < 2) return null;
  if (!isInt(slider.min) || !isInt(slider.max)) return null;
  const offerOk = offers.every(
    (o) =>
      isObj(o) && isStr(o.offer) && isStr(o.label) && typeof o.per_seat === 'boolean' && isInt(o.min_seats) && isInt(o.max_seats) &&
      isInt(o.monthly_price_ht_cents) && isInt(o.monthly_price_ttc_cents) && isIntOrNull(o.yearly_price_ht_cents) &&
      isIntOrNull(o.yearly_price_ttc_cents) && isIntOrNull(o.ai_volume) && isIntOrNull(o.ai_documents_per_license),
  );
  const stepOk = steps.every(
    (s) =>
      isObj(s) && isInt(s.volume) && isStr(s.proposed_offer) && isObj(s.recommended_by_features_offer) && typeof s.quote_card === 'boolean' &&
      Array.isArray(s.offers) &&
      s.offers.every(
        (c) =>
          isObj(c) && isStr(c.offer) && isInt(c.range_start) && isInt(c.range_end) && ['proposed', 'above', 'below'].includes(c.position as string) &&
          isInt(c.monthly_price_ht_cents) && isInt(c.yearly_price_ht_cents) && isInt(c.monthly_price_ttc_cents) && isInt(c.yearly_price_ttc_cents),
      ),
  );
  if (!offerOk || !stepOk || steps.length !== slider.positions.length) return null;
  const mods = Array.isArray(modules)
    ? modules.filter(
        (m): m is Catalog['modules'][number] =>
          isObj(m) && isStr(m.code) && isStr(m.name) && isStr(m.description) && isIntOrNull(m.monthly_ht_cents) &&
          Array.isArray(m.requires) && ['monthly', 'usage', 'free', 'subscription'].includes(m.pricing_mode as string),
      ).map(bulleEnAbonnement)
    : [];
  return {
    ...(raw as unknown as Catalog),
    modules: mods,
    composition: isObj(raw.composition) ? raw.composition : null,
    questions: Array.isArray(questions) ? questions.filter(isStr) : [],
  };
}

export function parseQuote(raw: unknown): Quote | null {
  if (!isObj(raw) || !isObj(raw.choice) || !Array.isArray(raw.lines)) return null;
  if (!isInt(raw.ht_cents) || !isInt(raw.vat_cents) || !isInt(raw.ttc_cents) || !isStr(raw.recommended_offer)) return null;
  if (!raw.lines.every((l) => isObj(l) && isStr(l.code) && isInt(l.monthly_cents))) return null;
  if (raw.receipt !== undefined && (!isStr(raw.receipt) || !/^[A-Za-z0-9_.-]{1,3072}$/.test(raw.receipt))) return null;
  const usage = isObj(raw.usage) ? { ...(raw.usage as Record<string, string>) } : {};
  if (CODE_BULLE in usage) usage[CODE_BULLE] = 'subscription';
  return { ...(raw as unknown as Quote), usage };
}
