import { Anton } from 'next/font/google'
import { NOMS_EQUIPES } from '@/lib/teamBadge'
import { TEAM_STRIPES } from '@/components/TeamStripe'

const anton = Anton({ weight: '400', subsets: ['latin'] })

/** Couleur principale d'une équipe, telle qu'elle est utilisée sur les profils. */
export function couleurEquipeProfil(code: string | null): string {
  return (code && TEAM_STRIPES[code]?.c1) || '#C8352E'
}

/** Texte noir sur les couleurs claires, blanc sur les autres. */
export function couleurTexte(hex: string): string {
  const r = parseInt(hex.slice(1, 3), 16)
  const g = parseInt(hex.slice(3, 5), 16)
  const b = parseInt(hex.slice(5, 7), 16)
  return (r * 299 + g * 587 + b * 114) / 1000 > 150 ? '#111' : '#fff'
}

/** Carte de l'équipe favorite : bloc à la couleur de l'équipe avec son sigle, puis son nom en grand (sans logo officiel). */
export default function CarteEquipeFavorite({ equipe, titre }: { equipe: string | null; titre: string }) {
  const couleur = couleurEquipeProfil(equipe)
  const nom = equipe ? (NOMS_EQUIPES[equipe] ?? equipe) : 'Aucune'
  const majuscules: React.CSSProperties = {
    fontFamily: anton.style.fontFamily,
    fontWeight: 400,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  }

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'stretch',
        minHeight: 72,
        background: '#16233F',
        border: `1px solid ${couleur}`,
        borderRadius: 14,
        overflow: 'hidden',
        textAlign: 'left',
      }}
    >
      <div
        aria-hidden="true"
        style={{
          ...majuscules,
          width: 82,
          flex: 'none',
          display: 'flex',
          alignItems: 'center',
          paddingLeft: 14,
          fontSize: 30,
          background: couleur,
          color: couleurTexte(couleur),
          clipPath: 'polygon(0 0, 100% 0, 78% 100%, 0 100%)',
        }}
      >
        {equipe ?? '?'}
      </div>
      <div style={{ flex: 1, minWidth: 0, padding: '10px 8px' }}>
        <div style={{ fontSize: 11, letterSpacing: 1.5, textTransform: 'uppercase', color: '#9fb0c9' }}>{titre}</div>
        {/* Les noms longs (Buccaneers, Commanders) sont écrits un peu plus petit */}
        <div style={{ ...majuscules, fontSize: nom.length > 8 ? 23 : 28, lineHeight: 1.25, color: 'white' }}>{nom}</div>
      </div>
    </div>
  )
}
