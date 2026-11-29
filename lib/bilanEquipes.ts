import { SupabaseClient } from '@supabase/supabase-js'
import { estMatchNul } from '@/lib/matchNul'

export type ResultatForme = 'V' | 'D' | 'N'

export type MatchTermine = {
  equipe_a: string
  equipe_b: string
  equipe_gagnante: string | null
  statut: string
  score_a: number | null
  score_b: number | null
  coup_envoi: string
}

/** Tous les matchs terminés de la saison, du plus ancien au plus récent. */
export async function lireMatchsTermines(supabase: SupabaseClient, saison_id: number): Promise<MatchTermine[]> {
  const { data: semaines } = await supabase.from('semaines').select('id').eq('saison_id', saison_id)
  const semaineIds = (semaines ?? []).map((s) => s.id)
  if (semaineIds.length === 0) return []

  const { data: matchs } = await supabase
    .from('matchs')
    .select('equipe_a, equipe_b, equipe_gagnante, statut, score_a, score_b, coup_envoi')
    .in('semaine_id', semaineIds)
    .eq('statut', 'termine')
    .order('coup_envoi', { ascending: true })

  return (matchs ?? []) as MatchTermine[]
}

/** Victoires et défaites de chaque équipe (un match nul ne compte ni dans l'une ni dans l'autre). */
export function calculerBilan(matchs: MatchTermine[]) {
  const bilan: Record<string, { victoires: number; defaites: number }> = {}

  const assurerEquipe = (code: string) => {
    if (!bilan[code]) bilan[code] = { victoires: 0, defaites: 0 }
  }

  for (const m of matchs) {
    if (!m.equipe_gagnante) continue
    assurerEquipe(m.equipe_a)
    assurerEquipe(m.equipe_b)
    const perdant = m.equipe_gagnante === m.equipe_a ? m.equipe_b : m.equipe_a
    bilan[m.equipe_gagnante].victoires += 1
    bilan[perdant].defaites += 1
  }

  return bilan
}

/**
 * Forme d'une équipe : ses 5 derniers résultats, du plus ancien au plus récent.
 * Avec `avant` (date du coup d'envoi d'un match), on ne garde que les matchs joués avant celui-là.
 * `matchs` doit être rangé du plus ancien au plus récent (comme le rend lireMatchsTermines).
 */
export function calculerForme(matchs: MatchTermine[], code: string, avant?: string): ResultatForme[] {
  const limite = avant ? new Date(avant).getTime() : Infinity
  const forme: ResultatForme[] = []

  for (const m of matchs) {
    if (m.equipe_a !== code && m.equipe_b !== code) continue
    if (new Date(m.coup_envoi).getTime() >= limite) continue
    if (estMatchNul(m)) forme.push('N')
    else if (m.equipe_gagnante) forme.push(m.equipe_gagnante === code ? 'V' : 'D')
  }

  return forme.slice(-5)
}
