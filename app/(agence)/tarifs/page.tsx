import StructuredData from "@/components/StructuredData";
import CrmTarifCard from "@/components/CrmTarifCard";
import { faqSchema, breadcrumbSchema, metaPage } from "@/lib/seo";
import type { Metadata } from "next";
import Voute from "@/components/agence/tarifs/Voute";
import MurDesPrix from "@/components/agence/tarifs/MurDesPrix";
import Nuit from "@/components/agence/tarifs/Nuit";
import Draps from "@/components/agence/tarifs/Draps";
import Eau from "@/components/agence/tarifs/Eau";
import "@/components/agence/lieux/lieux.css";
import "@/components/agence/tarifs/tarifs.css";

export const metadata: Metadata = metaPage({
  path: '/tarifs',
  title: 'Tarifs CRM/ERP sur mesure et création de site web — Elevora',
  description:
    'CRM/ERP sur mesure à partir de 5 000 € HT. Landing dès 500 € HT, site vitrine 625 € HT, e-commerce 1 700 € HT, applications après étude.',
});

/* D2 (16/12/2026) : la page ouvre sur le CRM/ERP, puis le produit, puis les sites et applications « pour compléter ».
   26/12/2026, Célian : plus de fourchette pour le sur-mesure, un seul prix de départ, 5 000 € HT. L'abonnement annuel des
   CGV (article 10) ne s'affiche pas ici : ne jamais écrire que tout est compris dans ce prix. */
const PRINCIPAL = [
  {
    name: "CRM/ERP sur mesure",
    desc: "Votre logiciel métier, après un audit : CRM, facturation, RH, extranet.",
    from: "À partir de",
    amount: "5 000 € HT",
    ttc: "6 000 € TTC",
    href: "/services/crm-outil-de-gestion",
  },
];

const POINTS = [
  {
    name: "Landing page",
    desc: "Une page, un seul objectif : convertir vos visiteurs.",
    from: "À partir de",
    amount: "500 € HT",
    ttc: "600 € TTC",
    href: "/services/landing-page",
  },
  {
    name: "Site vitrine",
    desc: "Votre présence pro : design sur mesure, SEO natif, back-office simple.",
    from: "À partir de",
    amount: "625 € HT",
    ttc: "750 € TTC",
    href: "/services/site-vitrine",
  },
  {
    name: "Site e-commerce",
    desc: "Boutique complète : catalogue, paiement Stripe, stocks, livraison.",
    from: "À partir de",
    amount: "1 700 € HT",
    ttc: "2 040 € TTC",
    href: "/services/site-ecommerce",
  },
  {
    name: "Application web & mobile",
    desc: "Un produit sur mesure : dashboards, espaces clients, outils métier.",
    from: null,
    amount: "Démarrer un projet",
    // Décision du 17/12/2026 : « Sur devis » est remplacé par « Démarrer un projet », qui y mène.
    href: "/demarrer-un-projet",
  },
];

const PRINCIPES = [
  {
    t: "On part du besoin, pas d’un catalogue",
    d: "Pas de grille rigide à cocher. On écoute votre projet, on définit le périmètre vraiment utile, et on chiffre à partir de là.",
  },
  {
    t: "Un devis ferme, validé avant de commencer",
    d: "Le montant qu’on annonce est le montant final. Toute évolution hors périmètre est chiffrée et validée par écrit, jamais de surprise.",
  },
  {
    t: "On vous dit quand c’est trop",
    d: "Si une option n’a pas d’intérêt pour votre activité, on vous le dit et on l’enlève. Notre métier, c’est de vous lancer efficacement, pas de gonfler la facture.",
  },
];

const FAQ_ITEMS = [
  {
    q: "Pourquoi des prix « à partir de » et pas une grille figée ?",
    a: "Parce qu’un projet se chiffre sur son périmètre réel : nombre de pages, fonctionnalités, intégrations, contenus. Plutôt qu’une grille rigide qui ne colle jamais tout à fait, on part de votre besoin et on vous remet un devis ferme. Les montants affichés sont nos points de départ honnêtes.",
  },
  {
    q: "Comment se passe le paiement ?",
    a: "On cadre le projet, puis on signe un devis. Par défaut, 30\u00a0% à la signature du devis et le solde à la livraison ; le devis peut prévoir un autre échéancier. Pour un site, aucun abonnement imposé.",
  },
  {
    q: "Le prix peut-il évoluer en cours de projet ?",
    a: "Non. Le devis qu’on signe ensemble est ferme. Si vous demandez des fonctionnalités hors périmètre initial, on fait un avenant chiffré et validé par vous avant de continuer. Pas de mauvaise surprise.",
  },
  {
    q: "Vous pouvez me déconseiller une option ?",
    a: "Oui, et on le fait régulièrement. Si une fonctionnalité n’a pas d’intérêt pour votre activité, on vous le dit et on l’enlève du devis. Notre métier, c’est de vous mettre en ligne efficacement, pas de gonfler la facture.",
  },
];

const COMPRIS = [
  {
    title: "Le code source",
    desc: "Après paiement intégral du prix, les droits sur les livrables finaux, code source compris, vous sont cédés.",
  },
  {
    title: "Hébergement vert",
    desc: (
      <>
        Pour les sites : serveurs en Suisse, énergie 100&nbsp;% renouvelable (
        <a href="https://www.infomaniak.com/fr/ecologie" target="_blank" rel="noopener noreferrer">selon Infomaniak</a>).
        Sauvegarde quotidienne automatique.
      </>
    ),
  },
  {
    title: "Devis ferme",
    desc: "Le prix annoncé est le prix final. Zéro coût caché, aucun avenant non-validé par écrit.",
  },
  {
    title: "Fondateurs accessibles",
    desc: "Vous parlez directement à Célian de A à Z.",
  },
  {
    title: "Suivi post-livraison",
    desc: "30 jours offerts pour ajustements et corrections, sans facturation supplémentaire.",
  },
  {
    title: "Formation incluse",
    desc: "Pour un site : 1h30 pour vous montrer comment le gérer au quotidien. Vidéo de la séance offerte.",
  },
];

export default function TarifsPage() {
  return (
    <>
      <StructuredData
        data={[
          breadcrumbSchema([{ name: 'Accueil', path: '/' }, { name: 'Tarifs', path: '/tarifs' }]),
          faqSchema(
            FAQ_ITEMS.map((item) => ({ question: item.q, answer: item.a }))
          ),
        ]}
      />
      <div className="li">
        <Voute />
        <MurDesPrix principal={PRINCIPAL[0]} points={POINTS}>
          <CrmTarifCard />
        </MurDesPrix>
        <Nuit principes={PRINCIPES} />
        <Draps compris={COMPRIS} />
        <Eau questions={FAQ_ITEMS} />
      </div>
    </>
  );
}
