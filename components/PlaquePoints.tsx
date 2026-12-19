import styles from './PlaquePoints.module.css'
import { estCouleurClaire } from '@/lib/teamColors'

// Plaque de points posée contre la diagonale de la carte de match (test visible par l'administrateur seul).
// - équipe pronostiquée : plaque blanche, un peu plus grande, cadre vert, chiffre dans la couleur de l'équipe
// - autre équipe : plaque sombre semi-transparente, discrète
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
  const classes = [
    styles.plaque,
    cote === 'gauche' ? styles.gauche : styles.droite,
    gagnee ? styles.verte : choisie ? styles.choisie : styles.autre,
  ].join(' ')

  return (
    <div className={classes} style={{ ['--plaque-couleur' as string]: estCouleurClaire(couleurEquipe) ? '#0b1226' : couleurEquipe }} aria-label={`${points} points`}>
      <span className={styles.texte}>
        {gagnee ? '+' : ''}
        {points}
        <small className={styles.unite}>pts</small>
      </span>
    </div>
  )
}
