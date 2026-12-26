/*
 * Les écrans montrés dans les pièces des pages « Site vitrine » et « Site e-commerce » : de vrais petits sites, écrits en HTML,
 * photographiés, puis posés sur les écrans des scènes (lieux-vitrine.js, lieux-boutique.js). « Votre marque », « Votre boutique » :
 * des modèles, ni client ni produit réel. Le site doit tourner : ses polices viennent de lui.
 *   PLAYWRIGHT_CORE=... node scripts/rendu/ecrans-services.mjs [http://localhost:3049/contact]
 * Écrit scripts/rendu/sources/ecrans-vitrine.webp et ecrans-boutique.webp (des planches : la place de chaque écran est notée ici).
 */
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import fs from 'node:fs';
const ici = path.dirname(fileURLToPath(import.meta.url)), S = path.join(ici, 'sources'), require = createRequire(import.meta.url), sharp = require('sharp');
const { chromium } = require(process.env.PLAYWRIGHT_CORE || 'playwright-core');
const img = (n) => `data:image/webp;base64,${fs.readFileSync(path.join(S, n + '.webp')).toString('base64')}`;
const P = { atelier: img('photo-atelier'), vase: img('photo-vase'), bol: img('photo-bol'), pichet: img('photo-pichet') };

const style = `<style>
*{box-sizing:border-box;margin:0;padding:0} body{background:#fff!important;overflow:hidden} .pl{position:absolute;left:0;top:0;width:4096px;height:2048px;background:#fff;z-index:2147483647;font-family:var(--font-montserrat),Montserrat,sans-serif;color:#23202c}
.e{position:absolute;overflow:hidden;background:#fbf7f1} .s{font-family:var(--font-playfair),'Noto Serif Display',serif;font-weight:300} i{color:#a5174d} img{display:block;object-fit:cover;width:100%;height:100%}
.nav{display:flex;align-items:center;justify-content:space-between;padding:0 64px;height:96px;font-size:24px;font-weight:600} .nav .m{display:flex;gap:44px} .nav .s{font-size:40px;font-weight:400}
.b{display:inline-flex;align-items:center;justify-content:center;background:#a5174d;color:#fff;font-weight:700;border-radius:99px}
</style>`;
// le site vitrine, à la taille d'un ordinateur (1600 x 1000)
const site = (cls = '', opt = {}) => `<div class="e ${cls}" style="color:#23202c;width:1600px;height:1000px;${opt.pos}">
  <div class="nav"><span class="s">Votre marque</span><span class="m"><span>Savoir-faire</span><span>Réalisations</span><span>L’atelier</span></span><span class="b" style="height:56px;padding:0 32px;font-size:22px">Nous écrire</span></div>
  <div style="position:absolute;left:640px;top:96px;width:960px;height:610px"><img src="${P.atelier}"></div>
  <div style="position:absolute;left:64px;top:190px;width:720px"><p class="s" style="font-size:112px;line-height:1.02">Fait main,<br>fait pour<br><i>durer.</i></p>
  <p style="font-size:25px;line-height:1.5;margin-top:26px;width:480px;font-weight:500">Des pièces uniques, tournées une à une dans notre atelier.</p></div>
  <div style="position:absolute;left:64px;right:64px;top:740px;display:grid;grid-template-columns:repeat(3,1fr);gap:28px">
  ${[['vase', 'Les vases'], ['bol', 'Les bols'], ['pichet', 'Les pichets']].map(([k, t]) => `<div><div style="height:176px"><img src="${P[k]}" style="object-position:50% 62%"></div><p style="font-size:26px;font-weight:700;margin-top:14px">${t}</p></div>`).join('')}</div></div>`;
// le même, sur un téléphone (480 x 1000)
const mobile = (pos) => `<div class="e" style="width:480px;height:1000px;${pos}"><div style="display:flex;justify-content:space-between;align-items:center;padding:56px 32px 20px"><span class="s" style="font-size:38px;font-weight:400">Votre marque</span><span style="width:42px;height:20px;border:solid #23202c;border-width:5px 0"></span></div>
  <div style="height:430px"><img src="${P.atelier}" style="object-position:62% 50%"></div><div style="padding:30px 32px"><p class="s" style="font-size:66px;line-height:1.02">Fait main,<br>fait pour <i>durer.</i></p><p style="font-size:23px;line-height:1.45;margin-top:18px;font-weight:500">Des pièces uniques, tournées dans notre atelier.</p><span class="b" style="height:72px;width:100%;margin-top:28px;font-size:25px">Nous écrire</span></div></div>`;
// I. le croquis au crayon ; II. la maquette, ses couleurs et ses lettres ; III. le code ; IV. le site fini (celui du dessus)
const croquis = (pos) => `<div class="e" style="width:1600px;height:1000px;background:#f3ecdf;${pos}"><svg width="1600" height="1000" fill="none" stroke="#3c3a46" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" style="filter:url(#main)"><filter id="main"><feTurbulence baseFrequency=".012" numOctaves="2" seed="4"/><feDisplacementMap in="SourceGraphic" scale="8"/></filter>
  <rect x="90" y="80" width="1420" height="840" rx="14"/><path d="M90 190H1510M140 135h190M900 135h120M1070 135h120M1240 135h200"/><rect x="800" y="235" width="650" height="390"/><path d="M800 235L1450 625M1450 235L800 625"/><path d="M150 290h520M150 370h430M150 450h500" stroke-width="22" stroke="#6b6877"/><path d="M150 530h400M150 565h340"/><rect x="150" y="605" width="230" height="58" rx="29" stroke="#a5174d" stroke-width="8"/><rect x="150" y="700" width="390" height="180"/><rect x="605" y="700" width="390" height="180"/><rect x="1060" y="700" width="390" height="180"/><path d="M190 850l110-90 70 60 50-40 80 70M645 850l110-90 70 60 50-40 80 70M1100 850l110-90 70 60 50-40 80 70"/><path d="M380 634c120-10 190-60 260-150M612 500l30-20 10 34" stroke="#a5174d" stroke-width="7"/></svg></div>`;
const maquette = (pos) => `<div class="e" style="width:1600px;height:1000px;background:#fff;${pos}"><div style="position:absolute;left:60px;top:60px;width:950px;height:880px;overflow:hidden;box-shadow:0 0 0 3px #d9d2c8"><div style="height:594px"><div style="transform:scale(.59375);transform-origin:0 0">${site('', { pos: 'position:relative' })}</div></div><div style="padding:0 40px"><p class="s" style="font-size:54px;margin-top:20px">L’atelier</p><p style="height:14px;background:#ddd6cb;margin-top:22px;width:80%"></p><p style="height:14px;background:#ddd6cb;margin-top:16px;width:66%"></p></div></div>
  <div style="position:absolute;left:1070px;top:60px;width:470px"><p style="font-size:30px;font-weight:700">Couleurs</p><div style="display:grid;grid-template-columns:1fr 1fr;gap:18px;margin-top:22px">${['#c9744a', '#a5174d', '#efe4d3', '#2b3550'].map((c) => `<div style="height:150px;border-radius:16px;background:${c};box-shadow:inset 0 0 0 2px #0001"></div>`).join('')}</div><p style="font-size:30px;font-weight:700;margin-top:44px">Lettres</p><p class="s" style="font-size:200px;line-height:1.1">Aa</p><p style="font-size:64px;font-weight:600">Aa Bb Cc</p></div></div>`;
const lignes = [['<b>section</b> <u>accueil</u>', 0], ['<b>titre</b> « Fait main, fait pour durer. »', 1], ['<b>photo</b> <u>atelier</u> <s>1600 × 1100</s>', 1], ['<b>bouton</b> « Nous écrire »', 1], ['<b>section</b> <u>collection</u>', 0], ['<b>carte</b> « Les vases »', 1], ['<b>carte</b> « Les bols »', 1], ['<b>carte</b> « Les pichets »', 1], ['<b>pour Google</b> <u>titre</u>, <u>résumé</u>', 0], ['<b>vitesse</b> <s>mesurée</s>', 0]];
const code = (pos) => `<div class="e" style="width:1600px;height:1000px;background:#191735;color:#fff;${pos}"><style>.co b{color:#f59ac0;font-weight:600}.co u{color:#8fc3ff;text-decoration:none}.co s{color:#f3cf94;text-decoration:none}</style><div class="co" style="position:absolute;left:60px;top:70px;width:760px;font-size:33px;line-height:2.55;font-weight:500">${lignes.map(([t, d], i) => `<p style="padding-left:${d * 54}px;white-space:nowrap"><span style="display:inline-block;width:62px;color:#7d79a8;font-size:26px;margin-left:${-d * 54}px;margin-right:${d * 54}px">${i + 1}</span>${t}</p>`).join('')}</div>
  <div style="position:absolute;left:880px;top:130px;width:660px;height:740px;overflow:hidden;border-radius:10px"><div style="transform:scale(.74);transform-origin:0 0;margin-left:-60px">${site('', { pos: 'position:relative' })}</div></div></div>`;
// le devis, sur papier (900 x 1200) : seulement des mots et des faits de la page
const devis = (pos) => `<div class="e" style="width:900px;height:1200px;background:#fffdf8;padding:84px 78px;${pos}"><p class="s" style="font-size:112px;line-height:1">Devis</p><p style="font-size:30px;font-weight:600;margin-top:12px">Votre site vitrine</p>
  <div style="margin-top:44px">${['Design sur mesure', 'Jusqu’à 6 pages', 'Référencement', 'Back-office', 'Nom de domaine et e-mail', 'Formation', 'Suivi 30 jours'].map((t) => `<p style="display:flex;justify-content:space-between;font-size:31px;font-weight:500;padding:17px 0;border-top:3px solid #ddd3c6"><span>${t}</span><span style="color:#a5174d;font-weight:700">✓</span></p>`).join('')}<p style="display:flex;justify-content:space-between;font-size:31px;font-weight:700;padding:17px 0;border-top:3px solid #ddd3c6"><span>Frais cachés</span><span>0 €</span></p></div>
  <svg width="420" height="130" style="margin:34px 0 0 320px" fill="none" stroke="#2b3f8f" stroke-width="6" stroke-linecap="round"><path d="M20 90c40-70 70-80 66-30s-40 60-30 20 60-60 80-30 20 40 40 10 30-20 40 0 40 10 60-10 60-10 120-20"/></svg></div>`;
// la boutique sur un téléphone (900 x 1880) : une fiche produit, son prix, son bouton
const boutique = (pos) => `<div class="e" style="width:900px;height:1880px;background:#fff;${pos}"><div style="display:flex;justify-content:space-between;align-items:center;padding:92px 56px 30px"><span class="s" style="font-size:66px;font-weight:400">Votre boutique</span><span style="position:relative"><svg width="76" height="76" fill="none" stroke="#23202c" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"><path d="M12 26h52l-5 40H17zM26 26c0-26 24-26 24 0"/></svg><span class="b" style="position:absolute;right:-18px;top:-12px;width:42px;height:42px;font-size:26px">1</span></span></div>
  <div style="height:850px"><img src="${P.vase}" style="object-position:50% 66%"></div><div style="padding:44px 56px"><div style="display:flex;justify-content:space-between;align-items:baseline"><p class="s" style="font-size:84px">Le grand vase</p><p style="font-size:62px;font-weight:700">89 €</p></div><p style="font-size:34px;font-weight:500;margin-top:12px;color:#4b4857">En stock, livré chez vous</p>
  <div style="display:flex;gap:26px;margin-top:36px">${['#efe4d3', '#c9744a', '#2b3550'].map((c, i) => `<span style="width:78px;height:78px;border-radius:50%;background:${c};box-shadow:0 0 0 6px #fff,0 0 0 ${i ? 8 : 12}px ${i ? '#d5cec4' : '#a5174d'}"></span>`).join('')}</div>
  <span class="b" style="width:100%;height:136px;margin-top:50px;font-size:46px">Ajouter au panier</span></div>
  <div style="position:absolute;left:0;right:0;bottom:0;display:flex;gap:20px;padding:0 56px 40px;height:180px">${['bol', 'pichet', 'atelier'].map((k) => `<div style="flex:1;border-radius:16px;overflow:hidden"><img src="${P[k]}" style="object-position:50% 60%"></div>`).join('')}</div></div>`;
// le terminal de paiement (500 x 560), une étiquette de prix, une étiquette d'expédition
const paiement = (pos) => `<div class="e" style="width:500px;height:560px;background:#14306b;color:#fff;text-align:center;${pos}"><svg width="190" height="190" style="margin:64px auto 0;display:block" fill="none" stroke="#fff" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"><circle cx="95" cy="95" r="84"/><path d="M58 98l26 26 50-56"/></svg><p style="font-size:56px;font-weight:700;margin-top:30px">89,00 €</p><p style="font-size:36px;font-weight:500;margin-top:10px">Paiement accepté</p></div>`;
const etiquette = (pos) => `<div class="e" style="width:600px;height:400px;background:#fffdf8;${pos}"><p style="padding:34px 38px 0;font-size:34px;font-weight:700">Votre boutique</p><p style="padding:6px 38px;font-size:28px;font-weight:500">Colis suivi, livraison à domicile</p><div style="position:absolute;left:38px;bottom:34px;display:flex;gap:7px;height:170px">${Array.from({ length: 46 }, (_, i) => `<span style="width:${[4, 9, 5, 14, 4][(i * 7) % 5]}px;background:${i % 2 ? '#fffdf8' : '#1b1926'}"></span>`).join('')}</div></div>`;

const planches = {
  // colonne par colonne : le site 0,0 ; croquis 0,1024 ; maquette 1640,0 ; code 1640,1024 ; mobile 3280,0 ; devis 3280,1024 (0,84)
  'ecrans-vitrine': site('', { pos: 'left:0;top:0' }) + croquis('left:0;top:1024px') + maquette('left:1640px;top:0') + code('left:1640px;top:1024px') + mobile('left:3280px;top:0') + `<div style="position:absolute;left:3280px;top:1024px;transform:scale(.84);transform-origin:0 0">${devis('left:0;top:0')}</div>`,
  'ecrans-boutique': boutique('left:0;top:0') + paiement('left:940px;top:0') + etiquette('left:940px;top:600px') + site('', { pos: 'left:1600px;top:0' }),
};
const nav = await chromium.launch({ channel: 'chrome', headless: true });
try {
  const page = await nav.newPage({ viewport: { width: 4096, height: 2048 } }); await page.goto(process.argv[2] ?? 'http://localhost:3049/contact', { waitUntil: 'load', timeout: 120000 }); await page.waitForTimeout(5000);
  for (const [nom, html] of Object.entries(planches)) {
    await page.evaluate((h) => { document.querySelectorAll('nextjs-portal').forEach((x) => x.remove()); document.body.innerHTML = h; scrollTo(0, 0); }, style + `<div class="pl">${html}</div>`); await page.evaluate(() => document.fonts.ready); await page.waitForTimeout(700);
    const f = path.join(S, nom + '.webp'); await sharp(await page.screenshot({ clip: { x: 0, y: 0, width: 4096, height: 2048 } })).webp({ quality: 92 }).toFile(f); console.log(nom, Math.round(fs.statSync(f).size / 1024) + ' Ko');
  }
} finally { await nav.close(); }
