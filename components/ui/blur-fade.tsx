"use client";

import { useRef } from "react";
import {
  AnimatePresence,
  motion,
  useInView,
  type UseInViewOptions,
  type Variants,
} from "framer-motion";
import { useMouvementReduit } from "@/lib/use-mouvement-reduit";

type MarginType = UseInViewOptions["margin"];

interface BlurFadeProps {
  children: React.ReactNode;
  className?: string;
  variant?: {
    hidden: { y: number };
    visible: { y: number };
  };
  duration?: number;
  delay?: number;
  yOffset?: number;
  inView?: boolean;
  inViewMargin?: MarginType;
  blur?: string;
}

export function BlurFade({
  children,
  className,
  variant,
  duration = 0.4,
  delay = 0,
  yOffset = 6,
  inView = false,
  inViewMargin = "-50px",
  blur = "6px",
}: BlurFadeProps) {
  const ref = useRef(null);
  const inViewResult = useInView(ref, { once: true, margin: inViewMargin });
  const prefersReducedMotion = useMouvementReduit();
  // Accessibilite : mouvement reduit -> on neutralise translation + flou et on
  // affiche immediatement (un simple fondu d'opacite reste acceptable).
  const isInView = prefersReducedMotion ? true : !inView || inViewResult;
  const defaultVariants: Variants = prefersReducedMotion
    ? {
        hidden: { y: 0, opacity: 0, filter: "blur(0px)" },
        visible: { y: 0, opacity: 1, filter: "blur(0px)" },
      }
    : {
        hidden: { y: yOffset, opacity: 0, filter: `blur(${blur})` },
        visible: { y: -yOffset, opacity: 1, filter: `blur(0px)` },
      };
  const combinedVariants = variant || defaultVariants;
  return (
    // Clé sur AnimatePresence : si la préférence diffère du rendu serveur, le bloc repart des bons états
    // (fondu seul), sans que l'ancien reste à l'écran le temps de sortir.
    <AnimatePresence key={prefersReducedMotion ? "reduit" : "plein"}>
      <motion.div
        ref={ref}
        initial="hidden"
        animate={isInView ? "visible" : "hidden"}
        exit="hidden"
        variants={combinedVariants}
        transition={{
          delay: 0.04 + delay,
          duration,
          ease: "easeOut",
        }}
        className={className}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
}

export default BlurFade;
