'use client'

import { useState } from 'react'
import { Anton } from 'next/font/google'
import { TbArrowsExchange } from 'react-icons/tb'
import { changerEquipeFavorite } from '@/app/profile/actions'
import { NOMS_EQUIPES } from '@/lib/teamBadge'
import BoutonEnvoi from './BoutonEnvoi'
import CarteEquipeFavorite, { couleurEquipeProfil, couleurTexte } from './CarteEquipeFavorite'
import { PanneauModification, styleBoutonValider, styleBoutonRetour } from './PanneauModification'
import UserAvatar from './UserAvatar'

const anton = Anton({ weight: '400', subsets: ['latin'] })

const EQUIPES_NFL = [
  'ARI','ATL','BAL','BUF','CAR','CHI','CIN','CLE','DAL','DEN','DET','GB',
  'HOU','IND','JAX','KC','LA','LAC','LV','MIA','MIN','NE','NO','NYG','NYJ',
  'PHI','PIT','SEA','SF','TB','TEN','WAS',
]

interface ModifierProfilProps {
  pseudo: string
  avatarId: number
  photoChemin: string | null
  equipe: string | null
}

/*
 * En-tête du profil : photo (un clic l'agrandit), pseudo et carte de l'équipe favorite.
 * Seule l'équipe se change ici, avec la grille des 32 équipes.
 * La photo et le pseudo se changent dans « Mon compte ».
 */
export default function ModifierProfil({ pseudo, avatarId, photoChemin, equipe }: ModifierProfilProps) {
  const [ouvert, setOuvert] = useState(false)
  const [choix, setChoix] = useState(equipe)

  const basculer = () => {
    setChoix(equipe)
    setOuvert(!ouvert)
  }

  async function enregistrer(formData: FormData) {
    await changerEquipeFavorite(formData)
    setOuvert(false)
  }

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, marginBottom: 18 }}>
        <span style={{ display: 'flex', flex: 'none', lineHeight: 0, borderRadius: '50%', border: `3px solid ${couleurEquipeProfil(equipe)}` }}>
          <UserAvatar avatarId={avatarId} photoChemin={photoChemin} size={80} userName={pseudo} />
        </span>
        <h1 style={{ margin: 0, minWidth: 0, overflowWrap: 'anywhere' }}>{pseudo}</h1>
      </div>

      <CarteEquipeFavorite equipe={equipe} titre="Mon équipe" />

      <div style={{ textAlign: 'right' }}>
        <button
          type="button"
          onClick={basculer}
          aria-expanded={ouvert}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            padding: '10px 2px',
            background: 'none',
            color: '#c9d4e5',
            fontSize: 12,
          }}
        >
          <TbArrowsExchange size={16} color="#FFB81C" />
          <span style={{ borderBottom: '1px solid #FFB81C', paddingBottom: 2 }}>
            {equipe ? "Changer d'équipe" : 'Choisir mon équipe'}
          </span>
        </button>
      </div>

      {ouvert && (
        <PanneauModification titre="Choisis ton équipe" onFermer={() => setOuvert(false)}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: 6 }}>
            {EQUIPES_NFL.map((code) => {
              const couleur = couleurEquipeProfil(code)
              const nom = NOMS_EQUIPES[code] ?? code
              return (
                <button
                  key={code}
                  type="button"
                  onClick={() => setChoix(code)}
                  aria-pressed={choix === code}
                  aria-label={nom}
                  style={{
                    minWidth: 0,
                    padding: '6px 1px',
                    background: couleur,
                    color: couleurTexte(couleur),
                    border: `3px solid ${choix === code ? 'white' : couleur}`,
                    borderRadius: 8,
                  }}
                >
                  <span style={{ display: 'block', fontFamily: anton.style.fontFamily, fontWeight: 400, fontSize: 17 }}>{code}</span>
                  <span style={{ display: 'block', fontSize: nom.length > 8 ? 'clamp(8px, 2.4vw, 11px)' : 'clamp(9px, 2.7vw, 11px)', fontWeight: 500, overflow: 'hidden', whiteSpace: 'nowrap', textOverflow: 'ellipsis' }}>
                    {nom}
                  </span>
                </button>
              )
            })}
          </div>

          <form action={enregistrer} style={{ display: 'flex', gap: 8, marginTop: 12 }}>
            <input type="hidden" name="equipe_favorite" value={choix ?? ''} />
            {choix ? (
              <BoutonEnvoi
                style={{ ...styleBoutonValider, flex: 1, padding: 11 }}
                texte={`Choisir les ${NOMS_EQUIPES[choix] ?? choix}`}
                texteEnCours="Enregistrement…"
              />
            ) : (
              <span style={{ flex: 1, alignSelf: 'center', fontSize: 13, color: '#9fb0c9' }}>Touche une équipe</span>
            )}
            <button type="button" onClick={() => setOuvert(false)} style={styleBoutonRetour}>Annuler</button>
          </form>
        </PanneauModification>
      )}
    </div>
  )
}
