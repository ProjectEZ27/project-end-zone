'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'
import { TbHome, TbBallAmericanFootball, TbTrophy, TbUser, TbUsers, TbArrowUp } from 'react-icons/tb'

const items = [
  { href: '/', label: 'Accueil', Icon: TbHome },
  { href: '/pronostics', label: 'Pronostics', Icon: TbBallAmericanFootball },
  { href: '/leagues', label: 'Ligues', Icon: TbUsers },
  { href: '/classement', label: 'Classement', Icon: TbTrophy },
  { href: '/profile', label: 'Profil', Icon: TbUser },
]

// Réglages du menu escamotable (validés le 27/11/2026)
const DUREE = 400 // vitesse de l'animation, en millisecondes
const REACTION = 60 // distance à faire défiler avant que le menu bouge, en pixels
const ZONE_HAUT = 40 // tout en haut de page, le menu reste visible
const ZONE_BAS = 30 // tout en bas de page aussi
const SEUIL_BOUTON = 250 // le bouton « remonter » apparaît après cette distance

// Hauteur du menu par rapport au bas de l'écran
const BAS = 'max(10px, min(calc(var(--marge-bas) - 8px), 16px), min(calc(var(--marge-bas) + 4px), calc((var(--marge-bas) - 36px) * 6)))'

const TRANSITION = `transform ${DUREE}ms ease, opacity ${DUREE}ms ease, visibility ${DUREE}ms`

export default function Nav() {
  const pathname = usePathname()
  const [visible, setVisible] = useState(true)
  const [loinDuHaut, setLoinDuHaut] = useState(false)

  // Le menu se cache quand on descend et revient quand on remonte
  useEffect(() => {
    const position = () => {
      const max = Math.max(0, document.documentElement.scrollHeight - window.innerHeight)
      // Bornée : l'effet « rebond » de l'iPhone ne doit pas faire bouger le menu
      return { y: Math.max(0, Math.min(max, window.scrollY)), max }
    }
    let precedent = position().y
    let depart = precedent
    let sens = 0

    const suivre = () => {
      const { y, max } = position()
      const nouveauSens = Math.sign(y - precedent)
      if (nouveauSens !== 0 && nouveauSens !== sens) {
        sens = nouveauSens
        depart = precedent
      }
      precedent = y
      if (y < ZONE_HAUT || y > max - ZONE_BAS) setVisible(true)
      else if (Math.abs(y - depart) >= REACTION) setVisible(sens < 0)
      setLoinDuHaut(y > SEUIL_BOUTON)
    }

    // À chaque changement de page, le menu est de nouveau visible
    const image = requestAnimationFrame(() => {
      setVisible(true)
      setLoinDuHaut(position().y > SEUIL_BOUTON)
    })
    window.addEventListener('scroll', suivre, { passive: true })
    return () => {
      cancelAnimationFrame(image)
      window.removeEventListener('scroll', suivre)
    }
  }, [pathname])

  const boutonVisible = visible && loinDuHaut

  return (
    <>
    <button
      type="button"
      aria-label="Remonter en haut"
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      style={{
        position: 'fixed',
        bottom: `calc(${BAS} + 68px)`,
        left: 'calc(50% - 22px)',
        width: 44,
        height: 44,
        padding: 0,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: '50%',
        border: '1px solid #33415a',
        backgroundColor: '#16233F',
        color: 'white',
        zIndex: 100,
        opacity: boutonVisible ? 1 : 0,
        visibility: boutonVisible ? 'visible' : 'hidden',
        transform: boutonVisible ? 'none' : 'translateY(20px)',
        transition: TRANSITION,
      }}
    >
      <TbArrowUp size={20} />
    </button>
    <nav
      onFocus={() => setVisible(true)}
      style={{
        // Barre arrondie qui flotte au-dessus de la barre de geste du téléphone
        position: 'fixed',
        bottom: BAS,
        left: 12,
        right: 12,
        maxWidth: 500,
        margin: '0 auto',
        display: 'flex',
        justifyContent: 'space-around',
        backgroundColor: '#16233F',
        border: '1px solid #33415a',
        borderRadius: 28,
        padding: '9px 8px',
        zIndex: 100,
        transform: visible ? 'none' : 'translateY(150%)',
        opacity: visible ? 1 : 0,
        pointerEvents: visible ? 'auto' : 'none',
        transition: `transform ${DUREE}ms ease, opacity ${DUREE}ms ease`,
      }}
    >
      {items.map(({ href, label, Icon }) => {
        // « Ligues » reste allumé sur toutes les pages d'une ligue (/leagues/12, /leagues/12/classement…)
        const isActive = href === '/leagues' ? pathname.startsWith('/leagues') : pathname === href
        return (
          <Link
            key={href}
            href={href}
            prefetch={false}
            style={{
              textDecoration: 'none',
              textAlign: 'center',
              color: isActive ? 'white' : '#9fb0c9',
            }}
          >
            <Icon size={20} />
            <div
              style={{
                fontSize: 10,
                marginTop: 2,
                textTransform: 'uppercase',
                letterSpacing: 0.5,
                textDecoration: isActive ? 'underline' : 'none',
                textUnderlineOffset: 4,
              }}
            >
              {label}
            </div>
          </Link>
        )
      })}
    </nav>
    </>
  )
}
