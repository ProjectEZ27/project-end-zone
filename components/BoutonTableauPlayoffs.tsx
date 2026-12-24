import Link from 'next/link'
import styles from './BoutonTableauPlayoffs.module.css'

/** Bouton « Tableau des playoffs », au-dessus du titre de chaque semaine de playoffs (visuel validé le 24/12/2026). */
export default function BoutonTableauPlayoffs() {
  return (
    <Link href="/pronostics/tableau" className={styles.carte} aria-label="Voir le tableau des playoffs">
      <span className={`${styles.moitie} ${styles.afc}`}>AFC</span>
      <span className={`${styles.moitie} ${styles.nfc}`}>NFC</span>
      <span className={styles.coupe}>
        <svg width="112" height="112" viewBox="0 0 112 112" aria-hidden="true">
          <defs>
            <linearGradient id="coupe-or" x1="0" x2="1" y1="0" y2="0">
              <stop offset="0" stopColor="#9a6f14" />
              <stop offset=".3" stopColor="#ffe9a0" />
              <stop offset=".55" stopColor="#e8b93a" />
              <stop offset="1" stopColor="#8a5f0c" />
            </linearGradient>
          </defs>
          <circle cx="56" cy="50" r="46" fill="#f6d77a" opacity=".13" />
          <circle cx="56" cy="50" r="34" fill="#f6d77a" opacity=".16" />
          <path d="M33 26H21c0 18 8 27 20 29M79 26h12c0 18-8 27-20 29" fill="none" stroke="url(#coupe-or)" strokeWidth="6" strokeLinecap="round" />
          <path d="M31 18h50v18c0 20-11 33-25 33S31 56 31 36z" fill="url(#coupe-or)" stroke="#fff1bd" strokeWidth="1.5" />
          <rect x="28" y="13" width="56" height="8" rx="4" fill="url(#coupe-or)" stroke="#fff1bd" />
          <path d="M56 28l4.4 9 9.9 1.4-7.2 7 1.7 9.9-8.8-4.7-8.8 4.7 1.7-9.9-7.2-7 9.9-1.4z" fill="#fffbe8" stroke="#a87b18" />
          <path d="M50 68h12l3 16H47z" fill="url(#coupe-or)" />
          <rect x="40" y="83" width="32" height="8" rx="3" fill="url(#coupe-or)" />
          <rect x="34" y="92" width="44" height="14" rx="3" fill="#1c1508" stroke="url(#coupe-or)" strokeWidth="2.5" />
          <rect x="46" y="97" width="20" height="4" rx="2" fill="url(#coupe-or)" />
          <path d="M17 8l2 6 6 2-6 2-2 6-2-6-6-2 6-2zM96 4l1.5 4.5 4.5 1.5-4.5 1.5L96 16l-1.5-4.5L90 10l4.500-1.500zM98 62l1 3 3 1-3 1-1 3-1-3-3-1 3-1z" fill="#ffe9a0" />
        </svg>
      </span>
      <span className={styles.barre}>TABLEAU DES PLAYOFFS ›</span>
    </Link>
  )
}
