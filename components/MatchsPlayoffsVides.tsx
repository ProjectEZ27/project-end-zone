import carte from './MatchLine.module.css' // mêmes styles que les cartes de la saison régulière
import styles from './MatchsPlayoffsVides.module.css'

type Camp = [code: string, nom: string]
type Conf = 'afc' | 'nfc'

const CONFS: Conf[] = ['afc', 'nfc']

const COULEURS = {
  afc: { primary: '#7a1220', rgb: '122, 18, 32', dark: '#2a0a10' },
  nfc: { primary: '#123f8c', rgb: '18, 63, 140', dark: '#08152e' },
  or: { primary: '#8a6d1f', rgb: '200, 155, 61', dark: '#3a2e0d' },
}

// Les petits traits lumineux sur les bords, comme sur les vraies cartes
const TRAITS = {
  left: [{ width: 90, top: 10, left: 2 }, { width: 70, top: 26, left: 0 }, { width: 75, top: 74, left: 1 }, { width: 55, top: 90, left: 6 }],
  right: [{ width: 90, top: 12, left: 88 }, { width: 70, top: 28, left: 92 }, { width: 75, top: 76, left: 87 }, { width: 55, top: 92, left: 93 }],
}

function Carte({ gaucheCouleur, droiteCouleur, gauche, droite }: {
  gaucheCouleur: Conf | 'or'
  droiteCouleur: Conf | 'or'
  gauche: Camp
  droite: Camp
}) {
  const c1 = COULEURS[gaucheCouleur]
  const c2 = COULEURS[droiteCouleur]
  const couleurs = {
    '--t1-primary': c1.primary, '--t1-rgb': c1.rgb, '--t1-dark': c1.dark,
    '--t2-primary': c2.primary, '--t2-rgb': c2.rgb, '--t2-dark': c2.dark,
  } as React.CSSProperties
  return (
    <div className={`${carte.match} ${carte.avecForme}`} style={{ ...couleurs, marginTop: 12 }}>
      {(['left', 'right'] as const).map((cote) => (
        <div key={cote} className={`${carte.streaks} ${cote === 'left' ? carte.streaksLeft : carte.streaksRight}`}>
          {TRAITS[cote].map((p, i) => (
            <span key={i} className={carte.streak} style={{ width: p.width, top: `${p.top}%`, left: `${p.left}%` }} />
          ))}
        </div>
      ))}
      <div className={carte.notOpenBadge}>Équipes à venir</div>
      {([[gauche, carte.teamLeft], [droite, carte.teamRight]] as const).map(([[code, nom], cote]) => (
        <div key={cote} className={`${carte.team} ${cote}`}>
          <div className={carte.teamContent}>
            <div>
              <div className={carte.teamCode}>{code}</div>
              <div className={carte.teamName}>{nom}</div>
            </div>
          </div>
        </div>
      ))}
      <div className={carte.vs}>VS</div>
    </div>
  )
}

// Affiches d'un tour, pour une conférence (l'équipe qui reçoit est à droite, comme sur les vraies cartes)
function affiches(tour: string, conf: Conf): [Camp, Camp][] {
  const c = conf.toUpperCase()
  if (tour === 'wild card') return [[['7e', c], ['2e', c]], [['6e', c], ['3e', c]], [['5e', c], ['4e', c]]]
  if (tour === 'divisionnaire') return [[['?', 'Plus faible'], ['1er', c]], [['?', 'Qualifié'], ['?', 'Qualifié']]]
  return [[['?', 'Finaliste'], ['?', 'Finaliste']]]
}

const DATES: Record<string, string> = {
  'wild card': '16 au 18 janvier',
  'divisionnaire': '23 et 24 janvier',
  'finale de conférence': '31 janvier',
  'super bowl': '14 février',
}

/** Matchs de playoffs « préparés » tant que les équipes ne sont pas connues (demande du 24/12/2026). */
export default function MatchsPlayoffsVides({ nomSemaine }: { nomSemaine: string }) {
  const tour = nomSemaine.toLowerCase().trim()
  return (
    <div className={styles.liste}>
      <div className={styles.dates}>{DATES[tour]}</div>
      {tour === 'super bowl' ? (
        <Carte gaucheCouleur="nfc" droiteCouleur="afc" gauche={['?', 'NFC']} droite={['?', 'AFC']} />
      ) : (
        CONFS.map((conf) => (
          <div key={conf}>
            <div className={styles.conf}>{conf.toUpperCase()}</div>
            {affiches(tour, conf).map(([gauche, droite], i) => (
              <Carte key={i} gaucheCouleur={conf} droiteCouleur={conf} gauche={gauche} droite={droite} />
            ))}
          </div>
        ))
      )}
    </div>
  )
}
