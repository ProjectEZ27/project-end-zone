// Source unique des scores et des horaires : ESPN.
// Pourquoi : Big Ball Sports s'est trompé sur des scores plusieurs semaines de suite (06/12 et 19/12/2026).

// ESPN n'écrit pas toujours les équipes comme la base (WSH au lieu de WAS, LAR au lieu de LA)
const CODES_ESPN: Record<string, string> = { WSH: 'WAS', LAR: 'LA' }
export const versCodeBase = (abreviation: string) => CODES_ESPN[abreviation] ?? abreviation

export type MatchEspn = {
  a: string // équipe à l'extérieur (equipe_a dans la base)
  b: string // équipe à domicile (equipe_b dans la base)
  coup: number // heure du coup d'envoi (millisecondes)
  fini: boolean // ESPN dit « terminé » ET les deux scores sont des nombres
  scoreA: number
  scoreB: number
  statut: string // ex. « status_final », « status_scheduled », « status_postponed »
  heureFiable: boolean // false = ESPN n'a pas encore fixé l'heure du match (heure provisoire)
}

const jourEspn = (instant: number) => new Date(instant).toISOString().slice(0, 10).replace(/-/g, '')

function lireEvenements(reponses: any[]): MatchEspn[] {
  const matchs: MatchEspn[] = []
  const vus = new Set<string>()
  for (const donnees of reponses) {
    for (const ev of donnees?.events ?? []) {
      const equipes = ev.competitions?.[0]?.competitors ?? []
      const away = equipes.find((c: any) => c.homeAway === 'away')
      const home = equipes.find((c: any) => c.homeAway === 'home')
      if (!away || !home) continue
      const scoreA = Number(away.score)
      const scoreB = Number(home.score)
      const coup = new Date(ev.date).getTime()
      const a = versCodeBase(away.team?.abbreviation)
      const b = versCodeBase(home.team?.abbreviation)
      // « TBD » = équipes de playoffs pas encore connues
      if (!a || !b || a === 'TBD' || b === 'TBD' || !Number.isFinite(coup)) continue
      // Un même match peut apparaître dans deux journées demandées : on ne le garde qu'une fois
      const cle = `${a}-${b}-${coup}`
      if (vus.has(cle)) continue
      vus.add(cle)
      matchs.push({
        a,
        b,
        coup,
        fini: ev.status?.type?.completed === true && Number.isFinite(scoreA) && Number.isFinite(scoreB),
        scoreA,
        scoreB,
        statut: String(ev.status?.type?.name ?? '').toLowerCase(),
        heureFiable: ev.competitions?.[0]?.timeValid !== false,
      })
    }
  }
  return matchs
}

/**
 * Matchs ESPN entre deux instants (passé ou futur). Renvoie null si ESPN ne répond pas du tout.
 * `erreurs` (facultatif) reçoit un message pour chaque journée qu'ESPN n'a pas pu donner.
 */
export async function lireEspn(debut: number, fin: number, erreurs?: string[]): Promise<MatchEspn[] | null> {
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
        if (!reponse.ok) {
          erreurs?.push(`ESPN ${jour} : réponse ${reponse.status}`)
          return null
        }
        return (await reponse.json()) as any
      } catch (e: any) {
        erreurs?.push(`ESPN ${jour} : ${e?.message ?? 'erreur'}`)
        return null
      }
    })
  )
  if (reponses.every((r) => r === null)) return null
  return lireEvenements(reponses)
}

/** Le match ESPN correspondant (mêmes équipes, coup d'envoi à 36 h près ; le plus proche si plusieurs) */
export function trouverEspn(matchs: MatchEspn[] | null, a: string, b: string, coup: number) {
  return (matchs ?? [])
    .filter((m) => m.a === a && m.b === b && Math.abs(m.coup - coup) < 36 * 3600 * 1000)
    .sort((x, y) => Math.abs(x.coup - coup) - Math.abs(y.coup - coup))[0]
}