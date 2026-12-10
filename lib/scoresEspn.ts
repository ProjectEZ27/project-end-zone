// Deuxième avis sur les scores : ESPN.
// Pourquoi : le 06/12/2026, Big Ball Sports a annoncé « terminés » des matchs dont le score n'était pas définitif.

// ESPN n'écrit pas toujours les équipes comme la base (WSH au lieu de WAS, LAR au lieu de LA)
const CODES_ESPN: Record<string, string> = { WSH: 'WAS', LAR: 'LA' }

export type MatchEspn = {
  a: string // équipe à l'extérieur (equipe_a dans la base)
  b: string // équipe à domicile (equipe_b dans la base)
  coup: number
  fini: boolean
  scoreA: number
  scoreB: number
}

const jourEspn = (instant: number) => new Date(instant).toISOString().slice(0, 10).replace(/-/g, '')

/** Matchs ESPN entre deux instants. Renvoie null si ESPN ne répond pas. */
export async function lireEspn(debut: number, fin: number): Promise<MatchEspn[] | null> {
  // ESPN refuse les périodes (erreur 400) : on demande un jour à la fois,
  // avec un jour de marge de chaque côté car il classe les matchs à la date américaine
  const jours: string[] = []
  for (let t = debut - 86400000; t < fin + 2 * 86400000; t += 86400000) jours.push(jourEspn(t))

  const reponses = await Promise.all(
    jours.map(async (jour) => {
      try {
        const reponse = await fetch(
          `https://site.api.espn.com/apis/site/v2/sports/football/nfl/scoreboard?dates=${jour}`,
          { cache: 'no-store', signal: AbortSignal.timeout(8000) }
        )
        return reponse.ok ? ((await reponse.json()) as any) : null
      } catch {
        return null
      }
    })
  )
  if (reponses.every((r) => r === null)) return null

  const matchs: MatchEspn[] = []
  for (const donnees of reponses) {
    for (const ev of donnees?.events ?? []) {
      const equipes = ev.competitions?.[0]?.competitors ?? []
      const away = equipes.find((c: any) => c.homeAway === 'away')
      const home = equipes.find((c: any) => c.homeAway === 'home')
      if (!away || !home) continue
      const scoreA = Number(away.score)
      const scoreB = Number(home.score)
      matchs.push({
        a: CODES_ESPN[away.team?.abbreviation] ?? away.team?.abbreviation,
        b: CODES_ESPN[home.team?.abbreviation] ?? home.team?.abbreviation,
        coup: new Date(ev.date).getTime(),
        fini: ev.status?.type?.completed === true && Number.isFinite(scoreA) && Number.isFinite(scoreB),
        scoreA,
        scoreB,
      })
    }
  }
  return matchs
}

/** Le match ESPN correspondant (mêmes équipes, coup d'envoi à 36 h près) */
export function trouverEspn(matchs: MatchEspn[] | null, a: string, b: string, coup: number) {
  return matchs?.find((m) => m.a === a && m.b === b && Math.abs(m.coup - coup) < 36 * 3600 * 1000)
}
