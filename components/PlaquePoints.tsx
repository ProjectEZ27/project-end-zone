import styles from './PlaquePoints.module.css'
import { estCouleurClaire } from '@/lib/teamColors'

// Plaque de points posée contre la diagonale de la carte de match (test visible par l'administrateur seul).
// - fond d'équipe foncé : plaque blanche, chiffre dans la couleur de l'équipe
// - fond d'équipe clair : plaque bleu nuit, chiffre blanc
// - équipe pronostiquée : les couleurs s'inversent
// - match terminé et pronostic gagné : plaque verte « +N pts »
export default function PlaquePoints({
  points,
  couleurEquipe,
  cote,
  choisie,
  gagnee,
}: {
  points: number
  couleurEquipe: string
  cote: 'gauche' | 'droite'
  choisie: boolean
  gagnee: boolean
}) {
  const fondClair = estCouleurClaire(couleurEquipe)
  const marine = fondClair !== choisie // couleurs inversées quand l'équipe est pronostiquée
  const classes = [
    styles.plaque,
    cote === 'gauche' ? styles.gauche : styles.droite,
    gagnee ? styles.verte : marine ? styles.marine : styles.blanche,
  ].join(' ')

  return (
    <div className={classes} style={{ ['--plaque-couleur' as string]: couleurEquipe }} aria-label={`${points} points`}>
      <span className={styles.texte}>{gagnee ? `+${points} pts` : points}</span>
    </div>
  )
}
