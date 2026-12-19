// Barème « points selon les cotes » (prévu pour la saison prochaine).
// Pour l'instant : TEST visible par l'administrateur seul, qui n'a aucun effet sur le classement
// (le classement reste à 1 point par bon pronostic).
//
// Règle (voir le barème décidé le 19/11/2026) :
// - le favori (cote la plus basse) vaut toujours 10 points ;
// - l'outsider vaut de 10 à 20 points selon l'écart entre les deux cotes (cote de l'outsider - cote du favori) ;
// - une cote manquante : les deux équipes valent 10 points.

export interface CotesMatch {
  match_id: number
  cote_a: number | string
  cote_b: number | string
}

// [écart minimum en centièmes, points de l'outsider], du plus petit au plus grand
const PALIERS_OUTSIDER: [number, number][] = [
  [20, 11],
  [40, 12],
  [70, 13],
  [100, 14],
  [140, 15],
  [180, 16],
  [230, 17],
  [280, 18],
  [340, 19],
  [400, 20],
]

function enCentiemes(cote: number | string | null | undefined): number | null {
  const n = Number(cote)
  if (!Number.isFinite(n) || n <= 0) return null
  return Math.round(n * 100)
}

/** Points de l'équipe A et de l'équipe B d'un match, à partir de leurs cotes décimales. */
export function pointsDepuisCotes(
  coteA: number | string | null | undefined,
  coteB: number | string | null | undefined
): [number, number] {
  const a = enCentiemes(coteA)
  const b = enCentiemes(coteB)
  if (a === null || b === null) return [10, 10]

  const ecart = Math.abs(a - b)
  let outsider = 10
  for (const [seuil, points] of PALIERS_OUTSIDER) {
    if (ecart >= seuil) outsider = points
  }
  // Cotes égales : aucun favori, les deux valent 10
  if (a === b) return [10, 10]
  return a < b ? [10, outsider] : [outsider, 10]
}

interface MatchPourRecap {
  id: number
  equipe_a: string
  equipe_b: string
  statut: string
  equipe_gagnante: string | null
}

export interface RecapPoints {
  gagnes: number // points déjà gagnés (matchs terminés, pronostic juste)
  enJeu: number // points encore possibles (matchs pas terminés, pronostiqués)
  maximum: number // gagnés + en jeu
  bonsPronos: number
  pronosticsFaits: number
}

/**
 * Récap des points « au barème des cotes » pour un joueur sur une semaine.
 * `idsNuls` : matchs nuls, qui ne rapportent rien.
 */
export function calculerRecapPoints(
  matchs: MatchPourRecap[],
  pronostics: { match_id: number; equipe_choisie: string }[],
  pointsParMatch: Map<number, [number, number]>,
  idsNuls: Set<number>
): RecapPoints {
  const parId = new Map(matchs.map((m) => [m.id, m]))
  let gagnes = 0
  let enJeu = 0
  let bonsPronos = 0
  let pronosticsFaits = 0

  for (const p of pronostics) {
    const m = parId.get(p.match_id)
    if (!m || idsNuls.has(m.id)) continue
    pronosticsFaits += 1
    const [ptsA, ptsB] = pointsParMatch.get(m.id) ?? [10, 10]
    const points = p.equipe_choisie === m.equipe_a ? ptsA : p.equipe_choisie === m.equipe_b ? ptsB : 0
    if (m.statut === 'termine') {
      if (p.equipe_choisie === m.equipe_gagnante) {
        gagnes += points
        bonsPronos += 1
      }
    } else {
      enJeu += points
    }
  }

  return { gagnes, enJeu, maximum: gagnes + enJeu, bonsPronos, pronosticsFaits }
}
