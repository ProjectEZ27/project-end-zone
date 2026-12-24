import { TbTrophy } from 'react-icons/tb'
import { COULEURS_EQUIPES } from '@/lib/teamColors'
import type { TetesDeSerie } from '@/lib/playoffs'
import styles from './TableauPlayoffs.module.css'

export type MatchTableau = {
  semaine: string // nom de la semaine en minuscules
  equipe_a: string
  equipe_b: string
  coup_envoi: string
  statut: string
  equipe_gagnante: string | null
  score_a: number | null
  score_b: number | null
}

type Conf = 'AFC' | 'NFC'
const AFC = ['BAL', 'BUF', 'CIN', 'CLE', 'DEN', 'HOU', 'IND', 'JAX', 'KC', 'LAC', 'LV', 'MIA', 'NE', 'NYJ', 'PIT', 'TEN']
const confDe = (code: string): Conf => (AFC.includes(code) ? 'AFC' : 'NFC')

const jour = new Intl.DateTimeFormat('fr-FR', { weekday: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Paris' })

/** Tableau complet : NFC en haut, Super Bowl au milieu, AFC en bas. */
export default function TableauPlayoffs({ matchs, tetes }: { matchs: MatchTableau[]; tetes: TetesDeSerie | null }) {
  const du = (semaine: string, conf?: Conf) =>
    matchs.filter((m) => m.semaine === semaine && (!conf || confDe(m.equipe_b) === conf))

  function equipe(conf: Conf, code: string | null, attente: string, m?: MatchTableau) {
    if (!code) return <div className={`${styles.equipe} ${styles.vide}`}>{attente}</div>
    const couleur = COULEURS_EQUIPES[code]
    const rang = (tetes?.[conf].indexOf(code) ?? -1) + 1
    const fini = m?.statut === 'termine'
    const score = m && fini ? (code === m.equipe_a ? m.score_a : m.score_b) : null
    return (
      <div
        className={`${styles.equipe} ${fini ? (m.equipe_gagnante === code ? styles.gagne : styles.perdu) : ''}`}
        style={{ background: couleur?.primary, borderLeftColor: couleur?.secondary }}
      >
        {rang > 0 && <span className={styles.num}>{rang}</span>}
        {code}
        {score !== null && <span className={styles.score}>{score}</span>}
      </div>
    )
  }

  // Équipe qui reçoit (mieux classée) en haut
  function carte(conf: Conf, cle: string, m: MatchTableau | undefined, haut: string | null, bas: string | null, attenteHaut: string, attenteBas: string) {
    return (
      <div key={cle} className={styles.match}>
        {equipe(conf, m?.equipe_b ?? haut, attenteHaut, m)}
        {equipe(conf, m?.equipe_a ?? bas, attenteBas, m)}
        {m && <div className={styles.date}>{jour.format(new Date(m.coup_envoi))}</div>}
      </div>
    )
  }

  function cote(conf: Conf) {
    const t = tetes?.[conf]
    const rang = (code: string) => (t ? t.indexOf(code) : 0)
    const trier = (liste: MatchTableau[]) => [...liste].sort((x, y) => rang(x.equipe_b) - rang(y.equipe_b))
    const wc = du('wild card', conf)
    const div = trier(du('divisionnaire', conf))
    const finale = du('finale de conférence', conf)[0]
    return [
      {
        titre: 'Wild Card · 16 au 18 janv.',
        contenu: (
          <>
            <div className={styles.rang}>
              {[[1, 6], [2, 5], [3, 4]].map(([haut, bas]) => {
                const m = wc.find((x) => (t ? x.equipe_b === t[haut] : false)) ?? (t ? undefined : wc[haut - 1])
                return carte(conf, `w${haut}`, m, t?.[haut] ?? null, t?.[bas] ?? null, `${haut + 1}e ${conf}`, `${bas + 1}e ${conf}`)
              })}
            </div>
            <div className={styles.titre}>{t ? `${t[0]} (n° 1)` : `Le n° 1 ${conf}`} est exempt du 1er tour</div>
          </>
        ),
      },
      {
        titre: 'Divisionnaire · 23 et 24 janv.',
        contenu: (
          <div className={styles.rang}>
            {carte(conf, 'd0', div[0], t?.[0] ?? null, null, `1er ${conf}`, 'Moins bien classé')}
            {carte(conf, 'd1', div[1], null, null, 'Qualifié', 'Qualifié')}
          </div>
        ),
      },
      {
        titre: `Finale ${conf} · 31 janv.`,
        contenu: <div className={styles.rang}>{carte(conf, 'f', finale, null, null, 'Finaliste', 'Finaliste')}</div>,
      },
    ]
  }

  const bloc = (b: { titre: string; contenu: React.ReactNode }) => (
    <div key={b.titre}>
      <div className={styles.titre}>{b.titre}</div>
      {b.contenu}
    </div>
  )

  const superBowl = du('super bowl')[0]
  const champion = (conf: Conf) => {
    if (!superBowl) return null
    return confDe(superBowl.equipe_a) === conf ? superBowl.equipe_a : superBowl.equipe_b
  }

  return (
    <div>
      <div className={styles.conf} style={{ background: '#123a78' }}>NFC</div>
      {cote('NFC').map(bloc)}
      <div className={styles.finale}>
        <TbTrophy size={26} color="#e8c15a" style={{ display: 'block', margin: '0 auto' }} />
        <div style={{ fontSize: 13, fontWeight: 700 }}>Super Bowl · 14 févr.</div>
        {equipe('NFC', champion('NFC'), 'Champion NFC', superBowl)}
        {equipe('AFC', champion('AFC'), 'Champion AFC', superBowl)}
        {superBowl && <div className={styles.date}>{jour.format(new Date(superBowl.coup_envoi))}</div>}
      </div>
      {cote('AFC').reverse().map(bloc)}
      <div className={styles.conf} style={{ background: '#8c1f1a' }}>AFC</div>
    </div>
  )
}
