'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'
import { Anton } from 'next/font/google'
import {
  TbChevronDown, TbUser, TbLock, TbPencilMinus, TbMail, TbKey, TbShield, TbMessage, TbTrash, TbLogout,
} from 'react-icons/tb'
import { createClient } from '@/lib/supabase/client'
import UserAvatar from './UserAvatar'
import NotificationBell from './NotificationBell'
import BoutonPreferences from './BoutonPreferences'

const anton = Anton({ weight: '400', subsets: ['latin'] })

export type JoueurBandeau = { pseudo: string; avatarId: number; photoChemin: string | null }

const HAUTEUR = 52 // hauteur du bandeau, sous l'heure et la batterie

// Pages sans bandeau : connexion, inscription, mot de passe oublié…
const SANS_BANDEAU = ['/login', '/signup', '/signup/confirmation', '/onboarding', '/mot-de-passe-oublie', '/nouveau-mot-de-passe', '/compte-supprime']

// Bord de la colonne centrale du site, y compris sur grand écran
const ALIGNE = 'max(12px, calc(50% - 238px))'

const MON_COMPTE = [
  { href: '/compte/pseudo', label: 'Mon pseudo', Icon: TbPencilMinus },
  { href: '/compte/email', label: 'Mon adresse e-mail', Icon: TbMail },
  { href: '/compte/mot-de-passe', label: 'Mot de passe', Icon: TbKey },
  { href: '/compte/conditions', label: 'Conditions et données', Icon: TbShield },
  { href: '/contact', label: 'Nous contacter', Icon: TbMessage },
  { href: '/compte/supprimer', label: 'Supprimer mon compte', Icon: TbTrash, rouge: true },
]

const styleLigne: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: 10,
  width: '100%',
  padding: '11px 10px',
  background: 'none',
  border: 'none',
  borderRadius: 8,
  color: 'white',
  fontSize: 14,
  fontWeight: 600,
  textAlign: 'left',
  textDecoration: 'none',
  cursor: 'pointer',
}

/**
 * Bandeau du haut : à gauche l'avatar et le pseudo (menu « Mon profil », « Mon compte », déconnexion),
 * au centre le nom du site, à droite les notifications et les préférences.
 * Il reste toujours affiché, même quand on fait défiler la page.
 */
export default function BarreHaut({ joueurAuDepart }: { joueurAuDepart: JoueurBandeau | null }) {
  const pathname = usePathname()
  const [joueur, setJoueur] = useState(joueurAuDepart)
  const [recu, setRecu] = useState(JSON.stringify(joueurAuDepart))
  const [menu, setMenu] = useState(false)
  const [compte, setCompte] = useState(false)
  const [pageDuMenu, setPageDuMenu] = useState(pathname)

  // Le serveur envoie des informations à jour après un changement (pseudo, avatar…)
  const nouveau = JSON.stringify(joueurAuDepart)
  if (nouveau !== recu) {
    setRecu(nouveau)
    setJoueur(joueurAuDepart)
  }
  // Changer de page ferme le menu
  if (pathname !== pageDuMenu) {
    setPageDuMenu(pathname)
    setMenu(false)
  }

  // Vérifie à chaque page qui est connecté (connexion, déconnexion, nouvelle photo validée…)
  useEffect(() => {
    let actif = true
    const supabase = createClient()
    ;(async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!actif) return
      if (!user) {
        setJoueur(null)
        return
      }
      const { data } = await supabase
        .from('profiles')
        .select('pseudo, avatar_id, photo_chemin')
        .eq('id', user.id)
        .maybeSingle()
      if (actif && data) {
        setJoueur({ pseudo: data.pseudo, avatarId: data.avatar_id ?? 1, photoChemin: data.photo_chemin ?? null })
      }
    })()
    return () => {
      actif = false
    }
  }, [pathname])

  // Un seul panneau à la fois : menu, cloche ou préférences
  useEffect(() => {
    const fermer = () => setMenu(false)
    window.addEventListener('panneau-ouvert-cloche', fermer)
    window.addEventListener('panneau-ouvert-preferences', fermer)
    return () => {
      window.removeEventListener('panneau-ouvert-cloche', fermer)
      window.removeEventListener('panneau-ouvert-preferences', fermer)
    }
  }, [])

  if (!joueur || SANS_BANDEAU.includes(pathname)) return null

  function basculerMenu() {
    if (!menu) {
      setCompte(pathname.startsWith('/compte') || pathname === '/contact')
      window.dispatchEvent(new Event('panneau-ouvert-menu'))
    }
    setMenu(!menu)
  }

  return (
    <>
      {/* Réserve la place du bandeau en haut des pages */}
      <style>{`:root{--hauteur-bandeau:${HAUTEUR}px}`}</style>
      <div aria-hidden="true" style={{ height: HAUTEUR, flex: 'none' }} />

      <header
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          height: `calc(${HAUTEUR}px + var(--marge-haut))`,
          paddingTop: 'var(--marge-haut)',
          background: '#16233F',
          borderBottom: '1px solid #33415a',
          zIndex: 215,
          color: 'white',
        }}
      >
        {menu && (
          <div
            onClick={() => setMenu(false)}
            style={{ position: 'fixed', inset: 0, zIndex: 198, background: 'rgba(0,0,0,0.35)' }}
          />
        )}

        <div style={{ position: 'relative', height: '100%' }}>
          <button
            type="button"
            aria-label="Ouvrir mon menu"
            aria-expanded={menu}
            onClick={basculerMenu}
            style={{
              position: 'absolute',
              left: ALIGNE,
              top: 6,
              height: 40,
              zIndex: 200,
              display: 'flex',
              alignItems: 'center',
              gap: 5,
              padding: 0,
              background: 'none',
              border: 'none',
              color: 'white',
              cursor: 'pointer',
              fontSize: 13,
              fontWeight: 700,
            }}
          >
            {/* lineHeight 0 : évite un espace sous l'image, qui la décentrait */}
            <span style={{ display: 'flex', flex: 'none', width: 36, height: 36, lineHeight: 0 }}>
              <UserAvatar avatarId={joueur.avatarId} photoChemin={joueur.photoChemin} size={36} userName={joueur.pseudo} zoom={false} />
            </span>
            <span
              style={{
                maxWidth: 'calc(min(50vw, 250px) - 125px)',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}
            >
              {joueur.pseudo}
            </span>
            <TbChevronDown size={14} color="#9fb0c9" style={{ flex: 'none' }} />
          </button>

          <Link
            href="/"
            aria-label="Project End Zone, retour à l'accueil"
            className={anton.className}
            style={{
              position: 'absolute',
              left: '50%',
              top: '50%',
              transform: 'translate(-50%, -50%)',
              textAlign: 'center',
              lineHeight: 1.1,
              whiteSpace: 'nowrap',
              textDecoration: 'none',
              color: 'white',
            }}
          >
            <span style={{ display: 'block', fontSize: 10, letterSpacing: 4, marginRight: -4, color: '#cfd6e4' }}>PROJECT</span>
            <span style={{ display: 'block', fontSize: 18, letterSpacing: 1 }}>
              END <span style={{ color: '#E0453D' }}>ZONE</span>
            </span>
            <span style={{ display: 'block', height: 2, background: '#C8352E', marginTop: 1 }} />
          </Link>

          <NotificationBell />
          <BoutonPreferences />
        </div>

        {menu && (
          <nav
            aria-label="Mon menu"
            style={{
              position: 'fixed',
              top: `calc(${HAUTEUR + 6}px + var(--marge-haut))`,
              left: ALIGNE,
              width: 260,
              maxHeight: `calc(100dvh - ${HAUTEUR + 24}px - var(--marge-haut) - var(--marge-bas))`,
              overflowY: 'auto',
              zIndex: 199,
              background: '#16233F',
              border: '1px solid #33415a',
              borderRadius: 12,
              padding: 6,
            }}
          >
            <Link href="/profile" onClick={() => setMenu(false)} style={styleLigne}>
              <TbUser size={19} color="#9fb0c9" />
              Mon profil
            </Link>
            <button type="button" aria-expanded={compte} onClick={() => setCompte(!compte)} style={styleLigne}>
              <TbLock size={19} color="#9fb0c9" />
              <span style={{ flex: 1 }}>Mon compte</span>
              <TbChevronDown size={17} color="#9fb0c9" style={{ transform: compte ? 'rotate(180deg)' : undefined }} />
            </button>
            {compte && (
              <div style={{ marginLeft: 18, borderLeft: '1px solid #33415a', paddingLeft: 6 }}>
                {MON_COMPTE.map(({ href, label, Icon, rouge }) => (
                  <Link
                    key={href}
                    href={href}
                    onClick={() => setMenu(false)}
                    style={{ ...styleLigne, fontWeight: 400, padding: '10px', color: rouge ? '#ff8a80' : 'white' }}
                  >
                    <Icon size={18} color={rouge ? '#ff8a80' : '#9fb0c9'} />
                    {label}
                  </Link>
                ))}
              </div>
            )}
            <form action="/auth/logout" method="post" style={{ borderTop: '1px solid #33415a', marginTop: 4, padding: '10px 4px 4px' }}>
              <button
                type="submit"
                style={{ ...styleLigne, justifyContent: 'center', gap: 8, padding: '10px 12px', border: '1px solid #8a2f2a', color: '#ff8a80', fontWeight: 700 }}
              >
                <TbLogout size={18} />
                Se déconnecter
              </button>
            </form>
          </nav>
        )}
      </header>
    </>
  )
}
