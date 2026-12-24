// Notification « Badge débloqué » : réservée pour l'instant à l'administrateur (phase de test).
// Mémoire des badges déjà vus : rangée dans les informations du compte (aucune table à créer).
import { createClient } from '@supabase/supabase-js'
import { ADMIN_ID } from '@/lib/admin'
import { creerNotification } from '@/lib/notifications'
import { calculerEtatPalmares, type EtatPalmares } from '@/lib/palmaresEtat'
import { BADGES, NOMS_NIVEAUX } from '@/lib/palmaresBadges'

function niveau(nom: string, seuils: number[] | undefined, etat: EtatPalmares): number {
  const e = etat[nom]
  if (!e) return 0
  if (seuils) return seuils.filter(s => (e.compte ?? 0) >= s).length
  return e.obtenu ? 1 : 0
}

/** Compare l'état actuel aux badges déjà vus et prévient l'admin pour chaque badge ou niveau nouveau. Renvoie le nombre de notifications. */
export async function notifierBadgesAdmin(): Promise<number> {
  try {
    const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!)
    const etat = await calculerEtatPalmares(supabase, ADMIN_ID)
    const maintenant: Record<string, number> = {}
    BADGES.forEach(b => { maintenant[b.nom] = niveau(b.nom, b.seuils, etat) })

    const { data: u } = await supabase.auth.admin.getUserById(ADMIN_ID)
    const meta = (u?.user?.user_metadata ?? {}) as Record<string, unknown>
    const vus = meta.badges_vus as Record<string, number> | undefined

    // Premier passage : on retient ce que tu as déjà, sans te noyer de notifications
    if (!vus) {
      await supabase.auth.admin.updateUserById(ADMIN_ID, { user_metadata: { ...meta, badges_vus: maintenant } })
      const deja = Object.values(maintenant).filter(n => n > 0).length
      await creerNotification({
        userId: ADMIN_ID,
        type: 'badge',
        titre: 'Suivi des badges activé',
        message: `Tu as déjà ${deja} badge${deja > 1 ? 's' : ''}. Tu seras prévenu à chaque nouveau badge ou niveau.`,
        lien: '/palmares',
        cle: 'badges-suivi-active',
      })
      return 0
    }

    let envoyees = 0
    const maj = { ...vus }
    for (const b of BADGES) {
      const n = maintenant[b.nom]
      if (n > (vus[b.nom] ?? 0)) {
        const libelle = b.seuils ? `${b.nom} · niveau ${NOMS_NIVEAUX[n - 1]}` : b.nom
        await creerNotification({
          userId: ADMIN_ID,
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
      await supabase.auth.admin.updateUserById(ADMIN_ID, { user_metadata: { ...meta, badges_vus: maj } })
    }
    return envoyees
  } catch (e) {
    console.error('[badges] notification échouée :', e)
    return 0
  }
}