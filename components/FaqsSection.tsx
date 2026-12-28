"use client";

import { useEffect, useState, type ReactNode } from "react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { StaggerText } from "@/components/ui/stagger-text";
import { BlurFade } from "@/components/ui/blur-fade";
import { DUREE_ESSAI_JOURS, NOM_PRODUIT, QUE_NOM_PRODUIT } from "@/lib/produit";
import { selonOuverture } from "@/lib/elevora-crm/ouverture";

const questions = [
  {
    id: "item-1",
    title: "Combien de temps faut-il pour créer mon site ?",
    content:
      "Comptez 2 à 4 semaines pour une landing, 4 à 8 semaines pour un site vitrine complet, et 6 à 12 semaines pour un outil de gestion sur mesure. Tout dépend du nombre de pages, des fonctionnalités et de votre réactivité sur les retours. On vous donne un planning précis dès le démarrage.",
  },
  {
    id: "item-2",
    title: "Est-ce que je pourrai modifier mon site moi-même ?",
    content:
      "Oui. On vous livre un site que vous pouvez gérer en autonomie, et on vous forme à son utilisation. Pour les modifications plus techniques, on reste disponibles via un accompagnement à la demande, sans engagement.",
  },
  {
    id: "item-crm",
    title: "Combien coûte un CRM/ERP sur mesure ?",
    content:
      `À partir de 5 000 € HT, après un audit de votre besoin. Le sur-mesure n’est pas toujours nécessaire : si ${NOM_PRODUIT}, notre logiciel en abonnement${selonOuverture(', vous suffit', ' (ouverture prochaine), couvre votre besoin')}, on vous le dit avant tout devis.`,
  },
  {
    id: "item-produit",
    title: `Qu’est-ce ${QUE_NOM_PRODUIT} ?`,
    content:
      `${NOM_PRODUIT} réunit le suivi de vos clients, vos devis, vos factures et vos relances de paiement. ${selonOuverture('Le premier mois est offert', 'Ouverture prochaine : le premier mois sera offert')} : ${DUREE_ESSAI_JOURS} jours, sans carte bancaire.`,
  },
  {
    id: "item-3",
    title: "Combien coûte un site avec Elevora ?",
    content:
      "Nos sites démarrent à 500 € HT pour une landing page, 625 € HT pour un site vitrine et 1 700 € HT pour une boutique en ligne. Les applications sur mesure font l'objet d'un devis. Le tarif final dépend du périmètre — on le cadre ensemble, sans coût caché.",
  },
  {
    id: "item-4",
    title: "Proposez-vous un paiement en plusieurs fois ?",
    content:
      "Oui. Par défaut, 30 % à la signature du devis et le solde à la livraison ; le devis peut prévoir un autre échéancier. Pour un site, aucun abonnement imposé.",
  },
  {
    id: "item-5",
    title: "Que se passe-t-il après la mise en ligne ?",
    content:
      "On ne disparaît pas une fois le site livré : suivi gratuit pendant 30 jours pour les ajustements et corrections, puis maintenance ou évolutions à la demande, sans engagement.",
  },
  {
    id: "item-6",
    title: "Travaillez-vous avec des entreprises hors de Nantes ?",
    content:
      "Bien sûr. On est basés à Nantes mais on accompagne des indépendants et PME partout en France. Tout se gère à distance, avec des points réguliers en visio.",
  },
];

/**
 * Réponse d'une question : toujours présente dans le HTML (moteurs de recherche et assistants la lisent), masquée
 * quand la question est fermée. Elle n'est masquée qu'à la fin de l'animation de fermeture, comme avant.
 */
function Reponse({ ouverte, children }: { ouverte: boolean; children: ReactNode }) {
  const [repliee, setRepliee] = useState(!ouverte);
  if (ouverte && repliee) setRepliee(false);
  // Filet : si l'animation de fermeture ne se joue pas, on masque quand même (sa durée est de 0,2 s).
  useEffect(() => {
    if (ouverte) return;
    const minuteur = setTimeout(() => setRepliee(true), 400);
    return () => clearTimeout(minuteur);
  }, [ouverte]);
  return (
    <AccordionContent
      className="faq-content"
      forceMount
      hidden={!ouverte && repliee}
      style={ouverte ? undefined : { animationFillMode: "forwards" }}
      onAnimationEnd={() => {
        if (!ouverte) setRepliee(true);
      }}
    >
      {children}
    </AccordionContent>
  );
}

export function FaqsSection() {
  const [ouverte, setOuverte] = useState("item-1");
  return (
    <section className="section faq-section" id="faq">
      {/* Image de transition (chevauchement + statue qui depasse) en FOND de
          la section. Le contenu FAQ s'affiche par-dessus, sous la statue.
          Reproduit le comportement de la maquette (pas d'image isolee + bord net). */}
      <div className="faq-bg" aria-hidden="true" />
      <div className="container faq-container">
        <div className="faq-head">
          <BlurFade inView delay={0}>
            <span className="eyebrow">
              08 — Questions fréquentes
            </span>
          </BlurFade>
          <h2 className="faq-title">
            <StaggerText text="Tout ce que vous vous " />
            <em><StaggerText text="demandez" /></em>
            <StaggerText text="." />
          </h2>
          <BlurFade inView delay={0.12}>
            <p className="faq-sub">
              Vous ne trouvez pas votre réponse ? Écrivez-nous, on répond vite.
            </p>
          </BlurFade>
        </div>

        <Accordion
          type="single"
          collapsible
          className="faq-accordion"
          value={ouverte}
          onValueChange={setOuverte}
        >
          {questions.map((item) => (
            <AccordionItem value={item.id} key={item.id} className="faq-item">
              <AccordionTrigger className="faq-trigger">
                {item.title}
              </AccordionTrigger>
              <Reponse ouverte={ouverte === item.id}>{item.content}</Reponse>
            </AccordionItem>
          ))}
        </Accordion>

        <p className="faq-foot">
          Une question précise sur votre projet ?{" "}
          <a href="/contact" className="faq-link">
            Parlons-en directement
          </a>
        </p>
      </div>
    </section>
  );
}
