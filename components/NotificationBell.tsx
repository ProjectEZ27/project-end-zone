'use client'

import { useEffect, useState } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { TbBell, TbClock, TbTrophy, TbUsers, TbPhoto, TbSpeakerphone, TbGavel, TbFilter, TbChecks, TbCheck, TbTrash, TbX } from 'react-icons/tb'

type Notif = {
  id: number
  type: string
  titre: string
  message: string | null
  lien: string | null
  lu: boolean
  created_at: string
}

const COULEUR = '#9fb0c9'
const FOND = 'rgba(255,255,255,0.07)'

const CATEGORIES: Record<string, { label: string; Icon: typeof TbBell; couleur: string; fond: string }> = {
  rappel: { label: 'Rappels', Icon: TbClock, couleur: COULEUR, fond: FOND },
  badge: { label: 'Badges', Icon: TbTrophy, couleur: COULEUR, fond: FOND },
  ligue: { label: 'Ligues', Icon: TbUsers, couleur: COULEUR, fond: FOND },
  photo: { label: 'Photos', Icon: TbPhoto, couleur: COULEUR, fond: FOND },
  journal: { label: 'Tribunal', Icon: TbGavel, couleur: COULEUR, fond: FOND },
  site: { label: 'Générale', Icon: TbSpeakerphone, couleur: COULEUR, fond: FOND },
}

function ilYA(dateIso: string) {
  const minutes = Math.floor((Date.now() - new Date(dateIso).getTime()) / 60000)
  if (minutes < 1) return "À l'instant"
  if (minutes < 60) return `Il y a ${minutes} min`
  const heures = Math.floor(minutes / 60)
  if (heures < 24) return `Il y a ${heures} h`
  const jours = Math.floor(heures / 24)
  if (jours === 1) return 'Hier'
  return `Il y a ${jours} j`
}

const boutonIcone: React.CSSProperties = {
  background: 'none',
  border: '1px solid #33415a',
  color: '#9fb0c9',
  borderRadius: 8,
  height: 32,
  minWidth: 32,
  padding: '0 8px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: 6,
  cursor: 'pointer',
  fontSize: 12,
}

const choixMenu: React.CSSProperties = {
  display: 'block',
  width: '100%',
  textAlign: 'left',
  background: 'none',
  border: 'none',
  borderRadius: 6,
  padding: '10px 10px',
  fontSize: 13,
  color: '#d5deee',
  cursor: 'pointer',
}

export default function NotificationBell() {
  const supabase = createClient()
  const router = useRouter()
  const pathname = usePathname()
  const [userId, setUserId] = useState<string | null>(null)
  const [notifs, setNotifs] = useState<Notif[]>([])
  const [ouvert, setOuvert] = useState(false)
  const [filtre, setFiltre] = useState('all')
  const [menuOuvert, setMenuOuvert] = useState(false)
  const [corbeille, setCorbeille] = useState<'choix' | 'confirmation' | null>(null)
  const [erreur, setErreur] = useState(false)

  // Un seul panneau à la fois : ouvrir la cloche ferme les préférences, et inversement
  useEffect(() => {
    if (ouvert) window.dispatchEvent(new Event('panneau-ouvert-cloche'))
  }, [ouvert])
  useEffect(() => {
    const fermer = () => setOuvert(false)
    window.addEventListener('panneau-ouvert-preferences', fermer)
    window.addEventListener('panneau-ouvert-menu', fermer)
    return () => {
      window.removeEventListener('panneau-ouvert-preferences', fermer)
      window.removeEventListener('panneau-ouvert-menu', fermer)
    }
  }, [])

  // Recharge à chaque changement de page, et à l'ouverture du panneau
  useEffect(() => {
    let actif = true
    ;(async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!actif) return
      if (!user) {
        setUserId(null)
        setNotifs([])
        return
      }
      const { data } = await supabase
        .from('notifications')
        .select('id, type, titre, message, lien, lu, created_at')
        .eq('effacee', false)
        .order('created_at', { ascending: false })
        .limit(50)
      if (!actif) return
      setUserId(user.id)
      setNotifs((data as Notif[]) ?? [])
    })()
    return () => {
      actif = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname, ouvert])

  if (!userId) return null

  const nonLues = notifs.filter((n) => !n.lu).length
  const visibles = notifs.filter((n) => filtre === 'all' || n.type === filtre)
  const nomFiltre = filtre === 'all' ? null : CATEGORIES[filtre]?.label
  const aDesLues = visibles.some((n) => n.lu)

  async function ouvrirNotif(n: Notif) {
    if (!n.lu) {
      setNotifs((liste) => liste.map((x) => (x.id === n.id ? { ...x, lu: true } : x)))
      await supabase.from('notifications').update({ lu: true }).eq('id', n.id)
    }
    if (n.lien) {
      setOuvert(false)
      router.push(n.lien)
    }
  }

  async function toutMarquerLu() {
    const ids = notifs.filter((n) => !n.lu).map((n) => n.id)
    if (ids.length === 0) return
    setNotifs((liste) => liste.map((x) => ({ ...x, lu: true })))
    await supabase.from('notifications').update({ lu: true }).in('id', ids)
  }

  // Effacer = masquer. La ligne reste dans la base, sinon un rappel déjà effacé serait recréé.
  async function effacerUne(n: Notif) {
    setErreur(false)
    setNotifs((liste) => liste.filter((x) => x.id !== n.id))
    const { error } = await supabase.from('notifications').update({ effacee: true }).eq('id', n.id)
    if (error) {
      setNotifs((liste) =>
        [...liste.filter((x) => x.id !== n.id), n].sort((a, b) => b.created_at.localeCompare(a.created_at))
      )
      setErreur(true)
    }
  }

  // Si un filtre est actif, seules les notifications de cette catégorie sont effacées
  async function effacerPlusieurs(seulementLues: boolean) {
    if (!userId) return
    setCorbeille(null)
    setErreur(false)
    const avant = notifs
    setNotifs((liste) =>
      liste.filter((n) => !((filtre === 'all' || n.type === filtre) && (!seulementLues || n.lu)))
    )
    let requete = supabase
      .from('notifications')
      .update({ effacee: true })
      .eq('user_id', userId)
      .eq('effacee', false)
    if (filtre !== 'all') requete = requete.eq('type', filtre)
    if (seulementLues) requete = requete.eq('lu', true)
    const { error } = await requete
    if (error) {
      setNotifs(avant)
      setErreur(true)
    }
  }

  return (
    <>
      {ouvert && (
        <div
          onClick={() => setOuvert(false)}
          style={{ position: 'fixed', inset: 0, zIndex: 198, background: 'rgba(0,0,0,0.35)' }}
        />
      )}

      <button
        type="button"
        aria-label={`Notifications${nonLues > 0 ? ` (${nonLues} non lues)` : ''}`}
        onClick={() => {
          setMenuOuvert(false)
          setCorbeille(null)
          setErreur(false)
          setOuvert((o) => !o)
        }}
        style={{
          position: 'absolute',
          top: 8,
          right: 'calc(max(12px, calc(50% - 238px)) + 42px)', // juste à gauche de la roue dentée
          zIndex: 200,
          width: 36,
          height: 36,
          borderRadius: '50%',
          border: '1px solid #33415a',
          background: 'rgba(22,35,63,0.92)',
          color: 'white',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: 'pointer',
          padding: 0,
        }}
      >
        <TbBell size={20} />
        {nonLues > 0 && (
          <span
            style={{
              position: 'absolute',
              top: -4,
              right: -4,
              minWidth: 18,
              height: 18,
              borderRadius: 9,
              background: '#c8352e',
              color: 'white',
              fontSize: 11,
              fontWeight: 700,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '0 4px',
            }}
          >
            {nonLues > 9 ? '9+' : nonLues}
          </span>
        )}
      </button>

      {ouvert && (
        <div
          role="dialog"
          aria-label="Notifications"
          style={{
            position: 'fixed',
            top: 'calc(58px + var(--marge-haut))',
            right: 'max(12px, calc(50% - 238px))',
            left: 12,
            marginLeft: 'auto',
            maxWidth: 380,
            maxHeight: '70vh',
            minHeight: menuOuvert ? 300 : corbeille ? 190 : undefined,
            overflowY: 'auto',
            zIndex: 199,
            background: '#16233F',
            border: '1px solid #33415a',
            borderRadius: 12,
            padding: 12,
            color: 'white',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
            <span style={{ fontSize: 14, fontWeight: 700 }}>Notifications</span>
            <div style={{ display: 'flex', gap: 6 }}>
              <button
                type="button"
                aria-label="Tout marquer comme lu"
                onClick={toutMarquerLu}
                style={{ ...boutonIcone, color: nonLues > 0 ? '#9fb0c9' : '#5b6a85' }}
              >
                <TbChecks size={17} />
              </button>
              <button
                type="button"
                aria-label="Filtrer par catégorie"
                onClick={() => {
                  setCorbeille(null)
                  setMenuOuvert((m) => !m)
                }}
                style={{
                  ...boutonIcone,
                  ...(filtre !== 'all'
                    ? { borderColor: '#6fb1ff', color: '#9cc8ff', background: 'rgba(111,177,255,0.15)' }
                    : {}),
                }}
              >
                <TbFilter size={17} />
                {filtre !== 'all' && <span>{CATEGORIES[filtre]?.label}</span>}
              </button>
              <button
                type="button"
                aria-label="Effacer des notifications"
                aria-expanded={corbeille !== null}
                disabled={visibles.length === 0}
                onClick={() => {
                  setMenuOuvert(false)
                  setCorbeille((c) => (c ? null : 'choix'))
                }}
                style={{
                  ...boutonIcone,
                  color: visibles.length > 0 ? '#9fb0c9' : '#5b6a85',
                  cursor: visibles.length > 0 ? 'pointer' : 'default',
                }}
              >
                <TbTrash size={17} />
              </button>
            </div>
          </div>

          {menuOuvert && (
            <div
              style={{
                position: 'absolute',
                top: 52,
                right: 12,
                zIndex: 5,
                minWidth: 150,
                background: '#1b2b4d',
                border: '1px solid #33415a',
                borderRadius: 10,
                padding: 4,
              }}
            >
              {[['all', 'Toutes'], ...Object.entries(CATEGORIES).map(([k, v]) => [k, v.label])].map(([cle, label]) => (
                <div
                  key={cle}
                  onClick={() => {
                    setFiltre(cle)
                    setMenuOuvert(false)
                  }}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: 10,
                    padding: '8px 10px',
                    borderRadius: 6,
                    fontSize: 13,
                    cursor: 'pointer',
                    color: filtre === cle ? '#9cc8ff' : '#d5deee',
                  }}
                >
                  <span>{label}</span>
                  {filtre === cle && <TbCheck size={15} />}
                </div>
              ))}
            </div>
          )}

          {corbeille && (
            <div
              style={{
                position: 'absolute',
                top: 52,
                right: 12,
                zIndex: 5,
                width: 220,
                background: '#1b2b4d',
                border: '1px solid #33415a',
                borderRadius: 10,
                padding: 4,
              }}
            >
              {corbeille === 'choix' ? (
                <>
                  <button
                    type="button"
                    disabled={!aDesLues}
                    onClick={() => effacerPlusieurs(true)}
                    style={{ ...choixMenu, ...(aDesLues ? {} : { color: '#5b6a85', cursor: 'default' }) }}
                  >
                    Effacer les lues
                  </button>
                  <button type="button" onClick={() => setCorbeille('confirmation')} style={{ ...choixMenu, color: '#ff8a80' }}>
                    Tout effacer
                  </button>
                </>
              ) : (
                <>
                  <p style={{ fontSize: 13, margin: 0, padding: '8px 10px' }}>
                    {nomFiltre
                      ? `Effacer toutes les notifications « ${nomFiltre} » ?`
                      : 'Effacer toutes les notifications ?'}
                  </p>
                  <button type="button" onClick={() => effacerPlusieurs(false)} style={{ ...choixMenu, color: '#ff8a80' }}>
                    Oui, tout effacer
                  </button>
                  <button type="button" onClick={() => setCorbeille(null)} style={choixMenu}>
                    Annuler
                  </button>
                </>
              )}
            </div>
          )}

          {erreur && (
            <p role="alert" style={{ fontSize: 12, color: '#ff8a80', margin: '0 0 8px' }}>
              Impossible d&apos;effacer pour le moment. Réessaie.
            </p>
          )}

          {visibles.length === 0 ? (
            <p style={{ fontSize: 13, color: '#9fb0c9', textAlign: 'center', margin: '16px 0' }}>
              Rien de nouveau pour le moment.
            </p>
          ) : (
            visibles.map((n) => {
              const cat = CATEGORIES[n.type] ?? CATEGORIES.site
              const Icone = cat.Icon
              return (
                <div
                  key={n.id}
                  onClick={() => ouvrirNotif(n)}
                  style={{
                    display: 'flex',
                    gap: 4,
                    alignItems: 'flex-start',
                    padding: '10px 4px 10px 10px',
                    marginBottom: 6,
                    borderRadius: 8,
                    border: '1px solid #33415a',
                    background: 'rgba(255,255,255,0.04)',
                    cursor: 'pointer',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      gap: 10,
                      alignItems: 'flex-start',
                      flex: 1,
                      minWidth: 0,
                      opacity: n.lu ? 0.6 : 1,
                    }}
                  >
                    <div
                      style={{
                        width: 32,
                        height: 32,
                        borderRadius: '50%',
                        background: cat.fond,
                        color: cat.couleur,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flex: 'none',
                      }}
                    >
                      <Icone size={16} />
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <p style={{ fontSize: 13, fontWeight: 700, margin: 0 }}>
                        {n.titre}
                        {!n.lu && (
                          <span
                            style={{
                              display: 'inline-block',
                              width: 8,
                              height: 8,
                              borderRadius: '50%',
                              background: '#6fb1ff',
                              marginLeft: 6,
                            }}
                          />
                        )}
                      </p>
                      {n.message && <p style={{ fontSize: 12, color: '#9fb0c9', margin: '2px 0 0' }}>{n.message}</p>}
                      <p style={{ fontSize: 11, color: '#7a8aa5', margin: '2px 0 0' }}>{ilYA(n.created_at)}</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    aria-label={`Effacer la notification « ${n.titre} »`}
                    onClick={(e) => {
                      e.stopPropagation()
                      effacerUne(n)
                    }}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: '#9fb0c9',
                      width: 36,
                      height: 36,
                      padding: 0,
                      marginTop: -4,
                      flex: 'none',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: 'pointer',
                    }}
                  >
                    <TbX size={17} />
                  </button>
                </div>
              )
            })
          )}
        </div>
      )}
    </>
  )
}