import { createClient } from '@/lib/supabase/server'
import type { JoueurBandeau } from '@/components/BarreHaut'

/** Le joueur connecté, tel qu'il est affiché dans le bandeau du haut (null si personne n'est connecté). */
export async function lireJoueurBandeau(): Promise<JoueurBandeau | null> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null
  const { data } = await supabase
    .from('profiles')
    .select('pseudo, avatar_id, photo_chemin')
    .eq('id', user.id)
    .maybeSingle()
  if (!data) return null
  return { pseudo: data.pseudo, avatarId: data.avatar_id ?? 1, photoChemin: data.photo_chemin ?? null }
}
