// Notifications de badges, pour tous les joueurs.
// Mémoire des badges déjà vus : rangée dans les informations du compte (aucune table à créer).
import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import { creerNotification } from '@/lib/notifications'
import { calculerEtatPalmares, type EtatPalmares } from '@/lib/palmaresEtat'
import { BADGES, NOMS_NIVEAUX } from '@/lib/palmaresBadges'

function niveau(nom: string, seuils: number[] | undefined, etat: EtatPalmares): number {
  const e = etat[nom]
  if (!e) return 0
  if (seuils) return seuils.filter(s => (e.compte ?? 0) >= s).length
  return e.obtenu ? 1 : 0
}

/** Vérifie les badges de tous les joueurs, par petits groupes. Renvoie le nombre de notifications. */
export async function notifierBadges(): Promise<number> {
  const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!)
  const { data } = await supabase.from('profiles').select('id').limit(10000)
  const ids = (data ?? []).map(p => p.id as string)
  let total = 0
  for (let i = 0; i < ids.length; i += 5) {
    const lot = await Promise.all(ids.slice(i, i + 5).map(id => notifierJoueur(supabase, id)))
    total += lot.reduce((s, n) => s + n, 0)
  }
  return total
}

/** Compare l'état actuel aux badges déjà vus et prévient le joueur pour chaque badge ou niveau nouveau. */
async function notifierJoueur(supabase: SupabaseClient, userId: string): Promise<number> {
  try {
    const etat = await calculerEtatPalmares(supabase, userId)
    const maintenant: Record<string, number> = {}
    BADGES.forEach(b => { maintenant[b.nom] = niveau(b.nom, b.seuils, etat) })

    const { data: u } = await supabase.auth.admin.getUserById(userId)
    const meta = (u?.user?.user_metadata ?? {}) as Record<string, unknown>
    const vus = meta.badges_vus as Record<string, number> | undefined

    // Premier passage : un seul message pour les badges déjà acquis, pas un par badge
    if (!vus) {
      await supabase.auth.admin.updateUserById(userId, { user_metadata: { ...meta, badges_vus: maintenant } })
      if (Object.values(maintenant).some(n => n > 0)) {
        await creerNotification({
          userId,
          type: 'badge',
          titre: 'Les badges sont arrivés !',
          message: 'Va voir tes badges déjà débloqués.',
          lien: '/palmares',
          cle: 'badges-bienvenue',
        })
        return 1
      }
      return 0
    }

    let envoyees = 0
    const maj = { ...vus }
    for (const b of BADGES) {
      const n = maintenant[b.nom]
      if (n > (vus[b.nom] ?? 0)) {
        const libelle = b.seuils ? `${b.nom} · niveau ${NOMS_NIVEAUX[n - 1]}` : b.nom
        await creerNotification({
          userId,
          type: 'badge',
          titre: `Badge débloqué : ${libelle}`,
          message: 'Félicitations ! Touche pour voir ton badge.',
          // Ouvre directement la fiche du badge
          lien: `/palmares?badge=${encodeURIComponent(b.nom)}`,
          cle: `badge-${b.nom}-${n}`,
        })
        maj[b.nom] = n
        envoyees++
      }
    }
    if (envoyees > 0) {
      await supabase.auth.admin.updateUserById(userId, { user_metadata: { ...meta, badges_vus: maj } })
    }
    return envoyees
  } catch (e) {
    console.error('[badges] notification échouée :', e)
    return 0
  }
}