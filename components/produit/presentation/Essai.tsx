'use client';

/**
 * Votre essai, jour par jour (retour du 23/12/2026) : à chaque étape, ce que le visiteur a gagné, qui s'accumule ; et
 * dessous, toujours visibles, les deux fins possibles côte à côte. Règles : lib/produit.ts (durée, effacement) et FAQ.
 * En arrivant à l'écran, les jours défilent une fois tout seuls ; dès que le visiteur touche au chemin, il a la main.
 * Sans JavaScript, la première étape est affichée et la liste des étapes reste lisible.
 */
import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react';
import { DUREE_ESSAI_JOURS, JOURS_EFFACEMENT_APRES_ESSAI } from '@/lib/produit';
import { fill } from '@/lib/elevora-crm/copy';
import { ESSAI } from '@/lib/produit-demo';
import Icone from '@/components/produit/ciel/icones';
import Revele from '@/components/mouvement/Revele';
import Mots from '@/components/mouvement/Mots';

const E = ESSAI.etapes;
/** Temps passé sur chaque jour quand le chemin avance seul, en millisecondes. */
const RYTHME = 1900;

export default function Essai() {
  const [n, setN] = useState(0);
  const onglets = useRef<(HTMLButtonElement | null)[]>([]);
  const chemin = useRef<HTMLDivElement>(null);
  const main = useRef(false);
  const e = E[n];
  useEffect(() => {
    const c = chemin.current;
    if (!c || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let minuteur = 0;
    const avancer = () => {
      if (!main.current) setN((v) => Math.min(v + 1, E.length - 1));
    };
    const vue = new IntersectionObserver(
      ([x]) => {
        window.clearInterval(minuteur);
        if (x.isIntersecting && !main.current) minuteur = window.setInterval(avancer, RYTHME);
      },
      { threshold: 0.6 },
    );
    vue.observe(c);
    return () => {
      vue.disconnect();
      window.clearInterval(minuteur);
    };
  }, []);
  const aller = (i: number) => {
    main.current = true;
    setN(i);
  };
  const clavier = (ev: KeyboardEvent) => {
    const pas = ev.key === 'ArrowRight' || ev.key === 'ArrowDown' ? 1 : ev.key === 'ArrowLeft' || ev.key === 'ArrowUp' ? -1 : 0;
    const vers = ev.key === 'Home' ? 0 : ev.key === 'End' ? E.length - 1 : n + pas;
    if ((!pas && ev.key !== 'Home' && ev.key !== 'End') || vers < 0 || vers >= E.length) return;
    ev.preventDefault();
    aller(vers);
    onglets.current[vers]?.focus();
  };

  return (
    <section className="cl-sec es" aria-labelledby="essai-titre">
      <div className="container">
        <Revele className="pr-tete">
          <p className="pr-marque" data-revele="monte">{ESSAI.intitule}</p>
          <h2 className="cl-titre" id="essai-titre" data-revele="lignes"><Mots texte={ESSAI.titreDebut} /><em><Mots texte={ESSAI.titreFin} /></em></h2>
          <p className="cl-chapo" data-revele="monte">{ESSAI.texte}</p>
        </Revele>

        <div ref={chemin} className="es__chemin" onPointerEnter={() => { main.current = true; }} role="tablist" aria-label={ESSAI.etapesLabel} onKeyDown={clavier} style={{ '--avance': n / (E.length - 1) } as CSSProperties}>
          {E.map((x, i) => (
            <button
              key={x.jour}
              ref={(el) => { onglets.current[i] = el; }}
              type="button"
              role="tab"
              id={`essai-${i}`}
              aria-selected={i === n}
              aria-controls="essai-etape"
              tabIndex={i === n ? 0 : -1}
              className={i <= n ? 'est-fait' : ''}
              onClick={() => aller(i)}
            >
              <i aria-hidden="true"><Icone nom={x.icone} /></i>
              <b>{fill(ESSAI.jour, { n: x.jour })}</b>
              <span>{x.titre}</span>
            </button>
          ))}
        </div>

        <div className="es__etape" id="essai-etape" role="tabpanel" aria-labelledby={`essai-${n}`}>
          <div className="es__recit cl-arrive" key={n}>
            <p className="es__jour"><span>{ESSAI.jour.split(' ')[0]}</span>{e.jour}</p>
            <div>
              <h3>{e.titre}</h3>
              <p>{e.texte}</p>
            </div>
          </div>
          <div className="es__acquis">
            <p>{ESSAI.acquis}</p>
            <ul>
              {E.map((x, i) => (
                <li key={x.jour} className={i <= n ? (i === n ? 'est-la est-neuf' : 'est-la') : ''} aria-hidden={i > n || undefined}>
                  <i aria-hidden="true"><Icone nom="ok" /></i>
                  <span>{x.acquis}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="es__fin">
          <div className="es__fin-tete">
            <h3>{fill(ESSAI.finTitre, { n: DUREE_ESSAI_JOURS })}</h3>
            <p>{ESSAI.finTexte}</p>
          </div>
          {ESSAI.suites.map((s, i) => (
            <div key={s.titre} className={`es__suite${i ? '' : ' es__suite--oui'}`}>
              <h4>{s.titre}</h4>
              <p>{s.sous}</p>
              <ul>
                {s.points.map((p) => (
                  <li key={p}><Icone nom="ok" />{fill(p, { effacement: JOURS_EFFACEMENT_APRES_ESSAI })}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
