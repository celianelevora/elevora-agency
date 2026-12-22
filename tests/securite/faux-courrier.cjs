// Préchargé dans le serveur d'essai (tests/securite) : aucune requête ne sort vers un service réel,
// et les e-mails que Resend aurait envoyés sont écrits dans le fichier $BOITE_ESSAI (un par ligne).
const { appendFileSync } = require('node:fs');
const vrai = globalThis.fetch;
const INTERDIT = /(^|\.)(elevora-agency\.com|resend\.com|supabase\.co)$/i;

globalThis.fetch = async function (entree, options) {
  let url;
  try {
    url = new URL(typeof entree === 'string' ? entree : (entree.url ?? String(entree)));
  } catch {
    url = null;
  }
  if (url && url.hostname === 'boite.invalid') {
    const courrier = { chemin: url.pathname, corps: JSON.parse(String(options && options.body)) };
    appendFileSync(process.env.BOITE_ESSAI, `${JSON.stringify(courrier)}\n`);
    return new Response(JSON.stringify({ id: 'faux' }), { status: 200, headers: { 'content-type': 'application/json' } });
  }
  if (url && INTERDIT.test(url.hostname)) throw new Error(`essai : connexion réelle bloquée vers ${url.hostname}`);
  return vrai.call(this, entree, options);
};
