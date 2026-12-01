'use client'

import { useRef, useState } from 'react'
import { envoyerPhoto } from '@/app/photos/actions'
import { MAX_PHOTOS, urlPhoto } from '@/lib/photos'

const APERCU = 180
const TAILLE = 256

export default function PhotoUploader({
  type,
  cible,
  onTermine,
  onAnnuler,
  photosValidees = [],
}: {
  type: 'profil' | 'ligue'
  cible: string
  onTermine?: (message: string) => void
  onAnnuler?: () => void
  /** Photos de profil déjà validées : au maximum, il faut choisir celle à remplacer */
  photosValidees?: { id: number; chemin: string }[]
}) {
  const [image, setImage] = useState<HTMLImageElement | null>(null)
  const [urlImage, setUrlImage] = useState<string | null>(null)
  const [zoom, setZoom] = useState(1)
  const [decalage, setDecalage] = useState({ x: 0, y: 0 })
  const [envoi, setEnvoi] = useState(false)
  const [message, setMessage] = useState<string | null>(null)
  const [envoye, setEnvoye] = useState(false)
  // Nouvelle photo cadrée, en attendant que le joueur choisisse celle qu'elle remplace
  const [prete, setPrete] = useState<{ blob: Blob; url: string } | null>(null)
  const [remplaceId, setRemplaceId] = useState<number | null>(null)
  const depart = useRef<{ x: number; y: number; ox: number; oy: number } | null>(null)

  const echelle = image ? (APERCU / Math.min(image.naturalWidth, image.naturalHeight)) * zoom : 1
  const largeur = image ? image.naturalWidth * echelle : 0
  const hauteur = image ? image.naturalHeight * echelle : 0
  const maxX = Math.max(0, (largeur - APERCU) / 2)
  const maxY = Math.max(0, (hauteur - APERCU) / 2)
  const ox = Math.max(-maxX, Math.min(maxX, decalage.x))
  const oy = Math.max(-maxY, Math.min(maxY, decalage.y))

  function choisirFichier(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0]
    if (!f) return
    const url = URL.createObjectURL(f)
    const img = new Image()
    img.onload = () => {
      setImage(img)
      setUrlImage(url)
      setZoom(1)
      setDecalage({ x: 0, y: 0 })
      setMessage(null)
    }
    img.onerror = () => setMessage("Cette image n'a pas pu être lue.")
    img.src = url
  }

  function debutGlisse(e: React.PointerEvent<HTMLDivElement>) {
    depart.current = { x: e.clientX, y: e.clientY, ox, oy }
    e.currentTarget.setPointerCapture(e.pointerId)
  }

  function glisse(e: React.PointerEvent<HTMLDivElement>) {
    if (!depart.current) return
    const nx = depart.current.ox + (e.clientX - depart.current.x)
    const ny = depart.current.oy + (e.clientY - depart.current.y)
    setDecalage({ x: Math.max(-maxX, Math.min(maxX, nx)), y: Math.max(-maxY, Math.min(maxY, ny)) })
  }

  function finGlisse() {
    depart.current = null
  }

  const fautRemplacer = type === 'profil' && photosValidees.length >= MAX_PHOTOS

  /** Cadrage terminé : on prépare l'image, puis on l'envoie ou on demande laquelle remplacer */
  async function valider() {
    if (!image) return
    setEnvoi(true)
    setMessage(null)

    const canvas = document.createElement('canvas')
    canvas.width = TAILLE
    canvas.height = TAILLE
    const ctx = canvas.getContext('2d')
    if (!ctx) {
      setEnvoi(false)
      setMessage("Ton navigateur ne peut pas préparer l'image.")
      return
    }
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(0, 0, TAILLE, TAILLE)
    const r = TAILLE / APERCU
    ctx.drawImage(image, ((APERCU - largeur) / 2 + ox) * r, ((APERCU - hauteur) / 2 + oy) * r, largeur * r, hauteur * r)

    const blob: Blob | null = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.85))
    if (!blob) {
      setEnvoi(false)
      setMessage("L'image n'a pas pu être préparée.")
      return
    }

    if (fautRemplacer) {
      setEnvoi(false)
      setRemplaceId(null)
      setPrete({ blob, url: canvas.toDataURL('image/jpeg', 0.85) })
      return
    }
    await envoyer(blob, null)
  }

  async function envoyer(blob: Blob, aRemplacer: number | null) {
    setEnvoi(true)
    setMessage(null)

    const fd = new FormData()
    fd.append('type', type)
    fd.append('cible', cible)
    fd.append('fichier', new File([blob], 'photo.jpg', { type: 'image/jpeg' }))
    if (aRemplacer !== null) fd.append('remplace_id', String(aRemplacer))

    const res = await envoyerPhoto(fd)
    setEnvoi(false)
    setMessage(res.message)
    if (res.ok) {
      setEnvoye(true)
      onTermine?.(res.message)
    }
  }

  const bouton: React.CSSProperties = {
    padding: '8px 16px',
    borderRadius: 4,
    cursor: 'pointer',
    fontSize: 13,
  }

  if (envoye) {
    return <p style={{ fontSize: 13, color: '#f5c969', margin: 0 }}>{message}</p>
  }

  const annuler = onAnnuler && (
    <button
      type="button"
      onClick={onAnnuler}
      disabled={envoi}
      style={{ display: 'block', margin: '12px auto 0', background: 'transparent', border: 'none', color: '#9fb0c9', fontSize: 12, textDecoration: 'underline', cursor: 'pointer' }}
    >
      Annuler
    </button>
  )

  if (prete) {
    return (
      <div style={{ textAlign: 'center' }}>
        <p style={{ margin: 0, fontSize: 15, fontWeight: 700 }}>Tu as déjà {photosValidees.length} photos</p>
        <p style={{ margin: '4px 0 12px', fontSize: 13, color: '#9fb0c9', lineHeight: 1.5 }}>
          Touche celle que la nouvelle doit remplacer. Elle ne sera supprimée que si la nouvelle est validée.
          {photosValidees.length > MAX_PHOTOS && ' Les plus anciennes en trop seront alors supprimées aussi.'}
        </p>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={prete.url} alt="Nouvelle photo" style={{ width: 64, height: 64, borderRadius: '50%', display: 'block', margin: '0 auto' }} />
        <p style={{ margin: '4px 0 12px', fontSize: 12, color: '#9fb0c9' }}>Nouvelle photo</p>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, minmax(0, 1fr))', gap: 8 }}>
          {photosValidees.map((p, i) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setRemplaceId(p.id)}
              disabled={envoi}
              aria-label={`Remplacer la photo ${i + 1}`}
              aria-pressed={remplaceId === p.id}
              style={{
                width: '100%',
                aspectRatio: '1 / 1',
                padding: 2,
                background: 'transparent',
                border: `3px solid ${remplaceId === p.id ? '#C8352E' : '#33415a'}`,
                borderRadius: '50%',
                boxSizing: 'border-box',
                cursor: 'pointer',
              }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={urlPhoto(p.chemin)} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '50%', display: 'block' }} />
            </button>
          ))}
        </div>
        {remplaceId !== null && (
          <button
            type="button"
            onClick={() => envoyer(prete.blob, remplaceId)}
            disabled={envoi}
            style={{ ...bouton, width: '100%', marginTop: 14, padding: 11, fontSize: 14, borderRadius: 8, backgroundColor: '#C8352E', color: '#fff', border: 'none', opacity: envoi ? 0.6 : 1 }}
          >
            {envoi ? 'Envoi...' : 'Remplacer et envoyer'}
          </button>
        )}
        {message && <p style={{ fontSize: 12, color: '#ff8f87', marginTop: 8 }}>{message}</p>}
        {annuler}
      </div>
    )
  }

  return (
    <div>
      {!image ? (
        <label
          style={{
            ...bouton,
            display: 'inline-block',
            backgroundColor: '#C8352E',
            color: '#fff',
          }}
        >
          Choisir une photo
          <input type="file" accept="image/*" onChange={choisirFichier} style={{ display: 'none' }} />
        </label>
      ) : (
        <div>
          <p style={{ fontSize: 12, color: '#9fb0c9', margin: '0 0 8px' }}>Déplace et zoome pour cadrer</p>
          <div
            onPointerDown={debutGlisse}
            onPointerMove={glisse}
            onPointerUp={finGlisse}
            onPointerCancel={finGlisse}
            style={{
              position: 'relative',
              width: APERCU,
              height: APERCU,
              borderRadius: '50%',
              overflow: 'hidden',
              margin: '0 auto 10px',
              border: '2px solid #C8352E',
              touchAction: 'none',
              cursor: 'grab',
              background: '#16233F',
            }}
          >
            {urlImage && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={urlImage}
                alt="Aperçu"
                draggable={false}
                style={{
                  position: 'absolute',
                  width: largeur,
                  height: hauteur,
                  left: (APERCU - largeur) / 2 + ox,
                  top: (APERCU - hauteur) / 2 + oy,
                  maxWidth: 'none',
                  userSelect: 'none',
                }}
              />
            )}
          </div>
          <input
            type="range"
            min={1}
            max={3}
            step={0.05}
            value={zoom}
            onChange={(e) => setZoom(Number(e.target.value))}
            aria-label="Zoom"
            style={{ width: '70%' }}
          />
          <div style={{ display: 'flex', gap: 8, justifyContent: 'center', marginTop: 12 }}>
            <button
              type="button"
              onClick={() => { setImage(null); setUrlImage(null) }}
              style={{ ...bouton, background: 'transparent', color: 'rgba(255,255,255,0.6)', border: '1px solid rgba(255,255,255,0.2)' }}
            >
              Autre photo
            </button>
            <button
              type="button"
              onClick={valider}
              disabled={envoi}
              style={{ ...bouton, backgroundColor: '#C8352E', color: '#fff', border: 'none', opacity: envoi ? 0.6 : 1 }}
            >
              {envoi ? 'Envoi...' : fautRemplacer ? 'Continuer' : 'Envoyer pour validation'}
            </button>
          </div>
        </div>
      )}
      {message && <p style={{ fontSize: 12, color: '#ff8f87', marginTop: 8 }}>{message}</p>}
      {annuler}
    </div>
  )
}