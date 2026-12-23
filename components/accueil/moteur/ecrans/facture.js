/** Écran 4 : la facture, avec ses mentions obligatoires. Client et montants fictifs. */
import gsap from 'gsap';
import { $$, el, eur, ic } from './dessin';
export function creerFacture({ calme, vit }) {
  const L = [
    ['Façade de vitrine', 'Fabrication sur mesure, en chêne', 1, 720],
    ['Vitrage feuilleté', 'Deux panneaux de 90 × 120 cm', 2, 90],
    ['Pose sur place', 'Deux personnes, une demi-journée', 1, 450],
  ];
  const x = el(`<section class="ecran fac" aria-label="Aperçu d’une facture, client et montants fictifs">
      <div class="feuille seconde couche" data-z="-30" aria-hidden="true"><div class="f-tete"><b>Atelier Brindeval</b><em>Devis</em></div></div>
      <div class="feuille couche" data-z="0"><div class="f-tete"><b>Atelier Brindeval</b><div><em>Facture</em><strong>N° FA-2027-008</strong><small>Émise le 14/01/2027</small><small>Échéance le 13/02/2027</small></div></div>
      <div class="f-corps"><div class="f-qui"><div><p class="f-l">Prestataire</p><b>Atelier Brindeval</b><small>14 rue des Lilas Imaginaires</small><small>44000 Nantes</small><small>SIREN 999 000 011</small><small>TVA FR 66 999 000 011</small></div><div><p class="f-l">Client</p><b>Boulangerie Les Épis Dorés</b><small>3 place du Marché imaginaire</small><small>44000 Nantes</small><small>SIREN 999 001 204</small><small>TVA FR 56 999 001 204</small></div></div>
      <dl class="f-info"><div><dt>Réalisé le</dt><dd>13/01/2027</dd></div><div><dt>Opération</dt><dd>Biens et services</dd></div><div><dt>Règlement</dt><dd>Virement, 30 jours</dd></div></dl>
      <div class="f-tab"><p class="f-l"><span>Désignation</span><span>Qté</span><span>Prix HT</span><span>TVA</span><span>Total HT</span></p>${L.map(([a, b, q, m]) => `<p><span><b>${a}</b><small>${b}</small></span><span>${q}</span><span>${eur(m, 2)}</span><span>20 %</span><span>${eur(q * m, 2)}</span></p>`).join('')}</div>
      <div class="f-tot"><p><span>Total HT</span><b>${eur(1350, 2)}</b></p><p><span>TVA 20 %</span><b>${eur(270, 2)}</b></p><p class="g"><span>Total TTC</span><b>${eur(1620, 2)}</b></p></div>
      <p class="f-bas">Aucun escompte pour paiement anticipé. En cas de retard : pénalités au taux légal applicable et indemnité forfaitaire de 40 € pour frais de recouvrement.</p><p class="f-pied">Atelier Brindeval, SARL au capital de 10 000 €, RCS Nantes 999 000 011</p></div><span class="tampon">Payée</span></div>
      <div class="flot couche mentions" data-z="58"><p class="f-l">Mentions obligatoires</p>${['Numéro unique et sans trou', 'SIREN et TVA des deux parties', 'Échéance et pénalités'].map((t) => `<p>${ic('ok')}${t}</p>`).join('')}</div>
      <div class="flot couche paiement" data-z="72"><i class="pastille">${ic('ok')}</i><span><b>Paiement reçu</b><small>Virement, rapproché seul</small></span><b class="plus">+ ${eur(1620)}</b></div></section>`);
  const o = { el: x, cadre: [448, 662] };
  o.raz = () => {
    x.classList.remove('payee');
    o.tl?.kill();
  };
  o.debut = () => {
    o.raz();
    const l = $$(x, '.f-qui>div,.f-info,.f-tab p,.f-tot p,.f-bas,.f-pied'),
      m = $$(x, '.mentions p');
    o.tl = gsap
      .timeline()
      .fromTo(l, { opacity: 0, y: calme ? 0 : 10 }, { opacity: 1, y: 0, duration: vit(0.5), stagger: vit(0.09), ease: 'power2.out' }, 0)
      .fromTo(
        $$(x, '.mentions'),
        { opacity: 0, '--dy': '30px' },
        { opacity: 1, '--dy': '0px', duration: vit(0.8), ease: 'power3.out' },
        vit(0.9),
      )
      .fromTo(m, { opacity: 0 }, { opacity: 1, duration: vit(0.4), stagger: vit(0.22) }, vit(1.1))
      .call(() => o.etape?.(1), null, vit(1.4))
      .call(() => o.etape?.(2), null, vit(2.3))
      .fromTo(
        $$(x, '.paiement'),
        { opacity: 0, '--dy': '26px' },
        { opacity: 1, '--dy': '0px', duration: vit(0.8), ease: 'back.out(1.4)' },
        vit(3.1),
      )
      .call(
        () => {
          x.classList.add('payee');
          o.etape?.(3);
        },
        null,
        vit(3.5),
      );
  };
  return o;
}
