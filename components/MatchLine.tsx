'use client'

import { useEffect, useOptimistic } from 'react'
import styles from './MatchLine.module.css'
import { selectPronostic } from '@/app/pronostics/actions'
import { getCouleurEquipe } from '@/lib/teamColors'
import DuelsExpert, { type StatsEquipe } from '@/components/DuelsExpert'
import { TiretsForme, RondsForme, useEnvolForme, legendeForme } from '@/components/Forme'
import type { ResultatForme } from '@/lib/bilanEquipes'
import type { InfosStade } from '@/lib/stades'
import PlaquePoints from '@/components/PlaquePoints'

interface MatchLineProps {
  matchId: string
  team1: { code: string; name: string }
  team2: { code: string; name: string }
  score1?: number | null
  score2?: number | null
  selectedTeam?: string | null
  locked: boolean
  finished: boolean
  equipeGagnante?: string | null
  ouvert?: boolean
  scoreDirectA?: number | null
  scoreDirectB?: number | null
  quartTemps?: string | null
  tempsRestant?: string | null
  rank1?: number | null
  rank2?: number | null
  desc1?: string | null
  desc2?: string | null
  bilan1?: { victoires: number; defaites: number } | null
  bilan2?: { victoires: number; defaites: number } | null
  forme1?: ResultatForme[] // 5 derniers résultats avant ce match, du plus ancien au plus récent
  forme2?: ResultatForme[]
  expert?: { actif: boolean; stats1: StatsEquipe; stats2: StatsEquipe; stade?: InfosStade | null } | null
  infosAvantMatch?: boolean // vrai quand les infos affichées sont celles figées au coup d'envoi
  points1?: number | null // TEST administrateur : points de l'équipe de gauche selon les cotes
  points2?: number | null // TEST administrateur : points de l'équipe de droite selon les cotes
}

function Streaks({ side }: { side: 'left' | 'right' }) {
  const positions = side === 'left'
    ? [
        { width: 90, top: 10, left: 2 },
        { width: 70, top: 26, left: 0 },
        { width: 75, top: 74, left: 1 },
        { width: 55, top: 90, left: 6 },
      ]
    : [
        { width: 90, top: 12, left: 88 },
        { width: 70, top: 28, left: 92 },
        { width: 75, top: 76, left: 87 },
        { width: 55, top: 92, left: 93 },
      ]

  return (
    <div className={`${styles.streaks} ${side === 'left' ? styles.streaksLeft : styles.streaksRight}`}>
      {positions.map((p, i) => (
        <span
          key={i}
          className={styles.streak}
          style={{ width: p.width, top: `${p.top}%`, left: `${p.left}%` }}
        />
      ))}
    </div>
  )
}

export default function MatchLine({
  matchId,
  team1,
  team2,
  score1,
  score2,
  selectedTeam,
  locked,
  finished,
  equipeGagnante,
  ouvert = true,
  scoreDirectA,
  scoreDirectB,
  quartTemps,
  tempsRestant,
  rank1,
  rank2,
  desc1,
  desc2,
  bilan1,
  bilan2,
  forme1,
  forme2,
  expert,
  infosAvantMatch = false,
  points1 = null,
  points2 = null,
}: MatchLineProps) {
  const [optimisticSelectedTeam, setOptimisticSelectedTeam] = useOptimistic(selectedTeam)
  // Le « i » du match : à l'ouverture, les tirets de la carte descendent dans la fiche
  const { racine, ouvert: infoOuverte, changer: changerInfo } = useEnvolForme<HTMLDivElement>()
  // Le bouton « Infos équipes » de la page ouvre / ferme le « i » de tous les matchs d'un coup
  useEffect(() => {
    const ecouter = (e: Event) => changerInfo(Boolean((e as CustomEvent<boolean>).detail))
    window.addEventListener('infos-equipes', ecouter)
    return () => window.removeEventListener('infos-equipes', ecouter)
  }, [changerInfo])
  // Clic sur une équipe : le choix s'affiche immédiatement, puis le serveur enregistre en arrière-plan.
  // Le changement « instantané » est fait DANS l'action du formulaire : il reste ainsi affiché
  // jusqu'à ce que le serveur ait répondu (et revient en arrière tout seul si le match est verrouillé).
  const choisirEquipe = async (formData: FormData) => {
    setOptimisticSelectedTeam(String(formData.get('equipe')))
    await selectPronostic(formData)
  }
const AFFICHER_SCORE_EN_DIRECT = true // réactivé : mise à jour toutes les 30 s via /api/direct (ESPN)
const enDirect = AFFICHER_SCORE_EN_DIRECT && locked && !finished && scoreDirectA != null && scoreDirectB != null
const numeroQT = Number(quartTemps)
const libelleQT = tempsRestant === 'Mi-temps'
  ? 'Mi-temps'
  : quartTemps
  ? `${isNaN(numeroQT) ? quartTemps : numeroQT > 4 ? 'Prolongation' : numeroQT === 1 ? '1er QT' : `${numeroQT}e QT`}${tempsRestant ? ` · ${tempsRestant}` : ''}`
  : null
  const color1 = getCouleurEquipe(team1.code)
  const color2 = getCouleurEquipe(team2.code)

  const chosenLeft = optimisticSelectedTeam === team1.code
  const chosenRight = optimisticSelectedTeam === team2.code
  const estNul = finished && score1 != null && score2 != null && score1 === score2
  const won = finished && !estNul && !!optimisticSelectedTeam && optimisticSelectedTeam === equipeGagnante
  const lost = finished && !estNul && !!optimisticSelectedTeam && optimisticSelectedTeam !== equipeGagnante

  const team1EstGagnant = finished && equipeGagnante === team1.code
  const team2EstGagnant = finished && equipeGagnante === team2.code

  const canClick = ouvert && !locked && !finished
  const isPending = canClick && !optimisticSelectedTeam
  const notYetOpen = !ouvert && !locked && !finished
  const plaquesActives = points1 != null && points2 != null

  // Une liste vide compte aussi : en début de saison, les 5 cases sont grises
  const aForme = forme1 != null || forme2 != null
  // La bande de tirets suit la même règle que le bilan : elle disparaît quand le match est terminé
  const bandeForme = !finished && aForme
  const aInfos = rank1 != null || rank2 != null || aForme
  const colonne1 = rank1 != null || forme1 != null
  const colonne2 = rank2 != null || forme2 != null

  const matchClasses = [
    styles.match,
    bandeForme ? styles.avecForme : '',
    !finished && chosenLeft ? styles.selectedLeft : '',
    !finished && chosenRight ? styles.selectedRight : '',
    finished ? styles.finished : '',
    finished && won ? styles.won : '',
    finished && lost ? styles.lost : '',
        estNul ? styles.draw : '',
    isPending ? styles.pending : '',
    notYetOpen ? styles.notOpen : '',
    plaquesActives ? styles.avecPlaques : '',
  ].filter(Boolean).join(' ')

  const cssVars = {
    '--t1-primary': color1.primary,
    '--t1-rgb': color1.primaryRgb,
    '--t1-dark': color1.dark,
    '--t2-primary': color2.primary,
    '--t2-rgb': color2.primaryRgb,
    '--t2-dark': color2.dark,
  } as React.CSSProperties

  const teamLeftClasses = [
    styles.team,
    styles.teamLeft,
    team1EstGagnant ? styles.winner : '',
    finished && team2EstGagnant ? styles.loser : '',
  ].filter(Boolean).join(' ')

  const teamRightClasses = [
    styles.team,
    styles.teamRight,
    team2EstGagnant ? styles.winner : '',
    finished && team1EstGagnant ? styles.loser : '',
  ].filter(Boolean).join(' ')

  return (
    <div ref={racine} style={{ position: 'relative' }}>
      {enDirect && (
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 8,
          background: 'rgba(200,53,46,0.1)',
          border: '1px solid rgba(200,53,46,0.4)',
          borderRadius: '8px 8px 0 0',
          padding: '6px 10px',
          fontSize: 11,
          fontWeight: 700,
          color: '#ff8f87',
        }}>
          <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#ff4444', display: 'inline-block' }} />
          EN DIRECT{libelleQT ? ` · ${libelleQT}` : ''}
        </div>
      )}
      <div className={matchClasses} style={cssVars}>
      <Streaks side="left" />
      <Streaks side="right" />

      {bandeForme && forme1 && (
        <TiretsForme equipe={team1.code} forme={forme1} partis={infoOuverte} className={`${styles.bandeForme} ${styles.bandeGauche}`} />
      )}
      {bandeForme && forme2 && (
        <TiretsForme equipe={team2.code} forme={forme2} partis={infoOuverte} className={`${styles.bandeForme} ${styles.bandeDroite}`} />
      )}

      {/* Pendant le test des plaques de points, les étiquettes du bas sont masquées (elles occupent la même place) :
          le cadre orange en pointillés signale déjà un match à pronostiquer */}
      {isPending && !plaquesActives && <div className={styles.pendingBadge}>À pronostiquer</div>}
      {notYetOpen && !plaquesActives && <div className={styles.notOpenBadge}>Pas encore ouvert</div>}

      <div className={teamLeftClasses}>
        {canClick ? (
          <form action={choisirEquipe} style={{ width: '100%', height: '100%' }}>
            <input type="hidden" name="match_id" value={matchId} />
            <input type="hidden" name="equipe" value={team1.code} />
            <button
              type="submit"
              className={styles.teamButton}
            >
              <div className={styles.teamContent}>
                <div>
                  <div className={styles.teamCode}>{team1.code}</div>
                  <div className={styles.teamName}>{team1.name}</div>
                  {!finished && bilan1 && (
                    <div className={styles.teamRecord}>{bilan1.victoires}-{bilan1.defaites}</div>
                  )}
                </div>
              </div>
            </button>
          </form>
        ) : (
          <div className={styles.teamContent}>
            <div>
              <div className={styles.teamCode}>{team1.code}</div>
              <div className={styles.teamName}>{team1.name}</div>
              {!finished && bilan1 && (
                <div className={styles.teamRecord}>{bilan1.victoires}-{bilan1.defaites}</div>
              )}
            </div>
          </div>
        )}
        <div className={styles.check} />
        {finished && !estNul && chosenLeft && (
          <div className={`${styles.resultBadge} ${won ? styles.resultCheck : styles.resultCross}`} />
        )}
      </div>

      <div className={styles.vs}>
        {finished && score1 != null && score2 != null
          ? <span className={styles.scoreFinal}>{score1}-{score2}</span>
          : enDirect
          ? <span className={styles.scoreLive}>{scoreDirectA}-{scoreDirectB}</span>
          : 'VS'}
      </div>

      <div className={teamRightClasses}>
        {canClick ? (
          <form action={choisirEquipe} style={{ width: '100%', height: '100%' }}>
            <input type="hidden" name="match_id" value={matchId} />
            <input type="hidden" name="equipe" value={team2.code} />
            <button
              type="submit"
              className={styles.teamButton}
            >
              <div className={styles.teamContent}>
                <div>
                  <div className={styles.teamCode}>{team2.code}</div>
                  <div className={styles.teamName}>{team2.name}</div>
                  {!finished && bilan2 && (
                    <div className={styles.teamRecord}>{bilan2.victoires}-{bilan2.defaites}</div>
                  )}
                </div>
              </div>
            </button>
          </form>
        ) : (
          <div className={styles.teamContent}>
            <div>
              <div className={styles.teamCode}>{team2.code}</div>
              <div className={styles.teamName}>{team2.name}</div>
              {!finished && bilan2 && (
                <div className={styles.teamRecord}>{bilan2.victoires}-{bilan2.defaites}</div>
              )}
            </div>
          </div>
        )}
        <div className={styles.check} />
        {finished && !estNul && chosenRight && (
          <div className={`${styles.resultBadge} ${won ? styles.resultCheck : styles.resultCross}`} />
        )}
      </div>

      {/* TEST administrateur : points de chaque équipe selon les cotes (rien n'est affiché pour les autres joueurs) */}
      {plaquesActives && (
        <>
          <PlaquePoints
            points={points1 ?? 0}
            couleurEquipe={color1.primary}
            cote="gauche"
            choisie={chosenLeft}
            gagnee={won && chosenLeft}
          />
          <PlaquePoints
            points={points2 ?? 0}
            couleurEquipe={color2.primary}
            cote="droite"
            choisie={chosenRight}
            gagnee={won && chosenRight}
          />
        </>
      )}
      </div>

      {estNul && (
        <div className={styles.drawBanner}>
          Match nul : ne compte ni comme victoire ni comme défaite
        </div>
      )}
      {(aInfos || expert?.actif) && (
        <DuelsExpert
          code1={team1.code}
          code2={team2.code}
          stats1={expert?.stats1}
          stats2={expert?.stats2}
          actif={!!expert?.actif}
          stade={expert?.stade}
          commence={locked || finished}
          infoOuverte={infoOuverte}
          onInfo={changerInfo}
          infos={
            aInfos ? (
              <div style={{ width: '100%', marginTop: 6 }}>
                {infosAvantMatch && (
                  <div style={{ fontSize: 11, color: '#f0c040', marginBottom: 4, textAlign: 'center' }}>
                    Infos avant le match
                  </div>
                )}
                <div className={styles.infoPanel} style={{ marginTop: 0 }}>
                  {colonne1 && (
                    <div className={styles.infoCol}>
                      {forme1 && <RondsForme equipe={team1.code} forme={forme1} />}
                      {rank1 != null && (
                        <span className={styles.rankValue}>
                          {team1.name} — {rank1}e sur 32 <span className={styles.rankNote}>(indicatif)</span>
                        </span>
                      )}
                      {desc1 && <span className={styles.rankDesc}>{desc1}</span>}
                    </div>
                  )}
                  {colonne1 && colonne2 && <div className={styles.infoDivider} />}
                  {colonne2 && (
                    <div className={styles.infoCol}>
                      {forme2 && <RondsForme equipe={team2.code} forme={forme2} />}
                      {rank2 != null && (
                        <span className={styles.rankValue}>
                          {team2.name} — {rank2}e sur 32 <span className={styles.rankNote}>(indicatif)</span>
                        </span>
                      )}
                      {desc2 && <span className={styles.rankDesc}>{desc2}</span>}
                    </div>
                  )}
                </div>
                {aForme && (
                  <div style={{ fontSize: 10, color: '#9fb0c9', marginTop: 4, textAlign: 'center' }}>
                    {legendeForme(forme1 ?? [], forme2 ?? [])}
                  </div>
                )}
              </div>
            ) : null
          }
        />
      )}
    </div>
  )
}