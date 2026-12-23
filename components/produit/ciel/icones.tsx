/** Icônes des écrans du CRM, les mêmes tracés que la scène d'ouverture. Décor : cachées aux lecteurs d'écran. */
const P = {
  grille: 'M3 3h7v9H3z|M14 3h7v5h-7z|M14 12h7v9h-7z|M3 16h7v5H3z',
  coche: 'm9 11 3 3L22 4|M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11',
  agenda: 'M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z|M16 2v4|M8 2v4|M3 10h18',
  gens: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2|M13 7a4 4 0 1 1-8 0a4 4 0 1 1 8 0|M22 21v-2a4 4 0 0 0-3-3.87|M16 3.13a4 4 0 0 1 0 7.75',
  signe: 'M12 20h9|M16.4 3.6a2 2 0 0 1 3 3L7 19l-4 1 1-4Z',
  facture: 'M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1-2-1Z|M8 8h8|M8 12h8|M8 16h5',
  ok: 'M20 6 9 17l-5-5',
  plus: 'M12 5v14|M5 12h14',
  moins: 'M5 12h14',
  recommencer: 'M3 12a9 9 0 1 0 3-6.7L3 8|M3 3v5h5',
  fleche: 'M5 12h14|m12 5 7 7-7 7',
  loupe: 'M19 11a8 8 0 1 1-16 0a8 8 0 1 1 16 0|m21 21-4.3-4.3',
  croix: 'M18 6 6 18|M6 6l12 12',
  agrandir: 'M15 3h6v6|M9 21H3v-6|M21 3l-7 7|M3 21l7-7',
  cadenas: 'M5 11h14a1 1 0 0 1 1 1v8a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1v-8a1 1 0 0 1 1-1z|M8 11V7a4 4 0 0 1 8 0v4',
  courbe: 'M3 3v18h18|m7 15 4-5 3 3 5-7',
  equipe: 'M12 12a4 4 0 1 0 0-8a4 4 0 0 0 0 8|M4 21a8 8 0 0 1 16 0',
  etincelle: 'M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z|M19 16v4|M17 18h4',
  entree: 'M12 3v12|m7 10 5 5 5-5|M4 21h16',
} as const;

export type NomIcone = keyof typeof P;

export default function Icone({ nom, className = '' }: { nom: NomIcone; className?: string }) {
  return (
    <svg className={`cl-ic ${className}`.trim()} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      {P[nom].split('|').map((d) => (
        <path key={d} d={d} />
      ))}
    </svg>
  );
}
