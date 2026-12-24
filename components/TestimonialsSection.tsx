"use client";

import { CircularTestimonials } from "@/components/ui/circular-testimonials";
import { StaggerText } from "@/components/ui/stagger-text";
import { BlurFade } from "@/components/ui/blur-fade";

// Décision de Célian du 24/12/2026 : les deux avis sont retirés et la section n'est plus sur l'accueil.
// Le composant est gardé pour de futurs avis : tant que le tableau est vide, il n'affiche rien.
const testimonials: { quote: string; name: string; designation: string; src: string }[] = [];

export default function TestimonialsSection() {
  if (testimonials.length === 0) return null;
  return (
    <section className="section testimonials-section">
      {/* Image de fond du sanctuaire (formes abstraites lavande/rose) */}
      <div className="testi-bg" aria-hidden="true" />
      <div className="container">
        <div className="faq-head">
          <BlurFade inView delay={0}>
            <span className="eyebrow">
              Ils nous font confiance
            </span>
          </BlurFade>
          <h2 className="faq-title">
            <StaggerText text="Ce qu'en disent " />
            <em><StaggerText text="nos clients" /></em>
            <StaggerText text="." />
          </h2>
        </div>
        <div className="testimonials-wrap">
          <CircularTestimonials
            testimonials={testimonials}
            autoplay={true}
            colors={{
              name: "#1A1A2E",
              designation: "#6B6B6B",
              testimony: "#2E2E4A",
              arrowBackground: "#1B4F8A",
              arrowForeground: "#EAE9EE",
              arrowHoverBackground: "#2B6CC4",
            }}
            fontSizes={{
              name: "28px",
              designation: "16px",
              quote: "20px",
            }}
          />
        </div>
      </div>
    </section>
  );
}
