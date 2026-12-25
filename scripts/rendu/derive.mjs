/* Les versions dérivées d'une image du temple : petites tailles, et l'aube en quatre tranches aux bords fondus
   (voir components/agence-accueil/temple-images.ts). Sert aux rendus (rendre.mjs) et aux photos posées (poser.mjs). */
import path from 'node:path';
import { createRequire } from 'node:module';

const sharp = createRequire(import.meta.url)('sharp');

export async function deriver(nom, fichier, qualite) {
  const dossier = path.dirname(fichier);
  const { width: l, height: h } = await sharp(fichier).metadata();
  const webp = { quality: qualite, alphaQuality: 92, effort: 5 };
  if (/^(loin-soir|loin-nuit|mer-soir|mer-nuit)$/.test(nom)) await sharp(fichier).resize(Math.round(l / 2)).webp(webp).toFile(path.join(dossier, nom + '-1280.webp'));
  if (/^(temple-nuit|banc-nuit|banc-aube)$/.test(nom)) await sharp(fichier).resize(Math.round(l / 2)).webp(webp).toFile(path.join(dossier, nom + '-1920.webp'));
  if (nom === 'cloche') await sharp(fichier).resize(l / 2).webp(webp).toFile(path.join(dossier, 'cloche-fiche-petite.webp'));
  if (nom === 'givre') await sharp(fichier).resize(l / 2).webp(webp).toFile(path.join(dossier, 'cloche-givre-petit.webp'));
  if (/^planche/.test(nom)) await sharp(fichier).resize(l / 2).webp(webp).toFile(path.join(dossier, nom + '-petite.webp'));
  if (nom === 'verre') await sharp(fichier).resize(l / 2).webp(webp).toFile(path.join(dossier, 'cloche-verre-petit.webp'));
  if (nom !== 'temple-aube') return;
  const bornes = [0, 0.318, 0.5, 0.682, 1], f = 0.025;
  const brut = await sharp(fichier).ensureAlpha().raw().toBuffer();
  for (let i = 0; i < 4; i++) {
    const a = Math.max(0, bornes[i] - 2 * f), b = Math.min(1, bornes[i + 1] + 2 * f);
    const x0 = Math.round(a * l), x1 = Math.round(b * l), w = x1 - x0;
    const t = Buffer.alloc(w * h * 4);
    for (let x = 0; x < w; x++) {
      const u = (x0 + x) / l;
      const k = (i === 0 ? 1 : Math.min(1, Math.max(0, (u - (bornes[i] - 2 * f)) / (2 * f)))) * (i === 3 ? 1 : Math.min(1, Math.max(0, (bornes[i + 1] + 2 * f - u) / (2 * f))));
      for (let y = 0; y < h; y++) {
        const s = (y * l + x0 + x) * 4, d = (y * w + x) * 4;
        brut.copy(t, d, s, s + 3);
        t[d + 3] = Math.round(brut[s + 3] * k);
      }
    }
    const image = () => sharp(t, { raw: { width: w, height: h, channels: 4 } });
    await image().webp(webp).toFile(path.join(dossier, 'temple-aube-' + i + '.webp'));
    await image().resize(Math.round(w / 2)).webp(webp).toFile(path.join(dossier, 'temple-aube-' + i + '-petit.webp'));
  }
}
