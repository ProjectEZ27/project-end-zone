import type { SupabaseClient } from '@supabase/supabase-js'

/**
 * Quand aucun match n'est à venir : la première semaine sans match (tour de playoffs pas encore créé),
 * sinon la dernière. Avant, le site sautait directement au Super Bowl.
 */
export async function semaineSansProchainMatch(supabase: SupabaseClient) {
  const [{ data: semaines }, { data: matchs }] = await Promise.all([
    supabase.from('semaines').select('*').order('id', { ascending: true }),
    supabase.from('matchs').select('semaine_id').range(0, 9999),
  ])
  const avecMatchs = new Set((matchs ?? []).map((m) => m.semaine_id))
  return semaines?.find((s) => !avecMatchs.has(s.id)) ?? semaines?.[semaines.length - 1] ?? null
}
