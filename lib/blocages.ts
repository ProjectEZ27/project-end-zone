import { cache } from 'react'
import { createClient } from '@supabase/supabase-js'
import { PHOTO_BLOQUEE } from '@/lib/photos'
import { PSEUDO_BLOQUE } from '@/lib/moderation'

// Joueurs bloqués. À n'utiliser que côté serveur.
// Bloquer ne change rien aux points ni aux classements : seul celui qui bloque ne voit plus
// le pseudo, la photo et les réactions du joueur bloqué.

/** Identifiants des joueurs que ce joueur a bloqués. En cas d'erreur, la page s'affiche normalement. */
export const lireBloques = cache(async (userId: string): Promise<Set<string>> => {
  try {
    const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!)
    const { data, error } = await supabase.from('blocages').select('bloque_id').eq('bloqueur_id', userId)
    if (error) {
      console.error('[blocages] lecture :', error.message)
      return new Set()
    }
    return new Set((data ?? []).map((b) => b.bloque_id as string))
  } catch (e) {
    console.error('[blocages] erreur inattendue :', e)
    return new Set()
  }
})

export type JoueurBloqueListe = { id: string; pseudo: string }

/**
 * Pour la page « Joueurs bloqués » : les joueurs bloqués, du plus récent au plus ancien, avec leur pseudo
 * (nécessaire pour savoir qui débloquer). Renvoie null si la liste ne peut pas être lue.
 */
export async function lireListeBloques(userId: string): Promise<JoueurBloqueListe[] | null> {
  const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!)
  const { data, error } = await supabase
    .from('blocages')
    .select('bloque_id, created_at')
    .eq('bloqueur_id', userId)
    .order('created_at', { ascending: false })
  if (error) {
    console.error('[blocages] liste :', error.message)
    return null
  }
  const ids = (data ?? []).map((b) => b.bloque_id as string)
  if (ids.length === 0) return []
  const { data: profils, error: erreurProfils } = await supabase.from('profiles').select('id, pseudo').in('id', ids)
  if (erreurProfils) {
    console.error('[blocages] profils :', erreurProfils.message)
    return null
  }
  const pseudos = new Map((profils ?? []).map((p) => [p.id as string, p.pseudo as string | null]))
  return ids.map((id) => ({ id, pseudo: pseudos.get(id) || 'Joueur sans pseudo' }))
}

/** Remplace le pseudo (et la photo, s'il y en a une) d'une fiche de joueur bloqué. */
export function masquerJoueur<T extends { pseudo?: string | null; photo_chemin?: string | null }>(
  bloques: Set<string>,
  id: string,
  fiche: T
): T {
  if (!bloques.has(id)) return fiche
  return {
    ...fiche,
    ...('pseudo' in fiche ? { pseudo: PSEUDO_BLOQUE } : {}),
    ...('photo_chemin' in fiche ? { photo_chemin: PHOTO_BLOQUEE } : {}),
  }
}

/** Fiches de la table des joueurs (identifiant dans « id »). */
export function masquerProfils<T extends { id: string; pseudo?: string | null; photo_chemin?: string | null }>(
  bloques: Set<string>,
  profils: T[] | null | undefined
): T[] {
  return (profils ?? []).map((p) => masquerJoueur(bloques, p.id, p))
}

/** Lignes de classement (identifiant dans « utilisateur_id »). */
export function masquerLignes<T extends { utilisateur_id: string; pseudo?: string | null; photo_chemin?: string | null }>(
  bloques: Set<string>,
  lignes: T[]
): T[] {
  return lignes.map((l) => masquerJoueur(bloques, l.utilisateur_id, l))
}
