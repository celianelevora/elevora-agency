import Header from "@/components/Header";
import Footer from "@/components/Footer";
import PageEnter from "@/components/PageEnter";
import FinAgence from "@/components/agence/FinAgence";
import Calage from "@/components/mouvement/Calage";

/**
 * Univers AGENCE : la mise en page de toujours (en-tête verre, transition d'entrée de page,
 * fin dans les nuages et pied de page). Le groupe de routes « (agence) » n'apparaît pas dans les adresses :
 * /, /agence, /services/…, /tarifs, etc. restent exactement les mêmes.
 */
export default function AgenceLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Header />
      <main id="main-content">
        <PageEnter>{children}</PageEnter>
        <FinAgence />
        <Calage />
      </main>
      <Footer />
    </>
  );
}
