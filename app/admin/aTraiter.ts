'use server'

import { createClient as createAdminClient } from '@supabase/supabase-js'
import { createClient } from '@/lib/supabase/server'
import { ADMIN_ID } from '@/lib/admin'

export type ATraiter = { signalements: number; photos: number }

/** Nombres affichés dans le menu « Administration » (réservé à l'administrateur). */
export async function compterATraiter(): Promise<ATraiter | null> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user || user.id !== ADMIN_ID) return null

  const base = createAdminClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!)
  const [{ data: ouverts }, { data: photos }] = await Promise.all([
    base.from('signalements').select('cible_type, cible_id').eq('statut', 'ouvert').limit(500),
    supabase.from('photos_perso').select('id').eq('statut', 'en_attente'),
  ])
  return {
    // Comme sur la page : un joueur ou une ligue signalé plusieurs fois compte pour un
    signalements: new Set((ouverts ?? []).map((s) => `${s.cible_type}:${s.cible_id}`)).size,
    photos: (photos ?? []).length,
  }
}
