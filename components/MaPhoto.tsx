'use client'

import Image from 'next/image'
import { useState, useTransition } from 'react'
import { TbCheck } from 'react-icons/tb'
import { choisirAvatar, retirerPhotoProfil, reutiliserPhoto } from '@/app/photos/actions'
import { MAX_PHOTOS, urlPhoto } from '@/lib/photos'
import PhotoUploader from './PhotoUploader'
import UserAvatar from './UserAvatar'

const NOMBRE_AVATARS = 16

interface MaPhotoProps {
  pseudo: string
  avatarId: number
  photoChemin: string | null
  photoEnAttente: { url: string | null; remplaceId: number | null } | null
  photosValidees: { id: number; chemin: string }[]
  userId: string
}

type Onglet = 'photos' | 'avatars'
type Choix = { type: Onglet; id: number }

/** Écran « Ma photo ou mon avatar » de « Mon compte » : ses photos déjà validées, ou l'un des 16 avatars. */
export default function MaPhoto({ pseudo, avatarId, photoChemin, photoEnAttente, photosValidees, userId }: MaPhotoProps) {
  const [onglet, setOnglet] = useState<Onglet>(photoChemin || photosValidees.length > 0 ? 'photos' : 'avatars')
  const [choix, setChoix] = useState<Choix | null>(null)
  const [montrerEnvoi, setMontrerEnvoi] = useState(false)
  const [resultat, setResultat] = useState<{ ok: boolean; message: string } | null>(null)
  const [enCours, lancer] = useTransition()

  /** Ce qui est affiché en ce moment (coche verte) */
  const estActuel = (c: Choix) =>
    c.type === 'photos'
      ? photosValidees.some((p) => p.id === c.id && p.chemin === photoChemin)
      : !photoChemin && c.id === avatarId

  function toucher(c: Choix) {
    setResultat(null)
    const dejaChoisi = choix?.type === c.type && choix.id === c.id
    setChoix(dejaChoisi || estActuel(c) ? null : c)
  }

  function changerOnglet(o: Onglet) {
    setOnglet(o)
    setChoix(null)
    setResultat(null)
  }

  function executer(action: () => Promise<{ ok: boolean; message: string }>) {
    setResultat(null)
    lancer(async () => {
      try {
        const res = await action()
        setResultat(res)
        if (res.ok) setChoix(null)
      } catch {
        setResultat({ ok: false, message: "Le changement n'a pas pu se faire, réessaie." })
      }
    })
  }

  function confirmer() {
    if (!choix) return
    const { type, id } = choix
    executer(() => (type === 'photos' ? reutiliserPhoto(id) : choisirAvatar(id)))
  }

  function retirer() {
    setChoix(null)
    executer(async () => {
      await retirerPhotoProfil()
      return { ok: true, message: 'Photo retirée. Elle reste dans « Mes photos ».' }
    })
  }

  function vignette(c: Choix, src: string, nom: string) {
    const aRemplacer = c.type === 'photos' && c.id === remplacee?.id
    const actuel = estActuel(c)
    const choisi = choix?.type === c.type && choix.id === c.id
    return (
      <button
        type="button"
        onClick={() => toucher(c)}
        disabled={enCours}
        aria-label={[nom, actuel && 'affiché actuellement', aRemplacer && 'à remplacer'].filter(Boolean).join(', ')}
        aria-pressed={choisi}
        style={{
          position: 'relative',
          width: '100%',
          aspectRatio: '1 / 1',
          padding: 3,
          background: 'transparent',
          border: `3px ${aRemplacer && !choisi ? 'dashed' : 'solid'} ${choisi ? '#C8352E' : aRemplacer ? '#f5c969' : actuel ? '#6fd69b' : '#33415a'}`,
          borderRadius: '50%',
          boxSizing: 'border-box',
          cursor: 'pointer',
        }}
      >
        <span style={{ position: 'relative', display: 'block', width: '100%', height: '100%', borderRadius: '50%', overflow: 'hidden' }}>
          {c.type === 'avatars' ? (
            <Image src={src} alt="" fill sizes="80px" style={{ objectFit: 'cover' }} />
          ) : (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={src} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
          )}
        </span>
        {actuel && (
          <span
            style={{
              position: 'absolute',
              right: -3,
              bottom: -3,
              width: 20,
              height: 20,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              background: '#6fd69b',
              color: '#06301a',
              borderRadius: '50%',
            }}
          >
            <TbCheck size={14} />
          </span>
        )}
      </button>
    )
  }

  const grille = (colonnes: number): React.CSSProperties => ({
    display: 'grid',
    gridTemplateColumns: `repeat(${colonnes}, minmax(0, 1fr))`,
    gap: colonnes === 5 ? 8 : 12,
    alignItems: 'start',
  })
  const remplacee = photosValidees.find((p) => p.id === photoEnAttente?.remplaceId)

  // Pendant un envoi (cadrage puis choix de la photo à remplacer), l'écran ne montre que lui
  if (montrerEnvoi) {
    return (
      <div style={{ textAlign: 'center' }}>
        <PhotoUploader
          type="profil"
          cible={userId}
          photosValidees={photosValidees}
          onAnnuler={() => setMontrerEnvoi(false)}
          onTermine={(message) => {
            setMontrerEnvoi(false)
            setChoix(null)
            setResultat({ ok: true, message })
          }}
        />
      </div>
    )
  }

  return (
    <div style={{ textAlign: 'center' }}>
      <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 14 }}>
        <UserAvatar avatarId={avatarId} photoChemin={photoChemin} size={96} userName={pseudo} />
      </div>

      {photoEnAttente && (
        <div style={{ marginBottom: 12 }}>
          <p style={{ margin: 0, fontSize: 13, color: '#f5c969', lineHeight: 1.5 }}>
            Une photo est en attente de validation.{' '}
            {remplacee ? 'La photo marquée sera remplacée si elle est acceptée.' : 'Rien ne change en attendant.'}
          </p>
          {photoEnAttente.url && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={photoEnAttente.url} alt="Photo en attente" style={{ width: 48, height: 48, borderRadius: '50%', display: 'block', margin: '8px auto 0' }} />
          )}
        </div>
      )}

      <button
        type="button"
        onClick={() => {
          setResultat(null)
          setMontrerEnvoi(true)
        }}
        style={{
          width: '100%',
          padding: 11,
          background: 'transparent',
          color: 'white',
          border: '1px dashed #C8352E',
          borderRadius: 8,
          cursor: 'pointer',
          fontSize: 14,
        }}
      >
        {photoEnAttente ? 'Changer la photo envoyée' : 'Ajouter une nouvelle photo'}
      </button>

      {photoChemin && (
        <button
          type="button"
          onClick={retirer}
          disabled={enCours}
          style={{
            marginTop: 12,
            background: 'transparent',
            border: 'none',
            color: '#9fb0c9',
            fontSize: 12,
            textDecoration: 'underline',
            cursor: 'pointer',
          }}
        >
          Retirer ma photo et revenir à l&apos;avatar
        </button>
      )}

      <div style={{ display: 'flex', gap: 6, marginTop: 16, paddingTop: 14, borderTop: '1px solid #33415a' }}>
        {([['photos', 'Mes photos'], ['avatars', 'Avatars']] as const).map(([cle, nom]) => (
          <button
            key={cle}
            type="button"
            onClick={() => changerOnglet(cle)}
            aria-pressed={onglet === cle}
            style={{
              flex: 1,
              padding: 9,
              fontSize: 14,
              color: 'white',
              background: onglet === cle ? '#C8352E' : 'transparent',
              border: `1px solid ${onglet === cle ? '#C8352E' : '#33415a'}`,
              borderRadius: 8,
              cursor: 'pointer',
            }}
          >
            {nom}
          </button>
        ))}
      </div>

      <div style={{ marginTop: 14 }}>
        {onglet === 'photos' ? (
          photosValidees.length > 0 ? (
            <>
              <div style={grille(5)}>
                {photosValidees.map((p, i) => (
                  <div key={p.id}>
                    {vignette({ type: 'photos', id: p.id }, urlPhoto(p.chemin), `Photo ${i + 1}`)}
                    {p.id === remplacee?.id && (
                      <span style={{ display: 'block', fontSize: 11, color: '#f5c969', lineHeight: 1.3 }}>à remplacer</span>
                    )}
                  </div>
                ))}
              </div>
              <p style={{ margin: '12px 0 0', fontSize: 12, color: '#9fb0c9', lineHeight: 1.5 }}>
                {photosValidees.length <= MAX_PHOTOS
                  ? `${photosValidees.length} sur ${MAX_PHOTOS} photos`
                  : `${photosValidees.length} photos, ${MAX_PHOTOS} gardées au maximum : le surplus sera supprimé à ta prochaine photo validée.`}
              </p>
            </>
          ) : (
            <p style={{ margin: 0, fontSize: 13, color: '#9fb0c9', lineHeight: 1.5 }}>
              Tu n&apos;as pas encore de photo validée. Les photos acceptées apparaîtront ici.
            </p>
          )
        ) : (
          <div style={grille(4)}>
            {Array.from({ length: NOMBRE_AVATARS }, (_, i) => (
              <div key={i + 1}>{vignette({ type: 'avatars', id: i + 1 }, `/avatars/avatar_${i + 1}.png`, `Avatar ${i + 1}`)}</div>
            ))}
          </div>
        )}
      </div>

      {choix && (
        <button
          type="button"
          onClick={confirmer}
          disabled={enCours}
          aria-busy={enCours}
          style={{
            width: '100%',
            marginTop: 14,
            padding: 11,
            fontSize: 14,
            color: 'white',
            background: '#C8352E',
            border: 'none',
            borderRadius: 8,
            opacity: enCours ? 0.6 : 1,
            cursor: enCours ? 'wait' : 'pointer',
          }}
        >
          {enCours ? 'Enregistrement…' : choix.type === 'photos' ? 'Utiliser cette photo' : 'Enregistrer cet avatar'}
        </button>
      )}

      {resultat && (
        <p role="status" style={{ margin: '12px 0 0', fontSize: 13, color: resultat.ok ? '#6fd69b' : '#ff8a80' }}>
          {resultat.message}
        </p>
      )}
    </div>
  )
}
