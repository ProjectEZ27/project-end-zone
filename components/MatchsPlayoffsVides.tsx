import { TbLock } from 'react-icons/tb'
import styles from './MatchsPlayoffsVides.module.css'

type Camp = [code: string, nom: string]
type Conf = 'afc' | 'nfc'

const CONFS: Conf[] = ['afc', 'nfc']

function Carte({ couleur, gauche, droite }: { couleur: Conf | 'or'; gauche: Camp; droite: Camp }) {
  return (
    <div className={styles.carte}>
      {([[gauche, styles.gauche], [droite, styles.droite]] as const).map(([[code, nom], cote]) => (
        <div key={cote} className={`${styles.moitie} ${cote} ${styles[couleur]}`}>
          <div className={styles.code}>{code}</div>
          <div className={styles.nom}>{nom}</div>
        </div>
      ))}
      <div className={styles.vs}>VS</div>
      <div className={styles.attente}>
        <TbLock size={11} /> Équipes à venir
      </div>
    </div>
  )
}

// Affiches d'un tour, pour une conférence (l'équipe qui reçoit est à droite, comme sur les vraies cartes)
function affiches(tour: string, conf: Conf): [Camp, Camp][] {
  const c = conf.toUpperCase()
  if (tour === 'wild card') return [[['7e', c], ['2e', c]], [['6e', c], ['3e', c]], [['5e', c], ['4e', c]]]
  if (tour === 'divisionnaire') return [[['?', 'Moins bien classé'], ['1er', c]], [['?', 'Qualifié'], ['?', 'Qualifié']]]
  return [[['?', 'Finaliste'], ['?', 'Finaliste']]]
}

const DATES: Record<string, string> = {
  'wild card': '16 au 18 janvier',
  'divisionnaire': '23 et 24 janvier',
  'finale de conférence': '31 janvier',
  'super bowl': '14 février',
}

/** Matchs de playoffs « préparés » tant que les équipes ne sont pas connues (visuel validé le 24/12/2026). */
export default function MatchsPlayoffsVides({ nomSemaine }: { nomSemaine: string }) {
  const tour = nomSemaine.toLowerCase().trim()
  return (
    <div className={styles.liste}>
      <div className={styles.dates}>{DATES[tour]}</div>
      {tour === 'super bowl' ? (
        <Carte couleur="or" gauche={['?', 'Champion NFC']} droite={['?', 'Champion AFC']} />
      ) : (
        CONFS.map((conf) => (
          <div key={conf}>
            <div className={styles.conf}>{conf.toUpperCase()}</div>
            {affiches(tour, conf).map(([gauche, droite], i) => (
              <Carte key={i} couleur={conf} gauche={gauche} droite={droite} />
            ))}
          </div>
        ))
      )}
    </div>
  )
}
