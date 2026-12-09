'use client';

/**
 * Elevora CRM — réglages communs des animations GSAP de la page (accord de Célian
 * du 09/12/2026). Sobres : apparitions au défilement, badge « Recommandé » qui glisse,
 * prix qui roulent. `prefers-reduced-motion` : fondus courts de 150 ms, sans déplacement.
 */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';

let registered = false;
export function registerGsap() {
  if (registered || typeof window === 'undefined') return;
  gsap.registerPlugin(ScrollTrigger, useGSAP);
  registered = true;
}

export function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export const MOTION = {
  ease: 'power3.out',
  glideEase: 'power3.inOut',
  reveal: 0.7,
  glide: 0.55,
  roll: 0.6,
  reduced: 0.15,
} as const;

export { gsap, ScrollTrigger, useGSAP };
