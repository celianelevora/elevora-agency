/**
 * Elevora CRM — styles de la page /elevora-crm (classes préfixées `ecrm-`), injectés
 * comme sur les autres pages du site. Couleurs : variables de la charte uniquement.
 * Fonds : depuis le 16/12/2026, les quatre emplacements de docs/images-a-generer-elevora-crm.md
 * passent par le manifeste unique lib/fonds.ts (variables CSS --fond-<clé>, définies par la mise en
 * page de l'espace produit). Anciennes images réutilisées, gardées dans public/ : fond-tarifs-master,
 * faq-fond, reali-cta-bg, tarifs-bg-cta.
 */
export const ECRM_CSS = `
.ecrm-page {
  margin-top: -76px; padding-top: 76px;
  /* Image 1920 x 4000 posée en pleine largeur (hauteur = largeur x 2,08) ; un dégradé
     calé sur la même hauteur fond son bas dans la couleur de base, sans bord net. */
  /* Avant le 16/12/2026 : url('/fond-tarifs-master.webp'). Fond du manifeste : produit-fond-page. */
  background-image: linear-gradient(to bottom, rgba(234,233,238,0) 72%, var(--cream) 100%), var(--fond-produit-fond-page);
  background-size: 100% calc(100vw * 2.08), 100% auto; background-position: top center; background-repeat: no-repeat;
  background-color: var(--cream);
  overflow-x: clip;
}
.ecrm-sr { position: absolute !important; width: 1px; height: 1px; padding: 0; margin: -1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; border: 0; }
.ecrm-page a:focus-visible, .ecrm-page button:focus-visible, .ecrm-page summary:focus-visible,
.ecrm-page input:focus-visible + label, .ecrm-page [tabindex="0"]:focus-visible, .ecrm-page input[type="number"]:focus-visible {
  outline: 2px solid var(--klein); outline-offset: 3px;
}
.ecrm-todo { color: var(--pink-deep) !important; font-weight: 600; }
.ecrm-todo-title { color: var(--pink-deep) !important; font-size: clamp(22px,2.6vw,32px) !important; }

/* ---------- Titres ---------- */
.ecrm-sec { padding: clamp(48px,6.5vw,88px) 0; position: relative; }
.ecrm-head { max-width: 780px; margin: 0 0 clamp(32px,4.5vw,56px); }
.ecrm-h2 { font-family: var(--serif); font-weight: 500; font-size: clamp(34px,4.8vw,60px); line-height: 1.04; letter-spacing: -0.015em; color: var(--ink); margin: 16px 0 0; }
.ecrm-h2--md { font-size: clamp(30px,3.8vw,48px); }
.ecrm-h2 em { font-style: italic; color: var(--pink); font-weight: 400; }
.ecrm-sub { margin-top: 18px; color: var(--ink-soft); font-size: clamp(15px,1.3vw,17px); line-height: 1.7; max-width: 640px; }

/* ---------- Boutons ---------- */
.ecrm-btn {
  position: relative; display: inline-flex; align-items: center; justify-content: center; gap: 10px;
  min-height: 48px; padding: 13px 26px; border-radius: 999px; border: 1px solid transparent;
  font-family: var(--sans); font-size: 15px; font-weight: 600; letter-spacing: .005em; line-height: 1.25;
  text-decoration: none; text-align: center; cursor: pointer;
  transition: background-color .25s var(--ease), color .25s var(--ease), box-shadow .3s var(--ease), transform .3s var(--ease);
}
.ecrm-btn--lg { min-height: 56px; padding: 16px 30px; font-size: 16px; }
.ecrm-btn--pink { background: var(--pink); color: var(--cream); box-shadow: 0 14px 34px -16px rgba(201,38,106,.65); }
.ecrm-btn--pink:hover { background: var(--pink-deep); transform: translateY(-2px); }
.ecrm-btn--blue { background: var(--klein); color: var(--cream); }
.ecrm-btn--blue:hover { background: var(--klein-deep); transform: translateY(-2px); }
.ecrm-btn--ghost { background: transparent; color: var(--klein); border-color: var(--line-strong); }
.ecrm-btn--ghost:hover { border-color: var(--klein); }
.ecrm-btn__arrow { flex-shrink: 0; transition: transform .3s var(--ease); }
.ecrm-btn:hover .ecrm-btn__arrow { transform: translateX(4px); }
.ecrm-btn[data-busy] { cursor: progress; opacity: .85; }
.ecrm-btn[data-busy] .ecrm-btn__arrow { animation: ecrm-nudge .8s var(--ease) infinite alternate; }
@keyframes ecrm-nudge { from { transform: translateX(0); } to { transform: translateX(5px); } }

/* ---------- En-tête ---------- */
.ecrm-hero { position: relative; padding: clamp(72px,10vw,132px) 0 clamp(64px,8vw,104px); isolation: isolate; }
.ecrm-hero::before {
  content: ''; position: absolute; inset: 0; z-index: -1; pointer-events: none;
  /* Avant le 16/12/2026 : url('/faq-fond.webp'). Fond du manifeste : produit-accueil-entete. */
  background: var(--fond-produit-accueil-entete) right center / cover no-repeat;
  -webkit-mask-image: linear-gradient(to bottom, transparent 0, #000 16%, #000 80%, transparent 100%);
  mask-image: linear-gradient(to bottom, transparent 0, #000 16%, #000 80%, transparent 100%);
  opacity: .92;
}
.ecrm-hero__inner { max-width: var(--max); }
.ecrm-h1 { font-size: clamp(42px,6vw,84px); line-height: .98; letter-spacing: -0.035em; font-weight: 400; margin: 22px 0 28px; max-width: 900px; }
.ecrm-h1 .italic { display: block; }
.ecrm-hero__lead { margin-bottom: 36px; }
.ecrm-hero__cta { display: flex; flex-wrap: wrap; gap: 14px; align-items: center; }
.ecrm-hero__secondary { min-height: 48px; display: inline-flex; align-items: center; font-size: 15px; font-weight: 500; color: var(--ink); text-decoration: none; }
.ecrm-hero__below { margin-top: 16px; font-size: 14px; color: var(--ink-soft); }

/* ---------- Confiance ---------- */
.ecrm-trust { padding-top: clamp(40px,6vw,80px); }
.ecrm-trust__grid { display: grid; grid-template-columns: 1.15fr 1fr; gap: clamp(32px,5vw,72px); align-items: start; }
.ecrm-trust__text { margin-top: 22px; font-size: 17px; line-height: 1.7; color: var(--ink-soft); }
.ecrm-trust__pay, .ecrm-trust__contact { margin-top: 14px; font-size: 15px; line-height: 1.65; color: var(--ink-soft); }
.ecrm-trust__contact a, .ecrm-under a, .ecrm-state a { color: var(--klein); text-decoration: underline; text-underline-offset: 3px; }
.ecrm-trust__links { list-style: none; padding: 0; margin: 22px 0 0; display: flex; flex-wrap: wrap; gap: 6px 22px; font-size: 14px; }
.ecrm-trust__links a, .ecrm-trust__links span { display: inline-flex; min-height: 44px; align-items: center; color: var(--ink-soft); }
.ecrm-trust__links a { text-decoration: underline; text-underline-offset: 3px; }
.ecrm-trust__links a:hover { color: var(--klein); }
.ecrm-trust__guarantees { list-style: none; margin: 0; padding: clamp(22px,3vw,34px); border-radius: var(--radius-xl);
  background: rgba(255,255,255,.62); border: 1px solid rgba(255,255,255,.8); box-shadow: 0 30px 60px -40px rgba(26,26,46,.35); }
.ecrm-trust__guarantees li { display: grid; grid-template-columns: 44px 1fr; gap: 14px; padding: 16px 0; border-top: 1px solid var(--line); font-size: 16px; line-height: 1.5; color: var(--ink); }
.ecrm-trust__guarantees li:first-child { border-top: 0; padding-top: 0; }
.ecrm-trust__num { font-family: var(--serif); font-size: 26px; line-height: 1; color: var(--klein); }
.ecrm-captures { margin-top: clamp(44px,6vw,80px); display: grid; grid-template-columns: repeat(4, 1fr); gap: clamp(14px,2vw,24px); }
.ecrm-capture { margin: 0; }
.ecrm-capture__frame { aspect-ratio: 16 / 10; border-radius: var(--radius-lg); border: 1px dashed var(--line-strong);
  background: linear-gradient(135deg, rgba(255,255,255,.7), rgba(227,237,248,.55)); display: grid; place-items: center; padding: 12px; text-align: center;
  font-size: 13px; color: var(--ink-soft); }
.ecrm-capture figcaption { margin-top: 12px; font-size: 14px; line-height: 1.5; color: var(--ink-soft); }

/* ---------- Choix (radios natifs stylés) ---------- */
.ecrm-controls { display: flex; flex-wrap: wrap; gap: 14px 18px; align-items: center; justify-content: space-between; margin-bottom: clamp(28px,4vw,44px); }
.ecrm-seg { display: inline-flex; flex-wrap: wrap; gap: 4px; padding: 5px; border-radius: 999px; background: rgba(255,255,255,.66); border: 1px solid var(--line); box-shadow: 0 10px 26px -18px rgba(26,26,46,.4); }
.ecrm-seg__item { position: relative; }
.ecrm-seg__item input { position: absolute; opacity: 0; width: 1px; height: 1px; }
.ecrm-seg__item label { display: inline-flex; align-items: center; justify-content: center; min-height: 44px; padding: 10px 20px; border-radius: 999px;
  font-size: 14.5px; font-weight: 500; color: var(--ink-soft); cursor: pointer; user-select: none; transition: background-color .25s var(--ease), color .25s var(--ease); }
.ecrm-seg__item label:hover { color: var(--klein); }
.ecrm-seg__item input:checked + label { background: var(--klein); color: var(--cream); }
.ecrm-seg__item input:focus-visible + label { outline: 2px solid var(--klein); outline-offset: 2px; }
.ecrm-seg--small label { min-height: 44px; padding: 8px 18px; }

.ecrm-demo { margin: 0 0 20px; display: inline-block; padding: 8px 14px; border-radius: var(--radius-md); background: var(--pink-tint); color: var(--pink-deep); font-size: 13.5px; font-weight: 600; }

/* ---------- Curseur ---------- */
.ecrm-slider { padding: clamp(20px,3vw,30px) clamp(20px,3vw,34px) 18px; border-radius: var(--radius-xl); background: rgba(255,255,255,.7); border: 1px solid rgba(255,255,255,.85); box-shadow: 0 24px 50px -38px rgba(26,26,46,.4); margin-bottom: clamp(26px,3.5vw,40px); }
.ecrm-slider__head { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: baseline; gap: 6px 18px; }
.ecrm-slider__label { font-size: 15px; font-weight: 600; color: var(--ink); }
.ecrm-slider__value { font-family: var(--serif); font-size: clamp(22px,2.4vw,30px); color: var(--klein); font-variant-numeric: tabular-nums; }
.ecrm-slider__input { -webkit-appearance: none; appearance: none; width: 100%; height: 44px; margin: 10px 0 0; background: transparent; cursor: pointer; }
.ecrm-slider__input::-webkit-slider-runnable-track { height: 6px; border-radius: 99px; background: linear-gradient(to right, var(--klein) 0, var(--pink) var(--fill), var(--night-tint) var(--fill)); }
.ecrm-slider__input::-moz-range-track { height: 6px; border-radius: 99px; background: var(--night-tint); }
.ecrm-slider__input::-moz-range-progress { height: 6px; border-radius: 99px; background: linear-gradient(to right, var(--klein), var(--pink)); }
.ecrm-slider__input::-webkit-slider-thumb { -webkit-appearance: none; width: 28px; height: 28px; margin-top: -11px; border-radius: 50%; background: var(--cream); border: 3px solid var(--klein); box-shadow: 0 6px 16px -6px rgba(13,43,80,.6); transition: transform .2s var(--ease); }
.ecrm-slider__input::-moz-range-thumb { width: 24px; height: 24px; border-radius: 50%; background: var(--cream); border: 3px solid var(--klein); }
.ecrm-slider__input:hover::-webkit-slider-thumb { transform: scale(1.08); }
.ecrm-slider__input:focus-visible { outline: 2px solid var(--klein); outline-offset: 4px; border-radius: 8px; }
.ecrm-slider__ticks { position: relative; height: 22px; margin: 0 14px; font-size: 12px; color: var(--ink-soft); font-variant-numeric: tabular-nums; }
.ecrm-slider__tick { position: absolute; top: 0; transform: translateX(-50%); white-space: nowrap; }
.ecrm-slider__tick.is-on { color: var(--klein); font-weight: 700; }
.ecrm-slider__help { margin: 10px 0 0; font-size: 14px; line-height: 1.6; color: var(--ink-soft); max-width: 760px; }

/* ---------- Cartes ---------- */
.ecrm-cards { position: relative; padding-top: 15px; display: grid; grid-template-columns: repeat(3, minmax(0,1fr)); gap: clamp(14px,2vw,24px); align-items: stretch; }
.ecrm-cards--four { grid-template-columns: repeat(4, minmax(0,1fr)); }
.ecrm-cards--two { grid-template-columns: 1.35fr 1fr; }
.ecrm-card { position: relative; display: flex; flex-direction: column; padding: clamp(22px,2.4vw,32px); border-radius: var(--radius-xl);
  background: rgba(255,255,255,.82); border: 1px solid var(--line); box-shadow: 0 30px 60px -44px rgba(26,26,46,.45);
  transition: background-color .35s var(--ease), border-color .35s var(--ease), box-shadow .35s var(--ease); }
.ecrm-card.is-reco { background: rgba(255,255,255,.96); border-color: var(--klein); box-shadow: 0 34px 70px -40px rgba(13,43,80,.55); }
.ecrm-card.is-muted { background: rgba(230,229,240,.72); }
.ecrm-card.is-muted .ecrm-price__ttc { color: var(--ink-soft); }
.ecrm-card--quote { background: var(--night-tint); }
.ecrm-card__top { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; min-height: 34px; }
.ecrm-card__title { font-family: var(--serif); font-weight: 500; font-size: clamp(26px,2.4vw,32px); letter-spacing: -0.01em; line-height: 1.1; color: var(--ink); margin: 0; }
/* Ancre du badge : à cheval sur le bord haut de la carte, pour ne jamais gêner le titre. */
.ecrm-card__anchor { position: absolute; top: -15px; right: clamp(18px,2vw,26px); width: 118px; height: 30px; pointer-events: none; }
.ecrm-badge { display: inline-flex; align-items: center; justify-content: center; width: 118px; height: 30px; border-radius: 999px;
  background: var(--pink); color: var(--cream); font-size: 12px; font-weight: 700; letter-spacing: .08em; text-transform: uppercase; }
.ecrm-badge--float { position: absolute; top: 0; left: 0; z-index: 2; pointer-events: none; visibility: hidden; box-shadow: 0 10px 24px -10px rgba(201,38,106,.7); }
.ecrm-card__hook { margin: 12px 0 0; font-size: 15px; line-height: 1.55; color: var(--ink-soft); min-height: 3.1em; }
.ecrm-card__threshold { margin: 6px 0 0; min-height: 1.5em; font-size: 13.5px; font-weight: 600; color: var(--klein); }
.ecrm-card__min { margin: 10px 0 0; font-size: 14px; color: var(--ink-soft); }
.ecrm-card__points { list-style: none; margin: 18px 0 24px; padding: 18px 0 0; border-top: 1px solid var(--line); display: grid; gap: 11px; }
.ecrm-card__points li { display: grid; grid-template-columns: 18px 1fr; gap: 10px; font-size: 14.5px; line-height: 1.5; color: var(--ink); }
.ecrm-check { margin-top: 2px; color: var(--klein); }
.ecrm-card.is-muted .ecrm-check { color: var(--ink-soft); }
.ecrm-card__cta { margin-top: auto; width: 100%; }
.ecrm-lost { margin-top: 12px; padding: 12px 14px; border: 1px solid var(--line-strong); border-radius: var(--radius-md); font-size: 13.5px; line-height: 1.55; color: var(--ink); text-align: left; }
.ecrm-lost p { margin: 0; }
.ecrm-lost__actions { display: flex; flex-wrap: wrap; gap: 0 20px; }
.ecrm-lost__actions :is(button, a) { display: inline-flex; align-items: center; min-height: 44px; padding: 0; border: 0; background: none; font: inherit; font-weight: 600; color: var(--klein); text-decoration: underline; cursor: pointer; }
.ecrm-card__note { margin: 16px 0 0; font-size: 13.5px; line-height: 1.55; color: var(--ink-soft); }

/* Prix : TTC en grand, HT en petit à côté */
.ecrm-price { margin: 22px 0 0; display: flex; flex-wrap: wrap; align-items: flex-end; gap: 4px 12px; }
.ecrm-price__main { display: inline-flex; align-items: baseline; gap: 6px; }
.ecrm-price__ttc { font-family: var(--serif); font-weight: 500; font-size: clamp(40px,3.8vw,54px); line-height: 1; letter-spacing: -0.02em; color: var(--klein); font-variant-numeric: tabular-nums; }
.ecrm-price--md .ecrm-price__ttc { font-size: 34px; }
.ecrm-price__tax { font-size: 14px; font-weight: 700; color: var(--ink); }
.ecrm-price__side { display: inline-flex; flex-direction: column; padding-bottom: 4px; font-size: 13px; line-height: 1.35; color: var(--ink-soft); }
.ecrm-price__ht { font-weight: 600; font-variant-numeric: tabular-nums; }

/* Champ du nombre de licences */
.ecrm-field { margin-top: 16px; display: grid; gap: 6px; max-width: 220px; }
.ecrm-field label { font-size: 14px; font-weight: 600; color: var(--ink); }
.ecrm-field input { min-height: 44px; padding: 8px 14px; border-radius: var(--radius-md); border: 1px solid var(--line-strong); background: var(--cream); color: var(--ink); font: inherit; font-size: 16px; }

.ecrm-trades { margin-top: clamp(28px,4vw,44px); padding: clamp(20px,3vw,30px); border-radius: var(--radius-xl); background: rgba(255,255,255,.6); border: 1px solid var(--line); }
.ecrm-trades__title { font-family: var(--serif); font-weight: 500; font-size: 24px; margin: 0; }
.ecrm-trades__list { list-style: none; padding: 0; margin: 16px 0 0; display: flex; flex-wrap: wrap; gap: 8px; }
.ecrm-trades__list li { padding: 7px 14px; border-radius: 999px; background: var(--klein-tint); color: var(--klein-deep); font-size: 13.5px; }
.ecrm-trades__other { margin: 14px 0 0; font-size: 14px; color: var(--ink-soft); }

.ecrm-under { margin-top: clamp(26px,3.5vw,40px); display: grid; gap: 8px; max-width: 900px; font-size: 14.5px; line-height: 1.65; color: var(--ink-soft); }
.ecrm-under p { margin: 0; }
.ecrm-under strong { color: var(--ink); }
.ecrm-under a { display: inline-block; padding: 10px 0; }

/* États : chargement, erreur */
.ecrm-state { padding: clamp(22px,3vw,34px); border-radius: var(--radius-xl); background: rgba(255,255,255,.7); border: 1px solid var(--line); }
.ecrm-state--error { display: grid; gap: 10px; justify-items: start; }
.ecrm-state__title { font-family: var(--serif); font-size: 26px; color: var(--ink); margin: 0; }
.ecrm-state p { margin: 0; color: var(--ink-soft); }
.ecrm-skeleton { display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px; }
.ecrm-skeleton span { height: 380px; border-radius: var(--radius-lg); background: linear-gradient(100deg, var(--night-tint) 30%, var(--cream) 50%, var(--night-tint) 70%); background-size: 300% 100%; animation: ecrm-shimmer 1.6s linear infinite; }
@keyframes ecrm-shimmer { from { background-position: 100% 0; } to { background-position: 0 0; } }

/* ---------- Tableau ---------- */
.ecrm-table-wrap { overflow-x: auto; border-radius: var(--radius-xl); background: rgba(255,255,255,.86); border: 1px solid var(--line); }
.ecrm-table { width: 100%; min-width: 720px; border-collapse: collapse; font-size: 14.5px; }
.ecrm-table th, .ecrm-table td { padding: 14px 18px; border-bottom: 1px solid var(--line); text-align: center; vertical-align: middle; color: var(--ink); }
.ecrm-table thead th { position: sticky; top: 0; background: var(--klein); color: var(--cream); font-weight: 600; font-size: 14px; }
.ecrm-table thead th:first-child { border-top-left-radius: var(--radius-xl); }
.ecrm-table thead th:last-child { border-top-right-radius: var(--radius-xl); }
.ecrm-table .ecrm-table__fn { text-align: left; font-weight: 500; width: 46%; }
.ecrm-table tbody tr:nth-child(even) { background: rgba(227,237,248,.35); }
.ecrm-table tbody tr:last-child th, .ecrm-table tbody tr:last-child td { border-bottom: 0; }
.ecrm-table__mark { display: inline-block; width: 1.4em; font-weight: 700; }
.is-yes .ecrm-table__mark { color: var(--klein); }
.is-no { color: var(--ink-soft) !important; }
.ecrm-table__word { font-size: 13.5px; }
.ecrm-notes { margin: 20px 0 0; padding-left: 18px; display: grid; gap: 6px; font-size: 14px; line-height: 1.6; color: var(--ink-soft); }

/* ---------- Questionnaire ---------- */
.ecrm-quiz-sec { isolation: isolate; }
.ecrm-quiz-sec::before { content: ''; position: absolute; inset: 0; z-index: -1; pointer-events: none;
  /* Avant le 16/12/2026 : url('/reali-cta-bg.jpg'). Fond du manifeste : produit-questionnaire. */
  background: var(--fond-produit-questionnaire) right center / cover no-repeat; opacity: .5;
  -webkit-mask-image: radial-gradient(ellipse 60% 70% at 78% 50%, #000 35%, transparent 75%);
  mask-image: radial-gradient(ellipse 60% 70% at 78% 50%, #000 35%, transparent 75%); }
.ecrm-quiz { display: grid; grid-template-columns: 1.1fr 1fr; gap: clamp(22px,4vw,56px); align-items: start; }
.ecrm-quiz__questions { display: grid; gap: 14px; }
.ecrm-quiz__q { margin: 0; padding: 18px 20px; border-radius: var(--radius-lg); border: 1px solid var(--line); background: rgba(255,255,255,.8); }
.ecrm-quiz__q .ecrm-seg { box-shadow: none; }
.ecrm-quiz__q legend { float: left; width: 100%; padding: 0; margin-bottom: 12px; font-size: 15.5px; line-height: 1.5; font-weight: 500; color: var(--ink); }
.ecrm-quiz__q legend + * { clear: both; }
.ecrm-quiz__result { position: sticky; top: 110px; }
.ecrm-quiz__result.is-on { padding: clamp(22px,3vw,32px); border-radius: var(--radius-xl); background: rgba(255,255,255,.94); border: 1px solid var(--klein); box-shadow: 0 34px 70px -40px rgba(13,43,80,.55); }
.ecrm-quiz__phrase { margin: 0; font-family: var(--serif); font-size: clamp(22px,2.2vw,28px); line-height: 1.25; color: var(--ink); }
.ecrm-quiz__moved { margin: 12px 0 0; font-size: 14px; color: var(--klein); font-weight: 600; }
.ecrm-quiz__summary { margin-top: 18px; padding-top: 16px; border-top: 1px solid var(--line); }
.ecrm-quiz__summary-title { margin: 0 0 10px; font-size: 14px; font-weight: 600; color: var(--ink); }
.ecrm-quiz__muted { margin: 0; font-size: 14px; color: var(--ink-soft); }
.ecrm-quiz__below { margin: 16px 0 18px; font-size: 14.5px; line-height: 1.6; color: var(--ink-soft); }
.ecrm-totals { margin: 0; display: grid; gap: 6px; }
.ecrm-totals div { display: flex; justify-content: space-between; gap: 12px; font-size: 14.5px; color: var(--ink-soft); }
.ecrm-totals dt, .ecrm-totals dd { margin: 0; }
.ecrm-totals dd { font-variant-numeric: tabular-nums; font-weight: 600; color: var(--ink); }
.ecrm-totals .is-total { padding-top: 8px; border-top: 1px solid var(--line); font-size: 16px; color: var(--ink); }
.ecrm-totals .is-total dd { color: var(--klein); font-size: 18px; }

/* ---------- Composition à la carte ---------- */
.ecrm-compose { display: grid; grid-template-columns: 1.4fr 1fr; gap: clamp(22px,4vw,48px); align-items: start; }
.ecrm-compose__list { margin: 0; padding: 0; border: 0; display: grid; grid-template-columns: repeat(2, minmax(0,1fr)); gap: 12px; }
.ecrm-mod { position: relative; padding: 14px 16px 14px 52px; border-radius: var(--radius-lg); border: 1px solid var(--line); background: rgba(255,255,255,.8); }
.ecrm-mod input { position: absolute; left: 18px; top: 17px; width: 20px; height: 20px; accent-color: var(--klein); cursor: pointer; }
.ecrm-mod label { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 4px 10px; cursor: pointer; min-height: 44px; margin-top: -10px; }
/* Toute la carte du module coche la case. */
.ecrm-mod label::after { content: ''; position: absolute; inset: 0; border-radius: inherit; }
.ecrm-mod input { z-index: 1; }
.ecrm-mod input:checked ~ label .ecrm-mod__name { color: var(--klein); }
.ecrm-mod:has(input:checked) { border-color: var(--klein); background: rgba(255,255,255,.96); }
.ecrm-mod__name { font-weight: 600; font-size: 14.5px; color: var(--ink); }
.ecrm-mod__price { font-size: 13px; color: var(--ink-soft); white-space: nowrap; }
.ecrm-mod__desc { margin: 6px 0 0; font-size: 13.5px; line-height: 1.5; color: var(--ink-soft); }
.ecrm-compose__sum { position: sticky; top: 110px; padding: clamp(20px,3vw,30px); border-radius: var(--radius-xl); background: rgba(255,255,255,.94); border: 1px solid var(--line); }
.ecrm-lines { list-style: none; padding: 0; margin: 0 0 14px; display: grid; gap: 8px; font-size: 14px; color: var(--ink); }
.ecrm-lines li { display: flex; justify-content: space-between; gap: 12px; }
.ecrm-lines li span:last-child { white-space: nowrap; font-variant-numeric: tabular-nums; }
.ecrm-lines__disc { color: var(--klein); font-size: 12.5px; }
.ecrm-usage { margin: 0 0 14px; font-size: 13.5px; color: var(--ink-soft); }
.ecrm-usage__title { margin: 0 0 4px; font-weight: 600; color: var(--ink); }
.ecrm-usage ul { margin: 0; padding-left: 18px; }
.ecrm-compose__sum .ecrm-btn { margin-top: 18px; width: 100%; }

/* ---------- FAQ ---------- */
.ecrm-faq__layout { display: grid; grid-template-columns: 1fr 2fr; gap: clamp(28px,5vw,72px); align-items: start; }
.ecrm-faq__head { position: sticky; top: 120px; }
.ecrm-faq__groups { display: grid; gap: clamp(26px,3.5vw,40px); }
.ecrm-faq__gtitle { font-family: var(--sans); font-size: 12px; letter-spacing: .14em; text-transform: uppercase; font-weight: 600; color: var(--klein); margin: 0 0 6px; }
.ecrm-faq__item { border-bottom: 1px solid var(--line); }
.ecrm-faq__item summary { list-style: none; display: flex; justify-content: space-between; align-items: center; gap: 16px; min-height: 56px; padding: 14px 0; cursor: pointer;
  font-family: var(--serif); font-size: clamp(18px,1.7vw,21px); font-weight: 500; line-height: 1.3; color: var(--ink); }
.ecrm-faq__item summary::-webkit-details-marker { display: none; }
.ecrm-faq__item summary:hover { color: var(--klein); }
.ecrm-faq__icon { flex-shrink: 0; color: var(--klein); transition: transform .3s var(--ease); }
.ecrm-faq__item[open] .ecrm-faq__icon { transform: rotate(45deg); }
.ecrm-faq__item[open] > p { animation: m-ouvre var(--m-court) var(--m-entree) both; }
.ecrm-faq__item p { margin: 0 0 18px; font-size: 15px; line-height: 1.7; color: var(--ink-soft); max-width: 720px; }

/* ---------- Changements en douceur (curseur, onglets, questionnaire) ----------
   Keyframes et durées : components/mouvement/mouvement.css. Opacité et transformation seulement. */
.ecrm-price__ttc, .ecrm-check { transition: color var(--m-court) var(--m-entree); }
.ecrm-card__threshold, .ecrm-quiz__phrase { animation: m-fondu var(--m-court) both; }
.ecrm-cards--four .ecrm-card--quote, .ecrm-ent, .ecrm-quiz__card { animation: m-ouvre var(--m-standard) var(--m-entree) both; }
.ecrm-badge--float { transition: opacity var(--m-court) var(--m-entree); }
.ecrm-cards[data-attente] .ecrm-badge--float { opacity: 0 !important; transition: none; }

/* ---------- Fin de page ---------- */
.ecrm-final { position: relative; isolation: isolate; overflow: hidden; padding: clamp(80px,11vw,140px) 0; background: var(--night-deep); color: var(--cream); }
/* Avant le 16/12/2026 : url('/tarifs-bg-cta.jpg'). Fond du manifeste : produit-fin. */
.ecrm-final__bg { position: absolute; inset: 0; z-index: -1; background: var(--fond-produit-fin) center / cover no-repeat; }
.ecrm-final__bg { background-position: right center; }
/* Passe visuelle du 16/12/2026 : voile plus léger à droite, la statue du fond reste visible. */
.ecrm-final__bg::after { content: ''; position: absolute; inset: 0; background: linear-gradient(90deg, rgba(13,13,26,.82) 0%, rgba(13,13,26,.55) 45%, rgba(13,13,26,.12) 100%), linear-gradient(to bottom, rgba(13,13,26,.35), rgba(13,13,26,0) 30%, rgba(13,13,26,0) 70%, rgba(13,13,26,.5)); }
.ecrm-final__filigrane { position: absolute; left: 50%; bottom: -0.2em; z-index: -1; transform: translateX(-50%); white-space: nowrap; pointer-events: none; user-select: none;
  font-family: var(--serif); font-weight: 300; font-size: clamp(72px, 13vw, 210px); line-height: 1; letter-spacing: -0.02em; color: rgba(234,233,238,.06); }
.ecrm-final__inner { display: grid; justify-items: start; gap: 26px; }
.ecrm-final__title { color: var(--cream); margin: 0; max-width: 760px; }
.ecrm-final__title em { color: var(--pink-light); }
.ecrm-final__below { margin: -8px 0 0; font-size: 14.5px; color: var(--cream); opacity: .9; }
.ecrm-final .ecrm-btn--pink:focus-visible { outline-color: var(--cream); }

/* ---------- Adaptation ---------- */
@media (max-width: 1100px) {
  .ecrm-cards--four { grid-template-columns: repeat(2, minmax(0,1fr)); }
}
@media (max-width: 860px) {
  .ecrm-trust__grid, .ecrm-quiz, .ecrm-compose, .ecrm-faq__layout, .ecrm-cards--two { grid-template-columns: 1fr; }
  .ecrm-cards { grid-template-columns: 1fr; }
  .ecrm-cards--four { grid-template-columns: 1fr; }
  .ecrm-captures { grid-template-columns: repeat(2, 1fr); }
  .ecrm-quiz__result, .ecrm-compose__sum, .ecrm-faq__head { position: static; }
  .ecrm-hero::before { opacity: .38; background-position: 70% center; background-size: cover; }
  .ecrm-skeleton { grid-template-columns: 1fr; }
  .ecrm-skeleton span:nth-child(n+2) { display: none; }
  .ecrm-card__hook { min-height: 0; }
}
@media (max-width: 620px) {
  .ecrm-controls { flex-direction: column; align-items: stretch; }
  .ecrm-seg { display: grid; grid-template-columns: 1fr 1fr; border-radius: var(--radius-lg); }
  .ecrm-seg__item label { width: 100%; border-radius: var(--radius-md); padding: 10px 12px; text-align: center; }
  .ecrm-compose__list { grid-template-columns: 1fr; }
  .ecrm-captures { grid-template-columns: 1fr; }
  .ecrm-slider__tick:not(:first-child):not(:last-child):not(.is-on) { font-size: 0; }
  .ecrm-slider__tick:not(:first-child):not(:last-child):not(.is-on)::before { content: ''; display: block; width: 3px; height: 3px; margin-top: 4px; border-radius: 50%; background: var(--line-strong); }
  .ecrm-hero__cta .ecrm-btn, .ecrm-hero__cta .cta-secondary, .ecrm-final .ecrm-btn { width: 100%; justify-content: center; }
  .ecrm-final__bg { background-position: center bottom; }
  .ecrm-final__bg::after { background: linear-gradient(to bottom, rgba(13,13,26,.85) 0%, rgba(13,13,26,.6) 55%, rgba(13,13,26,.2) 100%); }
}
@media (prefers-reduced-motion: reduce) {
  .ecrm-btn, .ecrm-card, .ecrm-seg__item label, .ecrm-faq__icon, .ecrm-btn__arrow { transition-duration: .15s !important; }
  .ecrm-btn:hover, .ecrm-btn:hover .ecrm-btn__arrow { transform: none; }
  .ecrm-btn[data-busy] .ecrm-btn__arrow, .ecrm-skeleton span { animation: none; }
}
`;
