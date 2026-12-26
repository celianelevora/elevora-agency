var o=`/* Sous la barre du cadre, l'outil occupe tout l'\xE9cran. La barre porte le choix de l'outil \xE0 gauche et \xAB Sortir \xBB \xE0 droite. Les outils n'ont pas l'\xE9tiquette des cr\xE9ations. */

.outils { position: absolute; inset: 0; z-index: 10; pointer-events: none; container-type: size; }
/* ce qui vole : le tableau du temple, \xE0 la taille exacte de l'outil ouvert. tableaux.js le pose dans la cam\xE9ra du voyage ; arriv\xE9, il ne lui reste que la place de l'outil */
.outils__vol { position: absolute; left: 0; top: 0; width: 100%; height: calc(100cqh - var(--barre)); transform: translate3d(0, var(--barre), 0); transform-origin: 0 0; will-change: transform, opacity; --r: 0px; --u: 1px; }
.outils__verre { position: absolute; inset: 0; isolation: isolate; overflow: hidden; border-radius: var(--r); pointer-events: auto; background: var(--fond, #f4f4f4); }
.outils__vue { position: absolute; z-index: 0; left: 0; top: 0; width: 100%; height: auto; display: block; user-select: none; }
.outils__app { position: absolute; z-index: 1; left: 0; top: 0; width: 100%; height: calc(100cqh - var(--barre)); border: 0; opacity: 0; will-change: opacity; } .outils__app.muet { visibility: hidden; } .outils__app { transition: none !important; } /* son fondu est r\xE9gl\xE9 image par image : la transition g\xE9n\xE9rale du mouvement r\xE9duit, gel\xE9e en route, ferait un \xE9clair au r\xE9veil */ /* pendant que l'outil s'installe, rien n'est peint : ses verres d\xE9polis co\xFBtent cher */
.cadre--outils.attente:not(.eveil), .cadre--outils.attente:not(.eveil) * { visibility: hidden; } /* pr\xEAt, l'outil dort : ses images ne p\xE8sent rien tant qu'on ne s'en approche pas */
/* la bo\xEEte d'un outil : elle ne tient pas de place dans l'empilement. Endormi (.dort), le navigateur saute tout ce qu'elle contient */
.outils__place { position: absolute; inset: 0; pointer-events: none; } .outils__place > .outils__app { pointer-events: auto; } .outils__place.dort { content-visibility: hidden; }
.outils__lueur { position: absolute; inset: 0; border-radius: var(--r); will-change: opacity; box-shadow: 0 0 0 calc(var(--u) * 2) rgba(236, 242, 255, .95), 0 0 calc(var(--u) * 26) calc(var(--u) * 4) rgba(150, 188, 255, .55), 0 0 calc(var(--u) * 110) calc(var(--u) * 26) var(--teinte, transparent); }
.outils.posee .outils__vue, .outils.posee .outils__lueur { visibility: hidden; }
.outils__choix { pointer-events: auto; opacity: 0; position: absolute; top: 0; left: clamp(10px, 2.8vw, 52px); height: var(--barre); display: flex; align-items: center; gap: 4px; font: 600 13px/1 Montserrat, system-ui, sans-serif; color: #fff; }
.outils__choix button { height: 32px; padding: 0 14px; border: 1px solid transparent; border-radius: 8px; background: none; color: inherit; font: inherit; cursor: pointer; }
.outils__choix button[aria-busy='true'] { cursor: progress; }
.outils__choix button:hover { background: rgba(255, 255, 255, .1); }
.outils__choix button[aria-pressed="true"] { background: rgba(255, 255, 255, .18); border-color: rgba(255, 255, 255, .24); }
.outils__choix button:focus-visible { outline: 2px solid #fff; outline-offset: -2px; }
/* au t\xE9l\xE9phone, le bouton du son est aussi dans la barre : les trois noms se serrent pour lui laisser sa place */
@media (max-width: 480px) { .outils__choix { left: 6px; gap: 1px; font-size: 11px; } .outils__choix button { padding: 0 5px; } }
`;export{o as a};
