import Link from 'next/link'
import type { RecapPoints } from '@/lib/pointsCotes'

// TEST administrateur : ce que rapporteraient les pronostics de la semaine avec le barème « points selon les cotes ».
// N'a aucun effet sur le classement (qui reste à 1 point par bon pronostic).
export default function RecapPointsTest({
  recap,
  semaineTerminee,
  nombreMatchsComptes,
}: {
  recap: RecapPoints
  semaineTerminee: boolean
  nombreMatchsComptes: number
}) {
  const chiffre = (valeur: number, libelle: string, couleur: string) => (
    <div style={{ flex: 1, minWidth: 0 }}>
      <div style={{ fontSize: 22, fontWeight: 900, color: couleur, lineHeight: 1.1 }}>{valeur}</div>
      <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.6)', marginTop: 2 }}>{libelle}</div>
    </div>
  )

  return (
    <div
      style={{
        margin: '14px 0 0',
        padding: '12px 14px',
        borderRadius: 10,
        border: '1px dashed rgba(240,192,64,0.55)',
        background: 'rgba(240,192,64,0.06)',
        textAlign: 'center',
      }}
    >
      <div style={{ fontSize: 10, fontWeight: 800, letterSpacing: 1, textTransform: 'uppercase', color: '#f0c040', marginBottom: 8 }}>
        Test · points selon les cotes · visible par toi seul
      </div>

      {semaineTerminee ? (
        <>
          <div style={{ fontSize: 26, fontWeight: 900, lineHeight: 1.1 }}>{recap.gagnes} pts</div>
          <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.7)', marginTop: 4 }}>
            {recap.bonsPronos}/{nombreMatchsComptes} bons pronos, hors bonus
          </div>
        </>
      ) : (
        <>
          <div style={{ display: 'flex', gap: 8 }}>
            {chiffre(recap.gagnes, 'déjà gagnés', '#6fe0a0')}
            {chiffre(recap.enJeu, 'encore en jeu', '#f0c869')}
            {chiffre(recap.maximum, 'maximum possible hors bonus', '#ffffff')}
          </div>
        </>
      )}

      <div style={{ fontSize: 10, color: 'rgba(255,255,255,0.45)', marginTop: 8 }}>
        Le classement reste à 1 point par bon pronostic.{' '}
        <Link href="/regles" aria-label="Voir les règles" style={{ color: 'rgba(255,255,255,0.8)', textDecoration: 'underline' }}>
          ⓘ Règles
        </Link>
      </div>
    </div>
  )
}
