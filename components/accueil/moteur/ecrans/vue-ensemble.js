/** Écran 1 : la vue d'ensemble. Une facture en retard est payée, les chiffres suivent. */
import gsap from 'gsap';
import { $$, av, barre, clamp, el, eur, ic, tete } from './dessin';
import { ecrireTexte } from './gestes';
export function creerVueEnsemble({ calme, vit, compter }) {
  const MOIS = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'],
    F = [8420, 9150, 11300, 10640, 12880, 13450, 9720, 6310, 14200, 15860, 16940, 13130],
    R = [8420, 9150, 11300, 10640, 12880, 13450, 9720, 5810, 13400, 14240, 14120, 5250];
  const x = el(`<section class="ecran vue" aria-label="Aperçu de la vue d’ensemble, chiffres fictifs">
      <div class="fen couche" data-z="0">${barre('Vue d’ensemble')}<div class="corps"><div class="haut"><span class="cherche">${ic('loupe')}Rechercher dans le CRM</span><span class="rond">${ic('cloche')}<i class="pt"></i></span><span class="noir">${ic('plus')}Nouveau client</span><i class="av carre bleu">CV</i></div>
      ${tete('Pilotage', '#4b78c9', 'Vue d’ensemble')}
      <div class="carte ca"><div class="ligne2"><b>Chiffre d’affaires</b><div class="seg" role="group" aria-label="Période"><button type="button" data-n="3">Trimestre</button><button type="button" data-n="6">Semestre</button><button type="button" data-n="12" class="ici">Année</button></div></div>
      <div class="kpis"><div class="kpi" data-pop="1"><span>Facturé TTC</span><b data-k="f"></b></div><div class="kpi" data-pop="2"><span>Encaissé</span><b data-k="e"></b><i class="var">+ 8 %</i></div><div class="kpi raye" data-pop="1"><span>Impayé TTC</span><b data-k="i"></b></div><div class="kpi" data-pop="2"><span>Dont en retard</span><b data-k="r"></b></div></div>
      <div class="graf"><div class="anneau"><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="48"/><circle class="arc" cx="60" cy="60" r="48" pathLength="100"/></svg><b class="pc">92 %</b><small>de la facturation<br>encaissée</small></div>
      <div class="barres"><p class="leg"><i class="b"></i>Facturé TTC<i class="m"></i>Encaissé</p><div class="aire"><span class="gr" style="bottom:100%">18 k€</span><span class="gr" style="bottom:66.6%">12 k€</span><span class="gr" style="bottom:33.3%">6 k€</span><span class="gr" style="bottom:0">0</span>${MOIS.map((m, i) => `<div class="mois" data-i="${i}"><div class="paire"><i class="b"></i><i class="m"></i></div><small>${m}</small></div>`).join('')}<div class="bulle" aria-hidden="true"></div></div></div></div></div></div></div>
      <div class="flot couche paiement" data-z="46"><i class="pastille">${ic('ok')}</i><span><b>Paiement reçu</b><small>Librairie Orvaline</small></span><b class="plus">+ ${eur(1620)}</b></div>
      <div class="flot couche mini" data-z="64"><p class="mini-t"><span>Atelier Brindeval</span><em>Facture</em><small>FA-2026-104</small></p><p><span>Étagères murales</span><b>${eur(900)}</b></p><p><span>Pose sur place</span><b>${eur(450)}</b></p><p><span>TVA 20 %</span><b>${eur(270)}</b></p><p class="tot"><span>Total TTC</span><b>${eur(1620)}</b></p><p class="etat"><span class="att">En retard de 6 jours</span><span class="pay">${ic('ok')}Payée</span></p></div>
      <div class="flot couche rdv" data-z="34"><span class="jx"><svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="20"/><circle class="arc" cx="24" cy="24" r="20" pathLength="100"/></svg><b>J−2</b></span><span><small>Prochain rendez-vous</small><b>Pose de la façade</b><small>jeudi 14 janvier, 9 h</small></span></div></section>`);
  const o = { el: x, n: 12, paye: false, cadre: [900, 560] };
  const K = (k) => x.querySelector(`[data-k=${k}]`),
    somme = (t) => t.slice(12 - o.n).reduce((a, b) => a + b, 0);
  // au premier tracé, les barres sont posées sans GSAP : il relirait la page entière à chacune des vingt-quatre
  const monter = (i, h, d, retard) => {
    if (!d && !i._gsap) i.style.transform = `scaleY(${h})`;
    else gsap.to(i, { scaleY: h, duration: vit(d), delay: calme || !d ? 0 : retard, ease: 'power3.out' });
  };
  const tracer = (d = 0.9) => {
    const f = somme(F),
      e = somme(R) + (o.paye ? 1620 : 0);
    compter(K('f'), f);
    compter(K('e'), e);
    compter(K('i'), f - e);
    compter(K('r'), 2920 - (o.paye ? 1620 : 0));
    const pc = (e / f) * 100;
    ecrireTexte(x.querySelector('.pc'), Math.round(pc) + ' %');
    gsap.to(x.querySelector('.anneau .arc'), {
      attr: { 'stroke-dasharray': `${pc.toFixed(1)} 100` },
      duration: vit(d),
      ease: 'power2.inOut',
    });
    $$(x, '.mois').forEach((m, i) => {
      const v = i >= 12 - o.n,
        [b, c] = m.querySelectorAll('.paire i');
      m.classList.toggle('hors', !v);
      const r = R[i] + (o.paye && i === 9 ? 1620 : 0);
      monter(b, v ? F[i] / 18000 : 0, d, i * 0.03);
      monter(c, v ? r / 18000 : 0, d, i * 0.03 + 0.05);
    });
  };
  for (const b of $$(x, '.seg button'))
    b.addEventListener('click', () => {
      o.n = +b.dataset.n;
      $$(x, '.seg button').forEach((c) => c.classList.toggle('ici', c === b));
      tracer(0.7);
    });
  const bu = x.querySelector('.bulle');
  for (const m of $$(x, '.mois')) {
    m.addEventListener('pointerenter', () => {
      const i = +m.dataset.i;
      if (m.classList.contains('hors')) return;
      bu.innerHTML = `<b>${MOIS[i]} 2026</b><span><i class="b"></i>${eur(F[i])}</span><span><i class="m"></i>${eur(R[i] + (o.paye && i === 9 ? 1620 : 0))}</span>`;
      bu.style.left = clamp(12, 88, ((i + 0.5) / 12) * 92 + 8) + '%';
      bu.classList.add('vu');
    });
    m.addEventListener('pointerleave', () => bu.classList.remove('vu'));
  }
  o.vide = () => {
    if (calme) return;
    o.tl?.kill();
    $$(x, '.paire i').forEach((i) => {
      gsap.killTweensOf(i);
      gsap.set(i, { scaleY: 0 });
    });
    gsap.set($$(x, '.mini,.rdv,.paiement'), { opacity: 0 });
  };
  /** L'écran scindé montre déjà tout sauf le paiement : à l'ouverture, l'histoire continue au lieu de recommencer. */
  let garde = false;
  o.garder = () => {
    if (calme) return;
    garde = true;
    o.tl?.kill();
    gsap.set($$(x, '.paiement'), { opacity: 0 });
    gsap.set($$(x, '.mini,.rdv'), { opacity: 1, '--dy': '0px' });
  };
  const payer = (quand) =>
    gsap
      .timeline({ delay: vit(quand) })
      .fromTo($$(x, '.paiement'), { opacity: 0, '--dy': '26px' }, { opacity: 1, '--dy': '0px', duration: vit(0.9), ease: 'power3.out' })
      .call(
        () => {
          o.paye = true;
          x.classList.add('payee');
          tracer(0.9);
        },
        null,
        vit(0.4),
      );
  o.debut = () => {
    if (garde) {
      garde = false;
      o.tl = payer(0.5);
      return;
    }
    o.paye = false;
    x.classList.remove('payee');
    $$(x, '.paire i').forEach((i) => gsap.set(i, { scaleY: 0 }));
    tracer(1.4);
    gsap.set($$(x, '.paiement'), { opacity: 0 });
    o.tl?.kill();
    o.tl = gsap
      .timeline()
      .fromTo(
        $$(x, '.mini,.rdv'),
        { opacity: 0, '--dy': '40px' },
        { opacity: 1, '--dy': '0px', duration: vit(1), ease: 'power3.out', stagger: vit(0.14) },
        vit(0.5),
      )
      .add(payer(0), vit(2.6));
  };
  o.fige = () => {
    o.tl?.progress(1);
    gsap.globalTimeline
      .getChildren(true, true, false)
      .filter((t) => t.targets().some?.((c) => x.contains(c)))
      .forEach((t) => t.progress(1));
  };
  o.raz = () => {
    o.n = 12;
    $$(x, '.seg button').forEach((c) => c.classList.toggle('ici', c.dataset.n === '12'));
    tracer(0);
  };
  return o;
}
