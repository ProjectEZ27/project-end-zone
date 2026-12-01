'use client'

import { useState, useTransition } from 'react'
import { createPortal } from 'react-dom'
import { TbDots, TbFlag, TbUserOff, TbUserCheck, TbCircleCheck, TbChevronRight } from 'react-icons/tb'
import { signaler, bloquer, debloquer } from '@/app/moderation/actions'
import { MOTIFS, MOTIF_AUTRE, MAX_DETAILS, type CibleSignalement } from '@/lib/moderation'

type Etape = 'menu' | 'motifs' | 'details' | 'envoye' | 'confirmer'

const styleLigne: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: 12,
  width: '100%',
  padding: '14px 14px',
  marginBottom: 8,
  background: '#0b1220',
  border: '1px solid #33415a',
  borderRadius: 10,
  color: 'white',
  fontSize: 15,
  fontWeight: 600,
  textAlign: 'left',
  cursor: 'pointer',
}

const styleBouton: React.CSSProperties = {
  width: '100%',
  padding: 13,
  borderRadius: 10,
  border: 'none',
  color: 'white',
  fontSize: 15,
  fontWeight: 700,
  cursor: 'pointer',
}

const styleDiscret: React.CSSProperties = {
  ...styleBouton,
  background: 'transparent',
  color: '#9fb0c9',
  fontWeight: 600,
  marginTop: 4,
}

/**
 * Les trois points en haut à droite de la fiche d'un joueur ou de la page d'une ligue :
 * signaler, et pour un joueur, bloquer ou débloquer.
 */
export default function MenuModeration({
  cible,
  id,
  nom,
  bloque = false,
}: {
  cible: CibleSignalement
  id: string
  nom: string
  bloque?: boolean
}) {
  const [ouvert, setOuvert] = useState(false)
  const [etape, setEtape] = useState<Etape>('menu')
  const [erreur, setErreur] = useState('')
  const [details, setDetails] = useState('')
  const [enCours, lancer] = useTransition()

  const fermer = () => {
    setOuvert(false)
    setEtape('menu')
    setErreur('')
    setDetails('')
  }

  // Pendant la saisie, la fenêtre passe en haut de l'écran : le clavier du téléphone ne la cache pas
  const saisie = etape === 'details'

  function executer(action: () => Promise<{ ok: true } | { ok: false; message: string }>, ensuite: () => void) {
    setErreur('')
    lancer(async () => {
      try {
        const reponse = await action()
        if (reponse.ok) ensuite()
        else setErreur(reponse.message)
      } catch {
        setErreur('La connexion a échoué. Réessaie.')
      }
    })
  }

  const titres: Record<Etape, string> = {
    menu: nom,
    motifs: cible === 'joueur' ? `Pourquoi signaler ${nom} ?` : 'Pourquoi signaler cette ligue ?',
    details: 'Explique-nous ce qui ne va pas',
    envoye: 'Signalement envoyé',
    confirmer: `Bloquer ${nom} ?`,
  }

  return (
    <>
      <button
        type="button"
        aria-label={cible === 'joueur' ? 'Signaler ou bloquer ce joueur' : 'Signaler cette ligue'}
        aria-haspopup="dialog"
        onClick={() => setOuvert(true)}
        style={{
          position: 'absolute',
          top: 'calc(12px + var(--marge-haut) + var(--hauteur-bandeau, 0px))',
          right: 'max(12px, calc(50% - 238px))',
          zIndex: 200,
          width: 40,
          height: 40,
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
        <TbDots size={20} />
      </button>

      {ouvert &&
        createPortal(
          <div
            // Un toucher à côté ne doit pas effacer le texte en cours d'écriture
            onClick={saisie ? undefined : fermer}
            style={{
              position: 'fixed',
              inset: 0,
              zIndex: 1000,
              background: 'rgba(0,0,0,0.6)',
              display: 'flex',
              alignItems: saisie ? 'flex-start' : 'flex-end',
              justifyContent: 'center',
            }}
          >
            <div
              role="dialog"
              aria-modal="true"
              aria-label={titres[etape]}
              onClick={(e) => e.stopPropagation()}
              style={{
                width: '100%',
                maxWidth: 500,
                maxHeight: '85dvh',
                overflowY: 'auto',
                boxSizing: 'border-box',
                background: '#16233F',
                border: '1px solid #33415a',
                borderRadius: saisie ? '0 0 18px 18px' : '18px 18px 0 0',
                padding: saisie
                  ? 'calc(16px + var(--marge-haut)) 16px 16px'
                  : '18px 16px calc(16px + var(--marge-bas))',
                color: 'white',
                textAlign: 'center',
              }}
            >
              {etape === 'envoye' && <TbCircleCheck size={44} color="#2ea866" style={{ display: 'block', margin: '0 auto 8px' }} />}
              <p style={{ fontSize: 16, fontWeight: 700, margin: '0 0 14px', overflowWrap: 'anywhere' }}>{titres[etape]}</p>

              {erreur && (
                <p role="alert" style={{ color: '#ff8a80', fontSize: 13, margin: '0 0 12px' }}>
                  {erreur}
                </p>
              )}

              {etape === 'menu' && (
                <>
                  <button type="button" style={styleLigne} onClick={() => { setErreur(''); setEtape('motifs') }}>
                    <TbFlag size={20} />
                    {cible === 'joueur' ? 'Signaler ce joueur' : 'Signaler cette ligue'}
                  </button>
                  {cible === 'joueur' &&
                    (bloque ? (
                      <button type="button" style={styleLigne} disabled={enCours} onClick={() => executer(() => debloquer(id), fermer)}>
                        <TbUserCheck size={20} />
                        Débloquer ce joueur
                      </button>
                    ) : (
                      <button type="button" style={{ ...styleLigne, color: '#ff8a80' }} onClick={() => { setErreur(''); setEtape('confirmer') }}>
                        <TbUserOff size={20} />
                        Bloquer ce joueur
                      </button>
                    ))}
                  <button type="button" style={styleDiscret} onClick={fermer}>Annuler</button>
                </>
              )}

              {etape === 'motifs' && (
                <>
                  {MOTIFS[cible].map((motif) => (
                    <button
                      key={motif}
                      type="button"
                      disabled={enCours}
                      style={{ ...styleLigne, justifyContent: 'space-between', opacity: enCours ? 0.6 : 1 }}
                      onClick={() => {
                        if (motif === MOTIF_AUTRE) {
                          setErreur('')
                          setEtape('details')
                        } else executer(() => signaler(cible, id, motif), () => setEtape('envoye'))
                      }}
                    >
                      {motif}
                      <TbChevronRight size={18} color="#7a8aa5" />
                    </button>
                  ))}
                  <button type="button" style={styleDiscret} onClick={fermer}>Annuler</button>
                </>
              )}

              {etape === 'details' && (
                <>
                  <textarea
                    aria-label="Détails du signalement"
                    placeholder="Décris le problème (facultatif)"
                    value={details}
                    onChange={(e) => setDetails(e.target.value)}
                    maxLength={MAX_DETAILS}
                    rows={4}
                    autoFocus
                    style={{
                      display: 'block',
                      width: '100%',
                      boxSizing: 'border-box',
                      resize: 'none',
                      padding: 12,
                      borderRadius: 10,
                      border: '1px solid #33415a',
                      background: '#0b1220',
                      color: 'white',
                      fontFamily: 'inherit',
                      // 16 px : en dessous, l'iPhone agrandit la page quand on écrit
                      fontSize: 16,
                      lineHeight: 1.4,
                      textAlign: 'left',
                    }}
                  />
                  <p style={{ fontSize: 11, color: '#9fb0c9', textAlign: 'right', margin: '4px 0 10px' }}>
                    {details.length} / {MAX_DETAILS}
                  </p>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button
                      type="button"
                      disabled={enCours}
                      style={{ ...styleBouton, flex: 1, background: '#33415a' }}
                      onClick={() => { setErreur(''); setEtape('motifs') }}
                    >
                      Retour
                    </button>
                    <button
                      type="button"
                      disabled={enCours}
                      style={{ ...styleBouton, flex: 2, background: '#C8352E', opacity: enCours ? 0.6 : 1 }}
                      onClick={() => executer(() => signaler(cible, id, MOTIF_AUTRE, details), () => setEtape('envoye'))}
                    >
                      {enCours ? 'Un instant…' : 'Envoyer'}
                    </button>
                  </div>
                </>
              )}

              {etape === 'envoye' && (
                <>
                  <p style={{ fontSize: 13, color: '#9fb0c9', margin: '0 0 16px' }}>
                    {cible === 'joueur'
                      ? "Nous l'examinons rapidement. Le joueur ne sait pas que c'est toi."
                      : "Nous l'examinons rapidement. Personne dans la ligue ne sait que c'est toi."}
                  </p>
                  {cible === 'joueur' && !bloque && (
                    <button
                      type="button"
                      style={{ ...styleBouton, background: 'transparent', border: '1px solid #C8352E', color: '#ff8a80', marginBottom: 8 }}
                      onClick={() => setEtape('confirmer')}
                    >
                      Bloquer aussi ce joueur
                    </button>
                  )}
                  <button type="button" style={{ ...styleBouton, background: '#33415a' }} onClick={fermer}>Fermer</button>
                </>
              )}

              {etape === 'confirmer' && (
                <>
                  <p style={{ fontSize: 13, color: '#9fb0c9', margin: '0 0 16px' }}>
                    Tu ne verras plus son pseudo, sa photo ni ses réactions. Tu pourras le débloquer à tout moment.
                  </p>
                  <button
                    type="button"
                    disabled={enCours}
                    style={{ ...styleBouton, background: '#C8352E', opacity: enCours ? 0.6 : 1 }}
                    onClick={() => executer(() => bloquer(id), fermer)}
                  >
                    {enCours ? 'Un instant…' : 'Bloquer'}
                  </button>
                  <button type="button" style={styleDiscret} onClick={fermer}>Annuler</button>
                </>
              )}
            </div>
          </div>,
          document.body
        )}
    </>
  )
}
