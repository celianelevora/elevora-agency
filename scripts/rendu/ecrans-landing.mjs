/*
 * Ce que montrent les appareils et la longue feuille de la page « Landing page » (27/12/2026) : une seule page, qui vend une lampe inventée
 * (« Votre lampe ») et mène à un seul bouton. Mêmes règles qu'ecrans-appareils.mjs : écrite à la vraie taille de l'appareil, grille et
 * marges égales. Tout est inventé ; aucun résultat, aucun avis, aucun client. Photographié par ecrans-services.mjs.
 * Planche ecrans-landing (4096 x 2048), coin puis taille :
 *   longue page 0,0 663 x 1700 (390 x 1000) ; téléphone 680,0 780 x 1688 ; merci 1480,0 780 x 1688 ; chiffres 2280,0 1600 x 1000 ;
 *   boutons 2280,1020 puis tous les 460 : 440 x 120 ; panneaux 2280,1160 : 440 x 96, sur quatre colonnes de 460 et deux lignes de 110 ;
 *   titre du calendrier 2280,1400 1100 x 150
 * Planche ecrans-landing-moments : six téléphones 585 x 1266, tous les 600 (lancement, campagne, événement, lettre, A, B) ;
 *   trois morceaux de page 0,1290 puis tous les 1320 : 1300 x 330 ; un bouton 2280,1640 : 440 x 120
 */
import { outils } from './ecrans-appareils.mjs';
const { F, S, svg, a, etat, barre } = outils;
const N = '#1f1d3d', G = '#5d5b78', T = '#e1e4ee', BLEU = '#eaf0f8', base = `background:#fff;color:${N};`;
const img = (src, l, h, r = 0, pos = '50% 50%', st = '') => `<div style="width:${l}px;height:${h}px;overflow:hidden;flex:none;border-radius:${r}px;${st}"><img src="${src}" style="object-position:${pos}"></div>`;
const marque = (c = N, st = '') => `<p style="${S}font-weight:400;font-size:23px;line-height:1;text-align:center;color:${c};${st}">Votre lampe</p>`;
const titre = (t, s = 45, st = '') => `<p style="${S}font-size:${s}px;line-height:1.08;letter-spacing:-.4px;${st}">${t}</p>`;
const it = (t, c = F) => `<em style="color:${c};font-style:italic">${t}</em>`;
const bouton = (t, st = '') => `<span style="display:flex;align-items:center;justify-content:center;height:58px;border-radius:29px;background:${F};color:#fff;font-size:18px;font-weight:600;${st}">${t}</span>`;
const clair = `<div style="color:#fff">${etat.replaceAll('#23202c', '#ffffff')}</div>`, barreClaire = barre.replace('#23202c', '#ffffff');
const coche = (c = '#fff', s = 24) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.6l4.600 4.600L19 7.400"/></svg>`;

/* ---------- la page, sur le téléphone : un message, une image, un bouton ---------- */
const telephone = (P) => `${etat}<div style="position:absolute;left:24px;right:24px;top:68px">${marque()}${titre(`Réveillez-vous<br>avec le ${it('soleil.')}`, 45, 'margin-top:26px;text-align:center')}
  <div style="margin-top:24px">${img(P.lampePres, 342, 372, 26, '50% 42%')}</div>
  <p style="font-size:17px;line-height:1.45;color:${G};text-align:center;margin-top:20px;padding:0 10px">Elle s’éclaire tout doucement, avant l’heure du réveil.</p>
  ${bouton('Je la réserve', 'margin-top:20px')}<p style="font-size:14px;font-weight:600;color:${G};text-align:center;margin-top:13px">Un seul modèle, une seule édition</p></div>${barre}`;

/* ---------- la longue page, d'un seul tenant ; son bouton est un vrai objet, posé au bout ---------- */
const atout = (d, t, u) => `<div style="display:flex;align-items:center;gap:18px;padding:17px 0;border-top:1.5px solid ${T}"><span style="width:50px;height:50px;border-radius:25px;background:${BLEU};display:grid;place-items:center;flex:none">${svg(28, 28, d, N, 1.8)}</span><span><b style="display:block;font-size:18px;font-weight:700;line-height:1.25">${t}</b><span style="font-size:15.5px;color:${G}">${u}</span></span></div>`;
const SOLEIL = '<path d="M4 20h20M7.500 20a6.500 6.500 0 0113 0M14 6.500V9M5.500 11l1.800 1.600M22.500 11l-1.800 1.600"/>', LUNE = '<path d="M21 16.500A8.500 8.500 0 1112.500 6a6.700 6.700 0 008.500 10.500z"/>';
const longue = (P) => `<div style="position:absolute;left:30px;right:30px;top:34px">${marque()}${titre(`Réveillez-vous<br>avec le ${it('soleil.')}`, 46, 'margin-top:24px;text-align:center')}
  <div style="margin-top:26px">${img(P.lampePres, 330, 268, 24, '50% 44%')}</div>
  <p style="font-size:19px;line-height:1.42;color:${G};text-align:center;margin-top:22px">Elle s’éclaire tout doucement, avant l’heure du réveil.</p>
  <div style="margin-top:24px;border-bottom:1.5px solid ${T}">${atout(SOLEIL, 'Un lever de soleil', 'Chez vous, chaque matin')}${atout(LUNE, 'Aucune sonnerie', 'Seulement la lumière')}</div>
  <div style="display:grid;place-items:center;margin-top:20px">${svg(48, 100, '<path d="M24 4v88M8 76l16 16 16-16"/>', F, 3.8)}</div></div>`;

/* ---------- c'est réservé ---------- */
const merci = () => `${etat}<div style="position:absolute;left:28px;right:28px;top:68px;text-align:center">${marque()}<span style="width:124px;height:124px;border-radius:62px;background:${F};display:grid;place-items:center;margin:96px auto 0">${coche('#fff', 72)}</span>
  ${titre(`C’est ${it('réservé.')}`, 54, 'margin-top:38px')}<p style="font-size:18.5px;line-height:1.45;color:${G};margin-top:14px">Merci. Un message de confirmation vous attend dans votre boîte.</p>
  <div style="display:flex;align-items:center;gap:16px;text-align:left;margin-top:44px;padding:16px;border-radius:24px;background:${BLEU}">%P%<span><b style="display:block;font-size:18px;font-weight:700">Votre lampe</b><span style="font-size:15.5px;color:${G}">Un exemplaire</span></span></div></div>${barre}`;

/* ---------- les chiffres d'une page, sur l'ordinateur : un exemple, écrit comme tel ---------- */
const carte = (t, v, u) => `<div style="flex:1;border:1.5px solid ${T};border-radius:16px;padding:17px 20px 16px"><p style="font-size:15px;font-weight:600;color:${G}">${t}</p><p style="${S}font-size:44px;line-height:1.15;margin-top:3px;font-variant-numeric:lining-nums">${v}</p><p style="font-size:13.5px;font-weight:600;color:${G}">${u}</p></div>`;
const V = [38, 46, 42, 58, 66, 61, 74, 83, 79, 92, 104, 118], C = [7, 9, 9, 13, 16, 15, 20, 24, 23, 29, 34, 41], X = (i) => 30 + i * 50.4, Y = (v) => 214 - v * 1.62;
const courbe = (t) => t.map((v, i) => { if (!i) return `M${X(0)} ${Y(v).toFixed(1)}`; const m = (X(i - 1) + X(i)) / 2; return `C${m} ${Y(t[i - 1]).toFixed(1)} ${m} ${Y(v).toFixed(1)} ${X(i)} ${Y(v).toFixed(1)}`; }).join('');
const graphe = `<svg width="614" height="236" viewBox="0 0 614 236" fill="none" style="display:block">${[0, 40, 80, 120].map((v) => `<path d="M30 ${Y(v)}H${X(11)}" stroke="${T}" stroke-width="1.400"/>`).join('')}<path d="${courbe(V)}L${X(11)} 214L30 214Z" fill="#dfe8f6"/><path d="${courbe(V)}" stroke="#4a63a8" stroke-width="3.200"/><path d="${courbe(C)}L${X(11)} 214L30 214Z" fill="#f3c3d4"/><path d="${courbe(C)}" stroke="${F}" stroke-width="3.600"/><circle cx="${X(11)}" cy="${Y(41)}" r="7" fill="${F}" stroke="#fff" stroke-width="3"/><circle cx="${X(11)}" cy="${Y(118)}" r="7" fill="#4a63a8" stroke="#fff" stroke-width="3"/></svg>`;
const legende = (c, t) => `<span style="display:flex;align-items:center;gap:8px"><i style="width:12px;height:12px;border-radius:6px;background:${c}"></i>${t}</span>`;
const version = (l, p, on) => `<div style="padding:15px 0;border-top:1.5px solid ${T}"><div style="display:flex;justify-content:space-between;font-size:16px;font-weight:700"><span>Version ${l}</span><span style="color:${on ? F : G}">${on ? 'gardée' : 'arrêtée'}</span></div><i style="display:block;height:12px;border-radius:6px;background:${BLEU};margin-top:10px"><i style="display:block;height:12px;border-radius:6px;width:${p}%;background:${on ? F : '#8f9cc4'}"></i></i></div>`;
const chiffres = `<div style="position:absolute;left:44px;right:44px;top:32px"><div style="display:flex;align-items:center;justify-content:space-between">${titre('Vos chiffres, en clair', 40)}<span style="height:38px;padding:0 18px;border-radius:19px;background:${BLEU};font-size:15px;font-weight:700;display:flex;align-items:center">Exemple</span></div>
  <div style="display:flex;gap:18px;margin-top:22px">${carte('Visites', '1 000', 'sur la page')}${carte('Conversions', '40', 'soit 4 visites sur 100')}${carte('Coût par contact', '5 €', '200 € de publicité')}</div>
  <div style="display:flex;gap:18px;margin-top:18px"><div style="width:640px;border:1.5px solid ${T};border-radius:16px;padding:16px 12px 6px"><div style="display:flex;gap:24px;font-size:15px;font-weight:600;padding:0 14px 4px">${legende('#4a63a8', 'Visites')}${legende(F, 'Conversions')}</div>${graphe}</div>
  <div style="flex:1;border:1.5px solid ${T};border-radius:16px;padding:16px 20px"><p style="font-size:17px;font-weight:700;padding-bottom:14px">Test A/B</p>${version('A', 48, 0)}${version('B', 82, 1)}</div></div></div>`;

/* ---------- quatre moments, quatre pages : chacune son message et son bouton ---------- */
const moment = (fond, texte, haut, t, bas, b, st = '') => `<div style="position:absolute;inset:0;background:${fond}"></div>${texte === '#fff' ? clair : etat}<div style="position:absolute;left:26px;right:26px;top:74px;color:${texte};text-align:center;${st}">${haut}${titre(t, 58, 'margin-top:26px')}${bas}</div><div style="position:absolute;left:26px;right:26px;bottom:52px">${b}</div>${texte === '#fff' ? barreClaire : barre}`;
const blanc = (t) => `<span style="display:flex;align-items:center;justify-content:center;height:66px;border-radius:33px;background:#fff;color:${F};font-size:21px;font-weight:700">${t}</span>`, rose = (t) => bouton(t, 'height:66px;border-radius:33px;font-size:21px;font-weight:700');
const surtitre = (t) => `<p style="font-size:19px;font-weight:700">${t}</p>`;
// la photo en plein écran, sous le titre : le mur continue au-dessus d'elle
const aurore = (P) => `<div style="position:absolute;inset:0;background:linear-gradient(#453c86,#7a6cae 34%,#8a7fbd 60%,#8b8bc4 88%)"></div><div style="position:absolute;left:0;right:0;top:236px;height:488px;-webkit-mask:linear-gradient(transparent,#000 9%,#000 86%,transparent);mask:linear-gradient(transparent,#000 9%,#000 86%,transparent)"><img src="${P.lampePres}"></div>`;
const lancement = (P) => aurore(P) + moment('none', '#fff', surtitre('Nouveauté'), `Elle ${it('arrive.', '#ffc9dc')}`, '', blanc('Me prévenir'));
const campagne = moment('linear-gradient(170deg,#d8437c,#a5174d 62%)', '#fff', surtitre('Offre de printemps'), 'Un lever de soleil offert.', `<div style="margin-top:44px;display:grid;place-items:center">${svg(250, 170, '<path d="M8 150h234" stroke-width="5"/><path d="M65 150a60 60 0 01120 0z" fill="#ffd9a0" stroke="none"/><path d="M125 62V24M62 88L34 60M188 88l28-28M36 128L6 116M214 128l30-12" stroke-width="6"/>', '#ffd9a0', 6)}</div>`, blanc('J’en profite'));
const chiffre = (n, t) => `<span style="flex:1;border-radius:18px;background:#fff;padding:14px 0 12px"><b style="display:block;${S}font-size:46px;line-height:1.05;font-weight:400;font-variant-numeric:lining-nums;color:${N}">${n}</b><span style="font-size:14.5px;font-weight:600;color:${G}">${t}</span></span>`;
const evenement = moment('linear-gradient(#cfe0f2,#eef3fa)', N, surtitre('Jeudi, 19 heures'), `La soirée des ${it('lumières')}`, `<div style="display:flex;gap:12px;margin-top:44px">${chiffre('12', 'jours')}${chiffre('08', 'heures')}${chiffre('45', 'minutes')}</div><p style="font-size:19px;line-height:1.45;font-weight:500;color:${G};margin-top:34px">Une heure pour les voir s’allumer, toutes ensemble.</p>`, rose('Je m’inscris'));
const lettre = moment('#fdf3e6', N, surtitre('Une fois par mois'), `La lettre du ${it('matin')}`, `<p style="font-size:20px;line-height:1.45;font-weight:500;color:${G};margin-top:26px">Une idée pour mieux se réveiller, avant tout le monde.</p><div style="margin-top:52px;height:72px;border-radius:20px;background:#fff;border:2px solid #dccfbd;display:flex;align-items:center;padding:0 22px;font-size:19px;font-weight:500;color:${G}">Votre adresse mail</div>`, rose('Je m’abonne'));

/* ---------- deux versions de la même page : un seul changement à la fois ---------- */
const versionA = (P) => `${etat}<div style="position:absolute;left:24px;right:24px;top:70px;text-align:center">${marque()}${titre(`Réveillez-vous avec le ${it('soleil.')}`, 50, 'margin-top:24px')}<div style="margin-top:26px">${img(P.lampePres, 342, 396, 26, '50% 42%')}</div>${bouton('Je la réserve', 'margin-top:28px;height:66px;border-radius:33px;font-size:21px')}</div>${barre}`;
const versionB = (P) => `${aurore(P)}${clair}<div style="position:absolute;left:24px;right:24px;top:70px;text-align:center;color:#fff">${marque('#fff')}${titre(`Et si le réveil était ${it('doux ?', '#ffc9dc')}`, 50, 'margin-top:24px')}</div><div style="position:absolute;left:24px;right:24px;bottom:56px">${bouton('Je l’essaie', 'height:66px;border-radius:33px;font-size:21px')}</div>${barreClaire}`;

/* ---------- la page en morceaux : ce que dit chaque étage (650 x 165) ---------- */
const accroche = `<div style="position:absolute;inset:0;display:grid;place-items:center;text-align:center">${titre(`Réveillez-vous avec le ${it('soleil.')}`, 50, 'white-space:nowrap')}</div>`;
const promesse = (P) => `<div style="position:absolute;inset:0;display:flex;align-items:center;gap:28px;padding:0 26px">${img(P.lampe, 212, 129, 16, '44% 40%')}<span><b style="display:block;font-size:22.5px;white-space:nowrap;font-weight:700;line-height:1.25">Un lever de soleil, chez vous</b><span style="font-size:19px;line-height:1.4;color:${G};display:block;margin-top:5px">Elle s’éclaire tout doucement,<br>avant l’heure du réveil.</span></span></div>`;
const preuve = `<div style="position:absolute;inset:0;display:flex;align-items:center;gap:26px;padding:0 34px"><span style="width:84px;height:84px;border-radius:42px;background:#fbe3ec;display:grid;place-items:center;flex:none">${svg(44, 44, '<path d="M18 12c-7 2-10 7-10 14v6h11V22h-6c0-3 2-5 6-6zM38 12c-7 2-10 7-10 14v6h11V22h-6c0-3 2-5 6-6z" fill="#a5174d" stroke="none"/>', F)}</span><span><i style="display:flex;gap:7px">${Array.from({ length: 5 }, () => svg(27, 27, '<path d="M13.500 2.500l3.300 7 7.600 1-5.600 5.300 1.400 7.600-6.700-3.700-6.700 3.700 1.400-7.600L2.600 10.500l7.600-1z" fill="#c98a1e" stroke="none"/>')).join('')}</i><b style="display:block;font-size:25px;font-weight:700;margin-top:9px">Ici, le mot de vos clients</b></span></div>`;

const POSE = 'background:#fff;', laque = (t, s = 54) => `<span style="position:absolute;inset:0;display:grid;place-items:center;font-size:${s}px;font-weight:600;color:#fff;letter-spacing:-.3px;white-space:nowrap">${t}</span>`;
const centre = (t, s, st) => `<span style="position:absolute;inset:0;display:grid;place-items:center;white-space:nowrap;font-size:${s}px;${st}">${t}</span>`;
export const PANNEAUX = ['Accueil', 'Actualités', 'L’équipe', 'Le blog', 'Partenaires', 'Galerie', 'Nos offres', 'Contact'];
export const planches = (P) => ({
  'ecrans-landing': a(0, 0, 390, 1000, 1.7, longue(P), base) + a(680, 0, 390, 844, 2, telephone(P), base) + a(1480, 0, 390, 844, 2, merci().replace('%P%', img(P.lampePres, 78, 78, 16, '50% 42%')), base) + a(2280, 0, 960, 600, 1600 / 960, chiffres, base)
    + ['Je la réserve', 'Je l’essaie', 'Je crée ma page'].map((t, i) => a(2280 + 460 * i, 1020, 440, 120, 1, laque(t, i === 2 ? 50 : 56), 'background:#a5174d;')).join('')
    + PANNEAUX.map((t, i) => a(2280 + 460 * (i % 4), 1160 + 110 * Math.floor(i / 4), 440, 96, 1, centre(t, 54, `font-weight:600;color:${N}`), 'background:#eef0f6;')).join('')
    + a(2280, 1400, 1100, 150, 1, centre('En ligne en 2 à 4 semaines', 74, S + `color:${N}`), POSE),
  'ecrans-landing-moments': [lancement(P), campagne, evenement, lettre, versionA(P), versionB(P)].map((t, i) => a(600 * i, 0, 390, 844, 1.5, t, base)).join('') + [accroche, promesse(P), preuve].map((t, i) => a(1320 * i, 1290, 650, 165, 2, t, base)).join('') + a(2280, 1640, 440, 120, 1, laque('Je la réserve', 56), 'background:#a5174d;'),
});
