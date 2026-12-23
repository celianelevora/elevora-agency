/** Poppins, la police des écrans du CRM (fichiers locaux, les mêmes que la scène d'ouverture). */
import localFont from 'next/font/local';

export const poppinsEcran = localFont({
  src: [
    { path: '../../accueil/donnees/poppins-400.woff2', weight: '400' },
    { path: '../../accueil/donnees/poppins-500.woff2', weight: '500' },
    { path: '../../accueil/donnees/poppins-600.woff2', weight: '600' },
  ],
  variable: '--font-cl-poppins',
  display: 'swap',
  preload: false,
});
