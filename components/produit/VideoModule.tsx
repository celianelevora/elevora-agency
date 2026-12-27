/**
 * Cadre vidéo d'un module (composant unique et réutilisable, liste unique des corrections F39).
 * Adresse vide (cas d'aujourd'hui) : écran nuit avec la mention « Vidéo à venir », sans animation.
 * Adresse remplie (lib/videos-modules.ts) : la vidéo, lancée seulement à la demande (preload="none").
 * Image d'attente : le titre du film, dans le fichier .webp du même nom.
 * Même rapport 16:9 dans les deux cas : aucun décalage de mise en page quand la vidéo arrive.
 */
export default function VideoModule({ src, titre }: { src?: string; titre: string }) {
  if (src) {
    return (
      <div className="video-module">
        <video className="video-module__video" src={src} poster={src.replace(/\.mp4$/, '.webp')} controls preload="none" playsInline aria-label={`Vidéo de présentation : ${titre}`} />
      </div>
    );
  }
  return (
    <div className="video-module video-module--a-venir" role="img" aria-label={`Vidéo de présentation du module ${titre} : à venir`}>
      <span className="video-module__mention" aria-hidden="true">Vidéo à venir</span>
    </div>
  );
}
