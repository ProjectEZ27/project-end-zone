'use client'

import { useState, useTransition } from 'react'
import { debloquer } from '@/app/moderation/actions'

/** Bouton « Débloquer » : sur la fiche d'un joueur bloqué, ou dans la liste (« nom » donné, version courte). */
export default function BoutonDebloquer({ id, nom }: { id: string; nom?: string }) {
  const [erreur, setErreur] = useState('')
  const [enCours, lancer] = useTransition()

  return (
    <>
      <button
        type="button"
        disabled={enCours}
        aria-label={nom ? `Débloquer ${nom}` : undefined}
        onClick={() =>
          lancer(async () => {
            setErreur('')
            try {
              const reponse = await debloquer(id)
              if (!reponse.ok) setErreur(reponse.message)
            } catch {
              setErreur('La connexion a échoué. Réessaie.')
            }
          })
        }
        style={{
          padding: nom ? '9px 14px' : '12px 22px',
          borderRadius: 10,
          border: '1px solid #33415a',
          background: '#16233F',
          color: 'white',
          fontSize: nom ? 13 : 14,
          fontWeight: 700,
          cursor: 'pointer',
          opacity: enCours ? 0.6 : 1,
        }}
      >
        {enCours ? 'Un instant…' : nom ? 'Débloquer' : 'Débloquer ce joueur'}
      </button>
      {erreur && (
        <p role="alert" style={{ color: '#ff8a80', fontSize: 13, marginTop: 10, width: '100%' }}>
          {erreur}
        </p>
      )}
    </>
  )
}
