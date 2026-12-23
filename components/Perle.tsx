import { useId } from 'react';
import { tracePerle } from './perle-trace';

/**
 * La perle : moitié nuit, moitié jour, elle marque le passage entre l'agence et le logiciel. La limite entre
 * les deux tourne avec la bascule de l'accueil (`.perle__limite`, déplacée par components/accueil/moteur/bascule.js).
 * Décorative : les liens qui l'entourent portent le sens.
 */
export default function Perle({ b, onClick }: { b: 0 | 1; onClick?: () => void }) {
  const id = useId().replace(/[^\w-]/g, '');
  const u = (n: string) => `url(#${id}${n})`;
  return (
    <svg className="perle" viewBox="0 0 40 40" aria-hidden="true" onClick={onClick}>
      <defs>
        <radialGradient id={`${id}n`} cx=".36" cy=".30" r=".85">
          <stop offset="0" stopColor="#3c67b4" />
          <stop offset=".42" stopColor="#152a5c" />
          <stop offset="1" stopColor="#070a1c" />
        </radialGradient>
        <radialGradient id={`${id}j`} cx=".56" cy=".30" r=".85">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset=".5" stopColor="#e8effb" />
          <stop offset=".82" stopColor="#b9cbea" />
          <stop offset="1" stopColor="#8ea6d2" />
        </radialGradient>
        <clipPath id={`${id}c`}><circle cx="20" cy="20" r="17" /></clipPath>
        <filter id={`${id}f`} x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation=".75" /></filter>
        <mask id={`${id}m`}><path className="perle__limite" fill="#fff" filter={u('f')} d={tracePerle(b)} /></mask>
      </defs>
      <g clipPath={u('c')}>
        <circle cx="20" cy="20" r="17" fill={u('n')} />
        <g fill="#dce8ff">
          <circle cx="11" cy="15" r=".55" />
          <circle cx="15.5" cy="24" r=".7" />
          <circle cx="9.5" cy="22.5" r=".4" />
          <circle cx="17" cy="11" r=".45" />
          <circle cx="13" cy="30" r=".45" />
          <circle cx="22" cy="18" r=".5" />
          <circle cx="24" cy="29" r=".5" />
        </g>
        <path d="M3 25c7-3 10 2 17-1s10-2 17-5v18H3Z" fill="#6d93dd" opacity=".16" />
        <g mask={u('m')}>
          <circle cx="20" cy="20" r="17" fill={u('j')} />
          <path d="M4 17c5-2 7 1 12-1s8-3 13-1 6 0 10-2v5c-5 2-7 0-12 2s-9 1-13 1-6 2-10 0Z" fill="#fff" opacity=".8" />
          <path d="M6 27c6-2 9 1 15-1s9-1 16-3v6c-6 2-9 0-15 2s-10 1-16 1Z" fill="#fff" opacity=".6" />
        </g>
      </g>
      <circle className="perle__lisere" cx="20" cy="20" r="17.4" fill="none" />
    </svg>
  );
}
