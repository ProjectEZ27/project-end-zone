'use client'

import { useState } from 'react'
import { changerAvatar } from '@/app/profile/actions'
import { retirerPhotoProfil } from '@/app/photos/actions'
import AvatarSelector from './AvatarSelector'
import BoutonEnvoi from './BoutonEnvoi'
import PhotoUploader from './PhotoUploader'
import UserAvatar from './UserAvatar'

interface MaPhotoProps {
  pseudo: string
  avatarId: number
  photoChemin: string | null
  photoEnAttente: boolean
  userId: string
}

/** Écran « Ma photo ou mon avatar » de « Mon compte » : sa propre photo, ou l'un des 16 avatars. */
export default function MaPhoto({ pseudo, avatarId, photoChemin, photoEnAttente, userId }: MaPhotoProps) {
  const [avatarChoisi, setAvatarChoisi] = useState(avatarId)
  const [montrerEnvoi, setMontrerEnvoi] = useState(false)

  return (
    <div style={{ textAlign: 'center' }}>
      <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 14 }}>
        <UserAvatar avatarId={avatarId} photoChemin={photoChemin} size={96} userName={pseudo} />
      </div>

      {photoEnAttente && (
        <p style={{ margin: '0 0 12px', fontSize: 13, color: '#f5c969', lineHeight: 1.5 }}>
          Une photo est en attente de validation. Rien ne change à l&apos;écran en attendant.
        </p>
      )}

      {!montrerEnvoi ? (
        <button
          type="button"
          onClick={() => setMontrerEnvoi(true)}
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
          {photoChemin ? 'Changer ma photo' : 'Ajouter ma photo'}
        </button>
      ) : (
        <PhotoUploader type="profil" cible={userId} />
      )}

      {photoChemin && (
        <form action={retirerPhotoProfil} style={{ marginTop: 12 }}>
          <button
            type="submit"
            style={{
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
        </form>
      )}

      <div style={{ borderTop: '1px solid #33415a', marginTop: 16, paddingTop: 14, textAlign: 'left' }}>
        <AvatarSelector selectedId={avatarChoisi} onSelect={setAvatarChoisi} />
        <form action={changerAvatar} style={{ marginTop: 12 }}>
          <input type="hidden" name="avatar_id" value={avatarChoisi} />
          <input type="hidden" name="depuis" value="compte" />
          {photoChemin && (
            <p style={{ margin: '0 0 8px', fontSize: 12, color: '#9fb0c9', textAlign: 'center' }}>
              Ta photo reste affichée à la place de l&apos;avatar tant que tu ne la retires pas.
            </p>
          )}
          <BoutonEnvoi
            style={{ width: '100%', padding: 11, fontSize: 14, borderRadius: 8 }}
            texte="Enregistrer cet avatar"
            texteEnCours="Enregistrement…"
          />
        </form>
      </div>
    </div>
  )
}
