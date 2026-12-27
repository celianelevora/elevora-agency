/*
 * Le verre des sabliers (27/12/2026) : le moteur (lieux.js, dont le calcul ne change pas) ne connaît que des matières pleines ; une ampoule vide y
 * paraissait blanche. Une scène qui écrit « #define VERRE <matière> » et range son ampoule derrière « if(!sansVerre) » reçoit ici un
 * vrai verre mince : au contact, le regard se reflète (loi de Fresnel) ou passe au travers, un peu assombri sur les bords ; la
 * lumière et les ombres l'ignorent. Une scène sans VERRE calcule exactement la même image qu'avant.
 */
const REMPLACER = [
  ['int etat=0, rebonds=0;', 'int etat=0, rebonds=0, e0=0; float passe=0.; bool traverse=false;'],
  ['float t=marche(o,d,fin,m);', '\n#ifdef VERRE\n    sansVerre=etat>0||!vu||traverse; traverse=false;\n#endif\n    float t=marche(o,d,fin,m);'],
  ['if(ra>-.02) n=normalize(n-d*(ra+.05)); }', `if(ra>-.02) n=normalize(n-d*(ra+.05)); }
#ifdef VERRE
      if(!plante&&abs(m-VERRE)<.01){ float c=clamp(-dot(n,d),0.,1.), f=.05+.95*pow(1.-c,5.);
        vec3 h=reflect(d,n); col+=flux*vec3(1.,.97,.94)*.50*smoothstep(.20,.15,abs(h.x*.78+h.z*.62))*smoothstep(.55,.48,abs(h.y-.22))*step(h.x,0.); // le reflet d'une fenêtre haute, à gauche
        if(rnd()>f){ flux*=mix(vec3(.97,.975,.98),vec3(.24,.27,.30),pow(1.-c,2.6)); o=p; traverse=true; passe+=dist; e0=e==e0?e+1:e0; continue; } }
#endif`],
  ['if(e==0){ ap=dist;', 'if(e==e0){ ap=dist+passe;'],
  ['if(e==0&&rnd()<.5)', 'if(e==e0&&rnd()<.5)'],
  ['(e==0?2.:1.)*flux*nl*force', '(e==e0?2.:1.)*flux*nl*force'],
];
export function poserVerre(moteur) {
  for (const [a, n] of REMPLACER) { if (moteur.split(a).length !== 2) throw new Error('lieux.js a changé : « ' + a + ' » est introuvable'); moteur = moteur.replace(a, () => n); }
  return moteur;
}
