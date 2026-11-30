'use client'

import { useCallback, useLayoutEffect, useRef, useState } from 'react'
import type { ResultatForme } from '@/lib/bilanEquipes'
import styles from './Forme.module.css'

/*
 * « Forme des 5 derniers matchs ».
 * Fermé : 5 petits tirets de couleur. Ouvert : les tirets descendent dans la fiche
 * et deviennent des ronds avec V / D / N. Du plus ancien (gauche) au plus récent (droite, en plus grand).
 * Il y a toujours 5 cases : en début de saison, les matchs pas encore joués sont gris, à gauche.
 */

const DUREE = 550 // durée du vol d'un tiret, en millisecondes
const DECALAGE = 70 // départ de chaque tiret après le précédent

const MOTS: Record<ResultatForme, string> = { V: 'victoire', D: 'défaite', N: 'nul' }

const NOMBRE_CASES = 5

// Complète à gauche avec des cases vides (null) : le plus récent reste à droite
const enCases = (forme: ResultatForme[]): (ResultatForme | null)[] => [
  ...Array<null>(Math.max(0, NOMBRE_CASES - forme.length)).fill(null),
  ...forme,
]

const description = (forme: ResultatForme[]) =>
  forme.length === 0
    ? 'Derniers matchs : aucun match joué pour le moment'
    : `Derniers matchs, du plus ancien au plus récent : ${forme.map((r) => MOTS[r]).join(', ')}`

/** La petite phrase sous les ronds, dans la fiche. */
export function legendeForme(...formes: ResultatForme[][]) {
  if (formes.every((f) => f.length === 0)) return 'Derniers matchs : aucun match joué pour le moment'
  const incomplet = formes.some((f) => f.length < NOMBRE_CASES)
  return `Derniers matchs : le plus récent à droite${incomplet ? ' · gris = pas encore joué' : ''}`
}

/** Les petits tirets. `partis` : vrai quand ils sont descendus dans la fiche. */
export function TiretsForme({
  equipe,
  forme,
  partis,
  className = '',
  dansListe = false,
}: {
  equipe: string
  forme: ResultatForme[]
  partis: boolean
  className?: string
  dansListe?: boolean // page Infos équipes : petite pastille sombre, effacée quand la fiche est ouverte
}) {
  const liste = dansListe ? `${styles.dansListe} ${partis ? styles.vide : ''}` : ''
  return (
    <span className={`${styles.capsule} ${liste} ${className}`}>
      <span
        className={`${styles.tirets} ${partis ? styles.partis : ''}`}
        data-forme="tirets"
        data-equipe={equipe}
        role="img"
        aria-label={description(forme)}
      >
        {enCases(forme).map((r, i) => (
          <span key={i} data-lettre={r ?? ''} className={`${styles.tiret} ${styles[`tiret${r ?? 'Vide'}`]}`} />
        ))}
      </span>
    </span>
  )
}

/** Les ronds avec les lettres, dans la fiche. */
export function RondsForme({ equipe, forme }: { equipe: string; forme: ResultatForme[] }) {
  return (
    <span
      className={styles.ronds}
      data-forme="ronds"
      data-equipe={equipe}
      role="img"
      aria-label={description(forme)}
    >
      {enCases(forme).map((r, i) => (
        <span key={i} data-lettre={r ?? ''} className={`${styles.rond} ${styles[`rond${r ?? 'Vide'}`]}`}>
          {r}
        </span>
      ))}
    </span>
  )
}

type Boite = {
  left: string
  top: string
  width: string
  height: string
  borderRadius: string
  backgroundColor: string
  color: string
}

// Position et apparence d'un tiret ou d'un rond, par rapport au bloc qui les contient
function relever(el: Element, racine: HTMLElement): Boite {
  const r = el.getBoundingClientRect()
  const base = racine.getBoundingClientRect()
  const s = getComputedStyle(el)
  const estUnTiret = el.parentElement?.getAttribute('data-forme') === 'tirets'
  return {
    left: `${r.left - base.left - racine.clientLeft}px`,
    top: `${r.top - base.top - racine.clientTop}px`,
    width: `${r.width}px`,
    height: `${r.height}px`,
    borderRadius: s.borderTopLeftRadius,
    backgroundColor: s.backgroundColor,
    color: estUnTiret ? 'rgba(255, 255, 255, 0)' : s.color,
  }
}

// D'où partent les tirets (ou les ronds) au moment où l'on touche le bouton
function mesurerDeparts(racine: HTMLElement) {
  const departs = new Map<string, Boite[]>()
  const ajouter = (equipe: string, elements: Element[]) =>
    departs.set(equipe, elements.map((el) => relever(el, racine)))

  // Un vol déjà en cours : on repart de là où ils en sont
  const enVol = Array.from(racine.querySelectorAll<HTMLElement>('[data-vol]'))
  for (const equipe of new Set(enVol.map((el) => el.dataset.vol!))) {
    ajouter(equipe, enVol.filter((el) => el.dataset.vol === equipe))
  }
  for (const type of ['ronds', 'tirets']) {
    racine.querySelectorAll<HTMLElement>(`[data-forme="${type}"]`).forEach((rangee) => {
      const equipe = rangee.dataset.equipe!
      if (!departs.has(equipe)) ajouter(equipe, Array.from(rangee.children))
    })
  }
  return departs
}

/**
 * Gère l'ouverture d'une fiche et le vol des tirets.
 * `racine` : à poser sur le bloc (en position relative) qui contient à la fois les tirets et la fiche.
 */
export function useEnvolForme<T extends HTMLElement>(ouvertAuDepart = false) {
  const racine = useRef<T>(null)
  const departs = useRef<Map<string, Boite[]> | null>(null)
  const [ouvert, setOuvert] = useState(ouvertAuDepart)

  const changer = useCallback((suivant: boolean) => {
    if (racine.current) departs.current = mesurerDeparts(racine.current)
    setOuvert(suivant)
  }, [])

  useLayoutEffect(() => {
    const bloc = racine.current
    const depuis = departs.current
    departs.current = null
    if (!bloc || !depuis) return
    // Réglage du téléphone « réduire les animations » : pas de vol
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const arrivee = ouvert ? 'ronds' : 'tirets'
    const clones: HTMLElement[] = []
    const animations: Animation[] = []
    const rangees: HTMLElement[] = []

    bloc.querySelectorAll<HTMLElement>(`[data-forme="${arrivee}"]`).forEach((rangee) => {
      const equipe = rangee.dataset.equipe!
      const boites = depuis.get(equipe)
      const cibles = Array.from(rangee.children) as HTMLElement[]
      if (!boites || boites.length !== cibles.length) return

      const vers = cibles.map((c) => relever(c, bloc))
      const police = ouvert ? getComputedStyle(cibles[0]).fontSize : '12px'
      rangee.setAttribute('data-en-vol', '')
      rangees.push(rangee)

      cibles.forEach((cible, i) => {
        const clone = document.createElement('span')
        clone.dataset.vol = equipe
        clone.textContent = cible.dataset.lettre ?? ''
        clone.setAttribute('aria-hidden', 'true')
        clone.className = styles.vol
        clone.style.fontSize = police
        bloc.appendChild(clone)
        clones.push(clone)
        animations.push(
          clone.animate([boites[i], vers[i]], {
            duration: DUREE,
            delay: i * DECALAGE,
            easing: 'ease-in-out',
            fill: 'both',
          })
        )
      })
    })

    const terminer = () => {
      clones.forEach((c) => c.remove())
      rangees.forEach((r) => r.removeAttribute('data-en-vol'))
    }
    Promise.all(animations.map((a) => a.finished))
      .then(terminer)
      .catch(() => {})

    return () => {
      animations.forEach((a) => a.cancel())
      terminer()
    }
  }, [ouvert])

  return { racine, ouvert, changer }
}
